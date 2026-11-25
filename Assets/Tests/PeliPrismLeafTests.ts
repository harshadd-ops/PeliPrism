/**
 * PeliPrismLeafTests.ts — 6 strictly awaited Snap LEAF spatial E2E scenarios
 * mapped 1-to-1 to DC-1..DC-6 in devpost/design-brief.md (ADR-0005).
 * Every async interactor, frame, and timer call is strictly awaited and guarded
 * by ESLint @typescript-eslint/no-floating-promises.
 */

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { nextFrame, sleep } from "Leaf.lspkg/Utils/common/Utils";

import {
  CANONICAL_CORRIDOR_OBSTACLES,
  CORRIDOR_BOUNDS_CM,
} from "../Scripts/Core/CourseFixtures";
import {
  closestPointOnAabb,
  computeHorizonRingRadiusCm,
  len3,
} from "../Scripts/Core/MathPrimitives";
import { PELIPRISM_CONFIG, type Vec3 } from "../Scripts/Core/PeliPrismConfig";
import { HorizonRingRenderer } from "../Scripts/Adapters/HorizonRingRenderer";
import { PeliPrismOrchestrator } from "../Scripts/Adapters/PeliPrismOrchestrator";
import { SpatialAudioCueAdapter } from "../Scripts/Adapters/SpatialAudioCueAdapter";

function requireOrchestrator(): PeliPrismOrchestrator {
  const orch = PeliPrismOrchestrator.getInstance();
  if (orch === null) {
    throw new Error("PeliPrismOrchestrator instance not initialized in scene.");
  }
  return orch;
}

function requireCameraObject(orch: PeliPrismOrchestrator): SceneObject {
  const cam = orch.cameraObject;
  if (cam === undefined) {
    throw new Error("PeliPrismOrchestrator.cameraObject is not assigned.");
  }
  return cam;
}

function getCabinetObstacleDef() {
  for (let i = 0; i < CANONICAL_CORRIDOR_OBSTACLES.length; i++) {
    const def = CANONICAL_CORRIDOR_OBSTACLES[i]!;
    if (def.id === "cabinet_01") {
      return def;
    }
  }
  throw new Error("Missing canonical cabinet_01 fixture.");
}

async function waitFrames(count: number): Promise<void> {
  for (let i = 0; i < count; i++) {
    await nextFrame();
  }
}

/** Smoothly advances camera along -Z in cm/s across real Lens Studio frames. */
async function walkCameraStraight(
  cam: SceneObject,
  startPos: Vec3,
  velZCmS: number,
  frames: number,
  dtSec: number = 1 / 60,
): Promise<void> {
  const xf = cam.getTransform();
  xf.setWorldRotation(quat.quatIdentity());
  let z = startPos.z;
  xf.setWorldPosition(new vec3(startPos.x, startPos.y, z));
  await nextFrame();
  for (let i = 0; i < frames; i++) {
    z += velZCmS * dtSec;
    xf.setWorldPosition(new vec3(startPos.x, startPos.y, z));
    await nextFrame();
  }
}

/** DC-1: Walking straight along parallel walls renders zero pixels and zero audio cues. */
@component
export class Scenario1_ClearCorridorShowsZeroPixels extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();
    orch.setDeterministicCartTimeSec(null);

    await walkCameraStraight(
      cam,
      { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: 48 },
      -40,
      15,
    );

    const frame = orch.getLastFrame();
    expect(frame.state, "DC-1 state").toBe("CLEAR_PATH");
    expect(frame.activeArcCount, "DC-1 zero active arcs").toBe(0);
    expect(frame.ringOpacity, "DC-1 zero additive photons").toBe(0);

    const renderer = orch.getRingRenderer();
    if (renderer instanceof HorizonRingRenderer) {
      expect(renderer.getActiveDrawCallCount(), "DC-1 zero draw calls").toBe(0);
    }
  }
}

/** DC-2: Approaching cabinet_01 fires 10 o'clock Amber CAUTION crescent without flashing. */
@component
export class Scenario2_AjarCabinetTriggers10OClockAmberArc extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();

    // Approach cabinet_01 along -Z so Z ~ -70 cm at ~38 cm/s (TTC ~ 2.1 s, theta_ecc ~ 19 deg).
    await walkCameraStraight(
      cam,
      { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -60 },
      -38,
      16,
    );

    const frame = orch.getLastFrame();
    expect(frame.state, "DC-2 state").toBe("PERIPHERAL_CUE");
    expect(frame.activeArcCount, "DC-2 active arcs >= 1").toBeGreaterThan(0);

    const arc = frame.activeArcs[0]!;
    expect(arc.hazardId, "DC-2 cabinet hazard").toBe("cabinet_01");
    expect(arc.urgency, "DC-2 CAUTION urgency").toBe("CAUTION");
    expect(arc.doublePulse, "DC-2 no urgent flash").toBe(false);
    expect(arc.clockDeg, "DC-2 >= 290 deg (10h)").toBeGreaterThan(289.9);
    expect(arc.clockDeg, "DC-2 <= 310 deg (10h)").toBeLessThan(310.1);
  }
}

/** DC-3: Gaze saccade onto cabinet_01 dismisses arc in 0.15 s, activates 1.0 s cyan lock, and latches. */
@component
export class Scenario3_GazeSaccadeAcquiresAndDismissesArc extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();

    // Trigger peripheral cue on cabinet_01 first.
    await walkCameraStraight(
      cam,
      { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -60 },
      -38,
      16,
    );
    expect(orch.getLastFrame().state, "DC-3 precondition cue").toBe(
      "PERIPHERAL_CUE",
    );

    // Rotate camera directly onto cabinet_01 closest point (theta_ecc <= 5.0 deg).
    const cab = getCabinetObstacleDef();
    const camPos = cam.getTransform().getWorldPosition();
    const headPos: Vec3 = { x: camPos.x, y: camPos.y, z: camPos.z };
    const closest: Vec3 = { x: 0, y: 0, z: 0 };
    closestPointOnAabb(headPos, cab.min, cab.max, closest);
    const dir: Vec3 = {
      x: closest.x - headPos.x,
      y: closest.y - headPos.y,
      z: closest.z - headPos.z,
    };
    const dLen = len3(dir);
    // Lens Studio camera views along -Z (back), so orient +Z away from target.
    const backAway = new vec3(-dir.x / dLen, -dir.y / dLen, -dir.z / dLen);
    cam.getTransform().setWorldRotation(quat.lookAt(backAway, vec3.up()));

    // Wait 0.20 s (> 0.15 s gaze-dismiss ramp) for crescent fade-out and contour lock.
    await sleep(200);
    await waitFrames(3);

    const frame = orch.getLastFrame();
    expect(frame.state, "DC-3 HAZARD_ACQUIRED").toBe("HAZARD_ACQUIRED");
    expect(frame.acquiredContourCount, "DC-3 1:1 cyan contour active").toBeGreaterThan(
      0,
    );
    expect(
      orch.getEngine().isAcknowledged("cabinet_01"),
      "DC-3 cabinet_01 latched",
    ).toBe(true);

    const renderer = orch.getRingRenderer();
    if (renderer instanceof HorizonRingRenderer) {
      expect(
        renderer.isArcVisible("cabinet_01"),
        "DC-3 compression arc dismissed",
      ).toBe(false);
    }
  }
}

/** DC-4: Cross-traffic cart_01 from 3 o'clock triggers URGENT double-pulse and right-ear audio. */
@component
export class Scenario4_CrossTrafficCartTriggersUrgentStopCue extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();
    // Lock cart_01 at entry on right side (xMin = +70 cm, velX = -65 cm/s).
    orch.setDeterministicCartTimeSec(0);

    // Start just past doorway_left/right (Z = -520) so cart_01 enters unobstructed at 3 o'clock (TTC ~ 0.86 s).
    await walkCameraStraight(
      cam,
      { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -525 },
      -35,
      8,
    );

    const frame = orch.getLastFrame();
    expect(frame.state, "DC-4 PERIPHERAL_CUE").toBe("PERIPHERAL_CUE");
    expect(frame.activeArcCount, "DC-4 active arc present").toBeGreaterThan(0);

    const arc = frame.activeArcs[0]!;
    expect(arc.hazardId, "DC-4 cart_01 top threat").toBe("cart_01");
    expect(arc.urgency, "DC-4 URGENT").toBe("URGENT");
    expect(arc.doublePulse, "DC-4 double chevron").toBe(true);
    expect(arc.clockDeg, "DC-4 >= 75 deg (3h)").toBeGreaterThan(74.9);
    expect(arc.clockDeg, "DC-4 <= 105 deg (3h)").toBeLessThan(105.1);
    expect(arc.audioPan, "DC-4 right-ear stereo pan").toBeGreaterThan(0.5);

    const audio = orch.getAudioCueSink();
    if (audio instanceof SpatialAudioCueAdapter) {
      expect(audio.lastCueType, "DC-4 URGENT spatial audio cue").toBe("URGENT");
    }
  }
}

/** DC-5: SIK Control Pill cycles tunnel diameter (10 -> 12 -> 8 deg) and toggles Tunnel Mask. */
@component
export class Scenario5_TunnelDiameterToggleAndMaskStandIn extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    orch.resetSession();

    const pill = orch.getControlPill();
    if (pill === undefined) {
      throw new Error("SikControlPillAdapter is not wired to orchestrator.");
    }
    const sizeBtn = pill.getTunnelSizeInteractable();
    const maskBtn = pill.getTunnelMaskInteractable();
    if (sizeBtn === undefined || maskBtn === undefined) {
      throw new Error("SIK Control Pill Interactables are missing.");
    }

    const interactor = new DefaultLeafInteractor("PeliPrismControlPillInteractor");
    const r12Expected = computeHorizonRingRadiusCm(12, PELIPRISM_CONFIG.FOCAL_Z_CM);
    const r8Expected = computeHorizonRingRadiusCm(8, PELIPRISM_CONFIG.FOCAL_Z_CM);

    await interactor.trigger(sizeBtn);
    await waitFrames(2);
    expect(
      orch.getLastFrame().ringRadiusCm,
      "DC-5 12 deg ring radius ~ 9.61 cm",
    ).toBeCloseTo(r12Expected, 1);

    await interactor.trigger(sizeBtn);
    await waitFrames(2);
    expect(
      orch.getLastFrame().ringRadiusCm,
      "DC-5 8 deg ring radius ~ 6.40 cm",
    ).toBeCloseTo(r8Expected, 1);

    const beforeMask = orch.isMaskEnabled();
    await interactor.trigger(maskBtn);
    await waitFrames(2);
    expect(orch.isMaskEnabled(), "DC-5 TunnelMask toggled").toBe(!beforeMask);
  }
}

/** DC-6: Tracking loss immediately transitions to State 3: TRACKING_PAUSED and recovers cleanly. */
@component
export class Scenario6_TrackingLossTriggersFailSafePauseGlyph extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();

    // Place camera in clear corridor center first.
    cam
      .getTransform()
      .setWorldPosition(
        new vec3(0, CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, 20),
      );
    await waitFrames(2);

    // Inject simulated SLAM/depth loss.
    orch.setSimulatedTrackingValid(false);
    await waitFrames(3);

    const pausedFrame = orch.getLastFrame();
    expect(pausedFrame.state, "DC-6 TRACKING_PAUSED").toBe("TRACKING_PAUSED");
    expect(pausedFrame.activeArcCount, "DC-6 stale hazard arcs suppressed").toBe(
      0,
    );
    expect(pausedFrame.pauseGlyphVisible, "DC-6 pause glyph flag").toBe(true);

    const renderer = orch.getRingRenderer();
    if (renderer instanceof HorizonRingRenderer) {
      expect(renderer.isPauseGlyphVisible(), "DC-6 12h pause glyph rendered").toBe(
        true,
      );
    }
    const audio = orch.getAudioCueSink();
    if (audio instanceof SpatialAudioCueAdapter) {
      expect(audio.lastCueType, "DC-6 descending pause chime").toBe(
        "TRACKING_PAUSED",
      );
    }

    // Restore tracking and confirm recovery after RECOVERY_VALID_FRAMES (3) valid frames.
    orch.setSimulatedTrackingValid(true);
    await waitFrames(PELIPRISM_CONFIG.RECOVERY_VALID_FRAMES + 2);

    const recoveredFrame = orch.getLastFrame();
    expect(recoveredFrame.state, "DC-6 recovered CLEAR_PATH").toBe("CLEAR_PATH");
    expect(recoveredFrame.pauseGlyphVisible, "DC-6 pause glyph cleared").toBe(
      false,
    );
  }
}
