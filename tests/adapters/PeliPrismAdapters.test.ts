/**
 * PeliPrismAdapters.test.ts — Deterministic Vitest integration tests covering
 * HorizonRingRenderer, SpatialAudioCueAdapter, SikControlPillAdapter,
 * TunnelMaskOverlay, WorldQueryHazardSource, and all 6 end-to-end DC-1..DC-6
 * scenarios wired through PeliPrismOrchestrator (strictly outside Assets/).
 */

import { beforeAll, describe, expect, it, vi } from "vitest";
import {
  installLensStudioMockRuntime,
  MockColliderComponent,
  MockInteractable,
  MockMaterial,
  MockSceneObject,
  MockVec3,
  type MockRuntimeControls,
} from "./lsMockRuntime";

// Install Lens Studio runtime globals before dynamic imports of @component adapters.
const mockEnv: MockRuntimeControls = installLensStudioMockRuntime();

vi.mock(
  "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable",
  () => ({
    Interactable: MockInteractable,
  }),
);

import {
  CANONICAL_CORRIDOR_OBSTACLES,
  CORRIDOR_BOUNDS_CM,
} from "../../Assets/Scripts/Core/CourseFixtures";
import {
  closestPointOnAabb,
  computeBiologicalTunnelRadiusCm,
  computeHorizonRingRadiusCm,
  len3,
} from "../../Assets/Scripts/Core/MathPrimitives";
import {
  PELIPRISM_CONFIG,
  type Vec3,
} from "../../Assets/Scripts/Core/PeliPrismConfig";
import {
  createEngineFrame,
  type HeadPose,
  type ObstacleSnapshot,
} from "../../Assets/Scripts/Core/PeliPrismEngine";

import type { TunnelCourseStandIn as TunnelCourseStandInClass } from "../../Assets/Scripts/StandIn/TunnelCourseStandIn";
import type { TunnelMaskOverlay as TunnelMaskOverlayClass } from "../../Assets/Scripts/StandIn/TunnelMaskOverlay";
import type { StandInHazardSource as StandInHazardSourceClass } from "../../Assets/Scripts/StandIn/StandInHazardSource";
import type {
  HorizonRingRenderer as HorizonRingRendererClass,
  computeClampedPulseHz as ComputeClampedPulseHzFn,
  computeUrgentPulseGain as ComputeUrgentPulseGainFn,
} from "../../Assets/Scripts/Adapters/HorizonRingRenderer";
import type {
  SpatialAudioCueAdapter as SpatialAudioCueAdapterClass,
  computeSphereEmitterPosition as ComputeSphereEmitterPositionFn,
} from "../../Assets/Scripts/Adapters/SpatialAudioCueAdapter";
import type {
  SikControlPillAdapter as SikControlPillAdapterClass,
} from "../../Assets/Scripts/Adapters/SikControlPillAdapter";
import type {
  WorldQueryHazardSource as WorldQueryHazardSourceClass,
  buildSparseAnnulusRayDirs as BuildSparseAnnulusRayDirsFn,
} from "../../Assets/Scripts/Adapters/WorldQueryHazardSource";
import type { PeliPrismOrchestrator as PeliPrismOrchestratorClass } from "../../Assets/Scripts/Adapters/PeliPrismOrchestrator";

let TunnelCourseStandIn: typeof TunnelCourseStandInClass;
let TunnelMaskOverlay: typeof TunnelMaskOverlayClass;
let StandInHazardSource: typeof StandInHazardSourceClass;
let HorizonRingRenderer: typeof HorizonRingRendererClass;
let computeClampedPulseHz: typeof ComputeClampedPulseHzFn;
let computeUrgentPulseGain: typeof ComputeUrgentPulseGainFn;
let SpatialAudioCueAdapter: typeof SpatialAudioCueAdapterClass;
let computeSphereEmitterPosition: typeof ComputeSphereEmitterPositionFn;
let SikControlPillAdapter: typeof SikControlPillAdapterClass;
let SUPPLEMENTAL_AID_DISCLAIMER: string;
let WorldQueryHazardSource: typeof WorldQueryHazardSourceClass;
let buildSparseAnnulusRayDirs: typeof BuildSparseAnnulusRayDirsFn;
let PeliPrismOrchestrator: typeof PeliPrismOrchestratorClass;

beforeAll(async () => {
  ({ TunnelCourseStandIn } = await import(
    "../../Assets/Scripts/StandIn/TunnelCourseStandIn"
  ));
  ({ TunnelMaskOverlay } = await import(
    "../../Assets/Scripts/StandIn/TunnelMaskOverlay"
  ));
  ({ StandInHazardSource } = await import(
    "../../Assets/Scripts/StandIn/StandInHazardSource"
  ));
  ({
    HorizonRingRenderer,
    computeClampedPulseHz,
    computeUrgentPulseGain,
  } = await import("../../Assets/Scripts/Adapters/HorizonRingRenderer"));
  ({ SpatialAudioCueAdapter, computeSphereEmitterPosition } = await import(
    "../../Assets/Scripts/Adapters/SpatialAudioCueAdapter"
  ));
  ({ SikControlPillAdapter, SUPPLEMENTAL_AID_DISCLAIMER } = await import(
    "../../Assets/Scripts/Adapters/SikControlPillAdapter"
  ));
  ({ WorldQueryHazardSource, buildSparseAnnulusRayDirs } = await import(
    "../../Assets/Scripts/Adapters/WorldQueryHazardSource"
  ));
  ({ PeliPrismOrchestrator } = await import(
    "../../Assets/Scripts/Adapters/PeliPrismOrchestrator"
  ));
});

interface FullRig {
  camera: MockSceneObject;
  course: InstanceType<typeof TunnelCourseStandIn>;
  mask: InstanceType<typeof TunnelMaskOverlay>;
  renderer: InstanceType<typeof HorizonRingRenderer>;
  audio: InstanceType<typeof SpatialAudioCueAdapter>;
  pill: InstanceType<typeof SikControlPillAdapter>;
  orchestrator: InstanceType<typeof PeliPrismOrchestrator>;
}

function createWiredRig(): FullRig {
  mockEnv.setEditorMode(true);
  mockEnv.setDeltaTimeSec(1 / 60);
  mockEnv.setTimeSec(0);

  const camera = new MockSceneObject("MainCamera");
  camera
    .getTransform()
    .setWorldPosition(
      new MockVec3(0, CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, 20),
    );

  const course = new TunnelCourseStandIn();
  course.onAwake();

  const mask = new TunnelMaskOverlay();
  mask.maskMaterial = new MockMaterial() as unknown as Material;
  mask.onAwake();

  const renderer = new HorizonRingRenderer();
  renderer.additiveArcMaterial = new MockMaterial() as unknown as Material;
  renderer.acquiredWireframeMaterial = new MockMaterial() as unknown as Material;
  renderer.headRigObject = camera as unknown as SceneObject;
  renderer.onAwake();

  const audio = new SpatialAudioCueAdapter();
  audio.headRigObject = camera as unknown as SceneObject;
  audio.cautionTrack = { name: "caution_wood_tap_440hz" } as AudioTrackAsset;
  audio.urgentTrack = { name: "urgent_double_pulse_880_1046hz" } as AudioTrackAsset;
  audio.trackingPausedTrack = {
    name: "tracking_paused_330_220hz",
  } as AudioTrackAsset;
  audio.onAwake();

  const orchestrator = new PeliPrismOrchestrator();
  orchestrator.cameraObject = camera as unknown as SceneObject;
  orchestrator.tunnelCourse = course;
  orchestrator.tunnelMaskOverlay = mask;
  orchestrator.horizonRingRenderer = renderer;
  orchestrator.spatialAudioCueAdapter = audio;

  const pill = new SikControlPillAdapter();
  pill.headRigObject = camera as unknown as SceneObject;
  pill.orchestrator = orchestrator;
  pill.onAwake();
  orchestrator.sikControlPillAdapter = pill;

  orchestrator.onAwake();

  return { camera, course, mask, renderer, audio, pill, orchestrator };
}

describe("Phase 3 & 4 Adapters — Clinical Safety, Rendering, Audio & WorldQuery", () => {
  it("HorizonRingRenderer enforces 0 draw calls in CLEAR_PATH and hard-clamps urgent pulse <= 2.0 Hz (1.8 Hz default)", () => {
    const { renderer } = createWiredRig();

    expect(renderer.getEffectivePulseHz()).toBe(PELIPRISM_CONFIG.URGENT_PULSE_HZ);
    expect(computeClampedPulseHz(1.8)).toBe(1.8);
    expect(computeClampedPulseHz(10.0)).toBe(PELIPRISM_CONFIG.MAX_PULSE_HZ_CEILING);
    expect(computeClampedPulseHz(Number.NaN)).toBe(PELIPRISM_CONFIG.URGENT_PULSE_HZ);

    // Smooth sine modulation stays strictly inside [0.55, 1.0] (never binary flash).
    for (let i = 0; i < 40; i++) {
      const g = computeUrgentPulseGain(i * 0.025, 10.0);
      expect(g).toBeGreaterThanOrEqual(0.549);
      expect(g).toBeLessThanOrEqual(1.001);
    }

    renderer.setUrgentPulseHz(15);
    expect(renderer.getEffectivePulseHz()).toBeLessThanOrEqual(
      PELIPRISM_CONFIG.MAX_PULSE_HZ_CEILING,
    );

    const clearFrame = createEngineFrame();
    renderer.render(clearFrame, 10, PELIPRISM_CONFIG.FOCAL_Z_CM);
    expect(renderer.getActiveDrawCallCount()).toBe(0);
    expect(renderer.isArcVisible()).toBe(false);
    expect(renderer.isPauseGlyphVisible()).toBe(false);
  });

  it("SpatialAudioCueAdapter positions emitter on 100 cm HRTF sphere and enforces 450 ms cooldown + 5.0 s pause debounce", () => {
    const { audio } = createWiredRig();

    const posLeft: Vec3 = { x: 0, y: 0, z: 0 };
    computeSphereEmitterPosition(300, posLeft);
    expect(posLeft.x).toBeLessThan(-80);
    expect(posLeft.y).toBeGreaterThan(0);
    expect(len3(posLeft)).toBeCloseTo(100, 3);

    const posRight: Vec3 = { x: 0, y: 0, z: 0 };
    computeSphereEmitterPosition(90, posRight);
    expect(posRight.x).toBeCloseTo(100, 3);
    expect(len3(posRight)).toBeCloseTo(100, 3);

    // 450 ms alert cooldown
    audio.emitCue(300, "CAUTION", 1.0);
    expect(audio.getPlayCount()).toBe(1);
    audio.emitCue(300, "CAUTION", 1.2);
    expect(audio.getPlayCount()).toBe(1); // throttled
    audio.emitCue(90, "URGENT", 1.5);
    expect(audio.getPlayCount()).toBe(2);
    expect(audio.lastCueType).toBe("URGENT");

    // TRACKING_PAUSED fires immediately even right after URGENT, then debounces for 5.0 s
    audio.emitCue(0, "TRACKING_PAUSED", 1.55);
    expect(audio.getPlayCount()).toBe(3);
    expect(audio.lastCueType).toBe("TRACKING_PAUSED");

    audio.emitCue(0, "TRACKING_PAUSED", 4.0);
    expect(audio.getPlayCount()).toBe(3); // debounced (< 5.0 s)

    audio.emitCue(0, "TRACKING_PAUSED", 6.6);
    expect(audio.getPlayCount()).toBe(4); // allowed (> 5.0 s)
  });

  it("SikControlPillAdapter places 2 forgiving 5.5 cm buttons at Z=-90 cm/-11.5 deg and auto-dismisses clinical disclaimer in 3.0 s", () => {
    const { pill, mask } = createWiredRig();

    const pillPos = pill.getPillRoot()!.getTransform().getLocalPosition();
    expect(pillPos.z).toBe(-PELIPRISM_CONFIG.PILL_Z_CM);
    expect(pillPos.y).toBe(PELIPRISM_CONFIG.PILL_Y_OFFSET_CM);

    const sizeBtn = pill.getTunnelSizeInteractable() as unknown as MockInteractable;
    const maskBtn = pill.getTunnelMaskInteractable() as unknown as MockInteractable;
    const sizeCollider = sizeBtn
      .getSceneObject()
      .getComponent(MockColliderComponent.getTypeName()) as MockColliderComponent;
    expect(sizeCollider.shape.size.x).toBe(PELIPRISM_CONFIG.PILL_BUTTON_SIZE_CM);
    expect(sizeCollider.shape.size.y).toBe(PELIPRISM_CONFIG.PILL_BUTTON_SIZE_CM);

    // Supplemental-aid disclaimer auto-dismisses at 3.0 s (F-10)
    expect(pill.getDisclaimerText()).toBe(SUPPLEMENTAL_AID_DISCLAIMER);
    expect(pill.isDisclaimerVisible()).toBe(true);
    pill.tickDisclaimer(2.0);
    expect(pill.isDisclaimerVisible()).toBe(true);
    pill.tickDisclaimer(1.1);
    expect(pill.isDisclaimerVisible()).toBe(false);

    // Hardware mode forcibly locks TunnelMaskOverlay OFF so it never blocks a real patient
    maskBtn.simulateTrigger();
    expect(mask.isEnabled()).toBe(true);
    mask.setRuntimeMode("HARDWARE_WORLD_QUERY");
    expect(mask.isEnabled()).toBe(false);
    mask.setEnabled(true);
    expect(mask.isEnabled()).toBe(false);
  });

  it("WorldQueryHazardSource casts 16 sparse annulus rays, filters confidence >= 0.50, builds 30 cm proxy AABBs, and trips TRACKING_PAUSED on > 500 ms stall", () => {
    const dirs = buildSparseAnnulusRayDirs();
    expect(dirs.length).toBe(16);
    for (const d of dirs) {
      expect(d.eccDeg).toBeGreaterThan(6);
      expect(d.eccDeg).toBeLessThanOrEqual(PELIPRISM_CONFIG.MAX_SENSOR_ECC_DEG);
    }

    // Inject mock WorldQueryModule returning 1 valid hit (good normal) and 1 low-confidence hit (zero normal)
    let emitHits = true;
    let rayCalls = 0;
    const mockModule = {
      createHitTestSessionWithOptions: () => ({
        start: () => {},
        stop: () => {},
        hitTest: (
          _start: vec3,
          _end: vec3,
          cb: (hit: WorldQueryHitTestResult | null) => void,
        ) => {
          const idx = rayCalls % 16;
          rayCalls += 1;
          if (!emitHits) {
            cb(null);
            return;
          }
          if (idx === 0) {
            cb({
              position: new MockVec3(-40, 165, -180) as unknown as vec3,
              normal: new MockVec3(0, 0, 1) as unknown as vec3,
            } as WorldQueryHitTestResult);
          } else if (idx === 1) {
            // Degenerate zero normal -> low confidence (< 0.50), must be filtered out
            cb({
              position: new MockVec3(40, 165, -180) as unknown as vec3,
              normal: new MockVec3(0, 0, 0) as unknown as vec3,
            } as WorldQueryHitTestResult);
          } else {
            cb(null);
          }
        },
      }),
    };

    const { orchestrator, course } = createWiredRig();
    const fallback = new StandInHazardSource(course);
    const wq = new WorldQueryHazardSource(fallback, mockModule);
    expect(wq.mode).toBe("HARDWARE_WORLD_QUERY");

    const pool: ObstacleSnapshot[] = Array.from({ length: 16 }, () => ({
      id: "",
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      vel: { x: 0, y: 0, z: 0 },
      isDynamic: false,
      sourceConfidence: 0,
    }));

    const pose: HeadPose = {
      pos: { x: 0, y: 160, z: 0 },
      vel: { x: 0, y: 0, z: -75 },
      forward: { x: 0, y: 0, z: -1 },
      up: { x: 0, y: 1, z: 0 },
      right: { x: 1, y: 0, z: 0 },
      dtSec: 1 / 60,
      trackingValid: true,
    };

    wq.setCurrentTimeSec(1.0);
    const count = wq.sampleHazards(pose, pool);
    expect(rayCalls).toBe(16);
    expect(count).toBe(1); // low-confidence ray filtered out
    expect(pool[0]!.max.x - pool[0]!.min.x).toBe(30); // 30 cm proxy AABB
    expect(pool[0]!.sourceConfidence).toBeGreaterThanOrEqual(
      PELIPRISM_CONFIG.MIN_SOURCE_CONFIDENCE,
    );

    // Wire into orchestrator and stall hardware hits > 500 ms -> State 3: TRACKING_PAUSED
    orchestrator.setHazardSource(wq);
    emitHits = false;
    orchestrator.stepManual(1 / 60, 1.2);
    expect(orchestrator.getLastFrame().state).not.toBe("TRACKING_PAUSED");

    orchestrator.stepManual(1 / 60, 1.65); // 0.65 s > 0.50 s stall threshold
    expect(orchestrator.getLastFrame().state).toBe("TRACKING_PAUSED");
    expect(orchestrator.getLastFrame().pauseGlyphVisible).toBe(true);
  });
});

describe("End-to-End Orchestrator Verification of All 6 LEAF Scenarios (DC-1..DC-6)", () => {
  it("DC-1 (Scenario 1): Clear corridor walk along parallel walls renders 0 pixels and 0 draw calls", () => {
    const { camera, orchestrator, renderer, audio } = createWiredRig();
    const xf = camera.getTransform();

    let z = 48;
    let t = 0;
    for (let i = 0; i < 15; i++) {
      z -= 40 * (1 / 60);
      t += 1 / 60;
      xf.setWorldPosition(
        new MockVec3(0, CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z),
      );
      orchestrator.stepManual(1 / 60, t);
    }

    const frame = orchestrator.getLastFrame();
    expect(frame.state).toBe("CLEAR_PATH");
    expect(frame.activeArcCount).toBe(0);
    expect(frame.ringOpacity).toBe(0);
    expect(renderer.getActiveDrawCallCount()).toBe(0);
    expect(audio.getPlayCount()).toBe(0);
  });

  it("DC-2 (Scenario 2): Approaching cabinet_01 triggers 10 o'clock Amber CAUTION arc without flashing", () => {
    const { camera, orchestrator, audio } = createWiredRig();
    const xf = camera.getTransform();

    let z = -60;
    let t = 0;
    for (let i = 0; i < 16; i++) {
      z -= 38 * (1 / 60);
      t += 1 / 60;
      xf.setWorldPosition(
        new MockVec3(0, CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z),
      );
      orchestrator.stepManual(1 / 60, t);
    }

    const frame = orchestrator.getLastFrame();
    expect(frame.state).toBe("PERIPHERAL_CUE");
    expect(frame.activeArcCount).toBe(1);
    const arc = frame.activeArcs[0]!;
    expect(arc.hazardId).toBe("cabinet_01");
    expect(arc.urgency).toBe("CAUTION");
    expect(arc.doublePulse).toBe(false);
    expect(arc.clockDeg).toBeGreaterThanOrEqual(290);
    expect(arc.clockDeg).toBeLessThanOrEqual(310);
    expect(audio.lastCueType).toBe("CAUTION");
  });

  it("DC-3 (Scenario 3): Gaze saccade onto cabinet_01 dismisses crescent (0.15 s), activates 1:1 cyan contour, and latches", () => {
    const { camera, orchestrator, renderer } = createWiredRig();
    const xf = camera.getTransform();

    // First trigger cabinet_01 peripheral cue
    let z = -60;
    let t = 0;
    for (let i = 0; i < 16; i++) {
      z -= 38 * (1 / 60);
      t += 1 / 60;
      xf.setWorldPosition(
        new MockVec3(0, CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z),
      );
      orchestrator.stepManual(1 / 60, t);
    }
    expect(orchestrator.getLastFrame().state).toBe("PERIPHERAL_CUE");
    expect(renderer.isArcVisible("cabinet_01")).toBe(true);

    // Rotate camera basis directly toward cabinet_01 closest point
    const cab = CANONICAL_CORRIDOR_OBSTACLES.find((o) => o.id === "cabinet_01")!;
    const headPos: Vec3 = {
      x: 0,
      y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm,
      z,
    };
    const closest: Vec3 = { x: 0, y: 0, z: 0 };
    closestPointOnAabb(headPos, cab.min, cab.max, closest);
    const rawFwd: Vec3 = {
      x: closest.x - headPos.x,
      y: closest.y - headPos.y,
      z: closest.z - headPos.z,
    };
    const fLen = len3(rawFwd);
    const fwd = new MockVec3(rawFwd.x / fLen, rawFwd.y / fLen, rawFwd.z / fLen);
    const rLen = Math.hypot(-fwd.z, fwd.x);
    const right = new MockVec3(-fwd.z / rLen, 0, fwd.x / rLen);
    const up = new MockVec3(
      right.y * fwd.z - right.z * fwd.y,
      right.z * fwd.x - right.x * fwd.z,
      right.x * fwd.y - right.y * fwd.x,
    );
    // Lens Studio Transform exposes viewing forward as .back (-Z)
    xf.back = fwd;
    xf.right = right;
    xf.up = up;

    // Step 0.20 s (> 0.15 s gaze-dismiss ramp)
    renderer.setStepDtSecOverride(0.05);
    for (let i = 0; i < 4; i++) {
      t += 0.05;
      orchestrator.stepManual(0.05, t);
    }

    const frame = orchestrator.getLastFrame();
    expect(frame.state).toBe("HAZARD_ACQUIRED");
    expect(renderer.isArcVisible("cabinet_01")).toBe(false);
    expect(frame.acquiredContourCount).toBeGreaterThanOrEqual(1);
    expect(renderer.getVisibleContourCount()).toBeGreaterThanOrEqual(1);
    expect(orchestrator.getEngine().isAcknowledged("cabinet_01")).toBe(true);
  });

  it("DC-4 (Scenario 4): Cross-traffic cart_01 triggers URGENT double-pulse at 3 o'clock + right-ear spatial audio", () => {
    const { camera, orchestrator, audio } = createWiredRig();
    const xf = camera.getTransform();
    orchestrator.setDeterministicCartTimeSec(0);

    let z = -525;
    let t = 0;
    for (let i = 0; i < 8; i++) {
      z -= 35 * (1 / 60);
      t += 1 / 60;
      xf.setWorldPosition(
        new MockVec3(0, CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z),
      );
      orchestrator.stepManual(1 / 60, t);
    }

    const frame = orchestrator.getLastFrame();
    expect(frame.state).toBe("PERIPHERAL_CUE");
    const arc = frame.activeArcs[0]!;
    expect(arc.hazardId).toBe("cart_01");
    expect(arc.urgency).toBe("URGENT");
    expect(arc.doublePulse).toBe(true);
    expect(arc.clockDeg).toBeGreaterThanOrEqual(75);
    expect(arc.clockDeg).toBeLessThanOrEqual(105);
    expect(arc.audioPan).toBeGreaterThan(0.5);
    expect(audio.lastCueType).toBe("URGENT");
    expect(audio.getLastEmitterPosition().x).toBeGreaterThan(80);
  });

  it("DC-5 (Scenario 5): SIK Control Pill cycles 10 -> 12 -> 8 deg ring & mask aperture and toggles mask", () => {
    const { pill, mask, orchestrator } = createWiredRig();
    const sizeBtn = pill.getTunnelSizeInteractable() as unknown as MockInteractable;
    const maskBtn = pill.getTunnelMaskInteractable() as unknown as MockInteractable;

    sizeBtn.simulateTrigger();
    orchestrator.stepManual(1 / 60, 0.1);
    expect(orchestrator.getLastFrame().ringRadiusCm).toBeCloseTo(
      computeHorizonRingRadiusCm(12),
      2,
    );
    expect(mask.getApertureRadiusCm()).toBeCloseTo(
      computeBiologicalTunnelRadiusCm(12),
      2,
    );
    expect(pill.getTunnelSizeLabel()).toBe("Tunnel: 12°");

    sizeBtn.simulateTrigger();
    orchestrator.stepManual(1 / 60, 0.2);
    expect(orchestrator.getLastFrame().ringRadiusCm).toBeCloseTo(
      computeHorizonRingRadiusCm(8),
      2,
    );
    expect(mask.getApertureRadiusCm()).toBeCloseTo(
      computeBiologicalTunnelRadiusCm(8),
      2,
    );
    expect(pill.getTunnelSizeLabel()).toBe("Tunnel: 8°");

    const before = orchestrator.isMaskEnabled();
    maskBtn.simulateTrigger();
    expect(orchestrator.isMaskEnabled()).toBe(!before);
    expect(pill.getTunnelMaskLabel()).toBe(!before ? "Mask: ON" : "Mask: OFF");
  });

  it("DC-6 (Scenario 6): Tracking loss transitions to State 3 TRACKING_PAUSED with 12h glyph + chime and recovers cleanly", () => {
    const { orchestrator, renderer, audio } = createWiredRig();

    orchestrator.stepManual(1 / 60, 0.1);
    expect(orchestrator.getLastFrame().state).toBe("CLEAR_PATH");

    orchestrator.setSimulatedTrackingValid(false);
    orchestrator.stepManual(1 / 60, 0.2);

    const paused = orchestrator.getLastFrame();
    expect(paused.state).toBe("TRACKING_PAUSED");
    expect(paused.activeArcCount).toBe(0);
    expect(paused.pauseGlyphVisible).toBe(true);
    expect(renderer.isPauseGlyphVisible()).toBe(true);
    expect(audio.lastCueType).toBe("TRACKING_PAUSED");

    // Restore tracking -> requires RECOVERY_VALID_FRAMES (3) valid frames
    orchestrator.setSimulatedTrackingValid(true);
    orchestrator.stepManual(1 / 60, 0.25);
    expect(orchestrator.getLastFrame().state).toBe("TRACKING_PAUSED");
    orchestrator.stepManual(1 / 60, 0.3);
    expect(orchestrator.getLastFrame().state).toBe("TRACKING_PAUSED");
    orchestrator.stepManual(1 / 60, 0.35);

    const recovered = orchestrator.getLastFrame();
    expect(recovered.state).toBe("CLEAR_PATH");
    expect(recovered.pauseGlyphVisible).toBe(false);
    expect(renderer.isPauseGlyphVisible()).toBe(false);
  });
});
