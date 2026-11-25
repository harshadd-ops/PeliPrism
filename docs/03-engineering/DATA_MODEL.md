# PeliPrism AR — Data Model
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [API Spec](./API_SPEC.md) · [OpenAPI](../../api/openapi.yaml) · [ADR-0006](./adr/ADR-0006-on-device-zero-phi-and-regulatory-boundary.md)

---

## 1. Data Philosophy (Zero-PHI Ephemeral MVP vs. Opt-In Encrypted v1)

- **MVP (Hackathon Runtime):** **100% ephemeral RAM + static bundled fixtures.** Zero persistent user database, zero camera frame storage, zero PII/PHI, zero cloud transmission (`ADR-0006`). All per-frame entities (`E-01`–`E-06`, `E-08`) are pre-allocated and overwritten in place to achieve **`0` per-frame GC allocations**.
- **v1 (Production Clinical Path):** Only three entities cross into persistent storage when explicitly opted in by a wearer (`P-01`/`P-02`) and clinician (`P-03`): `CalibrationProfile` (`E-07`), anonymized `TelemetrySnapshot` session summaries (`E-08`), and `ClinicalConsentRecord` (`E-10`), stored in **PostgreSQL 16 (`GCP asia-south1` Mumbai)** with CMEK encryption and 1-tap cascading erasure (`API-08`).

---

## 2. Entity-Relationship Diagram (`E-01`–`E-10`)

```mermaid
erDiagram
    HEAD_POSE_E01 ||--|| ENGINE_FRAME_E05 : "inputs_to_step"
    OBSTACLE_SNAPSHOT_E02 }o--|| ENGINE_FRAME_E05 : "evaluated_by_step"
    COURSE_OBSTACLE_DEF_E09 ||--o{ OBSTACLE_SNAPSHOT_E02 : "feeds_standin_preview"
    CALIBRATION_PROFILE_E07 ||--|| ENGINE_FRAME_E05 : "configures_tunnel_and_gain"
    ENGINE_FRAME_E05 ||--o{ ACTIVE_ARC_E03 : "contains_0_to_3"
    ENGINE_FRAME_E05 ||--o{ ACQUIRED_CONTOUR_E04 : "contains_0_to_4"
    ENGINE_FRAME_E05 }o--o{ ACK_RECORD_E06 : "updates_and_queries_latch"
    ENGINE_FRAME_E05 ||--o{ TELEMETRY_SNAPSHOT_E08 : "recorded_in_256_ring_buffer"
    CLINICAL_CONSENT_RECORD_E10 ||--o| CALIBRATION_PROFILE_E07 : "authorizes_v1_sync"
    CLINICAL_CONSENT_RECORD_E10 ||--o{ TELEMETRY_SNAPSHOT_E08 : "authorizes_v1_irb_upload"

    HEAD_POSE_E01 {
        Vec3 posCm "Ephemeral RAM (1 frame)"
        Vec3 velCmS "Finite-diff velocity"
        Vec3 forward "Unit -Z viewing vector"
        Vec3 up "Unit +Y vector"
        Vec3 right "Unit +X vector"
        number dtSec "Positive delta sec"
        boolean trackingValid "SLAM health flag"
    }

    OBSTACLE_SNAPSHOT_E02 {
        string id "Stable hazard key"
        Vec3 minCm "AABB min corner (cm)"
        Vec3 maxCm "AABB max corner (cm)"
        Vec3 velCmS "Obstacle velocity (cm/s)"
        boolean isDynamic "abs(v) >= 10 cm/s"
        number sourceConfidence "0.0..1.0"
    }

    ACTIVE_ARC_E03 {
        string hazardId "FK to ObstacleSnapshot.id"
        number clockDeg "0..360 (0=12h, 90=3h)"
        number eccDeg "r_tunnel < ecc <= 45"
        number ttcSec "0..2.50s or 0 on proximity"
        string urgency "CAUTION | URGENT"
        boolean doublePulse "true if URGENT (<=1.8Hz)"
        number audioPan "-1.0..+1.0"
        number opacity "0.0..1.0 (100ms ramp)"
    }

    ACQUIRED_CONTOUR_E04 {
        string hazardId "FK to ObstacleSnapshot.id"
        Vec3 minCm "World-anchored AABB min"
        Vec3 maxCm "World-anchored AABB max"
        number remainingSec "1.0s countdown"
    }

    ENGINE_FRAME_E05 {
        string state "CLEAR_PATH | PERIPHERAL_CUE | HAZARD_ACQUIRED | TRACKING_PAUSED"
        string mode "PREVIEW_STANDIN | HARDWARE_WORLD_QUERY"
        number ringOpacity "0.0 in CLEAR_PATH; 0.35 in PAUSED"
        number ringRadiusCm "6.40 | 8.00 | 9.61 (v1: 12.03)"
        number activeArcCount "0..3"
        number acquiredContourCount "0..4"
        boolean pauseGlyphVisible "true iff TRACKING_PAUSED"
    }

    ACK_RECORD_E06 {
        string hazardId PK "Map key"
        number ackedAtSec "Timestamp of gaze lock"
        number lastBearingDeg "Bearing at latch time"
        boolean isDynamic "Re-arm policy flag"
        number confirmRemainingSec "1.0s wireframe hold"
    }

    CALIBRATION_PROFILE_E07 {
        string profileId PK "UUID v4 (v1 DB)"
        string subjectId "Pseudonymized ID (v1)"
        number tunnelDiamDeg "8 | 10 | 12 (v1: 15)"
        string lightingProfile "DIM | INDOOR | OUTDOOR"
        number audioGain "0.0..1.0"
        boolean audioEnabled "Stereo cue toggle"
        boolean tunnelMaskEnabled "Demo/QA mask default"
        string prescribedByHprId "Optional ABDM HPR ID (v1)"
        string updatedAtIso "ISO-8601 UTC"
    }

    TELEMETRY_SNAPSHOT_E08 {
        number seq "Monotonic frame index"
        number timestampSec "Session elapsed sec"
        string state "EngineState enum"
        number activeArcCount "0..3"
        number minTtcSec "Minimum active TTC"
        number ringRadiusCm "Active horizon radius"
        number cpuMs "Core step() duration"
    }

    COURSE_OBSTACLE_DEF_E09 {
        string id PK "cabinet_01 | stool_01 | doorway_left | doorway_right | cart_01"
        string label "Human-readable role"
        Vec3 minCm "Base AABB min (cm)"
        Vec3 maxCm "Base AABB max (cm)"
        boolean isDynamic "true for cart_01"
    }

    CLINICAL_CONSENT_RECORD_E10 {
        string consentId PK "UUID v4 (v1 DB)"
        string subjectId "Pseudonymized subject ref"
        string consentVersion "SemVer notice ID"
        boolean supplementalAidAck "Mandatory cane/guide-dog ack"
        boolean telemetryOptIn "Optional IRB upload flag"
        boolean minorGuardianVerified "DPDP Sec 9 (<18) flag"
        string consentedAtIso "ISO-8601 UTC"
        string revokedAtIso "Nullable revocation timestamp"
    }
```

---

## 3. Canonical TypeScript Interfaces & Field Constraints

All Core data contracts live in `Assets/Scripts/Core/` (`PeliPrismConfig.ts`, `PeliPrismEngine.ts`, `GazeAckLatch.ts`, `TelemetryBuffer.ts`, `CourseFixtures.ts`).

```typescript
export interface Vec3 {
  x: number; // cm (right-handed, +X right)
  y: number; // cm (+Y up)
  z: number; // cm (-Z camera viewing forward in Lens Studio 5.23.2)
}

export type EngineState =
  | "CLEAR_PATH"
  | "PERIPHERAL_CUE"
  | "HAZARD_ACQUIRED"
  | "TRACKING_PAUSED";

export type RuntimeMode = "PREVIEW_STANDIN" | "HARDWARE_WORLD_QUERY";
export type CueUrgency = "CAUTION" | "URGENT";
export type LightingProfileId = "DIM" | "INDOOR" | "OUTDOOR";
export type TunnelPresetDeg = 8 | 10 | 12 | 15; // 8, 10, 12 in MVP; 15 added in v1

/** E-01: HeadPose — Ephemeral RAM (1 frame, caller-owned scratch struct) */
export interface HeadPose {
  pos: Vec3;              // Finite cm coordinates
  vel: Vec3;              // Finite cm/s finite-difference velocity
  forward: Vec3;          // Unit viewing forward vector (LS: cameraTransform.back)
  up: Vec3;               // Unit up vector (LS: cameraTransform.up)
  right: Vec3;            // Unit right vector (LS: cameraTransform.right)
  dtSec: number;          // Must be finite and > 0; clamped to <= 0.25s
  trackingValid: boolean; // false triggers State 3: TRACKING_PAUSED
}

/** E-02: ObstacleSnapshot — Ephemeral RAM (1 frame, pre-allocated pool) */
export interface ObstacleSnapshot {
  id: string;               // Non-empty stable identifier (max 64 chars)
  min: Vec3;                // AABB minimum corner (min.axis <= max.axis)
  max: Vec3;                // AABB maximum corner
  vel: Vec3;                // Obstacle world velocity in cm/s
  isDynamic: boolean;       // true when |vel| >= 10 cm/s
  sourceConfidence: number; // [0.0, 1.0]; Stand-In = 1.0, WorldQuery >= 0.50
}

/** E-03: ActiveArc — Ephemeral RAM (pre-allocated pool of MAX_VISIBLE_ARCS = 3) */
export interface ActiveArc {
  hazardId: string;
  clockDeg: number;     // [0, 360): 0 = 12h up, 90 = 3h right, 180 = 6h down, 270 = 9h left
  eccDeg: number;       // (r_tunnel, 45.0] degrees
  ttcSec: number;       // [0.0, 2.50]; 0.0 when triggered by PROXIMITY_FLOOR_CM (< 65 cm)
  distanceCm: number;   // [0.0, 350.0] Euclidean distance to closest AABB point
  urgency: CueUrgency;  // URGENT if ttcSec < 1.50 || distanceCm < 65, else CAUTION
  doublePulse: boolean; // true iff urgency === "URGENT" (<= 1.8 Hz sine wave)
  audioPan: number;     // [-1.0, +1.0] stereo azimuth pan
  opacity: number;      // [0.0, 1.0] after 100 ms ease-out fade-in & LightingProfile gain
}

/** E-04: AcquiredContour — Ephemeral RAM (pre-allocated pool of 4) */
export interface AcquiredContour {
  hazardId: string;
  min: Vec3;            // World-anchored 1:1 AABB min (cm)
  max: Vec3;            // World-anchored 1:1 AABB max (cm)
  remainingSec: number; // [0.0, 1.0] countdown for #00F0FF wireframe hold
}

/** E-05: EngineFrame — Ephemeral RAM (1 reused struct per engine instance) */
export interface EngineFrame {
  state: EngineState;
  mode: RuntimeMode;
  ringOpacity: number;              // 0.0 in CLEAR_PATH; 0.35 in TRACKING_PAUSED; gain-scaled in CUE
  ringRadiusCm: number;             // 6.40 | 8.00 | 9.61 (v1: 12.03) at Z_focal = 110 cm
  activeArcs: readonly ActiveArc[];
  activeArcCount: number;           // [0, 3]
  acquiredContours: readonly AcquiredContour[];
  acquiredContourCount: number;     // [0, 4]
  pauseGlyphVisible: boolean;       // true iff state === "TRACKING_PAUSED"
  highestUrgency: CueUrgency | null;
}

/** E-06: AckRecord — Ephemeral RAM (session Map<string, AckRecord>) */
export interface AckRecord {
  hazardId: string;
  ackedAtSec: number;          // Monotonic session clock (s)
  lastBearingDeg: number;      // Clock bearing at latch (deg) for dynamic >15° shift re-arm
  lastTtcSec: number;          // Last TTC for dynamic decreasing-TTC re-arm
  isDynamic: boolean;          // Static: latched until dist > 250 cm + 5.0s cooldown
  confirmRemainingSec: number; // [0.0, 1.0]
}

/** E-07: CalibrationProfile — Ephemeral RAM (MVP) / Encrypted Local + Postgres (v1) */
export interface CalibrationProfile {
  profileId: string;                  // UUID v4
  subjectId?: string;                 // Pseudonymized subject token (v1 API-06 sync)
  tunnelDiamDeg: TunnelPresetDeg;     // Default 10 (MVP: 8 | 10 | 12; v1 adds 15)
  lightingProfile: LightingProfileId; // DIM (0.35) | INDOOR (0.75) | OUTDOOR (1.0)
  audioGain: number;                  // [0.0, 1.0], default 0.85
  audioEnabled: boolean;              // Default true
  tunnelMaskEnabled: boolean;         // Default false for patients, toggleable for P-04 judges
  prescribedByHprId?: string | null;  // Optional ABDM HPR clinician ID (v1)
  updatedAtIso: string;               // ISO-8601 UTC timestamp
}

/** E-08: TelemetrySnapshot — Ephemeral RAM (256-slot TelemetryRingBuffer) */
export interface TelemetrySnapshot {
  seq: number;               // Monotonic frame counter
  timestampSec: number;      // Session seconds (relative, no wall-clock PII)
  state: EngineState;
  activeArcCount: number;    // 0..3
  acquiredCount: number;     // 0..4
  minTtcSec: number;         // Infinity when CLEAR_PATH
  ringRadiusCm: number;      // 6.40 | 8.00 | 9.61 | 12.03
  cpuMs: number;             // Engine step() wall duration (target < 0.20 ms)
}

/** E-09: CourseObstacleDef — Static bundled TypeScript (CourseFixtures.ts) */
export interface CourseObstacleDef {
  readonly id: "cabinet_01" | "stool_01" | "doorway_left" | "doorway_right" | "cart_01";
  readonly label: string;
  readonly min: Readonly<Vec3>;
  readonly max: Readonly<Vec3>;
  readonly isDynamic: boolean;
}

/** E-10: ClinicalConsentRecord — v1 Only (Local Encrypted + Clinic Postgres) */
export interface ClinicalConsentRecord {
  consentId: string;              // UUID v4
  subjectId: string;              // Pseudonymized subject token (never raw Aadhaar/phone)
  consentVersion: string;         // e.g. "1.0.0"
  supplementalAidAck: boolean;    // Must be true ("Supplemental to white cane/guide dog")
  telemetryOptIn: boolean;        // Explicit opt-in for anonymized IRB summaries
  minorGuardianVerified: boolean; // Mandatory DPDP Sec 9 verifiable parental consent if age < 18
  consentedAtIso: string;         // ISO-8601 UTC
  revokedAtIso: string | null;    // Non-null upon withdrawal
}
```

---

## 4. Storage Tier, PII Classification & Retention Matrix

| Entity ID | Entity Name | MVP Storage | v1 Storage | PII / Regulatory Classification | Retention Policy | Erasure Mechanism |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **E-01** | `HeadPose` | Ephemeral RAM (1 frame) | Ephemeral RAM (1 frame) | **None** (Transient local kinematics; never logged or transmitted) | `16.6 ms` (overwritten next frame) | Automatic overwrite / app exit |
| **E-02** | `ObstacleSnapshot` | Ephemeral RAM (1 frame) | Ephemeral RAM (1 frame) | **None** (Abstract 3D AABB; zero RGB/camera pixels) | `16.6 ms` | Automatic overwrite / app exit |
| **E-03** | `ActiveArc` | Ephemeral RAM (pool of 3) | Ephemeral RAM (pool of 3) | **None** | `16.6 ms` | Automatic overwrite |
| **E-04** | `AcquiredContour` | Ephemeral RAM (pool of 4) | Ephemeral RAM (pool of 4) | **None** | `<= 1.0 s` | Countdown expiry |
| **E-05** | `EngineFrame` | Ephemeral RAM (1 struct) | Ephemeral RAM (1 struct) | **None** | `16.6 ms` | Automatic overwrite |
| **E-06** | `AckRecord` | Ephemeral RAM (session map) | Ephemeral RAM (session map) | **None** | Active walk session (`<= 5 s` post-exit cooldown) | `engine.reset()` / app exit |
| **E-07** | `CalibrationProfile` | Ephemeral RAM (session defaults) | Local encrypted keychain + opt-in v1 Postgres (`asia-south1`) | **Low / Health-Adjacent in v1** (`tunnelDiamDeg` infers visual-field constriction; pseudonymized) | Until user deletes or `365 d` inactivity (v1) | 1-tap `DELETE /v1/data/{subjectId}` (`API-08`) + local wipe |
| **E-08** | `TelemetrySnapshot` | Ephemeral RAM (`256`-slot ring buffer, `~4.2 s` at 60 FPS) | Ephemeral RAM + opt-in v1 aggregated session summaries in Postgres | **None** (Strictly numeric geometry/latency; zero GPS, zero images, zero names) | Ring buffer overwritten every 256 frames; v1 IRB summaries `180 d` (CERT-In aligned) | 1-tap `DELETE /v1/data/{subjectId}` (`API-08`) |
| **E-09** | `CourseObstacleDef` | Static bundled TS (`CourseFixtures.ts`) | Static bundled TS | **None** (Synthetic room coordinates) | Read-only code asset | N/A |
| **E-10** | `ClinicalConsentRecord` | *Not collected in MVP* | Local encrypted store + v1 Postgres (`asia-south1`, CMEK) | **Sensitive Personal Data (DPDP Act 2023 / HIPAA in v1)** | Statutory audit retention (`3 years` post-revocation in clinical trial mode, pseudonymized) | Revocation via `API-08` halts all sync immediately; profile & telemetry hard-deleted within `24 h` |

---

## 5. v1 PostgreSQL Physical Schema & Indexes (`GCP asia-south1`)

> **MVP Note:** No database exists in the hackathon MVP. The schema below governs the optional v1 Clinic Calibration Companion (`API-05`–`API-08`).

| Table | Primary Key | Secondary Indexes | Constraints & Cascade Rules |
| :--- | :--- | :--- | :--- |
| `clinical_consents` (`E-10`) | `consent_id UUID` | `idx_consents_subject_active (subject_id, revoked_at)` | `CHECK (supplemental_aid_ack = TRUE)` |
| `calibration_profiles` (`E-07`) | `profile_id UUID` | `uq_profiles_subject (subject_id)` | `CHECK (tunnel_diam_deg IN (8, 10, 12, 15))`, `CHECK (audio_gain BETWEEN 0 AND 1)`, `ON DELETE CASCADE` on subject erasure |
| `telemetry_session_summaries` (`E-08` agg) | `session_id UUID` | `idx_telemetry_subject_started (subject_id, started_at DESC)` | Strictly numeric aggregates (`frame_count`, `clear_path_pct`, `p95_cpu_ms`, `paused_events`, `acquired_events`); `ON DELETE CASCADE` |

---

## 6. Schema Migration & Versioning Strategy

1. **MVP (`Core/` Interfaces):** SemVer constant `CORE_SCHEMA_VERSION = "1.0.0"` exported from `PeliPrismConfig.ts`. Any field change breaks strict TypeScript compilation and the 24 Vitest tests immediately.
2. **v1 Companion PostgreSQL Migrations:** Forward-only, idempotent SQL migration files (`infra/migrations/0001_init.sql`, etc.) executed via **Atlas / node-pg-migrate** in CI before Cloud Run revision traffic cutover.
3. **Zero-Downtime Expand-Contract Rule (v1):** New columns are added nullable or with safe defaults first; app code reads both old and new fields across one release window; deprecated columns are dropped only after zero active readers remain.
4. **Backward Compatibility for On-Device Calibration:** If a saved `CalibrationProfile` (`E-07`) fails schema validation on device boot (e.g., corrupted value or unsupported tunnel preset), the runtime deterministically falls back to safe clinical defaults (`10°`, `INDOOR`, `audioEnabled = true`) and logs a `TelemetrySnapshot` recovery marker.
