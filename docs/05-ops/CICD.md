# CI/CD Pipeline & Release Engineering
> Project: PeliPrism AR · Owner: Principal SRE & Cloud Infrastructure Engineer · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](../03-engineering/ARCHITECTURE.md) · [Testing](../03-engineering/TESTING.md) · [Infrastructure](./INFRASTRUCTURE.md) · [Deployment](./DEPLOYMENT.md) · [Runbook](./RUNBOOK.md)

---

## 1. Purpose & MVP vs. Production Separation

PeliPrism AR is a **safety-critical low-vision optical mobility aid**. Its CI/CD pipeline enforces two non-negotiable engineering invariants derived from `ADR-0001`, `ADR-0002`, and `ADR-0005`:

1. **Deterministic Core Purity (`Assets/Scripts/Core/`):** The kinematic collision solver (`M-01`, `PeliPrismEngine.step()`) must remain 100% free of Snap Lens Studio globals, rendering dependencies, heap allocations, and stochastic LLM calls so that all **24 Vitest unit/property tests** run in `< 300 ms` on headless Linux CI runners.
2. **Dual-Layer Verification:** Automated GitHub Actions CI catches logic, boundary, type, security, and floating-promise regressions on every push; a mandatory **manual Lens Studio `5.23.2` LEAF 6/6 gate** verifies spatial 3D projection, SIK pinch ergonomics, and fail-safe rendering prior to release because Lens Studio has no headless Linux execution engine.

| Scope | Build Artifact | Automated CI Gates | Manual / Controlled Gate | Release Target |
| :--- | :--- | :--- | :--- | :--- |
| **MVP (Hackathon)** | `.esproj` + `Assets/` + `Packages/` + `devpost/design-brief.md` | `ci.yml` (Guards + Lint + `tsc` + 24 Vitest) + `security.yml` (Audit + Gitleaks + CodeQL + OpenAPI Lint) | Lens Studio `5.23.2` **6/6 awaited LEAF scenarios** + red-green mutation check (`R-08`) + OBS 1080p60 Preview demo | GitHub `main` tag + Public YouTube (`<3:00`) + Devpost (`Challenge 32079`) |
| **v1 (Production)** | Signed SPECS Lens package + v1 Clinic Companion container (`asia-south1`) | All MVP gates + Container SBOM/Trivy scan + Terraform plan + IEC 62304 traceability check | Clinical Safety Officer sign-off (IEC 62304 Class B) + Physical `SPECS 27` bench verification | Snap Spectacles Lens Store / Clinic MDM + GCP Cloud Run (`asia-south1`) |

---

## 2. End-to-End CI/CD Pipeline Architecture

```mermaid
flowchart LR
    DEV["Developer Push / PR\n(Cursor / Claude Code + CLAD)"] --> G1

    subgraph GHA["GitHub Actions — Automated CI (Node 26.13.1 LTS)"]
        direction LR
        G1["Stage 1: Boundary & Lint\n• Zero LS imports in Core/ (ADR-0002)\n• No un-awaited LEAF calls (R-08)\n• ESLint no-floating-promises"]
        G2["Stage 2: Core Test Suite\n• npx vitest run --coverage\n• 24 Kinematic & Property Tests\n• <300 ms execution"]
        G3["Stage 3: Typecheck\n• npx tsc --noEmit\n• Strict ES2022 check"]
        G4["Stage 4: Security & Spec\n• npm audit (high/critical)\n• Gitleaks secret scan\n• CodeQL TS analysis\n• Redocly OpenAPI 3.1 lint"]
        G1 --> G2 --> G3 --> G4
    end

    G4 --> LEAF["Stage 5: Manual Lens Studio 5.23.2 Gate\n• Open .esproj (pinned 5.23.2, R-07)\n• Run 6/6 LEAF Scenarios\n• Verify 0-pixel CLEAR_PATH & State 3\n• Attach Logger pass transcript to PR"]

    LEAF --> REL_MVP["Stage 6a (MVP Release)\n• Tag v0.x.y on main\n• Verify devpost/design-brief.md\n• Publish YouTube Demo (<3:00)"]
    LEAF --> REL_V1["Stage 6b (v1 Production Release)\n• IEC 62304 Class B Release Notice\n• Build & Sign Companion Container\n• Deploy GCP Cloud Run (asia-south1)\n• Canary 10% -> 50% -> 100%"]
```

---

## 3. Pipeline Stages & Gate Specifications

| Stage | Workflow File | Exact Tool / Command | Blocking? | Target SLA | Failure Mode Prevented |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1a. Core Isolation Guard** | `.github/workflows/ci.yml` | `grep -rnE` forbidden LS globals in `Assets/Scripts/Core/` | Yes | `< 5s` | Prevents Lens Studio SDK leakage into pure core (`ADR-0002`) |
| **1b. LEAF Promise Guard** | `.github/workflows/ci.yml` | Inline Node AST/regex verifier on `Assets/Tests/**/*.ts` | Yes | `< 5s` | Blocks un-awaited `interactor.trigger/drag/hover` false-green tests (`R-08`) |
| **1c. ESLint** | `.github/workflows/ci.yml` | `npm run lint` (`@typescript-eslint/no-floating-promises`) | Yes | `< 15s` | Enforces async safety, strict typing, Ponytail cleanliness |
| **2. Core Unit & Property Tests** | `.github/workflows/ci.yml` | `npx vitest run --coverage` (Node `26.13.1`, Vitest `5.1.2`) | Yes | `< 10s` | Validates TTC, wall filter, 65 cm floor, gaze latch, ring geometry (`24` tests) |
| **3. TypeScript Typecheck** | `.github/workflows/ci.yml` | `npx tsc --noEmit` (TypeScript `5.8.x` strict) | Yes | `< 10s` | Catches port contract mismatches (`API-01`–`API-04`) |
| **4a. Dependency Audit** | `.github/workflows/security.yml` | `npm audit --audit-level=high` | Yes | `< 20s` | Blocks supply-chain CVEs in dev/v1 dependencies |
| **4b. Secret Scanning** | `.github/workflows/security.yml` | `gitleaks/gitleaks-action@v2` + `.env` file guard | Yes | `< 30s` | Prevents leaked Snap/Gemini/GCP credentials |
| **4c. Static Security Analysis** | `.github/workflows/security.yml` | `github/codeql-action@v3` (`javascript-typescript`) | Yes | `< 4m` | Detects prototype pollution, injection, unsafe regex |
| **4d. OpenAPI Schema Lint** | `.github/workflows/security.yml` | `npx @redocly/cli@1.28.0 lint api/openapi.yaml` | Yes | `< 20s` | Validates v1 Clinic Companion contract (`API-05`–`API-08`) |
| **5. Manual Spatial LEAF Gate** | Local Workstation (PR Checklist) | Lens Studio `5.23.2` + `Assets/Tests/PeliPrismLeafTests.ts` | Yes (PR Review) | `< 3m` | Verifies 3D optical ring, SIK pill, `State 3` pause glyph (`6/6` green) |
| **6. Release / Deploy** | Tag / v1 `deploy-companion.yml` | GitHub Release (MVP) / Cloud Run Canary (v1) | Yes | `< 5m` | Controlled immutable release & instant rollback |

---

## 4. Production GitHub Actions Workflows (Inline Reference)

### 4.1 Core CI Workflow (`.github/workflows/ci.yml`)

This workflow is committed directly at `.github/workflows/ci.yml` and executes on every push and pull request targeting `main`, `develop`, or `release/**`. Key design choices:
- **Pinned Node `26.13.1 LTS`** matches the verified workstation toolchain (`PROJECT_BRIEF.md §9`).
- **Two-Layer Floating-Promise Protection:** Even before ESLint rules are modified, Guard 2 explicitly inspects every `.ts` file under `Assets/Tests/` to verify that every `interactor.trigger(...)`, `interactor.drag(...)`, `interactor.hover(...)`, `interactor.pinch(...)`, `interactor.tap(...)`, and `interactor.wait(...)` call is preceded by `await` or `return`.
- **Coverage Artifact Retention:** Uploads `coverage/` for 14 days so clinical/engineering reviewers can audit line and branch coverage of `Assets/Scripts/Core/` (`>= 95%` target).

```yaml
name: PeliPrism AR — Core CI & Safety Guards

on:
  push:
    branches: [main, develop, "release/**"]
  pull_request:
    branches: [main, develop]
  workflow_dispatch:

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  core-ci:
    name: Boundary Guards, Lint, Typecheck & Vitest (24 Core Tests)
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "26.13.1"
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: ${{ runner.os }}-node-26.13.1-npm-${{ hashFiles('package-lock.json', 'package.json') }}
          restore-keys: |
            ${{ runner.os }}-node-26.13.1-npm-
      - name: Install dependencies
        run: |
          if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi
      - name: Guard 1 — Zero Lens Studio imports in Assets/Scripts/Core/ (ADR-0002)
        run: |
          grep -rnE "(@component|@input|BaseScriptComponent|SpectaclesInteractionKit|LensStudio|WorldQueryModule|Physics\.Probe|RenderMeshVisual|AudioComponent|SceneObject|global\.scene|require\s*\(|from\s+['\"][^'\"]*(SpectaclesInteractionKit|LensStudio|LS:|Packages/))" Assets/Scripts/Core --include="*.ts" && exit 1 || true
      - name: Guard 2 — Enforce awaited LEAF interactor calls in Assets/Tests/ (R-08)
        run: node -e "/* See full script in .github/workflows/ci.yml */"
      - name: Guard 3 — ESLint (@typescript-eslint/no-floating-promises)
        run: npm run lint
      - name: TypeScript strict typecheck
        run: npx tsc --noEmit
      - name: Run Vitest core suite (24 tests) with coverage
        run: npx vitest run --coverage
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: vitest-coverage-${{ github.sha }}
          path: coverage/
          retention-days: 14
```

> **Note:** The complete, unabridged runnable workflow (including the full Guard 2 Node verifier and `$GITHUB_STEP_SUMMARY` output) is maintained at `.github/workflows/ci.yml`.

### 4.2 Security & Schema Workflow (`.github/workflows/security.yml`)

Committed directly at `.github/workflows/security.yml`, this workflow runs on pushes to `main`/`develop`, all PRs to `main`, and on a weekly Monday `02:00 UTC` (`07:30 IST`) cron schedule so newly disclosed CVEs are caught even during quiet periods:

- **`npm-audit`:** Fails the build on any `high` or `critical` vulnerability and uploads `reports/npm-audit.json` (30-day retention) for SOUP / IEC 62304 cybersecurity documentation.
- **`gitleaks`:** Scans full commit history (`fetch-depth: 0`) for leaked tokens, plus rejects any committed `.env*` file (other than `.env.example`) or raw Google/Gemini (`AIzaSy...`) / PEM private keys.
- **`codeql`:** Runs GitHub's `security-extended` and `security-and-quality` query suites on TypeScript/JavaScript with scoped `security-events: write` permission.
- **`openapi-lint`:** Validates `api/openapi.yaml` (OpenAPI 3.1 contract for v1 Clinic Companion endpoints `API-05`–`API-08`) via `@redocly/cli@1.28.0`.

### 4.3 v1 Companion Production Deployment Workflow (Planned — v1 Only)

For v1 (post-hackathon clinical deployment), `.github/workflows/deploy-companion.yml` deploys the optional GCP `asia-south1` Clinic Companion API (`API-05`–`API-08`) using **keyless GitHub OIDC Workload Identity Federation** (zero static GCP service-account JSON keys):

```yaml
# Target file for v1 release: .github/workflows/deploy-companion.yml (Owner: Principal SRE, Target: 2027-Q1)
name: v1 Clinic Companion — Build & Deploy (GCP asia-south1)

on:
  push:
    tags: ["v1.*.*"]
  workflow_dispatch:
    inputs:
      environment:
        type: choice
        options: [staging, prod]
        required: true

permissions:
  contents: read
  id-token: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: ${{ github.event.inputs.environment || 'staging' }}
    steps:
      - uses: actions/checkout@v4
      - uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: ${{ secrets.GCP_WIF_PROVIDER }}
          service_account: ${{ secrets.GCP_DEPLOY_SA }}
      - uses: google-github-actions/setup-gcloud@v2
      - name: Build, attest SBOM & push to asia-south1 Artifact Registry
        run: |
          IMAGE="asia-south1-docker.pkg.dev/${{ vars.GCP_PROJECT_ID }}/peliprism/companion:${{ github.sha }}"
          docker build -f infra/Dockerfile.companion -t "$IMAGE" .
          docker push "$IMAGE"
      - name: Run expand-only Cloud SQL migration job
        run: |
          gcloud run jobs execute peliprism-db-migrate \
            --region=asia-south1 --wait
      - name: Deploy Cloud Run revision at 10% canary traffic
        run: |
          gcloud run deploy peliprism-companion-api \
            --region=asia-south1 \
            --image="asia-south1-docker.pkg.dev/${{ vars.GCP_PROJECT_ID }}/peliprism/companion:${{ github.sha }}" \
            --no-traffic
          REV=$(gcloud run revisions list --service=peliprism-companion-api --region=asia-south1 --limit=1 --format="value(name)")
          gcloud run services update-traffic peliprism-companion-api \
            --region=asia-south1 --to-revisions="${REV}=10"
```

---

## 5. Environments (`dev` / `staging` / `prod`)

| Environment | MVP (Hackathon) Implementation | v1 (Production) Implementation | Data Classification | Access Control |
| :--- | :--- | :--- | :--- | :--- |
| **`dev`** | Developer Windows 11 / macOS workstation running Lens Studio `5.23.2` Preview + Node `26.13.1` Vitest + optional local companion stub on `127.0.0.1:8787` | Same local AR workstation + GCP project `peliprism-dev-in` (`asia-south1`), ephemeral Cloud Run revisions | Synthetic fixtures only (`CourseFixtures.ts`, `E-09`) — zero real patient data | Developer SSH/GitHub + local only |
| **`staging`** | GitHub PR branch verified by `ci.yml` + `security.yml` + manual Lens Studio `5.23.2` LEAF 6/6 run | GCP project `peliprism-stg-in` (`asia-south1`), private Cloud SQL Postgres 16, Snap Spectacles Closed Beta channel | De-identified IRB bench-test profiles (`E-07`, synthetic consent `E-10`) | GitHub Environment reviewer gate (Principal SRE) |
| **`prod`** | Frozen `main` branch tag (`v0.1.0-hackathon`) + Public YouTube demo (`<3:00`) + Devpost submission | GCP project `peliprism-prod-in` (`asia-south1` primary, `asia-south2` DR) + Snap Spectacles Store / Clinic MDM | DPDP / HIPAA Clinical Consent (`E-10`) & opt-in `CalibrationProfile` (`E-07`) encrypted with CMEK | Dual approval: Principal SRE + Clinical Safety Officer (IEC 62304 release gate) |

---

## 6. Secrets Handling & Credential Hygiene

- **MVP (Hackathon):** **Zero runtime secrets exist.** The Lens Studio project (`M-01` core + Stand-In course + SIK pill) executes 100% offline with no API keys, no database passwords, and no OAuth tokens. `.env.example` documents only optional local dev/v1 companion variables (`COMPANION_PORT=8787`).
- **GitHub Repository Secrets (CI & v1):**
  - `GITHUB_TOKEN`: Automatically minted per workflow run with least-privilege `contents: read` (and `security-events: write` scoped strictly to the `codeql` job).
  - `GCP_WIF_PROVIDER` & `GCP_DEPLOY_SA` *(v1)*: OIDC Workload Identity Federation binding restricted to `repo:<org>/peliprism-ar:environment:staging|prod` — **zero long-lived JSON keys**.
  - `GITLEAKS_LICENSE` *(optional)*: Only required if organization uses Gitleaks Enterprise; public open-source repos run free without a license key.
- **v1 Runtime Secrets:** Stored exclusively in **GCP Secret Manager (`asia-south1`, CMEK-encrypted)**, mounted into Cloud Run as versioned secrets (never baked into container layers or git). Automated rotation every **90 days** for DB credentials and API tokens; **0-day** immediate revocation playbook in [RUNBOOK.md](./RUNBOOK.md).

---

## 7. Preview Deploys & PR Verification Workflow

1. **MVP PR Verification:** Every PR triggers `ci.yml` and `security.yml` automatically. Reviewers check:
   - Green `core-ci` (24/24 Vitest tests, `tsc --noEmit`, ADR-0002 Core guard, R-08 LEAF promise guard).
   - Green `security` (`npm-audit`, `gitleaks`, `codeql`, `openapi-lint`).
   - Pasted Lens Studio `5.23.2` Logger transcript showing **6/6 LEAF scenarios passed** and `frame_ms < 0.20 ms` from `TelemetryRingBuffer`.
2. **v1 Companion Preview Deploys:** PRs modifying `companion/` deploy a tagged Cloud Run preview URL (`https://pr-<num>---peliprism-companion-stg-<hash>-el.a.run.app`) with `no-traffic` to production, auto-torn down on PR close, validated against `api/openapi.yaml` via Dredd/Schemathesis contract tests.

---

## 8. Rollback Strategy

| Scenario | Scope | Rollback Mechanism | Recovery Time Objective (RTO) |
| :--- | :--- | :--- | :--- |
| **Bad commit breaks Core math or LEAF** | MVP & v1 | `git revert <sha>` on `main`; re-run `ci.yml` + 6/6 LEAF in Lens Studio `5.23.2` | `< 5 minutes` |
| **Lens Studio IDE regression (e.g., accidental upgrade to `5.24.x`)** | MVP & v1 | Uninstall `5.24.x`, reinstall pinned `5.23.2` installer from local archive (`R-07`) | `< 10 minutes` |
| **v1 Companion API `5xx > 0.5%` or `p95 > 250 ms` during canary** | v1 Cloud | `gcloud run services update-traffic peliprism-companion-api --region=asia-south1 --to-revisions=<PREV_REV>=100` | `< 30 seconds` |
| **v1 Database migration fault** | v1 Cloud | Expand-and-contract migrations guarantee backward compatibility with `N-1` revision; if corrupted, Cloud SQL PITR restore (`RUNBOOK.md §6`) | `< 15 minutes` (traffic) / `< 60 minutes` (PITR) |
| **v1 Clinical Safety Adverse Event (`SEV1-CLINICAL`, e.g., `>2 Hz` flicker or silent tracking drop)** | v1 On-Device | Halt Snap Spectacles Lens Store rollout, push hotfix or pull release via Clinic MDM, trip remote kill-switch on cloud features (`M-02`), open IEC 62304 CAPA & CDSCO/FDA safety report | `< 15 minutes` (rollout halt) / `< 24 hours` (field safety notice) |
