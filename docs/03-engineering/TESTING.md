# PeliPrism AR — Testing & Verification Strategy
> Project: PeliPrism AR · Owner: Principal Clean-Code Engineer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Design Brief](../../devpost/design-brief.md) · [Architecture](./ARCHITECTURE.md) · [Coding Standards](./CODING_STANDARDS.md) · [Performance](./PERFORMANCE.md) · [CI/CD](../05-ops/CICD.md) · [ADR-0005](./adr/ADR-0005-dual-layer-vitest-and-leaf-verification.md)

---

## 1. Dual-Layer Verification Philosophy (Ponytail `full` + Clinical Safety)

Under **Ponytail `full`**, *"lazy code without its check is unfinished."* Every non-trivial kinematic branch, optical equation, state transition, or spatial interaction must ship with a deterministic automated assertion. Because PeliPrism AR runs safety-critical mobility math on an AR runtime that has no headless Linux emulator, verification is split into a **two-layer pyramid** (`ADR-0005`, `F-08`):

```mermaid
flowchart TB
    L3["Manual & Exploratory Verification\n• 45s Uncut Preview Corridor Walkthrough (YouTube Demo Script)\n• 120s Perfetto Soak & Additive Waveguide Visual Audit\n• Dec 3 Live Project Review Critique"]
    L2["Layer B — Spatial E2E Tests (Snap LEAF · Leaf.lspkg)\n6 Strictly Awaited Scenarios in Assets/Tests/PeliPrismLeafTests.ts\nMapped 1:1 to devpost/design-brief.md Done Criteria (DC-1..DC-6)\nGuarded by ESLint no-floating-promises + Red-Green Mutation Check"]
    L1["Layer A — Deterministic Core Unit & SO(3) Property Tests (Vitest 5.1.2)\n24 Fast Tests in tests/core/ (Outside Assets/, Node 26.13.1 LTS)\nExecutes in < 300 ms on every commit & GitHub Actions PR (ci.yml)"]

    L1 --> L2 --> L3
```

| Test Layer | Location | Tool & Version | Count / Target | Execution Time | Automated in CI? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Layer A: Core Unit & SO(3) Property Suite** | `tests/core/*.test.ts` *(outside `Assets/`)* | **Node `26.13.1 LTS` + Vitest `5.1.2`** | **24 tests** (`>= 95%` line & branch coverage on `Assets/Scripts/Core/`) | `< 300 ms` | **Yes** (`.github/workflows/ci.yml`) |
| **Layer B: Spatial E2E Harness** | `Assets/Tests/PeliPrismLeafTests.ts` | **Snap LEAF (`Leaf.lspkg`)** in **Lens Studio `5.23.2`** | **6 strictly awaited scenarios** (`DC-1`–`DC-6`) | `< 90 s` | Static promise guard in CI + mandatory local Logger transcript on PR |
| **Contract & Security Tests** | `api/openapi.yaml`, repo root | Redocly `1.28.0`, `npm audit`, Gitleaks, CodeQL | 100% pass, `0` high/critical CVEs | `< 4 min` | **Yes** (`.github/workflows/security.yml`) |
| **Load & Thermal Soak** | Lens Studio `5.23.2` Profiler / Perfetto | Performance Monitor + Perfetto | `120 s` corridor traversal (`>= 60 FPS`, `0 B/frame` GC) | `2 min` | Pre-release gate (`v0.9-rc1`, `v1.0.0`) |
| **v1 Companion Integration & API Contract** *(v1 Only)* | `companion/tests/` | Vitest + Fastify `inject()` + Schemathesis | `API-05`–`API-08`, RBAC/ABAC, idempotency, 1-tap erasure | `< 5 s` | v1 CI pipeline |

> **Why `tests/core/` Lives Outside `Assets/` (`ADR-0002`):** Lens Studio compiles every `.ts` file inside `Assets/`. Keeping Vitest suites in `tests/core/` ensures Lens Studio never attempts to bundle `vitest`, while zero Lens Studio imports inside `Assets/Scripts/Core/` let Vitest import production math files directly with zero mocks.

---

## 2. Layer A — 24 Deterministic Vitest Unit & SO(3) Property Tests (`tests/core/`)

All 24 tests run via `npx vitest run` (or `npx vitest run --coverage`) across 4 focused test files:

### 2.1 `tests/core/MathPrimitives.test.ts` (8 Tests — Optical, Kinematic & SO(3) Properties)
1. **Horizon Ring Optical Radii Lock:** Asserts `computeHorizonRingRadiusCm(deg, 110)` yields **`6.40 / 8.00 / 9.61 cm`** (±`0.02 cm`) for `8° / 10° / 12°` presets (`12.03 cm` for v1 `15°`) and strictly exceeds the foveal exclusion floor (`R_ring - 0.225 cm > 5.38 cm` / `2.8°`).
2. **Biological Scotoma Rim Lock:** Asserts `computeBiologicalTunnelRadiusCm(deg, 110)` yields **`7.69 / 9.62 / 11.56 cm`** (±`0.02 cm`), guaranteeing `R_ring < R_bio` across every preset.
3. **Parallel Corridor Wall Suppression:** Asserts `computeSweptAabbTtcSec` returns `Infinity` for hallway walls at `|X| = 110 cm` (`> 45 cm` clearance) while walking at `(0, 0, -75) cm/s`.
4. **Overhang Swept-AABB Closing TTC:** Asserts approaching `cabinet_01` (`X ∈ [-58, -32]`, `Y ∈ [148, 178]`, `Z ∈ [-220, -195]`) at `75 cm/s` returns exact `TTC ≈ 2.1 s` (`< 2.50 s`).
5. **Vertical Body Envelope Filter:** Asserts floor tiles (`Y < 5 cm`) and high ceiling fixtures (`Y > 185 cm`) return `Infinity` regardless of closing speed.
6. **Dynamic Oblique Relative Velocity (`cart_01`):** Asserts `computeSweptAabbTtcSec` accurately computes `v_rel = v_head - v_obs` for crossing `cart_01` (`v_x = -65 cm/s`) yielding `TTC < 1.50 s`.
7. **Native `-Z` Forward Retinal Clock Projection:** Asserts `projectPointToHeadRetina` with `F_look = (0, 0, -1)` maps upper-left `cabinet_01` to **`300° ± 10°` (`10 o'clock`)**, lower-right `stool_01` to **`150° ± 15°` (`5 o'clock`)**, and right-hand `cart_01` to **`90° ± 10°` (`3 o'clock`, `audioPan > 0.5`)**.
8. **SO(3) Rotational Invariance Property Test:** Sweeps `36` orthonormal head rotation matrices `R ∈ SO(3)` (yaw, pitch, roll combinations) applying `R` identically to `(pose.forward, pose.up, pose.right)` and `(p_obs - p_head)`; asserts computed `eccDeg`, `clockDeg`, and `audioPan` remain invariant within `1e-4°` (proving `Core/` is truly basis-agnostic, `ADR-0003`).

### 2.2 `tests/core/GazeAckLatch.test.ts` (4 Tests — Static Latch vs. Dynamic Re-Arm)
9. **Static Hazard Latch Retention:** Static hazard (`|v_obs| < 10 cm/s`) stays latched after gaze exits `r_tunnel` when `dist <= 250 cm` or `elapsed < 5.0 s`.
10. **Static Hazard Clean Unlatch:** Static hazard unlatches only once **both** `dist > 250 cm` AND `elapsed >= 5.0 s`.
11. **Dynamic Re-Arm on Decreasing TTC:** Dynamic hazard (`|v_obs| >= 10 cm/s`) immediately breaks latch when `TTC` drops by `> 0.10 s` even within `5.0 s`.
12. **Dynamic Re-Arm on Bearing Shift:** Dynamic hazard immediately breaks latch when `angularDiffDeg(clockDeg, lastBearingDeg) > 15.0°`.

### 2.3 `tests/core/PeliPrismEngine.test.ts` (9 Tests — 4-State Machine & Safety Invariants)
13. **`State 0: CLEAR_PATH` Zero-Pixel Invariant:** Parallel corridor walk emits `state === "CLEAR_PATH"`, `activeArcCount === 0`, `ringOpacity === 0`.
14. **`State 1A: CAUTION` Overhang Projection:** `cabinet_01` at `TTC = 2.1 s`, `θ_ecc = 19°` emits `CAUTION`, `doublePulse === false`, `clockDeg ∈ [290, 310]`.
15. **Zero-Velocity Lean-In Proximity Floor (`R-05`):** Stationary head (`v_head = (0, 0, 0)`, `TTC = Infinity`) at `dist = 55 cm < 65 cm` emits `URGENT` (`doublePulse === true`).
16. **`State 1B: URGENT` Cross-Traffic `cart_01`:** Closing `cart_01` (`TTC = 1.2 s < 1.50 s`) emits `URGENT`, `doublePulse === true`, `audioPan > 0.5`.
17. **`State 2: HAZARD_ACQUIRED` Auto-Dismiss & Cyan Lock:** Turning gaze to `θ_ecc = 2.5° <= 5.0°` hides inner arc (`0.15 s`), activates `1:1` contour (`remainingSec = 1.0`), and records `GazeAckLatch`.
18. **Top-3 Urgency Cap (`MAX_VISIBLE_ARCS = 3`):** Given `6` simultaneous closing hazards, emits strictly the `3` lowest-`TTC` hazards sorted ascending.
19. **`State 3: TRACKING_PAUSED` on SLAM Dropout (`R-01`):** `pose.trackingValid === false` immediately clears active arcs, sets `pauseGlyphVisible = true`, `ringOpacity = 0.35`, and requires clean recovery frames before resuming.
20. **`State 3: TRACKING_PAUSED` on `NaN` / `Infinity` Injection:** Non-finite `pose.pos` or `dtSec <= 0` transitions cleanly to `TRACKING_PAUSED` without throwing.
21. **Preset Bounds Validation:** `setTunnelDiameterDeg` rejects invalid diameters (e.g., `0°`, `45°`, `NaN`) and updates `ringRadiusCm` monotonically (`6.40 < 8.00 < 9.61`).

### 2.4 `tests/core/TelemetryAndFixtures.test.ts` (3 Tests — Ring Buffer, Fixtures & Micro-Benchmark)
22. **`TelemetryRingBuffer` 256-Slot Wrap-Around:** Recording `300` frames wraps cleanly at `256` slots with monotonic `seq`, accurate `getLastSnapshot()`, and fixed backing length (`256`).
23. **`CourseFixtures` Integrity & Continuous Cart Motion:** All `CANONICAL_CORRIDOR_OBSTACLES` (`E-09`) lie inside `800 × 220 cm` `-Z` bounds (`Y ∈ [0, 220]`), and `sampleCartXMinCm(t)` is finite and continuous across `t ∈ [0, 10 s]`.
24. **CPU Latency & Zero-Churn Micro-Benchmark:** `1,000` consecutive `PeliPrismEngine.step()` ticks with `5` obstacles complete in **`< 200 ms` total (`< 0.20 ms/frame` mean)**.

---

## 3. Layer B — 6 Strictly Awaited LEAF Scenarios (`Assets/Tests/PeliPrismLeafTests.ts`)

Every LEAF scenario in `Assets/Tests/PeliPrismLeafTests.ts` (`Leaf.lspkg`) maps **1-to-1** to the six approved Done Criteria in [`devpost/design-brief.md`](../../devpost/design-brief.md):

| Done Criterion | LEAF Scenario Class | Scene / Interactor Action (Strictly `await`ed) | Key `expect()` Assertions |
| :---: | :--- | :--- | :--- |
| **DC-1** | `Scenario1_ClearCorridorShowsZeroPixels` | Moves camera along `-Z` at `75 cm/s` down corridor center (`X = 0`, walls at `±110 cm`); awaits `15` frames | `expect(frame.state).toBe("CLEAR_PATH")`, `expect(frame.activeArcCount).toBe(0)`, `expect(frame.ringOpacity).toBe(0)` |
| **DC-2** | `Scenario2_AjarCabinetTriggers10OClockAmberArc` | Moves camera toward `cabinet_01` (`TTC ≈ 2.1 s`, `θ_ecc ≈ 19°`); awaits settle | `expect(frame.state).toBe("PERIPHERAL_CUE")`, `expect(arc.urgency).toBe("CAUTION")`, `expect(arc.clockDeg)` in `[290, 310]`, `expect(arc.doublePulse).toBe(false)` |
| **DC-3** | `Scenario3_GazeSaccadeAcquiresAndDismissesArc` | Rotates camera onto `cabinet_01` (`θ_ecc = 2.5° <= 5.0°`); awaits `0.20 s` | `expect(frame.state).toBe("HAZARD_ACQUIRED")`, `expect(renderer.isArcVisible("cabinet_01")).toBe(false)`, `expect(frame.acquiredContourCount).toBeGreaterThanOrEqual(1)`, `expect(engine.isAcknowledged("cabinet_01")).toBe(true)` |
| **DC-4** | `Scenario4_CrossTrafficCartTriggersUrgentStopCue` | Sets deterministic `cart_01` time to enter at `3 o'clock` (`TTC ≈ 1.2 s`); awaits settle | `expect(arc.urgency).toBe("URGENT")`, `expect(arc.doublePulse).toBe(true)`, `expect(arc.clockDeg)` in `[75, 105]`, `expect(arc.audioPan).toBeGreaterThan(0.5)`, `expect(audioSink.lastCueType).toBe("URGENT")` |
| **DC-5** | `Scenario5_TunnelDiameterToggleAndMaskStandIn` | `await interactor.trigger(tunnelSizeBtn)` ×2; `await interactor.trigger(maskToggleBtn)` | `expect(frame.ringRadiusCm).toBeCloseTo(9.61, 1)` then `6.40 ± 0.05`; `expect(maskOverlay.isEnabled()).toBe(true)` |
| **DC-6** | `Scenario6_TrackingLossTriggersFailSafePauseGlyph` | Injects `orchestrator.setSimulatedTrackingValid(false)`; awaits `3` frames; restores `true`; awaits `5` frames | During fault: `state === "TRACKING_PAUSED"`, `activeArcCount === 0`, `renderer.isPauseGlyphVisible() === true`, `audioSink.lastCueType === "TRACKING_PAUSED"`; after restore: `state === "CLEAR_PATH"` |

---

## 4. Un-Awaited Promise Guard & Mandatory Red-Green Mutation Check (`R-08`)

In `Leaf.lspkg`, omitting `await` before `interactor.trigger(...)`, `interactor.drag(...)`, or `waitFrames(...)` silently exits the scenario as a **false green** before the interaction executes (`R-08`). We prevent this with **three layers of defense**:

1. **ESLint Static Gate (`eslint.config.mjs`):** `@typescript-eslint/no-floating-promises: "error"` and `@typescript-eslint/await-thenable: "error"` fail compilation immediately on any un-awaited Promise.
2. **CI Guard 2 (`.github/workflows/ci.yml`):** Automated Node verifier inspects every `.ts` file under `Assets/Tests/` and fails CI if any `interactor.(trigger|drag|hover|pinch|tap|wait)(...)` call lacks a preceding `await` or `return`.
3. **Mandatory Red-Green Mutation Protocol (Phase 4 & Pre-Release):** Before tagging `v0.9-rc1` or `v1.0.0`, deliberately introduce a temporary mutation, run LEAF in Lens Studio `5.23.2`, confirm **RED failure**, then revert and confirm **6/6 GREEN**:

| Mutation Target | Temporary Break | Expected RED Failure |
| :--- | :--- | :--- |
| `PeliPrismConfig.ts` | Set `TTC_CAUTION_SEC = 0.01` | `Scenario2_AjarCabinetTriggers10OClockAmberArc` **FAILS** |
| `PeliPrismEngine.ts` | Comment out `!pose.trackingValid` guard | `Scenario6_TrackingLossTriggersFailSafePauseGlyph` **FAILS** |
| `SikControlPillAdapter.ts` | Disconnect `TunnelSizeButton` callback | `Scenario5_TunnelDiameterToggleAndMaskStandIn` **FAILS** |

---

## 5. Test Data Policy (100% Synthetic, Zero Real PHI)

- **Zero Patient Data in Repo or Tests:** All Vitest and LEAF tests run exclusively against synthetic geometric coordinates in `Assets/Scripts/Core/CourseFixtures.ts` (`E-09`: `cabinet_01`, `stool_01`, `doorway_left/right`, `cart_01`) and synthetic `HeadPose` vectors (`E-01`).
- **v1 Companion Tests (Post-Hackathon):** Use synthetic pseudonymized UUIDs (`sub_test_0001`), never real patient names, ABHA numbers, phone numbers, or clinical retinal scans.

---

## 6. CI Gates & Coverage Thresholds

| CI Check | Command | Required Threshold |
| :--- | :--- | :--- |
| **Core Isolation Guard (`ADR-0002`)** | `grep` forbidden Lens Studio globals in `Assets/Scripts/Core/` | `0` matches |
| **LEAF Floating-Promise Guard (`R-08`)** | CI Guard 2 + `npm run lint` | `0` errors |
| **Strict TypeScript** | `npx tsc --noEmit` | `0` errors |
| **Vitest Core Suite** | `npx vitest run --coverage` | **24/24 passed**, `>= 95%` line & branch coverage on `Assets/Scripts/Core/` |
| **Security & OpenAPI (`security.yml`)** | `npm audit --audit-level=high`, Gitleaks, CodeQL, Redocly lint | `0` high/critical CVEs, `0` leaked secrets, valid OpenAPI `3.1.0` |
| **Spatial LEAF Proof (Manual PR Gate)** | Run `PeliPrismLeafTests.ts` inside Lens Studio `5.23.2` Logger | **6/6 passed**, `0` console warnings/errors |

---

## 7. Manual Lens Studio Preview Demo Test Script (Live Review & `<3:00` Video QA)

Run this exact 8-step script before the **Dec 3 Live Review** and before recording the **YouTube `<3:00` Demo**:

1. **Pre-Flight Check:** Open `PeliPrismAR.esproj` in **Lens Studio `5.23.2`** → Enable **Interactive Preview** (`37° × 32°` SPECS aspect) + **Additive Display Mode ON** → Confirm Logger shows `0` errors.
2. **Hook Setup (`Tunnel Mask ON`):** Pinch/click `TunnelMaskButton` on the `-11.5°` SIK Control Pill → Confirm dark peripheral vignette opens to `10°` (`R_bio = 9.62 cm`) showing only the distant far-counter mug.
3. **Zero-Pixel `CLEAR_PATH` (`DC-1`):** Press `W` to walk down `-Z` hallway center (`X = 0`) → Verify **`0` glowing cue pixels** appear along the parallel walls (`|X| = 110 cm`).
4. **Overhang Save (`DC-2` + `DC-3`):** Continue walking toward `cabinet_01` (`Y = 158 cm, X = -38 cm`) → Confirm warm Amber (`#FFB800`) `30°` crescent fades in smoothly (`100 ms`) at **`10 o'clock`** + left-ear `440 Hz` wood-tap → Right-drag look left at `cabinet_01` → Confirm crescent disappears (`0.15 s`), **`1:1` Electric Cyan (`#00F0FF`) wireframe** wraps the cabinet for `1.0 s`, and does not re-trigger as you step past.
5. **Mid-Shin & Doorway Traversal:** Continue past `stool_01` (`5 o'clock` cue) and narrow `78 cm` `doorway_left/right` (silent when centered; `9h`/`3h` cue if drifting `|X| > 10 cm`).
6. **Cross-Traffic Urgent Stop (`DC-4`):** Approach `Z = -560 cm` as `cart_01` enters from `3 o'clock` (`v = 65 cm/s`) → Confirm Coral+Cyan (`#FF5252 + #00F0FF`) **double concentric chevron** pulses calmly at **`1.8 Hz`** + right-ear `880 → 1046 Hz` double-tap.
7. **SIK Control Pill Cycling (`DC-5`):** Pinch/click `TunnelMaskButton` (`Mask OFF` reveals full `37° × 32°` room) → Pinch/click `TunnelSizeButton` twice (`10° → 12° → 8°`) → Confirm calibration ring scales cleanly (`8.00 → 9.61 → 6.40 cm`) and pill stays comfortable at `-11.5°` with zero bottom-FOV clipping.
8. **Fail-Safe Honesty (`DC-6`):** Trigger simulated tracking loss (`setSimulatedTrackingValid(false)` / debug hotkey) → Confirm immediate **`12 o'clock` Slate-Amber (`#D9A05B`) broken-ring glyph** + descending `330 → 220 Hz` chime and `0` stale hazard arcs → Restore tracking and confirm clean recovery to `CLEAR_PATH`.
