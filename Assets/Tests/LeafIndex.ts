/**
 * LeafIndex.ts — Registers all 6 PeliPrism AR LEAF scenarios with DefaultScenarioManager
 * via @scenariosIndex (Leaf.lspkg) for Lens Studio 5.23.2.
 */

import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator";
import type { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata";
import {
  Scenario1_ClearCorridorShowsZeroPixels,
  Scenario2_AjarCabinetTriggers10OClockAmberArc,
  Scenario3_GazeSaccadeAcquiresAndDismissesArc,
  Scenario4_CrossTrafficCartTriggersUrgentStopCue,
  Scenario5_TunnelDiameterToggleAndMaskStandIn,
  Scenario6_TrackingLossTriggersFailSafePauseGlyph,
} from "./PeliPrismLeafTests";

@component
export class PeliPrismLeafIndex extends BaseScriptComponent {
  @scenariosIndex
  public static readonly scenarios: ScenarioMetadata[] = [
    {
      id: "Scenario1_ClearCorridorShowsZeroPixels",
      typename: Scenario1_ClearCorridorShowsZeroPixels.getTypeName(),
    },
    {
      id: "Scenario2_AjarCabinetTriggers10OClockAmberArc",
      typename: Scenario2_AjarCabinetTriggers10OClockAmberArc.getTypeName(),
    },
    {
      id: "Scenario3_GazeSaccadeAcquiresAndDismissesArc",
      typename: Scenario3_GazeSaccadeAcquiresAndDismissesArc.getTypeName(),
    },
    {
      id: "Scenario4_CrossTrafficCartTriggersUrgentStopCue",
      typename: Scenario4_CrossTrafficCartTriggersUrgentStopCue.getTypeName(),
    },
    {
      id: "Scenario5_TunnelDiameterToggleAndMaskStandIn",
      typename: Scenario5_TunnelDiameterToggleAndMaskStandIn.getTypeName(),
    },
    {
      id: "Scenario6_TrackingLossTriggersFailSafePauseGlyph",
      typename: Scenario6_TrackingLossTriggersFailSafePauseGlyph.getTypeName(),
    },
  ];
}
