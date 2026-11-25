/**
 * WorldQueryHazardSource.ts — Implements IHazardSource (API-02) for physical SPECS 27.
 * Casts a 16-ray sparse peripheral annulus (r_tunnel < theta_ecc <= 45 deg, 2 elevation
 * rings x 8 azimuth sectors) via WorldQueryModule with zero RGB camera pixel access
 * (ADR-0006), zero per-frame heap allocations, >= 0.50 confidence filtering, 30 cm proxy
 * AABBs, > 500 ms hardware stall watchdog, and Preview fallback to StandInHazardSource.
 */

import { degToRad, isFiniteVec3, len3 } from "../Core/MathPrimitives";
import {
  PELIPRISM_CONFIG,
  type RuntimeMode,
  type Vec3,
} from "../Core/PeliPrismConfig";
import type { HeadPose, ObstacleSnapshot } from "../Core/PeliPrismEngine";
import type { IHazardSource } from "../Ports/PeliPrismPorts";

export const WORLD_QUERY_RING_ANGLES_DEG = [18, 36] as const;
export const WORLD_QUERY_AZIMUTH_COUNT = 8;
export const WORLD_QUERY_RAY_COUNT =
  WORLD_QUERY_RING_ANGLES_DEG.length * WORLD_QUERY_AZIMUTH_COUNT;
export const PROXY_AABB_HALF_EXTENT_CM = 15; // 30 cm proxy AABB around depth hit point

interface RayDirectionLocal {
  readonly rx: number;
  readonly ry: number;
  readonly rz: number;
  readonly eccDeg: number;
}

interface RayHitSlot {
  readonly id: string;
  readonly pos: Vec3;
  readonly prevPos: Vec3;
  readonly vel: Vec3;
  confidence: number;
  lastHitSec: number;
  hasHit: boolean;
  hasPrevHit: boolean;
}

/**
 * Pure generator for the 16 sparse peripheral annulus ray directions in head basis
 * (2 elevation rings at 18 deg and 36 deg x 8 azimuth sectors; all strictly inside
 * r_tunnel < theta_ecc <= 45 deg).
 */
export function buildSparseAnnulusRayDirs(): readonly RayDirectionLocal[] {
  const dirs: RayDirectionLocal[] = [];
  for (let r = 0; r < WORLD_QUERY_RING_ANGLES_DEG.length; r++) {
    const eccDeg = WORLD_QUERY_RING_ANGLES_DEG[r]!;
    const eccRad = degToRad(eccDeg);
    const sinE = Math.sin(eccRad);
    const cosE = Math.cos(eccRad);
    for (let a = 0; a < WORLD_QUERY_AZIMUTH_COUNT; a++) {
      const clockRad = degToRad((a * 360) / WORLD_QUERY_AZIMUTH_COUNT);
      dirs.push({
        rx: sinE * Math.sin(clockRad),
        ry: sinE * Math.cos(clockRad),
        rz: cosE,
        eccDeg,
      });
    }
  }
  return dirs;
}

export interface WorldQuerySessionLike {
  hitTest(
    rayStart: vec3,
    rayEnd: vec3,
    hitCallback: (hit: WorldQueryHitTestResult | null) => void,
  ): void;
  start(): void;
  stop(): void;
}

export interface WorldQueryModuleLike {
  createHitTestSessionWithOptions(
    options: HitTestSessionOptions,
  ): WorldQuerySessionLike;
}

function nowSecSafe(): number {
  if (typeof getTime === "function") {
    return getTime();
  }
  return Date.now() * 0.001;
}

export class WorldQueryHazardSource implements IHazardSource {
  public readonly mode: RuntimeMode;

  private readonly rayDirs: readonly RayDirectionLocal[] =
    buildSparseAnnulusRayDirs();
  private readonly hitSlots: RayHitSlot[] = [];
  private readonly hitCallbacks: ((hit: WorldQueryHitTestResult | null) => void)[] =
    [];
  private readonly fallbackSource: IHazardSource | null;
  private readonly session: WorldQuerySessionLike | null;
  private readonly rayStartScratch: vec3 | null;
  private readonly rayEndScratch: vec3 | null;
  private readonly scratchNormal: Vec3 = { x: 0, y: 0, z: 0 };

  private lastHardwareResponseSec = -Infinity;
  private sessionStartedAtSec = 0;
  private currentTimeSec = 0;

  public constructor(
    fallbackSource: IHazardSource | null = null,
    injectedModule?: WorldQueryModuleLike | null,
  ) {
    this.fallbackSource = fallbackSource;

    for (let i = 0; i < this.rayDirs.length; i++) {
      this.hitSlots.push({
        id: `wq_ray_${i}`,
        pos: { x: 0, y: 0, z: 0 },
        prevPos: { x: 0, y: 0, z: 0 },
        vel: { x: 0, y: 0, z: 0 },
        confidence: 0,
        lastHitSec: -Infinity,
        hasHit: false,
        hasPrevHit: false,
      });
      // Pre-bind 16 callbacks once at construction (0 per-frame closure allocations).
      const slotIndex = i;
      this.hitCallbacks.push((hit) => {
        this.onRayHit(slotIndex, hit);
      });
    }

    this.rayStartScratch = typeof vec3 === "function" ? new vec3(0, 0, 0) : null;
    this.rayEndScratch = typeof vec3 === "function" ? new vec3(0, 0, 0) : null;

    const wqModule =
      injectedModule !== undefined
        ? injectedModule
        : this.tryLoadWorldQueryModule();

    if (wqModule !== null) {
      const options =
        typeof HitTestSessionOptions !== "undefined"
          ? HitTestSessionOptions.create()
          : ({ filter: true } as HitTestSessionOptions);
      options.filter = true;
      this.session = wqModule.createHitTestSessionWithOptions(options);
      this.session.start();
      this.mode = "HARDWARE_WORLD_QUERY";
      this.sessionStartedAtSec = nowSecSafe();
      this.lastHardwareResponseSec = this.sessionStartedAtSec;
    } else {
      // shortcut: fallback to StandInHazardSource in desktop Preview when WorldQueryModule is unavailable, upgrade to live SPECS 27 depth session on device
      this.session = null;
      this.mode = fallbackSource?.mode ?? "PREVIEW_STANDIN";
    }
  }

  public setCurrentTimeSec(nowSec: number): void {
    this.currentTimeSec = nowSec;
  }

  public getDepthAgeSec(nowSec: number = this.currentTimeSec): number {
    if (this.mode !== "HARDWARE_WORLD_QUERY") {
      return 0;
    }
    const refSec = Number.isFinite(this.lastHardwareResponseSec)
      ? this.lastHardwareResponseSec
      : this.sessionStartedAtSec;
    return Math.max(0, nowSec - refSec);
  }

  public isHardwareStale(nowSec: number = this.currentTimeSec): boolean {
    if (this.mode !== "HARDWARE_WORLD_QUERY") {
      return false;
    }
    return (
      this.getDepthAgeSec(nowSec) > PELIPRISM_CONFIG.DEPTH_STALE_TIMEOUT_SEC
    );
  }

  public sampleHazards(
    pose: Readonly<HeadPose>,
    outPool: ObstacleSnapshot[],
  ): number {
    if (this.session === null) {
      if (this.fallbackSource !== null) {
        return this.fallbackSource.sampleHazards(pose, outPool);
      }
      return 0;
    }

    const tSec = this.currentTimeSec > 0 ? this.currentTimeSec : nowSecSafe();
    this.currentTimeSec = tSec;

    if (
      pose.trackingValid &&
      isFiniteVec3(pose.pos) &&
      isFiniteVec3(pose.forward) &&
      isFiniteVec3(pose.up) &&
      isFiniteVec3(pose.right)
    ) {
      this.castSparseAnnulus(pose);
    }

    const maxRange = PELIPRISM_CONFIG.MAX_ACTIVE_RANGE_CM;
    const maxAge = PELIPRISM_CONFIG.DEPTH_STALE_TIMEOUT_SEC;
    let count = 0;

    for (let i = 0; i < this.hitSlots.length && count < outPool.length; i++) {
      const slot = this.hitSlots[i]!;
      if (!slot.hasHit) {
        continue;
      }
      if (slot.confidence < PELIPRISM_CONFIG.MIN_SOURCE_CONFIDENCE) {
        continue;
      }
      if (tSec - slot.lastHitSec > maxAge) {
        continue;
      }
      const dx = slot.pos.x - pose.pos.x;
      const dy = slot.pos.y - pose.pos.y;
      const dz = slot.pos.z - pose.pos.z;
      if (dx * dx + dy * dy + dz * dz > maxRange * maxRange) {
        continue;
      }

      const dst = outPool[count]!;
      dst.id = slot.id;
      dst.min.x = slot.pos.x - PROXY_AABB_HALF_EXTENT_CM;
      dst.min.y = slot.pos.y - PROXY_AABB_HALF_EXTENT_CM;
      dst.min.z = slot.pos.z - PROXY_AABB_HALF_EXTENT_CM;
      dst.max.x = slot.pos.x + PROXY_AABB_HALF_EXTENT_CM;
      dst.max.y = slot.pos.y + PROXY_AABB_HALF_EXTENT_CM;
      dst.max.z = slot.pos.z + PROXY_AABB_HALF_EXTENT_CM;
      dst.vel.x = slot.vel.x;
      dst.vel.y = slot.vel.y;
      dst.vel.z = slot.vel.z;
      dst.isDynamic =
        len3(slot.vel) >= PELIPRISM_CONFIG.DYNAMIC_SPEED_THRESHOLD_CM_S;
      dst.sourceConfidence = slot.confidence;
      count += 1;
    }

    return count;
  }

  public stop(): void {
    this.session?.stop();
  }

  private castSparseAnnulus(pose: Readonly<HeadPose>): void {
    if (
      this.session === null ||
      this.rayStartScratch === null ||
      this.rayEndScratch === null
    ) {
      return;
    }

    const range = PELIPRISM_CONFIG.MAX_ACTIVE_RANGE_CM;
    this.rayStartScratch.x = pose.pos.x;
    this.rayStartScratch.y = pose.pos.y;
    this.rayStartScratch.z = pose.pos.z;

    for (let i = 0; i < this.rayDirs.length; i++) {
      const dir = this.rayDirs[i]!;
      const wx =
        dir.rx * pose.right.x + dir.ry * pose.up.x + dir.rz * pose.forward.x;
      const wy =
        dir.rx * pose.right.y + dir.ry * pose.up.y + dir.rz * pose.forward.y;
      const wz =
        dir.rx * pose.right.z + dir.ry * pose.up.z + dir.rz * pose.forward.z;

      this.rayEndScratch.x = pose.pos.x + wx * range;
      this.rayEndScratch.y = pose.pos.y + wy * range;
      this.rayEndScratch.z = pose.pos.z + wz * range;

      this.session.hitTest(
        this.rayStartScratch,
        this.rayEndScratch,
        this.hitCallbacks[i]!,
      );
    }
  }

  private onRayHit(
    slotIndex: number,
    hit: WorldQueryHitTestResult | null,
  ): void {
    const slot = this.hitSlots[slotIndex];
    if (slot === undefined) {
      return;
    }

    const tSec = this.currentTimeSec > 0 ? this.currentTimeSec : nowSecSafe();

    if (hit === null || (typeof isNull === "function" && isNull(hit))) {
      slot.hasHit = false;
      slot.confidence = 0;
      return;
    }

    const p = hit.position;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) {
      slot.hasHit = false;
      slot.confidence = 0;
      return;
    }

    // Confidence derived strictly from geometric normal & finiteness (zero RGB camera access, ADR-0006).
    const n = hit.normal;
    this.scratchNormal.x = n.x;
    this.scratchNormal.y = n.y;
    this.scratchNormal.z = n.z;
    const normalLen = isFiniteVec3(this.scratchNormal)
      ? len3(this.scratchNormal)
      : 0;
    const confidence = normalLen >= 0.5 && normalLen <= 1.5 ? 0.9 : 0.35;

    if (slot.hasPrevHit) {
      const dt = tSec - slot.lastHitSec;
      if (dt > 1e-3 && dt <= PELIPRISM_CONFIG.DEPTH_STALE_TIMEOUT_SEC) {
        slot.vel.x = (p.x - slot.prevPos.x) / dt;
        slot.vel.y = (p.y - slot.prevPos.y) / dt;
        slot.vel.z = (p.z - slot.prevPos.z) / dt;
      } else {
        slot.vel.x = 0;
        slot.vel.y = 0;
        slot.vel.z = 0;
      }
    } else {
      slot.vel.x = 0;
      slot.vel.y = 0;
      slot.vel.z = 0;
    }

    slot.prevPos.x = p.x;
    slot.prevPos.y = p.y;
    slot.prevPos.z = p.z;
    slot.pos.x = p.x;
    slot.pos.y = p.y;
    slot.pos.z = p.z;
    slot.confidence = confidence;
    slot.lastHitSec = tSec;
    slot.hasHit = true;
    slot.hasPrevHit = true;

    if (confidence >= PELIPRISM_CONFIG.MIN_SOURCE_CONFIDENCE) {
      this.lastHardwareResponseSec = tSec;
    }
  }

  private tryLoadWorldQueryModule(): WorldQueryModuleLike | null {
    const isEditor =
      typeof global !== "undefined" &&
      global.deviceInfoSystem !== undefined &&
      global.deviceInfoSystem.isEditor();
    if (isEditor) {
      return null;
    }
    if (typeof require !== "function") {
      return null;
    }
    try {
      const mod = require("LensStudio:WorldQueryModule");
      if (
        mod !== null &&
        mod !== undefined &&
        typeof mod.createHitTestSessionWithOptions === "function"
      ) {
        return mod;
      }
      return null;
    } catch {
      return null;
    }
  }
}
