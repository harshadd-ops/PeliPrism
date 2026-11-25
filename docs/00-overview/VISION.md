# PeliPrism AR — Vision, Mission & Clinical Impact Thesis
> Project: PeliPrism AR · Owner: Clinical & Systems Lead (Healthcare Venture Strategist + Senior Ophthalmologist) · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](./PROJECT_BRIEF.md) · [Pitch](./PITCH.md) · [Hackathon Plan](./HACKATHON_PLAN.md) · [Roadmap](../01-product/ROADMAP.md) · [Business Model](../07-business/BUSINESS_MODEL.md) · [Impact](../07-business/IMPACT.md)

---

## 1. Vision & Mission

### Vision (10-Year Civilizational Horizon)
**A world where no person with tunnel vision ever trades their natural central sight—or their public dignity—to walk safely through an unpredictable physical world.** Every lightweight pair of see-through prescription smart glasses carries an invisible, deterministic optical peripheral shield that stays completely silent when the path is clear and illuminates off-axis hazards only at the exact second they threaten collision.

### Mission (Actionable Charter)
Translate Prof. Eli Peli's peer-reviewed Harvard Schepens **Vision Multiplexing** optics into a pure, `< 0.20 ms`, zero-cloud-PHI deterministic spatial layer (`M-01`) on **132-gram consumer waveguide glasses (`SPECS 27`)**, compressing closing `10°–45°` blind-zone hazards (`TTC < 2.5 s` or proximity `< 65 cm`) onto a non-intrusive luminous crescent inside the remaining `8°–12°` visual tunnel of **5 million+ Retinitis Pigmentosa (RP) and advanced Glaucoma (POAG)** patients worldwide—at **~90% lower hardware cost** than legacy `$3,500–$5,950` (`₹3–5 Lakh`) opaque medical headsets.

### Scope Discipline: MVP (Hackathon) vs. v1 (Production Clinical Path)

| Dimension | MVP (Hackathon · Nov 25 – Dec 7, 2026) | v1 (Production Clinical Path · Q1–Q4 2027) |
| :--- | :--- | :--- |
| **Classification & Positioning** | Non-diagnostic **Assistive Spatial Orientation & Mobility Aid Research Prototype**. Strictly supplemental to a white cane, guide dog, or human guide. Zero clinical efficacy claims, zero cloud PHI. | Regulated low-vision electronic/optical vision aid pursuing **US FDA Class I 510(k)-exempt (`21 CFR 886.5540` / `886.5900`)** vs. **Class II De Novo / 510(k) SaMD** (confirmed via FDA Q-Sub; explicitly **NOT** `886.5916` and **NOT** Cures Act § 3060 CDS) + **India CDSCO MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`)**. |
| **Execution Substrate** | Lens Studio `5.23.2` Interactive Preview (`TunnelCourseStandIn` + `TunnelMaskOverlay`) + `/specs-world-query` hardware parity adapter (`F-09`). | Physical **`SPECS 27`** (`132 g`, `51°` waveguide) with calibrated spot-photometry luminance caps, `F-11` optional stationary Indic voice (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`), and `F-12` down-stair/glass fusion beta. |
| **Verification Standard** | **`24/24` Vitest** deterministic unit/property proofs + **`6/6` strictly awaited LEAF scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`) + Perfetto `< 0.20 ms/frame` Core CPU. | **IEC 62304 Class B** DHF, **ISO 14971:2019** risk file, **IEC 62366-1** usability study, and **`n = 30` multi-center IRB mobility trial** (LVPEI Hyderabad, Aravind Eye Care, Harvard Schepens). |

---

## 2. North-Star Metrics

`PeliPrism AR` rejects engagement-maximizing "screen time" metrics. Because additive photons inside a constricted `8°–12°` visual tunnel are a scarce physiological resource, success is measured by **collisions prevented** and **quiet, sustained daily wear** while keeping the waveguide **blank `> 85%` of the time**.

1. **Clinical North-Star Metric #1 (v1 Pilot & Production): Obstacle Contact Rate (OCR) Reduction (%)**
   - **Definition:** Percentage reduction in unintended head-height, torso, and mid-shin obstacle contacts per `100 meters` walked on a standardized mobility course comparing `White Cane + PeliPrism AR` against `White Cane Alone`.
   - **Target:** **`>= 50%` reduction** (`p < 0.01`) in the `n = 30` LVPEI / Aravind / Schepens IRB crossover study.
2. **Adoption North-Star Metric #2 (v1 Production): Safe Daily Active Wear Hours (`h/day`)**
   - **Definition:** Median daily hours an enrolled RP/POAG wearer keeps `PeliPrism AR` actively armed during indoor/outdoor ambulation with **`0` serious adverse events** and **`< 1` false alarm per 10 minutes** of parallel-wall hallway walking.
   - **Target:** **`>= 3.0 h/day`** and **`>= 85%` 90-day retention** (`< 15%` abandonment vs. `> 45%` historical abandonment on `$5,000` opaque video headsets).
3. **MVP North-Star Metric (Hackathon · Dec 7, 2026): Deterministic Clinical Verification Integrity**
   - **Definition:** `24/24` Vitest + `6/6` strictly awaited LEAF PASS, `< 0.20 ms/frame` `PeliPrismEngine.step()` (`M-01`), `0` pixels rendered in `CLEAR_PATH` parallel corridors, and `100%` immediate transition to `TRACKING_PAUSED` on SLAM/depth/NaN fault (`R-01`).

---

## 3. 1-Year, 5-Year & 10-Year Picture (First-Principles Deletion Horizon)

Following Elon Musk's first-principles deletion law, `PeliPrism AR` deletes custom `$4,500` medical visor hardware, deletes opaque camera-OLED video pass-through, deletes diplopia-inducing stick-on Fresnel prisms, and deletes cloud-VLM hallucination latency—reducing the entire field-expander to **`< 1,000` lines of deterministic TypeScript** running on off-the-shelf consumer waveguides.

```mermaid
flowchart LR
    Y0["MVP (Dec 2026)<br/>Lens Studio 5.23.2 Preview<br/>24 Vitest + 6 LEAF<br/>Zero-PHI Pure TS Core (M-01)"]
    Y1["Year 1 (2027)<br/>SPECS 27 Clinical Pilot (n=30)<br/>LVPEI · Aravind · Schepens<br/>FDA Q-Sub & CDSCO Filing<br/>500–1,000 Early Wearers"]
    Y5["Year 5 (2031)<br/>Cross-XR SpatialHazardSDK<br/>SPECS + Android XR + Lenskart<br/>VA · State VR · MA · ADIP<br/>50,000+ RP / POAG / Hemianopsia"]
    Y10["Year 10 (2036)<br/>Universal Invisible Safety Layer<br/>Embedded in Rx Smart Eyewear<br/>500,000+ Low-Vision & Geriatric<br/>Zero Stigma · < ₹150/mo Marginal"]

    Y0 --> Y1 --> Y5 --> Y10
```

### Year 1 (2027) — Clinical Proof, Regulatory Clarity & First 500–1,000 Patients
- **Hardware Parity & Photometry:** Port unmodified hexagonal `Assets/Scripts/Core/` (`M-01`) onto commercial **`SPECS 27`** (`132 g`, `51°` waveguide), calibrating spot-photometer luminance (`Dim <= 30 cd/m²`, `Indoor <= 120 cd/m²`, `Outdoor <= 600 cd/m²`) and validating 16-ray `/specs-world-query` (`F-09`).
- **Clinical Evidence:** Complete `n = 30` randomized crossover IRB mobility trial across **L V Prasad Eye Institute (LVPEI, Hyderabad)**, **Aravind Eye Care System (Chennai/Madurai)**, and **Schepens Eye Research Institute (Boston)**, proving `>= 50%` OCR reduction and publishing in *Optometry and Vision Science* / *TVST*.
- **Regulatory & Reimbursement Foundation:** Obtain written **US FDA Q-Sub** classification under `21 CFR 886.5540` / `886.5900` (not `886.5916`, not Cures Act § 3060 CDS) and file **India CDSCO MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`)** under ISO 13485 / IEC 62304 Class B QMS.
- **Commercial Beachhead:** Enroll **500–1,000 active patients** via LVPEI/Aravind low-vision clinics, **US VA Blind Rehabilitation Services** pilot sites, **State Vocational Rehabilitation (VR)** offices, and **Foundation Fighting Blindness** early-access cohorts.

### Year 5 (2031) — Multi-Platform Spatial Safety Standard & 50,000+ Daily Wearers
- **Cross-Platform `SpatialHazardSDK`:** Because `Assets/Scripts/Core/` has zero Lens Studio globals (`ADR-0002`), the identical deterministic kinematic core ships across **Snap OS (`SPECS`)**, **Android XR waveguides**, and **Indian Rx smart eyewear** (`Lenskart` / `Jio Tesseract` optical retail partners).
- **Indication Expansion:** Expand from concentric tunnel vision (RP & advanced POAG) to **post-stroke homonymous hemianopsia** (`1.5M+` stroke survivors with left/right half-field loss), **choroideremia**, **Usher syndrome** (paired with directional haptic temple cues), and **F-12** negative-obstacle (down-stairs/curbs) + clear-glass edge fusion.
- **Institutional Scale:** Empaneled across **13 US VA Blind Rehabilitation Centers**, **35+ State VR agencies**, **Medicare Advantage supplemental vision plans**, **Medicaid EPSDT** (pediatric/young-adult RP `< 21`), **India's ADIP Scheme (ALIMCO)**, and **200+ Lenskart / tertiary eye hospital clinics**—serving **50,000+ active wearers** at **`88%+` software gross margin**.

### Year 10 (2036) — Ambient Peripheral Intelligence for 500,000+ People Worldwide
- **Category Dissolution:** Just as Apple turned consumer AirPods Pro into an FDA-authorized clinical hearing aid—eliminating the stigma of `$4,000` beige hearing aids—`PeliPrism AR` turns ordinary `100 g` prescription waveguide eyeglasses into a clinical peripheral-field prosthetic.
- **Geriatric Fall-Prevention Horizon:** Extend the quiet peripheral hazard layer to **high-fall-risk older adults** with moderate glaucoma, diabetic retinopathy, or age-related peripheral narrowing (`500,000+` wearers globally), preventing tens of thousands of hip-fracture hospitalizations annually while maintaining `₹0` cloud video surveillance.

---

## 4. Clinical & Sattvic Design Principles

Every architectural decision in `PeliPrism AR` (`ADR-0001`..`ADR-0006`) is governed by seven non-negotiable clinical and *Sattvic* principles:

1. **Sattvic Restraint — "When to Show Nothing" (`> 85%` Blank):** On additive waveguides, pure black (`#000000`) emits zero photons. During safe walking along parallel walls (`|X| > 45 cm`), `State 0: CLEAR_PATH` draws **exactly `0` pixels**. We never punish a patient's remaining retina with persistent HUD chrome, status bars, or LiDAR point clouds.
2. **Foveal Sanctity & Mathematical Scotoma Margin (`ADR-0004`):** Central reading acuity (`20/20` to `20/40`) is sacred. Every cue sits outside `FOVEA_EXCLUSION_DEG = 2.8°` (`R >= 5.38 cm` at `Z = 110 cm`) and inside the patient's healthy perimacular edge via `RING_INSET_RATIO = 0.832` (`R_ring = 6.40 / 8.00 / 9.61 cm` for `8° / 10° / 12°` tunnels)—never bleeding into the fovea and never falling invisibly into the blind scotoma.
3. **Deterministic Clinical Core — Zero Hallucination in Safety Loops (`ADR-0001`):** `M-01` (`PeliPrismEngine`) computes 2D XZ Minkowski swept-AABB `TTC`, vertical body clearance (`Y ∈ [5, 185] cm`), and `PROXIMITY_FLOOR_CM = 65 cm` in `< 0.20 ms` with `0` heap allocations and `0` LLM calls. Probabilistic AI (`M-02` Gemini Live) is strictly deferred to v1 stationary-only (`v_head < 10 cm/s`) sign reading (`F-11`) and permanently prohibited from driving collision alerts.
4. **Fail-Safe Honesty (`State 3: TRACKING_PAUSED`, `R-01`):** Because `CLEAR_PATH` intentionally renders `0` pixels, silent SLAM or depth loss would look indistinguishable from a safe hallway—a catastrophic false negative. Any `!trackingValid`, depth timeout, or `NaN` pose immediately renders an unmistakable `12 o'clock` Slate-Amber (`#D9A05B`) broken-ring glyph and plays a descending audio chime (`330 -> 220 Hz`).
5. **Photophobia, Seizure & Colorblind Protection (`R-03`, `R-06`, `P-02`):** RP patients suffer severe cone bleaching from sudden white/blue glare, and late POAG patients frequently develop acquired tritanopia. We enforce `100 ms` cubic fade-in ramps (zero 1-frame flash), hard urgent pulse cap `<= 1.8 Hz` (below WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 `3 Hz` seizure threshold), luminance gain caps (`Dim <= 30 cd/m²`, `Indoor <= 120 cd/m²`, `Outdoor <= 600 cd/m²`), zero `#FFFFFF` fills, and triple redundancy across **color (`#FFB800` / `#FF5252+#00F0FF`)**, **shape (single arc vs. double chevron vs. broken ring)**, and **mid-frequency stereo audio (`440 Hz` / `880->1046 Hz` / `330->220 Hz`)**.
6. **Lakshmana Rekha — Zero Bystander Surveillance (`ADR-0006`):** Outward glasses cameras carry acute social and constitutional privacy risk (*K.S. Puttaswamy*, India DPDP Act 2023, EU AI Act Art. 5, Snap `preview-limits.md`). `PeliPrism AR` consumes strictly geometric 3D bounding boxes / depth hit coordinates locally in RAM—**zero RGB frame uploads, zero face recognition, zero bystander recording**.
7. **Clinical Humility — Strictly Supplemental to Primary Mobility Aids (`R-02`, `R-09`):** `PeliPrism AR` **never** claims to replace a white cane, guide dog, or O&M specialist. White canes sweep the ground and detect drop-offs; `PeliPrism AR` protects the head-height and mid-body blind periphery (`5–185 cm`) that canes miss.

---

## 5. Why Now (Four Converging 2026–2027 Inflections)

| Inflection Driver | Concrete 2026–2027 Evidence & Source | Why This Was Impossible 3 Years Ago |
| :--- | :--- | :--- |
| **1. Lightweight Consumer Waveguides (`132 g`)** | Snap Inc. / Specs Inc. unveiled **`SPECS 27`** on September 16, 2026 (`132 g` Narrow / `136 g` Wide TR90 frames, `51°` additive optical waveguide, 6× MEMS mics, stereo temple audio, shipping commercially in 2027) `[S18]`. | Prior AR devices were either `> 400 g` opaque pass-through headsets (`eSight Go`, `IrisVision`, Apple Vision Pro) that destroyed `20/20` natural central acuity or `600 g` industrial HoloLens rigs unsuitable for daily RP wear. |
| **2. The `3.7×` Protective Radar Inversion** | While sighted developers view SPECS' `37°×32°` Preview (`51°` hardware) FOV as narrow `[S9, S16]`, for an RP patient with a `10°` biological tunnel, SPECS' outward depth envelope is a **`3.7×` wider protective radar shield** (`5.1×` on `51°` hardware). | Only see-through waveguides positioned `2 cm` in front of the eyes allow continuous head-pose-coupled peripheral multiplexing while keeping both hands free for a cane, grocery bag, or handrail. |
| **3. Peer-Reviewed Optics Ready for Pure-Software Synthesis** | Prof. Eli Peli's Harvard Schepens **Vision Multiplexing** research (`Optometry and Vision Science`, PubMed `11562272` `[S36]`) proved that RP patients with `< 10°` fields adopt head-centric scanning and benefit from peripheral-to-central multiplexing—but passive Fresnel prisms caused persistent diplopia and could not suppress static parallel walls. | Real-time 6DoF head velocity (`v_head`) + depth raycasting (`/specs-world-query`) now allow software-only **closing-velocity `TTC` filtering** and **gaze-acquisition auto-dismissal**, eliminating Fresnel diplopia and static-wall noise in `< 0.20 ms/frame`. |
| **4. Deterministic Agentic Verification + India Optical & Assistive Rails** | Lens Studio `5.23.2` + **Snap CLAD (`ls-clad`)** + **LEAF (`Leaf.lspkg`)** + **Vitest `5.1.2`** enable deterministic verification without waiting for hardware `[S12, S15]`. Concurrently, India's **ADIP Scheme**, **LVPEI / Aravind** tertiary networks, **Lenskart's 2,000+ optical clinics**, and **ABDM / Bhashini** `[S35]` create an immediate clinical and subsidized distribution backbone for `450,000+` Indian patients. | Previously, clinical XR prototypes required multi-year `$2M+` custom optics R&D before verifying core usability, and lacked affordable consumer distribution channels in India and emerging markets. |

---

## 6. Impact Thesis

Over **5 million people globally** (`~1.5M` Retinitis Pigmentosa, `~3.5M` advanced open-angle Glaucoma, including **`450,000+` patients in India**) live inside a cruel paradox: they retain crisp `20/20`–`20/40` central vision, yet suffer frequent head trauma from overhead cabinets, tree branches, and cross-traffic, plus devastating geriatric hip fractures from unseen low stools and doorway jambs (`[S36]`, Ramulu et al., *Ophthalmology*).

- **The Economic & Reimbursement Reality:** Existing `$3,500–$5,950` (`₹3–5 Lakh`) medical headsets fail both clinically (opaque video ruins central vision) and financially. In the United States, **traditional Medicare Part B explicitly excludes eyeglasses and low-vision refractive aids under Social Security Act § 1862(a)(7)** (`42 U.S.C. § 1395y(a)(7)`), leaving seniors stranded out-of-pocket. In India, `> 95%` of RP/POAG households cannot spend `₹4.25 Lakh` on an imported visor.
- **Our Structural Unlock:** By replacing `$5,000` proprietary medical hardware with a **deterministic software subscription (`₹499/mo` India B2C / `$19/mo` US B2C, `₹0–₹149/mo` subsidized clinical core)** on **`~$400` (`₹34,000`) consumer `SPECS 27` eyewear**, `PeliPrism AR` drops 3-year total cost of ownership by **~90%** and unlocks real, non-excluded institutional payers:
  - **United States:** **US VA Blind Rehabilitation Services** (zero out-of-pocket for veterans across 13 Blind Rehab Centers), **State Vocational Rehabilitation (VR)** agencies (funding workplace mobility tech under WIOA Title IV), **Medicare Advantage (Part C) supplemental vision benefits**, and **Medicaid EPSDT** (covering pediatric and young-adult RP patients under age 21).
  - **India:** **ADIP Scheme** (Ministry of Social Justice & Empowerment / ALIMCO assistive-aid subsidy), **LVPEI & Aravind Eye Care** institutional low-vision programs, **Lenskart** Rx-waveguide optical bundles, and **Corporate CSR (Companies Act § 135)** eye-health grants.
- **The Human Dignity Payoff:** Every time `PeliPrism AR` quietly lights a `30°` amber crescent at `10 o'clock` two seconds before Ananya (`P-01`) strikes an open kitchen cabinet—and vanishes completely the instant she glances left—it returns something no flat smartphone app can offer: **calm, unassisted physical confidence in everyday life**.
