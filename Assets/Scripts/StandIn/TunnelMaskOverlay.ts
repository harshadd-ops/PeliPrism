/**
 * TunnelMaskOverlay.ts — Preview-only simulated RP scotoma vignette for sighted
 * evaluators (P-04). Aperture radius strictly matches R_bio from MathPrimitives.ts
 * and forcibly defaults OFF in hardware WorldQuery mode so it never blocks a patient.
 */

import {
  computeBiologicalTunnelRadiusCm,
  degToRad,
} from "../Core/MathPrimitives";
import {
  PELIPRISM_CONFIG,
  type RuntimeMode,
  type TunnelPresetDeg,
} from "../Core/PeliPrismConfig";

const ANNULUS_SEGMENTS = 48;
/** Outer/inner ratio 25x covers full 37x32 deg Preview FOV even at 8 deg (25 * 7.69 = 192 cm). */
const OUTER_TO_INNER_RATIO = 25;

/** Builds a normalized unit-aperture dark scotoma annulus (inner R = 1, outer R = 25) once at startup. */
function buildUnitScotomaAnnulusMesh(): RenderMesh {
  const builder = new MeshBuilder([{ name: "position", components: 3 }]);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;

  const verts: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= ANNULUS_SEGMENTS; i++) {
    const angleRad = degToRad((i * 360) / ANNULUS_SEGMENTS);
    const cosA = Math.cos(angleRad);
    const sinA = Math.sin(angleRad);

    // Inner scotoma rim vertex (radius = 1.0 -> scaled by R_bio)
    verts.push(cosA, sinA, 0);
    // Outer mask edge vertex (covers entire Preview FOV)
    verts.push(cosA * OUTER_TO_INNER_RATIO, sinA * OUTER_TO_INNER_RATIO, 0);

    if (i < ANNULUS_SEGMENTS) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  builder.appendVerticesInterleaved(verts);
  builder.appendIndices(indices);
  builder.updateMesh();
  return builder.getMesh();
}

@component
export class TunnelMaskOverlay extends BaseScriptComponent {
  @input
  @allowUndefined
  public maskMaterial: Material | undefined;

  @input
  public startEnabledInPreview = false;

  private runtimeMode: RuntimeMode = "PREVIEW_STANDIN";
  private tunnelDiamDeg: TunnelPresetDeg =
    PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG;
  private maskEnabled = false;
  private apertureRadiusCm = computeBiologicalTunnelRadiusCm(
    PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG,
    PELIPRISM_CONFIG.FOCAL_Z_CM,
  );
  private maskVisual: RenderMeshVisual | null = null;
  private maskObject: SceneObject | null = null;
  private scaleScratch: vec3 | null = null;

  public onAwake(): void {
    this.scaleScratch = new vec3(1, 1, 1);

    const obj = global.scene.createSceneObject("TunnelMaskScotomaQuad");
    obj.setParent(this.getSceneObject());
    obj.getTransform().setLocalPosition(
      new vec3(0, 0, -PELIPRISM_CONFIG.FOCAL_Z_CM),
    );

    const visual = obj.createComponent(RenderMeshVisual.getTypeName());
    visual.mesh = buildUnitScotomaAnnulusMesh();
    if (this.maskMaterial !== undefined) {
      const mat = this.maskMaterial.clone();
      mat.mainPass.baseColor = new vec4(0.02, 0.02, 0.03, 0.96);
      mat.mainPass.blendMode = BlendMode.Normal;
      mat.mainPass.depthTest = false;
      mat.mainPass.depthWrite = false;
      visual.mainMaterial = mat;
    }

    this.maskObject = obj;
    this.maskVisual = visual;

    // Auto-detect hardware Spectacles runtime -> always force mask OFF (clinical safety).
    const isHardware =
      typeof global !== "undefined" &&
      global.deviceInfoSystem !== undefined &&
      global.deviceInfoSystem.isSpectacles() &&
      !global.deviceInfoSystem.isEditor();
    this.runtimeMode = isHardware ? "HARDWARE_WORLD_QUERY" : "PREVIEW_STANDIN";
    this.maskEnabled = isHardware ? false : this.startEnabledInPreview;
    this.applyGeometryAndVisibility();
  }

  public setRuntimeMode(mode: RuntimeMode): void {
    this.runtimeMode = mode;
    if (mode === "HARDWARE_WORLD_QUERY") {
      // Clinical safety guard: Preview empathy mask must never occlude a real patient on SPECS 27.
      this.maskEnabled = false;
    }
    this.applyGeometryAndVisibility();
  }

  public setTunnelDiameterDeg(tunnelDiamDeg: TunnelPresetDeg): void {
    this.tunnelDiamDeg = tunnelDiamDeg;
    this.apertureRadiusCm = computeBiologicalTunnelRadiusCm(
      tunnelDiamDeg,
      PELIPRISM_CONFIG.FOCAL_Z_CM,
    );
    this.applyGeometryAndVisibility();
  }

  public setEnabled(enabled: boolean): void {
    if (this.runtimeMode === "HARDWARE_WORLD_QUERY") {
      this.maskEnabled = false;
    } else {
      this.maskEnabled = enabled;
    }
    this.applyGeometryAndVisibility();
  }

  public toggle(): boolean {
    this.setEnabled(!this.maskEnabled);
    return this.maskEnabled;
  }

  public isEnabled(): boolean {
    return this.maskEnabled;
  }

  public getApertureRadiusCm(): number {
    return this.apertureRadiusCm;
  }

  public getTunnelDiameterDeg(): TunnelPresetDeg {
    return this.tunnelDiamDeg;
  }

  private applyGeometryAndVisibility(): void {
    if (this.maskObject !== null) {
      this.maskObject.enabled = this.maskEnabled;
      if (this.scaleScratch !== null) {
        this.scaleScratch.x = this.apertureRadiusCm;
        this.scaleScratch.y = this.apertureRadiusCm;
        this.scaleScratch.z = 1;
        this.maskObject.getTransform().setLocalScale(this.scaleScratch);
      }
    }
    if (this.maskVisual !== null) {
      this.maskVisual.enabled = this.maskEnabled;
    }
  }
}
