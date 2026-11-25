# PeliPrism AR — Spatial Frontend (Presentation & Interaction Layer)
> Project: PeliPrism AR · Owner: Principal Clean-Code Engineer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [Backend](./BACKEND.md) · [Coding Standards](./CODING_STANDARDS.md) · [Performance](./PERFORMANCE.md) · [Design System](../02-design/DESIGN_SYSTEM.md) · [UI Spec](../02-design/UI_SPEC.md) · [Design Brief](../../devpost/design-brief.md)

---

## 1. Spatial Presentation Thesis (Lens Studio `5.23.2` + Ponytail `full`)

PeliPrism AR has **no browser DOM, no React runtime, and no floating "website on your face"** in MVP. Its "Frontend" is the **Spatial AR Presentation & Interaction Layer** running inside **Snap Lens Studio `5.23.2`** and on **Snap `SPECS 27`** additive waveguides (`132g`, `37° × 32°` Preview FOV / `51°` hardware FOV).

Every component in this layer obeys three engineering invariants:
1. **Zero Business Logic in Presentation (`ADR-0002`):** Spatial components never compute TTC, ring radii, or gaze latching. They consume a single read-only `EngineFrame` (`E-05`) per frame from `PeliPrismEngine` (`M-01`) via typed ports (`API-03`, `API-04`) and import canonical math from `Assets/Scripts/Core/MathPrimitives.ts`.
2. **Sattvic Zero-Pixel & Zero-Allocation Render Loop:** Pure `#000000` emits `0` photons on additive waveguides (`F-04`). When `frame.state === "CLEAR_PATH"`, every arc and wireframe `SceneObject` is disabled (`enabled = false`, `0` draw calls, `0 B` heap allocated per frame).
3. **Ponytail `full` Restraint:** Keep the smallest complete component tree that satisfies `DC-1`–`DC-6`. No scene-graph ECS frameworks, no multi-tab settings panels, no custom gesture recognizers when SIK `PinchButton` already works.

| Layer Scope | Runtime | Active Presentation Components | Offline / Network |
| :--- | :--- | :--- | :--- |
| **MVP (Hackathon)** | Lens Studio `5.23.2` Preview + `SPECS 27` parity | `HorizonRingRenderer`, `SpatialAudioCueAdapter`, `SikControlPillAdapter`, `TunnelMaskOverlay`, `TunnelCourseStandIn`, `ClinicalDisclaimerBanner` (minimal) | **100% On-Device Offline** (`0` HTTP calls) |
| **v1 (Production)** | Physical `SPECS 27` (Snap OS 2.0) + optional Tablet Clinic Companion UI | MVP components (with `TunnelMaskOverlay` hard-stripped) + localized `ClinicalDisclaimerCard` (`F-10`), stationary-only `VoiceReadoutBanner` (`F-11`, `v_head < 10 cm/s`), and optional Optometrist Web Companion (Next.js/React tablet dashboard calling `API-05`–`API-08`) | Mobility loop **100% Offline**; Companion syncs opportunistically via encrypted local cache |

---

## 2. Scene Graph Architecture & Spatial Routing (State-Driven Presentation)

Instead of URL routes, PeliPrism AR uses **deterministic state-driven spatial routing** across four non-overlapping 3D depth planes anchored in Lens Studio's native right-handed centimeter space (`+X` Right, `+Y` Up, **`-Z` Camera Viewing Forward**, `F_look = cameraTransform.back`, `ADR-0003`):

```mermaid
flowchart TB
    CAM["Camera (Head-Tracked 6DoF Root)\nF_look = cameraTransform.back (-Z)"]
    WORLD["WorldRoot (Stationary 1:1 cm Room)"]

    CAM --> L0["Layer 0 (Preview Only, Z = -105 cm)\nTunnelMaskOverlay (R_bio = 7.69/9.62/11.56 cm)"]
    CAM --> L1["Layer 1 (Head-Locked, Z = -110 cm)\nHorizonRingRenderer\n• 3x Crescent Arc Slots (R_ring = 6.40/8.00/9.61 cm)\n• 3x Urgent Outer Chevron Rims (<= 1.8 Hz)\n• 1x 12h TRACKING_PAUSED Broken Ring (#D9A05B)\n• 1x Calibration Preview Ring (1.5s ephemeral)"]
    CAM --> L3["Layer 3 (Soft Head-Follow, Z = -90 cm, -11.5° pitch)\nSikControlPillAdapter (Y_local = -18.3 cm, 22 x 6 cm)\n• TunnelSizeButton (5.5 x 5.5 cm, 10°->12°->8°)\n• TunnelMaskButton (5.5 x 5.5 cm, ON/OFF)"]
    CAM --> AUD["SpatialAudioCueAdapter\nPooled HRTF AudioComponent on 100 cm Head Sphere"]

    WORLD --> L2["Layer 2 (World-Anchored, Z = 60..350 cm)\n4x AcquiredContour 1:1 Wireframes (#00F0FF, 1.5 cm stroke)"]
    WORLD --> STANDIN["TunnelCourseStandIn (Preview Only)\n800 x 220 cm -Z Hallway\n• cabinet_01 · stool_01 · doorway_left/right · cart_01"]
```

### State-to-Layer Visibility Matrix

| Engine State | Layer 1 (`HorizonRingRenderer`) | Layer 2 (`1:1 Cyan Wireframe`) | Layer 3 (`SikControlPill`) | Audio (`SpatialAudioCueAdapter`) |
| :--- | :--- | :--- | :--- | :--- |
| **`State 0: CLEAR_PATH`** | All arc meshes `enabled = false` (`ringOpacity = 0.0`, `0` photons) | Disabled (`0` draw calls) | Visible at `-11.5°` (outside `10°` tunnel by `4.6°`) | Silent |
| **`State 1A: CAUTION`** (`1.5s <= TTC < 2.5s`) | `1–3` Amber (`#FFB800`) `30°` crescents; `100 ms` cubic ease-out fade-in; steady | Disabled | Visible | Single `440 Hz` HRTF wood-tap (`450 ms` cooldown) |
| **`State 1B: URGENT`** (`TTC < 1.5s` or `d < 65 cm`) | `1–3` Coral (`#FF5252`) + Electric Cyan (`#00F0FF`) double chevrons; **`1.8 Hz` sine** (`0.55 ↔ 1.00`) | Disabled | Visible | Double `880 → 1046 Hz` HRTF tap (`450 ms` cooldown) |
| **`State 2: HAZARD_ACQUIRED`** (`θ_ecc <= r_tunnel`) | Active hazard crescent fades out in **`0.15 s`** | World-locked `#00F0FF` 12-edge AABB wireframe holds **`1.0 s`** | Visible | Silent (latched) |
| **`State 3: TRACKING_PAUSED`** (SLAM/depth/NaN fault) | All hazard arcs purged; **`12 o'clock`** `#D9A05B` broken-ring glyph at `35%` alpha | Disabled | Visible | Descending `330 → 220 Hz` chime (`5.0 s` debounce) |

---

## 3. Folder Conventions & File Ownership

All presentation scripts live cleanly separated from `Assets/Scripts/Core/` (`ADR-0002`):

```text
Assets/
├── Materials/
│   ├── AdditiveArc.mat             # Unlit additive shader (#000000 = 0 photons, color + alpha uniform)
│   ├── AcquiredWireframe.mat       # Unlit additive #00F0FF 1:1 edge-contour material
│   └── TunnelMaskVignette.mat      # Preview-only alpha-occluding RP scotoma vignette (stripped on HW)
├── Audio/
│   ├── caution_wood_tap_440hz.wav        # Generated via CLAD /build-sfx
│   ├── urgent_double_pulse_880_1046hz.wav
│   └── tracking_paused_330_220hz.wav
├── Scripts/
│   ├── Adapters/
│   │   ├── PeliPrismOrchestrator.ts      # Composition root & 60 FPS UpdateEvent loop
│   │   ├── HorizonRingRenderer.ts        # Implements IRingRenderer (API-03)
│   │   ├── SpatialAudioCueAdapter.ts     # Implements IAudioCueSink (API-04)
│   │   └── SikControlPillAdapter.ts      # Z=90 cm, -11.5° SIK Control Pill (F-07)
│   └── StandIn/
│       ├── TunnelCourseStandIn.ts        # 1:1 cm 800x220 cm -Z hallway + cart_01 animation (F-06)
│       ├── TunnelMaskOverlay.ts          # Preview-only RP 8°/10°/12° scotoma simulator (F-06)
│       └── StandInHazardSource.ts        # Implements IHazardSource (API-02) from live Transforms
```

---

## 4. Component Specifications & Patterns

### 4.1 `HorizonRingRenderer` (`Assets/Scripts/Adapters/HorizonRingRenderer.ts` — `API-03`)
- **Responsibility:** Implements `IRingRenderer.render(frame, tunnelDiamDeg, focalZCm)` and `clear()`.
- **Pre-Allocated Mesh Pool (Created Once in `onAwake()`, Never at Runtime):**
  - `3` inner crescent meshes (`30°` sector, `16` radial segments, `0.45 cm` radial stroke thickness) built procedurally via `MeshBuilder` (or `/build-mesh`).
  - `3` concentric outer urgent chevron rims (`0.35 cm` radial gap, `0.15 cm` `#00F0FF` rim halo).
  - `1` `12 o'clock` broken-ring pause glyph (`1.8 × 1.8 cm`, `#D9A05B`, `35%` alpha).
  - `1` ephemeral calibration confirmation ring (`#8FA6B8`, `40%` alpha, auto-hides after `1.5 s` when preset cycles).
  - `4` world-space 12-edge AABB wireframe pools (`1.5 cm` stroke, `#00F0FF`) for `State 2` (`E-04`).
- **Optical & Seizure-Safety Enforcement:**
  - Computes ring radius **exclusively** via `computeHorizonRingRadiusCm(tunnelDiamDeg, focalZCm)` (`6.40 / 8.00 / 9.61 cm` at `Z = 110 cm`; fovea inner floor `6.175 cm > 5.38 cm`).
  - Places each arc by rotating its pivot around local `-Z` by `-clockDeg` (`0° = 12h`, `90° = 3h`, `300° = 10h`) and scaling uniformly by `R_ring / 8.00` (avoiding per-frame mesh rebuilds!).
  - Applies `100 ms` cubic ease-out fade-in (`t => 1 - (1 - t)^3`), `150 ms` linear gaze-dismiss fade-out, `LightingProfile` luminance gain (`0.35 / 0.75 / 1.0`), and clamps urgent sine modulation strictly to **`<= 1.8 Hz`** (`Math.min(cfg.URGENT_PULSE_HZ, 2.0)`).
  - Never instantiates `new vec3`, `new vec4`, or `new quat` inside `render()`; mutates pre-allocated `this.scratchPos`, `this.scratchColor`, and `this.scratchQuat` fields in place.

### 4.2 `TunnelMaskOverlay` (`Assets/Scripts/StandIn/TunnelMaskOverlay.ts` — `F-06`)
- **Responsibility:** Gives sighted Devpost judges (`P-04`) immediate visceral empathy of `10°` RP tunnel blindness inside Lens Studio Desktop Preview (`0:00–0:04` video hook).
- **Exact Optical Coupling:** Calls `computeBiologicalTunnelRadiusCm(tunnelDiamDeg, PELIPRISM_CONFIG.FOCAL_Z_CM)` to size the transparent aperture to **`R_bio` = `7.69 / 9.62 / 11.56 cm`** at `Z = 110 cm` (scaled proportionally to plane depth `Z = 105 cm`), guaranteeing the PeliPrism Horizon Ring (`R_ring = 6.40 / 8.00 / 9.61 cm`) always sits cleanly **inside** the visible tunnel hole.
- **Hardware Safety Guard:** Hard-disabled (`this.enabled = false`) whenever `orchestrator.getRuntimeMode() === "HARDWARE_WORLD_QUERY"` so a simulation mask can never occlude a real low-vision patient's vision on physical `SPECS 27`.

### 4.3 `SikControlPillAdapter` (`Assets/Scripts/Adapters/SikControlPillAdapter.ts` — `F-07`)
- **Placement:** Local `(0, -18.3 cm, -90 cm)` relative to head pose (`-11.5°` pitch), keeping `4.6°` clearance below the `10°` Horizon Ring and `2.6°` margin above the `-16°` FOV bottom edge.
- **Geometry:** Capsule `22.0 cm × 6.0 cm` hosting **exactly two** forgiving **`5.5 cm × 5.5 cm` (`3.5° × 3.5°`)** SIK `PinchButton` colliders separated by a `2.0 cm` gap (`P-02` tremor-safe):
  1. `TunnelSizeButton`: calls `orchestrator.cycleTunnelDiameterDeg()` (`10° → 12° → 8°`), updates label (`"Tunnel 10°"`), triggers `1.5 s` calibration preview ring.
  2. `TunnelMaskButton`: calls `orchestrator.toggleTunnelMask()`, updates label (`"Mask OFF"` / `"Mask ON"`).
- **LEAF Testability:** Exposes `getTunnelSizeInteractable()` and `getTunnelMaskInteractable()` returning the exact SIK `Interactable` references so `LEAF Scenario 5` executes `await interactor.trigger(...)` directly against the real collider (`DC-5`).
- **Clinical Disclaimer (`F-10`):** Displays a compact non-blocking startup banner (`"Supplemental peripheral aid only — always use your primary cane or guide."`) that auto-dismisses after `3.0 s` (or immediately on pinch / walking velocity `> 25 cm/s`; bypassable via `skipDisclaimerForTest` in LEAF).

### 4.4 `SpatialAudioCueAdapter` (`Assets/Scripts/Adapters/SpatialAudioCueAdapter.ts` — `API-04`, `F-05`)
- **Spatialization:** Positions a single pooled head-child `SceneObject` carrying an `AudioComponent` with HRTF spatialization enabled at `(100 * sin(clockRad), 100 * cos(clockRad), -30) cm` before triggering playback.
- **Assets & Throttling:**
  - `CAUTION` → `caution_wood_tap_440hz.wav` (`450 ms` minimum cooldown).
  - `URGENT` → `urgent_double_pulse_880_1046hz.wav` (`450 ms` minimum cooldown; preempts `CAUTION` if upgrading urgency).
  - `TRACKING_PAUSED` → `tracking_paused_330_220hz.wav` (center-panned, **`5.0 s`** debounce).
- **Fail-Safe:** Null-guards missing audio tracks and logs once—never throws or interrupts visual rendering.

### 4.5 `TunnelCourseStandIn` (`Assets/Scripts/StandIn/TunnelCourseStandIn.ts` — `F-06`)
- **DRY Fixture Binding:** Imports `CORRIDOR_BOUNDS_CM`, `CANONICAL_CORRIDOR_OBSTACLES`, `sampleCartXMinCm`, and `sampleCartVelXCmS` exclusively from `Assets/Scripts/Core/CourseFixtures.ts`. Zero hardcoded obstacle coordinates exist in the scene script.
- **Deterministic Animation:** Advances `cart_01` along `-X` at `65 cm/s` across `Z ∈ [-655, -605] cm` using deterministic elapsed session time (and exposes `setCartTimeForTest(tSec)` for reproducible LEAF Scenario 4 framing).

---

## 5. Additive Waveguide Shader Rules

| Shader Property | Additive Waveguide Requirement | Verification |
| :--- | :--- | :--- |
| **Blend Mode** | `Additive` (`SrcAlpha` + `One`, depth-write OFF for Layer 1 arcs, depth-test ON for Layer 2 1:1 contours) | Lens Studio Inspector -> Additive Preview Mode |
| **Zero-Photon Floor** | `#000000` or `alpha === 0` produces exact `(0, 0, 0)` RGB output (no ambient tint, no veiling grey quad) | `CLEAR_PATH` pixel audit + `DC-1` |
| **Luminance Cap** | Final RGB multiplied by `LIGHTING_PROFILES[profile].gain` (`0.35` Dim `<= 30 cd/m²`, `0.75` Indoor `<= 120 cd/m²`, `1.0` Outdoor `<= 600 cd/m²`); pure `#FFFFFF` forbidden | `PeliPrismConfig.ts` constant lock |
| **Anti-Aliasing** | Smooth radial SDF falloff (`1.5 px` feather) in `AdditiveArc.mat` prevents jagged aliasing on curved waveguide pixels without bloom halo spill into the `2.8°` fovea | Visual audit at `8° / 10° / 12°` presets |

---

## 6. State Management & Zero-Allocation 60 FPS Render Loop

All runtime state flows **unidirectionally** on a single `UpdateEvent` owned by `PeliPrismOrchestrator` (never scattered across 6 independent component `UpdateEvent`s with race-condition ordering):

```typescript
// Conceptual single-owner frame pipeline inside PeliPrismOrchestrator.onUpdate()
// 0 heap allocations per frame — every struct is pre-allocated in onAwake().
private onUpdate(): void {
  const dtSec = getDeltaTime();
  this.nowSec += dtSec;

  // 1. Sample 6DoF camera pose (F_look = cameraTransform.back) into scratchPose
  this.sampleCameraPose(dtSec, this.scratchPose);

  // 2. Sample hazards (StandInHazardSource or WorldQueryHazardSource) into pre-allocated pool
  const hazardCount = this.hazardSource.sampleHazards(this.scratchPose, this.obstaclePool);

  // 3. Pure deterministic Core step (< 0.20 ms, 0 allocs)
  const t0 = performance.now();
  this.engine.step(this.scratchPose, this.obstaclePool, hazardCount, this.nowSec, this.scratchFrame);
  const cpuMs = performance.now() - t0;

  // 4. Record into 256-slot TelemetryRingBuffer (0 allocs) & log state transitions only
  this.telemetry.recordInPlace(this.scratchFrame, this.nowSec, cpuMs);

  // 5. Push EngineFrame to spatial presentation adapters
  this.ringRenderer.render(this.scratchFrame, this.profile.tunnelDiamDeg, PELIPRISM_CONFIG.FOCAL_Z_CM);
  this.emitAudioIfNeeded(this.scratchFrame, this.nowSec);
}
```

### Frontend Performance Budget (Summary — Details in [PERFORMANCE.md](./PERFORMANCE.md))

| Metric | Target Budget | Hard Fail Ceiling |
| :--- | :--- | :--- |
| **Sustained Frame Rate** | `60 FPS` (`<= 16.67 ms/frame`) | `< 58 FPS` |
| **Total TS Script Update (`Orchestrator + Renderer + Audio + StandIn`)** | `<= 2.0 ms/frame` | `> 3.5 ms/frame` |
| **Per-Frame JS Heap Allocations** | **`0 B/frame`** | Any recurring `new` / array literal in `UpdateEvent` |
| **Total Scene Draw Calls (with Stand-In)** | `<= 35` (`<= 10` on hardware without Stand-In) | `> 50` |
| **Total Scene Triangles (with Stand-In)** | `<= 25,000` (`<= 3,000` on hardware UI only) | `> 40,000` |

---

## 7. v1 Optional Clinic Companion Frontend (Post-Hackathon Only)

In **v1 (Production)**, optometrists (`P-03`) receive an optional tablet/desktop web UI (out of MVP scope) to prescribe `CalibrationProfile` (`E-07`) and view anonymized mobility trial metrics (`API-05`–`API-08`):
- **Framework (v1):** Minimal React + TypeScript SPA consuming generated types from `api/openapi.yaml` (zero shared runtime with Lens Studio).
- **Offline / PWA Strategy (v1):** Service Worker + IndexedDB caches clinic form drafts when clinic Wi-Fi drops, syncing via `Idempotency-Key` upon reconnect.
- **Ponytail Guard:** Zero code for the v1 web dashboard is written during the Nov 25 – Dec 7 hackathon sprint (`R-10`).
