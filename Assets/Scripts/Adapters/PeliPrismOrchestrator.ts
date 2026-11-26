/**
 * PeliPrismOrchestrator.ts — Composition root (@component) wiring inline Lens Studio
 * camera pose sampling (API-01, F_look = cameraTransform.back per ADR-0003),
 * IHazardSource (API-02), PeliPrismEngine (M-01), TelemetryRingBuffer, IRingRenderer
 * (API-03), IAudioCueSink (API-04), and LEAF inspection hooks.
 */

import {
  PELIPRISM_CONFIG,
  type EngineState,
  type LightingProfileId,
  type RuntimeMode,
  type TunnelPresetDeg,
} from "../Core/PeliPrismConfig";
import {
  createEngineFrame,
  PeliPrismEngine,
  type EngineFrame,
  type HeadPose,
  type ObstacleSnapshot,
} from "../Core/PeliPrismEngine";
import {
  TelemetryRingBuffer,
  type TelemetrySnapshot,
} from "../Core/TelemetryBuffer";
import type {
  IAudioCueSink,
  IHazardSource,
  IPoseProvider,
  IRingRenderer,
} from "../Ports/PeliPrismPorts";
import { StandInHazardSource } from "../StandIn/StandInHazardSource";
import type { TunnelCourseStandIn } from "../StandIn/TunnelCourseStandIn";
import type { TunnelMaskOverlay } from "../StandIn/TunnelMaskOverlay";
import type { HorizonRingRenderer } from "./HorizonRingRenderer";
import type { SpatialAudioCueAdapter } from "./SpatialAudioCueAdapter";
import type { SikControlPillAdapter } from "./SikControlPillAdapter";
import { WorldQueryHazardSource } from "./WorldQueryHazardSource";

const OBSTACLE_POOL_CAPACITY = 32;
/** Teleport guard: ignore single-frame jumps > 200 cm so velocity never spikes on camera reset. */
const TELEPORT_JUMP_THRESHOLD_CM = 200;
/** Human sprint ceiling clamp for finite-difference velocity stability. */
const MAX_FINITE_DIFF_SPEED_CM_S = 400;

function createObstaclePool(capacity: number): ObstacleSnapshot[] {
  const pool = new Array<ObstacleSnapshot>(capacity);
  for (let i = 0; i < capacity; i++) {
    pool[i] = {
      id: "",
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      vel: { x: 0, y: 0, z: 0 },
      isDynamic: false,
      sourceConfidence: 0,
    };
  }
  return pool;
}

function createEmptyHeadPose(): HeadPose {
  return {
    pos: { x: 0, y: 0, z: 0 },
    vel: { x: 0, y: 0, z: 0 },
    forward: { x: 0, y: 0, z: -1 },
    up: { x: 0, y: 1, z: 0 },
    right: { x: 1, y: 0, z: 0 },
    dtSec: 1 / 60,
    trackingValid: true,
    depthAgeSec: 0,
  };
}

function nowMs(): number {
  if (typeof getTime === "function") {
    return getTime() * 1000;
  }
  return Date.now();
}

@component
export class PeliPrismOrchestrator
  extends BaseScriptComponent
  implements IPoseProvider
{
  private static instance: PeliPrismOrchestrator | null = null;

  @input
  @allowUndefined
  public cameraObject: SceneObject | undefined;

  @input
  @allowUndefined
  public tunnelCourse: TunnelCourseStandIn | undefined;

  @input
  @allowUndefined
  public tunnelMaskOverlay: TunnelMaskOverlay | undefined;

  @input
  @allowUndefined
  public horizonRingRenderer: HorizonRingRenderer | undefined;

  @input
  @allowUndefined
  public spatialAudioCueAdapter: SpatialAudioCueAdapter | undefined;

  @input
  @allowUndefined
  public sikControlPillAdapter: SikControlPillAdapter | undefined;

  private readonly engine = new PeliPrismEngine("PREVIEW_STANDIN");
  private readonly telemetry = new TelemetryRingBuffer();
  private readonly obstaclePool: ObstacleSnapshot[] = createObstaclePool(
    OBSTACLE_POOL_CAPACITY,
  );
  private readonly scratchPose: HeadPose = createEmptyHeadPose();
  private readonly frame: EngineFrame = createEngineFrame("PREVIEW_STANDIN");

  private hazardSource: IHazardSource | null = null;
  private worldQuerySource: WorldQueryHazardSource | null = null;
  private poseProviderOverride: IPoseProvider | null = null;
  private ringRenderer: IRingRenderer | null = null;
  private audioSink: IAudioCueSink | null = null;

  private hasPrevPos = false;
  private prevPosX = 0;
  private prevPosY = 0;
  private prevPosZ = 0;
  private simulatedTrackingValid = true;
  private simulatedDepthAgeSec = 0;
  private prevState: EngineState = "CLEAR_PATH";
  private elapsedSec = 0;

  public static getInstance(): PeliPrismOrchestrator | null {
    return PeliPrismOrchestrator.instance;
  }

  public onAwake(): void {
    PeliPrismOrchestrator.instance = this;

    const bindCollaborators = (): void => {
      if (this.hazardSource === null) {
        const standInFallback =
          this.tunnelCourse !== undefined
            ? new StandInHazardSource(this.tunnelCourse)
            : null;
        // Auto-selects WorldQueryModule on SPECS 27 hardware; cleanly falls back to StandInHazardSource in Preview.
        const wq = new WorldQueryHazardSource(standInFallback);
        this.setHazardSource(wq);
      }

      if (this.horizonRingRenderer !== undefined && this.ringRenderer === null) {
        this.ringRenderer = this.horizonRingRenderer;
        if (typeof this.horizonRingRenderer.setLightingProfile === "function") {
          this.horizonRingRenderer.setLightingProfile(
            this.engine.getLightingProfile(),
          );
        }
      }

      if (
        this.spatialAudioCueAdapter !== undefined &&
        this.audioSink === null
      ) {
        this.audioSink = this.spatialAudioCueAdapter;
      }

      if (
        this.sikControlPillAdapter !== undefined &&
        typeof this.sikControlPillAdapter.bindOrchestrator === "function"
      ) {
        this.sikControlPillAdapter.bindOrchestrator(this);
      }

      if (
        this.tunnelMaskOverlay !== undefined &&
        typeof this.tunnelMaskOverlay.setRuntimeMode === "function"
      ) {
        this.tunnelMaskOverlay.setRuntimeMode(this.frame.mode);
        this.tunnelMaskOverlay.setTunnelDiameterDeg(
          this.engine.getTunnelDiameterDeg(),
        );
      }
    };

    bindCollaborators();
    const startEvent = this.createEvent("OnStartEvent");
    startEvent.bind(() => {
      bindCollaborators();
    });

    // Run in LateUpdateEvent so camera/DeviceTracking and Stand-In cart motion settle before zero-lag HUD projection.
    const updateEvent = this.createEvent("LateUpdateEvent");
    updateEvent.bind(() => {
      const dt = getDeltaTime();
      // Skip Lens Studio's single zero-dt T=0 bootstrap frame before first render tick.
      if (this.telemetry.getCount() === 0 && dt === 0) {
        return;
      }
      this.stepManual(dt, getTime());
    });
  }

  public setHazardSource(source: IHazardSource): void {
    this.hazardSource = source;
    this.worldQuerySource =
      source instanceof WorldQueryHazardSource ? source : null;
    this.engine.setMode(source.mode);
    if (this.tunnelMaskOverlay !== undefined) {
      this.tunnelMaskOverlay.setRuntimeMode(source.mode);
    }
  }

  public setPoseProviderOverride(provider: IPoseProvider | null): void {
    this.poseProviderOverride = provider;
  }

  public setRingRenderer(renderer: IRingRenderer | null): void {
    this.ringRenderer = renderer;
  }

  public setAudioCueSink(sink: IAudioCueSink | null): void {
    this.audioSink = sink;
  }

  public getRingRenderer(): IRingRenderer | null {
    return this.ringRenderer;
  }

  public getAudioCueSink(): IAudioCueSink | null {
    return this.audioSink;
  }

  public getStandIn(): TunnelCourseStandIn | undefined {
    return this.tunnelCourse;
  }

  public getMaskOverlay(): TunnelMaskOverlay | undefined {
    return this.tunnelMaskOverlay;
  }

  public getControlPill(): SikControlPillAdapter | undefined {
    return this.sikControlPillAdapter;
  }

  public getRuntimeMode(): RuntimeMode {
    return this.hazardSource?.mode ?? "PREVIEW_STANDIN";
  }

  /**
   * API-01 inline pose sampler reading native Lens Studio -Z viewing axis (ADR-0003).
   * // shortcut: inline pose sampler in orchestrator, extract to separate file only if a second camera rig is added
   */
  public samplePose(dtSec: number, outPose: HeadPose): void {
    outPose.dtSec = dtSec;
    outPose.trackingValid = this.simulatedTrackingValid;
    outPose.depthAgeSec = this.simulatedDepthAgeSec;

    if (this.cameraObject === undefined) {
      outPose.trackingValid = false;
      return;
    }

    const xf = this.cameraObject.getTransform();
    const pos = xf.getWorldPosition();
    // Lens Studio cameras look down -Z, which Transform exposes as .back (ADR-0003).
    const fwd = xf.back;
    const up = xf.up;
    const right = xf.right;

    outPose.pos.x = pos.x;
    outPose.pos.y = pos.y;
    outPose.pos.z = pos.z;
    outPose.forward.x = fwd.x;
    outPose.forward.y = fwd.y;
    outPose.forward.z = fwd.z;
    outPose.up.x = up.x;
    outPose.up.y = up.y;
    outPose.up.z = up.z;
    outPose.right.x = right.x;
    outPose.right.y = right.y;
    outPose.right.z = right.z;

    if (!this.hasPrevPos || !Number.isFinite(dtSec) || dtSec <= 0) {
      outPose.vel.x = 0;
      outPose.vel.y = 0;
      outPose.vel.z = 0;
      this.prevPosX = pos.x;
      this.prevPosY = pos.y;
      this.prevPosZ = pos.z;
      this.hasPrevPos = true;
      return;
    }

    const dx = pos.x - this.prevPosX;
    const dy = pos.y - this.prevPosY;
    const dz = pos.z - this.prevPosZ;
    this.prevPosX = pos.x;
    this.prevPosY = pos.y;
    this.prevPosZ = pos.z;

    const jumpCm = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (jumpCm > TELEPORT_JUMP_THRESHOLD_CM) {
      outPose.vel.x = 0;
      outPose.vel.y = 0;
      outPose.vel.z = 0;
      return;
    }

    const invDt = 1 / dtSec;
    let vx = dx * invDt;
    let vy = dy * invDt;
    let vz = dz * invDt;
    const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
    if (speed > MAX_FINITE_DIFF_SPEED_CM_S) {
      const scale = MAX_FINITE_DIFF_SPEED_CM_S / speed;
      vx *= scale;
      vy *= scale;
      vz *= scale;
    }

    outPose.vel.x = vx;
    outPose.vel.y = vy;
    outPose.vel.z = vz;
  }

  public resetVelocityFilter(): void {
    this.hasPrevPos = false;
    this.prevPosX = 0;
    this.prevPosY = 0;
    this.prevPosZ = 0;
  }

  /** Executes one complete zero-allocation orchestrator tick (used by UpdateEvent & tests). */
  public stepManual(dtSec: number, nowSec?: number): Readonly<EngineFrame> {
    const startMs = nowMs();
    const tSec = nowSec !== undefined ? nowSec : (this.elapsedSec += dtSec);

    const poseProvider: IPoseProvider = this.poseProviderOverride ?? this;
    poseProvider.samplePose(dtSec, this.scratchPose);
    if (!this.simulatedTrackingValid) {
      this.scratchPose.trackingValid = false;
    }
    if (
      this.simulatedDepthAgeSec > 0 &&
      (this.scratchPose.depthAgeSec === undefined ||
        this.simulatedDepthAgeSec > this.scratchPose.depthAgeSec)
    ) {
      this.scratchPose.depthAgeSec = this.simulatedDepthAgeSec;
    }

    if (this.worldQuerySource !== null) {
      this.worldQuerySource.setCurrentTimeSec(tSec);
    }

    const obstacleCount =
      this.hazardSource !== null
        ? this.hazardSource.sampleHazards(this.scratchPose, this.obstaclePool)
        : 0;

    // Hardware depth stall watchdog (> 500 ms) trips trackingValid = false -> State 3: TRACKING_PAUSED (R-01).
    if (
      this.worldQuerySource !== null &&
      this.worldQuerySource.mode === "HARDWARE_WORLD_QUERY"
    ) {
      const depthAge = this.worldQuerySource.getDepthAgeSec(tSec);
      this.scratchPose.depthAgeSec = depthAge;
      if (this.worldQuerySource.isHardwareStale(tSec)) {
        this.scratchPose.trackingValid = false;
      }
    }

    this.engine.step(
      this.scratchPose,
      this.obstaclePool,
      obstacleCount,
      tSec,
      this.frame,
    );

    const cpuMs = Math.max(0, nowMs() - startMs);
    this.telemetry.recordInPlace(this.frame, tSec, cpuMs);

    if (this.frame.state !== this.prevState) {
      const reason = !this.scratchPose.trackingValid
        ? "TRACKING_LOST"
        : this.scratchPose.depthAgeSec !== undefined &&
            this.scratchPose.depthAgeSec >
              PELIPRISM_CONFIG.DEPTH_STALE_TIMEOUT_SEC
          ? "DEPTH_STALE"
          : undefined;
      const line = this.telemetry.formatTransitionLog(
        this.prevState,
        this.frame,
        tSec,
        cpuMs,
        reason,
      );
      if (typeof print === "function") {
        print(line);
      }
      this.prevState = this.frame.state;
    }

    if (this.ringRenderer !== null) {
      this.ringRenderer.render(
        this.frame,
        this.engine.getTunnelDiameterDeg(),
        PELIPRISM_CONFIG.FOCAL_Z_CM,
      );
    }

    if (this.audioSink !== null) {
      if (this.frame.state === "TRACKING_PAUSED") {
        this.audioSink.emitCue(0, "TRACKING_PAUSED", tSec);
      } else if (
        this.frame.state === "PERIPHERAL_CUE" &&
        this.frame.activeArcCount > 0
      ) {
        const top = this.frame.activeArcs[0]!;
        this.audioSink.emitCue(top.clockDeg, top.urgency, tSec);
      }
    }

    return this.frame;
  }

  public getLastTelemetrySnapshot(): Readonly<TelemetrySnapshot> | null {
    return this.telemetry.getLastSnapshot();
  }

  public getTelemetryBuffer(): TelemetryRingBuffer {
    return this.telemetry;
  }

  public getLastFrame(): Readonly<EngineFrame> {
    return this.frame;
  }

  public getEngine(): PeliPrismEngine {
    return this.engine;
  }

  public setMaskEnabled(enabled: boolean): void {
    if (this.tunnelMaskOverlay !== undefined) {
      this.tunnelMaskOverlay.setEnabled(enabled);
    }
  }

  public toggleMaskEnabled(): boolean {
    if (this.tunnelMaskOverlay !== undefined) {
      return this.tunnelMaskOverlay.toggle();
    }
    return false;
  }

  public isMaskEnabled(): boolean {
    return this.tunnelMaskOverlay?.isEnabled() ?? false;
  }

  public cycleTunnelDiameterDeg(): TunnelPresetDeg {
    const next = this.engine.cycleTunnelDiameterDeg();
    if (this.tunnelMaskOverlay !== undefined) {
      this.tunnelMaskOverlay.setTunnelDiameterDeg(next);
    }
    return next;
  }

  public setLightingProfile(profile: LightingProfileId): void {
    this.engine.setLightingProfile(profile);
    if (this.horizonRingRenderer !== undefined) {
      this.horizonRingRenderer.setLightingProfile(profile);
    }
  }

  public setSimulatedTrackingValid(valid: boolean): void {
    this.simulatedTrackingValid = valid;
    if (!valid) {
      this.resetVelocityFilter();
    }
  }

  public setSimulatedDepthAgeSec(ageSec: number): void {
    this.simulatedDepthAgeSec = ageSec;
  }

  public setDeterministicCartTimeSec(sec: number | null): void {
    this.tunnelCourse?.setDeterministicCartTimeSec(sec);
  }

  public resetSession(): void {
    this.engine.reset();
    this.telemetry.reset();
    this.resetVelocityFilter();
    this.ringRenderer?.clear();
    this.spatialAudioCueAdapter?.reset();
    this.simulatedTrackingValid = true;
    this.simulatedDepthAgeSec = 0;
    this.prevState = "CLEAR_PATH";
    this.elapsedSec = 0;
  }
}
