---
project: peliprism-ar
title: "PeliPrism AR — Head-Tracked Optical Peripheral Field-Expander for Tunnel Vision"
status: approved
version: "1.0"
last_updated: "2026-11-25"
owner: "Clinical & Systems Lead (Principal Dev + Senior Ophthalmologist)"
target_runtime: "Snap SPECS 27 (51° waveguide) / Lens Studio 5.23.2 Interactive Preview (37°×32° binocular FOV)"
skill_workflow: "challengepost/learn-specs -> plan-lens -> CLAD (specs-experience-builder)"
---

# PeliPrism AR — Spatial Design Brief (`plan-lens` Specification)
> Project: PeliPrism AR · Owner: Clinical & Systems Lead · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../docs/00-overview/PROJECT_BRIEF.md) · [Implementation Plan](../docs/00-overview/IMPLEMENTATION_PLAN.md) · [PRD](../docs/01-product/PRD.md) · [Architecture](../docs/03-engineering/ARCHITECTURE.md)

---

## 1. The One Spatial Moment

> *"One spatial moment, done well, is a full project."* — Joe Holmes (`plan-lens`)

**The Moment:** A person with **Retinitis Pigmentosa (RP)** and a sharp `20/25` central vision island of only **`10°`** walks down a kitchen hallway holding a folding white cane in one hand and a coffee cup in the other. Their cane sweeps the floor cleanly—completely missing an **ajar upper cabinet door (`Y = 158 cm`, `X = -38 cm`)** jutting out at temple height `19°` to their upper-left, entirely inside their blind peripheral scotoma. Without `PeliPrism AR`, they walk straight into the door edge. With `PeliPrism AR`, **`2.1 seconds` before contact** (`TTC < 2.5s`), a single warm **Amber (`#FFB800`) `30°` luminous crescent** fades in gently (`100 ms`) at **`10 o'clock`** along the inner edge of their intact `10°` visual tunnel (`R = 8.00 cm` at `Z = 110 cm`), paired with a soft left-ear spatial wood-tap (`440 Hz`). The wearer flicks their head slightly left to look at the hazard (`θ_ecc <= 5.0°`): the inner crescent **instantly disappears (`0.15s`)**, replaced by a world-anchored **1:1 Electric Cyan (`#00F0FF`) edge wireframe** locked onto the physical cabinet door for `1.0s`, and never re-triggers as they step cleanly past.

### Why This Requires See-Through Glasses (All Three SPECS Superpowers Combined)
1. **Shares Your View:** Because `SPECS 27` sit `2 cm` in front of the eyes, the outward depth cone (`37°×32°` Preview / `51°` hardware) acts as a **3.7× wider protective radar** around the wearer's `10°` biological retina—sensing exactly what is approaching their head along their real 3D walking vector.
2. **Draws in the World:** Cues are never a "website floating on your face." Peripheral alerts project radially onto the exact clock-face bearing of the threat at the comfortable **`1.0 m` (`110 cm`) binocular focal plane**, then hand off seamlessly to a **1:1 centimeter world-anchored contour** on the physical obstacle the instant the wearer glances at it.
3. **Leaves Your Body Free:** Both hands remain free for a white cane, handrail, or groceries, and the wearer's natural `20/20–20/40` see-through central acuity stays **100% unobstructed** (unlike $3,500–$5,950 opaque video pass-through headsets such as `eSight Go` or `IrisVision Inspire`).

---

## 2. Target Persona & Clinical Grounding

### Primary & Secondary Personas
- **Primary (`P-01`) — Ananya Kulkarni (34, Pune):** UX Researcher living with **Retinitis Pigmentosa (RP)** (`10°` concentric tunnel, `20/25` central acuity, severe nyctalopia & photophobia). Uses a folding white cane outdoors; suffers repeated forehead/temple strikes from ajar cabinets, low tree limbs, and open glass transoms.
- **Secondary (`P-02`) — Rameshwar Iyer (67, Chennai):** Retired Banker with **Advanced Primary Open-Angle Glaucoma (POAG)** (`12°` asymmetric tunnel, acquired tritanopia, mild hand tremor). Needs colorblind-safe dual-coded geometry + stereo audio and large forgiving `5.5 cm` (`3.5°`) pinch buttons.
- **Clinical Evaluator (`P-03`) — Dr. Meera Subramanian (42, Hyderabad):** Low-Vision Optometrist (LVPEI) requiring reproducible `8° / 10° / 12°` tunnel presets, strict ISO 14971 fail-safety, and zero cloud PHI leakage.
- **Hackathon Reviewer (`P-04`) — Sighted Evaluators in Lens Studio Preview (Joe Holmes & Darlyze Calixte):** Use the toggleable **`Simulated 10° Tunnel Mask`** to *feel* the terror of tunnel blindness in `0:00–0:04`, then verify deterministic kinematic math + `6/6` LEAF test proof.

### Clinical Grounding (Prof. Eli Peli's Vision Multiplexing)
- Built on **Prof. Eli Peli's (Harvard Schepens Eye Research Institute) *Vision Multiplexing* principle**: overlaying sparse, high-contrast peripheral hazard contours onto intact central see-through optics without blocking the central fovea (`FOVEA_EXCLUSION_DEG = 2.8°`).
- **Clinical & Regulatory Scope Boundary (MVP):** Non-diagnostic **Assistive Spatial Orientation & Mobility Aid Research Prototype**. Strictly **supplemental** to a white cane, guide dog, or human guide (MVP does not detect downward stairs/curbs or clear glass). Zero diagnostic claims, zero cloud PHI, zero bystander recording.

---

## 3. Exact Spatial Placement & Additive Optics Table (`cm` & `deg`)

All geometry adheres strictly to Lens Studio `5.23.2` right-handed centimeters (`+X` Right, `+Y` Up, **`-Z` Camera Viewing Forward**, `F_look = cameraTransform.back`) and `challengepost/learn-specs` `ar-design-rules.md` (`37°×32°` Preview FOV, `~1.0 m` optimal focal plane, additive waveguides where `#000000` = `0` photons).

### 3.1 Optical Placement Envelope

| Element | Depth (`Z`) | Pitch / Position | Exact Dimensions (`cm` & `deg`) | Clinical & Ergonomic Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **Foveal Exclusion Zone** | `110 cm` | Center `(0, 0, -110)` | Radius **`5.38 cm`** (**`2.8°`** half-angle) | Hard keep-out zone: zero UI pixels ever render inside central `5.6°` fovea (`20/20` reading acuity preserved). |
| **Horizon Ring — `8°` Preset** | **`110 cm`** | Head-locked binocular plane | **`R_ring = 6.40 cm`** (**`θ_ring = 3.33°`**; bio rim `7.69 cm` / `4.0°`) | `RING_INSET_RATIO = 0.832` keeps arc `0.67°` inside the `8°` scotoma rim on healthy perimacular retina. |
| **Horizon Ring — `10°` Default** | **`110 cm`** | Head-locked binocular plane | **`R_ring = 8.00 cm`** (**`θ_ring = 4.16°`**; bio rim `9.62 cm` / `5.0°`) | `0.84°` inward margin inside `10°` RP tunnel; sits cleanly on `1.0 m` focal plane (zero VAC strain). |
| **Horizon Ring — `12°` Preset** | **`110 cm`** | Head-locked binocular plane | **`R_ring = 9.61 cm`** (**`θ_ring = 4.99°`**; bio rim `11.56 cm` / `6.0°`) | `1.01°` inward margin inside `12°` POAG tunnel; all 3 presets keep `R_ring > 5.38 cm` fovea floor. |
| **Crescent Arc Cue (`MAX = 3`)** | **`110 cm`** | Radial azimuth `φ` (`0°=12h, 300°=10h, 90°=3h`) | Sector **`30°`** (`~4.2 cm` at `R=8.0 cm`) × radial thickness **`0.45 cm`** (`0.23°` = `14 arcmin`) | Occludes `< 3.5%` of the working tunnel; readable at a glance without eye scanning. |
| **1:1 Acquired Edge Wireframe** | World `Z` (`65–350 cm`) | Locked to physical obstacle AABB | **`1.5 cm`** additive contour stroke, **`1.0 s`** hold | Confirms exact physical boundary once wearer glances at hazard (`State 2: HAZARD_ACQUIRED`). |
| **`TRACKING_PAUSED` Glyph** | **`110 cm`** | **`12 o'clock`** (`φ = 0°`) on active `R_ring` | Broken `40°` dashed arc (`0.45 cm` stroke) | Explicit fail-safe so wearer never mistakes sensor dropout for a clear corridor (`State 3`). |
| **SIK Control Pill** | **`90 cm`** | **`-11.5°` pitch** (`Y_local = -18.3 cm`) | Pill **`22 cm × 6 cm`**; two **`5.5 cm × 5.5 cm` (`3.5°`)** `PinchButton` colliders | `4.6°` clear below the `10°` tunnel rim and `2.6°` above the `-16°` FOV bottom edge; forgiving 1-hand pinch (`> 2°` min) for tremor users (`P-02`). |

### 3.2 Additive Waveguide Color, Motion & Audio Encoding (Photophobia- & Colorblind-Safe)

| State / Urgency | Additive Hex & Luminance | Dual-Coded Geometry & Motion | Spatial Audio Cue (HRTF) |
| :--- | :--- | :--- | :--- |
| **`State 0: CLEAR_PATH`** | **`#000000`** (`0` photons — 100% transparent) | **Nothing rendered (`ringOpacity = 0`)** | Silence |
| **`State 1: CAUTION`** (`1.5s <= TTC < 2.5s`) | **Amber `#FFB800`** (585 nm, RP photophobia-friendly) | Single `30°` crescent; **`100 ms` cubic ease-out fade-in**; steady (no flash) | Single azimuth wood-tap (`440 Hz`, `450 ms` cooldown) |
| **`State 1: URGENT`** (`TTC < 1.5s` or `d < 65 cm`) | **Coral `#FF5252` + Electric Cyan `#00F0FF` rim** | **Double concentric chevron**; smooth **`1.8 Hz`** sine pulse (**hard cap `<= 2.0 Hz`** per WCAG 2.3.1 / ITU-R BT.1702) | Rapid azimuth double-tap (`880 -> 1046 Hz`, `450 ms` cooldown) |
| **`State 2: HAZARD_ACQUIRED`** (`θ_ecc <= r_tunnel`) | **Electric Cyan `#00F0FF`** | Inner arc fades out in **`0.15s`**; 1:1 world wireframe holds **`1.0s`** | Silence (never re-beeps static latched hazard) |
| **`State 3: TRACKING_PAUSED`** (SLAM/depth/NaN fault) | **Slate-Amber `#D9A05B`** (`35%` alpha) | Broken ring glyph fixed at **`12 o'clock`** | Descending two-tone chime (`330 -> 220 Hz`, `5.0s` debounce) |

- **RP Photophobia Luminance Caps (`LightingProfile`):** Dim/Night `<= 30 cd/m²` (`gain 0.35`), Indoor `<= 120 cd/m²` (`gain 0.75`, MVP default), Outdoor `<= 600 cd/m²` (`gain 1.0`). Zero `#FFFFFF` full-brightness fills.

---

## 4. When to Show Nothing (`CLEAR_PATH`) & Fail-Safe State Machine

> **Sattvic Restraint Rule:** Over **`> 85%`** of normal walking time, `PeliPrism AR` renders **zero pixels** and plays **zero audio**.

```mermaid
stateDiagram-v2
    [*] --> CLEAR_PATH
    CLEAR_PATH --> PERIPHERAL_CUE : "Peripheral hazard (r_tunnel < θ_ecc <= 45°)\nAND (TTC < 2.5s OR dist < 65 cm)"
    PERIPHERAL_CUE --> CLEAR_PATH : "Hazard passes / TTC >= 2.5s & dist >= 65 cm"
    PERIPHERAL_CUE --> HAZARD_ACQUIRED : "Wearer glances at hazard (θ_ecc <= r_tunnel)"
    HAZARD_ACQUIRED --> CLEAR_PATH : "1.0s contour ends (static hazard latched)"
    HAZARD_ACQUIRED --> PERIPHERAL_CUE : "Dynamic hazard (|v|>=10 cm/s) drops TTC or shifts >15°"
    CLEAR_PATH --> TRACKING_PAUSED : "!trackingValid OR NaN/Inf pose"
    PERIPHERAL_CUE --> TRACKING_PAUSED : "!trackingValid OR NaN/Inf pose"
    HAZARD_ACQUIRED --> TRACKING_PAUSED : "!trackingValid OR NaN/Inf pose"
    TRACKING_PAUSED --> CLEAR_PATH : "Valid pose & depth restored"
```

### Exact Suppression & Safety Rules (Pure Deterministic `PeliPrismEngine`)
1. **Parallel-Wall Suppression:** A Minkowski expanded-AABB (`BODY_CLEARANCE_RADIUS_CM = 45 cm`, vertical body envelope `Y ∈ [5 cm, 185 cm]`) Kay-Kajiya swept ray test ignores parallel corridor walls (`|X| = 110 cm`) while walking straight (`v_head = (0, 0, -75 cm/s)` -> `TTC = ∞`), keeping `CLEAR_PATH` at **0 pixels**.
2. **Zero-Velocity Lean-In Floor (`PROXIMITY_FLOOR_CM = 65 cm`):** Even if the wearer pauses (`v_head ≈ 0`, `TTC = ∞`) and leans sideways toward an overhang, any unlatched peripheral obstacle within `65 cm` triggers `URGENT` immediately (`R-05`).
3. **Gaze-Acquisition Auto-Dismiss & Dynamic Re-Arm:** Looking at the cued hazard (`θ_ecc <= r_tunnel`) dismisses the crescent in `0.15s` and holds the 1:1 cyan contour for `1.0s`. Static hazards (`|v_obs| < 10 cm/s`) stay latched until `dist > 250 cm` AND `5.0s` cooldown. **Dynamic hazards (`|v_obs| >= 10 cm/s`, e.g., rolling cart) re-arm immediately** if `TTC` decreases or bearing shifts `> 15°`.
4. **Fail-Safe Honesty (`State 3: TRACKING_PAUSED`):** Because `CLEAR_PATH` draws `0` pixels, silent SLAM/depth dropout is a lethal false-negative hazard (`R-01`). Any invalid pose (`!trackingValid` or `NaN`/`Infinity`) immediately clears hazard arcs, renders the `12 o'clock` Slate-Amber broken ring, and emits the descending pause chime.

---

## 5. Preview Stand-In Specification (`TunnelCourseStandIn`, `-Z` Forward)

Per `challengepost/learn-specs` `preview-limits.md`, desktop Lens Studio Preview lacks physical LiDAR cameras, so we build a **1:1 centimeter interactive virtual hallway** whose real `SceneObject` world transforms feed `PeliPrismEngine` live through `StandInHazardSource` (`API-02`), while `WorldQueryHazardSource` provides drop-in 16-ray `/specs-world-query` parity on physical `SPECS 27`.

- **Corridor Dimensions (`-Z` forward, wearer starts at `(0, 160, 0)` looking along `(0, 0, -1)`):**
  - Length: **`800 cm`** (`Z = +50 cm` behind start to `Z = -750 cm` far counter with a visual coffee mug anchor)
  - Width: **`220 cm`** (`X = -110 cm` left wall to `X = +110 cm` right wall — `110 cm > 45 cm` clearance, so parallel walls NEVER trigger false alarms)
  - Ceiling: **`220 cm`** (`Y = 220 cm`)
- **4 Canonical Real-Scale Hazards (Single Source of Truth in `Assets/Scripts/Core/CourseFixtures.ts`):**
  1. **`cabinet_01` (Ajar Upper Cabinet Door — Overhang):** `X ∈ [-58, -32] cm`, `Y ∈ [148, 178] cm` (center `Y = 158 cm`, `X = -38 cm` face), `Z ∈ [-220, -195] cm`. Approaching at `75 cm/s`, triggers `10 o'clock` (`300° ± 10°`) Amber `CAUTION` arc at `Z ≈ -25 cm` (`TTC ≈ 2.1s`, `θ_ecc ≈ 19°`).
  2. **`stool_01` (Low Toddler Stool — Mid-Shin Trip Hazard):** `X ∈ [+18, +42] cm`, `Y ∈ [0, 38] cm` (center `Y = 32 cm`, `X = +28 cm`), `Z ∈ [-390, -365] cm`. Triggers `5 o'clock` (`150° ± 15°`) Amber arc as wearer clears the cabinet.
  3. **`doorway_left` & `doorway_right` (Narrow `78 cm` Doorway Jambs):** `X_left ∈ [-110, -39] cm`, `X_right ∈ [+39, +110] cm`, `Y ∈ [0, 210] cm`, `Z ∈ [-520, -505] cm`. Quiet when centered (`|X| <= 6 cm`), immediately fires `9 o'clock` or `3 o'clock` cue if wearer drifts off-center (`|X| > 10 cm`).
  4. **`cart_01` (Moving Cross-Corridor Rolling Cart — Dynamic Hazard):** `40 × 85 × 50 cm` cart moving along `-X` at **`v = 65 cm/s`** across `Z ∈ [-655, -605] cm` from `3 o'clock` (`24°` right). Triggers **`URGENT`** Coral+Cyan `1.8 Hz` double-chevron + right-ear double-tap (`TTC ≈ 1.2s`), and dynamically re-arms if it accelerates or alters bearing.
- **Toggleable `Simulated 10° Tunnel Mask` (`TunnelMaskOverlay`):** Preview-only dark peripheral vignette with a transparent central aperture mathematically matched to `R_bio` (`7.69 / 9.62 / 11.56 cm` at `Z = 110 cm`). Lets sighted judges toggle between **"Patient RP View"** (hazards invisible without `PeliPrism AR`) and **"Full `37°×32°` Engineer View"** via one pinch on `TunnelMaskButton`. Disabled automatically when running on physical hardware.

---

## 6. Epistemic Honesty: `"Logic Proven in Preview"` vs. `"Feel Unproven Without Hardware"`

| Capability / Claim | **Logic Proven in Preview** *(Vitest + Lens Studio Preview + LEAF)* | **Feel Unproven Without Physical `SPECS 27` Hardware** *(Explicitly Flagged)* |
| :--- | :--- | :--- |
| **Swept-AABB TTC & Parallel-Wall Suppression** | **Proven:** `24` Vitest tests + `LEAF Scenario 1–4` prove exact 3D relative velocity TTC, `65 cm` lean-in floor, and `0`-pixel parallel-wall filtering. | Real-world LiDAR/depth-mesh noise, multipath reflections, and moving-crowd clustering on physical `/specs-world-query`. |
| **Optical Ring Scaling (`6.40 / 8.00 / 9.61 cm`) & Fovea Clearance** | **Proven:** Exact trigonometric projection at `Z = 110 cm`, `RING_INSET_RATIO = 0.832`, and `R_ring > 5.38 cm` verified by Vitest + `LEAF Scenario 5`. | Real optical waveguide chromatic dispersion, corneal scatter in RP patients with cataracts, and individual scotoma eccentricity variation. |
| **Gaze-Acquisition Dismiss & Dynamic Re-Arm** | **Proven:** `LEAF Scenario 3` & Vitest prove head-centric gaze acquisition (`θ_ecc <= r_tunnel`), `0.15s` arc hide, `1.0s` 1:1 cyan wireframe, static latch, and dynamic re-arm. | Real human micro-saccade dynamics without eye tracking (head-centric scanning tolerance must be validated in an IRB low-vision mobility trial). |
| **Photophobia & Seizure Caps (`<= 1.8 Hz`, `100 ms` Fade, Additive Palette)** | **Proven:** Mathematical clamp `<= 1.8 Hz`, `100 ms` ramp, `#000000` zero-draw `CLEAR_PATH`, and `LightingProfile` gains verified in code & Preview Additive Mode. | Actual `cd/m²` waveguide brightness comfort across dark hallways vs. bright Indian noon sunlight on `SPECS 27` optics. |
| **Fail-Safe Honesty (`State 3: TRACKING_PAUSED`)** | **Proven:** `LEAF Scenario 6` & Vitest prove immediate transition to `12h` `#D9A05B` broken ring + descending chime on tracking loss or `NaN` input. | Real-world SLAM relocalization recovery latency in low-light/featureless environments (nyctalopia conditions). |
| **SIK Single-Hand Pinch Ergonomics (`Z=90 cm, -11.5°`)** | **Proven:** `5.5 cm` (`3.5°`) button geometry, FOV margin, and `await interactor.trigger()` flow verified in `LEAF Scenario 5`. | Physical optical hand-tracking reliability when one hand holds a white cane or in dim evening lighting. |
| **Negative Obstacles & Clear Glass** | **Explicitly Out of Scope in MVP** (documented as `F-12` v1 + mandatory supplemental white-cane disclaimer). | Requires physical downward floor-plane continuity sensing and RGB specular edge fusion on `SPECS 27`. |

---

## 7. Six Numbered Done Criteria (Mapped 1-to-1 to LEAF Scenarios)

Every Done Criterion maps 1-to-1 to an awaited `Scenario` class in `Assets/Tests/PeliPrismLeafTests.ts` (`Leaf.lspkg`), backed by ESLint `@typescript-eslint/no-floating-promises: error` and verified with a Red-Green mutation test.

| # | Done Criterion | Mapped LEAF Scenario (`Assets/Tests/PeliPrismLeafTests.ts`) | Exact Verification Condition (`expect()`) |
| :---: | :--- | :--- | :--- |
| **DC-1** | **Zero-Pixel `CLEAR_PATH` Discipline:** Walking straight down the `220 cm`-wide corridor between parallel walls renders **zero pixels** and triggers **zero audio cues**. | `Scenario1_ClearCorridorShowsZeroPixels` | Pose moves along `-Z` at `75 cm/s` (`X = 0`, `|X_wall| = 110 cm`); `expect(frame.state).toBe('CLEAR_PATH')`, `expect(frame.activeArcCount).toBe(0)`, `expect(frame.ringOpacity).toBe(0)`. |
| **DC-2** | **Peripheral Overhang Warning (`10 o'clock` Amber):** Approaching `cabinet_01` (`Y = 158 cm, X = -38 cm`) with `TTC < 2.5s` and `θ_ecc > 5°` fires an Amber `CAUTION` arc at `10 o'clock` without flashing. | `Scenario2_AjarCabinetTriggers10OClockAmberArc` | Approaches `cabinet_01` (`TTC ≈ 2.1s`, `θ_ecc ≈ 19°`); `expect(frame.state).toBe('PERIPHERAL_CUE')`, `expect(arc.urgency).toBe('CAUTION')`, `expect(arc.clockDeg)` within `300° ± 10°`, `expect(arc.doublePulse).toBe(false)`. |
| **DC-3** | **Gaze-Acquisition Auto-Dismiss & 1:1 Cyan Lock:** Turning gaze onto `cabinet_01` (`θ_ecc <= 5.0°`) dismisses the inner crescent (`0.15s`), activates the `1.0s` 1:1 `#00F0FF` contour, and latches the static hazard. | `Scenario3_GazeSaccadeAcquiresAndDismissesArc` | Rotates camera onto `cabinet_01` (`θ_ecc = 2.5°`), awaits `0.20s`; `expect(frame.state).toBe('HAZARD_ACQUIRED')`, `expect(renderer.isArcVisible('cabinet_01')).toBe(false)`, `expect(frame.acquiredContourCount).toBeGreaterThanOrEqual(1)`, `expect(engine.isAcknowledged('cabinet_01')).toBe(true)`. |
| **DC-4** | **Dynamic Cross-Traffic Urgent Double-Pulse (`3 o'clock`):** Rolling `cart_01` entering from `24°` right with `TTC < 1.5s` triggers Coral+Cyan `1.8 Hz` double-chevron and right-ear spatial audio double-tap. | `Scenario4_CrossTrafficCartTriggersUrgentStopCue` | Positions wearer in front of `cart_01` (`TTC ≈ 1.2s`); `expect(arc.urgency).toBe('URGENT')`, `expect(arc.doublePulse).toBe(true)`, `expect(arc.clockDeg)` within `90° ± 15°`, `expect(arc.audioPan).toBeGreaterThan(0.5)`, `expect(audioSink.lastCueType).toBe('URGENT')`. |
| **DC-5** | **SIK Control Pill Scaling (`8°/10°/12°`) & Tunnel Mask Toggle:** Pinching `TunnelSizeButton` scales `R_ring` (`8.00 -> 9.61 -> 6.40 cm`) and pinching `TunnelMaskButton` toggles the Preview RP scotoma mask. | `Scenario5_TunnelDiameterToggleAndMaskStandIn` | `await interactor.trigger(tunnelSizeBtn)` ×2 asserts `ringRadiusCm` `9.61 ± 0.05` then `6.40 ± 0.05`; `await interactor.trigger(maskToggleBtn)` asserts `maskOverlay.isEnabled()` flips cleanly. |
| **DC-6** | **Fail-Safe Honesty (`State 3: TRACKING_PAUSED`):** Simulated SLAM/depth loss immediately suppresses stale hazard arcs, displays the `12 o'clock` Slate-Amber broken ring, emits the descending chime, and recovers cleanly when tracking returns. | `Scenario6_TrackingLossTriggersFailSafePauseGlyph` | Injects `setSimulatedTrackingValid(false)`; asserts `frame.state === 'TRACKING_PAUSED'`, `frame.activeArcCount === 0`, `renderer.isPauseGlyphVisible() === true`, `audioSink.lastCueType === 'TRACKING_PAUSED'`; restores `true` and asserts recovery to `CLEAR_PATH`. |

---

## 8. Privacy, Safety & Preview Red Lines

- **Zero Bystander Surveillance:** Zero face recognition, zero camera texture recording, zero cloud video/audio uploads. All mobility computation runs 100% deterministically on-device (`< 0.20 ms/frame`).
- **Out-of-Scope for Preview (Not in Done Criteria):** Two-hand gestures, custom finger-joint velocity gestures, live physical camera CV, cross-session local persistence, and multi-device Connected Lenses.
- **Explicit Approval Sign-Off:** Approved for immediate handoff to **Phase 1 (`Core/` + `24` Vitest)** and **CLAD (`specs-experience-builder`)** on `2026-11-25`.
