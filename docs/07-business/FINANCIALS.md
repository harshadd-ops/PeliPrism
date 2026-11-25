# PeliPrism AR — Financial Model, Unit Economics & Grant Funding Plan
> Project: PeliPrism AR · Owner: Healthcare Venture Strategist & Clinical Systems Lead · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Business Model](./BUSINESS_MODEL.md) · [GTM](./GTM.md) · [Cost](../05-ops/COST.md) · [Roadmap](../01-product/ROADMAP.md)

---

## 1. Financial Architecture Summary

`PeliPrism AR` combines **medical-device retention** (chronic, non-discretionary daily assistive utility worn `3+ hours/day`) with **pure-software SaaS gross margins (`88.9% -> 91.8%`)**. Because `100%` of real-time peripheral hazard kinematics (`M-01`) execute deterministically on-device (`< 0.20 ms/frame`, `0` cloud video frames, `₹0/patient/mo` marginal compute per `COST.md`), every incremental subscriber drops nearly pure margin to the bottom line.

- **Exchange Rate Assumption:** **`$1.00 USD = ₹85.00 INR`** across all 3 years (constant currency; excludes Indian 18% GST on B2C/B2B invoices).
- **MVP Hackathon Burn (Nov 25 – Dec 7, 2026):** **`₹0` (`$0`)** cloud & software infrastructure cost (Lens Studio `5.23.2` free, GitHub Actions public repo free, zero cloud APIs).
- **Commercial Launch Trigger:** Paid commercial subscriptions begin **only after** physical `SPECS 27` bench validation, IRB pilot readout, and **US FDA Q-Sub (`21 CFR 886.5540`/`886.5900`) + India CDSCO MDR 2017 Class A/B MDSW** clearance (modeled starting Q4 2027 / full ramp 2028–2029).

---

## 2. Unit Economics by Revenue Stream (Steady-State Year 2–3)

| Metric | India B2C Pro (`₹499/mo`) | US / Global B2C Pro (`$19/mo`) | B2B Optical / Eye Clinic (`25` Seats) | Institutional (US VA / State VR / MA) | Institutional (India ADIP / CSR) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Monthly ARPU (₹ / $)** | **`₹499`** (`$5.87`) | **`₹1,615`** (`$19.00`) | **`₹12,000`** India (`$141`) / **`₹25,415`** US (`$299`) | **`₹1,275`** (`$15.00` / `$180/yr`) | **`₹250`** (`$2.94` / `₹3,000/yr`) |
| **Direct Monthly COGS / Unit** *(GCP `asia-south1`, opt-in `M-02` voice, payment fee `2.5%`, support)* | `₹45` (`$0.53`) | `₹129` (`$1.52`) | `₹1,200` India / `₹2,540` US | `₹128` (`$1.50`) | `₹25` (`$0.29`) |
| **Software Gross Margin (%)** | **`91.0%`** | **`92.0%`** | **`90.0%`** | **`90.0%`** | **`90.0%`** |
| **Monthly Gross Profit / Unit** | `₹454` (`$5.34`) | `₹1,486` (`$17.48`) | `₹10,800` India / `₹22,875` US | `₹1,147` (`$13.50`) | `₹225` (`$2.65`) |
| **Modeled Monthly Logo Churn** | `3.5%` *(28.6 mo avg life)* | `3.1%` *(32.3 mo avg life)* | `1.8%` *(55.6 mo avg life)* | `1.5%` *(66.7 mo avg life)* | `2.5%` *(40.0 mo avg life)* |
| **Customer Lifetime Value (LTV)** | **`₹12,971`** (`$153`) | **`₹47,935`** (`$564`) | **`₹6.00 Lakh`** India / **`$15,250`** US | **`₹76,500`** (`$900`) | **`₹9,000`** (`$106`) |
| **Blended CAC (₹ / $)** | **`₹1,800`** (`$21`) | **`₹7,225`** (`$85`) | **`₹65,000`** India / **`$1,800`** US | **`₹6,375`** (`$75/seat` bulk) | **`₹1,100`** (`$13/seat` bulk) |
| **LTV : CAC Ratio** | **`7.2×`** | **`6.6×`** | **`9.2×`** India / **`8.5×`** US | **`12.0×`** | **`8.2×`** |
| **CAC Payback Period (Months)** | **`4.0 mo`** | **`4.9 mo`** | **`6.0 mo`** India / **`6.7 mo`** US | **`5.6 mo`** | **`4.9 mo`** |

> **Why Gross Margin Exceeds `88%+` Across Every Tier:** In `docs/05-ops/COST.md`, optional GCP `asia-south1` + `15%` opt-in stationary Gemini Live (`M-02`) costs just **`₹4.02/MAU/month` (`$0.047`)** at 10k MAU and **`₹1.12/MAU/month` (`$0.013`)** at 1M MAU. Even after adding `2.5%` payment-gateway fees (Razorpay/Stripe) and clinical onboarding support (`~5–6%` of revenue), blended software gross margin remains **`88.9%–91.8%`**.

---

## 3. 3-Year Financial Projection (FY 2027 – FY 2029, in ₹ & $)

### 3.1 Explicit Operating & Volume Assumptions

| Assumption Driver | Year 1 (FY 2027 — Pilot & Early Access) | Year 2 (FY 2028 — Commercial Rollout) | Year 3 (FY 2029 — Multi-Platform Scale) | Basis / Grounding |
| :--- | :---: | :---: | :---: | :--- |
| **India B2C Pro Paying Users (Exit)** | `250` *(Q4 ramp)* | `1,800` | `6,500` | `₹499/mo` (`₹5,988/yr`); via LVPEI/Aravind + Lenskart + Retina India |
| **US / Global B2C Pro Paying Users (Exit)** | `150` *(Q4 ramp)* | `900` | `3,500` | `$19/mo` (`$228/yr` = `₹19,380/yr`); via FFB, XRI, Snap SPECS Store |
| **India ADIP / CSR Institutional Seats (Exit)** | `100` | `1,200` | `4,500` | `₹3,000/yr` (`$35.30/yr`); ALIMCO/ADIP + Tata/Infosys/Pharma CSR |
| **US VA / State VR / MA / EPSDT Seats (Exit)** | `100` | `900` | `4,000` | `$180/yr` (`₹15,300/yr`); 13 VA BRCs + State VR + MA supplemental |
| **B2B Optical & Eye Clinics (Exit)** | `6` *(4 IN / 2 US)* | `30` *(20 IN / 10 US)* | `110` *(75 IN / 35 US)* | `₹1.44L/yr` India · `$3,588/yr` (`₹3.05L/yr`) US |
| **Free Humanitarian / IRB Trial Patients** | `100` | `400` | `1,200` | `₹0` revenue; funded by grants/CSR (`M-01` costs `₹0` cloud) |
| **Total Active Paying Seats (Exit)** | **`600`** | **`4,800`** | **`18,500`** | Average annual active base = `~55%` of exit count during ramp |
| **Headcount (FTEs)** | `4` *(Clinical, XR, QA/SRE, Reg)* | `10` *(+O&M Trainers, VA/Clinic BD)* | `22` *(+Android XR SDK, Support, QMS)* | Lean engineering-first team (`TEAM.md`) |

### 3.2 3-Year P&L Summary (INR Lakhs/Crores & USD)

| Line Item | Year 1 (FY 2027) | Year 2 (FY 2028) | Year 3 (FY 2029) |
| :--- | :---: | :---: | :---: |
| **B2C Software Revenue (India + US)** | `₹15.30 L` (`$18,000`) | `₹1.53 Cr` (`$180,000`) | `₹6.55 Cr` (`$770,000`) |
| **B2B Optical & Eye Clinic SaaS** | `₹8.50 L` (`$10,000`) | `₹54.40 L` (`$64,000`) | `₹2.21 Cr` (`$260,000`) |
| **Institutional Contracts (US VA/VR/MA/EPSDT + India ADIP/CSR)** | `₹11.90 L` (`$14,000`) | `₹1.58 Cr` (`$186,000`) | `₹6.72 Cr` (`$790,000`) |
| **Optical Retail Rx Bundle Referral Fees** | `₹2.55 L` (`$3,000`) | `₹25.50 L` (`$30,000`) | `₹1.02 Cr` (`$120,000`) |
| **TOTAL COMMERCIAL SOFTWARE REVENUE** | **`₹38.25 Lakh`** (`$45,000`) | **`₹3.91 Crore`** (`$460,000`) | **`₹16.49 Crore`** (`$1,940,000`) |
| **Software COGS** *(Cloud `COST.md`, `M-02` voice, payment & support)* | `₹4.25 L` (`$5,000`) | `₹37.15 L` (`$43,700`) | `₹1.35 Cr` (`$159,080`) |
| **GROSS PROFIT** | **`₹34.00 Lakh`** (`$40,000`) | **`₹3.54 Crore`** (`$416,300`) | **`₹15.14 Crore`** (`$1,780,920`) |
| **Software Gross Margin (%)** | **`88.9%`** | **`90.5%`** | **`91.8%`** |
| **R&D & Clinical Engineering OpEx** *(Salaries, `SPECS 27` kits, IRB)* | `₹95.00 L` (`$111,765`) | `₹1.75 Cr` (`$205,882`) | `₹4.60 Cr` (`$541,176`) |
| **Regulatory, QMS & Privacy** *(ISO 13485, FDA Q-Sub, CDSCO, IEC 62304)* | `₹42.00 L` (`$49,412`) | `₹45.00 L` (`$52,941`) | `₹95.00 L` (`$111,765`) |
| **GTM, Clinic Onboarding & Institutional BD** | `₹28.00 L` (`$32,941`) | `₹1.20 Cr` (`$141,176`) | `₹3.80 Cr` (`$447,059`) |
| **TOTAL OPERATING EXPENSES** | **`₹1.65 Crore`** (`$194,118`) | **`₹3.40 Crore`** (`$400,000`) | **`₹9.35 Crore`** (`$1,100,000`) |
| **Commercial EBITDA (Excl. Grants)** | `-₹1.31 Cr` (`-$154,118`) | **`+₹13.85 Lakh`** (`+$16,300`) | **`+₹5.79 Crore`** (`+$680,920`) |
| **Non-Dilutive Grants Recognized** *(BIRAC BIG, SISFS/MeitY, SBIR)* | `+₹75.00 L` (`+$88,235`) | `+₹85.00 L` (`+$100,000`) | `+₹42.50 L` (`+$50,000`) |
| **Net Cash Flow (Incl. Non-Dilutive Grants)** | **`-₹56.00 Lakh`** (`-$65,882`) | **`+₹98.85 Lakh`** (`+$116,300`) | **`+₹6.21 Crore`** (`+$730,920`) |

```mermaid
xychart-beta
    title "PeliPrism AR — 3-Year Revenue vs. OpEx Trajectory (USD Thousands)"
    x-axis ["FY 2027 (Pilot)", "FY 2028 (Rollout)", "FY 2029 (Scale)"]
    y-axis "USD ($ Thousands)" 0 --> 2100
    bar [45, 460, 1940]
    line [194, 400, 1100]
```

---

## 4. Funding Needs & Capital Allocation (`18-Month` Runway to Cash-Flow Positive)

To bridge from Hackathon MVP (Dec 2026) through **`n = 30` IRB completion**, **US FDA Q-Sub + India CDSCO clearance**, and **Q4 2028 EBITDA breakeven**, `PeliPrism AR` requires **`₹2.12 Crore` (`$250,000`)** in blended capital—deliberately structured as **`>= 50%` non-dilutive grants** + a lean **`₹1.25 Crore` (`$150k`) Pre-Seed** round:

| Use of Funds (18-Month Clinical-to-Commercial Runway) | Allocation (₹) | Allocation ($) | % Share | Measurable Milestone Unlocked |
| :--- | :---: | :---: | :---: | :--- |
| **1. Core Clinical & Spatial Engineering (`4` FTEs)** | `₹95.00 Lakh` | `$111,765` | `44.7%` | Physical `SPECS 27` `/specs-world-query` (`F-09`), photometry calibration, `F-11` Indic voice, `F-12` drop-off/glass beta |
| **2. Regulatory & QMS (ISO 13485 / IEC 62304 / FDA Q-Sub / CDSCO)** | `₹45.00 Lakh` | `$52,941` | `21.2%` | FDA `21 CFR 886.5540`/`886.5900` Q-Sub + CDSCO Class A/B MDSW license |
| **3. Multi-Center IRB Mobility Trial (`n = 30`, LVPEI / Aravind / Schepens)** | `₹32.00 Lakh` | `$37,647` | `15.1%` | `25` `SPECS 27` study kits (`₹8.5L`) + ethics fees + O&M clinician stipends + peer-reviewed publication |
| **4. Clinic Onboarding, Lenskart Pilot & VA/ADIP Empanelment** | `₹28.00 Lakh` | `$32,941` | `13.2%` | First `20` optical/eye clinics live + GeM / ADIP / US VA FSS filings |
| **5. Contingency & Privacy/Security Audits (DPDP / HIPAA / Pen-Test)** | `₹12.50 Lakh` | `$14,706` | `5.9%` | Zero-PHI external pen-test & IEC 62366 usability sign-off |
| **TOTAL 18-MONTH CAPITAL PLAN** | **`₹2.125 Crore`** | **`$250,000`** | **`100%`** | **Reaches Commercial Profitability in FY 2028** |

---

## 5. Non-Dilutive Grant & Ecosystem Capital Roadmap

| Grant / Program | Issuing Body | Award Size (₹ & $) | Target Application Window | Exact Eligibility & Use of Proceeds |
| :--- | :--- | :---: | :---: | :--- |
| **1. BIRAC BIG (Biotechnology Ignition Grant)** | Dept. of Biotechnology (DBT), Govt. of India (`birac.nic.in`) | Up to **`₹50 Lakh`** (`$58,824`) | **Call 28 · Jan – Mar 2027** | Flagship Indian med-tech proof-of-concept grant; funds physical `SPECS 27` photometry, ISO 13485 QMS, CDSCO dossier, and LVPEI/Aravind IRB trial (incubated at **IIIT-H CIE** or **IIT Madras HTIC MedTech**). |
| **2. Startup India Seed Fund Scheme (SISFS)** | DPIIT, Ministry of Commerce & Industry (`seedfund.startupindia.gov.in`) | **`₹20 Lakh`** grant + up to **`₹50 Lakh`** convertible/debt | **Q1 – Q2 2027** | DPIIT-recognized startup (`< 2 years` old); funds clinical prototype hardware kits, Indian regional ASR (`hi-IN`, `ta-IN`, `mr-IN`), and clinic calibration companion (`API-05`..`API-08`). |
| **3. MeitY Startup Hub (TIDE 2.0 / SAMRIDH / GENESIS)** | Ministry of Electronics & IT (`meitystartuphub.in`) | **`₹7 Lakh`** (EiR/Grant) -> up to **`₹40 Lakh`** matching | **Q1 – Q3 2027** | Deep-tech accessibility & spatial computing cohort; supports GeM onboarding, ABDM consent alignment, and Lenskart/clinic pilot scaling. |
| **4. NIH NEI SBIR / STTR (National Eye Institute, US)** | National Institutes of Health (`nei.nih.gov`) | **Phase I:** up to **`$306,872`** (`₹2.61 Cr`)<br>**Phase II:** up to **`$2.04M`** (`₹17.39 Cr`) | **Standard Omnibus · Apr / Sep 2027** | Via US subsidiary + **Schepens Eye Research Institute** STTR co-PI; funds randomized crossover low-vision mobility efficacy trial and `F-12` negative-obstacle/glass-edge computer vision R&D. |
| **5. Snap Lens Creator Fund / SPECS Developer & Accessibility Grants** | Snap Inc. / Specs Inc. (`developers.specs.com`) + Devpost Learn | **`$2,500`** Hackathon Pool + **`$10k–$50k`** ecosystem grants + **`5–10` `SPECS 27` kits** | **Dec 2026 – Q2 2027** | Immediate hardware access (`SPECS 27` dev-kits) and Snap Enterprise Healthcare co-marketing showcase ahead of commercial 2027 hardware rollout. |
| **6. Google for Startups Cloud Program** | Google Cloud (`cloud.google.com/startup`) | **`$2,000` -> `$200,000`** cloud credits | **Q1 2027** | Eliminates `100%` of optional GCP `asia-south1` Mumbai + `M-02` Gemini Live hosting bills across Years 1–2 (`COST.md`). |
