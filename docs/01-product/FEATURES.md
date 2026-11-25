# PeliPrism AR — Feature Matrix, Flags & Clinical Guardrails (`F-01`..`F-12`)
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [User Stories](./USER_STORIES.md) · [Roadmap](./ROADMAP.md) · [Backlog](../08-project/BACKLOG.md)

---

## 1. Master Feature Matrix (`F-01`..`F-12`)

Every feature maps deterministically to personas (`P-01`..`P-04`), user stories (`US-01`..`US-18`), entities (`E-01`..`E-10`), ports/APIs (`API-01`..`API-08`), and risks (`R-01`..`R-10`). **MVP (Hackathon)** ships `F-01`..`F-08` (Must) + `F-09`..`F-10` (Should); **v1/v2 (Production)** adds `F-11` and `F-12`.

| ID | Feature Name | Description | Personas | Stories | MoSCoW | MVP? | Dependencies | Owner |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **F-01** | **Minkowski Swept-AABB TTC & Wall-Suppression Engine** | Pure TS `PeliPrismEngine.step()` (`M-01`) computing 3D relative closing `TTC`, `Y ∈ [5, 185] cm` vertical body filter, parallel-wall suppression (`BODY_CLEARANCE_RADIUS_CM = 45 cm`), and zero-velocity `PROXIMITY_FLOOR_CM = 65 cm` bubble. | `P-01`, `P-02`, `P-03`, `P-04` | `US-01`..`US-04` | **Must** | **Yes** | `E-01`, `E-02`, `E-05`, `PeliPrismConfig.ts`, `MathPrimitives.ts` | Spatial Systems Lead |
| **F-02** | **Retinal Clock-Face Projection & Horizon Ring Renderer** | Projects up to `MAX_VISIBLE_ARCS = 3` hazards (`r_tunnel < θ_ecc <= 45°`) onto `Z = 110 cm` ring (`6.40 / 8.00 / 9.61 cm`, `RING_INSET_RATIO = 0.832`, `FOVEA_EXCLUSION_DEG = 2.8°`) with `30° × 0.45 cm` arcs, `100 ms` fade-in, `#FFB800` Caution, and `#FF5252 + #00F0FF` `1.8 Hz` Urgent double-chevron. | `P-01`, `P-02`, `P-04` | `US-05`, `US-06` | **Must** | **Yes** | `F-01`, `API-03`, `E-03` | Spatial Systems Lead |
| **F-03** | **Gaze-Acquisition Auto-Dismiss & 1:1 Cyan Depth Lock** | When `θ_ecc <= r_tunnel`, transitions to `HAZARD_ACQUIRED`, fades inner crescent in `0.15 s`, renders world-anchored `1.5 cm` `#00F0FF` wireframe (`1.0 s`), latches static hazards (`dist > 250 cm` + `5.0 s`), and immediately re-arms dynamic hazards (`|v| >= 10 cm/s`) on TTC drop or `> 15°` bearing shift. | `P-01`, `P-02`, `P-04` | `US-07`, `US-08` | **Must** | **Yes** | `F-01`, `F-02`, `E-04`, `E-06` | Spatial Systems Lead |
| **F-04** | **Zero-Pixel `CLEAR_PATH` State & `TRACKING_PAUSED` Fail-Safe** | Guarantees `0` pixels (`#000000`, `ringOpacity = 0`) during safe walking (`CLEAR_PATH`) and unmistakable `12 o'clock` `#D9A05B` (`35%` alpha) broken-ring glyph + descending chime (`330 -> 220 Hz`) on `!trackingValid`, depth timeout `> 500 ms`, or `NaN`/`Infinity` (`TRACKING_PAUSED`). | `P-01`, `P-02`, `P-03`, `P-04` | `US-01`, `US-09` | **Must** | **Yes** | `F-01`, `F-02`, `F-05`, `API-01` | Clinical Ophthalmology Lead |
| **F-05** | **Directional Spatial Audio Cue Sink** | Azimuth-panned HRTF stereo cues via `/build-sfx` WAVs: single `440 Hz` wood-tap (Caution), rapid `880 -> 1046 Hz` double-tap (Urgent) with `450 ms` cooldown, and `330 -> 220 Hz` pause chime with `5.0 s` debounce. | `P-01`, `P-02`, `P-04` | `US-10` | **Must** | **Yes** | `F-01`, `API-04` | Spatial Systems Lead |
| **F-06** | **1:1 cm `TunnelCourseStandIn` & Toggleable RP Tunnel Mask** | `800 × 220 cm` Lens Studio Preview hallway (`-Z` forward) driven by `CourseFixtures.ts` (`E-09`) with 4 hazards (`cabinet_01` `10h`, `stool_01` `5h`, `doorway_left/right` `78 cm`, moving `cart_01` `65 cm/s` `3h`) + Preview-only `Simulated 10° Tunnel Mask` (`R_bio = 7.69/9.62/11.56 cm`). | `P-03`, `P-04` | `US-13`, `US-14` | **Must** | **Yes** | `API-02`, `E-09`, Lens Studio `5.23.2` | Spatial Systems Lead |
| **F-07** | **Ergonomic Single-Hand SIK Control Pill** | Lower-field SIK pill at `Z = 90 cm`, `-11.5°` pitch (`Y_local = -18.3 cm`, `22 × 6 cm`) housing two `5.5 × 5.5 cm` (`3.5°`) `PinchButton` colliders: `TunnelSizeButton` (`10° -> 12° -> 8°`) and `TunnelMaskButton` (`ON / OFF`). | `P-02`, `P-03`, `P-04` | `US-11` | **Must** | **Yes** | `F-02`, `F-06`, `SpectaclesInteractionKit.lspkg` | Spatial Systems Lead |
| **F-08** | **Zero-Allocation Telemetry Ring Buffer & Dual-Layer Tests** | `256`-slot pre-allocated `TelemetryRingBuffer` (`E-08`), **`24` Vitest core tests** (`tests/core/`), and **`6` strictly awaited LEAF scenarios** (`Assets/Tests/PeliPrismLeafTests.ts`) with ESLint `no-floating-promises` + Red-Green mutation proof. | `P-03`, `P-04` | `US-15` | **Must** | **Yes** | `F-01`..`F-07`, `Leaf.lspkg`, Vitest `5.1.2` | Verification / SRE Lead |
| **F-09** | **Hardware `/specs-world-query` Depth Parity Adapter** | 16-ray sparse peripheral annulus `WorldQueryHazardSource` (`API-02`) for physical `SPECS 27` with zero camera RGB reads and automatic fallback to `StandInHazardSource` in desktop Preview. | `P-01`, `P-02`, `P-03` | `US-16` | **Should** | **Yes (Parity) / v1 (Live)** | `F-01`, `API-02`, `WorldQueryModule` | Spatial Systems Lead |
| **F-10** | **Clinical Onboarding Disclaimer & Lighting Luminance Preset** | Non-blocking `3.0 s` lower-field supplemental-aid notice (`"Research Prototype · Always use primary cane/guide"`) plus `LightingProfile` luminance caps (`Dim <= 30 cd/m² [0.35]`, `Indoor <= 120 cd/m² [0.75]`, `Outdoor <= 600 cd/m² [1.0]`). | `P-01`, `P-02`, `P-03` | `US-12` | **Should** | **Yes (Minimal) / v1 (Full)** | `F-02`, `E-07`, `E-10` (v1) | Clinical Ophthalmology Lead |
| **F-11** | **Stationary Voice Scene Query (`/specs-asr` + Gemini Live)** | Optional multilingual (`en-IN`, `hi-IN`, `ta-IN`, `mr-IN`) sign/aisle reader (`M-03` + `M-02`) hard-gated to `|v_head| < 10 cm/s` with SIK button fallback; completely isolated from `Core/` mobility engine. | `P-01`, `P-02` | `US-17` | **Could** | **No (v1)** | `F-07`, `M-02`, `M-03`, Snap RSG | Spatial Systems Lead |
| **F-12** | **Floor-Plane Continuity Drop-Off & Glass-Edge Fusion** | Physical `SPECS 27` negative-obstacle detector (down-stairs/curbs `ΔY < -15 cm`) and monocular RGB specular reflection fusion for clear frameless glass doors. | `P-01`, `P-02`, `P-03` | `US-18` | **Won't (MVP)** | **No (v1/v2)** | `F-09`, Physical `SPECS 27` + IRB validation | Clinical Ophthalmology Lead |

---

## 2. Feature Dependency Graph

```mermaid
flowchart LR
    F01["F-01 Minkowski TTC\n& Wall Suppression"] --> F02["F-02 Horizon Ring\n(Z=110cm, 0.832)"]
    F01 --> F05["F-05 Spatial Audio\nHRTF Sink"]
    F02 --> F03["F-03 Gaze Acquire\n& 1:1 Cyan Lock"]
    F01 --> F04["F-04 CLEAR_PATH &\nTRACKING_PAUSED"]
    F02 --> F04
    F05 --> F04
    F06["F-06 Stand-In &\nTunnel Mask"] --> F07["F-07 SIK Control Pill\n(Z=90cm, -11.5°)"]
    F02 --> F07
    F03 --> F08["F-08 Telemetry,\n24 Vitest & 6 LEAF"]
    F04 --> F08
    F07 --> F08
    F01 --> F09["F-09 WorldQuery\nHardware Parity"]
    F02 --> F10["F-10 Disclaimer &\nLighting Caps"]
    F07 -. "v1" .-> F11["F-11 Stationary\nVoice Query"]
    F09 -. "v1/v2" .-> F12["F-12 Drop-Off &\nGlass Fusion"]
```

---

## 3. Feature Flags & Runtime Configuration (`PeliPrismConfig.ts`)

All feature flags are compile-time / runtime immutable switches inside `PeliPrismConfig.ts` (zero remote kill-switch network dependency in MVP so mobility safety never breaks offline).

| Flag Name | Type / Values | MVP Default | v1 Hardware Default | Clinical / Safety Purpose |
| :--- | :--- | :---: | :---: | :--- |
| `FF_PREVIEW_STANDIN_SOURCE` | `boolean` | `true` (auto when `WorldQueryModule` absent) | `false` (uses `WorldQueryHazardSource`) | Clean hexagonal switch between `TunnelCourseStandIn` and physical `SPECS 27` depth (`F-06`, `F-09`). |
| `FF_PREVIEW_TUNNEL_MASK` | `boolean` | `true` (toggleable via `TunnelMaskButton`) | **`false` (hard-disabled on physical eyewear)** | Never apply an artificial black mask onto a real visually impaired patient's hardware display (`R-04`). |
| `FF_FAILSAFE_TRACKING_PAUSED` | `boolean` | **`true` (locked ON — cannot be disabled)** | **`true` (locked ON — cannot be disabled)** | Mandatory ISO 14971 safety invariant (`State 3: TRACKING_PAUSED`, `R-01`). |
| `FF_PROXIMITY_FLOOR_65CM` | `boolean` | **`true` (locked ON)** | **`true` (locked ON)** | Eliminates zero-velocity lean-in blind spot (`R-05`). |
| `FF_LIGHTING_PROFILE` | `'dim' \| 'indoor' \| 'outdoor'` | `'indoor'` (`0.75` gain, `<= 120 cd/m²`) | Patient-calibrated (`E-07`, defaults `'dim'` in low lux) | Prevents RP photophobia / cone bleaching (`R-03`). |
| `FF_STARTUP_DISCLAIMER` | `boolean` | `true` (`3.0 s` lower-field auto-dismiss) | `true` (spoken + visual consent gate `E-10`) | Enforces supplemental-aid regulatory boundary (`R-02`, `R-09`). |
| `FF_TUNNEL_15DEG_PRESET` | `boolean` | `false` (`8° / 10° / 12°` only) | `true` (adds `15°` Glaucoma preset, `R_ring = 12.03 cm`) | Expands clinical range for moderate POAG patients in v1. |
| `FF_STATIONARY_VOICE_QUERY` | `boolean` | `false` (excluded from MVP bundle) | Opt-in (`v_head < 10 cm/s` hard-gate) | Keeps `M-02`/`M-03` cloud/voice latency completely out of MVP (`F-11`, `R-10`). |
| `FF_NEGATIVE_OBSTACLE_FUSION` | `boolean` | `false` | `false` until IRB `>= 95%` sensitivity sign-off | Prevents premature drop-off claims before clinical validation (`F-12`, `R-02`). |

---

## 4. Non-Negotiable Clinical & Regulatory Guardrails (Cross-Feature Law)

1. **Zero Central Foveal Intrusion:** No feature (`F-01`..`F-12`) may ever draw pixels inside `FOVEA_EXCLUSION_DEG = 2.8°` (`R < 5.38 cm` at `Z = 110 cm`).
2. **Seizure & Photophobia Hard Limits:** No pulsing cue may exceed **`1.8 Hz`** (below WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 `2.0 Hz` margin), all cues use a `100 ms` fade-in ramp, and zero `#FFFFFF` full-brightness fills are permitted (`R-03`, `R-06`).
3. **Deterministic Safety Isolation:** `M-01` (`PeliPrismEngine`) is the sole owner of `CLEAR_PATH`, `PERIPHERAL_CUE`, `HAZARD_ACQUIRED`, and `TRACKING_PAUSED`. Probabilistic AI (`M-02` Gemini Live in `F-11`) is architecturally forbidden from writing to `EngineFrame` or emitting collision cues (`ADR-0001`).
4. **Supplemental Aid Framing:** Every feature UI, clinical onboarding flow (`F-10`), and regulatory dossier cites **US FDA `21 CFR 886.5540` / `886.5900`** (NOT `886.5916`, NOT Cures Act §3060 CDS) and **CDSCO MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`)**, explicitly stating `PeliPrism AR` supplements—never replaces—a white cane or guide dog (`R-09`).
5. **Zero-PHI Mobility Loop:** Zero raw camera pixels leave the device in `F-01`..`F-10` or `F-12` (`ADR-0006`).
