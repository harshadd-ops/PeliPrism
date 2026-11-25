# PeliPrism AR — Team Charter, Execution Topology & Governance
> Project: PeliPrism AR · Owner: Clinical & Systems Lead · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Implementation Plan](../00-overview/IMPLEMENTATION_PLAN.md) · [Backlog](./BACKLOG.md) · [Medical Device](../06-security-compliance/MEDICAL_DEVICE.md) · [Risk Register](../06-security-compliance/RISK_REGISTER.md)

---

## 1. Core Functional Roles (4 Pillars)

`PeliPrism AR` operates at the intersection of low-vision clinical ophthalmology, deterministic real-time spatial graphics, automated test engineering, and medical-device regulatory discipline. Whether executed by a **Solo Lead Builder + AI Agent Swarm (MVP Hackathon)** or a **4-Person Clinical Engineering Team (v1 Production)**, every deliverable is owned by one of four distinct functional roles:

| Role | Core Mandate | Non-Negotiable Authority | Primary Artifacts Owned |
| :--- | :--- | :--- | :--- |
| **1. Clinical Ophthalmology Lead** | Translates Prof. Eli Peli's *Vision Multiplexing* optics, RP/POAG retinal physiology, photophobia/seizure limits, and low-vision O&M ergonomics into exact numerical constraints. | **Absolute Clinical Safety Veto** over any visual luminance, pulse rate (`> 1.8 Hz`), foveal intrusion (`< 2.8°`), or silent fail-negative behavior (`R-01`..`R-06`). | `devpost/design-brief.md`, `PRD.md`, `PERSONAS.md`, `ACCESSIBILITY.md`, `TunnelMaskOverlay.ts` spec, `<3:00` clinical pitch & video narrative |
| **2. Spatial Systems Lead** | Architects and builds the pure hexagonal TypeScript engine (`Assets/Scripts/Core/`), port interfaces (`Ports/`), 1:1 cm `TunnelCourseStandIn`, additive `HorizonRingRenderer`, spatial audio, SIK Control Pill, and `/specs-world-query` parity adapter. | **Architecture & DRY Gatekeeper** (enforces zero-allocation loops, zero Lens Studio globals in `Core/`, and zero duplicated functions under Ponytail `full`). | `Assets/Scripts/Core/*`, `Assets/Scripts/Ports/*`, `Assets/Scripts/StandIn/*`, `Assets/Scripts/Adapters/*`, `ARCHITECTURE.md`, `ADR-0001`..`ADR-0005` |
| **3. Verification / SRE Lead** | Owns test automation (`24` Vitest core tests + `6` strictly awaited LEAF scenarios), ESLint `no-floating-promises` enforcement, Red-Green mutation checks, Perfetto CPU/allocation profiling, and release freezes (`v0.9-rc1`, `v1.0.0`). | **Release & Merge Gatekeeper** (blocks any PR or tag with un-awaited LEAF promises, `< 24/24` Vitest, `< 6/6` LEAF, or `> 2.0 ms/frame` script CPU). | `tests/core/*`, `Assets/Tests/PeliPrismLeafTests.ts`, `TESTING.md`, `PERFORMANCE.md`, `CICD.md`, `RUNBOOK.md` |
| **4. Regulatory / Privacy Lead** | Enforces the non-diagnostic supplemental-aid boundary (MVP), bystander privacy *Lakshmana Rekha* (zero RGB uploads, zero PHI), ISO 14971 hazard traceability, and v1 FDA (`21 CFR 886.5540`/`886.5900`) + CDSCO (`CDSCO/MD/GD/MDSW/01/2026`) + DPDP/HIPAA roadmaps. | **Claims & Privacy Veto** (blocks any diagnostic overclaim, unauthorized efficacy claim, or bystander camera-capture code path). | `MEDICAL_DEVICE.md`, `COMPLIANCE.md`, `PRIVACY.md`, `RISK_REGISTER.md`, `SECURITY_ARCHITECTURE.md`, `ADR-0006`, Devpost copy audit |

---

## 2. Execution Mapping: MVP (Solo-with-AI-Agents) vs. v1 (4-Person Post-Hackathon Team)

To keep accountability crystal clear across both phases of the project lifecycle, the table below maps each functional role from the **Nov 25 – Dec 7, 2026 Hackathon MVP** to the **2027 Clinical Production v1** organization.

| Functional Role | MVP (Hackathon: Nov 25 – Dec 7, 2026) — **Solo Lead + AI Agent Swarm** | v1 (Production: Q1–Q4 2027) — **4-Person Core Team + Clinical Advisory** |
| :--- | :--- | :--- |
| **Clinical Ophthalmology Lead** | **Solo Lead Builder (Clinical Hat)** + Claude Code clinical checklist review against `PROJECT_BRIEF.md` & ISO 14971 (`R-01`..`R-06`). | **Dedicated Low-Vision Optometrist / Ophthalmologist (0.5–1.0 FTE)** partnering with **LVPEI (Hyderabad)** / **Aravind Eye Care** IRB Clinical Advisory Board (`P-03`). |
| **Spatial Systems Lead** | **Solo Lead Builder (Principal Dev Hat)** directing **Claude Code / Cursor** + **Snap CLAD agents** (`specs-experience-builder`, `script-author`, `editor-api-specialist`) via Lens Studio `5.23.2` MCP under Ponytail `full`. | **Principal Spatial / XR Engineer (1.0 FTE)** owning physical `SPECS 27` (`Snap OS 2.0`) `/specs-world-query`, negative-obstacle floor fusion (`F-12`), and optional `M-02`/`M-03` voice integration (`F-11`). |
| **Verification / SRE Lead** | **Solo Lead Builder (QA/SRE Hat)** + **CLAD `live-lens-tester`** + Vitest `5.1.2` + ESLint `no-floating-promises` + Perfetto profiler. | **Medical Software QA & Verification Engineer (1.0 FTE)** owning IEC 62304 Class B verification traceability matrix, automated HIL (`SPECS 27`) test rig, and CI/CD gates. |
| **Regulatory / Privacy Lead** | **Solo Lead Builder (Compliance Hat)** enforcing `ADR-0006` zero-PHI boundary and auditing README/video/Devpost copy (`PELI-28`). | **Regulatory Affairs & Privacy Specialist (0.5 FTE + external FDA/CDSCO counsel)** leading FDA Q-Sub, CDSCO Class A/B MDSW dossier, ISO 13485 QMS, and DPDP/HIPAA DPIA. |

### AI Agent Operating Guardrails (MVP Solo-with-AI Mode)
- **Human-in-the-Loop Ownership:** AI agents (`Claude Code`, `Cursor`, `CLAD`) draft code, scene hierarchy mutations, and test harnesses, but **the human Solo Lead holds sole accountability** for `devpost/design-brief.md` approval, `"Trust and Load"` package imports, Red-Green mutation checks (`PELI-23`), Perfetto inspection (`PELI-24`), and final video/submission verification (`PELI-27`–`PELI-28`).
- **Context Isolation:** When invoking CLAD `specs-experience-builder`, always pass `devpost/design-brief.md` (`status: approved`) and `Assets/Scripts/Core/PeliPrismConfig.ts` so the agent imports canonical math instead of hallucinating ad-hoc constants.

---

## 3. RACI Matrix per Workstream

> **Legend:** **R** = Responsible (executes) · **A** = Accountable (final sign-off / veto) · **C** = Consulted (input required) · **I** = Informed

| # | Workstream | Scope | Clinical Ophthalmology Lead | Spatial Systems Lead | Verification / SRE Lead | Regulatory / Privacy Lead |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **W-01** | `devpost/design-brief.md` & Optical Constants (`Z=110 cm`, `0.832`, `<=1.8 Hz`) | MVP | **A / R** | **C** | **C** | **C** |
| **W-02** | Environment Lock (`LS 5.23.2`, CLAD, MCP, Vitest, ESLint) | MVP | **I** | **A / R** | **R** | **I** |
| **W-03** | Hexagonal `Core/` Engine (`M-01`) & `Ports/` (`API-01`..`API-04`) | MVP | **C** | **A / R** | **C** | **I** |
| **W-04** | `TunnelCourseStandIn` (`-Z`), `TunnelMaskOverlay` & `StandInHazardSource` | MVP | **C** | **A / R** | **C** | **I** |
| **W-05** | `HorizonRingRenderer`, `SpatialAudioCueAdapter` & `SikControlPillAdapter` | MVP | **A** *(clinical UX)* | **R** | **C** | **I** |
| **W-06** | `State 3: TRACKING_PAUSED` Fail-Safe & Photophobia/Seizure Caps | MVP | **A** | **R** | **R** | **C** |
| **W-07** | `WorldQueryHazardSource` Hardware Parity & Privacy Boundary | MVP / v1 | **I** | **A / R** | **C** | **C** *(zero RGB)* |
| **W-08** | Dual-Layer Testing (`24` Vitest + `6` Awaited LEAF) & Red-Green Mutation | MVP | **C** | **C** | **A / R** | **I** |
| **W-09** | Perfetto Frame/Allocation Audit & Release Tags (`v0.9-rc1`, `v1.0.0`) | MVP | **I** | **C** | **A / R** | **I** |
| **W-10** | Dec 3 Live Review, `<3:00` YouTube Video & Devpost Submission Copy | MVP | **A / R** | **R** | **C** | **A** *(claims veto)* |
| **W-11** | ISO 14971 Hazard Analysis, Supplemental Disclaimer & Zero-PHI Audit | MVP / v1 | **C** | **C** | **C** | **A / R** |
| **W-12** | FDA Q-Sub, CDSCO MDSW Dossier, IEC 62304 DHF & LVPEI IRB Mobility Trial | v1 | **R** *(protocol)* | **C** | **R** *(V&V)* | **A / R** |

---

## 4. Communication Cadence

### MVP (Hackathon: Nov 25 – Dec 7, 2026) — High-Tempo Daily Checkpoint Rhythm
- **Daily Phase Kickoff (`09:00 IST`, 10 min):** Review current phase gate in `IMPLEMENTATION_PLAN.md`, active `PELI-xx` tickets in `BACKLOG.md`, and Ponytail `full` YAGNI boundaries before opening Lens Studio or invoking CLAD.
- **End-of-Day Verification Gate (`21:00 IST`, 15 min):** Run `npx tsc --noEmit && npx eslint . && npx vitest run`, verify Lens Studio Logger cleanliness, commit atomic Conventional Commits, and update ticket status.
- **External Milestone Syncs:**
  - **Dec 2:** Internal `v0.9-rc1` dry-run & Perfetto gate freeze.
  - **Dec 3 (`12:00 PM EST` / `10:30 PM IST`):** Devpost **"Will It Ship?" Live Project Review** (`https://luma.com/xcbdgdte`) with Joe Holmes & Darlyze Calixte -> immediate 30-min triage into `PELI-26`.
  - **Dec 6 (`12:00 PM EST`):** `v1.0.0` Pre-Flight Freeze (24h buffer before Dec 7 `5:00 PM EST` cutoff).

### v1 (Post-Hackathon Production Clinical Build) — Regulated Cadence
- **Daily Standup (15 min, async/sync):** Blockers across Spatial Systems, Verification/SRE, and Clinical Testing.
- **Weekly Clinical & ISO 14971 Safety Review (45 min, Wednesdays):** Review hardware mobility trial telemetry (`E-08`), false-negative/false-positive rates, and hazard-control traceability (`R-01`..`R-10`).
- **Bi-Weekly Sprint Planning & Demo (60 min):** Prioritized against FDA Q-Sub / CDSCO Class A/B milestones and LVPEI clinician feedback.
- **Incident Escalation SLA (v1 Clinical Trials):** Any P0 safety anomaly (silent tracking freeze, photophobia complaint, collision near-miss) pauses trial sessions immediately (`< 15 min` notification to Clinical Lead + Regulatory Lead) and triggers mandatory root-cause CAPA before resuming.

---

## 5. Architecture Decision Record (ADR) & Clinical-Safety Decision Process

All non-trivial technical, optical, or regulatory decisions follow the **MADR workflow** stored in `docs/03-engineering/adr/` (`ADR-0001`..`ADR-0006`, using `ADR-0000-template.md`).

```mermaid
flowchart TD
    A["1. Proposal Drafted<br/>(docs/03-engineering/adr/ADR-xxxx.md)"] --> B{"2. Clinical Safety or<br/>Regulatory Impact?<br/>(R-01..R-09)"}
    B -- Yes --> C["3a. Mandatory Dual Sign-Off:<br/>Clinical Lead + Regulatory Lead"]
    B -- No --> D["3b. Spatial Systems Lead +<br/>Verification Lead Review"]
    C --> E{"4. Veto Raised?"}
    D --> F["5. Sync Constants in<br/>PeliPrismConfig.ts & PROJECT_BRIEF.md"]
    E -- "Yes (Safety/Privacy Red Line)" --> G["Rejected / Revised<br/>(Must Close Risk First)"]
    E -- No --> F
    F --> H["6. Verify with Vitest (24+) &<br/>LEAF (6+) -> Mark Status: Accepted"]
```

### Decision-Making Rules
1. **Clinical & Privacy Vetoes Are Non-Overridable:** Neither schedule pressure nor aesthetic preference can override a Clinical Ophthalmology Lead veto (e.g., increasing urgent flicker above `1.8 Hz`, intruding into the `2.8°` central fovea, or disabling `State 3: TRACKING_PAUSED`) or a Regulatory / Privacy Lead veto (e.g., uploading raw bystander camera frames or making unverified diagnostic claims).
2. **Two-Way Door vs. One-Way Door Decisions:**
   - **Two-Way Doors** (e.g., Preview corridor wall matte shade, audio waveform envelope): Spatial Systems Lead decides immediately under Ponytail `full`, logs in commit message, and re-runs tests.
   - **One-Way Doors** (e.g., replacing deterministic `M-01` with an LLM, changing coordinate handedness, altering optical ring formula, adding cloud PHI storage): Require a written ADR in `docs/03-engineering/adr/`, update to `PROJECT_BRIEF.md`, and formal sign-off per the diagram above.
3. **Single-Truth Propagation Rule:** An ADR is not considered `Accepted` until its constants are reflected identically in `Assets/Scripts/Core/PeliPrismConfig.ts`, `docs/00-overview/PROJECT_BRIEF.md`, `devpost/design-brief.md`, and automated test assertions.
