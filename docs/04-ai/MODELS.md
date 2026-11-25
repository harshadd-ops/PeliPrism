# AI & Deterministic Model Registry (`M-01`–`M-03`)
> Project: PeliPrism AR · Owner: ML Safety Engineer & Clinical AI Ethicist · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](../03-engineering/ARCHITECTURE.md) · [Prompts](./PROMPTS.md) · [AI Evals](./AI_EVALS.md) · [Data Pipeline](./DATA_PIPELINE.md) · [Responsible AI](./RESPONSIBLE_AI.md) · [Medical Device](../06-security-compliance/MEDICAL_DEVICE.md)

---

## 1. Architectural Governance: "Let AI Suggest, Let Plain Code Decide"

PeliPrism AR enforces a hard safety boundary between **real-time collision kinematics** and **optional multimodal scene assistance**, directly operationalizing Joe Holmes's architectural law (*"Let AI suggest, let plain code decide"*) and Prof. Eli Peli's Harvard Schepens *Vision Multiplexing* theorem:

1. **MVP (Hackathon Prototype) — 100% Deterministic Core (`M-01` Only):** Every real-time peripheral hazard projection, parallel-wall filter, gaze-acquisition auto-dismiss, stereo audio cue, and `State 3: TRACKING_PAUSED` fail-safe runs inside **`M-01` (`PeliPrismEngine`)** in pure TypeScript (`<0.20 ms/frame`, `0` LLM calls, `₹0/call`, `0` hallucinations, `0 B` per-frame heap allocation). **No neural network or cloud LLM is permitted inside the 60 FPS mobility safety loop.**
2. **v1 (Production Clinical Path) — Strictly Stationary Optional AI (`M-02` & `M-03`, Feature `F-11`):** Multimodal sign/aisle reading (`M-02`, Google Gemini Live via Snap Remote Service Gateway) and multilingual voice triggers (`M-03`, Snap `/specs-asr`) are physically locked behind a deterministic **`StationaryGate`** (`|v_head| < 10 cm/s` AND `engine.state === CLEAR_PATH`) and always paired with deterministic `5.5 cm × 5.5 cm` (`3.5°`) SIK `PinchButton` fallbacks (`F-07`).

```mermaid
flowchart LR
    subgraph SafetyLoop["60 FPS Mobility Safety Loop (MVP + v1 Core — ZERO AI)"]
        Pose["IPoseProvider (API-01)<br/>6DoF HeadPose (E-01)"] --> M01["M-01: PeliPrismEngine<br/>Deterministic Kinematic Solver<br/><0.20 ms · ₹0 · 0 Hallucinations"]
        Haz["IHazardSource (API-02)<br/>Stand-In / WorldQuery (E-02)"] --> M01
        M01 --> Ring["IRingRenderer (API-03)<br/>Z=110cm Crescents / State 3"]
        M01 --> Audio["IAudioCueSink (API-04)<br/>Spatial Wood-Tap / Chime"]
    end

    subgraph StationaryLoop["v1 Optional Stationary Assistive Loop (F-11 ONLY)"]
        Mic["6-Mic Beamformed Audio"] --> M03["M-03: Snap /specs-asr<br/>Multilingual ASR (40+ Langs)"]
        M03 --> Router["VoiceCommandRouter.ts<br/>Deterministic Whitelist"]
        SIK["SIK PinchButton Fallback (F-07)"] --> Gate["StationaryGate.ts<br/>Hard Lock: |v_head| < 10 cm/s<br/>AND State == CLEAR_PATH"]
        Router --> Gate
        Gate -->|Single Explicit Frame| M02["M-02: Gemini Live (Snap RSG)<br/>Stationary Sign Reader"]
        M02 -->|Strict JSON| Validator["ResponseSafetyValidator.ts<br/>Blocks Nav/Med/PII/Injection"]
        Validator --> TTS["Spatial TTS Output (<=30 words)"]
    end

    M01 -.->|State != CLEAR_PATH<br/>Immediate Abort| Gate
```

---

## 2. Model Registry Summary (`M-01`–`M-03`)

| Model ID | Name & Provider | Feature / Scope | Runtime & Location | Latency (p50 / p95) | Cost / Call (₹) | Fallback Mechanism | EU AI Act Tier |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`M-01`** | **`PeliPrismEngine` Deterministic Kinematic Solver** (First-party TypeScript `5.8.x`) | `F-01`–`F-08` (**MVP + v1 Core**) | 100% On-Device (Lens Studio `5.23.2` / SPECS OS 2.0 / Node `26.13.1 LTS`) | `0.08 ms` / `<0.20 ms` per frame (60 FPS) | **`₹0.00`** (`₹0/mo`) | `State 3: TRACKING_PAUSED` watchdog + `65 cm` proximity floor (`R-01`, `R-05`) | **Not an AI System** (Art. 3(1) classical physics/geometry) |
| **`M-02`** | **Google Gemini Live (`gemini-2.5-flash-live`) via Snap Remote Service Gateway** | `F-11` (**v1 Optional**, excluded from MVP) | Cloud via Snap RSG (GCP `asia-south1` Mumbai ZDR endpoint in v1) | `1,100 ms` / `<2,500 ms` per stationary query | `₹0.00` (Snap RSG sandbox) / **`~₹0.15`** (v1 prod) | Motion-abort (`v >= 10 cm/s`), `3.0 s` offline timeout message, zero impact on `M-01` | **GPAI Integration** (Art. 50 Transparency; isolated from medical core) |
| **`M-03`** | **Snap `/specs-asr` Multilingual ASR** (Snap OS 2.0 SDK; optional Bhashini fallback in v1) | `F-11` (**v1 Optional**, excluded from MVP) | Hybrid On-Device / Snap Gateway (`40+` languages) | `240 ms` / `<650 ms` per utterance (`<=4 s`) | **`₹0.00`** (bundled SDK) / `~₹0.04` (v1 Bhashini fallback) | Deterministic `5.5 cm × 5.5 cm` (`3.5°`) SIK `PinchButton` pill (`F-07`) | **Non-High-Risk Voice Input** (gated by deterministic command router) |

---

## 3. Model Card — `M-01`: `PeliPrismEngine` Deterministic Kinematic Solver

### 3.1 Technical Specification
- **Model ID:** `M-01`
- **Task:** Real-time 3D collision risk triage, Minkowski swept-AABB Time-to-Contact (`TTC`) computation, parallel-wall false-alarm suppression, zero-velocity proximity bubble detection, binocular retinal clock-face projection (`r_tunnel < θ_ecc <= 45°` mapped onto `R_ring` at `Z = 110 cm`), gaze-acquisition auto-dismiss & dynamic hazard re-arming, and SLAM/depth fault fail-safe supervision.
- **Exact Implementation & Version:** First-party pure TypeScript module `Assets/Scripts/Core/PeliPrismEngine.ts` (v0.1.0, TypeScript `5.8.x` strict mode, zero Lens Studio globals, zero external ML libraries). Consumes canonical primitives from `MathPrimitives.ts`, `PeliPrismConfig.ts`, `GazeAckLatch.ts`, and `TelemetryBuffer.ts`.
- **Why Chosen (ADR-0001):**
  1. **Zero Hallucination & Formal Verifiability:** Collision alerts for blind peripheral quadrants are safety-critical (`IEC 62304 Class B` path in v1). Closed-form Kay-Kajiya 2D Minkowski slab intersection (`computeSweptAabbTtcSec`) and orthonormal head-basis projection (`projectPointToHeadRetina`) yield mathematically identical results across every execution and pass `24` Vitest unit tests + `500`-seed SO(3) rotation invariance checks.
  2. **Hard Real-Time Frame Budget:** At `75 cm/s` indoor walking speed, every `100 ms` of latency costs `7.5 cm` of stopping distance. `M-01` executes in `<0.20 ms` (`<1.2%` of a `16.6 ms` 60 FPS frame) with `0` heap allocations per frame (pre-allocated scratch vectors and `ActiveArc[3]` / `AcquiredContour[4]` object pools).
  3. **Zero Privacy Risk & Offline Resilience:** Runs 100% on-device with zero network sockets, zero camera frames leaving RAM, and `₹0` variable token cost.

### 3.2 Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| **Multimodal VLM/LLM in the Mobility Loop** (Gemini Live / GPT-4o Vision) | `1,000–3,500 ms` round-trip latency (`75–260 cm` blind travel before alert), stochastic spatial hallucinations, requires streaming outward camera video to cloud (violates bystander privacy & DPDP/EU AI Act Art. 5 risk), destroys battery in `<30 min`, and costs `₹25–₹80/hour` per user. |
| **On-Device Neural Object Detector** (YOLO-Nano / MobileNet-SSD on RGB) | Cannot measure reliable metric distance (`cm`) or 3D closing velocity (`cm/s`) from monocular RGB alone; fails in dim indoor light (precisely when RP nyctalopia patients need aid most); adds `18–35 ms` GPU/NPU thermal load and unpredictable false negatives on unusual objects (ajar white cabinet doors against white walls). |
| **Static Optical Fresnel Peli Prisms (Physical Glass)** | Fixed optical prisms cannot filter harmless parallel walls (`|X| > 45 cm`), cause persistent diplopia/visual confusion during clear walking, and cannot dynamically dismiss once glanced at (`F-03`). |
| **Continuous Dense LiDAR Wireframe / Point-Cloud Overlay** | Violates RP photophobia safety (`R-03`) and Sattvic restraint (`>85%` blank); floods the `8°–12°` tunnel with cone-bleaching noise and causes alarm fatigue within 30 seconds (`R-04`). |

### 3.3 Inputs, Outputs, Limits & Performance
- **Inputs (Caller-Owned Pre-Allocated Structs):**
  - `pose: HeadPose` (`E-01`) — `pos (cm)`, `vel (cm/s)`, orthonormal `(forward, up, right)` basis vectors (Lens Studio `-Z` forward), `dtSec`, `trackingValid: boolean`.
  - `obstacles: readonly ObstacleSnapshot[]` (`E-02`) — up to `32` scene AABBs (`id`, `min`, `max` in cm, `vel` in cm/s, `isDynamic`, `sourceConfidence`) from `StandInHazardSource` (Preview) or `WorldQueryHazardSource` (16-ray sparse annulus on `SPECS 27`).
  - `config: CalibrationProfile` (`E-07`) — `tunnelDiamDeg ∈ {8, 10, 12}` (v1 adds `15`), `lightingProfile ∈ {DIM, INDOOR, OUTDOOR}`.
- **Outputs (`EngineFrame`, `E-05` — Reused In-Place):**
  - `state ∈ {CLEAR_PATH, PERIPHERAL_CUE, HAZARD_ACQUIRED, TRACKING_PAUSED}`
  - `ringOpacity` (`0.0` strictly enforced on `CLEAR_PATH`), `ringRadiusCm` (`6.40 / 8.00 / 9.61 cm` at `Z = 110 cm` via `RING_INSET_RATIO = 0.832`)
  - `activeArcs: ActiveArc[]` (`E-03`, capped at `MAX_VISIBLE_ARCS = 3`, sorted by ascending `ttcSec` / distance, containing `clockDeg`, `eccDeg`, `ttcSec`, `urgency ∈ {CAUTION, URGENT}`, `doublePulse`, `audioPan`)
  - `acquiredContours: AcquiredContour[]` (`E-04`, pool of `4`, `1.0 s` world-anchored `#00F0FF` lock)
  - `TelemetrySnapshot` (`E-08`) written into 256-slot `TelemetryRingBuffer`.
- **Latency & Cost:**
  - **p50:** `0.08 ms` · **p95:** `<0.20 ms` (32 AABBs) · **Heap Allocation:** `0 B/frame` · **Cost:** **`₹0.00 / call`** (`₹0 / user / month`).
- **Operational Capacity Limits:**
  - Maximum active range: `MAX_ACTIVE_RANGE_CM = 350 cm` (`3.5 m`).
  - Maximum sensor eccentricity: `MAX_SENSOR_ECC_DEG = 45.0°` (aligned with `SPECS 27` `51°` hardware / `37°×32°` Preview cone).
  - Body collision envelope: `BODY_CLEARANCE_RADIUS_CM = 45 cm`, vertical band `BODY_Y_MIN_CM = 5 cm` to `BODY_Y_MAX_CM = 185 cm`.
  - Caution / Urgent thresholds: `TTC_CAUTION_SEC = 2.50 s`, `TTC_URGENT_SEC = 1.50 s`, `MIN_CLOSING_SPEED_CM_S = 15 cm/s`, `PROXIMITY_FLOOR_CM = 65 cm`.
  - Seizure / Photophobia hard caps: `100 ms` cubic ease-out fade-in, urgent pulse `1.8 Hz` (`<= 2.0 Hz` WCAG 2.2 SC 2.3.1 / ITU-R BT.1702), luminance gain caps (`DIM = 0.35 / <=30 cd/m²`, `INDOOR = 0.75 / <=120 cd/m²`, `OUTDOOR = 1.0 / <=600 cd/m²`).
- **Fallback Behavior:**
  - **SLAM/Depth Dropout or Non-Finite Math (`!trackingValid`, `NaN`, `Infinity`, or `dtSec <= 0`):** Immediately transitions to **`State 3: TRACKING_PAUSED`**, clears stale collision arcs, renders `12 o'clock` Slate-Amber (`#D9A05B`, `35%` alpha) broken-ring glyph, and triggers descending audio chime (`330 -> 220 Hz`, `5 s` debounce) so silence is never mistaken for safety (`R-01`).
  - **Zero-Velocity Lean-In (`|v_rel| < 15 cm/s`):** `PROXIMITY_FLOOR_CM = 65 cm` triggers `URGENT` regardless of velocity (`R-05`).
- **On-Device vs. Cloud:** **100% On-Device.** Zero network permissions required.
- **Indic Language & Literacy Performance:** **100% Language- and Literacy-Agnostic.** Communicates solely via directional retinal crescents (`clockDeg`), shape dual-coding (single arc vs. double chevron), and non-verbal azimuth-panned stereo wood-taps (`440 Hz` / `880->1046 Hz`). Zero English or reading proficiency required.

### 3.4 Model Card — Intended Use & Clinical Limitations (`M-01`)
- **Intended Use (MVP):** Non-diagnostic research prototype demonstrating deterministic peripheral field expansion for tunnel vision (`8°–12°`) inside Lens Studio Preview and hardware parity tests.
- **Intended Use (v1 Clinical Path):** Supplemental low-vision spatial orientation and mobility aid for ambulatory patients with Retinitis Pigmentosa (`RP`) or advanced open-angle Glaucoma (`POAG`) retaining central visual acuity `>= 20/60` and residual tunnel diameter `6°–15°`, calibrated under low-vision optometrist (`P-03`) supervision.
- **Explicit Clinical & Physical Limitations:**
  1. **Supplemental Only:** Does **not** replace a white cane, guide dog, or human guide.
  2. **Negative Obstacles (MVP Limitation — `R-02`):** Does **not** detect downward stairways, open manholes, or curb drop-offs (`ΔY < -15 cm`) in MVP; floor-plane continuity detection is deferred to `F-12` (v1/v2).
  3. **Specular / Transparent Surfaces (`R-02`):** Standard depth sensors on consumer waveguides can miss spotless floor-to-ceiling glass doors and thin hanging wires; RGB glass-edge fusion is deferred to `F-12`.
  4. **Out-of-Envelope Vehicles:** Not validated for outdoor street crossings, bicycles, or motor vehicles exceeding `350 cm` stopping envelope; strictly contraindicated while driving or cycling.
  5. **Non-Diagnostic:** Does not measure visual-field loss or replace Humphrey/Goldmann perimetry.

---

## 4. Model Card — `M-02`: Google Gemini Live via Snap Remote Service Gateway *(v1 Optional — `F-11`)*

> **Scope Lock:** `M-02` is **NOT active in the MVP hackathon build** and has **zero code path into `Assets/Scripts/Core/`**. It is engineered exclusively for **v1 `F-11`** (stationary sign/aisle/label reading).

### 4.1 Technical Specification
- **Model ID:** `M-02`
- **Task:** On-demand, stationary multimodal reading of real-world signs, clinic room placards, supermarket aisle headers, and medication box labels when a low-vision user explicitly triggers `"Read ahead"` (`M-03`) or presses the stationary Read pinch button.
- **Exact Model, Provider & Version:** **Google Gemini Live (`gemini-2.5-flash-live` / Vertex AI pinned snapshot)** accessed through **Snap Remote Service Gateway (`/specs-ai-remote-service`)**. Production snapshot pin will be locked prior to v1 clinical beta *(Owner: ML Safety Engineer · Target: 2027-04-15)*.
- **Why Chosen:**
  1. **Native SPECS Integration:** Snap Remote Service Gateway provides built-in authenticated routing for Gemini Live without embedding raw API keys inside the Lens package.
  2. **Strong Multimodal Indic OCR + Concise Speech Output:** Gemini Flash Live natively handles mixed-script Indian signage (English + Devanagari Hindi/Marathi + Tamil) in a single pass rather than chaining separate OCR + translation + TTS services.
  3. **Zero-Data-Retention (ZDR) Enterprise Path:** In v1 production, enterprise Vertex AI routing in GCP `asia-south1` (Mumbai) supports ZDR agreements and India data residency for DPDP Act 2023 alignment.

### 4.2 Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| **OpenAI Realtime API (via Snap RSG)** | Higher per-query multimodal image+audio cost (`~₹0.45–₹0.90/query`, 3–6× Gemini Flash Live) and weaker documented performance on regional South Indian scripts (Tamil/Marathi signage) at equivalent latency. Kept as secondary fallback candidate only. |
| **On-Device Small VLM (`SmolVLM-500M` / `Phi-3.5-Vision`)** | Exceeds `SPECS 27` standalone thermal and RAM budgets alongside 60 FPS SLAM + rendering; high hallucination rate on blurred, oblique Indian retail signage. |
| **Classical OCR (`ML Kit` / `Tesseract`) + Separate TTS** | Fails on curved medicine bottles, perspective-skewed overhead aisle signs, and mixed bilingual Indian hospital boards where layout disambiguation is essential. |
| **Continuous Ambient Video Narration (Always-On VLM)** | Unacceptable bystander privacy violation (streams public video continuously), severe battery drain, cognitive overload for tunnel-vision users, and high prompt-injection surface. |

### 4.3 Inputs, Outputs, Limits, Latency & ₹ Cost
- **Inputs (Gated by `StationaryGate.ts`):**
  - `image_jpeg`: Single downscaled still frame (`<= 1024 × 1024`, JPEG quality `75`, `~60–120 KB`) captured *only* after explicit user trigger + `|v_head| < 10 cm/s` for `>= 500 ms` + `M-01 state === CLEAR_PATH`.
  - `user_query`: Short utterance from `M-03` (default `"Read the sign directly ahead"`).
  - `locale`: ISO tag from `CalibrationProfile` (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`).
  - `system_prompt`: Versioned `PELIPRISM_SIGN_READER_v1.0.0` (see [PROMPTS.md](./PROMPTS.md)).
- **Outputs:**
  - Strict JSON payload conforming to `SignReadoutV1` (`sign_text`, `spoken_summary`, `detected_language`, `category`, `confidence`, `refusal_reason`), parsed and policy-filtered by deterministic `ResponseSafetyValidator.ts` before speaking (`<= 30 words`).
- **Latency & Cost per Call (₹):**
  - **Latency:** `1,100 ms` p50 · `<2,500 ms` p95 (network RTT + single-frame inference). **Hard timeout: `3,000 ms`.**
  - **Cost (Hackathon / RSG Sandbox):** **`₹0.00 / call`** (covered by Snap Remote Service Gateway developer tier).
  - **Cost (v1 Production — GCP `asia-south1` Vertex AI):** ~`320` input tokens (258 image + ~62 prompt/query) + ~`80` output tokens ≈ **`₹0.15 / query`** (`~$0.0018/query` at ₹85/USD). At an expected 30 stationary queries/user/month = **`₹4.50 / user / month`**.
- **Context & Rate Limits:**
  - Single-turn stateless request (**zero multi-turn ambient video history**).
  - Max output tokens: `120` tokens.
  - Per-user rate cap: `10` queries/minute, `100` queries/day (prevents runaway billing and battery drain).
- **Fallback Behavior:**
  1. **Motion Abort:** If wearer starts walking (`|v_head| >= 10 cm/s`) or `M-01` enters `PERIPHERAL_CUE` while `M-02` is in flight, `StationaryGate.ts` immediately cancels the response and discards the payload—`M-01` mobility cues always have absolute preemptive priority.
  2. **Offline / Timeout (`>3.0 s`) / RSG Error:** Plays a neutral audio message (`"Sign reader offline; peripheral mobility radar remains active"`). Zero crash, zero retry storms.
  3. **Low Confidence (`<0.65`) or Policy Violation:** Deterministic validator substitutes `"I cannot read that sign clearly; please step closer when safe."`
- **On-Device vs. Cloud:** **Cloud (via Snap RSG)** with explicit single-frame shutter, zero local frame retention, and zero cloud training/storage (ZDR) in v1.
- **Indic Language Performance:**
  - Strong on clean printed English (`en-IN`), Hindi (`hi-IN`), Marathi (`mr-IN`), and Tamil (`ta-IN`) signs (target `>= 92%` character-error-adjusted accuracy in `PELI-SIGN-IN-500`).
  - Known degradation on ornate hand-painted shop banners, severe specular glare, and dusk motion blur -> mitigated by mandatory confidence abstention (`>= 95%` abstention on unreadable blur in `AI_EVALS.md`).

### 4.4 Model Card — Intended Use & Clinical Limitations (`M-02`)
- **Intended Use:** Helping a stationary low-vision wearer read high-contrast physical signage (aisle markers, clinic room numbers, bus bay numbers, printed packaging titles) without pulling out a smartphone.
- **Prohibited Uses (Hard-Enforced by `PROMPTS.md` & `ResponseSafetyValidator.ts`):**
  1. **Never** used while walking or to determine whether a path, stairway, or road crossing is clear/safe.
  2. **Never** used to prescribe, verify, or advise on medication dosage or clinical diagnosis (verbatim label reading only + mandatory pharmacist confirmation cue).
  3. **Never** used to identify, describe demographics/emotions of, or track bystanders.

---

## 5. Model Card — `M-03`: Snap `/specs-asr` Multilingual Voice Recognition *(v1 Optional — `F-11`)*

> **Scope Lock:** `M-03` is **NOT active in the MVP hackathon build** (`F-07` SIK pinch pill handles 100% of MVP controls). `M-03` is scoped for **v1 `F-11`** hands-free presets and stationary query triggering.

### 5.1 Technical Specification
- **Model ID:** `M-03`
- **Task:** Short-utterance (`<= 4.0 s`) speech-to-text recognition for 9 closed-grammar device commands (`"Tunnel eight"`, `"Tunnel ten"`, `"Tunnel twelve"`, `"Dim mode"`, `"Indoor mode"`, `"Outdoor mode"`, `"Audio off"`, `"Audio on"`, `"Read ahead"`) plus optional short stationary questions forwarded to `M-02`.
- **Exact Provider & Version:** **Snap `/specs-asr` SDK (`AsrModule`)** bundled with Snap OS 2.0 / Lens Studio `5.23.2+` (`40+` supported languages including `en-IN`, `hi-IN`, `ta-IN`, `mr-IN`). Optional v1 India-specific cloud fallback: **AI4Bharat / Bhashini Conformer-ASR (`ULCA` pipeline)** for regional dialects if `/specs-asr` confidence drops below `0.75` *(Owner: ML Safety Engineer · Target: 2027-05-01)*.
- **Why Chosen:**
  1. **Zero Extra Dependency & Beamformed 6-Mic Integration:** Natively consumes `SPECS 27`'s 6-microphone directional beamforming array tuned to the wearer's mouth, rejecting ambient bystander speech.
  2. **Closed-Grammar Plain-Code Dispatch:** Raw transcripts never execute arbitrary actions; `VoiceCommandRouter.ts` maps transcripts deterministically against an explicit 9-command multilingual intent table (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`).
  3. **Multilingual Reach at `₹0` SDK Cost:** Covers India's primary clinical pilot languages (Pune Marathi/Hindi, Chennai Tamil, Hyderabad/Pan-India English) out of the box.

### 5.2 Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| **Always-On Cloud Streaming STT (Google Cloud STT / Deepgram)** | Continuously streams ambient conversations of bystanders to cloud servers (violates *K.S. Puttaswamy* privacy doctrine & DPDP Act 2023), incurs `₹1.20–₹2.50/min` continuous billing, and fails offline. |
| **On-Device Whisper-Medium** | Too heavy (`>1.5 GB` RAM, high latency `>2.5 s`) for 132g standalone AR eyewear alongside 60 FPS SLAM. |
| **Voice-Only Interface (No Pinch Fallback)** | Fails in `75–85 dB` Indian markets, hospitals, and noisy streets, and excludes wearers with vocal fatigue or speech impairments. |

### 5.3 Inputs, Outputs, Limits, Latency & ₹ Cost
- **Inputs:** 16 kHz mono wearer-beamformed audio segment (`<= 4.0 s`), activated only on explicit push-to-talk temple tap or short local trigger. Zero background audio storage.
- **Outputs:** `{ transcript: string, locale: string, confidence: number, isFinal: boolean }` -> routed through `VoiceCommandRouter.ts` (`confidence >= 0.75` required for state-changing commands).
- **Latency & Cost:**
  - **Latency:** `240 ms` p50 · `<650 ms` p95 (on-device/gateway `/specs-asr`); `<1,100 ms` p95 if v1 Bhashini fallback triggers.
  - **Cost:** **`₹0.00 / call`** via bundled Snap `/specs-asr`; `~₹0.04 / utterance` if Bhashini cloud fallback is used in v1.
- **Context Limits:** Single utterance `<= 4.0 s` (`<= 25` words). Utterances exceeding `4.0 s` auto-truncate to prevent unintended ambient capture.
- **Fallback Behavior:**
  - **Mandatory Deterministic Fallback (`F-07`):** The `5.5 cm × 5.5 cm` (`3.5°`) SIK `PinchButton` pill (`TunnelSizeButton` & `TunnelMaskButton`) is always reachable by a single hand pinch with zero microphone or network dependency.
  - **Low Confidence (`<0.75`) or Unmatched Command:** Plays a soft neutral double-click and performs **no state change** (never guesses between `8°` and `12°`).
- **On-Device vs. Cloud:** Hybrid SPECS SDK (on-device acoustic front-end + Snap gateway ASR); raw audio discarded immediately after transcript return.
- **Indic Language Performance:**
  - Primary v1 locales: `en-IN`, `hi-IN`, `ta-IN`, `mr-IN` plus common code-mixed medical/retail terms (*"Aisle number padho"*, *"Dim mode on karo"*).
  - Known degradation under `0–5 dB SNR` street traffic or severe elderly dysarthria -> evaluated in `PELI-ASR-IN-400` (`AI_EVALS.md`) and mitigated by zero-voice-required SIK buttons (`F-07`).

### 5.4 Model Card — Intended Use & Clinical Limitations (`M-03`)
- **Intended Use:** Hands-free switching of optical tunnel presets/luminance profiles and triggering stationary `M-02` sign reading for users carrying a white cane or groceries.
- **Limitations:** Not reliable in heavy traffic (`>80 dB` ambient noise) or for non-supported regional dialects prior to Bhashini integration; never used to acknowledge, dismiss, or override active `M-01` collision hazards.

---

## 6. MVP vs. v1 Deployment Boundary Summary

| Capability | MVP (Hackathon — Nov/Dec 2026) | v1 (Production Clinical Path — 2027) |
| :--- | :--- | :--- |
| **Mobility & Collision Cues (`F-01`–`F-08`)** | **`M-01` Active** (100% deterministic, `<0.20 ms`, `₹0`) | **`M-01` Active** (unchanged deterministic core + `F-09` hardware depth) |
| **Stationary Sign Reader (`F-11`)** | **Disabled / Excluded** (zero cloud calls, zero API keys) | **`M-02` Opt-In** (hard-gated `v_head < 10 cm/s` + `CLEAR_PATH`) |
| **Multilingual Voice Triggers (`F-11`)** | **Disabled / Excluded** (`F-07` SIK pinch buttons only) | **`M-03` Opt-In** (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN` + SIK fallback) |
| **Per-User Variable AI Cost** | **`₹0.00 / month`** | **`~₹4.50–₹6.00 / month`** (30–40 stationary queries/user/mo) |
