/** DC-3: Gaze saccade onto cabinet_01 dismisses arc in 0.15 s, activates 1.0 s cyan lock, and latches. */

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { sleep } from "Leaf.lspkg/Utils/common/Utils";
import { CORRIDOR_BOUNDS_CM } from "../../Scripts/Core/CourseFixtures";
import { closestPointOnAabb, len3 } from "../../Scripts/Core/MathPrimitives";
import type { Vec3 } from "../../Scripts/Core/PeliPrismConfig";
import { HorizonRingRenderer } from "../../Scripts/Adapters/HorizonRingRenderer";
import {
  getCabinetObstacleDef,
  requireCameraObject,
  requireOrchestrator,
  waitFrames,
  walkCameraStraight,
} from "../PeliPrismLeafHelpers";

@component
export class Scenario3_GazeSaccadeAcquiresAndDismissesArc extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();

    await walkCameraStraight(
      cam,
      { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -60 },
      -38,
      5,
    );
    expect(orch.getLastFrame().state, "DC-3 precondition cue").toBe(
      "PERIPHERAL_CUE",
    );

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

    await sleep(200);
    await waitFrames(3);

    const frame = orch.getLastFrame();
    expect(frame.state, "DC-3 HAZARD_ACQUIRED").toBe("HAZARD_ACQUIRED");
    expect(
      frame.acquiredContourCount,
      "DC-3 1:1 cyan contour active",
    ).toBeGreaterThan(0);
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
