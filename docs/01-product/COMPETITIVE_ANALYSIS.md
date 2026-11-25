# PeliPrism AR — Competitive Analysis & Strategic Moat
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [Personas](./PERSONAS.md) · [Roadmap](./ROADMAP.md) · [Business Model](../07-business/BUSINESS_MODEL.md)

---

## 1. Competitive Landscape Table (Global, India & Round 1 Hackathon)

`PeliPrism AR` competes across four distinct categories: **(1) Optical Field-Expansion Prisms**, **(2) Dedicated Electronic Low-Vision Headsets**, **(3) Assistive AI Wearables & Smartphone Apps**, and **(4) Snap SPECS Round 1 Accessibility Lenses (`0 / 216` overlap)**.

| Competitor | Category & Backing | Core Features | Price (USD & ₹) | Weight / Form Factor | Fatal Clinical & UX Weaknesses for RP/POAG Tunnel Vision |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Prof. Eli Peli Optical Fresnel Prisms** *(Harvard Schepens / Chadwick Optical)* | Passive Optical Prism Segments (Clinical Standard) | High-power (`40–57Δ`) stick-on Fresnel prism segments shifting peripheral images across the carrier lens. | `$250–$600` (`₹4,000–₹45,000` in India clinics) | Lightweight (`~35 g` on Rx frames) | **Persistent diplopia (double vision)** & confusion; optical distortion degrades contrast; **cannot filter harmless parallel walls** or compute closing `TTC`. |
| **eSight Go** *(Gentex Corp., acquired eSight 2024; `>$70M` prior funding)* | Dedicated Medical Electronic Headset (FDA Class I/II low-vision aid) | High-speed camera + dual OLED screens offering `24×` zoom, contrast modes, and Autofocus for central vision loss (AMD). | **`$4,950–$5,950`** (`₹4.1–₹5.0 Lakh`) | Heavy visor (`~170–400 g` w/ battery & neck pack) | **Opaque video pass-through destroys natural `20/20` see-through central acuity**; motion-to-photon latency causes VIMS while walking; extreme cost & social stigma (`> 45%` abandonment). |
| **IrisVision Inspire** *(IrisVision Global, `$15M+` VC/NIH grants)* | Dedicated Electronic Low-Vision Headset | Bioptic/VR-derived video magnification, bubble view, RP low-light camera mode, Alexa voice control. | **`$3,500–$3,950`** (`₹2.9–₹3.3 Lakh`) | Bulky wrap-around visor (`> 350 g`) | Designed primarily for **stationary macular degeneration reading**, not active corridor ambulation; blocks natural peripheral/central see-through light; unaffordable in India. |
| **OrCam MyEye 3 Pro** *(OrCam Technologies, `$130M+` raised)* | Clip-On Audio Camera Reader | Clips magnetically to glasses; reads printed text, barcodes, faces, and banknotes aloud via finger pointing. | **`$4,250–$4,500`** (`₹3.5–₹3.8 Lakh`) | `22.5 g` temple clip (audio-only, zero display) | **Zero spatial/depth obstacle detection** (`TTC`), zero visual azimuth cues, audio-only narration is too slow for sudden `10 o'clock` cabinet doors or `65 cm/s` rolling carts. |
| **Microsoft Seeing AI** *(Microsoft — Free iOS/Android)* | Smartphone Vision Narration App | Camera-based text reading, scene descriptions, currency/color ID, light detector via cloud + on-device ML. | **Free (`₹0`)** (requires smartphone) | Handheld phone (`~200 g`) | **Occupies a hand** (clashes with white cane), pulls gaze downward away from head-height hazards, `2–4 s` audio narration latency (`150–300 cm` walked before alert finishes). |
| **Be My Eyes / Be My AI** *(Be My Eyes, `$25M+` raised)* | Smartphone Live Volunteer + Multimodal LLM App | Connects blind users to sighted volunteers or GPT-4o visual Q&A over live phone camera video. | **Free (`₹0`)** | Handheld phone (`~200 g`) | Cloud network dependency (fails in basements/metros), `3–6 s` round-trip latency, **probabilistic LLM hallucination risk**, uploads live bystander video to cloud. |
| **Round 1 SPECS Lenses: `Footlight` (#1), `Open Door` (#42), `CurbClear` (#106)** *(Learn AR with SPECS Oct 2026)* | Consumer AR Waveguide Hackathon Entries | `Footlight`: floor laser lines for Parkinson's gait freezing; `Open Door` & `CurbClear`: static doorway width overlays for wheelchair users. | Open-source Hackathon Prototypes | `SPECS 27` (`132 g`, `51°` waveguide) | Solve **gait freezing** and **wheelchair clearance**, NOT visual-field scotoma compression (`θ_ecc -> θ_ring`), Minkowski swept-AABB `TTC`, photophobia luminance caps, or gaze-acquired static latches. **`0 / 216` Round 1 overlap.** |
| **`PeliPrism AR` (Ours)** | **Deterministic Software Optical Field-Expander on Consumer Waveguides** | **100% see-through `20/20` central preservation**, `Z = 110 cm` inset horizon ring (`6.40/8.00/9.61 cm`, `RING_INSET_RATIO = 0.832`), Minkowski swept-AABB `TTC` + `65 cm` floor, `CLEAR_PATH = 0` px, `TRACKING_PAUSED` fail-safe, HRTF stereo cues, zero cloud PHI. | **MVP: `₹0` Open Prototype**<br>**v1: `$19/mo` (`₹499–₹1,200/mo`)** on consumer `SPECS 27` (`~$400` / ADIP & VA subsidized) | **`132 g` normal-looking see-through AR glasses** | **Honest MVP Scope Limits:** Supplemental to white cane only; downward stairs/curbs & clear glass deferred to `F-12` (v1/v2); physical waveguide contrast awaits `SPECS 27` hardware photometry. |

---

## 2. Competitive Positioning Map

```mermaid
quadrantChart
    title Assistive Low-Vision Mobility Positioning (See-Through Preservation vs. Real-Time Collision Speed)
    x-axis "Opaque / Handheld (Blocks Central Vision or Hands)" --> "100% See-Through & Hands-Free (Preserves 20/20 Center)"
    y-axis "Slow / Static Narration (>1s Latency or No TTC)" --> "Sub-20ms Deterministic Closing-TTC Collision Avoidance"
    quadrant-1 "Uncontested Winner Zone"
    quadrant-2 "Fast Hardware / High Clutter or Cost"
    quadrant-3 "Stationary Reading & Cloud Q&A"
    quadrant-4 "Passive Optical / Single-Use Spatial"
    "eSight Go ($5.9k)": [0.22, 0.38]
    "IrisVision ($3.5k)": [0.18, 0.28]
    "OrCam MyEye ($4.5k)": [0.68, 0.25]
    "Seeing AI (Phone)": [0.15, 0.20]
    "Be My Eyes (Phone)": [0.12, 0.14]
    "Optical Peli Prisms": [0.76, 0.52]
    "Round 1 Footlight/OpenDoor": [0.80, 0.45]
    "PeliPrism AR (SPECS 27)": [0.94, 0.92]
```

---

## 3. Our Defensible Moat (Peter Thiel 4-Pillar Framework)

1. **10× Proprietary Optical & Kinematic Restraint (Not Generic AI Wrapping):**
   - Almost every rival team builds a cloud VLM wrapper (*"send camera frame to GPT/Gemini and narrate"*). `PeliPrism AR` is engineered around **sub-`0.20 ms` pure deterministic geometry (`M-01`)**: `RING_INSET_RATIO = 0.832` scotoma margin, `FOVEA_EXCLUSION_DEG = 2.8°` keep-out floor, Minkowski parallel-wall suppression, `65 cm` zero-velocity lean-in floor, dynamic vs. static `GazeAckLatch`, `<= 1.8 Hz` seizure cap, and `State 3: TRACKING_PAUSED` fail-safe honesty.
   - This clinical discipline solves the **#1 reason patients abandon AR aids** (foveal clutter + cry-wolf wall alarms + photophobia), creating an authentic `10×` wear-time leap (`>= 3.0 h/day` vs. `< 30 min` for naive HUDs).
2. **10× Cost-Structure Disruption (Software on Consumer Eyewear vs. `$5,000` Medical Hardware):**
   - `eSight` (Gentex) and `IrisVision` are structurally trapped in a **`$3,500–$5,950` custom BOM + opaque-display business model** built for AMD magnification. Cannibalizing their `$5,000` hardware margin with a `$19/month` software license on 132g `SPECS 27` destroys their existing P&L (classic Innovator's Dilemma).
3. **Clinical Evidence & Regulatory Moat (v1/v2):**
   - First-mover IRB mobility-course evidence with **LVPEI**, **Aravind Eye Care System**, and **Harvard Schepens**, paired with **US FDA `21 CFR 886.5540`/`886.5900` Q-Sub clearance**, **India CDSCO MDR 2017 Class A/B MDSW**, **IEC 62304 Class B DHF**, and **ISO 14971:2019** risk files, creates a 12–18 month regulatory barrier against casual hackathon clones.
4. **Distribution & Ecosystem Lock-In (India + US Wedge):**
   - Integrating prescription waveguide fitting with **LVPEI / Aravind**, **Lenskart's 2,000+ clinics**, **India's ADIP scheme**, and **US VA Blind Rehabilitation Centers** embeds `PeliPrism AR` directly inside clinical prescribing workflows—where consumer smartphone apps have zero reimbursement path.

---

## 4. Why Incumbents Cannot Copy Fast

| Incumbent Archetype | Why They Won't / Can't Copy `PeliPrism AR` Quickly |
| :--- | :--- |
| **Dedicated Medical Headsets (`eSight`, `IrisVision`, `OrCam`)** | Built on heavy opaque camera-OLED pipelines or audio-only clips optimized for **central AMD magnification/OCR**. Re-architecting for see-through additive waveguides and `0`-pixel kinematic suppression requires throwing away their hardware BOM and undercutting their `$4,500+` ASP by `90%`. |
| **Big Tech AI Apps (`Microsoft Seeing AI`, `Be My Eyes`, `Meta Ray-Ban AI`)** | Tethered to **cloud multimodal LLMs** (`2–5 s` latency, hallucination risk, bystander video upload) and non-display or phone-held form factors. Shipping a regulated medical-adjacent deterministic mobility aid (`FDA 21 CFR 886` / `ISO 14971` fail-safe liability) is outside their consumer-AI risk appetite. |
| **Generic XR / Hackathon Startups** | Default to "more UI = better demo" (LiDAR meshes, floating dashboards, LLM voice chat). Without ophthalmology domain grounding (scotoma inset `0.832`, RP `<= 30 cd/m²` photophobia caps, tritanopia dual-coding, `TRACKING_PAUSED` single-fault safety), naive clones fail clinical review and cause immediate patient abandonment. |
