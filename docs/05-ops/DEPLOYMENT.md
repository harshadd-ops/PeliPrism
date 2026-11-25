# Deployment, Release & Migration Guide
> Project: PeliPrism AR · Owner: Principal SRE & Cloud Infrastructure Engineer · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [CI/CD](./CICD.md) · [Infrastructure](./INFRASTRUCTURE.md) · [Observability](./OBSERVABILITY.md) · [Runbook](./RUNBOOK.md)

---

## 1. Deployment Model Overview (MVP vs. v1)

| Dimension | MVP (Hackathon — Nov 25 to Dec 7, 2026) | v1 (Production Clinical Platform — 2027+) |
| :--- | :--- | :--- |
| **AR Runtime Artifact** | Lens Studio `5.23.2` `.esproj` project pushed to Preview / `SPECS 27` | Signed SPECS Lens package under **IEC 62304 Class B** controlled release |
| **Backend Services** | **None (`₹0` cloud, 100% air-gapped on-device)** | Optional Clinic Companion API (`API-05`–`API-08`) on GCP Cloud Run `asia-south1` |
| **Database** | **None (ephemeral RAM + `CourseFixtures.ts`)** | Cloud SQL PostgreSQL 16 (`asia-south1`, Private IP, CMEK) |
| **Distribution Channel** | GitHub public repo + YouTube (`<3:00`) + Devpost (`Challenge 32079`) | Snap Spectacles Lens Store / Enterprise Clinic MDM (LVPEI, Aravind, VA/NHS) |

---

## 2. Step-by-Step MVP Deployment (Hackathon)

### Step 1: Verify Pinned Workstation Prerequisites
> **Critical Gate (`R-07`):** Do **NOT** upgrade to Lens Studio `5.24.x` (known SPECS portal authentication regression).

1. Confirm exact tool versions in PowerShell / Terminal:
   ```powershell
   node -v          # Must output v26.13.1
   npm -v           # Bundled with Node 26.13.1 LTS
   git --version    # >= 2.45
   ```
2. Confirm **Snap Lens Studio `5.23.2`** is installed (`Help -> About Lens Studio` must display `5.23.2`).
3. Confirm **Snap CLAD (`ls-clad`)** and **OBS Studio** (1080p60 capture) are installed.

### Step 2: Install Dependencies & Run Deterministic Core Gates
Execute locally before opening Lens Studio:
```powershell
cd D:\Hackathons\SPECS_AR_devpost\build\peliprism-ar
npm ci
npm run lint                 # Enforces @typescript-eslint/no-floating-promises (R-08)
npx tsc --noEmit             # Strict TypeScript 5.8.x typecheck
npx vitest run --coverage    # Must pass all 24/24 Core unit & property tests (<300 ms)
```
**Expected Exit Criteria:** `24 passed (24)`, `0` TypeScript errors, `0` ESLint errors, zero Lens Studio imports under `Assets/Scripts/Core/` (`ADR-0002`).

### Step 3: Open `.esproj` in Lens Studio `5.23.2` & Pre-Import Packages
1. Launch **Lens Studio `5.23.2`** and open `PeliPrismAR.esproj`.
2. **Prevent MCP Modal Stall (`R-07`):** Manually verify `Packages/` contains `SpectaclesInteractionKit` and `Leaf.lspkg`. If Lens Studio displays a `"Trust and Load"` security modal, click **Trust and Load** manually before triggering any MCP/CLAD command.
3. Confirm `Scene Hierarchy` loads cleanly with zero red errors in the **Logger** panel:
   - `TunnelCourseStandIn` (`800 × 220 cm`, `-Z` forward, obstacles `cabinet_01`, `stool_01`, `doorway_left/right`, `cart_01`).
   - `HorizonRingRoot` (`Z = 110 cm`, binocular lock, `R_ring = 8.00 cm` default for `10°` preset).
   - `SIKControlPill` (`Z = 90 cm`, `-11.5°` pitch, `Y_local = -18.3 cm`, `TunnelSizeButton` + `TunnelMaskButton`).
   - `TunnelMaskOverlay` (toggleable simulated 10° RP scotoma vignette for sighted judges `P-04`).

### Step 4: Execute Mandatory 6/6 LEAF Spatial Tests (`ADR-0005`)
1. Enable `PeliPrismLeafTests` (`Assets/Tests/PeliPrismLeafTests.ts`) in the Lens Studio `5.23.2` scene.
2. Run the Preview session and watch the **Logger** panel until all **6 strictly awaited LEAF scenarios** complete:
   - Scenario 1: Parallel-wall corridor walk (`CLEAR_PATH`, `0` pixels rendered).
   - Scenario 2: Overhead `cabinet_01` closing hazard (`TTC < 2.5s` → `#FFB800` amber crescent → `< 1.5s` `#FF5252+#00F0FF` urgent double-pulse `<= 1.8 Hz`).
   - Scenario 3: Gaze-acquisition auto-dismiss (`θ_ecc <= r_tunnel`, arc fades in `0.15s`, 1:1 `#00F0FF` cyan contour holds `1.0s`, static hazard latches).
   - Scenario 4: Moving `cart_01` cross-traffic dynamic re-arm (`|v_obs| >= 10 cm/s`) + zero-velocity lean-in (`< 65 cm` proximity floor).
   - Scenario 5: SIK Control Pill pinch cycle (`TunnelSizeButton` cycles `10° -> 12° -> 8°` updating `R_ring = 8.00 -> 9.61 -> 6.40 cm`; `TunnelMaskButton` toggles vignette).
   - Scenario 6: Forced SLAM/depth fault (`trackingValid = false`) triggers **`State 3: TRACKING_PAUSED`** `12 o'clock` Slate-Amber broken ring + descending `330 -> 220 Hz` chime.
3. **Red-Green Anti-False-Green Audit (`R-08`):** Before tagging the submission, temporarily break one assertion (e.g., set `PROXIMITY_FLOOR_CM = 10`), verify LEAF fails loudly, then revert immediately and re-confirm `6/6` green.

### Step 5: Preview Mode Verification & Optional Physical `SPECS 27` Device Push
- **Desktop Preview (Judge Evaluation Target):**
  1. Set Preview device profile to **Spectacles (2024 / SPECS 27)** (`37° × 32°` Preview FOV).
  2. Verify `Performance Monitor` shows `PeliPrismEngine.step() < 0.20 ms`, `60 FPS` stable, `0` dropped frames.
  3. Confirm `#000000` emits zero additive haze in `CLEAR_PATH` and `LightingProfile` caps luminance cleanly.
- **Physical `SPECS 27` Hardware Push (`F-09` Parity):**
  1. Connect `SPECS 27` via USB-C or paired local Wi-Fi in Lens Studio `5.23.2` (`Send to Spectacles`).
  2. Verify `PeliPrismOrchestrator` automatically detects hardware `WorldQueryModule` and binds `WorldQueryHazardSource` (16-ray sparse annulus) instead of `StandInHazardSource`.
  3. Walk a physical hallway with a sighted safety spotter; verify `State 3: TRACKING_PAUSED` fires immediately when covering the outward depth sensors.

### Step 6: Hackathon Packaging & Submission (Deadline: Dec 7, 2026 5:00 PM EST / Dec 8 3:30 AM IST)
1. Confirm `devpost/design-brief.md` frontmatter contains `status: approved` and optical constants match `PROJECT_BRIEF.md §4` exactly.
2. Commit and push to GitHub `main`, tag `v0.1.0-hackathon`, and verify both `.github/workflows/ci.yml` and `.github/workflows/security.yml` show green checkmarks on the tagged commit.
3. Record `< 3:00` public YouTube video in **OBS Studio** (`1080p60`, CBR `12 Mbps`, clear narration):
   - `0:00–0:10`: Lens Studio Preview with `Simulated 10° Tunnel Mask` ON so judges (`P-04`) immediately *feel* RP tunnel blindness.
   - Include an **uncut 45-second continuous corridor traversal** covering `CLEAR_PATH` (`0` pixels), overhead `cabinet_01`, dynamic `cart_01`, gaze-acquisition cyan lock, SIK pinch preset switch, and `State 3: TRACKING_PAUSED`.
   - Show live `24/24` Vitest + `6/6` LEAF Logger output.
4. Submit public GitHub URL + public YouTube URL + written clinical disclaimer on Devpost (`Learn AR with SPECS` Round 2 — Challenge ID `32079`) at least **3 hours before cutoff**.

---

## 3. v1 Production Release Process (IEC 62304 Class B Controlled Release)

Before distributing PeliPrism AR to clinical partners or patients as a regulated low-vision aid (`US FDA 21 CFR 886.5540/886.5900` or Class II per Q-Sub, `India CDSCO MDR 2017 Class A/B MDSW`, `EU MDR`), every release executes a formal **IEC 62304 Section 5.8** controlled release gate:

```mermaid
flowchart LR
    RC["1. Cut Release Candidate\n(release/v1.x.y)"] --> VER["2. Automated Verification\n• CI 24+ Vitest (>=95% Core cov)\n• Security (Audit, Gitleaks, CodeQL)\n• SBOM + SOUP Freeze"]
    VER --> BENCH["3. Physical SPECS 27 Bench\n• 6+ LEAF Scenarios\n• Photometer Luminance Check\n• Perfetto <0.20 ms / 0 GC"]
    BENCH --> DHF["4. IEC 62304 Release Package\n• Traceability Matrix (F-xx -> Tests)\n• ISO 14971 Residual Risk Sign-Off\n• SHA-256 Artifact Checksum"]
    DHF --> SIGN["5. Dual Sign-Off\n• Principal SRE\n• Clinical Safety Officer (MD/OD)"]
    SIGN --> DIST["6. Staged Rollout\n• Pilot Clinics (10%)\n• General Store / MDM (100%)"]
```

### Mandatory Release Checklist (v1)
1. **Software of Unknown Provenance (SOUP) Freeze:** Lock exact versions and CVEs of Lens Studio runtime, SIK, Node `26.13.1`, and Companion npm packages (`reports/npm-audit.json` = `0` high/critical).
2. **Photometric & Seizure Compliance Bench Check:** Verify with a calibrated spot photometer on `SPECS 27` waveguides that `Dim <= 30 cd/m²`, `Indoor <= 120 cd/m²`, `Outdoor <= 600 cd/m²`, fade-in `>= 100 ms`, and pulse frequency `<= 1.8 Hz` (`R-03`, `R-06`).
3. **Artifact Signing & Archival:** Generate SHA-256 checksums for the Lens bundle and Cosign signature for the v1 Companion container image; archive in the immutable **Design History File (DHF)** for a minimum of **5 years** (CDSCO / FDA `21 CFR 820` / ISO 13485).

---

## 4. Feature Flags & Safety Kill-Switches

> **Hard Safety Invariant:** Core deterministic collision protection (`F-01`–`F-05`, `M-01`) **CANNOT** be remotely disabled by any cloud feature flag. Feature flags control optional hardware adapters, developer demos, and opt-in cloud capabilities only.

| Flag Name | Linked Feature | MVP Default | v1 Prod Default | Mutable Remotely? | Safety Guardrail |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ENABLE_TUNNEL_MASK_SIM` | `F-06` | `true` (toggleable via SIK) | `false` (clinician training mode only) | No (build flag) | Never active by default for real low-vision patients |
| `ENABLE_WORLD_QUERY_HARDWARE` | `F-09` | `auto` (falls back to Stand-In in Preview) | `true` (required on `SPECS 27`) | No | Falls into `State 3: TRACKING_PAUSED` if sensor fails |
| `ENABLE_CLINICAL_DISCLAIMER_ONBOARD` | `F-10` | `true` (minimal) | `true` (mandatory + logged `E-10`) | No | Blocks first-time use until cane/guide acknowledgement |
| `ENABLE_CLINIC_COMPANION_SYNC` | `API-06`–`08` | `false` (air-gapped) | `false` (explicit opt-in only) | Yes (kill-switch) | Turning `false` leaves on-device `M-01` 100% intact |
| `ENABLE_VOICE_GEMINI_LIVE` | `F-11` (`M-02`) | `false` | `false` (opt-in beta) | Yes (instant kill-switch) | Hard-gated in client to `v_head < 10 cm/s`; zero collision coupling |
| `ENABLE_FLOOR_DROPOFF_BETA` | `F-12` | `false` | `false` (IRB clinical trial only) | Yes (cohort flag) | Requires IRB consent `E-10` flag before activation |

---

## 5. v1 Clinic Companion Database Migrations & Zero-Downtime Strategy

For the optional v1 Clinic Companion (`Cloud Run` + `Cloud SQL PostgreSQL 16` in `asia-south1`):

### Expand-and-Contract Migration Discipline
Every schema change affecting `E-07` (`CalibrationProfile`), `E-08` (`TelemetrySnapshot` summaries), or `E-10` (`ClinicalConsentRecord`) must be backward-compatible with revision `N-1`:
1. **Expand Phase (Release `N`):** Add new nullable columns, new tables, or concurrent indexes (`CREATE INDEX CONCURRENTLY`) via an idempotent pre-deploy **Cloud Run Job (`peliprism-db-migrate`)**. Never run destructive `DROP COLUMN`, `ALTER TYPE`, or table-locking `ALTER TABLE` statements in the same release as application code.
2. **Dual-Read / Dual-Write Phase:** Application revision `N` writes both legacy and new schema shapes while backfilling existing rows in throttled batches (`500` rows/tx, `< 50 ms` lock wait).
3. **Contract Phase (Release `N+1`):** Only after `100%` traffic has run cleanly on revision `N` for `>= 72 hours` without rollback, drop obsolete columns in a dedicated follow-up migration.

### Zero-Downtime Canary Rollout (`Cloud Run`)
1. Deploy new revision `REV_NEW` with `--no-traffic`; verify `/v1/health` (`API-05`) passes startup and liveness probes.
2. Shift **`10%`** traffic to `REV_NEW` for **15 minutes**. Automated Cloud Monitoring checks enforce:
   - HTTP `5xx` error rate `< 0.5%`
   - `p95` API latency `< 250 ms`
   - Zero PII-redaction filter errors or DB connection saturation.
3. Promote to **`50%`** for **15 minutes**, then **`100%`**.
4. **Instant Rollback (`< 30s`):** If any canary SLO breaches, execute:
   ```bash
   gcloud run services update-traffic peliprism-companion-api \
     --region=asia-south1 \
     --to-revisions="${PREV_HEALTHY_REV}=100"
   ```
   Zero downtime occurs because `REV_PREV` stays warm and schema changes are strictly expand-only.
