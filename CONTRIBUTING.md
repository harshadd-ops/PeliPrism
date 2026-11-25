# Contributing to PeliPrism AR
> Project: PeliPrism AR · Owner: Spatial Systems Lead · Status: Active v0.1 · Last updated: 2026-11-25
> Related: [Coding Standards](./docs/03-engineering/CODING_STANDARDS.md) · [Git Workflow](./docs/03-engineering/GIT_WORKFLOW.md) · [Testing](./docs/03-engineering/TESTING.md) · [Medical Device](./docs/06-security-compliance/MEDICAL_DEVICE.md)

---

## 1. Local Setup

1. Install **Node.js `26.13.1 LTS`** and **Snap Lens Studio `5.23.2`** (hard pinned; see [`ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md)).
2. Clone the repository, copy `.env.example` to `.env`, and run `npm install`.
3. Verify the deterministic core immediately with `npx vitest run && npx tsc --noEmit && npm run lint`.
4. Read [`CLAUDE.md`](./CLAUDE.md) and [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) before modifying any file.

---

## 2. Branch Naming & Conventional Commits

- **Branches:** `<type>/<ticket-id>-<short-kebab>` — e.g., `feat/peli-08-kinematic-engine`, `fix/peli-15-minus-z-basis`, `test/peli-22-leaf-scenarios`, `docs/peli-27-submission-readme`.
- **Commit Format (Conventional Commits):**
  ```text
  <type>(<scope>): <imperative summary <= 72 chars>

  Refs: PELI-xx, F-xx, ADR-xxxx
  ```
  Allowed types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`, `safety` (for ISO 14971 clinical safety changes).

---

## 3. Pull Request Template

```markdown
## Summary
- Ticket / Feature / Risk IDs: (e.g., PELI-08, F-01, R-05)
- Smallest complete change (Ponytail `full`):

## Clinical & Optical Safety Verification
- [ ] `FOVEA_EXCLUSION_DEG = 2.8°` and `RING_INSET_RATIO = 0.832` preserved
- [ ] Urgent pulse frequency `<= 1.8 Hz` (`<= 2.0 Hz` seizure ceiling) & `100 ms` fade-in preserved
- [ ] `State 3: TRACKING_PAUSED` fail-safe intact on `!trackingValid` / `NaN` / depth timeout `> 500 ms`
- [ ] Zero bystander capture, zero PII stored or transmitted, supplemental-aid disclaimer intact

## Engineering Verification
- [ ] Zero duplicated math/constants (all pure functions remain in `Assets/Scripts/Core/`)
- [ ] Zero Lens Studio imports in `Assets/Scripts/Core/`
- [ ] Zero per-frame heap allocations inside `UpdateEvent` / `PeliPrismEngine.step()`
- [ ] `npx vitest run` (24/24 PASS) & `npx tsc --noEmit` & `npm run lint` green
- [ ] `Assets/Tests/PeliPrismLeafTests.ts` (6/6 awaited LEAF scenarios PASS in Lens Studio 5.23.2)
- [ ] Any intentional shortcut tagged with `// shortcut: <limit>, <when to upgrade>`
```

---

## 4. Review Checklist & Definition of Done (DoD)

A PR is **Done** only when:
1. It is the smallest complete change that solves the ticket without dead code or speculative abstractions.
2. Every touched optical, kinematic, or state invariant matches [`PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) and has automated Vitest and/or awaited LEAF test coverage.
3. CI (`ci.yml` + `security.yml`) is 100% green and any clinical safety change (`safety` / `Core/` / `HorizonRingRenderer`) is reviewed against [`MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md).
4. Relevant documentation (`CHANGELOG.md`, ADRs, or `devpost/design-brief.md`) is updated in the same PR.
