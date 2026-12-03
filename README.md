<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./devpost/brand/peliprism-lockup-dark.svg" />
    <img src="./devpost/brand/peliprism-lockup-light.svg" alt="PeliPrism AR" width="420" />
  </picture>
</p>

# PeliPrism AR
> **Head-Tracked Optical Peripheral Field-Expander & Collision-Horizon Ribbon for Tunnel Vision on Snap `SPECS 27`**
> *Restore the edge of sight without blinding the center.*

[![Lens Studio](https://img.shields.io/badge/Lens_Studio-5.23.2_(Pinned)-FFFC00?logo=snapchat&logoColor=000)](https://ar.snap.com/download/v5-23-2)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6?logo=typescript&logoColor=fff)](./docs/03-engineering/TECH_STACK.md)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.2_(24_Core_Tests)-6E9F18?logo=vitest&logoColor=fff)](./docs/03-engineering/TESTING.md)
[![LEAF](https://img.shields.io/badge/Snap_LEAF-6%2F6_Awaited_Scenarios-00F0FF)](./devpost/design-brief.md)
[![Clinical Safety](https://img.shields.io/badge/Clinical_Safety-ISO_14971_%7C_IEC_62304_B-FFB800)](./docs/06-security-compliance/MEDICAL_DEVICE.md)
[![Privacy](https://img.shields.io/badge/Privacy-100%25_On--Device_Zero_PHI-00E676)](./docs/06-security-compliance/PRIVACY.md)

> **Clinical Safety Notice:** PeliPrism AR is a **non-diagnostic assistive spatial orientation & mobility research prototype** designed strictly as a **supplemental aid** alongside a white cane, guide dog, or human guide. It does **not** detect downward stairs, curbs, drop-offs, or clear glass doors in MVP and must never be used while driving or cycling. See [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md).

---

## 1. The Problem

Over **5 million people worldwide** (**~1.5M Retinitis Pigmentosa**, **~3.5M advanced open-angle Glaucoma**, including **450,000+ in India**) retain sharp **`20/20`–`20/40`** central vision inside a narrow **`6°–15°` tunnel** while being functionally blind in their outer `10°–180°` periphery:
- **White canes** sweep the floor and miss head-height overhangs (ajar upper cabinets, tree branches, truck mirrors)—the #1 cause of facial trauma in RP.
- **Dedicated electronic headsets** (`eSight Go`, `IrisVision Inspire`) cost **`$3,500–$5,950` (`₹3–5 Lakh`)**, weigh `>400 g`, and block natural `20/20` see-through central vision behind opaque video screens.
- **Smartphone apps** occupy a hand and suffer `2–4 s` cloud latency—too slow to stop a collision at `75 cm/s`.

**PeliPrism AR** implements Prof. Eli Peli's Harvard Schepens *Vision Multiplexing* theorem in pure deterministic TypeScript on lightweight **`132 g` transparent Snap `SPECS 27`** glasses. SPECS' `37°×32°` Preview (`51°` hardware) sensor cone becomes a **3.7× wider protective radar shield** that projects *only* closing hazards (`TTC < 2.5 s` or static proximity `< 65 cm`) onto a `30°` luminous crescent tucked safely inside the wearer's intact tunnel (`RING_INSET_RATIO = 0.832`, clearing the `0°–2.8°` central fovea)—while keeping **>85% of walking time 100% blank (`0` pixels)**.

---

## 2. Demo Walkthrough (`< 3:00` YouTube Preview)

> *[Demo GIF / YouTube Preview Embed Placeholder — recorded in Phase 6 using Lens Studio `5.23.2` Interactive Preview at `1920×1080 @ 60 FPS`]*
> - **`0:00–0:10`:** Simulated `10°` Tunnel Mask ON -> Unassisted cabinet collision (`0:00–0:04`) vs. instant `PeliPrism AR` save (`0:04–0:10`) with `10 o'clock` Amber crescent + `1:1` Cyan depth lock.
> - **`0:10–0:55`:** Uncut 45-second `WASD` traversal across parallel walls (`0` pixels), ajar `10h` cabinet, `5h` step-stool, `78 cm` doorway, and `3h` cross-corridor rolling cart (`TTC < 1.5 s` urgent double-pulse).
> - **`0:55–1:40`:** `State 3: TRACKING_PAUSED` fail-safe demonstration + **`6/6` LEAF Scenarios PASSED** + **`24/24` Vitest Core Tests PASSED** (`< 0.20 ms/frame`).
> - **`1:40–2:30`:** Clinical grounding & honest **"Logic Proven in Preview vs. Feel Unproven Without Hardware"** boundary.

---

## 3. Core Features (`F-01`–`F-10` MVP)

| ID | Feature | Key Specification |
| :--- | :--- | :--- |
| **`F-01`** | **Minkowski Swept-AABB TTC Engine** | Pure deterministic TS (`< 0.20 ms/frame`, `0` LLM calls, `0` per-frame heap allocs); suppresses parallel walls (`\|X\| > 45 cm`), catches static lean-in (`< 65 cm`). |
| **`F-02`** | **Retinal Horizon Ring (`Z = 110 cm`)** | Clinically inset radii (`RING_INSET_RATIO = 0.832`): **`6.40 cm` (`8°`)**, **`8.00 cm` (`10°`)**, **`9.61 cm` (`12°`)**; hard `2.8°` foveal exclusion; `<= 1.8 Hz` seizure-safe pulse; RP photophobia luminance caps. |
| **`F-03`** | **Gaze Auto-Dismiss & 1:1 Cyan Lock** | Glancing onto a hazard (`θ_ecc <= r_tunnel`) dismisses the arc (`0.15 s`), highlights the physical obstacle in `#00F0FF` for `1.0 s`, latches static hazards, and re-arms dynamic hazards (`\|v_obs\| >= 10 cm/s`). |
| **`F-04`** | **Zero-Pixel `CLEAR_PATH` & `TRACKING_PAUSED` Fail-Safe** | `0` additive photons (`#000000`) when safe; explicit `12 o'clock` Slate-Amber `#D9A05B` broken ring + `330 -> 220 Hz` descending chime on SLAM/depth timeout (`> 500 ms`) or `NaN` pose. |
| **`F-05`** | **Directional Spatial Audio Cues** | Azimuth-panned HRTF wood-tap (`440 Hz` caution) and rapid double-tap (`880 -> 1046 Hz` urgent) ensuring tritanopia- and paracentral-scotoma-safe redundancy. |
| **`F-06`** | **1:1 cm `TunnelCourseStandIn` & RP Mask** | `800 × 220 cm` native Lens Studio `-Z` hallway with 4 canonical hazards (`cabinet_01`, `stool_01`, `doorway_left/right`, `cart_01`) + toggleable simulated RP scotoma vignette. |
| **`F-07`** | **Ergonomic Single-Hand SIK Control Pill** | `Z = 90 cm`, `-11.5°` pitch (`Y = -18.3 cm`), two `5.5 cm` (`3.5°`) pinch buttons: `Tunnel [10°/12°/8°]` & `Mask [ON/OFF]`. |
| **`F-08`** | **Dual-Layer Verification & Telemetry** | Pre-allocated 256-slot `TelemetryRingBuffer`, **24 Vitest core tests** (`tests/core/`), and **6 strictly awaited LEAF scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`). |
| **`F-09`** | **Hardware `/specs-world-query` Parity** | 16-ray sparse annulus `WorldQueryHazardSource` implementing `IHazardSource` (auto-falls back to `StandInHazardSource` in desktop Preview). |
| **`F-10`** | **Clinical Disclaimer & Luminance Profile** | Spoken + high-contrast supplemental-aid disclaimer and `Dim (<=30 cd/m²) / Indoor (<=120 cd/m²) / Outdoor (<=600 cd/m²)` caps. |

---

## 4. Quick Start (Local Core + Lens Studio `5.23.2` Preview)

```bash
# 1. Prerequisites: Node.js 26.13.1 LTS + Lens Studio 5.23.2 (hard pinned — avoid 5.24.x login bug)
#    Download Lens Studio 5.23.2: https://ar.snap.com/download/v5-23-2

# 2. Clone & install dev toolchain (Vitest 5.1.2, TypeScript 5.8, ESLint 9)
git clone <repo-url> peliprism-ar
cd peliprism-ar
cp .env.example .env
npm install

# 3. Run the 24 pure-TypeScript deterministic core & SO(3) property tests (<300 ms)
npx vitest run

# 4. Run typecheck + DRY/floating-promise guards
npx tsc --noEmit
npm run lint

# 5. Open in Lens Studio 5.23.2 -> File > Open Project -> PeliPrismAR.esproj
#    Pre-import SpectaclesInteractionKit & Leaf.lspkg ("Trust and Load"), then run Preview & LeafIndex.ts (6/6 PASSED)
```

Full Windows/macOS/Linux instructions & troubleshooting: [`docs/03-engineering/ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md).

---

## 5. Project Structure (Short — See [`MAP.md`](./MAP.md) for Full Tree)

```text
peliprism-ar/
├── Assets/Scripts/Core/       # 100% pure TypeScript (0 Lens Studio imports; single source of truth)
├── Assets/Scripts/Ports/      # 4 thin hexagonal port interfaces (API-01..API-04)
├── Assets/Scripts/Adapters/   # Lens Studio 5.23.2, SIK, Audio & WorldQuery adapters
├── Assets/Scripts/StandIn/    # 1:1 cm TunnelCourseStandIn (-Z forward) & RP TunnelMaskOverlay
├── Assets/Tests/              # 6 strictly awaited Snap LEAF scenarios
├── tests/core/                # 24 Vitest deterministic & SO(3) property tests (outside Assets/)
├── devpost/design-brief.md    # Mandatory Learn AR with SPECS plan-lens spec (status: approved)
├── api/openapi.yaml           # Optional v1 Clinic Companion REST spec (OpenAPI 3.1.0, port 8787)
├── docs/                      # Complete 50+ doc Clinical + Engineering Bible (00-overview .. 08-project)
├── CLAUDE.md / AGENTS.md      # AI coding agent instructions (Ponytail full + DRY + clinical guardrails)
└── MAP.md                     # Master navigation index, dependency graph & reading orders
```

---

## 6. Key Documentation Index

- **Start Here:** [`MAP.md`](./MAP.md) · [`PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) · [`IMPLEMENTATION_PLAN.md`](./docs/00-overview/IMPLEMENTATION_PLAN.md)
- **Product & Hackathon:** [`PRD.md`](./docs/01-product/PRD.md) · [`HACKATHON_PLAN.md`](./docs/00-overview/HACKATHON_PLAN.md) · [`PITCH.md`](./docs/00-overview/PITCH.md) · [`devpost/design-brief.md`](./devpost/design-brief.md)
- **Engineering & Ponytail:** [`ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) · [`CODING_STANDARDS.md`](./docs/03-engineering/CODING_STANDARDS.md) · [`TESTING.md`](./docs/03-engineering/TESTING.md)
- **Medical Device & Privacy:** [`MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) · [`PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md) · [`COMPLIANCE.md`](./docs/06-security-compliance/COMPLIANCE.md)

---

## 7. Team & Licence

- **Built for:** *Learn AR with SPECS (Round 2 — Challenge ID `32079`)*, Nov–Dec 2026 (`Clinical Ophthalmology + Principal Systems Engineering`). See [`docs/08-project/TEAM.md`](./docs/08-project/TEAM.md).
- **Licence:** MIT License (MVP open-source reference prototype; v1 clinical/regulatory commercial packaging subject to ISO 13485 QMS controls).
