# Incident Response & Operational Runbook
> Project: PeliPrism AR · Owner: Principal SRE & Cloud Infrastructure Engineer · Status: Draft v0.1 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [CI/CD](./CICD.md) · [Infrastructure](./INFRASTRUCTURE.md) · [Deployment](./DEPLOYMENT.md) · [Observability](./OBSERVABILITY.md)

---

## 1. On-Call Basics & Escalation Structure

| Phase | Primary On-Call | Secondary / Clinical Escalation | Alert Channels |
| :--- | :--- | :--- | :--- |
| **MVP (Hackathon — Nov 25 to Dec 7, 2026)** | Solo Lead Builder (Principal Dev + SRE) | Senior Ophthalmologist Clinical Advisor (same lead in solo hackathon mode) | GitHub Actions email/Slack + local Lens Studio Logger |
| **v1 (Production Clinical Platform)** | 24/7 SRE Primary Rotation (PagerDuty) | Clinical Safety Officer (MD/OD) + Data Protection Officer (DPO) + Legal Counsel | GCP Cloud Monitoring → PagerDuty → Dedicated Incident Slack `#peliprism-sev` |

> **Golden Operational Principle:** In v1, **on-device deterministic mobility (`M-01`) has zero runtime dependency on the cloud**. Any cloud incident (`PB-08`, `PB-09`) is isolated from patient collision protection — verify on-device continuity first, then remediate the companion service calmly.

---

## 2. Incident Severity Levels (`SEV1`–`SEV4`, Including Clinical Safety)

| Severity | Classification | Concrete Examples | Initial Ack SLA | Update Cadence | Target Resolution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`SEV1-CLINICAL`** | **Patient Safety Adverse Event / Regulatory Emergency** | Silent SLAM dropout failing to trigger `State 3: TRACKING_PAUSED` (`R-01`); urgent pulse `> 2.0 Hz` seizure hazard (`R-06`); luminance cap bypass causing RP photophobia (`R-03`); `M-02` voice driving collision cues; confirmed patient injury or unauthorized PHI/DPDP breach | **`<= 10 min`** | Every `30 min` | Rollout halt `<= 15 min`; CAPA & regulatory notice per statutory clock |
| **`SEV1-INFRA`** | **Critical Availability / Security Breach** | Confirmed unauthorized access to `asia-south1` DB, active DDoS bypassing Cloud Armor, CERT-In reportable cyber incident, or total `API-05`–`08` outage during clinic hours | **`<= 15 min`** | Every `30 min` | Mitigation `<= 1 hour`; CERT-In report `< 6 hours` |
| **`SEV2`** | **Major Degradation (Workaround Exists)** | `5xx` error rate `1%–5%`, Cloud SQL failover, Gemini Live (`M-02`) outage (SIK pinch works), or Lens Studio CI broken blocking release | **`<= 30 min`** | Every `1 hour` | `<= 4 hours` |
| **`SEV3`** | **Minor Defect / Non-Urgent Ops** | Elevated p95 latency (`250–500 ms`), non-critical LEAF UI spacing drift, single stale staging backup | **`<= 4 hours`** | Daily | Next business day |
| **`SEV4`** | **Low / Cosmetic / Housekeeping** | Documentation link drift, minor dependency patch advisory (`low/moderate`) | Next business day | Weekly | Next sprint |

---

## 3. Playbooks for Top 10 Operational & Clinical Failures

### Playbook 1 (`PB-01`): Lens Studio `5.24.x` Portal Login Block (`R-07`)
- **Symptom:** Lens Studio fails to sign into the Snap/SPECS developer portal or rejects `SPECS 27` pairing after an auto-update to `5.24.x`.
- **Immediate Triage:** Check `Help -> About Lens Studio`. If version `!= 5.23.2`:
  1. Close Lens Studio completely and kill leftover processes (`Get-Process *LensStudio* | Stop-Process -Force`).
  2. Uninstall `5.24.x` via Windows Apps & Features.
  3. Reinstall pinned **Lens Studio `5.23.2`** from the verified local archive (`installers/LensStudio-5.23.2.exe`).
  4. Disable automatic updates in Lens Studio preferences.
- **Verification:** Launch `PeliPrismAR.esproj`, confirm clean sign-in and `6/6` LEAF pass.

### Playbook 2 (`PB-02`): `"Trust and Load"` Modal Stalling Lens Studio MCP / CLAD (`R-07`)
- **Symptom:** `ls-clad` or MCP tool calls hang indefinitely waiting for Lens Studio response when importing `SpectaclesInteractionKit` or `Leaf.lspkg`.
- **Immediate Triage:**
  1. Bring the Lens Studio `5.23.2` window to foreground; inspect for a blocking `"Trust and Load"` modal dialog.
  2. Click **Trust and Load** manually.
  3. Cancel the stalled MCP command (`Ctrl+C`), verify `Packages/` contains unpacked `SpectaclesInteractionKit` and `Leaf.lspkg`, save the `.esproj`, and re-run the CLAD command.
- **Prevention:** Always pre-import `SIK` and `Leaf.lspkg` manually on fresh workspace clones before starting automated CLAD loops.

### Playbook 3 (`PB-03`): Silent SLAM / Depth Tracking Loss (`R-01`)
- **Symptom:** Wearer moves head or sensors are occluded, `CLEAR_PATH` shows `0` pixels, and **`State 3: TRACKING_PAUSED`** fails to appear. *(Triggers `SEV1-CLINICAL` in v1.)*
- **Immediate Triage:**
  1. Inspect `TelemetryRingBuffer` (`E-08`) transition log: verify whether `tracking_valid` flipped `false` or whether `PoseProvider` passed stale/NaN vectors.
  2. Run `npx vitest run -t "TRACKING_PAUSED"` to confirm `PeliPrismEngine` handles `trackingValid = false`, `NaN` positions, and `dtSec <= 0` deterministically.
  3. On `SPECS 27` / Preview, verify `PoseProvider.samplePose()` checks `isFiniteVec3()` and marks `trackingValid = false` whenever SLAM confidence drops or depth raycasts return `0` hits for `> 500 ms`.
- **Verification:** Confirm `12 o'clock` Slate-Amber (`#D9A05B`, `35%` alpha) broken ring renders within 1 frame and descending audio chime (`330 -> 220 Hz`, `5s` debounce) plays; LEAF Scenario 6 passes.

### Playbook 4 (`PB-04`): False-Green LEAF Test Suite (`R-08`)
- **Symptom:** LEAF logs `PASS` in `< 50 ms` without visibly moving the camera or triggering SIK buttons in Preview.
- **Root Cause:** Un-awaited async `interactor.trigger()`, `interactor.drag()`, or `interactor.hover()` promise exited the test runner before assertions executed.
- **Immediate Triage:**
  1. Run CI Guard 2 and ESLint locally:
     ```powershell
     npm run lint
     ```
  2. Inspect `Assets/Tests/PeliPrismLeafTests.ts` for any missing `await` before `interactor.*` or helper promises.
  3. **Execute Mandatory Red-Green Mutation Test:** Temporarily invert `TTC_CAUTION_SEC` from `2.50` to `0.01`, re-run LEAF, confirm Scenario 2 **fails loudly**, then restore `2.50` and verify `6/6` green.

### Playbook 5 (`PB-05`): OBS Studio Frame Drops / Audio Desync During Demo Recording
- **Symptom:** Recorded `< 3:00` YouTube Preview video stutters (`< 60 FPS`), clips audio taps, or shows black capture window.
- **Immediate Triage:**
  1. Switch OBS encoder to **NVIDIA NVENC H.264** (or Apple VideoToolbox), Rate Control **`CBR 12,000 Kbps`**, Keyframe Interval `2s`, Preset `P5`, `1920×1080 @ 60 FPS`.
  2. Disable Windows Hardware-Accelerated GPU Scheduling (HAGS) / Xbox Game Bar overlay; set OBS Process Priority to `Above Normal`.
  3. Capture Lens Studio Preview via **Window Capture (Windows 10/11 Capture Method)** instead of Display Capture; set audio sample rate to `48 kHz` stereo so HRTF spatial wood-taps (`440 Hz` / `880 -> 1046 Hz`) preserve left/right azimuth separation.
  4. **Fallback:** Use NVIDIA ShadowPlay / Windows Snipping Video Recorder on Preview + re-mux narration track in FFmpeg.

### Playbook 6 (`PB-06`): Zero-Velocity Lean-In or Parallel-Wall False Alarm Regression (`R-04`, `R-05`)
- **Symptom:** Standing wearer leaning toward a counter (`v ≈ 0`) gets no warning, OR walking straight down a `220 cm` hallway triggers false cues on parallel walls.
- **Immediate Triage:**
  1. Run `npx vitest run` and check `PeliPrismConfig.ts` constants against `PROJECT_BRIEF.md §4`:
     - `PROXIMITY_FLOOR_CM === 65` (catches zero-velocity lean-in regardless of `TTC = ∞`).
     - `BODY_CLEARANCE_RADIUS_CM === 45` (suppresses parallel walls outside `|X| > 45 cm` Minkowski corridor).
     - `MIN_CLOSING_SPEED_CM_S === 15`, `BODY_Y_MIN_CM === 5`, `BODY_Y_MAX_CM === 185`.
  2. Verify `TunnelCourseStandIn` uses Lens Studio native **`-Z` forward (`F_look = cameraTransform.back`)** (`ADR-0003`)—a sign flip on `Z` turns receding obstacles into approaching hazards.

### Playbook 7 (`PB-07`): Optical Alignment Drift / Foveal Occlusion (`ADR-0004`)
- **Symptom:** Crescent arcs intrude into the central `2.8°` fovea or vanish outside the patient's `8°/10°/12°` tunnel, or SIK Control Pill clips the bottom FOV edge.
- **Immediate Triage:**
  1. Verify `computeHorizonRingRadiusCm()` uses `Z_focal = 110 cm` and `RING_INSET_RATIO = 0.832`:
     - `8° -> 6.40 cm`, `10° -> 8.00 cm`, `12° -> 9.61 cm` (all strictly `>= 5.38 cm` `FOVEA_EXCLUSION_DEG = 2.8°`).
  2. Verify `SIKControlPill` local transform is `Z = -90 cm` (`90 cm` forward along `-Z`), `Y = -18.3 cm` (`-11.5°` pitch), pill `22 × 6 cm`, pinch buttons `5.5 × 5.5 cm`.
  3. Confirm `HorizonRingRenderer` imports `computeHorizonRingRadiusCm` directly from `Assets/Scripts/Core/MathPrimitives.ts` (zero duplicated magic numbers).

### Playbook 8 (`PB-08`): v1 Clinic Companion API Outage (`5xx` / Cloud SQL Exhaustion)
- **Symptom:** `ALT-04` (`5xx > 1%`) or `ALT-06` (Cloud SQL CPU `> 85%`) fires in GCP `asia-south1`.
- **Immediate Triage:**
  1. **Confirm Patient Mobility Unimpacted:** `M-01` runs air-gapped on `SPECS 27`; no patient loses collision protection.
  2. Check recent deployment in Cloud Run and rollback traffic immediately if correlated (`< 30s`):
     ```bash
     gcloud run revisions list --service=peliprism-companion-api --region=asia-south1 --limit=5
     gcloud run services update-traffic peliprism-companion-api \
       --region=asia-south1 --to-revisions="<LAST_GOOD_REV>=100"
     ```
  3. Inspect Cloud Logging (`severity>=ERROR`) and Cloud SQL active queries (`pg_stat_activity`). If read load spikes, scale `max_instance_count` or fail over to Regional HA standby (`gcloud sql instances failover peliprism-pg-prod`).

### Playbook 9 (`PB-09`): v1 Gemini Live (`M-02`) Latency Spike, Cost Runaway, or Velocity Gate Breach
- **Symptom:** `ALT-07` (`velocity_gate_violation_total >= 1`), `ALT-08` (daily spend `> 100%`), or `M-02` `p95 > 4s`.
- **Immediate Triage:**
  1. **Immediate Circuit Breaker:** Flip remote feature flag `ENABLE_VOICE_GEMINI_LIVE=false` in Secret Manager / Remote Config (`< 60s` propagation). Wearers automatically fall back to deterministic `5.5 cm` SIK pinch UI; `M-01` collision cues remain 100% unaffected.
  2. If triggered by `ALT-07` (`v_head >= 10 cm/s` violation), escalate to **`SEV1-CLINICAL`**, pull the offending Lens version from rollout, and patch the client velocity gate with a regression Vitest case before re-enabling.
  3. If triggered by `ALT-08` (cost spike), audit Snap RSG per-device quota (`max 30 queries/day`) and verify 10-second debounce timer.

### Playbook 10 (`PB-10`): Photophobia or Seizure Flicker Safety Regression (`R-03`, `R-06`)
- **Symptom:** Report or telemetry (`ALT-03`) indicates cue brightness exceeds `LightingProfile` cap (`30 / 120 / 600 cd/m²`), fade-in `< 100 ms`, or pulse rate `> 2.0 Hz`.
- **Immediate Triage (`SEV1-CLINICAL`):**
  1. Immediately halt Lens Store / Clinic MDM rollout; issue urgent user advisory to switch `LightingProfile` to `Dim (gain 0.35)` or pause use until hotfix.
  2. Audit `PeliPrismConfig.ts` (`URGENT_PULSE_HZ = 1.8`, `FADE_IN_MS = 100`, `LIGHTING_PROFILES`) and shader uniforms (`HorizonRingRenderer`).
  3. Re-verify on `SPECS 27` hardware with spot photometer + oscilloscope photodiode, open **IEC 62304 CAPA** and **ISO 14971** hazard review, and notify CDSCO Materiovigilance (PvPI) / FDA MedWatch if any adverse patient event occurred.

---

## 4. CERT-In 6-Hour Cyber Incident Reporting Procedure (v1 India Cloud)

Applicable to **v1 Clinic Companion** operations in India under **CERT-In Directions dated 28 April 2022** (MVP is air-gapped with zero cloud servers):

- **Reportable Incidents (Annexure-I Subset):** Unauthorized access to `asia-south1` IT systems/Cloud SQL, data breach/leak of `E-07`/`E-10`, targeted scanning/exploitation of `API-05`–`API-08`, DDoS impacting clinic service availability, supply-chain compromise of CI/CD or container artifacts, or malware/ransomware.
- **Strict 6-Hour Execution Timeline:**
  1. **`T+0 min` (Detection):** Declare `SEV1-INFRA` / `SEV1-CLINICAL`; assign Incident Commander (Principal SRE) and Legal/DPO Lead.
  2. **`T+0 to T+60 min` (Containment & Evidence Preservation):** Revoke compromised IAM sessions/keys, isolate affected Cloud Run revisions, and export immutable logs from **`peliprism-certin-audit-180d`** (`asia-south1`) with SHA-256 checksums.
  3. **`T+1h to T+3h` (Draft Report):** Complete CERT-In Cyber Security Incident Reporting Form (incident type, UTC/IST timestamps, affected GCP resources, IOCs, root cause hypothesis, containment actions taken).
  4. **`T+3h to T+5h` (Executive & Legal Sign-Off):** Principal SRE + Clinical Safety Officer + Legal review and approve submission.
  5. **`< T+6h` (Mandatory Submission):** Submit via **`incident@cert-in.org.in`** (or official CERT-In portal `https://www.cert-in.org.in`, 24×7 helpline `1800-11-4949`), log submission receipt ID in the Incident Ticket, and provide follow-up RCA updates as requested by CERT-In.

---

## 5. DPDP Act 2023 72-Hour Personal Data Breach Notification Procedure (v1)

If any unauthorized processing, disclosure, or loss affects personal data (`E-10` clinical consent or linked `E-07` profiles) in v1:

1. **Detection & Containment (`<= 4 hours`):** Stop exfiltration, rotate Cloud KMS/Secret Manager credentials, preserve forensic snapshot in `asia-south1`.
2. **Scope Assessment (`<= 24 hours`):** Determine exact affected Data Principals (patients/guardians), data fields exposed, and whether CMEK encryption rendered exposed ciphertext unreadable.
3. **Notification to Data Protection Board of India (DPBI) (`<= 72 hours` internal SLA, promptly per DPDP § 8(6)):** Submit formal breach intimation detailing nature, extent, timing, likely impact, and remediation measures.
4. **Notification to Every Affected Data Principal (`<= 72 hours`):** Send plain-language, accessible notice (screen-reader-compatible HTML + SMS/email in English and patient's preferred Indian language: Hindi/Tamil/Marathi/Telugu) stating what occurred, safety steps for the patient, and DPO grievance contact details.
5. **Global Cross-Reference (if operating outside India):** Trigger parallel **EU GDPR 72-hour** supervisory authority notification and **US HIPAA Breach Notification Rule** (individuals without unreasonable delay and `<= 60 days`; HHS OCR immediately if `>= 500` individuals).

---

## 6. Backup, Restore & Disaster Recovery (`RPO` / `RTO`)

| Environment | Primary Store | Backup Mechanism | RPO | RTO | Verification Cadence |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MVP (Hackathon)** | Local Git repo + Lens Studio `.esproj` | GitHub `main` remote + tagged release zip + offline encrypted USB/SSD copy | `1 commit` (`<= 15 min`) | `10 min` | Every milestone commit |
| **v1 Cloud (`asia-south1`)** | Cloud SQL PostgreSQL 16 (Regional HA) | Daily CMEK automated snapshots (30d) + continuous WAL PITR (7d) replicated to **`asia-south2` (Delhi)** | **`<= 15 min`** | **`<= 1 hour`** | Quarterly automated restore drill into `peliprism-stg-in` |

### Cloud SQL Point-in-Time Recovery (PITR) Runbook Command (v1)
```bash
# Restore peliprism-pg-prod to an exact pre-corruption timestamp into a fresh instance in asia-south1 (or asia-south2 for regional DR)
gcloud sql instances clone peliprism-pg-prod peliprism-pg-prod-recovery \
  --point-in-time="2027-03-15T10:15:00.000Z" \
  --region=asia-south1
# Verify row counts & schema integrity before switching Cloud Run DB connection secret and re-running smoke tests.
```

---

## 7. Dec 3 Live Review & Dec 7 Demo-Day Emergency Plan

### Key Deadlines
- **Live Project Review (Zoom):** **Dec 3, 2026 — 12:00 PM EST (`10:30 PM IST`)** (`https://luma.com/xcbdgdte`)
- **Final Devpost Submission Cutoff:** **Dec 7, 2026 — 5:00 PM EST (`Dec 8, 3:30 AM IST`)**

### Pre-Flight Freeze Checklist (`T-24h` and `T-2h`)
1. **Code Freeze (`T-12h`):** Freeze `main`, tag `v0.1.0-rc` (Dec 2) / `v0.1.0-hackathon` (Dec 7), confirm `24/24` Vitest + `6/6` LEAF + green GitHub Actions.
2. **Duplicate Safety Copy (`T-6h`):** Copy the entire working repo folder (`peliprism-ar/`) to a clean sibling folder `peliprism-ar-frozen-backup/` so no accidental edit during rehearsal can break the live demo `.esproj`.
3. **Pre-Recorded Golden Video (`T-4h`):** Keep an already-rendered, audio-verified `1080p60` uncut 45-second traversal MP4 open in VLC/Media Player AND already uploaded as **Unlisted** on YouTube (ready to switch to **Public** with 1 click).
4. **Dual Network Ready (`T-30m`):** Primary wired broadband + tested 5G phone USB tethering hotspot on standby.

### Live Failure Contingency Matrix (Zero Panic Protocol)

| Live Failure Scenario | Immediate 15-Second Recovery Action |
| :--- | :--- |
| **Lens Studio `5.23.2` crashes or lags during Dec 3 Zoom share** | Seamlessly share VLC playing the pre-recorded uncut 45s 1080p60 Preview clip while explaining live, and keep VS Code terminal open to run `npx vitest run` (`< 300 ms`) live for technical proof. |
| **Zoom screen share drops stereo spatial audio** | Enable Zoom `Share Sound -> Stereo (High Fidelity)`; if still mono, narrate the azimuth audio panning and point judges to the YouTube HD upload where stereo wood-taps are preserved. |
| **Primary Wi-Fi drops during Dec 3 review or Dec 7 upload** | Switch immediately to USB-tethered 5G hotspot; YouTube video is already pre-uploaded so Devpost submission takes `< 60 seconds` even on low bandwidth. |
| **Devpost submission portal slows down near 5:00 PM EST** | Submit a complete valid draft at **2:00 PM EST (T-3h)** and only refine text if needed—never wait until the final 30 minutes. |
