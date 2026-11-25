# PeliPrism AR — Localization & Multilingual Audio Specification
> Project: PeliPrism AR · Owner: Senior Low-Vision Psychophysics Specialist & Spatial UX Designer · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Design System](./DESIGN_SYSTEM.md) · [UI Spec](./UI_SPEC.md) · [Accessibility](./ACCESSIBILITY.md) · [Models](../04-ai/MODELS.md) · [Integrations](../03-engineering/INTEGRATIONS.md)

---

## 1. Localization Philosophy: Language-Zero Mobility + Audio-First Indic Onboarding

PeliPrism AR splits its user experience into **two strict localization tiers** so safety-critical navigation works universally on Day 1 regardless of native language:

1. **Tier 1 — Language-Zero Spatial Mobility Core (MVP & v1, `M-01`):**
   - During active walking (`States 0, 1A, 1B, 2, 3`), **zero words render inside the `8°–12°` Horizon Ring**.
   - Clock-face geometry (`30°` crescents at `R_ring = 6.40 / 8.00 / 9.61 cm`, `Z = 110 cm`), dual-coded silhouettes (single crescent vs double chevron vs `12h` broken-ring pause glyph), and non-verbal directional HRTF audio motifs (`440 Hz` wood-tap, `880→1046 Hz` urgent double-tap, `330→220 Hz` descending chime) are **100% culturally and linguistically universal**—zero translation needed and zero cloud latency.
2. **Tier 2 — Spoken Voice Prompts, Onboarding Disclaimer & Optional Scene Readout (`F-07`, `F-10`, `F-11`):**
   - **MVP (Hackathon Prototype):** `en-US` / `en-IN` ultra-terse labels on the `Z = 90 cm`, `-11.5°` SIK Control Pill (`Tunnel 10°`, `Mask OFF`) and the stationary Clinical Onboarding Disclaimer (`F-10`). All string keys are routed through a lightweight typed `LocaleStrings` dictionary (`Assets/Scripts/Core/LocaleStrings.ts`) so zero UI strings are hard-coded inside renderers.
   - **v1 (Production Clinical Rollout):** Full **audio-first multilingual support** across **6 priority languages** (English + 5 high-burden Indian languages) powered by **Snap `/specs-asr` (`M-03`)**, **Bhashini ULCA API**, and **AI4Bharat IndicTrans2**, paired with **Noto Sans Indic** typography.

---

## 2. Priority Languages & Epidemiological Rationale

India hosts **450,000+ patients** with Retinitis Pigmentosa and advanced Glaucoma—with disproportionately high RP prevalence in South India (up to `1 in 930` in rural Tamil Nadu/Andhra Pradesh due to historical consanguinity, per LVPEI & Aravind Eye Care studies) alongside major urban vision-rehab hubs in Maharashtra, West Bengal, and North India:

| Priority | Language & BCP-47 Locale | Script | Target Persona / Clinical Hub | Scope | Rationale |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **P0** | **English (`en-IN` / `en-US`)** | Latin | **P-04** (Devpost Judges), **P-03** (Optometrists), urban RP/POAG globally | **MVP** (`en-US`/`en-IN`) & v1 | Hackathon submission language, global clinical baseline, Indian optometry clinic standard. |
| **P1** | **Hindi (`hi-IN`)** | Devanagari | North & Central India patients (`AIIMS RP Centre, Delhi`, `Sankara`) | **v1 (Phase 1)** | Largest single spoken language in India (`>520M` speakers); mandatory for **GIGW 3.0** bilingual compliance. |
| **P1** | **Marathi (`mr-IN`)** | Devanagari | **P-01** (Ananya Kulkarni, Pune) & Maharashtra clinics (`HV Desai Eye Hospital`) | **v1 (Phase 1)** | Primary regional language of Maharashtra; shares Devanagari shaping pipeline with `hi-IN`. |
| **P1** | **Tamil (`ta-IN`)** | Tamil | **P-02** (Rameshwar Iyer, Chennai) & `Aravind Eye Care` / `Sankara Nethralaya` | **v1 (Phase 1)** | Highest documented rural RP prevalence cohort in India (`~1:930`); core Aravind pilot region. |
| **P2** | **Telugu (`te-IN`)** | Telugu | **P-03** (Dr. Meera Subramanian, Hyderabad) & `L.V. Prasad Eye Institute (LVPEI)` | **v1 (Phase 1)** | Home region of LVPEI, India's premier low-vision rehabilitation institute & WHO collaborating center. |
| **P2** | **Bengali (`bn-IN`)** | Bengali-Assamese | Eastern India clinics (`Susrut Eye Foundation, Kolkata`) | **v1 (Phase 2)** | Second-most spoken Indian language (`~100M+` speakers); expands eastern India tertiary coverage. |

*(v2 Global Expansion: Spanish `es-ES`/`es-MX`, Kannada `kn-IN`, Gujarati `gu-IN`, Malayalam `ml-IN`, Mandarin `zh-CN`.)*

---

## 3. i18n Framework & Audio-First Architecture (MVP vs v1)

### 3.1 MVP Architecture (Zero External Runtime Dependency)
- **Storage:** Static typed TypeScript catalog (`Assets/Scripts/Core/LocaleStrings.ts`) keyed by semantic IDs (e.g., `sik.tunnel_label`, `onboarding.disclaimer_body`).
- **Format:** Flat JSON/TS maps with ICU-compatible named placeholders (`"Tunnel {deg}°"`). Zero `eval`, zero runtime network fetch (`0 ms` cold start, `0` heap allocs during `step()`).

### 3.2 v1 Architecture: Audio-First Voice Pipeline (`/specs-asr` + Bhashini + IndicTrans2)

```mermaid
flowchart LR
    User["Low-Vision Patient\n(en-IN / hi / mr / ta / te / bn)"]
    subgraph OnDevice["On-Device Snap SPECS 27 (Works 100% Offline)"]
        Core["M-01 PeliPrismEngine\n(Language-Zero Visual + Spatial Chimes)"]
        AudioBank["Pre-Bundled Spoken Prompts\n(Bhashini TTS / Clinical Studio WAVs\nfor Onboarding, Calibration & State 3)"]
        ASR["M-03 Snap /specs-asr\n(Voice Triggers: 'Tunnel 12', 'Read ahead')"]
    end

    subgraph CloudV1["Optional v1 Stationary Pipeline (v_head < 10 cm/s ONLY)"]
        Gemini["M-02 Gemini Live via Snap RSG\n(Sign / Door Label Extraction)"]
        Bhashini["Bhashini ULCA Pipeline\n(IndicTrans2 MT + Indic TTS)\nhttps://bhashini.gov.in/ulca"]
    end

    User -->|"Walking (always)"| Core
    Core -->|"State 3 / Calibration"| AudioBank
    User -->|"Standing still (v < 10 cm/s)"| ASR
    ASR -->|"Local Command"| AudioBank
    ASR -->|"'Read ahead' (v1 opt-in)"| Gemini
    Gemini -->|"Structured English Sign Text"| Bhashini
    Bhashini -->|"Localized Audio Stream (hi/mr/ta/te/bn)"| User
```

- **Strict Offline Safety Boundary (`ADR-0001`):**
  1. **Real-time collision avoidance (`M-01`)** NEVER calls Bhashini, IndicTrans2, or Gemini Live.
  2. **All safety-critical spoken prompts** (Clinical Onboarding Disclaimer `F-10`, Tunnel preset announcements *"Tunnel set to 10 degrees"*, and `State 3` *"Tracking paused. Use primary cane."*) are **pre-synthesized offline** using **Bhashini ULCA TTS (`ai4bharat/indic-tts-coqui-*`)** + native clinical voice review and bundled as lightweight compressed `.ogg`/`.wav` assets inside the Lens package (`< 1.8 MB` for all 6 languages combined).
  3. **Dynamic translation (`Bhashini ULCA` / `AI4Bharat IndicTrans2`, MIT License, `https://github.com/AI4Bharat/IndicTrans2`):** Invoked **only in v1** when a stationary wearer (`v_head < 10 cm/s`) triggers `F-11` (`"Read ahead"`) to translate an English/regional signboard into the wearer's preferred Indic audio stream (`~₹0.02–₹0.05/query` via Bhashini / self-hosted GCP `asia-south1` Mumbai GPU endpoint).
  4. **Voice Recognition (`M-03`, Snap `/specs-asr`):** Supports `40+` languages natively (including `en-IN`, `hi-IN`, `mr-IN`, `ta-IN`, `te-IN`, `bn-IN`) for hands-free preset switching (`"Tunnel twelve"`, `"Night mode"`, `"I understand"`), always paired with the deterministic `5.5 cm` SIK pinch fallback.

---

## 4. Translation Workflow & Clinical Safety QA (v1)

Because mistranslating a clinical safety boundary (e.g., softening *"Does NOT detect stairs"* into *"May miss stairs"*) is an **ISO 14971 safety hazard (R-02 / R-09)**, all safety strings follow a **4-stage clinical localization gate**:

1. **Source Extraction & String Freeze:** Export canonical `en-IN` ICU JSON from `LocaleStrings.ts` (`i18next` / `FormatJS` compatible in v1 Companion Portal). Lock immutable safety-glossary terms (`white cane`, `drop-off`, `tracking paused`, `supplemental aid`).
2. **Draft Translation (IndicTrans2 + Human Native Linguist):** Generate baseline drafts with **AI4Bharat IndicTrans2 (`indictrans2-en-indic-1B`)**, then edit by native medical/accessibility linguists for **spoken conversational clarity** (avoiding overly Sanskritized/archaic *shuddh* terms that low-literacy patients struggle to understand).
3. **Blind Back-Translation & Ophthalmologist Sign-Off:** An independent bilingual reviewer (partnering with **P-03** optometry staff at LVPEI / Aravind) translates each Indic string back to English; any drift in safety meaning blocks release.
4. **Audio & Spatial Fit Verification:** Verify every spoken clip duration (`<= 3.5s` for operational prompts; `<= 14s` for full onboarding disclaimer) and verify visual text fits within `CMP-04` / `CMP-07` bounds with `>= 20%` expansion headroom (Tamil and Telugu words routinely expand `25%–35%` horizontally vs English!).

### Sample Canonical Clinical Microcopy Across Priority Languages (v1 Reference)

| Key | `en-IN` / `en-US` | `hi-IN` (Hindi) | `mr-IN` (Marathi) | `ta-IN` (Tamil) |
| :--- | :--- | :--- | :--- | :--- |
| `state3.spoken` | `"Tracking paused. Use primary cane."` | `"ट्रैकिंग रुकी है। अपनी छड़ी का उपयोग करें।"` | `"ट्रॅकिंग थांबले आहे. तुमची काठी वापरा."` | `"கண்காணிப்பு நிறுத்தப்பட்டது. உங்கள் ஊன்றுகோலைப் பயன்படுத்துங்கள்."` |
| `sik.tunnel_set` | `"Tunnel set to 10 degrees."` | `"टनल 10 डिग्री पर सेट है।"` | `"टनेल 10 अंशांवर सेट केले आहे."` | `"பார்வை வட்டம் 10 டிகிரியில் அமைக்கப்பட்டது."` |
| `onboarding.cane_rule` | `"Always use your white cane or guide."` | `"हमेशा अपनी सफेद छड़ी या गाइड का उपयोग करें।"` | `"नेहमी तुमची पांढरी काठी किंवा मार्गदर्शक वापरा."` | `"எப்போதும் உங்கள் வெள்ளை ஊன்றுகோல் அல்லது வழிகாட்டியைப் பயன்படுத்துங்கள்."` |

---

## 5. Indic Script & Waveguide Font Rendering Engineering

Indic scripts (**Devanagari, Tamil, Telugu, Bengali**) are abugidas with complex **conjunct ligatures (*samyuktakshar*)**, **reordering vowel signs (*matras*)**, and **above/below diacritics** that break catastrophically if fed naively into basic AR bitmap-font renderers:

| Technical Pitfall | Impact on Low-Vision Waveguide UI | Engineering Mitigation (MVP & v1) |
| :--- | :--- | :--- |
| **Broken HarfBuzz Shaping in Raw Lens Studio Text** | Vowel signs detach (e.g., `कि` renders as `क + ि`), rendering clinical disclaimers unreadable. | **MVP:** Keep AR mobility cues `100%` language-free and SIK buttons numeric (`10°`, `12°`, `8°`). **v1:** Pre-render static localized onboarding cards (`CMP-07`) via **HarfBuzz + Pango** into crisp `2×` RGBA SDF/alpha texture atlases using **Noto Sans** (`v2.x`, SIL OFL), and use browser native HarfBuzz shaping in the v1 Clinic Companion Web App. |
| **Vertical Clipping of Upper/Lower *Matras*** | Top *shirorekha* (Devanagari/Bengali) or subjoined Telugu/Tamil strokes clip on tight line heights (`1.1×`). | Enforce **`line-height >= 1.45×`** (`--pp-type-card-body` in `DESIGN_SYSTEM.md`) and `0.6 cm` top/bottom internal padding on `CMP-07` and `CMP-08`. |
| **Thin Stroke Breakup on Waveguides** | Hairline curves in Tamil/Telugu (`< 400` weight) shimmer or vanish on additive optical combiners. | Lock Indic fonts to **`Noto Sans Devanagari` / `Tamil` / `Telugu` / `Bengali` Medium (`500`) & Bold (`700`)** at `>= 0.57°` (`34.4 arcmin`) cap height. |
| **30%–35% String Expansion (Tamil / Telugu)** | Button text overflows `5.5 × 5.5 cm` SIK `PinchButton`s. | Keep SIK buttons **iconic + numeric** (`(O) 10°`, `[o] ON/OFF`) with spoken localized confirmation on pinch rather than cramming long words onto `5.5 cm` colliders. |

---

## 6. Units, Numbers, Dates & Currency Formatting

All numeric formatting in TypeScript uses standard ECMAScript `Intl.NumberFormat` and `Intl.DateTimeFormat`—never hand-rolled regexes—while keeping **internal physics strictly metric (`cm`, `cm/s`, `s`, `°`)** across `Assets/Scripts/Core/`:

| Dimension | India Clinical Default (`en-IN`, `hi-IN`, `mr-IN`, `ta-IN`, `te-IN`, `bn-IN`) | US / Global Option (`en-US`) | Rule & Example |
| :--- | :--- | :--- | :--- |
| **Internal Physics Engine (`Core/`)** | Always metric (`cm`, `cm/s`, `°`) | Always metric (`cm`, `cm/s`, `°`) | `Z_focal = 110 cm`, `R_ring = 8.00 cm`, `PROXIMITY_FLOOR_CM = 65` — **never converted internally** to prevent unit-mismatch crashes. |
| **Spoken Distance Prompts (v1 `F-11`)** | **Metric (`meters` / `cm`)** — e.g., `"2 meters ahead"`, `"65 centimeters"` | **User-selectable Imperial (`feet` / `inches`)** — e.g., `"6 feet ahead"`, `"2 feet"` | Converted strictly at the presentation/TTS boundary (`1 m = 3.28084 ft`). |
| **Angles & Visual Field Presets** | Degrees (`8°`, `10°`, `12°`, `15°`) | Degrees (`8°`, `10°`, `12°`, `15°`) | Universal clinical perimetry standard (Humphrey/Goldmann). |
| **Numerals** | Western Arabic digits (`0–9`) on AR HUD for high-speed tabular legibility; localized spoken number words in TTS | Western Arabic digits (`0–9`) | `Intl.NumberFormat('en-IN')` (Indian lakh/crore grouping: `4,50,000` patients). |
| **Currency (Companion / Pricing / Docs)** | **Indian Rupee (`₹`)** with Indian grouping (`₹3,50,000`, `₹0/month`) via `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })` | **US Dollar (`$`)** (`$3,500`, `$0/month`) via `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` | Dual-display `₹` and `$` in global/India clinical pricing & procurement views. |
| **Date & Time (Consent `E-10` & Clinic Logs)** | `DD/MM/YYYY`, `24-hour` or `AM/PM` IST (`Asia/Kolkata`, `UTC+05:30`) | `MM/DD/YYYY`, local device timezone | Stored canonically as **ISO-8601 UTC (`2026-11-25T16:00:00Z`)** in `E-10` & `API-07`; formatted via `Intl.DateTimeFormat` at UI layer. |
