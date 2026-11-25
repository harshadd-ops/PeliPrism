# Security & Clinical Safety Policy
> Project: PeliPrism AR · Owner: Security & Clinical Safety Lead · Last updated: 2026-11-25
> Full Docs: [Security Architecture](./docs/06-security-compliance/SECURITY_ARCHITECTURE.md) · [Threat Model](./docs/06-security-compliance/THREAT_MODEL.md) · [Privacy](./docs/06-security-compliance/PRIVACY.md) · [Medical Device Safety](./docs/06-security-compliance/MEDICAL_DEVICE.md)

---

## 1. Supported Versions

| Version | Status | Scope |
| :--- | :--- | :--- |
| `0.1.x` (MVP Prototype) | Actively maintained | Deterministic Lens Studio `5.23.2` on-device core (`100%` offline, `0` cloud PHI) |
| `1.x` (Planned v1 Production) | Planned (`2027`) | Physical `SPECS 27` release + optional GCP `asia-south1` Clinic Companion (`ISO 13485` / `IEC 62304 Class B`) |

---

## 2. Reporting a Security or Clinical Safety Vulnerability

Because **PeliPrism AR** is an assistive mobility aid for people with tunnel vision, **false-negative hazard defects** (e.g., silent tracking loss failing to trigger `State 3: TRACKING_PAUSED`, coordinate axis inversion mirroring a `10 o'clock` hazard to `2 o'clock`, or seizure-threshold `> 2.0 Hz` flicker) are treated with the same highest severity (`SEV1`) as critical security vulnerabilities.

- **How to Report Privately:** Do **not** open a public GitHub issue for unpatched security or patient-safety vulnerabilities. Email **`security@peliprism.example`** (hackathon contact: repository owner via GitHub Security Advisories / private vulnerability reporting).
- **What to Include:** Exact reproduction steps (pose/obstacle coordinates or LEAF scenario), expected vs. actual behavior, and whether the defect affects `Core/` math, tracking fail-safe, or v1 data boundaries.

---

## 3. Response SLAs & Regulatory Reporting

| Severity | Examples | Initial Acknowledgement | Triage & Mitigation Target |
| :--- | :--- | :--- | :--- |
| **`SEV1` (Critical Safety / Security)** | Silent `CLEAR_PATH` on SLAM loss (`R-01`), mirrored azimuth, flicker `> 2.0 Hz`, secret/PHI leak | **`<= 4 hours`** | **`<= 24 hours`** hotfix + regression test |
| **`SEV2` (High)** | Proximity floor miss, dynamic re-arm failure, v1 auth/API bypass | **`<= 24 hours`** | **`<= 72 hours`** |
| **`SEV3` (Medium / Low)** | Non-safety UI misalignment, dependency advisory without exploit path | **`<= 3 business days`** | Next scheduled sprint |

- **India CERT-In Compliance (v1 Production):** Reportable cyber incidents under CERT-In Directions (April 2022) are reported within **`6 hours`** (`incident@cert-in.org.in`); v1 cloud logs are retained `180 days` in India (`asia-south1`).
- **India DPDP Act 2023 / Rules 2025 (v1 Production):** Personal data breaches are intimated to affected Data Principals and the Data Protection Board of India within **`72 hours`** (enforcement effective `13 May 2027`).
- **Clinical Vigilance (v1 Production):** Adverse safety events are logged under US FDA MDR (`21 CFR 803`) / India CDSCO Materiovigilance (`MvPI`) procedures detailed in [`docs/05-ops/RUNBOOK.md`](./docs/05-ops/RUNBOOK.md).
