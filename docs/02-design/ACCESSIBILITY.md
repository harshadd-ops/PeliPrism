# PeliPrism AR — Clinical & Digital Accessibility Specification
> Project: PeliPrism AR · Owner: Senior Low-Vision Psychophysics Specialist & Spatial UX Designer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Design System](./DESIGN_SYSTEM.md) · [UI Spec](./UI_SPEC.md) · [Localization](./LOCALIZATION.md) · [Medical Device](../06-security-compliance/MEDICAL_DEVICE.md) · [Compliance](../06-security-compliance/COMPLIANCE.md)

---

## 1. Accessibility Mission & Clinical Population Profile

Accessibility is not an afterthought for PeliPrism AR—it is the **entire clinical reason the product exists**. Our primary users live with severe visual-field constriction paired with secondary ocular and motor comorbidities:

- **Retinitis Pigmentosa (`P-01`, Ananya Kulkarni, 34, Pune):** Concentric `6°–12°` visual tunnel, intact `20/20–20/40` foveal acuity, severe **nyctalopia** (night blindness), prolonged dark-adaptation recovery (`> 20 min`), and **photophobia / cone bleaching** from bright short-wavelength glare (**R-03**).
- **Advanced Primary Open-Angle Glaucoma (`P-02`, Rameshwar Iyer, 67, Chennai):** Asymmetric `10°–15°` tunnel + paracentral scotomas, **reduced contrast sensitivity** (Pelli-Robson `log CS < 1.2`), **acquired tritanopia** (blue-yellow color confusion), and **age-related essential hand tremor**.
- **Comorbid Low-Acuity & Low-Literacy Users (India & Global):** Patients down to **`20/200` (6/60) legal-blindness central acuity** or non-English / low-literacy rural patients who cannot read floating HUD text while walking.

Accordingly, PeliPrism AR enforces **four interlocking accessibility layers**:
1. **Neuro-Ophthalmic & Low-Vision Psychophysics** (stroke MAR, luminance caps, foveal preservation, seizure safety).
2. **W3C WCAG 2.2 Level AA** (adapted for Spatial AR waveguides + strictly enforced on v1 Clinic Companion Web/Tablet UI).
3. **Motor-Tremor & Audio-First Low-Literacy Interaction** (`3.5°` pinch targets, zero-text walking cues, directional HRTF audio).
4. **India Regulatory & Statutory Alignment** (**RPwD Act 2016**, **GIGW 3.0**, **BIS IS 17802**, and **IEC 62366-1** usability engineering).

---

## 2. Low-Vision Psychophysics & Visual Acuity Mathematics

### 2.1 `20/200` Contrast Sensitivity & Stroke-Width Derivation (`0.45 cm = 14 arcmin`)

Standard Snellen visual acuity defines Minimum Angle of Resolution (MAR) as:
- `20/20` (6/6): `1.0 arcmin` stroke width
- `20/40` (6/12): `2.0 arcmin` stroke width
- `20/100` (6/30): `5.0 arcmin` stroke width
- **`20/200` (6/60, legal blindness threshold): `10.0 arcmin` stroke width**

On the Snap `SPECS 27` Horizon Ring at **`Z_focal = 110 cm`**, our canonical crescent radial stroke thickness is **`0.45 cm`**:

\[
\theta_{\text{stroke}} = \arctan\!\left(\frac{0.45\text{ cm}}{110\text{ cm}}\right) = 0.2344^{\circ} = \mathbf{14.06\text{ arcmin}} \approx \mathbf{14\text{ arcmin}}
\]

- **Safety Margin:** `14 arcmin` provides **`1.4×` the `20/200` legal-blindness MAR** and **`7.0×` a `20/40` patient's MAR**, compensating for the natural `~2.5×` visual-acuity roll-off at `3.33°–4.99°` perimacular eccentricity (`R_ring = 6.40 / 8.00 / 9.61 cm`) as well as glaucomatous contrast-sensitivity loss.
- **Working-Tunnel Occlusion Budget (`< 3.5%`):** Each `30°` crescent on the `10°` default ring (`R_ring = 8.00 cm`) spans `~4.19 cm` (`~2.2°` tangential) × `0.45 cm` radial = `1.885 cm²`, occupying only **`0.65%`** of the `10°` biological tunnel disk (`π × 9.62² = 290.7 cm²`). Even at maximum `MAX_VISIBLE_ARCS = 3`, total occlusion is **`1.95%`** on `10°` (`2.43%` on `8°`) — strictly under `< 3.5%`, while `FOVEA_EXCLUSION_DEG = 2.8°` (`R >= 5.38 cm`) guarantees `0.0%` central foveal obstruction (**R-04**).

### 2.2 RP Photophobia & Cone-Bleaching Mitigation (`R-03`)

In Retinitis Pigmentosa, degenerate rod photoreceptors and vulnerable cones suffer severe **glare disability** and prolonged **bleaching scotomas** when hit by unattenuated short-wavelength (`450 nm` blue) or full-white (`#FFFFFF`) additive light:

| Mitigation Control | Quantitative Enforcement | Scope | Verification Method |
| :--- | :--- | :--- | :--- |
| **Environment Luminance Caps (`LightingProfile`)** | **Night/Dim `<= 30 cd/m²`** (`gain 0.35`), **Indoor `<= 120 cd/m²`** (`gain 0.75`), **Outdoor `<= 600 cd/m²`** (`gain 1.00`) | MVP (preset) / v1 (ALS auto-clamp) | Shader gain clamp in `PeliPrismConfig.ts` + Vitest bounds check |
| **Zero `#FFFFFF` Fills** | Maximum UI text luminance capped at `#E8EEF2` (`92%`), mobility cues use narrow-band strokes on `#000000` (`0` photons) | MVP & v1 | Design token audit in `DESIGN_SYSTEM.md` |
| **Long-Wavelength Primary Cue** | Caution uses **`#FFB800` (`~585 nm` Amber)**, minimizing blue-light scattering (`λ⁻⁴` Rayleigh) and rod rhodopsin bleaching | MVP & v1 | Locked hex token in `PeliPrismConfig.ts` |
| **Zero 1-Frame Pop (`100 ms` Ramp)** | Every visual cue fades in over **`100 ms` cubic ease-out** (`easeOutCubic`) | MVP & v1 | `HorizonRingRenderer.ts` interpolation test |
| **Sattvic Zero-Pixel Baseline** | `>85%` of walking time in `State 0 (CLEAR_PATH)` renders **`0` photons** (`ringOpacity = 0.0`) | MVP & v1 | LEAF Scenario 1 (`ringOpacity === 0`) |

### 2.3 Photosensitive Seizure Safety — WCAG 2.2 SC 2.3.1 & ITU-R BT.1702 (`R-06`)

- **Standard:** WCAG 2.2 SC 2.3.1 (*Three Flashes or Below Threshold*) prohibits content flashing `> 3 Hz`; ITU-R BT.1702 & Harding FPA warn against high-contrast luminance/red transitions `>= 3 Hz`.
- **PeliPrism Enforcement:**
  - `State 1A (CAUTION)`, `State 2 (HAZARD_ACQUIRED)`, and `State 3 (TRACKING_PAUSED)` are **strictly non-flashing (`0 Hz`)**.
  - `State 1B (URGENT)` uses a **smooth sinusoidal opacity modulation (`0.55 ↔ 1.00`, never hard `0 ↔ 1` strobe)** locked to **`1.8 Hz`** (`555.6 ms` period) with a compile-time/unit-tested **hard safety ceiling of `<= 2.0 Hz`** (`MAX_PULSE_HZ = 2.0` in `PeliPrismConfig.ts`).
  - **Reduced Motion Mode (v1):** Replaces `1.8 Hz` sine modulation with steady `1.00` alpha double-chevron geometry while retaining full stereo audio double-tap urgency.

### 2.4 Acquired Tritanopia (POAG) & Red-Green CVD Dual-Coding

Glaucoma disproportionately damages short-wavelength (S-cone) ganglion cells, causing **acquired tritanopia** (blue-yellow defect), while `~8%` of males have congenital protanopia/deuteranopia. PeliPrism AR **never conveys safety state by hue alone**:

| State | Waveguide Color | Relative Luminance Contrast | Distinct Silhouette Geometry (Works in 100% Greyscale) | Distinct Audio Signature (`F-05`) |
| :--- | :--- | :--- | :--- | :--- |
| **`State 0` Clear** | `#000000` (transparent) | `0` photons | Nothing drawn (`0` pixels) | Silence |
| **`State 1A` Caution** | `#FFB800` Amber | High luma (`L* ≈ 78`) | **Single** `30°` smooth crescent arc (`0.45 cm`) | Single `440 Hz` wood-tap (azimuth HRTF) |
| **`State 1B` Urgent** | `#FF5252` Coral + `#00F0FF` Cyan rim | High dual-channel edge contrast (`L* 58` core + `L* 86` rim — separable under protanopia, deuteranopia & tritanopia) | **Double concentric chevron** (`0.35 cm` radial gap + inward apex notch) + `1.8 Hz` sine pulse | Rapid double-tap `880 → 1046 Hz` (azimuth HRTF) |
| **`State 2` Acquired** | `#00F0FF` Electric Cyan | Very high luma (`L* ≈ 86`) | **3D world-anchored 12-edge bounding box** (`1.5 cm` stroke, `1.0s` hold) | Silent (gaze-confirmed) |
| **`State 3` Paused** | `#D9A05B` Slate-Amber (`35%`) | Low-glare muted contrast | **`12 o'clock` broken circle with twin pause bars (`||`)** | Descending dyad `330 → 220 Hz` (`5s` debounce) |

---

## 3. Motor-Tremor Ergonomics & Low-Literacy Audio-First Patterns

### 3.1 Motor-Tremor Pinch Targets (`5.5 cm = 3.5°` at `Z = 90 cm`, `F-07`)

Elderly glaucoma patients (**P-02**) frequently exhibit `4–8 Hz` physiological or essential hand tremor and reduced stereopsis when reaching for mid-air AR controls.
- **Target Size:** Both SIK `PinchButton` colliders (`Tunnel [10°/12°/8°]` and `Mask [ON/OFF]`) measure **`5.5 cm × 5.5 cm`** at **`Z = 90 cm`**, subtending **`3.5° × 3.5°`** (`2 * atan(2.75 / 90) = 3.50°`), exceeding Apple/Snap/ISO spatial ergonomics minimums (`>= 3.0°`) and WCAG 2.2 SC 2.5.8 (*Target Size Minimum `24×24 CSS px`*) by `> 3×`.
- **Placement & Clearance:** Centered on a `22 cm × 6 cm` pill at **`-11.5°` pitch** (`Y_local = -18.3 cm`), sitting `4.6°` below the `10°` Horizon Ring (preventing accidental hand occlusion of mobility cues) and `2.6°` above the `-16°` vertical FOV bottom edge.
- **Anti-Tremor Debounce & Separation:** A **`2.0 cm` (`1.27°`) dead-zone gap** separates the two buttons, paired with a **`350 ms` post-pinch debounce** and tactile `660 Hz` audio click so involuntary tremor cannot double-toggle tunnel presets.
- **Voice Alternative (v1):** Every SIK pill action has a hands-free `/specs-asr` (`M-03`) voice equivalent (*"Set tunnel 12 degrees"*, *"Night mode"*), while every voice feature retains a deterministic SIK pinch fallback for noisy streets or speech disabilities.

### 3.2 Low-Literacy & Zero-Text Mobility Patterns

Over `35%` of visually impaired adults in rural/semi-urban India have limited English literacy. PeliPrism AR requires **zero reading during mobility**:
- **Universal Clock-Face Mental Model:** Every peripheral cue projects directly onto the wearer's intuitive clock-face azimuth (`10 o'clock`, `3 o'clock`, `5 o'clock`)—requiring zero language decoding.
- **Directional HRTF Audio-First Cueing (`F-05`):** Left/right azimuth panning + distinct pitch contours (`440 Hz` single tap vs `880→1046 Hz` urgent double-tap vs `330→220 Hz` descending pause chime) communicate threat direction and urgency instantaneously even if the wearer momentarily blinks.
- **Spoken Onboarding & Localized Audio (v1):** The Clinical Onboarding Disclaimer (`F-10`) automatically reads aloud in the wearer's selected Indian or global language (`LOCALIZATION.md`), paired with a single `6.0 cm` `I Understand` pinch button and spoken `"I understand"` confirmation.

---

## 4. WCAG 2.2 Level AA Compliance Checklist (AR Runtime + v1 Companion Portal)

| WCAG 2.2 Criterion | Level | Applies To | PeliPrism AR Implementation & Pass Criteria | Status (MVP / v1) |
| :--- | :--- | :--- | :--- | :--- |
| **1.1.1 Non-text Content** | A | AR & Web | Every visual state (`1A`, `1B`, `3`) has an equivalent non-visual directional audio cue (`F-05`); v1 Web Portal icons carry `aria-label` text. | **Pass (MVP)** / Full ARIA (v1) |
| **1.3.1 Info and Relationships** | A | Web (v1) | Semantic HTML5 landmarks (`<main>`, `<nav>`, `<fieldset>`), programmatic label associations for clinic calibration sliders (`API-06`). | Planned v1 |
| **1.4.1 Use of Color** | A | AR & Web | Triple-coded states: hue + geometry (single crescent vs double chevron vs broken ring) + distinct audio motif. | **Pass (MVP)** |
| **1.4.3 Contrast (Minimum)** | AA | AR & Web | AR waveguide strokes use high-luma tokens (`>= 7:1` against dim background); v1 Clinic Companion achieves `>= 9.4:1` body contrast (Dark & Light). | **Pass (MVP)** / Full (v1) |
| **1.4.4 Resize Text** | AA | AR & Web | AR pill text (`0.54°–0.86°`) exceeds `24 arcmin` low-vision floor; v1 Clinic Companion supports `200%` browser zoom & `rem` fluid typography without horizontal scroll. | **Pass (MVP)** / Full (v1) |
| **1.4.11 Non-text Contrast** | AA | AR & Web | SIK button borders (`#8FA6B8` / `#00F0FF` on `#1A222B`) and urgent `#FF5252/#00F0FF` dual-stroke exceed `3:1` graphical contrast. | **Pass (MVP)** |
| **2.1.1 Keyboard** | A | Web (v1) | Full `Tab` / `Arrow` / `Enter` / `Escape` keyboard navigation + visible `3px #00F0FF` focus rings in v1 Clinic Companion. | Planned v1 |
| **2.2.1 Timing Adjustable** | A | AR & Web | `F-10` Onboarding Disclaimer has no auto-expiry timeout (unless wearer starts walking `> 25 cm/s`, which safely engages mobility radar). | **Pass (MVP)** |
| **2.3.1 Three Flashes or Below** | A | AR & Web | **Hard ceiling `<= 2.0 Hz`** (`1.8 Hz` smooth sine pulse on `State 1B`; `0 Hz` everywhere else). Verified in Vitest (`tests/core/`). | **Pass (MVP)** |
| **2.3.3 Animation from Interactions** | AAA *(Target)* | AR & Web | v1 Reduced Motion setting disables `1.8 Hz` pulse (steady double-chevron) and respects OS `prefers-reduced-motion`. | v1 Target |
| **2.5.1 Pointer Gestures** | A | AR & Web | Single-hand pinch only (zero multi-finger twist/drag gestures required). | **Pass (MVP)** |
| **2.5.8 Target Size (Minimum)** | AA | AR & Web | AR SIK buttons `5.5 × 5.5 cm` (`3.5°`); v1 Web touch targets `>= 48 × 48 CSS px` (exceeding `24 × 24 px` AA minimum). | **Pass (MVP)** / Full (v1) |
| **3.3.1 Error Identification** | A | AR & Web | SLAM/depth fault immediately surfaces `State 3 (TRACKING_PAUSED)` visual + descending chime (`F-04`). | **Pass (MVP)** |
| **4.1.2 Name, Role, Value** | A | Web (v1) | Native buttons/inputs + `aria-live="polite"` status announcements tested with **NVDA (Windows)**, **VoiceOver (iOS/macOS)**, and **TalkBack (Android)**. | Planned v1 |

---

## 5. Screen Reader & Assistive Technology Compatibility

- **MVP (Snap `SPECS 27` Standalone):** Native audio-first feedback via `IAudioCueSink` (`API-04`) operates completely independently of visual reading—making PeliPrism usable alongside a **primary white cane or guide dog** without occupying either hand.
- **v1 (Clinic Companion Portal & Patient Mobile Companion):**
  - Audited against **TalkBack (Android 14+)**, **VoiceOver (iOS 18+ / macOS)**, and **NVDA 2025+ (Windows)**.
  - All clinical calibration readouts (`8°`, `10°`, `12°`, `15°`, `Night/Indoor/Outdoor`) expose `aria-valuetext` (e.g., *"Tunnel diameter 10 degrees, inner ring radius 8.0 centimeters"*).
  - **Hearing-Aid & Bone-Conduction Compatibility:** SPECS 27 open-ear temple speakers sit clear of in-ear hearing aids; v1 exposes a **Mono/Left-Right Ear Balance slider** for patients with unilateral hearing loss so spatial audio panning can shift safely to the better ear.

---

## 6. India Statutory Alignment: RPwD Act 2016, GIGW 3.0 & BIS IS 17802

To qualify for Indian tertiary eye-hospital deployments (**LVPEI Hyderabad**, **Aravind Eye Care Madurai**, **Sankara Nethralaya Chennai**), CSR grants, and government GeM procurement in v1, PeliPrism AR aligns directly with India's statutory accessibility framework:

| Indian Standard / Statute | Key Legal Mandate | PeliPrism AR Alignment (MVP vs v1) | Owner & Target |
| :--- | :--- | :--- | :--- |
| **Rights of Persons with Disabilities (RPwD) Act, 2016** *(Sections 40, 42, 43 — Accessibility of ICT & Assistive Devices)* | Mandatory accessibility of electronic products, information, and assistive technology for persons with **Low Vision** & **Blindness** (Schedule Clause 1(b)). | **MVP:** Directly serves RPwD Clause 1(b) low-vision cohort (`8°–12°` tunnel, `20/200` stroke math, zero-text walking). **v1:** Full multilingual Indian voice onboarding (`hi/mr/ta/te/bn`) & BIS certification path. | Clinical & Accessibility Lead (MVP + Q2 2027 v1) |
| **GIGW 3.0 (Guidelines for Indian Government Websites & Apps, NIC/MeitY 2023)** | Mandatory WCAG 2.1/2.2 AA compliance, **bilingual English + Hindi / regional language** support, clean keyboard/screen-reader flow, and clear privacy/consent notice. | **MVP:** English clinical disclaimer + zero-PII design. **v1:** GIGW 3.0 audit certificate via STQC-empaneled auditor for Clinic Companion Portal (`en-IN` + `hi-IN` + regional languages). | Frontend & Compliance Lead (Q3 2027) |
| **BIS IS 17802 (Parts 1 & 2): Accessibility for ICT Products and Services** *(India national equivalent of EN 301 549)* | Hardware + software ICT accessibility requirements for closed functionality, visual output without vision/with limited vision, and operable controls with limited manipulation. | **MVP:** Compliant stroke MAR (`14 arcmin`), `<= 2.0 Hz` flicker cap, `3.5°` pinch controls, audio-first dual-coding. **v1:** Formal IS 17802 conformity declaration dossier prior to hospital pilots. | Clinical & QA Lead (Q3 2027) |
| **IEC 62366-1:2015+A1:2020 (Medical Device Usability Engineering)** | Summative formative usability validation with representative impaired users (`>= 15` per user group: RP, POAG, Optometrists) targeting use-error hazards (`State 3` recognition, gaze dismissal). | **MVP:** Deterministic LEAF scenarios `1–6` validate core optical/fail-safe invariants. **v1:** IRB-approved formative/summative clinical human-factors study at LVPEI / Aravind. | Clinical Lead (**P-03** partner, Q4 2027) |
