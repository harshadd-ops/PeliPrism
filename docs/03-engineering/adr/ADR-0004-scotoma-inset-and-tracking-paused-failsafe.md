# ADR-0004: `RING_INSET_RATIO = 0.832` Clinical Scotoma Margin & `State 3: TRACKING_PAUSED` Fail-Safe
> Project: PeliPrism AR · Owner: Principal Spatial Systems Architect · Status: Accepted · Last updated: 2026-11-25
> Related: [Project Brief](../../00-overview/PROJECT_BRIEF.md) · [Architecture](../ARCHITECTURE.md) · [Data Model](../DATA_MODEL.md) · [ADR-0001](./ADR-0001-deterministic-kinematic-core.md)

---

- **Status:** Accepted
- **Date:** 2026-11-25
- **Deciders:** Clinical & Systems Lead (Senior Ophthalmologist + Principal Spatial Systems Architect)
- **Linked Risks & Features:** `F-02`, `F-04`, `R-01`, `R-03`, `R-04`, `R-06`

---

## Context and Problem Statement

Two subtle clinical-optical hazards can turn an otherwise working AR field-expander into a silent safety failure for RP (`P-01`) and advanced POAG (`P-02`) patients:
1. **Scotoma Rim Dropout (`R-04`):** A patient with a nominal `10°` (`r_tunnel = 5.0°`) visual tunnel does not have a razor-sharp circular boundary; micro-saccades, asymmetric scotoma edges, and waveguide eye-box shift (`±1°`) cause any cue drawn exactly on the biological rim (`R_bio = 9.62 cm` at `Z_focal = 110 cm`) to fall into the blind outer retina and become invisible. Conversely, pulling cues too far inward invades the `2.8°` central fovea (`R = 5.38 cm`), ruining natural `20/20` acuity.
2. **Silent Sensor Failure Ambiguity (`R-01`):** Because `State 0: CLEAR_PATH` intentionally emits **`0` additive photons (`#000000`)** to eliminate photophobia (`R-03`) and visual clutter, a wearer cannot visually distinguish between *"path is genuinely clear"* and *"SLAM tracking or depth sensing silently crashed."* In ISO 14971 risk analysis, a silent false-negative is a catastrophic collision hazard.

## Decision Drivers

- **Guaranteed Retinal Visibility Without Foveal Occlusion:** Cues must sit safely inside healthy perimacular retina with `>= 0.67°` inward margin from the scotoma border while preserving `>= 1.0 cm` clearance outside `FOVEA_EXCLUSION_DEG = 2.8°` (`5.38 cm`).
- **Fail-Safe Honesty (ISO 14971):** Any tracking dropout, depth timeout (`> 500 ms`), or non-finite pose must produce an unmistakable, non-alarming visual + audio state distinct from both `CLEAR_PATH` and `PERIPHERAL_CUE`.
- **Photophobia & Seizure Safety (`R-03`, `R-06`):** All visual states must obey `100 ms` ease-out fade-in, `<= 1.8 Hz` pulse ceiling, and `LightingProfile` luminance caps (`<= 30 cd/m²` dim).

## Considered Options

1. **Inset Horizon Ring by `RING_INSET_RATIO = 0.832` (`R_ring = 6.40 / 8.00 / 9.61 cm` at `Z = 110 cm`) + Dedicated `State 3: TRACKING_PAUSED`** (`12 o'clock` Slate-Amber `#D9A05B` broken ring at `35%` alpha + descending `330 -> 220 Hz` chime, `5.0 s` debounce).
2. **Render cues at the exact biological rim (`RING_INSET_RATIO = 1.0`) + silent hide on tracking loss.**
3. **Render a permanent always-on status ring (`10%` opacity) during `CLEAR_PATH`** so disappearance indicates tracking loss.

## Decision Outcome

Chosen option: **Option 1 — `RING_INSET_RATIO = 0.832` + Explicit `State 3: TRACKING_PAUSED`**, because it simultaneously guarantees visibility across `8°/10°/12°` presets (`+1.02 cm` to `+4.23 cm` clear of fovea), preserves `0`-photon Sattvic restraint during `CLEAR_PATH` (`>85%` of walking), and eliminates silent sensor failures.

### Positive Consequences

- **Verified optical geometry (`Z_focal = 110 cm`):**
  - `8°` preset (`R_bio = 7.69 cm`): `θ_ring = 3.33°`, **`R_ring = 6.40 cm`** (`0.67°` inset, `+1.02 cm` outside fovea).
  - `10°` default (`R_bio = 9.62 cm`): `θ_ring = 4.16°`, **`R_ring = 8.00 cm`** (`0.84°` inset, `+2.62 cm` outside fovea).
  - `12°` preset (`R_bio = 11.56 cm`): `θ_ring = 4.99°`, **`R_ring = 9.61 cm`** (`1.01°` inset, `+4.23 cm` outside fovea).
  - *(v1 `15°` glaucoma preset: `θ_ring = 6.24°`, `R_ring = 12.03 cm`.)*
- **Zero-ambiguity fail-safe:** `State 3: TRACKING_PAUSED` uses a unique glyph (broken ring at `12 o'clock`), unique muted color (`#D9A05B` at `35%` alpha), and unique descending tonal contour (`330 -> 220 Hz`) that cannot be confused with caution (`440 Hz`) or urgent (`880 -> 1046 Hz`) hazard cues.

### Negative Consequences / Trade-Offs

- Crescent arcs occupy `~3.5%` of the working tunnel annulus (`30°` sector × `0.45 cm` stroke) when active; strictly bounded by `MAX_VISIBLE_ARCS = 3`, `0.15 s` auto-dismiss on gaze acquisition, and `>85%` blank `CLEAR_PATH` time.

## Pros and Cons of the Options

### Option 1 — `RING_INSET_RATIO = 0.832` + `State 3: TRACKING_PAUSED`
- **Good:** Reliable retinal visibility, clear `2.8°` central fovea, `0` photons in `CLEAR_PATH`, explicit ISO 14971 sensor-fault notice.
- **Bad:** Slightly smaller ring radius than nominal tunnel diameter (clinically necessary).

### Option 2 — Exact Rim (`1.0`) + Silent Hide
- **Good:** Maximal central clearance.
- **Bad:** Cues clip into RP scotoma on micro-saccades; silent tracking dropout looks identical to `CLEAR_PATH` (unacceptable ISO 14971 risk).

### Option 3 — Always-On Status Ring
- **Good:** Implicit heartbeat indicator.
- **Bad:** Violates RP photophobia protection (`R-03`) and breaks the Sattvic `0`-photon `CLEAR_PATH` principle.

## Verification & Enforcement

- `tests/core/` asserts exact `computeHorizonRingRadiusCm(8|10|12, 110)` outputs (`6.40`, `8.00`, `9.61 cm` ± `0.01 cm`), `R_ring > 5.38 cm` foveal exclusion, and immediate `TRACKING_PAUSED` transition on `trackingValid = false` or `NaN` pose injection.
- `Assets/Tests/PeliPrismLeafTests.ts` Scenario 6 injects a tracking dropout inside Lens Studio Preview and asserts `pauseGlyphVisible === true` and `activeArcCount === 0`.
