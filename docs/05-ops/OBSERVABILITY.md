# Observability, Telemetry & Log Governance
> Project: PeliPrism AR · Owner: Principal SRE & Cloud Infrastructure Engineer · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Infrastructure](./INFRASTRUCTURE.md) · [Deployment](./DEPLOYMENT.md) · [Runbook](./RUNBOOK.md) · [Cost](./COST.md)

---

## 1. Observability Philosophy (Zero-PII, Zero-GC On-Device)

PeliPrism AR splits observability strictly along its clinical safety and privacy trust boundary (`ADR-0006`):

1. **MVP & v1 On-Device Mobility Core (`Assets/Scripts/Core/`):** Uses a pre-allocated, **zero-allocation 256-slot `TelemetryRingBuffer` (`E-08`)** in ephemeral RAM. It records **numeric kinematic & state-transition telemetry only** — zero PII, zero GPS, zero camera frames, zero audio recordings, and zero outbound cloud transmission in MVP.
2. **v1 Optional Clinic Companion Cloud (`asia-south1`):** Uses **OpenTelemetry (OTel)** for structured JSON logging (with mandatory PII redaction), RED metrics, and distributed tracing, routed into **GCP Cloud Monitoring / Cloud Trace** and an immutable **180-day CERT-In WORM Cloud Logging bucket in `asia-south1`**.

---

## 2. On-Device Telemetry: `TelemetryRingBuffer` (256 Slots)

Owned exclusively by `Assets/Scripts/Core/TelemetryBuffer.ts` (`PROJECT_BRIEF.md §8`), `TelemetryRingBuffer` pre-allocates **256 fixed `TelemetrySnapshot` structs** at initialization and mutates them in place (`recordInPlace()`) so the hot mobility loop produces **0 bytes/frame of heap garbage**.

### Structured Transition Log Format (JSONL — Developer Console / LEAF / Opt-In IRB Export)
Transition logs emit **only on state transitions or threshold crossings** (preventing Logger I/O jitter at 60–90 Hz):

```json
{
  "ts_ms": 14820,
  "seq": 42,
  "event": "STATE_TRANSITION",
  "prev_state": "CLEAR_PATH",
  "next_state": "PERIPHERAL_CUE",
  "hazard_id": "cabinet_01",
  "ttc_sec": 1.94,
  "ecc_deg": 24.6,
  "clock_deg": 18.0,
  "ring_radius_cm": 8.00,
  "active_arcs": 1,
  "ring_opacity": 0.75,
  "tracking_valid": true,
  "step_cpu_ms": 0.14
}
```

### Zero-PII Data Hygiene Guarantee
| Field Group | Allowed in `TelemetryRingBuffer` (`E-08`)? | Prohibited Forever |
| :--- | :--- | :--- |
| **Kinematic & Optical Metrics** | `ts_ms`, `state`, `hazard_id`, `ttc_sec`, `ecc_deg`, `clock_deg`, `ring_radius_cm`, `step_cpu_ms`, `tracking_valid` | Raw RGB/depth camera frames, bystander faces, scene mesh dumps |
| **User / Clinical Identifiers** | None (completely absent on-device) | Name, phone, email, Aadhaar/ABHA ID, GPS coordinates, IP address, diagnosis text |

---

## 3. On-Device Performance Gates: Lens Studio Monitor & Perfetto

| Gate Metric | Measurement Tool | MVP Target (Preview 60 Hz) | v1 Target (`SPECS 27` 90 Hz) | Hard Failure Threshold |
| :--- | :--- | :--- | :--- | :--- |
| **`PeliPrismEngine.step()` CPU time** | `TelemetryRingBuffer.step_cpu_ms` + Vitest bench | `p50 <= 0.10 ms`, `p99 <= 0.20 ms` | `p50 <= 0.10 ms`, `p99 <= 0.20 ms` | `> 0.50 ms` (blocks PR) |
| **Per-frame GC allocation (`Core/`)** | Chrome DevTools / Perfetto JS Heap trace | `0 B/frame` | `0 B/frame` | Any recurring object allocation in `step()` |
| **Total Lens Frame Time** | Lens Studio `5.23.2` Performance Monitor | `<= 16.6 ms` (`60 FPS`) | `<= 11.1 ms` (`90 FPS`) | `> 16.6 ms` (Preview) / `> 13.3 ms` (SPECS) |
| **Motion-to-Photon Cue Latency** | High-speed camera / Perfetto VSync trace | `<= 20 ms` | `<= 20 ms` | `> 33 ms` (`R-06` VIMS risk) |
| **Simultaneous Rendered Arcs** | `EngineFrame.activeArcs.length` | `<= 3` (`MAX_VISIBLE_ARCS`) | `<= 3` | `> 3` (foveal clutter violation) |
| **Urgent Pulse Frequency** | Photodiode / Unit test invariant | `1.8 Hz` | `1.8 Hz` | `> 2.0 Hz` (`SEV1-CLINICAL` WCAG 2.2 SC 2.3.1) |

### Perfetto Capture Procedure (`SPECS 27` Hardware Verification — v1 / Parity)
1. Connect `SPECS 27` via USB-C with developer mode enabled.
2. Start a 60-second Perfetto trace capturing `sched`, `gfx`, `js_gc`, and `thermal` categories during a standard hallway walk.
3. Inspect the trace in `ui.perfetto.dev`: confirm zero major GC pauses (`> 1 ms`), zero thermal CPU throttling below `1.2 GHz`, and steady VSync cadence during peak 3-arc rendering.

---

## 4. v1 Clinic Companion Observability (OpenTelemetry on GCP `asia-south1`)

When the optional v1 Clinic Companion (`API-05`–`API-08`) is deployed on GCP Cloud Run (`asia-south1`):

- **Instrumentation:** `@opentelemetry/sdk-node` with auto-instrumentation for HTTP (`Fastify`/`Express`), PostgreSQL (`pg`), and outbound Snap RSG calls, exporting via OTLP to **GCP Cloud Trace** and **GCP Cloud Monitoring**.
- **Structured JSON Logging (Pino):** Every request emits `timestamp` (UTC + IST offset), `severity`, `trace_id`, `span_id`, `http.method`, `http.route`, `http.status_code`, `latency_ms`, `profile_hash` (SHA-256 salted pseudonym — never raw `subjectId`).
- **Mandatory PII Redaction Hook:** Pino `redact` paths permanently strip `req.headers.authorization`, `req.headers.cookie`, `req.body.email`, `req.body.phone`, `req.body.guardianName`, and `req.body.clinicalNotes` before serialization.
- **Core SLIs & SLOs (v1 Companion):**
  - Availability (`API-05`–`API-08`): **`99.9%`** monthly (`43.2 min` error budget/month).
  - Latency: **`p50 <= 60 ms`**, **`p95 <= 250 ms`**, **`p99 <= 500 ms`**.
  - Erasure SLA (`DELETE /v1/data/{subjectId}`, `API-08`): **`100%`** hard deletion completed within **`<= 60 seconds`** (well inside DPDP statutory timelines).

---

## 5. LLM & Voice Observability (Optional v1 `M-02` Gemini Live & `M-03` ASR)

Because `M-02` (Google Gemini Live via Snap RSG, `F-11`) is **strictly optional, stationary-only (`v_head < 10 cm/s`), and decoupled from collision avoidance**, it has dedicated safety and FinOps telemetry:

| Metric Name | Type | Target / Threshold | Purpose |
| :--- | :--- | :--- | :--- |
| `peliprism_m02_velocity_gate_violation_total` | Counter | **Must always be `0`** | Detects any bug allowing `M-02` invocation while wearer is moving (`v_head >= 10 cm/s`) → triggers `SEV1` kill-switch |
| `peliprism_m02_velocity_gate_blocked_total` | Counter | Tracked (informational) | Measures how often users ask voice questions while walking (UX coaching signal) |
| `peliprism_m02_e2e_latency_ms` | Histogram | `p50 <= 1200 ms`, `p95 <= 2500 ms` | Stationary sign-readout responsiveness |
| `peliprism_m02_tokens_total{dir="in|out"}` | Counter | `<= 800` avg tokens/query | Tracks Gemini Live audio/text token consumption |
| `peliprism_m02_cost_inr_total` | Counter | `<= ₹0.15 / query` avg | Real-time FinOps tracking against daily/monthly spend cap |
| `peliprism_m02_fallback_refusal_rate` | Gauge | `< 5%` unexpected refusals | Detects Snap RSG outages or prompt regressions; falls back to SIK pinch UI |

---

## 6. Dashboards

1. **Dashboard 1 — On-Device Optical & Kinematic Health (MVP Local + v1 IRB Opt-In):**
   - `PeliPrismEngine.step()` p50/p95/p99 CPU ms; state dwell-time ratio (`CLEAR_PATH >= 85%` Sattvic restraint target); `TRACKING_PAUSED` (`State 3`) frequency per hour; gaze-acquisition median time-to-dismiss; urgent vs. caution arc distribution.
2. **Dashboard 2 — v1 Clinic Companion SRE Golden Signals (GCP Cloud Monitoring):**
   - Request rate by route (`API-05`–`API-08`), HTTP `4xx`/`5xx` error rate, latency percentiles, Cloud Run instance concurrency & cold-start count, Cloud SQL CPU/RAM/active connections, PITR backup freshness, error budget burn rate.
3. **Dashboard 3 — v1 Voice AI (`M-02`) Safety & FinOps Dashboard:**
   - Velocity-gate violations (big red zero panel), daily & MTD spend in `₹`, tokens/query trend, `M-02` p95 latency, ASR (`M-03`) language breakdown (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`).

---

## 7. Alerting Rules & Concrete Thresholds

| Alert ID | Scope | Metric / Condition | Warning | Critical (Page) | Window | Runbook Action |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ALT-01** | On-Device CI/IRB | `PeliPrismEngine.step()` p99 CPU time | `> 0.25 ms` | `> 0.50 ms` | 5m / CI run | Block release; profile allocations (`OBSERVABILITY.md §3`) |
| **ALT-02** | On-Device IRB | `TRACKING_PAUSED` (`State 3`) share of active session | `> 2%` | `> 5%` | 15m | Investigate `SPECS 27` SLAM firmware / lighting (`RUNBOOK PB-03`) |
| **ALT-03** | On-Device Clinical | Urgent pulse frequency `> 2.0 Hz` or luminance cap exceeded | Any event | **Immediate `SEV1-CLINICAL`** | 1 event | Halt rollout immediately (`RUNBOOK PB-10`) |
| **ALT-04** | v1 Cloud API | HTTP `5xx` error rate on `peliprism-companion-api` | `> 0.5%` | `> 1.0%` | 5m | Auto-rollback Cloud Run revision (`RUNBOOK PB-08`) |
| **ALT-05** | v1 Cloud API | `p95` response latency (`API-05`–`API-08`) | `> 250 ms` | `> 500 ms` | 5m | Scale `min_instances`; inspect slow Postgres queries (`RUNBOOK PB-08`) |
| **ALT-06** | v1 Cloud SQL | Cloud SQL CPU or connection pool saturation | `> 70%` | `> 85%` | 5m | Inspect PgBouncer / long queries; scale tier (`RUNBOOK PB-08`) |
| **ALT-07** | v1 AI Safety | `peliprism_m02_velocity_gate_violation_total > 0` | — | **`>= 1` event (`SEV1`)** | 1m | Auto-trip `ENABLE_VOICE_GEMINI_LIVE=false` (`RUNBOOK PB-09`) |
| **ALT-08** | v1 FinOps | Daily Gemini Live (`M-02`) spend vs. daily budget | `> 75%` (`₹1,125/d` at 10k tier) | `> 100%` (`₹1,500/d`) | 1h | Enforce rate limit / trip `ENABLE_VOICE_GEMINI_LIVE=false` (`RUNBOOK PB-09`) |
| **ALT-09** | v1 Security | Cloud Armor WAF spike or repeated `401/403` brute force | `> 50 req/min` | `> 200 req/min` | 5m | Block ASN/IP in Cloud Armor; evaluate CERT-In 6h trigger (`RUNBOOK §4`) |
| **ALT-10** | v1 Backup | Cloud SQL automated backup failed or `> 26h` stale | `> 24h` | `> 26h` | 1h | Trigger manual backup & verify KMS key state (`RUNBOOK §6`) |

---

## 8. CERT-In 180-Day India Log Retention Compliance

Under the **CERT-In Directions dated 28 April 2022** (under Section 70B(6) of the IT Act, 2000):

- **MVP (Hackathon Prototype):** Operates **100% air-gapped on-device with zero ICT servers, zero cloud accounts, and zero hosted logs**. No patient or network ICT logs exist outside ephemeral developer RAM.
- **v1 (Production Optional Clinic Companion — Mandatory Compliance):**
  1. **Sovereign Storage Location:** All security, authentication, consent (`E-10`), erasure (`API-08`), admin, and API access logs are routed exclusively to the GCP Cloud Logging bucket **`peliprism-certin-audit-180d`** pinned to **`asia-south1` (Mumbai, India)**.
  2. **180-Day Rolling Immutable Retention:** The bucket is configured with `retention_days = 180` and **`locked = true` (WORM)** so neither compromised IAM credentials nor accidental Terraform runs can shorten retention or delete audit evidence.
  3. **Synchronized System Clocks:** All Cloud Run instances and Cloud SQL nodes synchronize to **Google Public NTP (stratum-1 synchronized with NPL India / NIC IST time reference)** maintaining clock skew `< 10 ms`, logging both UTC ISO-8601 and `Asia/Kolkata (IST)` timestamps.
  4. **Export Readiness:** A pre-tested `gcloud logging read` extraction script packages any incident window into a SHA-256 signed JSONL archive within **30 minutes** to support the **6-hour CERT-In cyber incident reporting SLA** (`RUNBOOK.md §4`).
