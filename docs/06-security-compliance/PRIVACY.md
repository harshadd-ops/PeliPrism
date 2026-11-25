# Privacy Policy, Data Inventory & DPDP Rules 2025 Architecture
> Project: PeliPrism AR · Owner: Data Protection Officer (Designate) & Medical Device Regulatory Counsel · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Data Model](../03-engineering/DATA_MODEL.md) · [Security Architecture](./SECURITY_ARCHITECTURE.md) · [Compliance](./COMPLIANCE.md) · [Medical Device](./MEDICAL_DEVICE.md) · [Runbook](../05-ops/RUNBOOK.md) · [ADR-0006](../03-engineering/adr/ADR-0006-on-device-zero-phi-and-regulatory-boundary.md)

---

## 1. Privacy Philosophy: Zero-Cloud MVP & *Puttaswamy* Privacy by Design

PeliPrism AR is built on the constitutional privacy standard established by the Supreme Court of India in ***Justice K.S. Puttaswamy (Retd.) v. Union of India* (2017) 10 SCC 1**—**legality, legitimate aim, proportionality, and procedural safeguards**—and aligns ahead of enforcement with **India's Digital Personal Data Protection Act, 2023 (DPDP Act)** and the **DPDP Rules, 2025** (notified **14 November 2025** via `G.S.R. 843(E)–846(E)`).

### DPDP Act 2023 & DPDP Rules 2025 Phased Commencement Tracker (As of Nov 25, 2026)

| Phase | Effective Date | Legal Milestone (`G.S.R. 843(E)–846(E)`) | PeliPrism AR Readiness Status |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **14 Nov 2025** | Establishment of Data Protection Board of India (DPBI), definitions, rule-making framework | Active. Legal architecture mapped. |
| **Phase 2** | **13 Nov 2026** *(In Force Now)* | Consent Manager registration portal (`dpbi.gov.in`) & Consent Manager interoperability standards | Active. v1 `API-08` (`E-10`) designed for DPBI-registered Consent Manager webhook/artifact handoff. |
| **Phase 3** | **13 May 2027** *(18-Month Window)* | Full enforcement of Data Fiduciary duties (§ 8), Notice & Consent (§ 5–6), **Verifiable Parental/Guardian Consent for `<18` & Persons with Disability (§ 9)**, **72-hour breach notification**, Data Principal rights (§ 11–14), and financial penalties up to `₹250 Crore` | **MVP collects ZERO personal data** (out of scope by architectural design). **v1 Clinic Companion (`Q1–Q2 2027`)** launches **fully Phase-3 compliant prior to 13 May 2027**. |

---

## 2. Complete Personal Data Inventory (`E-01`–`E-10`)

Every entity defined in [PROJECT_BRIEF.md §6](../00-overview/PROJECT_BRIEF.md) and [DATA_MODEL.md](../03-engineering/DATA_MODEL.md) is inventoried below:

| Entity ID | Entity & Fields | MVP (Hackathon) Personal Data? | v1 (Production) Classification | Purpose | Legal Basis (v1) | Retention | Who Sees It |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **E-01** | `HeadPose` (`pos`, `vel`, `forward`, `up`, `right`, `dtSec`, `trackingValid`) | **No** (Ephemeral RAM, `16.6 ms`) | **Non-PII Ephemeral** (Never stored or transmitted) | Real-time 6DoF kinematic collision projection | N/A (Local transient computation) | `16.6 ms` (overwritten next frame) | On-device `M-01` RAM only |
| **E-02** | `ObstacleSnapshot` (`id`, `min`, `max`, `vel`, `isDynamic`, `sourceConfidence`) | **No** (Ephemeral RAM, `16.6 ms`) | **Non-PII Ephemeral** (Abstract 3D AABB; zero RGB/camera pixels) | Minkowski swept-AABB TTC & wall suppression | N/A (Local transient computation) | `16.6 ms` | On-device `M-01` RAM only |
| **E-03** | `ActiveArc` (`hazardId`, `clockDeg`, `eccDeg`, `ttcSec`, `urgency`, `audioPan`, `opacity`) | **No** (Ephemeral RAM, pool of 3) | **Non-PII Ephemeral** | Render peripheral crescents on `Z = 110 cm` ring | N/A | `16.6 ms` | On-device `IRingRenderer` only |
| **E-04** | `AcquiredContour` (`hazardId`, `min`, `max`, `remainingSec`) | **No** (Ephemeral RAM, pool of 4) | **Non-PII Ephemeral** | Render `1.0 s` 1:1 `#00F0FF` world wireframe lock | N/A | `<= 1.0 s` | On-device `IRingRenderer` only |
| **E-05** | `EngineFrame` (`state`, `mode`, `ringOpacity`, `ringRadiusCm`, counts) | **No** (Ephemeral RAM, 1 struct) | **Non-PII Ephemeral** | Frame output contract between `M-01` & output adapters | N/A | `16.6 ms` | On-device orchestrator only |
| **E-06** | `AckRecord` (`hazardId`, `ackedAtSec`, `lastBearingDeg`, `isDynamic`) | **No** (Ephemeral RAM) | **Non-PII Ephemeral** | Suppress repeat alarms on static acknowledged hazards | N/A | Active walk (`<= 5.0 s` post-exit) | On-device `GazeAckLatch` only |
| **E-07** | `CalibrationProfile` (`profileId`, `subjectId`, `tunnelDiamDeg`, `lightingProfile`, `audioGain`, `prescribedByHprId`) | **No** (Session RAM defaults only) | **Personal / Health-Adjacent Data** (`tunnelDiamDeg` infers visual-field constriction; pseudonymized via `subjectId`) | Store & sync optometrist-prescribed optical tunnel & luminance settings (`API-06`) | **Explicit Consent** (DPDP § 6; GDPR Art. 9(2)(a); HIPAA Authorization) | Until user deletes or `365 d` inactivity (auto-purge) | Wearer/Guardian; consented Clinician (`P-03`); encrypted in `asia-south1` DB |
| **E-08** | `TelemetrySnapshot` (`seq`, `timestampSec`, `state`, `activeArcCount`, `minTtcSec`, `ringRadiusCm`, `cpuMs`) | **No** (256-slot local RAM ring buffer, `~4.2 s`) | **Anonymized Numeric Aggregates** (Opt-in IRB session summary via `API-07`; zero GPS, zero video, zero PII) | Clinical mobility performance evaluation & `TRACKING_PAUSED` safety monitoring | **Explicit Opt-In Consent** (`E-10.telemetryOptIn === true`) | RAM: `256` frames; v1 IRB summaries: **`180 days`** (CERT-In aligned) | Wearer; IRB clinical study team (k-anonymized `k >= 10`) |
| **E-09** | `CourseObstacleDef` (`cabinet_01`, `stool_01`, `doorway_left/right`, `cart_01`) | **No** (Static bundled TS) | **Non-PII Synthetic Asset** | 1:1 cm Lens Studio Preview & LEAF test corridor | N/A | Bundled read-only code | Public repo |
| **E-10** | `ClinicalConsentRecord` (`consentId`, `subjectId`, `consentVersion`, `supplementalAidAck`, `telemetryOptIn`, `minorGuardianVerified`, `consentedAtIso`, `revokedAtIso`) | *Not collected in MVP* | **Sensitive Personal Data** (Consent & guardian verification audit record) | Legal proof of informed consent, supplemental-aid notice, and DPDP § 9 minor/guardian verification (`API-08`) | **Explicit Consent & Legal Obligation** (DPDP § 6 & § 9; CDSCO/ICMR IRB audit) | Statutory audit log (`3 years` post-revocation in clinical trial mode, pseudonymized) | Wearer/Guardian; DPO; Regulatory Auditor (upon lawful request) |

> **Zero Bystander Data Guarantee:** Neither MVP nor v1 maintains any entity for bystander images, faces, voices, MAC addresses, or tracking identifiers.

---

## 3. DPDP Rules 2025 Notice & Accessible Consent Flow (v1)

Under **DPDP Act § 5–6** and **DPDP Rules 2025 Rule 3**, notice must be **itemized, clear, standalone, plain-language**, available in **English and all Eighth Schedule Indian languages** (launching v1 in **English, Hindi, Tamil, Marathi**, expanding via Bhashini), and **accessible to low-vision users** (screen-reader semantic markup + full spoken TTS playback—never forced tiny-print reading).

### 3.1 Granular Unbundled Consent Flow (Zero Dark Patterns per CCPA 2023)

1. **Core On-Device Mobility (`M-01`) Requires ZERO Cloud Consent:** A patient can decline **all** cloud sync (`API-06`, `API-07`) and still use 100% of on-device PeliPrism AR optical mobility cues offline.
2. **Separate Unchecked Toggles in v1 Companion Onboarding:**
   - **Mandatory Safety Acknowledgement (Non-Data):** *"I understand PeliPrism AR is a supplemental spatial orientation aid and does NOT replace my white cane, guide dog, or human guide, and does not detect downward stairs or clear glass in current versions."* (`supplementalAidAck: true` required).
   - **Optional Toggle 1 — Clinician Profile Sync (`E-07`):** Unchecked by default. Allows syncing `8°/10°/12°/15°` optical settings with a named optometrist (`prescribedByHprId`).
   - **Optional Toggle 2 — Anonymized IRB Safety Telemetry (`E-08`):** Unchecked by default. Uploads strictly numeric session summaries (zero video, zero audio, zero GPS).
   - **Optional Toggle 3 — Stationary Voice Sign Reader (`F-11`, `M-02`):** Unchecked by default. Discloses that single stationary still frames are sent transiently to Google Gemini Live via Snap RSG under Zero Data Retention when explicitly triggered.

### 3.2 Canonical DPDP Itemized Privacy Notice Text (v1 — Ready for Screen Reader & TTS)

> **PeliPrism AR — Plain-Language Privacy Notice (Version 1.0.0 — DPDP Act 2023 / DPDP Rules 2025)**
>
> **Who we are (Data Fiduciary):** PeliPrism AR Assistive Optics ("PeliPrism"), India. Contact Data Protection Officer / Grievance Officer: `dpo@peliprism.in` | Toll-Free Accessibility Helpline: *Assigned prior to v1 launch (Owner: DPO Designate, Target: Q1 2027)*.
>
> **What we NEVER collect:** We never record video, never photograph or identify bystanders around you, never track your GPS location, and never collect your Aadhaar number or show advertisements.
>
> **What personal data we collect ONLY if you opt in:**
> 1. **Optical Calibration Settings (`E-07`):** Your tunnel angle preset (`8°/10°/12°/15°`), brightness comfort level (`Dim/Indoor/Outdoor`), and audio volume, stored under a random code (`subjectId`) so your eye doctor can tune your glasses.
> 2. **Anonymized Safety Metrics (`E-08`):** Numeric counts of alerts and sensor pauses—never images or locations—to help clinics verify device safety.
> 3. **Consent Record (`E-10`):** Date/time of your permission and, if you are under 18 or use a legal guardian, verification of guardian consent.
>
> **Where your data lives:** Encrypted strictly inside India (`Mumbai` primary, `Delhi` backup).
>
> **Your Rights (1-Tap Control):** You may view, correct, download, withdraw consent, or permanently erase all your data at any time with 1 tap inside the Companion App (or by voice / emailing `dpo@peliprism.in`). Withdrawing consent is as easy as giving it and **never** disables your offline collision alerts. If your grievance is unresolved, you may complain to the **Data Protection Board of India (`dpbi.gov.in`)**.

---

## 4. Children's Data (`<18` Adolescent RP) & Lawful Guardianship (DPDP § 9)

Retinitis Pigmentosa frequently manifests in **adolescence (ages 10–17)** (e.g., X-linked RP, Usher syndrome), and some elderly advanced-POAG users (`P-02`) or users with multiple disabilities under the **Rights of Persons with Disabilities (RPwD) Act, 2016** may act through a **lawful guardian**. DPDP Act § 9 and DPDP Rules 2025 Rule 10 impose strict, non-negotiable duties:

1. **MVP Protection:** Zero personal data is collected from anyone—including minors `<18`—eliminating § 9 exposure entirely in the hackathon prototype.
2. **v1 Verifiable Parental / Lawful Guardian Consent (Before Any Cloud Sync):**
   - **Age & Guardianship Gate:** During v1 companion account creation, the user declares whether the wearer is `<18` or assisted by a lawful guardian under the RPwD Act 2016 / National Trust Act 1999.
   - **Verifiable Identity Mechanism (DPDP Rules 2025 Rule 10):** Parent/guardian identity and adult age (`>= 18`) are verified via **DigiLocker Virtual Token / Authorized Identity Locker** (zero raw Aadhaar storage, preserving *Puttaswamy* minimization) OR in-person **verified eye-clinic attestation** by a registered ABDM HPR optometrist (`P-03`) alongside a signed guardian consent artifact (`minorGuardianVerified: true` in `E-10`).
   - **Lawful Guardian Verification (Persons with Disability):** Verifies the guardian's appointment order issued by a court, Designated Authority under RPwD Act 2016 § 14, or Local Level Committee under the National Trust Act 1999.
3. **Hard Statutory Prohibitions for Users `<18` (DPDP § 9(2)–(3)):**
   - **Zero** behavioral monitoring, **zero** tracking across sessions, **zero** profiling, and **zero** targeted advertising or commercial notifications.
   - IRB telemetry (`API-07`) for minors requires **both** verifiable parental consent AND **adolescent assent** (age-appropriate spoken explanation) plus Institutional Ethics Committee (IEC) pediatric protocol approval.

---

## 5. Data Principal Rights & 1-Tap Erasure SLA (`API-08`)

| Data Principal Right (DPDP § 11–14 / GDPR Art. 15–22) | User-Accessible Channel (v1) | Technical Implementation | SLA |
| :--- | :--- | :--- | :--- |
| **Right to Access & Summary (§ 11)** | Companion App `"My Data"` (VoiceOver/TalkBack) or `dpo@peliprism.in` | Returns JSON + plain-language accessible HTML summary of `E-07`, `E-08` summaries, `E-10`, and linked HPR clinician | Immediate in-app / `<= 72 h` email |
| **Right to Correction & Updating (§ 12)** | Companion App or clinician `PUT /v1/profiles/{id}` (`API-06`) | Updates `CalibrationProfile` immediately with audit timestamp | Immediate (`< 1 s`) |
| **Right to Consent Withdrawal & 1-Tap Erasure (§ 6(4), § 12)** | **1-Tap `"Erase All My Data"`** button (accessible 5.5 cm/large touch target + voice confirm) calling **`DELETE /v1/data/{subjectId}` (`API-08`)** | Atomically revokes `E-10` consent, triggers PostgreSQL `ON DELETE CASCADE` hard deletion of `E-07` profiles & `E-08` summaries, wipes local device keychain, and returns confirmation receipt (`status: "ERASED"`). Backup snapshots age out automatically within `30 d` (never restored into active DB without re-applying deletion tombstones). | **Immediate (`< 5 s`) active DB wipe**; `<= 24 h` end-to-end confirmation |
| **Right to Grievance Redressal (§ 13)** | Accessible web form, `dpo@peliprism.in`, or voice helpline | Ticketed in grievance register with unique tracking ID; escalation link to DPBI (`dpbi.gov.in`) | Ack `<= 24 h`; resolution `<= 15 days` (well inside DPDP statutory cap) |
| **Right to Nominate (§ 14)** | Companion App `"Trusted Nominee"` setting | Allows wearer to nominate a family member/caregiver to exercise privacy rights in the event of death or incapacity | Immediate on confirmation |

---

## 6. Data Protection Impact Assessment (DPIA) Summary

Even before reaching Significant Data Fiduciary (SDF) thresholds under DPDP § 10, PeliPrism AR conducts a voluntary pre-launch DPIA (mandatory for GDPR Art. 35 health data and ISO 27701 best practice):

| DPIA Dimension | Assessment | Mitigation & Sign-Off |
| :--- | :--- | :--- |
| **Necessity & Proportionality** | Mobility cues (`M-01`) need **zero** personal data to function. Only optional clinician calibration (`E-07`) and voluntary IRB safety metrics (`E-08`) touch persistent storage. | Strict architectural separation: offline mobility works with zero account (`ADR-0006`). |
| **Bystander Impact in Public Spaces** | High societal risk if smart glasses capture non-consenting passersby in hospitals, metros, or homes. | Zero RGB access in `M-01`/`API-02`; single-frame ZDR + `bystander_privacy` refusal in v1 `F-11`. |
| **Inference of Disability Status** | Knowing a user's `tunnelDiamDeg` (`8°/10°/12°`) reveals RP/Glaucoma visual disability (protected under RPwD Act 2016 & GDPR Art. 9). | Pseudonymized `subjectId`, zero plain-text names in DB, CMEK AES-256 encryption, zero third-party ad/analytics SDKs, discreet `132g` consumer form factor. |
| **Breach Impact & Notification** | Unauthorized access to `asia-south1` DB could expose pseudonymized profiles or consent timestamps. | Private IP DB + CMEK + `RUNBOOK.md §5` **72-hour DPBI & accessible Data Principal notification** + **6-hour CERT-In** notification. |
| **DPIA Approval Gate** | Must be signed off by DPO Designate + Clinical Safety Officer prior to v1 clinical pilot (`Q1 2027`). | Tracked in [RISK_REGISTER.md](./RISK_REGISTER.md) (`R-09`). |

---

## 7. Cross-Border Data Transfer Rules (India, EU, US)

| Region / Jurisdiction | v1 Storage Residency | Cross-Border Rule & Compliance Mechanism |
| :--- | :--- | :--- |
| **India (Primary Launch Market)** | **100% India Sovereign:** Primary `GCP asia-south1` (Mumbai) + Encrypted DR `GCP asia-south2` (Delhi) + 180-day CERT-In WORM logs in `asia-south1`. | **Zero cross-border transfer** of `E-07`/`E-10` clinical records. Complies with DPDP § 16 (any future government blacklist/localization notifications) and CERT-In 2022 Directions. Exception: opt-in v1 `F-11` stationary frame sent to Gemini Live via Snap RSG uses **India (`asia-south1`) Vertex/Gemini endpoint** whenever available, or explicit cross-border disclosure + ZDR if routed outside India. |
| **European Union (Future v2 Expansion)** | Dedicated EU region (`europe-west3` Frankfurt / `europe-west4` Netherlands) | Regional tenant isolation avoids routine EU→non-EU transfers; where support access is required, governed by **EU Standard Contractual Clauses (SCCs)** + Transfer Impact Assessment (TIA). |
| **United States (Future v1/v2 Clinic Integration)** | Dedicated US HIPAA-eligible region (`us-central1` / `us-east4`) with **Google Cloud HIPAA BAA** | Clinic integrations operate strictly under signed **HIPAA Business Associate Agreement (BAA)**; zero US PHI mixed into India database instances. |
