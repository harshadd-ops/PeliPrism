# ADR-0000: Architecture Decision Record Template (MADR)
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Accepted · Last updated: 2026-11-25
> Related: [Project Brief](../../00-overview/PROJECT_BRIEF.md) · [Architecture](../ARCHITECTURE.md)

---

- **Status:** `[Proposed | Accepted | Deprecated | Superseded by ADR-xxxx]`
- **Date:** `YYYY-MM-DD`
- **Deciders:** `[Roles / Owners]`
- **Linked Risks & Features:** `[R-xx, F-xx, M-xx, API-xx]`

---

## Context and Problem Statement

Describe the architectural, clinical, or operational force that requires an explicit decision. Cite concrete numbers, constraints, and platform invariants from `docs/00-overview/PROJECT_BRIEF.md`.

## Decision Drivers

- Driver 1 (e.g., patient safety / ISO 14971 hazard mitigation)
- Driver 2 (e.g., latency, frame budget, additive waveguide optics)
- Driver 3 (e.g., testability, Ponytail `full` simplicity, hackathon deadline)

## Considered Options

1. **Option A** (Chosen)
2. **Option B** (Rejected)
3. **Option C** (Rejected)

## Decision Outcome

Chosen option: **Option A**, because `<concise justification>`.

### Positive Consequences

- Benefit 1 (measurable)
- Benefit 2 (measurable)

### Negative Consequences / Trade-Offs

- Trade-off 1 and how it is bounded or mitigated
- Trade-off 2

## Pros and Cons of the Options

### Option A — `<Name>`
- **Good:** ...
- **Bad:** ...

### Option B — `<Name>`
- **Good:** ...
- **Bad:** ...

## Verification & Enforcement

- Exact automated check (Vitest test, LEAF scenario, ESLint rule, or OpenAPI schema check) that prevents silent drift from this decision.
