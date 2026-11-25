# ADR-0001: Deterministic Kinematic Core (`M-01`) Over VLM/LLM-in-the-Loop for Mobility Cues
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Accepted · Last updated: 2026-11-25
> Related: [Project Brief](../../00-overview/PROJECT_BRIEF.md) · [Architecture](../ARCHITECTURE.md) · [Tech Stack](../TECH_STACK.md) · [Integrations](../INTEGRATIONS.md)

---

- **Status:** Accepted
- **Date:** 2026-11-25
- **Deciders:** Clinical & Systems Lead (Senior Ophthalmologist + Principal Spatial Systems Architect)
- **Linked Risks & Features:** `M-01`, `M-02`, `M-03`, `F-01`, `F-02`, `F-03`, `F-11`, `R-04`, `R-05`, `R-09`

---

## Context and Problem Statement

At a normal indoor walking speed of `75 cm/s`, a Retinitis Pigmentosa (RP) or advanced POAG patient covers **`1.5–3.0 meters` during a single `2–4 s` cloud VLM/LLM round-trip**—long enough to strike an ajar overhead cabinet (`cabinet_01`) or crossing cart (`cart_01`) before an alert ever arrives. Furthermore, generative vision-language models exhibit non-deterministic latency, stochastic hallucinations (missed obstacles or phantom alarms), network dependency, and cloud video upload privacy violations (`preview-limits.md` bystander red line).

We must decide what computational engine drives real-time peripheral hazard detection, Time-to-Collision (`TTC`) gating, retinal projection, and gaze-acquisition auto-dismissal.

## Decision Drivers

- **Clinical Safety & Stopping Time:** Alerts must fire within `< 20 ms` motion-to-photon (core solver `< 0.20 ms/frame`) at `TTC < 2.50 s` or proximity `< 65 cm`.
- **Zero Hallucination & Determinism:** Identical `(HeadPose, ObstacleSnapshot[])` inputs must produce bit-identical `EngineFrame` outputs for IEC 62304 Class B traceability and ISO 14971 hazard control.
- **Offline & Zero-Cost Reliability:** Must operate 100% offline on `SPECS 27` (`₹0/call`, zero Wi-Fi/cellular dependency).
- **Privacy & Regulatory Clarity:** Must process abstract 3D geometry only—never streaming bystander RGB video to third-party inference servers.

## Considered Options

1. **Pure Deterministic Kinematic Core (`M-01`: `PeliPrismEngine`) for 100% of mobility cues**, reserving Gemini Live (`M-02`) + `/specs-asr` (`M-03`) strictly for optional v1 stationary-only (`v_head < 10 cm/s`) voice sign reading (`F-11`).
2. **Cloud VLM / Multimodal LLM-in-the-Loop** (continuous camera streaming to Gemini Live / GPT-4o Realtime to describe peripheral obstacles).
3. **Hybrid Neural Detector + Kinematic Tracker (SnapML + TTC)** in MVP.

## Decision Outcome

Chosen option: **Option 1 — Pure Deterministic Kinematic Core (`M-01`)**, because real-time collision avoidance is a rigid-body geometry problem, not a generative language problem.

### Positive Consequences

- **`< 0.20 ms/frame`** execution with **`0` per-frame heap allocations** and **`0%` hallucination rate**.
- **100% offline-first** with **`₹0/month`** operational cost in MVP and zero bystander camera recording.
- **Mathematically auditable** Minkowski swept-AABB TTC, parallel-wall suppression (`|X| > 45 cm`), and `PROXIMITY_FLOOR_CM = 65 cm` lean-in protection verified by `24` deterministic Vitest tests.

### Negative Consequences / Trade-Offs

- MVP does not announce semantic labels (e.g., "wooden cabinet" vs. "rolling cart")—cues communicate *azimuth*, *urgency*, and *1:1 spatial edge wireframe*. This is clinically preferable during motion (lower cognitive load) and cleanly complemented by opt-in stationary voice readout (`F-11`) in v1.

## Pros and Cons of the Options

### Option 1 — Pure Deterministic Kinematic Core (`M-01`)
- **Good:** Sub-millisecond latency, 100% deterministic, zero network/API cost, trivial to verify under IEC 62304, zero bystander PII.
- **Bad:** Geometry-only cues in MVP (no semantic object naming while walking).

### Option 2 — Cloud VLM / LLM-in-the-Loop
- **Good:** Rich semantic descriptions of arbitrary objects.
- **Bad:** `2–4 s` round-trip latency (unsafe at `75 cm/s`), hallucination risk, offline failure, ongoing token cost, and violates `preview-limits.md` always-on bystander capture disqualifier.

### Option 3 — Hybrid SnapML + Kinematic Tracker in MVP
- **Good:** Local semantic classes without cloud latency.
- **Bad:** Cannot run live camera CV in Lens Studio Preview (`preview-limits.md`), adds model weight/thermal draw, and risks false negatives on out-of-distribution domestic obstacles (e.g., open cabinet doors).

## Verification & Enforcement

- `Assets/Scripts/Core/PeliPrismEngine.ts` has zero network, async, or ML imports (enforced by ESLint `no-restricted-imports`).
- `tests/core/` executes 24 deterministic kinematic & micro-benchmark assertions verifying `< 0.20 ms/frame` and bit-exact outputs.
- Any v1 `F-11` integration (`M-02`/`M-03`) is physically gated on `len3(pose.vel) < 10 cm/s` and isolated outside `Assets/Scripts/Core/`.
