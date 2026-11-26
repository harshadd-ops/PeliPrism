/** DC-2: Approaching cabinet_01 fires 10 o'clock Amber CAUTION crescent without flashing. */

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { CORRIDOR_BOUNDS_CM } from "../../Scripts/Core/CourseFixtures";
import {
  requireCameraObject,
  requireOrchestrator,
  walkCameraStraight,
} from "../PeliPrismLeafHelpers";

@component
export class Scenario2_AjarCabinetTriggers10OClockAmberArc extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();

    // 1 prime frame + 2 moving frames at -38 cm/s keeps TTC solidly inside CAUTION [1.5..2.5 s] even under Preview FPS variance.
    await walkCameraStraight(
      cam,
      { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -58 },
      -38,
      3,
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
