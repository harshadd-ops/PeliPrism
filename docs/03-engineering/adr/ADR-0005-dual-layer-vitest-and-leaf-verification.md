# ADR-0005: Dual-Layer Verification (`24` Vitest + `6` Awaited LEAF Scenarios) Over Manual QA
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Accepted · Last updated: 2026-11-25
> Related: [Project Brief](../../00-overview/PROJECT_BRIEF.md) · [Architecture](../ARCHITECTURE.md) · [Tech Stack](../TECH_STACK.md) · [ADR-0002](./ADR-0002-hexagonal-dry-ports-separation.md)

---

- **Status:** Accepted
- **Date:** 2026-11-25
- **Deciders:** Principal Spatial Systems Architect
- **Linked Risks & Features:** `F-08`, `R-08`, `R-10`

---

## Context and Problem Statement

Because Devpost hackathon judges (`P-04`) evaluate submissions without physical `SPECS 27` hardware—relying on the `<3:00` YouTube Preview video, repository code quality, and automated test evidence—and because PeliPrism AR targets safety-critical low-vision mobility (IEC 62304 Class B path), manual WASD walkthroughs alone are insufficient. Moreover, two specific testing pitfalls are common in Lens Studio projects:
1. **Slow feedback loops:** Running every kinematic boundary test inside the Lens Studio GUI takes minutes and discourages exhaustive edge-case coverage.
2. **False-green LEAF tests (`R-08`):** Forgetting `await` on `interactor.trigger(...)` or `interactor.drag(...)` in `Leaf.lspkg` causes scenarios to report `PASSED` before the interaction actually executes.

## Decision Drivers

- **Exhaustive Math Coverage:** Optical radii (`6.40/8.00/9.61 cm`), Minkowski swept-AABB TTC, parallel-wall suppression, `65 cm` lean-in floor, dynamic re-arm, and `NaN` pose injection must be tested in `< 300 ms` on every edit.
- **End-to-End Spatial Proof:** SIK `PinchButton` interactions (`TunnelSizeButton`, `TunnelMaskButton`), 1:1 cm Stand-In traversal, gaze acquisition, and `TRACKING_PAUSED` rendering must be proven inside Lens Studio `5.23.2` Preview via `Leaf.lspkg`.
- **Zero False-Green Confidence:** Un-awaited promises must be caught at lint time and verified via red-green mutation checks.

## Considered Options

1. **Dual-Layer Verification (`24` Vitest core unit/property tests in `tests/core/` + `6` strictly awaited LEAF scenarios in `Assets/Tests/PeliPrismLeafTests.ts`)** backed by ESLint `@typescript-eslint/no-floating-promises`.
2. **LEAF-only testing inside Lens Studio.**
3. **Vitest-only testing + manual Preview QA.**

## Decision Outcome

Chosen option: **Option 1 — Dual-Layer Vitest (`24`) + Awaited LEAF (`6`) Verification**, because Vitest exhaustively proves mathematical/safety invariants in `< 300 ms` while LEAF proves real Lens Studio scene transforms, SIK colliders, and additive rendering end-to-end.

### Positive Consequences

- **24 Vitest tests (`tests/core/`, Node `26.13.1` + Vitest `5.1.2`):** Cover optical geometry, `-Z` retinal projection, parallel-wall suppression, `65 cm` zero-velocity lean-in, `MAX_VISIBLE_ARCS = 3` sorting, static latch vs. dynamic re-arm (`>15°` / decreasing TTC), `TRACKING_PAUSED` on `NaN`/dropout, `TelemetryRingBuffer` wrap-around, and `< 0.20 ms` CPU budget.
- **6 LEAF scenarios (`Assets/Tests/PeliPrismLeafTests.ts`):** Map 1-to-1 to `devpost/design-brief.md` Done Criteria:
  1. `CLEAR_PATH` parallel-wall traversal (`0` pixels, `ringOpacity === 0`).
  2. Overhead `cabinet_01` peripheral cue (`PERIPHERAL_CUE` at `10 o'clock`, `300° ± 10°`, `CAUTION`).
  3. Gaze saccade onto `cabinet_01` (`θ_ecc <= 5.0°`) dismissing the inner arc (`0.15 s`), locking `1:1` cyan wireframe (`1.0 s`), and latching static ack (`HAZARD_ACQUIRED`).
  4. Dynamic `cart_01` cross-corridor urgent stop (`3 o'clock`, `TTC < 1.5 s`, double-pulse + right-ear chime, dynamic re-arm on `> 15°` bearing shift).
  5. SIK Control Pill `PinchButton` cycling (`TunnelSizeButton`: `10° -> 12° -> 8°` updating `R_ring` to `9.61` / `6.40 cm`; `TunnelMaskButton`: `ON / OFF`).
  6. `TRACKING_PAUSED` fail-safe injection (`12h` Slate-Amber glyph + `0` hazard arcs + clean recovery).
- **CI + Local Split:** GitHub Actions runs ESLint + `tsc --noEmit` + `24` Vitest tests on every commit; LEAF runs inside Lens Studio `5.23.2` Logger before every milestone and demo recording.

### Negative Consequences / Trade-Offs

- LEAF cannot run headlessly in standard Linux GitHub Actions runners (requires Lens Studio GUI); mitigated by keeping `100%` of math in Vitest CI and capturing verifiable LEAF `6/6 PASSED` Logger proof in the repository and YouTube demo.

## Pros and Cons of the Options

### Option 1 — Dual-Layer Vitest + Awaited LEAF
- **Good:** Fast CI math proof + authentic Lens Studio spatial/SIK proof + zero false-green skips.
- **Bad:** Requires maintaining two test locations (`tests/core/` and `Assets/Tests/`).

### Option 2 — LEAF-Only Testing
- **Good:** Single test tool.
- **Bad:** Cannot run in CI; slow iteration; awkward for boundary math/property fuzzing (`NaN`, `Infinity`, sub-millisecond timing).

### Option 3 — Vitest-Only + Manual Preview QA
- **Good:** Fast CI.
- **Bad:** Leaves SIK collider placement, Lens Studio `-Z` camera wiring, and scene wiring unverified; weaker Devpost Technical Implementation proof.

## Verification & Enforcement

- ESLint `9.x` Flat Config enables `@typescript-eslint/no-floating-promises: "error"` across `Assets/Tests/` and `Assets/Scripts/`.
- Before release, a mandatory **red-green mutation check** temporarily breaks one assertion per LEAF scenario to confirm each test actually fails when the behavior regresses.
