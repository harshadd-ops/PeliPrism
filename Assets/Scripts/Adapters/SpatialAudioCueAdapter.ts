/**
 * SpatialAudioCueAdapter.ts — Implements IAudioCueSink (API-04).
 * Positions a pooled HRTF AudioComponent on a 100 cm head-relative sphere at azimuth
 * clockDeg, enforcing 450 ms cooldown on CAUTION/URGENT and 5.0 s debounce on TRACKING_PAUSED.
 */

import { clamp, degToRad } from "../Core/MathPrimitives";
import { PELIPRISM_CONFIG, type Vec3 } from "../Core/PeliPrismConfig";
import type { AudioCueKind, IAudioCueSink } from "../Ports/PeliPrismPorts";

const AUDIO_SPHERE_RADIUS_CM = 100;
const VERTICAL_ELEVATION_SCALE = 0.3;

/** Maps clockDeg (0=12h, 90=3h right, 270=9h left) onto a 100 cm head-relative front sphere (0 allocs). */
export function computeSphereEmitterPosition(
  clockDeg: number,
  outPos: Vec3,
): Vec3 {
  const rad = degToRad(clockDeg);
  const x = AUDIO_SPHERE_RADIUS_CM * Math.sin(rad);
  const y =
    AUDIO_SPHERE_RADIUS_CM * VERTICAL_ELEVATION_SCALE * Math.cos(rad);
  const zSq = Math.max(
    0,
    AUDIO_SPHERE_RADIUS_CM * AUDIO_SPHERE_RADIUS_CM - x * x - y * y,
  );
  outPos.x = x;
  outPos.y = y;
  outPos.z = -Math.sqrt(zSq);
  return outPos;
}

@component
export class SpatialAudioCueAdapter
  extends BaseScriptComponent
  implements IAudioCueSink
{
  @input
  @allowUndefined
  public headRigObject: SceneObject | undefined;

  @input
  @allowUndefined
  public cautionTrack: AudioTrackAsset | undefined;

  @input
  @allowUndefined
  public urgentTrack: AudioTrackAsset | undefined;

  @input
  @allowUndefined
  public trackingPausedTrack: AudioTrackAsset | undefined;

  private audioComponent: AudioComponent | null = null;
  private emitterObject: SceneObject | null = null;
  private emitterVecScratch: vec3 | null = null;
  private readonly lastEmitterPos: Vec3 = { x: 0, y: 0, z: -AUDIO_SPHERE_RADIUS_CM };

  private audioEnabled = true;
  private volumeGain = 0.85;
  private lastAlertCueSec = -Infinity;
  private lastPauseCueSec = -Infinity;

  public lastCueType: AudioCueKind | null = null;
  private lastCueClockDeg = 0;
  private playCount = 0;

  public onAwake(): void {
    this.emitterVecScratch = new vec3(0, 0, -AUDIO_SPHERE_RADIUS_CM);

    const parent = this.headRigObject ?? this.getSceneObject();
    const emitter = global.scene.createSceneObject("PeliPrismSpatialAudioEmitter");
    emitter.setParent(parent);
    emitter.getTransform().setLocalPosition(this.emitterVecScratch);

    const audio = emitter.createComponent(AudioComponent.getTypeName());
    audio.volume = this.volumeGain;
    audio.spatialAudio.enabled = true;
    audio.spatialAudio.positionEffect.enabled = true;
    audio.spatialAudio.distanceEffect.enabled = false;

    this.emitterObject = emitter;
    this.audioComponent = audio;
  }

  public emitCue(clockDeg: number, kind: AudioCueKind, nowSec: number): void {
    if (!this.audioEnabled || !Number.isFinite(nowSec)) {
      return;
    }

    if (kind === "TRACKING_PAUSED") {
      if (
        nowSec - this.lastPauseCueSec <
        PELIPRISM_CONFIG.PAUSE_AUDIO_DEBOUNCE_SEC
      ) {
        return;
      }
      this.lastPauseCueSec = nowSec;
    } else {
      if (
        nowSec - this.lastAlertCueSec <
        PELIPRISM_CONFIG.AUDIO_CUE_COOLDOWN_SEC
      ) {
        return;
      }
      this.lastAlertCueSec = nowSec;
    }

    computeSphereEmitterPosition(clockDeg, this.lastEmitterPos);

    if (this.emitterObject !== null && this.emitterVecScratch !== null) {
      this.emitterVecScratch.x = this.lastEmitterPos.x;
      this.emitterVecScratch.y = this.lastEmitterPos.y;
      this.emitterVecScratch.z = this.lastEmitterPos.z;
      this.emitterObject
        .getTransform()
        .setLocalPosition(this.emitterVecScratch);
    }

    this.lastCueType = kind;
    this.lastCueClockDeg = clockDeg;
    this.playCount += 1;

    if (this.audioComponent !== null) {
      const track = this.selectTrack(kind);
      if (track !== undefined) {
        this.audioComponent.audioTrack = track;
        this.audioComponent.volume = this.volumeGain;
        this.audioComponent.play(1);
      }
    }
  }

  public setGain(gain: number): void {
    this.volumeGain = clamp(gain, 0, 1);
    if (this.audioComponent !== null) {
      this.audioComponent.volume = this.volumeGain;
    }
  }

  public setEnabled(enabled: boolean): void {
    this.audioEnabled = enabled;
    if (!enabled && this.audioComponent !== null && this.audioComponent.isPlaying()) {
      this.audioComponent.stop(false);
    }
  }

  public getPlayCount(): number {
    return this.playCount;
  }

  public getLastCueClockDeg(): number {
    return this.lastCueClockDeg;
  }

  public getLastEmitterPosition(): Readonly<Vec3> {
    return this.lastEmitterPos;
  }

  public reset(): void {
    this.lastAlertCueSec = -Infinity;
    this.lastPauseCueSec = -Infinity;
    this.lastCueType = null;
    this.lastCueClockDeg = 0;
    this.playCount = 0;
  }

  private selectTrack(kind: AudioCueKind): AudioTrackAsset | undefined {
    switch (kind) {
      case "CAUTION":
        return this.cautionTrack;
      case "URGENT":
        return this.urgentTrack;
      case "TRACKING_PAUSED":
        return this.trackingPausedTrack;
    }
  }
}
