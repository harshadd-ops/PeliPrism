/**
 * CourseFixtures.ts — Single Source of Truth for the 1:1 cm Preview corridor
 * (800 x 220 cm, native Lens Studio -Z forward) and cart_01 trajectory (E-09).
 */

import type { Vec3 } from "./PeliPrismConfig";

export type CourseObstacleId =
  | "cabinet_01"
  | "stool_01"
  | "doorway_left"
  | "doorway_right"
  | "cart_01";

export interface CourseObstacleDef {
  readonly id: CourseObstacleId;
  readonly label: string;
  readonly min: Readonly<Vec3>;
  readonly max: Readonly<Vec3>;
  readonly isDynamic: boolean;
}

/** 800 cm long (-Z forward), 220 cm wide (|X| = 110 > 45 cm clearance), 220 cm high. */
export const CORRIDOR_BOUNDS_CM = {
  minX: -110,
  maxX: 110,
  minY: 0,
  maxY: 220,
  minZ: -750,
  maxZ: 50,
  defaultEyeHeightCm: 160,
} as const;

/** Deterministic ping-pong trajectory for cart_01 across the corridor at 65 cm/s. */
export const CART_TRAJECTORY = {
  widthCm: 40,
  heightCm: 165,
  depthCm: 50,
  startXMinCm: 70,
  endXMinCm: -110,
  speedCmS: 65,
  minZCm: -655,
  maxZCm: -605,
} as const;

const CART_TRAVEL_CM =
  CART_TRAJECTORY.startXMinCm - CART_TRAJECTORY.endXMinCm;
const CART_HALF_PERIOD_SEC = CART_TRAVEL_CM / CART_TRAJECTORY.speedCmS;
const CART_FULL_PERIOD_SEC = CART_HALF_PERIOD_SEC * 2;

export const CANONICAL_CORRIDOR_OBSTACLES: readonly CourseObstacleDef[] = [
  {
    id: "cabinet_01",
    label: "Ajar Upper Cabinet Door (10 o'clock overhang)",
    min: { x: -64, y: 180, z: -220 },
    max: { x: -38, y: 206, z: -195 },
    isDynamic: false,
  },
  {
    id: "stool_01",
    label: "Low Stool (5 o'clock mid-shin hazard)",
    min: { x: 40, y: 0, z: -390 },
    max: { x: 64, y: 58, z: -365 },
    isDynamic: false,
  },
  {
    id: "doorway_left",
    label: "Narrow 78 cm Doorway Left Jamb",
    min: { x: -110, y: 0, z: -520 },
    max: { x: -39, y: 210, z: -505 },
    isDynamic: false,
  },
  {
    id: "doorway_right",
    label: "Narrow 78 cm Doorway Right Jamb",
    min: { x: 39, y: 0, z: -520 },
    max: { x: 110, y: 210, z: -505 },
    isDynamic: false,
  },
  {
    id: "cart_01",
    label: "Rolling Cross-Corridor Cart (3 o'clock dynamic)",
    min: {
      x: CART_TRAJECTORY.startXMinCm,
      y: 0,
      z: CART_TRAJECTORY.minZCm,
    },
    max: {
      x: CART_TRAJECTORY.startXMinCm + CART_TRAJECTORY.widthCm,
      y: CART_TRAJECTORY.heightCm,
      z: CART_TRAJECTORY.maxZCm,
    },
    isDynamic: true,
  },
] as const;

export function sampleCartXMinCm(elapsedSec: number): number {
  const phase =
    ((elapsedSec % CART_FULL_PERIOD_SEC) + CART_FULL_PERIOD_SEC) %
    CART_FULL_PERIOD_SEC;
  if (phase <= CART_HALF_PERIOD_SEC) {
    return CART_TRAJECTORY.startXMinCm - CART_TRAJECTORY.speedCmS * phase;
  }
  return (
    CART_TRAJECTORY.endXMinCm +
    CART_TRAJECTORY.speedCmS * (phase - CART_HALF_PERIOD_SEC)
  );
}

export function sampleCartVelXCmS(elapsedSec: number): number {
  const phase =
    ((elapsedSec % CART_FULL_PERIOD_SEC) + CART_FULL_PERIOD_SEC) %
    CART_FULL_PERIOD_SEC;
  return phase <= CART_HALF_PERIOD_SEC
    ? -CART_TRAJECTORY.speedCmS
    : CART_TRAJECTORY.speedCmS;
}
