# PeliPrism AR — Technology Stack
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [Integrations](./INTEGRATIONS.md) · [ADR-0001](./adr/ADR-0001-deterministic-kinematic-core.md) · [ADR-0003](./adr/ADR-0003-lens-studio-5232-minus-z-contract.md) · [ADR-0005](./adr/ADR-0005-dual-layer-vitest-and-leaf-verification.md)

---

## 1. Guiding Selection Philosophy

Every dependency must pass the **Ponytail `full` & Clinical Determinism Gate**:
1. **Zero unverified bloat** — no 3D physics libraries, neural runtimes, or React frameworks inside the SPECS optical loop.
2. **Hard version pins where platform bugs exist** — Lens Studio `5.23.2` is strictly pinned to avoid the `5.24.x` SPECS portal login defect (`R-07`, `ADR-0003`).
3. **Clear MVP vs. v1 separation** — MVP runs 100% on-device (`₹0/month` cloud); v1 adds India-resident (`GCP asia-south1`) clinic services only when opt-in clinical pilots begin.

---

## 2. Full Layer Stack Matrix (Verified 2026-11-25)

| Layer | Choice | Exact Version | Scope | Why Chosen | Alternatives Rejected | Licence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AR IDE & Runtime** | **Snap Lens Studio** + **SPECS Base Template** | **`5.23.2`** *(hard pinned)* | MVP & v1 | Native target for Snap `SPECS 27` (`132g`, `51°` hardware / `37°×32°` Preview FOV), additive waveguide simulator, and built-in MCP server. Avoids `5.24.0/5.24.1` SPECS portal login bug (`R-07`). | Lens Studio `5.24.x` (blocked CLAD readiness on portal login); Unity + ARFoundation (not supported on `SPECS 27`, heavy binary, breaks hackathon rules). | Proprietary (Snap Lens Studio License) |
| **Agentic AR Build Harness** | **Snap CLAD (`ls-clad`)** + **Lens Studio MCP** + **`challengepost/learn-specs`** | Latest (`2026-11`) | MVP | Official Learn AR with SPECS toolchain: drives `plan-lens` → `devpost/design-brief.md`, `/scene-construction`, `/specs-build-ui`, `/build-mesh`, `/build-sfx`, `/verify-preview`. | Manual scene clicking only (slow, error-prone centimeter placement, fails hackathon workflow requirements). | Apache-2.0 / MIT (`learn-specs`) & Snap CLAD License |
| **Core & Lens Language** | **TypeScript** (Strict Mode, ES2022) | **`5.8.x`** | MVP & v1 | Native to both Lens Studio and Node.js; strict typing (`strict: true`, `noUncheckedIndexedAccess`) eliminates undefined coordinate faults and lets `Assets/Scripts/Core/` run unchanged in Vitest and SPECS. | Lens Studio legacy JavaScript (no compile-time unit/type safety); C++/WASM (no native Lens Studio runtime path). | Apache-2.0 |
| **AR Interaction & UI Kit** | **Spectacles Interaction Kit (SIK)** & **Snap UI Kit** | Bundled w/ LS `5.23.2` | MVP & v1 | Provides accessible `5.5 cm × 5.5 cm` (`3.5°`) 1-hand `PinchButton` colliders, `Interactable`, and mouse-click parity in Preview + LEAF testability (`F-07`). | Custom raw raycast hit-testing (duplicates SIK, breaks LEAF `LeafHandInteractor` contracts); 2-hand gestures (unsupported in Preview). | Snap Spectacles SDK License |
| **3D Depth & Spatial Sensing** | **`StandInHazardSource`** (Preview) + **`WorldQueryModule` (`/specs-world-query`)** (Hardware parity) | Bundled w/ LS `5.23.2` | MVP (Stand-In + Parity) / v1 (HW) | `StandInHazardSource` guarantees repeatable 1:1 cm Preview & LEAF verification; `WorldQueryHazardSource` plugs into the same `IHazardSource` (`API-02`) port for physical `SPECS 27`. | SnapML / raw camera CV in Preview (non-deterministic, fails `preview-limits.md`, risks bystander privacy violation). | Snap Spectacles SDK License |
| **Kinematic Solver (`M-01`)** | **Custom Pure TS `PeliPrismEngine`** (`Assets/Scripts/Core/`) | `1.0.0` (Internal) | MVP & v1 | `<0.20 ms/frame`, `0` per-frame GC allocations, 2D Minkowski Kay-Kajiya swept-AABB TTC, retinal clock-face math, `GazeAckLatch`. 100% deterministic. | Three.js / Rapier physics / Cannon.js (unnecessary bundle weight, GC churn, non-deterministic stepping); VLM-in-the-loop (`2–4s` latency, hallucination risk — rejected in `ADR-0001`). | MIT (Project Repo) |
| **Spatial Audio** | **Lens Studio `AudioComponent` (HRTF Spatializer)** + **`/build-sfx`** generated assets | Bundled w/ LS `5.23.2` | MVP & v1 | Zero-latency stereo azimuth panning (`440 Hz` wood-tap, `880 -> 1046 Hz` urgent double-tap, `330 -> 220 Hz` pause chime) with `450 ms` cooldown throttle (`F-05`). | WebAudio API (unavailable in Lens Studio); TTS warnings for collision alerts (too slow at `75 cm/s`, causes cognitive overload). | Snap SDK / Project Asset |
| **Unit Testing Runtime** | **Node.js LTS** + **Vitest** | **Node `26.13.1 LTS`**, **Vitest `5.1.2`** | MVP & v1 | Runs all **24 core kinematic, optical, and fail-safe tests** (`tests/core/`) in `<300 ms` outside Lens Studio with zero mocking of engine globals (`ADR-0005`). | Jest (slower ESM/TS config overhead); manual Preview-only testing (cannot verify boundary math exhaustively). | MIT |
| **Spatial E2E Testing** | **Snap LEAF (`Leaf.lspkg`)** | Bundled w/ CLAD | MVP & v1 | Runs **6 strictly awaited end-to-end scene scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`) inside Lens Studio Preview Logger with `LeafHandInteractor` & `expect()`. | Screenshot diffing alone (brittle across GPU drivers, misses state transitions and audio cooldown invariants). | Snap CLAD License |
| **Linting & Static Safety** | **ESLint** + **`typescript-eslint`** + **Ponytail `full`** | **ESLint `9.x`** (Flat Config) | MVP & v1 | Enforces `@typescript-eslint/no-floating-promises` (prevents false-green LEAF tests, `R-08`), `no-restricted-imports` (blocks Lens Studio imports in `Core/`), and zero dead code. | Biome alone (lacks full type-aware `no-floating-promises` rule required to prevent silent LEAF test skips). | MIT |
| **Optional Voice AI (v1 `F-11`)** | **Snap Remote Service Gateway** + **Google Gemini Live (`M-02`)** + **`/specs-asr` (`M-03`)** | RSG Latest (v1) | v1 Only *(Not in MVP)* | Enables optional stationary-only (`v_head < 10 cm/s`) scene/sign readout in `en-IN`, `hi-IN`, `ta-IN`, `mr-IN` via Snap's managed gateway; hard-isolated from `M-01`. | Direct browser/device API keys (secret exposure); running LLM in mobility loop (unsafe latency & hallucination). | Snap RSG / Google Cloud Terms |
| **Companion Backend (v1)** | **Node.js `26.13.1 LTS`** + **Fastify `5.x`** + **OpenAPI `3.1.0`** | Node `26.13.1`, Fastify `5.x` | v1 Only *(Disabled in MVP)* | Thin, schema-validated REST API (`API-05`–`API-08`, default local port `8787`) for clinic calibration sync, opt-in IRB telemetry, and DPDP consent/erasure. | Express 4 (legacy async error handling); Python/Django (splits team across two languages for 4 simple endpoints). | MIT |
| **Database (v1)** | **PostgreSQL** (Cloud SQL) | **`16.x`** | v1 Only *(None in MVP)* | Strong ACID guarantees for `ClinicalConsentRecord` (`E-10`), `CalibrationProfile` (`E-07`), and `1-tap` cascading erasure (`API-08`); native JSONB + CMEK encryption. | MongoDB (weaker transactional erasure guarantees for DPDP/HIPAA audit); SQLite on server (no managed HA/PITR). | PostgreSQL License |
| **Cache / Queue (v1)** | **Local Encrypted Device Store** (client) + **PostgreSQL** (no separate Redis in v1) | Native SPECS/Companion Keychain | v1 Only | Ponytail discipline: low-volume opt-in clinic sync (`<10 req/s`) does not justify Redis or Kafka infrastructure overhead. | Redis / Kafka (premature distributed state complexity for v1 scale). | N/A |
| **Cloud Hosting & Infra (v1)** | **Google Cloud Run** + **Cloud SQL** in **`asia-south1` (Mumbai)** | Managed Serverless | v1 Only *(MVP: `₹0/mo` 100% On-Device)* | Guarantees Indian data residency (DPDP Act 2023 & CERT-In compliance), scale-to-zero cost efficiency, and native VPC + CMEK key management. | AWS `us-east-1` (violates India clinical data residency preference); self-managed Kubernetes (excessive ops burden). | GCP Commercial |
| **CI/CD** | **GitHub Actions** | `ubuntu-latest` / Node `26` | MVP & v1 | Automated `eslint` + `tsc --noEmit` + `vitest run` (`24` tests) + OpenAPI schema lint on every PR. LEAF runs locally in Lens Studio `5.23.2` (GUI runtime required). | Jenkins / CircleCI (unnecessary hosting cost for GitHub-hosted repo). | GitHub Free / MIT Actions |
| **Auth & Security (v1)** | **OIDC (Clinic SSO / ABDM HPR)** + **mTLS** + **JWT (ES256)** | OAuth 2.1 / OIDC 1.0 | v1 Only *(MVP: Zero Auth Needed)* | Eliminates passwords for clinicians (`P-03`) and secures device-to-clinic calibration sync without storing patient credentials in MVP. | Custom username/password auth (credential stuffing liability); API keys without rotation. | Open Standards |
| **India Digital Public Infrastructure (v1)** | **ABDM (HPR / PHR Sandbox)** + **Bhashini (ULCA)** | ABDM v3 / Bhashini v1 | v1 Only *(None in MVP)* | Aligns clinical pilot with Indian ophthalmology networks (LVPEI, Aravind, Sankara Nethralaya) and regional languages (`hi-IN`, `ta-IN`, `mr-IN`). | Proprietary hospital-only connectors (vendor lock-in). | Government of India Open APIs |
| **Payments / Billing (v1)** | **None in MVP** · **Razorpay / UPI AutoPay** (v1 B2C/B2B clinic licensing) | Razorpay v2 (v1) | v1 Only | Standard Indian UPI/clinic billing rail when transitioning from free research prototype to clinical SaaS/device licensing. | Stripe-only (limited domestic UPI AutoPay coverage for Indian clinics). | Commercial |

---

## 3. Snap SPECS Sponsor Technology Utilization

| Sponsor / Hackathon Technology | Usage in PeliPrism AR | Verification Artifact |
| :--- | :--- | :--- |
| **Snap Lens Studio `5.23.2` + SPECS Base Template** | Primary spatial runtime, additive waveguide preview (`#000000` = 0 photons), `37°×32°` FOV verification | `.esproj`, YouTube `<3:00` Preview demo |
| **Snap CLAD (`ls-clad`) + Lens Studio MCP** | Flipped-interaction planning, scene construction (`/scene-construction`), SIK UI (`/specs-build-ui`), procedural crescent meshes (`/build-mesh`), spatial audio (`/build-sfx`) | `devpost/design-brief.md` (`status: approved`), `Assets/` |
| **Spectacles Interaction Kit (SIK) & UI Kit** | Ergonomic `Z = 90 cm`, `-11.5°` pitch Control Pill with two `5.5 cm × 5.5 cm` (`3.5°`) `PinchButton` controls (`TunnelSizeButton`, `TunnelMaskButton`) | `Assets/Scripts/Adapters/SikControlPillAdapter.ts` |
| **Snap LEAF (`Leaf.lspkg`)** | Automated spatial E2E test harness (`LeafHandInteractor`, strictly awaited `trigger()`, `expect()`) | `Assets/Tests/PeliPrismLeafTests.ts` (`6/6 PASSED`) |
| **Snap `WorldQueryModule` (`/specs-world-query`)** | 16-ray sparse annulus hardware depth adapter implementing `IHazardSource` (`API-02`) for physical `SPECS 27` parity | `Assets/Scripts/Adapters/WorldQueryHazardSource.ts` |
| **Snap Remote Service Gateway (`M-02`/`M-03`, v1)** | Documented v1 stationary-only voice scene readout (`F-11`), strictly isolated from real-time collision cues | [Integrations](./INTEGRATIONS.md) |

---

## 4. Runtime & Build Budgets Summary

| Budget Metric | MVP Target | Enforcement Mechanism |
| :--- | :--- | :--- |
| `PeliPrismEngine.step()` CPU time | **`< 0.20 ms / frame`** (`< 1.2%` of `16.6 ms` 60 FPS frame budget) | Vitest micro-benchmark + `TelemetryRingBuffer` `cpuMs` |
| Per-frame heap allocations in `Core/` | **`0` allocations** after initialization | Pre-allocated scratch structs & pools (`E-01`–`E-05`, `E-08`) |
| Core Vitest runtime (`24` tests) | **`< 300 ms`** total | `npm test` CI gate |
| MVP Monthly Cloud Spend | **`₹0 / month`** | 100% on-device execution; zero backend deployed |
