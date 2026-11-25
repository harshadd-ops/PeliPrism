# PeliPrism AR — System Architecture
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Tech Stack](./TECH_STACK.md) · [Data Model](./DATA_MODEL.md) · [API Spec](./API_SPEC.md) · [Integrations](./INTEGRATIONS.md) · [ADR-0001](./adr/ADR-0001-deterministic-kinematic-core.md) · [ADR-0002](./adr/ADR-0002-hexagonal-dry-ports-separation.md) · [ADR-0003](./adr/ADR-0003-lens-studio-5232-minus-z-contract.md) · [ADR-0004](./adr/ADR-0004-scotoma-inset-and-tracking-paused-failsafe.md) · [ADR-0005](./adr/ADR-0005-dual-layer-vitest-and-leaf-verification.md) · [ADR-0006](./adr/ADR-0006-on-device-zero-phi-and-regulatory-boundary.md)

---

## 1. Architectural Thesis (Hexagonal + DRY + Ponytail `full`)

PeliPrism AR implements Prof. Eli Peli's *Vision Multiplexing* principle on **Snap `SPECS 27`** additive waveguides (`132g`, `51°` hardware / `37°×32°` Preview FOV) with a strict **Hexagonal (Ports & Adapters)** architecture:

1. **Deterministic Kinematic Core (`M-01`, `Assets/Scripts/Core/`)**: Pure, zero-allocation TypeScript (`<0.20 ms/frame`, `0` heap allocations per tick, `0` Lens Studio imports, `0` network calls, `0` LLM calls). Identical code executes in Node `26.13.1` + Vitest `5.1.2` (`tests/core/`) and inside Lens Studio `5.23.2` + `SPECS 27`.
2. **Thin Explicit Ports (`Assets/Scripts/Ports/PeliPrismPorts.ts`)**: Four caller-allocated interfaces (`API-01`–`API-04`) isolate pose sensing, obstacle sampling, additive rendering, and spatial audio from the domain solver.
3. **Swappable Adapters (`Assets/Scripts/Adapters/`) & Preview Stand-In (`Assets/Scripts/StandIn/`)**: `StandInHazardSource` drives deterministic 1:1 cm Preview & LEAF tests (`F-06`), while `WorldQueryHazardSource` (`F-09`) swaps cleanly at the `IHazardSource` (`API-02`) port for physical `SPECS 27` hardware—without changing a single line of `Core/`.
4. **Sattvic Zero-Pixel Discipline & Fail-Safe Honesty (`F-04`)**: Pure `#000000` emits zero photons during `CLEAR_PATH` (`>85%` of walking time). Because silence means "safe," SLAM/depth loss or `NaN` pose injection immediately transitions to `State 3: TRACKING_PAUSED` (`12 o'clock` Slate-Amber `#D9A05B` broken ring + descending `330 -> 220 Hz` chime).
5. **MVP vs. v1 Boundary (`ADR-0006`)**:
   - **MVP (Hackathon):** 100% on-device TypeScript inside Lens Studio `5.23.2` (`₹0/month` cloud, zero PHI, zero HTTP server).
   - **v1 (Production Clinical Path):** Adds optional, air-gapped-by-default Clinic Calibration & IRB Telemetry Companion API (`API-05`–`API-08`, port `8787`, GCP `asia-south1` Mumbai) and stationary-only (`v_head < 10 cm/s`) voice scene readout (`F-11`, `M-02`/`M-03`).

---

## 2. C4 Architecture Diagrams

### 2.1 Level 1 — System Context

```mermaid
C4Context
    title PeliPrism AR — System Context (MVP On-Device + v1 Optional Clinical Ecosystem)

    Person(wearer, "Low-Vision Wearer (P-01, P-02)", "RP or Advanced POAG patient with 8°-12° central tunnel; uses primary white cane or guide dog.")
    Person(clinician, "Low-Vision Optometrist (P-03)", "Prescribes tunnel diameter preset (8°/10°/12°/15°) and verifies mobility course safety.")
    Person(judge, "Devpost Judge / QA (P-04)", "Evaluates Lens Studio 5.23.2 Preview with Simulated 10° Tunnel Mask and 6/6 LEAF proof.")

    System(peliprism, "PeliPrism AR Lens (MVP + Hardware)", "Deterministic on-device spatial peripheral field-expander running on Snap SPECS 27 / Lens Studio 5.23.2.")

    System_Ext(specsRuntime, "Snap SPECS OS & Lens Studio 5.23.2", "6DoF SLAM head tracking, WorldQuery depth raycasting, additive waveguide compositor, SIK, stereo temple audio.")
    System_Ext(clinicCompanion, "v1 Clinic Calibration Companion (Port 8787 / GCP asia-south1)", "Opt-in v1 REST service (API-05..08) for clinician calibration sync, IRB telemetry summaries, and DPDP consent/erasure.")
    System_Ext(snapRsg, "v1 Snap Remote Service Gateway (M-02 / M-03)", "Opt-in v1 stationary-only voice readout (Gemini Live + /specs-asr). Strictly prohibited from driving collision alerts.")
    System_Ext(abdmBhashini, "v1 India Health & Voice Rails (ABDM / Bhashini)", "Opt-in v1 PHR/HPR clinic consent and Indic voice localization (hi-IN, ta-IN, mr-IN).")

    Rel(wearer, peliprism, "Views luminous peripheral crescents; pinches 5.5 cm SIK pill; hears stereo wood-taps")
    Rel(judge, peliprism, "Walks 1:1 cm TunnelCourseStandIn (WASD); toggles 10° RP mask; inspects LEAF Logger")
    Rel(clinician, clinicCompanion, "Configures CalibrationProfile (E-07) & reviews anonymized mobility metrics (v1)")
    Rel(peliprism, specsRuntime, "Reads 6DoF Camera pose & WorldQuery depth; renders additive crescents & audio")
    Rel(peliprism, clinicCompanion, "Opt-in encrypted sync over HTTPS/mTLS (v1 only; disabled in MVP)")
    Rel(peliprism, snapRsg, "Stationary-only (v_head < 10 cm/s) sign readout request (v1 F-11 only)")
    Rel(clinicCompanion, abdmBhashini, "Opt-in consent artifact & Indic voice translation (v1 only)")
```

### 2.2 Level 2 — Container Diagram

```mermaid
C4Container
    title PeliPrism AR — Container View (MVP Runtime, Dual Test Harnesses & v1 Companion)

    Person(wearer, "Wearer / Judge (P-01..P-04)", "Interacts via head motion, gaze, and 1-hand SIK pinch.")

    System_Boundary(lensBoundary, "Snap SPECS 27 / Lens Studio 5.23.2 Runtime (MVP — 100% On-Device)") {
        Container(corePkg, "Deterministic Kinematic Core (M-01)", "Pure TypeScript 5.8 (Assets/Scripts/Core/)", "Minkowski swept-AABB TTC, wall suppression, retinal projection, GazeAckLatch, TelemetryRingBuffer. Zero LS globals, 0 allocs/frame.")
        Container(portsPkg, "Hexagonal Ports Contract", "TypeScript Interfaces (Assets/Scripts/Ports/)", "API-01 IPoseProvider, API-02 IHazardSource, API-03 IRingRenderer, API-04 IAudioCueSink.")
        Container(adaptersPkg, "Lens Studio & SIK Adapters", "Lens Studio TS Components (Assets/Scripts/Adapters/)", "PeliPrismOrchestrator, LensCameraPoseProvider, StandInHazardSource, WorldQueryHazardSource, HorizonRingRenderer, TunnelMaskOverlay, SpatialAudioCueAdapter, SikControlPillAdapter.")
        Container(standInPkg, "1:1 cm TunnelCourseStandIn", "Lens Studio Scene & TS (Assets/Scripts/StandIn/)", "800x220 cm -Z corridor with cabinet_01, stool_01, doorway_left/right, and moving cart_01.")
        Container(leafSuite, "LEAF Spatial E2E Harness", "Leaf.lspkg TypeScript (Assets/Tests/)", "6 strictly awaited end-to-end scenarios verifying Preview optics, SIK pinch, gaze acquire, and State 3 fail-safe.")
    }

    System_Boundary(ciBoundary, "Developer / CI Verification Sandbox (Outside Assets/)") {
        Container(vitestSuite, "Vitest Core Suite", "Node 26.13.1 LTS + Vitest 5.1.2 (tests/core/)", "24 fast deterministic unit & property tests (<300 ms) importing Assets/Scripts/Core/ directly.")
    }

    System_Boundary(v1Boundary, "v1 Optional Clinic Companion (Disabled in MVP, Local Port 8787 / GCP asia-south1)") {
        Container(companionApi, "Clinic Calibration & Telemetry API", "Node 26.13.1 LTS + Fastify/OpenAPI 3.1", "Implements API-05..API-08 with mTLS/OIDC, DPDP consent, and 1-tap erasure.")
        ContainerDb(clinicDb, "Clinic Profile & Consent Store", "PostgreSQL 16 (asia-south1, CMEK encrypted)", "Stores CalibrationProfile (E-07), anonymized TelemetrySnapshot summaries (E-08), ClinicalConsentRecord (E-10).")
    }

    Rel(wearer, adaptersPkg, "Head pose, gaze direction, SIK PinchButton")
    Rel(adaptersPkg, portsPkg, "Implements API-01..API-04")
    Rel(adaptersPkg, corePkg, "Calls PeliPrismEngine.step() every frame (<0.20 ms)")
    Rel(adaptersPkg, standInPkg, "Samples obstacle AABBs in Preview mode")
    Rel(leafSuite, adaptersPkg, "Drives camera/hand via LeafHandInteractor & asserts TelemetryRingBuffer")
    Rel(vitestSuite, corePkg, "Direct pure TS import (24 tests)")
    Rel(adaptersPkg, companionApi, "Opt-in v1 sync (API-06..08, zero PII telemetry)")
    Rel(companionApi, clinicDb, "Reads/writes encrypted profiles & consent (v1)")
```

### 2.3 Level 3 — Component Diagram (Hexagonal Core, Ports, Adapters & Stand-In)

```mermaid
flowchart TB
    subgraph AdaptersIn["Driving / Input Adapters (Assets/Scripts/Adapters/)"]
        ORCH["PeliPrismOrchestrator\n(UpdateEvent frame loop)"]
        POSE["LensCameraPoseProvider\n(API-01: F_look = back, finite-diff vel)"]
        STANDIN_SRC["StandInHazardSource\n(API-02: Preview 1:1 cm AABBs)"]
        WQ_SRC["WorldQueryHazardSource\n(API-02: v1/HW 16-ray annulus)"]
        PILL["SikControlPillAdapter\n(Z=90 cm, -11.5° pitch SIK Pill)"]
    end

    subgraph StandIn["Preview Stand-In (Assets/Scripts/StandIn/)"]
        COURSE["TunnelCourseStandIn\n(800x220 cm corridor, cart_01 anim)"]
    end

    subgraph Ports["Ports (Assets/Scripts/Ports/PeliPrismPorts.ts)"]
        P1["IPoseProvider (API-01)"]
        P2["IHazardSource (API-02)"]
        P3["IRingRenderer (API-03)"]
        P4["IAudioCueSink (API-04)"]
    end

    subgraph Core["Pure Deterministic Core (Assets/Scripts/Core/ — ZERO LS Imports)"]
        CFG["PeliPrismConfig.ts\n(PELIPRISM_CONFIG, LIGHTING_PROFILES)"]
        MATH["MathPrimitives.ts\n(TTC slab, ring radius, retinal proj)"]
        FIX["CourseFixtures.ts\n(CANONICAL_CORRIDOR_OBSTACLES, sampleCartXMinCm)"]
        LATCH["GazeAckLatch.ts\n(Static latch + dynamic re-arm)"]
        TEL["TelemetryBuffer.ts\n(256-slot zero-alloc ring buffer)"]
        ENG["PeliPrismEngine.ts\n(step(), state machine 0..3)"]
    end

    subgraph AdaptersOut["Driven / Output Adapters (Assets/Scripts/Adapters/)"]
        REND["HorizonRingRenderer\n(API-03: Z=110 cm arcs, 12h pause, 1:1 cyan wireframe)"]
        MASK["TunnelMaskOverlay\n(Simulated RP 8°/10°/12° scotoma vignette)"]
        AUDIO["SpatialAudioCueAdapter\n(API-04: HRTF wood-tap, double-pulse, pause chime)"]
    end

    ORCH --> POSE
    ORCH --> STANDIN_SRC
    ORCH -. "SPECS 27 HW parity" .-> WQ_SRC
    STANDIN_SRC --> COURSE
    COURSE --> FIX
    PILL --> ORCH

    POSE -. implements .-> P1
    STANDIN_SRC -. implements .-> P2
    WQ_SRC -. implements .-> P2
    REND -. implements .-> P3
    AUDIO -. implements .-> P4

    ORCH --> ENG
    ENG --> CFG
    ENG --> MATH
    ENG --> LATCH
    ORCH --> TEL

    ORCH --> REND
    ORCH --> AUDIO
    PILL --> MASK
    REND --> CFG
    REND --> MATH
    MASK --> MATH
```

---

## 3. Hexagonal Directory Layout & Dependency Rule

| Directory | Layer | Allowed Imports | Forbidden Imports | Runtime Target |
| :--- | :--- | :--- | :--- | :--- |
| `Assets/Scripts/Core/` | Domain Core (`M-01`) | Other `Core/` files only | `LensStudio`, `SpectaclesInteractionKit`, `vec3`, `SceneObject`, `WorldQueryModule`, `fs`, `fetch` | Node `26.13.1` + Lens Studio `5.23.2` + `SPECS 27` |
| `Assets/Scripts/Ports/` | Hexagonal Interfaces | `Core/` types only | Any Lens Studio or Node runtime global | Node + Lens Studio |
| `Assets/Scripts/Adapters/` | Lens Studio Adapters | `Core/`, `Ports/`, Lens Studio API, SIK, `WorldQueryModule` | Direct math duplication (must call `Core/MathPrimitives.ts`) | Lens Studio `5.23.2` + `SPECS 27` |
| `Assets/Scripts/StandIn/` | Preview Environment | `Core/CourseFixtures.ts`, `Core/PeliPrismConfig.ts`, Lens Studio API | Duplicated obstacle coordinates | Lens Studio Preview + LEAF |
| `Assets/Tests/` | Spatial E2E (`LEAF`) | `Leaf.lspkg`, `Adapters/`, `Core/CourseFixtures.ts`, `Core/PeliPrismConfig.ts` | Un-awaited async interactor calls (ESLint enforced) | Lens Studio Logger |
| `tests/core/` *(outside `Assets/`)* | Fast Unit & Property Suite | `Assets/Scripts/Core/`, `vitest` | Any Lens Studio runtime dependency | Node `26.13.1` + Vitest `5.1.2` |

> **Architectural Invariant:** Moving `tests/` outside `Assets/` guarantees Lens Studio's TypeScript bundler never compiles Vitest imports, while zero Lens Studio imports in `Assets/Scripts/Core/` guarantees Vitest executes all 24 tests in `<300 ms` with zero mocking of engine globals (`ADR-0002`, `ADR-0005`).

---

## 4. DRY Canonical Function Registry

Every pure formula, geometry constant, latch rule, and Stand-In obstacle coordinate has **exactly one owner** in `Assets/Scripts/Core/`:

| Function / Export | Single Owning File | Allocation Profile | Consumers |
| :--- | :--- | :--- | :--- |
| `degToRad`, `radToDeg`, `wrap360`, `angularDiffDeg`, `clamp`, `isFiniteVec3` | `Assets/Scripts/Core/MathPrimitives.ts` | Pure scalar (`0` allocs) | All `Core/`, `Adapters/`, `tests/core/` |
| `dot3`, `sub3`, `len3`, `closestPointOnAabb` | `Assets/Scripts/Core/MathPrimitives.ts` | Caller-owned `out: Vec3` (`0` allocs) | `PeliPrismEngine`, `StandInHazardSource` |
| `computeBiologicalTunnelRadiusCm`, `computeHorizonRingRadiusCm` | `Assets/Scripts/Core/MathPrimitives.ts` | Pure scalar (`0` allocs) | `PeliPrismEngine`, `HorizonRingRenderer`, `TunnelMaskOverlay`, Vitest, LEAF |
| `computeSweptAabbTtcSec` | `Assets/Scripts/Core/MathPrimitives.ts` | Pure scalar (`0` allocs, 2D Minkowski slab) | `PeliPrismEngine`, Vitest |
| `projectPointToHeadRetina` | `Assets/Scripts/Core/MathPrimitives.ts` | Caller-owned `out: RetinalProjection` (`0` allocs) | `PeliPrismEngine`, Vitest |
| `PELIPRISM_CONFIG`, `LIGHTING_PROFILES`, `TUNNEL_PRESETS_DEG` | `Assets/Scripts/Core/PeliPrismConfig.ts` | Frozen `as const` | Entire repository |
| `GazeAckLatch` (`update`, `has`, `reset`) | `Assets/Scripts/Core/GazeAckLatch.ts` | Reused `Map<string, AckRecord>` entries | `PeliPrismEngine`, Vitest |
| `TelemetryRingBuffer` (`recordInPlace`, `getLastSnapshot`, `formatTransitionLog`) | `Assets/Scripts/Core/TelemetryBuffer.ts` | Pre-allocated 256-slot circular array | `PeliPrismOrchestrator`, LEAF |
| `PeliPrismEngine` (`step`, `setTunnelDiameterDeg`, `setLightingProfile`, `reset`) | `Assets/Scripts/Core/PeliPrismEngine.ts` | Pre-allocated scratch pools (`3` arcs, `4` contours) | `PeliPrismOrchestrator`, Vitest, LEAF |
| `CANONICAL_CORRIDOR_OBSTACLES`, `sampleCartXMinCm` | `Assets/Scripts/Core/CourseFixtures.ts` | Static `readonly` / pure scalar | `TunnelCourseStandIn`, `StandInHazardSource`, Vitest, LEAF |

---

## 5. Key Runtime Sequence Diagrams

### 5.1 Nominal Mobility Flow (`CLEAR_PATH` → `PERIPHERAL_CUE` → `HAZARD_ACQUIRED` → `CLEAR_PATH`)

```mermaid
sequenceDiagram
    autonumber
    participant Cam as LensCameraPoseProvider (API-01)
    participant Src as IHazardSource (API-02)
    participant Orch as PeliPrismOrchestrator
    participant Eng as PeliPrismEngine (M-01)
    participant Latch as GazeAckLatch
    participant Rend as HorizonRingRenderer (API-03)
    participant Aud as SpatialAudioCueAdapter (API-04)

    Note over Orch,Rend: Phase A — State 0: CLEAR_PATH (walking parallel to hallway walls, |X| > 45 cm)
    Orch->>Cam: samplePose(dtSec, scratchPose)
    Orch->>Src: sampleHazards(scratchPose, obstaclePool)
    Orch->>Eng: step(scratchPose, obstaclePool, count, nowSec)
    Eng->>Eng: Body Y-filter [5..185 cm] + Minkowski swept-AABB TTC
    Note right of Eng: Parallel walls yield TTC = Infinity & dist >= 65 cm -> suppressed
    Eng-->>Orch: EngineFrame { state: CLEAR_PATH, ringOpacity: 0, activeArcCount: 0 }
    Orch->>Rend: render(frame, 10°, 110 cm)
    Note right of Rend: 0 additive photons emitted (#000000)

    Note over Orch,Aud: Phase B — State 1: PERIPHERAL_CUE (approaching cabinet_01 at 10 o'clock, TTC < 2.5s)
    Orch->>Cam: samplePose(dtSec, scratchPose)
    Orch->>Src: sampleHazards(scratchPose, obstaclePool)
    Orch->>Eng: step(scratchPose, obstaclePool, count, nowSec)
    Eng->>Eng: TTC = 1.9s (Caution) or <1.5s / d < 65 cm (Urgent); θ_ecc = 19° > 5.0°
    Eng-->>Orch: EngineFrame { state: PERIPHERAL_CUE, activeArcs[0]: { clockDeg: 300°, urgency, audioPan } }
    Orch->>Rend: render(frame, 10°, 110 cm)
    Note right of Rend: 100 ms ease-out crescent on R = 8.00 cm ring (#FFB800 or #FF5252+#00F0FF <= 1.8 Hz)
    Orch->>Aud: emitCue(300°, urgency, nowSec)
    Note right of Aud: HRTF wood-tap 440 Hz (or 880->1046 Hz double-tap), 450 ms throttle

    Note over Orch,Rend: Phase C — State 2: HAZARD_ACQUIRED (wearer turns head, θ_ecc <= 5.0°)
    Orch->>Cam: samplePose(dtSec, scratchPose)
    Orch->>Eng: step(scratchPose, obstaclePool, count, nowSec)
    Eng->>Latch: update(hazardId, acquired=true, nowSec, bearing, isDynamic)
    Eng-->>Orch: EngineFrame { state: HAZARD_ACQUIRED, arcOpacity -> 0 in 0.15s, acquiredContours[0]: { remainingSec: 1.0 } }
    Orch->>Rend: render(frame, 10°, 110 cm)
    Note right of Rend: Inner crescent vanishes in 0.15s; 1:1 world-anchored #00F0FF wireframe holds 1.0s

    Note over Orch,Rend: Phase D — Static Latch Prevents Re-Alarm -> Returns to State 0: CLEAR_PATH
    Orch->>Eng: step(scratchPose, obstaclePool, count, nowSec + 1.1)
    Eng->>Latch: has(cabinet_01) -> true (static latched until dist > 250 cm + 5.0s cooldown)
    Eng-->>Orch: EngineFrame { state: CLEAR_PATH, ringOpacity: 0 }
    Orch->>Rend: render(frame, 10°, 110 cm)
```

### 5.2 Fail-Safe Flow (`TRACKING_PAUSED` on SLAM / Depth Loss or `NaN` Pose)

```mermaid
sequenceDiagram
    autonumber
    participant Cam as LensCameraPoseProvider (API-01)
    participant Src as IHazardSource (API-02)
    participant Orch as PeliPrismOrchestrator
    participant Eng as PeliPrismEngine (M-01)
    participant Tel as TelemetryRingBuffer
    participant Rend as HorizonRingRenderer (API-03)
    participant Aud as SpatialAudioCueAdapter (API-04)

    Orch->>Cam: samplePose(dtSec, scratchPose)
    Note right of Cam: SLAM dropout OR NaN/Infinity in pos/basis OR stale depth (> 500 ms)
    Cam-->>Orch: scratchPose.trackingValid = false
    Orch->>Src: sampleHazards(scratchPose, obstaclePool)
    Orch->>Eng: step(scratchPose, obstaclePool, count, nowSec)
    Eng->>Eng: Guard: !pose.trackingValid || !isFiniteVec3(pos, forward, up, right)
    Eng-->>Orch: EngineFrame { state: TRACKING_PAUSED, ringOpacity: 0.35, activeArcCount: 0, pauseGlyphVisible: true }
    Orch->>Tel: recordInPlace(frame, nowSec, cpuMs)
    Orch->>Rend: render(frame, tunnelDiamDeg, 110 cm)
    Note right of Rend: Clears hazard arcs; draws 12 o'clock Slate-Amber (#D9A05B, 35% alpha) broken ring
    Orch->>Aud: emitCue(0°, PAUSE, nowSec)
    Note right of Aud: Descending chime (330 -> 220 Hz) with 5.0s debounce
    Note over Cam,Aud: Auto-resumes CLEAR_PATH once trackingValid === true for 3 consecutive valid frames
```

---

## 6. Coordinate Math, Optical Projection & Minkowski Swept-AABB TTC

### 6.1 Lens Studio `5.23.2` `-Z` Forward Contract (`ADR-0003`)

Lens Studio uses a **right-handed centimeter coordinate system (`1.0 unit = 1.0 cm`)**:
- `+X` = Wearer's Right (`cameraTransform.right`)
- `+Y` = World Up (`cameraTransform.up`)
- **`-Z` = Camera Viewing Forward** (`F_look = cameraTransform.back` in Lens Studio `Transform` API, because `transform.forward` points along `+Z` behind the camera).

`Assets/Scripts/Core/` remains **strictly basis-agnostic**: `LensCameraPoseProvider` extracts explicit orthonormal vectors `(forward, up, right)` into `HeadPose` (`E-01`), and `MathPrimitives.ts` computes all projections exclusively via dot products against those basis vectors.

### 6.2 Horizon Ring Geometry (`Z_focal = 110 cm`, `RING_INSET_RATIO = 0.832`)

At the SPECS optimal focal plane \(Z_{\text{focal}} = 110\text{ cm}\), placing cues on the biological scotoma rim \(R_{\text{bio}} = Z_{\text{focal}} \tan(D_{\text{tunnel}}/2)\) risks losing the cue to micro-saccades or asymmetric scotoma borders (`ADR-0004`). PeliPrism AR insets the Horizon Ring by `RING_INSET_RATIO = 0.832` onto healthy perimacular retina while preserving a strictly clear central fovea (`FOVEA_EXCLUSION_DEG = 2.8°`, \(R \ge 5.38\text{ cm}\)):

\[
\theta_{\text{ring}} = \frac{D_{\text{tunnel}}}{2} \times 0.832, \qquad R_{\text{ring}} = 110 \times \tan(\theta_{\text{ring}})
\]

| Preset (`D_tunnel`) | Half-Angle (`r_tunnel`) | Bio Rim `R_bio` (`Z=110 cm`) | Inset Angle `θ_ring` | Locked `R_ring` (`cm`) | Fovea Clearance (`R_ring - 5.38 cm`) | Scope |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`8°`** | `4.0°` | `7.69 cm` | `3.33°` | **`6.40 cm`** | `+1.02 cm` | MVP |
| **`10°` (Default)** | `5.0°` | `9.62 cm` | `4.16°` | **`8.00 cm`** | `+2.62 cm` | MVP |
| **`12°`** | `6.0°` | `11.56 cm` | `4.99°` | **`9.61 cm`** | `+4.23 cm` | MVP |
| **`15°` (Glaucoma)** | `7.5°` | `14.48 cm` | `6.24°` | **`12.03 cm`** | `+6.65 cm` | v1 |

### 6.3 Retinal Clock-Face Projection (`projectPointToHeadRetina`)

For the closest point \(\mathbf{p}_c\) on an obstacle's AABB (`closestPointOnAabb(pose.pos, obs.min, obs.max)`), let \(\mathbf{d} = \mathbf{p}_c - \mathbf{p}_{\text{head}}\), \(d = \|\mathbf{d}\|\), and \(\hat{\mathbf{u}} = \mathbf{d}/d\):

- Local basis components: \(x_l = \hat{\mathbf{u}} \cdot \mathbf{R}\), \(y_l = \hat{\mathbf{u}} \cdot \mathbf{U}\), \(z_f = \hat{\mathbf{u}} \cdot \mathbf{F}_{\text{look}}\).
- Eccentricity from visual boresight: \(\theta_{\text{ecc}} = \arccos(\text{clamp}(z_f, -1, 1))\) in degrees.
- Clock-face angle (`0°` = 12 o'clock up, `90°` = 3 o'clock right, `180°` = 6 o'clock down, `270°` = 9 o'clock left):
  \[
  \phi_{\text{clock}} = \text{wrap360}\bigl(\text{radToDeg}(\text{atan2}(x_l, y_l))\bigr)
  \]
- Cue eligibility gate:
  - Peripheral Cue (`State 1`): `r_tunnel < θ_ecc <= 45.0°` (`MAX_SENSOR_ECC_DEG`) AND (`TTC < 2.50s` OR `d < 65 cm`).
  - Gaze Acquisition (`State 2`): `θ_ecc <= r_tunnel` (`5.0°` for `10°` preset).
  - Stereo audio pan: `audioPan = clamp(x_l / sin(45°), -1.0, +1.0)`.

### 6.4 Minkowski Swept-AABB TTC & Parallel-Wall Suppression (`computeSweptAabbTtcSec`)

To suppress parallel walls without missing doorway frames, overhead cabinets, or crossing carts:
1. **Vertical Body Envelope Filter:** Reject obstacles outside `[BODY_Y_MIN_CM = 5 cm, BODY_Y_MAX_CM = 185 cm]` (floor tiles below `5 cm` and high ceilings above `185 cm`).
2. **Range Gate:** Reject obstacles with Euclidean distance `d > MAX_ACTIVE_RANGE_CM (350 cm)`.
3. **2D XZ Minkowski Inflation:** Expand each obstacle's XZ footprint `[min.x, max.x] × [min.z, max.z]` by `BODY_CLEARANCE_RADIUS_CM = 45 cm` (shoulder half-width + safety margin).
4. **Relative Velocity Ray-Slab Test (Kay-Kajiya):** Using relative velocity \(\mathbf{v}_{\text{rel}} = \mathbf{v}_{\text{head}} - \mathbf{v}_{\text{obs}}\) in the XZ plane:
   - If the head is already inside the inflated box and `d < PROXIMITY_FLOOR_CM (65 cm)`, return **`TTC = 0.0 s`** (catches zero-velocity lean-in, `R-05`).
   - If \(\|\mathbf{v}_{\text{rel,xz}}\| < \text{MIN\_CLOSING\_SPEED\_CM\_S (15 cm/s)}\), return `Infinity` unless `d < 65 cm`.
   - Compute entry/exit intervals `[t_x0, t_x1]` and `[t_z0, t_z1]` against the inflated AABB.
   - If `t_enter = max(t_x0, t_z0) <= min(t_x1, t_z1)` and `t_enter >= 0`, then `TTC = t_enter`; otherwise `Infinity` (parallel hallway wall at `|X| > 45 cm` yields `t_x0 = +Infinity` → **0 false alarms**).
5. **Urgency & Tie-Breaking:** Sort active hazards by `TTC` ascending (tie-break by Euclidean distance `d` ascending) and emit at most **`MAX_VISIBLE_ARCS = 3`** arcs.

---

## 7. Data Flow, Offline Strategy & Deployment View

- **MVP (Hackathon) Deployment:** Single self-contained Lens Studio `5.23.2` `.esproj` package (`Assets/`, `Packages/`, `devpost/design-brief.md`). Zero external network calls, 100% offline-first by architecture, `0 B/s` egress.
- **v1 (Production) Deployment:**
  - **Primary Mobility Path:** Remains 100% offline on-device (`SPECS 27` local TypeScript engine). Loss of cellular/Wi-Fi has **zero impact** on obstacle warnings.
  - **Opt-In Clinic Sync (`API-05`–`API-08`):** Cloud Run service + Cloud SQL PostgreSQL 16 in **`GCP asia-south1` (Mumbai)** with local encrypted write-behind queue on paired companion device when offline.
  - **Opt-In Stationary Voice Readout (`F-11`):** Requires network connectivity to Snap Remote Service Gateway (`M-02`); degrades cleanly to a gentle audio tone + SIK pinch UI when offline, never affecting `Core/`.

---

## 8. Failure Modes & Mitigations

| Failure Mode | Linked Risk | Detection Mechanism | System Behavior | Recovery |
| :--- | :--- | :--- | :--- | :--- |
| **SLAM / 6DoF Tracking Loss** | `R-01` | `pose.trackingValid === false` or stale pose `> 500 ms` | Immediate transition to `State 3: TRACKING_PAUSED`; `12h` `#D9A05B` broken ring + descending chime (`5s` debounce). | Auto-recovers to `CLEAR_PATH` after 3 consecutive valid frames. |
| **`NaN` / `Infinity` Transform or `dtSec <= 0`** | `R-01` | `isFiniteVec3()` guard at top of `PeliPrismEngine.step()` | Immediate transition to `State 3: TRACKING_PAUSED`; zeroes velocity finite-diff buffer. | Next valid finite frame resets velocity state cleanly. |
| **Zero-Velocity Lean-In (`v ≈ 0`)** | `R-05` | `d < PROXIMITY_FLOOR_CM (65 cm)` check independent of speed | Triggers Urgent cue (`#FF5252+#00F0FF`, double-pulse) even at `0 cm/s`. | Auto-dismisses on gaze acquisition (`θ_ecc <= r_tunnel`) or backing beyond `65 cm`. |
| **Depth Sensor Missing / Preview Mode** | `R-07` | `WorldQueryModule` unavailable in desktop Preview | `PeliPrismOrchestrator` binds `StandInHazardSource` (`API-02`) automatically. | Seamless parity; hardware runtime binds `WorldQueryHazardSource`. |
| **Audio Asset Unloaded / Muted** | `F-05` | Null check in `SpatialAudioCueAdapter` | Visual crescents continue unaffected (dual-coded visual + audio redundancy). | Logs warning in `TelemetryRingBuffer`; never throws. |
| **Unmapped Drop-Off / Clear Glass** | `R-02` | Out of MVP sensor physics envelope | Mandatory spoken + high-contrast onboarding disclaimer ("Supplemental to white cane/guide dog"). | v1 `F-12` floor-plane discontinuity + RGB glass-edge fusion. |
| **v1 Companion API / RSG Outage** | `R-10` | HTTP timeout `> 1500 ms` or offline state | Local `CalibrationProfile` persists on-device; `F-11` stationary voice degrades gracefully; mobility core `M-01` unaffected. | Exponential backoff sync on reconnect. |

---

## 9. Architectural Trade-Offs & Decision Records

| Decision | Trade-Off Accepted | ADR Reference |
| :--- | :--- | :--- |
| Pure deterministic kinematic core (`M-01`) over VLM/LLM hazard detection | No semantic object labels in MVP (geometry-only cues) in exchange for `<0.20 ms` latency, `0%` hallucination, and `₹0` runtime cost. | [ADR-0001](./adr/ADR-0001-deterministic-kinematic-core.md) |
| Strict Hexagonal `Core/` + `Ports/` separation | Slightly more boilerplate (4 port interfaces + caller-owned scratch structs) in exchange for `24` sub-second Vitest tests and zero-rewrite hardware parity. | [ADR-0002](./adr/ADR-0002-hexagonal-dry-ports-separation.md) |
| Pin Lens Studio `5.23.2` and enforce `-Z` basis-agnostic `HeadPose` | Forgoes `5.24.x` UI tweaks to avoid the SPECS portal login blocker and prevent coordinate sign-flip regressions. | [ADR-0003](./adr/ADR-0003-lens-studio-5232-minus-z-contract.md) |
| `RING_INSET_RATIO = 0.832` + mandatory `State 3: TRACKING_PAUSED` | Uses `~3.5%` of working peripheral annulus when alerting in exchange for guaranteed visibility inside RP scotomas and zero silent sensor failures. | [ADR-0004](./adr/ADR-0004-scotoma-inset-and-tracking-paused-failsafe.md) |
| Dual-layer Vitest (`24`) + strictly awaited LEAF (`6`) verification | Requires disciplined async lint rules (`no-floating-promises`) in exchange for deterministic regression proof without physical hardware. | [ADR-0005](./adr/ADR-0005-dual-layer-vitest-and-leaf-verification.md) |
| 100% on-device zero-PHI MVP + explicit supplemental-aid regulatory boundary | Defers clinician cloud dashboards and diagnostic claims to v1/Q-Sub in exchange for instant DPDP/HIPAA/FDA safety and zero bystander privacy violations. | [ADR-0006](./adr/ADR-0006-on-device-zero-phi-and-regulatory-boundary.md) |
