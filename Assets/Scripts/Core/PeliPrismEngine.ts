/**
 * PeliPrismEngine.ts — Deterministic clinical mobility brain (M-01).
 * 4-state machine: CLEAR_PATH | PERIPHERAL_CUE | HAZARD_ACQUIRED | TRACKING_PAUSED.
 * Zero Lens Studio globals, zero LLM/network calls, zero hot-path allocations.
 */

import {
  LIGHTING_PROFILES,
  PELIPRISM_CONFIG,
  TUNNEL_PRESETS_DEG,
  VALID_TUNNEL_PRESETS_DEG,
  type AlertUrgency,
  type CueUrgency,
  type EngineState,
  type LightingProfileId,
  type RuntimeMode,
  type TunnelPresetDeg,
  type Vec3,
} from "./PeliPrismConfig";
import {
  clamp,
  closestPointOnAabb,
  computeHorizonRingRadiusCm,
  computeSweptAabbTtcSec,
  isFiniteVec3,
  len3,
  projectPointToHeadRetina,
  type RetinalProjection,
} from "./MathPrimitives";
import { GazeAckLatch } from "./GazeAckLatch";

export interface HeadPose {
  pos: Vec3;
  vel: Vec3;
  forward: Vec3;
  up: Vec3;
  right: Vec3;
  dtSec: number;
  trackingValid: boolean;
  /** Optional depth sample age in seconds; > 0.5 s trips TRACKING_PAUSED (R-01). */
  depthAgeSec?: number;
}

export interface ObstacleSnapshot {
  id: string;
  min: Vec3;
  max: Vec3;
  vel: Vec3;
  isDynamic: boolean;
  sourceConfidence: number;
}

export interface ActiveArc {
  hazardId: string;
  clockDeg: number;
  eccDeg: number;
  ttcSec: number;
  distanceCm: number;
  urgency: CueUrgency;
  doublePulse: boolean;
  audioPan: number;
  opacity: number;
}

export interface AcquiredContour {
  hazardId: string;
  min: Vec3;
  max: Vec3;
  remainingSec: number;
}

export interface EngineFrame {
  state: EngineState;
  mode: RuntimeMode;
  ringOpacity: number;
  ringRadiusCm: number;
  activeArcs: readonly ActiveArc[];
  activeArcCount: number;
  acquiredContours: readonly AcquiredContour[];
  acquiredContourCount: number;
  pauseGlyphVisible: boolean;
  highestUrgency: AlertUrgency;
}

interface MutableEngineFrame extends EngineFrame {
  activeArcs: ActiveArc[];
  acquiredContours: AcquiredContour[];
}

export function createEngineFrame(
  mode: RuntimeMode = "PREVIEW_STANDIN",
  tunnelDiamDeg: TunnelPresetDeg = PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG,
): EngineFrame {
  const activeArcs: ActiveArc[] = new Array<ActiveArc>(
    PELIPRISM_CONFIG.MAX_VISIBLE_ARCS,
  );
  for (let i = 0; i < PELIPRISM_CONFIG.MAX_VISIBLE_ARCS; i++) {
    activeArcs[i] = {
      hazardId: "",
      clockDeg: 0,
      eccDeg: 0,
      ttcSec: Infinity,
      distanceCm: Infinity,
      urgency: "CAUTION",
      doublePulse: false,
      audioPan: 0,
      opacity: 0,
    };
  }

  const acquiredContours: AcquiredContour[] = new Array<AcquiredContour>(
    PELIPRISM_CONFIG.MAX_ACQUIRED_CONTOURS,
  );
  for (let i = 0; i < PELIPRISM_CONFIG.MAX_ACQUIRED_CONTOURS; i++) {
    acquiredContours[i] = {
      hazardId: "",
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      remainingSec: 0,
    };
  }

  return {
    state: "CLEAR_PATH",
    mode,
    ringOpacity: 0,
    ringRadiusCm: computeHorizonRingRadiusCm(tunnelDiamDeg),
    activeArcs,
    activeArcCount: 0,
    acquiredContours,
    acquiredContourCount: 0,
    pauseGlyphVisible: false,
    highestUrgency: "NONE",
  };
}

function isValidPose(pose: Readonly<HeadPose>, nowSec: number): boolean {
  if (!pose.trackingValid) {
    return false;
  }
  if (!Number.isFinite(pose.dtSec) || pose.dtSec <= 0) {
    return false;
  }
  if (!Number.isFinite(nowSec)) {
    return false;
  }
  if (
    pose.depthAgeSec !== undefined &&
    (!Number.isFinite(pose.depthAgeSec) ||
      pose.depthAgeSec > PELIPRISM_CONFIG.DEPTH_STALE_TIMEOUT_SEC)
  ) {
    return false;
  }
  return (
    isFiniteVec3(pose.pos) &&
    isFiniteVec3(pose.vel) &&
    isFiniteVec3(pose.forward) &&
    isFiniteVec3(pose.up) &&
    isFiniteVec3(pose.right)
  );
}

function isValidObstacle(obs: Readonly<ObstacleSnapshot>): boolean {
  return (
    isFiniteVec3(obs.min) &&
    isFiniteVec3(obs.max) &&
    isFiniteVec3(obs.vel) &&
    Number.isFinite(obs.sourceConfidence)
  );
}

export class PeliPrismEngine {
  private tunnelDiamDeg: TunnelPresetDeg =
    PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG;
  private lightingProfile: LightingProfileId = "INDOOR";
  private mode: RuntimeMode = "PREVIEW_STANDIN";
  private paused = false;
  private consecutiveValidFrames = 0;

  private readonly latch = new GazeAckLatch();
  // shortcut: fadeTimers clears on CLEAR_PATH and non-threat exit, upgrade to fixed-slot table if WorldQuery emits unbounded IDs in Phase 4
  private readonly fadeTimers = new Map<string, number>();
  private readonly scratchClosest: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly scratchRetina: RetinalProjection = {
    eccDeg: 0,
    clockDeg: 0,
    audioPan: 0,
    distanceCm: 0,
  };
  private readonly defaultFrame: MutableEngineFrame;

  public constructor(mode: RuntimeMode = "PREVIEW_STANDIN") {
    this.mode = mode;
    this.defaultFrame = createEngineFrame(
      mode,
      this.tunnelDiamDeg,
    ) as MutableEngineFrame;
  }

  public step(
    pose: Readonly<HeadPose>,
    obstacles: readonly ObstacleSnapshot[],
    obstacleCount: number,
    nowSec: number,
    outFrame?: EngineFrame,
  ): EngineFrame {
    const frame = (outFrame ?? this.defaultFrame) as MutableEngineFrame;
    const ringRadiusCm = computeHorizonRingRadiusCm(this.tunnelDiamDeg);
    frame.mode = this.mode;
    frame.ringRadiusCm = ringRadiusCm;

    const safeCount = Math.min(Math.max(0, obstacleCount), obstacles.length);

    // Trust-boundary check: any tracking, depth, dt, or non-finite fault enters TRACKING_PAUSED (R-01).
    let inputFault = !isValidPose(pose, nowSec);
    if (!inputFault) {
      for (let i = 0; i < safeCount; i++) {
        const obs = obstacles[i];
        if (obs === undefined || !isValidObstacle(obs)) {
          inputFault = true;
          break;
        }
      }
    }

    if (inputFault) {
      this.paused = true;
      this.consecutiveValidFrames = 0;
      this.fadeTimers.clear();
      return this.writePausedFrame(frame);
    }

    // Require 3 consecutive valid frames before resuming from TRACKING_PAUSED (ADR-0004).
    if (this.paused) {
      this.consecutiveValidFrames += 1;
      if (this.consecutiveValidFrames < PELIPRISM_CONFIG.RECOVERY_VALID_FRAMES) {
        return this.writePausedFrame(frame);
      }
      this.paused = false;
    }

    const dt = Math.min(pose.dtSec, PELIPRISM_CONFIG.MAX_DT_SEC);
    const rTunnelDeg = this.tunnelDiamDeg * 0.5;
    const gain = LIGHTING_PROFILES[this.lightingProfile].gain;

    frame.activeArcCount = 0;
    frame.acquiredContourCount = 0;
    frame.pauseGlyphVisible = false;

    for (let i = 0; i < safeCount; i++) {
      const obs = obstacles[i]!;
      if (obs.sourceConfidence < PELIPRISM_CONFIG.MIN_SOURCE_CONFIDENCE) {
        continue;
      }

      closestPointOnAabb(pose.pos, obs.min, obs.max, this.scratchClosest);
      projectPointToHeadRetina(pose, this.scratchClosest, this.scratchRetina);

      const distCm = this.scratchRetina.distanceCm;
      const eccDeg = this.scratchRetina.eccDeg;
      const clockDeg = this.scratchRetina.clockDeg;
      const audioPan = this.scratchRetina.audioPan;
      const ttcSec = computeSweptAabbTtcSec(
        pose.pos,
        pose.vel,
        obs.min,
        obs.max,
        obs.vel,
      );

      const inBodyY =
        obs.max.y >= PELIPRISM_CONFIG.BODY_Y_MIN_CM &&
        obs.min.y <= PELIPRISM_CONFIG.BODY_Y_MAX_CM;
      const isProximityUrgent =
        inBodyY && distCm < PELIPRISM_CONFIG.PROXIMITY_FLOOR_CM;
      const isThreat =
        isProximityUrgent || ttcSec < PELIPRISM_CONFIG.TTC_CAUTION_SEC;
      const isDynamic =
        obs.isDynamic ||
        len3(obs.vel) >= PELIPRISM_CONFIG.DYNAMIC_SPEED_THRESHOLD_CM_S;

      if (eccDeg <= rTunnelDeg) {
        if (isThreat || this.latch.has(obs.id) || this.fadeTimers.has(obs.id)) {
          this.latch.update(
            obs.id,
            true,
            nowSec,
            dt,
            clockDeg,
            ttcSec,
            distCm,
            isDynamic,
          );
          if (this.fadeTimers.has(obs.id)) {
            this.fadeTimers.delete(obs.id);
          }
          const remaining = this.latch.getConfirmRemainingSec(obs.id);
          if (remaining > 0) {
            this.pushAcquiredContour(frame, obs, remaining);
          }
        }
        continue;
      }

      const latched = this.latch.update(
        obs.id,
        false,
        nowSec,
        dt,
        clockDeg,
        ttcSec,
        distCm,
        isDynamic,
      );

      if (latched) {
        if (this.fadeTimers.has(obs.id)) {
          this.fadeTimers.delete(obs.id);
        }
        const remaining = this.latch.getConfirmRemainingSec(obs.id);
        if (remaining > 0) {
          this.pushAcquiredContour(frame, obs, remaining);
        }
        continue;
      }

      if (!isThreat || eccDeg > PELIPRISM_CONFIG.MAX_SENSOR_ECC_DEG) {
        if (this.fadeTimers.has(obs.id)) {
          this.fadeTimers.delete(obs.id);
        }
        continue;
      }

      const effectiveTtc = isProximityUrgent ? 0 : ttcSec;
      const urgency: CueUrgency =
        isProximityUrgent || effectiveTtc < PELIPRISM_CONFIG.TTC_URGENT_SEC
          ? "URGENT"
          : "CAUTION";

      // 100 ms cubic ease-out fade-in prevents RP photoreceptor glare shock (R-03).
      const elapsed = (this.fadeTimers.get(obs.id) ?? 0) + dt;
      this.fadeTimers.set(obs.id, elapsed);
      const tNorm = clamp(elapsed / PELIPRISM_CONFIG.FADE_IN_SEC, 0, 1);
      const inv = 1 - tNorm;
      const opacity = (1 - inv * inv * inv) * gain;

      this.insertArcSorted(
        frame,
        obs.id,
        clockDeg,
        eccDeg,
        effectiveTtc,
        distCm,
        urgency,
        audioPan,
        opacity,
      );
    }

    if (frame.activeArcCount > 0) {
      let maxOpacity = 0;
      let highest: AlertUrgency = "CAUTION";
      for (let i = 0; i < frame.activeArcCount; i++) {
        const arc = frame.activeArcs[i]!;
        if (arc.opacity > maxOpacity) {
          maxOpacity = arc.opacity;
        }
        if (arc.urgency === "URGENT") {
          highest = "URGENT";
        }
      }
      frame.state = "PERIPHERAL_CUE";
      frame.ringOpacity = maxOpacity;
      frame.highestUrgency = highest;
    } else if (frame.acquiredContourCount > 0) {
      frame.state = "HAZARD_ACQUIRED";
      frame.ringOpacity = 0;
      frame.highestUrgency = "NONE";
    } else {
      frame.state = "CLEAR_PATH";
      frame.ringOpacity = 0;
      frame.highestUrgency = "NONE";
      if (this.fadeTimers.size > 0) {
        this.fadeTimers.clear();
      }
    }

    return frame;
  }

  public setTunnelDiameterDeg(deg: number): boolean {
    if (!Number.isFinite(deg)) {
      return false;
    }
    for (let i = 0; i < VALID_TUNNEL_PRESETS_DEG.length; i++) {
      if (VALID_TUNNEL_PRESETS_DEG[i] === deg) {
        this.tunnelDiamDeg = deg as TunnelPresetDeg;
        return true;
      }
    }
    return false;
  }

  public getTunnelDiameterDeg(): TunnelPresetDeg {
    return this.tunnelDiamDeg;
  }

  public cycleTunnelDiameterDeg(): TunnelPresetDeg {
    const idx = TUNNEL_PRESETS_DEG.indexOf(
      this.tunnelDiamDeg as (typeof TUNNEL_PRESETS_DEG)[number],
    );
    const nextIdx = idx < 0 ? 0 : (idx + 1) % TUNNEL_PRESETS_DEG.length;
    this.tunnelDiamDeg = TUNNEL_PRESETS_DEG[nextIdx]!;
    return this.tunnelDiamDeg;
  }

  public setLightingProfile(profile: LightingProfileId): void {
    this.lightingProfile = profile;
  }

  public getLightingProfile(): LightingProfileId {
    return this.lightingProfile;
  }

  public setMode(mode: RuntimeMode): void {
    this.mode = mode;
  }

  public isAcknowledged(hazardId: string): boolean {
    return this.latch.has(hazardId);
  }

  public reset(): void {
    this.paused = false;
    this.consecutiveValidFrames = 0;
    this.latch.reset();
    this.fadeTimers.clear();
    this.defaultFrame.state = "CLEAR_PATH";
    this.defaultFrame.ringOpacity = 0;
    this.defaultFrame.activeArcCount = 0;
    this.defaultFrame.acquiredContourCount = 0;
    this.defaultFrame.pauseGlyphVisible = false;
    this.defaultFrame.highestUrgency = "NONE";
  }

  private writePausedFrame(frame: MutableEngineFrame): EngineFrame {
    frame.state = "TRACKING_PAUSED";
    frame.ringOpacity = PELIPRISM_CONFIG.PAUSE_GLYPH_ALPHA;
    frame.activeArcCount = 0;
    frame.acquiredContourCount = 0;
    frame.pauseGlyphVisible = true;
    frame.highestUrgency = "NONE";
    return frame;
  }

  private pushAcquiredContour(
    frame: MutableEngineFrame,
    obs: Readonly<ObstacleSnapshot>,
    remainingSec: number,
  ): void {
    if (frame.acquiredContourCount >= PELIPRISM_CONFIG.MAX_ACQUIRED_CONTOURS) {
      return;
    }
    const slot = frame.acquiredContours[frame.acquiredContourCount]!;
    slot.hazardId = obs.id;
    slot.min.x = obs.min.x;
    slot.min.y = obs.min.y;
    slot.min.z = obs.min.z;
    slot.max.x = obs.max.x;
    slot.max.y = obs.max.y;
    slot.max.z = obs.max.z;
    slot.remainingSec = remainingSec;
    frame.acquiredContourCount += 1;
  }

  private insertArcSorted(
    frame: MutableEngineFrame,
    hazardId: string,
    clockDeg: number,
    eccDeg: number,
    ttcSec: number,
    distanceCm: number,
    urgency: CueUrgency,
    audioPan: number,
    opacity: number,
  ): void {
    const cap = PELIPRISM_CONFIG.MAX_VISIBLE_ARCS;
    let insertAt = frame.activeArcCount;

    for (let i = 0; i < frame.activeArcCount; i++) {
      const cur = frame.activeArcs[i]!;
      if (
        ttcSec < cur.ttcSec ||
        (ttcSec === cur.ttcSec && distanceCm < cur.distanceCm)
      ) {
        insertAt = i;
        break;
      }
    }

    if (insertAt >= cap) {
      return;
    }

    const newCount =
      frame.activeArcCount < cap ? frame.activeArcCount + 1 : cap;
    for (let j = newCount - 1; j > insertAt; j--) {
      const dst = frame.activeArcs[j]!;
      const src = frame.activeArcs[j - 1]!;
      dst.hazardId = src.hazardId;
      dst.clockDeg = src.clockDeg;
      dst.eccDeg = src.eccDeg;
      dst.ttcSec = src.ttcSec;
      dst.distanceCm = src.distanceCm;
      dst.urgency = src.urgency;
      dst.doublePulse = src.doublePulse;
      dst.audioPan = src.audioPan;
      dst.opacity = src.opacity;
    }

    const target = frame.activeArcs[insertAt]!;
    target.hazardId = hazardId;
    target.clockDeg = clockDeg;
    target.eccDeg = eccDeg;
    target.ttcSec = ttcSec;
    target.distanceCm = distanceCm;
    target.urgency = urgency;
    target.doublePulse = urgency === "URGENT";
    target.audioPan = audioPan;
    target.opacity = opacity;
    frame.activeArcCount = newCount;
  }
}
