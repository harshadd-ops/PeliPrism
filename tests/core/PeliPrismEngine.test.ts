import { describe, expect, it } from "vitest";
import {
  PELIPRISM_CONFIG,
  TUNNEL_PRESETS_DEG,
  type Vec3,
} from "../../Assets/Scripts/Core/PeliPrismConfig";
import {
  CANONICAL_CORRIDOR_OBSTACLES,
  CART_TRAJECTORY,
  CORRIDOR_BOUNDS_CM,
} from "../../Assets/Scripts/Core/CourseFixtures";
import {
  createEngineFrame,
  PeliPrismEngine,
  type HeadPose,
  type ObstacleSnapshot,
} from "../../Assets/Scripts/Core/PeliPrismEngine";
import { closestPointOnAabb, len3 } from "../../Assets/Scripts/Core/MathPrimitives";

function makePose(overrides?: Partial<HeadPose>): HeadPose {
  return {
    pos: { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: 0 },
    vel: { x: 0, y: 0, z: -75 },
    forward: { x: 0, y: 0, z: -1 },
    up: { x: 0, y: 1, z: 0 },
    right: { x: 1, y: 0, z: 0 },
    dtSec: 1 / 60,
    trackingValid: true,
    ...overrides,
  };
}

function makeFixtureObstacle(
  id: string,
  vel: Vec3 = { x: 0, y: 0, z: 0 },
): ObstacleSnapshot {
  const def = CANONICAL_CORRIDOR_OBSTACLES.find((o) => o.id === id);
  if (def === undefined) {
    throw new Error(`Missing fixture: ${id}`);
  }
  return {
    id: def.id,
    min: { ...def.min },
    max: { ...def.max },
    vel: { ...vel },
    isDynamic: def.isDynamic,
    sourceConfidence: 1.0,
  };
}

describe("PeliPrismEngine — 4-State Machine & Clinical Safety Invariants", () => {
  it("13. emits zero-pixel CLEAR_PATH along parallel hallway walls", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const walls: ObstacleSnapshot[] = [
      {
        id: "wall_left",
        min: { x: CORRIDOR_BOUNDS_CM.minX - 10, y: 0, z: CORRIDOR_BOUNDS_CM.minZ },
        max: { x: CORRIDOR_BOUNDS_CM.minX, y: CORRIDOR_BOUNDS_CM.maxY, z: CORRIDOR_BOUNDS_CM.maxZ },
        vel: { x: 0, y: 0, z: 0 },
        isDynamic: false,
        sourceConfidence: 1.0,
      },
      {
        id: "wall_right",
        min: { x: CORRIDOR_BOUNDS_CM.maxX, y: 0, z: CORRIDOR_BOUNDS_CM.minZ },
        max: { x: CORRIDOR_BOUNDS_CM.maxX + 10, y: CORRIDOR_BOUNDS_CM.maxY, z: CORRIDOR_BOUNDS_CM.maxZ },
        vel: { x: 0, y: 0, z: 0 },
        isDynamic: false,
        sourceConfidence: 1.0,
      },
    ];

    engine.step(makePose(), walls, walls.length, 1.0, frame);

    expect(frame.state).toBe("CLEAR_PATH");
    expect(frame.activeArcCount).toBe(0);
    expect(frame.ringOpacity).toBe(0);
    expect(frame.pauseGlyphVisible).toBe(false);
    expect(frame.highestUrgency).toBe("NONE");
  });

  it("14. projects cabinet_01 overhang at TTC ~ 2.1 s as 10 o'clock CAUTION arc with 100 ms ramp", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const cabinet = makeFixtureObstacle("cabinet_01");
    // At Z = -70 cm, eccDeg ~ 19 deg; walking slowly at 38 cm/s puts TTC ~ 2.1 s
    const pose = makePose({
      pos: { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -70 },
      vel: { x: 0, y: 0, z: -38 },
      dtSec: 0.05,
    });

    engine.step(pose, [cabinet], 1, 1.0, frame);

    expect(frame.state).toBe("PERIPHERAL_CUE");
    expect(frame.activeArcCount).toBe(1);
    const arc = frame.activeArcs[0]!;
    expect(arc.hazardId).toBe("cabinet_01");
    expect(arc.urgency).toBe("CAUTION");
    expect(arc.doublePulse).toBe(false);
    expect(arc.clockDeg).toBeGreaterThanOrEqual(290);
    expect(arc.clockDeg).toBeLessThanOrEqual(310);
    expect(arc.eccDeg).toBeGreaterThan(15);
    expect(arc.eccDeg).toBeLessThan(25);
    expect(arc.audioPan).toBeLessThan(0);
    // Mid-ramp (50 ms of 100 ms ease-out): opacity > 0 and strictly below full gain
    expect(arc.opacity).toBeGreaterThan(0);
    expect(arc.opacity).toBeLessThan(0.75);
  });

  it("15. triggers URGENT on zero-velocity lean-in within PROXIMITY_FLOOR_CM (65 cm)", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const cabinet = makeFixtureObstacle("cabinet_01");
    // Stationary wearer leaning toward cabinet_01: dist ~ 55.7 cm (< 65 cm), ecc ~ 36.1 deg (<= 45 deg)
    const pose = makePose({
      pos: { x: -12, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -150 },
      vel: { x: 0, y: 0, z: 0 },
    });

    engine.step(pose, [cabinet], 1, 1.0, frame);

    expect(frame.state).toBe("PERIPHERAL_CUE");
    expect(frame.activeArcCount).toBe(1);
    const arc = frame.activeArcs[0]!;
    expect(arc.distanceCm).toBeLessThan(PELIPRISM_CONFIG.PROXIMITY_FLOOR_CM);
    expect(arc.ttcSec).toBe(0);
    expect(arc.urgency).toBe("URGENT");
    expect(arc.doublePulse).toBe(true);
    expect(frame.highestUrgency).toBe("URGENT");
  });

  it("16. triggers URGENT double-pulse with positive audioPan for crossing cart_01 (TTC ~ 1.2 s)", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const cart = makeFixtureObstacle("cart_01", {
      x: -CART_TRAJECTORY.speedCmS,
      y: 0,
      z: 0,
    });
    const pose = makePose({
      pos: { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -470 },
      vel: { x: 0, y: 0, z: -75 },
    });

    engine.step(pose, [cart], 1, 2.0, frame);

    expect(frame.state).toBe("PERIPHERAL_CUE");
    expect(frame.activeArcCount).toBe(1);
    const arc = frame.activeArcs[0]!;
    expect(arc.urgency).toBe("URGENT");
    expect(arc.doublePulse).toBe(true);
    expect(arc.ttcSec).toBeLessThan(PELIPRISM_CONFIG.TTC_URGENT_SEC);
    expect(arc.clockDeg).toBeGreaterThanOrEqual(80);
    expect(arc.clockDeg).toBeLessThanOrEqual(100);
    expect(arc.audioPan).toBeGreaterThan(0.5);
  });

  it("17. transitions to HAZARD_ACQUIRED on gaze saccade, dismisses arc, activates 1.0 s contour, and latches static hazard", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const cabinet = makeFixtureObstacle("cabinet_01");

    // Step 1: peripheral cue while looking straight ahead (-Z)
    const headPos: Vec3 = { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -70 };
    engine.step(
      makePose({ pos: headPos, vel: { x: 0, y: 0, z: -38 } }),
      [cabinet],
      1,
      1.0,
      frame,
    );
    expect(frame.state).toBe("PERIPHERAL_CUE");

    // Step 2: rotate gaze directly onto cabinet_01 closest point (eccDeg ~ 0 <= 5.0 deg)
    const closest: Vec3 = { x: 0, y: 0, z: 0 };
    closestPointOnAabb(headPos, cabinet.min, cabinet.max, closest);
    const rawFwd: Vec3 = {
      x: closest.x - headPos.x,
      y: closest.y - headPos.y,
      z: closest.z - headPos.z,
    };
    const fLen = len3(rawFwd);
    const fwd: Vec3 = { x: rawFwd.x / fLen, y: rawFwd.y / fLen, z: rawFwd.z / fLen };
    // Construct orthonormal right and up around fwd
    const rawRight: Vec3 = { x: -fwd.z, y: 0, z: fwd.x };
    const rLen = len3(rawRight);
    const right: Vec3 = { x: rawRight.x / rLen, y: 0, z: rawRight.z / rLen };
    const up: Vec3 = {
      x: right.y * fwd.z - right.z * fwd.y,
      y: right.z * fwd.x - right.x * fwd.z,
      z: right.x * fwd.y - right.y * fwd.x,
    };

    engine.step(
      makePose({ pos: headPos, vel: { x: 0, y: 0, z: -38 }, forward: fwd, up, right }),
      [cabinet],
      1,
      1.2,
      frame,
    );

    expect(frame.state).toBe("HAZARD_ACQUIRED");
    expect(frame.activeArcCount).toBe(0);
    expect(frame.ringOpacity).toBe(0);
    expect(frame.acquiredContourCount).toBe(1);
    expect(frame.acquiredContours[0]!.hazardId).toBe("cabinet_01");
    expect(frame.acquiredContours[0]!.remainingSec).toBeCloseTo(
      PELIPRISM_CONFIG.ACQUIRE_CONTOUR_HOLD_SEC,
      2,
    );
    expect(engine.isAcknowledged("cabinet_01")).toBe(true);

    // Step 3: look back straight ahead after 1.1 s -> latched static hazard stays silent (CLEAR_PATH)
    engine.step(
      makePose({ pos: headPos, vel: { x: 0, y: 0, z: -38 }, dtSec: 0.25 }),
      [cabinet],
      1,
      2.3,
      frame,
    );
    // Advance contour countdown past 1.0 s
    for (let i = 0; i < 5; i++) {
      engine.step(
        makePose({ pos: headPos, vel: { x: 0, y: 0, z: -38 }, dtSec: 0.25 }),
        [cabinet],
        1,
        2.5 + i * 0.25,
        frame,
      );
    }
    expect(frame.state).toBe("CLEAR_PATH");
    expect(frame.activeArcCount).toBe(0);
  });

  it("18. caps simultaneous cues at MAX_VISIBLE_ARCS (3) sorted by lowest TTC ascending", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const pose = makePose({
      pos: { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: 0 },
      vel: { x: 0, y: 0, z: -100 },
    });

    // 6 peripheral closing hazards with distinct TTCs (2.2s, 0.8s, 1.9s, 0.5s, 1.4s, 1.1s)
    const zNearList = [-265, -125, -235, -95, -185, -155];
    const obstacles: ObstacleSnapshot[] = zNearList.map((zNear, idx) => ({
      id: `obs_${idx}`,
      min: { x: idx % 2 === 0 ? -40 : 25, y: 150, z: zNear - 20 },
      max: { x: idx % 2 === 0 ? -25 : 40, y: 175, z: zNear },
      vel: { x: 0, y: 0, z: 0 },
      isDynamic: false,
      sourceConfidence: 1.0,
    }));

    engine.step(pose, obstacles, obstacles.length, 1.0, frame);

    expect(frame.activeArcCount).toBe(PELIPRISM_CONFIG.MAX_VISIBLE_ARCS);
    expect(frame.activeArcs[0]!.hazardId).toBe("obs_3");
    expect(frame.activeArcs[1]!.hazardId).toBe("obs_1");
    expect(frame.activeArcs[2]!.hazardId).toBe("obs_5");
    expect(frame.activeArcs[0]!.ttcSec).toBeLessThan(frame.activeArcs[1]!.ttcSec);
    expect(frame.activeArcs[1]!.ttcSec).toBeLessThan(frame.activeArcs[2]!.ttcSec);
  });

  it("19. enters TRACKING_PAUSED on trackingValid === false or stale depth (> 500 ms) and requires 3 valid frames to recover", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();
    const cabinet = makeFixtureObstacle("cabinet_01");

    // Trigger SLAM dropout
    engine.step(makePose({ trackingValid: false }), [cabinet], 1, 1.0, frame);
    expect(frame.state).toBe("TRACKING_PAUSED");
    expect(frame.activeArcCount).toBe(0);
    expect(frame.pauseGlyphVisible).toBe(true);
    expect(frame.ringOpacity).toBe(PELIPRISM_CONFIG.PAUSE_GLYPH_ALPHA);

    // Frames 1 and 2 of recovery must stay paused
    engine.step(makePose({ trackingValid: true }), [], 0, 1.02, frame);
    expect(frame.state).toBe("TRACKING_PAUSED");
    engine.step(makePose({ trackingValid: true }), [], 0, 1.04, frame);
    expect(frame.state).toBe("TRACKING_PAUSED");

    // 3rd consecutive valid frame recovers cleanly to CLEAR_PATH
    engine.step(makePose({ trackingValid: true }), [], 0, 1.06, frame);
    expect(frame.state).toBe("CLEAR_PATH");
    expect(frame.pauseGlyphVisible).toBe(false);
    expect(frame.ringOpacity).toBe(0);

    // Stale depth (> 500 ms) also trips TRACKING_PAUSED immediately
    engine.step(makePose({ depthAgeSec: 0.6 }), [cabinet], 1, 1.08, frame);
    expect(frame.state).toBe("TRACKING_PAUSED");
    expect(frame.pauseGlyphVisible).toBe(true);
    expect(frame.activeArcCount).toBe(0);
  });

  it("20. falls back cleanly to TRACKING_PAUSED on NaN/Infinity pose or dtSec <= 0 without throwing", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();

    expect(() =>
      engine.step(
        makePose({ pos: { x: Number.NaN, y: 160, z: 0 } }),
        [],
        0,
        1.0,
        frame,
      ),
    ).not.toThrow();
    expect(frame.state).toBe("TRACKING_PAUSED");
    expect(frame.pauseGlyphVisible).toBe(true);

    expect(() =>
      engine.step(makePose({ dtSec: 0 }), [], 0, 1.02, frame),
    ).not.toThrow();
    expect(frame.state).toBe("TRACKING_PAUSED");

    const badObs: ObstacleSnapshot = {
      id: "corrupt",
      min: { x: Infinity, y: 0, z: -100 },
      max: { x: 10, y: 100, z: -90 },
      vel: { x: 0, y: 0, z: 0 },
      isDynamic: false,
      sourceConfidence: 1.0,
    };
    expect(() =>
      engine.step(makePose(), [badObs], 1, 1.04, frame),
    ).not.toThrow();
    expect(frame.state).toBe("TRACKING_PAUSED");
  });

  it("21. validates tunnel diameter presets and updates ringRadiusCm monotonically (6.40 < 8.00 < 9.61)", () => {
    const engine = new PeliPrismEngine();
    const frame = createEngineFrame();

    expect(engine.setTunnelDiameterDeg(0)).toBe(false);
    expect(engine.setTunnelDiameterDeg(45)).toBe(false);
    expect(engine.setTunnelDiameterDeg(Number.NaN)).toBe(false);
    expect(engine.getTunnelDiameterDeg()).toBe(10);

    expect(engine.setTunnelDiameterDeg(8)).toBe(true);
    engine.step(makePose(), [], 0, 1.0, frame);
    const r8 = frame.ringRadiusCm;

    expect(engine.setTunnelDiameterDeg(10)).toBe(true);
    engine.step(makePose(), [], 0, 1.02, frame);
    const r10 = frame.ringRadiusCm;

    expect(engine.setTunnelDiameterDeg(12)).toBe(true);
    engine.step(makePose(), [], 0, 1.04, frame);
    const r12 = frame.ringRadiusCm;

    expect(r8).toBeLessThan(r10);
    expect(r10).toBeLessThan(r12);
    expect(Math.abs(r8 - 6.4)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(r10 - 8.0)).toBeLessThanOrEqual(0.02);
    expect(Math.abs(r12 - 9.61)).toBeLessThanOrEqual(0.02);

    // Verify MVP SIK pill cycle order: 10 -> 12 -> 8 -> 10
    engine.setTunnelDiameterDeg(TUNNEL_PRESETS_DEG[0]);
    expect(engine.cycleTunnelDiameterDeg()).toBe(12);
    expect(engine.cycleTunnelDiameterDeg()).toBe(8);
    expect(engine.cycleTunnelDiameterDeg()).toBe(10);

    // Verify lighting profile, runtime mode, low-confidence filter, and reset()
    engine.setLightingProfile("DIM");
    expect(engine.getLightingProfile()).toBe("DIM");
    engine.setMode("HARDWARE_WORLD_QUERY");
    const lowConf: ObstacleSnapshot = {
      ...makeFixtureObstacle("cabinet_01"),
      sourceConfidence: 0.2,
    };
    engine.step(
      makePose({ pos: { x: 0, y: 160, z: -70 }, vel: { x: 0, y: 0, z: -38 } }),
      [lowConf],
      1,
      2.0,
      frame,
    );
    expect(frame.mode).toBe("HARDWARE_WORLD_QUERY");
    expect(frame.activeArcCount).toBe(0);
    engine.reset();
    expect(engine.isAcknowledged("cabinet_01")).toBe(false);
  });
});
