# PeliPrism AR — Deterministic Core Engine & Backend Services
> Project: PeliPrism AR · Owner: Principal Clean-Code Engineer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [Frontend](./FRONTEND.md) · [Data Model](./DATA_MODEL.md) · [API Spec](./API_SPEC.md) · [OpenAPI](../../api/openapi.yaml) · [Coding Standards](./CODING_STANDARDS.md)

---

## 1. Two-Tier Backend Architecture (On-Device Core MVP vs. Optional v1 Companion Service)

PeliPrism AR deliberately separates its **"Core Engine" (MVP & v1 Safety-Critical Path)** from its **"Cloud/Clinic Companion Service" (v1 Optional Path)** (`ADR-0001`, `ADR-0002`, `ADR-0006`):

| Tier | Scope | Runtime | Network / DB | Responsibilities |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Deterministic On-Device Engine & Adapters** | **MVP (Hackathon) & v1 Hardware** | Pure TypeScript `5.8` inside Lens Studio `5.23.2` / `SPECS 27` & Node `26.13.1` (Vitest) | **None** (100% offline, ephemeral RAM, `₹0/mo`) | `PeliPrismEngine` (`M-01`), `MathPrimitives`, `GazeAckLatch`, `TelemetryRingBuffer`, `StandInHazardSource` vs. `WorldQueryHazardSource` (`API-02`), fail-safe input sanitization (`State 3`). |
| **Tier 2: Clinic Calibration & IRB Companion Service** | **v1 (Production Clinical Path)** | Node `26.13.1 LTS` + Fastify `5.x` (`GCP Cloud Run asia-south1`, local dev port `8787`) | PostgreSQL `16` (`asia-south1`, CMEK) | `API-05` (`/v1/health`), `API-06` (Calibration profile sync `E-07`), `API-07` (Opt-in anonymized IRB telemetry `E-08`), `API-08` (DPDP/HIPAA consent `E-10` & 1-tap cascading erasure). |

> **Ponytail `full` Rule:** Zero HTTP server code, Dockerfiles, or database migrations are built during the hackathon MVP. Tier 2 is fully specified here and in `api/openapi.yaml` so the v1 clinical transition requires zero architectural rework.

---

## 2. Tier 1 — On-Device Deterministic Core Engine (`Assets/Scripts/Core/`)

### 2.1 Module Layout & Zero-Duplication Ownership

```text
Assets/Scripts/
├── Core/                         # ZERO Lens Studio globals · ZERO Node APIs · 0 allocs/frame
│   ├── PeliPrismConfig.ts        # Frozen PELIPRISM_CONFIG, LIGHTING_PROFILES, TUNNEL_PRESETS_DEG
│   ├── MathPrimitives.ts         # All trig, Vec3, Minkowski swept-AABB TTC, retinal projection
│   ├── GazeAckLatch.ts           # Static latch (dist>250cm + 5s) & dynamic re-arm (|v|>=10cm/s)
│   ├── TelemetryBuffer.ts        # 256-slot pre-allocated ring buffer (E-08)
│   ├── PeliPrismEngine.ts        # Deterministic 4-state kinematic solver (M-01)
│   └── CourseFixtures.ts         # Canonical 1:1 cm Stand-In room & cart_01 trajectory (E-09)
├── Ports/
│   └── PeliPrismPorts.ts         # API-01..API-04 interfaces with caller-owned scratch structs
└── Adapters/
    ├── PeliPrismOrchestrator.ts  # Composition root & inline LensStudioPoseProvider (API-01)
    └── WorldQueryHazardSource.ts # 16-ray /specs-world-query hardware depth adapter (API-02, F-09)
```

### 2.2 `PeliPrismEngine.step()` — Zero-Allocation Tick Pipeline

`PeliPrismEngine` owns pre-allocated internal scratch pools (`activeArcPool[3]`, `contourPool[4]`, `candidatePool[32]`, `scratchClosestPt: Vec3`, `scratchRetina: RetinalProjection`) created once in the constructor. Every tick runs in **`<= 0.20 ms`** with **`0 B` heap churn**:

```mermaid
flowchart TD
    IN["step(pose, obstacles, count, nowSec, outFrame)"] --> SAN["1. Trust-Boundary Sanitization\n!pose.trackingValid || !isFiniteVec3(pos,vel,fwd,up,right)\n|| !isFinite(dtSec) || dtSec <= 0"]
    SAN -- "Invalid" --> PAUSE["Emit State 3: TRACKING_PAUSED\nringOpacity = 0.35, activeArcCount = 0\npauseGlyphVisible = true, reset velocity"]
    SAN -- "Valid" --> LOOP["2. Iterate i = 0 .. count-1 (no .map/.filter/.sort allocs)"]
    LOOP --> CONF["Skip malformed AABB / non-finite / confidence < 0.50\nSkip outside Y in [5, 185] cm or dist > 350 cm"]
    CONF --> PROJ["3. closestPointOnAabb() + projectPointToHeadRetina()\nCompute eccDeg, clockDeg (0°=12h, 90°=3h, 300°=10h), audioPan"]
    PROJ --> GAZE{"4. eccDeg <= r_tunnel?"}
    GAZE -- "Yes (In Working Tunnel)" --> ACQ["GazeAckLatch.update(acquired=true)\nPopulate AcquiredContour (1.0s #00F0FF lock)"]
    GAZE -- "No (r_tunnel < ecc <= 45°)" --> TTC["5. computeSweptAabbTtcSec() (2D XZ Minkowski +45 cm)\nParallel walls -> TTC = Infinity -> Suppressed\nZero-velocity lean-in (dist < 65 cm) -> TTC = 0.0 (URGENT)"]
    TTC --> LATCH{"6. GazeAckLatch suppresses?\nStatic: latched until dist>250cm & 5s\nDynamic (|v|>=10 cm/s): re-arm on dTTC<0 or dBearing>15°"}
    LATCH -- "Active Threat" --> RANK["Insert into Top-3 ActiveArcPool\n(Insertion sort by ttcSec asc, distCm asc)"]
    RANK --> OUT["7. Finalize EngineFrame (State 0 / 1 / 2)\nCLEAR_PATH -> ringOpacity = 0.0 (0 pixels)"]
```

### 2.3 Input Sanitization & Fail-Safe Guarantees (`R-01`, `R-05`)

Every external input crossing into `Core/` is treated as an untrusted sensor boundary (never cut under Ponytail `full`):
1. **Pose & Basis Validation:** `isFiniteVec3(pose.pos)`, `isFiniteVec3(pose.vel)`, orthonormal basis checks (`len3(forward) > 0.9`), and `Number.isFinite(pose.dtSec) && pose.dtSec > 0`. Failure triggers `State 3: TRACKING_PAUSED` immediately—never `NaN` propagation into shader transforms.
2. **Obstacle Fault Isolation:** A single corrupt obstacle (`NaN` corner, `min.x > max.x`, or `sourceConfidence < 0.50`) is skipped safely while remaining valid hazards continue processing; if the depth source itself reports stale (`> 500 ms` since last frame), `pose.trackingValid` flips `false` and trips `State 3`.
3. **Recovery Hysteresis:** Exiting `State 3: TRACKING_PAUSED` requires `TRACKING_RECOVERY_VALID_FRAMES` consecutive finite, valid frames (`3` frames ≈ `50 ms` at 60 FPS) so intermittent SLAM flicker does not strobe the `12 o'clock` pause glyph.
4. **Configuration Clamping:** `setTunnelDiameterDeg()` validates membership against allowed presets (`8 | 10 | 12` in MVP; `15` in v1) and rejects invalid values deterministically without mutating active optical state.

### 2.4 `GazeAckLatch` (`Assets/Scripts/Core/GazeAckLatch.ts`)

- **Data Structure:** Reuses `Map<string, AckRecord>` entries mutated in place (zero per-frame `new AckRecord` allocations once a hazard ID is seen; pruned only on `reset()` or `size > 64`).
- **Static Hazard Policy (`|v_obs| < 10 cm/s`):** Once gaze enters `θ_ecc <= r_tunnel`, records `ackedAtSec` and suppresses re-alerting until **both** `distanceCm > 250 cm` AND `nowSec - ackedAtSec >= 5.0 s`.
- **Dynamic Hazard Policy (`|v_obs| >= 10 cm/s`):** Never stays silently latched when trajectory changes—re-arms immediately if `currentTtcSec < record.lastTtcSec - 0.10 s` **OR** `angularDiffDeg(clockDeg, record.lastBearingDeg) > 15.0°`.

### 2.5 `TelemetryRingBuffer` (`Assets/Scripts/Core/TelemetryBuffer.ts`)

- Pre-allocates exactly `256` `TelemetrySnapshot` (`E-08`) objects at construction (`~4.27 s` history at 60 FPS).
- `recordInPlace(frame, nowSec, cpuMs)` overwrites `slots[writeIdx]` field-by-field (`0` allocations) and increments monotonic `seq`.
- `formatTransitionLog()` emits a single compact line **only on state transitions** (`CLEAR_PATH -> PERIPHERAL_CUE`), never every frame (preventing string garbage and Logger spam).

### 2.6 `IHazardSource` Parity: `StandInHazardSource` vs. `WorldQueryHazardSource` (`API-02`)

| Aspect | `StandInHazardSource` (`Assets/Scripts/StandIn/`) | `WorldQueryHazardSource` (`Assets/Scripts/Adapters/`, `F-09`) |
| :--- | :--- | :--- |
| **Runtime Mode** | `PREVIEW_STANDIN` (Lens Studio `5.23.2` Desktop Preview & LEAF) | `HARDWARE_WORLD_QUERY` (Physical `SPECS 27` with `WorldQueryModule`) |
| **Sampling Mechanism** | Reads live world-space `Transform` bounds of the 4 canonical `TunnelCourseStandIn` hazards + hallway walls into `outPool[]` | Casts a **16-ray sparse peripheral annulus** (`2` elevation rings × `8` azimuth sectors spanning `r_tunnel < θ_ecc <= 45°`) via `createHitTestSessionWithOptions` |
| **AABB Synthesis** | Exact 1:1 cm bounds from `CourseFixtures.ts` + live `cart_01` velocity | Converts each valid ray hit (`confidence >= 0.50`, `d <= 350 cm`) into a `30 cm` proxy AABB inside caller-owned `outPool[i]` |
| **Fallback Behavior** | Always available in Preview | Auto-falls back to `StandInHazardSource` when `WorldQueryModule` is unavailable in Desktop Preview (`PeliPrismOrchestrator`) |
| **Privacy Guarantee** | Synthetic coordinates only | Depth hit coordinates only—**zero RGB camera pixels captured or stored** (`ADR-0006`) |

---

## 3. Tier 2 — Optional v1 Clinic Calibration & Telemetry Companion Service

> **Scope Lock:** Disabled and unbuilt in MVP (`₹0/mo`). Implemented in **v1 (Q1 2027)** when transitioning to LVPEI / clinical low-vision pilots (`API-05`–`API-08`, `api/openapi.yaml`).

### 3.1 Service & Module Layout (v1)

```text
companion/                        # v1 Only — Node 26.13.1 LTS + Fastify 5.x (port 8787)
├── src/
│   ├── server.ts                 # Fastify bootstrap, RFC 9457 error handler, OpenAPI schema hook
│   ├── config/env.ts             # Zod-validated env vars (COMPANION_PORT, DATABASE_URL, OIDC_ISSUER)
│   ├── middleware/
│   │   ├── auth.ts               # OIDC JWT (ES256) + optional mTLS device cert verification
│   │   ├── rbac.ts               # Scope + ABAC consent-check middleware
│   │   └── idempotency.ts        # 24h Idempotency-Key deduplication backed by Postgres
│   ├── modules/
│   │   ├── health/               # API-05: GET /v1/health (DB probe + coreSchemaVersion)
│   │   ├── profiles/             # API-06: GET/PUT /v1/profiles/{profileId} (E-07)
│   │   ├── telemetry/            # API-07: POST /v1/sessions/telemetry (E-08 numeric summaries)
│   │   └── consent/              # API-08: POST /v1/consent/acknowledge & DELETE /v1/data/{subjectId}
│   └── db/
│       └── pool.ts               # pg Pool -> Cloud SQL PostgreSQL 16 (asia-south1, CMEK)
└── tests/                        # Vitest integration + OpenAPI contract tests
```

### 3.2 Authorization Model (RBAC + ABAC Consent Gate — v1)

| Principal Role | Auth Mechanism | Allowed Scopes (RBAC) | Attribute-Based Guard (ABAC) |
| :--- | :--- | :--- | :--- |
| **Wearer / Paired SPECS Device** (`P-01`, `P-02`) | OAuth 2.1 Bearer JWT (`ES256`) + mTLS client cert | `profile:read`, `telemetry:write`, `consent:write`, `data:erase` | `token.sub === resource.subjectId`; `telemetry:write` additionally requires active `ClinicalConsentRecord.telemetryOptIn === true` and `revokedAtIso === null`. |
| **Low-Vision Optometrist** (`P-03`) | Clinic OIDC SSO / ABDM HPR JWT (`ES256`) | `profile:read`, `profile:write` | Clinician `hprId` must hold an active clinic assignment for `subjectId` and active `E-10` consent (`supplementalAidAck === true`). |
| **System Health Probe** | Loopback / Cloud Run health check | None (`API-05` only) | Read-only status; exposes zero subject data. |

### 3.3 Validation, Error Handling, Idempotency & Background Jobs (v1)

- **Strict Schema Validation:** Fastify compiles JSON Schemas directly from `api/openapi.yaml` (`Ajv` strict mode with `additionalProperties: false`). Any unexpected PII field (e.g., `name`, `phone`, `gps`, `imageBase64`) sent to `API-07` is immediately rejected with `400 Bad Request` (`RFC 9457 application/problem+json`).
- **Standardized Error Envelope:** Every `4xx`/`5xx` response returns `{ type, title, status, detail, instance, traceId }` with zero stack traces in production.
- **Idempotency (`API-07`, `API-08`):** `POST` endpoints require `Idempotency-Key` (UUID v4). A PostgreSQL unique table `idempotency_keys(key_id PK, payload_hash, response_status, response_body, expires_at)` deduplicates retries across a `24 h` window; reusing a key with a different payload hash returns `409 Conflict`.
- **Caching & Queues (Ponytail `full`):** **No Redis and no Kafka in v1.** Peak v1 clinic volume (`< 10 req/s`) is served directly by PostgreSQL 16 (`< 15 ms` p95). A single daily Cloud Scheduler job (`02:00 IST`) purges expired idempotency keys (`> 24 h`) and telemetry summaries older than `180 d` (CERT-In aligned) in one transactional `DELETE` statement.
- **1-Tap Complete Erasure (`API-08`):** `DELETE /v1/data/{subjectId}` runs inside a single `SERIALIZABLE` PostgreSQL transaction: marks `clinical_consents.revoked_at = NOW()`, hard-deletes all `calibration_profiles` and `telemetry_session_summaries` for `subjectId` (`ON DELETE CASCADE`), and returns exact deleted row counts.
