/** DC-5: SIK Control Pill cycles tunnel diameter (10 -> 12 -> 8 deg) and toggles Tunnel Mask. */

import { Scenario } from "Leaf.lspkg/Scenarios/scenario/Scenario";
import type { ScenarioConfig } from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig";
import { DefaultLeafInteractor } from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor";
import { expect } from "Leaf.lspkg/Utils/common/Expect";
import { computeHorizonRingRadiusCm } from "../../Scripts/Core/MathPrimitives";
import { PELIPRISM_CONFIG } from "../../Scripts/Core/PeliPrismConfig";
import { requireOrchestrator, waitFrames } from "../PeliPrismLeafHelpers";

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

    const interactor = new DefaultLeafInteractor(
      "PeliPrismControlPillInteractor",
    );
    const r12Expected = computeHorizonRingRadiusCm(
      12,
      PELIPRISM_CONFIG.FOCAL_Z_CM,
    );
    const r8Expected = computeHorizonRingRadiusCm(
      8,
      PELIPRISM_CONFIG.FOCAL_Z_CM,
    );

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
