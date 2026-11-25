# PeliPrism AR — Clinical, Economic & Human Dignity Impact Plan
> Project: PeliPrism AR · Owner: Clinical & Systems Lead (Senior Ophthalmologist + Healthcare Venture Strategist) · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Vision](../00-overview/VISION.md) · [Personas](../01-product/PERSONAS.md) · [Metrics](../01-product/METRICS.md) · [Business Model](./BUSINESS_MODEL.md)

---

## 1. Theory of Change

`PeliPrism AR` addresses a concrete, measurable clinical gap: **5 million+ people worldwide** (`~1.5M` Retinitis Pigmentosa, `~3.5M` advanced open-angle Glaucoma, including **`450,000+` in India**) retain sharp `20/20`–`20/40` central sight yet lose safe physical mobility due to peripheral tunnel constriction (`6°–15°`), overhead collisions missed by white canes, and `> 45%` abandonment of stigmatizing `$3,500–$5,950` opaque video headsets.

```mermaid
flowchart LR
    IN["Inputs<br/>• Pure TS Core (M-01, <0.20 ms)<br/>• 132 g SPECS 27 Waveguides<br/>• LVPEI / Aravind / Schepens O&M<br/>• ADIP / VA / CSR Subsidies"]
    ACT["Activities<br/>• Calibrate 8°/10°/12° Ring (0.832)<br/>• Pair w/ White Cane (Supplemental)<br/>• Enforce >85% CLEAR_PATH Blank<br/>• Guarantee TRACKING_PAUSED Safety"]
    OUT["Outputs (Year 1–3)<br/>• n=30 IRB Trial Published<br/>• 18,500+ Active Wearers (Yr 3)<br/>• 110+ Optical/Eye Clinics<br/>• Zero Cloud PHI Incidents"]
    OC["Outcomes (Clinical & Economic)<br/>• >= 50% Fewer Obstacle Contacts<br/>• >= 3.0 h/day Safe Wear (>=85% Ret.)<br/>• ~90% Lower TCO vs eSight<br/>• Reduced Geriatric Fall Fractures"]
    IMP["Systemic Impact (5–10 Yr)<br/>• Preserved Employment & Mobility<br/>• Elimination of Assistive Stigma<br/>• Equitable Global South Access<br/>• UN SDG 3, 10 & 11 Progress"]

    IN --> ACT --> OUT --> OC --> IMP
```

---

## 2. Clinical, Economic & Human Dignity Impact Metrics

| Impact Domain | Metric | Baseline (Status Quo Without `PeliPrism AR`) | Target (With `White Cane + PeliPrism AR`, v1) | Measurement Method & Cadence |
| :--- | :--- | :--- | :--- | :--- |
| **Clinical Safety** | **Upper/Mid-Body Obstacle Contact Rate (OCR)** | `4.2 – 6.8` unintended contacts / `100 m` on unfamiliar indoor course (`[S36]`) | **`>= 50%` reduction** (`<= 2.1` contacts / `100 m`, `p < 0.01`) | Blinded video-coded IRB crossover course (LVPEI / Aravind / Schepens) |
| **Clinical Safety** | **Head-Height Overhang Avoidance Recall** | `< 20%` with floor-sweeping white cane alone | **`>= 95%` recall** on solid overhangs `Y ∈ [5, 185] cm` | Standardized `cabinet_01` / branch overhang course + `TelemetryRingBuffer` (`E-08`) |
| **Clinical Safety** | **Fail-Safe Honesty (`TRACKING_PAUSED`)** | Silent dropout in naive blank-HUD prototypes | **`100%` explicit alert** within `< 500 ms` of SLAM/depth fault | Automated LEAF `Scenario 6` + hardware occlusion HIL test |
| **Human Dignity & Adoption** | **90-Day Device Retention / Abandonment** | `> 45%` abandonment on `$3.5k–$5.95k` opaque headsets (`eSight`/`IrisVision`) | **`>= 85%` 90-day retention** (`< 15%` abandonment) & **`>= 3.0 h/day`** safe wear | Opt-in clinic follow-up at Day 30 & Day 90 (`API-07`) |
| **Sensory Comfort** | **Visual Fatigue & Photophobia Score** | Frequent cone bleaching / diplopia on Fresnel prisms & bright HUDs | **`>= 85%` `CLEAR_PATH` blank ratio**; NASA-TLX workload reduction `>= 25%` | Post-session NASA-TLX + RP photophobia visual analog scale (VAS `<= 2/10`) |
| **Economic Equity** | **3-Year Patient Total Cost of Ownership (TCO)** | `₹4.25 Lakh` (`$5,000` `eSight Go`) — unaffordable for `> 95%` of Indian patients | **`₹34,000–₹49,000`** unsubsidized (**`~90%` reduction**); **`< ₹10,000`** under India **ADIP**; **`$0`** under **US VA** | Audited clinic & payer invoice tracking (ADIP, VA, State VR, CSR) |
| **Geriatric Health** | **Prevented Fall-Related Hospitalizations** *(3-Year Model)* | `2.3×` elevated fall/fracture risk in advanced POAG (Ramulu et al., *Ophthalmology*) | Prevent **`250+`** serious fall injuries across `18,500` Year-3 wearers (saving **`₹10+ Cr` / `$10M+`** in fracture care) | Longitudinal 12-month self-reported fall diary in clinic cohorts |

---

## 3. UN Sustainable Development Goals (SDG) Mapping

| UN SDG | Specific UN Target | Direct `PeliPrism AR` Contribution | Concrete Verifiable Indicator (by Year 3) |
| :--- | :--- | :--- | :--- |
| **SDG 3: Good Health & Well-Being** | **Target 3.4 & 3.8** — Reduce morbidity from non-communicable conditions and achieve universal access to essential assistive health technologies. | Prevents facial/cranial trauma from overhead overhangs in RP (`P-01`) and fall-related hip fractures in geriatric POAG (`P-02`), while preserving natural `20/20` central acuity and photophobia safety (`<= 30 cd/m²`, `<= 1.8 Hz`). | **`>= 50%` OCR reduction** in `n = 30` IRB trial; **`18,500+`** active wearers with `0` device-caused serious adverse events. |
| **SDG 10: Reduced Inequalities** | **Target 10.2** — Empower and promote the social, economic, and political inclusion of persons with disabilities regardless of income. | Replaces `$5,000` (`₹4.25 Lakh`) imported medical visors with `132 g` consumer eyewear + deterministic software (`₹0` humanitarian core via ADIP/CSR; `₹499/mo` India B2C; `$0` veteran cost via US VA), eliminating both financial exclusion and public medical-headset stigma. | **`>= 4,500` low-income Indian beneficiaries** served via ADIP / CSR / charity eye hospitals + **`>= 4,000` US VA / State VR / Medicaid EPSDT** wearers. |
| **SDG 11: Sustainable Cities & Communities** | **Target 11.2 & 11.7** — Provide safe, accessible, and inclusive public spaces and urban transit for persons with disabilities and older persons. | Empowers RP and Glaucoma commuters to navigate metro stations, crowded walkways, narrow doorways, and unexpected cross-traffic (`cart_01` dynamic re-arm) hands-free alongside their white cane—without recording or surveilling bystanders (`ADR-0006`). | **`>= 3.0 h/day`** independent urban/indoor active wear hours; **`100%`** zero-bystander-capture privacy compliance. |

---

## 4. IRB Clinical Measurement Plan (v1 Validation Protocol)

> **Ethical & Regulatory Guardrail:** MVP (Hackathon) conducts **zero human-subject clinical trials** (verified deterministically via `24` Vitest + `6` LEAF scenarios in Lens Studio Preview). All patient impact measurements below execute in **v1 (Q2–Q3 2027)** strictly after Institutional Ethics Committee (IEC) / Institutional Review Board (IRB) approval and informed consent (`E-10`).

### Study Design (`PELI-IRB-01` — Prospective Randomized Crossover Mobility Trial)
- **Sites (`n = 30` Total Enrolled):**
  1. **L V Prasad Eye Institute (LVPEI, Hyderabad):** `n = 12` (`8` RP, `4` POAG; English/Telugu/Hindi).
  2. **Aravind Eye Care System (Chennai/Madurai):** `n = 10` (`4` RP, `6` geriatric POAG; Tamil/English, validating `P-02` tremor & tritanopia dual-coding).
  3. **Schepens Eye Research Institute / Mass Eye and Ear (Boston — Advisory/Collaborative Site):** `n = 8` (`5` RP, `3` POAG; benchmarking against passive `40–57Δ` optical Peli Fresnel prisms).
- **Inclusion Criteria:** Confirmed RP or POAG with residual binocular visual field diameter **`6°–15°`** on Humphrey/Goldmann perimetry, central visual acuity `>= 20/60`, ambulatory adult (`18–80` yrs), existing primary mobility aid user (white cane or sighted-guide familiar).
- **Exclusion Criteria:** Photosensitive epilepsy history, severe vestibular disorder, acute ocular inflammation, inability to provide informed consent.
- **Crossover Arms (Randomized `AB` vs. `BA`, 30-min washout):**
  - **Control Arm (`A`):** Primary white cane alone across standardized `100 m` indoor obstacle course (`12` calibrated hazards: `4` head-height overhangs `150–175 cm`, `4` torso/doorway narrows, `2` low floor obstacles `25–40 cm`, `2` controlled rolling-cart crossings at `60 cm/s`).
  - **Intervention Arm (`B`):** Primary white cane **plus `PeliPrism AR` on physical `SPECS 27`** calibrated to participant's perimetry (`8° / 10° / 12° / 15°`, `RING_INSET_RATIO = 0.832`, `FOVEA_EXCLUSION_DEG = 2.8°`).
- **Primary & Secondary Endpoints:**
  - **Primary Endpoint:** **Obstacle Contact Rate (OCR)** per `100 m` walked, scored by two blinded O&M evaluators from overhead course cameras (powered at `80%`, `α = 0.05` to detect `>= 40%` reduction).
  - **Secondary Endpoints:** Preferred Percentage of Walking Speed (`PPWS`), median cue-to-gaze acquisition latency (`< 650 ms` target via anonymized `TelemetryRingBuffer` `E-08`), false-alarm rate (`< 0.10/min`), NASA-TLX cognitive load, RP photophobia VAS, and 14-day home take-home wear hours (`>= 3.0 h/day`).
- **Data Sovereignty & Privacy (`DPDP Act 2023` & `HIPAA`):** Zero outward glasses video recorded; study metrics store only pseudonymized numeric `TelemetrySnapshot` aggregates (`API-07`) in GCP `asia-south1` Mumbai with 1-tap withdrawal and erasure (`API-08`).

---

## 5. Grounded Human Stories (Mike Ross Empathy Anchors)

> *Note: Ananya (`P-01`) and Rameshwar (`P-02`) are evidence-grounded composite personas synthesized from peer-reviewed RP/Glaucoma mobility literature (`[S36]`, Ramulu et al., *Ophthalmology*, Foundation Fighting Blindness & LVPEI low-vision rehabilitation cohorts), explicitly documenting lived reality without fabricating unverified clinical testimonials.*

### Story 1 — `P-01`: Ananya Kulkarni (34, Pune · UX Researcher with `10°` Retinitis Pigmentosa)

- **Before `PeliPrism AR`:** Every morning in her Kothrud apartment, Ananya makes filter coffee without unfolding her white cane indoors. Her `20/25` central sight reads the French-press markings effortlessly—yet when an upper spice-cabinet door (`Y = 158 cm`) is left slightly ajar at `10 o'clock` (`300°`), it vanishes completely into the black periphery outside her `10°` tunnel. Twice a month she walks into work with a bruised temple, smiling past colleagues' awkward questions. On the Pune Metro, she holds her folding cane in her right hand and sweeps her left forearm awkwardly across her forehead like a human bumper, afraid of an unseen trolley entering from `3 o'clock`. When a clinic let her try a `₹4.25 Lakh` (`$5,000`) opaque video headset, she took it off in ten minutes: it made her look like a sci-fi tourist, gave her motion nausea, and blurred the crisp `20/25` natural vision she treasures.
- **With `White Cane + PeliPrism AR` (v1 Vision):** Ananya slips on **`132 g` see-through `SPECS 27`** that look indistinguishable from her regular prescription frames. Walking down her hallway, the lenses emit **zero pixels**—her natural sight is untouched and her photophobic cones stay calm (`<= 30 cd/m²` dim cap). As she steps toward her coffee mug, a soft `#FFB800` amber `30°` crescent fades in smoothly over `100 ms` at `10 o'clock` (`R = 8.00 cm`) paired with a gentle left-ear wood-tap (`440 Hz`). She glances left, the crescent disappears in `0.15 s`, a crisp `#00F0FF` cyan edge confirms the open cabinet door for `1.0 s`, and she closes it without breaking stride. At the metro station, when a luggage cart cuts in from `3 o'clock` (`65 cm/s`), a calm `1.8 Hz` coral-cyan double-chevron and right-ear double-tap halt her a full second early. She pays **`₹499/mo`** on UPI AutoPay—less than two coffee outings—and walks into client meetings with zero bruises and zero stigma.

### Story 2 — `P-02`: Rameshwar Iyer (67, Chennai · Retired Banker with `12°` Advanced Glaucoma)

- **Before `PeliPrism AR`:** After 35 years running a public-sector bank branch in Mylapore, Rameshwar loves his independence—visiting the neighborhood temple trust and playing with his six-year-old grandson. But advanced Primary Open-Angle Glaucoma narrowed his field to an asymmetric `12°` tunnel with acquired blue-yellow colorblindness (tritanopia), while mild hand tremor makes phone apps frustrating. Last winter, he tripped over his grandson's low `32 cm` wooden stool sitting at `5 o'clock` in his own living room; though he avoided a hip fracture by inches, the scare shrank his world. He began inching along walls with his eyes glued to the floor—suffering chronic neck pain and asking his wife to escort him to routine errands. Imported `$4,000` low-vision visors were unthinkable on a government pension.
- **With `White Cane + PeliPrism AR` (v1 Vision):** Fitted by his low-vision optometrist at **Aravind Eye Care** (`P-03`) under an **India ADIP / CSR subsidy** (bringing his eyewear out-of-pocket below `₹10,000` and his clinical core to `₹0–₹149/mo`), Rameshwar's `SPECS 27` are calibrated to his **`12°` preset (`R = 9.61 cm`)**. As he walks across his living room, a calm `5 o'clock` single amber crescent and `440 Hz` right-ear tap warn him `2.1 seconds` before his grandson's stool—instantly readable despite his tritanopia and age-related high-frequency hearing loss because geometry, contrast, and mid-frequency audio all speak together. When stepping into a dimly lit temple corridor, one forgiving single-hand pinch on the **`5.5 cm` (`3.5°`)** button below eye level adjusts his ring without tremor frustration, and when tracking briefly pauses in a pitch-dark stairwell, the unmistakable `12 o'clock` broken ring and descending chime tell him immediately to lean solely on his wooden cane and handrail. He keeps walking independently—with dignity intact.
