# PeliPrism AR — External & Platform Integrations
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Architecture](./ARCHITECTURE.md) · [Tech Stack](./TECH_STACK.md) · [API Spec](./API_SPEC.md) · [ADR-0001](./adr/ADR-0001-deterministic-kinematic-core.md) · [ADR-0006](./adr/ADR-0006-on-device-zero-phi-and-regulatory-boundary.md)

---

## 1. Integration Isolation Principle

PeliPrism AR draws a hard architectural firewall between **safety-critical on-device mobility (`M-01`)** and **external/cloud integrations**:
- **MVP (Hackathon):** Integrates exclusively with local **Snap Lens Studio `5.23.2`** tooling (CLAD, Lens Studio MCP, SIK, `Leaf.lspkg`, and `WorldQueryModule` hardware parity). **Zero runtime cloud APIs, `₹0/month` operational spend, zero PHI transmission.**
- **v1 (Production Clinical Path):** Adds opt-in integrations (Snap RSG Gemini Live + `/specs-asr`, ABDM HPR/PHR, Bhashini ULCA, Lenskart/LVPEI clinical workflows). Every v1 integration is strictly **non-blocking**—network outage or sandbox downtime never degrades `PeliPrismEngine.step()`.

---

## 2. Integration Matrix (MVP vs. v1)

| Integration | Scope | Purpose | Auth Mechanism | Data Exchanged | Failure Handling | Cost (`₹`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Snap Lens Studio `5.23.2` MCP + CLAD (`ls-clad`)** | **MVP (Build-Time)** | Agentic scene construction, SIK UI, procedural meshes, `/build-sfx`, Preview verification | Local loopback MCP stdio/HTTP (no portal login blocker on `5.23.2`) | Scene graph JSON, TypeScript scripts, asset commands | Hard-pin LS `5.23.2`; pre-import SIK & `Leaf.lspkg` manually to avoid `"Trust and Load"` modal stalls (`R-07`) | **`₹0`** (Free SDK) |
| **Spectacles Interaction Kit (SIK) & UI Kit** | **MVP & v1 (Runtime)** | 1-hand `5.5 cm × 5.5 cm` (`3.5°`) `PinchButton` pill (`Z = 90 cm`, `-11.5°` pitch) | Local in-process SDK | Local pinch events (`TunnelSizeButton`, `TunnelMaskButton`) | Deterministic default state (`10°`, mask OFF); keyboard/LEAF interactor parity | **`₹0`** (Bundled) |
| **Snap LEAF (`Leaf.lspkg`)** | **MVP & v1 (Test-Time)** | 6 strictly awaited end-to-end spatial tests in Lens Studio Logger (`F-08`) | Local package | Synthetic camera pose, `LeafHandInteractor` pinches, `TelemetryRingBuffer` assertions | ESLint `no-floating-promises` prevents false-green skips (`R-08`); Vitest (`24` tests) backs Core math independently | **`₹0`** (Bundled w/ CLAD) |
| **Snap `WorldQueryModule` (`/specs-world-query`)** | **MVP (Parity) & v1 (Hardware)** | 16-ray sparse annulus 3D depth hit-testing on physical `SPECS 27` (`F-09`) | Local SPECS OS hardware capability | Ephemeral 3D ray-hit coordinates + surface normals (never stored or transmitted) | Auto-falls back to `StandInHazardSource` in desktop Preview; stale depth `> 500 ms` trips `State 3: TRACKING_PAUSED` (`R-01`) | **`₹0`** (On-device) |
| **Snap Remote Service Gateway — Gemini Live (`M-02`) & `/specs-asr` (`M-03`)** | **v1 Only (`F-11`)** | Stationary-only (`v_head < 10 cm/s`) voice sign/aisle reader (`"Read ahead"`) in `en-IN`, `hi-IN`, `ta-IN`, `mr-IN` | Snap RSG managed token (zero client API keys) | Short user-triggered audio snippet + single still ROI frame (only on explicit stationary trigger; zero bystander storage) | Hard-gated off when `v_head >= 10 cm/s`; on timeout `> 1500 ms` or offline, plays neutral tone + SIK fallback; `M-01` unaffected | `₹0` sandbox / **`~₹0.15/query`** (`~₹45/user/mo` at 10 queries/day) |
| **ABDM (HPR / PHR Sandbox — India DPI)** | **v1 Only** | Verify prescribing optometrist (`prescribedByHprId`) and issue patient-controlled DPDP consent artifacts (`E-10`) | ABDM Gateway OAuth 2.0 Client Credentials + X-CM-ID | Pseudonymized HPR clinician verification + consent artifact metadata (no raw clinical video) | Local encrypted clinic calibration continues offline; HPR sync retries with exponential backoff | **`₹0`** (Government DPI API) |
| **Bhashini (ULCA — India Voice DPI)** | **v1 Only** | Regional Indian TTS/ASR localization (`hi-IN`, `ta-IN`, `mr-IN`, `te-IN`, `kn-IN`) for onboarding disclaimers (`F-10`) and `F-11` | Bhashini ULCA `ulcaApiKey` + `authorization` header (server-side proxy) | Short disclaimer/sign text strings (`<200` chars) & TTS audio buffers | Pre-bundled static on-device audio disclaimers (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`) ensure 100% offline fallback | **`₹0`** (MeitY Public DPI; infra proxy `~₹0.02/call`) |
| **LVPEI / Lenskart Clinical & Optical Pilot Integration** | **v1 Only** | Optometrist prescription handoff (`8°/10°/12°/15°` tunnel preset + prescription optical lens insert matching for `SPECS 27`) | Clinic OIDC SSO + mTLS via `API-06` (`PUT /v1/profiles/{profileId}`) | `CalibrationProfile` (`E-07`) + optional IRB `TelemetrySessionSummary` (`E-08`) | Manual SIK pinch preset selection on glasses works identically with zero clinic network dependency | `₹0` API / **~₹2,500–₹4,500** Rx insert hardware cost (partner-billed) |

---

## 3. Detailed Setup, Sandbox Access & Operational Notes

### 3.1 Snap Lens Studio `5.23.2`, CLAD & `challengepost/learn-specs` (MVP — Active Now)
- **Verified Links:**
  - Lens Studio `5.23.2` download: `https://ar.snap.com/download/v5-23-2`
  - CLAD setup & agent reference: `https://developers.specs.com/docs/clad/setup/setup-lens-studio` and `https://developers.specs.com/docs/clad/overview-section/agents-and-skills`
  - LEAF testing guide: `https://developers.specs.com/docs/clad/tools/test-your-lens-with-leaf`
  - Hackathon skill pack: `https://github.com/challengepost/learn-specs`
- **Operational Guardrails:**
  1. Never upgrade to `5.24.0`/`5.24.1` during the hackathon window (`R-07` portal login defect).
  2. Manually import `SpectaclesInteractionKit` and `Leaf.lspkg` once in Lens Studio GUI so `"Trust and Load"` modal prompts never block MCP calls.
  3. Always invoke `npx skills add challengepost/learn-specs --all -y` inside the `.esproj` root to maintain `devpost/design-brief.md` (`status: approved`).

### 3.2 `WorldQueryModule` Hardware Parity Adapter (`F-09`)
- **Documentation:** Snap Spectacles Developer Docs (`https://developers.snap.com/spectacles/about-spectacles-features/apis/world-query`).
- **Adapter Contract:** `Assets/Scripts/Adapters/WorldQueryHazardSource.ts` implements `IHazardSource` (`API-02`). It casts a **16-ray sparse annulus** spanning `10°–45°` eccentricity around the camera's `-Z` forward vector (`F_look = cameraTransform.back`), clusters valid hits (`sourceConfidence >= 0.50`, `distance <= 350 cm`, `5 cm <= Y <= 185 cm`) into caller-owned `ObstacleSnapshot` AABBs, and tracks inter-frame cluster displacement for `vel` (`isDynamic = |v| >= 10 cm/s`).
- **Preview Fallback:** When `WorldQueryModule` is unavailable in desktop Preview, `PeliPrismOrchestrator` binds `StandInHazardSource` automatically with zero changes to `Core/`.

### 3.3 v1 Snap Remote Service Gateway — Gemini Live (`M-02`) & `/specs-asr` (`M-03`)
- **Documentation:** `https://developers.snap.com/spectacles/about-spectacles-features/apis/remoteservice-gateway`
- **Strict Safety Interlock (`ADR-0001`):**
  1. Requests are **physically gated** on `len3(pose.vel) < 10 cm/s` for `>= 1.0 s` (wearer standing still) plus an explicit user voice trigger (`"Read ahead"`) or SIK pinch fallback.
  2. Output is audio-only spoken readout (zero visual clutter inside the `8°–12°` tunnel).
  3. Zero camera frames are retained server-side; continuous passive video streaming is strictly forbidden (`preview-limits.md` bystander privacy red line).

### 3.4 v1 ABDM Sandbox (HPR / PHR) — India Digital Health Integration
- **Sandbox Access:** Register organization at `https://sandbox.abdm.gov.in/` → obtain `clientId` / `clientSecret` for `dev.abdm.gov.in` Gateway → test HPR clinician lookup (`GET /v1/hpr/practitioners/{hprId}`) and Consent Manager (`E-10`) artifacts.
- **Data Minimization:** PeliPrism Companion API stores only the pseudonymized `subjectId`, clinician `prescribedByHprId`, and boolean consent flags—never raw Aadhaar numbers, clinical fundus images, or patient phone numbers.

### 3.5 v1 Bhashini (ULCA) — Indian Language Voice Accessibility
- **Sandbox Access:** Register at `https://bhashini.gov.in/ulca` → generate `userID` and `ulcaApiKey` → call Pipeline Config API (`https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline`) for `ASR` + `TTS` in `hi`, `ta`, `mr`, `te`, `kn`.
- **Latency & Offline Resilience:** Core mobility alerts (`M-01`) use **language-independent non-verbal audio** (`440 Hz` wood-tap, `880 -> 1046 Hz` urgent double-tap, `330 -> 220 Hz` pause chime) and geometry-only crescents, so PeliPrism AR works immediately across all languages even when completely offline. Bhashini is used solely for onboarding disclaimers (`F-10`) and stationary voice readouts (`F-11`).

### 3.6 v1 LVPEI / Lenskart Clinical & Optical Ecosystem
- **Clinical Rehab Workflow (LVPEI / Aravind / Sankara Nethralaya):** Low-vision optometrist (`P-03`) measures residual visual field on Humphrey/Goldmann perimetry, prescribes the closest `tunnelDiamDeg` (`8°`, `10°`, `12°`, or `15°`) via `API-06`, and runs an IRB-approved indoor mobility course with optional anonymized `API-07` telemetry.
- **Optical Prescription Inserts (Lenskart / Partner Optical Labs):** `SPECS 27` supports clip-in prescription inserts so RP/POAG wearers with refractive error maintain natural `20/20`–`20/40` see-through acuity through the waveguide without wearing stacked spectacles.
