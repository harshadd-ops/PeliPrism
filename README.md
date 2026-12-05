<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./devpost/brand/peliprism-lockup-dark.svg" />
    <img src="./devpost/brand/peliprism-lockup-light.svg" alt="PeliPrism AR — Monolith Optical Aperture Logo" width="440" />
  </picture>
</p>

<h1 align="center">PeliPrism AR</h1>

<p align="center">
  <strong>Head-Tracked Optical Peripheral Field-Expander &amp; Collision-Horizon Ribbon for Tunnel Vision on Snap <code>SPECS 27</code></strong><br />
  <em>Restore the edge of sight without blinding the center.</em>
</p>

<p align="center">
  <a href="https://ar.snap.com/download/v5-23-2"><img src="https://img.shields.io/badge/Lens_Studio-5.23.2_(Pinned)-FFFC00?logo=snapchat&logoColor=000" alt="Lens Studio 5.23.2 Pinned" /></a>
  <a href="./docs/03-engineering/TECH_STACK.md"><img src="https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6?logo=typescript&logoColor=fff" alt="TypeScript 5.8 Strict" /></a>
  <a href="./docs/03-engineering/TESTING.md"><img src="https://img.shields.io/badge/Vitest-34%2F34_Passed_(98.3%25_Cov)-6E9F18?logo=vitest&logoColor=fff" alt="Vitest 34/34 Passed, 98.3% Coverage" /></a>
  <a href="./devpost/design-brief.md"><img src="https://img.shields.io/badge/Snap_LEAF-6%2F6_Scenarios_Passed-00F0FF?labelColor=0B0F14" alt="Snap LEAF 6/6 Scenarios Passed" /></a>
  <a href="./docs/03-engineering/PERFORMANCE.md"><img src="https://img.shields.io/badge/Core_Latency-%3C_0.20_ms%2Fframe-4E94B2" alt="Core Latency under 0.20 ms per frame" /></a>
  <a href="./docs/06-security-compliance/MEDICAL_DEVICE.md"><img src="https://img.shields.io/badge/Clinical_Safety-ISO_14971_%7C_IEC_62304_B-FFB800" alt="Clinical Safety ISO 14971 and IEC 62304 Class B" /></a>
  <a href="./docs/06-security-compliance/PRIVACY.md"><img src="https://img.shields.io/badge/Privacy-100%25_On--Device_%7C_Zero_PHI-00E676" alt="100% On-Device Zero PHI" /></a>
  <a href="#12-team-attribution--license"><img src="https://img.shields.io/badge/License-MIT-94A3B8" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="#1-at-a-glance">At a Glance</a> &middot;
  <a href="#2-see-it-in-action-first-person-tunnel-vision-pov">Visual Storyboard</a> &middot;
  <a href="#3-the-problem--why-existing-aids-fail">Problem</a> &middot;
  <a href="#4-how-it-works-optics--4-state-restraint">How It Works</a> &middot;
  <a href="#5-live-lens-studio-5232-verification-gallery-66-leaf">Live Screenshots (6/6 LEAF)</a> &middot;
  <a href="#6-system-architecture">Architecture</a> &middot;
  <a href="#7-verification--benchmarks">Benchmarks</a> &middot;
  <a href="#8-epistemic-honesty-logic-proven-vs-feel-unproven">Honesty Boundary</a> &middot;
  <a href="#10-quick-start">Quick Start</a>
</p>

> [!IMPORTANT]
> **Clinical Safety Notice:** PeliPrism AR is a **non-diagnostic assistive spatial orientation & mobility research prototype** designed strictly as a **supplemental aid** alongside a white cane, guide dog, or human guide. It does **not** detect downward stairs, curb drop-offs, or clear glass doors in MVP and must never be used while driving or cycling. See [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md).

---

## 1. At a Glance

### What PeliPrism AR Does (In Plain English)

Imagine looking through a drinking straw with crystal-clear `20/25` eyesight: you can read a mug straight ahead, but you cannot see an open upper kitchen cabinet 19 degrees to your left. A white cane sweeps the floor and misses it completely.

**PeliPrism AR** turns lightweight `132 g` transparent **Snap `SPECS 27`** glasses into a silent peripheral radar shield:
1. **Stays 100% invisible when you are safe:** Over `>85%` of normal walking time—including walking right next to hallway walls—the glasses draw **zero pixels** and play **zero sound**.
2. **Warns you 2 seconds before a peripheral collision:** Only when an off-axis hazard (an open cabinet, a low stool, or a crossing cart) is actively on a collision path does a small, gentle **Amber crescent** appear on the inner edge of your intact vision, paired with a directional stereo wood-tap.
3. **Gets out of your way the instant you look:** Glance toward the warning and the crescent disappears in `0.15 s`, handing off to a 1-second **Electric Cyan outline** locked 1:1 onto the real obstacle—then latches quietly so it never nags you again.

### Structured Project Fact Sheet

| Attribute | Verified Value | Canonical Source |
| :--- | :--- | :--- |
| **Project Name** | **PeliPrism AR** — Head-Tracked Optical Peripheral Field-Expander | [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) |
| **Clinical Foundation** | First consumer-waveguide software implementation of **Prof. Eli Peli's (Harvard Schepens) *Vision Multiplexing*** | [`devpost/design-brief.md`](./devpost/design-brief.md) |
| **Target Population** | **5M+ people worldwide** (~1.5M Retinitis Pigmentosa, ~3.5M advanced Glaucoma; 450,000+ in India) with `6°–15°` tunnel vision & intact `20/20–20/40` center | [`docs/01-product/PERSONAS.md`](./docs/01-product/PERSONAS.md) |
| **Target Hardware / IDE** | **Snap `SPECS 27`** (`132 g`, `51°` additive waveguide) & **Lens Studio `5.23.2`** (`37°×32°` Interactive Preview) | [`PeliPrismAR.esproj`](./PeliPrismAR.esproj) |
| **Core Algorithm (`M-01`)** | Pure deterministic TypeScript **2D XZ Minkowski Swept-AABB Time-to-Contact (Kay-Kajiya slab)** + basis-agnostic retinal projection + `GazeAckLatch` | [`Assets/Scripts/Core/PeliPrismEngine.ts`](./Assets/Scripts/Core/PeliPrismEngine.ts) |
| **AI / Cloud / Privacy** | **Zero LLMs** in safety loop · **Zero cloud calls** · **Zero camera/bystander recording** · **Zero PHI** (`100%` on-device) | [`docs/06-security-compliance/PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md) |
| **Runtime Performance** | **`< 0.20 ms/frame`** (`1,000` ticks `< 200 ms` benchmarked) · **`0` per-frame heap allocations** · **`0` draw calls** in `CLEAR_PATH` | [`tests/core/TelemetryAndFixtures.test.ts`](./tests/core/TelemetryAndFixtures.test.ts) |
| **Optical Geometry** | Focal plane `Z = 110 cm` · `RING_INSET_RATIO = 0.832` · `R_ring = 6.40 / 8.00 / 9.61 cm` (`8° / 10° / 12°`) · `2.8°` (`5.38 cm`) hard foveal keep-out | [`Assets/Scripts/Core/PeliPrismConfig.ts`](./Assets/Scripts/Core/PeliPrismConfig.ts) |
| **Photophobia & Seizure Caps** | `100 ms` cubic ease-out fade-in · `1.8 Hz` urgent pulse (`<= 2.0 Hz` WCAG 2.2 SC 2.3.1 / ITU-R BT.1702 ceiling) · `<= 30 / 120 / 600 cd/m²` caps | [`docs/02-design/DESIGN_SYSTEM.md`](./docs/02-design/DESIGN_SYSTEM.md) |
| **Fail-Safe Guarantee** | **`State 3: TRACKING_PAUSED`** — `12 o'clock` Slate-Amber `#D9A05B` broken ring + `330 → 220 Hz` chime on SLAM loss, stale depth (`> 500 ms`), or `NaN` pose | [`docs/03-engineering/adr/ADR-0004-scotoma-inset-and-tracking-paused-failsafe.md`](./docs/03-engineering/adr/ADR-0004-scotoma-inset-and-tracking-paused-failsafe.md) |
| **Automated Verification** | **`34/34` Vitest tests PASSED** (`215 ms`, **`98.29%` Stmts · `95.08%` Branch · `100%` Funcs**) + **`6/6` Snap LEAF scenarios SUCCEEDED** | [`docs/03-engineering/TESTING.md`](./docs/03-engineering/TESTING.md) |
| **Architecture & Guards** | Hexagonal `Core/` → `Ports/` → `Adapters/` (`0` Lens Studio imports in `Core/`, ESLint `@typescript-eslint/no-floating-promises`, `500`-seed `SO(3)` invariance) | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) |
| **Event & Track** | *Learn AR with SPECS (Round 2 — Challenge ID `32079`)* · Public Repo: [`harshadd-ops/PeliPrism`](https://github.com/harshadd-ops/PeliPrism) | [`docs/00-overview/HACKATHON_PLAN.md`](./docs/00-overview/HACKATHON_PLAN.md) |

---

## 2. See It in Action: First-Person Tunnel Vision POV

These three frames show the exact wearer experience inside a **`10°` Retinitis Pigmentosa visual tunnel** (`20/25` sharp center, dark peripheral scotoma):

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/pov-clear-path.png" alt="State 0 CLEAR_PATH first-person RP 10-degree tunnel vision POV showing a clear kitchen corridor with zero additive pixels rendered" width="100%" />
      <br />
      <strong>1. State 0 — <code>CLEAR_PATH</code></strong><br />
      <sub>Clear corridor &amp; parallel walls: <strong>0 additive pixels</strong> (<code>#000000</code> = transparent on waveguide). Central <code>20/20</code> sight stays 100% untouched.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/pov-peripheral-cue.png" alt="State 1 PERIPHERAL_CUE first-person RP 10-degree tunnel vision POV showing a warm amber 10 o'clock crescent cue inside the healthy retinal rim warning of an unseen ajar upper cabinet" width="100%" />
      <br />
      <strong>2. State 1 — <code>PERIPHERAL_CUE</code></strong><br />
      <sub>Unseen ajar cabinet at <code>10 o'clock</code> (<code>TTC &lt; 2.5 s</code>): warm <strong>Amber <code>#FFB800</code></strong> <code>30°</code> crescent fades in (<code>100 ms</code>) inside the tunnel rim + left-ear wood-tap.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/pov-hazard-acquired.png" alt="State 2 HAZARD_ACQUIRED first-person RP 10-degree tunnel vision POV after glancing left onto the ajar cabinet: amber crescent dismissed and replaced by 1:1 Electric Cyan wireframe edge contour" width="100%" />
      <br />
      <strong>3. State 2 — <code>HAZARD_ACQUIRED</code></strong><br />
      <sub>Wearer glances left (<code>&theta;<sub>ecc</sub> &le; 5.0°</code>): inner crescent vanishes in <code>0.15 s</code>, replaced by a 1:1 <strong>Electric Cyan <code>#00F0FF</code></strong> wireframe locked onto the cabinet for <code>1.0 s</code>, then latched.</sub>
    </td>
  </tr>
</table>

---

## 3. The Problem & Why Existing Aids Fail

Over **5 million people worldwide** (**~1.5M Retinitis Pigmentosa**, **~3.5M advanced open-angle Glaucoma**, including **450,000+ in India**) retain sharp **`20/20`–`20/40`** central acuity inside a narrow **`6°–15°`** visual tunnel while being functionally blind in their outer `10°–180°` periphery.

| Assistive Solution | Price (USD / INR) | Form Factor | Preserves Natural `20/20` Center? | Catches Head-Height Overhangs? | Collision Latency | Fatal Limitation for Tunnel Vision |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **White Cane** *(Primary Standard)* | `$30–$100` (`₹500–₹2k`) | Handheld cane | Yes | **No** (sweeps floor) | Instant (floor) | Misses open upper cabinets, branches, & mirrors—the **#1 cause of facial trauma in RP**. |
| **Optical Fresnel Prisms** *(Peli)* | `$250–$600` (`₹4k–₹45k`) | Stick-on lens segments | Partial | Yes | `0 ms` | Constant **double vision (diplopia)** & contrast loss; cannot suppress harmless parallel walls. |
| **eSight Go** *(Gentex)* | **`$4,950–$5,950`** (`₹4.1–₹5.0L`) | Heavy opaque visor (`>170–400 g`) | **No** (opaque OLED) | Partial | `30–60 ms` | **Blocks natural see-through `20/20` sight** behind video screens; extreme cost & `>45%` abandonment. |
| **IrisVision Inspire** | **`$3,500–$3,950`** (`₹2.9–₹3.3L`) | Wrap-around VR visor (`>350 g`) | **No** (video pass-through) | Partial | `30–60 ms` | Built for stationary AMD magnification, not hallway ambulation; unaffordable in India. |
| **Seeing AI / Be My Eyes** | Free (requires phone) | Handheld phone (`~200 g`) | Pulls gaze down | **No** (too slow) | **`2,000–6,000 ms`** | Occupies the cane hand; at `75 cm/s`, wearer collides `150–300 cm` before cloud narration finishes. |
| **`PeliPrism AR` on `SPECS 27`** | **MVP: `₹0` Open Prototype**<br>*(v1 target: `$19/mo` / `₹499/mo`)* | **`132 g` transparent AR glasses** | **Yes (100% see-through, `>85%` blank)** | **Yes (`TTC < 2.5 s` + `65 cm` floor)** | **`< 0.20 ms` core** (`60 FPS`) | Strictly **supplemental** to a white cane (downward stairs & clear glass deferred to `F-12` v1). |

### The `3.7×` Optical Inversion Insight
Most AR developers view Snap SPECS' `37°×32°` Preview (`51°` hardware) field of view as a limitation. For a person whose biological retina only sees `10°`, SPECS' outward depth cone is a **`3.7×` wider protective radar shield**—sitting hands-free `2 cm` in front of the eyes, sensing exactly what is closing on their head along their real 3D walking trajectory.

---

## 4. How It Works: Optics & 4-State Restraint

### 4.1 The 4-State Sattvic State Machine

> **Sattvic Restraint Law:** On additive waveguides, `#000000` emits **zero photons**. Over **`>85%`** of normal walking time, PeliPrism AR renders **zero pixels** and plays **zero audio**. Because silence means *"path clear,"* silent tracking failure would be lethal—so **`State 3: TRACKING_PAUSED`** is a mandatory clinical fail-safe (`R-01`, `ADR-0004`).

```mermaid
stateDiagram-v2
    [*] --> CLEAR_PATH
    CLEAR_PATH --> PERIPHERAL_CUE : "Off-axis hazard (r_tunnel < ecc <= 45°)\nAND (TTC < 2.5 s OR dist < 65 cm)"
    PERIPHERAL_CUE --> CLEAR_PATH : "Hazard clears (TTC >= 2.5 s & dist >= 65 cm)"
    PERIPHERAL_CUE --> HAZARD_ACQUIRED : "Wearer glances at hazard (ecc <= r_tunnel)"
    HAZARD_ACQUIRED --> CLEAR_PATH : "1.0 s cyan contour ends (static hazard latched)"
    HAZARD_ACQUIRED --> PERIPHERAL_CUE : "Dynamic hazard (|v| >= 10 cm/s) drops TTC or shifts > 15°"
    CLEAR_PATH --> TRACKING_PAUSED : "!trackingValid OR stale depth > 500 ms OR NaN"
    PERIPHERAL_CUE --> TRACKING_PAUSED : "!trackingValid OR stale depth > 500 ms OR NaN"
    HAZARD_ACQUIRED --> TRACKING_PAUSED : "!trackingValid OR stale depth > 500 ms OR NaN"
    TRACKING_PAUSED --> CLEAR_PATH : "3 consecutive valid frames restored"
```

### 4.2 Dual-Coded Visual, Motion & Spatial Audio Encoding (Photophobia- & Colorblind-Safe)

Every state is **dual-coded** by color, geometry, temporal envelope, and directional HRTF stereo audio so patients with RP photophobia (`P-01`) or glaucoma-acquired tritanopia (`P-02`) never rely on color alone:

| Engine State | Trigger Condition | Additive Color & Luminance | Geometry & Motion Envelope | Directional Spatial Audio (HRTF) |
| :--- | :--- | :--- | :--- | :--- |
| **State 0: `CLEAR_PATH`** | No closing/proximate peripheral hazards | **`#000000`** (`0` photons — 100% transparent) | **Nothing rendered** (`ringOpacity = 0`, `0` draw calls) | Silence |
| **State 1A: `CAUTION`** | `1.5 s <= TTC < 2.5 s` & `r_tunnel < θ_ecc <= 45°` | **Amber `#FFB800`** (585 nm, RP-friendly) | Single `30°` crescent (`0.45 cm` stroke); **`100 ms`** cubic ease-out fade-in; steady (no flash) | Single azimuth wood-tap (`440 Hz`, `450 ms` cooldown) |
| **State 1B: `URGENT`** | `TTC < 1.5 s` **OR** proximity `< 65 cm` (lean-in floor) | **Coral `#FF5252` + Electric Cyan `#00F0FF` rim** | **Double concentric chevron**; smooth **`1.8 Hz`** sine pulse (**hard cap `<= 2.0 Hz`** per WCAG 2.3.1) | Rapid azimuth double-tap (`880 → 1046 Hz`, `450 ms` cooldown) |
| **State 2: `HAZARD_ACQUIRED`** | Wearer turns gaze onto hazard (`θ_ecc <= r_tunnel`) | **Electric Cyan `#00F0FF`** | Inner crescent fades out (`0.15 s`); 1:1 world-anchored **`1.5 cm`** edge wireframe holds **`1.0 s`** | Silence (static hazards latch until `dist > 250 cm` AND `5.0 s`) |
| **State 3: `TRACKING_PAUSED`** | `!trackingValid`, depth age `> 500 ms`, `dt <= 0`, or `NaN` | **Slate-Amber `#D9A05B`** (`35%` alpha) | Broken `40°` dashed ring fixed at **`12 o'clock`** (`φ = 0°`); all stale hazard arcs cleared | Descending two-tone chime (`330 → 220 Hz`, `5.0 s` debounce) |

- **RP Photophobia Luminance Profiles (`LIGHTING_PROFILES`):** `DIM` (`<= 30 cd/m²`, gain `0.35`) · `INDOOR` (`<= 120 cd/m²`, gain `0.75`, MVP default) · `OUTDOOR` (`<= 600 cd/m²`, gain `1.0`). Pure `#FFFFFF` fills are prohibited.

### 4.3 Clinical Optical Geometry (`Z = 110 cm`) & Minkowski Collision Math

Placing a cue directly on the outer scotoma border risks losing it to micro-saccades; placing it too close to the center blocks reading vision. PeliPrism AR projects all arcs onto the comfortable `1.0 m` (`Z = 110 cm`) binocular focal plane with **`RING_INSET_RATIO = 0.832`** (`0.67°–1.01°` inside the biological rim onto healthy perimacular retina) while enforcing a hard **`FOVEA_EXCLUSION_DEG = 2.8°`** (`R >= 5.38 cm`) central keep-out floor:

| Tunnel Preset (`D_tunnel`) | Half-Angle (`r_tunnel`) | Bio Scotoma Rim (`R_bio`) | Inset Angle (`θ_ring`) | Locked Horizon Ring (`R_ring`) | Clearance Outside `2.8°` Fovea (`5.38 cm`) | Scope |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`8°`** | `4.0°` | `7.69 cm` | `3.33°` | **`6.40 cm`** | `+1.02 cm` | MVP |
| **`10°` (Default)** | `5.0°` | `9.62 cm` | `4.16°` | **`8.00 cm`** | `+2.62 cm` | MVP |
| **`12°`** | `6.0°` | `11.56 cm` | `4.99°` | **`9.61 cm`** | `+4.23 cm` | MVP |
| **`15°` (Glaucoma)** | `7.5°` | `14.48 cm` | `6.24°` | **`12.03 cm`** | `+6.65 cm` | v1 |

<details>
<summary><strong>Expand Exact Mathematical Equations (Retinal Projection, Swept-AABB TTC &amp; Coordinate Contract)</strong></summary>

1. **Lens Studio `5.23.2` Right-Handed `-Z` Forward Contract (`ADR-0003`):**
   - Units are `1.0 = 1.0 cm`, `+X` Right, `+Y` Up, **`-Z` Camera Viewing Forward** (`F_look = cameraTransform.back`).
   - `Core/` is strictly basis-agnostic: `HeadPose` passes explicit orthonormal basis vectors `(forward, up, right)`.
2. **Horizon Ring Radius (`MathPrimitives.ts`):**
   - `R_bio = 110 * tan(D_tunnel / 2)`
   - `θ_ring = (D_tunnel / 2) * 0.832`, `R_ring = 110 * tan(θ_ring)`
3. **Retinal Clock-Face Projection (`projectPointToHeadRetina`):**
   - Closest obstacle point `p_c = closestPointOnAabb(pose.pos, obs.min, obs.max)`; unit bearing `u = (p_c - p_head) / ||p_c - p_head||`.
   - Local basis projections: `x_l = dot(u, right)`, `y_l = dot(u, up)`, `z_f = dot(u, forward)`.
   - Eccentricity: `θ_ecc = radToDeg(acos(clamp(z_f, -1, 1)))`.
   - Clock angle (`0° = 12h`, `90° = 3h`, `180° = 6h`, `270° = 9h`, `300° = 10h`): `φ_clock = wrap360(radToDeg(atan2(x_l, y_l)))`.
   - Stereo pan: `audioPan = clamp(x_l / sin(45°), -1.0, +1.0)`.
4. **2D XZ Minkowski Swept-AABB TTC (`computeSweptAabbTtcSec`):**
   - Filters vertical body envelope `Y ∈ [5 cm, 185 cm]` and range `d <= 350 cm`.
   - Expands obstacle XZ footprint by `BODY_CLEARANCE_RADIUS_CM = 45 cm` (shoulder half-width + margin).
   - Evaluates Kay-Kajiya ray-slab intersection along relative velocity `v_rel = v_head - v_obs`.
   - Parallel corridor walls (`|X| = 110 cm > 45 cm`) yield `TTC = Infinity` → **zero false alarms**.
   - **Zero-Velocity Lean-In Floor (`R-05`):** Any unlatched peripheral obstacle within `PROXIMITY_FLOOR_CM = 65 cm` triggers `URGENT` even when `v_head = 0`.
   - **Static Latch vs. Dynamic Re-Arm (`GazeAckLatch.ts`):** Static obstacles (`|v_obs| < 10 cm/s`) stay latched after gaze acquisition until `dist > 250 cm` AND `5.0 s` elapsed. Dynamic obstacles (`|v_obs| >= 10 cm/s`) re-arm immediately if `TTC` drops by `> 0.1 s` or bearing shifts `> 15°`.
5. **Ergonomic Single-Hand SIK Control Pill (`F-07`):**
   - Anchored at `Z = 90 cm`, `-11.5°` pitch (`Y_local = -18.3 cm`, clearing both the `10°` tunnel rim by `4.6°` and the `-16°` Preview FOV bottom edge by `2.6°`).
   - Pill `22 cm × 6 cm` housing two tremor-forgiving **`5.5 cm × 5.5 cm` (`3.5°`)** SIK `PinchButton` colliders: `Tunnel [10° → 12° → 8°]` and `Mask [ON / OFF]`.

</details>

---

## 5. Live Lens Studio `5.23.2` Verification Gallery (`6/6` LEAF)

All six Done Criteria (`DC-1`–`DC-6`) from [`devpost/design-brief.md`](./devpost/design-brief.md) run end-to-end inside **Lens Studio `5.23.2` Interactive Preview** on our 1:1 centimeter `800 × 220 cm` `TunnelCourseStandIn` hallway and pass **`6/6`** via strictly awaited Snap LEAF scenarios (`Assets/Tests/PeliPrismLeafTests.ts`):

<table>
  <tr>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/leaf-1-clear-corridor.png" alt="Live Lens Studio 5.23.2 Preview LEAF Scenario 1: walking straight down 220 cm hallway between parallel walls renders zero hazard pixels" width="100%" />
      <br />
      <strong>DC-1 &middot; Scenario 1: <code>CLEAR_PATH</code></strong><br />
      <sub>Parallel corridor walls (<code>|X| = 110 cm</code>) suppressed: <code>state = CLEAR_PATH</code>, <code>activeArcCount = 0</code>, <code>ringOpacity = 0</code>.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/leaf-2-cabinet-10h-amber.png" alt="Live Lens Studio 5.23.2 Preview LEAF Scenario 2: approaching ajar cabinet_01 triggers 10 o'clock Amber CAUTION crescent inside Horizon Ring" width="100%" />
      <br />
      <strong>DC-2 &middot; Scenario 2: <code>10h</code> Amber Arc</strong><br />
      <sub>Ajar <code>cabinet_01</code> (<code>Y = 158 cm</code>, <code>TTC &approx; 2.1 s</code>): <code>CAUTION</code> crescent at <code>300° &plusmn; 10°</code>, <code>doublePulse = false</code>.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/leaf-3-gaze-acquired-cyan.png" alt="Live Lens Studio 5.23.2 Preview LEAF Scenario 3: gaze turned onto cabinet_01 dismisses amber arc and locks 1:1 Electric Cyan wireframe contour" width="100%" />
      <br />
      <strong>DC-3 &middot; Scenario 3: Gaze Lock</strong><br />
      <sub>Glance onto <code>cabinet_01</code> (<code>&theta;<sub>ecc</sub> &le; 5°</code>): inner arc hidden (<code>0.15 s</code>), 1:1 <code>#00F0FF</code> contour active, static latch set.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/leaf-4-cart-3h-urgent.png" alt="Live Lens Studio 5.23.2 Preview LEAF Scenario 4: cross-traffic rolling cart_01 at 65 cm/s triggers 3 o'clock Coral and Cyan URGENT double-chevron" width="100%" />
      <br />
      <strong>DC-4 &middot; Scenario 4: Urgent Cart</strong><br />
      <sub>Dynamic <code>cart_01</code> (<code>65 cm/s</code>, <code>TTC &approx; 1.2 s</code>): <code>3 o'clock</code> Coral+Cyan <code>1.8 Hz</code> double-chevron + right-ear double-tap.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/leaf-5-tunnel-mask-sik.png" alt="Live Lens Studio 5.23.2 Preview LEAF Scenario 5: SIK Control Pill cycles 8/10/12-degree tunnel diameter and toggles the Simulated RP Tunnel Mask ON" width="100%" />
      <br />
      <strong>DC-5 &middot; Scenario 5: SIK &amp; RP Mask</strong><br />
      <sub><code>await interactor.trigger()</code> cycles <code>R_ring</code> (<code>8.00 &rarr; 9.61 &rarr; 6.40 cm</code>) &amp; toggles Preview RP Scotoma Mask.</sub>
    </td>
    <td align="center" width="33.3%">
      <img src="./devpost/screenshots/leaf-6-tracking-paused.png" alt="Live Lens Studio 5.23.2 Preview LEAF Scenario 6: simulated SLAM tracking loss triggers State 3 TRACKING_PAUSED with 12 o'clock Slate-Amber broken-ring pause glyph" width="100%" />
      <br />
      <strong>DC-6 &middot; Scenario 6: Fail-Safe</strong><br />
      <sub>Simulated SLAM loss: stale arcs cleared, <code>12 o'clock</code> <code>#D9A05B</code> broken-ring glyph + pause chime, clean 3-frame recovery.</sub>
    </td>
  </tr>
</table>

### Live Lens Studio `5.23.2` IDE & Logger Evidence

<table>
  <tr>
    <td align="center" width="34%">
      <img src="./devpost/screenshots/lens-studio-leaf-logger-6of6.jpg" alt="Lens Studio 5.23.2 Logger output proving all 6 of 6 Snap LEAF scenarios succeeded cleanly" width="100%" />
      <br />
      <strong><code>6/6</code> LEAF Scenarios SUCCEEDED</strong><br />
      <sub>Live Lens Studio <code>5.23.2</code> Logger output verifying <code>Scenario1</code> through <code>Scenario6</code> green.</sub>
    </td>
    <td align="center" width="33%">
      <img src="./devpost/screenshots/lens-studio-scene-editor.jpg" alt="Lens Studio 5.23.2 3D Scene Editor showing the 1:1 centimeter 800x220 cm TunnelCourseStandIn hallway with cabinet, stool, doorway, and rolling cart" width="100%" />
      <br />
      <strong>1:1 cm <code>TunnelCourseStandIn</code></strong><br />
      <sub><code>800 &times; 220 cm</code> <code>-Z</code> hallway with <code>cabinet_01</code>, <code>stool_01</code>, <code>78 cm</code> doorway &amp; moving <code>cart_01</code>.</sub>
    </td>
    <td align="center" width="33%">
      <img src="./devpost/screenshots/lens-studio-hierarchy.jpg" alt="Lens Studio 5.23.2 Scene Hierarchy showing modular hexagonal PeliPrism AR scene objects and LeafIndex" width="100%" />
      <br />
      <strong>Modular Scene Hierarchy</strong><br />
      <sub>Clean separation of <code>PeliPrismOrchestrator</code>, <code>HorizonRing</code>, <code>TunnelMaskOverlay</code>, <code>SikControlPill</code> &amp; <code>LeafIndex</code>.</sub>
    </td>
  </tr>
</table>

---

## 6. System Architecture

PeliPrism AR enforces a strict **Hexagonal (Ports & Adapters)** architecture (`ADR-0002`):
- **`Assets/Scripts/Core/` (`M-01`)** contains **zero Lens Studio imports, decorators, or globals** (enforced automatically in CI). The **exact same TypeScript** runs inside Node `26.13.1` + Vitest (`~215 ms`) and inside Lens Studio `5.23.2` + `SPECS 27`.
- **`Assets/Scripts/Ports/PeliPrismPorts.ts`** defines 4 zero-allocation caller-owned interfaces (`API-01`–`API-04`), letting `StandInHazardSource` (desktop Preview) and `WorldQueryHazardSource` (physical `SPECS 27` 16-ray depth annulus) swap cleanly with zero changes to `Core/`.

```mermaid
flowchart TB
    subgraph Inputs["Driving Adapters (Assets/Scripts/Adapters/ & StandIn/)"]
        ORCH["PeliPrismOrchestrator.ts<br/>(60 FPS UpdateEvent loop)"]
        STANDIN["StandInHazardSource.ts<br/>(API-02: 1:1 cm Preview AABBs)"]
        WQ["WorldQueryHazardSource.ts<br/>(API-02: SPECS 27 16-ray annulus)"]
        COURSE["TunnelCourseStandIn.ts<br/>(800x220 cm -Z corridor + cart_01)"]
        PILL["SikControlPillAdapter.ts<br/>(Z=90 cm, -11.5° SIK Pill)"]
    end

    subgraph Ports["Hexagonal Ports (Assets/Scripts/Ports/PeliPrismPorts.ts)"]
        P["API-01 IPoseProvider · API-02 IHazardSource<br/>API-03 IRingRenderer · API-04 IAudioCueSink"]
    end

    subgraph Core["Pure Deterministic Core — ZERO Lens Studio Imports (Assets/Scripts/Core/)"]
        CFG["PeliPrismConfig.ts<br/>(Frozen Optical & Safety Constants)"]
        MATH["MathPrimitives.ts<br/>(Minkowski TTC, Ring Radii, Retinal Proj)"]
        FIX["CourseFixtures.ts<br/>(Canonical Hallway & Cart Trajectory)"]
        LATCH["GazeAckLatch.ts<br/>(Static Latch & Dynamic Re-Arm)"]
        TEL["TelemetryBuffer.ts<br/>(256-Slot Zero-Alloc Ring Buffer)"]
        ENG["PeliPrismEngine.ts<br/>(4-State Clinical Mobility Brain M-01)"]
    end

    subgraph Outputs["Driven Presentation Adapters"]
        REND["HorizonRingRenderer.ts<br/>(API-03: Z=110 cm Arcs, 12h Pause, 1:1 Cyan)"]
        MASK["TunnelMaskOverlay.ts<br/>(Preview RP 8°/10°/12° Scotoma Mask)"]
        AUDIO["SpatialAudioCueAdapter.ts<br/>(API-04: HRTF Wood-Tap, Double-Pulse, Pause)"]
    end

    ORCH --> STANDIN
    ORCH -. "Physical SPECS 27" .-> WQ
    STANDIN --> COURSE --> FIX
    PILL --> ORCH
    PILL --> MASK
    ORCH --> P --> ENG
    ENG --> CFG & MATH & LATCH
    ORCH --> TEL
    ORCH --> REND & AUDIO
    REND --> CFG & MATH
    MASK --> MATH
```

### Core Features (`F-01`–`F-10` Implemented MVP)

| ID | Feature | Key Specification | Primary Module |
| :--- | :--- | :--- | :--- |
| **`F-01`** | **Minkowski Swept-AABB TTC Engine** | Pure deterministic TS (`< 0.20 ms/frame`, `0` LLM calls, `0` per-frame allocs); suppresses parallel walls (`\|X\| > 45 cm`), catches static lean-in (`< 65 cm`). | [`PeliPrismEngine.ts`](./Assets/Scripts/Core/PeliPrismEngine.ts) · [`MathPrimitives.ts`](./Assets/Scripts/Core/MathPrimitives.ts) |
| **`F-02`** | **Retinal Horizon Ring (`Z = 110 cm`)** | Clinically inset radii (`RING_INSET_RATIO = 0.832`): **`6.40 cm` (`8°`)**, **`8.00 cm` (`10°`)**, **`9.61 cm` (`12°`)**; hard `2.8°` fovea exclusion; `<= 1.8 Hz` pulse; RP luminance caps. | [`HorizonRingRenderer.ts`](./Assets/Scripts/Adapters/HorizonRingRenderer.ts) |
| **`F-03`** | **Gaze Auto-Dismiss & 1:1 Cyan Lock** | Glancing onto a hazard (`θ_ecc <= r_tunnel`) dismisses the arc (`0.15 s`), locks a 1:1 `#00F0FF` wireframe (`1.0 s`), latches static hazards, and re-arms dynamic hazards (`\|v\| >= 10 cm/s`). | [`GazeAckLatch.ts`](./Assets/Scripts/Core/GazeAckLatch.ts) |
| **`F-04`** | **Zero-Pixel `CLEAR_PATH` & `TRACKING_PAUSED`** | `0` additive photons (`#000000`) when clear; explicit `12 o'clock` Slate-Amber `#D9A05B` broken ring + `330 → 220 Hz` chime on SLAM/depth timeout (`> 500 ms`) or `NaN` pose. | [`PeliPrismEngine.ts`](./Assets/Scripts/Core/PeliPrismEngine.ts) |
| **`F-05`** | **Directional Spatial Audio Cues** | Azimuth-panned HRTF wood-tap (`440 Hz` caution), rapid double-tap (`880 → 1046 Hz` urgent), and pause chime (`450 ms` / `5.0 s` cooldowns) for tritanopia-safe redundancy. | [`SpatialAudioCueAdapter.ts`](./Assets/Scripts/Adapters/SpatialAudioCueAdapter.ts) |
| **`F-06`** | **1:1 cm `TunnelCourseStandIn` & RP Mask** | `800 × 220 cm` native `-Z` hallway with 4 canonical hazards (`cabinet_01`, `stool_01`, `doorway_left/right`, `cart_01`) + toggleable simulated RP scotoma vignette. | [`TunnelCourseStandIn.ts`](./Assets/Scripts/StandIn/TunnelCourseStandIn.ts) · [`TunnelMaskOverlay.ts`](./Assets/Scripts/StandIn/TunnelMaskOverlay.ts) |
| **`F-07`** | **Ergonomic Single-Hand SIK Control Pill** | `Z = 90 cm`, `-11.5°` pitch (`Y = -18.3 cm`), two tremor-safe `5.5 cm` (`3.5°`) pinch buttons: `Tunnel [10°/12°/8°]` & `Mask [ON/OFF]`. | [`SikControlPillAdapter.ts`](./Assets/Scripts/Adapters/SikControlPillAdapter.ts) |
| **`F-08`** | **Dual-Layer Verification & Telemetry** | Pre-allocated 256-slot `TelemetryRingBuffer`, **34 Vitest tests** (`tests/`), and **6 strictly awaited LEAF scenarios** (`Assets/Tests/`). | [`TelemetryBuffer.ts`](./Assets/Scripts/Core/TelemetryBuffer.ts) · [`PeliPrismLeafTests.ts`](./Assets/Tests/PeliPrismLeafTests.ts) |
| **`F-09`** | **Hardware `/specs-world-query` Parity** | 16-ray sparse annulus `WorldQueryHazardSource` implementing `IHazardSource` (auto-falls back to `StandInHazardSource` in desktop Preview). | [`WorldQueryHazardSource.ts`](./Assets/Scripts/Adapters/WorldQueryHazardSource.ts) |
| **`F-10`** | **Clinical Disclaimer & Luminance Profile** | Spoken + high-contrast supplemental-aid disclaimer (`3.0 s` auto-dismiss) and `Dim (<=30) / Indoor (<=120) / Outdoor (<=600 cd/m²)` luminance caps. | [`PeliPrismConfig.ts`](./Assets/Scripts/Core/PeliPrismConfig.ts) · [`SikControlPillAdapter.ts`](./Assets/Scripts/Adapters/SikControlPillAdapter.ts) |

---

## 7. Verification & Benchmarks

Every safety invariant is verified across two independent test layers plus automated CI architecture guards ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)):

| Verification Layer | Command / Harness | Verified Result |
| :--- | :--- | :--- |
| **Pure Core & Adapter Unit Suite** | `npm test` (Vitest `5.1.2`, Node `26.13.1 LTS`) | **`34/34` PASSED** across 5 test files in **`215 ms`** (`24` Core + `10` Adapter/E2E proofs) |
| **V8 Code Coverage (`Core/`)** | `npm run test:coverage` | **`98.29%` Statements** (`403/410`) · **`95.08%` Branches** (`213/224`) · **`100.00%` Functions** (`44/44`) · **`98.24%` Lines** (`391/398`) |
| **3D Rotation Invariance** | `MathPrimitives.test.ts` #8 | **`500`-seed random `SO(3)` rigid rotations** verified within `1e-4 deg` |
| **Hot-Path CPU Budget** | `TelemetryAndFixtures.test.ts` #24 | **`1,000` consecutive `step()` ticks `< 200 ms`** (`< 0.20 ms/frame`, `0` heap allocs) |
| **Snap LEAF Spatial E2E** | Lens Studio `5.23.2` Logger (`LeafIndex.ts`) | **`6/6` Scenarios SUCCEEDED** (`DC-1`–`DC-6`, strictly awaited + Red-Green mutation verified) |
| **Static Safety & Boundary Guards** | `npm run typecheck && npm run lint` + CI | **`0` TypeScript errors** · **`0` ESLint errors** (`no-floating-promises`) · **`0` Lens Studio imports in `Core/`** |

<details>
<summary><strong>Expand Complete List of All 34 Vitest Tests &amp; 6 LEAF Scenarios</strong></summary>

- **`tests/core/MathPrimitives.test.ts` (8 tests):** Horizon Ring radii (`6.40 / 8.00 / 9.61 cm`) strictly outside `2.8°` fovea; biological scotoma rim radii (`7.69 / 9.62 / 11.56 cm`); parallel-wall suppression (`|X| = 110 cm`); `cabinet_01` TTC `~2.1 s`; vertical ceiling/floor filtering (`[5, 185 cm]`); oblique crossing `cart_01` TTC `< 1.5 s`; `-Z` clock-face mapping (`cabinet_01` → `10h`, `stool_01` → `5h`, `cart_01` → `3h`); **500-seed `SO(3)` rotation invariance within `1e-4 deg`**.
- **`tests/core/GazeAckLatch.test.ts` (4 tests):** Static hazard retention until BOTH `dist > 250 cm` AND `5.0 s` elapsed; clean static unlatch; dynamic hazard immediate re-arm on `TTC` drop `> 0.1 s`; dynamic hazard immediate re-arm on bearing shift `> 15°` (including `0°/360°` wrap).
- **`tests/core/PeliPrismEngine.test.ts` (9 tests):** Zero-pixel `CLEAR_PATH` along parallel walls; `10 o'clock` `cabinet_01` `CAUTION` arc with `100 ms` fade-in; zero-velocity lean-in `< 65 cm` `URGENT` floor; `3 o'clock` `cart_01` `URGENT` double-pulse + positive `audioPan`; gaze acquisition dismiss (`0.15 s`) + `1.0 s` cyan contour + static latch; `MAX_VISIBLE_ARCS = 3` sorted by lowest TTC; `TRACKING_PAUSED` on invalid tracking / stale depth `> 500 ms` + 3-frame recovery; `NaN`/`Infinity`/`dt <= 0` fail-safe without throwing; monotonic tunnel preset updates (`6.40 < 8.00 < 9.61 cm`).
- **`tests/core/TelemetryAndFixtures.test.ts` (3 tests):** 256-slot `TelemetryRingBuffer` wrap over 300 frames with zero resize; canonical `-Z` corridor bounds & continuous `cart_01` trajectory across `t ∈ [0, 10 s]`; **1,000-tick performance benchmark (`< 200 ms`)**.
- **`tests/adapters/PeliPrismAdapters.test.ts` (10 tests):** `HorizonRingRenderer` zero-draw `CLEAR_PATH` & `<= 2.0 Hz` pulse clamp; `SpatialAudioCueAdapter` 100 cm HRTF sphere + `450 ms` / `5.0 s` cooldowns; `SikControlPillAdapter` `5.5 cm` buttons at `Z = -90 cm / -11.5°` + `3.0 s` disclaimer dismiss; `WorldQueryHazardSource` 16-ray annulus + `>= 0.50` confidence filter + `> 500 ms` pause trigger; plus full end-to-end orchestrator proofs for `DC-1`..`DC-6`.
- **`Assets/Tests/Scenarios/` (`6/6` Live Lens Studio LEAF Scenarios):** `Scenario1_ClearCorridorShowsZeroPixels`, `Scenario2_AjarCabinetTriggers10OClockAmberArc`, `Scenario3_GazeSaccadeAcquiresAndDismissesArc`, `Scenario4_CrossTrafficCartTriggersUrgentStopCue`, `Scenario5_TunnelDiameterToggleAndMaskStandIn`, `Scenario6_TrackingLossTriggersFailSafePauseGlyph`.

</details>

---

## 8. Epistemic Honesty: Logic Proven vs. Feel Unproven

Great assistive engineering is radically honest about what desktop simulation proves versus what requires physical hardware and clinical trials ([`devpost/design-brief.md` §6](./devpost/design-brief.md)):

| Capability | Logic Proven in Preview *(Vitest + Lens Studio `5.23.2` + LEAF)* | Feel Unproven Without Physical `SPECS 27` Hardware |
| :--- | :--- | :--- |
| **Swept-AABB TTC & Parallel-Wall Filter** | **Proven:** `34` Vitest + `LEAF 1–4` prove 3D relative-velocity TTC, `65 cm` lean-in floor, and `0`-pixel wall suppression. | Real-world LiDAR/depth-mesh noise, multipath reflections, and moving-crowd clustering on live `/specs-world-query`. |
| **Optical Ring Inset & Fovea Clearance** | **Proven:** Exact trig at `Z = 110 cm` (`RING_INSET_RATIO = 0.832`, `R_ring > 5.38 cm` fovea floor) verified in Vitest + `LEAF 5`. | Real waveguide chromatic dispersion, cataract corneal scatter in RP patients, and patient-specific asymmetric scotoma borders. |
| **Gaze Dismiss & Dynamic Re-Arm** | **Proven:** Head-centric gaze acquisition (`θ_ecc <= r_tunnel`), `0.15 s` arc hide, `1.0 s` 1:1 cyan lock, static latch, and dynamic re-arm. | Real human micro-saccade comfort without eye tracking (requires IRB low-vision mobility course validation). |
| **Photophobia & Seizure Caps** | **Proven:** `<= 1.8 Hz` clamp, `100 ms` cubic ramp, `#000000` zero-draw `CLEAR_PATH`, and `LightingProfile` luminance gains verified. | Physical `cd/m²` waveguide contrast across dark corridors vs. bright midday sunlight on `SPECS 27` optics. |
| **Fail-Safe Honesty (`TRACKING_PAUSED`)** | **Proven:** `LEAF 6` + Vitest prove instant `12 o'clock` `#D9A05B` broken ring + descending chime on tracking loss or `NaN` pose. | Real-world SLAM relocalization latency in dim/featureless hallways (RP nyctalopia environments). |
| **Downward Stairs & Clear Glass** | **Explicitly Out of Scope in MVP** (mandatory white-cane supplemental disclaimer + `F-12` roadmap). | Requires downward floor-plane continuity sensing & RGB specular glass-edge fusion on physical `SPECS 27`. |

---

## 9. Clinical Safety, Privacy & Regulatory Path

- **100% On-Device & Zero Bystander Surveillance (`ADR-0006`):** Zero RGB video uploads, zero face recognition, zero audio recording, zero cloud dependencies, zero PHI stored or transmitted in MVP (`0 B/s` egress).
- **ISO 14971:2019 & IEC 62304 Class B Discipline:** Eight clinical hazards (`H1`–`H8` / `R-01`–`R-10`) traced directly to deterministic code invariants and automated tests in [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) and [`RISK_REGISTER.md`](./docs/06-security-compliance/RISK_REGISTER.md).
- **v1 Clinical & Regulatory Roadmap (Post-Hackathon):**
  - **Clinical Mobility Trials:** Prospective `n = 30` IRB mobility-course study with **LVPEI (Hyderabad)**, **Aravind Eye Care**, and **Harvard Schepens** measuring Obstacle Contact Rate (OCR) and Preferred Percentage Walking Speed (PPWS).
  - **Regulatory Pathways:** **US FDA** `21 CFR 886.5540` / `886.5900` (confirmed via FDA Q-Submission vs. Class II SaMD) · **India CDSCO** MDR 2017 Class A/B MDSW (`CDSCO/MD/GD/MDSW/01/2026`) · **India DPDP Act 2023 / Rules 2025** (including `< 18` RP adolescent guardian consent).

---

## 10. Quick Start

### Prerequisites
- **Node.js `26.13.1 LTS`** (or Node 20+ for local Vitest/TypeScript verification)
- **Snap Lens Studio `5.23.2`** *(hard pinned to avoid the `5.24.x` SPECS portal login bug — [Download `5.23.2`](https://ar.snap.com/download/v5-23-2))*

### Run Core Verification Suite Locally (`< 10 seconds`)

```bash
# 1. Clone the repository
git clone https://github.com/harshadd-ops/PeliPrism.git peliprism-ar
cd peliprism-ar

# 2. Install dev toolchain (Vitest 5.1.2, TypeScript 5.8, ESLint 9)
cp .env.example .env
npm install

# 3. Run all 34 deterministic Core & Adapter tests (~215 ms)
npm test

# 4. Run V8 coverage report (98.29% Stmts / 100% Funcs)
npm run test:coverage

# 5. Run strict TypeScript check & ESLint floating-promise / DRY guards
npm run typecheck
npm run lint
```

### Run Interactive Preview & `6/6` LEAF Tests in Lens Studio `5.23.2`
1. Open **Lens Studio `5.23.2`** → `File` → `Open Project` → select [`PeliPrismAR.esproj`](./PeliPrismAR.esproj).
2. Confirm `SpectaclesInteractionKit` (SIK) and `Leaf.lspkg` are loaded (`"Trust and Load"` if prompted).
3. Switch Preview to **Interactive Preview** (`WASD` + mouse look): walk down the `800 × 220 cm` hallway, pinch **`Tunnel [10°/12°/8°]`** and **`Mask [ON/OFF]`** on the `-11.5°` SIK Control Pill, and inspect `Logger` while running `Assets/Tests/LeafIndex.ts` (`6/6` LEAF scenarios green).

Full Windows / macOS / Linux setup & troubleshooting: [`docs/03-engineering/ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md).

---

## 11. Repository Map & Documentation Index

```text
peliprism-ar/
├── Assets/
│   ├── Scripts/
│   │   ├── Core/              # 6 pure TS modules (0 LS imports; single source of truth — 1,273 LOC)
│   │   ├── Ports/             # 4 thin hexagonal port interfaces (API-01..API-04)
│   │   ├── Adapters/          # Orchestrator, HorizonRingRenderer, SpatialAudio, SIK Pill, WorldQuery
│   │   └── StandIn/           # 1:1 cm TunnelCourseStandIn (-Z) & toggleable RP TunnelMaskOverlay
│   ├── Tests/                 # 6 strictly awaited Snap LEAF scenarios + LeafIndex.ts
│   ├── Audio/ & Materials/    # Procedural spatial SFX WAVs & additive waveguide materials
│   └── Textures/              # 1024x1024 Monolith Optical Aperture Lens icon
├── tests/
│   ├── core/                  # 24 Vitest pure-core & 500-seed SO(3) tests (outside Assets/)
│   └── adapters/              # 10 Vitest adapter & end-to-end DC-1..DC-6 proofs
├── devpost/
│   ├── design-brief.md        # Mandatory Learn AR with SPECS plan-lens spec (status: approved)
│   ├── brand/                 # Canonical Monolith Optical Aperture SVGs + 16..1024 px PNG exports
│   └── screenshots/           # 12 verified POV, Live Lens Studio Preview (6/6 LEAF) & IDE captures
├── api/openapi.yaml           # Optional v1 Clinic Companion REST spec (OpenAPI 3.1.0, port 8787)
├── .github/workflows/         # CI boundary guards (zero-LS-in-Core, LEAF await, Vitest, CodeQL, Gitleaks)
├── docs/                      # Complete 60+ document Clinical & Engineering Bible (00-overview .. 08-project)
├── CLAUDE.md / AGENTS.md      # AI coding agent guardrails (Ponytail full + DRY + clinical invariants)
└── MAP.md                     # Master navigation map, dependency graph & reading orders
```

### Curated Documentation Entry Points

| Audience | Recommended Documents |
| :--- | :--- |
| **Hackathon Judges & Evaluators** | [`devpost/design-brief.md`](./devpost/design-brief.md) · [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) · [`docs/00-overview/PITCH.md`](./docs/00-overview/PITCH.md) · [`docs/01-product/COMPETITIVE_ANALYSIS.md`](./docs/01-product/COMPETITIVE_ANALYSIS.md) |
| **Spatial & Systems Engineers** | [`MAP.md`](./MAP.md) · [`docs/03-engineering/ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) · [`docs/03-engineering/TESTING.md`](./docs/03-engineering/TESTING.md) · [`docs/03-engineering/PERFORMANCE.md`](./docs/03-engineering/PERFORMANCE.md) · [`docs/03-engineering/CODING_STANDARDS.md`](./docs/03-engineering/CODING_STANDARDS.md) |
| **Clinical & Accessibility Reviewers** | [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) · [`docs/02-design/DESIGN_SYSTEM.md`](./docs/02-design/DESIGN_SYSTEM.md) · [`docs/02-design/ACCESSIBILITY.md`](./docs/02-design/ACCESSIBILITY.md) · [`docs/06-security-compliance/PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md) |
| **Business, Impact & Compliance** | [`docs/07-business/BUSINESS_MODEL.md`](./docs/07-business/BUSINESS_MODEL.md) · [`docs/07-business/GTM.md`](./docs/07-business/GTM.md) · [`docs/06-security-compliance/COMPLIANCE.md`](./docs/06-security-compliance/COMPLIANCE.md) · [`SECURITY.md`](./SECURITY.md) |

---

## 12. Team, Attribution & License

- **Built for:** *Learn AR with SPECS (Round 2 — Challenge ID `32079`)*, Nov–Dec 2026 (`Clinical Ophthalmology + Principal Systems Engineering`). See [`docs/08-project/TEAM.md`](./docs/08-project/TEAM.md).
- **Optical Attribution:** Grounded in **Prof. Eli Peli's** *Vision Multiplexing* research at the Schepens Eye Research Institute of Mass Eye and Ear, Harvard Medical School.
- **License:** **MIT License** (MVP open-source research prototype; any future commercial clinical distribution is subject to ISO 13485 QMS, FDA/CDSCO clearance, and IEC 62304 Class B controls).
