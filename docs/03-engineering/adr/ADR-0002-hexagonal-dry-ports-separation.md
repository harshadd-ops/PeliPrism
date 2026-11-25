# ADR-0002: Hexagonal `Core/` + Thin `Ports/` Separation (Zero Lens Studio Globals in `Core/`)
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Accepted · Last updated: 2026-11-25
> Related: [Project Brief](../../00-overview/PROJECT_BRIEF.md) · [Architecture](../ARCHITECTURE.md) · [API Spec](../API_SPEC.md) · [ADR-0005](./ADR-0005-dual-layer-vitest-and-leaf-verification.md)

---

- **Status:** Accepted
- **Date:** 2026-11-25
- **Deciders:** Principal Spatial Systems Architect
- **Linked Risks & Features:** `API-01`–`API-04`, `F-01`, `F-06`, `F-08`, `F-09`, `R-07`, `R-08`, `R-10`

---

## Context and Problem Statement

Lens Studio TypeScript scripts typically couple domain logic directly to `BaseScriptComponent`, `SceneObject`, `vec3`, `WorldQueryModule`, and `SpectaclesInteractionKit`. That coupling creates three critical failure modes for PeliPrism AR:
1. Math and state-machine logic cannot run in Node.js / Vitest outside Lens Studio without brittle engine mocks.
2. Swapping from the desktop Preview `TunnelCourseStandIn` (`F-06`) to physical `SPECS 27` `WorldQueryModule` (`F-09`) forces invasive rewrites of safety-critical code.
3. Duplicated optical formulas (`6.40 / 8.00 / 9.61 cm` radii, degree-to-radian conversions, obstacle coordinates) drift across renderers, Stand-In scripts, and tests.

## Decision Drivers

- **Hardware-to-Preview Parity:** Switching obstacle sources (`StandInHazardSource` ↔ `WorldQueryHazardSource`) must require zero changes to `PeliPrismEngine`.
- **Sub-Second Unit Testing:** All 24 core kinematic/optical/latch tests (`tests/core/`) must execute in `< 300 ms` in Node `26.13.1` + Vitest `5.1.2`.
- **Zero-Allocation Hot Path:** Caller-owned scratch structs (`outPose`, `outPool`) must avoid per-frame GC stalls on wearable hardware.
- **Strict DRY + Ponytail `full`:** Exactly one canonical owner for every constant, formula, and fixture (`DRY Canonical Function Registry`).

## Considered Options

1. **Strict Hexagonal Architecture (`Core/` + `Ports/` + `Adapters/` + `StandIn/`)** with zero Lens Studio imports in `Core/` and `tests/` outside `Assets/`.
2. **Monolithic Lens Studio `BaseScriptComponent` scripts** with inline math and LEAF-only testing.
3. **Separate npm workspace package (`packages/core`) compiled and copied into `Assets/`** via custom build step.

## Decision Outcome

Chosen option: **Option 1 — Strict Hexagonal Layout directly inside `Assets/Scripts/` (`Core/`, `Ports/`, `Adapters/`, `StandIn/`) with `tests/` outside `Assets/`**, because Lens Studio natively compiles `Assets/Scripts/Core/*.ts` while Vitest imports the exact same `.ts` source files with zero build-step duplication.

### Positive Consequences

- **Single source of truth:** Identical `.ts` files run in Vitest (`tests/core/`) and Lens Studio `5.23.2` / `SPECS 27`.
- **Clean `API-01`–`API-04` boundary:** `IPoseProvider`, `IHazardSource`, `IRingRenderer`, and `IAudioCueSink` decouple all platform APIs and enable trivial `StandIn` ↔ `WorldQuery` parity.
- **Zero bundler pollution:** Keeping `tests/core/` outside `Assets/` guarantees Lens Studio never tries to bundle Vitest or Node modules.

### Negative Consequences / Trade-Offs

- Adapters must copy `vec3` fields into plain `Core` `{ x, y, z }` scratch structs (`outPose`, `outPool`) rather than passing Lens Studio `vec3` instances directly. At `<= 16` obstacles per frame, this costs `< 0.005 ms` and buys complete engine independence.

## Pros and Cons of the Options

### Option 1 — Hexagonal `Assets/Scripts/{Core,Ports,Adapters,StandIn}` + External `tests/`
- **Good:** Zero build/copy pipeline, direct Vitest import, zero Lens Studio globals in `Core/`, zero-alloc caller buffers, full DRY enforcement.
- **Bad:** Requires thin conversion wrappers in `Adapters/` (`vec3` ↔ `Vec3`).

### Option 2 — Monolithic Lens Studio Scripts
- **Good:** Fewer files initially.
- **Bad:** Impossible to unit-test in Node/Vitest; tightly couples Preview Stand-In to engine math; guarantees constant drift.

### Option 3 — Separate `packages/core` Build-and-Copy Pipeline
- **Good:** Explicit npm package boundary.
- **Bad:** Violates Ponytail `full` (adds sync/watch scripts, stale build artifacts inside `Assets/`, breaks CLAD `script-author` direct edits).

## Verification & Enforcement

- ESLint `no-restricted-imports` & `no-restricted-globals` block `LensStudio`, `SpectaclesInteractionKit`, `vec3`, `SceneObject`, and `WorldQueryModule` inside `Assets/Scripts/Core/` and `Assets/Scripts/Ports/`.
- `tsconfig.json` compiles `Assets/Scripts/Core/` with `strict: true` and `lib: ["ES2022"]` (no DOM, no Lens Studio typings).
- `vitest run` verifies all 24 tests in `tests/core/` execute cleanly without any Lens Studio runtime present.
