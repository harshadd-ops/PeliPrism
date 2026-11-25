# PeliPrism AR — Git Workflow & Release Engineering
> Project: PeliPrism AR · Owner: Principal Clean-Code Engineer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Coding Standards](./CODING_STANDARDS.md) · [Testing](./TESTING.md) · [CI/CD](../05-ops/CICD.md) · [Implementation Plan](../00-overview/IMPLEMENTATION_PLAN.md)

---

## 1. Branching Strategy (Trunk-Based / GitHub Flow)

PeliPrism AR uses **short-lived Trunk-Based / GitHub Flow** anchored on a single always-releasable `main` branch. This avoids long-lived merge conflicts on Lens Studio `.esproj` / scene YAML assets during the 12-day hackathon sprint (`Nov 25 – Dec 7, 2026`) and scales cleanly to IEC 62304 Class B release branches in v1.

```mermaid
gitGraph
    commit id: "chore: init LS 5.23.2 + brief" tag: "env-verified-5.23.2"
    branch feat/phase1-core-engine
    commit id: "feat(core): add MathPrimitives + PeliPrismEngine"
    commit id: "test(core): add 24 Vitest kinematic proofs"
    checkout main
    merge feat/phase1-core-engine
    branch feat/phase2-standin-course
    commit id: "feat(standin): add 1:1 cm -Z corridor + mask"
    checkout main
    merge feat/phase2-standin-course
    branch feat/phase3-ring-audio-pill
    commit id: "feat(ui): add HorizonRing + audio + SIK pill"
    checkout main
    merge feat/phase3-ring-audio-pill
    branch feat/phase4-leaf-and-wq
    commit id: "feat(hw): add WorldQueryHazardSource"
    commit id: "test(leaf): add 6 awaited LEAF scenarios"
    checkout main
    merge feat/phase4-leaf-and-wq tag: "v0.9-rc1"
    branch fix/dec3-review-polish
    commit id: "fix(ui): tune crescent contrast from live review"
    checkout main
    merge fix/dec3-review-polish tag: "v1.0.0"
```

### MVP vs. v1 Branch Protection Rules

| Rule | MVP (Hackathon Sprint) | v1 (Production Clinical Release) |
| :--- | :--- | :--- |
| **Default Branch (`main`)** | Always green (`ci.yml` + `security.yml`); short-lived feature branches (`<= 1 day`) merged via squash-merge | Protected branch: mandatory PR + `2` approvals (Principal Engineer + Clinical Safety Officer) + signed commits (`GPG`/`SSH`) |
| **Scene Binary / `.esproj` Lock** | Only **one** branch edits `PeliPrismAR.esproj` / scene hierarchy at a time; commit immediately after each CLAD MCP mutation | Dedicated `release/v1.x` stabilization branch cut from `main` for IEC 62304 Class B verification & Snap Store submission |
| **Hotfixes** | Branch `fix/<issue>` directly off `main`, merge after `24` Vitest + `6` LEAF pass | Branch `hotfix/v1.x.y` off release tag, cherry-pick back to `main`, trigger CAPA record if clinical safety (`SEV1-CLINICAL`) |

---

## 2. Branch Naming Convention

Format: `<type>/<phase-or-scope>-<short-kebab-description>` (lowercase, max 50 chars):

| Prefix | Usage | Concrete Example |
| :--- | :--- | :--- |
| `feat/` | New feature or phase milestone (`F-01`..`F-12`) | `feat/phase1-core-engine`, `feat/f07-sik-control-pill` |
| `fix/` | Bug fix, optical calibration fix, or Live Review tweak | `fix/minus-z-cabinet-clock-angle`, `fix/dec3-review-polish` |
| `test/` | Vitest core tests or LEAF scenarios (`F-08`) | `test/leaf-scenario6-tracking-paused` |
| `clad/` | Isolated Snap CLAD (`ls-clad`) scene/asset generation pass | `clad/scene-corridor-standin`, `clad/sfx-spatial-cues` |
| `docs/` | Architecture, bible docs, `devpost/design-brief.md` | `docs/engineering-practice-suite` |
| `chore/` | Tooling, ESLint, CI workflows, package pins | `chore/pin-vitest-5-1-2` |

---

## 3. Conventional Commits & CLAD Agent Commit Rules

Every commit message MUST conform to **Conventional Commits `1.0.0`**:

```text
<type>(<scope>): <imperative lowercase summary <= 72 chars>

[optional body: explain WHY and link F-xx / R-xx / ADR-xxxx / DC-x]

[optional footer: Co-authored-by / BREAKING CHANGE]
```

- **Allowed `<type>`:** `feat`, `fix`, `test`, `refactor`, `perf`, `docs`, `chore`, `ci`, `revert`.
- **Canonical `<scope>`:** `core`, `ports`, `renderer`, `audio`, `sik`, `standin`, `worldquery`, `leaf`, `vitest`, `scene`, `ci`, `docs`, `companion` *(v1)*.

### Agent & CLAD Commit Hygiene (Mandatory)
1. **Atomic Checkpoints Before CLAD Mutations:** Always run `git status` and commit a clean checkpoint **before** invoking CLAD `/scene-construction`, `/specs-build-ui`, or `/build-mesh` on `.esproj`. If MCP leaves a corrupted scene node, `git checkout -- .` restores clean state in 2 seconds.
2. **Separate Logic From Scene Assets:** Keep pure `Assets/Scripts/Core/` + `tests/core/` commits distinct from Lens Studio `.esproj` / `.mat` / `.wav` asset commits so diffs stay readable for Devpost judges and IEC 62304 reviewers.
3. **Never Commit Generated/Ignored Noise:** `.gitignore` MUST exclude `node_modules/`, `coverage/`, `Cache/`, `Library/`, `Logs/`, `.env` (except `.env.example`), and Lens Studio temporary lockfiles (`*.tmp`, `*.bak`).
4. **Verify Before Commit:** Every commit touching `Assets/Scripts/` or `tests/` MUST pass `npx tsc --noEmit && npm run lint && npx vitest run` locally before pushing.

---

## 4. Milestone Tagging & Semantic Versioning (`SemVer 2.0.0`)

PeliPrism AR follows **Semantic Versioning (`MAJOR.MINOR.PATCH[-prerelease]`)** paired with explicit milestone tags aligned to [IMPLEMENTATION_PLAN.md](../00-overview/IMPLEMENTATION_PLAN.md):

| Tag | Trigger Milestone | Target Date | Required Gate Before Tagging |
| :--- | :--- | :--- | :--- |
| **`env-verified-5.23.2`** | Phase 0 Environment Lock | Nov 25, 2026 | Lens Studio `5.23.2` installed, MCP handshake green, SIK + `Leaf.lspkg` pre-imported (no `"Trust and Load"` modal), `devpost/design-brief.md` `status: approved`, Node `26.13.1` + Vitest `5.1.2` + ESLint green. |
| **`v0.5.0-core`** | Phase 1–2 Complete | Nov 28, 2026 | All `6` `Core/` files + `Ports/` + `24/24` Vitest green + `TunnelCourseStandIn` walking `-Z` in Preview. |
| **`v0.9-rc1`** | Phase 5 Feature Freeze (Live Review RC) | Dec 2, 2026 | `24/24` Vitest + `6/6` awaited LEAF scenarios + red-green mutation check + Perfetto `< 0.20 ms` Core / `>= 60 FPS` audit clean; ready for Dec 3 Zoom Live Review (`https://luma.com/xcbdgdte`). |
| **`v1.0.0`** | Phase 6 Hackathon Final Submission | Dec 6, 2026 | Dec 3 Live Review polish applied, `24/24` Vitest + `6/6` LEAF green, `< 3:00` public YouTube video embedded in `README.md`, zero secrets, clean repo (`24 h` before Dec 7 5:00 PM EST cutoff). |
| **`v1.1.0+`** *(v1 Production)* | Post-Hackathon Clinical Pilots | Q1–Q3 2027 | Physical `SPECS 27` bench validation, optional `companion/` (`API-05`–`API-08`), IEC 62304 Class B release sign-off. |

### Tag Creation Commands (Annotated Tags Only)
```powershell
git tag -a env-verified-5.23.2 -m "Phase 0 lock: Lens Studio 5.23.2 + MCP + SIK + Leaf + Node 26.13.1"
git tag -a v0.9-rc1 -m "PeliPrism AR RC1: 24/24 Vitest + 6/6 awaited LEAF + Perfetto verified for Dec 3 Live Review"
git tag -a v1.0.0 -m "PeliPrism AR v1.0.0: Learn AR with SPECS Round 2 final submission"
git push origin main --tags
```

---

## 5. Pull Request Rules & Template

### Merge Gates
1. **Automated CI (`ci.yml`):** Guard 1 (zero LS globals in `Core/`), Guard 2 (no un-awaited LEAF calls), ESLint (`no-floating-promises`), `npx tsc --noEmit`, and `npx vitest run` (`24/24` passed) MUST be green.
2. **Automated Security (`security.yml`):** `npm audit` (zero high/critical), `gitleaks`, `CodeQL`, and OpenAPI `3.1` lint MUST be green.
3. **Manual Spatial Gate (when touching `Assets/Scripts/Adapters/`, `StandIn/`, `Tests/`, or `.esproj`):** Paste the Lens Studio `5.23.2` Logger summary proving **`6/6` LEAF scenarios passed** and **`0` console errors** into the PR description.
4. **Squash-Merge Policy:** Squash feature branches into one clean Conventional Commit on `main` (preserving linear history and effortless `git revert <sha>` rollback).

### Standard PR Description Checklist (`.github/PULL_REQUEST_TEMPLATE.md`)
```markdown
## Summary
- Feature / Risk / Done Criterion IDs: (e.g., F-02, R-04, DC-2)
- What changed and why (smallest complete diff):

## Verification Evidence
- [ ] `npx tsc --noEmit` passed
- [ ] `npm run lint` (`@typescript-eslint/no-floating-promises`) passed
- [ ] `npx vitest run` — 24/24 passed (`< 300 ms`)
- [ ] Lens Studio 5.23.2 LEAF — 6/6 passed (paste Logger excerpt below if scene/adapter touched)
- [ ] Clinical safety invariants intact (`<= 1.8 Hz`, `100 ms` fade, `65 cm` floor, `State 3: TRACKING_PAUSED`)
- [ ] Zero per-frame heap allocations in `UpdateEvent` / `step()` / `render()`
- [ ] Any deliberate MVP limit tagged with `// shortcut: <limit>, <when to upgrade>`

## Skipped (YAGNI) / Residual Risk
- Skipped:
- Risk to note:
```
