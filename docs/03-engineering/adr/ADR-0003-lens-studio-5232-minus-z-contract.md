# ADR-0003: Lens Studio `5.23.2` Hard Pin & Native `-Z` Forward Basis-Agnostic Coordinate Contract
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Accepted · Last updated: 2026-11-25
> Related: [Project Brief](../../00-overview/PROJECT_BRIEF.md) · [Architecture](../ARCHITECTURE.md) · [Tech Stack](../TECH_STACK.md) · [Integrations](../INTEGRATIONS.md)

---

- **Status:** Accepted
- **Date:** 2026-11-25
- **Deciders:** Principal Spatial Systems Architect
- **Linked Risks & Features:** `API-01`, `F-01`, `F-02`, `F-06`, `F-07`, `R-07`

---

## Context and Problem Statement

Two critical platform hazards threaten reliability and spatial correctness on Snap SPECS:
1. **IDE Toolchain Blocker (`R-07`):** Lens Studio `5.24.0` and `5.24.1` contain a confirmed SPECS developer portal login defect that blocks Snap CLAD (`ls-clad`) readiness checks (`https://ar.snap.com/download/v5-23-2`).
2. **Coordinate Sign-Flip Hazard:** Lens Studio uses a right-handed centimeter system (`1.0 unit = 1.0 cm`) where `+X` is Right, `+Y` is Up, and **`-Z` is the camera's viewing forward direction**—meaning `cameraTransform.back` points *forward* along the wearer's line of sight while `cameraTransform.forward` points *behind* the wearer (`+Z`). A naive assumption of `+Z` forward mirrors left/right audio pans (`3 o'clock` ↔ `9 o'clock`) and projects cues behind the wearer's head—a severe clinical safety hazard.

## Decision Drivers

- **Unblocked Hackathon Toolchain:** CLAD, Lens Studio MCP, SIK, and `Leaf.lspkg` must pass readiness checks deterministically before the Dec 3 Live Review and Dec 7 cutoff.
- **Zero Azimuth Mirroring:** An obstacle at the wearer's right (`+X` when facing `-Z`) must always project to **`90°` (`3 o'clock`)** with `audioPan > 0` (right temple speaker).
- **Engine Portability:** `Assets/Scripts/Core/` must remain basis-agnostic so mathematical correctness does not hardcode `-Z` vs. `+Z`.

## Considered Options

1. **Hard-pin Lens Studio `5.23.2` + explicit orthonormal `HeadPose(pos, vel, forward, up, right)` contract** where `LensCameraPoseProvider` extracts `forward = cameraTransform.back` (`-Z` at identity).
2. **Use latest Lens Studio `5.24.x`** and attempt workarounds for portal login.
3. **Hardcode `-Z` axis assumptions directly inside `Assets/Scripts/Core/MathPrimitives.ts`** instead of passing explicit basis vectors.

## Decision Outcome

Chosen option: **Option 1 — Hard-pin Lens Studio `5.23.2` + Basis-Agnostic `HeadPose` Contract**, because it eliminates both the `5.24.x` CLAD blocker and any future coordinate-handedness confusion.

### Positive Consequences

- **Zero CLAD portal stalls:** Missing Package ID in `5.23.2` is expected and non-blocking, allowing full MCP scene construction and LEAF execution.
- **Unambiguous spatial math:** `projectPointToHeadRetina()` uses dot products `(u·right, u·up, u·forward)` exclusively; `TunnelCourseStandIn` extends along `-Z` (`0` to `-800 cm`) matching Lens Studio Preview's native `WASD` camera walk direction.
- **Exact SIK Control Pill placement:** `Z = 90 cm` ahead along `-Z`, pitched `-11.5°` (`Y_local = -18.3 cm`), sits cleanly `2.6°` above the `-16°` FOV bottom edge and `4.6°` below the `10°` Horizon Ring.

### Negative Consequences / Trade-Offs

- Developers must download `5.23.2` explicitly rather than auto-updating Lens Studio during the hackathon window; documented prominently in `ENVIRONMENT_SETUP.md` and `TECH_STACK.md`.

## Pros and Cons of the Options

### Option 1 — Pin `5.23.2` + Explicit Basis `HeadPose`
- **Good:** Verified working with CLAD/MCP/LEAF; basis-agnostic `Core/` prevents sign-flip bugs; unit tests verify both `-Z` identity and arbitrary rotated yaw/pitch poses.
- **Bad:** Requires manual installer pin (`v5-23-2`).

### Option 2 — Lens Studio `5.24.x`
- **Good:** Newer editor release.
- **Bad:** Blocks CLAD readiness on SPECS portal login (`R-07`), jeopardizing Dec 3 / Dec 7 milestones.

### Option 3 — Hardcode `-Z` inside `Core/`
- **Good:** Slightly fewer fields in `HeadPose`.
- **Bad:** Breaks arbitrary head rotation math unless quaternions/matrices are pulled into `Core/`, violating Ponytail `full` simplicity.

## Verification & Enforcement

- `tests/core/` includes explicit coordinate-parity tests verifying that an obstacle at `(+X, 0, -Z)` with `forward = (0, 0, -1), right = (1, 0, 0), up = (0, 1, 0)` projects to `clockDeg = 90°` (`3 o'clock`) and `audioPan > 0`, and that `(-X, 0, -Z)` projects to `270°` (`9 o'clock`) and `audioPan < 0`.
- `LensCameraPoseProvider.ts` documents and uses `cameraTransform.back` as `HeadPose.forward`.
