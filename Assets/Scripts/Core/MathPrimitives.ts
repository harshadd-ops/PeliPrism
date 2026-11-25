/**
 * MathPrimitives.ts — Canonical DRY registry for all trigonometry, vector ops,
 * optical ring sizing, 2D XZ Minkowski swept-AABB TTC, and basis-agnostic
 * retinal clock-face projection. Zero allocations on hot paths.
 */

import { PELIPRISM_CONFIG, type Vec3 } from "./PeliPrismConfig";

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const SIN_MAX_SENSOR_ECC = Math.sin(
  PELIPRISM_CONFIG.MAX_SENSOR_ECC_DEG * DEG_TO_RAD,
);

export interface HeadBasis {
  pos: Readonly<Vec3>;
  forward: Readonly<Vec3>;
  up: Readonly<Vec3>;
  right: Readonly<Vec3>;
}

export interface RetinalProjection {
  eccDeg: number;
  clockDeg: number;
  audioPan: number;
  distanceCm: number;
}

export function degToRad(deg: number): number {
  return deg * DEG_TO_RAD;
}

export function radToDeg(rad: number): number {
  return rad * RAD_TO_DEG;
}

export function wrap360(deg: number): number {
  const wrapped = ((deg % 360) + 360) % 360;
  return wrapped === 360 || wrapped === 0 ? 0 : wrapped;
}

export function angularDiffDeg(aDeg: number, bDeg: number): number {
  const diff = Math.abs(wrap360(aDeg) - wrap360(bDeg));
  return diff > 180 ? 360 - diff : diff;
}

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function isFiniteVec3(v: Readonly<Vec3>): boolean {
  return Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
}

export function dot3(a: Readonly<Vec3>, b: Readonly<Vec3>): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function sub3(a: Readonly<Vec3>, b: Readonly<Vec3>, out: Vec3): Vec3 {
  out.x = a.x - b.x;
  out.y = a.y - b.y;
  out.z = a.z - b.z;
  return out;
}

export function len3(v: Readonly<Vec3>): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}

export function closestPointOnAabb(
  point: Readonly<Vec3>,
  min: Readonly<Vec3>,
  max: Readonly<Vec3>,
  out: Vec3,
): Vec3 {
  out.x = clamp(point.x, min.x, max.x);
  out.y = clamp(point.y, min.y, max.y);
  out.z = clamp(point.z, min.z, max.z);
  return out;
}

/** Biological scotoma rim radius R_bio = Z * tan(D_tunnel / 2). */
export function computeBiologicalTunnelRadiusCm(
  tunnelDiamDeg: number,
  focalZCm: number = PELIPRISM_CONFIG.FOCAL_Z_CM,
): number {
  return focalZCm * Math.tan(degToRad(tunnelDiamDeg * 0.5));
}

/**
 * Inset Horizon Ring radius R_ring = Z * tan((D_tunnel / 2) * 0.832).
 * Keeps luminous arcs on healthy perimacular retina outside the 2.8 deg fovea (ADR-0004).
 */
export function computeHorizonRingRadiusCm(
  tunnelDiamDeg: number,
  focalZCm: number = PELIPRISM_CONFIG.FOCAL_Z_CM,
): number {
  return (
    focalZCm *
    Math.tan(degToRad(tunnelDiamDeg * 0.5 * PELIPRISM_CONFIG.RING_INSET_RATIO))
  );
}

/**
 * 2D XZ Minkowski-expanded AABB Kay-Kajiya swept ray-slab TTC with vertical body envelope
 * filter and zero-velocity proximity floor (R-05). Zero heap allocations.
 * // shortcut: 2D XZ Minkowski box + Y band [5..185 cm], upgrade to 3D swept capsule if stair/ramp pitch is added in v1
 */
export function computeSweptAabbTtcSec(
  headPos: Readonly<Vec3>,
  headVel: Readonly<Vec3>,
  aabbMin: Readonly<Vec3>,
  aabbMax: Readonly<Vec3>,
  obsVel: Readonly<Vec3>,
  bodyRadiusCm: number = PELIPRISM_CONFIG.BODY_CLEARANCE_RADIUS_CM,
  bodyYMinCm: number = PELIPRISM_CONFIG.BODY_Y_MIN_CM,
  bodyYMaxCm: number = PELIPRISM_CONFIG.BODY_Y_MAX_CM,
): number {
  if (
    !isFiniteVec3(headPos) ||
    !isFiniteVec3(headVel) ||
    !isFiniteVec3(aabbMin) ||
    !isFiniteVec3(aabbMax) ||
    !isFiniteVec3(obsVel)
  ) {
    return Infinity;
  }

  // Reject floor strips below 5 cm and high ceiling fixtures above 185 cm.
  if (aabbMax.y < bodyYMinCm || aabbMin.y > bodyYMaxCm) {
    return Infinity;
  }

  const cx = clamp(headPos.x, aabbMin.x, aabbMax.x);
  const cy = clamp(headPos.y, aabbMin.y, aabbMax.y);
  const cz = clamp(headPos.z, aabbMin.z, aabbMax.z);
  const dx = cx - headPos.x;
  const dy = cy - headPos.y;
  const dz = cz - headPos.z;
  const distCm = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (distCm > PELIPRISM_CONFIG.MAX_ACTIVE_RANGE_CM) {
    return Infinity;
  }

  // Zero-velocity lean-in protection bubble independent of speed (R-05).
  if (distCm < PELIPRISM_CONFIG.PROXIMITY_FLOOR_CM) {
    return 0;
  }

  const rvx = headVel.x - obsVel.x;
  const rvz = headVel.z - obsVel.z;
  const relSpeedXz = Math.sqrt(rvx * rvx + rvz * rvz);
  if (relSpeedXz < PELIPRISM_CONFIG.MIN_CLOSING_SPEED_CM_S) {
    return Infinity;
  }

  const expMinX = aabbMin.x - bodyRadiusCm;
  const expMaxX = aabbMax.x + bodyRadiusCm;
  const expMinZ = aabbMin.z - bodyRadiusCm;
  const expMaxZ = aabbMax.z + bodyRadiusCm;

  let tx0: number;
  let tx1: number;
  if (Math.abs(rvx) < 1e-6) {
    if (headPos.x < expMinX || headPos.x > expMaxX) {
      return Infinity;
    }
    tx0 = -Infinity;
    tx1 = Infinity;
  } else {
    const invX = 1 / rvx;
    const t1 = (expMinX - headPos.x) * invX;
    const t2 = (expMaxX - headPos.x) * invX;
    tx0 = t1 < t2 ? t1 : t2;
    tx1 = t1 < t2 ? t2 : t1;
  }

  let tz0: number;
  let tz1: number;
  if (Math.abs(rvz) < 1e-6) {
    if (headPos.z < expMinZ || headPos.z > expMaxZ) {
      return Infinity;
    }
    tz0 = -Infinity;
    tz1 = Infinity;
  } else {
    const invZ = 1 / rvz;
    const t1 = (expMinZ - headPos.z) * invZ;
    const t2 = (expMaxZ - headPos.z) * invZ;
    tz0 = t1 < t2 ? t1 : t2;
    tz1 = t1 < t2 ? t2 : t1;
  }

  const tEnter = tx0 > tz0 ? tx0 : tz0;
  const tExit = tx1 < tz1 ? tx1 : tz1;

  if (tExit < 0 || tEnter > tExit) {
    return Infinity;
  }

  if (tEnter < 0) {
    // Already inside the expanded XZ footprint: alert only if closing on obstacle.
    return dx * rvx + dz * rvz > 0 ? 0 : Infinity;
  }

  return tEnter;
}

/**
 * Basis-agnostic retinal clock-face projection (ADR-0003).
 * clockDeg: 0 = 12h up, 90 = 3h right, 180 = 6h down, 270 = 9h left, 300 = 10h upper-left.
 */
export function projectPointToHeadRetina(
  pose: Readonly<HeadBasis>,
  worldPt: Readonly<Vec3>,
  outRetina: RetinalProjection,
): RetinalProjection {
  const dx = worldPt.x - pose.pos.x;
  const dy = worldPt.y - pose.pos.y;
  const dz = worldPt.z - pose.pos.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (dist < 1e-6) {
    outRetina.eccDeg = 0;
    outRetina.clockDeg = 0;
    outRetina.audioPan = 0;
    outRetina.distanceCm = 0;
    return outRetina;
  }

  const invDist = 1 / dist;
  const ux = dx * invDist;
  const uy = dy * invDist;
  const uz = dz * invDist;

  const xl = ux * pose.right.x + uy * pose.right.y + uz * pose.right.z;
  const yl = ux * pose.up.x + uy * pose.up.y + uz * pose.up.z;
  const zf = ux * pose.forward.x + uy * pose.forward.y + uz * pose.forward.z;

  outRetina.eccDeg = radToDeg(Math.acos(clamp(zf, -1, 1)));
  outRetina.clockDeg =
    Math.abs(xl) < 1e-9 && Math.abs(yl) < 1e-9
      ? 0
      : wrap360(radToDeg(Math.atan2(xl, yl)));
  outRetina.audioPan = clamp(xl / SIN_MAX_SENSOR_ECC, -1, 1);
  outRetina.distanceCm = dist;

  return outRetina;
}
