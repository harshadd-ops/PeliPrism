# PeliPrism AR — User Journeys & Clinical Edge Cases
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [Personas](./PERSONAS.md) · [User Stories](./USER_STORIES.md) · [UI Spec](../02-design/UI_SPEC.md)

---

## 1. Journey Architecture Overview

Every journey contrasts the **Current State** (pain, hazard exposure, abandonment) against the **Future State with `PeliPrism AR`** across **MVP (Hackathon Preview)** and **v1 (Production `SPECS 27`)**, highlighting **Moments of Truth (MoT)**, the **emotional trajectory** (`1` = severe distress -> `5` = calm confidence), and **clinical safety edge cases** (including `State 3: TRACKING_PAUSED` and zero-velocity lean-in).

---

## 2. Persona `P-01` — Ananya Kulkarni (RP `10°` Tunnel · Kitchen & Commute Corridor)

### 2.1 Current State vs. Future State (Mermaid Journey)

```mermaid
journey
    title P-01 Ananya (RP 10° Tunnel) — Current State (White Cane Alone)
    section Morning Kitchen
      Walks down hallway holding coffee mug: 4: Ananya
      Ajar cabinet door sits at 19° upper-left (blind): 2: Ananya
      Strikes left temple on cabinet corner (CLANG): 1: Ananya
    section Office Commute
      Sweeps cane on floor; hand held up at forehead: 2: Ananya
      Clipped by rolling cart from 24° right: 1: Ananya
      Exhausted and anxious in unfamiliar corridors: 2: Ananya
```

```mermaid
journey
    title P-01 Ananya (RP 10° Tunnel) — Future State (PeliPrism AR + Cane)
    section Launch & Clear Corridor
      Brief 3s supplemental-aid notice then 0 pixels (CLEAR_PATH): 5: Ananya
      Walks straight along parallel walls with zero glare: 5: Ananya
    section Overhang Avoidance (MoT #1 & #2)
      10 o'clock Amber crescent fades in 100ms + left wood-tap (TTC 2.1s): 4: Ananya
      Glances left; crescent vanishes 0.15s + 1:1 Cyan cabinet lock 1.0s: 5: Ananya
      Steps cleanly past latched cabinet with zero re-beeps: 5: Ananya
    section Cross-Traffic Cart & Fail-Safe (MoT #3)
      3 o'clock Urgent Coral+Cyan double-chevron (1.8Hz) + right double-tap: 4: Ananya
      Pauses cleanly; cart passes; display returns to 0 pixels: 5: Ananya
```

### 2.2 Detailed Stage-by-Stage Breakdown & Moments of Truth

| Stage | State Machine | Emotional Score (Before -> After) | Moment of Truth (MoT) & Clinical Requirement | Scope |
| :--- | :--- | :---: | :--- | :---: |
| **1. Startup** | `CLEAR_PATH` | `3 -> 5` | **MoT #0 (Trust):** `3.0 s` lower-field supplemental-aid notice (`F-10`) never touches the `2.8°` central fovea, then clears to `0` pixels (`#000000`). | MVP + v1 |
| **2. Parallel Corridor** | `CLEAR_PATH` | `2 -> 5` | **MoT #1 (Sattvic Restraint):** Walking at `75 cm/s` between walls at `|X| = 110 cm` produces **0 pixels and 0 audio** (`F-01`, `F-04`) — eliminating alarm fatigue. | MVP + v1 |
| **3. Overhang Warning** | `PERIPHERAL_CUE` (`CAUTION`) | `1 -> 4` | **MoT #2 (Early Warning):** At `TTC = 2.1 s`, `10 o'clock` (`300°`) `#FFB800` `30°` arc fades in over `100 ms` on `R = 8.00 cm` (`Z = 110 cm`) + `440 Hz` left-ear wood-tap (`F-02`, `F-05`). | MVP + v1 |
| **4. Gaze Acquisition** | `HAZARD_ACQUIRED` | `2 -> 5` | **MoT #3 (Zero Friction):** Head turn brings `cabinet_01` to `θ_ecc <= 5.0°`; crescent hides in `0.15 s`, 1:1 `#00F0FF` wireframe confirms physical edge for `1.0 s`, static latch prevents repeat alarms (`F-03`). | MVP + v1 |
| **5. Dynamic Cart** | `PERIPHERAL_CUE` (`URGENT`) | `1 -> 4` | **MoT #4 (Dynamic Re-Arm):** `cart_01` (`65 cm/s`, `3 o'clock`, `TTC = 1.2 s`) triggers Coral+Cyan `1.8 Hz` double-chevron + right-ear `880->1046 Hz` double-tap; re-arms immediately if cart speeds up (`F-01`, `F-03`). | MVP + v1 |

---

## 3. Persona `P-02` — Rameshwar Iyer (Advanced POAG `12°` Tunnel · Home & Doorways)

### 3.1 Current State vs. Future State (Mermaid Flowchart)

```mermaid
flowchart LR
    subgraph Current["Current State (Fear of Falls & Tritanopia Friction)"]
        C1["Walks slowly staring at floor\n(misses doorways & shelves)"] --> C2["Low stool at 5 o'clock\nfalls in paracentral scotoma"]
        C2 --> C3["Near-fall / hip-fracture fear;\nrefuses tiny gesture UIs"]
    end
    subgraph Future["Future State (PeliPrism AR 12° Preset + Cane)"]
        F1["1-hand pinch on 5.5cm SIK\nTunnelSizeButton -> 12° (R=9.61cm)"] --> F2["Walks upright; stool triggers\n5h Amber arc + stereo tap"]
        F2 --> F3["Doorway (78cm) quiet when centered;\n9h/3h nudge only if drift > 10cm"]
        F3 --> F4["Calm balance preserved;\ncolorblind-safe shape + audio"]
    end
    Current -. "Replaced by" .-> Future
```

### 3.2 Moments of Truth for `P-02`
- **MoT #1 (Tremor-Forgiving 1-Hand Control):** Reaching up with his free hand (while his other hand holds his cane) to pinch `TunnelSizeButton` (`5.5 cm × 5.5 cm` / `3.5°` at `Z = 90 cm`, `-11.5°` pitch) cycles `10° -> 12°` (`R_ring = 9.61 cm`) on the first attempt without missing or occluding his central sight (`F-07`).
- **MoT #2 (Tritanopia-Safe Dual Coding):** Even with impaired blue-yellow perception, Rameshwar distinguishes `CAUTION` (single solid arc + single `440 Hz` tap) from `URGENT` (double concentric chevron pulsing gently at `1.8 Hz` + double `880 -> 1046 Hz` tap) without relying on hue alone (`F-02`, `F-05`).
- **MoT #3 (Non-Startling Balance Preservation):** Zero `> 2 Hz` strobing and soft wood-tap timbre prevent startle reflexes during doorway transitions (`F-01`, `F-05`).

---

## 4. Persona `P-03` — Dr. Meera Subramanian (Low-Vision Optometrist · Clinic Fitting & IRB Pilot)

### 4.1 Current State vs. Future State (Mermaid Journey)

```mermaid
journey
    title P-03 Dr. Meera (LVPEI Clinician) — Current vs. Future Fitting Workflow
    section Current (Fresnel Prisms / eSight)
      Measures 10° Goldmann field; sticks 57Δ Fresnel prism: 3: Dr. Meera
      Patient reports double vision and wall clutter: 2: Dr. Meera
      $5k eSight trial rejected due to cost & opaque screen: 1: Dr. Meera
    section Future (PeliPrism AR v1 Clinic Flow)
      Selects 10° preset (R=8.00cm, 0.832 inset, 2.8° fovea safe): 5: Dr. Meera
      Verifies State 3 TRACKING_PAUSED fail-safe in 10 seconds: 5: Dr. Meera
      Runs indoor mobility course; exports zero-PII OCR summary: 5: Dr. Meera
```

### 4.2 Moments of Truth for `P-03`
- **MoT #1 (Clinical Auditability):** Reviewing `PROJECT_BRIEF.md` and `PeliPrismConfig.ts` immediately confirms `FOVEA_EXCLUSION_DEG = 2.8°`, `RING_INSET_RATIO = 0.832`, `<= 1.8 Hz` seizure cap, and corrected FDA `21 CFR 886.5540`/`886.5900` citations (never claiming Cures Act §3060 CDS or cane replacement).
- **MoT #2 (Fail-Safe Verification):** Covering the optical sensor triggers `State 3: TRACKING_PAUSED` (`12 o'clock` `#D9A05B` broken ring + descending `330 -> 220 Hz` chime) within `< 500 ms` — satisfying ISO 14971:2019 single-fault safety (`F-04`).
- **MoT #3 (Zero-PHI Governance):** Confirming zero camera frames ever leave the glasses clears LVPEI Ethics Committee / DPDP Act 2023 privacy review (`E-08`, `E-10`).

---

## 5. Persona `P-04` — Joe Holmes & Darlyze Calixte (Hackathon Judges · `< 3:00` Evaluation)

### 5.1 Current State vs. Future State (Mermaid Flowchart)

```mermaid
flowchart TD
    J0["0:00 Opens <3:00 YouTube Video\n(No local clone required)"] --> J1["0:00–0:04 Preview opens with\nSimulated 10° Tunnel Mask ON"]
    J1 --> J2["Judge SEES coffee mug dead ahead;\ncabinet_01 is invisible -> CLANG!"]
    J2 --> J3["0:04–0:10 PeliPrism AR ON:\n10h Amber arc -> glance -> Cyan lock -> safe pass"]
    J3 --> J4["0:30–1:15 Uncut 45s traversal\n(cabinet, stool, doorway, cart) + Mask OFF"]
    J4 --> J5["1:15–1:45 State 3 TRACKING_PAUSED\n+ Logic Proven vs Feel Unproven honesty"]
    J5 --> J6["1:45–2:35 24/24 Vitest + 6/6 LEAF PASS\n& approved devpost/design-brief.md"]
```

### 5.2 Moments of Truth for `P-04`
- **MoT #1 (First 10 Seconds):** Lens Studio Interactive Preview appears at `0:00` (zero title-slide fluff), letting sighted judges *feel* RP tunnel blindness instantly via `TunnelMaskOverlay` (`F-06`).
- **MoT #2 (Design Restraint — Tie-Breaker #1):** Seeing `0` pixels while walking between parallel walls and crisp `Z = 110 cm` / `Z = 90 cm` placement proves mastery of `ar-design-rules.md`.
- **MoT #3 (Epistemic & Test Rigor — Tie-Breaker #2):** Uncut 45s run + explicit `"Feel Unproven Without Hardware"` table + `24/24` Vitest & `6/6` strictly awaited LEAF logs prove real engineering discipline.

---

## 6. Critical Clinical Edge Cases & Fail-Safe Paths

```mermaid
stateDiagram-v2
    [*] --> CLEAR_PATH : "0 pixels (#000000), silent"
    CLEAR_PATH --> PERIPHERAL_CUE : "r_tunnel < θ_ecc <= 45° AND\n(TTC < 2.5s OR dist < 65cm)"
    PERIPHERAL_CUE --> HAZARD_ACQUIRED : "Wearer glances (θ_ecc <= r_tunnel)\nArc hides 0.15s; 1:1 Cyan 1.0s"
    HAZARD_ACQUIRED --> CLEAR_PATH : "1.0s complete; static latched"
    HAZARD_ACQUIRED --> PERIPHERAL_CUE : "Dynamic (|v|>=10 cm/s) drops TTC\nor bearing shifts >15°"
    PERIPHERAL_CUE --> CLEAR_PATH : "TTC >= 2.5s AND dist >= 65cm"
    CLEAR_PATH --> TRACKING_PAUSED : "!trackingValid / depth >500ms / NaN"
    PERIPHERAL_CUE --> TRACKING_PAUSED : "!trackingValid / depth >500ms / NaN"
    HAZARD_ACQUIRED --> TRACKING_PAUSED : "!trackingValid / depth >500ms / NaN"
    TRACKING_PAUSED --> CLEAR_PATH : "Valid finite tracking restored"
```

| Edge Case ID | Clinical / Physical Scenario | Hazard if Unhandled (`R-xx`) | Exact `PeliPrism AR` Handling | Verified By |
| :---: | :--- | :--- | :--- | :--- |
| **EC-01** | **SLAM / Depth Dropout or `NaN` Pose in Dim Hallway** | Wearer sees `0` pixels and assumes path is clear (`R-01`, lethal false negative). | Immediately enters **`State 3: TRACKING_PAUSED`**: clears all hazard arcs (`activeArcCount = 0`), displays `12 o'clock` `#D9A05B` (`35%` alpha) broken ring, plays `330 -> 220 Hz` descending chime (`5.0 s` debounce). | Vitest + `LEAF Scenario 6` |
| **EC-02** | **Zero-Velocity Sideways Lean-In (`v ≈ 0`)** | `TTC = Z / v_rel = ∞`; wearer leans temple into stationary shelf (`R-05`). | `PROXIMITY_FLOOR_CM = 65 cm` hard proximity bubble overrides `TTC = ∞` and fires `PERIPHERAL_CUE (URGENT)` immediately. | Vitest (`PeliPrismEngine.test.ts`) |
| **EC-03** | **Simultaneous Multi-Hazard Clutter (`> 3` Objects)** | Overlapping arcs flood the `10°` tunnel and occlude central sight (`R-04`). | Sorted strictly by minimum effective `TTC` / distance; hard-capped at `MAX_VISIBLE_ARCS = 3`, each `30° × 0.45 cm` (`< 3.5%` area). | Vitest (`PeliPrismEngine.test.ts`) |
| **EC-04** | **Dynamic Hazard Accelerates After Gaze Acquisition** | Wearer glances at rolling cart, looks away, cart accelerates and clips them. | `GazeAckLatch` distinguishes `isDynamic` (`|v_obs| >= 10 cm/s`): immediately clears latch if `TTC` decreases or bearing shifts `> 15°`. | Vitest (`GazeAckLatch.test.ts`) + `LEAF Scenario 4` |
| **EC-05** | **Walking Straight Along Tight Parallel Walls (`|X| = 110 cm`)** | Constant left/right wall alerts cause cry-wolf abandonment (`R-04`). | Minkowski expanded-AABB (`BODY_CLEARANCE_RADIUS_CM = 45 cm`) yields `TTC = ∞` for parallel walls; renders `0` pixels (`CLEAR_PATH`). | Vitest + `LEAF Scenario 1` |
| **EC-06** | **RP Severe Dim-Light Entry (Nyctalopia + Photophobia)** | Sudden bright white cue bleaches remaining rods/cones (`R-03`). | `LightingProfile.dim` caps luminance `<= 30 cd/m²` (`gain 0.35`), uses `585 nm` Amber `#FFB800`, and ramps smoothly over `100 ms`. | `PeliPrismConfig.ts` + `HorizonRingRenderer.ts` |
| **EC-07** | **Downward Stairs / Clear Glass Door (Scope Boundary)** | Depth raycast misses negative drop-off or passes through glass (`R-02`). | MVP enforces explicit supplemental-cane disclaimer (`F-10`) and never claims stair/glass protection; v1/v2 adds floor-plane continuity + RGB edge fusion (`F-12`). | `F-10` Onboarding + `F-12` Roadmap |
