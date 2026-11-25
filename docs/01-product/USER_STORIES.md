# PeliPrism AR — Epics & User Stories (`US-01`..`US-18`)
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [Personas](./PERSONAS.md) · [Features](./FEATURES.md) · [Backlog](../08-project/BACKLOG.md) · [Testing](../03-engineering/TESTING.md)

---

## 1. Story Map & Estimation Legend

- **Estimate Scale:** `S` = `0.5–1.5 h` · `M` = `2.0–3.5 h` · `L` = `4.0–6.0 h` (aligned with `Ponytail full` discipline).
- **Scope Labels:** **MVP (Hackathon)** = `US-01`..`US-16` (`F-01`..`F-10`) · **v1 / v2 (Production)** = `US-17`..`US-18` (`F-11`, `F-12`).

| Story ID | Epic | Persona | Feature | Priority | Estimate | Scope |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **US-01** | E1: Deterministic Collision Engine | `P-01` | `F-01`, `F-04` | Must | `M` | MVP |
| **US-02** | E1: Deterministic Collision Engine | `P-01` | `F-01` | Must | `M` | MVP |
| **US-03** | E1: Deterministic Collision Engine | `P-01`, `P-02` | `F-01` | Must | `S` | MVP |
| **US-04** | E1: Deterministic Collision Engine | `P-02` | `F-01` | Must | `S` | MVP |
| **US-05** | E2: Optical Ring & Gaze Lock | `P-01` | `F-02` | Must | `L` | MVP |
| **US-06** | E2: Optical Ring & Gaze Lock | `P-02` | `F-02` | Must | `M` | MVP |
| **US-07** | E2: Optical Ring & Gaze Lock | `P-01` | `F-03` | Must | `M` | MVP |
| **US-08** | E2: Optical Ring & Gaze Lock | `P-01`, `P-02` | `F-03` | Must | `S` | MVP |
| **US-09** | E2: Optical Ring & Gaze Lock | `P-01`, `P-03` | `F-04` | Must | `M` | MVP |
| **US-10** | E3: Audio, SIK & Clinical Guardrails | `P-02` | `F-05` | Must | `M` | MVP |
| **US-11** | E3: Audio, SIK & Clinical Guardrails | `P-02`, `P-03` | `F-07` | Must | `M` | MVP |
| **US-12** | E3: Audio, SIK & Clinical Guardrails | `P-01`, `P-03` | `F-10` | Should | `S` | MVP / v1 |
| **US-13** | E4: Preview Stand-In & Verification | `P-04` | `F-06` | Must | `M` | MVP |
| **US-14** | E4: Preview Stand-In & Verification | `P-04`, `P-03` | `F-06` | Must | `M` | MVP |
| **US-15** | E4: Preview Stand-In & Verification | `P-03`, `P-04` | `F-08` | Must | `L` | MVP |
| **US-16** | E4: Preview Stand-In & Verification | `P-03` | `F-09` | Should | `M` | MVP Parity / v1 |
| **US-17** | E5: Production Clinical Expansion | `P-01`, `P-02` | `F-11` | Could | `L` | v1 |
| **US-18** | E5: Production Clinical Expansion | `P-01`, `P-02` | `F-12` | Won't (MVP) | `L` | v1 / v2 |

---

## 2. Epic 1 — Deterministic Peripheral Collision Engine (`F-01`, `F-04`)

### `US-01` — Parallel-Wall Zero-Pixel Suppression (`F-01`, `F-04` · Must · `M` · MVP)
**As** `P-01` (Ananya, RP `10°` tunnel), **I want** `PeliPrism AR` to render zero pixels and stay silent while I walk safely along parallel corridor walls, **so that** my remaining central vision stays completely unobstructed and I never suffer alarm fatigue.
```gherkin
Feature: Zero-pixel CLEAR_PATH along parallel corridor walls
  Scenario: Straight forward walk down 220 cm corridor renders zero pixels
    Given PeliPrismEngine is configured with tunnelDiamDeg = 10
    And parallel corridor walls exist at X = -110 cm and X = +110 cm
    When the wearer walks straight along -Z at 75 cm/s along X = 0 with trackingValid = true
    Then EngineFrame.state equals "CLEAR_PATH"
    And EngineFrame.activeArcCount equals 0
    And EngineFrame.ringOpacity equals 0
    And IAudioCueSink emits 0 cues
```

### `US-02` — Head-Height Overhang & Mid-Shin Hazard TTC Detection (`F-01` · Must · `M` · MVP)
**As** `P-01` (Ananya), **I want** off-axis upper-body and mid-shin obstacles on a closing collision vector (`TTC < 2.50 s`) to be detected from my blind `5°–45°` periphery, **so that** I receive early warning of open cabinets and low stools that my white cane misses.
```gherkin
Feature: Swept-AABB TTC detection within body clearance envelope
  Scenario: Ajar overhead cabinet at 10 o'clock triggers CAUTION at TTC < 2.5s
    Given cabinet_01 spans X in [-58, -32] cm, Y in [148, 178] cm, Z in [-220, -195] cm
    When the wearer approaches at (0, 160, -25) cm moving at (0, 0, -75) cm/s looking -Z
    Then the Minkowski swept-AABB test (BODY_CLEARANCE_RADIUS_CM = 45) yields 1.50 <= TTC < 2.50
    And EngineFrame.state equals "PERIPHERAL_CUE"
    And activeArcs[0].hazardId equals "cabinet_01"
    And activeArcs[0].urgency equals "CAUTION"
    And activeArcs[0].clockDeg is within 300 ± 10 degrees
```

### `US-03` — Zero-Velocity Lean-In Proximity Floor (`F-01` · Must · `S` · MVP)
**As** `P-01` / `P-02`, **I want** an immediate urgent warning if I stand nearly still (`v ≈ 0`) and lean my head within `65 cm` of an unseen peripheral overhang, **so that** `TTC = ∞` never creates a stationary blind spot (`R-05`).
```gherkin
Feature: Zero-velocity proximity floor protection
  Scenario: Standing wearer within 65 cm of peripheral obstacle triggers URGENT
    Given the wearer velocity magnitude is 0 cm/s (TTC = Infinity)
    And an unlatched obstacle sits at 20° left eccentricity at distance 58 cm (< 65 cm)
    When PeliPrismEngine.step() evaluates the frame
    Then EngineFrame.state equals "PERIPHERAL_CUE"
    And activeArcs[0].urgency equals "URGENT"
    And activeArcs[0].doublePulse equals true
```

### `US-04` — Narrow Doorway Centering & Lateral Drift Cue (`F-01` · Must · `S` · MVP)
**As** `P-02` (Rameshwar, POAG `12°` tunnel), **I want** a narrow `78 cm` doorway to stay quiet while I am centered and only cue `9 o'clock` or `3 o'clock` when I drift toward a jamb, **so that** I clear doorways smoothly without shoulder clips or noisy alarms.
```gherkin
Feature: Doorway centering clearance filter
  Scenario: Centered passage stays quiet while lateral drift cues the threatened side
    Given doorway_left ends at X = -39 cm and doorway_right starts at X = +39 cm at Z = -520 cm
    When the wearer approaches at X = 0 cm moving along -Z at 75 cm/s
    Then neither doorway jamb triggers an urgent collision cue while |X_drift| <= 6 cm
    When the wearer drifts to X = +18 cm approaching doorway_right (TTC < 2.5s)
    Then activeArcs[0].hazardId equals "doorway_right"
    And activeArcs[0].clockDeg is within 90 ± 20 degrees
```

---

## 3. Epic 2 — Photophobia-Safe Optical Horizon Ring & Gaze Lock (`F-02`, `F-03`, `F-04`)

### `US-05` — Non-Occluding Horizon Ring Crescent Projection (`F-02` · Must · `L` · MVP)
**As** `P-01` (Ananya), **I want** peripheral warnings projected onto an inset `Z = 110 cm` luminous ring (`RING_INSET_RATIO = 0.832`) that never enters my `2.8°` central fovea and fades in softly over `100 ms`, **so that** my `20/25` reading center stays clear and my RP eyes never experience photophobic shock.
```gherkin
Feature: Clinical inset horizon ring geometry and soft fade-in
  Scenario Outline: Horizon ring radius matches clinical inset formula without entering fovea
    Given focalZCm is 110 and RING_INSET_RATIO is 0.832
    When tunnelDiamDeg is set to <diam>
    Then computeHorizonRingRadiusCm equals <ringCm> cm within ±0.02 cm
    And <ringCm> is strictly greater than 5.38 cm (FOVEA_EXCLUSION_DEG = 2.8°)

    Examples:
      | diam | ringCm |
      | 8    | 6.40   |
      | 10   | 8.00   |
      | 12   | 9.61   |

  Scenario: Caution crescent uses 30° x 0.45 cm geometry and 100 ms fade-in
    Given a CAUTION alert becomes active
    Then HorizonRingRenderer renders a 30° amber (#FFB800) arc of 0.45 cm radial thickness
    And arc opacity ramps smoothly over 100 ms via cubic ease-out without 1-frame flash
```

### `US-06` — Colorblind-Safe & Seizure-Safe Urgent Double-Chevron (`F-02` · Must · `M` · MVP)
**As** `P-02` (Rameshwar, acquired tritanopia), **I want** urgent hazards (`TTC < 1.50 s` or `dist < 65 cm`) encoded with a distinct double concentric chevron pulsing smoothly at `<= 1.8 Hz` and capped at `3` simultaneous arcs, **so that** I recognize urgency without relying on color alone and never experience strobe discomfort.
```gherkin
Feature: Dual-coded URGENT double-chevron and clutter ceiling
  Scenario: Urgent cross-traffic cart renders <= 1.8 Hz Coral+Cyan double chevron
    Given cart_01 approaches from 3 o'clock at 65 cm/s with TTC = 1.2s (< 1.50s)
    When HorizonRingRenderer renders EngineFrame
    Then activeArcs[0].urgency equals "URGENT"
    And the renderer enables the double concentric chevron in Coral (#FF5252) + Cyan (#00F0FF) rim
    And pulse frequency is strictly <= 1.8 Hz (below 2.0 Hz WCAG 2.3.1 safety ceiling)
    And at most MAX_VISIBLE_ARCS = 3 arcs render even when 5 hazards are present
```

### `US-07` — Gaze-Acquisition Auto-Dismiss & 1:1 Cyan Depth Lock (`F-03` · Must · `M` · MVP)
**As** `P-01` (Ananya), **I want** the inner ring crescent to vanish within `0.15 s` the instant I turn my head to look at the hazard and show a `1.0 s` 1:1 cyan edge outline on the real object, **so that** I confirm its exact 3D depth without lingering HUD clutter.
```gherkin
Feature: Gaze-acquisition auto-dismiss and 1:1 world wireframe lock
  Scenario: Looking onto cabinet_01 hides inner arc and locks 1:1 cyan contour
    Given cabinet_01 is currently active in PERIPHERAL_CUE at 10 o'clock
    When the wearer rotates head gaze onto cabinet_01 so θ_ecc = 2.5° (<= 5.0° r_tunnel)
    And 0.20 seconds elapse
    Then EngineFrame.state equals "HAZARD_ACQUIRED"
    And the inner compression crescent for cabinet_01 is hidden (opacity = 0 within 0.15s)
    And a world-anchored 1:1 Electric Cyan (#00F0FF, 1.5 cm stroke) wireframe renders for 1.0s
    And GazeAckLatch.has("cabinet_01") equals true
```

### `US-08` — Static Hazard Latch vs. Dynamic Hazard Re-Arm (`F-03` · Must · `S` · MVP)
**As** `P-01` / `P-02`, **I want** a static cabinet I already saw to stay quiet while I walk past it, while a moving rolling cart re-alerts immediately if it speeds up or shifts path, **so that** I get zero nagging on stationary furniture and zero missed moving collisions.
```gherkin
Feature: Static suppression latch and dynamic hazard re-arm
  Scenario: Static hazard stays suppressed after gaze acquisition
    Given static obstacle "cabinet_01" (|v_obs| = 0 cm/s < 10 cm/s) is latched in GazeAckLatch
    When the wearer looks back forward while distance remains <= 250 cm
    Then cabinet_01 does not re-trigger PERIPHERAL_CUE until dist > 250 cm AND 5.0s cooldown pass

  Scenario: Dynamic hazard re-arms immediately on TTC drop or >15° bearing shift
    Given dynamic obstacle "cart_01" (|v_obs| = 65 cm/s >= 10 cm/s) was briefly acquired by gaze
    When cart_01 reduces TTC or shifts bearing by > 15 degrees
    Then GazeAckLatch immediately clears the latch for "cart_01"
    And PERIPHERAL_CUE re-arms with URGENT priority
```

### `US-09` — Explicit Fail-Safe Honesty (`State 3: TRACKING_PAUSED`) (`F-04` · Must · `M` · MVP)
**As** `P-01` (Ananya) and `P-03` (Dr. Meera), **I want** any SLAM loss, depth timeout, or non-finite sensor reading to immediately display a `12 o'clock` Slate-Amber broken-ring glyph and play a descending chime, **so that** I never mistake a dead sensor for a `0`-pixel clear corridor (`R-01`).
```gherkin
Feature: Fail-safe State 3 TRACKING_PAUSED on sensor fault
  Scenario: Tracking dropout suppresses stale arcs and displays 12 o'clock pause glyph
    Given PeliPrismEngine is running normally in CLEAR_PATH or PERIPHERAL_CUE
    When HeadPose.trackingValid becomes false OR any pose coordinate is NaN
    Then EngineFrame.state equals "TRACKING_PAUSED"
    And EngineFrame.activeArcCount equals 0
    And HorizonRingRenderer shows the 12 o'clock Slate-Amber (#D9A05B, 35% alpha) broken-ring glyph
    And IAudioCueSink emits the descending 330->220 Hz pause chime (5.0s debounce)
    When valid finite tracking returns
    Then EngineFrame recovers cleanly to "CLEAR_PATH"
```

---

## 4. Epic 3 — Spatial Audio, Ergonomic SIK Control & Clinical Guardrails (`F-05`, `F-07`, `F-10`)

### `US-10` — Directional HRTF Spatial Audio Cues (`F-05` · Must · `M` · MVP)
**As** `P-02` (Rameshwar), **I want** gentle, non-startling stereo audio cues panned to the hazard's exact azimuth (`440 Hz` wood-tap for caution, `880 -> 1046 Hz` double-tap for urgent), **so that** my ears pull my gaze to the threat in `< 180 ms` even during micro-saccades.
```gherkin
Feature: Azimuth-panned HRTF stereo cues with cooldown throttling
  Scenario: Left and right hazards pan accurately and respect 450 ms cooldown
    Given a CAUTION alert fires at 300° (10 o'clock)
    Then SpatialAudioCueAdapter plays caution_wood_tap_440hz with audioPan < -0.5
    And repeat triggers within 450 ms are suppressed
    Given an URGENT alert fires at 90° (3 o'clock) after cooldown
    Then SpatialAudioCueAdapter plays urgent_double_pulse_880_1046hz with audioPan > +0.5
```

### `US-11` — Ergonomic Single-Hand SIK Control Pill (`F-07` · Must · `M` · MVP)
**As** `P-02` (Rameshwar, mild tremor) and `P-03` (Dr. Meera), **I want** a lower-field single-hand SIK pill at `Z = 90 cm`, `-11.5°` pitch with large `5.5 cm × 5.5 cm` (`3.5°`) buttons to cycle `10° -> 12° -> 8°` tunnel presets, **so that** I can adjust my field diameter while holding my cane with the other hand.
```gherkin
Feature: Single-hand SIK Control Pill preset cycling
  Scenario: Pinching TunnelSizeButton cycles 10° -> 12° -> 8° cleanly
    Given the SIK Control Pill (22 x 6 cm) sits at Z = 90 cm, Y = -18.3 cm (-11.5° pitch)
    And both PinchButton colliders measure 5.5 x 5.5 cm (3.5°)
    When the user pinches TunnelSizeButton once
    Then tunnelDiamDeg updates from 10° to 12° and ringRadiusCm updates to 9.61 ± 0.05 cm
    When the user pinches TunnelSizeButton a second time
    Then tunnelDiamDeg updates from 12° to 8° and ringRadiusCm updates to 6.40 ± 0.05 cm
```

### `US-12` — Supplemental-Aid Disclaimer & Photophobia Luminance Presets (`F-10` · Should · `S` · MVP / v1)
**As** `P-01` (Ananya) and `P-03` (Dr. Meera), **I want** a clear non-blocking startup notice reminding users to always pair `PeliPrism AR` with a white cane/guide dog, plus `Dim / Indoor / Outdoor` luminance caps, **so that** clinical safety boundaries and RP light sensitivity are respected from second zero.
```gherkin
Feature: Non-blocking supplemental-aid disclaimer and lighting profile gain
  Scenario: Startup disclaimer clears automatically into 0-pixel CLEAR_PATH
    When PeliPrism AR initializes
    Then a lower-field notice ("Research Prototype · Always use primary cane/guide") renders for 3.0s
    And zero pixels enter the central 2.8° fovea
    And after 3.0s the notice dismisses cleanly into CLEAR_PATH (0 pixels)
    When LightingProfile is set to "dim"
    Then waveguide output gain is capped at 0.35 (<= 30 cd/m²)
```

---

## 5. Epic 4 — Preview Stand-In Empathy, Hardware Parity & Automated Proof (`F-06`, `F-08`, `F-09`)

### `US-13` — 1:1 cm `TunnelCourseStandIn` Corridor in Lens Studio Preview (`F-06` · Must · `M` · MVP)
**As** `P-04` (Joe & Darlyze), **I want** a self-contained 1:1 cm interactive hallway (`800 × 220 cm`, `-Z` forward) inside Lens Studio Preview containing all 4 canonical hazards, **so that** I can see deterministic collision geometry proven without physical hardware.
```gherkin
Feature: 1:1 cm TunnelCourseStandIn obstacle course
  Scenario: Preview spawns all 4 canonical hazards matching CourseFixtures.ts
    Given PeliPrismAR.esproj launches in Lens Studio 5.23.2 Interactive Preview
    Then the camera starts at (0, 160, 0) cm facing -Z toward the far counter coffee mug
    And cabinet_01, stool_01, doorway_left, doorway_right, and moving cart_01 (65 cm/s) match CourseFixtures.ts 1:1
```

### `US-14` — Toggleable `Simulated 10° Tunnel Mask` (`F-06` · Must · `M` · MVP)
**As** `P-04` (sighted judge) and `P-03` (clinician training family members), **I want** a 1-pinch `TunnelMaskButton` toggling a mathematically accurate simulated RP scotoma vignette, **so that** sighted viewers immediately feel how invisible peripheral hazards are without `PeliPrism AR`.
```gherkin
Feature: Preview-only Simulated RP Tunnel Mask
  Scenario: Toggling TunnelMaskButton switches between RP patient view and full 37°x32° view
    Given TunnelMaskOverlay is active in Preview at 10° preset
    Then the transparent central aperture radius equals 9.62 cm at Z = 110 cm (R_bio)
    And cabinet_01 at 19° left is obscured by the vignette until glanced at
    When the user pinches TunnelMaskButton
    Then TunnelMaskOverlay disables to reveal the full 37°x32° SPECS Preview frame
```

### `US-15` — Zero-Alloc Telemetry & Dual-Layer Automated Verification (`F-08` · Must · `L` · MVP)
**As** `P-04` (Joe & Darlyze) and `P-03` (Dr. Meera), **I want** `24` fast Vitest core tests and `6` strictly awaited LEAF scenarios backed by a `256`-slot zero-allocation telemetry ring buffer, **so that** every optical constant, state transition, and fail-safe is provably regression-free.
```gherkin
Feature: Dual-layer deterministic verification (24 Vitest + 6 LEAF)
  Scenario: Automated suites verify all 6 Done Criteria with zero floating promises
    When "npx eslint ." and "npx vitest run" execute
    Then ESLint reports 0 "@typescript-eslint/no-floating-promises" errors
    And Vitest passes 24/24 core tests in < 1 second
    When Assets/Tests/PeliPrismLeafTests.ts runs in Lens Studio 5.23.2
    Then Logger prints "6/6 LEAF Scenarios PASSED" covering DC-1 through DC-6
```

### `US-16` — Hardware `/specs-world-query` Depth Parity Adapter (`F-09` · Should · `M` · MVP Parity / v1)
**As** `P-03` (Dr. Meera) preparing for `SPECS 27` clinic testing, **I want** a drop-in 16-ray `WorldQueryHazardSource` implementing `IHazardSource` (`API-02`) with zero camera pixel capture and automatic Preview fallback, **so that** the exact verified `Core/` engine runs identically on physical glasses.
```gherkin
Feature: Hardware WorldQueryHazardSource parity and Preview fallback
  Scenario: Desktop Preview falls back cleanly while hardware adapter reads zero camera frames
    Given PeliPrismOrchestrator initializes on desktop Preview without WorldQueryModule
    Then it selects StandInHazardSource without runtime exceptions
    And WorldQueryHazardSource casts <= 16 sparse peripheral rays into pre-allocated pools with 0 camera RGB reads
```

---

## 6. Epic 5 — Production Clinical & Post-Hackathon Expansion (`F-11`, `F-12` · v1 / v2)

### `US-17` — Stationary Multilingual Voice Scene Readout (`F-11` · Could · `L` · v1)
**As** `P-01` / `P-02`, **I want** to optionally say *"Read ahead"* (in English, Hindi, Tamil, or Marathi) *only while standing still* (`|v_head| < 10 cm/s`) with a SIK button fallback, **so that** I can identify aisle signs without ever introducing cloud latency or hallucinations into my walking collision cues.
```gherkin
Feature: Velocity-gated stationary voice readout (v1)
  Scenario: Voice query blocked while walking and permitted only when stationary
    Given the wearer is walking at 60 cm/s (>= 10 cm/s)
    When the wearer says "Read ahead" via /specs-asr (M-03)
    Then the Gemini Live query (M-02) is deferred with a brief spoken prompt "Pause to read"
    And PeliPrismEngine mobility alerts continue uninterrupted at 60 FPS
```

### `US-18` — Negative-Obstacle Drop-Off & Clear-Glass Edge Fusion (`F-12` · Won't in MVP · `L` · v1 / v2)
**As** `P-01` / `P-02` wearing physical `SPECS 27` in clinical v2, **I want** `6 o'clock` downward-stair/curb drop-off detection (`ΔY < -15 cm`) and clear glass door edge alerts, **so that** my supplemental peripheral coverage expands safely beyond solid indoor overhangs.
```gherkin
Feature: Floor-plane discontinuity and glass-edge alerts (v1/v2)
  Scenario: Downward stair drop-off > 15 cm triggers 6 o'clock URGENT cue
    Given physical SPECS 27 depth detects a floor-plane discontinuity of ΔY = -18 cm at 130 cm ahead
    When TTC drops below 1.50s
    Then PeliPrismEngine projects a 6 o'clock (180°) URGENT double-chevron + distinct low-pitch cue
```
