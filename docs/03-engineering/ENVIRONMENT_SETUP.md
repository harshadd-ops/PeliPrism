# PeliPrism AR — Environment Setup & Developer Onboarding
> Project: PeliPrism AR · Owner: Principal Clean-Code Engineer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Tech Stack](./TECH_STACK.md) · [Testing](./TESTING.md) · [Git Workflow](./GIT_WORKFLOW.md) · [Implementation Plan](../00-overview/IMPLEMENTATION_PLAN.md) · [ADR-0003](./adr/ADR-0003-lens-studio-5232-minus-z-contract.md)

---

## 1. Prerequisites & Verified Toolchain Matrix

| Tool | Exact Required Version | Scope | Download / Source |
| :--- | :--- | :--- | :--- |
| **Snap Lens Studio** | **`5.23.2`** *(HARD PIN — do NOT install `5.24.x`)* | Windows 11 / macOS (GUI AR runtime) | `https://ar.snap.com/download/v5-23-2` |
| **Node.js LTS** | **`26.13.1 LTS`** | Windows / macOS / Linux | `https://nodejs.org/` (or `nvm` / `fnm`) |
| **Vitest** | **`5.1.2`** | DevDependency (`npm ci`) | `package.json` |
| **TypeScript** | **`5.8.x`** | DevDependency (`npm ci`) | `package.json` |
| **ESLint** | **`9.x`** (`@typescript-eslint/no-floating-promises`) | DevDependency (`npm ci`) | `package.json` |
| **Snap CLAD (`ls-clad`)** | Latest (`2026-11`) | Agentic Lens Studio MCP harness | Installed via Snap CLAD CLI / Claude Code / Cursor MCP |
| **Hackathon Skill Pack** | `challengepost/learn-specs` (latest) | AI skill & spatial rules (`plan-lens`, `ar-design-rules.md`) | `https://github.com/challengepost/learn-specs` |
| **Git** | `>= 2.43` | All OS | `https://git-scm.com/` |

> **Platform Compatibility Note:** Full AR Preview & LEAF testing require **Windows 10/11 (x64)** or **macOS (Apple Silicon / Intel)** because Snap Lens Studio `5.23.2` does not ship a native Linux GUI. **Linux** workstations and GitHub Actions runners execute 100% of Layer A (`tsc --noEmit`, `eslint`, and all **24 Vitest core tests** in `< 300 ms`).

---

## 2. Step-by-Step Local Setup (Windows / macOS / Linux)

### Step 1 — Clone Repository & Install Node `26.13.1 LTS`

**Windows (PowerShell):**
```powershell
# Verify or install Node 26.13.1 LTS (using fnm or winget)
winget install OpenJS.NodeJS.LTS --version 26.13.1
node -v                               # Expect: v26.13.1

git clone https://github.com/<org>/peliprism-ar.git
cd peliprism-ar
npm ci
```

**macOS / Linux (zsh / bash):**
```bash
# Install Node 26.13.1 LTS via nvm
nvm install 26.13.1
nvm use 26.13.1
node -v                               # Expect: v26.13.1

git clone https://github.com/<org>/peliprism-ar.git
cd peliprism-ar
npm ci
```

Verify the pure TypeScript toolchain immediately (works on **Windows, macOS, and Linux** without Lens Studio):
```bash
npx vitest --version                  # Expect: vitest/5.1.2
npx eslint --version                  # Expect: v9.x
npx tsc --noEmit                      # Expect: exit code 0
npx vitest run                        # Expect: 4 test files, 24/24 PASSED (< 1s)
```

---

### Step 2 — Install Pinned Snap Lens Studio `5.23.2` (Windows & macOS Only)

> **CRITICAL (`R-07`, `ADR-0003`):** **Do NOT use Lens Studio `5.24.0` or `5.24.1`.** The `5.24.x` releases have a confirmed SPECS portal login bug that breaks CLAD/Preview readiness.

1. Download **Lens Studio `5.23.2`** directly from Snap's exact downgrade URL:
   **`https://ar.snap.com/download/v5-23-2`**
2. If `5.24.x` is already installed, uninstall it completely first so OS file associations and MCP sockets point strictly to `5.23.2`.
3. Install `5.23.2`, launch it, and sign in with your Snap Developer account.
4. Open `PeliPrismAR.esproj` (or for greenfield Phase 0 bootstrap: select **SPECS Base Template** → `File > Save As` → `PeliPrismAR.esproj`).
5. **Expected Benign Warning:** If Lens Studio `5.23.2` logs a missing Package ID notice on first open of the SPECS Base Template, ignore it—this is expected in `5.23.2` and does not impact Preview, SIK, or LEAF.

---

### Step 3 — Pre-Import SIK, UI Kit & `Leaf.lspkg` Manually (Prevents `"Trust and Load"` Modal Stalls)

Automated CLAD MCP tool calls **hang indefinitely** if Lens Studio pops up an interactive `"Trust and Load"` package confirmation dialog (`R-07`). Always import all three packages manually once in the GUI:

1. In Lens Studio `5.23.2`, open **Asset Library** (`Window > Panels > Asset Library`).
2. Install/import into `Packages/`:
   - `SpectaclesInteractionKit.lspkg` (SIK — provides `PinchButton`, `Interactable`, hand tracking)
   - `SpectaclesUIKit.lspkg` (UI Kit — capsule pill styling)
   - `Leaf.lspkg` (Snap LEAF spatial E2E test runner — bundled with CLAD)
3. Click **"Trust and Load"** on each GUI prompt and confirm zero pending modals remain.
4. Save (`Ctrl+S` / `Cmd+S`) and confirm `Packages/` contains all three `.lspkg` directories.

---

### Step 4 — Install `challengepost/learn-specs` & Verify CLAD (`ls-clad`) + Lens Studio MCP Handshake

1. Install the official hackathon skill pack (`challengepost/learn-specs`) into your workspace or Claude/Cursor skills directory:
   ```bash
   # Using npx skills CLI or git clone into local agent skills folder
   npx skills add challengepost/learn-specs
   ```
   Confirm `plan-lens`, `ar-design-rules.md`, and `preview-limits.md` are available to your coding agent.
2. Start **Snap CLAD (`ls-clad`)** and confirm the **Lens Studio `5.23.2` MCP server** is enabled inside Lens Studio (`Preferences > Experimental / MCP Server > Enable`).
3. Verify the MCP handshake from Claude Code / Cursor by invoking a read-only scene inspection tool (e.g., listing root scene objects of `PeliPrismAR.esproj`).
4. Once Steps 1–4 pass cleanly, create the Phase 0 baseline tag (`GIT_WORKFLOW.md`):
   ```bash
   git tag -a env-verified-5.23.2 -m "Phase 0 verified: LS 5.23.2 + MCP + SIK + Leaf + Node 26.13.1"
   ```

---

### Step 5 — Seed Data & Environment Variables (MVP vs. v1)

- **MVP (Hackathon):** **Zero database, zero `.env` secrets, and zero seed scripts required.** All obstacle geometry and `cart_01` trajectories are bundled deterministically in `Assets/Scripts/Core/CourseFixtures.ts` (`E-09`).
- **v1 Optional Clinic Companion (Post-Hackathon Only):** Copy `.env.example` to `.env` (never commit `.env`), configure `COMPANION_PORT=8787` and local PostgreSQL 16 `DATABASE_URL`, and run `npm run db:migrate && npm run db:seed:synthetic` inside `companion/` (synthetic non-PHI profiles only).

---

### Step 6 — Running Tests Locally (Dual-Layer Verification)

#### Layer A — Fast Core Suite (Windows / macOS / Linux)
```bash
npx tsc --noEmit                      # Strict TypeScript 5.8 typecheck
npm run lint                          # ESLint 9.x + @typescript-eslint/no-floating-promises
npx vitest run                        # Runs all 24 tests in tests/core/ (< 300 ms)
npx vitest run --coverage             # Verifies >= 95% line/branch coverage on Assets/Scripts/Core/
```

#### Layer B — Spatial LEAF Suite (Windows & macOS in Lens Studio `5.23.2`)
1. Open `PeliPrismAR.esproj` in **Lens Studio `5.23.2`** with the **Logger** panel visible (`Window > Panels > Logger`).
2. Confirm `LeafTestRunner` scene object references `Assets/Tests/PeliPrismLeafTests.ts` (`6` scenarios: `DC-1`–`DC-6`).
3. Click **Reset Preview** (or trigger via CLAD `/verify-preview`).
4. Confirm Logger prints:
   ```text
   [LEAF] Scenario1_ClearCorridorShowsZeroPixels .............. PASS
   [LEAF] Scenario2_AjarCabinetTriggers10OClockAmberArc ....... PASS
   [LEAF] Scenario3_GazeSaccadeAcquiresAndDismissesArc ........ PASS
   [LEAF] Scenario4_CrossTrafficCartTriggersUrgentStopCue ..... PASS
   [LEAF] Scenario5_TunnelDiameterToggleAndMaskStandIn ........ PASS
   [LEAF] Scenario6_TrackingLossTriggersFailSafePauseGlyph .... PASS
   [LEAF] SUMMARY: 6/6 PASSED (0 failed, 0 skipped)
   ```

---

## 3. Troubleshooting Table

| Symptom / Failure Mode | Root Cause | Exact Fix |
| :--- | :--- | :--- |
| **SPECS Portal login loops or fails in Lens Studio** | Accidentally installed Lens Studio `5.24.0` / `5.24.1` (`R-07`) | Uninstall `5.24.x` completely and install **`5.23.2`** from `https://ar.snap.com/download/v5-23-2`. |
| **CLAD MCP tool calls hang forever / timeout** | Interactive `"Trust and Load"` modal waiting in Lens Studio GUI (`R-07`) | Bring Lens Studio `5.23.2` to foreground, click **"Trust and Load"** on SIK / UI Kit / `Leaf.lspkg`, save project, then retry MCP call. |
| **Lens Studio fails to compile because of `vitest` import error** | A test file was placed inside `Assets/` instead of `tests/core/` (`ADR-0002`) | Move all Vitest files strictly to `tests/core/` outside `Assets/`; only `Assets/Tests/PeliPrismLeafTests.ts` belongs inside `Assets/`. |
| **`cabinet_01` triggers `2 o'clock` (`60°`) instead of `10 o'clock` (`300°`)** | Used `cameraTransform.forward` (`+Z`, behind camera) instead of **`cameraTransform.back`** (`-Z` viewing forward, `ADR-0003`) | Set `outPose.forward = cameraTransform.back` inside `PeliPrismOrchestrator.sampleCameraPose()`. |
| **LEAF reports `PASSED` instantly without moving hand or clicking button** | Missing `await` on `interactor.trigger(...)` or `waitFrames(...)` (`R-08`) | Run `npm run lint` to locate every `@typescript-eslint/no-floating-promises` error; add `await` and re-run the Red-Green mutation check (`TESTING.md §4`). |
| **CI fails Guard 1 ("Forbidden Lens Studio global in Core/")** | Someone imported `vec3`, `SceneObject`, or SIK into `Assets/Scripts/Core/` | Move Lens Studio SDK logic into `Assets/Scripts/Adapters/` and pass plain `Vec3` / `HeadPose` structs across `Assets/Scripts/Ports/PeliPrismPorts.ts`. |
| **`WorldQueryModule` throws `undefined` in Desktop Preview** | Physical LiDAR `WorldQuery` is unavailable in Desktop Preview | Confirm `PeliPrismOrchestrator` falls back automatically to `StandInHazardSource` when `WorldQueryModule` is absent (`PREVIEW_STANDIN` mode). |
| **Preview screen looks milky grey during `CLEAR_PATH`** | Material blend mode set to `Alpha` instead of `Additive`, or non-black background quad left active | Switch `AdditiveArc.mat` to `Additive` blend, enable **Additive Display Mode** in Preview, and verify `HorizonRingRenderer` sets `enabled = false` when `ringOpacity === 0`. |
| **Windows PowerShell blocks `npx` / `npm` scripts (`PSSecurityException`)** | Windows default Restricted execution policy | Run once in user PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
| **SIK `PinchButton` clipped at bottom of Preview window** | Control Pill placed below `-13.5°` pitch (near `-16°` FOV floor) | Lock `SikControlPillAdapter` local transform to **`Z = -90 cm`, `Y = -18.3 cm` (`-11.5°` pitch)** with `22 × 6 cm` pill dimensions. |
