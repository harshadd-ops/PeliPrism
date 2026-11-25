# PeliPrism AR — Product Requirements Document (PRD)
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Personas](./PERSONAS.md) · [User Journeys](./USER_JOURNEYS.md) · [User Stories](./USER_STORIES.md) · [Features](./FEATURES.md) · [Roadmap](./ROADMAP.md) · [Metrics](./METRICS.md) · [Competitive Analysis](./COMPETITIVE_ANALYSIS.md) · [Design Brief](../../devpost/design-brief.md) · [Architecture](../03-engineering/ARCHITECTURE.md)

---

## 1. Background & Clinical Problem Statement

Over **5 million people worldwide**—approximately **1.5 million** living with **Retinitis Pigmentosa (RP)** and **3.5 million** with **advanced Primary Open-Angle Glaucoma (POAG)**, including **450,000+ patients in India** (LVPEI / NPCBVI prevalence estimates; Prof. Eli Peli, Harvard Schepens Eye Research Institute)—retain crisp **`20/20` to `20/40`** central visual acuity inside a severely constricted **`6°` to `15°`** visual tunnel while being functionally blind across their outer **`10°–180°`** peripheral visual field.

### Quantified Clinical & Mobility Failure Modes
1. **The White-Cane Vertical Blind Spot:** Long white canes reliably scan floor-level terrain (`Y = 0–15 cm`) but fail to detect **head-height and upper-torso overhangs**—ajar upper kitchen cabinet doors (`Y = 148–178 cm`), low tree limbs, signposts, and truck wing mirrors. Upper-body and craniofacial impacts represent the **#1 cause of mobility-related physical trauma** among independently mobile RP adults.
2. **Failure of Opaque Medical Video Headsets:** Dedicated low-vision electronic headsets (`eSight Go`, `IrisVision Inspire`, `NuEyes`) cost **$3,500–$5,950 (`₹3.0–5.0 Lakh`)**, weigh **`> 400 g`**, carry severe public social stigma, and replace natural see-through optics with opaque video pass-through screens. For a tunnel-vision patient whose natural central fovea still resolves `20/20`, opaque video degrades visual sharpness, introduces motion-to-photon latency (`> 35 ms`), and drives clinical abandonment rates above **`45%`** within 6 months.
3. **Failure of Smartphone Assistive Apps:** Mobile vision apps (`Microsoft Seeing AI`, `Be My Eyes`) occupy at least one hand (conflicting with a white cane or groceries), force downward neck flexion away from incoming hazards, cannot measure 3D head pose or closing velocity, and incur **`2–4 s`** cloud round-trip latency—covering `150–300 cm` at a `75 cm/s` walking pace before a warning finishes speaking.
4. **Failure of Naive AR HUDs & Fixed Fresnel Prisms:** Traditional high-power (`40–57Δ`) optical Peli Fresnel prisms cause persistent diplopia (double vision) and cannot suppress harmless static walls. Conversely, naive AR overlays flood the narrow `10°` central window with dense LiDAR meshes, floating text, or parallel-wall alerts—causing **RP photophobia / cone bleaching**, **foveal occlusion**, and **cry-wolf alarm fatigue** within 30 seconds.

### The Product Insight ("Why SPECS Waveguides + Pure Kinematic Math Win")
- **3.7× Protective Radar Inversion:** Whereas mass-market developers treat SPECS' `37°×32°` Preview FOV (`51°` physical `SPECS 27` waveguide) as narrow, for a patient with a `10°` biological tunnel, SPECS' outward depth envelope acts as a **3.7× wider protective radar shield**.
- **Sattvic Zero-Pixel Restraint (`> 85%` Blank):** On additive optical waveguides, pure black (`#000000`) emits **zero photons**. During safe corridor walking along parallel walls, **zero pixels render**. Cues appear only when a Minkowski swept-AABB collision test detects a closing hazard (`TTC < 2.50 s`) or a static lean-in breach (`dist < 65 cm`), vanish in **`0.15 s`** the instant the wearer glances at the obstacle (`θ_ecc <= r_tunnel`), and never re-alert on latched static objects.
- **100% Deterministic Clinical Core (`M-01`):** Safety-critical mobility alerts run purely in on-device TypeScript (`< 0.20 ms/frame`, `0` heap allocations/frame, `0` LLM calls, `0` cloud uploads).
- **Fail-Safe Honesty (`State 3: TRACKING_PAUSED`):** Because `CLEAR_PATH` renders `0` pixels, silent SLAM or depth loss would masquerade as a safe path—a lethal false negative (`R-01`). An explicit `12 o'clock` Slate-Amber (`#D9A05B`) broken-ring glyph paired with a descending audio chime (`330 -> 220 Hz`) guarantees the wearer always knows when peripheral sensing is offline.

---

## 2. Goals, Non-Goals & Clinical Guardrails

### 2.1 Product Goals (MVP vs. v1 Production)

| Horizon | Goal ID | Concrete, Measurable Goal |
| :--- | :---: | :--- |
| **MVP (Hackathon)** | **G-01** | Prove Prof. Eli Peli's *Vision Multiplexing* theorem deterministically in Lens Studio `5.23.2` Interactive Preview (`TunnelCourseStandIn`, `-Z` forward) with **`0` pixels** during parallel-wall walking and reliable `10h` / `5h` / `3h` peripheral hazard alerts. |
| **MVP (Hackathon)** | **G-02** | Deliver **100% automated proof** via **`24/24` Vitest core unit/property tests** (`tests/core/`) and **`6/6` strictly awaited LEAF E2E scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`) with ESLint `no-floating-promises` enforcement. |
| **MVP (Hackathon)** | **G-03** | Enable sighted hackathon judges (`P-04`) to viscerally experience RP tunnel blindness within **`0:00–0:10`** via the toggleable `Simulated 10° Tunnel Mask`, then verify an uncut `45 s` 4-hazard traversal. |
| **v1 (Production)** | **G-04** | Achieve **`>= 50%` reduction in upper-body/peripheral obstacle contacts** vs. white-cane-only baseline in an IRB-approved low-vision mobility-course pilot (`n = 30` RP/POAG patients at LVPEI / Aravind / Schepens). |
| **v1 (Production)** | **G-05** | Sustain **`>= 3.0` safe daily active wear hours** with **`< 1` false alarm per 10 minutes** of indoor corridor ambulation and **`< 15%` 90-day abandonment** (vs. `> 45%` for `$5,000` opaque headsets). |
| **v1 (Production)** | **G-06** | Complete **US FDA Q-Submission** confirming pathway (`21 CFR 886.5540` / `886.5900` Class I 510(k)-exempt vs. Class II De Novo/510(k)) and **India CDSCO MDR 2017 Class A/B MDSW** dossier (`CDSCO/MD/GD/MDSW/01/2026`). |

### 2.2 Explicit Non-Goals & Clinical Safety Boundaries
- **Supplemental Mobility Aid ONLY:** `PeliPrism AR` **NEVER replaces** a white cane, guide dog, sighted human guide, or certified Orientation & Mobility (O&M) training. Every onboarding screen, README, video, and clinical label explicitly states this boundary (`R-02`, `R-09`).
- **Not a Diagnostic Visual-Field Perimeter:** Does not diagnose RP/glaucoma, measure Humphrey/Goldmann visual field thresholds, or claim disease treatment.
- **Out of Scope for MVP (Deferred to `F-12` v1/v2):** Downward stairs/curb drop-offs (negative obstacles `ΔY < -15 cm`), clear frameless glass doors, and outdoor vehicular traffic collision avoidance.
- **Zero Surveillance / Zero Cloud PHI Red Line:** Zero bystander face recognition, zero raw camera-frame recording, zero cloud video/audio uploads in the mobility loop.
- **No "Website on Your Face":** Zero multi-page settings trees, persistent HUD text walls, or floating telemetry overlays during ambulation.

---

## 3. Success Metrics Summary

*(Full funnel, event taxonomy, and dashboards live in [METRICS.md](./METRICS.md).)*

| Scope | Metric | Target | Measurement Source |
| :--- | :--- | :--- | :--- |
| **MVP (Hackathon)** | Automated Verification Gate | **`24/24` Vitest + `6/6` LEAF PASS** (`0` un-awaited promises) | CI + Lens Studio Logger |
| **MVP (Hackathon)** | Deterministic Core Frame Budget | **`< 0.20 ms/frame`** (`PeliPrismEngine.step()`), **`0` allocs/frame**, `>= 60 FPS` | Vitest benchmark + Perfetto trace |
| **MVP (Hackathon)** | Zero-Pixel `CLEAR_PATH` Ratio | **`100%`** (`0` pixels drawn) along parallel corridor walls (`|X| = 110 cm`) | `LEAF Scenario 1` + `TelemetryRingBuffer` |
| **v1 (Clinical Pilot)** | **North Star #1: Obstacle Contact Rate (OCR) Reduction** | **`>= 50%`** fewer upper/mid-body contacts vs. cane-only control | IRB Mobility Course (LVPEI / Schepens) |
| **v1 (Production)** | **North Star #2: Safe Daily Wear Hours** | **`>= 3.0 h/day`** median among active RP/POAG wearers at Day 30 | Opt-in local session summary (`E-08`) |
| **v1 (Production)** | False-Alarm Rate (Hallway/Room) | **`< 0.10` false cues / min** (`< 1` per 10 min) | Pilot mobility logs |

---

## 4. Personas Summary

*(Full clinical dossiers, day-in-the-life, and cited research quotes live in [PERSONAS.md](./PERSONAS.md).)*

| Persona ID | Name & Context | Visual / Technical Profile | Primary Job-to-be-Done |
| :---: | :--- | :--- | :--- |
| **P-01** | **Ananya Kulkarni (34, Pune)** — UX Researcher with RP | `10°` concentric tunnel, `20/25` central acuity, nyctalopia & photophobia, uses folding white cane | Avoid forehead/temple collisions with overhangs and off-axis hazards hands-free without central glare or stigma. |
| **P-02** | **Rameshwar Iyer (67, Chennai)** — Retired Banker with Advanced POAG | `12°` asymmetric tunnel, acquired tritanopia, mild hand tremor, uses cane outdoors | Navigate doorways and crossing pedestrians/carts safely using colorblind-safe visual + stereo audio cues and large `5.5 cm` controls. |
| **P-03** | **Dr. Meera Subramanian (42, Hyderabad)** — Low-Vision Optometrist (LVPEI) | Prescribes field expanders & O&M rehab; manages `40+` low-vision consults/week | Calibrate reproducible `8°/10°/12°` tunnel presets on affordable eyewear with verifiable ISO 14971 fail-safety and zero PHI risk. |
| **P-04** | **Joe Holmes & Darlyze Calixte** — Devpost Learn SPECS Judges | Sighted evaluators reviewing `< 3:00` Preview video, GitHub repo, `design-brief.md`, and LEAF logs | Experience tunnel blindness via `Simulated 10° Tunnel Mask` in `0:00–0:10`, then verify pure optical math and `6/6` LEAF rigor. |

---

## 5. Product Scope Across Releases (MVP vs. v1 vs. v2)

| Capability Area | **MVP (Hackathon · Nov 25 – Dec 7, 2026)** | **v1 (Production Clinical Pilot · Months 1–6)** | **v2 (Scale & Regulatory · Months 6–12)** |
| :--- | :--- | :--- | :--- |
| **Runtime & Hardware** | Lens Studio `5.23.2` Interactive Preview (`37°×32°` FOV) + `WorldQueryHazardSource` code parity | Physical `SPECS 27` (`132g`, `51°` waveguide) with live 16-ray `/specs-world-query` depth | Multi-OEM waveguide SDK (`SPECS 27` + Android XR) with prescription optical inserts |
| **Kinematic Core (`M-01`)** | 3D Minkowski swept-AABB TTC, `65 cm` proximity floor, parallel-wall filter, static latch + dynamic re-arm | Adaptive walking-velocity Kalman filter + crowd-density clutter cap (`MAX_VISIBLE_ARCS = 3`) | Floor-plane continuity negative-obstacle (`ΔY < -15 cm`) & clear-glass RGB fusion (`F-12`) |
| **Optical Ring & States** | `Z = 110 cm` ring (`6.40 / 8.00 / 9.61 cm`, `RING_INSET_RATIO = 0.832`, `FOVEA_EXCLUSION_DEG = 2.8°`); 4-state machine (`CLEAR_PATH`, `PERIPHERAL_CUE`, `HAZARD_ACQUIRED`, `TRACKING_PAUSED`) | Adds `15°` Glaucoma preset (`R_ring = 12.03 cm`) + clinician asymmetric scotoma sector masking | Dynamic ambient-lux photodiode auto-gain + eye-tracking foveal lock (when hardware supports) |
| **Controls & Audio** | SIK Pill (`Z = 90 cm`, `-11.5°`, two `5.5 cm` buttons: `Tunnel [10°/12°/8°]` & `Mask [ON/OFF]`); 3 HRTF WAV cues (`440 Hz`, `880->1046 Hz`, `330->220 Hz`) | Adds Dim/Indoor/Outdoor luminance toggle + optional stationary voice scene readout (`F-11`, `M-02`/`M-03`) | Multilingual Indic voice packs (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`, `te-IN`) + clinic companion sync (`API-05`..`API-08`) |
| **Regulatory & Data** | Research Prototype, 100% on-device, zero storage, zero PHI, supplemental-aid banner (`F-10`) | IRB ethics protocol (LVPEI/Aravind/Schepens), encrypted local `CalibrationProfile` (`E-07`), consent (`E-10`) | FDA Q-Sub (`21 CFR 886.5540`/`886.5900`), CDSCO Class A/B MDSW, ISO 13485 / IEC 62304 Class B QMS |

---

## 6. Functional Requirements (Mapped 1-to-1 to `F-01`..`F-12`)

### `F-01` — Minkowski Swept-AABB TTC & Parallel-Wall Suppression Engine (`Must` · MVP)
- **Description:** Pure TypeScript `PeliPrismEngine.step()` (`M-01`) evaluates every `ObstacleSnapshot` (`E-02`) against `HeadPose` (`E-01`) using a 2D XZ Minkowski expanded-AABB (`BODY_CLEARANCE_RADIUS_CM = 45 cm`) Kay-Kajiya slab test restricted to the vertical body envelope (`Y ∈ [5 cm, 185 cm]`), range `<= 350 cm`, and peripheral annulus `r_tunnel < θ_ecc <= 45.0°`.
- **Mapped Stories:** `US-01`, `US-02`, `US-03`, `US-04`.
- **Acceptance Criteria:**
  1. Walking along `-Z` (`v = 75 cm/s`) between parallel walls at `|X| = 110 cm` computes `TTC = ∞` and outputs `state === 'CLEAR_PATH'`, `activeArcCount === 0`, `ringOpacity === 0`.
  2. Approaching an off-axis obstacle (`r_tunnel < θ_ecc <= 45.0°`) with closing speed `>= 15 cm/s` triggers `CAUTION` when `1.50 s <= TTC < 2.50 s` and `URGENT` when `TTC < 1.50 s`.
  3. Even when `|v_rel| < 15 cm/s` (`TTC = ∞`, zero-velocity lean-in), any unlatched peripheral obstacle within `PROXIMITY_FLOOR_CM = 65 cm` triggers `URGENT` immediately (`R-05`).
  4. Obstacles wholly below `5 cm` or above `185 cm` or receding (`v_closing <= 0`) are ignored.

### `F-02` — Retinal Clock-Face Projection & Horizon Ring Renderer (`Must` · MVP)
- **Description:** Projects up to `MAX_VISIBLE_ARCS = 3` highest-urgency hazards radially onto a head-locked binocular plane at `Z = 110 cm` (`1.0 m` optimal SPECS focal plane) using `R_ring = 110 * tan((D_tunnel / 2) * 0.832)`.
- **Mapped Stories:** `US-05`, `US-06`.
- **Acceptance Criteria:**
  1. Ring radii strictly equal **`6.40 cm`** (`8°`, `θ_ring = 3.33°`), **`8.00 cm`** (`10°`, `θ_ring = 4.16°`), and **`9.61 cm`** (`12°`, `θ_ring = 4.99°`) within `±0.02 cm`, all strictly exceeding the `FOVEA_EXCLUSION_DEG = 2.8°` (`R >= 5.38 cm`) central fovea keep-out floor.
  2. Each crescent spans **`30°`** circumference (`~4.2 cm` at `R = 8.00 cm`) × **`0.45 cm`** radial stroke (`0.23°` = `14 arcmin`, `< 3.5%` tunnel occlusion) at clock-face bearing `φ` (`0° = 12h`, `90° = 3h`, `180° = 6h`, `270° = 9h`, `300° = 10h`).
  3. `CAUTION` renders steady **Amber `#FFB800`** with a **`100 ms` cubic ease-out fade-in**; `URGENT` renders a **Coral `#FF5252` + Electric Cyan `#00F0FF` rim double concentric chevron** pulsing via a smooth **`1.8 Hz`** sine wave (hard ceiling `<= 2.0 Hz` per WCAG 2.2 SC 2.3.1 / ITU-R BT.1702). Zero `#FFFFFF` full-brightness fills.

### `F-03` — Gaze-Acquisition Auto-Dismiss & 1:1 Cyan Depth Lock (`Must` · MVP)
- **Description:** Detects when the wearer rotates their head to look directly at a cued hazard (`θ_ecc <= r_tunnel`), smoothly removes the inner ring cue, anchors a 1:1 world contour to confirm depth, and manages static vs. dynamic re-alerting via `GazeAckLatch` (`E-06`).
- **Mapped Stories:** `US-07`, `US-08`.
- **Acceptance Criteria:**
  1. When an alerted hazard enters `θ_ecc <= r_tunnel`, `PeliPrismEngine` transitions to `HAZARD_ACQUIRED`, fades the inner crescent to `0` opacity within **`0.15 s`**, and renders a 1:1 world-anchored **Electric Cyan `#00F0FF`** AABB edge wireframe (`1.5 cm` stroke) for **`1.0 s`**.
  2. Static hazards (`|v_obs| < 10 cm/s`) remain latched and silent until `dist > 250 cm` AND `5.0 s` cooldown elapse.
  3. Dynamic hazards (`|v_obs| >= 10 cm/s`, e.g., `cart_01` at `65 cm/s`) immediately clear their latch and re-arm `PERIPHERAL_CUE` if `TTC` decreases or bearing shifts by `> 15°`.

### `F-04` — Zero-Pixel `CLEAR_PATH` State & `TRACKING_PAUSED` Fail-Safe (`Must` · MVP)
- **Description:** Enforces the 4-state clinical machine (`CLEAR_PATH`, `PERIPHERAL_CUE`, `HAZARD_ACQUIRED`, `TRACKING_PAUSED`) so clear walking is 100% transparent (`#000000`) while sensor faults are unmissably surfaced (`R-01`).
- **Mapped Stories:** `US-01`, `US-09`.
- **Acceptance Criteria:**
  1. In `CLEAR_PATH`, `ringOpacity === 0`, all arc and contour `SceneObject`s are disabled (`0` photons emitted), and audio is silent.
  2. On `!pose.trackingValid`, depth timeout `> 500 ms`, or any `NaN`/`Infinity` input coordinate, `PeliPrismEngine` immediately transitions to `TRACKING_PAUSED`, sets `activeArcCount = 0`, displays the **`12 o'clock` Slate-Amber `#D9A05B` (`35%` alpha) broken-ring glyph**, and triggers the descending audio chime (`330 -> 220 Hz`, `5.0 s` debounce).
  3. Restoring valid finite pose & depth automatically returns to `CLEAR_PATH` on the next clean step.

### `F-05` — Directional Spatial Audio Cue Sink (`Must` · MVP)
- **Description:** Dual-codes every visual alert with non-startling HRTF azimuth-panned stereo audio via `IAudioCueSink` (`API-04`) using `/build-sfx` WAV assets.
- **Mapped Stories:** `US-10`.
- **Acceptance Criteria:**
  1. `CAUTION` plays a single azimuth-panned wood-tap (`440 Hz`); `URGENT` plays a rapid azimuth-panned double-tap (`880 -> 1046 Hz`), both throttled by a **`450 ms`** cooldown.
  2. `10 o'clock` (`300°`) produces `audioPan < -0.5` (left ear); `3 o'clock` (`90°`) produces `audioPan > +0.5` (right ear).
  3. `TRACKING_PAUSED` plays a centered descending chime (`330 -> 220 Hz`) debounced to **`5.0 s`**.

### `F-06` — 1:1 cm `TunnelCourseStandIn` & Toggleable RP Tunnel Mask (`Must` · MVP)
- **Description:** Self-contained `800 × 220 cm` Lens Studio Preview hallway (`-Z` forward, wearer starts at `(0, 160, 0)`) driven by `CourseFixtures.ts` (`E-09`) with 4 canonical hazards and a Preview-only scotoma simulator.
- **Mapped Stories:** `US-13`, `US-14`.
- **Acceptance Criteria:**
  1. Renders exact 1:1 cm geometry for `cabinet_01` (`10 o'clock`, `Y = 148–178 cm`, `X = -58..-32 cm`), `stool_01` (`5 o'clock`, `Y = 0–38 cm`, `X = +18..+42 cm`), `doorway_left`/`doorway_right` (`78 cm` clear gap), and moving `cart_01` (`v = 65 cm/s` along `-X` from `3 o'clock`), plus parallel corridor walls at `|X| = 110 cm` and far counter coffee mug.
  2. `TunnelMaskOverlay` renders a Preview-only peripheral vignette whose transparent aperture matches `R_bio` (`7.69 / 9.62 / 11.56 cm` at `Z = 110 cm`) and auto-disables on physical hardware.

### `F-07` — Ergonomic Single-Hand SIK Control Pill (`Must` · MVP)
- **Description:** Floating lower-field SIK control pill mounted at `Z = 90 cm`, `-11.5°` pitch (`Y_local = -18.3 cm`) providing forgiving 1-hand pinch controls without intruding on the `10°` visual tunnel or clipping the `-16°` FOV bottom edge.
- **Mapped Stories:** `US-11`.
- **Acceptance Criteria:**
  1. Pill dimensions equal `22 cm × 6 cm` with two `5.5 cm × 5.5 cm` (`3.5°`) SIK `PinchButton` colliders: `TunnelSizeButton` (`10° -> 12° -> 8°`) and `TunnelMaskButton` (`ON / OFF`).
  2. Placement leaves `4.6°` clearance below the `10°` ring and `2.6°` margin above the `-16°` FOV floor.
  3. Triggering `TunnelSizeButton` updates `PeliPrismEngine`, `HorizonRingRenderer`, and `TunnelMaskOverlay` synchronously on the next frame.

### `F-08` — Zero-Allocation Telemetry Ring Buffer & Dual-Layer Tests (`Must` · MVP)
- **Description:** Pre-allocated `256`-slot `TelemetryRingBuffer` (`E-08`), `24` Vitest core tests (`tests/core/`), and `6` strictly awaited LEAF scenarios (`Assets/Tests/PeliPrismLeafTests.ts`).
- **Mapped Stories:** `US-15`.
- **Acceptance Criteria:**
  1. `npx vitest run` passes **`24/24`** tests in `< 1 s` in Node `26.13.1` with zero Lens Studio global imports in `Core/`.
  2. Lens Studio Logger executes and passes **`6/6`** LEAF scenarios (`Scenario1`..`Scenario6`) with `0` ESLint `@typescript-eslint/no-floating-promises` violations.
  3. Red-green mutation tests prove `Scenario2` and `Scenario6` fail deterministically when TTC or fail-safe logic is broken.

### `F-09` — Hardware `/specs-world-query` Depth Parity Adapter (`Should` · MVP Parity / v1)
- **Description:** 16-ray sparse peripheral annulus (`r_tunnel < θ_ecc <= 45°`) `WorldQueryHazardSource` implementing `IHazardSource` (`API-02`) for physical `SPECS 27`, auto-falling back to `StandInHazardSource` in Preview.
- **Mapped Stories:** `US-16`.
- **Acceptance Criteria:**
  1. Compiles strictly under Lens Studio `5.23.2` TypeScript, performs zero camera RGB pixel reads, populates caller-owned `ObstacleSnapshot` pools (`0` allocs/frame), and falls back cleanly in Preview without throwing.

### `F-10` — Clinical Onboarding Disclaimer & Lighting Luminance Preset (`Should` · MVP Minimal / v1)
- **Description:** Brief `3.0 s` non-blocking lower-field supplemental-aid notice on launch (`"Research Prototype · Always use primary cane/guide"`) plus RP photophobia luminance profiles (`Dim <= 30 cd/m² [0.35]`, `Indoor <= 120 cd/m² [0.75]`, `Outdoor <= 600 cd/m² [1.0]`).
- **Mapped Stories:** `US-12`.
- **Acceptance Criteria:**
  1. Launch notice never enters the central `2.8°` fovea and auto-dismisses to `0` pixels (`CLEAR_PATH`) after `3.0 s`.
  2. Changing `LightingProfile` scales all arc/chevron luminance gains strictly within configured bounds.

### `F-11` — Stationary Voice Scene Query (`/specs-asr` + Gemini Live) (`Could` · v1 Only)
- **Description:** Optional voice-triggered sign/aisle reader (*"Read ahead"*) using `M-03` (`/specs-asr`, `en-IN`/`hi-IN`/`ta-IN`/`mr-IN`) and `M-02` (Gemini Live via Snap RSG), strictly hard-gated to `|v_head| < 10 cm/s` with SIK pinch fallback.
- **Mapped Stories:** `US-17`.
- **Acceptance Criteria (v1):** Never executes while walking (`|v_head| >= 10 cm/s`); never influences `PeliPrismEngine` collision state; `0` impact on `60 FPS` deterministic loop.

### `F-12` — Floor-Plane Continuity Drop-Off & Glass-Edge Fusion (`Won't` in MVP · v1/v2)
- **Description:** Physical `SPECS 27` downward-stair/curb negative-obstacle detector (`ΔY < -15 cm`) and monocular RGB specular glass-door edge fusion.
- **Mapped Stories:** `US-18`.
- **Acceptance Criteria (v1/v2):** Achieves `>= 95%` sensitivity on `>= 15 cm` stair drop-offs at `150 cm` lead distance in controlled LVPEI mobility trials before any clinical claim expansion.

---

## 7. Non-Functional Requirements (NFRs)

| Category | Requirement (MVP vs. v1) | Target / Threshold | Verification Method |
| :--- | :--- | :--- | :--- |
| **Performance** | `PeliPrismEngine.step()` CPU budget | **`< 0.20 ms/frame`** (`< 2.0 ms` total script CPU); **`0` heap allocs/frame**; **`>= 60 FPS`** | Vitest micro-benchmark + Perfetto 15s trace |
| **Latency** | Motion-to-cue photon latency | **`< 20 ms`** (1 frame at 60 FPS) for kinematic alerts (`M-01`) | Orchestrator timestamp delta (`E-08`) |
| **Availability & Offline** | 100% offline mobility operation | **`100%`** deterministic on-device uptime with **zero network dependency** (MVP & v1 core) | Airplane-mode execution + `0` network imports in `Core/` |
| **Photophobia & Seizure Safety** | RP retinal comfort & WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 | Urgent pulse **`<= 1.8 Hz`** (hard cap `<= 2.0 Hz`); **`100 ms`** fade-in; luminance caps `30 / 120 / 600 cd/m²`; zero `#FFFFFF` | Config unit tests + additive shader audit |
| **Accessibility** | Colorblindness, tremor, RPwD Act 2016 | Dual-coded shape + color + HRTF stereo audio (deuteranopia/protanopia/tritanopia safe); `5.5 cm` (`3.5°`) SIK pinch targets | Color simulation + `LEAF Scenario 5` |
| **Languages (i18n)** | MVP English; v1 Indic accessibility | MVP: `en` minimal copy (`< 12` words total); v1: `en-IN`, `hi-IN`, `ta-IN`, `mr-IN`, `te-IN` spoken cues via `M-03` | `LOCALIZATION.md` checklist |
| **Privacy & Zero-PHI** | MVP zero storage; v1 DPDP Act 2023 & HIPAA | MVP: **0 bytes persisted**, **0 camera frames stored/uploaded**, **0 PII**. v1 optional companion (`API-05`..`API-08`): GCP `asia-south1` Mumbai residency, AES-256-GCM at rest, TLS 1.3, 1-tap erasure (`API-08`). | Static import scan + Privacy DPIA |
| **Regulatory Safety** | Medical device compliance | MVP: Research Prototype, supplemental aid only. v1/v2: US FDA **`21 CFR 886.5540`** / **`886.5900`** Q-Sub pathway (NOT `886.5916`, NOT Cures Act §3060 CDS), India **CDSCO MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`)**, ISO 14971:2019, IEC 62304 Class B, IEC 62366-1. | Regulatory copy audit + QMS DHF |

---

## 8. Assumptions, Dependencies & Open Questions

### Key Assumptions
- **A-01:** Patients with `<= 12°` tunnel vision rely predominantly on head-centric scanning (supported by Prof. Eli Peli's Schepens clinical literature), making a head-locked `Z = 110 cm` horizon ring at `RING_INSET_RATIO = 0.832` clinically perceivable without dedicated eye tracking.
- **A-02:** `SPECS 27` physical waveguides expose `WorldQueryModule` sparse raycasting at `>= 30 Hz` with `< 5 cm` depth error across `65–350 cm` on matte indoor surfaces.
- **A-03:** Devpost Round 2 judges evaluate primarily via the `< 3:00` YouTube Preview video, `devpost/design-brief.md`, GitHub code structure, and LEAF test proofs without physically cloning or running Lens Studio.

### Dependencies
- **D-01:** Snap Lens Studio **`5.23.2`** (hard-pinned to bypass `5.24.x` login bug, `R-07`) + `SpectaclesInteractionKit.lspkg`, `SpectaclesUIKit.lspkg`, `Leaf.lspkg`.
- **D-02:** Node.js `26.13.1 LTS`, Vitest `5.1.2`, TypeScript `5.8.x`, ESLint `9.x` (`@typescript-eslint/no-floating-promises`).
- **D-03 (v1):** Physical `SPECS 27` dev-kit hardware + IRB approval from LV Prasad Eye Institute (LVPEI) / Aravind Eye Care System / Schepens Eye Research Institute.

### Owned Open Questions (Zero Unowned TBDs)

| ID | Open Question | Owner | Target Resolution Date | Decision Impact |
| :---: | :--- | :--- | :---: | :--- |
| **OQ-01** | Does physical `SPECS 27` waveguide brightness at `Dim` gain (`0.35`, `<= 30 cd/m²`) remain crisp against dim indoor hallways without causing RP afterimages? | Clinical Ophthalmology Lead | `2027-02-15` (First `SPECS 27` hardware lab test) | Fine-tunes `LIGHTING_PROFILES.dim` gain (`0.25–0.40`) before IRB pilot. |
| **OQ-02** | Will US FDA confirm **Class I 510(k)-exempt (`21 CFR 886.5540` / `886.5900`)** or require **Class II De Novo / 510(k)** given dynamic TTC collision cueing? | Regulatory / Privacy Lead | `2027-07-31` (FDA Pre-Submission Q-Sub written feedback) | Determines clinical trial sample size (`n = 30` vs. `n = 80`) and QMS submission fee. |
| **OQ-03** | What default `PROXIMITY_FLOOR_CM` (`65 cm` vs. `75 cm`) minimizes false alerts in tight Indian residential kitchens (`~140 cm` wide) while preserving reaction margin? | Clinical Ophthalmology Lead + O&M Specialist | `2027-04-30` (LVPEI Phase-1 usability walkthrough) | May introduce an optional `Indoor Compact` preset (`55–65 cm`) in `v1.1`. |
| **OQ-04** | Can `WorldQueryModule` reliably separate moving human limbs from static doorway frames using 16 sparse peripheral rays at `30 Hz`? | Spatial Systems Lead | `2027-03-15` (`SPECS 27` hardware benchmark) | Decides whether `v1` adds a lightweight temporal cluster tracker in `WorldQueryHazardSource`. |

---

## 9. Release Criteria

### MVP Release Criteria (`v1.0.0` · Dec 6–7, 2026)
1. **Optical & Spec Lock:** `PeliPrismConfig.ts`, `devpost/design-brief.md` (`status: approved`), and all docs share identical constants (`Z = 110 cm`, `6.40/8.00/9.61 cm`, `RING_INSET_RATIO = 0.832`, `FOVEA_EXCLUSION_DEG = 2.8°`, SIK `Z = 90 cm / -11.5°`, `5.5 cm` buttons).
2. **Automated Quality Gate:** `npx tsc --noEmit` (`0` errors), `npx eslint .` (`0` errors, `no-floating-promises` active), **`24/24` Vitest tests PASS**, **`6/6` LEAF scenarios PASS** (verified with Red-Green mutation check).
3. **Performance Gate:** Core step `< 0.20 ms/frame`, `0` per-frame allocations, Perfetto trace `>= 60 FPS` across full 4-hazard traversal.
4. **Demo & Regulatory Gate:** Public `< 3:00` YouTube video shows Lens Studio Preview in `0:00–0:10` + uncut `>= 45 s` traversal + `6/6` LEAF green; zero unauthorized medical claims; explicit supplemental-aid boundary verified.

### v1 Production Pilot Release Criteria (`v1.1.0-pilot` · Q2 2027)
1. Live `WorldQueryHazardSource` validated on physical `SPECS 27` across 3 lighting tiers (`Dim/Indoor/Outdoor`) with `< 5%` missed overhang rate on a calibrated obstacle course.
2. IEC 62304 Class B software verification report + ISO 14971:2019 Hazard Analysis signed off by Principal Investigator.
3. Institutional Review Board (IRB / Ethics Committee) approval secured at LVPEI / Aravind / Schepens with DPDP Act 2023 compliant consent flow (`E-10`).
