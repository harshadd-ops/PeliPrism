# Medical Device Regulatory & Clinical Safety Dossier
> Project: PeliPrism AR · Owner: Senior Ophthalmologist & Medical Device Regulatory Counsel · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Compliance](./COMPLIANCE.md) · [Security Architecture](./SECURITY_ARCHITECTURE.md) · [Privacy](./PRIVACY.md) · [Risk Register](./RISK_REGISTER.md) · [Architecture](../03-engineering/ARCHITECTURE.md) · [ADR-0004](../03-engineering/adr/ADR-0004-scotoma-inset-and-tracking-paused-failsafe.md) · [ADR-0006](../03-engineering/adr/ADR-0006-on-device-zero-phi-and-regulatory-boundary.md)

---

## 1. Intended Use, Indications & Clinical Contraindications

### 1.1 Intended Use Statement (Explicit MVP vs. v1 Boundary)
- **MVP (Hackathon Research Prototype — Nov–Dec 2026):** PeliPrism AR is a **non-diagnostic, software-only Assistive Spatial Orientation & Mobility Aid Research Prototype** running on Snap `SPECS 27` / Lens Studio `5.23.2`. It demonstrates deterministic optical peripheral field expansion (*Vision Multiplexing*) by projecting approaching peripheral obstacle cues (`10°–45°` eccentricity) onto an inset binocular Horizon Ring (`R_ring = 6.40 / 8.00 / 9.61 cm` at `Z_focal = 110 cm`) inside a simulated or residual `8°–12°` central visual field. **It is NOT cleared, approved, or marketed as a medical device in MVP.**
- **v1 (Target Clinical Intended Use — Post-Regulatory Clearance):** PeliPrism AR is a prescription/clinician-calibrated **Electronic Low-Vision Peripheral Field-Expansion Aid** intended to provide supplemental spatial awareness of approaching head-height and body-level solid peripheral obstacles during low-speed indoor and protected pedestrian ambulation for individuals with concentric peripheral visual field constriction (residual central visual field **`8°–15°`**, central visual acuity **`20/20` to `20/80`**) secondary to **Retinitis Pigmentosa (RP)** or **advanced Primary Open-Angle Glaucoma (POAG)**.

### 1.2 Explicit Clinical Contraindications & Limitations
PeliPrism AR is **STRICTLY CONTRAINDICATED** for:
1. **Standalone Navigation Without Primary Mobility Aid:** Must NEVER replace a white cane, guide dog, or trained human guide.
2. **Motor Vehicle Operation, Cycling, or Powered Mobility Scooters:** `MAX_ACTIVE_RANGE_CM = 350 cm` is physically insufficient above walking speed (`v1` speed watchdog trips `State 3: TRACKING_PAUSED` above `350 cm/s`).
3. **Downward Drop-Offs, Stairs, Curbs & Clear Glass Detection (MVP):** MVP depth/Stand-In physics do not reliably detect negative floor discontinuities (`ΔY < -15 cm`) or transparent/spotless glass doors (`F-12` v1 roadmap).
4. **Central Visual Acuity Worse Than `20/100` or Severe Central Scotoma:** Wearers without functional central macular vision cannot resolve the `0.45 cm` (`14 arcmin`) Horizon Ring arcs.
5. **Active Photosensitive Epilepsy (Uncontrolled):** Although PeliPrism AR hard-caps urgent pulsation at **`1.8 Hz <= 2.0 Hz`** (WCAG 2.2 SC 2.3.1 / ITU-R BT.1702) and uses `100 ms` fade-in ramps, patients with uncontrolled photosensitive epilepsy require neurologist clearance prior to wearable waveguide use.
6. **Diagnostic Perimetry / Medical Treatment:** PeliPrism AR does **NOT** diagnose, monitor progression of, or treat RP, Glaucoma, or any ocular pathology.

---

## 2. US FDA Regulatory Classification Analysis

### 2.1 Applicable Ophthalmic Device Classifications (`21 CFR Part 886`)
Under US FDA Center for Devices and Radiological Health (CDRH) regulations:
- **`21 CFR 886.5540` — Low-vision magnifier:** Class I, 510(k)-exempt *(subject to general limitations of exemption in `21 CFR 886.9`)*.
- **`21 CFR 886.5900` — Electronic vision aid:** Class I, 510(k)-exempt *(subject to `21 CFR 886.9` limitations)*.

### 2.2 Critical Regulatory Pitfalls — Explicitly Prohibited Citations
> **MANDATORY COMPLIANCE WARNING (ZERO HALLUCINATED CITATIONS):**
> 1. **DO NOT cite `21 CFR 886.5916`:** That regulation governs **Rigid Gas Permeable (RGP) Contact Lenses**, NOT electronic vision aids or AR glasses. Any document, pitch deck, or submission citing `886.5916` for PeliPrism AR is legally erroneous and must be rejected.
> 2. **DO NOT claim the 21st Century Cures Act § 3060(a) Non-Device Clinical Decision Support (CDS) Exemption:** Section 520(o)(1)(E) of the FD&C Act applies **exclusively to software intended for Healthcare Professionals (HCPs)** enabling independent clinical review. Because PeliPrism AR delivers real-time hazard cues directly to a **patient/consumer wearer**, it is **statutorily ineligible** for the CDS exemption.

### 2.3 Why Active Collision Alerting Triggers an FDA Q-Submission (`21 CFR 886.9` Boundary)
While passive magnification or static peripheral-prism visual aids fall under Class I `21 CFR 886.5540` / `886.5900`, **active kinematic Time-To-Collision (`TTC < 2.50 s`) hazard alerting in ambulatory mobility** introduces a new technological characteristic and safety-critical false-negative profile (`R-01`, `R-02`) that may exceed the `21 CFR 886.9(a)`/`(b)` limitations on exemption—potentially classifying v1 as a **Class II Software as a Medical Device (SaMD)** requiring **De Novo** (novel optical multiplexing AR collision aid without a direct predicate) or **510(k)** clearance.

- **Binding Action Plan (v1 — Q2 2027):** Submit a formal **FDA Q-Submission (Pre-Sub + optional `513(g)` Request for Information)** to CDRH Office of Ophthalmic, Anesthesia, Respiratory, ENT, and Dental Devices (OHT1) containing: (a) intended use statement, (b) `M-01` deterministic kinematic architecture, (c) ISO 14971 clinical risk dossier (`H1`–`H8`), and (d) LVPEI/Schepens clinical protocol to obtain written FDA confirmation of **Class I exempt vs. Class II De Novo / 510(k)** before US commercial distribution.

---

## 3. India CDSCO Regulatory Analysis (`MDR 2017` & `CDSCO/MD/GD/MDSW/01/2026`)

Under India's **Medical Devices Rules (MDR), 2017** (read with the Drugs and Cosmetics Act, 1940) and CDSCO's **`CDSCO/MD/GD/MDSW/01/2026` Guidance Document on Medical Device Software**:

| Classification Pathway | Applicable Scope | Licensing Authority & Form | Rationale for PeliPrism AR |
| :--- | :--- | :--- | :--- |
| **Class A (Low Risk)** | Optical low-vision aids / non-measuring visual field expanders without active clinical diagnosis | State Licensing Authority (**Form MD-5** domestic manufacturing) / CLA (**Form MD-15** import), after notification on **`cdscomdonline.gov.in`** | Baseline classification for low-vision optical magnifiers/prisms when strictly supplemental and passive. |
| **Class B (Low-Moderate Risk)** | Standalone **Medical Device Software (MDSW)** providing active real-time hazard cues during ambulatory mobility where software failure could contribute to non-life-threatening injury (facial/head impact or fall) | State Licensing Authority (**Form MD-5**, mandatory ISO 13485 QMS audit by Notified Body) / CLA (**Form MD-15** import) | Most conservative, audit-proof classification for v1 active `TTC` mobility alerting under `CDSCO/MD/GD/MDSW/01/2026`. |

- **Binding Action Plan (v1 — Q1–Q2 2027):** File a formal **Device Classification Determination Request** with the **Central Licensing Authority (CLA)** via **`cdscomdonline.gov.in`** citing **`CDSCO/MD/GD/MDSW/01/2026`**, presenting PeliPrism AR's Class A optical-aid baseline vs. Class B MDSW safety controls. Regardless of whether CLA confirms Class A or Class B, engineering builds to **IEC 62304 Class B** and **ISO 13485** from day one so zero rework is needed.

---

## 4. EU MDR (2017/745) & EU AI Act Boundary

- **EU MDR 2017/745 (Annex VIII, Rule 11):** Rule 11 classifies software intended to provide information used to make diagnostic or therapeutic decisions as **Class IIa** (minimum), whereas purely assistive non-diagnostic software ("all other software") defaults to **Class I**. Because active hazard alerting during ambulation interacts closely with patient physical safety, v2 EU market entry will confirm **Class I vs. Class IIa** with an EU Notified Body (BSI / TÜV SÜD) and prepare Annex II/III Technical Documentation harmonized with IEC 62304 Class B.
- **EU AI Act (Regulation (EU) 2024/1689):** **`M-01` (`PeliPrismEngine`) is NOT an AI system under Article 3(1) and Recital 12**, because it executes strictly deterministic, human-authored classical kinematic equations with zero machine learning, zero statistical inference, and zero adaptive autonomy. Optional v1 `F-11` (`M-02` Gemini Live) is architecturally isolated from `M-01` as a non-safety stationary reading convenience feature subject to Article 50 transparency disclosure (`RESPONSIBLE_AI.md §7.3`).

---

## 5. IEC 62304 Class B Software Lifecycle & SOUP Isolation

Because a software fault in PeliPrism AR (e.g., silent failure to warn of an overhead cabinet) could contribute to **non-serious or moderate physical injury** (scalp/facial laceration, bruising, fall), `M-01` is engineered to **IEC 62304 Software Safety Class B** (moving beyond Class A to enforce architectural segregation, unit/integration verification, and full hazard traceability).

### 5.1 Architectural Segregation & Zero-SOUP Core (`ADR-0002`)

```mermaid
flowchart LR
    subgraph CLASS_B["IEC 62304 Class B Safety-Critical Unit — ZERO SOUP"]
        CORE["Assets/Scripts/Core/\n• PeliPrismEngine.ts\n• MathPrimitives.ts\n• PeliPrismConfig.ts\n• GazeAckLatch.ts\n• TelemetryBuffer.ts\n(0 external npm deps, 0 LS globals)"]
    end

    subgraph SOUP["Segregated SOUP / Platform Adapters (Verified via Ports)"]
        LS["Snap Lens Studio 5.23.2 /\nSPECS 27 OS & WorldQuery\n(SOUP-01)"]
        SIK["Spectacles Interaction Kit\n(SOUP-02)"]
        ADAPT["Assets/Scripts/Adapters/\n(Thin API-01..API-04 wrappers)"]
    end

    subgraph CLASS_A["Class A / Non-Safety Isolated Modules (v1 Optional)"]
        VOICE["F-11 Stationary Voice (M-02/M-03)\nRead-only gate; 0 write privilege"]
        COMP["v1 Clinic Companion API (API-05..08)\nOffline-tolerant; 0 mobility dependency"]
    end

    LS --> ADAPT
    SIK --> ADAPT
    ADAPT -->|"Validated finite structs"| CORE
    CORE -->|"EngineFrame (E-05)"| ADAPT
    CORE -. "Read-only state/speed" .-> VOICE
```

### 5.2 SOUP Inventory & Verification Traceability
- **Zero SOUP inside `Assets/Scripts/Core/`:** Enforced automatically on every commit by `.github/workflows/ci.yml` Guard 1 (`grep` rejects any `LensStudio`, `SpectaclesInteractionKit`, `WorldQueryModule`, `require`, or `fetch` reference).
- **Segregated Platform SOUP (`SOUP-01`: Lens Studio `5.23.2` / SPECS OS; `SOUP-02`: SIK; `SOUP-03`: `Leaf.lspkg` test-only):** Version-pinned, monitored via `reports/npm-audit.json` (`security.yml`), and isolated behind `Assets/Scripts/Ports/PeliPrismPorts.ts` (`API-01`–`API-04`).
- **Verification Traceability:** Every safety-critical requirement maps directly to **`24` Vitest unit/property tests** (`tests/core/`, `< 300 ms`) and **`6` strictly awaited LEAF spatial E2E scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`), enforced by ESLint `@typescript-eslint/no-floating-promises` and red-green mutation checks (`R-08`).

---

## 6. ISO 14971:2019 Clinical Risk Analysis (`H1`–`H8`)

Severity Scale (`S1` Negligible → `S5` Catastrophic); Probability Scale (`P1` Improbable → `P5` Frequent); Risk Zone: **ALARP / Acceptable** post-mitigation.

| Hazard ID | Hazardous Situation & Clinical Harm | Linked Risk | Pre-Mitigation (`S × P`) | Inherent Design & Risk Control Measures (ISO 14971 § 7.1 Hierarchy) | Verification Evidence | Post-Mitigation (`S × P`) & Acceptability |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **H1** | **Silent SLAM / Depth Tracking Loss During `CLEAR_PATH` (`0` pixels):** Wearer assumes path is clear and strikes overhead/side hazard → facial/head laceration or concussion. | `R-01` | `S4 × P4` (**High**) | **Inherent Fail-Safe:** `PoseProvider` & `WorldQuery` timeout (`> 500 ms`) or any `NaN`/`Infinity`/`dtSec <= 0` immediately transitions `PeliPrismEngine` to **`State 3: TRACKING_PAUSED`** (`12 o'clock` `#D9A05B` broken ring at `35%` alpha + descending `330 -> 220 Hz` chime, `5.0 s` debounce). | Vitest `NaN`/dropout tests + **LEAF Scenario 6** (`pauseGlyphVisible === true`) | `S4 × P1` (**Acceptable / ALARP**) |
| **H2** | **Unmapped Negative Drop-Offs (Down-Stairs/Curbs) or Clear Glass Doors:** Depth rays miss drop-off or pass through spotless glass → severe fall, hip/wrist fracture, or glass laceration. | `R-02` | `S4 × P4` (**High**) | **MVP Information for Safety + Scope Boundary:** Mandatory spoken & high-contrast supplemental-aid disclaimer (`F-10`: *"Always use primary white cane/guide dog; does not detect stairs or clear glass"*); explicit contraindication. **v1 Inherent Design:** `F-12` floor-plane continuity detector (`ΔY < -15 cm`) + monocular RGB glass-reflection fusion. | `F-10` onboarding verification (MVP); `F-12` IRB stair/glass bench validation (v1) | MVP: `S4 × P2` (w/ mandatory cane) · v1: `S4 × P1` (**Acceptable w/ Disclosure**) |
| **H3** | **RP Photophobia / Rod-Cone Bleaching:** Uncapped bright additive AR flashes cause severe ocular pain and temporary functional blindness in RP (`P-01`). | `R-03` | `S3 × P4` (**High**) | **Inherent Optical Caps:** Zero `#FFFFFF` full-brightness fills; mandatory **`100 ms`** cubic ease-out fade-in; `LightingProfile` luminance caps (`DIM <= 30 cd/m²` gain `0.35`, `INDOOR <= 120 cd/m²` gain `0.75`, `OUTDOOR <= 600 cd/m²` gain `1.0`); warm 585 nm Amber (`#FFB800`) primary caution hue; `> 85%` `0`-photon `CLEAR_PATH`. | Vitest config bounds (`UT-22`–`UT-23`) + v1 spot-photometer bench check on `SPECS 27` | `S2 × P1` (**Acceptable**) |
| **H4** | **Foveal Occlusion & Parallel-Wall Alarm Fatigue:** Cues intrude into central `2.8°` fovea or fire nonstop along hallway walls → wearer disables device or loses central `20/20` acuity. | `R-04` | `S3 × P4` (**High**) | **Inherent Geometric & Kinematic Controls:** `FOVEA_EXCLUSION_DEG = 2.8°` (`R >= 5.38 cm`); `RING_INSET_RATIO = 0.832` (`R_ring = 6.40 / 8.00 / 9.61 cm` at `Z = 110 cm`); thin `0.45 cm` stroke (`< 3.5%` tunnel); `MAX_VISIBLE_ARCS = 3`; Minkowski swept-AABB wall suppression (`|X| > 45 cm` → `0` pixels); `0.15 s` auto-dismiss on gaze lock + static `GazeAckLatch`. | `24` Vitest tests (wall filter, fovea clearance, latch) + **LEAF Scenarios 1–3** | `S2 × P1` (**Acceptable**) |
| **H5** | **Zero-Velocity Lean-In Blind Spot (`v ≈ 0` → `TTC = ∞`):** Standing wearer turns or leans head into ajar `cabinet_01` (`10 o'clock` / `300°`) without closing velocity → temple/orbital impact. | `R-05` | `S3 × P4` (**High**) | **Inherent Proximity Bubble:** `PROXIMITY_FLOOR_CM = 65 cm` triggers immediate `URGENT` (`TTC = 0.0 s`, Coral `#FF5252` + Cyan `#00F0FF` double chevron + rapid `880 -> 1046 Hz` tap) independent of closing speed. | Vitest zero-velocity lean-in test + **LEAF Scenario 4** | `S3 × P1` (**Acceptable**) |
| **H6** | **Photosensitive Seizure Flicker, Binocular Rivalry & VIMS:** Rapidly strobing AR alerts (`> 3 Hz`), monocular cue mismatch, or high latency induce seizure, diplopia, or nausea. | `R-06` | `S4 × P3` (**High**) | **Inherent Optical & Temporal Caps:** Hard urgent pulse ceiling **`1.8 Hz <= 2.0 Hz`** (WCAG 2.2 SC 2.3.1 / ITU-R BT.1702); binocular symmetric projection at `Z_focal = 110 cm` (`1.0 m` waveguide focus); deterministic `< 0.20 ms` core latency (`< 20 ms` motion-to-photon); rigidly world-anchored State 2 `#00F0FF` wireframe (`1.0 s`). | Vitest pulse-rate assertion + oscilloscope photodiode check (v1 hardware) | `S3 × P1` (**Acceptable**) |
| **H7** | **Colorblind / Tritanopia Misinterpretation or Unilateral Hearing Loss:** Advanced POAG patient (`P-02`, 40–70% acquired tritanopia) mistakes urgent crossing cart (`cart_01`) for caution or misses audio cue. | `R-04` | `S3 × P3` (**Medium**) | **Triple-Coded Redundancy (Zero Color-Only Signals):** Every state differs simultaneously in **color/luminance** (`#FFB800` vs `#FF5252+#00F0FF` vs `#D9A05B`), **shape/motion** (single crescent vs double concentric chevron at `1.8 Hz` vs `12h` broken ring), and **directional stereo audio** (`440 Hz` vs `880->1046 Hz` vs `330->220 Hz`). | `ACCESSIBILITY.md` WCAG 2.2 AA contrast audit + LEAF Scenario 4 | `S2 × P1` (**Acceptable**) |
| **H8** | **Coordinate Axis Sign-Flip / Mirrored Azimuth Cue:** `+Z` vs `-Z` basis bug mirrors `cabinet_01` (`10 o'clock` / `300°`) to `2 o'clock` (`60°`) → wearer turns head *into* the hazard or steps into danger. | `R-01` | `S4 × P3` (**High**) | **Inherent Coordinate Contract (`ADR-0003`):** `Core/` is basis-agnostic (`HeadPose.forward = cameraTransform.back` in Lens Studio `5.23.2`); explicit `UT-07` & `LEAF-02` assertions verify `cabinet_01` maps strictly to **`300° ± 10°` (`10 o'clock`)** with negative (left-ear) stereo `audioPan < 0`. | Vitest `UT-07` + `500`-seed SO(3) invariance + **LEAF Scenario 2** | `S4 × P1` (**Acceptable**) |

---

## 7. IEC 62366-1 Usability Engineering (Human Factors)

Designed explicitly around our clinical personas (`P-01` Ananya — RP `10°`, `P-02` Rameshwar — elderly POAG `12°` with tremor & tritanopia, `P-03` Dr. Meera — low-vision optometrist):

1. **Use-Related Risk Analysis (uFMEA):**
   - *Use Error U-01:* Wearer cannot hit small floating AR buttons due to tremor or tunnel vision → **Mitigation:** Oversized **`5.5 cm × 5.5 cm` (`3.5°`)** SIK `PinchButton` colliders on a `22 × 6 cm` Control Pill locked at **`Z = 90 cm`, `-11.5°` pitch** (`Y_local = -18.3 cm`), giving `4.6°` clearance below the `10°` ring and `2.6°` margin above the `-16°` FOV bottom edge.
   - *Use Error U-02:* Wearer sets tunnel preset too wide (`12°`) for an `8°` scotoma, causing cues to fall outside visible retina → **Mitigation:** `RING_INSET_RATIO = 0.832` gives `0.67°–1.01°` safety margin (`R_ring = 6.40 / 8.00 / 9.61 cm`); v1 clinician calibration (`API-06`) binds preset to Humphrey visual-field report.
   - *Use Error U-03:* Demo `Simulated 10° Tunnel Mask` accidentally enabled on a real RP patient → **Mitigation:** `TunnelMaskButton` is strictly a Preview/judge (`P-04`) evaluation control and is **compiled out of v1 clinical patient builds**.
2. **Formative & Summative Usability Plan (v1):**
   - **Formative Study (Q2 2027):** `n = 8` low-vision patients (`4` RP, `4` POAG) + `3` optometrists performing indoor obstacle-course calibration, `TunnelSize` switching, and `TRACKING_PAUSED` recognition.
   - **Summative Human Factors Validation (Q3 2027):** `n = 30` representative users (`15` RP, `15` POAG, stratified across age `18–75`, sex, and `en-IN`/`hi-IN`/`ta-IN`/`mr-IN`) per IEC 62366-1 / FDA Human Factors Guidance (2016), verifying `>= 95%` comprehension of `PERIPHERAL_CUE` vs. `TRACKING_PAUSED` and `0` critical unmitigated use errors.

---

## 8. Mandatory Clinical Disclaimers & `State 3: TRACKING_PAUSED` Specification

### 8.1 Canonical Four-State Machine & Fail-Safe Contract

| State | Canonical Enum | Trigger Condition | Visual Waveguide Output (`Z = 110 cm`) | Audio Output (`API-04`) | Clinical Invariant |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **State 0** | **`CLEAR_PATH`** | `trackingValid === true` AND `0` active hazards (`TTC >= 2.50 s` and `dist >= 65 cm`) | **`0` photons (`#000000`, `ringOpacity = 0`)** | Silent | Sattvic zero-clutter preservation (`> 85%` of walking) |
| **State 1** | **`PERIPHERAL_CUE`** | `r_tunnel < θ_ecc <= 45°` AND (`TTC < 2.50 s` OR `dist < 65 cm`) | `30°` crescent (`0.45 cm` stroke) on `R_ring = 6.40/8.00/9.61 cm`; `#FFB800` Caution (`1.5–2.5 s`) or `#FF5252+#00F0FF` double chevron Urgent (`< 1.5 s` or `< 65 cm`, `<= 1.8 Hz`), `100 ms` fade-in | Azimuth HRTF wood-tap (`440 Hz`) or rapid double-tap (`880 -> 1046 Hz`), `450 ms` cooldown | Never occludes `2.8°` central fovea; max `3` arcs |
| **State 2** | **`HAZARD_ACQUIRED`** | Wearer turns gaze onto active hazard (`θ_ecc <= r_tunnel`) | Inner crescent fades out in **`0.15 s`**; `1:1` world-anchored Electric Cyan (`#00F0FF`, `1.5 cm` stroke) contour locks for **`1.0 s`** | Silent (acknowledges gaze; never re-beeps static hazards) | Static latch (`dist > 250 cm` + `5.0 s`); dynamic hazards (`|v| >= 10 cm/s`) re-arm immediately |
| **State 3** | **`TRACKING_PAUSED`** | `trackingValid === false` OR `NaN`/`Infinity` pose OR `dtSec <= 0` OR depth stall `> 500 ms` | All hazard arcs cleared; **`12 o'clock` Slate-Amber (`#D9A05B`, `35%` alpha) broken-ring glyph** | Descending chime (`330 -> 220 Hz`), **`5.0 s` debounce** | **Eliminates silent false-negative failure (`H1`/`R-01`)**; auto-resumes after `3` consecutive valid frames |

### 8.2 Mandatory Onboarding & Packaging Disclaimer Copy (`F-10`)
Displayed in high-contrast accessible UI AND spoken aloud on first session boot:
> *"PeliPrism AR is a supplemental peripheral awareness aid. Always continue using your white cane, guide dog, or human guide. PeliPrism AR does not detect downward stairs, curbs, drop-offs, or clear glass doors, and must never be used while driving or cycling. If you hear a descending chime or see a broken amber ring at 12 o'clock, tracking is paused—rely solely on your primary mobility aid."*

---

## 9. Multi-Center IRB / IEC Clinical Trial Protocol (v1 Partner Roadmap)

To validate clinical efficacy and real-world mobility safety ahead of CDSCO Class B / FDA Q-Sub / De Novo submissions, PeliPrism AR defines a **prospective, randomized crossover mobility-course study** targeting three premier low-vision research partners:
- **India Co-Lead Sites:** **L V Prasad Eye Institute (LVPEI), Hyderabad** (Institute for Vision Rehabilitation) & **Aravind Eye Care System, Madurai**.
- **US Academic Advisor / Benchmarking Site:** **Schepens Eye Research Institute of Mass Eye and Ear (Harvard Medical School), Boston** (benchmarking directly against Prof. Eli Peli's published peripheral-prism obstacle-course protocols).

| Protocol Element | Specification |
| :--- | :--- |
| **Study Title** | *Safety and Efficacy of Deterministic Optical Vision Multiplexing (`PeliPrism AR`) on Lightweight Consumer Waveguide Eyewear in Retinitis Pigmentosa and Advanced Glaucoma* |
| **Study Design** | Prospective, randomized, two-period crossover (`AB / BA` counterbalanced: **Primary Cane + PeliPrism AR Active** vs. **Primary Cane + Sham/Inactive Glasses**) on a standardized indoor multi-hazard mobility course (overhangs modeled on `cabinet_01`, low obstacles `stool_01`, narrow `78 cm` doorways, and controlled crossing carts `cart_01`), supervised by a Certified O&M Specialist. |
| **Target Sample Size** | **`N = 48` participants** (`24` RP + `24` advanced POAG; powered at `80%`, `α = 0.05` to detect a `>= 35%` reduction in overhead/peripheral collision contacts with `15%` attrition buffer). |
| **Inclusion Criteria** | Age `18–75` (separate IEC pediatric addendum for `12–17` only after adult Phase 1 safety clearance); confirmed RP or POAG with Humphrey/Goldmann central residual field `8°–15°` and BCVA `>= 20/80` in better eye; established primary cane user. |
| **Exclusion Criteria** | Uncontrolled photosensitive epilepsy, severe vestibular disorder, acute ocular surface inflammation, inability to provide informed consent (`E-10`). |
| **Primary Endpoint** | **Overhead & Peripheral Obstacle Contact Rate** (contacts per 100 m traversed, video-scored by masked O&M raters—with zero bystander video outside consenting study staff). |
| **Secondary Endpoints** | (1) Preferred Walking Speed (`PWS`, `cm/s`) preservation (`>= 90%` baseline); (2) Gaze-acquisition reaction time (`ms`); (3) NASA-TLX cognitive workload & RP photophobia visual-analog comfort score; (4) `State 3: TRACKING_PAUSED` recognition accuracy (`>= 95%`). |
| **Safety & Oversight** | Independent **Data & Safety Monitoring Board (DSMB)**; padded soft-foam course obstacles (zero injury risk during bench collisions); mandatory IEC/IRB approval + **CTRI (`ctri.nic.in`)** and **ClinicalTrials.gov** registration before enrolling Subject #1; zero cloud PII (`API-07` anonymized summaries only). |
| **Target Timeline** | **Q1 2027:** Hardware `SPECS 27` bench photometry + IEC/IRB protocol submission → **Q2–Q3 2027:** `N = 48` crossover trial execution → **Q4 2027:** Clinical Evaluation Report (CER) submitted to CDSCO CLA & FDA Q-Sub. |
