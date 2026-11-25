/**
 * PeliPrismPorts.ts — All 4 thin hexagonal port interfaces (API-01..API-04).
 * Depends exclusively on Core/ types; zero Lens Studio or Node globals (ADR-0002).
 */

import type {
  CueUrgency,
  RuntimeMode,
  TunnelPresetDeg,
} from "../Core/PeliPrismConfig";
import type {
  EngineFrame,
  HeadPose,
  ObstacleSnapshot,
} from "../Core/PeliPrismEngine";

/** API-01: Samples 6DoF head pose, finite-difference velocity, and SLAM validity. */
export interface IPoseProvider {
  samplePose(dtSec: number, outPose: HeadPose): void;
  resetVelocityFilter(): void;
}

/** API-02: Populates caller-allocated obstacle pool; returns active count (0..outPool.length). */
export interface IHazardSource {
  readonly mode: RuntimeMode;
  sampleHazards(pose: Readonly<HeadPose>, outPool: ObstacleSnapshot[]): number;
}

/** API-03: Renders Z = 110 cm binocular Horizon Ring arcs, 12h pause glyph, and 1:1 cyan contours. */
export interface IRingRenderer {
  render(
    frame: Readonly<EngineFrame>,
    tunnelDiamDeg: TunnelPresetDeg,
    focalZCm: number,
  ): void;
  clear(): void;
}

export type AudioCueKind = CueUrgency | "TRACKING_PAUSED";

/** API-04: Emits azimuth-panned stereo cues and TRACKING_PAUSED descending chimes. */
export interface IAudioCueSink {
  emitCue(clockDeg: number, kind: AudioCueKind, nowSec: number): void;
  setGain(gain: number): void;
  setEnabled(enabled: boolean): void;
}
