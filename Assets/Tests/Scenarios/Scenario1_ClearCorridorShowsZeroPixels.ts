/** DC-1: Walking straight along parallel walls renders zero pixels and zero draw calls. */

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { CORRIDOR_BOUNDS_CM } from "../../Scripts/Core/CourseFixtures";
import { HorizonRingRenderer } from "../../Scripts/Adapters/HorizonRingRenderer";
import {
  requireCameraObject,
  requireOrchestrator,
  walkCameraStraight,
} from "../PeliPrismLeafHelpers";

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
