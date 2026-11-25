# PeliPrism AR — Clinical & Evaluator Personas
> Project: PeliPrism AR · Owner: Senior Ophthalmologist + Principal Product Manager · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [User Journeys](./USER_JOURNEYS.md) · [User Stories](./USER_STORIES.md) · [Accessibility](../02-design/ACCESSIBILITY.md) · [Competitive Analysis](./COMPETITIVE_ANALYSIS.md)

---

## 1. Persona Overview & Grounding Summary

Every design constant in `PeliPrism AR`—from the `RING_INSET_RATIO = 0.832` scotoma margin and `#FFB800` photophobia-safe amber to the `5.5 cm` (`3.5°`) SIK pinch colliders and `Simulated 10° Tunnel Mask`—is anchored directly to four evidence-backed personas spanning **patients (`P-01`, `P-02`)**, **low-vision clinicians (`P-03`)**, and **sighted hackathon evaluators (`P-04`)**.

| Persona ID | Name | Role / Archetype | Primary Scope | Key Optical / Ergonomic Constraint |
| :---: | :--- | :--- | :---: | :--- |
| **P-01** | **Ananya Kulkarni (34, Pune)** | UX Researcher with **Retinitis Pigmentosa (RP)** | Primary Patient (MVP Demo + v1 Pilot) | `10°` concentric tunnel (`R_ring = 8.00 cm`), `20/25` central acuity, severe nyctalopia & photophobia (`<= 30 cd/m²` dim) |
| **P-02** | **Rameshwar Iyer (67, Chennai)** | Retired Banker with **Advanced POAG (Glaucoma)** | Secondary Patient (v1 Pilot + Elder Scale) | `12°` asymmetric tunnel (`R_ring = 9.61 cm`), acquired tritanopia, mild tremor (`5.5 cm` / `3.5°` pinch buttons) |
| **P-03** | **Dr. Meera Subramanian (42, Hyderabad)** | **Low-Vision Optometrist** (LVPEI / Vision Rehab) | Clinical Prescriber & IRB Partner (v1/v2) | Reproducible `8°/10°/12°` calibration, ISO 14971 fail-safe (`TRACKING_PAUSED`), zero PHI leakage |
| **P-04** | **Joe Holmes & Darlyze Calixte** | **Devpost Learn SPECS Judges** (Sighted Evaluators) | Hackathon Evaluators (MVP) | No physical `SPECS 27` in judging; need `Simulated 10° Tunnel Mask` + `< 3:00` Preview demo + `6/6` LEAF proof |

---

## 2. `P-01` — Ananya Kulkarni (Primary Patient · Retinitis Pigmentosa)

### Demographics & Clinical Profile
- **Age / Location:** 34 · Kothrud, Pune, Maharashtra, India
- **Occupation:** Senior UX Researcher at a SaaS product company (hybrid commute via Pune Metro + Uber Auto)
- **Ophthalmic Diagnosis:** Autosomal-recessive **Retinitis Pigmentosa (RP)**, diagnosed at age 19; Goldmann visual field constricted to **`10°` concentric diameter** (`r_tunnel = 5.0°`); central visual acuity **`20/25` OU** (reads Figma boards and phone screens crisply dead-ahead).
- **Associated Symptoms:** Severe **nyctalopia** (night blindness in dim corridors/parking garages) and **cone photophobia** (bright white/blue flashes bleach her remaining photoreceptors for 15–30 seconds).
- **Device & Connectivity:** iPhone 15 (VoiceOver occasionally for long reads), MacBook Pro, folding Ambutech graphite white cane; 5G/Wi-Fi at work, frequent dead zones in basement garages & metro tunnels (**demands 100% offline mobility operation**).
- **Languages:** English (work), Marathi (home), Hindi (commute).

### Day-in-the-Life Snapshot
- **08:15 AM:** Makes filter coffee in her Pune apartment kitchen. Leaves an upper spice-cabinet door slightly ajar (`Y = 158 cm`); while stepping back with a hot mug, her folding cane isn't even unfolded indoors—she strikes her left temple hard on the door corner.
- **09:30 AM:** Walks through Pune Metro station with white cane in right hand, laptop tote on left shoulder. Her cane detects stairs and floor tiles reliably, but she gets clipped on the shoulder by a fast-moving luggage trolley entering at `24°` right (`3 o'clock`).
- **01:00 PM:** Walks into a dimly lit office pantry; bright white AR notifications or phone screens instantly wash out her dark-adapted vision.
- **06:45 PM:** Refuses to wear a borrowed `$4,500` (`₹3.8 Lakh`) `eSight` headset during a team dinner because the bulky visor draws stares and blurs her crisp `20/25` view of friends' faces.

### Core Pains, Goals & Current Workarounds
- **Pains:** Repeated forehead/temple bruises from overhead cabinets and tree branches; anxiety in unfamiliar corridors; public stigma of medical headsets; eye strain from bright screens.
- **Goals:** Walk independently indoors and during commutes with **hands free**, preserve **100% natural `20/25` central vision**, and receive subtle warnings *only* when a collision is truly imminent.
- **Current Workarounds:** Sweeps her free left hand awkwardly at forehead height ("upper protective technique" from O&M training); relies on colleagues in unfamiliar restaurants; avoids evening social outings.

### Grounded Research Quotes (Clinical Literature Synthesis)
> *"People think I'm faking blindness because I can read a tiny price tag straight ahead—ten seconds later I walk headfirst into an open cabinet door two inches above my eyes."* — Composite patient testimony grounded in Foundation Fighting Blindness & Prof. Eli Peli RP mobility studies (`[S36]`).
> *"If a wearable flashes at every hallway wall or blocks the tiny window of sight I have left, it goes back in the drawer on day one."* — Qualitative RP low-vision aid abandonment finding (Schepens Vision Multiplexing trials `[S36]`).

### Abandonment Triggers ("What Would Make Ananya Stop Using `PeliPrism AR`")
1. **Foveal Occlusion or Bright White Glare:** Any pixel entering her central `2.8°` fovea or emitting uncapped `#FFFFFF` light in a dim hallway (`> 30 cd/m²` triggers photophobic bleaching).
2. **Cry-Wolf Parallel-Wall Alarms:** Buzzing or flashing continuously while walking safely down a normal `220 cm` office hallway.
3. **Silent Failure:** Walking into an obstacle because tracking quietly died while showing a blank screen—why `State 3: TRACKING_PAUSED` is non-negotiable.
4. **Social Stigma / Bulk:** Headgear heavier than normal eyewear (`> 150 g`) or obvious outward-facing flashing LEDs.

---

## 3. `P-02` — Rameshwar Iyer (Secondary Patient · Advanced Glaucoma / POAG)

### Demographics & Clinical Profile
- **Age / Location:** 67 · Mylapore, Chennai, Tamil Nadu, India
- **Occupation:** Retired Public-Sector Bank Branch Manager (active in neighborhood temple trust & morning walks)
- **Ophthalmic Diagnosis:** **Advanced Primary Open-Angle Glaucoma (POAG)** (`12°` asymmetric residual tunnel + inferior-nasal paracentral scotoma; `20/30` central acuity with progressive lenses).
- **Associated Conditions:** **Acquired tritanopia** (blue-yellow contrast loss common in late glaucoma), mild **essential hand tremor** (makes `< 2 cm` air-tap targets frustrating), and mild age-related high-frequency presbycusis (hears `440–1050 Hz` cleanly; misses `> 4 kHz` chirps).
- **Device & Connectivity:** Mid-range Android smartphone (large font + WhatsApp voice notes), traditional wooden walking stick / white cane outdoors; unreliable mobile data inside concrete apartments and temple corridors.
- **Languages:** Tamil (primary), English (fluent reading/formal).

### Day-in-the-Life Snapshot
- **06:15 AM:** Morning walk around Mylapore tank; avoids crowded stretches because cyclists and handcarts enter from his blind `20°–35°` temporal field before he hears them.
- **11:00 AM:** Navigates narrow `78 cm` wooden doorways and low wooden stools (`Y = 32 cm`) in his traditional Chennai home; a fall at age 67 carries severe hip-fracture morbidity.
- **04:30 PM:** Visits grandchildren; wants to adjust his glasses' tunnel setting with one forgiving hand pinch without pulling out a phone or asking his son to configure a nested app menu.

### Core Pains, Goals & Current Workarounds
- **Pains:** Fear of hip-fracture falls over shin-high stools (`stool_01`) and doorway jamb clips; inability to distinguish subtle blue/green UI badges (tritanopia); startle-induced balance loss from loud sudden alarms.
- **Goals:** Calm, non-startling spatial cues that combine **shape (single crescent vs. double chevron)**, **colorblind-safe contrast (`#FFB800` / `#FF5252 + #00F0FF`)**, and **mid-frequency stereo audio (`440 Hz` / `880–1046 Hz`)**; effortless one-hand `5.5 cm` controls.
- **Current Workarounds:** Walks ultra-slowly (`< 50 cm/s`) scanning the floor continuously (which worsens neck pain and misses head-height hazards); relies on his wife to escort him to bank/clinic appointments.

### Grounded Research Quotes (Clinical Literature Synthesis)
> *"After I tripped over my grandson's small stool in my own living room, I stopped walking without holding the wall. A fall at my age means six months in bed."* — Synthesized from LVPEI & Aravind Eye Care geriatric glaucoma mobility interviews (Ramulu et al., *Ophthalmology*, visual field loss & fall risk).
> *"I cannot pinch tiny floating buttons in mid-air when my fingers shake slightly, and if an alarm screams in my ear, the fright itself nearly knocks me off balance."* — Geriatric XR accessibility & IEC 62366 usability finding.

### Abandonment Triggers ("What Would Make Rameshwar Stop Using `PeliPrism AR`")
1. **Startling Alarms:** Loud sirens or sudden `> 2 Hz` strobing that trigger an involuntary startle reflex while stepping through a doorway.
2. **Color-Only Coding:** Relying solely on red/green or blue/yellow hue shifts without distinct geometry (single arc vs. double chevron) and distinct audio cadences.
3. **Fiddly Gesture Menus:** Tiny `< 3 cm` pinch buttons, two-hand gestures (impossible while holding a cane), or multi-level settings dialogs.
4. **High Cost:** Any out-of-pocket software/hardware bundle exceeding **`₹15,000–₹40,000`** (or unsubsidized `$5,000` imports).

---

## 4. `P-03` — Dr. Meera Subramanian (Clinical Evaluator · Low-Vision Optometrist)

### Demographics & Professional Profile
- **Age / Location:** 42 · Banjara Hills, Hyderabad, Telangana, India
- **Occupation:** Senior Consultant Optometrist & Head of Vision Rehabilitation, **L V Prasad Eye Institute (LVPEI)**-style tertiary low-vision clinic (`40+` RP/Glaucoma patients/week).
- **Clinical Workflow:** Performs Goldmann/Humphrey visual-field perimetry, fits optical Peli prisms (`40–57Δ` Fresnel segments), conducts indoor obstacle-course O&M assessments, and advises patients on ADIP / NGO assistive device subsidies.
- **Device & Connectivity:** Clinic Windows/macOS workstation, hospital EHR (ABDM-aligned in India), Lens Studio / companion calibration dashboard (`v1` `API-05`..`API-08`).
- **Languages:** English, Telugu, Tamil, Hindi.

### Day-in-the-Life Snapshot
- **09:30 AM:** Fits a 34-year-old RP patient with stick-on Fresnel Peli prisms; spends 40 minutes explaining why she will experience double vision and why static hallway walls will look "ghosted."
- **11:15 AM:** Rejects a startup's AI glasses pitch because the demo streams patient camera video to an uncertified cloud LLM (violating **DPDP Act 2023** & hospital IEC ethics) and claims it "replaces a white cane."
- **03:00 PM:** Runs an IRB-approved indoor mobility course counting obstacle contacts per 100 meters; wishes she had a deterministic, zero-PHI, repeatable AR field-expander calibrated to `8° / 10° / 12°` visual fields.

### Core Pains, Goals & Current Workarounds
- **Pains:** High abandonment of optical Fresnel prisms (diplopia) and `$5,000` `eSight`/`IrisVision` headsets (cost + weight); irresponsible AI startups making illegal medical claims (`21 CFR 886` / CDSCO violations) and leaking patient video.
- **Goals:** Prescribe an affordable, lightweight (`132 g`) see-through field expander backed by peer-reviewed Schepens Vision Multiplexing geometry (`RING_INSET_RATIO = 0.832`, `FOVEA_EXCLUSION_DEG = 2.8°`), explicit `TRACKING_PAUSED` fail-safety, and transparent **supplemental-aid** labeling.
- **Current Workarounds:** Manual stick-on Fresnel prisms (`~₹4,000`), O&M cane training, and high-contrast yellow tape on home doorways.

### Grounded Research Quotes
> *"Give me deterministic math that respects the central 3-degree fovea, fails visibly when sensors drop out, and never uploads a patient's living room to a cloud server—then I can put it in an IRB pilot tomorrow."* — Clinical ophthalmology & ISO 14971 safety-review principle (`[S36]`).

### Abandonment Triggers ("What Would Make Dr. Meera Refuse to Prescribe or Pilot `PeliPrism AR`")
1. **AI Hallucination in the Safety Loop:** Any probabilistic LLM/VLM deciding whether an obstacle is present.
2. **Unethical Marketing Claims:** Claiming the glasses replace a white cane, detect downward stairs without proof, or bypass FDA/CDSCO review via bogus Cures Act §3060 CDS exemptions.
3. **Cloud PHI Leakage:** Uploading raw camera frames or unconsented patient visual-field profiles to third-party servers.
4. **Unreproducible Optics:** Uncalibrated overlays whose angular radius drifts across sessions or bleeds into the central fovea.

---

## 5. `P-04` — Joe Holmes & Darlyze Calixte (Hackathon Judges · Sighted Evaluators)

### Evaluator Profiles (`Learn AR with SPECS` Round 2 — Challenge ID `32079`)
- **Joe Holmes (`@bathrobe`):** Author of `challengepost/learn-specs` (`plan-lens`, `ar-design-rules.md`, `preview-limits.md`), ML interpretability & spatial-design advocate. Awarded Round 1 1st Place to `Footlight` (Parkinson's floor cues) and `Build With AI` 2nd Place to `Halo` (assistive face companion). Rewards **pure geometric precision, "when to show nothing" discipline, epistemic honesty (`Logic Proven` vs. `Feel Unproven`), and airtight LEAF tests**.
- **Darlyze Calixte (`@darveloper`):** Co-Founder & Technical Director of **CreateHER Fest** and Leadership Council Member of **XR Inclusion (XRI)**. Champions **inclusive, dignified assistive AR** that solves real sensory barriers with thoughtful ergonomics and zero gimmicks.
- **Evaluation Environment:** Sighted evaluators reviewing submissions via a **`< 3:00` public YouTube video**, GitHub repo (`.esproj`, `Assets/`, `Packages/`, `devpost/design-brief.md`), and Live Project Review (Dec 3, 2026) — **reviewers do NOT clone or run the repo locally**.

### Judging Rubric & Evaluation Workflow (Tie-Breaker Priority Order)
1. **Design (`25%` · Tie-Breaker #1):** Zero clutter (`CLEAR_PATH = 0` pixels), `Z = 110 cm` focal comfort, additive bright palette, 1:1 world contours, `-11.5°` SIK pill ergonomics.
2. **Technical Implementation (`25%` · Tie-Breaker #2):** Pure TS hexagonal `Core/` (`< 0.20 ms`, `0` allocs), `-Z` native math, `24/24` Vitest + `6/6` strictly awaited LEAF scenarios.
3. **Innovation / Idea (`25%` · Tie-Breaker #3):** First software Vision Multiplexing field-expander on consumer waveguides; `3.7×` FOV inversion; `0/216` Round 1 overlap.
4. **Presentation (`25%` · Tie-Breaker #4):** Lens Studio Preview visible in `0:00–0:10`, visceral `Simulated 10° Tunnel Mask` empathy hook, uncut `>= 45 s` walkthrough, honest `"Feel Unproven"` disclosure.

### What Would Make `P-04` Downgrade `PeliPrism AR`
1. **Floating Dashboard / "Website on Your Face":** Persistent HUD chrome, debug text overlays, or noisy LiDAR meshes during safe walking.
2. **False-Green LEAF Tests:** Un-awaited promises in `PeliPrismLeafTests.ts` or missing `State 3: TRACKING_PAUSED` verification.
3. **Overclaiming Hardware Proof:** Pretending desktop Preview proves outdoor sunlight brightness or physical glass-door detection.
4. **Slow Video Intro:** Spending `0:00–0:20` on title slides instead of showing Lens Studio Preview in `0:00–0:10`.
