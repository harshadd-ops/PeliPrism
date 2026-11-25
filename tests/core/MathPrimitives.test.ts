import { describe, expect, it } from "vitest";
import {
  PELIPRISM_CONFIG,
  type Vec3,
} from "../../Assets/Scripts/Core/PeliPrismConfig";
import {
  closestPointOnAabb,
  computeBiologicalTunnelRadiusCm,
  computeHorizonRingRadiusCm,
  computeSweptAabbTtcSec,
  dot3,
  projectPointToHeadRetina,
  sub3,
  type HeadBasis,
  type RetinalProjection,
} from "../../Assets/Scripts/Core/MathPrimitives";
import {
  CANONICAL_CORRIDOR_OBSTACLES,
  CART_TRAJECTORY,
  CORRIDOR_BOUNDS_CM,
} from "../../Assets/Scripts/Core/CourseFixtures";

function getFixture(id: string) {
  const found = CANONICAL_CORRIDOR_OBSTACLES.find((o) => o.id === id);
  if (found === undefined) {
    throw new Error(`Missing fixture: ${id}`);
  }
  return found;
}

/** Deterministic PRNG for reproducible 500-seed SO(3) rotation tests. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rotates v around unit axis k by angleRad (Rodrigues' SO(3) formula). */
function rotateAxisAngle(v: Readonly<Vec3>, k: Readonly<Vec3>, angleRad: number): Vec3 {
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const dotKV = k.x * v.x + k.y * v.y + k.z * v.z;
  const cx = k.y * v.z - k.z * v.y;
  const cy = k.z * v.x - k.x * v.z;
  const cz = k.x * v.y - k.y * v.x;
  return {
    x: v.x * cosA + cx * sinA + k.x * dotKV * (1 - cosA),
    y: v.y * cosA + cy * sinA + k.y * dotKV * (1 - cosA),
    z: v.z * cosA + cz * sinA + k.z * dotKV * (1 - cosA),
  };
}

describe("MathPrimitives — Optical, Kinematic & SO(3) Invariants", () => {
  it("1. computes Horizon Ring radii (6.40 / 8.00 / 9.61 cm) strictly outside 2.8 deg fovea", () => {
    const r8 = computeHorizonRingRadiusCm(8, PELIPRISM_CONFIG.FOCAL_Z_CM);
    const r10 = computeHorizonRingRadiusCm(10, PELIPRISM_CONFIG.FOCAL_Z_CM);
    const r12 = computeHorizonRingRadiusCm(12, PELIPRISM_CONFIG.FOCAL_Z_CM);
    const r15 = computeHorizonRingRadiusCm(15, PELIPRISM_CONFIG.FOCAL_Z_CM);

    expect(Math.abs(r8 - 6.4)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(r10 - 8.0)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(r12 - 9.61)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(r15 - 12.03)).toBeLessThanOrEqual(0.02);

    const halfStroke = PELIPRISM_CONFIG.CRESCENT_STROKE_CM * 0.5;
    expect(r8 - halfStroke).toBeGreaterThan(
      PELIPRISM_CONFIG.FOVEA_EXCLUSION_RADIUS_CM,
    );
  });

  it("2. computes biological scotoma rim radii (7.69 / 9.62 / 11.56 cm) strictly wider than Horizon Ring", () => {
    const bio8 = computeBiologicalTunnelRadiusCm(8, PELIPRISM_CONFIG.FOCAL_Z_CM);
    const bio10 = computeBiologicalTunnelRadiusCm(10, PELIPRISM_CONFIG.FOCAL_Z_CM);
    const bio12 = computeBiologicalTunnelRadiusCm(12, PELIPRISM_CONFIG.FOCAL_Z_CM);

    expect(Math.abs(bio8 - 7.69)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(bio10 - 9.62)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(bio12 - 11.56)).toBeLessThanOrEqual(0.02);

    for (const deg of [8, 10, 12, 15]) {
      expect(computeHorizonRingRadiusCm(deg)).toBeLessThan(
        computeBiologicalTunnelRadiusCm(deg),
      );
    }
  });

  it("3. suppresses parallel corridor walls (|X| = 110 cm) when walking straight down -Z", () => {
    const headPos: Vec3 = { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: 0 };
    const headVel: Vec3 = { x: 0, y: 0, z: -75 };
    const zeroVel: Vec3 = { x: 0, y: 0, z: 0 };

    const leftWallTtc = computeSweptAabbTtcSec(
      headPos,
      headVel,
      { x: CORRIDOR_BOUNDS_CM.minX - 10, y: 0, z: CORRIDOR_BOUNDS_CM.minZ },
      { x: CORRIDOR_BOUNDS_CM.minX, y: CORRIDOR_BOUNDS_CM.maxY, z: CORRIDOR_BOUNDS_CM.maxZ },
      zeroVel,
    );
    const rightWallTtc = computeSweptAabbTtcSec(
      headPos,
      headVel,
      { x: CORRIDOR_BOUNDS_CM.maxX, y: 0, z: CORRIDOR_BOUNDS_CM.minZ },
      { x: CORRIDOR_BOUNDS_CM.maxX + 10, y: CORRIDOR_BOUNDS_CM.maxY, z: CORRIDOR_BOUNDS_CM.maxZ },
      zeroVel,
    );

    expect(leftWallTtc).toBe(Infinity);
    expect(rightWallTtc).toBe(Infinity);
  });

  it("4. computes exact closing TTC ~ 2.1 s for cabinet_01 head-on overhang path", () => {
    const cabinet = getFixture("cabinet_01");
    const headPos: Vec3 = { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: 7.5 };
    const headVel: Vec3 = { x: 0, y: 0, z: -75 };
    const zeroVel: Vec3 = { x: 0, y: 0, z: 0 };

    const ttc = computeSweptAabbTtcSec(
      headPos,
      headVel,
      cabinet.min,
      cabinet.max,
      zeroVel,
    );

    expect(ttc).toBeCloseTo(2.1, 2);
    expect(ttc).toBeLessThan(PELIPRISM_CONFIG.TTC_CAUTION_SEC);
    expect(ttc).toBeGreaterThanOrEqual(PELIPRISM_CONFIG.TTC_URGENT_SEC);
  });

  it("5. filters out high ceiling fixtures (Y > 185 cm) and flat floor strips (Y < 5 cm)", () => {
    const headPos: Vec3 = { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: 0 };
    const headVel: Vec3 = { x: 0, y: 0, z: -75 };
    const zeroVel: Vec3 = { x: 0, y: 0, z: 0 };

    const ceilingTtc = computeSweptAabbTtcSec(
      headPos,
      headVel,
      { x: -20, y: 195, z: -160 },
      { x: 20, y: 215, z: -130 },
      zeroVel,
    );
    const floorStripTtc = computeSweptAabbTtcSec(
      headPos,
      headVel,
      { x: -20, y: 0, z: -160 },
      { x: 20, y: 3, z: -130 },
      zeroVel,
    );

    expect(ceilingTtc).toBe(Infinity);
    expect(floorStripTtc).toBe(Infinity);

    // Non-finite input, out-of-range (> 350 cm), receding, and slow speed (< 15 cm/s) all return Infinity
    expect(
      computeSweptAabbTtcSec(
        { x: Number.NaN, y: 160, z: 0 },
        headVel,
        { x: -10, y: 150, z: -150 },
        { x: 10, y: 170, z: -120 },
        zeroVel,
      ),
    ).toBe(Infinity);
    expect(
      computeSweptAabbTtcSec(
        headPos,
        headVel,
        { x: -10, y: 150, z: -500 },
        { x: 10, y: 170, z: -480 },
        zeroVel,
      ),
    ).toBe(Infinity);
    expect(
      computeSweptAabbTtcSec(
        headPos,
        { x: 0, y: 0, z: -5 },
        { x: -10, y: 150, z: -150 },
        { x: 10, y: 170, z: -120 },
        zeroVel,
      ),
    ).toBe(Infinity);
    expect(
      computeSweptAabbTtcSec(
        headPos,
        { x: 0, y: 0, z: 75 },
        { x: -10, y: 150, z: -150 },
        { x: 10, y: 170, z: -120 },
        zeroVel,
      ),
    ).toBe(Infinity);
  });

  it("6. computes oblique relative-velocity TTC < 1.5 s for crossing dynamic cart_01", () => {
    const cart = getFixture("cart_01");
    const headPos: Vec3 = { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -470 };
    const headVel: Vec3 = { x: 0, y: 0, z: -75 };
    const cartVel: Vec3 = { x: -CART_TRAJECTORY.speedCmS, y: 0, z: 0 };

    const ttc = computeSweptAabbTtcSec(
      headPos,
      headVel,
      cart.min,
      cart.max,
      cartVel,
    );

    expect(ttc).toBeCloseTo(1.2, 2);
    expect(ttc).toBeLessThan(PELIPRISM_CONFIG.TTC_URGENT_SEC);
  });

  it("7. maps cabinet_01 to 10h (300 +/- 10 deg), stool_01 to 5h (150 +/- 15 deg), and cart_01 to 3h (90 +/- 10 deg) under -Z forward", () => {
    const cabinet = getFixture("cabinet_01");
    const stool = getFixture("stool_01");
    const cart = getFixture("cart_01");

    const closest: Vec3 = { x: 0, y: 0, z: 0 };
    const retina: RetinalProjection = {
      eccDeg: 0,
      clockDeg: 0,
      audioPan: 0,
      distanceCm: 0,
    };

    const basisAt = (z: number): HeadBasis => ({
      pos: { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z },
      forward: { x: 0, y: 0, z: -1 },
      up: { x: 0, y: 1, z: 0 },
      right: { x: 1, y: 0, z: 0 },
    });

    // cabinet_01 -> 10 o'clock (300 +/- 10 deg), negative left-ear audioPan
    const cabPose = basisAt(-70);
    closestPointOnAabb(cabPose.pos, cabinet.min, cabinet.max, closest);
    projectPointToHeadRetina(cabPose, closest, retina);
    expect(retina.clockDeg).toBeGreaterThanOrEqual(290);
    expect(retina.clockDeg).toBeLessThanOrEqual(310);
    expect(retina.audioPan).toBeLessThan(0);

    // stool_01 -> 5 o'clock (150 +/- 15 deg)
    const stoolPose = basisAt(-200);
    closestPointOnAabb(stoolPose.pos, stool.min, stool.max, closest);
    projectPointToHeadRetina(stoolPose, closest, retina);
    expect(retina.clockDeg).toBeGreaterThanOrEqual(135);
    expect(retina.clockDeg).toBeLessThanOrEqual(165);
    expect(retina.audioPan).toBeGreaterThan(0);

    // cart_01 -> 3 o'clock (90 +/- 10 deg), positive right-ear audioPan > 0.5
    const cartPose = basisAt(-470);
    closestPointOnAabb(cartPose.pos, cart.min, cart.max, closest);
    projectPointToHeadRetina(cartPose, closest, retina);
    expect(retina.clockDeg).toBeGreaterThanOrEqual(80);
    expect(retina.clockDeg).toBeLessThanOrEqual(100);
    expect(retina.audioPan).toBeGreaterThan(0.5);

    // Coincident point and canonical dot3/sub3 zero-alloc helpers
    projectPointToHeadRetina(cartPose, cartPose.pos, retina);
    expect(retina.distanceCm).toBe(0);
    expect(retina.eccDeg).toBe(0);
    const diff: Vec3 = { x: 0, y: 0, z: 0 };
    sub3({ x: 3, y: 4, z: 0 }, { x: 1, y: 1, z: 0 }, diff);
    expect(dot3(diff, { x: 1, y: 0, z: 0 })).toBe(2);
  });

  it("8. satisfies 500-seed SO(3) rigid-rotation invariance within 1e-4 deg", () => {
    const rng = mulberry32(20261125);
    const baseForward: Vec3 = { x: 0, y: 0, z: -1 };
    const baseUp: Vec3 = { x: 0, y: 1, z: 0 };
    const baseRight: Vec3 = { x: 1, y: 0, z: 0 };
    const baseRelPt: Vec3 = { x: -38, y: 20, z: -125 };

    const refOut: RetinalProjection = {
      eccDeg: 0,
      clockDeg: 0,
      audioPan: 0,
      distanceCm: 0,
    };
    projectPointToHeadRetina(
      {
        pos: { x: 0, y: 0, z: 0 },
        forward: baseForward,
        up: baseUp,
        right: baseRight,
      },
      baseRelPt,
      refOut,
    );

    const rotOut: RetinalProjection = {
      eccDeg: 0,
      clockDeg: 0,
      audioPan: 0,
      distanceCm: 0,
    };

    for (let seed = 0; seed < 500; seed++) {
      // Sample uniform random unit axis k and rotation angle in [0, 2pi)
      const u = rng() * 2 - 1;
      const phi = rng() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const axis: Vec3 = { x: s * Math.cos(phi), y: s * Math.sin(phi), z: u };
      const angle = rng() * Math.PI * 2;

      const headPos: Vec3 = {
        x: (rng() - 0.5) * 400,
        y: (rng() - 0.5) * 200,
        z: (rng() - 0.5) * 800,
      };
      const rotRel = rotateAxisAngle(baseRelPt, axis, angle);
      const worldPt: Vec3 = {
        x: headPos.x + rotRel.x,
        y: headPos.y + rotRel.y,
        z: headPos.z + rotRel.z,
      };

      projectPointToHeadRetina(
        {
          pos: headPos,
          forward: rotateAxisAngle(baseForward, axis, angle),
          up: rotateAxisAngle(baseUp, axis, angle),
          right: rotateAxisAngle(baseRight, axis, angle),
        },
        worldPt,
        rotOut,
      );

      expect(Math.abs(rotOut.eccDeg - refOut.eccDeg)).toBeLessThan(1e-4);
      expect(Math.abs(rotOut.clockDeg - refOut.clockDeg)).toBeLessThan(1e-4);
      expect(Math.abs(rotOut.audioPan - refOut.audioPan)).toBeLessThan(1e-4);
      expect(Math.abs(rotOut.distanceCm - refOut.distanceCm)).toBeLessThan(1e-4);
    }
  });
});
