# PeliPrism AR — API & Internal Port Specification
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [Data Model](./DATA_MODEL.md) · [OpenAPI 3.1 Spec](../../api/openapi.yaml) · [Integrations](./INTEGRATIONS.md) · [ADR-0002](./adr/ADR-0002-hexagonal-dry-ports-separation.md)

---

## 1. Two-Tier API Architecture (MVP vs. v1)

| Tier | Scope | Protocol & Runtime | APIs Covered | Network Required? |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1 — Internal Hexagonal Ports** | **MVP (Hackathon) & v1 Hardware** | In-process zero-allocation TypeScript interfaces (`Assets/Scripts/Ports/PeliPrismPorts.ts`) | `API-01`, `API-02`, `API-03`, `API-04` | **No** (100% on-device, `<0.20 ms`) |
| **Tier 2 — Clinic Calibration & IRB Companion REST API** | **v1 (Production Clinical Path)** | HTTPS / JSON REST (OpenAPI `3.1.0`, local dev default **`http://127.0.0.1:8787`**, production `GCP asia-south1`) | `API-05`, `API-06`, `API-07`, `API-08` | **Opt-in only** (Air-gapped by default; never called in MVP or mobility loop) |

> **Canonical Machine-Readable Schema:** The complete OpenAPI `3.1.0` contract for `API-05`–`API-08` lives in [`api/openapi.yaml`](../../api/openapi.yaml).

---

## 2. Tier 1 — Internal TypeScript Ports (`API-01`–`API-04`)

All four ports reside in `Assets/Scripts/Ports/PeliPrismPorts.ts`. Every hot-path method uses **caller-owned scratch buffers** (`outPose`, `outPool`) to guarantee **`0` per-frame heap allocations** in `Core/` and `Adapters/`.

```typescript
import type {
  CueUrgency,
  EngineFrame,
  HeadPose,
  ObstacleSnapshot,
  TunnelPresetDeg,
} from "../Core/PeliPrismEngine";

/** API-01: Samples 6DoF head pose, finite-difference velocity, and SLAM validity. */
export interface IPoseProvider {
  samplePose(dtSec: number, outPose: HeadPose): void;
  resetVelocityFilter(): void;
}

/** API-02: Populates caller-allocated obstacle pool; returns active count (0..outPool.length). */
export interface IHazardSource {
  readonly mode: "PREVIEW_STANDIN" | "HARDWARE_WORLD_QUERY";
  sampleHazards(pose: Readonly<HeadPose>, outPool: ObstacleSnapshot[]): number;
}

/** API-03: Renders Z = 110 cm binocular Horizon Ring arcs, 12h pause glyph, and 1:1 cyan contours. */
export interface IRingRenderer {
  render(
    frame: Readonly<EngineFrame>,
    tunnelDiamDeg: TunnelPresetDeg,
    focalZCm: number
  ): void;
  clear(): void;
}

/** API-04: Emits azimuth-panned stereo cues and TRACKING_PAUSED descending chimes with cooldown throttling. */
export type AudioCueKind = CueUrgency | "TRACKING_PAUSED";

export interface IAudioCueSink {
  emitCue(clockDeg: number, kind: AudioCueKind, nowSec: number): void;
  setGain(gain: number): void;
  setEnabled(enabled: boolean): void;
}
```

### Internal Port Behavioral Contracts

| API ID | Interface & Method | Preconditions / Invariants | Failure Handling |
| :--- | :--- | :--- | :--- |
| **API-01** | `IPoseProvider.samplePose(dtSec, outPose)` | Must populate right-handed cm basis (`forward = cameraTransform.back` in LS `5.23.2`, `up`, `right`). Must set `outPose.trackingValid = false` on SLAM loss, stale depth `> 500 ms`, or non-finite transform. | Never throws; sets `trackingValid = false` so `PeliPrismEngine` enters `State 3: TRACKING_PAUSED`. |
| **API-02** | `IHazardSource.sampleHazards(pose, outPool)` | Must overwrite existing `outPool[i]` structs in place and return integer `count <= outPool.length`. Stand-In (`StandInHazardSource`) supplies `sourceConfidence = 1.0`; Hardware (`WorldQueryHazardSource`) filters hits `< 0.50`. | Returns `0` on empty room; if hardware sensor faults continuously `> 500 ms`, signals pose provider / orchestrator to trip `TRACKING_PAUSED`. |
| **API-03** | `IRingRenderer.render(frame, tunnelDiamDeg, focalZCm)` | Must derive ring radius strictly via `computeHorizonRingRadiusCm(tunnelDiamDeg, focalZCm)` (`6.40 / 8.00 / 9.61 cm` at `Z = 110 cm`). Must emit **`0` additive photons (`#000000`)** when `frame.state === "CLEAR_PATH"`. Must cap urgent pulse at **`<= 1.8 Hz`**. | Null-checks scene objects; never throws on missing optional wireframe pool slot. |
| **API-04** | `IAudioCueSink.emitCue(clockDeg, kind, nowSec)` | Maps `clockDeg` (`0°` = 12h, `90°` = 3h, `270°` = 9h) to stereo HRTF pan `[-1, +1]`. Enforces **`450 ms`** cooldown for `CAUTION`/`URGENT` (`440 Hz` wood-tap / `880 -> 1046 Hz` double-tap) and **`5.0 s`** debounce for `TRACKING_PAUSED` (`330 -> 220 Hz`). | Visual ring remains active if audio component is muted or unloaded. |

---

## 3. Tier 2 — v1 Companion REST API Conventions (`API-05`–`API-08`)

- **Base URLs:**
  - Local clinic/dev bridge: `http://127.0.0.1:8787`
  - Production (v1 India region): `https://api.peliprism.in` (`GCP asia-south1` Mumbai)
- **Versioning:** URI path prefix `/v1/...` (breaking changes increment major version).
- **Content-Type & Errors:** All requests/responses use `application/json`; all `4xx`/`5xx` errors conform to **RFC 9457 `application/problem+json`** (`ProblemDetails`: `type`, `title`, `status`, `detail`, `instance`, `traceId`).
- **Authentication & Authorization:**
  - `API-05` (`/v1/health`): Public / local loopback (no auth).
  - `API-06`–`API-08`: OAuth 2.1 / OIDC `Bearer` JWT (`ES256`, issued by Clinic OIDC / ABDM HPR) + optional mTLS client certificate for paired SPECS companion devices.
- **Scopes:** `profile:read`, `profile:write`, `telemetry:write`, `consent:write`, `data:erase`.
- **Rate Limiting:** Standard headers `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`. Exceeding quota returns `429 Too Many Requests` with `Retry-After`.
- **Idempotency:** `POST` endpoints (`API-07`, `API-08`) accept `Idempotency-Key` (UUID v4, `24 h` dedupe window).
- **Webhooks:** None required in MVP or v1 (Ponytail rule: simple pull/push clinic sync avoids webhook retry queues).

---

## 4. Tier 2 Endpoint Reference (`API-05`–`API-08`)

### `API-05` — Health & Runtime Status
- **Method & Path:** `GET /v1/health`
- **Auth Scope:** None
- **Rate Limit:** `120 req/min` per IP
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "peliprism-companion-api",
  "version": "1.0.0",
  "coreSchemaVersion": "1.0.0",
  "region": "asia-south1",
  "timestampIso": "2026-11-25T16:00:00Z"
}
```
- **Errors:** `503 Service Unavailable` (`ProblemDetails`) if PostgreSQL health probe fails.

---

### `API-06` — Clinician Calibration Profile Sync (`E-07`)
- **Endpoints:**
  - `GET /v1/profiles/{profileId}` (`profile:read`, `60 req/min`)
  - `PUT /v1/profiles/{profileId}` (`profile:write`, `30 req/min`)
- **Path Parameters:** `profileId` (UUID v4)
- **PUT Request Body (`CalibrationProfile`):**
```json
{
  "profileId": "550e8400-e29b-41d4-a716-446655440000",
  "subjectId": "sub_ind_8f91a2c4",
  "tunnelDiamDeg": 10,
  "lightingProfile": "INDOOR",
  "audioGain": 0.85,
  "audioEnabled": true,
  "tunnelMaskEnabled": false,
  "prescribedByHprId": "HPR-IN-042819",
  "updatedAtIso": "2026-11-25T16:05:00Z"
}
```
- **Response (`200 OK`):** Returns persisted `CalibrationProfile` plus computed optical check metadata (`ringRadiusCm: 8.00`, `focalZCm: 110`).
- **Errors:** `400 Bad Request` (invalid `tunnelDiamDeg` outside `{8, 10, 12, 15}`), `401 Unauthorized`, `403 Forbidden` (missing active `E-10` consent), `404 Not Found` (`GET` only), `429 Too Many Requests`.

---

### `API-07` — Anonymized Clinical Mobility Telemetry Upload (`E-08`)
- **Method & Path:** `POST /v1/sessions/telemetry`
- **Auth Scope:** `telemetry:write` (requires active `ClinicalConsentRecord.telemetryOptIn === true`)
- **Rate Limit:** `20 req/min` per device
- **Headers:** `Idempotency-Key: <uuid-v4>`
- **Request Body (`TelemetrySessionSummary` — zero raw video, zero GPS, zero PII):**
```json
{
  "sessionId": "9c3e1b7a-61e0-4c9a-9f5b-1f28e721a401",
  "subjectId": "sub_ind_8f91a2c4",
  "runtimeMode": "HARDWARE_WORLD_QUERY",
  "tunnelDiamDeg": 10,
  "startedAtIso": "2026-11-25T15:30:00Z",
  "durationSec": 420.5,
  "frameCount": 25230,
  "clearPathRatio": 0.892,
  "peripheralCueCount": 14,
  "hazardAcquiredCount": 13,
  "trackingPausedCount": 1,
  "minObservedTtcSec": 0.82,
  "p95CoreStepCpuMs": 0.14
}
```
- **Response (`201 Created`):**
```json
{
  "sessionId": "9c3e1b7a-61e0-4c9a-9f5b-1f28e721a401",
  "accepted": true,
  "retainedUntilIso": "2027-05-24T15:30:00Z"
}
```
- **Errors:** `400 Bad Request` (schema violation or unexpected PII fields rejected by `additionalProperties: false`), `401 Unauthorized`, `403 Forbidden` (consent not opted in), `409 Conflict` (mismatched `Idempotency-Key`), `429 Too Many Requests`.

---

### `API-08` — DPDP/HIPAA Consent Acknowledgement & 1-Tap Complete Erasure (`E-10`)
- **Endpoints:**
  - `POST /v1/consent/acknowledge` (`consent:write`, `20 req/min`)
  - `DELETE /v1/data/{subjectId}` (`data:erase`, `10 req/min`)
- **POST Request Body (`ClinicalConsentRecord`):**
```json
{
  "consentId": "7a1d2c3e-4f5a-6b7c-8d9e-0f1a2b3c4d5e",
  "subjectId": "sub_ind_8f91a2c4",
  "consentVersion": "1.0.0",
  "supplementalAidAck": true,
  "telemetryOptIn": false,
  "minorGuardianVerified": false,
  "consentedAtIso": "2026-11-25T15:00:00Z",
  "revokedAtIso": null
}
```
- **POST Response (`201 Created`):** Returns stored `ClinicalConsentRecord`. Rejects with `422 Unprocessable Entity` if `supplementalAidAck !== true`.
- **DELETE `/v1/data/{subjectId}` Response (`200 OK`):**
```json
{
  "subjectId": "sub_ind_8f91a2c4",
  "erasedProfiles": 1,
  "erasedTelemetrySessions": 4,
  "consentRevokedAtIso": "2026-11-25T16:20:00Z",
  "status": "ERASED"
}
```
- **Errors:** `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `422 Unprocessable Entity`, `429 Too Many Requests`.
