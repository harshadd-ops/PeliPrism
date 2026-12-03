# MAP.md — PeliPrism AR Repository & Documentation Map
> Project: PeliPrism AR · Owner: Clinical & Systems Lead · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [README](./README.md) · [PROJECT_BRIEF](./docs/00-overview/PROJECT_BRIEF.md) · [CLAUDE.md](./CLAUDE.md) · [IMPLEMENTATION_PLAN](./docs/00-overview/IMPLEMENTATION_PLAN.md)

---

## 1. Full Directory Tree (Actual Files on Disk)

```text
peliprism-ar/
├── README.md                                  # Front door: problem, demo overview, quick start, features, team & licence
├── MAP.md                                     # This navigation map: full tree, lookup table, dependency graph & reading orders
├── CLAUDE.md                                  # Authoritative AI agent rules: commands, Ponytail full, DRY registry, clinical invariants
├── AGENTS.md                                  # Cross-agent pointer to CLAUDE.md, PROJECT_BRIEF, IMPLEMENTATION_PLAN & design-brief
├── CONTRIBUTING.md                            # Local setup, Conventional Commits, clinical safety PR template & DoD
├── SECURITY.md                                # Security & clinical safety vulnerability policy (SEV1 SLAs, CERT-In 6h, DPDP 72h)
├── CHANGELOG.md                               # Keep a Changelog history (Unreleased + v0.1.0 baseline)
├── CODE_OF_CONDUCT.md                         # Contributor Covenant v2.1 ("Nothing About Us Without Us" low-vision pledge)
├── .env.example                               # Grouped environment config (MVP = 100% air-gapped; v1 companion/ABDM/RSG placeholders)
├── .github/
│   └── workflows/
│       ├── ci.yml                             # Node 26.13.1 CI: zero-LS-in-Core guard, LEAF await guard, tsc, 24 Vitest core tests
│       └── security.yml                       # npm audit, Gitleaks secret scan, CodeQL TypeScript SAST, OpenAPI lint
├── api/
│   └── openapi.yaml                           # OpenAPI 3.1.0 spec for optional v1 Clinic Companion REST API (API-05..API-08, port 8787)
├── devpost/
│   ├── brand/                                 # Canonical Monolith Optical Aperture SVGs (tile/stage/dark/light/mono/waveguide/lockups)
│   │   └── exports/                           # 9 PNG icon sizes (16..1024 px) + 960x256 dark/light lockup PNGs
│   └── design-brief.md                        # Mandatory Learn AR with SPECS plan-lens brief (status: approved, 6 LEAF Done Criteria)
├── Assets/                                    # Lens Studio 5.23.2 runtime assets (scaffolded for Phase 1–4 implementation)
│   ├── Audio/.gitkeep                         # Bundled /build-sfx audio clips (wood-tap caution, double-pulse urgent, pause chime)
│   ├── Materials/.gitkeep                     # Additive waveguide materials (#000000 = transparent, <= 1.8 Hz shader)
│   ├── Scripts/
│   │   ├── Core/.gitkeep                      # 100% pure TS single source of truth (0 LS imports; 6 canonical modules in Phase 1)
│   │   ├── Ports/.gitkeep                     # Thin hexagonal interfaces (PeliPrismPorts.ts: API-01..API-04)
│   │   ├── Adapters/.gitkeep                  # Lens Studio 5.23.2 / SIK / Audio / WorldQuery / Orchestrator adapters
│   │   └── StandIn/.gitkeep                   # 1:1 cm TunnelCourseStandIn (-Z forward) & toggleable RP TunnelMaskOverlay
│   ├── Tests/.gitkeep                         # 6 strictly awaited Snap LEAF scenarios (PeliPrismLeafTests.ts + LeafIndex.ts)
│   └── Textures/
│       └── peliprism_lens_icon_1024.png       # Full-bleed 1024x1024 Monolith Optical Aperture Lens Studio project/store icon
├── Packages/.gitkeep                          # Locked SpectaclesInteractionKit (SIK) & Leaf.lspkg manifests
├── tests/
│   └── core/.gitkeep                          # 24 Vitest 5.1.2 core & 500-seed SO(3) tests (strictly outside Assets/)
├── scripts/
│   ├── .gitkeep                               # Local automation & guard scripts (Phase 0–6)
│   ├── generate-audio-cues.mjs                # Procedural WAV audio cue generator
│   └── generate_brand_assets.py               # Deterministic brand SVG generator, headless Chromium/PIL rasterizer & pixel/margin verifier
├── infra/.gitkeep                             # Optional v1 GCP asia-south1 Terraform/Pulumi IaC (Phase post-MVP)
└── docs/
    ├── 00-overview/
    │   ├── PROJECT_BRIEF.md                   # SINGLE SOURCE OF TRUTH: IDs, reconciled optical/kinematic constants, stack, risks
    │   ├── IMPLEMENTATION_PLAN.md             # Claude + Ponytail full Phase 0–6 build playbook (zero duplication, gates, YAGNI)
    │   ├── HACKATHON_PLAN.md                  # Day-by-day & hour-by-hour plan (Nov 25 -> Dec 3 Live Review -> Dec 7 cutoff)
    │   ├── PITCH.md                           # 3-min Jobs pitch, 30-sec Karp ontology, <3:00 video shot list, 24 Judge Q&As
    │   └── VISION.md                          # 1/5/10-year clinical mobility vision, Sattvic principles & impact thesis
    ├── 01-product/
    │   ├── PRD.md                             # Full functional (F-01..F-12) & non-functional requirements, MVP vs v1/v2 scope
    │   ├── PERSONAS.md                        # Grounded clinical & evaluator personas (P-01 Ananya, P-02 Rameshwar, P-03 Meera, P-04 Judges)
    │   ├── USER_JOURNEYS.md                   # Current vs future Mermaid journeys, moments of truth & edge cases (incl. TRACKING_PAUSED)
    │   ├── USER_STORIES.md                    # Epics -> US-01..US-18 with Gherkin acceptance criteria & estimates
    │   ├── FEATURES.md                        # Feature matrix (F-01..F-12), MoSCoW, dependencies, flags & clinical guardrails
    │   ├── ROADMAP.md                         # Hackathon -> 30/60/90d -> IRB RCT (LVPEI/Aravind/Schepens) -> FDA/CDSCO/VA/ADIP
    │   ├── METRICS.md                         # North-star Obstacle Contact Rate, AARRR funnel & zero-PII local telemetry taxonomy
    │   └── COMPETITIVE_ANALYSIS.md            # Peli prisms, eSight, IrisVision, OrCam, Seeing AI, Round 1 Footlight & defensible moat
    ├── 02-design/
    │   ├── DESIGN_SYSTEM.md                   # Additive waveguide physics, luminance caps, colorblind/tritanopia dual-coding, <=1.8 Hz motion
    │   ├── BRAND_LOGO_SPEC.md                 # Monolith Optical Aperture brand mark, parametric 512x512 SVG geometry, lockups & export spec
    │   ├── UI_SPEC.md                         # ASCII wireframes & state specs for States 0/1A/1B/2/3, SIK pill, Tunnel Mask & disclaimer
    │   ├── ACCESSIBILITY.md                   # WCAG 2.2 AA, SC 2.3.1 seizure cap, RP photophobia, tremor-safe 5.5 cm targets, RPwD/GIGW
    │   └── LOCALIZATION.md                    # en-IN/hi/mr/ta/te/bn audio-first prompts, /specs-asr, Bhashini/IndicTrans2 & Noto Indic
    ├── 03-engineering/
    │   ├── ARCHITECTURE.md                    # C4 diagrams, hexagonal boundaries, DRY registry, -Z math, sequence & failure diagrams
    │   ├── TECH_STACK.md                      # Pinned Nov 2026 versions (LS 5.23.2, Node 26.13.1, Vitest 5.1.2, TS 5.8, CLAD, SIK, LEAF)
    │   ├── DATA_MODEL.md                      # Mermaid ER diagram (E-01..E-10), TS structs, RAM vs v1 Postgres, PII & retention rules
    │   ├── API_SPEC.md                        # Internal TS Ports (API-01..API-04) + v1 Companion REST endpoints (API-05..API-08)
    │   ├── INTEGRATIONS.md                    # Lens Studio MCP/CLAD, SIK, LEAF, WorldQuery, v1 RSG Gemini/ASR, ABDM, Bhashini, LVPEI
    │   ├── FRONTEND.md                        # Spatial presentation layer: HorizonRingRenderer, Mask, SIK pill, SpatialAudio, StandIn
    │   ├── BACKEND.md                         # Pure TS deterministic engine, GazeAckLatch, TelemetryRingBuffer & v1 companion service
    │   ├── CODING_STANDARDS.md                # Strict TS 5.8 + Ponytail full rules, DRY ban, zero-alloc hot path, shortcut: tags, ESLint
    │   ├── GIT_WORKFLOW.md                    # Trunk/GitHub Flow, Conventional Commits, CLAD commit hygiene, tagging & SemVer
    │   ├── TESTING.md                         # Dual-layer verification: 24 Vitest core/SO(3) tests + 6 awaited LEAF scenarios & mutation gate
    │   ├── PERFORMANCE.md                     # 60 FPS (<=16.67 ms), Core <=0.20 ms, 0 B/frame GC, Perfetto 120s load gates & draw budgets
    │   ├── ENVIRONMENT_SETUP.md               # Windows/macOS/Linux setup, LS 5.23.2 pin, SIK/LEAF pre-import & troubleshooting
    │   └── adr/
    │       ├── ADR-0000-template.md           # MADR decision record template
    │       ├── ADR-0001-deterministic-kinematic-core.md            # Pure kinematic M-01 vs LLM in mobility safety loop
    │       ├── ADR-0002-hexagonal-dry-ports-separation.md          # Pure Core/ + 4 thin Ports vs Lens Studio globals
    │       ├── ADR-0003-lens-studio-5232-minus-z-contract.md       # LS 5.23.2 hard pin + native -Z basis-agnostic math
    │       ├── ADR-0004-scotoma-inset-and-tracking-paused-failsafe.md # RING_INSET_RATIO=0.832 + State 3 fail-safe
    │       ├── ADR-0005-dual-layer-vitest-and-leaf-verification.md # 24 Vitest + 6 awaited LEAF verification pyramid
    │       └── ADR-0006-on-device-zero-phi-and-regulatory-boundary.md # Air-gapped MVP + supplemental-aid regulatory scope
    ├── 04-ai/
    │   ├── MODELS.md                          # Model cards for M-01 (deterministic core), M-02 (v1 stationary Gemini Live), M-03 (v1 ASR)
    │   ├── PROMPTS.md                         # Versioned v1 stationary sign-reader prompt, zero-privilege schema & physical prompt-injection defense
    │   ├── AI_EVALS.md                        # 24 Vitest + 500-seed SO(3) + 6 LEAF MVP evals; v1 Indian signage/ASR/red-team suites
    │   ├── DATA_PIPELINE.md                   # Synthetic CourseFixtures (MVP) vs v1 anonymized IRB telemetry pipeline & 1-tap erasure
    │   └── RESPONSIBLE_AI.md                  # Clinical fairness, explainability, HITL calibration, MeitY/ICMR 2023 & EU AI Act Art. 3(1)
    ├── 05-ops/
    │   ├── CICD.md                            # CI/CD Mermaid diagram, inline workflows, LEAF manual gate, environments & rollback
    │   ├── INFRASTRUCTURE.md                  # ₹0 on-device MVP vs v1 GCP asia-south1 (Mumbai) IaC, Cloud Run, Postgres 16 & KMS CMEK
    │   ├── DEPLOYMENT.md                      # Lens Studio 5.23.2 MVP deploy/submission + IEC 62304 controlled v1 release process
    │   ├── OBSERVABILITY.md                   # 256-slot TelemetryRingBuffer, Perfetto gates, v1 OpenTelemetry & CERT-In 180d logs
    │   ├── RUNBOOK.md                         # SEV1–SEV4 playbooks (LS 5.24 trap, modal stall, SLAM loss, false-green LEAF), CERT-In 6h / DPDP 72h
    │   └── COST.md                            # ₹/$ unit economics at 100 / 10k / 1M users (₹0 MVP core; $400 SPECS vs $5k eSight)
    ├── 06-security-compliance/
    │   ├── SECURITY_ARCHITECTURE.md           # Air-gapped MVP + v1 OIDC/OTP/CMEK, OWASP Top 10 + LLM Top 10, zero bystander capture
    │   ├── THREAT_MODEL.md                    # Trust-boundary DFD, STRIDE per component (incl. -Z spoof, IR spoof, sign injection), abuse cases
    │   ├── PRIVACY.md                         # E-01..E-10 inventory, DPDP Rules 2025 timeline & consent notices, <18 guardian consent, DPIA
    │   ├── COMPLIANCE.md                      # Full India & global law matrix (DPDP, CERT-In, CDSCO, FDA 21 CFR 886, EU MDR, HIPAA, RPwD)
    │   ├── MEDICAL_DEVICE.md                  # Dedicated SaMD dossier: FDA/CDSCO/EU MDR, IEC 62304 Class B, ISO 14971 H1–H8, IRB protocol
    │   └── RISK_REGISTER.md                   # Master R-01..R-12 register (ISO 14971 clinical hazards + Munger pre-mortem + delivery risks)
    ├── 07-business/
    │   ├── BUSINESS_MODEL.md                  # Lean canvas, B2C ₹499/$19 + humanitarian ₹0/₹149 + B2B clinic/VA/ADIP reimbursement
    │   ├── GTM.md                             # LVPEI/Aravind/FFB/XRI beachhead, Lenskart clinics, India ADIP/GeM & US VA/VR channels
    │   ├── FINANCIALS.md                      # CAC/LTV/88%+ gross margin, 3-year ₹/$ projections & BIRAC/MeitY/NIH/Snap grants
    │   └── IMPACT.md                          # Theory of change, clinical dignity metrics, UN SDG 3/10/11 & grounded patient stories
    └── 08-project/
        ├── BACKLOG.md                         # Epics E1–E6 -> 28 ready-to-paste GitHub Issues (PELI-01..PELI-28) across Phases 0–6
        ├── TEAM.md                            # 4 functional roles, Solo+AI (MVP) vs 4-person (v1) mapping, RACI matrix & ADR cadence
        └── GLOSSARY.md                        # Ophthalmology, spatial AR/SPECS, Indian DPI/regulatory & PeliPrism canonical IDs
```

---

## 2. "Where Do I Find...?" Quick Lookup Table

| Question | Go Directly To |
| :--- | :--- |
| What are the exact reconciled ring radii (`6.40/8.00/9.61 cm`), SIK pill pitch (`-11.5°`), and all IDs? | [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) |
| How do I build this phase-by-phase with Claude + Ponytail `full` without duplicating a single function? | [`docs/00-overview/IMPLEMENTATION_PLAN.md`](./docs/00-overview/IMPLEMENTATION_PLAN.md) & [`CLAUDE.md`](./CLAUDE.md) |
| Where is the mandatory Learn AR with SPECS `plan-lens` design brief & 6 Done Criteria? | [`devpost/design-brief.md`](./devpost/design-brief.md) |
| How do I set up Lens Studio `5.23.2`, CLAD, SIK, `Leaf.lspkg`, and Vitest without hitting the `5.24` bug? | [`docs/03-engineering/ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md) |
| What are the exact pure functions in `Core/` and the hexagonal Port interfaces? | [`docs/03-engineering/ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) & [`docs/03-engineering/CODING_STANDARDS.md`](./docs/03-engineering/CODING_STANDARDS.md) |
| What are all 24 Vitest tests and 6 strictly awaited LEAF scenarios (and the un-awaited promise guard)? | [`docs/03-engineering/TESTING.md`](./docs/03-engineering/TESTING.md) |
| What are the RP photophobia luminance caps, seizure `<= 1.8 Hz` rule, and tritanopia dual-coding tokens? | [`docs/02-design/DESIGN_SYSTEM.md`](./docs/02-design/DESIGN_SYSTEM.md) & [`docs/02-design/ACCESSIBILITY.md`](./docs/02-design/ACCESSIBILITY.md) |
| Where is the Monolith Optical Aperture brand mark spec (`512×512` geometry, lockups, WCAG contrast)? | [`docs/02-design/BRAND_LOGO_SPEC.md`](./docs/02-design/BRAND_LOGO_SPEC.md) & [`docs/02-design/DESIGN_SYSTEM.md`](./docs/02-design/DESIGN_SYSTEM.md) |
| Where are the brand SVGs & PNG exports (`16..1024 px`), Lens Studio icon, and brand asset generator/verifier? | [`devpost/brand/`](./devpost/brand/), [`Assets/Textures/peliprism_lens_icon_1024.png`](./Assets/Textures/peliprism_lens_icon_1024.png) & [`scripts/generate_brand_assets.py`](./scripts/generate_brand_assets.py) |
| What are the FDA (`21 CFR 886.5540`/`886.5900`), CDSCO (`MDSW/01/2026`), ISO 14971 (`H1`–`H8`), and IRB rules? | [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) & [`COMPLIANCE.md`](./docs/06-security-compliance/COMPLIANCE.md) |
| How does DPDP Act 2023 / Rules 2025 (including `< 18` RP adolescent consent) and zero bystander capture work? | [`docs/06-security-compliance/PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md) |
| What is the exact `< 3:00` YouTube video shot list, Dec 3 Live Review plan, and 24 Judge Q&As? | [`docs/00-overview/PITCH.md`](./docs/00-overview/PITCH.md) & [`docs/00-overview/HACKATHON_PLAN.md`](./docs/00-overview/HACKATHON_PLAN.md) |
| What do we do if Lens Studio stalls on `"Trust and Load"` or tracking drops mid-demo? | [`docs/05-ops/RUNBOOK.md`](./docs/05-ops/RUNBOOK.md) |
| Where are the ready-to-paste GitHub Issues (`PELI-01`–`PELI-28`)? | [`docs/08-project/BACKLOG.md`](./docs/08-project/BACKLOG.md) |
| How do US VA / State VR / Medicare Advantage & India ADIP / LVPEI / Lenskart reimbursement work? | [`docs/07-business/BUSINESS_MODEL.md`](./docs/07-business/BUSINESS_MODEL.md) & [`GTM.md`](./docs/07-business/GTM.md) |

---

## 3. Document Dependency Graph

```mermaid
flowchart TD
    PB["00-overview/PROJECT_BRIEF.md\n(Single Source of Truth)"]

    subgraph Product["01-product"]
        PRD["PRD.md"]
        PERS["PERSONAS.md & USER_JOURNEYS.md"]
        FEAT["FEATURES.md & USER_STORIES.md"]
    end

    subgraph Design["02-design"]
        DS["DESIGN_SYSTEM.md & UI_SPEC.md"]
        A11Y["ACCESSIBILITY.md & LOCALIZATION.md"]
    end

    subgraph Clinical["06-security-compliance"]
        MED["MEDICAL_DEVICE.md (ISO 14971 / FDA / CDSCO)"]
        PRIV["PRIVACY.md & COMPLIANCE.md"]
        SEC["SECURITY_ARCHITECTURE.md & THREAT_MODEL.md"]
    end

    subgraph Eng["03-engineering & 04-ai & 05-ops"]
        ARCH["ARCHITECTURE.md & ADRs (0001..0006)"]
        CODE["CODING_STANDARDS.md & TESTING.md"]
        AI["MODELS.md & AI_EVALS.md"]
        OPS["CICD.md, ci.yml & RUNBOOK.md"]
    end

    subgraph Exec["Execution & Hackathon Delivery"]
        BRIEF["devpost/design-brief.md"]
        IMPL["IMPLEMENTATION_PLAN.md"]
        CLAUDE["CLAUDE.md & BACKLOG.md"]
        HACK["HACKATHON_PLAN.md & PITCH.md"]
    end

    PB --> PRD & PERS & DS & MED & ARCH & AI
    PRD --> FEAT --> BRIEF
    MED --> DS & ARCH & PRIV & SEC
    ARCH --> CODE & OPS & IMPL
    BRIEF --> IMPL --> CLAUDE --> HACK
```

---

## 4. Recommended Reading Orders

### A. For an AI Coding Agent (Claude Code / Cursor / Snap CLAD)
1. [`CLAUDE.md`](./CLAUDE.md) *(hard invariants, Ponytail `full`, DRY registry, commands)*
2. [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md)
3. [`docs/00-overview/IMPLEMENTATION_PLAN.md`](./docs/00-overview/IMPLEMENTATION_PLAN.md)
4. [`devpost/design-brief.md`](./devpost/design-brief.md)
5. [`docs/03-engineering/CODING_STANDARDS.md`](./docs/03-engineering/CODING_STANDARDS.md) & [`docs/03-engineering/TESTING.md`](./docs/03-engineering/TESTING.md)

### B. For a New Human Developer
1. [`README.md`](./README.md) -> [`docs/03-engineering/ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md)
2. [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md)
3. [`docs/03-engineering/ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) & [`docs/03-engineering/DATA_MODEL.md`](./docs/03-engineering/DATA_MODEL.md)
4. [`docs/00-overview/IMPLEMENTATION_PLAN.md`](./docs/00-overview/IMPLEMENTATION_PLAN.md) & [`docs/08-project/BACKLOG.md`](./docs/08-project/BACKLOG.md)
5. [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) *(understand clinical fail-safes before coding)*

### C. For Hackathon Judges (Joe Holmes & Darlyze Calixte)
1. [`README.md`](./README.md)
2. [`devpost/design-brief.md`](./devpost/design-brief.md) *(One Spatial Moment, cm/deg table, `"Logic Proven"` vs `"Feel Unproven"`, 6 Done Criteria)*
3. [`docs/00-overview/PITCH.md`](./docs/00-overview/PITCH.md) & [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md)
4. [`docs/03-engineering/ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) & [`docs/03-engineering/TESTING.md`](./docs/03-engineering/TESTING.md)
5. [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md)

### D. For a Clinical Ophthalmologist / Spatial UX Designer
1. [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md)
2. [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md)
3. [`docs/02-design/DESIGN_SYSTEM.md`](./docs/02-design/DESIGN_SYSTEM.md) & [`docs/02-design/UI_SPEC.md`](./docs/02-design/UI_SPEC.md)
4. [`docs/02-design/ACCESSIBILITY.md`](./docs/02-design/ACCESSIBILITY.md) & [`docs/01-product/PERSONAS.md`](./docs/01-product/PERSONAS.md)
5. [`docs/06-security-compliance/PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md)
