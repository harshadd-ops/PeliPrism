/**
 * SikControlPillAdapter.ts — Ergonomic single-hand SIK Control Pill at Z = -90 cm,
 * -11.5 deg pitch (Y = -18.3 cm), 22 x 6 cm chassis with exactly 2 forgiving
 * 5.5 x 5.5 cm (3.5 deg) SIK PinchButton/Interactable targets and a 3.0 s auto-dismissing
 * supplemental-aid clinical disclaimer banner (F-07, F-10).
 */

import { Interactable } from "SpectaclesInteractionKit.lspkg/Components/Interaction/Interactable/Interactable";
import { degToRad } from "../Core/MathPrimitives";
import { PELIPRISM_CONFIG, type TunnelPresetDeg } from "../Core/PeliPrismConfig";
import { PeliPrismOrchestrator } from "./PeliPrismOrchestrator";

export const SUPPLEMENTAL_AID_DISCLAIMER =
  "Research prototype — always use your primary cane or guide.";
export const DISCLAIMER_AUTO_DISMISS_SEC = 3.0;

const BUTTON_GAP_OFFSET_X_CM = 5.5;
const BUTTON_COLLIDER_DEPTH_CM = 2.5;

@component
export class SikControlPillAdapter extends BaseScriptComponent {
  @input
  @allowUndefined
  public orchestrator: PeliPrismOrchestrator | undefined;

  @input
  @allowUndefined
  public headRigObject: SceneObject | undefined;

  @input
  @allowUndefined
  public tunnelSizeInteractable: Interactable | undefined;

  @input
  @allowUndefined
  public tunnelMaskInteractable: Interactable | undefined;

  @input
  @allowUndefined
  public tunnelSizeLabelText: Text3D | undefined;

  @input
  @allowUndefined
  public tunnelMaskLabelText: Text3D | undefined;

  @input
  @allowUndefined
  public disclaimerBannerObject: SceneObject | undefined;

  @input
  @allowUndefined
  public disclaimerLabelText: Text3D | undefined;

  private pillRoot: SceneObject | null = null;
  private tunnelSizeLabel = "Tunnel: 10°";
  private tunnelMaskLabel = "Mask: OFF";
  private disclaimerVisible = true;
  private disclaimerElapsedSec = 0;

  public onAwake(): void {
    const parent = this.headRigObject ?? this.getSceneObject();
    const pill = global.scene.createSceneObject("PeliPrismControlPill");
    pill.setParent(parent);

    // Z = -90 cm, -11.5 deg pitch (Y_local = -18.3 cm): 4.6 deg below 10 deg ring, 2.6 deg above -16 deg FOV floor.
    const xf = pill.getTransform();
    xf.setLocalPosition(
      new vec3(
        0,
        PELIPRISM_CONFIG.PILL_Y_OFFSET_CM,
        -PELIPRISM_CONFIG.PILL_Z_CM,
      ),
    );
    xf.setLocalRotation(
      quat.angleAxis(
        degToRad(PELIPRISM_CONFIG.PILL_PITCH_DEG),
        new vec3(1, 0, 0),
      ),
    );
    this.pillRoot = pill;

    // Build forgiving 5.5 x 5.5 cm (3.5 deg) SIK Interactables when not pre-wired in Inspector.
    if (this.tunnelSizeInteractable === undefined) {
      this.tunnelSizeInteractable = this.createPinchButton(
        pill,
        "TunnelSizeButton",
        -BUTTON_GAP_OFFSET_X_CM,
      );
    }
    if (this.tunnelMaskInteractable === undefined) {
      this.tunnelMaskInteractable = this.createPinchButton(
        pill,
        "TunnelMaskButton",
        BUTTON_GAP_OFFSET_X_CM,
      );
    }

    this.tunnelSizeInteractable.onTriggerEnd.add(() => {
      this.triggerTunnelSizeButton();
    });
    this.tunnelMaskInteractable.onTriggerEnd.add(() => {
      this.triggerTunnelMaskButton();
    });

    this.setupDisclaimerBanner(pill);
    this.syncLabels();
    const startEvent = this.createEvent("OnStartEvent");
    startEvent.bind(() => {
      this.syncLabels();
    });
  }

  public bindOrchestrator(orch: PeliPrismOrchestrator): void {
    this.orchestrator = orch;
    this.syncLabels();
  }

  public triggerTunnelSizeButton(): TunnelPresetDeg {
    const orch = this.resolveOrchestrator();
    const nextDeg =
      orch !== null
        ? orch.cycleTunnelDiameterDeg()
        : PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG;
    this.tunnelSizeLabel = `Tunnel: ${nextDeg}°`;
    if (this.tunnelSizeLabelText !== undefined) {
      this.tunnelSizeLabelText.text = this.tunnelSizeLabel;
    }
    return nextDeg;
  }

  public triggerTunnelMaskButton(): boolean {
    const orch = this.resolveOrchestrator();
    const enabled = orch !== null ? orch.toggleMaskEnabled() : false;
    this.tunnelMaskLabel = enabled ? "Mask: ON" : "Mask: OFF";
    if (this.tunnelMaskLabelText !== undefined) {
      this.tunnelMaskLabelText.text = this.tunnelMaskLabel;
    }
    return enabled;
  }

  /** Deterministic timer advance for unit tests (in Lens Studio driven by DelayedCallbackEvent). */
  public tickDisclaimer(dtSec: number): void {
    if (!this.disclaimerVisible || !Number.isFinite(dtSec) || dtSec <= 0) {
      return;
    }
    this.disclaimerElapsedSec += dtSec;
    if (this.disclaimerElapsedSec >= DISCLAIMER_AUTO_DISMISS_SEC) {
      this.dismissDisclaimer();
    }
  }

  public dismissDisclaimer(): void {
    this.disclaimerVisible = false;
    if (this.disclaimerBannerObject !== undefined) {
      this.disclaimerBannerObject.enabled = false;
    }
  }

  public getTunnelSizeInteractable(): Interactable | undefined {
    return this.tunnelSizeInteractable;
  }

  public getTunnelMaskInteractable(): Interactable | undefined {
    return this.tunnelMaskInteractable;
  }

  public getPillRoot(): SceneObject | null {
    return this.pillRoot;
  }

  public getTunnelSizeLabel(): string {
    return this.tunnelSizeLabel;
  }

  public getTunnelMaskLabel(): string {
    return this.tunnelMaskLabel;
  }

  public isDisclaimerVisible(): boolean {
    return this.disclaimerVisible;
  }

  public getDisclaimerText(): string {
    return SUPPLEMENTAL_AID_DISCLAIMER;
  }

  private resolveOrchestrator(): PeliPrismOrchestrator | null {
    return this.orchestrator ?? PeliPrismOrchestrator.getInstance();
  }

  private syncLabels(): void {
    const orch = this.resolveOrchestrator();
    const deg =
      orch !== null && typeof orch.getEngine === "function"
        ? orch.getEngine().getTunnelDiameterDeg()
        : PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG;
    const maskOn =
      orch !== null && typeof orch.isMaskEnabled === "function"
        ? orch.isMaskEnabled()
        : false;
    this.tunnelSizeLabel = `Tunnel: ${deg}°`;
    this.tunnelMaskLabel = maskOn ? "Mask: ON" : "Mask: OFF";
    if (this.tunnelSizeLabelText !== undefined) {
      this.tunnelSizeLabelText.text = this.tunnelSizeLabel;
    }
    if (this.tunnelMaskLabelText !== undefined) {
      this.tunnelMaskLabelText.text = this.tunnelMaskLabel;
    }
  }

  private createPinchButton(
    parent: SceneObject,
    name: string,
    localXCm: number,
  ): Interactable {
    const btnObj = global.scene.createSceneObject(name);
    btnObj.setParent(parent);
    btnObj.getTransform().setLocalPosition(new vec3(localXCm, 0, 0));

    // Tremor-forgiving 5.5 x 5.5 cm (3.5 deg at 90 cm) pinch collider (F-07, P-02).
    const collider = btnObj.createComponent("Physics.ColliderComponent");
    const box = Shape.createBoxShape();
    box.size = new vec3(
      PELIPRISM_CONFIG.PILL_BUTTON_SIZE_CM,
      PELIPRISM_CONFIG.PILL_BUTTON_SIZE_CM,
      BUTTON_COLLIDER_DEPTH_CM,
    );
    collider.shape = box;
    collider.intangible = true;

    return btnObj.createComponent(Interactable.getTypeName());
  }

  private setupDisclaimerBanner(pill: SceneObject): void {
    if (this.disclaimerBannerObject === undefined) {
      const banner = global.scene.createSceneObject(
        "SupplementalAidDisclaimerBanner",
      );
      banner.setParent(pill);
      banner
        .getTransform()
        .setLocalPosition(new vec3(0, PELIPRISM_CONFIG.PILL_HEIGHT_CM + 1.5, 0));
      const text = banner.createComponent("Component.Text3D");
      text.text = SUPPLEMENTAL_AID_DISCLAIMER;
      text.size = 1.4;
      this.disclaimerBannerObject = banner;
      this.disclaimerLabelText = text;
    } else if (this.disclaimerLabelText !== undefined) {
      this.disclaimerLabelText.text = SUPPLEMENTAL_AID_DISCLAIMER;
    }

    this.disclaimerVisible = true;
    this.disclaimerElapsedSec = 0;

    const dismissEvent = this.createEvent("DelayedCallbackEvent");
    dismissEvent.bind(() => {
      this.dismissDisclaimer();
    });
    dismissEvent.reset(DISCLAIMER_AUTO_DISMISS_SEC);
  }
}
