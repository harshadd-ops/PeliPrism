# PeliPrism AR — Metrics, Funnel & Zero-PII Analytics Taxonomy
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [Roadmap](./ROADMAP.md) · [Observability](../05-ops/OBSERVABILITY.md) · [Privacy](../06-security-compliance/PRIVACY.md)

---

## 1. North Star Metrics & Input Tree

Because `PeliPrism AR` is an assistive spatial mobility device—not an attention-maximizing social app—success is defined by **physical collisions prevented** and **sustained, fatigue-free daily wear** while displaying **nothing `> 85%` of the time**.

- **Clinical North Star Metric #1 (v1 Pilot & Production):** **Obstacle Contact Rate (OCR) Reduction (%)** — percentage reduction in unintended upper-body, head-height, and mid-shin obstacle contacts per 100 meters walked with `White Cane + PeliPrism AR` vs. `White Cane Alone` baseline. *(Target: **`>= 50%` reduction** in LVPEI / Aravind / Schepens IRB pilot.)*
- **Retention North Star Metric #2 (v1 Production):** **Safe Daily Active Wear Hours (`h/day`)** — median hours per day an enrolled RP/POAG wearer keeps `PeliPrism AR` actively armed during ambulation with `0` adverse events and `< 1` false alarm per 10 minutes. *(Target: **`>= 3.0 h/day`** at Day 30.)*
- **Hackathon MVP North Star (Nov 25 – Dec 7, 2026):** **Deterministic Verification Integrity** — **`24/24` Vitest + `6/6` LEAF PASS**, **`< 0.20 ms/frame`** Core CPU, **`0` pixels** during parallel-wall walking, and **`100%` fail-safe honesty** (`State 3: TRACKING_PAUSED`).

```mermaid
flowchart TD
    NS1["North Star #1:\n>= 50% Obstacle Contact Rate Reduction"]
    NS2["North Star #2:\n>= 3.0 Safe Daily Wear Hours"]

    I1["Input 1: True-Positive Lead Time\n(TTC >= 1.5s at cue onset)"] --> NS1
    I2["Input 2: Gaze Acquisition Latency\n(Median < 650 ms cue -> look)"] --> NS1
    I3["Input 3: Fail-Safe Honesty\n(100% TRACKING_PAUSED on fault)"] --> NS1

    I4["Input 4: Sattvic Blank Ratio\n(> 85% CLEAR_PATH = 0 px)"] --> NS2
    I5["Input 5: False-Alarm Rate\n(< 0.10 cues/min on parallel walls)"] --> NS2
    I6["Input 6: Photophobia & Thermal Comfort\n(<= 30 cd/m² dim, < 0.20 ms Core)"] --> NS2
```

---

## 2. MVP (Hackathon) vs. v1 (Production) Metric Targets

| Category | Metric Name | **MVP (Hackathon) Target** | **v1 (Production / IRB Pilot) Target** | Source |
| :--- | :--- | :--- | :--- | :--- |
| **Verification** | Automated Test Gate | **`24/24` Vitest + `6/6` LEAF PASS** (`0` floating promises) | `>= 95%` Core branch coverage + hardware HIL suite | CI + Lens Studio Logger |
| **Compute** | `PeliPrismEngine.step()` Latency | **`< 0.20 ms/frame`** (`0` heap allocs/frame) | **`< 0.25 ms/frame`** on `SPECS 27` SoC at `60 FPS` | Vitest bench + Perfetto |
| **Optical Restraint** | `CLEAR_PATH` Blank Time | **`100%`** (`0` pixels) in `Scenario1` parallel corridor | **`>= 85%`** of total indoor walking session time | `TelemetryRingBuffer` (`E-08`) |
| **Safety Sensitivity** | Overhang & Cross-Traffic Recall | **`100%`** across `cabinet_01`, `stool_01`, `doorway`, `cart_01` | **`>= 95%`** recall on solid overhangs `Y ∈ [5, 185] cm` | `LEAF Scenarios 2–4` / IRB video |
| **Gaze Handoff** | Cue-to-Acquire Response | **`0.15 s`** arc fade + **`1.0 s`** 1:1 cyan lock | **`< 650 ms`** median human head-turn acquisition | `LEAF Scenario 3` / Pilot logs |
| **Fail-Safe** | `TRACKING_PAUSED` Trigger Latency | **`< 1` frame (`16.7 ms`)** on `!trackingValid` or `NaN` | **`< 500 ms`** on real SLAM/depth dropout | `LEAF Scenario 6` / Hardware test |
| **Alarm Fatigue** | False-Alarm Rate (Hallways) | **`0`** false alarms in `800 cm` corridor | **`< 0.10`** false cues/min (`< 1` per 10 min) | Pilot mobility audit |
| **Ergonomics** | SIK Pinch First-Try Success | **`100%`** via `await interactor.trigger()` (`5.5 cm` buttons) | **`>= 92%`** first-attempt pinch for tremor users (`P-02`) | `LEAF Scenario 5` / IEC 62366 test |
| **Clinical Impact** | Obstacle Contact Rate (OCR) | N/A (Preview Stand-In) | **`>= 50%` reduction** vs. white-cane-only control | LVPEI / Aravind / Schepens IRB |
| **Retention** | 90-Day Device Retention | N/A (Hackathon) | **`>= 85%`** active at Day 90 (`< 15%` abandonment vs. `> 45%` eSight) | Opt-in clinic follow-up |

---

## 3. AARRR Product & Clinical Adoption Funnel (v1 Production)

| Funnel Stage | Clinical & Consumer Definition | Target Conversion | Key Lever |
| :--- | :--- | :---: | :--- |
| **Acquisition** | RP/POAG patients screened at LVPEI / Aravind / Lenskart / VA clinics or discovering via Foundation Fighting Blindness & XRI | `1,000` clinic referrals (Year 1) | Clinician trust (`P-03`) + viral `Simulated 10° Tunnel Mask` demos |
| **Activation** | Completes `F-10` supplemental-aid consent (`E-10`), `8°/10°/12°` preset calibration, and passes 5-minute O&M hallway walk (`>= 1` successful gaze-acquired cue) | **`>= 80%`** of referred patients | Zero-diplopia see-through optics + immediate `10h` cabinet save |
| **Retention** | Continues wearing `PeliPrism AR` `>= 3.0 h/day` at Day 30 and Day 90 | **`>= 85%`** at Day 90 | `> 85%` blank screen (`CLEAR_PATH`), `< 1` false alarm / 10 min, RP dim luminance cap |
| **Revenue** | Converts to reimbursed clinic/VA/ADIP license (`₹12,000–₹18,000/yr` institutional or `$19/mo` B2C SaaS on consumer `SPECS 27`) | **`>= 60%`** of activated clinic cohort | 90% cheaper than `$3,500–$5,950` `eSight`/`IrisVision` hardware |
| **Referral** | Patient recommends `PeliPrism AR` in RP/Glaucoma support groups or clinician refers peer hospitals | **NPS `>= 60`** / `0.4` peer referrals per active patient | Sighted family members experience RP via `Simulated 10° Tunnel Mask` |

---

## 4. Zero-PII Local Analytics Event Taxonomy (`E-08`)

> **Privacy-by-Design Law (`ADR-0006`):** In **MVP**, 100% of telemetry lives exclusively in the ephemeral in-memory **`256`-slot `TelemetryRingBuffer`** (`Assets/Scripts/Core/TelemetryBuffer.ts`) and Lens Studio Logger — **zero bytes are written to disk or network**. In **v1 (IRB / Clinic Mode)**, aggregated session summaries (`API-07`) are uploaded **only with explicit DPDP/HIPAA consent (`E-10`)** and strictly contain numeric geometric counters — **never raw video, audio, GPS, face IDs, or names**.

| Event Name | Trigger Condition | Strictly Allowed Properties (Zero PII) | Scope | Retention |
| :--- | :--- | :--- | :---: | :--- |
| `pp_session_started` | `PeliPrismOrchestrator` initializes | `app_version`, `runtime_mode` (`preview\|hardware`), `tunnel_diam_deg` (`8\|10\|12\|15`), `lighting_profile` (`dim\|indoor\|outdoor`), `disclaimer_shown` (`bool`) | MVP (RAM) / v1 (Opt-in) | MVP: 0s (RAM) · v1: 180d anonymized |
| `pp_state_transition` | `EngineFrame.state` changes (`CLEAR_PATH`, `PERIPHERAL_CUE`, `HAZARD_ACQUIRED`, `TRACKING_PAUSED`) | `prev_state`, `next_state`, `min_ttc_sec`, `active_arc_count`, `ring_radius_cm`, `dt_ms` | MVP (RAM + Logger) / v1 (Aggregated) | MVP: 256-slot ring · v1: counts only |
| `pp_cue_emitted` | New `PERIPHERAL_CUE` activates for an unlatched obstacle | `urgency` (`CAUTION\|URGENT`), `clock_sector` (`1..12`), `ecc_deg_bucket` (`5-15\|15-30\|30-45`), `ttc_bucket_sec`, `proximity_floor_hit` (`bool`), `audio_played` (`bool`) | MVP (RAM) / v1 (Opt-in) | MVP: RAM · v1: 180d anonymized |
| `pp_hazard_acquired` | Wearer brings alerted hazard inside `θ_ecc <= r_tunnel` | `acquire_latency_ms`, `is_dynamic` (`bool`), `rearmed_count` (`int`) | MVP (RAM) / v1 (Opt-in) | MVP: RAM · v1: 180d anonymized |
| `pp_tracking_paused` | `State 3: TRACKING_PAUSED` triggered (`R-01`) | `fault_reason` (`tracking_invalid\|depth_timeout\|non_finite_pose`), `paused_duration_ms` (on recovery) | MVP (RAM + Logger) / v1 (Mandatory QMS) | MVP: RAM · v1: 180d safety log |
| `pp_preset_changed` | Wearer pinches `TunnelSizeButton` or updates profile | `old_diam_deg`, `new_diam_deg`, `new_ring_radius_cm`, `source` (`sik_pill\|clinic_api`) | MVP (RAM) / v1 (Local `E-07`) | Local device only |
| `pp_mask_toggled` | Evaluator pinches `TunnelMaskButton` (`Preview` only) | `mask_enabled` (`bool`), `aperture_radius_cm` | MVP (Preview Only) | RAM only |
| `pp_frame_perf_bucket` | Every `300` frames (`5 s` at `60 FPS`) | `core_p50_ms`, `core_p95_ms`, `dropped_frames`, `clear_path_ratio` (`0..1`) | MVP (Logger) / v1 (Opt-in) | MVP: RAM · v1: 90d perf summary |

---

## 5. Dashboards & Operational Review Cadence

1. **MVP Engineering & Judging Surface (Hackathon — Zero Cloud Infra):**
   - **Vitest CLI Report (`npx vitest run`):** Instant `< 1 s` pass/fail report for `24` core math, latch, and state-machine assertions.
   - **Lens Studio Logger (`PeliPrismLeafTests.ts`):** Prints structured `[PELIPRISM] CLEAR_PATH -> PERIPHERAL_CUE` transition lines + `6/6 LEAF Scenarios PASSED`.
   - **Perfetto 15-Second Trace (`docs/03-engineering/PERFORMANCE.md`):** Visualizes `< 0.20 ms` `PeliPrismEngine.step()` slices and `0` GC pauses at `>= 60 FPS`.
2. **v1 Clinical IRB & Safety Dashboard (Production — GCP `asia-south1`, Opt-In Only):**
   - **Cohort Safety View (Dr. Meera / PI):** Displays anonymized site-level `OCR Reduction (%)`, `CLEAR_PATH Blank Ratio`, `TRACKING_PAUSED` frequency per 100 wear hours, and `Cue-to-Acquire Latency` histograms.
   - **QMS Post-Market Vigilance Alerts:** Triggers automated engineering review if `TRACKING_PAUSED` exceeds `2%` of wear time on any `SPECS 27` firmware release or if `core_p95_ms > 0.50 ms`.
