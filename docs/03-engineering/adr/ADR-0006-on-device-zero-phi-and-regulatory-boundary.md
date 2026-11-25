# ADR-0006: 100% On-Device Zero-PHI Architecture (MVP) & Supplemental-Aid Regulatory Boundary
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Accepted · Last updated: 2026-11-25
> Related: [Project Brief](../../00-overview/PROJECT_BRIEF.md) · [Architecture](../ARCHITECTURE.md) · [Data Model](../DATA_MODEL.md) · [API Spec](../API_SPEC.md) · [OpenAPI 3.1](../../../api/openapi.yaml)

---

- **Status:** Accepted
- **Date:** 2026-11-25
- **Deciders:** Clinical & Systems Lead (Senior Ophthalmologist + Principal Spatial Systems Architect)
- **Linked Risks & Features:** `E-07`, `E-08`, `E-10`, `API-05`–`API-08`, `F-10`, `R-02`, `R-09`

---

## Context and Problem Statement

Building an assistive AR vision product for people with Retinitis Pigmentosa (`P-01`) and Glaucoma (`P-02`) sits directly at the intersection of **medical device law** (US FDA `21 CFR 886.5540` / `886.5900` & `886.9` limitations, India CDSCO MDR 2017 Class A/B MDSW `CDSCO/MD/GD/MDSW/01/2026`, EU MDR), **health data privacy law** (India DPDP Act 2023 including Section 9 minor consent, US HIPAA, GDPR), and **Snap SPECS hackathon privacy rules** (`preview-limits.md` strict prohibition against recording, identifying, or tracking non-consenting bystanders).

Making premature diagnostic claims ("replaces a white cane", "treats RP", "measures visual field clinically") or adding unnecessary cloud video/patient storage in the MVP would expose the project to regulatory violations (`R-09`), bystander privacy disqualification, and unjustified backend complexity.

## Decision Drivers

- **Bystander & Wearer Privacy by Design:** Zero RGB camera recording, zero face/person identification, zero cloud PHI in MVP.
- **Truthful Regulatory Positioning (`R-09`):** Strictly position MVP as a **non-diagnostic Assistive Spatial Orientation & Mobility Aid Research Prototype** that **supplements—and never replaces—a white cane, guide dog, or human guide** (`R-02`).
- **Clean Clinical Path to v1:** Design `E-07`, `E-08`, `E-10` and `API-05`–`API-08` so opt-in IRB clinical trials (e.g., LVPEI) and regulatory submissions (FDA Q-Sub, CDSCO CLA) require zero re-architecture of `Assets/Scripts/Core/`.

## Considered Options

1. **100% On-Device Zero-PHI MVP + Explicit Supplemental-Aid Boundary**, deferring opt-in encrypted clinic sync (`API-05`–`API-08`, `GCP asia-south1`, PostgreSQL 16) and clinical claims until formal v1 Q-Sub / CDSCO review.
2. **Cloud-connected MVP with patient accounts, video telemetry upload, and clinical visual-field diagnostic claims.**
3. **Consumer "entertainment lens" framing with no clinical safety engineering.**

## Decision Outcome

Chosen option: **Option 1 — 100% On-Device Zero-PHI MVP + Explicit Supplemental-Aid Regulatory Boundary**, because it achieves maximum safety, zero privacy surface, `₹0/month` MVP hosting cost, and an authentic ISO 14971 / IEC 62304 engineering foundation for v1.

### Positive Consequences

- **Zero PHI/PII attack surface in MVP:** All runtime data (`E-01`–`E-08`) lives exclusively in ephemeral local RAM and disappears when the Lens closes.
- **Full compliance with Snap `preview-limits.md`:** Never captures, stores, or transmits bystander imagery or identities.
- **Explicit hazard honesty (`F-10`, `R-02`):** Onboarding spoken + high-contrast disclaimer clearly states MVP limitations (no downward stair/curb drop-off or clear-glass detection; primary cane/guide dog remains mandatory).
- **Turnkey v1 DPDP/HIPAA readiness:** OpenAPI 3.1 contract (`api/openapi.yaml`) enforces `supplementalAidAck === true`, pseudonymized `subjectId`, strict `additionalProperties: false` telemetry schemas, India `asia-south1` residency, and 1-tap cascading erasure (`DELETE /v1/data/{subjectId}`).

### Negative Consequences / Trade-Offs

- MVP does not persist custom tunnel presets across Lens restarts (`preview-limits.md` notes cross-session persistence is unsupported in Preview anyway) and does not market itself as a standalone medical device.

## Pros and Cons of the Options

### Option 1 — Zero-PHI On-Device MVP + Supplemental-Aid Boundary
- **Good:** Zero privacy liability, compliant with Snap rules and FDA/CDSCO/FTC boundaries, clean v1 clinical upgrade path.
- **Bad:** No multi-session cloud dashboard in hackathon demo (intentional non-goal).

### Option 2 — Cloud-Connected Clinical MVP
- **Good:** Flashy clinic portal demo.
- **Bad:** Violates Ponytail `full`, introduces PHI/DPDP/HIPAA/FDA `21 CFR 886.9` legal exposure, adds failure points before Dec 7.

### Option 3 — Unregulated Entertainment Lens Framing
- **Good:** Less documentation.
- **Bad:** Fails clinical credibility with ophthalmologists (`P-03`) and compromises patient safety standards (photophobia, flicker, silent tracking failure).

## Verification & Enforcement

- Zero HTTP/fetch/storage SDK imports in `Assets/Scripts/` in MVP (verified via ESLint + code review).
- `api/openapi.yaml` enforces `additionalProperties: false` on `TelemetrySessionSummary` and mandatory `supplementalAidAck: true` validation (`422 Unprocessable Entity` if false) for v1 `API-08`.
- Mandatory disclaimer copy (`F-10`) included in onboarding flow, `README.md`, and `MEDICAL_DEVICE.md`.
