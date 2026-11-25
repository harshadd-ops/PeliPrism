/**
 * HorizonRingRenderer.ts — Implements IRingRenderer (API-03) for additive waveguides.
 * Pre-allocates 3 crescent arcs (30 deg x 0.45 cm at Z = -110 cm), 3 outer urgent
 * double-chevron rims, 1 12-o'clock #D9A05B broken-ring pause glyph, and 4 world-anchored
 * 1:1 #00F0FF edge wireframe rigs at onAwake() with zero per-frame heap allocations.
 */

import {
  clamp,
  computeHorizonRingRadiusCm,
  degToRad,
} from "../Core/MathPrimitives";
import {
  LIGHTING_PROFILES,
  PELIPRISM_CONFIG,
  VALID_TUNNEL_PRESETS_DEG,
  type CueUrgency,
  type LightingProfileId,
  type TunnelPresetDeg,
} from "../Core/PeliPrismConfig";
import type { EngineFrame } from "../Core/PeliPrismEngine";
import type { IRingRenderer } from "../Ports/PeliPrismPorts";

interface RgbTuple {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

interface ArcRig {
  root: SceneObject;
  innerVisual: RenderMeshVisual;
  innerPass: Pass | null;
  outerVisual: RenderMeshVisual;
  outerPass: Pass | null;
}

interface ContourRig {
  root: SceneObject;
  visual: RenderMeshVisual;
  pass: Pass | null;
}

interface ArcSlotState {
  hazardId: string;
  clockDeg: number;
  urgency: CueUrgency;
  doublePulse: boolean;
  opacity: number;
  dismissing: boolean;
  dismissElapsedSec: number;
  dismissStartOpacity: number;
  visible: boolean;
}

const ARC_SEGMENTS = 12;
const PAUSE_HALF_SEGMENTS = 6;
const PAUSE_GAP_DEG = 8;
const OUTER_CHEVRON_OFFSET_CM = 0.65;
const OUTER_CHEVRON_STROKE_CM = 0.35;

function parseHexRgb(hex: string): RgbTuple {
  const clean = hex.startsWith("#") ? hex.slice(1) : hex;
  const num = Number.parseInt(clean, 16);
  return {
    r: ((num >> 16) & 0xff) / 255,
    g: ((num >> 8) & 0xff) / 255,
    b: (num & 0xff) / 255,
  };
}

const RGB_CAUTION = parseHexRgb(PELIPRISM_CONFIG.COLORS.CAUTION_AMBER);
const RGB_URGENT = parseHexRgb(PELIPRISM_CONFIG.COLORS.URGENT_CORAL);
const RGB_CYAN = parseHexRgb(PELIPRISM_CONFIG.COLORS.ACQUIRED_CYAN);
const RGB_PAUSED = parseHexRgb(PELIPRISM_CONFIG.COLORS.PAUSED_SLATE_AMBER);

/**
 * Pure clamped smooth sine pulse strictly <= 1.8 Hz default (hard cap <= 2.0 Hz
 * per WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 photosensitive seizure safety, R-06).
 */
export function computeClampedPulseHz(requestedHz: number): number {
  if (!Number.isFinite(requestedHz)) {
    return PELIPRISM_CONFIG.URGENT_PULSE_HZ;
  }
  return clamp(requestedHz, 0, PELIPRISM_CONFIG.MAX_PULSE_HZ_CEILING);
}

export function computeUrgentPulseGain(
  elapsedSec: number,
  requestedHz: number = PELIPRISM_CONFIG.URGENT_PULSE_HZ,
): number {
  const hz = computeClampedPulseHz(requestedHz);
  const phase = 2 * Math.PI * hz * elapsedSec;
  // Smooth sine modulation in [0.55, 1.0]: zero square-wave flicker or full-white flashes.
  return 0.775 + 0.225 * Math.sin(phase);
}

/** Builds a centered 12-o'clock crescent ribbon spanning [-sectorDeg/2, +sectorDeg/2]. */
function buildCrescentMesh(
  radiusCm: number,
  strokeCm: number,
  sectorDeg: number,
  segments: number,
): RenderMesh {
  const builder = new MeshBuilder([{ name: "position", components: 3 }]);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;

  const rIn = radiusCm - strokeCm * 0.5;
  const rOut = radiusCm + strokeCm * 0.5;
  const startDeg = -sectorDeg * 0.5;
  const verts: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    // 0 deg = +Y (12 o'clock), +angle clockwise toward +X (3 o'clock).
    const aRad = degToRad(startDeg + (sectorDeg * i) / segments);
    const sinA = Math.sin(aRad);
    const cosA = Math.cos(aRad);
    verts.push(sinA * rIn, cosA * rIn, 0);
    verts.push(sinA * rOut, cosA * rOut, 0);
    if (i < segments) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  builder.appendVerticesInterleaved(verts);
  builder.appendIndices(indices);
  builder.updateMesh();
  return builder.getMesh();
}

/** Builds a 12-o'clock broken dashed arc glyph (two separated segments) for State 3: TRACKING_PAUSED. */
function buildBrokenPauseGlyphMesh(
  radiusCm: number,
  strokeCm: number,
): RenderMesh {
  const builder = new MeshBuilder([{ name: "position", components: 3 }]);
  builder.topology = MeshTopology.Triangles;
  builder.indexType = MeshIndexType.UInt16;

  const rIn = radiusCm - strokeCm * 0.5;
  const rOut = radiusCm + strokeCm * 0.5;
  const halfSector = PELIPRISM_CONFIG.PAUSE_GLYPH_SECTOR_DEG * 0.5;
  const halfGap = PAUSE_GAP_DEG * 0.5;
  const ranges: readonly (readonly [number, number])[] = [
    [-halfSector, -halfGap],
    [halfGap, halfSector],
  ];

  const verts: number[] = [];
  const indices: number[] = [];
  let vertOffset = 0;

  for (let r = 0; r < ranges.length; r++) {
    const [a0, a1] = ranges[r]!;
    for (let i = 0; i <= PAUSE_HALF_SEGMENTS; i++) {
      const aRad = degToRad(a0 + ((a1 - a0) * i) / PAUSE_HALF_SEGMENTS);
      const sinA = Math.sin(aRad);
      const cosA = Math.cos(aRad);
      verts.push(sinA * rIn, cosA * rIn, 0);
      verts.push(sinA * rOut, cosA * rOut, 0);
      if (i < PAUSE_HALF_SEGMENTS) {
        const b = vertOffset + i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    vertOffset += (PAUSE_HALF_SEGMENTS + 1) * 2;
  }

  builder.appendVerticesInterleaved(verts);
  builder.appendIndices(indices);
  builder.updateMesh();
  return builder.getMesh();
}

/** Builds a unit 12-edge AABB contour mesh (1.5 cm stroke target) once at startup. */
function buildUnitWireframeMesh(): RenderMesh {
  const builder = new MeshBuilder([{ name: "position", components: 3 }]);
  builder.topology = MeshTopology.Lines;
  builder.indexType = MeshIndexType.UInt16;
  builder.appendVerticesInterleaved([
    -0.5, -0.5, -0.5,
     0.5, -0.5, -0.5,
     0.5,  0.5, -0.5,
    -0.5,  0.5, -0.5,
    -0.5, -0.5,  0.5,
     0.5, -0.5,  0.5,
     0.5,  0.5,  0.5,
    -0.5,  0.5,  0.5,
  ]);
  builder.appendIndices([
    0, 1, 1, 2, 2, 3, 3, 0,
    4, 5, 5, 6, 6, 7, 7, 4,
    0, 4, 1, 5, 2, 6, 3, 7,
  ]);
  builder.updateMesh();
  return builder.getMesh();
}

function createInitialArcSlotStates(): ArcSlotState[] {
  const slots = new Array<ArcSlotState>(PELIPRISM_CONFIG.MAX_VISIBLE_ARCS);
  for (let i = 0; i < PELIPRISM_CONFIG.MAX_VISIBLE_ARCS; i++) {
    slots[i] = {
      hazardId: "",
      clockDeg: 0,
      urgency: "CAUTION",
      doublePulse: false,
      opacity: 0,
      dismissing: false,
      dismissElapsedSec: 0,
      dismissStartOpacity: 0,
      visible: false,
    };
  }
  return slots;
}

@component
export class HorizonRingRenderer
  extends BaseScriptComponent
  implements IRingRenderer
{
  @input
  @allowUndefined
  public additiveArcMaterial: Material | undefined;

  @input
  @allowUndefined
  public acquiredWireframeMaterial: Material | undefined;

  @input
  @allowUndefined
  public headRigObject: SceneObject | undefined;

  @input
  public urgentPulseHz: number = PELIPRISM_CONFIG.URGENT_PULSE_HZ;

  private lightingProfile: LightingProfileId = "INDOOR";
  private lastPresetDeg: TunnelPresetDeg =
    PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG;
  private lastRingRadiusCm: number = computeHorizonRingRadiusCm(
    PELIPRISM_CONFIG.DEFAULT_TUNNEL_DIAM_DEG,
    PELIPRISM_CONFIG.FOCAL_Z_CM,
  );
  private elapsedSec = 0;
  private overrideDtSec: number | null = null;
  private pauseGlyphVisible = false;
  private visibleContourCount = 0;
  private activeDrawCallCount = 0;

  private readonly arcSlots: ArcSlotState[] = createInitialArcSlotStates();
  private readonly innerMeshes = new Map<TunnelPresetDeg, RenderMesh>();
  private readonly outerMeshes = new Map<TunnelPresetDeg, RenderMesh>();
  private readonly pauseMeshes = new Map<TunnelPresetDeg, RenderMesh>();

  private ringPlaneRoot: SceneObject | null = null;
  private arcRigs: ArcRig[] = [];
  private pauseGlyphObject: SceneObject | null = null;
  private pauseGlyphVisual: RenderMeshVisual | null = null;
  private pauseGlyphPass: Pass | null = null;
  private contourRigs: ContourRig[] = [];

  // Pre-allocated scratch objects for zero hot-path allocations.
  private posScratch: vec3 | null = null;
  private scaleScratch: vec3 | null = null;
  private zAxisScratch: vec3 | null = null;
  private colorScratch: vec4 | null = null;

  public onAwake(): void {
    this.urgentPulseHz = computeClampedPulseHz(this.urgentPulseHz);
    this.posScratch = new vec3(0, 0, 0);
    this.scaleScratch = new vec3(1, 1, 1);
    this.zAxisScratch = new vec3(0, 0, 1);
    this.colorScratch = new vec4(0, 0, 0, 0);

    // Pre-build exact-stroke meshes for every valid tunnel preset once at awake (0 runtime mesh allocs).
    for (let i = 0; i < VALID_TUNNEL_PRESETS_DEG.length; i++) {
      const deg = VALID_TUNNEL_PRESETS_DEG[i]!;
      const rCm = computeHorizonRingRadiusCm(deg, PELIPRISM_CONFIG.FOCAL_Z_CM);
      this.innerMeshes.set(
        deg,
        buildCrescentMesh(
          rCm,
          PELIPRISM_CONFIG.CRESCENT_STROKE_CM,
          PELIPRISM_CONFIG.CRESCENT_SECTOR_DEG,
          ARC_SEGMENTS,
        ),
      );
      this.outerMeshes.set(
        deg,
        buildCrescentMesh(
          rCm + OUTER_CHEVRON_OFFSET_CM,
          OUTER_CHEVRON_STROKE_CM,
          PELIPRISM_CONFIG.CRESCENT_SECTOR_DEG + 6,
          ARC_SEGMENTS,
        ),
      );
      this.pauseMeshes.set(
        deg,
        buildBrokenPauseGlyphMesh(rCm, PELIPRISM_CONFIG.CRESCENT_STROKE_CM),
      );
    }

    const parent = this.headRigObject ?? this.getSceneObject();
    const plane = global.scene.createSceneObject("HorizonRingPlane");
    plane.setParent(parent);
    plane
      .getTransform()
      .setLocalPosition(new vec3(0, 0, -PELIPRISM_CONFIG.FOCAL_Z_CM));
    this.ringPlaneRoot = plane;

    // Pre-allocate 3 inner crescent + outer urgent double-chevron rigs.
    const defaultInner = this.innerMeshes.get(this.lastPresetDeg) ?? null;
    const defaultOuter = this.outerMeshes.get(this.lastPresetDeg) ?? null;
    for (let i = 0; i < PELIPRISM_CONFIG.MAX_VISIBLE_ARCS; i++) {
      const root = global.scene.createSceneObject(`HorizonArc_${i}`);
      root.setParent(plane);
      root.enabled = false;

      const innerObj = global.scene.createSceneObject(`HorizonArcInner_${i}`);
      innerObj.setParent(root);
      const innerVisual = innerObj.createComponent(
        RenderMeshVisual.getTypeName(),
      );
      innerVisual.mesh = defaultInner;
      const innerPass = this.attachAdditiveMaterial(
        innerVisual,
        this.additiveArcMaterial,
      );

      const outerObj = global.scene.createSceneObject(`HorizonArcChevron_${i}`);
      outerObj.setParent(root);
      const outerVisual = outerObj.createComponent(
        RenderMeshVisual.getTypeName(),
      );
      outerVisual.mesh = defaultOuter;
      outerVisual.enabled = false;
      const outerPass = this.attachAdditiveMaterial(
        outerVisual,
        this.additiveArcMaterial,
      );

      this.arcRigs.push({
        root,
        innerVisual,
        innerPass,
        outerVisual,
        outerPass,
      });
    }

    // Pre-allocate 12 o'clock broken-ring pause glyph (State 3: TRACKING_PAUSED).
    const pauseObj = global.scene.createSceneObject("TrackingPausedGlyph12h");
    pauseObj.setParent(plane);
    pauseObj.enabled = false;
    const pauseVisual = pauseObj.createComponent(
      RenderMeshVisual.getTypeName(),
    );
    pauseVisual.mesh = this.pauseMeshes.get(this.lastPresetDeg) ?? null;
    this.pauseGlyphObject = pauseObj;
    this.pauseGlyphVisual = pauseVisual;
    this.pauseGlyphPass = this.attachAdditiveMaterial(
      pauseVisual,
      this.additiveArcMaterial,
    );

    // Pre-allocate 4 world-anchored 1:1 #00F0FF edge wireframe rigs (1.5 cm stroke).
    const wireMesh = buildUnitWireframeMesh();
    for (let i = 0; i < PELIPRISM_CONFIG.MAX_ACQUIRED_CONTOURS; i++) {
      const cObj = global.scene.createSceneObject(`AcquiredWireframe_${i}`);
      cObj.enabled = false;
      const cVisual = cObj.createComponent(RenderMeshVisual.getTypeName());
      cVisual.mesh = wireMesh;
      const cPass = this.attachAdditiveMaterial(
        cVisual,
        this.acquiredWireframeMaterial ?? this.additiveArcMaterial,
      );
      this.contourRigs.push({ root: cObj, visual: cVisual, pass: cPass });
    }
  }

  public setLightingProfile(profile: LightingProfileId): void {
    this.lightingProfile = profile;
  }

  public setUrgentPulseHz(hz: number): void {
    this.urgentPulseHz = computeClampedPulseHz(hz);
  }

  public getEffectivePulseHz(): number {
    return computeClampedPulseHz(this.urgentPulseHz);
  }

  /** Deterministic dt hook for unit/LEAF verification without changing IRingRenderer signature. */
  public setStepDtSecOverride(dtSec: number | null): void {
    this.overrideDtSec = dtSec;
  }

  public render(
    frame: Readonly<EngineFrame>,
    tunnelDiamDeg: TunnelPresetDeg,
    focalZCm: number,
  ): void {
    const dtSec = this.resolveDtSec();
    this.elapsedSec += dtSec;

    const ringRadiusCm = computeHorizonRingRadiusCm(tunnelDiamDeg, focalZCm);
    this.lastRingRadiusCm = ringRadiusCm;

    if (this.ringPlaneRoot !== null && this.posScratch !== null) {
      this.posScratch.x = 0;
      this.posScratch.y = 0;
      this.posScratch.z = -focalZCm;
      this.ringPlaneRoot.getTransform().setLocalPosition(this.posScratch);
    }

    if (tunnelDiamDeg !== this.lastPresetDeg) {
      this.lastPresetDeg = tunnelDiamDeg;
      this.swapPresetMeshes(tunnelDiamDeg);
    }

    const gain = LIGHTING_PROFILES[this.lightingProfile].gain;

    // State 3: TRACKING_PAUSED — immediately clear all hazard arcs & show 12h Slate-Amber broken ring.
    if (frame.state === "TRACKING_PAUSED" || frame.pauseGlyphVisible) {
      this.disableAllArcsImmediately();
      this.disableAllContours();
      this.setPauseGlyphState(true, PELIPRISM_CONFIG.PAUSE_GLYPH_ALPHA * gain);
      this.activeDrawCallCount = 1;
      return;
    }

    this.setPauseGlyphState(false, 0);

    // State 0: CLEAR_PATH with zero opacity and no gaze-dismiss fade -> strictly 0 draw calls.
    if (
      frame.state === "CLEAR_PATH" &&
      frame.ringOpacity === 0 &&
      frame.activeArcCount === 0 &&
      frame.acquiredContourCount === 0 &&
      !this.hasActiveDismissFade()
    ) {
      this.disableAllArcsImmediately();
      this.disableAllContours();
      this.activeDrawCallCount = 0;
      return;
    }

    const pulseGain = computeUrgentPulseGain(
      this.elapsedSec,
      this.urgentPulseHz,
    );
    let drawCalls = 0;

    // Update 3 crescent arc slots with 0.15 s gaze-dismiss fade-out when transitioning off.
    for (let i = 0; i < PELIPRISM_CONFIG.MAX_VISIBLE_ARCS; i++) {
      const slot = this.arcSlots[i]!;
      const rig = this.arcRigs[i];

      if (i < frame.activeArcCount) {
        const arc = frame.activeArcs[i]!;
        slot.hazardId = arc.hazardId;
        slot.clockDeg = arc.clockDeg;
        slot.urgency = arc.urgency;
        slot.doublePulse = arc.doublePulse;
        slot.dismissing = false;
        slot.dismissElapsedSec = 0;
        slot.opacity = arc.doublePulse ? arc.opacity * pulseGain : arc.opacity;
        slot.visible = slot.opacity > 0;
      } else if (
        frame.state === "HAZARD_ACQUIRED" &&
        slot.visible &&
        !slot.dismissing
      ) {
        slot.dismissing = true;
        slot.dismissElapsedSec = dtSec;
        slot.dismissStartOpacity = slot.opacity;
        const frac = clamp(
          1 - slot.dismissElapsedSec / PELIPRISM_CONFIG.ACQUIRE_DISMISS_SEC,
          0,
          1,
        );
        slot.opacity = slot.dismissStartOpacity * frac;
        slot.visible = slot.opacity > 0;
        if (!slot.visible) {
          slot.dismissing = false;
          slot.hazardId = "";
        }
      } else if (slot.dismissing) {
        slot.dismissElapsedSec += dtSec;
        const frac = clamp(
          1 - slot.dismissElapsedSec / PELIPRISM_CONFIG.ACQUIRE_DISMISS_SEC,
          0,
          1,
        );
        slot.opacity = slot.dismissStartOpacity * frac;
        slot.visible = slot.opacity > 0;
        if (!slot.visible) {
          slot.dismissing = false;
          slot.hazardId = "";
        }
      } else {
        slot.visible = false;
        slot.opacity = 0;
        slot.dismissing = false;
        slot.hazardId = "";
      }

      if (slot.visible) {
        drawCalls += slot.doublePulse ? 2 : 1;
      }

      if (rig !== undefined) {
        this.applyArcRigVisual(rig, slot);
      }
    }

    // Update 4 world-anchored 1:1 #00F0FF edge wireframe rigs (State 2: HAZARD_ACQUIRED).
    let contoursVisible = 0;
    for (let i = 0; i < PELIPRISM_CONFIG.MAX_ACQUIRED_CONTOURS; i++) {
      const rig = this.contourRigs[i];
      if (i < frame.acquiredContourCount) {
        const c = frame.acquiredContours[i]!;
        const isActive = c.remainingSec > 0;
        if (isActive) {
          contoursVisible += 1;
          drawCalls += 1;
        }
        if (rig !== undefined) {
          rig.root.enabled = isActive;
          if (isActive && this.posScratch !== null && this.scaleScratch !== null) {
            this.posScratch.x = (c.min.x + c.max.x) * 0.5;
            this.posScratch.y = (c.min.y + c.max.y) * 0.5;
            this.posScratch.z = (c.min.z + c.max.z) * 0.5;
            rig.root.getTransform().setWorldPosition(this.posScratch);

            this.scaleScratch.x = Math.max(
              PELIPRISM_CONFIG.ACQUIRED_WIREFRAME_STROKE_CM,
              c.max.x - c.min.x,
            );
            this.scaleScratch.y = Math.max(
              PELIPRISM_CONFIG.ACQUIRED_WIREFRAME_STROKE_CM,
              c.max.y - c.min.y,
            );
            this.scaleScratch.z = Math.max(
              PELIPRISM_CONFIG.ACQUIRED_WIREFRAME_STROKE_CM,
              c.max.z - c.min.z,
            );
            rig.root.getTransform().setLocalScale(this.scaleScratch);

            const fade = clamp(
              c.remainingSec / PELIPRISM_CONFIG.ACQUIRE_CONTOUR_HOLD_SEC,
              0.25,
              1,
            );
            this.setPassColor(rig.pass, RGB_CYAN, fade * gain);
          }
        }
      } else if (rig !== undefined) {
        rig.root.enabled = false;
      }
    }

    this.visibleContourCount = contoursVisible;
    this.activeDrawCallCount = drawCalls;
  }

  public clear(): void {
    this.disableAllArcsImmediately();
    this.disableAllContours();
    this.setPauseGlyphState(false, 0);
    this.activeDrawCallCount = 0;
  }

  public isArcVisible(hazardId?: string): boolean {
    for (let i = 0; i < this.arcSlots.length; i++) {
      const slot = this.arcSlots[i]!;
      if (!slot.visible) {
        continue;
      }
      if (hazardId === undefined || slot.hazardId === hazardId) {
        return true;
      }
    }
    return false;
  }

  public getArcSlotSnapshot(index: number): Readonly<ArcSlotState> | null {
    return this.arcSlots[index] ?? null;
  }

  public isPauseGlyphVisible(): boolean {
    return this.pauseGlyphVisible;
  }

  public getVisibleContourCount(): number {
    return this.visibleContourCount;
  }

  public getActiveDrawCallCount(): number {
    return this.activeDrawCallCount;
  }

  public getLastRingRadiusCm(): number {
    return this.lastRingRadiusCm;
  }

  private resolveDtSec(): number {
    if (this.overrideDtSec !== null) {
      return this.overrideDtSec;
    }
    if (typeof getDeltaTime === "function") {
      const dt = getDeltaTime();
      if (Number.isFinite(dt) && dt > 0) {
        return dt;
      }
    }
    return 1 / 60;
  }

  private hasActiveDismissFade(): boolean {
    for (let i = 0; i < this.arcSlots.length; i++) {
      if (this.arcSlots[i]!.dismissing) {
        return true;
      }
    }
    return false;
  }

  private swapPresetMeshes(preset: TunnelPresetDeg): void {
    const inner = this.innerMeshes.get(preset) ?? null;
    const outer = this.outerMeshes.get(preset) ?? null;
    const pause = this.pauseMeshes.get(preset) ?? null;
    for (let i = 0; i < this.arcRigs.length; i++) {
      const rig = this.arcRigs[i]!;
      rig.innerVisual.mesh = inner;
      rig.outerVisual.mesh = outer;
    }
    if (this.pauseGlyphVisual !== null) {
      this.pauseGlyphVisual.mesh = pause;
    }
  }

  private applyArcRigVisual(rig: ArcRig, slot: Readonly<ArcSlotState>): void {
    rig.root.enabled = slot.visible;
    if (!slot.visible) {
      rig.outerVisual.enabled = false;
      return;
    }

    if (this.zAxisScratch !== null) {
      // Right-handed -Z camera view: negative Z rotation turns +Y (12h) clockwise toward +X (3h).
      const rot = quat.angleAxis(-degToRad(slot.clockDeg), this.zAxisScratch);
      rig.root.getTransform().setLocalRotation(rot);
    }

    const innerRgb = slot.urgency === "URGENT" ? RGB_URGENT : RGB_CAUTION;
    this.setPassColor(rig.innerPass, innerRgb, slot.opacity);

    rig.outerVisual.enabled = slot.doublePulse;
    if (slot.doublePulse) {
      this.setPassColor(rig.outerPass, RGB_CYAN, slot.opacity);
    }
  }

  private disableAllArcsImmediately(): void {
    for (let i = 0; i < this.arcSlots.length; i++) {
      const slot = this.arcSlots[i]!;
      slot.visible = false;
      slot.opacity = 0;
      slot.dismissing = false;
      slot.dismissElapsedSec = 0;
      slot.hazardId = "";
      const rig = this.arcRigs[i];
      if (rig !== undefined) {
        rig.root.enabled = false;
        rig.outerVisual.enabled = false;
      }
    }
  }

  private disableAllContours(): void {
    this.visibleContourCount = 0;
    for (let i = 0; i < this.contourRigs.length; i++) {
      this.contourRigs[i]!.root.enabled = false;
    }
  }

  private setPauseGlyphState(visible: boolean, alpha: number): void {
    this.pauseGlyphVisible = visible;
    if (this.pauseGlyphObject !== null) {
      this.pauseGlyphObject.enabled = visible;
    }
    if (visible) {
      this.setPassColor(this.pauseGlyphPass, RGB_PAUSED, alpha);
    }
  }

  private attachAdditiveMaterial(
    visual: RenderMeshVisual,
    template: Material | undefined,
  ): Pass | null {
    if (template === undefined) {
      return null;
    }
    const mat = template.clone();
    const pass = mat.mainPass;
    pass.blendMode = BlendMode.Add;
    pass.depthTest = false;
    pass.depthWrite = false;
    pass.twoSided = true;
    visual.mainMaterial = mat;
    return pass;
  }

  private setPassColor(
    pass: Pass | null,
    rgb: RgbTuple,
    alpha: number,
  ): void {
    if (pass === null || this.colorScratch === null) {
      return;
    }
    const a = clamp(alpha, 0, 1);
    this.colorScratch.x = rgb.r * a;
    this.colorScratch.y = rgb.g * a;
    this.colorScratch.z = rgb.b * a;
    this.colorScratch.w = a;
    pass.baseColor = this.colorScratch;
  }
}
