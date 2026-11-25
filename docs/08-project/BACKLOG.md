# PeliPrism AR — Epics & Ready-to-Paste GitHub Issue Backlog (`PELI-01`..`PELI-28`)
> Project: PeliPrism AR · Owner: Spatial Systems Lead & Clinical Lead · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Implementation Plan](../00-overview/IMPLEMENTATION_PLAN.md) · [Design Brief](../../devpost/design-brief.md) · [Team](./TEAM.md) · [Testing](../03-engineering/TESTING.md)

---

## 1. Epic Overview & Critical-Path Summary

Every MVP ticket below maps cleanly to **Phases 0–6** (`Nov 25 – Dec 7, 2026`) and enforces **Ponytail `full`** sizing (`S = 0.5–1.5h`, `M = 2–3h`, `L = 4–6h`). Each ticket is formatted so it can be pasted directly into a GitHub Issue.

| Epic ID | Epic Name | Phase & Dates | Features / ADRs | Tickets | Est. Hours | MVP / v1 |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: |
| **E1** | **Environment Lock, Tooling & Approved Design Brief** | Phase 0 (Nov 25) | `ADR-0003`, `R-07`, `R-08` | `PELI-01`..`PELI-03` | `4.0 h` | MVP |
| **E2** | **Pure Hexagonal Clinical Core, Ports & 24 Vitest Proofs** | Phase 1 (Nov 26) | `F-01`, `F-04`, `F-08`, `M-01`, `ADR-0001`, `ADR-0002`, `ADR-0004` | `PELI-04`..`PELI-11` | `12.5 h` | MVP |
| **E3** | **1:1 cm `TunnelCourseStandIn`, Tunnel Mask & Orchestrator** | Phase 2 (Nov 27–28) | `F-06`, `API-01`, `API-02`, `ADR-0003` | `PELI-12`..`PELI-15` | `9.5 h` | MVP |
| **E4** | **Additive Waveguide Renderer, Spatial Audio & SIK Pill** | Phase 3 (Nov 29–30) | `F-02`, `F-03`, `F-04`, `F-05`, `F-07`, `F-10`, `API-03`, `API-04` | `PELI-16`..`PELI-20` | `12.5 h` | MVP |
| **E5** | **Hardware WorldQuery Parity & 6 Strictly Awaited LEAF Tests** | Phase 4 (Dec 1) | `F-08`, `F-09`, `ADR-0005`, `R-01`, `R-08` | `PELI-21`..`PELI-23` | `8.0 h` | MVP |
| **E6** | **Perfetto Audit, Dec 3 Live Review, `<3:00` Video & Submission** | Phases 5–6 (Dec 2–7) | `R-09`, `R-10`, `ADR-0006` | `PELI-24`..`PELI-28` | `13.5 h` | MVP |
| **Total** | **Complete MVP Build (`60.0 h` across 13 calendar days)** | **Nov 25 – Dec 7** | **`F-01`..`F-10`** | **`28` Tickets** | **`60.0 h`** | **MVP** |

> **Ponytail Cut-List Rule (If Behind Schedule):** Never cut `PELI-01`..`PELI-20`, `PELI-22`, `PELI-23`, `PELI-25`, `PELI-27`, or `PELI-28`. Only `PELI-21` (`WorldQueryHazardSource` hardware parity) may be thinned to a minimal interface stub with a `shortcut:` tag if an unexpected Lens Studio IDE failure eats `> 6 h`, while preserving `6/6` LEAF green and `24/24` Vitest green.

---

## 2. Epic E1 — Environment Lock, Tooling & Approved Design Brief (Phase 0 · Nov 25)

### `PELI-01` · Pin Lens Studio `5.23.2`, SPECS Base Template & Pre-Import Packages
- **Epic:** E1 · **Phase:** Phase 0 (Nov 25, Block A) · **Owner:** Spatial Systems Lead · **Estimate:** `S (1.5 h)` · **Priority:** P0 · **Refs:** `ADR-0003`, `R-07`
- **Description:** Install Lens Studio `5.23.2` (explicitly avoiding the `5.24.x` SPECS portal login bug), create `PeliPrismAR.esproj` from **SPECS -> Base Template**, verify CLAD (`ls-clad`) and Lens Studio MCP connectivity, and manually import `SpectaclesInteractionKit.lspkg`, `SpectaclesUIKit.lspkg`, and `Leaf.lspkg` to clear `"Trust and Load"` dialogs ahead of agent execution.
- **Acceptance Criteria (Gherkin / Verification):**
  ```gherkin
  Given Lens Studio 5.23.2 is opened with PeliPrismAR.esproj
  When the CLAD MCP status check runs and Packages/ is inspected
  Then Lens Studio reports version 5.23.2
  And MCP tool connection responds healthy
  And Packages/ contains SpectaclesInteractionKit, SpectaclesUIKit, and Leaf without pending trust dialogs
  ```

### `PELI-02` · Configure Node `26.13.1`, Vitest `5.1.2`, Strict TypeScript & ESLint `no-floating-promises`
- **Epic:** E1 · **Phase:** Phase 0 (Nov 25, Block B) · **Owner:** Verification / SRE Lead · **Estimate:** `S (1.0 h)` · **Priority:** P0 · **Refs:** `ADR-0002`, `ADR-0005`, `R-08`
- **Description:** Create minimal `package.json`, `tsconfig.json` (`strict: true`, ES2022), `vitest.config.ts`, and `eslint.config.mjs` enforcing `@typescript-eslint/no-floating-promises: "error"` across `Assets/Scripts/`, `Assets/Tests/`, and `tests/core/`. Zero runtime dependencies.
- **Acceptance Criteria:**
  ```gherkin
  Given a test file containing an un-awaited Promise call
  When "npx eslint ." is executed
  Then ESLint exits non-zero citing "@typescript-eslint/no-floating-promises"
  And "node -v" prints v26.13.1 and "npx vitest --version" prints 5.1.2
  ```

### `PELI-03` · Lock Approved `devpost/design-brief.md` (`plan-lens` Spec)
- **Epic:** E1 · **Phase:** Phase 0 (Nov 25, Block C) · **Owner:** Clinical Ophthalmology Lead · **Estimate:** `S (1.5 h)` · **Priority:** P0 · **Refs:** `ADR-0004`, `ADR-0006`, `R-09`
- **Description:** Finalize `devpost/design-brief.md` with `status: approved`, reconciled optical constants (`Z=110 cm`, `6.40/8.00/9.61 cm`, `Z=90 cm / -11.5°`), `CLEAR_PATH` + `TRACKING_PAUSED` fail-safe, `"Logic Proven"` vs `"Feel Unproven"` table, and 6 Done Criteria (`DC-1`..`DC-6`) mapped 1-to-1 to LEAF scenarios.
- **Acceptance Criteria:**
  ```gherkin
  Given devpost/design-brief.md is cross-checked against docs/00-overview/PROJECT_BRIEF.md
  When every optical, kinematic, and color constant is compared
  Then frontmatter contains "status: approved"
  And 0 numerical discrepancies exist across both documents
  And all 6 Done Criteria map 1-to-1 to Assets/Tests/PeliPrismLeafTests.ts scenario names
  ```

---

## 3. Epic E2 — Pure Hexagonal Clinical Core, Ports & 24 Vitest Proofs (Phase 1 · Nov 26)

### `PELI-04` · Author `Assets/Scripts/Core/PeliPrismConfig.ts` (Single Source of Optical & Safety Constants)
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block A) · **Owner:** Spatial Systems Lead · **Estimate:** `S (1.0 h)` · **Priority:** P0 · **Refs:** `F-01`, `F-02`, `ADR-0002`, `ADR-0004`
- **Description:** Implement frozen `as const` `PELIPRISM_CONFIG`, `LIGHTING_PROFILES` (`dim: 0.35`, `indoor: 0.75`, `outdoor: 1.0`), `TUNNEL_PRESETS_DEG` (`[10, 12, 8]`), `EngineState`, and `AlertUrgency` enums with zero Lens Studio imports.
- **Acceptance Criteria:**
  ```gherkin
  Given PeliPrismConfig.ts is imported in Node Vitest
  Then FOCAL_Z_CM === 110, RING_INSET_RATIO === 0.832, FOVEA_EXCLUSION_DEG === 2.8
  And TTC_CAUTION_SEC === 2.50, TTC_URGENT_SEC === 1.50, PROXIMITY_FLOOR_CM === 65
  And URGENT_PULSE_HZ <= 1.8 and FADE_IN_MS === 100
  ```

### `PELI-05` · Implement `Assets/Scripts/Core/MathPrimitives.ts` (Zero-Alloc Optics, Minkowski Swept-AABB & Retinal Projection)
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block B) · **Owner:** Spatial Systems Lead · **Estimate:** `M (2.5 h)` · **Priority:** P0 · **Refs:** `F-01`, `F-02`, `M-01`, `R-04`, `R-05`
- **Description:** Implement all pure scalar, caller-owned vector, optical radius (`computeBiologicalTunnelRadiusCm`, `computeHorizonRingRadiusCm`), 2D XZ Minkowski Kay-Kajiya swept-AABB (`computeSweptAabbTtcSec` with vertical `Y ∈ [5, 185]` body filter), and basis-agnostic retinal projection (`projectPointToHeadRetina`) functions. Zero allocations inside hot paths.
- **Acceptance Criteria:**
  ```gherkin
  Given tunnelDiamDeg in [8, 10, 12] at focalZCm = 110
  When computeHorizonRingRadiusCm is called
  Then results equal 6.40, 8.00, and 9.61 cm within ±0.02 cm and all exceed 5.38 cm
  And computeSweptAabbTtcSec returns Infinity for parallel walls at |X| = 110 cm
  And projectPointToHeadRetina maps (-38, 158, -205) from (0, 160, 0) looking -Z to clockDeg 300° ± 10°
  ```

### `PELI-06` · Implement `Assets/Scripts/Core/GazeAckLatch.ts` (Static Latch & Dynamic Re-Arm)
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block C) · **Owner:** Spatial Systems Lead · **Estimate:** `S (1.5 h)` · **Priority:** P0 · **Refs:** `F-03`, `E-06`, `R-04`
- **Description:** Implement `GazeAckLatch` using reused Map records (`AckRecord`, `E-06`). Static hazards (`|v_obs| < 10 cm/s`) stay latched after gaze acquisition until `dist > 250 cm` AND `5.0s` elapsed; dynamic hazards (`|v_obs| >= 10 cm/s`) re-arm immediately if `TTC` decreases or bearing shifts `> 15°`.
- **Acceptance Criteria:**
  ```gherkin
  Given a static obstacle "cabinet_01" has been acquired by gaze
  When the user looks away while dist < 250 cm
  Then GazeAckLatch.has("cabinet_01") remains true and suppresses re-alerting
  Given a dynamic obstacle "cart_01" (|v| = 65 cm/s) was acquired
  When its TTC drops or bearing shifts by > 15°
  Then GazeAckLatch clears the latch immediately so URGENT alerts fire
  ```

### `PELI-07` · Implement `Assets/Scripts/Core/TelemetryBuffer.ts` (256-Slot Zero-Alloc Ring Buffer)
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block C) · **Owner:** Verification / SRE Lead · **Estimate:** `S (1.0 h)` · **Priority:** P0 · **Refs:** `F-08`, `E-08`
- **Description:** Implement `TelemetryRingBuffer` pre-allocating `256` `TelemetrySnapshot` structs in the constructor with `recordInPlace()`, `getLastSnapshot()`, `getRecentSnapshots()`, `formatTransitionLog()`, and `reset()`. Zero PII fields.
- **Acceptance Criteria:**
  ```gherkin
  Given 300 sequential frames are written via recordInPlace()
  When getLastSnapshot() is called
  Then it returns frame #300 with exact state, activeArcCount, and minTtcSec
  And internal buffer length remains fixed at 256 with 0 array reallocations
  ```

### `PELI-08` · Implement `Assets/Scripts/Core/PeliPrismEngine.ts` (`M-01` Deterministic State Machine)
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block D) · **Owner:** Spatial Systems Lead · **Estimate:** `M (2.5 h)` · **Priority:** P0 · **Refs:** `F-01`, `F-02`, `F-03`, `F-04`, `M-01`, `E-01`..`E-05`, `R-01`, `R-05`
- **Description:** Implement `PeliPrismEngine` composing `MathPrimitives`, `GazeAckLatch`, and pre-allocated pools (`3` `ActiveArc`, `4` `AcquiredContour`, `1` `EngineFrame`). Enforces `State 0: CLEAR_PATH` (`0` pixels), `State 1: PERIPHERAL_CUE` (top-3 lowest TTC + `65 cm` proximity floor), `State 2: HAZARD_ACQUIRED` (`0.15s` arc dismiss + `1.0s` contour), and `State 3: TRACKING_PAUSED` on `!pose.trackingValid` or any `NaN`/`Infinity`.
- **Acceptance Criteria:**
  ```gherkin
  Given trackingValid is false OR any coordinate in HeadPose is NaN
  When PeliPrismEngine.step() executes
  Then outFrame.state === "TRACKING_PAUSED", activeArcCount === 0, and pauseGlyphVisible === true
  And 1,000 sequential step() calls complete in < 200 ms (< 0.20 ms/frame)
  ```

### `PELI-09` · Implement `Assets/Scripts/Core/CourseFixtures.ts` (Canonical 1:1 cm Corridor & Cart Trajectory)
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block D) · **Owner:** Spatial Systems Lead · **Estimate:** `S (1.0 h)` · **Priority:** P0 · **Refs:** `F-06`, `E-09`, `ADR-0003`
- **Description:** Author single-source-of-truth corridor dimensions (`800 × 220 cm`, `-Z` forward), `CANONICAL_CORRIDOR_OBSTACLES` (`cabinet_01`, `stool_01`, `doorway_left`, `doorway_right`, `cart_01`), and deterministic piecewise `sampleCartXMinCm(t)` / `sampleCartVelXCmS(t)` (`v = 65 cm/s`).
- **Acceptance Criteria:**
  ```gherkin
  Given CourseFixtures.ts is imported by both Vitest and TunnelCourseStandIn
  Then all 5 canonical AABBs lie inside X ∈ [-110, 110], Y ∈ [0, 220], Z ∈ [-750, 50]
  And doorway clear gap equals 78 cm (X ∈ [-39, +39])
  And sampleCartVelXCmS(t) equals -65 cm/s during the active crossing window
  ```

### `PELI-10` · Define Hexagonal Port Contracts in `Assets/Scripts/Ports/PeliPrismPorts.ts`
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block E) · **Owner:** Spatial Systems Lead · **Estimate:** `S (0.5 h)` · **Priority:** P0 · **Refs:** `API-01`..`API-04`, `ADR-0002`
- **Description:** Export `IPoseProvider` (`API-01`), `IHazardSource` (`API-02`), `IRingRenderer` (`API-03`), and `IAudioCueSink` (`API-04`) TypeScript interfaces referencing only `Core/` structs.
- **Acceptance Criteria:**
  ```gherkin
  Given PeliPrismPorts.ts is typechecked with strict mode
  Then all 4 port interfaces compile with 0 Lens Studio global references
  And every method accepts caller-owned output buffers to enforce zero-allocation contracts
  ```

### `PELI-11` · Write & Pass 24 Vitest Core Unit/Property Tests (`tests/core/`)
- **Epic:** E2 · **Phase:** Phase 1 (Nov 26, Block F) · **Owner:** Verification / SRE Lead · **Estimate:** `M (2.5 h)` · **Priority:** P0 · **Refs:** `F-08`, `ADR-0005`
- **Description:** Implement all 24 Vitest tests across `MathPrimitives.test.ts` (8), `GazeAckLatch.test.ts` (4), `PeliPrismEngine.test.ts` (9), and `TelemetryAndFixtures.test.ts` (3) as specified in `IMPLEMENTATION_PLAN.md` Phase 1.
- **Acceptance Criteria:**
  ```gherkin
  When "npx vitest run" is executed in Node 26.13.1
  Then 4 test files and 24/24 tests pass in < 1 second
  And grep for Lens Studio globals in Assets/Scripts/Core/ returns 0 matches
  ```

---

## 4. Epic E3 — 1:1 cm `TunnelCourseStandIn`, Tunnel Mask & Orchestrator (Phase 2 · Nov 27–28)

### `PELI-12` · Build 1:1 cm `TunnelCourseStandIn.ts` Scene Geometry (`-Z` Forward)
- **Epic:** E3 · **Phase:** Phase 2 (Nov 27, Block A) · **Owner:** Spatial Systems Lead · **Estimate:** `M (3.0 h)` · **Priority:** P0 · **Refs:** `F-06`, `E-09`, `ADR-0003`
- **Description:** Build `Assets/Scripts/StandIn/TunnelCourseStandIn.ts` using CLAD `/scene-construction`, reading 100% of dimensions and coordinates from `CourseFixtures.ts`. Spawns floor, parallel side walls (`|X| = 110 cm`), far counter + coffee mug anchor, `cabinet_01`, `stool_01`, `doorway_left`/`doorway_right`, and animated `cart_01` (`sampleCartXMinCm`).
- **Acceptance Criteria:**
  ```gherkin
  Given PeliPrismAR.esproj runs in Lens Studio 5.23.2 Interactive Preview
  When the camera starts at (0, 160, 0) looking down -Z
  Then all 4 canonical hazards appear at exact 1:1 cm positions matching CourseFixtures.ts
  And cart_01 translates smoothly across Z = -630 cm at 65 cm/s from 3 o'clock
  ```

### `PELI-13` · Build Preview-Only `TunnelMaskOverlay.ts` (RP Scotoma Empathy Simulator)
- **Epic:** E3 · **Phase:** Phase 2 (Nov 27, Block B) · **Owner:** Clinical Ophthalmology Lead · **Estimate:** `M (2.0 h)` · **Priority:** P0 · **Refs:** `F-06`, `P-04`, `ADR-0004`
- **Description:** Create `Assets/Scripts/StandIn/TunnelMaskOverlay.ts` and `Assets/Materials/TunnelMaskVignette.mat` rendering a head-locked peripheral scotoma vignette whose transparent central aperture scales dynamically via `computeBiologicalTunnelRadiusCm(tunnelDiamDeg, 110)` (`7.69 / 9.62 / 11.56 cm`). Defaults OFF on physical hardware builds.
- **Acceptance Criteria:**
  ```gherkin
  Given TunnelMaskOverlay is enabled at the 10° default preset
  When standing at (0, 160, -25) facing -Z
  Then the distant coffee mug is visible inside the 10° center hole
  And cabinet_01 at 19° eccentricity is occluded by the simulated scotoma mask until the user glances left
  And toggling 10° -> 12° -> 8° resizes the aperture to 9.62 -> 11.56 -> 7.69 cm
  ```

### `PELI-14` · Implement `StandInHazardSource.ts` (`API-02` Preview Adapter)
- **Epic:** E3 · **Phase:** Phase 2 (Nov 28, Block A) · **Owner:** Spatial Systems Lead · **Estimate:** `S (1.5 h)` · **Priority:** P0 · **Refs:** `F-06`, `API-02`, `E-02`
- **Description:** Implement `Assets/Scripts/StandIn/StandInHazardSource.ts` fulfilling `IHazardSource.sampleHazards(pose, outPool)` by reading live `SceneObject` world transforms from `TunnelCourseStandIn` and populating caller-owned `ObstacleSnapshot` structs with `0` heap allocations.
- **Acceptance Criteria:**
  ```gherkin
  Given TunnelCourseStandIn is active in Preview
  When StandInHazardSource.sampleHazards() is invoked on UpdateEvent
  Then it returns 5 finite ObstacleSnapshot entries (including live cart_01 AABB and velocity)
  And allocates 0 new objects per frame
  ```

### `PELI-15` · Wire `PeliPrismOrchestrator.ts` (Composition Root, `-Z` Pose Provider & LEAF Hooks)
- **Epic:** E3 · **Phase:** Phase 2 (Nov 28, Block B) · **Owner:** Spatial Systems Lead · **Estimate:** `M (3.0 h)` · **Priority:** P0 · **Refs:** `F-01`, `F-08`, `API-01`, `ADR-0003`
- **Description:** Implement `Assets/Scripts/Adapters/PeliPrismOrchestrator.ts` sampling `Camera` transform with **`F_look = cameraTransform.back`** (`-Z` native forward), finite-diff velocity clamping, `PeliPrismEngine.step()`, `TelemetryRingBuffer.recordInPlace()`, state transition logging, and LEAF getters (`getLastTelemetrySnapshot()`, `getLastFrame()`, `setSimulatedTrackingValid()`, `cycleTunnelDiameterDeg()`, `setMaskEnabled()`).
- **Acceptance Criteria:**
  ```gherkin
  Given the user walks down -Z in Preview using WASD
  When approaching cabinet_01 at X = -38 cm
  Then Logger prints state transition CLEAR_PATH -> PERIPHERAL_CUE at clockDeg 300° ± 10° (never mirrored to 60°)
  And getLastTelemetrySnapshot() exposes exact frame metrics without console errors
  ```

---

## 5. Epic E4 — Additive Waveguide Renderer, Spatial Audio & SIK Pill (Phase 3 · Nov 29–30)

### `PELI-16` · Implement `HorizonRingRenderer.ts` (`Z=110 cm` Additive Crescent Arcs & `<= 1.8 Hz` Pulse)
- **Epic:** E4 · **Phase:** Phase 3 (Nov 29, Block A) · **Owner:** Spatial Systems Lead · **Estimate:** `L (4.0 h)` · **Priority:** P0 · **Refs:** `F-02`, `F-04`, `API-03`, `R-03`, `R-04`, `R-06`
- **Description:** Implement `Assets/Scripts/Adapters/HorizonRingRenderer.ts` (`IRingRenderer`) with 3 pre-allocated `30° × 0.45 cm` procedural arc meshes + 3 outer urgent chevrons placed at `Z = 110 cm` using `computeHorizonRingRadiusCm` (`6.40 / 8.00 / 9.61 cm`). Enforce `#000000` zero-draw on `CLEAR_PATH`, `100 ms` fade-in ramp, `#FFB800` Caution, `#FF5252 + #00F0FF` `1.8 Hz` Urgent sine pulse, and `LightingProfile` luminance gain.
- **Acceptance Criteria:**
  ```gherkin
  Given Preview Additive Display Mode is enabled
  When frame.state === "CLEAR_PATH"
  Then all arc mesh SceneObjects have enabled === false (0 photons rendered)
  When frame.state === "PERIPHERAL_CUE" with URGENT urgency
  Then double concentric chevron renders at exact clockDeg, fades in over 100 ms, and pulses at <= 1.8 Hz
  ```

### `PELI-17` · Implement 1:1 `#00F0FF` Acquired Wireframe & `State 3: TRACKING_PAUSED` `12h` Glyph
- **Epic:** E4 · **Phase:** Phase 3 (Nov 29, Block B) · **Owner:** Clinical Ophthalmology Lead · **Estimate:** `M (2.5 h)` · **Priority:** P0 · **Refs:** `F-03`, `F-04`, `E-04`, `R-01`, `ADR-0004`
- **Description:** Extend `HorizonRingRenderer.ts` with 4 pre-allocated world-anchored 1:1 `#00F0FF` AABB wireframe rigs (`1.5 cm` stroke, `1.0s` lock on `State 2: HAZARD_ACQUIRED` while inner arc fades in `0.15s`) and the `12 o'clock` `#D9A05B` (`35%` alpha) broken-ring glyph on `State 3: TRACKING_PAUSED`.
- **Acceptance Criteria:**
  ```gherkin
  Given cabinet_01 enters State 2: HAZARD_ACQUIRED
  Then the 10 o'clock crescent fades out within 0.15s and a world-locked #00F0FF contour wraps cabinet_01 for 1.0s
  Given trackingValid transitions to false (State 3)
  Then all hazard arcs hide immediately and the 12 o'clock #D9A05B broken-ring glyph renders visibly
  ```

### `PELI-18` · Generate `/build-sfx` Audio Assets & Implement `SpatialAudioCueAdapter.ts`
- **Epic:** E4 · **Phase:** Phase 3 (Nov 30, Block A) · **Owner:** Spatial Systems Lead · **Estimate:** `M (2.0 h)` · **Priority:** P0 · **Refs:** `F-05`, `API-04`, `P-02`
- **Description:** Generate 3 clean non-startling WAV assets via CLAD `/build-sfx` (`caution_wood_tap_440hz.wav`, `urgent_double_pulse_880_1046hz.wav`, `tracking_paused_330_220hz.wav`) and implement `Assets/Scripts/Adapters/SpatialAudioCueAdapter.ts` (`IAudioCueSink`) positioning a pooled HRTF `AudioComponent` at azimuth `clockDeg` with `450 ms` cooldown (caution/urgent) and `5.0s` debounce (pause).
- **Acceptance Criteria:**
  ```gherkin
  Given a CAUTION cue fires at 300° (10 o'clock)
  Then the 440 Hz wood-tap plays panned left (audioPan < -0.5) and suppresses repeat plays for 450 ms
  Given State 3: TRACKING_PAUSED triggers
  Then the 330->220 Hz descending chime plays once and debounces for 5.0s
  ```

### `PELI-19` · Build Ergonomic `SikControlPillAdapter.ts` (`Z=90 cm, -11.5°`, Two `5.5 cm` Pinch Buttons)
- **Epic:** E4 · **Phase:** Phase 3 (Nov 30, Block B) · **Owner:** Spatial Systems Lead · **Estimate:** `M (2.5 h)` · **Priority:** P0 · **Refs:** `F-07`, `P-02`, `P-04`
- **Description:** Build `Assets/Scripts/Adapters/SikControlPillAdapter.ts` using CLAD `/specs-build-ui` (`SpectaclesInteractionKit` `PinchButton`) mounted at `(0, -18.3 cm, -90 cm)` (`-11.5°` pitch, `22 × 6 cm` pill) containing two `5.5 × 5.5 cm` (`3.5°`) buttons: `TunnelSizeButton` (`10° -> 12° -> 8°`) and `TunnelMaskButton` (`ON / OFF`), exposed cleanly for LEAF `interactor.trigger()`.
- **Acceptance Criteria:**
  ```gherkin
  Given Preview is running at 37°×32° FOV
  When the user looks forward at the horizon
  Then the SIK Control Pill sits cleanly below the 10° tunnel with >= 2.6° margin above the bottom FOV edge
  And clicking TunnelSizeButton cycles 10° -> 12° -> 8° updating both ring radius and TunnelMaskOverlay
  ```

### `PELI-20` · Add Minimal Supplemental-Aid Clinical Onboarding Banner (`F-10`)
- **Epic:** E4 · **Phase:** Phase 3 (Nov 30, Block C) · **Owner:** Clinical Ophthalmology Lead · **Estimate:** `S (1.5 h)` · **Priority:** P1 · **Refs:** `F-10`, `R-02`, `R-09`, `ADR-0006`
- **Description:** Add a non-blocking, high-contrast `3.0s` startup notice positioned at the lower pill zone (`"Research Prototype · Always use primary cane/guide"`) that auto-dismisses into pure `CLEAR_PATH` with zero central fovea occlusion, plus `setLightingProfile('dim'|'indoor'|'outdoor')` hook on `PeliPrismOrchestrator`.
- **Acceptance Criteria:**
  ```gherkin
  Given PeliPrism AR launches in Preview
  Then the supplemental-aid disclaimer displays clearly for 3.0s without entering the 2.8° central fovea
  And after 3.0s the display returns to 0 pixels in CLEAR_PATH
  ```

---

## 6. Epic E5 — Hardware WorldQuery Parity & 6 Strictly Awaited LEAF Tests (Phase 4 · Dec 1)

### `PELI-21` · Implement `WorldQueryHazardSource.ts` (16-Ray Hardware Depth Parity Adapter)
- **Epic:** E5 · **Phase:** Phase 4 (Dec 1, Block A) · **Owner:** Spatial Systems Lead · **Estimate:** `M (3.0 h)` · **Priority:** P1 · **Refs:** `F-09`, `API-02`, `ADR-0002`, `ADR-0006`
- **Description:** Implement `Assets/Scripts/Adapters/WorldQueryHazardSource.ts` (`IHazardSource`) casting a 16-ray sparse peripheral annulus (`r_tunnel < θ_ecc <= 45°`) via Lens Studio `WorldQueryModule` (`createHitTestSessionWithOptions`) into caller-owned `ObstacleSnapshot` pools, with zero camera texture reads and automatic fallback to `StandInHazardSource` in desktop Preview.
- **Acceptance Criteria:**
  ```gherkin
  Given WorldQueryModule is unavailable in desktop Preview
  When PeliPrismOrchestrator initializes
  Then it cleanly selects StandInHazardSource without throwing
  And WorldQueryHazardSource compiles with 0 TypeScript/ESLint errors and 0 camera-frame pixel reads
  ```

### `PELI-22` · Author All 6 Strictly Awaited LEAF Scenarios (`Assets/Tests/PeliPrismLeafTests.ts`)
- **Epic:** E5 · **Phase:** Phase 4 (Dec 1, Block B) · **Owner:** Verification / SRE Lead · **Estimate:** `L (4.0 h)` · **Priority:** P0 · **Refs:** `F-08`, `DC-1`..`DC-6`, `ADR-0005`, `R-01`, `R-08`
- **Description:** Implement `Scenario1_ClearCorridorShowsZeroPixels` through `Scenario6_TrackingLossTriggersFailSafePauseGlyph` in `Assets/Tests/PeliPrismLeafTests.ts` using `Leaf.lspkg` (`DefaultLeafInteractor`, `await interactor.trigger()`, `expect()`), mapped 1-to-1 to `DC-1`..`DC-6` in `devpost/design-brief.md`.
- **Acceptance Criteria:**
  ```gherkin
  Given ESLint runs on Assets/Tests/PeliPrismLeafTests.ts
  Then 0 "@typescript-eslint/no-floating-promises" errors occur
  When LEAF executes all 6 scenarios inside Lens Studio 5.23.2
  Then the Lens Studio Logger prints "6/6 LEAF Scenarios PASSED"
  ```

### `PELI-23` · Execute Red-Green Mutation Verification on Vitest & LEAF Suites
- **Epic:** E5 · **Phase:** Phase 4 (Dec 1, Block C) · **Owner:** Verification / SRE Lead · **Estimate:** `S (1.0 h)` · **Priority:** P0 · **Refs:** `ADR-0005`, `R-01`, `R-08`
- **Description:** Deliberately inject 2 temporary faults—(a) `TTC_CAUTION_SEC = 0.01` and (b) bypassing `State 3: TRACKING_PAUSED`—confirm `Scenario2` and `Scenario6` FAIL RED in Lens Studio Logger, then revert both mutations and confirm `24/24` Vitest + `6/6` LEAF PASS GREEN. Record evidence in `docs/03-engineering/TESTING.md`.
- **Acceptance Criteria:**
  ```gherkin
  Given temporary fault mutations are applied one by one
  Then LEAF Scenario 2 and Scenario 6 fail deterministically with clear expect() diffs
  And after restoring PeliPrismConfig.ts and PeliPrismEngine.ts, 24/24 Vitest and 6/6 LEAF pass green
  ```

---

## 7. Epic E6 — Perfetto Audit, Dec 3 Live Review, `<3:00` Video & Submission (Phases 5–6 · Dec 2–7)

### `PELI-24` · Run Perfetto CPU/Allocation Audit & Tag `v0.9-rc1`
- **Epic:** E6 · **Phase:** Phase 5 (Dec 2) · **Owner:** Verification / SRE Lead · **Estimate:** `M (2.5 h)` · **Priority:** P0 · **Refs:** `F-08`, `R-10`
- **Description:** Record a `15s` Perfetto trace in Lens Studio `5.23.2` during a full 4-hazard corridor traversal; eliminate any accidental per-frame heap allocation; document measured frame times in `docs/03-engineering/PERFORMANCE.md`; tag `v0.9-rc1`.
- **Acceptance Criteria:**
  ```gherkin
  Given a 15-second continuous Preview traversal through all 4 hazards
  Then Core step time averages < 0.20 ms/frame and total script CPU < 2.0 ms/frame at >= 60 FPS
  And git tag "v0.9-rc1" points to a clean commit with 24/24 Vitest and 6/6 LEAF green
  ```

### `PELI-25` · Present at Dec 3 Live Project Review ("Will It Ship?") & Log Actionable Feedback
- **Epic:** E6 · **Phase:** Phase 5 (Dec 3 · 12:00 PM EST) · **Owner:** Clinical Ophthalmology Lead · **Estimate:** `M (2.0 h)` · **Priority:** P0 · **Refs:** `P-04`, `R-10`
- **Description:** Submit `v0.9-rc1` WIP build to Joe Holmes & Darlyze Calixte's Zoom Live Project Review (`https://luma.com/xcbdgdte`), demo the `0:00–0:10` cabinet save live, and capture every piece of judge feedback into a prioritized surgical polish checklist (max 3 high-impact fixes).
- **Acceptance Criteria:**
  ```gherkin
  Given Live Review feedback is recorded on Dec 3
  Then every actionable judge critique is triaged into "Fix in PELI-26" or "Document in Feel Unproven / v1"
  ```

### `PELI-26` · Execute Surgical Live-Review Polish (Zero Architecture Churn)
- **Epic:** E6 · **Phase:** Phase 6 (Dec 4) · **Owner:** Spatial Systems Lead · **Estimate:** `M (3.0 h)` · **Priority:** P0 · **Refs:** `R-10`
- **Description:** Apply the top 1–3 visual/ergonomic refinements from the Dec 3 Live Review (e.g., arc contrast, pill spacing, camera start framing) strictly via `PeliPrismConfig.ts` and adapter tuning, then re-verify `24/24` Vitest and `6/6` LEAF.
- **Acceptance Criteria:**
  ```gherkin
  Given Live-Review polish edits are committed
  When full verification runs
  Then "npx tsc --noEmit", "npx eslint .", "npx vitest run" (24/24), and LEAF (6/6) all pass with 0 regressions
  ```

### `PELI-27` · Record, Edit & Publish `< 3:00` Public YouTube Demo Video
- **Epic:** E6 · **Phase:** Phase 6 (Dec 5) · **Owner:** Clinical Ophthalmology Lead · **Estimate:** `L (4.0 h)` · **Priority:** P0 · **Refs:** `P-01`, `P-04`, `R-09`
- **Description:** Capture 1080p60 Lens Studio Preview footage and edit a crisp `2:40` video (`< 3:00` hard cap) following the exact beat sheet: `0:00–0:10` visceral `cabinet_01` blind strike vs. `PeliPrism AR` save with `TunnelMask ON`, `0:10–0:30` persona `P-01` & Vision Multiplexing, `0:30–1:15` uncut 45s 4-hazard traversal + pill toggle, `1:15–1:45` `State 3: TRACKING_PAUSED` & `"Logic Proven"` vs `"Feel Unproven"`, `1:45–2:35` `24/24` Vitest + `6/6` LEAF proof, `2:35–2:45` supplemental-aid closing. Upload publicly to YouTube.
- **Acceptance Criteria:**
  ```gherkin
  Given the published YouTube video is played in an incognito browser
  Then duration is strictly < 3:00 and Lens Studio Interactive Preview appears within 0:00–0:10
  And an uncut >= 45-second continuous walkthrough shows all 4 hazards + Tunnel Mask toggle
  And both 24/24 Vitest and 6/6 LEAF PASS outputs are legible on screen
  ```

### `PELI-28` · Dec 6 Pre-Flight Freeze (`v1.0.0`), Regulatory Copy Audit & Dec 7 Devpost Submission
- **Epic:** E6 · **Phase:** Phase 6 (Dec 6–7 · Cutoff Dec 7, 5:00 PM EST) · **Owner:** Regulatory / Privacy Lead · **Estimate:** `M (2.0 h)` · **Priority:** P0 · **Refs:** `R-09`, `ADR-0006`
- **Description:** Run final clean-repo audit (`README.md`, `CHANGELOG.md`, `.esproj`, `Assets/`, `Packages/`, `devpost/design-brief.md` with `status: approved`), confirm zero unauthorized medical claims and zero secrets, tag & push `v1.0.0` on Dec 6, and submit complete Devpost entry at least 12 hours before the Dec 7 5:00 PM EST (Dec 8, 3:30 AM IST) cutoff.
- **Acceptance Criteria:**
  ```gherkin
  Given v1.0.0 is pushed to the public GitHub repository on Dec 6
  When an incognito reviewer visits the GitHub repo and Devpost submission
  Then .esproj, Assets/, Packages/, devpost/design-brief.md (status: approved), and tests/ are all public
  And the public YouTube link embeds and plays cleanly
  And Devpost submission confirmation receipt is archived before Dec 7 12:00 PM EST
  ```

---

## 8. Post-Hackathon v1 Production Backlog Preview (Out of MVP Scope)

- **`v1-01` (`F-11`):** Stationary-only (`v_head < 10 cm/s`) `/specs-asr` (`M-03`, `en-IN/hi-IN/ta-IN/mr-IN`) + Gemini Live (`M-02`) sign/aisle reader with SIK button fallback.
- **`v1-02` (`F-12`):** Floor-plane continuity negative-obstacle detector (`ΔY < -15 cm` stairs/curbs) + RGB glass-edge fusion on physical `SPECS 27`.
- **`v1-03` (`API-05`..`API-08`):** Optional air-gapped Clinic Calibration & IRB Telemetry Companion (`port 8787` / GCP `asia-south1`, DPDP/HIPAA encrypted consent `E-10`).
- **`v1-04` (Clinical/Regulatory):** FDA Q-Sub filing (`21 CFR 886.5540`/`886.5900`), CDSCO Class A/B MDSW dossier (`CDSCO/MD/GD/MDSW/01/2026`), IEC 62304 Class B DHF, and LVPEI IRB mobility trial (`n = 30`).
