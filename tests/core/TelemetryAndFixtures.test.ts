import { describe, expect, it } from "vitest";
import { PELIPRISM_CONFIG } from "../../Assets/Scripts/Core/PeliPrismConfig";
import { TelemetryRingBuffer } from "../../Assets/Scripts/Core/TelemetryBuffer";
import {
  CANONICAL_CORRIDOR_OBSTACLES,
  CART_TRAJECTORY,
  CORRIDOR_BOUNDS_CM,
  sampleCartVelXCmS,
  sampleCartXMinCm,
} from "../../Assets/Scripts/Core/CourseFixtures";
import {
  createEngineFrame,
  PeliPrismEngine,
  type HeadPose,
  type ObstacleSnapshot,
} from "../../Assets/Scripts/Core/PeliPrismEngine";

describe("TelemetryRingBuffer, CourseFixtures & Performance Benchmark", () => {
  it("22. wraps TelemetryRingBuffer cleanly at 256 slots after 300 frames with zero backing resize", () => {
    const buffer = new TelemetryRingBuffer();
    const frame = createEngineFrame();

    expect(buffer.capacity).toBe(PELIPRISM_CONFIG.TELEMETRY_BUFFER_CAPACITY);
    expect(buffer.getLastSnapshot()).toBeNull();

    for (let i = 1; i <= 300; i++) {
      buffer.recordInPlace(frame, i * 0.016, 0.08);
    }

    expect(buffer.getBackingLength()).toBe(256);
    expect(buffer.getCount()).toBe(256);

    const last = buffer.getLastSnapshot();
    expect(last).not.toBeNull();
    expect(last!.seq).toBe(300);
    expect(last!.timestampSec).toBeCloseTo(300 * 0.016, 4);
    expect(last!.state).toBe("CLEAR_PATH");
    expect(last!.minTtcSec).toBe(Infinity);

    const recent = buffer.getRecentSnapshots(3);
    expect(recent.length).toBe(3);
    expect(recent[0]!.seq).toBe(298);
    expect(recent[2]!.seq).toBe(300);

    const log = buffer.formatTransitionLog("CLEAR_PATH", frame, 4.8, 0.08);
    expect(log).toContain("[PeliPrism][T=4.80s] STATE CLEAR_PATH -> CLEAR_PATH");

    const engine = new PeliPrismEngine();
    const cueFrame = createEngineFrame();
    const cabinet = CANONICAL_CORRIDOR_OBSTACLES[0]!;
    engine.step(
      {
        pos: { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -70 },
        vel: { x: 0, y: 0, z: -38 },
        forward: { x: 0, y: 0, z: -1 },
        up: { x: 0, y: 1, z: 0 },
        right: { x: 1, y: 0, z: 0 },
        dtSec: 0.05,
        trackingValid: true,
      },
      [
        {
          id: cabinet.id,
          min: { ...cabinet.min },
          max: { ...cabinet.max },
          vel: { x: 0, y: 0, z: 0 },
          isDynamic: false,
          sourceConfidence: 1.0,
        },
      ],
      1,
      1.0,
      cueFrame,
    );
    buffer.recordInPlace(cueFrame, 5.0, 0.11);
    expect(buffer.getLastSnapshot()!.minTtcSec).toBeLessThan(
      PELIPRISM_CONFIG.TTC_CAUTION_SEC,
    );
    expect(
      buffer.formatTransitionLog("CLEAR_PATH", cueFrame, 5.0, 0.11),
    ).toContain("id=cabinet_01");

    engine.step(
      {
        pos: { x: 0, y: 160, z: 0 },
        vel: { x: 0, y: 0, z: 0 },
        forward: { x: 0, y: 0, z: -1 },
        up: { x: 0, y: 1, z: 0 },
        right: { x: 1, y: 0, z: 0 },
        dtSec: 0.016,
        trackingValid: false,
      },
      [],
      0,
      5.1,
      cueFrame,
    );
    expect(
      buffer.formatTransitionLog(
        "PERIPHERAL_CUE",
        cueFrame,
        5.1,
        0.04,
        "SLAM_LOST",
      ),
    ).toContain("reason=SLAM_LOST");

    buffer.reset();
    expect(buffer.getCount()).toBe(0);
    expect(buffer.getLastSnapshot()).toBeNull();
  });

  it("23. keeps all canonical corridor obstacles inside -Z corridor bounds and cart_01 continuous across t in [0, 10 s]", () => {
    expect(CANONICAL_CORRIDOR_OBSTACLES.length).toBe(5);

    for (const obs of CANONICAL_CORRIDOR_OBSTACLES) {
      expect(obs.min.x).toBeGreaterThanOrEqual(CORRIDOR_BOUNDS_CM.minX);
      expect(obs.max.x).toBeLessThanOrEqual(CORRIDOR_BOUNDS_CM.maxX);
      expect(obs.min.y).toBeGreaterThanOrEqual(CORRIDOR_BOUNDS_CM.minY);
      expect(obs.max.y).toBeLessThanOrEqual(CORRIDOR_BOUNDS_CM.maxY);
      expect(obs.min.z).toBeGreaterThanOrEqual(CORRIDOR_BOUNDS_CM.minZ);
      expect(obs.max.z).toBeLessThanOrEqual(CORRIDOR_BOUNDS_CM.maxZ);
      expect(obs.min.x).toBeLessThan(obs.max.x);
      expect(obs.min.y).toBeLessThan(obs.max.y);
      expect(obs.min.z).toBeLessThan(obs.max.z);
    }

    const dt = 0.05;
    let prevX = sampleCartXMinCm(0);
    expect(prevX).toBe(CART_TRAJECTORY.startXMinCm);
    expect(sampleCartVelXCmS(0)).toBe(-CART_TRAJECTORY.speedCmS);

    const maxStepCm = CART_TRAJECTORY.speedCmS * dt + 1e-6;
    for (let step = 1; step <= 200; step++) {
      const t = step * dt;
      const xMin = sampleCartXMinCm(t);
      const velX = sampleCartVelXCmS(t);

      expect(Number.isFinite(xMin)).toBe(true);
      expect(xMin).toBeGreaterThanOrEqual(CORRIDOR_BOUNDS_CM.minX - 1e-6);
      expect(xMin + CART_TRAJECTORY.widthCm).toBeLessThanOrEqual(
        CORRIDOR_BOUNDS_CM.maxX + 1e-6,
      );
      expect(Math.abs(velX)).toBe(CART_TRAJECTORY.speedCmS);
      expect(Math.abs(xMin - prevX)).toBeLessThanOrEqual(maxStepCm);
      // Determinism check
      expect(sampleCartXMinCm(t)).toBe(xMin);
      prevX = xMin;
    }
  });

  it("24. executes 1,000 consecutive PeliPrismEngine.step() ticks in < 200 ms (< 0.20 ms/frame)", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const buffer = new TelemetryRingBuffer();

    const pool: ObstacleSnapshot[] = CANONICAL_CORRIDOR_OBSTACLES.map((o) => ({
      id: o.id,
      min: { x: o.min.x, y: o.min.y, z: o.min.z },
      max: { x: o.max.x, y: o.max.y, z: o.max.z },
      vel: { x: 0, y: 0, z: 0 },
      isDynamic: o.isDynamic,
      sourceConfidence: 1.0,
    }));
    const cartSlot = pool.find((o) => o.id === "cart_01")!;

    const pose: HeadPose = {
      pos: { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: 0 },
      vel: { x: 0, y: 0, z: -75 },
      forward: { x: 0, y: 0, z: -1 },
      up: { x: 0, y: 1, z: 0 },
      right: { x: 1, y: 0, z: 0 },
      dtSec: 1 / 60,
      trackingValid: true,
    };

    const nowMs = (): number =>
      (globalThis as { performance?: { now(): number } }).performance?.now() ??
      Date.now();

    const startMs = nowMs();
    for (let i = 0; i < 1000; i++) {
      const t = i / 60;
      pose.pos.z = -((i * 0.75) % 650);
      const cartX = sampleCartXMinCm(t);
      cartSlot.min.x = cartX;
      cartSlot.max.x = cartX + CART_TRAJECTORY.widthCm;
      cartSlot.vel.x = sampleCartVelXCmS(t);

      engine.step(pose, pool, pool.length, t, frame);
      buffer.recordInPlace(frame, t, 0);
    }
    const elapsedMs = nowMs() - startMs;

    expect(elapsedMs).toBeLessThan(200);
    expect(buffer.getLastSnapshot()?.seq).toBe(1000);
  });
});
