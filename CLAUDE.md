# CLAUDE.md — AI Coding Agent Instructions (PeliPrism AR)
> Project: PeliPrism AR · Stack: Lens Studio 5.23.2 + Snap CLAD (`ls-clad`) + TypeScript 5.8 + SIK + LEAF + Vitest 5.1.2
> Engineering Mode: **Ponytail `full`** (smallest complete change, zero bloat, zero duplicated functions) + **Clinical Safety-First (IEC 62304 Class B / ISO 14971)**

---

## 1. Project Summary

**PeliPrism AR** is a head-tracked, 100% deterministic peripheral field-expander for **Snap `SPECS 27`** see-through additive waveguide glasses built for patients with **Retinitis Pigmentosa (RP)** and **advanced open-angle Glaucoma (POAG)** (`6°–15°` central tunnel vision). It projects closing off-axis collision hazards (`TTC < 2.5 s` or static proximity `< 65 cm`) from `r_tunnel < θ_ecc <= 45°` onto a `30°` luminous crescent inside the wearer's remaining tunnel at `Z = 110 cm` (`RING_INSET_RATIO = 0.832`), keeping `>85%` of clear walking `100%` blank (`0` pixels) and failing safely to **`State 3: TRACKING_PAUSED`** on any tracking or depth fault.

**Single Source of Truth:** Read [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) and [`docs/00-overview/IMPLEMENTATION_PLAN.md`](./docs/00-overview/IMPLEMENTATION_PLAN.md) before writing code.

---

## 2. Core Commands

```bash
# Install dev dependencies (Node 26.13.1 LTS)
npm install

# Run all 24 pure-TypeScript deterministic core & SO(3) property tests (<300 ms)
npx vitest run

# Watch mode during Phase 1 Core development
npx vitest

# Typecheck (strict mode)
npx tsc --noEmit

# Lint + enforce @typescript-eslint/no-floating-promises (LEAF guard)
npm run lint

# Verify zero Lens Studio imports in Core/ (must return 0 matches)
rg -n "LensStudio|@component|@input|SceneObject|RenderMeshVisual|AudioComponent|WorldQueryModule" Assets/Scripts/Core/

# Verify zero un-awaited LEAF async calls in Assets/Tests/ (must return 0 matches)
rg -n -P "(?<!await\s+)(interactor\.(trigger|drag|hover)|nextFrame|sleep)\s*\(" Assets/Tests/
```

---

## 3. Architecture in 10 Lines

1. **Strict Hexagonal Dependency Rule:** `StandIn/` and `Adapters/` depend on `Ports/` and `Core/`; `Ports/` depends only on `Core/`; **`Core/` depends on NOTHING** (`0` Lens Studio globals).
2. **`Assets/Scripts/Core/` (6 files):** `MathPrimitives.ts`, `PeliPrismConfig.ts`, `GazeAckLatch.ts`, `TelemetryBuffer.ts`, `PeliPrismEngine.ts`, `CourseFixtures.ts`.
3. **`Assets/Scripts/Ports/PeliPrismPorts.ts`:** All 4 thin interfaces (`IPoseProvider`, `IHazardSource`, `IRingRenderer`, `IAudioCueSink`) in ONE file.
4. **`Assets/Scripts/Adapters/`:** `StandInHazardSource.ts`, `WorldQueryHazardSource.ts`, `HorizonRingRenderer.ts`, `SpatialAudioCueAdapter.ts`, `SikControlPillAdapter.ts`, `PeliPrismOrchestrator.ts`.
5. **`Assets/Scripts/StandIn/`:** `TunnelCourseStandIn.ts` (`800×220 cm`, native Lens Studio `-Z` forward) & `TunnelMaskOverlay.ts`.
6. **Coordinate Contract (`ADR-0003`):** Lens Studio `Camera` looks down **`-Z`** (`forward = cameraTransform.back`, `right = cameraTransform.right`, `up = cameraTransform.up`). `Core/` is basis-agnostic.
7. **4-State Machine:** `CLEAR_PATH` (`0` px) · `PERIPHERAL_CUE` (`CAUTION` amber / `URGENT` coral-cyan `<= 1.8 Hz`) · `HAZARD_ACQUIRED` (`0.15 s` arc dismiss + `1.0 s` 1:1 `#00F0FF` contour + static latch / dynamic re-arm) · `TRACKING_PAUSED` (`12h` `#D9A05B` broken ring + `330->220 Hz` chime).
8. **Zero Hot-Path Allocations:** Pre-allocate `HeadPose`, `ObstacleSnapshot[]`, `ActiveArc[3]`, `AcquiredContour[4]`, `EngineFrame`, and `256`-slot `TelemetryRingBuffer` once at startup.
9. **Dual-Layer Verification:** `tests/core/` (24 Vitest tests, **strictly outside `Assets/`** so Lens Studio never compiles Vitest) + `Assets/Tests/PeliPrismLeafTests.ts` (6 strictly awaited LEAF scenarios).
10. **Zero Cloud / Zero LLM in Safety Loop:** `M-01` (`PeliPrismEngine`) runs 100% locally in `< 0.20 ms/frame`.

---

## 4. Mandatory Ponytail `full` + DRY Rules

- **DRY Canonical Function Registry (NEVER duplicate these):**
  - Trig/angle/vector/AABB/TTC/projection -> **ONLY** in `Assets/Scripts/Core/MathPrimitives.ts` (`degToRad`, `radToDeg`, `wrap360`, `angularDiffDeg`, `clamp`, `isFiniteVec3`, `dot3`, `sub3`, `len3`, `closestPointOnAabb`, `computeBiologicalTunnelRadiusCm`, `computeHorizonRingRadiusCm`, `computeSweptAabbTtcSec`, `projectPointToHeadRetina`).
  - Constants/colors/presets/luminance caps -> **ONLY** in `Assets/Scripts/Core/PeliPrismConfig.ts`.
  - Obstacle dimensions & `cart_01` curve -> **ONLY** in `Assets/Scripts/Core/CourseFixtures.ts`.
- **Smallest Complete Change:** Do NOT add extra abstractions (`ILoggerPort`, `IClockPort`, `IEventBus`, DI containers, or speculative v1 features) during MVP.
- **Debt Tagging:** Every intentional shortcut MUST carry `// shortcut: <limit>, <when to upgrade>`.
- **Single-Line Why Comments:** Comment only clinical or optical *why* (e.g., `// Hard <= 2.0 Hz WCAG 2.2 SC 2.3.1 seizure ceiling`), never narrate obvious code.
- **Check Before Finishing:** Every non-trivial change must leave/update its Vitest or LEAF assertion and pass `npx vitest run` + `npx tsc --noEmit`.

---

## 5. Clinical & Optical Hard Invariants (NEVER Violate)

| Constant / Rule | Locked Value | Why (Clinical Safety) |
| :--- | :--- | :--- |
| **`Z_focal`** | **`110 cm`** | Matches `SPECS 27` `~1.0 m` optical focal plane (zero VAC). |
| **`RING_INSET_RATIO`** | **`0.832`** (`R = 6.40 / 8.00 / 9.61 cm` for `8° / 10° / 12°`) | `0.67°–1.01°` inward margin onto healthy perimacular retina; never place cues on dead scotoma border. |
| **`FOVEA_EXCLUSION_DEG`** | **`2.8°`** (`R >= 5.38 cm` at `110 cm`) | Zero pixels inside central reading fovea during walking. |
| **Crescent Dimensions** | **`30°` sector × `0.45 cm` (`0.23°`) stroke** | Clearly visible at `20/200` acuity while occluding `< 3.5%` of tunnel. |
| **Max Pulse Frequency** | **`1.8 Hz`** (hard cap **`<= 2.0 Hz`**) | WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 photosensitive seizure ceiling. |
| **Fade-In Ramp** | **`100 ms`** ease-out | Prevents RP photoreceptor cone bleaching / glare shock. |
| **SIK Control Pill** | **`Z = 90 cm`, `-11.5°` pitch**, `2× 5.5 cm` (`3.5°`) buttons (`10°->12°->8°` & `Mask ON/OFF`) | `2.6°` margin above `-16°` FOV floor & `4.6°` below `10°` ring; tremor-forgiving target. |
| **Fail-Safe Watchdog** | `!trackingValid`, `dt <= 0`, `NaN`/`Inf`, or depth stall `> 500 ms` -> **`State 3: TRACKING_PAUSED`** | Eliminates lethal silent false negative when `CLEAR_PATH` draws `0` pixels; exits after `3` consecutive valid frames. |
| **Proximity Floor** | **`d_surface < 65 cm`** inside `45 cm` body cylinder -> `URGENT` | Eliminates zero-velocity (`v ≈ 0` -> `TTC = ∞`) lean-in blind spot. |
| **Dynamic Re-Arming** | `\|v_obs\| >= 10 cm/s` re-arms immediately on TTC drop or `> 15°` bearing shift | Prevents stale acknowledge latch on moving carts/cross-traffic. |

---

## 6. Do / Don't List

- **DO** run `npx vitest run` after every edit to `Assets/Scripts/Core/`.
- **DO** `await` every `interactor.trigger()`, `drag()`, `hover()`, `nextFrame()`, and `sleep()` in `Assets/Tests/PeliPrismLeafTests.ts`, and verify with a red-green mutation check.
- **DO** pin Lens Studio strictly to **`5.23.2`** and manually pre-import `SpectaclesInteractionKit` + `Leaf.lspkg` (`"Trust and Load"`) before running CLAD.
- **DO** use additive-safe bright colors (`#FFB800`, `#FF5252`, `#00F0FF`, `#D9A05B`) on pure `#000000` transparent void, always dual-coded by shape + stereo audio.
- **DON'T** put any Vitest files inside `Assets/` (keep them in `tests/core/`).
- **DON'T** allocate objects, arrays, closures, or `new vec3()` inside `UpdateEvent` or `PeliPrismEngine.step()`.
- **DON'T** claim PeliPrism replaces a white cane/guide dog, cite `21 CFR 886.5916` (contact lenses), or cite 21st Century Cures Act § 3060 CDS exemption.
- **DON'T** capture, record, store, or transmit bystander camera frames or PII.

---

## 7. Security, Privacy & Evals

- **Zero Secrets:** Never commit `.env`, API keys, or clinic credentials. MVP requires **zero** network keys.
- **Zero PHI in MVP:** All 6DoF poses and AABBs live strictly in ephemeral RAM and are overwritten every frame. Never log patient identifiers.
- **Running Evals:**
  - Core unit + `500`-seed SO(3) rotation invariance suite: `npx vitest run`
  - Spatial E2E (`6/6` LEAF): Open `PeliPrismAR.esproj` in Lens Studio `5.23.2` -> run `Assets/Tests/LeafIndex.ts` -> confirm `[LEAF] 6/6 PeliPrism Scenarios PASSED`.

---

## 8. Key Docs

- [`MAP.md`](./MAP.md) · [`PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) · [`IMPLEMENTATION_PLAN.md`](./docs/00-overview/IMPLEMENTATION_PLAN.md)
- [`devpost/design-brief.md`](./devpost/design-brief.md) · [`ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) · [`CODING_STANDARDS.md`](./docs/03-engineering/CODING_STANDARDS.md)
- [`TESTING.md`](./docs/03-engineering/TESTING.md) · [`MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) · [`RUNBOOK.md`](./docs/05-ops/RUNBOOK.md)
