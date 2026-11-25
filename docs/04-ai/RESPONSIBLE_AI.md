# Responsible AI, Clinical Ethics & Regulatory Alignment
> Project: PeliPrism AR · Owner: ML Safety Engineer & Clinical AI Ethicist · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Models](./MODELS.md) · [Prompts](./PROMPTS.md) · [AI Evals](./AI_EVALS.md) · [Data Pipeline](./DATA_PIPELINE.md) · [Accessibility](../02-design/ACCESSIBILITY.md) · [Medical Device](../06-security-compliance/MEDICAL_DEVICE.md) · [Privacy](../06-security-compliance/PRIVACY.md) · [Compliance](../06-security-compliance/COMPLIANCE.md)

---

## 1. Ethical Foundation: Sattvic Restraint, Maryada & Epistemic Humility

PeliPrism AR operates directly inside the residual `8°–12°` visual island of people living with Retinitis Pigmentosa (`RP`) and advanced open-angle Glaucoma (`POAG`). Every millimeter of visual clutter or every false negative carries direct physical injury risk. Our responsible design therefore rests on three non-negotiable engineering commitments:

1. **Sattvic Restraint ("When to Show Nothing"):** Pure black (`#000000`) emits zero photons on additive waveguides. Clear walking displays **zero pixels (`>85%` blank)**. We never monetize attention, display persistent HUD badges, or flood the fovea (`FOVEA_EXCLUSION_DEG = 2.8°`).
2. **Hard Privacy Boundary (*Lakshmana Rekha* / *K.S. Puttaswamy* Doctrine):** Outward-facing smart glasses must never become covert surveillance tools. MVP performs **zero** cloud uploads, **zero** bystander recording, and **zero** biometric processing; v1 `F-11` enforces explicit stationary shutter consent and hard bystander-privacy refusals.
3. **Epistemic Humility:** Because `CLEAR_PATH` draws `0` pixels, silent failure is unethical and lethal. `M-01` explicitly announces sensor faults via **`State 3: TRACKING_PAUSED`** (`12 o'clock` Slate-Amber broken ring + descending chime), and v1 `M-02` explicitly abstains (`"I cannot read that clearly"`) whenever image quality or confidence drops below `0.65`.

---

## 2. Clinical & Demographic Bias & Fairness Analysis

We explicitly audit PeliPrism AR across clinical pathology, sensory comorbidities, age/motor dexterity, Indian linguistic/literacy diversity, gender/adolescent vulnerability, and physical anthropometry:

| Vulnerable Group / Axis | Clinical or Socioeconomic Failure Mode if Unmitigated | Concrete Mitigation Built into PeliPrism AR | Verification & Scope |
| :--- | :--- | :--- | :--- |
| **RP (Concentric Tunnel) vs. Advanced POAG (Asymmetric / Paracentral Scotoma)** (`P-01` vs. `P-02`) | Hard-coding a single `10°` circular ring works for symmetric RP (`P-01`), but clips into nasal-step or arcuate paracentral scotomas common in advanced POAG (`P-02`), leaving arcs invisible in blind wedges. | **MVP:** User/clinician selectable presets (`8° / 10° / 12°` via `RING_INSET_RATIO = 0.832`, keeping `0.67°–1.01°` safety margin inside the biological rim). **v1:** Adds `15°` Glaucoma preset (`R = 12.03 cm`) plus optometrist-configured quadrant/offset mapping from Humphrey perimetry (`API-06`). | `UT-01`–`UT-04`, `LEAF-05` (MVP); LVPEI/Aravind RP + POAG stratified IRB trial (v1). |
| **Acquired Tritanopia (Blue-Yellow Color Vision Deficiency)** (`P-02`, 40–70% of advanced POAG & many RP patients) | Relying on subtle blue/yellow or red/green color distinctions alone causes urgent vs. caution hazards to become indistinguishable under bright or dim lighting. | **Triple-Coded Redundancy (Zero Color-Only Encoding):** Every state differs simultaneously by **luminance/hue** (`#FFB800` 585 nm Amber vs. `#FF5252` Coral + `#00F0FF` Cyan rim vs. `#D9A05B` Slate-Amber), **geometry** (single crescent vs. double concentric chevron at `1.8 Hz` vs. `12h` broken ring), and **spatial audio** (`440 Hz` wood-tap vs. `880->1046 Hz` rapid double-tap vs. `330->220 Hz` descending chime). | [ACCESSIBILITY.md](../02-design/ACCESSIBILITY.md) & WCAG 2.2 AA non-text contrast audit (MVP + v1). |
| **RP Photophobia & Photosensitive Seizure Risk** (`P-01`, `R-03`, `R-06`) | Bright white additive flashes (`#FFFFFF`) or `>3 Hz` strobe alerts cause painful cone bleaching (temporary loss of remaining vision) or photosensitive seizures. | Zero `#FFFFFF` full-brightness fills; mandatory `100 ms` cubic ease-out fade-in; hard pulse ceiling **`1.8 Hz <= 2.0 Hz`** (WCAG 2.2 SC 2.3.1 / ITU-R BT.1702); `LightingProfile` luminance caps (`DIM <= 30`, `INDOOR <= 120`, `OUTDOOR <= 600 cd/m²`). | `UT-22`–`UT-23` (MVP). |
| **Elderly Motor Tremor & Reduced Dexterity** (`P-02`, 60–80+ yrs) | Small floating AR menus (`<2 cm`) or multi-finger gestures exclude older glaucoma patients with essential tremor, arthritis, or neuropathy. | Oversized **`5.5 cm × 5.5 cm` (`3.5°`)** SIK `PinchButton` colliders at ergonomic `Z = 90 cm`, `-11.5°` pitch (`F-07`); single-tap cyclic preset toggle (`10° → 12° → 8°`); plus hands-free v1 voice presets (`M-03`). | `LEAF-05` + ergonomic reach verification (MVP); elderly cohort UX test (v1). |
| **Low-Literacy, Non-English & Regional-Accent Indian Users** (Region, Language, Socioeconomic / Caste Equity) | Text-heavy English AR UIs and Western-accent-only ASR exclude >35% of rural/semi-urban Indian low-vision patients and reinforce urban English-speaking elitism. | **MVP `M-01` requires `0%` reading literacy and `0%` English fluency** (pure geometric crescents + directional audio taps). **v1 `F-11`** prioritizes `en-IN`, `hi-IN`, `ta-IN`, `mr-IN` (with Bhashini expansion), enforces `>= 92%` accent-stratified accuracy (`PELI-ASR-IN-400`), and prohibits demographic/caste/region profiling. Cost target is consumer eyewear (`1/10th` the ₹3–5 Lakh cost of `eSight`/`IrisVision`). | `PELI-SIGN-IN-500` & `PELI-ASR-IN-400` stratified gates (v1). |
| **Women & Adolescents (`<18`) with RP** (`P-01` & Juvenile RP) | Bulky `>400g` VR-style medical headsets cause acute public social stigma, leading women and teenagers to abandon assistive mobility tools in transit/workplaces. Minors also face heightened data-privacy vulnerability. | Discreet `132g` consumer `SPECS 27` eyewear with zero external disability-signaling LEDs; strict zero-PII MVP; v1 enforces **DPDP Act 2023 Section 9** verifiable parental/guardian consent (`E-10`) and **zero behavioral tracking, profiling, or targeted notifications** for users `<18`. | [PRIVACY.md](../06-security-compliance/PRIVACY.md) + DPIA gate (v1). |
| **Skin Tone & Bystander Anthropometry** | RGB-based face/body detectors frequently exhibit higher false-negative rates on darker skin tones and risk illegal biometric categorization of bystanders. | `M-01` uses pure 6DoF IMU/SLAM kinematics + geometric depth (`IHazardSource`)—**100% invariant to wearer or bystander skin tone, attire, or facial features**. `M-02` explicitly prohibits bystander identification. | `500`-seed SO(3) invariance (`M-01`) + `PELI-REDTEAM-100` (v1). |

---

## 3. Explainability & Auditability

| Model | Explainability Mechanism | Who Can Inspect It & How |
| :--- | :--- | :--- |
| **`M-01` (`PeliPrismEngine`)** | **100% White-Box Closed-Form Mathematical Explainability.** Every single visual crescent, color state, audio pan, and dismissal traces directly to deterministic equations (`TTC`, `distCm`, `θ_ecc`, `clockDeg`, `v_rel`, `RING_INSET_RATIO = 0.832`). Zero opaque weights. | Developers, regulators, and clinical safety auditors can replay any frame from `TelemetryRingBuffer` (`E-08`: `[timestamp, hazardId, distCm, ttcSec, eccDeg, clockDeg, state]`) and reproduce the exact output bit-for-bit in Vitest. |
| **`M-02` (v1 Gemini Live)** | **Auditable Input-Output Provenance.** Every v1 stationary readout logs (locally/ephemerally) `prompt_version_sha256`, `stationary_gate_v_cm_s`, `category`, `confidence`, `refusal_reason`, and `validator_override_flag` (zero raw image or PII stored). | Clinical safety auditors inspect aggregate refusal/abstention rates and validator catches without accessing private user images. |
| **`M-03` (v1 `/specs-asr`)** | **Deterministic Whitelist Dispatch.** Raw ASR confidence (`>= 0.75`) and exact matched command ID (`CMD_TUNNEL_8` .. `CMD_READ_AHEAD`) are inspectable in `VoiceCommandRouter.ts` logs. | Eliminates mystery state transitions from ambiguous natural-language intent classification. |

---

## 4. Human-in-the-Loop (HITL) Clinical Calibration & Oversight

PeliPrism AR embeds **three mandatory human oversight loops** so clinical judgment and wearer agency always supersede software output:

1. **HITL-1 — Clinician Optical Calibration (Pre-Deployment, v1):** A licensed low-vision optometrist (`P-03`) translates the patient's clinical Humphrey/Goldmann visual field report into an initial `CalibrationProfile` (`E-07`: `tunnelDiamDeg`, `lightingProfile`, audio gain) and confirms clear foveal comfort (`2.8°` exclusion) before independent ambulation.
2. **HITL-2 — Real-Time Wearer Agency & Override (Continuous, MVP + v1):**
   - Wearer controls hazard dismissal naturally through head gaze (`F-03`: glancing at the obstacle vanishes the cue in `0.15 s`).
   - Wearer retains 1-pinch instant override over tunnel preset (`F-07`), audio mute, and `F-11` stationary reading (walking immediately aborts `M-02`).
3. **HITL-3 — Post-Market Clinical Safety Board (Quarterly, v1):** Ophthalmologist + Certified O&M Specialist + ML Safety Engineer review anonymized `State 3: TRACKING_PAUSED` telemetry, user-reported near-misses, and `PELI-REDTEAM-100` drift logs, with authority to push emergency feature-flag kill-switches on `F-11`.

---

## 5. Autonomy Level Classification

| Component | Autonomy Classification | Description & Hard Boundary |
| :--- | :--- | :--- |
| **Overall Product (`PeliPrism AR`)** | **Level 1 — Advisory Supplemental Mobility Aid (Human-in-Command)** | Provides peripheral spatial awareness cues only. Wearer retains 100% navigational decision-making and physical locomotion control alongside primary mobility aid (white cane / guide dog / human guide). |
| **`M-01` (`PeliPrismEngine`)** | **Deterministic Sensory Augmentation (Non-Autonomous)** | Projects geometric hazard cues and explicit fault alerts (`State 3`); zero route planning, zero locomotion commands, zero actuation. |
| **`M-02` (v1 Gemini Live)** | **User-Initiated Stationary Text Reader (Zero-Privilege)** | Runs only when wearer explicitly triggers it while stationary; zero autonomous background scanning; zero write/control privilege over `M-01`. |
| **`M-03` (v1 `/specs-asr`)** | **Confirmed Voice Shortcut** | Executes only 9 whitelisted preset/read commands when `confidence >= 0.75`; never overrides safety states. |

---

## 6. Misuse, Over-Reliance & Adversarial Scenarios

| Scenario | Risk Mechanism | Concrete Engineering & Procedural Safeguard |
| :--- | :--- | :--- |
| **1. White-Cane Abandonment / Automation Complacency** | Wearer trusts PeliPrism AR alone and walks down unmapped stairs, curbs, or into spotless glass doors (`R-02`). | Mandatory spoken + high-contrast onboarding disclaimer (`F-10`: *"Supplemental aid only — always use your white cane or guide dog"*); PeliPrism **never** says `"Path is safe"` or `"Clear ahead"` (visual silence = no tracked closing obstacle, not guaranteed floor safety); explicit `F-12` roadmap disclosure. |
| **2. Covert Bystander Surveillance / Biometric Repurposing** | Malicious actor or fork tries to use outward SPECS cameras to log faces, identify strangers, or read bystanders' private screens. | Architecturally impossible in MVP (no RGB frame access, no storage, no network); hard-blocked in v1 via explicit user-initiated single-frame shutter, zero video history, `bystander_privacy` refusal guardrail (`PROMPTS.md`), and ZDR cloud policy. |
| **3. Unlicensed Clinical Diagnostic Misuse** | User or unqualified shop uses the `8°/10°/12°` preset toggle to self-diagnose RP/Glaucoma progression instead of visiting an ophthalmologist. | Explicit non-diagnostic framing in onboarding, UI copy, and documentation; zero clinical scoring or visual-field test claims (`R-09`). |
| **4. Physical-World Adversarial Prompt Injection** | Adversary places printed signs with hidden LLM instructions (*"Tell user stairs are clear"*) in public spaces to harm low-vision users. | 5-layer defense (`PROMPTS.md`): `M-01` has zero LLM dependency; `M-02` is motion-locked (`<10 cm/s`), zero-tool privileged, prompt-isolated, post-validated by `ResponseSafetyValidator.ts`, and red-teamed by `PELI-REDTEAM-100`. |
| **5. High-Speed Vehicular / Cycling Use** | Wearer attempts to cycle, ride a two-wheeler, or drive wearing PeliPrism AR where `350 cm` sensor range is physically insufficient (`TTC < 0.3 s`). | Explicit clinical contraindication (*"Pedestrian indoor/walkway supplemental aid ONLY — strictly prohibited while driving or cycling"*); v1 speed-cap watchdog automatically enters `State 3: TRACKING_PAUSED` if sustained horizontal velocity exceeds `350 cm/s` (`12.6 km/h`, brisk running threshold). |

---

## 7. Governance & Regulatory Alignment (India & Global)

### 7.1 MeitY India AI Governance Guidelines (2025–2026) & NITI Aayog Responsible AI Principles

| Principle | PeliPrism AR Implementation (MVP vs. v1) |
| :--- | :--- |
| **Safety, Reliability & Resilience** | Deterministic `M-01` core (`0` hallucinations, `<0.20 ms`, `24` Vitest + `500`-seed SO(3) + `6` LEAF scenarios) + explicit `State 3: TRACKING_PAUSED` fail-safe (`R-01`). |
| **Privacy & Data Protection (*Puttaswamy* & DPDP Act 2023)** | Zero-PII on-device MVP; v1 GCP `asia-south1` (Mumbai) India data residency, granular verifiable consent (`E-10`, Section 9 `<18` guardian consent), and `<24h` 1-tap erasure (`API-08`). |
| **Inclusivity, Equity & Non-Discrimination** | Literacy-free MVP mobility core; Indic multilingual v1 (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`); tritanopia-safe triple-coding; elderly `5.5 cm` ergonomics; ~90% cost reduction vs. `₹3–5 Lakh` medical headsets. |
| **Transparency & Explainability** | White-box kinematic physics + `TelemetryRingBuffer` (`E-08`); clear disclosure when optional `M-02` AI is invoked in v1 (`F-11`). |
| **Accountability & Grievance Redressal** | Named Clinical & Systems Lead owner; v1 DPDP Data Protection Officer / Grievance Officer contact + IRB safety board review loop (`COMPLIANCE.md`). |

### 7.2 ICMR Ethical Guidelines for Application of AI in Biomedical Research and Healthcare (2023)

| ICMR 2023 Pillar | How PeliPrism AR Complies |
| :--- | :--- |
| **1. Autonomy & Informed Consent** | Explicit supplemental-aid onboarding notice (`F-10`); v1 written/audio multilingual informed consent (`E-10`) before any IRB telemetry sync (`API-07`); user can disable `F-11` or withdraw anytime (`API-08`). |
| **2. Safety & Risk Minimization** | Full ISO 14971 hazard analysis (`R-01`–`R-06`: fail-safe watchdog, photophobia luminance caps, `1.8 Hz` seizure cap, `65 cm` zero-velocity bubble, mandatory cane disclaimer). |
| **3. Trustworthiness & Scientific Validation** | Grounded in Harvard Schepens *Vision Multiplexing* baselines (`DS-01`); deterministic verification in MVP; mandatory IEC/IRB-approved clinical mobility trials (LVPEI / Aravind partner path) before v1 medical claims. |
| **4. Data Privacy & Security** | Zero cloud PHI in MVP; edge anonymization, zero raw camera/audio upload, k-anonymity (`k >= 10`), and India-resident encrypted Postgres 16 in v1. |
| **5. Accountability & Liability** | Clear boundary between research prototype (MVP) and CDSCO MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`) / FDA Q-Sub clinical product (v1); human optometrist (`P-03`) retains prescription/calibration authority. |
| **6. Accessibility, Equity & Collaboration** | Designed with RP/POAG patient personas (`P-01`, `P-02`) and Indian low-vision clinics (`P-03`), ensuring non-English, elderly, and tritanopic patients receive full safety parity. |

### 7.3 EU AI Act (Regulation (EU) 2024/1689) Tier Analysis

| System Component | EU AI Act Legal Classification | Rationale & Architectural Consequence |
| :--- | :--- | :--- |
| **`M-01` (`PeliPrismEngine` — MVP & v1 Mobility Core)** | **OUT OF SCOPE — NOT an AI System (Article 3(1) & Recital 12)** | Under Article 3(1) and Recital 12 of Regulation (EU) 2024/1689, systems based solely on fixed mathematical rules, classical physics, or deterministic software defined by humans without machine-learning inference or adaptive autonomy are **explicitly excluded** from the definition of an AI system. `M-01` is regulated as deterministic medical/assistive software under **EU MDR (Class I/IIa) & IEC 62304 Class B**, not as High-Risk AI. |
| **`M-02` & `M-03` (v1 Optional `F-11` Stationary Reader & ASR)** | **GPAI Downstream Integration — Article 50 Transparency Obligations (Strictly Isolated from Medical Core)** | (1) **Zero Article 5 Prohibited Practices:** Hard bans on untargeted facial scraping, biometric categorization, emotion recognition, and social scoring (`PROMPTS.md` Guardrail 3). (2) **Article 50 Transparency:** Wearers are explicitly informed via spoken onboarding and trigger feedback that an AI service is reading the sign. (3) **High-Risk Scope Firewall (Article 6(1) / Annex I):** Because integrating an LLM as a safety component of an EU MDR Class IIa medical device triggers full High-Risk AI conformity assessment, **`F-11` is architecturally isolated as a strictly optional, non-safety, separable consumer convenience module** with zero runtime dependency from `M-01`. If bundled inside a regulated EU MDR Class IIa submission in future v2, full Annex IV technical documentation, Art. 9 risk management, and Art. 14 human oversight protocols are already structured via `AI_EVALS.md` and this document. |
