# PeliPrism AR — Business Model, Pricing & Reimbursement Strategy
> Project: PeliPrism AR · Owner: Healthcare Venture Strategist & Clinical Systems Lead · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [GTM](./GTM.md) · [Financials](./FINANCIALS.md) · [Impact](./IMPACT.md) · [Competitive Analysis](../01-product/COMPETITIVE_ANALYSIS.md) · [Cost](../05-ops/COST.md)

---

## 1. Strategic Commercial Thesis (MVP vs. v1 Production)

- **MVP (Hackathon · Nov 25 – Dec 7, 2026):** `₹0` open research prototype running 100% deterministically on-device in Lens Studio `5.23.2` Preview (`M-01`, `₹0/month` cloud cost). Zero commercial claims, zero diagnostic claims, strictly supplemental to a white cane or guide dog.
- **v1 (Production Clinical Path · 2027+):** Software-only **`88%+` gross margin** assistive spatial mobility platform on off-the-shelf **`132 g` consumer waveguides (`SPECS 27`, `~$400` / `₹34,000`)**—replacing `$3,500–$5,950` (`₹3–5 Lakh`) single-purpose opaque medical headsets (`eSight Go`, `IrisVision Inspire`) with a **`₹499/mo` (`$19/mo`) B2C SaaS + B2B Optical Clinic + Institutional Payer** engine, after completing **US FDA Q-Sub (`21 CFR 886.5540` / `886.5900`, NOT `886.5916`, NOT Cures Act § 3060 CDS)** and **India CDSCO MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`)**.

> **Currency Reference:** `$1.00 USD = ₹85.00 INR` (Nov 2026 billing reference).

---

## 2. Lean Canvas

| Block | Concrete Specification |
| :--- | :--- |
| **1. Problem** | `5M+` global (`1.5M` RP, `3.5M` advanced POAG; `450k+` India) patients have crisp `20/20`–`20/40` center sight inside a `6°–15°` tunnel but suffer head-height collisions (cabinets, branches) missed by white canes and fall-fractures over low obstacles. Existing `$3.5k–$5.95k` medical headsets destroy natural central vision via opaque OLED pass-through and suffer `> 45%` abandonment. |
| **2. Customer Segments** | **(a) B2C Wearers:** Working-age RP professionals (`P-01` Ananya) & active geriatric POAG wearers (`P-02` Rameshwar) + family caregivers.<br>**(b) B2B Prescribers & Retailers:** Low-vision optometry clinics (`P-03` Dr. Meera at LVPEI / Aravind / US academic eye centers) & Rx optical chains (`Lenskart`).<br>**(c) Institutional Payers:** US VA Blind Rehabilitation Services, State Vocational Rehab (VR), Medicare Advantage supplemental vision, Medicaid EPSDT, India ADIP Scheme (ALIMCO), and Corporate CSR (Companies Act § 135). |
| **3. Unique Value Proposition** | **"Restore the edge of sight without blinding the center."** Software-only Vision Multiplexing on `132 g` see-through waveguides: `0` pixels in clear hallways (`CLEAR_PATH`), `< 0.20 ms` deterministic closing-`TTC` crescents (`RING_INSET_RATIO = 0.832`), explicit `TRACKING_PAUSED` fail-safe, `0` cloud PHI, at **~90% lower TCO** than `$5,000` medical headsets. |
| **4. Solution** | Hexagonal on-device TypeScript engine (`M-01`) delivering `F-01`..`F-10` (MVP/v1 Core), optional `F-11` stationary multilingual voice (`M-02`/`M-03`, `v_head < 10 cm/s`), `API-05`..`API-08` opt-in Clinic Calibration Companion, and `F-12` drop-off/glass fusion (v1/v2). |
| **5. Channels** | Tertiary low-vision rehab clinics (LVPEI, Aravind, Schepens), patient advocacy (Foundation Fighting Blindness, XR Inclusion XRI), optical retail fitting counters (`Lenskart`), Snap `SPECS` Store / Enterprise Healthcare, and government assistive registries (US VA, State VR, India ADIP / GeM). |
| **6. Revenue Streams** | **(1) B2C Subscription:** `₹499/mo` India / `$19/mo` US (plus `₹0–₹149/mo` subsidized ADIP/charity core tier).<br>**(2) B2B Clinic SaaS:** `₹12,000/mo` India / `$299/mo` US per clinic (`25` patient seats + calibration portal).<br>**(3) Institutional Contracts:** `$180/yr` US VA / State VR / MA / EPSDT seat; `₹3,000/yr` India ADIP / CSR bulk seat.<br>**(4) Hardware-Bundle Referral:** `8%–12%` optical-chain fitting rev-share on Rx `SPECS 27` inserts. |
| **7. Cost Structure** | Pure on-device `M-01` core costs **`₹0/patient/mo`** in cloud infra. Optional GCP `asia-south1` clinic companion + opt-in `M-02` voice costs `₹4.02/MAU/mo` at 10k MAU (`₹1.12/MAU/mo` at 1M MAU per `COST.md`). Primary OpEx: clinical/spatial R&D, ISO 13485 / FDA Q-Sub / CDSCO regulatory, and LVPEI/Aravind IRB validation. |
| **8. Key Metrics** | Clinical North Star: **`>= 50%` Obstacle Contact Rate reduction**; Retention North Star: **`>= 3.0 h/day`** safe wear & **`>= 85%` 90-day retention**; Unit Economics: **`>= 88%` software gross margin**, **`> 6×` LTV:CAC**, **`< 5 mo` payback**. |
| **9. Unfair Advantage (Moat)** | Peer-reviewed Schepens optical restraint (`RING_INSET_RATIO = 0.832`, `FOVEA_EXCLUSION_DEG = 2.8°`, `<= 1.8 Hz` seizure cap, `TRACKING_PAUSED`), zero-LLM `< 0.20 ms` deterministic core portable across Snap OS + Android XR, clinical IRB + FDA/CDSCO DHF moat, and incumbent Innovator's Dilemma (`eSight` cannot cannibalize `$5,950` hardware). |

---

## 3. Customer Segments & Value Proposition Mapping

| Segment | Economic Buyer | End User | Primary Pain Solved | Willingness to Pay (WTP) & Funding Source |
| :--- | :--- | :--- | :--- | :--- |
| **S-1: Working-Age RP Professionals (`P-01`)** | Self / Employer ADA / State VR | RP patient (`8°–12°` tunnel, `20/25` center) | Overhead collisions, commuting anxiety, public stigma of `$5k` headsets | **`₹499/mo`** India / **`$19/mo`** US; workplace accommodation via **US State VR** or employer DEI/ADA budgets |
| **S-2: Geriatric POAG Seniors (`P-02`)** | Adult children / VA / MA Supplemental / ADIP | Advanced Glaucoma patient (`12°–15°` tunnel, fall risk) | Hip-fracture falls over stools/doorways (`₹3–8 Lakh` / `$40k` fracture surgery cost) | Family pays **`₹499/mo`** (`$19/mo`) or `₹0` patient out-of-pocket via **US VA**, **MA supplemental vision**, or **India ADIP** |
| **S-3: Low-Vision Clinics & Optical Chains (`P-03`)** | Hospital Director / Lenskart Clinical Head | Low-vision optometrist & O&M specialist | `> 45%` abandonment of Fresnel prisms & `$5k` visors; lack of calibrated AR tool | **`₹12,000/mo`** India / **`$299/mo`** US per clinic (offsets 10× higher clinic counseling friction + drives Rx eyewear sales) |
| **S-4: Institutional Payers & CSR** | VA Prosthetics / State VR / ALIMCO / Corporate CSR Board | Low-income RP/POAG & veteran cohorts | High DME spend (`$4,500–$5,950` per veteran on eSight/OrCam) or mandated CSR disability inclusion | **`$180/yr`** US VA/VR seat (saves **`>$4,000/veteran`** vs. eSight); **`₹3,000/yr`** India ADIP/CSR seat |

---

## 4. Revenue Streams & Tiered Pricing Architecture (₹ & $)

> **Pricing Reconciliation Note:** Aligns `COST.md` (`₹0` core / `₹149/mo` subsidized clinic add-on) with commercial B2C SaaS (`₹499/mo` India / `$19/mo` US) via explicit humanitarian vs. commercial tiers.

| Tier / Stream | Target Segment | India Price (INR) | US / Global Price (USD) | Included Capabilities | Expected Gross Margin |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **1. Humanitarian / Subsidized Core** | Low-income RPwD cardholders, IRB pilot cohorts, charity eye hospitals (`Aravind`/`LVPEI` free wards) | **`₹0 / mo`** (Core `M-01`)<br>*`₹149 / mo` optional clinic-sync add-on* | **`$0 / mo`** (IRB / XRI scholarship) | Full deterministic `M-01` peripheral hazard shield (`F-01`..`F-10`), `8°/10°/12°` presets, `TRACKING_PAUSED`, offline 100% | `98%` *(funded by CSR/ADIP/grants)* |
| **2. B2C Consumer Pro** | Direct-to-patient RP & POAG wearers (`P-01`, `P-02`) | **`₹499 / mo`**<br>*(`₹4,990 / yr` — 2 mo free)* | **`$19 / mo`**<br>*(`$190 / yr` — 2 mo free)* | Everything in Core + encrypted multi-lighting profiles (`E-07`), family `Tunnel Mask` empathy demo, `15°` preset, optional stationary `F-11` voice (`M-02`/`M-03`, `30 q/day`), `F-12` drop-off updates | **`91% – 92%`** |
| **3. B2B Optical & Eye Clinic License** | Tertiary eye hospitals (`LVPEI`, `Aravind`), US academic low-vision clinics, `Lenskart` flagship hubs | **`₹12,000 / mo / clinic`**<br>*(`₹1.20 Lakh / yr`, incl. 25 seats; `₹300/extra seat`)* | **`$299 / mo / clinic`**<br>*(`$2,990 / yr`, incl. 25 seats; `$12/extra seat`)* | Air-gapped / GCP `asia-south1` Clinic Calibration Portal (`API-05`..`API-08`), clinician-prescribed `6°–15°` profiles, anonymized IRB mobility telemetry, O&M onboarding kit | **`90%`** |
| **4. Institutional & Government Contracts** | US VA Blind Rehab, State VR, Medicare Advantage Supplemental, Medicaid EPSDT, India ADIP / CSR | **`₹3,000 / patient / yr`** *(bulk `>= 100` seats)* | **`$180 / patient / yr`** *(bulk `>= 50` seats)* | Full Clinical Pro software + ISO 13485 vigilance SLA + multi-year device fleet management + institutional compliance reporting | **`90%`** |
| **5. Optical Retail Referral / Rx Bundle** | `Lenskart`, `EssilorLuxottica` / independent opticians selling `SPECS 27` + Rx inserts | **`₹2,500 – ₹3,500`** one-time referral/fitting fee per bundled pair | **`$35 – $50`** one-time referral/fitting fee | Co-marketed "Vision-Ready `SPECS 27`" prescription waveguide bundle | **`95%`** |

---

## 5. Reimbursement Realism & Fintech / Affordability Hooks

### 5.1 United States Payer Reality (Zero False Medicare Part B Claims)
- **Statutory Exclusion Acknowledged Explicitly:** Traditional **US Fee-for-Service Medicare Part B** legally excludes eyeglasses and routine refractive/low-vision optical aids under **Social Security Act § 1862(a)(7)** (`42 U.S.C. § 1395y(a)(7)`). Startups that pitch "easy Medicare Part B reimbursement" lose immediate credibility with healthcare VCs and clinicians.
- **Four Real, Non-Excluded US Payer Pathways:**
  1. **US Department of Veterans Affairs (VA) Blind Rehabilitation Services:** Operates **13 inpatient Blind Rehabilitation Centers (BRCs)** and **50+ outpatient VIST/BROS clinics** under federal prosthetic authority (outside Medicare). The VA routinely purchases `$3,500–$5,950` `eSight` / `OrCam` devices at **`$0` veteran out-of-pocket**—making a **`$580` Year-1 `SPECS 27` + PeliPrism bundle** a **90% federal cost reduction** via VA FSS / Direct Prosthetics procurement.
  2. **State Vocational Rehabilitation (VR) Agencies (WIOA Title IV / RSA):** All 50 US states fund assistive mobility technology for working-age legally blind adults (`<= 20°` visual field—which includes `100%` of `<= 15°` RP/POAG patients!) to obtain or retain employment (e.g., `P-01` persona).
  3. **Medicare Advantage (Part C) Supplemental Vision & SSBCI Benefits:** Private MA plans (`> 54%` of Medicare beneficiaries) have flexibility to cover assistive eyewear allowances (`$300–$1,000/yr`) and Special Supplemental Benefits for the Chronically Ill (SSBCI) specifically to prevent `$40,000+` geriatric hip-fracture hospitalizations.
  4. **Medicaid EPSDT (Early and Periodic Screening, Diagnostic, and Treatment):** Federal mandate covering medically necessary assistive vision devices for pediatric and young-adult RP patients **under age 21**, paired with **HSA / FSA** tax-advantaged consumer spend for commercial adults.

### 5.2 India Reimbursement, Subsidy & Fintech Affordability Hooks
- **ADIP Scheme (Assistance to Disabled Persons, Ministry of Social Justice & Empowerment / ALIMCO):** Provides **`₹15,000–₹30,000`** assistive device grants for certified RPwD / UDID cardholders (40%+ visual disability threshold automatically met by `<= 10°`–`20°` concentric field loss under India RPwD Act 2016 guidelines)—slashing `SPECS 27` (`₹34,000`) hardware cost to **`< ₹10,000`** out-of-pocket.
- **Corporate CSR (Companies Act 2013 § 135 — Schedule VII Healthcare & Disability):** Large Indian corporates (IT, banking, pharma) sponsor **`50–500` patient kits (`₹3.7 Lakh` per 10 patients all-in)** through LVPEI and Aravind Eye Care foundations for measurable, auditable SDG 3/10 impact.
- **Zero-Cost Hardware + Software EMI & UPI AutoPay (Fintech Rails):** Partner with **Lenskart** + **Razorpay / Pine Labs / Bajaj Finserv No-Cost EMI** to bundle `SPECS 27` (`₹34,000`) + 12 months PeliPrism Pro (`₹4,990`) into **`₹3,249/month` × 12 months** (zero down payment) with frictionless **UPI AutoPay** mandates (`₹499/mo` thereafter)—eliminating lump-sum sticker shock for middle-income families (`P-01`, `P-02`).

---

## 6. Defensible Moat (Buffett + Thiel Synthesis)

```mermaid
flowchart TD
    M1["1. Clinical Restraint & Zero-Hallucination Math<br/>(RING_INSET_RATIO=0.832, <0.20ms M-01, TRACKING_PAUSED)"] --> MOAT["PeliPrism AR<br/>Compounding Moat"]
    M2["2. 90% Cost Disruption + Incumbent Dilemma<br/>($400 SPECS + $19/mo vs $5,950 eSight BOM)"] --> MOAT
    M3["3. Regulatory & IRB Clinical Evidence<br/>(LVPEI/Aravind/Schepens + FDA 21 CFR 886 + CDSCO)"] --> MOAT
    M4["4. Non-Discretionary Daily Retention<br/>(Worn 3+ h/day -> <3.5% churn, 7x+ LTV:CAC)"] --> MOAT
```

1. **Structural Cost Moat (Buffett):** `₹0/patient/mo` marginal cloud cost on core mobility (`M-01`) enables `89%–92%` software gross margins while legacy hardware competitors (`eSight`, `IrisVision`, `OrCam`) are locked into `$1,500+` custom hardware BOMs and cannot match `$19/mo` (`₹499/mo`) without destroying their P&L.
2. **Proprietary Clinical-Safety Ergonomics (Thiel):** Competitors default to flashy cloud VLMs (`₹450+/mo` cloud cost, `2–4 s` fatal latency) or cluttered LiDAR overlays (`> 45%` abandonment). Our clinical invariants (`FOVEA_EXCLUSION_DEG = 2.8°`, `<= 30 cd/m²` RP dim cap, `<= 1.8 Hz` seizure limit, `State 3: TRACKING_PAUSED`, static latch vs. dynamic re-arm) turn assistive AR from a 10-minute demo into a 3-hour daily habit.
3. **Regulatory & Prescriber Switching Costs:** Once an eye hospital (`LVPEI`, `Aravind`, `VA BRC`) embeds our IEC 62366-validated `8°/10°/12°/15°` calibration workflow (`API-05`..`API-08`) and IRB safety file into its O&M clinic SOPs, switching to an unverified consumer app is clinically unacceptable.
