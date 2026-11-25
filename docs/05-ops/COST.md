# FinOps, Cloud Unit Economics & Hardware TCO
> Project: PeliPrism AR · Owner: Principal SRE & Cloud Infrastructure Engineer · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Infrastructure](./INFRASTRUCTURE.md) · [Observability](./OBSERVABILITY.md) · [Business Model](../07-business/BUSINESS_MODEL.md) · [Financials](../07-business/FINANCIALS.md)

---

## 1. Executive Summary: The Architectural `₹0` Advantage

Because PeliPrism AR runs **100% of real-time peripheral hazard detection (`M-01`) deterministically on-device** (`< 0.20 ms/frame`, zero video streaming, zero cloud VLM in the mobility loop per `ADR-0001` & `ADR-0006`):

- **MVP (Hackathon Prototype):** **`₹0 / month` (`$0`)** — 100% air-gapped on-device execution + free public-repo GitHub Actions CI/CD.
- **v1 Pure On-Device Mobility Mode (Default Patient Experience):** **`₹0 / month` (`$0`) marginal cloud cost** at **100**, **10,000**, and **1,000,000** active patients!
- **v1 Full Platform (Optional GCP `asia-south1` Clinic Companion + Optional Stationary Gemini Live `M-02`):** Scales from **`₹3,196/mo` (`$37.60`)** at 100 pilot patients down to just **`₹1.12 / active patient / month` (`$0.013`)** at 1,000,000 patients.
- **Patient Hardware TCO Breakthrough:** Snap `SPECS 27` (`~$400` / **`₹34,000`**) delivers lightweight (`132g`) see-through peripheral expansion at **~92% lower cost** (`12.5×` cheaper) than `eSight Go` (`$5,000` / **`₹4.25 Lakh`**).

> **Currency Reference:** All INR/USD figures use **`$1.00 USD = ₹85.00 INR`** (Nov 2026 GCP India billing reference, excluding applicable 18% Indian GST on commercial cloud invoices).

---

## 2. Monthly Cloud Cost Comparison by Scale (`100` / `10k` / `1M` Active Patients)

### 2.1 High-Level Mode Comparison

| Deployment Mode | 100 MAU / Month | 10,000 MAU / Month | 1,000,000 MAU / Month | Unit Cost at 1M MAU |
| :--- | :--- | :--- | :--- | :--- |
| **MVP (Hackathon Prototype)** | **`₹0`** (`$0.00`) | **`₹0`** (`$0.00`) | **`₹0`** (`$0.00`) | **`₹0.00`** / user |
| **v1 Pure On-Device Core (`M-01` Only)** | **`₹0`** (`$0.00`) | **`₹0`** (`$0.00`) | **`₹0`** (`$0.00`) | **`₹0.00`** / patient |
| **v1 Optional Clinic Companion + Opt-In `M-02` Voice** | **`₹3,196`** (`$37.60`) | **`₹40,195`** (`$472.88`) | **`₹11,18,500`** (`$13,158.82`) | **`₹1.12`** (`$0.013`) / patient |
| *Counterfactual: Naive Cloud-VLM HUD (2 FPS Streaming)* | *`₹45,000`* (`$529`) | *`₹45,00,000`* (`$52,941`) | *`₹45,00,00,000`* (`$5.29M`) | *`₹450.00`* (`$5.29`) / patient |

> **Why Naive Cloud-VLM AR Fails Unit Economics:** Streaming 2 FPS video to a cloud vision-language model for just 15 minutes of daily walking (`54,000` frames/month/patient) costs **`₹450–₹900/patient/month`** (`₹45+ Crore/month` at 1M users) AND introduces lethal `2–4s` latency. PeliPrism's deterministic `M-01` core eliminates **99.75%** of that cloud cost while delivering `< 20 ms` latency.

---

### 2.2 Itemized Monthly Cost Breakdown — v1 Optional Cloud Platform (`GCP asia-south1` + `M-02`)

#### Explicitly Modeled Usage Assumptions (v1 Optional Cloud Tier)
- **Clinic Companion Opt-In Rate:** `20%` of active patients link with a low-vision clinic (`API-06`–`API-08`): `20` synced patients at 100 MAU; `2,000` at 10k MAU; `200,000` at 1M MAU.
- **Stationary Voice Query (`F-11`, `M-02` Gemini Live) Opt-In Rate:** `15%` of active patients enable stationary sign-readout (`v_head < 10 cm/s`), averaging **20 queries/month** at **`₹0.15 / query`** (`$0.00176 / query`, ~600 combined audio/text tokens via Snap RSG):
  - `100 MAU` → `300` queries/mo · `10k MAU` → `30,000` queries/mo · `1M MAU` → `3,000,000` queries/mo.
- **SMS / Consent OTP (DLT India):** `₹0.14 / SMS` for verifiable DPDP consent & erasure confirmation (`E-10`, `API-08`).
- **Maps / Routing APIs:** **`₹0`** (PeliPrism is local spatial obstacle protection; no Google Maps tile/directions API required).

| Cost Category (GCP `asia-south1` Mumbai) | 100 MAU (Pilot) | 10,000 MAU (Regional Clinics) | 1,000,000 MAU (National Scale) | Notes / Sizing Basis |
| :--- | :--- | :--- | :--- | :--- |
| **Compute (Cloud Run v2 `peliprism-companion-api`)** | `₹0` (`$0.00`) | `₹4,250` (`$50.00`) | `₹1,70,000` (`$2,000.00`) | `min=0` free tier (100) → `min=1` warm (10k) → `min=4..100` multi-region (1M) |
| **Database (Cloud SQL Postgres 16 + CMEK + `asia-south2` DR)** | `₹1,190` (`$14.00`) | `₹22,100` (`$260.00`) | `₹2,97,500` (`$3,500.00`) | `db-f1-micro` zonal (100) → `2vCPU/7.5GB` Regional HA (10k) → `8vCPU/32GB` HA + 2 replicas + Redis (1M) |
| **Networking, Cloud Armor WAF, Load Balancer & Cloud KMS** | `₹1,700` (`$20.00`) | `₹5,950` (`$70.00`) | `₹1,02,000` (`$1,200.00`) | VPC connector, HTTPS LB, Cloud Armor rules, 90d CMEK key ops, egress |
| **Observability & CERT-In 180-Day WORM Logs (`asia-south1`)** | `₹255` (`$3.00`) | `₹2,975` (`$35.00`) | `₹85,000` (`$1,000.00`) | OTel Cloud Trace/Monitoring + 180d locked audit bucket (tiered to Coldline after 30d) |
| **AI Tokens (`M-02` Gemini Live @ `₹0.15/query` + `M-03` ASR)** | `₹45` (`$0.53`) | `₹4,500` (`$52.94`) | `₹4,50,000` (`$5,294.12`) | Strictly stationary (`v_head < 10 cm/s`), `15%` adoption × `20` queries/mo |
| **Messaging (India DLT SMS for DPDP Consent/Erasure)** | `₹6` (`$0.07`) | `₹420` (`$4.94`) | `₹14,000` (`$164.71`) | `₹0.14/SMS`; onboarding/consent verification only |
| **Maps / External Location APIs** | `₹0` (`$0.00`) | `₹0` (`$0.00`) | `₹0` (`$0.00`) | Not used — pure local 3D optical geometry |
| **CI/CD (GitHub Actions — Public Core / Private Companion)** | `₹0` (`$0.00`) | `₹0` (`$0.00`) | `₹0` (`$0.00`) | Free public-repo minutes for core; minimal private minutes within free tier |
| **TOTAL MONTHLY COST (₹ / USD)** | **`₹3,196`** (`$37.60`) | **`₹40,195`** (`$472.88`) | **`₹11,18,500`** (`$13,158.82`) | Drops to `₹0` in Years 1–2 via Google for Startups credits |
| **Cost per Active Patient / Month (₹ / USD)** | **`₹31.96`** (`$0.376`) | **`₹4.02`** (`$0.047`) | **`₹1.12`** (`$0.013`) | Fixed DB/LB amortized steeply past `1,000` patients |

> **Sensitivity Note (100% Heavy Voice Adoption):** If 100% of users ran 30 stationary `M-02` queries/month (`₹4.50/user/mo`), AI spend at 1M MAU would rise to `₹45.0 Lakh/mo` (`$52,941/mo`). That is why `M-02` is packaged as an optional clinic/premium add-on with per-user daily quotas (`<= 30 queries/day`) and on-device OCR pre-filtering.

---

## 3. Patient Hardware & Assistive Device TCO Comparison

For India's **450,000+ RP and advanced Glaucoma patients** (`PROJECT_BRIEF.md §2`), device acquisition cost—not cloud hosting—is the decisive adoption barrier:

| Assistive Vision Solution | Hardware Price (USD) | Hardware Price (INR @ ₹85/$) | Weight & Form Factor | Optical Clarity | Ongoing Monthly Fee | 3-Year Patient TCO (INR) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **PeliPrism AR + Snap `SPECS 27` (Core Mode)** | **`~$400`** | **`₹34,000`** | **`132g` consumer eyeglasses** | **True see-through `20/20` central vision** | **`₹0 / mo`** (core) | **`₹34,000`** |
| **PeliPrism AR + `SPECS 27` (v1 Clinic Tier)** | **`~$400`** | **`₹34,000`** | **`132g` consumer eyeglasses** | **True see-through `20/20` central vision** | `₹149 / mo` *(optional clinic/voice)* | **`₹39,364`** |
| **`eSight Go`** (Medical VR Pass-Through) | `$5,000` *(range $4.9k–$5.95k)* | `₹4,25,000` | `> 400g` bulky visor | Opaque video pass-through (degrades acuity) | Warranty/service | **`₹4,25,000+`** (**12.5× more**) |
| **`OrCam MyEye Pro`** (Clip-On OCR Reader) | `$4,250` | `₹3,61,250` | Clip-on camera | No spatial peripheral hazard radar | `₹0` | **`₹3,61,250`** (**10.6× more**) |
| **`IrisVision Inspire`** (VR Headset) | `$3,500` | `₹2,97,500` | `> 450g` enclosed VR | Opaque video pass-through; high stigma | `₹0` | **`₹2,97,500`** (**8.8× more**) |

---

## 4. Free Tiers, Sponsor Credits & Indian Assistive-Tech Grants

| Funding / Credit Program | Estimated Value | Duration / Stage | Target Use |
| :--- | :--- | :--- | :--- |
| **Google Cloud Free Tier + Google for Startups Cloud Program** | `$300` Free → `$2,000` (Start) → up to `$200,000` (AI Scale) | Years 1–2 (v1 pilot through 100k+ MAU) | Offsets 100% of GCP `asia-south1` Cloud Run, Cloud SQL, CERT-In logging, and Gemini Live (`M-02`) bills |
| **Snap Spectacles / Learn SPECS Developer Program** | Hackathon cash prizes + `SPECS 27` hardware kits | MVP → Q1 2027 | Funds physical `SPECS 27` bench validation & photometer calibration |
| **GitHub Actions Public Repo Free Tier** | Unlimited standard Linux CI minutes (`₹0`) | MVP & v1 Core | Runs `ci.yml` + `security.yml` on every commit |
| **BIRAC BIG (Biotechnology Ignition Grant)** | Up to **`₹50 Lakh`** (`~$58,800`, non-dilutive) | v1 Clinical Validation (2027) | ISO 13485 QMS, CDSCO Class A/B dossier, LVPEI / Aravind clinical mobility study |
| **Startup India Seed Fund Scheme (SISFS) / MeitY TIDE 2.0** | **`₹20 Lakh – ₹50 Lakh`** | v1 Pilot & Clinic Companion | Builds Indian regional language ASR validation (`hi-IN`, `ta-IN`, `mr-IN`) & hospital onboarding |
| **ALIMCO / ADIP Scheme (Dept. of Empowerment of Persons with Disabilities, Govt. of India)** | Up to **`₹15,000–₹30,000`** beneficiary hardware subsidy pathway | v1 Scale (Post-CDSCO) | Brings patient out-of-pocket `SPECS 27` cost under **`₹10,000`** for low-income RPwD cardholders |

---

## 5. FinOps Optimization Levers & Automated Spend Guardrails

1. **Zero-Cloud Mobility Architecture (`ADR-0001`):** Keeps `100%` of 60–90 Hz collision math (`M-01`) on-device permanently — the single highest-leverage FinOps decision in the entire system (`> 99.7%` cloud cost avoidance).
2. **GCP Committed Use Discounts (CUDs — 10k+ MAU):** Purchasing 1-year or 3-year CUDs on Cloud SQL `db-custom-*` and Cloud Run baseline compute in `asia-south1` cuts database and compute bills by **25%–52%** (`~₹1.5–₹2.4 Lakh/mo` savings at 1M MAU).
3. **Stationary-Only Velocity Gate + Debounce on `M-02`:** Enforcing `v_head < 10 cm/s`, a `10-second` cooldown, and a `30 queries/day` per-device soft cap prevents accidental pocket/walking triggers from inflating Gemini Live token spend.
4. **On-Device OCR Pre-Filter (v1.5 Roadmap):** Running lightweight local text extraction before escalating complex multi-object scenes to Gemini Live (`M-02`) projects a further **55%–70% reduction** in cloud token costs (`₹4.50 Lakh/mo` → `~₹1.50 Lakh/mo` at 1M MAU).
5. **Tiered CERT-In Log Storage:** Keep hot Cloud Logging indexes for **30 days** for instant SRE troubleshooting, then auto-route days `31–180` inside the locked `asia-south1` WORM bucket to Coldline-tier archival storage (`~65%` lower storage cost while maintaining full 180-day CERT-In compliance).
6. **Hard Billing Budgets & Automated Circuit Breakers:** GCP Billing Budgets fire Pub/Sub alerts at **`50%`**, **`80%`**, and **`100%`** of monthly budget; crossing `100%` daily AI cap (`ALT-08`) automatically disables `ENABLE_VOICE_GEMINI_LIVE` via Cloud Function while leaving on-device `M-01` mobility 100% uninterrupted.
