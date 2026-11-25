# PeliPrism AR — Spatial UI & Interaction Specification
> Project: PeliPrism AR · Owner: Senior Low-Vision Psychophysics Specialist & Spatial UX Designer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Design System](./DESIGN_SYSTEM.md) · [Accessibility](./ACCESSIBILITY.md) · [Localization](./LOCALIZATION.md) · [PRD](../01-product/PRD.md) · [Architecture](../03-engineering/ARCHITECTURE.md)

---

## 1. Spatial Viewport & Coordinate Geometry Overview

PeliPrism AR operates inside the **Snap `SPECS 27` binocular additive waveguide (`37° × 32°` Preview FOV; `51°` hardware)** using Lens Studio `5.23.2` native right-handed centimeter coordinates (`+X` Right, `+Y` Up, **`-Z` Camera Viewing Forward**).

All spatial layers occupy **three non-overlapping depth and elevation zones** so mobility cues, world depth confirmations, and ergonomic hand controls never collide:

| Spatial Layer | Depth (`Z` from Eyes) | Vertical / Angular Zone | Anchor Mode | Active Components |
| :--- | :--- | :--- | :--- | :--- |
| **Layer 1: Horizon Ring Plane** | **`Z = 110 cm`** (`-110 cm` local Z) | Concentric ring at `R_ring = 6.40 / 8.00 / 9.61 cm` (`3.33° / 4.16° / 4.99°`), strictly outside `2.8°` fovea (`R >= 5.38 cm`) | Head-locked (0-lag) | `CMP-01` Crescent Arcs (max `3`), `CMP-03` `12h` Tracking Paused Glyph, `CMP-06` Calibration Ring |
| **Layer 2: World-Anchored 1:1 Depth Plane** | **`Z = 60 cm – 350 cm`** (actual physical obstacle distance) | Real 3D hazard position inside working central tunnel (`θ_ecc <= r_tunnel`) | Rigidly World-Anchored | `CMP-02` `1:1` Electric Cyan (`#00F0FF`, `1.5 cm` stroke) Wireframe Contour (`1.0s` hold) |
| **Layer 3: Lower-Field Ergonomic SIK Plane** | **`Z = 90 cm`** (`-90 cm` local Z) | **`-11.5°` pitch** (`Y_local = -18.3 cm`; spans `-9.6°` to `-13.4°` vertical, giving `4.6°` gap below `10°` ring & `2.6°` margin above `-16°` FOV edge) | Soft head-follow (pitch-clamped) | `CMP-04` `22 × 6 cm` SIK Control Pill with two `5.5 × 5.5 cm` (`3.5°`) `PinchButton`s |
| **Layer 0 (Preview Stand-In Only):** | `Z = 105 cm` (just in front of ring) | Outer scotoma `θ_ecc > r_tunnel` | Head-locked (Preview-only) | `CMP-05` Toggleable Simulated Tunnel Mask (`F-06`) |

---

## 2. State Machine & Spatial Transitions

```mermaid
flowchart TD
    Boot["Boot / Clinical Disclaimer Card (F-10)\nStationary Pre-Walk Acknowledgement"] -->|"Pinch 'I Understand' or Voice Confirm"| S0

    S0["State 0: CLEAR_PATH\nringOpacity = 0.0 (0 Pixels Drawn)\nParallel walls suppressed (|X| > 45 cm)"]
    S1A["State 1A: PERIPHERAL_CUE (CAUTION)\n1.5s <= TTC < 2.5s & r_tunnel < θ_ecc <= 45°\nSingle #FFB800 Crescent + 440Hz Wood-Tap"]
    S1B["State 1B: PERIPHERAL_CUE (URGENT)\nTTC < 1.5s OR dist < 65cm (Proximity Floor)\nDouble #FF5252/#00F0FF Chevron (1.8Hz) + 880->1046Hz"]
    S2["State 2: HAZARD_ACQUIRED\nWearer Glances: θ_ecc <= r_tunnel\nArc fades 0.15s + 1:1 #00F0FF Wireframe 1.0s + Latch"]
    S3["State 3: TRACKING_PAUSED (Fail-Safe)\ntrackingValid = false OR depth stale > 500ms\n12h #D9A05B Broken-Ring (35%) + 330->220Hz Chime"]

    S0 -->|"Hazard enters TTC < 2.5s"| S1A
    S0 -->|"Sudden hazard TTC < 1.5s or d < 65cm"| S1B
    S1A -->|"TTC drops < 1.5s or d < 65cm"| S1B
    S1B -->|"Wearer slows; TTC >= 1.5s"| S1A
    S1A -->|"Hazard clears / TTC >= 2.5s"| S0
    S1A & S1B -->|"Head turns toward cue (θ_ecc <= r_tunnel)"| S2
    S2 -->|"1.0s contour complete & no other hazards"| S0
    S2 -->|"Dynamic hazard re-arms (|v_obs|>=10 cm/s, ΔTTC<0 or Δφ>15°)"| S1B

    S0 & S1A & S1B & S2 -->|"SLAM / Depth / NaN fault"| S3
    S3 -->|"Valid pose & depth restored"| S0
```

---

## 3. Screen & Spatial State Specifications (Wireframes, Components, States & Telemetry)

### 3.1 State 0 — `CLEAR_PATH` ("When to Show Nothing", `F-04`)
- **Purpose:** Preserve `100%` unoccluded natural `20/20`–`20/40` central vision during normal walking (`>85%` of session time) when no obstacle intersects the Minkowski `45 cm` body-clearance corridor within `TTC < 2.5s` or `65 cm` proximity floor.
- **Scope:** MVP & v1.
- **Visual Invariant:** **`ringOpacity === 0.0` (`0` hazard pixels rendered)**. *(Note: An earlier visual concept showed a persistent dashed reticle during State 0; per reconciled clinical spec `PROJECT_BRIEF.md` & LEAF Scenario 1, the reticle is strictly invisible during `State 0` and appears only for `1.5s` during SIK preset calibration or when the Preview-only `Tunnel Mask` stand-in is ON.)*

```text
+------------------------------------------------------------------------------+  +16.0° Up
|  SNAP SPECS 27 WAVEGUIDE (37° x 32° at Z = 110 cm)        STATE 0: CLEAR_PATH|
|  #000000 = 100% Transparent See-Through Glass                                |
|                                                                              |
|                                                                              |
|                         ( 100% CLEAR NATURAL SIGHT )                         |
|                                                                              |
|                        0 pixels on Horizon Ring (Z=110cm)                    |
|                        Parallel walls (|X|=110cm > 45cm)                     |
|                        silently suppressed by Minkowski filter               |
|                                                                              |
|                                                                              |
|                                                                              |
|                   +--------------------------------------+       -9.6°       |
|       Z = 90 cm   | [ Tunnel: 10° ]    [ Mask: OFF ]     |      -11.5° pitch |
|                   +--------------------------------------+      -13.4°       |
+------------------------------------------------------------------------------+  -16.0° Down
-18.5° Left                                                              +18.5° Right
```

- **Components:** `CMP-04` (SIK Control Pill at `Z = 90 cm`, `-11.5°` pitch; optionally auto-dimmed to `35%` border opacity after `8s` of inactivity in v1).
- **Audio:** Silent (`0 dB`).
- **UI States:**
  - *Empty / Default:* `0` active arcs, `ringOpacity = 0.0`.
  - *Loading (Boot `< 500 ms`):* Routes directly to `State 3: TRACKING_PAUSED` until first valid `HeadPose` (`trackingValid === true`) and `ObstacleSnapshot` arrive.
  - *Error / Offline:* Runs `100%` offline on-device (`M-01`); network offline causes zero disruption. Pose/depth fault transitions immediately to `State 3`.
  - *Success:* Verified by LEAF Scenario 1 (`activeArcs.length === 0 && ringOpacity === 0`).
- **Telemetry Events (`E-08` `TelemetryRingBuffer`):** `pp.state.transition { from, to: 'CLEAR_PATH', activeArcCount: 0, cpuMs }`.

---

### 3.2 State 1A — `PERIPHERAL_CUE (CAUTION)` (`F-01`, `F-02`, `F-05`)
- **Purpose:** Warn the wearer `1.5s–2.5s` ahead of an approaching peripheral obstacle (`r_tunnel < θ_ecc <= 45°`, `5 cm <= Y <= 185 cm`, `|X_clearance| <= 45 cm`) such as an ajar temple-height cabinet door (`cabinet_01` at `10 o'clock`, `Y = 162 cm`) so they have time to execute a calm head glance.
- **Scope:** MVP & v1.

```text
+------------------------------------------------------------------------------+  +16.0° Up
|  STATE 1A: PERIPHERAL_CUE (CAUTION)   TTC = 2.1s   θ_ecc = 19.2° (10h Left) |
|                                                                              |
|       [Ajar Overhead Cabinet Door]                                           |
|       (Physical object at 10h, invisible                                     |
|        outside biological 10° tunnel)                                        |
|                  \                                                           |
|                   \    . - ~ ~ - .       <-- R_ring = 8.00 cm (4.16°) at Z=110cm
|                    \ ' ///////     ' .       30° sector (~4.2cm) x 0.45cm stroke
|                    /  // #FFB800     \       Single Amber Crescent (100ms fade-in)
|                   |    [ 2.8° FOVEA ] |      Central R >= 5.38 cm 100% EMPTY
|                   |     UNOCCLUDED    |      Audio: Left-ear 440Hz wood-tap
|                    \                 /       (pan = -0.78, 450ms cooldown)
|                     ' .           . '                                        |
|                         ' - _ - '                                            |
|                                                                              |
|                   +--------------------------------------+                   |
|       Z = 90 cm   | [ Tunnel: 10° ]    [ Mask: OFF ]     |      -11.5° pitch |
|                   +--------------------------------------+                   |
+------------------------------------------------------------------------------+  -16.0° Down
```

- **Components:** `CMP-01` (1–3 single-stroke `#FFB800` crescents, `30°` sector × `0.45 cm` radial stroke, `100 ms` cubic ease-out fade-in; sorted by lowest `TTC`, capped at `MAX_VISIBLE_ARCS = 3`).
- **Copy:** Zero text inside the ring.
- **Audio:** `--pp-sfx-caution` (`440 Hz` wood-tap, azimuth HRTF panned to `sin(θ_az)`, `450 ms` cooldown).
- **UI States:**
  - *Multi-Hazard (2–3 simultaneous):* e.g., `10 o'clock` overhead cabinet (`#FFB800`) + `5 o'clock` floor step-stool (`#FFB800` or `#FF5252`). Arcs occupy distinct `30°` sectors with `< 3.5%` combined tunnel occlusion.
  - *Saturation (`> 3` hazards):* Strictly renders the `3` lowest-`TTC` threats; never clutters the ring.
  - *Success:* Verified by LEAF Scenario 2 (`activeArcs[0].clockDeg ≈ 300°`, `urgency === 'CAUTION'`).
- **Telemetry Events:** `pp.cue.activated { hazardId, urgency: 'CAUTION', clockDeg, eccDeg, ttcSec, audioPan }`.

---

### 3.3 State 1B — `PERIPHERAL_CUE (URGENT)` (`F-01`, `F-02`, `F-05`)
- **Purpose:** Deliver an unmistakable, seizure-safe stop/evade warning when `TTC < 1.50s` (e.g., lateral rolling utility cart `cart_01` from `3 o'clock` at `TTC = 1.18s`) **or** when a static hazard breaches the zero-velocity lean-in proximity floor (`dist < 65 cm`, **R-05**).
- **Scope:** MVP & v1.

```text
+------------------------------------------------------------------------------+  +16.0° Up
|  STATE 1B: PERIPHERAL_CUE (URGENT)   TTC = 1.18s (or d < 65 cm)   3h Right   |
|                                                                              |
|                                                                              |
|                        . - ~ ~ - .                                           |
|                     .'             ' .==\                                    |
|                    /                 \  \\  <-- Double Concentric Chevron    |
|                   |    [ 2.8° FOVEA ] | |||     Core: #FF5252 (Coral)        |
|                   |     UNOCCLUDED    | ||>     Outer Rim: #00F0FF (Cyan)    |
|                    \                 /  //      Pulse: 1.8 Hz smooth sine    |
|                     ' .           . '==/        (Hard ceiling <= 2.0 Hz)     |
|                         ' - _ - '       \                                    |
|                                          \   [Rolling Cart approaching       |
|                                           --> from 3h at v_x = -65 cm/s]     |
|                                                                              |
|                   +--------------------------------------+                   |
|       Z = 90 cm   | [ Tunnel: 10° ]    [ Mask: OFF ]     |      -11.5° pitch |
|                   +--------------------------------------+                   |
+------------------------------------------------------------------------------+  -16.0° Down
```

- **Components:** `CMP-01` in Urgent mode: twin concentric `30°` arcs separated by `0.35 cm` gap with subtle inward chevron notch; `#FF5252` core + `#00F0FF` outer rim (`0.15 cm` halo) pulsing smoothly at **`1.8 Hz`** (`opacity 0.55 ↔ 1.00`; steady `1.00` if v1 Reduced Motion enabled).
- **Audio:** `--pp-sfx-urgent` (`880 → 1046 Hz` rapid double-tap, azimuth HRTF panned e.g. `audioPan = +0.75` for `3 o'clock`, `450 ms` cooldown).
- **UI States:**
  - *Proximity Floor Trigger (`v_head ≈ 0`, `d < 65 cm`):* Triggers identically even when standing still and leaning sideways toward a shelf edge (**R-05**).
  - *Dynamic Re-Arm:* If a previously acknowledged dynamic obstacle (`|v_obs| >= 10 cm/s`) accelerates or shifts bearing `> 15°`, it immediately re-enters `State 1B`.
  - *Success:* Verified by LEAF Scenario 4 (`urgency === 'URGENT'`, `doublePulse === true`, `audioPan > +0.5`).
- **Telemetry Events:** `pp.cue.escalated { hazardId, urgency: 'URGENT', trigger: 'TTC' | 'PROXIMITY_FLOOR', ttcSec, distCm, pulseHz: 1.8 }`.

---

### 3.4 State 2 — `HAZARD_ACQUIRED` (Gaze Auto-Dismiss & 1:1 Cyan Depth Lock, `F-03`)
- **Purpose:** The exact frame the wearer turns their head to bring a cued obstacle inside their working central tunnel (`θ_ecc <= r_tunnel`), dismiss the inner Horizon Ring arc (`0.15s` fade-out) so it never blocks central sight, and project a **1:1 world-anchored Electric Cyan (`#00F0FF`) 3D edge wireframe** (`1.5 cm` stroke) onto the physical obstacle for `1.0s` to verify stereoscopic depth before latching silent.
- **Scope:** MVP & v1.

```text
+------------------------------------------------------------------------------+  +16.0° Up
|  STATE 2: HAZARD_ACQUIRED   Head turned 19° Left (θ_ecc = 1.8° <= 5.0°)      |
|                                                                              |
|                                                                              |
|                         +-------------------+                                |
|                         |  1:1 WORLD-LOCKED |  <-- #00F0FF Electric Cyan     |
|                         |  CYAN WIREFRAME   |      1.5 cm 3D edge contour    |
|                         |  (Cabinet Corner) |      Anchored to real obstacle |
|                         |   at Z = 140 cm   |      at Z = 140 cm (1.0s hold) |
|                         +-------------------+                                |
|                                                                              |
|                     ( Inner 10h Horizon Arc                                  |
|                       DISMISSED in 0.15s -> 0% )                             |
|                     acknowledgedIds.add('cabinet_01')                        |
|                                                                              |
|                   +--------------------------------------+                   |
|       Z = 90 cm   | [ Tunnel: 10° ]    [ Mask: OFF ]     |      -11.5° pitch |
|                   +--------------------------------------+                   |
+------------------------------------------------------------------------------+  -16.0° Down
```

- **Components:** `CMP-02` (World-anchored 12-edge wireframe in `#00F0FF`, `1.5 cm` stroke, `1.0s` steady hold + `0.15s` fade-out); `CMP-01` inner arc dismissed in `0.15s`.
- **Latching Rules (`GazeAckLatch.ts`):**
  - **Static hazards (`|v_obs| < 10 cm/s`):** Latched in `AckRecord` (`E-06`); stays silent until wearer moves `> 250 cm` away + `5.0s` cooldown expires. Zero repeat nagging while walking past!
  - **Dynamic hazards (`|v_obs| >= 10 cm/s`):** Re-arms immediately if `TTC` decreases or bearing shifts `> 15°`.
- **Audio:** Silent (visual confirmation replaces sound once wearer has acquired the hazard).
- **UI States:**
  - *Partial Glance (`θ_ecc > r_tunnel`):* Arc remains active; does not prematurely dismiss.
  - *Success:* Verified by LEAF Scenario 3 (`arcVisible === false`, `contourVisible === true`, `acknowledgedIds.has('cabinet_01')`).
- **Telemetry Events:** `pp.hazard.acquired { hazardId, eccDeg, distCm, isDynamic, contourHoldSec: 1.0 }`.

---

### 3.5 State 3 — `TRACKING_PAUSED` (Fail-Safe Honesty Overlay, `F-04`)
- **Purpose:** Eliminate the single deadliest AR low-vision hazard (**R-01**): silent SLAM/depth dropout masquerading as a blank `State 0 (CLEAR_PATH)`. Whenever `pose.trackingValid === false`, `pose` contains `NaN/Infinity`, `dtSec > 0.5s`, or depth source reports stale/zero confidence, all stale hazard arcs clear and a calm, unmistakable `12 o'clock` broken-ring pause glyph renders with a descending audio chime.
- **Scope:** MVP & v1.

```text
+------------------------------------------------------------------------------+  +16.0° Up
|  STATE 3: TRACKING_PAUSED (Fail-Safe)   trackingValid = false / Depth Stale  |
|                                                                              |
|                                 . - .                                        |
|                                ( | | )   <-- 12 o'clock Broken-Ring Glyph    |
|                                 '   '        #D9A05B Slate-Amber (35% alpha) |
|                                              Positioned on R_ring at 12h     |
|                                              Steady (ZERO strobe/pulse)      |
|                                                                              |
|                         [ 2.8° FOVEA ]       Audio: Descending chime         |
|                          UNOCCLUDED          330 Hz -> 220 Hz (5s debounce)  |
|                                                                              |
|                                                                              |
|                   ( Stale hazard arcs purged immediately )                   |
|                                                                              |
|                   +--------------------------------------+                   |
|       Z = 90 cm   | [ Tunnel: 10° ]    [ Mask: OFF ]     |      -11.5° pitch |
|                   +--------------------------------------+                   |
+------------------------------------------------------------------------------+  -16.0° Down
```

- **Components:** `CMP-03` (`1.8 × 1.8 cm` broken-ring pause glyph in `#D9A05B` at `35% × profileGain` alpha, placed at `12 o'clock` on `R_ring` = `Y = +R_ring`, `Z = -110 cm`).
- **Audio:** `--pp-sfx-paused` (`330 → 220 Hz` descending chime, `5.0s` debounce so intermittent tracking flutter never spams the wearer). In v1, paired with calm localized speech (*"Tracking paused. Use primary cane."*).
- **UI States:**
  - *Auto-Recovery:* The moment `3` consecutive valid frames arrive (`~50 ms`), glyph fades out over `150 ms` and engine resumes `State 0` or `State 1`.
  - *Success:* Verified by LEAF Scenario 6 (`state === 'TRACKING_PAUSED'`, `pauseGlyphVisible === true`, `activeArcs.length === 0`).
- **Telemetry Events:** `pp.failsafe.tracking_paused { reason: 'POSE_INVALID' | 'DEPTH_STALE' | 'NAN_GUARD', durationMs }`.

---

### 3.6 SIK Control Pill (`F-07`) — Lower-Field Ergonomic Overlay
- **Purpose:** Enable effortless one-handed low-vision tunnel preset cycling (`10° → 12° → 8°`) and sighted-judge demo mask toggling (`Mask ON/OFF`) without cluttering the walking horizon.
- **Scope:** MVP (`Tunnel` + `Mask`); v1 replaces `Mask` button on patient hardware with `Light [Dim/In/Out]` luminance toggle (`F-10`) and optional `Read` button (`F-11`).

```text
   Z = 90 cm · Pitch = -11.5° (Y_local = -18.3 cm) · Total Pill: 22.0 cm x 6.0 cm (13.9° x 3.8°)
   +------------------------------------------------------------------------+
   |  1.5cm  +-----------------+   2.0cm   +-----------------+  1.5cm       |
   |  pad    |   (O)           |    gap    |   [o]           |  pad         |
   |         |  TUNNEL         |           |  MASK           |              |
   |         |   10°           |           |   OFF           |              |
   |         +-----------------+           +-----------------+              |
   |          5.5 x 5.5 cm                  5.5 x 5.5 cm                    |
   |          (3.5° x 3.5°)                 (3.5° x 3.5°)                   |
   +------------------------------------------------------------------------+
             TunnelSizeButton              TunnelMaskButton
             Cycles: 10° -> 12° -> 8°      Toggles: OFF <-> ON (Preview only)
```

- **Interaction Feedback:**
  - *Hover / Ray Focus:* Button outline illuminates from `#8FA6B8` to `#00F0FF`.
  - *Pinch Confirm (`TunnelSizeButton`):* Plays `660 Hz` click (`--pp-sfx-sik-click`), updates `PeliPrismEngine.setTunnelDiameterDeg()`, scales `R_ring` (`8.00 → 9.61 → 6.40 cm`), and shows `CMP-06` dashed calibration preview ring for `1.5s` before returning to `0` pixels.
  - *Pinch Confirm (`TunnelMaskButton`):* Plays click, toggles `CMP-05` `Simulated Tunnel Mask` (auto-sized to current `R_bio` for `8°/10°/12°`).
- **Success:** Verified by LEAF Scenario 5 (`ringRadiusCm` transitions `8.00 → 9.61 → 6.40 cm` on pinch).
- **Telemetry Events:** `pp.sik.tunnel_preset_changed { prevDeg, nextDeg, newRingRadiusCm }`, `pp.sik.tunnel_mask_toggled { enabled }`.

---

### 3.7 Simulated Tunnel Mask Stand-In (`F-06`, Lens Studio Preview Only)
- **Purpose:** Give sighted Devpost judges (**P-04**) an immediate 4-second visceral empathy experience of Retinitis Pigmentosa `10°` tunnel blindness in Lens Studio Desktop Preview before activating PeliPrism AR cues.
- **Scope:** MVP Desktop Preview Stand-In **only** (hard-stripped / disabled on physical SPECS patient builds).

```text
+------------------------------------------------------------------------------+
| ############################################################################ |
| ####################  SIMULATED RP SCOTOMA VIGNETTE  ####################### |
| ####################  (Opaque Black Outside R_bio)   ####################### |
| ###################### . - ~ ~ ~ ~ ~ - . ################################### |
| #################### '   . - ~ - .       ' ################################# |
| ################### /  ' ///////// '      \ ################################ |
| ################## |  |  10° CLEAR  |      | <-- Outer aperture: R_bio       |
| ################## |  |  TUNNEL     |      |     (9.62cm @ 10°, 7.69cm @ 8°, |
| ################### \  '           '      /       11.56cm @ 12° at Z=110cm)  |
| #################### ' .  R_ring=8cm   . ' ################################# |
| ###################### ' - _ _ _ _ _ - ' ################################### |
| ############################################################################ |
| #############  +--------------------------------------+  ################### |
| #############  | [ Tunnel: 10° ]    [ Mask: ON  ]     |  ################### |
| #############  +--------------------------------------+  ################### |
+------------------------------------------------------------------------------+
```

- **Key Clinical Detail:** The simulated scotoma aperture cuts at **`R_bio`** (`7.69 / 9.62 / 11.56 cm`), while the PeliPrism cues render cleanly **inside** the visible hole at **`R_ring`** (`6.40 / 8.00 / 9.61 cm`, `0.832×` inset), visually proving to judges why Peli's optical inset keeps hazards legible inside the patient's remaining vision!

---

### 3.8 Clinical Onboarding Disclaimer Card (`F-10`)
- **Purpose:** Enforce clinical & regulatory safety boundaries (**R-02**, **R-09**, **ADR-0006**) before active mobility begins, confirming that PeliPrism AR is a supplemental peripheral aid and does not detect stairs, drop-offs, or clear glass.
- **Scope:** MVP (compact startup card with 1-pinch dismiss, auto-bypassable in automated LEAF harness via `skipDisclaimerForTest = true`); v1 (full localized spoken onboarding + persistent `ClinicalConsentRecord` `E-10`).

```text
+------------------------------------------------------------------------------+  +16.0° Up
|                 Z = 110 cm · Stationary Pre-Walk Card (42 x 26 cm)           |
|                                                                              |
|            +----------------------------------------------------+            |
|            |  [!]  PELIPRISM AR — SUPPLEMENTAL AID NOTICE       |            |
|            |                                                    |            |
|            |  PeliPrism AR warns of closing peripheral hazards. |            |
|            |  • ALWAYS use your white cane, guide dog, or guide.|            |
|            |  • Does NOT detect down-stairs, curbs, or glass.   |            |
|            |  • Pause glyph (||) at 12 o'clock = tracking off.  |            |
|            |                                                    |            |
|            |           +----------------------------+           |            |
|            |           |    [ I UNDERSTAND (6cm) ]  |           |            |
|            |           +----------------------------+           |            |
|            +----------------------------------------------------+            |
+------------------------------------------------------------------------------+  -16.0° Down
```

- **Components:** `CMP-07` (High-contrast `#E8EEF2` text on `#1A222B` translucent card, `#FFB800` border, `0.57°` body cap height, single `14 × 6 cm` `PinchButton` exceeding `3.5°` target size).
- **Audio:** Auto-plays spoken disclaimer summary on boot (v1 localized via `LOCALIZATION.md`; MVP displays clear text + soft start chime).
- **UI States:**
  - *Initial:* Mobility cues gated until user pinches `I UNDERSTAND` (or says `"I understand"` in v1 `/specs-asr`).
  - *Walking While Card Open (`v_head > 25 cm/s`):* Card immediately auto-fades and engages mobility engine so a stationary modal NEVER blinds a walking patient!
- **Telemetry Events:** `pp.onboarding.disclaimer_acknowledged { version: '1.0', method: 'PINCH' | 'VOICE' | 'AUTO_WALK_SAFETY' }`.

---

### 3.9 Optional v1 Stationary Scene Readout Banner (`F-11`, v1 Only)
- **Purpose:** When the user is standing completely still (`v_head < 10 cm/s`) and invokes `"Read ahead"` via `/specs-asr` (`M-03`) or SIK `Read` button, Gemini Live (`M-02`) reads an aisle sign or door label aloud with a brief 2-line high-contrast transcript below the fovea.
- **Safety Interlock:** Immediately cancels and clears to `0` pixels the instant `v_head >= 15 cm/s` or any `State 1A/1B` collision cue triggers. Never competes with deterministic mobility cues (**ADR-0001**).

---

## 4. Cross-Cutting UI States Matrix

| Cross-Cutting State | Visual Presentation | Audio Feedback | Recovery / User Action | Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Empty (`CLEAR_PATH`)** | `0` pixels rendered (`ringOpacity = 0.0`) | Silence | Normal walking state (`>85%` of session) | MVP & v1 |
| **Loading (Cold Start `< 1s`)** | `State 3` `12h` Slate-Amber broken-ring (`#D9A05B`, `35%`) | Silent for first `500 ms`, then single pause chime if still uninitialized | Auto-transitions to Disclaimer / `State 0` once pose + hazard source ready | MVP & v1 |
| **Error (SLAM / Depth / NaN Fault)** | `State 3` `12h` broken-ring; all stale arcs purged | Descending chime (`330 → 220 Hz`, `5s` debounce) | Auto-recovers on `3` valid consecutive frames | MVP & v1 |
| **Offline (Zero Internet)** | **Zero visual change** — `Core/` (`M-01`) is `100%` local | Normal spatial audio | Mobility unaffected; v1 `F-11` voice readout gracefully speaks *"Offline — mobility radar active."* | MVP & v1 |
| **Success (Hazard Safely Cleared)** | `State 2` `1:1` `#00F0FF` wireframe (`1.0s`) → `State 0` (`0` pixels) | Silence after gaze acquisition | Static hazard latched until `> 250 cm` + `5s` cooldown | MVP & v1 |
| **Battery Low (`< 15%`, Hardware v1)** | Single `2.0s` amber pill badge below ring (`-11.5°`) — never inside ring | Spoken *"Battery 15%. Prepare primary cane."* | Switches to `NIGHT_DIM` gain cap (`0.35`) to extend optical runtime | v1 |

---

## 5. Telemetry Event Taxonomy (`E-08` — Zero PII)

All MVP telemetry writes into the pre-allocated 256-slot `TelemetryRingBuffer` (`Assets/Scripts/Core/TelemetryBuffer.ts`) with **`0` heap allocations per frame** and **`0` PII / camera frames**. In v1 clinical trials (opt-in `API-07`), only aggregated numeric summaries leave the device.

| Event Name | Trigger | Payload Fields (All Numeric / Enum — Zero PII) | Consumer |
| :--- | :--- | :--- | :--- |
| `pp.state.transition` | `EngineFrame.state` changes | `frameSeq`, `tSec`, `fromState`, `toState`, `activeArcCount`, `cpuMs` | LEAF Assertions & Perf Budget |
| `pp.cue.activated` | New hazard enters `State 1A` or `1B` | `hazardId`, `urgency`, `clockDeg`, `eccDeg`, `ttcSec`, `distCm`, `audioPan` | LEAF Scenarios 2, 4 |
| `pp.hazard.acquired` | Wearer glances (`θ_ecc <= r_tunnel`) | `hazardId`, `timeToAcquireMs`, `eccDeg`, `isDynamic` | LEAF Scenario 3 & Clinical UX KPI |
| `pp.failsafe.tracking_paused` | `State 3` entered or exited | `active`, `reasonCode`, `recoveryMs` | LEAF Scenario 6 & ISO 14971 Safety Log |
| `pp.sik.tunnel_preset_changed` | `TunnelSizeButton` pinched | `prevDeg`, `nextDeg`, `ringRadiusCm` | LEAF Scenario 5 |
| `pp.sik.tunnel_mask_toggled` | `TunnelMaskButton` pinched | `enabled`, `tunnelDiamDeg` | LEAF Scenario 5 (Preview only) |
| `pp.onboarding.disclaimer_acknowledged` | `F-10` dismissed | `policyVersion`, `method` | v1 `E-10` Consent Audit |
