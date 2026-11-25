# Data Pipeline, Provenance & Lineage (`MVP` vs. `v1`)
> Project: PeliPrism AR · Owner: ML Safety Engineer & Clinical AI Ethicist · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Data Model](../03-engineering/DATA_MODEL.md) · [Models](./MODELS.md) · [AI Evals](./AI_EVALS.md) · [Privacy](../06-security-compliance/PRIVACY.md) · [Compliance](../06-security-compliance/COMPLIANCE.md)

---

## 1. Architectural Principle: Zero-PII Synthetic MVP, Consent-Locked Clinical v1

PeliPrism AR follows strict **data minimization by architecture** (`ADR-0006`):

- **MVP (Hackathon Prototype):** **Zero PII, zero cloud database, zero camera frame storage, zero RAG/vector store.** Every geometry coordinate, obstacle trajectory, and optical constant flows from bundled deterministic TypeScript fixtures (`Assets/Scripts/Core/CourseFixtures.ts`, `E-09`) and published peer-reviewed optical baselines into ephemeral RAM (`E-01`–`E-08`) that vanishes the instant the Lens closes.
- **v1 (Production Clinical & IRB Trial Path):** Introduces an **strictly opt-in, air-gapped-by-default** clinical telemetry and calibration sync pipeline (`API-06`, `API-07`, `API-08`) hosted in **GCP `asia-south1` (Mumbai)** under Institutional Ethics Committee (IEC/IRB) approval, DPDP Act 2023 verifiable consent (`E-10`), zero raw RGB/audio exfiltration, and 1-tap complete erasure.

```mermaid
flowchart LR
    subgraph MVP["MVP (Hackathon — 100% On-Device, Zero PII, Zero Cloud)"]
        Schepens["Published Optical Constants<br/>Harvard Schepens / WCAG / CIE"] --> Config["PeliPrismConfig.ts<br/>Frozen Constants"]
        Fixtures["CourseFixtures.ts (E-09)<br/>1:1 cm Stand-In Corridor"] --> HazardSrc["StandInHazardSource (API-02)<br/>or WorldQueryHazardSource (F-09)"]
        Config --> Engine["M-01: PeliPrismEngine<br/>Pure Ephemeral RAM"]
        HazardSrc --> Engine
        Engine --> RingBuf["TelemetryRingBuffer (E-08)<br/>256 Ephemeral RAM Slots"]
        RingBuf --> Logger["Lens Studio Logger / LEAF Tests<br/>(Discarded on Session End)"]
    end

    subgraph V1["v1 (Production Clinical Trial — Opt-In IRB Only)"]
        RingBuf -.->|Opt-In Consent E-10 Verified| Scrub["Edge Anonymizer<br/>Strips Device ID, GPS, Raw Frames<br/>Relative ms Timestamps Only"]
        Scrub -->|TLS 1.3 · API-07| Ingest["GCP asia-south1 (Mumbai)<br/>Zod Schema Validator"]
        Ingest --> DB["Postgres 16 (Encrypted KMS)<br/>Anonymized Mobility Summaries"]
        DB --> ClinDash["IRB Clinical Analysis<br/>k>=10 Cohort Aggregation"]
        Erase["1-Tap User/Guardian Erasure<br/>API-08: DELETE /v1/data/{subjectId}"] -->|Cascade + Receipt <24h| DB
    end
```

---

## 2. Data Sources, Provenance & Licences

| Source ID | Dataset / Reference | Scope | URL / Origin | Licence & Legal Basis | PII? | How Used |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`DS-01`** | **Harvard Schepens *Vision Multiplexing* & Optical Field-Expansion Baselines** (Prof. Eli Peli et al., *Optometry & Vision Science*, *IOVS*, *JOSA A*, 2001–2024) | MVP + v1 | [Schepens Eye Research Institute — Peli Lab](https://www.schepens.harvard.edu/) | Published peer-reviewed scientific literature (open mathematical/psychophysical parameters cited; zero patient-level records) | **None** | Defines tunnel-vision field diameters (`6°–15°`), head-centric scanning behavior in `<10°` RP, perimacular inset margin (`RING_INSET_RATIO = 0.832`), and standardized obstacle-course metrics. |
| **`DS-02`** | **Canonical 1:1 cm Synthetic Corridor (`CourseFixtures.ts`, `E-09`)** | MVP + v1 | `Assets/Scripts/Core/CourseFixtures.ts` (first-party) | Project-owned open-source (MIT) | **None** | Provides exact centimeter AABBs for `800×220 cm` hallway, `cabinet_01` (`Y=158 cm`), `stool_01` (`Y=32 cm`), `doorway_left/right` (`78 cm` gap), and `cart_01` (`65 cm/s` piecewise trajectory) shared identically by Stand-In, Vitest, and LEAF. |
| **`DS-03`** | **Human Factors & Photophobia Standards** (WCAG 2.2 SC 2.3.1, ITU-R BT.1702, CIE Photopic Luminance) | MVP + v1 | [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [ITU-R BT.1702](https://www.itu.int/rec/R-REC-BT.1702/) | Public international technical standards | **None** | Sets hard seizure pulse cap (`1.8 Hz <= 2.0 Hz`), `100 ms` fade-in ramp, and `DIM/INDOOR/OUTDOOR` luminance caps (`<=30 / <=120 / <=600 cd/m²`). |
| **`DS-04`** | **AI4Bharat `IndicVoices` Benchmark** *(Offline Eval Only)* | v1 Eval (`M-03`) | [AI4Bharat IndicVoices](https://ai4bharat.iitm.ac.in/datasets/indicvoices) | CC-BY-4.0 (Attribution) | De-identified public corpus | Offline benchmark reference for Indian regional accent ASR validation (`hi-IN`, `ta-IN`, `mr-IN`, `en-IN`); **never bundled on device**. |
| **`DS-05`** | **IIIT Hyderabad `IndicSTR12` / Bhashini ULCA Benchmarks** *(Offline Eval Only)* | v1 Eval (`M-02`, `M-03`) | [Bhashini ULCA](https://bhashini.gov.in/) · [IIIT-H CVIT Scene Text](https://cvit.iiit.ac.in/research/projects/cvit-projects/indicstr12) | Academic / Government Open Benchmark Licence | **None** | Augments `PELI-SIGN-IN-500` offline OCR evaluation across Hindi, Marathi, and Tamil street/retail signage; **never used to train or ship weights on device**. |
| **`DS-06`** | **IRB-Approved Clinical Mobility Telemetry** *(LVPEI / Aravind Eye Care Partner Pilot)* | v1 Clinical Trial | Collected via opt-in `API-07` (`POST /v1/sessions/telemetry`) | Institutional Ethics Committee (IEC/IRB) Protocol + Explicit DPDP/HIPAA Consent (`E-10`) | Pseudonymized health-adjacent trial ID (zero raw video/audio/names) | Evaluates real-world overhead collision reduction, `State 3` dropout frequency, and `CalibrationProfile` ergonomics across RP & POAG cohorts. |

---

## 3. Ingestion, Cleaning, Validation & Labelling

### 3.1 MVP Pipeline (Zero-PII Deterministic Ingestion)
1. **Static Configuration Ingestion:** `PeliPrismConfig.ts` and `CourseFixtures.ts` are frozen `as const` TypeScript modules compiled and type-checked (`tsc --noEmit` strict mode) at build time.
2. **Runtime Sensor Sanitization (Cleaning):** Every frame entering `M-01` via `IPoseProvider` (`API-01`) and `IHazardSource` (`API-02`) passes through `isFiniteVec3()` and `dtSec > 0` validation in `MathPrimitives.ts`:
   - Any `NaN`, `±Infinity`, zero-length basis vector, or `trackingValid === false` flag is **rejected immediately**—never clamped silently to `(0, 0, 0)`—and forces **`State 3: TRACKING_PAUSED`** (`R-01`).
   - Obstacle snapshots with invalid inverted AABBs (`min > max`) or `sourceConfidence < 0.50` (on hardware `/specs-world-query`, `F-09`) are quarantined and logged in `TelemetryRingBuffer` without triggering spurious arcs.
3. **Labelling:** Not applicable in MVP—ground truth for `24` Vitest tests, `500`-seed SO(3) invariance checks, and `6` LEAF scenarios is analytically exact.

### 3.2 v1 IRB Clinical Mobility Telemetry Pipeline (`API-07`)
1. **Edge Anonymization (On-Device Before Transmission):**
   - Strips hardware serial numbers, MAC addresses, IP addresses, GPS coordinates, and user names.
   - Replaces wall-clock timestamps with session-relative milliseconds (`t_rel_ms`) and a rotating per-trial random UUID (`subject_pseudo_id`) stored separately in the clinic's air-gapped consent ledger (`E-10`).
   - **Hard Drop Guarantee:** Raw camera frames, 3D room meshes, and microphone audio **never enter `TelemetrySnapshot` (`E-08`)** and cannot be serialized by `API-07`.
2. **Server Ingestion & Cleaning (`GCP asia-south1` Mumbai):**
   - Strict OpenAPI 3.1 / Zod schema validator rejects any payload containing unexpected string fields, free-text notes, or out-of-range telemetry values (`TTC < 0`, `eccDeg > 180`).
   - Deduplicates retries via idempotency key `(session_id, sequence_num)`.
3. **Cohort Aggregation & Labelling:**
   - Mobility-course clinical labels (e.g., `"overhead_contact_avoided"`, `"cane_contact"`, `"gaze_acquired"`) are entered by the observing Certified O&M Specialist on an IRB tablet synchronized only by `session_id`.
   - External research exports enforce **k-anonymity (`k >= 10`)** across age band, disease subtype (`RP` vs. `POAG`), and tunnel preset (`8°/10°/12°/15°`).

---

## 4. Embeddings, Vector Store & RAG Design

### 4.1 MVP Decision: Explicitly ZERO RAG & ZERO Vector Store
Per Ponytail YAGNI discipline and clinical safety requirements (`ADR-0001`):
- **No vector database, no embedding pipeline, and no RAG retrieval exist in MVP.**
- Real-time obstacle projection is a pure physics/geometry problem solved in `<0.20 ms` by `M-01`. Adding embeddings or retrieval would introduce unnecessary latency, nondeterminism, cloud dependencies, and cost (`₹0` vs. `₹3,500–₹15,000/mo` managed vector DBs) with zero benefit to tunnel-vision mobility.

### 4.2 v1 Optional Feature: Lightweight Local Static FAQ Index (Non-Clinical Only)
If v1 users ask basic device-operation questions while stationary (e.g., *"How do I switch to Dim mode?"*, *"Does this replace my white cane?"*), PeliPrism AR uses a **zero-vector, zero-cloud, read-only local JSON index**:
- **Architecture:** Bundled `<50 KB` signed JSON file (`Assets/Data/faq_index_v1.json`) containing ~40 clinician-approved Q&A entries in `en-IN`, `hi-IN`, `ta-IN`, and `mr-IN`.
- **Retrieval:** Deterministic normalized BM25 / exact-keyword matcher (`<1 ms` on-device) with hard confidence threshold (`score >= 0.70`); zero external embeddings, zero generative synthesis, zero hallucination risk.
- **Chunking / Re-Ranking:** Not applicable—each FAQ entry is an atomic, pre-vetted `<= 35`-word spoken answer signed off by the Clinical & Systems Lead (`P-03`).
- **Scope Boundary:** Covers **device ergonomics, charging, calibration presets, and safety disclaimers ONLY**—strictly prohibited from answering medical or diagnostic questions.

---

## 5. Entity Lineage, Refresh Cadence & Retention (`E-01`–`E-10`)

| Entity ID | Entity Name | Origin | Transformations | Storage Location | Retention / TTL | Refresh Cadence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`E-01`** | `HeadPose` | Lens Studio Camera / SPECS 6DoF IMU (`API-01`) | Finite-diff velocity + `isFiniteVec3` sanitizer | Ephemeral RAM (single reused struct) | **1 frame (`16.6 ms`)** | 60 Hz |
| **`E-02`** | `ObstacleSnapshot` | `CourseFixtures.ts` (MVP) / `/specs-world-query` (v1) | AABB bounds check + confidence filter | Ephemeral RAM (pre-allocated pool of 32) | **1 frame (`16.6 ms`)** | 60 Hz |
| **`E-03`** | `ActiveArc` | `M-01` Minkowski TTC + Retinal Projection | Priority sort + `MAX_VISIBLE_ARCS = 3` cap | Ephemeral RAM (pool of 3) | **1 frame (`16.6 ms`)** | 60 Hz |
| **`E-04`** | `AcquiredContour` | `M-01` Gaze-Acquisition Latch (`F-03`) | `1.0 s` countdown decay | Ephemeral RAM (pool of 4) | **`<= 1.0 s`** | 60 Hz |
| **`E-05`** | `EngineFrame` | `M-01` `PeliPrismEngine.step()` | Aggregates `E-03`, `E-04`, state & luminance gain | Ephemeral RAM (1 reused struct) | **1 frame (`16.6 ms`)** | 60 Hz |
| **`E-06`** | `AckRecord` | `GazeAckLatch` (`F-03`) | Static cooldown (`d > 250 cm` + `5.0 s`) / dynamic re-arm | Ephemeral RAM (session Map) | **Cleared on session end** | Event-driven |
| **`E-07`** | `CalibrationProfile` | User pinch (`F-07`) / Clinician sync (`API-06`, v1) | Validated against `TUNNEL_PRESETS_DEG` & `LIGHTING_PROFILES` | RAM (MVP) / Local AES-256 device store (v1) | Session (MVP) / Until user reset or erasure (v1) | User/clinician edit |
| **`E-08`** | `TelemetrySnapshot` | `TelemetryRingBuffer` (`256` slots) | Numeric-only frame metrics; edge-anonymized in v1 (`API-07`) | Ephemeral RAM (MVP) / GCP Mumbai Postgres 16 (v1 opt-in) | Overwritten every `256` frames (MVP) / `365 days` max or IRB study close (v1) | 60 Hz (ring) / Session end (v1 sync) |
| **`E-09`** | `CourseObstacleDef` | Bundled `CourseFixtures.ts` | Frozen `as const` | Read-only app bundle | App version lifetime | Release-pinned |
| **`E-10`** | `ClinicalConsentRecord` | v1 Onboarding / Guardian Consent (`API-08`) | Versioned SHA-256 notice hash + timestamp | Local encrypted + GCP Mumbai Consent Table (v1) | Legal statutory minimum (`3 yrs` audit proof after withdrawal) | On consent update |

---

## 6. 1-Tap Complete Erasure & User Sovereignty (`API-08`)

In alignment with India's **Digital Personal Data Protection (DPDP) Act 2023 (Section 12 — Right to Erasure)**, **HIPAA**, and **GDPR Article 17**:

1. **MVP (Zero-Footprint by Default):** Closing the Lens clears 100% of RAM (`E-01`–`E-08`). There is zero persisted user data to erase.
2. **v1 On-Device 1-Tap Reset:** A dedicated `"Reset & Erase All Local Data"` control in the v1 companion settings immediately wipes local `CalibrationProfile` (`E-07`), cached audio preferences, and local consent token (`<1 second`).
3. **v1 Cloud & IRB Trial 1-Tap Erasure (`API-08` — `DELETE /v1/data/{subjectId}`):**
   - Triggered by the patient, legal guardian (for `<18` users), or clinic coordinator.
   - Executes an atomic Postgres transaction deleting all `TelemetrySnapshot` (`E-08`) rows and `CalibrationProfile` (`E-07`) cloud backups keyed to `subjectId`, rotates and destroys the per-subject KMS encryption key (cryptographic erasure of encrypted backups), and returns a signed `erasure_receipt_id` within **`<24 hours`** (target synchronous execution `<5 seconds`).
   - Only a minimal, non-clinical legal audit tombstone (`erasure_receipt_id`, `erased_at_utc`, `consent_version`) is retained to prove statutory compliance.
