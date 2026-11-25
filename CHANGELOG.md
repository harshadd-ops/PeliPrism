# Changelog

All notable changes to **PeliPrism AR** will be documented in this file.
Format adheres to [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Planned (Phases 1–6 · Nov 26 – Dec 7, 2026)
- Implement pure-TypeScript hexagonal core (`Assets/Scripts/Core/`: 6 modules) and `24` Vitest deterministic + `500`-seed SO(3) property tests (`tests/core/`).
- Build `TunnelCourseStandIn` (`800×220 cm`, Lens Studio `-Z` forward), `TunnelMaskOverlay`, `HorizonRingRenderer`, `SpatialAudioCueAdapter`, `SikControlPillAdapter`, and `PeliPrismOrchestrator` in Lens Studio `5.23.2`.
- Implement `WorldQueryHazardSource` hardware parity adapter (`F-09`) and `6` strictly awaited Snap LEAF scenarios (`Assets/Tests/PeliPrismLeafTests.ts`).
- Complete Dec 3 Live Project Review ("Will It Ship?") iteration and `< 3:00` YouTube Preview demo submission before Dec 7, 2026 (`5:00 PM EST`).

---

## [0.1.0] - 2026-11-25

### Added
- **Project Architecture & Clinical Bible (`50+` documents):** Complete single-source-of-truth specification covering Product, Design/Accessibility, Hexagonal DRY Engineering, Deterministic AI/Evals, Ops/CI/CD, Security/Privacy/Medical Device Regulatory Compliance (`MEDICAL_DEVICE.md`), Business/Reimbursement, and Phase 0–6 Ponytail `full` Implementation Playbook (`IMPLEMENTATION_PLAN.md`).
- **War Room Clinical & Optical Reconciliations locked in `PROJECT_BRIEF.md`:**
  - Corrected Horizon Ring inset radii via `RING_INSET_RATIO = 0.832` at `Z_focal = 110 cm`: `6.40 cm` (`8°`), `8.00 cm` (`10°`), `9.61 cm` (`12°`), preserving `0.67°–1.01°` scotoma margin and `FOVEA_EXCLUSION_DEG = 2.8°` (`R >= 5.38 cm`).
  - Corrected crescent stroke to `0.45 cm` (`0.23°` = `14 arcmin`) × `30°` sector, `100 ms` fade-in ramp, and `<= 1.8 Hz` seizure-safe pulse cap.
  - Raised SIK Control Pill pitch to `-11.5°` (`Z = 90 cm`, `Y = -18.3 cm`) with 3-state `10° → 12° → 8°` cycle and `Mask [ON/OFF]`.
  - Added mandatory **`State 3: TRACKING_PAUSED`** fail-safe (`12 o'clock` `#D9A05B` broken ring + `330 -> 220 Hz` descending chime), `65 cm` zero-velocity proximity floor, and dynamic obstacle re-arming (`|v_obs| >= 10 cm/s`).
  - Corrected US/India medical device regulatory pathway (`FDA 21 CFR 886.5540`/`886.5900` vs. Class II Q-Sub; `CDSCO/MD/GD/MDSW/01/2026`; `DPDP Rules 2025` phased timeline `Nov 2025 / Nov 2026 / May 2027`).
- **Runnable Configs & Specs:** `devpost/design-brief.md` (`status: approved`), `api/openapi.yaml` (OpenAPI 3.1.0), `.github/workflows/ci.yml`, `.github/workflows/security.yml`, `CLAUDE.md`, `AGENTS.md`, `.env.example`, and `MAP.md`.
