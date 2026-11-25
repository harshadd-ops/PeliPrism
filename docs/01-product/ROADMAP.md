# PeliPrism AR — Product, Clinical & Regulatory Roadmap
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [Features](./FEATURES.md) · [Metrics](./METRICS.md) · [Implementation Plan](../00-overview/IMPLEMENTATION_PLAN.md) · [Backlog](../08-project/BACKLOG.md)

---

## 1. Horizon Overview (Hackathon MVP -> 12-Month Clinical & Public Scale)

```mermaid
gantt
    title PeliPrism AR — 12-Month Product, Clinical & Regulatory Roadmap
    dateFormat YYYY-MM-DD
    axisFormat %b %Y

    section MVP (Hackathon 2026)
    Phase 0-1 Env Lock, Core & 24 Vitest       :done, h1, 2026-11-25, 2d
    Phase 2-3 Stand-In, Ring, Audio & SIK Pill :active, h2, 2026-11-27, 4d
    Phase 4 WorldQuery Parity & 6 LEAF Tests   :h3, 2026-12-01, 2d
    Dec 3 Live Project Review & Polish         :milestone, h4, 2026-12-03, 1d
    Video (<3:00), Freeze & Dec 7 Submission   :h5, 2026-12-04, 4d

    section 30/60/90 Days (Hardware Bench)
    30d SPECS 27 DevKit & Live WorldQuery      :d30, 2026-12-10, 28d
    60d Optical Photometry & RP Comfort Bench  :d60, 2027-01-08, 30d
    90d IRB Dossier & IEC 62304 Class B DHF    :d90, 2027-02-07, 30d

    section 6 Months (IRB Clinical Pilot)
    LVPEI + Aravind + Schepens IRB Pilot (n=30):m6a, 2027-03-10, 75d
    F-11 Stationary Indic Voice + 15° Preset   :m6b, 2027-04-01, 45d

    section 12 Months (Regulatory & Scale)
    US FDA Q-Sub (21 CFR 886.5540/886.5900)    :m12a, 2027-06-01, 60d
    India CDSCO Class A/B MDSW Filing          :m12b, 2027-07-01, 75d
    F-12 Drop-Off/Glass Beta & VA/ADIP Pilots  :m12c, 2027-08-15, 95d
```

---

## 2. Phase A — MVP (Hackathon · Nov 25 – Dec 7, 2026)

| Window | Milestone | Concrete Deliverables & Exit Gates | Risk Guardrail |
| :--- | :--- | :--- | :--- |
| **Nov 25–26** | **Phase 0–1: Lock & Core Green** | Lens Studio `5.23.2` pinned; `devpost/design-brief.md` (`status: approved`); hexagonal `Assets/Scripts/Core/` + `Ports/`; **`24/24` Vitest tests PASS** in `< 1 s`; ESLint `no-floating-promises` active. | `R-07`, `R-08` |
| **Nov 27–30** | **Phase 2–3: Stand-In, Ring, Audio & SIK** | 1:1 cm `TunnelCourseStandIn` (`-Z` forward, 4 hazards); `TunnelMaskOverlay`; `HorizonRingRenderer` (`Z = 110 cm`, `6.40/8.00/9.61 cm`, `<= 1.8 Hz`); `/build-sfx` stereo cues; SIK Pill (`Z = 90 cm`, `-11.5°`, `5.5 cm` buttons); minimal `F-10` disclaimer. | `R-03`, `R-04`, `R-05` |
| **Dec 1–2** | **Phase 4–5: WorldQuery Parity & `6/6` LEAF** | `WorldQueryHazardSource` (`F-09`) compiles with Preview fallback; **`6/6` LEAF scenarios PASS** (`DC-1`..`DC-6`) with Red-Green mutation proof; 15s Perfetto trace `< 0.20 ms` Core / `>= 60 FPS`; tag `v0.9-rc1`. | `R-01`, `R-08` |
| **Dec 3** | **Zoom Live Project Review ("Will It Ship?")** | Live walkthrough with Joe Holmes & Darlyze Calixte (`12:00 PM EST`, `https://luma.com/xcbdgdte`); capture top 1–3 surgical polish items. | `R-10` |
| **Dec 4–7** | **Phase 6: Polish, `< 3:00` Video & Submission** | Apply surgical config polish; publish `< 3:00` YouTube demo (`0:00–0:10` Preview cabinet save + uncut `45 s` traversal + `6/6` LEAF proof); regulatory copy audit; tag `v1.0.0` Dec 6; submit Devpost before **Dec 7, 5:00 PM EST (Dec 8, 3:30 AM IST)**. | `R-09`, `R-10` |

---

## 3. Phase B — 30 / 60 / 90 Days Post-Hackathon (Physical `SPECS 27` Bench Validation)

### Day 1–30 (`Dec 10, 2026 – Jan 8, 2027`) — Hardware Depth & Photometry Bring-Up
- **Deliverables:** Deploy unmodified `Assets/Scripts/Core/` (`M-01`) onto physical **`SPECS 27`** dev-kit (`132 g`, `51°` waveguide); validate live 16-ray `WorldQueryHazardSource` (`F-09`) across matte walls, dark wood cabinets, and dynamic pedestrians (`v = 50–120 cm/s`).
- **Exit Gate:** Real-world depth latency `< 33 ms`, `<= 1` false alarm per 10 minutes in indoor hallways, `State 3: TRACKING_PAUSED` fires within `< 500 ms` when cameras are occluded.

### Day 31–60 (`Jan 9 – Feb 7, 2027`) — Ophthalmic Ergonomics & Photophobia Calibration
- **Deliverables:** Measure actual waveguide luminance (`cd/m²`) using a spot photometer across `Dim` (`<= 30 cd/m²`), `Indoor` (`<= 120 cd/m²`), and `Outdoor` (`<= 600 cd/m²`) presets (`OQ-01`); implement `15°` Glaucoma preset (`R_ring = 12.03 cm`); add encrypted on-device `CalibrationProfile` (`E-07`) storage and full spoken + visual `F-10` onboarding.
- **Exit Gate:** Formative usability session (`n = 5` sighted-occluded + `n = 3` O&M specialists under IEC 62366-1) confirming zero photophobic discomfort and `>= 95%` first-attempt pinch accuracy on `5.5 cm` SIK buttons.

### Day 61–90 (`Feb 8 – Mar 9, 2027`) — QMS Foundation & IRB Ethics Submission
- **Deliverables:** Freeze **IEC 62304 Class B** Software Development Plan & traceability matrix, **ISO 14971:2019** Risk Management File (closing `R-01`..`R-06`), and **DPDP Act 2023 / HIPAA** informed consent (`E-10`) + air-gapped Clinic Calibration Companion (`API-05`..`API-08`, GCP `asia-south1` Mumbai opt-in only).
- **Exit Gate:** Formal Institutional Review Board / Institutional Ethics Committee (IEC) approval granted for multi-site mobility pilot.

---

## 4. Phase C — 6 Months (`Mar – Jun 2027` · Clinical IRB Pilot & Indic Voice)

### Multi-Center IRB Mobility Pilot (`n = 30` RP & Advanced POAG Patients)
- **Target Clinical Partners:**
  1. **L V Prasad Eye Institute (LVPEI — Hyderabad, India):** Envision / Vision Rehabilitation Centre (`n = 12` RP & POAG patients; led with `P-03`-profile low-vision optometrists).
  2. **Aravind Eye Care System (Madurai / Chennai, India):** Geriatric POAG & rural/urban low-vision rehab cohort (`n = 10` patients, testing `P-02` Tamil & tremor ergonomics).
  3. **Schepens Eye Research Institute / Mass Eye and Ear (Boston, USA):** Advisory/collaborative validation benchmarking software Vision Multiplexing against traditional `40–57Δ` optical Peli Fresnel prisms (`n = 8` patients).
- **Study Design:** Randomized crossover indoor obstacle course (`white cane alone` vs. `white cane + PeliPrism AR`) measuring **Obstacle Contact Rate (OCR)**, preferred walking speed (`cm/s`), head-scan workload (NASA-TLX), and 14-day home wear-hour retention.
- **Parallel Product Milestone (`F-11`):** Ship opt-in stationary-only (`|v_head| < 10 cm/s`) voice scene readout (`M-03` `/specs-asr` in `en-IN`, `hi-IN`, `ta-IN`, `mr-IN` + `M-02` Gemini Live) with zero coupling to `Core/`.
- **6-Month Exit Gate:** **`>= 50%` reduction in upper/mid-body OCR** (`p < 0.01`), **`0` serious adverse events**, **`>= 3.0 h/day`** median safe wear time, and peer-reviewed manuscript submitted to *Optometry and Vision Science* or *Translational Vision Science & Technology (TVST)*.

---

## 5. Phase D — 12 Months (`Jul – Nov 2027` · Regulatory Clearance, `F-12` & Reimbursement Scale)

| Track | Milestone | Regulatory / Partnership Scope | Measurable 12-Month Outcome |
| :--- | :--- | :--- | :--- |
| **US Regulatory** | **FDA Pre-Submission (Q-Sub) & Listing/Filing** | Submit Q-Sub dossier confirming **Class I 510(k)-exempt (`21 CFR 886.5540` / `886.5900`)** vs. **Class II De Novo / 510(k)** SaMD pathway (explicitly NOT `886.5916`, NOT Cures Act §3060 CDS) under ISO 13485 QMS. | Written FDA classification agreement + commercial registration / filing submitted. |
| **India Regulatory** | **CDSCO MDR 2017 Class A/B MDSW Filing** | File under India **CDSCO Medical Device Software Guidance (`CDSCO/MD/GD/MDSW/01/2026`)**, BIS safety alignment, and ABDM-compatible low-vision clinic consent (`E-10`). | CDSCO MD-14 / MD-15 clinical or manufacturing license cleared for India clinic rollout. |
| **Core R&D (`F-12`)** | **Negative Obstacle & Glass-Edge Fusion Beta** | Floor-plane continuity down-stair/curb drop-off detector (`ΔY < -15 cm`) + monocular RGB glass-edge fusion on physical `SPECS 27`. | `>= 95%` stair drop-off sensitivity at `150 cm` lead distance in LVPEI test course. |
| **Distribution & Reimbursement** | **VA Blind Rehab, ADIP & Optical Retail Scale** | - **India:** **ADIP Scheme** (Ministry of Social Justice & Empowerment) assistive aid empanelment + **Lenskart** optical clinic pilot (`20` flagship stores fitting prescription waveguide inserts) + **BIRAC BIG / MeitY Startup Hub** grants (`₹50 Lakh – ₹1.5 Cr`).<br>- **US:** **US Veterans Affairs (VA) Blind Rehabilitation Centers** (13 centers, zero out-of-pocket for veterans) + **HCPCS `V2600`** low-vision aid billing pilot + **Foundation Fighting Blindness** / **XR Inclusion (XRI)** community rollout. | **`500+`** active clinical/early-access patients across India & US; **`< 15%`** 90-day abandonment; **`₹0`** patient hardware surcharge under ADIP/VA subsidy tracks. |
