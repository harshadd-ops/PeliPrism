/** DC-4: Cross-traffic cart_01 from 3 o'clock triggers URGENT double-pulse and right-ear audio. */

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { CORRIDOR_BOUNDS_CM } from "../../Scripts/Core/CourseFixtures";
import { SpatialAudioCueAdapter } from "../../Scripts/Adapters/SpatialAudioCueAdapter";
import {
  requireCameraObject,
  requireOrchestrator,
  walkCameraStraight,
} from "../PeliPrismLeafHelpers";

@component
export class Scenario4_CrossTrafficCartTriggersUrgentStopCue extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();
    // Lock cart_01 entering from 3 o'clock (xMin = 53.75 cm, velX = -65 cm/s, ecc ~ 33 deg, pan ~ 0.76).
    orch.setDeterministicCartTimeSec(0.25);

    // Start just past doorway_left/right (Z = -520) so cart_01 enters unobstructed at 3 o'clock.
    await walkCameraStraight(
      cam,
      { x: 0, y: CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, z: -521 },
      -35,
      4,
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
