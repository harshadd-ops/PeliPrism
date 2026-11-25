# PeliPrism AR — Project Brief (Single Source of Truth)
> Project: PeliPrism AR · Owner: Clinical & Systems Lead (Senior Ophthalmologist + Principal Dev) · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [MAP](../../MAP.md) · [PRD](../01-product/PRD.md) · [Architecture](../03-engineering/ARCHITECTURE.md) · [Medical Device](../06-security-compliance/MEDICAL_DEVICE.md) · [Implementation Plan](./IMPLEMENTATION_PLAN.md) · [Hackathon Plan](./HACKATHON_PLAN.md)

---

## 1. Identity & One-Liner

- **Product Name:** **PeliPrism AR** *(Tagline: "Restore the edge of sight without blinding the center.")*
- **One-Liner:** A head-tracked, deterministic optical peripheral field-expander for **Snap `SPECS 27`** see-through waveguide glasses that projects closing off-axis collision hazards (`TTC < 2.5s` or proximity `< 65 cm`) from the blind `10°–45°` periphery onto a non-intrusive luminous crescent inside the remaining `8°–12°` central visual tunnel of patients with **Retinitis Pigmentosa (RP)** and **advanced open-angle Glaucoma (POAG)**.
- **Idea Type:** Doesn't exist on consumer AR waveguides (first software implementation of Prof. Eli Peli's Harvard Schepens *Vision Multiplexing* theorem on lightweight 132g consumer see-through AR eyewear).
- **Clinical & Legal Positioning:**
  - **MVP (Hackathon Prototype):** Non-diagnostic **Assistive Spatial Orientation & Mobility Aid Research Prototype**. Strictly supplemental to a white cane, guide dog, or human guide. Zero cloud PHI, zero diagnostic claims, zero bystander recording.
  - **v1 (Production Clinical Path):** Low-Vision Electronic/Optical Vision Aid targeting **US FDA Class I 510(k)-exempt (`21 CFR 886.5540` / `886.5900`)** vs. **Class II De Novo / 510(k) SaMD** (confirmed via FDA Q-Sub), **India CDSCO MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`)**, **EU MDR Class I/IIa**, under **ISO 13485**, **IEC 62304 Class B**, **ISO 14971:2019**, and **IEC 62366-1**.

---

## 2. The Problem & Clinical Reality

Over **5 million people worldwide** (**~1.5M Retinitis Pigmentosa**, **~3.5M advanced Glaucoma**, including **450,000+ patients in India**) retain sharp **`20/20` to `20/40`** central acuity inside a narrow **`6° to 15°`** visual tunnel while being functionally blind in the outer `10°–180°` periphery.

- **Why existing tools fail:**
  1. **White canes** sweep the floor and miss **head-height overhangs** (ajar upper cabinet doors, tree branches, truck mirrors)—the #1 cause of facial and head trauma in RP.
  2. **Dedicated medical headsets** (`eSight Go`, `IrisVision Inspire`) cost **$3,500–$5,950 (`₹3–5 Lakh`)**, weigh `>400g`, carry severe social stigma, and use opaque video pass-through that **destroys natural `20/20` see-through central acuity** while adding motion-to-photon latency.
  3. **Smartphone apps** (`Seeing AI`, `Be My Eyes`) occupy a hand, pull gaze down away from obstacles, and incur `2–4s` cloud latency—far too slow to arrest a collision at `75 cm/s` walking speed.
  4. **Naive AR HUDs** flood the narrow tunnel with walls of text, LiDAR point clouds, or parallel-wall false alarms, triggering RP **photophobia / cone bleaching**, **foveal occlusion**, and **alarm fatigue**.

- **The Secret (Why SPECS Waveguides + Pure Kinematic Math Win):**
  1. **3.7× Protective Radar Inversion:** Most builders see SPECS' `37°×32°` Preview (`51°` hardware) FOV as a constraint. For a patient whose biological retina sees only `10°`, SPECS' outward depth envelope is a **3.7× wider protective shield**.
  2. **Sattvic "When to Show Nothing" Restraint (`>85%` blank):** Pure black (`#000000`) emits zero photons on additive waveguides. During clear walking along parallel walls, **zero pixels render**. Cues appear only when Minkowski swept-AABB closing time `TTC < 2.5s` (or static proximity `< 65 cm`), vanish in `0.15s` the instant the wearer glances at the hazard (`θ_ecc <= r_tunnel`), and never re-beep.
  3. **100% Deterministic Clinical Core (`<0.20 ms/frame`, `0` LLM calls, `0` per-frame GC):** Safety-critical mobility alerts never depend on hallucination-prone LLMs, cloud networks, or camera frame uploads.
  4. **Fail-Safe Honesty (`State 3: TRACKING_PAUSED`):** Because `CLEAR_PATH` draws `0` pixels, silent SLAM/depth dropout is a lethal false-negative hazard. An explicit `12 o'clock` Slate-Amber broken-ring glyph + descending audio chime guarantees the wearer always knows when sensing is paused.

---

## 3. Target Users & Personas (Summary)

| Persona ID | Name & Role | Clinical / Context Profile | Primary Need |
| :--- | :--- | :--- | :--- |
| **P-01** | **Ananya Kulkarni (34, Pune)** — UX Researcher with Retinitis Pigmentosa (`10°` concentric tunnel, `20/25` central) | Severe nyctalopia + photophobia; commutes with folding white cane; frequently strikes overhead cabinets & glass overhangs. | Hands-free head/mid-body peripheral warning with zero central glare or public stigma. |
| **P-02** | **Rameshwar Iyer (67, Chennai)** — Retired Banker with Advanced POAG (`12°` asymmetric tunnel + paracentral scotoma) | Acquired tritanopia, mild hand tremor, uses cane outdoors; high fall-fracture risk on narrow doorways & cross-traffic. | Colorblind-safe dual-coded visual + stereo audio cues, large `5.5 cm` pinch targets, zero startle alarms. |
| **P-03** | **Dr. Meera Subramanian (42, Hyderabad)** — Low-Vision Optometrist (LVPEI / Vision Rehab Clinic) | Prescribes visual-field prisms & mobility training; frustrated by $5k eSight abandonment rates. | Reproducible tunnel calibration (`8°/10°/12°`), ISO 14971 safety boundaries, zero PHI leakage. |
| **P-04** | **Joe Holmes & Darlyze Calixte** — Devpost Learn SPECS Judges (Sighted Evaluators in Lens Studio Preview) | Evaluate `<3:00` YouTube Preview demo + repo + LEAF tests without physical SPECS hardware. | Toggleable `Simulated 10° Tunnel Mask` to *feel* tunnel blindness in `0:00–0:04`, then see deterministic math + `6/6` LEAF proof. |

---

## 4. Reconciled Optical, Kinematic & Coordinate Constants (War Room Verified)

> **Single Source of Truth Lock:** These values resolve all 7 optical/trigonometric discrepancies discovered by the Technical War Room Council and MUST be identical in `Assets/Scripts/Core/PeliPrismConfig.ts`, `devpost/design-brief.md`, every doc, and every Vitest/LEAF assertion.

- **Coordinate System (Lens Studio `5.23.2` Native):** Right-handed centimeters (`1.0 unit = 1.0 cm`): `+X` Right, `+Y` Up, **`-Z` Camera Viewing Forward** (`F_look = cameraTransform.back`). `Core/` is basis-agnostic via explicit `HeadPose(pos, vel, forward, up, right)`.
- **Horizon Ring Placement (`Z_focal = 110 cm` optimal `1.0 m` focal plane):**
  - Formula: `R_bio = Z * tan(D_tunnel / 2)` (scotoma outer rim); `R_ring = Z * tan((D_tunnel / 2) * RING_INSET_RATIO)` with **`RING_INSET_RATIO = 0.832`** (`0.67°–1.01°` inward margin onto healthy perimacular retina) and **`FOVEA_EXCLUSION_DEG = 2.8°`** (`R >= 5.38 cm` clear central fovea):
    - **`8°` Preset** (`r_tunnel = 4.0°`, bio rim `7.69 cm`): **`θ_ring = 3.33°`**, **`R_ring = 6.40 cm`**
    - **`10°` Default** (`r_tunnel = 5.0°`, bio rim `9.62 cm`): **`θ_ring = 4.16°`**, **`R_ring = 8.00 cm`**
    - **`12°` Preset** (`r_tunnel = 6.0°`, bio rim `11.56 cm`): **`θ_ring = 4.99°`**, **`R_ring = 9.61 cm`**
    - *(v1 `15°` Glaucoma Preset: `θ_ring = 6.24°`, `R_ring = 12.03 cm`)*
- **Crescent Arc Geometry:** Circumferential sector **`30°`** (`~4.2 cm` arc length on `R = 8.0 cm` ring, `~2.2°` tangential visual angle) × radial stroke thickness **`0.45 cm`** (`0.23°` = `14 arcmin`, occludes `<3.5%` of working tunnel). Max simultaneous arcs **`MAX_VISIBLE_ARCS = 3`**.
- **Photophobia & Seizure Safety Caps:**
  - Fade-in ramp: **`100 ms`** cubic ease-out (zero 1-frame flash).
  - Urgent pulse frequency: **`1.8 Hz`** smooth sine wave (**hard ceiling `<= 2.0 Hz`** per WCAG 2.2 SC 2.3.1 / ITU-R BT.1702).
  - Waveguide luminance caps (`LightingProfile`): Night/Dim `<= 30 cd/m²` (`gain 0.35`), Indoor `<= 120 cd/m²` (`gain 0.75`), Outdoor `<= 600 cd/m²` (`gain 1.0`). Zero `#FFFFFF` full-brightness fills.
- **Additive Waveguide Palette (Colorblind- & Tritanopia-Safe + Dual-Coded by Shape & Audio):**
  - Transparent Void: `#000000` (0 photons)
  - Caution (`1.5s <= TTC < 2.5s`): **Amber `#FFB800`** + single crescent + single azimuth wood-tap (`440 Hz`)
  - Urgent (`TTC < 1.5s` or `d < 65 cm`): **Coral `#FF5252` + Electric Cyan rim `#00F0FF`** + double concentric chevron (`1.8 Hz`) + rapid double-tap (`880 -> 1046 Hz`)
  - Acquired 1:1 Wireframe (`State 2`, `1.0s` lock): **Electric Cyan `#00F0FF`** (`1.5 cm` stroke)
  - Tracking Paused (`State 3`, `12 o'clock` broken ring): **Slate-Amber `#D9A05B`** (`35%` alpha) + descending chime (`330 -> 220 Hz`, `5s` debounce)
- **Kinematic Thresholds:**
  - `TTC_CAUTION_SEC = 2.50`, `TTC_URGENT_SEC = 1.50`, `PROXIMITY_FLOOR_CM = 65` (catches zero-velocity lean-in!), `MIN_CLOSING_SPEED_CM_S = 15`, `BODY_CLEARANCE_RADIUS_CM = 45`, `BODY_Y_MIN_CM = 5`, `BODY_Y_MAX_CM = 185`, `MAX_SENSOR_ECC_DEG = 45.0`, `MAX_ACTIVE_RANGE_CM = 350`.
  - Gaze Acquisition & Latch: acquires when `θ_ecc <= r_tunnel`, arc fades in `0.15s`, 1:1 cyan contour holds `1.0s`; static hazards (`|v_obs| < 10 cm/s`) latch until `dist > 250 cm` + `5.0s` cooldown; **dynamic hazards (`|v_obs| >= 10 cm/s`) re-arm immediately** if `TTC` decreases or bearing shifts `>15°`.
- **SIK Control Pill:** `Z = 90 cm`, **`-11.5°` pitch** (`Y_local = -18.3 cm`, giving `2.6°` margin above `-16°` FOV bottom edge and `4.6°` clearance below `10°` ring), pill `22 cm × 6 cm`, two **`5.5 cm × 5.5 cm` (`3.5°`)** SIK `PinchButton` colliders: `TunnelSizeButton` (`10° → 12° → 8°`) and `TunnelMaskButton` (`ON / OFF`).

---

## 5. Feature Matrix (MoSCoW)

| Feature ID | Name | Priority (MoSCoW) | Scope | Description |
| :--- | :--- | :--- | :--- | :--- |
| **F-01** | **Minkowski Swept-AABB TTC & Wall-Suppression Engine** | **Must** | MVP | Pure TS `PeliPrismEngine.step()` computing 3D relative closing TTC, vertical body filter, parallel-wall suppression (`|X|>45 cm`), and zero-velocity proximity floor (`<65 cm`). |
| **F-02** | **Retinal Clock-Face Projection & Horizon Ring Renderer** | **Must** | MVP | Projects peripheral hazards (`r_tunnel < θ_ecc <= 45°`) onto `Z = 110 cm` binocular ring (`R = 6.40 / 8.00 / 9.61 cm`) with `#FFB800` caution / `#FF5252+#00F0FF` urgent double-pulse (`<=1.8 Hz`). |
| **F-03** | **Gaze-Acquisition Auto-Dismiss & 1:1 Cyan Depth Lock** | **Must** | MVP | Dismisses inner crescent (`0.15s`) when `θ_ecc <= r_tunnel`, shows 1:1 world-anchored `#00F0FF` edge wireframe (`1.0s`), latches static hazards, re-arms dynamic hazards. |
| **F-04** | **Zero-Pixel `CLEAR_PATH` State & `TRACKING_PAUSED` Fail-Safe** | **Must** | MVP | Guarantees `0` pixels (`ringOpacity = 0`) when safe, and explicit `12h` Slate-Amber pause glyph + descending audio chime on SLAM/depth/NaN fault (`State 3`). |
| **F-05** | **Directional Spatial Audio Cue Sink** | **Must** | MVP | Azimuth-panned HRTF stereo wood-tap (`440 Hz`) and urgent double-pulse (`880->1046 Hz`) via `/build-sfx` assets with `450 ms` cooldown throttle. |
| **F-06** | **1:1 cm `TunnelCourseStandIn` & Toggleable RP Tunnel Mask** | **Must** | MVP | `800×220 cm` Lens Studio Preview hallway (`-Z` forward) with 4 canonical hazards (`cabinet_01`, `stool_01`, `doorway_left/right`, `cart_01`) + toggleable simulated RP scotoma vignette. |
| **F-07** | **Ergonomic Single-Hand SIK Control Pill** | **Must** | MVP | `Z = 90 cm`, `-11.5°` pitch pill with two `5.5 cm` (`3.5°`) pinch buttons: `Tunnel [10°/12°/8°]` preset cycle and `Tunnel Mask [ON/OFF]`. |
| **F-08** | **Zero-Allocation Telemetry Ring Buffer & Dual-Layer Tests** | **Must** | MVP | 256-slot `TelemetryRingBuffer`, **24 Vitest core tests** (`tests/core/`), and **6 strictly awaited LEAF scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`). |
| **F-09** | **Hardware `/specs-world-query` Depth Parity Adapter** | **Should** | MVP (Parity) / v1 | 16-ray sparse annulus `WorldQueryHazardSource` implementing `IHazardSource` for physical `SPECS 27` (auto-falls back to `StandInHazardSource` in desktop Preview). |
| **F-10** | **Clinical Onboarding Disclaimer & Lighting Luminance Preset** | **Should** | MVP (Minimal) / v1 | Spoken + high-contrast supplemental-aid disclaimer ("Always use primary cane/guide dog") and `Dim/Indoor/Outdoor` luminance gain profile. |
| **F-11** | **Stationary Voice Scene Query (`/specs-asr` + Gemini Live)** | **Could** | v1 | Optional voice-triggered stationary sign/aisle reader (`"Read ahead"`) gated to `v_head < 10 cm/s` with SIK button fallback and zero impact on `Core/` mobility loop. |
| **F-12** | **Floor-Plane Continuity Drop-Off & Glass-Edge Fusion** | **Won't (MVP)** | v1/v2 | Negative obstacle (down-stairs/curbs `ΔY < -15 cm`) detector and monocular RGB glass-reflection fusion for physical `SPECS 27` clinical trials. |

---

## 6. Core Entities (`E-xx`)

| Entity ID | Name | Storage / Lifetime | PII Classification | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **E-01** | `HeadPose` | Ephemeral RAM (1 frame) | None (Transient local 6DoF) | Wearer position, velocity, basis vectors `(forward, up, right)`, `dtSec`, `trackingValid`. |
| **E-02** | `ObstacleSnapshot` | Ephemeral RAM (1 frame) | None (Geometric AABB only) | `id`, `min/max` AABB (cm), `vel` (cm/s), `isDynamic`, `sourceConfidence`. |
| **E-03** | `ActiveArc` | Ephemeral RAM (pool of 3) | None | Projected cue: `hazardId`, `clockDeg`, `eccDeg`, `ttcSec`, `urgency`, `doublePulse`, `audioPan`, `opacity`. |
| **E-04** | `AcquiredContour` | Ephemeral RAM (pool of 4) | None | World-anchored 1:1 cyan wireframe state (`hazardId`, `aabb`, `remainingSec`). |
| **E-05** | `EngineFrame` | Ephemeral RAM (1 reused struct) | None | Complete output of `PeliPrismEngine.step()`: `state`, `mode`, `ringOpacity`, `ringRadiusCm`, active arcs, contours. |
| **E-06** | `AckRecord` | Ephemeral RAM (session map) | None | Per-hazard gaze-acknowledgement latch (`ackedAtSec`, `lastBearingDeg`, `isDynamic`, `confirmRemainingSec`). |
| **E-07** | `CalibrationProfile` | Ephemeral RAM (MVP) / Local encrypted device store (v1) | Low / Health-adjacent in v1 (`tunnelDiamDeg`, `lightingProfile`, `audioGain`) | User optical & ergonomic preferences (`8°/10°/12°/15°`, luminance cap, audio toggle). |
| **E-08** | `TelemetrySnapshot` | Ephemeral RAM (`256`-slot ring buffer) | None (Zero PII, numeric geometry only) | Frame metrics, state transitions, CPU timing, and LEAF test assertion surface. |
| **E-09** | `CourseObstacleDef` | Static bundled TypeScript (`CourseFixtures.ts`) | None | Canonical 1:1 cm Stand-In room & obstacle geometry + `cart_01` piecewise trajectory. |
| **E-10** | `ClinicalConsentRecord` | v1 Only (Local encrypted + optional Clinic Consent Manager) | Sensitive Personal Data (DPDP / HIPAA in v1) | Versioned informed consent, supplemental-aid acknowledgement, and verifiable parental consent for users `<18`. |

---

## 7. Internal Port Contracts & v1 Companion API Surface (`API-xx`)

> **MVP Architecture:** 100% on-device TypeScript — **zero HTTP server required for the Lens Studio Preview or SPECS runtime**. `API-01`–`API-04` are internal TypeScript Ports (`Assets/Scripts/Ports/PeliPrismPorts.ts`); `API-05`–`API-08` define the optional **v1 Local/Clinic Calibration & Telemetry Companion API** (`api/openapi.yaml`, OpenAPI 3.1, default local dev port `8787`, air-gapped by default).

| API ID | Type | Name / Endpoint | Purpose |
| :--- | :--- | :--- | :--- |
| **API-01** | Internal TS Port | `IPoseProvider.samplePose(dtSec, outPose)` | Samples Lens Studio `Camera` transform (`F_look = back`), finite-diff velocity, and SLAM validity. |
| **API-02** | Internal TS Port | `IHazardSource.sampleHazards(pose, outPool): number` | Populates pre-allocated `ObstacleSnapshot[]` from `StandInHazardSource` (Preview) or `WorldQueryHazardSource` (Hardware). |
| **API-03** | Internal TS Port | `IRingRenderer.render(frame, tunnelDiamDeg, focalZCm)` | Renders `Z = 110 cm` procedural arcs, `12h` pause glyph, and 1:1 `#00F0FF` world wireframes. |
| **API-04** | Internal TS Port | `IAudioCueSink.emitCue(clockDeg, urgency, nowSec)` | Plays azimuth-panned wood-tap / urgent double-pulse / pause chime with cooldown throttling. |
| **API-05** | REST (v1 Companion) | `GET /v1/health` | Health & version check for optional clinic calibration companion / MCP bridge (`port 8787`). |
| **API-06** | REST (v1 Companion) | `GET /v1/profiles/{profileId}` & `PUT /v1/profiles/{profileId}` | Syncs clinician-prescribed `CalibrationProfile` (`E-07`) with local device storage (opt-in, encrypted). |
| **API-07** | REST (v1 Companion) | `POST /v1/sessions/telemetry` | Uploads anonymized IRB/clinical mobility-course `TelemetrySnapshot` summaries (opt-in trial mode only; zero raw video/PII). |
| **API-08** | REST (v1 Companion) | `POST /v1/consent/acknowledge` & `DELETE /v1/data/{subjectId}` | Records DPDP/HIPAA consent (`E-10`) and executes 1-tap complete erasure. |

---

## 8. DRY Canonical Function Registry (Zero-Duplication Law)

> **Ponytail + DRY Rule:** Every pure mathematical, kinematic, projection, latch, and fixture function lives in **exactly ONE file under `Assets/Scripts/Core/`**. Adapters, renderers, Stand-In scripts, and tests MUST import these functions—never rewrite `Math.PI / 180`, TTC division, ring radius literals, or obstacle coordinates.

| Function / Export | Single Owning File | Zero-Alloc Guarantee | Primary Callers |
| :--- | :--- | :--- | :--- |
| `degToRad`, `radToDeg`, `wrap360`, `angularDiffDeg`, `clamp`, `isFiniteVec3` | `Assets/Scripts/Core/MathPrimitives.ts` | Scalar pure | All `Core/` & `Adapters/` |
| `dot3`, `sub3`, `len3`, `closestPointOnAabb` | `Assets/Scripts/Core/MathPrimitives.ts` | Caller-owned `out` | `PeliPrismEngine`, `StandInHazardSource` |
| `computeBiologicalTunnelRadiusCm`, `computeHorizonRingRadiusCm` | `Assets/Scripts/Core/MathPrimitives.ts` | Scalar pure | `PeliPrismEngine`, `HorizonRingRenderer`, `TunnelMaskOverlay`, Tests |
| `computeSweptAabbTtcSec` | `Assets/Scripts/Core/MathPrimitives.ts` | `0` allocs (2D Minkowski Kay-Kajiya slab) | `PeliPrismEngine`, Unit Tests |
| `projectPointToHeadRetina` | `Assets/Scripts/Core/MathPrimitives.ts` | Caller-owned `out` | `PeliPrismEngine`, Unit Tests |
| `PELIPRISM_CONFIG`, `LIGHTING_PROFILES`, `TUNNEL_PRESETS_DEG` | `Assets/Scripts/Core/PeliPrismConfig.ts` | Frozen `as const` | Entire repo |
| `GazeAckLatch` (`update`, `has`, `reset`) | `Assets/Scripts/Core/GazeAckLatch.ts` | Reused Map records | `PeliPrismEngine`, Unit Tests |
| `TelemetryRingBuffer` (`recordInPlace`, `getLastSnapshot`, `formatTransitionLog`) | `Assets/Scripts/Core/TelemetryBuffer.ts` | Pre-allocated 256 slots | `PeliPrismOrchestrator`, LEAF Tests |
| `PeliPrismEngine` (`step`, `setTunnelDiameterDeg`, `setLightingProfile`, `reset`) | `Assets/Scripts/Core/PeliPrismEngine.ts` | Pre-allocated scratch pools | `PeliPrismOrchestrator`, Vitest, LEAF |
| `CANONICAL_CORRIDOR_OBSTACLES`, `sampleCartXMinCm` | `Assets/Scripts/Core/CourseFixtures.ts` | Static / pure scalar | `TunnelCourseStandIn`, `StandInHazardSource`, Vitest, LEAF |

---

## 9. Tech Stack & AI Models (`M-xx`)

### Tech Stack (Verified 2026-11-25)

| Layer | Technology | Exact Version | Why Chosen |
| :--- | :--- | :--- | :--- |
| **AR IDE & Runtime** | **Snap Lens Studio** + **SPECS Base Template** | **`5.23.2`** *(hard pinned)* | Avoids `5.24.x` SPECS portal login bug; full MCP + Preview + Additive Waveguide support. |
| **Agentic Build Harness** | **Snap CLAD (`ls-clad`)** + **Lens Studio MCP** + **`challengepost/learn-specs`** | Latest (`2026-11`) | Mandatory hackathon stack (`plan-lens` -> `devpost/design-brief.md` -> `/scene-construction`, `/specs-build-ui`, `/build-mesh`, `/build-sfx`). |
| **Language** | **TypeScript** (Strict Mode, ES2022) | **`5.8.x`** | Native to Lens Studio & Node; enables zero-import shared `Core/` across IDE and Vitest. |
| **AR Interaction & UI** | **Spectacles Interaction Kit (SIK)** & **UI Kit** | Bundled with LS `5.23.2` | Native 1-hand pinch `PinchButton` / `Interactable` with LEAF testability. |
| **Unit Testing** | **Node.js LTS** + **Vitest** | **Node `26.13.1 LTS`**, **Vitest `5.1.2`** | Runs 24 core kinematic/property tests in `<300 ms` outside Lens Studio (`tests/core/`). |
| **Spatial E2E Testing** | **Snap LEAF (`Leaf.lspkg`)** | Bundled w/ CLAD | Runs 6 strictly awaited end-to-end scene scenarios inside Lens Studio Logger. |
| **Code Quality & Style** | **ESLint** (`@typescript-eslint/no-floating-promises`) + **Ponytail `full`** | ESLint `9.x` | Prevents un-awaited LEAF promises, dead code, and duplicated math. |
| **Hosting / Companion (v1)** | **100% On-Device (MVP)**; **GCP `asia-south1` Mumbai** (v1 optional clinic portal) | Cloud Run + Postgres 16 | India data residency (CERT-In / DPDP); zero cloud cost in MVP (`₹0/month`). |

### AI & Deterministic Models (`M-xx`)

| Model ID | Name | Role | Runtime | Safety Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **M-01** | **`PeliPrismEngine` Deterministic Kinematic Solver** | **100% of real-time mobility cues (`TTC`, retinal projection, wall filter, gaze latch, fail-safe)** | On-device TypeScript (`<0.20 ms`, `₹0/call`) | **Sole safety-critical decision maker.** Zero neural weights, zero stochastic hallucination. |
| **M-02** | **Google Gemini Live (via Snap Remote Service Gateway)** *(v1 Optional — `F-11`)* | Optional stationary voice scene readout (*"Read that aisle sign"*) | Cloud via Snap RSG (`₹0` sandbox / `~₹0.15/query` v1) | Hard-gated to `v_head < 10 cm/s`; **strictly prohibited** from driving collision cues. |
| **M-03** | **Snap `/specs-asr` On-Device / Gateway ASR** *(v1 Optional — `F-11`)* | Multilingual voice triggers (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`) | SPECS SDK (`40+` languages) | Always paired with deterministic `5.5 cm` SIK pinch fallback. |

---

## 10. Top Risks (`R-xx`) & Architecture Decision Records (`ADR-xxxx`)

### Top Risks (ISO 14971 + Delivery Pre-Mortem)
- **R-01:** Silent SLAM/depth loss during `CLEAR_PATH` (`0` pixels) causes false-negative collision → Mitigated by mandatory **`State 3: TRACKING_PAUSED`** watchdog + LEAF Scenario 6.
- **R-02:** Unmapped negative obstacles (down-stairs/curbs) & clear glass doors → Mitigated by mandatory supplemental-cane onboarding disclaimer (MVP) and floor-plane discontinuity + RGB edge fusion (v1).
- **R-03:** RP photophobia / cone bleaching from uncapped additive brightness → Mitigated by `LightingProfile` luminance caps (`<=30 cd/m²` dim), `100 ms` fade ramp, `#FFB800` 585 nm amber.
- **R-04:** Foveal occlusion & parallel-wall alarm fatigue → Mitigated by `FOVEA_EXCLUSION_DEG = 2.8°`, `RING_INSET_RATIO = 0.832`, Minkowski wall suppression, and gaze latch.
- **R-05:** Zero-velocity lean-in blind spot (`v ≈ 0` -> `TTC = ∞`) → Mitigated by `PROXIMITY_FLOOR_CM = 65 cm` hard proximity bubble.
- **R-06:** Binocular rivalry, VIMS, or photosensitive seizure flicker → Mitigated by binocular `Z = 110 cm` parity, `<20 ms` latency, rigidly world-anchored State 2 wireframe, hard pulse cap `<= 1.8 Hz`.
- **R-07:** Lens Studio `5.24.x` login bug & `"Trust and Load"` modal MCP stalls → Hard pin Lens Studio `5.23.2` + manual pre-import of SIK & `Leaf.lspkg`.
- **R-08:** False-green LEAF tests from un-awaited promises → ESLint `no-floating-promises` + red-green mutation check.
- **R-09:** Regulatory overclaim (FDA `21 CFR 886.9` breach / CDSCO Class B / FTC § 5) → Strict research prototype framing in MVP, corrected `21 CFR 886.5540`/`886.5900` citations, FDA Q-Sub & CDSCO CLA review before clinical marketing.
- **R-10:** Scope creep breaking Dec 3 Live Review or Dec 7 deadline → Ponytail `full` discipline; skip ASR/LLM/PBR art until after core `6/6` LEAF green.

### Key ADRs
- **ADR-0001:** Pure Deterministic Kinematic Core (`M-01`) vs. VLM/LLM-in-the-Loop for Mobility Cues.
- **ADR-0002:** Hexagonal `Core/` + Thin `Ports/` Separation (Zero Lens Studio Globals in `Core/`).
- **ADR-0003:** Lens Studio `5.23.2` Pin + Native `-Z` Forward Basis-Agnostic Coordinate Contract.
- **ADR-0004:** `RING_INSET_RATIO = 0.832` Clinical Scotoma Margin & `State 3: TRACKING_PAUSED` Fail-Safe.
- **ADR-0005:** Dual-Layer Verification (`24` Vitest + `6` Awaited LEAF Scenarios) Over Manual QA.
- **ADR-0006:** 100% On-Device Zero-PHI Architecture (MVP) & Supplemental-Aid Regulatory Boundary.

---

## 11. Non-Goals & Hackathon Constraints

### Explicit Non-Goals (MVP)
- **NOT** a replacement for a white cane, guide dog, or orientation-and-mobility (O&M) specialist.
- **NOT** a diagnostic visual-field perimeter (Humphrey/Goldmann replacement) or medical treatment.
- **NOT** a downward-stair, curb drop-off, clear-glass, or outdoor vehicular collision avoidance system in MVP.
- **NOT** a cloud-connected camera recorder, face recognizer, or bystander tracker (hard privacy red line).
- **NOT** a multi-screen settings app, gamified virtual pet, or floating dashboard ("website on your face").

### Hackathon Constraints (`Learn AR with SPECS` Round 2 — Challenge ID `32079`)
- **Team & Cadence:** Solo Lead Builder (acting with Senior Ophthalmologist + Principal Dev discipline via Claude Code / Cursor + Snap CLAD + Ponytail `full`), scalable to 2–4 person team.
- **Key Dates:** Today **Nov 25, 2026** → **Dec 3, 2026 (12:00 PM EST)** Zoom Live Project Review (`https://luma.com/xcbdgdte`) → **Dec 7, 2026 (5:00 PM EST / Dec 8, 3:30 AM IST)** Final Submission Cutoff.
- **Mandatory Deliverables:** Repo containing `.esproj`, `Assets/`, `Packages/`, `devpost/design-brief.md` (`status: approved`), `6/6` passing LEAF scenarios, `24/24` passing Vitest tests, and a **public YouTube video (`<3:00`)** showing Lens Studio Preview in **`0:00–0:10`** + an uncut 45s traversal (**reviewers will NOT clone or run the repo**).
- **Judging Rubric (Tie-Breaker Order):** 1. **Design (25% / Tie-Break #1)** · 2. **Technical Implementation (25% / Tie-Break #2)** · 3. **Innovation/Idea (25% / Tie-Break #3)** · 4. **Presentation (25% / Tie-Break #4)** — Judged by **Joe Holmes (`@bathrobe`)** and **Darlyze Calixte (`@darveloper`)**.
