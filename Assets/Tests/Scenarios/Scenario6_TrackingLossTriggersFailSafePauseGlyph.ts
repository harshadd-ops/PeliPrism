/** DC-6: Tracking loss immediately transitions to State 3: TRACKING_PAUSED and recovers cleanly. */

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { CORRIDOR_BOUNDS_CM } from "../../Scripts/Core/CourseFixtures";
import { PELIPRISM_CONFIG } from "../../Scripts/Core/PeliPrismConfig";
import { HorizonRingRenderer } from "../../Scripts/Adapters/HorizonRingRenderer";
import { SpatialAudioCueAdapter } from "../../Scripts/Adapters/SpatialAudioCueAdapter";
import {
  requireCameraObject,
  requireOrchestrator,
  waitFrames,
} from "../PeliPrismLeafHelpers";

@component
export class Scenario6_TrackingLossTriggersFailSafePauseGlyph extends Scenario {
  public async run(_config?: ScenarioConfig): Promise<void> {
    const orch = requireOrchestrator();
    const cam = requireCameraObject(orch);
    orch.resetSession();

    const tracking = cam.getComponent("Component.DeviceTracking");
    if (tracking !== null) {
      tracking.enabled = false;
    }
    cam
      .getTransform()
      .setWorldPosition(
        new vec3(0, CORRIDOR_BOUNDS_CM.defaultEyeHeightCm, 48),
      );
    await waitFrames(2);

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
      expect(
        renderer.isPauseGlyphVisible(),
        "DC-6 12h pause glyph rendered",
      ).toBe(true);
    }
    const audio = orch.getAudioCueSink();
    if (audio instanceof SpatialAudioCueAdapter) {
      expect(audio.lastCueType, "DC-6 descending pause chime").toBe(
        "TRACKING_PAUSED",
      );
    }

    orch.setSimulatedTrackingValid(true);
    await waitFrames(PELIPRISM_CONFIG.RECOVERY_VALID_FRAMES + 2);

    const recoveredFrame = orch.getLastFrame();
    expect(recoveredFrame.state, "DC-6 recovered CLEAR_PATH").toBe(
      "CLEAR_PATH",
    );
    expect(recoveredFrame.pauseGlyphVisible, "DC-6 pause glyph cleared").toBe(
      false,
    );
  }
}
