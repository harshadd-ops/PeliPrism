# PeliPrism AR — Phase-Wise Implementation Playbook (Claude + Ponytail `full`)
> Project: PeliPrism AR · Owner: Clinical & Systems Lead (Principal Dev + Senior Ophthalmologist) · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](./PROJECT_BRIEF.md) · [Design Brief](../../devpost/design-brief.md) · [Hackathon Plan](./HACKATHON_PLAN.md) · [Architecture](../03-engineering/ARCHITECTURE.md) · [Testing](../03-engineering/TESTING.md) · [Backlog](../08-project/BACKLOG.md)

---

## 1. Executive Charter & Ponytail `full` Engineering Law

This playbook is the authoritative, zero-ambiguity execution script for building **PeliPrism AR** between **November 25, 2026** and **December 7, 2026 (5:00 PM EST)** using **Claude Code / Cursor**, **Snap CLAD (`ls-clad`)**, **Lens Studio `5.23.2` MCP**, **Vitest `5.1.2`**, and **Snap LEAF (`Leaf.lspkg`)** under **Ponytail `full`** engineering discipline.

### Operating Laws (Non-Negotiable)
1. **Single Source of Truth (`PROJECT_BRIEF.md`):** Every optical constant (`Z_focal = 110 cm`, `RING_INSET_RATIO = 0.832`, `R_ring = 6.40 / 8.00 / 9.61 cm`, `FOVEA_EXCLUSION_DEG = 2.8°`, `Z_pill = 90 cm`, `-11.5°` pitch), kinematic threshold (`TTC_CAUTION_SEC = 2.50`, `TTC_URGENT_SEC = 1.50`, `PROXIMITY_FLOOR_CM = 65`), and color token (`#000000`, `#FFB800`, `#FF5252`, `#00F0FF`, `#D9A05B`) lives **exclusively** in `Assets/Scripts/Core/PeliPrismConfig.ts`.
2. **Zero-Duplication Law (DRY Canonical Registry):** Adapters, renderers, Stand-In scripts, and tests **MUST** import pure functions from `Assets/Scripts/Core/`. Rewriting `Math.PI / 180`, swept-AABB TTC math, `110 * Math.tan(...)`, or obstacle coordinates anywhere outside `Core/` is a merge-blocking defect.
3. **Hexagonal Purity (`ADR-0002`):** Files in `Assets/Scripts/Core/` and `Assets/Scripts/Ports/` import **zero** Lens Studio globals (`vec3`, `SceneObject`, `global`, `Camera`, `Transform`). All 6 core files compile and execute identically in Node `26.13.1` + Vitest `5.1.2` and Lens Studio `5.23.2`.
4. **Ponytail `full` Discipline:** Take the smallest complete diff that solves the whole phase cleanly—including every caller, test, and fixture it touches. Never cut trust-boundary validation, `State 3: TRACKING_PAUSED` fail-safety, photophobia/seizure limits (`<= 1.8 Hz`, `100 ms` fade-in), accessibility collider sizes (`5.5 cm` / `3.5°`), or awaited test assertions. Any deliberate MVP limit must carry an inline `shortcut: <limit>, <when to upgrade>` comment.
5. **Deterministic Mobility Loop (`ADR-0001`):** Model `M-01` (`PeliPrismEngine`) drives **100%** of collision alerts (`< 0.20 ms/frame`, `0` heap allocations/frame, `0` network calls, `0` LLM calls).

---

## 2. Phase Timeline & Dependency Graph (Nov 25 – Dec 7, 2026)

```mermaid
flowchart LR
    P0["Phase 0 (Nov 25)<br/>LS 5.23.2 + CLAD + MCP<br/>Approved design-brief.md"]
    P1["Phase 1 (Nov 26)<br/>Core/ (6 files) + Ports/<br/>24/24 Vitest Green"]
    P2["Phase 2 (Nov 27-28)<br/>TunnelCourseStandIn (-Z)<br/>Mask + StandInSource + Orchestrator"]
    P3["Phase 3 (Nov 29-30)<br/>HorizonRingRenderer<br/>SpatialAudio + SIK Pill"]
    P4["Phase 4 (Dec 1)<br/>WorldQueryHazardSource<br/>6/6 Awaited LEAF + Mutation"]
    P5["Phase 5 (Dec 2-3)<br/>Perfetto Audit + v0.9-rc1<br/>Dec 3 Live Review"]
    P6["Phase 6 (Dec 4-7)<br/>Review Polish + <3:00 Video<br/>Dec 6 Pre-Flight + Dec 7 Submit"]

    P0 --> P1 --> P2 --> P3 --> P4 --> P5 --> P6
```

### Master File Ownership & DRY Import Map (Zero Duplication Across All Phases)

| File Path | Phase | Layer | Owns (Canonical Exports) | Must Import (Never Duplicate) |
| :--- | :---: | :--- | :--- | :--- |
| `devpost/design-brief.md` | 0 | Spec | Approved `plan-lens` spec + 6 Done Criteria (`DC-1`..`DC-6`) | Constants from `PROJECT_BRIEF.md` |
| `package.json`, `tsconfig.json`, `vitest.config.ts`, `eslint.config.mjs` | 0 | Tooling | Strict TS, Vitest `5.1.2`, ESLint `no-floating-promises` | — |
| `Assets/Scripts/Core/PeliPrismConfig.ts` | 1 | Core | `PELIPRISM_CONFIG`, `LIGHTING_PROFILES`, `TUNNEL_PRESETS_DEG`, `EngineState`, `AlertUrgency` | Nothing (leaf module) |
| `Assets/Scripts/Core/MathPrimitives.ts` | 1 | Core | `degToRad`, `radToDeg`, `wrap360`, `angularDiffDeg`, `clamp`, `isFiniteVec3`, `dot3`, `sub3`, `len3`, `closestPointOnAabb`, `computeBiologicalTunnelRadiusCm`, `computeHorizonRingRadiusCm`, `computeSweptAabbTtcSec`, `projectPointToHeadRetina` | `PeliPrismConfig.ts` |
| `Assets/Scripts/Core/GazeAckLatch.ts` | 1 | Core | `GazeAckLatch` (`update`, `has`, `reset`, `getConfirmRemainingSec`) | `PeliPrismConfig.ts`, `MathPrimitives.ts` |
| `Assets/Scripts/Core/TelemetryBuffer.ts` | 1 | Core | `TelemetryRingBuffer` (`recordInPlace`, `getLastSnapshot`, `getRecentSnapshots`, `formatTransitionLog`, `reset`) | `PeliPrismConfig.ts` |
| `Assets/Scripts/Core/PeliPrismEngine.ts` | 1 | Core | `PeliPrismEngine` (`step`, `setTunnelDiameterDeg`, `setLightingProfile`, `reset`, `createEngineFrame`) | All 4 core modules above |
| `Assets/Scripts/Core/CourseFixtures.ts` | 1 | Core | `CORRIDOR_BOUNDS_CM`, `CANONICAL_CORRIDOR_OBSTACLES`, `CART_TRAJECTORY`, `sampleCartXMinCm`, `sampleCartVelXCmS` | `PeliPrismConfig.ts` |
| `Assets/Scripts/Ports/PeliPrismPorts.ts` | 1 | Ports | `IPoseProvider` (`API-01`), `IHazardSource` (`API-02`), `IRingRenderer` (`API-03`), `IAudioCueSink` (`API-04`) | `Core/` types only |
| `tests/core/*.test.ts` (4 test suites, 24 tests) | 1 | Test | 24 deterministic unit + property + invariant tests | `Core/` exports only |
| `Assets/Scripts/StandIn/TunnelCourseStandIn.ts` | 2 | Stand-In | Spawns 1:1 cm hallway & 4 hazards (`-Z` forward) + animates `cart_01` | `CourseFixtures.ts` |
| `Assets/Scripts/StandIn/TunnelMaskOverlay.ts` | 2 | Stand-In | Toggleable RP scotoma vignette matched to `R_bio` | `MathPrimitives.ts`, `PeliPrismConfig.ts` |
| `Assets/Scripts/StandIn/StandInHazardSource.ts` | 2 | Stand-In | Implements `IHazardSource` from live Stand-In `Transform` AABBs | `PeliPrismPorts.ts`, `CourseFixtures.ts` |
| `Assets/Scripts/Adapters/PeliPrismOrchestrator.ts` | 2 | Adapter | Composition root + inline `LensStudioPoseProvider` (`F_look = back`), 60 FPS loop, LEAF inspection getters | `Core/`, `Ports/`, `StandIn/`, `Adapters/` |
| `Assets/Scripts/Adapters/HorizonRingRenderer.ts` | 3 | Adapter | Implements `IRingRenderer`: `Z=110 cm` arcs, `<=1.8 Hz` double chevron, `100 ms` fade-in, 1:1 cyan wireframe, `12h` pause glyph | `PeliPrismPorts.ts`, `MathPrimitives.ts`, `PeliPrismConfig.ts` |
| `Assets/Scripts/Adapters/SpatialAudioCueAdapter.ts` | 3 | Adapter | Implements `IAudioCueSink`: HRTF wood-tap (`440 Hz`), urgent (`880->1046 Hz`), pause (`330->220 Hz`), `450 ms` / `5s` debounce | `PeliPrismPorts.ts`, `PeliPrismConfig.ts` |
| `Assets/Scripts/Adapters/SikControlPillAdapter.ts` | 3 | Adapter | `Z=90 cm, -11.5°` pill (`22×6 cm`), two `5.5 cm` SIK `PinchButton`s (`TunnelSizeButton`, `TunnelMaskButton`) | `PeliPrismConfig.ts`, `PeliPrismOrchestrator.ts` |
| `Assets/Scripts/Adapters/WorldQueryHazardSource.ts` | 4 | Adapter | Implements `IHazardSource` via 16-ray `/specs-world-query` annulus with Preview fallback | `PeliPrismPorts.ts`, `PeliPrismConfig.ts`, `MathPrimitives.ts` |
| `Assets/Tests/PeliPrismLeafTests.ts` | 4 | Test | 6 strictly awaited LEAF `Scenario` classes (`DC-1`..`DC-6`) | `PeliPrismConfig.ts`, `MathPrimitives.ts`, `PeliPrismOrchestrator.ts` |

---

## 3. Phase-by-Phase Execution Playbook (Phases 0–6)

---

### Phase 0 — Environment Lock & Approved Design Brief (Nov 25, 2026)

#### 1. Exact Goal
Eliminate every tooling landmine (`R-07`, `R-08`, `ADR-0003`) before writing a single line of application code: pin **Lens Studio `5.23.2`**, verify **CLAD (`ls-clad`)** + **Lens Studio MCP**, initialize Node `26.13.1 LTS` + Vitest `5.1.2` + strict ESLint, pre-import SIK and `Leaf.lspkg` (clearing the `"Trust and Load"` modal manually), and lock `devpost/design-brief.md` with `status: approved`.

#### 2. Exact Files Created / Edited
- `PeliPrismAR.esproj` (created from Lens Studio `5.23.2` -> **SPECS Base Template** -> `File > Save As`)
- `devpost/design-brief.md` (`status: approved`, mapped to `DC-1`..`DC-6`)
- `package.json`, `tsconfig.json`, `vitest.config.ts`, `eslint.config.mjs`, `.gitignore`
- `Packages/` (manual pre-import of `SpectaclesInteractionKit.lspkg`, `SpectaclesUIKit.lspkg`, and `Leaf.lspkg`)

#### 3. Exact DRY Functions Implemented (Zero Duplication)
- None (environment & specification lock only; no application logic written in Phase 0).
- Single ESLint config rule enforced globally: `"@typescript-eslint/no-floating-promises": "error"` so un-awaited LEAF promises fail lint immediately.

#### 4. Ponytail `full` Smallest Complete Scope
- Install only `vitest@5.1.2`, `typescript@5.8.x`, `eslint@9.x`, and `@typescript-eslint/eslint-plugin` + `@typescript-eslint/parser` as `devDependencies`. Zero runtime npm dependencies (Lens Studio ships zero `node_modules`).
- Manually import SIK + `Leaf.lspkg` once in the GUI so CLAD never hangs on a `"Trust and Load"` modal (`IP4W6JxsgvI` `[27:40]`).
- Pin Lens Studio `5.23.2` directly (`https://ar.snap.com/download/v5-23-2`); ignore the expected missing Package ID warning in `5.23.2`.

#### 5. Exact Verification Gate
```powershell
node -v                               # Expect: v26.13.1
npx vitest --version                  # Expect: vitest/5.1.2
npx eslint --version                  # Expect: v9.x
npx tsc --noEmit                      # Expect: exit code 0
# In Lens Studio 5.23.2:
# 1. Confirm MCP server connected in Claude/Cursor tool status
# 2. Confirm Packages/ contains SpectaclesInteractionKit, SpectaclesUIKit, Leaf
# 3. Confirm devpost/design-brief.md frontmatter has `status: approved`
```

#### 6. Clinical Safety Check
- Confirm `devpost/design-brief.md` explicitly states the **Non-Diagnostic Assistive Mobility Research Prototype** boundary (`R-09`, `ADR-0006`), supplemental white-cane rule (`R-02`), zero bystander recording (`R-09`), and reconciled optical constants (`RING_INSET_RATIO = 0.832`, `FOVEA_EXCLUSION_DEG = 2.8°`, `<= 1.8 Hz`).

#### 7. Skipped (YAGNI)
- **Skipped (YAGNI):** Docker containers, custom CI deploy pipelines, Prettier/Husky pre-commit hooks, Snap Remote Service Gateway credentials (`F-11`), and multi-workspace monorepo tooling.

---

### Phase 1 — Pure Hexagonal Core, Ports & 24 Vitest Proofs (Nov 26, 2026)

#### 1. Exact Goal
Implement the entire deterministic clinical mobility brain (`M-01`, `F-01`, `F-02` math, `F-03` latch, `F-04` state transitions, `F-08` ring buffer) in **6 zero-Lens-Studio-import files** under `Assets/Scripts/Core/`, define the **4 Port interfaces** (`API-01`..`API-04`) in `Assets/Scripts/Ports/PeliPrismPorts.ts`, and prove every optical, kinematic, edge-case, and zero-allocation invariant with **24 Vitest tests** (`tests/core/`).

#### 2. Exact Files Created / Edited
- `Assets/Scripts/Core/PeliPrismConfig.ts`
- `Assets/Scripts/Core/MathPrimitives.ts`
- `Assets/Scripts/Core/GazeAckLatch.ts`
- `Assets/Scripts/Core/TelemetryBuffer.ts`
- `Assets/Scripts/Core/PeliPrismEngine.ts`
- `Assets/Scripts/Core/CourseFixtures.ts`
- `Assets/Scripts/Ports/PeliPrismPorts.ts`
- `tests/core/MathPrimitives.test.ts` (8 tests)
- `tests/core/GazeAckLatch.test.ts` (4 tests)
- `tests/core/PeliPrismEngine.test.ts` (9 tests)
- `tests/core/TelemetryAndFixtures.test.ts` (3 tests)

#### 3. Exact DRY Functions Implemented (Zero Duplication)
- `PeliPrismConfig.ts`: `PELIPRISM_CONFIG` (all reconciled cm/deg/Hz/sec constants), `LIGHTING_PROFILES` (`dim: 0.35`, `indoor: 0.75`, `outdoor: 1.0`), `TUNNEL_PRESETS_DEG` (`[10, 12, 8]`), `EngineState` (`CLEAR_PATH`, `PERIPHERAL_CUE`, `HAZARD_ACQUIRED`, `TRACKING_PAUSED`), `AlertUrgency` (`NONE`, `CAUTION`, `URGENT`).
- `MathPrimitives.ts`:
  - Scalar: `degToRad`, `radToDeg`, `wrap360`, `angularDiffDeg`, `clamp`, `isFiniteVec3`
  - Vector (caller-owned `out`): `dot3`, `sub3`, `len3`, `closestPointOnAabb`
  - Optical: `computeBiologicalTunnelRadiusCm(tunnelDiamDeg, focalZCm)`, `computeHorizonRingRadiusCm(tunnelDiamDeg, focalZCm)`
  - Kinematic: `computeSweptAabbTtcSec(headPos, headVel, aabbMin, aabbMax, obsVel, bodyRadiusCm, bodyYMinCm, bodyYMaxCm)` (2D XZ Minkowski expanded AABB Kay-Kajiya slab + vertical body overlap filter)
  - Retinal projection: `projectPointToHeadRetina(pose, worldPt, outRetina)` (`eccDeg`, `clockDeg` with `0° = 12h`, `90° = 3h`, `270° = 9h`, `300° = 10h`, `audioPan`)
- `GazeAckLatch.ts`: `GazeAckLatch.update(...)`, `has(id)`, `getConfirmRemainingSec(id)`, `reset()` — latches static hazards (`|v_obs| < 10 cm/s`) until `dist > 250 cm` + `5.0s` cooldown; immediately re-arms dynamic hazards (`|v_obs| >= 10 cm/s`) when `TTC` drops or bearing shifts `> 15°`.
- `TelemetryBuffer.ts`: `TelemetryRingBuffer` with pre-allocated `256` `TelemetrySnapshot` (`E-08`) slots: `recordInPlace(...)`, `getLastSnapshot()`, `getRecentSnapshots(n)`, `formatTransitionLog()`, `reset()`.
- `PeliPrismEngine.ts`: `PeliPrismEngine` with pre-allocated scratch pools (`3` `ActiveArc` `E-03`, `4` `AcquiredContour` `E-04`, `1` `EngineFrame` `E-05`): `step(pose, obstacles, obstacleCount, nowSec, outFrame)`, `setTunnelDiameterDeg(deg)`, `setLightingProfile(profile)`, `reset()`. Enforces `State 3: TRACKING_PAUSED` whenever `!pose.trackingValid` or any vector component is `NaN`/`Infinity`.
- `CourseFixtures.ts`: `CORRIDOR_BOUNDS_CM`, `CANONICAL_CORRIDOR_OBSTACLES` (`cabinet_01`, `stool_01`, `doorway_left`, `doorway_right`, `cart_01` initial bounds), `sampleCartXMinCm(elapsedSec)`, `sampleCartVelXCmS(elapsedSec)` (`-Z` forward native coordinates).
- `PeliPrismPorts.ts`: `IPoseProvider` (`API-01`), `IHazardSource` (`API-02`), `IRingRenderer` (`API-03`), `IAudioCueSink` (`API-04`).

#### 4. Ponytail `full` Smallest Complete Scope
- Plain mutable TypeScript structs (`Vec3`, `Aabb3`, `HeadPose`, `ObstacleSnapshot`, `EngineFrame`)—zero classes with getters/setters or defensive clones inside `step()`.
- **Exact 24 Vitest Tests Required (`tests/core/`):**
  1. `MathPrimitives`: `computeHorizonRingRadiusCm` matches `6.40 / 8.00 / 9.61 cm` (±`0.02 cm`) at `Z = 110 cm` for `8° / 10° / 12°` and strictly exceeds `FOVEA_EXCLUSION_DEG` (`5.38 cm`).
  2. `MathPrimitives`: `computeBiologicalTunnelRadiusCm` matches `7.69 / 9.62 / 11.56 cm` (±`0.02 cm`).
  3. `MathPrimitives`: `computeSweptAabbTtcSec` returns `Infinity` for parallel corridor walls (`|X| = 110 cm`, `v = (0, 0, -75)`).
  4. `MathPrimitives`: `computeSweptAabbTtcSec` returns exact `TTC ≈ 2.1s` for `cabinet_01` head-on closing path.
  5. `MathPrimitives`: `computeSweptAabbTtcSec` ignores ceiling lights (`Y > 185 cm`) and flat floor strips (`Y < 5 cm`).
  6. `MathPrimitives`: `computeSweptAabbTtcSec` handles oblique closing dynamic `cart_01` (`v_rel = v_obs - v_head`).
  7. `MathPrimitives`: `projectPointToHeadRetina` maps upper-left `cabinet_01` to `clockDeg = 300° ± 10°` (`10 o'clock`) using `-Z` forward basis (`F_look = (0,0,-1)`).
  8. `MathPrimitives`: `projectPointToHeadRetina` maps lower-right `stool_01` to `clockDeg = 150° ± 15°` (`5 o'clock`) and right-hand `cart_01` to `90° ± 10°` (`3 o'clock`, `audioPan > 0.5`).
  9. `GazeAckLatch`: Static hazard (`|v_obs| < 10 cm/s`) stays latched after gaze leaves until `dist > 250 cm` AND `5.0s` cooldown.
  10. `GazeAckLatch`: Static hazard unlatches cleanly after both `dist > 250 cm` and `5.0s` elapse.
  11. `GazeAckLatch`: Dynamic hazard (`|v_obs| >= 10 cm/s`) re-arms immediately when `TTC` drops by `> 0.1s` even within `5.0s`.
  12. `GazeAckLatch`: Dynamic hazard re-arms immediately when bearing shifts `> 15°`.
  13. `PeliPrismEngine`: `State 0: CLEAR_PATH` along parallel walls produces `activeArcCount === 0`, `ringOpacity === 0`, `state === CLEAR_PATH`.
  14. `PeliPrismEngine`: `cabinet_01` at `TTC = 2.1s`, `θ_ecc = 19°` produces `CAUTION` (`#FFB800`), `doublePulse === false`, `clockDeg = 300° ± 10°`.
  15. `PeliPrismEngine`: Zero-velocity lean-in (`v_head = 0`, `dist = 55 cm < 65 cm`) triggers `URGENT` via `PROXIMITY_FLOOR_CM` (`R-05`).
  16. `PeliPrismEngine`: Moving `cart_01` (`TTC = 1.2s < 1.5s`) triggers `URGENT`, `doublePulse === true`, `audioPan > 0.5`.
  17. `PeliPrismEngine`: Gaze saccade onto `cabinet_01` (`θ_ecc = 2.5° <= 5.0°`) transitions to `State 2: HAZARD_ACQUIRED`, sets `arcOpacity` fade target `0` (`0.15s` ramp), activates `1.0s` 1:1 cyan contour, and records ack.
  18. `PeliPrismEngine`: Top-3 urgency cap (`MAX_VISIBLE_ARCS = 3`) sorts by lowest `TTC` when 6 simultaneous hazards exist.
  19. `PeliPrismEngine`: `trackingValid === false` immediately enters `State 3: TRACKING_PAUSED`, clears hazard arcs, and flags `pauseGlyphVisible = true` (`R-01`).
  20. `PeliPrismEngine`: `NaN` or `Infinity` in `headPos` or `obstacle` cleanly falls back to `State 3: TRACKING_PAUSED` without throwing.
  21. `PeliPrismEngine`: `setTunnelDiameterDeg` rejects out-of-range values and updates `ringRadiusCm` monotonically (`6.40 < 8.00 < 9.61`).
  22. `TelemetryRingBuffer`: Overwriting `300` frames wraps cleanly at `256` slots with exact `getLastSnapshot()` fidelity and zero `Array` reallocation.
  23. `CourseFixtures`: `CANONICAL_CORRIDOR_OBSTACLES` all sit within corridor bounds (`-Z` forward, `Y ∈ [0, 220]`) and `sampleCartXMinCm` is continuous & deterministic across `t ∈ [0, 10s]`.
  24. `PeliPrismEngine`: Performance & zero-churn benchmark—`1,000` consecutive `step()` frames execute in `< 200 ms` total (`< 0.20 ms/frame`).

#### 5. Exact Verification Gate
```powershell
npx tsc --noEmit
npx eslint Assets/Scripts/Core Assets/Scripts/Ports tests/core
npx vitest run                        # Expect: 4 files, 24/24 passed, < 1s total
# Verify zero Lens Studio globals in Core/:
Select-String -Path Assets/Scripts/Core/*.ts -Pattern "SceneObject|global\.|vec3|Transform" # Expect: 0 matches
```

#### 6. Clinical Safety Check
- Verify **Test 1** (`R_ring > 5.38 cm` fovea exclusion), **Test 15** (`PROXIMITY_FLOOR_CM = 65 cm` lean-in protection), **Test 19 & 20** (`State 3: TRACKING_PAUSED` fail-safe on SLAM loss or `NaN`), and **Test 11–12** (dynamic cross-traffic never silently suppressed by static gaze latch).

#### 7. Skipped (YAGNI)
- **Skipped (YAGNI):** Multi-user profile persistence, `15°` v1 Glaucoma preset UI exposure (constant kept in config docs only), Kalman velocity smoothing (`shortcut: finite-difference velocity in Orchestrator, upgrade to 3-tap EMA if hardware IMU jitters in Phase 5`), and generic ECS/event-bus frameworks.

---

### Phase 2 — 1:1 cm `TunnelCourseStandIn`, Tunnel Mask & Orchestrator Wiring (Nov 27–28, 2026)

#### 1. Exact Goal
Construct the 1:1 cm Lens Studio Preview obstacle course (`F-06`) aligned with Lens Studio's native **`-Z` forward** camera viewing axis (`ADR-0003`), wire the toggleable `Simulated 10° Tunnel Mask` so sighted judges experience RP tunnel blindness immediately, bind `StandInHazardSource` (`API-02`) to live 3D `Transform` bounds, and wire `PeliPrismOrchestrator` (`API-01` + `Core/` + `TelemetryRingBuffer`) running cleanly at 60 FPS in Preview.

#### 2. Exact Files Created / Edited
- `Assets/Scripts/StandIn/TunnelCourseStandIn.ts`
- `Assets/Scripts/StandIn/TunnelMaskOverlay.ts`
- `Assets/Scripts/StandIn/StandInHazardSource.ts`
- `Assets/Scripts/Adapters/PeliPrismOrchestrator.ts`
- `Assets/Materials/TunnelMaskVignette.mat` (transparent central hole sized to `R_bio`, soft dark peripheral mask for Preview-only simulation)
- Scene hierarchy updates in `PeliPrismAR.esproj` (via CLAD `/scene-construction`)

#### 3. Exact DRY Functions Implemented (Zero Duplication)
- `TunnelCourseStandIn.ts`: Imports `CORRIDOR_BOUNDS_CM`, `CANONICAL_CORRIDOR_OBSTACLES`, `sampleCartXMinCm`, and `sampleCartVelXCmS` from `CourseFixtures.ts`—zero hardcoded obstacle coordinates in the scene script. Builds the `800 cm × 220 cm` hallway, `cabinet_01` (upper-left `Y=158 cm, X=-38 cm`), `stool_01` (lower-right `Y=32 cm, X=+28 cm`), `doorway_left` & `doorway_right` (`78 cm` clear gap), and animated `cart_01` (`v = 65 cm/s` from `3 o'clock`), plus a distant mug visual anchor on the far counter for the `0:00–0:04` hook.
- `TunnelMaskOverlay.ts`: Imports `computeBiologicalTunnelRadiusCm` from `MathPrimitives.ts` and `PELIPRISM_CONFIG.FOCAL_Z_CM` from `PeliPrismConfig.ts` so toggling `8° / 10° / 12°` automatically resizes the Preview RP scotoma mask to the exact `7.69 / 9.62 / 11.56 cm` biological rim (always wider than the `6.40 / 8.00 / 9.61 cm` Horizon Ring!).
- `StandInHazardSource.ts`: Implements `IHazardSource.sampleHazards(pose, outPool)` by reading live `SceneObject` world transforms from `TunnelCourseStandIn` into caller-owned `ObstacleSnapshot[]` slots (`0` per-frame allocations).
- `PeliPrismOrchestrator.ts`:
  - Implements inline `sampleCameraPose(dtSec, outPose)` (`API-01`) reading `cameraTransform.getWorldPosition()`, **`F_look = cameraTransform.back`** (`-Z` native forward!), `up`, `right`, finite-difference velocity clamped against teleport spikes, and simulated/live `trackingValid` flag (with `setSimulatedTrackingValid(bool)` hook for LEAF Scenario 6).
  - Drives `PeliPrismEngine.step()` -> `TelemetryRingBuffer.recordInPlace()` -> `IRingRenderer` / `IAudioCueSink` (no-op stubs swapped out in Phase 3, or logger-only until Phase 3).
  - Exposes `getLastTelemetrySnapshot()`, `getLastFrame()`, `getEngine()`, `setMaskEnabled()`, `cycleTunnelDiameterDeg()`, and `setSimulatedTrackingValid()` for LEAF tests.

#### 4. Ponytail `full` Smallest Complete Scope
- Use clean, high-contrast procedural primitive boxes/cylinders (`TunnelCourseStandIn`) with distinct matte labels—do **not** hunt for third-party FBX kitchen models.
- Keep `LensStudioPoseProvider` as a 25-line method inside `PeliPrismOrchestrator.ts` rather than creating a separate boilerplate file (`shortcut: inline pose sampler in orchestrator, extract to separate file only if a second camera rig is added`).

#### 5. Exact Verification Gate
```powershell
npx tsc --noEmit
npx eslint Assets/Scripts/StandIn Assets/Scripts/Adapters/PeliPrismOrchestrator.ts
# In Lens Studio 5.23.2 Interactive Preview:
# 1. Press W to walk down -Z hallway: Logger prints CLEAR_PATH along parallel walls (activeArcs=0).
# 2. Approach cabinet_01: Logger prints transition CLEAR_PATH -> PERIPHERAL_CUE (id=cabinet_01, clock=300±10°, TTC<2.5s).
# 3. Right-drag look at cabinet_01: Logger prints PERIPHERAL_CUE -> HAZARD_ACQUIRED (ack=cabinet_01).
# 4. Verify TunnelMaskOverlay visibly occludes cabinet_01 until user glances left.
```

#### 6. Clinical Safety Check
- Verify `-Z` coordinate parity (`F_look = cameraTransform.back`): approaching `cabinet_01` at `X = -38 cm` MUST report `10 o'clock` (`300°`), never mirrored `2 o'clock` (`60°`).
- Verify `TunnelMaskOverlay` is **strictly a Preview-only empathy simulator** for sighted judges (`P-04`) and defaults to **OFF** on physical hardware builds (`WorldQuery` mode) so it can never occlude a real patient's vision.

#### 7. Skipped (YAGNI)
- **Skipped (YAGNI):** Photorealistic PBR textures, kitchen props/appliances unrelated to the 4 canonical hazards, ambient shadows/post-processing bloom, and multi-room level loaders.

---

### Phase 3 — Additive `HorizonRingRenderer`, Spatial Audio & SIK Control Pill (Nov 29–30, 2026)

#### 1. Exact Goal
Deliver the complete, photophobia-safe spatial visual, auditory, and ergonomic pinch experience (`F-02`, `F-03`, `F-04`, `F-05`, `F-07`, `F-10` minimal luminance gain): binocular `Z = 110 cm` additive crescent arcs (`6.40 / 8.00 / 9.61 cm`), `<= 1.8 Hz` urgent double-chevron, `100 ms` fade-in, `1.0s` 1:1 world-anchored `#00F0FF` contour, `State 3: TRACKING_PAUSED` `12h` `#D9A05B` glyph, azimuth-panned spatial audio cues, and the ergonomic `Z = 90 cm, -11.5°` SIK Control Pill.

#### 2. Exact Files Created / Edited
- `Assets/Scripts/Adapters/HorizonRingRenderer.ts`
- `Assets/Scripts/Adapters/SpatialAudioCueAdapter.ts`
- `Assets/Scripts/Adapters/SikControlPillAdapter.ts`
- `Assets/Materials/AdditiveArc.mat` (unlit additive shader; `#000000` = 0 alpha/photons)
- `Assets/Materials/AcquiredWireframe.mat` (unlit additive `#00F0FF` `1.5 cm` edge shader)
- `Assets/Audio/caution_wood_tap_440hz.wav` (via CLAD `/build-sfx`)
- `Assets/Audio/urgent_double_pulse_880_1046hz.wav` (via CLAD `/build-sfx`)
- `Assets/Audio/tracking_paused_330_220hz.wav` (via CLAD `/build-sfx`)
- `Assets/Scripts/Adapters/PeliPrismOrchestrator.ts` (wire concrete `HorizonRingRenderer`, `SpatialAudioCueAdapter`, `SikControlPillAdapter`)

#### 3. Exact DRY Functions Implemented (Zero Duplication)
- `HorizonRingRenderer.ts` (implements `IRingRenderer`, `API-03`):
  - Imports `computeHorizonRingRadiusCm` from `MathPrimitives.ts` and color/timing/frequency caps from `PeliPrismConfig.ts`.
  - Pre-allocates **3** procedural crescent arc meshes (`30°` sector × `0.45 cm` radial stroke via `/build-mesh` or procedural `MeshBuilder`), **3** outer urgent chevron rims, **1** `12 o'clock` broken-ring pause glyph (`#D9A05B`, `35%` alpha), and **4** 1:1 `#00F0FF` world-anchored AABB edge-wireframe rigs (`1.5 cm` stroke) at `onAwake()`. Zero runtime mesh instantiation.
  - Enforces `100 ms` cubic ease-out fade-in (`FADE_IN_MS = 100`), `0.15s` gaze-dismiss fade-out, **`1.8 Hz` sine modulation** (`PULSE_HZ <= 1.8`, hard-clamped `<= 2.0 Hz`), `LightingProfile` luminance gain (`0.35 / 0.75 / 1.0`), and strict `enabled = false` (0 draw calls, 0 photons) whenever `frame.state === CLEAR_PATH && frame.ringOpacity === 0`.
- `SpatialAudioCueAdapter.ts` (implements `IAudioCueSink`, `API-04`):
  - Positions a pooled `AudioComponent` at azimuth `clockDeg` on a `100 cm` head-locked sphere for native HRTF spatial panning (`-1.0` left to `+1.0` right).
  - Enforces `450 ms` cooldown throttle for `CAUTION`/`URGENT` cues and `5.0s` debounce for `TRACKING_PAUSED` descending chime (`330 -> 220 Hz`).
- `SikControlPillAdapter.ts`:
  - Built with CLAD `/specs-build-ui` (`SpectaclesInteractionKit` `PinchButton` / `Interactable`) positioned at local **`(0, -18.3 cm, -90 cm)`** (`-11.5°` pitch below eye level, `Z = 90 cm`, `22 cm × 6 cm` pill).
  - Contains exactly **two** forgiving **`5.5 cm × 5.5 cm` (`3.5°`)** pinch targets:
    - `TunnelSizeButton`: cycles `10° → 12° → 8°` via `orchestrator.cycleTunnelDiameterDeg()` and updates label (`"Tunnel: 10°"`).
    - `TunnelMaskButton`: toggles `TunnelMaskOverlay` (`"Mask: ON"` / `"Mask: OFF"`).
  - Includes a crisp one-line non-blocking startup banner / subtle voice chime (`"Research prototype — always use your primary cane or guide."`) that auto-dismisses in `3.0s` (`F-10`).

#### 4. Ponytail `full` Smallest Complete Scope
- Use procedural `MeshBuilder` arc geometry + unlit additive materials—zero complex Shader Graph node webs unless additive blending requires a 3-node unlit graph.
- Keep the SIK Control Pill to **2 buttons only** (no sliders, no tabs, no nested settings panel).

#### 5. Exact Verification Gate
```powershell
npx tsc --noEmit
npx eslint Assets/Scripts/Adapters
# Visual & Additive Verification in Lens Studio 5.23.2 Preview (Additive Display Mode ON):
# 1. Clear corridor: 0 glowing pixels on screen (pure pass-through).
# 2. Approach cabinet_01: Amber (#FFB800) 30° crescent fades in smoothly over 100 ms at 10 o'clock + left-ear wood-tap.
# 3. Glance at cabinet_01: Crescent vanishes in 0.15s; 1:1 Electric Cyan (#00F0FF) wireframe wraps the cabinet for 1.0s.
# 4. Cross-traffic cart_01: Coral (#FF5252) + Cyan double-chevron pulses calmly at 1.8 Hz + right-ear double-tap.
# 5. Click TunnelSizeButton: Ring visibly scales 8.00 cm -> 9.61 cm -> 6.40 cm; pill stays comfortable at -11.5° without clipping FOV bottom.
# 6. Trigger simulated tracking loss: 12 o'clock Slate-Amber (#D9A05B) broken ring appears + descending chime.
```

#### 6. Clinical Safety Check
- **Photophobia & Seizure Audit (`R-03`, `R-06`):** Confirm pulse rate in `HorizonRingRenderer.ts` is mathematically clamped `<= 1.8 Hz` (never `>= 3 Hz`), zero pure `#FFFFFF` fills exist, and `100 ms` fade-in ramp prevents 1-frame flash shock.
- **Tritanopia / Colorblind Dual-Coding Audit (`P-02`):** Verify Caution vs. Urgent vs. Paused are distinguishable in grayscale via **geometry** (single arc vs. double concentric chevron vs. `12h` broken ring) and **audio pattern** (single tap vs. double tap vs. descending chime).
- **Fovea Clear Audit (`R-04`):** Measure inner radius at `8°` preset (`6.40 cm - 0.225 cm = 6.175 cm > 5.38 cm` foveal exclusion radius).

#### 7. Skipped (YAGNI)
- **Skipped (YAGNI):** `/specs-asr` voice commands & Gemini Live stationary sign reading (`F-11`, deferred to v1), per-eye asymmetric scotoma drawing tools, ambient light sensor auto-switching (`shortcut: default indoor gain 0.75 in MVP with config hook, add ambient lux sensor on physical SPECS 27 in v1`), and haptic/wearable companion integrations.

---

### Phase 4 — Hardware Depth Parity Adapter & 6 Strictly Awaited LEAF Scenarios (Dec 1, 2026)

#### 1. Exact Goal
Deliver physical `SPECS 27` architecture parity via `WorldQueryHazardSource` (`F-09`) with clean auto-fallback to `StandInHazardSource` in desktop Preview, author all **6 strictly awaited LEAF scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`, `F-08`) mapped 1-to-1 to `DC-1`..`DC-6` in `devpost/design-brief.md`, and run a mandatory **Red-Green Mutation Verification** (`R-08`, `ADR-0005`) to prove zero false-green async tests.

#### 2. Exact Files Created / Edited
- `Assets/Scripts/Adapters/WorldQueryHazardSource.ts`
- `Assets/Scripts/Adapters/PeliPrismOrchestrator.ts` (auto-selects `WorldQueryHazardSource` when `WorldQueryModule` hardware hits are active, else `StandInHazardSource`)
- `Assets/Tests/PeliPrismLeafTests.ts` (6 LEAF `Scenario` classes + `LeafIndex` registration)

#### 3. Exact DRY Functions Implemented (Zero Duplication)
- `WorldQueryHazardSource.ts` (implements `IHazardSource`, `API-02`):
  - Casts a **16-ray sparse peripheral annulus** (`r_tunnel < θ_ecc <= 45°`, 2 elevation rings × 8 azimuth sectors) via Lens Studio `WorldQueryModule` (`createHitTestSessionWithOptions`), converting hit points into compact `30 cm` proxy AABBs inside the caller-owned `ObstacleSnapshot[]` pool (`0` heap allocations).
  - Imports `degToRad`, `isFiniteVec3`, and `PELIPRISM_CONFIG.MAX_ACTIVE_RANGE_CM` from `Core/`.
- `PeliPrismLeafTests.ts`:
  - **Every single LEAF action uses `await`** (`await interactor.trigger(...)`, `await waitFrames(...)`)—verified by ESLint `no-floating-promises`.
  - **6 Scenarios mapped 1-to-1 to `devpost/design-brief.md` Done Criteria:**
    1. `Scenario1_ClearCorridorShowsZeroPixels` (`DC-1`): Walks forward along parallel walls (`|X| = 110 cm`); asserts `frame.state === CLEAR_PATH`, `frame.activeArcCount === 0`, `frame.ringOpacity === 0`.
    2. `Scenario2_AjarCabinetTriggers10OClockAmberArc` (`DC-2`): Approaches `cabinet_01` (`TTC ≈ 2.1s`, `θ_ecc ≈ 19°`); asserts `frame.state === PERIPHERAL_CUE`, `arc.urgency === CAUTION`, `arc.clockDeg ∈ [290, 310]`, `arc.doublePulse === false`.
    3. `Scenario3_GazeSaccadeAcquiresAndDismissesArc` (`DC-3`): Rotates gaze onto `cabinet_01` (`θ_ecc <= 5°`); awaits `0.20s` settle; asserts `frame.state === HAZARD_ACQUIRED`, compression arc hidden, 1:1 cyan contour active (`remainingSec > 0`), and `acknowledgedIds.has('cabinet_01') === true`.
    4. `Scenario4_CrossTrafficCartTriggersUrgentStopCue` (`DC-4`): Advances `cart_01` from `3 o'clock` to `TTC < 1.5s`; asserts `arc.urgency === URGENT`, `arc.doublePulse === true`, `arc.audioPan > 0.5`, and `lastAudioCue === 'URGENT'`.
    5. `Scenario5_TunnelDiameterToggleAndMaskStandIn` (`DC-5`): Executes `await interactor.trigger(tunnelSizeBtn)` (cycles `10° -> 12° -> 8°`) asserting exact `ringRadiusCm` (`8.00 -> 9.61 -> 6.40 ± 0.05 cm`), and `await interactor.trigger(maskToggleBtn)` asserting `maskEnabled` toggles cleanly.
    6. `Scenario6_TrackingLossTriggersFailSafePauseGlyph` (`DC-6`): Injects `orchestrator.setSimulatedTrackingValid(false)`; asserts immediate transition to `State 3: TRACKING_PAUSED`, `activeArcCount === 0`, `pauseGlyphVisible === true`, `lastAudioCue === 'TRACKING_PAUSED'`; restores `true` and asserts clean recovery to `CLEAR_PATH`.

#### 4. Ponytail `full` Smallest Complete Scope
- 16-ray sparse annulus only (no dense depth-mesh reconstruction, no plane-fitting SLAM wrapper).
- Single consolidated `Assets/Tests/PeliPrismLeafTests.ts` file rather than 6 tiny separate files.

#### 5. Exact Verification Gate
```powershell
npx tsc --noEmit
npx eslint Assets/Tests/PeliPrismLeafTests.ts Assets/Scripts/Adapters/WorldQueryHazardSource.ts
npx vitest run                        # Expect: 24/24 PASSED
# In Lens Studio 5.23.2 Logger (via CLAD /verify-preview & live-lens-tester):
# Expect: ✅ 6/6 LEAF Scenarios PASSED (zero skipped, zero warnings)
#
# Mandatory Red-Green Mutation Check (R-08):
# 1. Temporarily break TTC_CAUTION_SEC = 0.01 in PeliPrismConfig.ts -> Run LEAF -> Confirm Scenario 2 FAILS RED.
# 2. Restore TTC_CAUTION_SEC = 2.50 -> Re-run LEAF -> Confirm 6/6 PASS GREEN.
```

#### 6. Clinical Safety Check
- Confirm **Scenario 6** (`State 3: TRACKING_PAUSED`) fails RED if the watchdog is disabled and passes GREEN when active, closing `R-01` with empirical proof.
- Confirm `WorldQueryHazardSource` never requests camera texture pixels or RGB frame uploads (`ADR-0006` zero bystander capture).

#### 7. Skipped (YAGNI)
- **Skipped (YAGNI):** Negative-obstacle floor-drop raycasting (`F-12`, v1), glass-reflection ML fusion (`F-12`, v1), and multi-device Connected Lenses testing (unsupported in Preview per `preview-limits.md`).

---

### Phase 5 — Perfetto Audit, `v0.9-rc1` Freeze & Dec 3 Live Review (Dec 2–3, 2026)

#### 1. Exact Goal
Run a full end-to-end Preview dry run, profile CPU frame time and heap allocations via Lens Studio Perfetto/Profiler, verify zero console warnings, tag **`v0.9-rc1`**, and present on **December 3, 2026 (12:00 PM EST)** at Joe Holmes & Darlyze Calixte's **"Will It Ship?" Live Project Review** (`https://luma.com/xcbdgdte`) to capture actionable judge feedback early (the proven `SkyHangar` Round 1 2nd-Place strategy).

#### 2. Exact Files Created / Edited
- `CHANGELOG.md` (`v0.9.0-rc1` entry)
- `docs/03-engineering/PERFORMANCE.md` (append actual measured Perfetto frame timings & Vitest micro-benchmark numbers)
- Any targeted bug fixes discovered during the dry run (zero new features)

#### 3. Exact DRY Functions Implemented (Zero Duplication)
- Zero new feature functions. Only surgical hotspot fixes in existing `Core/` or `Adapters/` if Perfetto flags any allocation (`new vec3`, array spread, string concat inside `UpdateEvent`).

#### 4. Ponytail `full` Smallest Complete Scope
- Capture one clean `15s` Perfetto trace during a full 4-hazard corridor traversal; verify `Core` step `< 0.20 ms/frame`, total script update `< 2.0 ms/frame`, sustained `>= 60 FPS`, and zero GC spikes.
- Prepare a **60-second live Zoom walkthrough** showing `TunnelMask ON` -> `cabinet_01` save -> `cart_01` urgent double-pulse -> `6/6` LEAF pass log.

#### 5. Exact Verification Gate
```powershell
npx tsc --noEmit
npx eslint Assets/Scripts Assets/Tests tests/core
npx vitest run                        # Expect: 24/24 PASSED
git status                            # Expect: clean working tree
git tag -a v0.9-rc1 -m "PeliPrism AR RC1 — Dec 3 Live Review Ready (24 Vitest + 6 LEAF)"
# In Lens Studio 5.23.2:
# - Run all 6 LEAF scenarios: 6/6 PASSED
# - Confirm Perfetto trace: script CPU < 2.0 ms/frame, 0 console errors
# - Submit WIP link to Dec 3 Live Review queue (https://luma.com/xcbdgdte)
```

#### 6. Clinical Safety Check
- Perform a full **ISO 14971 pre-review walkthrough** verifying all 6 clinical safety invariants (`R-01`..`R-06`): `0` pixels on `CLEAR_PATH`, `<= 1.8 Hz` urgent pulse, `100 ms` fade-in, `R_ring > 5.38 cm` fovea clearance, `65 cm` lean-in floor, and `12h` `TRACKING_PAUSED` glyph.

#### 7. Skipped (YAGNI)
- **Skipped (YAGNI):** Editing the final YouTube video *before* Dec 3 Live Review (wait for Joe & Darlyze's live critique so we shoot the final video once with all their suggestions applied!).

---

### Phase 6 — Surgical Live-Review Polish, `<3:00` Video & Submission (Dec 4–7, 2026)

#### 1. Exact Goal
Apply **only** high-leverage surgical polish from the Dec 3 Live Review (visual legibility, arc contrast, pill ergonomics, hook pacing), shoot and edit the **public YouTube demo video (`< 3:00`)** with the Lens Studio Preview hook in **`0:00–0:10`** and an **uncut 45-second traversal**, execute the **Dec 6 pre-flight freeze (`v1.0.0`)**, and submit cleanly ahead of the **December 7, 2026 @ 5:00 PM EST** (Dec 8, 3:30 AM IST) cutoff.

#### 2. Exact Files Created / Edited
- Targeted surgical edits to `HorizonRingRenderer.ts`, `SikControlPillAdapter.ts`, or `TunnelCourseStandIn.ts` based on Dec 3 Live Review notes (must keep `24/24` Vitest and `6/6` LEAF green).
- `README.md` (final YouTube embed link, GIF/screenshots from Preview, exact Vitest + LEAF test counts, `"Logic Proven"` vs `"Feel Unproven"` summary).
- `CHANGELOG.md` (`v1.0.0` release entry).
- Devpost submission form copy (persona, clinical grounding, `devpost/design-brief.md` highlights, YouTube URL, public GitHub URL).

#### 3. Exact DRY Functions Implemented (Zero Duplication)
- Zero architectural churn. Any visual tuning updates constants exclusively in `Assets/Scripts/Core/PeliPrismConfig.ts` (never magic numbers in renderers) and re-runs both test suites.

#### 4. Ponytail `full` Smallest Complete Scope
- **YouTube Video Blueprint (`2:40` target — strictly `< 3:00`):**
  - `0:00 – 0:10` (**The Visceral Hook in Lens Studio Preview**): Opens mid-stride with `Simulated 10° Tunnel Mask ON`. Viewer sees only a distant mug and walks straight into the unseen upper-left `cabinet_01` door (`0:04`). Instant replay with `PeliPrism AR` active (`0:05–0:10`): `10 o'clock` amber crescent fires `2.1s` early -> wearer glances left -> cyan 1:1 contour locks -> safe pass.
  - `0:10 – 0:30` (**Persona & Why Glasses > Phone**): Introduces `P-01` Ananya (Retinitis Pigmentosa, `10°` tunnel, `20/25` central) and explains Prof. Eli Peli's Vision Multiplexing on 132g see-through `SPECS 27` vs. $5,000 opaque headsets.
  - `0:30 – 1:15` (**Uncut 45-Second Preview Walkthrough**): Continuous `WASD` + mouse-look traversal past parallel walls (`0` pixels), `cabinet_01` (gaze-acquire), `stool_01` (`5 o'clock`), `doorway` (`78 cm`), and cross-corridor `cart_01` (`1.8 Hz` urgent double-pulse + right-ear chime), toggling `Tunnel Mask OFF` at `0:55` and cycling `10° -> 12° -> 8°` on the `-11.5°` SIK Control Pill.
  - `1:15 – 1:45` (**Fail-Safe Honesty & `"Logic Proven"` vs. `"Feel Unproven"`**): Demonstrates `State 3: TRACKING_PAUSED` `12h` broken ring + descending chime, and explicitly states what Preview proves vs. what awaits physical `SPECS 27` hardware.
  - `1:45 – 2:35` (**Deterministic Core & Dual-Layer Proof**): Split screen showing `Assets/Scripts/Core/PeliPrismEngine.ts` (`0` LLM calls, `< 0.20 ms`), terminal `24/24 Vitest PASSED`, and Lens Studio Logger `6/6 LEAF Scenarios PASSED`.
  - `2:35 – 2:45` (**Closing & Clinical Disclaimer**): Supplemental-aid framing + GitHub/Devpost title card.

#### 5. Exact Verification Gate (Dec 6 Pre-Flight Freeze)
```powershell
npx tsc --noEmit
npx eslint Assets/Scripts Assets/Tests tests/core
npx vitest run                        # Expect: 24/24 PASSED
# Lens Studio 5.23.2 Logger: 6/6 LEAF Scenarios PASSED
git tag -a v1.0.0 -m "PeliPrism AR v1.0.0 — Learn AR with SPECS Round 2 Submission"
git push origin main --tags
# Pre-flight checklist (Dec 6, 24h before deadline):
# [x] Public GitHub repo contains .esproj, Assets/, Packages/, devpost/design-brief.md (status: approved), tests/
# [x] Public YouTube video < 3:00, audio audible, 1080p60, Preview visible in 0:00–0:10
# [x] Zero secrets, zero unowned TBDs, zero broken links
```

#### 6. Clinical Safety Check
- Final audit of video voiceover, README, and Devpost text: confirm zero unauthorized medical efficacy claims (`R-09`), explicit supplemental white-cane statement (`R-02`), and accurate `21 CFR 886.5540`/`886.5900` + CDSCO `CDSCO/MD/GD/MDSW/01/2026` v1 regulatory framing.

#### 7. Skipped (YAGNI)
- **Skipped (YAGNI):** Marketing landing page, custom slide-deck animations, extra bonus features after Dec 5 freeze, and cloud companion deployment (`API-05`..`API-08`, v1 only).

---

## 4. Clean Separation: MVP (Hackathon) vs. v1 (Production Clinical Path)

| Dimension | MVP (Phases 0–6 · Nov 25 – Dec 7, 2026) | v1 (Post-Hackathon Clinical Build · Q1–Q3 2027) |
| :--- | :--- | :--- |
| **Runtime** | 100% on-device TypeScript in Lens Studio `5.23.2` Preview + `WorldQueryHazardSource` parity | Physical `SPECS 27` (`51°` waveguide, Snap OS 2.0) + optional air-gapped clinic calibration companion (`API-05`..`API-08`, GCP `asia-south1`) |
| **Hazard Sensing** | `StandInHazardSource` (Preview) + 16-ray `/specs-world-query` (`F-09`) | Floor-plane continuity negative-obstacle detector + RGB glass-edge fusion (`F-12`) |
| **Optional Voice AI** | Deferred (`0` LLM calls in MVP) | Stationary-only (`v_head < 10 cm/s`) `/specs-asr` (`M-03`) + Gemini Live (`M-02`) scene reader (`F-11`) |
| **Regulatory & Validation** | Non-diagnostic research prototype; `24` Vitest + `6` LEAF scenarios | FDA Q-Sub (`21 CFR 886.5540`/`886.5900`), CDSCO Class A/B MDSW, IEC 62304 Class B DHF, LVPEI IRB mobility trial (`n = 30`) |
