# PeliPrism AR — Spatial Design System
> Project: PeliPrism AR · Owner: Senior Low-Vision Psychophysics Specialist & Spatial UX Designer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [UI Spec](./UI_SPEC.md) · [Accessibility](./ACCESSIBILITY.md) · [Localization](./LOCALIZATION.md) · [PRD](../01-product/PRD.md) · [Architecture](../03-engineering/ARCHITECTURE.md)

---

## 1. Philosophy & Spatial Restraint Principles (Ive / Norman / Peli)

PeliPrism AR is not a "dashboard on your face." For a patient with Retinitis Pigmentosa (**P-01**) or advanced primary open-angle glaucoma (**P-02**), every lit pixel inside an `8°–12°` visual tunnel competes directly with intact `20/20`–`20/40` biological sight. Our visual grammar fuses **Jony Ive's radical reduction**, **Don Norman's perceptual affordance & fail-safe signifiers**, and **Prof. Eli Peli's Vision Multiplexing theorem** into six enforceable laws:

1. **Sattvic "When to Show Nothing" Law (`>85%` Blank Waveguide):** Pure black (`#000000`) emits zero photons on additive optical waveguides. During clear walking along parallel corridors (`TTC >= 2.5s` and `|X_clearance| > 45 cm`), **zero pixels render (`ringOpacity = 0.0`)**. Presence of light is itself the primary signal; absence of light restores unoccluded natural sight.
2. **Sacred Fovea Exclusion (`FOVEA_EXCLUSION_DEG = 2.8°`):** The central `2.8°` radial cone (`R >= 5.38 cm` at `Z = 110 cm`) is **strictly forbidden** to all hazard arcs, calibration chrome, and status glyphs during mobility (`F-01`, `F-02`). Reading, facial recognition, and foot-placement cues happen here undisturbed.
3. **Perimacular Optical Inset (`RING_INSET_RATIO = 0.832`):** A cue placed directly on the biological scotoma rim (`R_bio`) gets lost to visual-field edge fluctuation and involuntary microsaccades. Every Horizon Ring cue is inset by `0.832×` (`0.67°–1.01°` inward margin onto healthy perimacular retina) while remaining strictly outside the `2.8°` foveal zone (**ADR-0004**).
4. **Redundant Multi-Channel Dual-Coding (Never Color Alone):** Because RP and advanced POAG commonly induce acquired tritanopia (blue-yellow defect) and age-related color desaturation, every safety state is triple-coded by **color + distinct silhouette geometry + directional stereo audio signature (`F-05`)**.
5. **Fail-Safe Honesty Over Silent Perfection:** Because `State 0 (CLEAR_PATH)` renders `0` pixels, an unannounced SLAM or depth dropout would be indistinguishable from a safe corridor (**R-01**). Sensor fault MUST break silence immediately via a dedicated `12 o'clock` Slate-Amber broken-ring glyph (`State 3: TRACKING_PAUSED`, `F-04`) and descending audio chime.
6. **Zero Phototoxic Shock:** RP rod-cone dystrophy causes severe dark-adaptation delay and photophobia (**R-03**). Every luminous cue ramps smoothly over `100 ms`, never uses pure white (`#FFFFFF`) fills, obeys environment-capped waveguide luminance budgets, and caps urgent oscillation at `1.8 Hz`.

---

## 2. Additive Waveguide Optical Physics (`#000000` = Transparent)

Snap `SPECS 27` uses an **additive see-through optical waveguide** (`37° × 32°` Preview FOV; `51°` hardware diagonal; `1.0 m` optimal accommodation plane, mapped to `Z_focal = 110 cm` to avoid convergence-accommodation conflict). Unlike opaque LCD/OLED panels, an additive waveguide **cannot subtract ambient light or render dark drop shadows**:

\[
L_{\text{eye}}(\lambda) = T_{\text{lens}} \cdot L_{\text{world}}(\lambda) + L_{\text{waveguide}}(\lambda)
\]

Where \(T_{\text{lens}}\) is optical lens transmittance and \(L_{\text{waveguide}}(\#000000) = 0\text{ cd/m}^2\).

### Design Consequences for Waveguide Rendering
- **No Dark Cards or Opaque Backplates During Mobility:** A black background card (`#000000`) is physically invisible, while a grey card (`#333333`) adds milky veiling glare that reduces real-world Michelson contrast for low-vision eyes. All mobility cues (`F-02`, `F-03`, `F-04`) use **pure vector strokes on `#000000` void**.
- **Exception — Simulated Tunnel Mask Stand-In (`F-06`, Preview Demo Only):** Used exclusively by sighted evaluators (**P-04**) inside Lens Studio Desktop Preview to simulate `10°` RP scotoma blindness via an alpha-occluding preview shader. **Hard-disabled (`maskAllowed = false`)** on physical SPECS hardware builds.
- **Binocular Parity (`R-06`):** All Horizon Ring crescents and the `State 3` glyph render identically to both eyes at `Z = 110 cm` (zero monocular-only overlay) to eliminate binocular rivalry and stereopsis fatigue.
- **Native Coordinate Lock (`ADR-0003`):** Lens Studio `5.23.2` right-handed centimeters (`1.0 unit = 1.0 cm`): `+X` Right, `+Y` Up, **`-Z` Camera Viewing Forward** (`F_look = cameraTransform.back`). All spatial geometry tokens below live canonically in `Assets/Scripts/Core/PeliPrismConfig.ts`.

---

## 3. Color Tokens, Dual-Coding & Luminance Caps

### 3.1 Additive Waveguide Semantic Palette (MVP + v1)

All tokens are engineered for **dark-adapted RP retinas**, **acquired tritanopia (POAG)**, and **congenital protanopia/deuteranopia**, verified via Brettel/Viénot CVD simulation matrices. Pure `#FFFFFF` full-brightness fills are **prohibited**.

| Token Name | Hex | Dominant \(\lambda\) / Photopic Basis | Alpha / Gain Behavior | Semantic Role & State | Non-Color Dual-Coding (Shape + Audio) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--pp-void-transparent` | `#000000` | `0 cd/m²` (0 photons) | `0.00` | `State 0: CLEAR_PATH` background & foveal exclusion zone | Zero pixels, zero audio |
| `--pp-cue-caution` | `#FFB800` | `~585 nm` Amber (long-wavelength; spares S-cones & rods) | `0.85 × profileGain` | `State 1A: CAUTION` (`1.5s <= TTC < 2.5s`) | Single `30°` crescent arc (`0.45 cm` stroke) + single azimuth wood-tap (`440 Hz`) |
| `--pp-cue-urgent-core` | `#FF5252` | `~615 nm` High-luma Coral | `0.95 × profileGain` (pulsed `1.8 Hz`) | `State 1B: URGENT` (`TTC < 1.5s` or `d < 65 cm`) | Double concentric chevron arc (`1.8 Hz` sine) + rapid double-tap (`880 → 1046 Hz`) |
| `--pp-cue-urgent-rim` | `#00F0FF` | `~492 nm` Electric Cyan (high luminance contrast vs coral for RG-CVD) | `0.90 × profileGain` | Outer rim accent on `State 1B` urgent chevron & `State 2` | `0.15 cm` outer halo stroke on urgent chevron; distinct from single amber arc |
| `--pp-cue-acquired` | `#00F0FF` | `~492 nm` Electric Cyan | `0.90 × profileGain` (`1.0s` hold) | `State 2: HAZARD_ACQUIRED` 1:1 world-anchored wireframe | 3D world-space `1.5 cm` AABB edge contour; silent (arc dismissed in `0.15s`) |
| `--pp-sys-paused` | `#D9A05B` | `~582 nm` Muted Slate-Amber | `0.35 × profileGain` (steady, no pulse) | `State 3: TRACKING_PAUSED` SLAM/depth fault fail-safe | `12 o'clock` broken-ring pause glyph (`||` break) + descending chime (`330 → 220 Hz`, `5s` debounce) |
| `--pp-ui-pill-surface` | `#1A222B` | Low-luma Slate tint (Preview / SIK) | `0.65` (Preview) / `0.25` wireframe border (Waveguide) | SIK Control Pill (`F-07`) & Onboarding Disclaimer (`F-10`) | Distinct rounded capsule at `Z = 90 cm`, `-11.5°` pitch (never inside Horizon Ring) |
| `--pp-ui-pill-stroke` | `#8FA6B8` | Neutral Cool Grey-Cyan | `0.80 × profileGain` | Inactive SIK button border & calibration ring preview | `0.20 cm` crisp outline; switches to `#00F0FF` on hover/pinch |
| `--pp-ui-text-primary` | `#E8EEF2` | Soft Off-White (`92%` max luma, never `#FFFFFF`) | `0.95 × profileGain` | SIK labels & Clinical Disclaimer body text | Large high-contrast sans-serif (`>= 24 arcmin` cap height) |

### 3.2 Environment-Adaptive Luminance Caps (`LightingProfile` — `E-07`)

To prevent RP cone bleaching, photophobia headaches, and afterimage scotomas (**R-03**), `PeliPrismConfig.ts` enforces strict hardware/shader output ceilings via `LIGHTING_PROFILES`:

| Lighting Profile | Ambient Context | Hard Luminance Cap (`cd/m²`) | Shader Gain Multiplier (`profileGain`) | Scope | Switching Mechanism |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`NIGHT_DIM`** | Dusk, dimly lit corridor, cinema exit (`< 30 lux`) | **`<= 30 cd/m²`** | `0.35` | MVP (config) / v1 (auto ALS + voice) | Manual preset in `PeliPrismConfig` (MVP); Ambient Light Sensor auto-clamp with `3s` hysteresis (v1) |
| **`INDOOR`** *(Default)* | Home kitchen, clinic hallway, office (`30–1,000 lux`) | **`<= 120 cd/m²`** | `0.75` | **MVP Default** & v1 | Default boot profile in Lens Studio Preview & SPECS |
| **`OUTDOOR`** | Overcast/daylight sidewalk (`> 1,000 lux`) | **`<= 600 cd/m²`** | `1.00` | MVP (config) / v1 (auto ALS) | Never exceeds `600 cd/m²`; paired with tinted optical sun-clip recommendation for RP users |

### 3.3 Light / Dark Mode & Companion Surface Tokens (v1 Companion Clinic Portal Only)

During AR wear, there is only one optical mode: **Additive Dark-Void (`#000000` = transparent)** scaled by `LightingProfile`. For the optional **v1 Clinic Calibration Companion** (`API-05`–`API-08`, used by optometrists **P-03** on tablets/desktops):

| Surface Role | Dark Mode (Low-Vision Patient / Dim Clinic) | Light Mode (Bright Clinic Optometrist Desk) | Contrast Ratio (WCAG 2.2 AA `>= 4.5:1`) |
| :--- | :--- | :--- | :--- |
| Background | `#0B0F14` | `#F7F9FB` | — |
| Card Surface | `#151C24` | `#FFFFFF` | — |
| Primary Text | `#E8EEF2` | `#0F172A` | `16.2:1` (Dark) / `17.4:1` (Light) |
| Secondary Text | `#A9B8C6` | `#334155` | `9.4:1` (Dark) / `10.1:1` (Light) |
| Caution Accent | `#FFB800` (on `#0B0F14`) | `#9A6700` (on `#F7F9FB`) | `10.9:1` (Dark) / `5.1:1` (Light) |
| Urgent Accent | `#FF6B6B` (on `#0B0F14`) | `#C62828` (on `#F7F9FB`) | `6.7:1` (Dark) / `5.8:1` (Light) |

### 3.4 Brand & Repository Identity Tokens (Non-Runtime)

External brand surfaces (GitHub `README.md`, Devpost banners, app/Lens icons, video intro cards) use a strict 3-token monochrome-obsidian, brushed-platinum, and optical cerulean-sapphire palette plus one waveguide-safe onboarding white, completely decoupled from the runtime safety palette in §3.1. See [BRAND_LOGO_SPEC.md](./BRAND_LOGO_SPEC.md) for exact parametric SVG geometry and `16 px` legibility invariants.

| Token Name | Hex / Stop Range | Role | Contrast vs `#0B0F14` | Contrast vs `#F8FAFC` / `#FFFFFF` | WCAG 2.2 Constraint |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--pp-brand-obsidian` | `#0B0F14` (monolith `#292930 → #141418 → #070709`; light wings `#282A32 → #101115`) | Anodized superellipse squircle vessel, light-mode collector wings, light-mode wordmark & dark monochrome ink | `1.00:1` | `18.37:1` / `19.22:1` | Passes AA/AAA |
| `--pp-brand-paper` | `#F8FAFC` (platinum `#FFFFFF → #E4E4E9 → #9E9EA9`) | Dark-mode collector wings, dark-mode wordmark, light monochrome ink & light export canvas | `18.37:1` | `1.00:1` | Passes AA/AAA (external brand surface only; v1 Clinic Portal uses `#F7F9FB`) |
| `--pp-brand-cerulean` | `#4E94B2` (dark `#88C8E3 → #4B92B0 → #255A73`; light `#5BA3C2 → #387998 → #1F4E66`) | Centered optical aperture ring | `5.68:1` (`#4E94B2`) | `3.24:1` / `3.39:1` (`#4E94B2`); `4.61:1` / `4.82:1` (`#387998`) | Passes SC 1.4.11 (`>= 3.0:1`) on both dark and light surfaces; light-mode `#387998` midpoint passes AA (`>= 4.5:1`) on `#F8FAFC` / `#FFFFFF` |
| `--pp-brand-waveguide-white` | `#E8EEF2` | Optional stationary `CMP-07` onboarding card collector wings (`F-10`, paired with `#4E94B2` aperture) | `16.42:1` (`17.94:1` vs `#000000`) | — | Complies with §3.1 `#FFFFFF` waveguide prohibition |

---

## 4. Typography & Indic Script System

### 4.1 Zero-Text Mobility Rule (MVP)
During active walking (`States 0, 1A, 1B, 2, 3`), **zero text strings render inside the Horizon Ring**. Reading text at `75 cm/s` walking speed inside an `8°–12°` tunnel steals foveal attention and fails low-literacy or non-English patients. Text is strictly confined to:
1. **SIK Control Pill (`F-07`):** Ultra-terse 1–2 word labels (`Tunnel 10°`, `Mask OFF`) at `Z = 90 cm`, `-11.5°` pitch.
2. **Clinical Onboarding Disclaimer (`F-10`):** Stationary pre-walk acknowledgement card (`Z = 110 cm`) accompanied by spoken audio.
3. **v1 Stationary Scene Readout (`F-11`) & Clinic Companion:** Gated to `v_head < 10 cm/s` (standing still).

### 4.2 Font Stack (MVP + v1 Multilingual Indic Support)

| Context | Font Family | Exact Weight / Package | Script Coverage | Scope |
| :--- | :--- | :--- | :--- | :--- |
| **AR Waveguide UI (Latin)** | **Noto Sans** (fallback: Lens Studio system sans `Inter` / `Roboto`) | SemiBold (`600`) & Bold (`700`) — never Light/Thin (`<500` breaks up on waveguide pixels) | `en-IN`, `en-US`, numeric degrees (`8°`, `10°`, `12°`) | MVP & v1 |
| **AR Numeric / Telemetry Readout** | **Noto Sans** with tabular figures (`tnum`) | Bold (`700`) | Monospaced digits for `TTC`, `cm`, `°` | MVP & v1 |
| **Indic Onboarding & Companion (v1)** | **Noto Sans Devanagari**, **Noto Sans Tamil**, **Noto Sans Telugu**, **Noto Sans Bengali** (`v2.x` Google Fonts / SIL OFL) | Medium (`500`) & Bold (`700`) via HarfBuzz-shaped SDF atlases or pre-baked texture sprites | `hi-IN`, `mr-IN`, `ta-IN`, `te-IN`, `bn-IN` (see [LOCALIZATION.md](./LOCALIZATION.md)) | v1 |

### 4.3 Angular Type Scale (Measured at Target Viewing Plane)

Low-vision clinical guidelines (ISO 9241-303 / Bailey-Lovie critical print size) require spatial UI text to subtend **at least `0.40°` (`24 arcmin`)** for effortless reading at `20/40–20/80` acuity without squinting:

| Type Token | Physical Cap Height | Distance (`Z`) | Angular Subtense | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--pp-type-pill-value` | `1.35 cm` | `90 cm` | **`0.86°` (`51.6 arcmin`)** | `1.20×` | SIK button primary value (`10°`, `ON`, `OFF`) |
| `--pp-type-pill-label` | `0.85 cm` | `90 cm` | **`0.54°` (`32.5 arcmin`)** | `1.25×` | SIK button caption (`TUNNEL`, `MASK`) |
| `--pp-type-card-title` | `1.80 cm` | `110 cm` | **`0.94°` (`56.3 arcmin`)** | `1.30×` | Clinical Disclaimer header (`F-10`) |
| `--pp-type-card-body` | `1.10 cm` | `110 cm` | **`0.57°` (`34.4 arcmin`)** | `1.45×` *(Indic matra clearance)* | Clinical Disclaimer body & v1 stationary readout (`F-11`) |
| `--pp-type-badge-debug` | `0.65 cm` | `110 cm` | `0.34°` (`20.3 arcmin`) | `1.20×` | Preview-only LEAF/Telemetry debug HUD (hidden in patient mode) |

---

## 5. Spatial Geometry, Optical Ring Radii & Spacing Tokens

Every metric below is **locked** to `PROJECT_BRIEF.md` Section 4 and `Assets/Scripts/Core/PeliPrismConfig.ts`.

### 5.1 Horizon Ring Optical Radii (`Z_focal = 110 cm`)

Formula:
\[
R_{\text{bio}} = Z_{\text{focal}} \cdot \tan\!\left(\frac{D_{\text{tunnel}}}{2}\right), \qquad
\theta_{\text{ring}} = \frac{D_{\text{tunnel}}}{2} \cdot 0.832, \qquad
R_{\text{ring}} = Z_{\text{focal}} \cdot \tan(\theta_{\text{ring}})
\]

| Preset (`D_tunnel`) | Half-Angle (`r_tunnel`) | Biological Scotoma Rim (`R_bio`) | Inset Ring Angle (`θ_ring`) | **Canonical Ring Radius (`R_ring`)** | Fovea Clearance (`R_ring - 5.38 cm`) | Scope |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`8°` Tight RP** | `4.0°` | `7.69 cm` | `3.33°` | **`6.40 cm`** | `+1.02 cm` (`0.53°`) | **MVP** |
| **`10°` Default RP** | `5.0°` | `9.62 cm` | `4.16°` | **`8.00 cm`** | `+2.62 cm` (`1.36°`) | **MVP Default** |
| **`12°` Wide RP / POAG** | `6.0°` | `11.56 cm` | `4.99°` | **`9.61 cm`** | `+4.23 cm` (`2.19°`) | **MVP** |
| **`15°` Early POAG** | `7.5°` | `14.48 cm` | `6.24°` | **`12.03 cm`** | `+6.65 cm` (`3.44°`) | **v1** |

- **Fovea Exclusion Disk:** `FOVEA_EXCLUSION_DEG = 2.8°` → `R_fovea = 110 * tan(2.8°) = 5.38 cm` (`10.76 cm` central diameter). Even on the tightest `8°` preset, the inner edge of the `0.45 cm` crescent stroke sits at `6.40 - 0.225 = 6.175 cm` (`3.21°`), preserving a clean `0.41°` buffer outside the `2.8°` fovea!

### 5.2 Crescent Arc, Wireframe & SIK Ergonomic Spacing Tokens

| Spatial Token | Physical Dimension (`cm`) | Plane (`Z`) | Angular Subtense (`°` / `arcmin`) | Design Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `--pp-arc-sector-deg` | `~4.19 cm` arc length (on `10°` ring) | `110 cm` | **`30°` clock sector** (`~2.2°` tangential) | Unmistakable clock-face direction (`12` clock hours = `30°` per hour) without bleeding into adjacent hours |
| `--pp-arc-stroke-cm` | **`0.45 cm`** radial thickness | `110 cm` | **`0.23°` (`14 arcmin`)** | `1.4×` legal-blindness `20/200` MAR (`10 arcmin`); max 3 arcs occlude **`< 3.5%`** of working tunnel |
| `--pp-arc-urgent-gap-cm` | `0.35 cm` radial gap between inner/outer chevron | `110 cm` | `0.18°` (`11 arcmin`) | Keeps double chevron resolvable as two distinct bars at `20/100` acuity |
| `--pp-contour-stroke-cm` | **`1.50 cm`** world-space edge wireframe | `60–350 cm` (world-locked) | `1.43°` at `60 cm` → `0.25°` at `350 cm` | Rigid 1:1 stereoscopic depth anchor during `State 2` (`1.0s` lock) |
| `--pp-paused-glyph-size-cm` | `1.80 cm × 1.80 cm` at `12 o'clock` on `R_ring` | `110 cm` | `0.94° × 0.94°` | Immediately visible at top of working tunnel without invading central `2.8°` fovea |
| `--pp-sik-pill-size` | **`22.0 cm × 6.0 cm`** | **`90 cm`**, **`-11.5°` pitch** (`Y_local = -18.3 cm`) | `13.9° × 3.8°` (`-9.6°` to `-13.4°` vertical) | `4.6°` below `10°` tunnel rim and `2.6°` above `-16°` FOV bottom edge (zero clipping!) |
| `--pp-sik-btn-size` | **`5.5 cm × 5.5 cm`** per `PinchButton` | `90 cm` | **`3.5° × 3.5°`** | Exceeds `>= 3.0°` low-vision & motor-tremor ergonomic pinch target rule (**P-02**) |
| `--pp-sik-btn-gap` | `2.0 cm` horizontal gap between buttons | `90 cm` | `1.27°` | Prevents accidental dual-activation during tremor or walking pinch |
| `--pp-sik-pill-pad` | `1.5 cm` outer horizontal padding (`1.5 + 5.5 + 2.0 + 5.5 + 1.5 = 16.0 cm` core + `3.0 cm` end-cap grab handles = `22.0 cm`) | `90 cm` | `0.95°` | Clean capsule proportion matching Snap SIK UI Kit metrics |

---

## 6. Component & Iconographic Inventory

### 6.1 Spatial Components (MVP vs v1)

| Component ID | Component Name | Owning Module | Scope | Description |
| :--- | :--- | :--- | :--- | :--- |
| `CMP-01` | **Horizon Ring Crescent Arc** (`MAX_VISIBLE_ARCS = 3`) | `HorizonRingRenderer.ts` (`API-03`) | MVP | Procedural 16-segment curved mesh arc placed at `(R_ring * sin(φ), R_ring * cos(φ), -110 cm)`; single stroke for `CAUTION`, double concentric chevron + `#00F0FF` outer rim for `URGENT`. |
| `CMP-02` | **1:1 World-Anchored Edge Contour** (pool of `4`) | `HorizonRingRenderer.ts` (`API-03`) | MVP | 12-edge procedural wireframe bounding box in `#00F0FF` (`1.5 cm` stroke) locked to real obstacle AABB coordinates (`E-04`) for `1.0s` upon gaze acquisition (`F-03`). |
| `CMP-03` | **`12 o'clock` Tracking-Paused Glyph** | `HorizonRingRenderer.ts` (`API-03`) | MVP | Broken-ring pause emblem in `#D9A05B` (`35%` alpha) anchored at `0°` (`12 o'clock`) on `R_ring` whenever `trackingValid === false` or depth stream stalls (`F-04`). |
| `CMP-04` | **Single-Hand SIK Control Pill** | `SikControlPillAdapter.ts` (`F-07`) | MVP | Head-lazy-followed or body-stabilized `22 × 6 cm` capsule at `Z = 90 cm`, `-11.5°` pitch hosting two `5.5 × 5.5 cm` SIK `PinchButton`s (`TunnelSizeButton`, `TunnelMaskButton`). |
| `CMP-05` | **Simulated Tunnel Mask Stand-In** | `TunnelMaskOverlay.ts` (`F-06`) | MVP (Preview Only) | Soft-feathered (`0.5°` edge penumbra) dark vignette occluding `θ_ecc > r_tunnel` so sighted evaluators (**P-04**) experience RP tunnel blindness in Lens Studio Preview. |
| `CMP-06` | **Calibration Confirmation Ring** | `HorizonRingRenderer.ts` (`API-03`) | MVP | Ephemeral `1.5s` dashed outline at `R_ring` (`#8FA6B8`, `40%` alpha) shown *only* when user cycles `Tunnel [10°/12°/8°]`, then fades to `0.0` so `State 0` stays `0` pixels. |
| `CMP-07` | **Clinical Onboarding Disclaimer Card** | `ClinicalDisclaimerCard.ts` (`F-10`) | MVP (Minimal) / v1 (Full i18n) | Stationary `Z = 110 cm` supplemental-aid safety notice with spoken voiceover and single large `6.0 cm` `I Understand` pinch button. |
| `CMP-08` | **Stationary Scene Readout Banner** | `VoiceReadoutBanner.ts` (`F-11`) | v1 | High-contrast 2-line caption strip (`Z = 110 cm`, `-7.5°` pitch) showing spoken `/specs-asr` + Gemini Live (`M-02`) sign readout when `v_head < 10 cm/s`. |

### 6.2 Vector Iconography Rules (Zero Emoji, Geometric Only)

- **Stroke Weight:** `0.25 cm` minimum at `Z = 90–110 cm` (`>= 8.5 arcmin`) with rounded line caps (`stroke-linecap: round`).
- **Standard Glyphs (4 total in MVP):**
  1. **Caution Crescent:** Single smooth `30°` circular arc (no arrowhead clutter).
  2. **Urgent Double Chevron:** Twin concentric `30°` arcs with a subtle inward-pointing apex notch (`0.6 cm` peak) + `#00F0FF` outer rim — unmistakably distinct from Caution even in greyscale.
  3. **Tracking Paused (`12h`):** Open `240°` broken circle with centered twin vertical pause bars (`||`) — universally legible without language.
  4. **SIK Button Icons:** Concentric target ring (for `Tunnel [10°/12°/8°]`) and aperture shutter (for `Mask [ON/OFF]`).

---

## 7. Motion, Timing & Seizure-Safety Rules

Every animation curve is governed by neuro-ophthalmic safety (WCAG 2.2 SC 2.3.1, ITU-R BT.1702, and RP photophobia mitigation **R-03 / R-06**):

```mermaid
stateDiagram-v2
    [*] --> Hidden: opacity = 0.0 (State 0 CLEAR_PATH)
    Hidden --> CautionVisible: 100ms easeOutCubic fade-in (TTC < 2.5s)
    CautionVisible --> UrgentPulsing: 100ms transition (TTC < 1.5s or d < 65cm)
    UrgentPulsing --> UrgentPulsing: 1.8 Hz smooth sine (opacity 0.55 <-> 1.00)
    CautionVisible --> AcquiredDismiss: 150ms linear fade-out (θ_ecc <= r_tunnel)
    UrgentPulsing --> AcquiredDismiss: 150ms linear fade-out (θ_ecc <= r_tunnel)
    AcquiredDismiss --> ContourHold: 1:1 Cyan Wireframe 1000ms steady hold
    ContourHold --> Hidden: 150ms fade-out + Latch ack
    Hidden --> TrackingPaused: 100ms fade-in to 35% alpha (SLAM fault)
    CautionVisible --> TrackingPaused: 100ms crossfade (SLAM fault)
    UrgentPulsing --> TrackingPaused: 100ms crossfade (SLAM fault)
    TrackingPaused --> Hidden: 150ms fade-out (trackingValid restored)
```

| Motion Parameter | Exact Value | Hard Safety Ceiling | Clinical Rationale |
| :--- | :--- | :--- | :--- |
| **Cue Fade-In Ramp** | **`100 ms`** (`easeOutCubic`) | Min `>= 80 ms` (zero 1-frame pop) | Prevents dark-adapted RP pupil-constriction startle and photophobic flash (**R-03**). |
| **Gaze-Acquired Arc Dismiss** | **`150 ms`** (`linear`) | Max `<= 200 ms` | Clears inner cue the instant wearer glances at the real object so real-world depth is unobstructed (`F-03`). |
| **1:1 Cyan Wireframe Hold** | **`1000 ms`** steady + `150 ms` fade | `0` jitter (world-locked) | Gives sufficient fixation dwell for low-vision depth verification without lingering clutter. |
| **Urgent Pulse Frequency** | **`1.8 Hz`** (`555.6 ms` period) smooth sine wave | **Hard cap `<= 2.0 Hz`** | Strictly below WCAG 2.2 SC 2.3.1 (`3 Hz`) and ITU-R BT.1702 photosensitive seizure thresholds (**R-06**). Modulates opacity `0.55 ↔ 1.00` (never hard `0 ↔ 1` strobe). |
| **Calibration Ring Preview** | **`1500 ms`** hold + `200 ms` fade | Auto-dismisses | Confirms new `8°/10°/12°` diameter then restores `0`-pixel `State 0`. |
| **Motion-to-Photon Budget** | `< 16.7 ms` (`60 FPS` native; `Core/` `< 0.20 ms`) | `< 20 ms` | Prevents vestibulo-ocular mismatch and visually induced motion sickness (VIMS, **R-06**). |
| **Reduced Motion Preference** | Supported (`v1` toggle) | Replaces `1.8 Hz` sine with steady `1.00` alpha double-chevron | Respects users with vestibular migraine or extreme flicker sensitivity while preserving shape/audio dual-coding. |

---

## 8. Audio-Visual Coupling Tokens (`F-05`)

Sound is treated as a first-class design token paired 1:1 with visual states (never decorative):

| Audio Token | Asset / Waveform | Frequency / Pitch | Duration | Spatialization & Throttle | Visual Counterpart |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--pp-sfx-caution` | `/build-sfx` soft marimba / wood-tap | `440 Hz` fundamental, `15 ms` soft attack | `90 ms` | Azimuth HRTF pan (`sin(θ_az)`), `450 ms` min cooldown | `State 1A` `#FFB800` single crescent |
| `--pp-sfx-urgent` | `/build-sfx` crisp ascending double-tap | `880 Hz → 1046 Hz` (`+3 semitones`, `120 ms` gap) | `220 ms` | Azimuth HRTF pan, `450 ms` min cooldown | `State 1B` `#FF5252+#00F0FF` double chevron (`1.8 Hz`) |
| `--pp-sfx-paused` | `/build-sfx` warm descending dyad | `330 Hz → 220 Hz` (`-7 semitones`) | `300 ms` | Center-panned (`0.0`), **`5000 ms` debounce** | `State 3` `#D9A05B` `12 o'clock` broken-ring glyph |
| `--pp-sfx-sik-click` | Subtle tactile click | `660 Hz` muted click | `40 ms` | Center-panned | SIK `PinchButton` press confirmation (`F-07`) |

---

## 9. Clinical Voice, Tone & Microcopy Rules

Because PeliPrism AR sits in the clinical assistive domain (**ADR-0006**), copy (spoken prompts, SIK labels, onboarding disclaimer, and v1 voice responses) obeys four strict rules:

1. **Calm, Grounded, Never Alarmist:** Use objective, non-patronizing mobility language (*"Tracking paused. Rely on your cane."*, not *"DANGER! SYSTEM CRASHED!"*).
2. **Short Phrasing for Working-Memory Relief:** Maximum **6 words per spoken prompt** during walking or calibration; maximum **2 words per SIK button label**.
3. **Zero Diagnostic or Replacement Claims:** Never say *"protects you from all obstacles"*, *"replaces your white cane"*, or *"measures your visual field"*. Always frame as a **supplemental peripheral orientation aid**.
4. **Action-First Structure:** Put the physical action or status first, technical reason second (*"Tunnel set to 10 degrees"*, *"Tracking paused — slow down"*).

### Canonical Microcopy Table (MVP & v1)

| Surface | Context | Approved Copy (`en-US` / `en-IN`) | Anti-Pattern (Forbidden) |
| :--- | :--- | :--- | :--- |
| SIK Button 1 (`F-07`) | Tunnel size cycle | `Tunnel 10°` / `Tunnel 12°` / `Tunnel 8°` | `Field of View Calibration Mode` |
| SIK Button 2 (`F-07`) | Judge demo mask | `Mask OFF` / `Mask ON` | `Simulate Retinitis Pigmentosa Blindness` |
| Disclaimer Card (`F-10`) | Pre-walk safety boundary | `Supplemental peripheral aid only. Always use your white cane, guide dog, or human guide. Does not detect drop-offs, stairs, or clear glass.` | `By clicking accept you waive all liability for collisions.` |
| Spoken Audio (`State 3`) | SLAM/Depth dropout (v1 voice / MVP chime) | `Tracking paused. Use primary cane.` *(MVP: descending chime `330→220 Hz`)* | `Error 503: WorldQuery tracking matrix NaN.` |
| Spoken Audio (`F-11`, v1) | Stationary sign query | `Ahead, 2 meters: Exit, Stairs Down.` | `I think there might be a sign that says exit!` |
