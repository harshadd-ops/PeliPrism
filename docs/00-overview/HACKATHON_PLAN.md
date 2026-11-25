# PeliPrism AR — Hackathon Execution Plan (Nov 25 – Dec 7, 2026)
> Project: PeliPrism AR · Owner: Clinical & Systems Lead (Hackathon Grandmaster + Principal Dev) · Status: Approved v1.0 · Last updated: 2026-11-25
> Related: [Project Brief](./PROJECT_BRIEF.md) · [Implementation Plan](./IMPLEMENTATION_PLAN.md) · [Pitch](./PITCH.md) · [Backlog](../08-project/BACKLOG.md) · [Team](../08-project/TEAM.md) · [Testing](../03-engineering/TESTING.md)

---

## 1. Mission Parameters & Key Deadlines

- **Hackathon:** **Learn AR with SPECS — Round 2** (`https://learn-specs.devpost.com/`, Challenge ID `32079`, Prize Pool **`$2,500`**: 1st `$1,250` · 2nd `$750` · 3rd `$500`).
- **Jury:** **Joe Holmes (`@bathrobe`)** & **Darlyze Calixte (`@darveloper`)** — reviewers **will NOT clone or run the repo**; the `< 3:00` public YouTube video + GitHub code/brief/LEAF inspection decide everything.
- **Total Planned Effort:** **`60.0 hours`** across **13 calendar days** (`Nov 25 – Dec 7, 2026`), mapped 1-to-1 to `PELI-01`..`PELI-28` (`docs/08-project/BACKLOG.md`).
- **Canonical States Locked:** `CLEAR_PATH`, `PERIPHERAL_CUE`, `HAZARD_ACQUIRED`, `TRACKING_PAUSED`.
- **Canonical Milestones:**
  1. **Nov 25 (Wed):** Phase 0 Environment Lock (`LS 5.23.2` + CLAD + MCP + approved `devpost/design-brief.md`).
  2. **Nov 26 (Thu):** Phase 1 Pure Hexagonal `Core/` + `Ports/` + **`24/24` Vitest PASS**.
  3. **Nov 27–30 (Fri–Mon):** Phases 2–3 `TunnelCourseStandIn` (`-Z`), `TunnelMaskOverlay`, `HorizonRingRenderer`, Spatial Audio, SIK Control Pill (`Z = 90 cm / -11.5°`).
  4. **Dec 1–2 (Tue–Wed):** Phases 4–5 `WorldQueryHazardSource`, **`6/6` strictly awaited LEAF PASS** + Red-Green mutation check + Perfetto trace + **`v0.9-rc1` tag**.
  5. **Dec 3 (Thu, `12:00 PM EST` / `10:30 PM IST`):** **Devpost "Will It Ship?" Zoom Live Project Review** (`https://luma.com/xcbdgdte`) — the proven `SkyHangar` podium loop.
  6. **Dec 6 (Sun, `12:00 PM EST`):** **24-Hour Pre-Flight Freeze (`v1.0.0`)** + YouTube `< 3:00` upload verified.
  7. **Dec 7 (Mon, `5:00 PM EST` / Dec 8, `3:30 AM IST`):** **Final Devpost Submission Cutoff** (submit by `12:00 PM EST` — `5 hours` early).

---

## 2. Critical Path & Phase Dependency Flow

```mermaid
flowchart LR
    CP1["PELI-01..03 (Nov 25)<br/>LS 5.23.2 + Brief Approved<br/>4.0 h"]
    CP2["PELI-04..11 (Nov 26)<br/>Core/ + Ports/ + 24 Vitest<br/>12.5 h"]
    CP3["PELI-12..15 (Nov 27-28)<br/>StandIn (-Z) + Mask + Orch<br/>9.5 h"]
    CP4["PELI-16..20 (Nov 29-30)<br/>Ring + Audio + SIK Pill<br/>12.5 h"]
    CP5["PELI-21..23 (Dec 1)<br/>WorldQuery + 6 LEAF + Mut<br/>8.0 h"]
    CP6["PELI-24..25 (Dec 2-3)<br/>Perfetto + v0.9-rc1 + Live Review<br/>5.5 h"]
    CP7["PELI-26..28 (Dec 4-7)<br/>Polish + <3:00 Video + Submit<br/>8.0 h"]

    CP1 ==> CP2 ==> CP3 ==> CP4 ==> CP5 ==> CP6 ==> CP7
```

- **Zero-Slack Critical Path:** `PELI-01` (pin `5.23.2` & pre-import SIK/Leaf) -> `PELI-03` (`design-brief.md` approved) -> `PELI-05`/`PELI-08` (`MathPrimitives` & `PeliPrismEngine`) -> `PELI-12`/`PELI-15` (`TunnelCourseStandIn` & `PeliPrismOrchestrator` `-Z`) -> `PELI-16`/`PELI-18` (`HorizonRingRenderer` & `SikControlPillAdapter`) -> `PELI-22`/`PELI-23` (`6/6` LEAF + Red-Green mutation) -> `PELI-25` (Dec 3 Live Review) -> `PELI-27` (`< 3:00` YouTube video) -> `PELI-28` (Devpost submission).
- **Primary Schedule Risk Buffers:** Built-in **`24-hour` freeze buffer (Dec 6 -> Dec 7)** plus **`2.5 hours/day` unallocated slack** on Dec 4–5 to absorb Live Review critique or GPU/recording hiccups.

---

## 3. Day-by-Day & Hour-by-Hour Build Plan (Nov 25 – Dec 7, 2026)

> **Timezone Convention:** Build hours scheduled in **IST (`UTC+5:30`)** with explicit **EST** equivalents for Devpost milestones (`12:00 PM EST = 10:30 PM IST`; `5:00 PM EST = 3:30 AM IST next day`).

| Date | Time Block (IST) | Hours | Ticket(s) | Exact Deliverables & Tasks | Hard Verification Gate |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Wed Nov 25**<br>*(Phase 0)* | `22:00 – 23:30` | `1.5 h` | `PELI-01` | Pin **Lens Studio `5.23.2`**, create `PeliPrismAR.esproj` (SPECS Base Template), verify CLAD + MCP, manually import `SIK`, `UIKit`, `Leaf.lspkg` (clear `"Trust and Load"`). | LS reports `5.23.2`; MCP healthy; `Packages/` loaded. |
| | `23:30 – 00:30` | `1.0 h` | `PELI-02` | Create `package.json`, strict `tsconfig.json`, `vitest.config.ts`, `eslint.config.mjs` (`no-floating-promises: "error"`). | `node -v` (`26.13.1`), `vitest` (`5.1.2`), `eslint` blocks un-awaited Promise. |
| | `00:30 – 02:00` | `1.5 h` | `PELI-03` | Finalize `devpost/design-brief.md` (`status: approved`) with `6.40/8.00/9.61 cm`, `Z = 90 cm / -11.5°`, `DC-1`..`DC-6`, `"Logic Proven"` vs `"Feel Unproven"`. | `0` constant discrepancies vs. `PROJECT_BRIEF.md`. |
| **Thu Nov 26**<br>*(Phase 1)* | `09:00 – 10:00` | `1.0 h` | `PELI-04` | Write `Assets/Scripts/Core/PeliPrismConfig.ts` (frozen `as const`, canonical states `CLEAR_PATH`, `PERIPHERAL_CUE`, `HAZARD_ACQUIRED`, `TRACKING_PAUSED`). | `tsc --noEmit` exits `0`; `0` LS imports. |
| | `10:00 – 12:30` | `2.5 h` | `PELI-05` | Write `MathPrimitives.ts`: `computeHorizonRingRadiusCm` (`RING_INSET_RATIO = 0.832`), 2D XZ Minkowski `computeSweptAabbTtcSec`, `projectPointToHeadRetina` (`-Z` basis-agnostic). | `6.40/8.00/9.61 cm` exact; `cabinet_01` maps to `300°` (`10h`). |
| | `14:00 – 16:30` | `2.5 h` | `PELI-06`, `PELI-07` | Write `GazeAckLatch.ts` (static latch vs. dynamic `cart_01` re-arm) + `TelemetryBuffer.ts` (`256`-slot zero-alloc ring). | Zero `new` calls inside update paths; zero PII fields. |
| | `16:30 – 20:00` | `3.5 h` | `PELI-08`, `PELI-09`, `PELI-10` | Write `PeliPrismEngine.ts` (`M-01`, `65 cm` floor, `TRACKING_PAUSED` NaN/fault guard), `CourseFixtures.ts` (`800×220 cm`), and `Ports/PeliPrismPorts.ts` (`API-01`..`API-04`). | `1,000` steps complete in `< 200 ms` (`< 0.20 ms/frame`). |
| | `20:30 – 23:00` | `2.5 h` | `PELI-11` | Author & pass all **24 Vitest tests** (`tests/core/` — Math 8, Latch 4, Engine 9, Telemetry/Fixtures 3). | **`24/24` Vitest PASS** in `< 1 s`; `0` LS globals in `Core/`. |
| **Fri Nov 27**<br>*(Phase 2a)* | `09:30 – 12:30` | `3.0 h` | `PELI-12` | Build `TunnelCourseStandIn.ts` via CLAD `/scene-construction` importing 100% coordinates from `CourseFixtures.ts` (`cabinet_01`, `stool_01`, `78 cm` doorway, `cart_01`). | Preview renders all 4 hazards at 1:1 cm along `-Z`; `cart_01` crosses at `65 cm/s`. |
| | `14:00 – 16:00` | `2.0 h` | `PELI-13` | Build Preview-only `TunnelMaskOverlay.ts` + `TunnelMaskVignette.mat` scaled dynamically by `computeBiologicalTunnelRadiusCm` (`7.69/9.62/11.56 cm`). | `cabinet_01` occluded at `10°` until user glances left; OFF by default on hardware. |
| **Sat Nov 28**<br>*(Phase 2b)* | `10:00 – 11:30` | `1.5 h` | `PELI-14` | Build `StandInHazardSource.ts` (`API-02`) populating caller-owned `ObstacleSnapshot[]` from live Stand-In transforms. | `5` finite snapshots/frame, `0` per-frame allocs. |
| | `13:00 – 16:00` | `3.0 h` | `PELI-15` | Build `PeliPrismOrchestrator.ts` (`F_look = cameraTransform.back`), 60 FPS loop, transition logger, and LEAF inspection getters (`setSimulatedTrackingValid`, etc.). | Walking `WASD` logs `CLEAR_PATH` on walls and `PERIPHERAL_CUE` at `300° ± 10°` on `cabinet_01`. |
| **Sun Nov 29**<br>*(Phase 3a)* | `09:30 – 13:30` | `4.0 h` | `PELI-16` | Build `HorizonRingRenderer.ts` (`API-03`) + `AdditiveArc.mat` + `AcquiredWireframe.mat`: `Z = 110 cm` arcs, `100 ms` fade-in, `<= 1.8 Hz` double chevron, `1:1` `#00F0FF` contour, `12h` `#D9A05B` broken ring. | Additive Preview: `0` px on `CLEAR_PATH`; inner edge `6.175 cm > 5.38 cm` fovea; `<= 1.8 Hz` clamped. |
| | `15:00 – 17:30` | `2.5 h` | `PELI-17` | Generate `/build-sfx` audio assets (`440 Hz` tap, `880->1046 Hz` urgent, `330->220 Hz` pause) + `SpatialAudioCueAdapter.ts` (`API-04`, HRTF pan, `450 ms` / `5s` debounce). | Left ear fires on `cabinet_01`, right ear double-tap on `cart_01`, no audio spam. |
| **Mon Nov 30**<br>*(Phase 3b)* | `10:00 – 13:00` | `3.0 h` | `PELI-18` | Build `SikControlPillAdapter.ts` (`/specs-build-ui`): `Z = 90 cm`, `-11.5°` pitch (`Y = -18.3 cm`), `22×6 cm` pill, two `5.5 cm` (`3.5°`) SIK `PinchButton`s (`TunnelSizeButton`, `TunnelMaskButton`). | Cycling `10°->12°->8°` visibly scales ring; `2.6°` margin above FOV bottom. |
| | `14:30 – 17:30` | `3.0 h` | `PELI-19`, `PELI-20` | Wire `F-10` minimal supplemental-aid startup disclaimer (`3.0 s` auto-dismiss) + `LightingProfile` luminance gain (`0.35/0.75/1.0`) + full Phase 3 integration check. | Complete manual 4-hazard walk + fail-safe trigger passes with `0` console errors. |
| **Tue Dec 1**<br>*(Phase 4)* | `09:30 – 12:00` | `2.5 h` | `PELI-21` | Implement `WorldQueryHazardSource.ts` (`F-09`, 16-ray sparse peripheral annulus, `0` RGB pixels, clean Preview auto-fallback to `StandInHazardSource`). | Compiles strict TS; falls back cleanly in desktop Preview. |
| | `13:30 – 17:30` | `4.0 h` | `PELI-22` | Author all **6 strictly awaited LEAF scenarios** in `Assets/Tests/PeliPrismLeafTests.ts` (`DC-1`..`DC-6`: Clear, Cabinet `10h`, Gaze Acquire, Dynamic Cart `3h`, SIK Pill `6.40/8.00/9.61`, `TRACKING_PAUSED`). | ESLint `no-floating-promises` exits `0`; **`6/6` LEAF Scenarios PASS**. |
| | `18:00 – 19:30` | `1.5 h` | `PELI-23` | Execute mandatory **Red-Green Mutation Check** (`R-08`): break `TTC_CAUTION_SEC = 0.01` -> prove Scenario 2 fails RED; break `TRACKING_PAUSED` -> prove Scenario 6 fails RED; restore & verify `6/6` GREEN. | Mutation log archived; `24/24` Vitest + `6/6` LEAF green. |
| **Wed Dec 2**<br>*(Phase 5a)* | `10:00 – 12:30` | `2.5 h` | `PELI-24` | Run 15-second Perfetto trace during full 4-hazard walk; fix any hotspot allocation; append measured metrics to `PERFORMANCE.md`; tag **`v0.9-rc1`**. | Core `< 0.20 ms/frame`, total script `< 2.0 ms`, `>= 60 FPS`, `0` GC spikes. |
| | `14:30 – 16:00` | `1.5 h` | `PELI-25` (prep) | Rehearse 90-second live Zoom walkthrough (`3` timed runs); record uncompressed 1080p60 emergency backup MP4; register WIP link on `https://luma.com/xcbdgdte`. | Backup MP4 verified; stereo audio share tested on Zoom. |
| **Thu Dec 3**<br>*(Live Review)* | `22:00 – 00:00` *(11:30 AM–1:30 PM EST)* | `2.0 h` | `PELI-25` | Present **`v0.9-rc1`** live at **Devpost "Will It Ship?" Live Project Review** with Joe Holmes & Darlyze Calixte; capture verbatim critique and immediately triage top 1–3 surgical polish items. | Written triage list locked within 30 min of Zoom end. |
| **Fri Dec 4**<br>*(Phase 6a)* | `10:00 – 13:00` | `3.0 h` | `PELI-26` | Execute surgical Live Review polish (contrast, arc legibility, pill spacing, timing—via `PeliPrismConfig.ts` only, zero feature creep); re-verify `24/24` Vitest + `6/6` LEAF. | All review critiques closed; `24/24` + `6/6` green; commit tagged. |
| **Sat Dec 5**<br>*(Phase 6b)* | `10:00 – 13:30` | `3.5 h` | `PELI-27` | Capture & edit **`< 3:00` (target `2:42`) public YouTube video** following exact shot list (`0:00–0:10` cabinet collision vs save -> `0:10–0:55` uncut 4-hazard walk -> `0:55–1:40` `6/6` LEAF + `24/24` Vitest -> `1:40–2:30` clinical grounding & honest Preview boundary). | `1080p60` render `< 3:00`; stereo audio verified on headphones + laptop speakers; cold-eyes watch passes. |
| **Sun Dec 6**<br>*(Pre-Flight Freeze)* | `15:00 – 17:30` *(04:30–07:00 AM EST -> Freeze by 12:00 PM EST)* | `2.5 h` | `PELI-28` (prep) | Upload **Public YouTube video**; update `README.md` with embed + screenshots; run full regulatory/claims copy audit (`R-09`); run final `tsc + eslint + vitest + 6/6 LEAF`; tag **`v1.0.0`** & push to public GitHub. | **`v1.0.0` Freeze Complete 24 h before deadline.** Zero secrets, zero broken links, zero unowned TBDs. |
| **Mon Dec 7**<br>*(Submission Day)* | `19:00 – 21:00` *(08:30–10:30 AM EST)* | `2.0 h` | `PELI-28` | Fill Devpost Round 2 submission form, verify public incognito access to GitHub + YouTube, double-check all Stage 1 & Stage 2 checklist gates, and **submit by `12:00 PM EST`** (`5 h` ahead of `5:00 PM EST` cutoff). | Devpost confirmation email received; incognito check passes. |

---

## 4. Team Roles & AI-Swarm Execution Topology

In MVP mode, the **Solo Lead Builder** rotates cleanly across four accountable hats (`docs/08-project/TEAM.md`), directing **Claude Code / Cursor** and **Snap CLAD (`ls-clad`)** specialist agents—and can seamlessly split across a 2–4 person team if collaborators join:

| Role Hat | Primary Owner (MVP) | AI Agents Directed | Core Deliverables | Veto Power |
| :--- | :--- | :--- | :--- | :--- |
| **1. Clinical Ophthalmology Lead** | Solo Lead (Clinical Hat) | `plan-lens` (`challengepost/learn-specs`) | `devpost/design-brief.md`, `TunnelMaskOverlay`, photophobia/seizure caps, `< 3:00` clinical script | Vetoes any `> 1.8 Hz` flicker, `< 2.8°` foveal intrusion, or missing `TRACKING_PAUSED` |
| **2. Spatial Systems Lead** | Solo Lead (Principal Dev Hat) | CLAD `specs-experience-builder`, `script-author`, `editor-api-specialist` | `Core/` (6 files), `Ports/`, `StandIn/`, `HorizonRingRenderer`, `SpatialAudioCueAdapter`, `SikControlPillAdapter`, `WorldQueryHazardSource` | Enforces DRY registry (`PROJECT_BRIEF.md §8`) & `0` LS globals in `Core/` |
| **3. Verification / SRE Lead** | Solo Lead (QA/SRE Hat) | CLAD `live-lens-tester`, Vitest `5.1.2`, ESLint `9.x` | `24` Vitest tests, `6` awaited LEAF scenarios, Red-Green mutation proof, Perfetto trace, `v0.9-rc1` / `v1.0.0` tags | Blocks tags if `< 24/24` Vitest, `< 6/6` LEAF, or any floating Promise |
| **4. Regulatory / Privacy Lead** | Solo Lead (Compliance Hat) | Static audit grep & claims review | Zero bystander RGB capture, supplemental white-cane copy, FDA `21 CFR 886.5540`/`886.5900` & CDSCO framing | Vetoes any diagnostic efficacy overclaim or cloud camera upload |

---

## 5. What's Real ("Logic Proven") vs. Stand-In Simulated ("Feel Unproven")

Aligned verbatim with Joe Holmes's `preview-limits.md` (`[S10]`):

| Subsystem | Status in MVP Preview | Exactly What Is Real (`"Logic Proven"`) | Exactly What Is Stand-In Simulated (`"Feel Unproven"`) |
| :--- | :---: | :--- | :--- |
| **3D Minkowski Swept-AABB `TTC` & Wall Filter (`M-01`)** | **100% Real** | Runs identical production `PeliPrismEngine.ts` (`< 0.20 ms`, `0` allocs, `65 cm` proximity floor, `Y ∈ [5, 185] cm` filter) against live 3D scene coordinates. | N/A — math is identical on desktop Preview and physical `SPECS 27`. |
| **Retinal Projection & Ring Geometry (`F-02`)** | **100% Real Math / Preview Display** | Real `-Z` basis-agnostic angular projection (`cabinet_01 -> 300°`), `RING_INSET_RATIO = 0.832` (`6.40/8.00/9.61 cm`), `100 ms` fade-in, `<= 1.8 Hz` pulse cap, `CLEAR_PATH = 0` px. | Physical waveguide nit brightness (`cd/m²`) under bright outdoor sunlight & real eye-box alignment require physical `SPECS 27` spot photometry. |
| **Gaze-Acquisition & Dynamic/Static Latch (`F-03`)** | **100% Real** | Real camera heading checks `θ_ecc <= r_tunnel`, `0.15 s` arc dismiss, `1.0 s` 1:1 cyan contour, static latch (`cabinet_01`), and dynamic re-arm (`cart_01`). | Human micro-saccade dynamics & real RP patient head-turn comfort require `n = 30` IRB clinical trial. |
| **Fail-Safe Watchdog (`State 3: TRACKING_PAUSED`)** | **Real Watchdog / Injected Fault** | Real NaN/timeout/`!trackingValid` state transition (`< 1` frame), `12h` `#D9A05B` broken ring, and descending `330->220 Hz` chime (`LEAF Scenario 6`). | Real physical SLAM relocalization drift in low-light corridors awaits physical `SPECS 27` cameras. |
| **Obstacle Sensing (`API-02`)** | **Stand-In (`StandInHazardSource`) + Parity Adapter (`F-09`)** | `StandInHazardSource` reads live 1:1 cm `SceneObject` world transforms from `TunnelCourseStandIn` (`800×220 cm`, 4 hazards); `WorldQueryHazardSource` compiles clean 16-ray hardware code. | Physical LiDAR/depth reflection noise on **clear glass doors**, glossy mirrors, and **negative drop-offs (down-stairs)** cannot be proven in desktop Preview (`F-12` deferred to v1/v2). |
| **RP Vision Experience (`TunnelMaskOverlay`)** | **Preview-Only Stand-In** | Dynamically scales transparent central aperture to `computeBiologicalTunnelRadiusCm` (`7.69/9.62/11.56 cm`) so sighted judges *feel* `10°` tunnel vision. | Simulated visual mask for sighted evaluators only—defaults strictly **OFF** on physical hardware builds. |
| **SIK Control Pill (`F-07`)** | **Real SIK + Mouse-Pinch Preview** | Real `SpectaclesInteractionKit` `PinchButton` colliders (`5.5 cm` / `3.5°` at `Z = 90 cm`, `-11.5°`), verified by `await interactor.trigger()` in LEAF Scenario 5. | Physical thumb-forefinger pinch comfort for elderly tremor patients (`P-02`) requires IEC 62366 hardware usability testing. |

---

## 6. Ponytail Cut List (If Behind Schedule)

Under **Ponytail `full`** discipline, if a Lens Studio IDE bug, MCP outage, or recording setback consumes `> 4 hours`, execute cuts strictly in this priority order:

| Priority Tier | Item to Cut or Thin | Hours Saved | Impact on Judging Score | Allowed `shortcut:` Annotation |
| :---: | :--- | :---: | :---: | :--- |
| **Cut 1 (Safe First)** | Thin `PELI-21` (`WorldQueryHazardSource`) from full 16-ray hit-test loop to a clean compiled `IHazardSource` stub returning `0` hits + automatic fallback to `StandInHazardSource`. | `2.0 h` | **Zero** (Preview judges evaluate Stand-In + architecture cleanliness). | `// shortcut: stubbed WorldQuery hit-test until SPECS 27 hardware devkit arrives in Phase B` |
| **Cut 2 (Safe Second)** | Replace custom `/build-sfx` `.wav` variations with clean synthesized WebAudio/PCM mono-panned tone assets (`440 Hz`, `880->1046 Hz`, `330->220 Hz`) via Lens Studio `AudioComponent`. | `1.5 h` | **Negligible** (preserves exact frequency/panning/debounce behavior). | `// shortcut: synthesized clinical tones in MVP, swap foley wood-tap samples in v1` |
| **Cut 3 (Safe Third)** | Simplify `F-10` disclaimer from spoken audio + 3s banner to a crisp 1-line `3.0 s` additive startup banner (`"Research prototype — always use your primary cane"`). | `1.0 h` | **Zero** (still satisfies `R-02` & `R-09`). | `// shortcut: visual-only 3s startup banner in MVP, add localized spoken onboarding in v1` |
| **NEVER CUT** | **`24/24` Vitest**, **`6/6` strictly awaited LEAF (incl. `TRACKING_PAUSED`)**, **Red-Green mutation check**, **`Simulated 10° Tunnel Mask`**, **`CLEAR_PATH = 0` px**, **`<= 1.8 Hz` / `100 ms` caps**, **`5.5 cm` SIK pill**, **Dec 3 Live Review**, **`0:00–0:10` Preview video hook + uncut 45s walk**. | `0 h` *(Protected)* | **Fatal if cut** — directly breaks Stage 1 Pass or Stage 2 Tie-Breaker #1/#2. | **Protected — non-negotiable.** |

---

## 7. Submission Checklist Mapped to Stage 1 & Stage 2 Criteria (Tie-Breaker Order)

### Stage 1 — Mandatory Pass / Fail Viability Gate

- [ ] **Skill Pack & Brief Proof:** Repo root contains `devpost/design-brief.md` generated via `challengepost/learn-specs` (`plan-lens`) with frontmatter `status: approved` and 6 Done Criteria (`DC-1`..`DC-6`).
- [ ] **Real Lens Studio SPECS Project:** Public GitHub repo (or shared with `testing@devpost.com` & `jholmes@devpost.com`) contains `PeliPrismAR.esproj`, `Assets/`, `Packages/` (`SIK`, `UIKit`, `Leaf.lspkg`), and `tests/core/`.
- [ ] **YouTube Preview Proof (`< 3:00`):** Public YouTube link (NOT Vimeo/Drive/Unlisted-broken), duration `< 3:00` (`~2:42`), showing **Lens Studio `5.23.2` Interactive Preview running in `0:00–0:10`** + uncut `45 s` traversal.
- [ ] **Freshness & Privacy Red Line:** All commits within Round 2 window (`Nov 10 – Dec 7, 2026`); **zero** bystander recording, face recognition, or cloud RGB uploads.

### Stage 2 — Scored Rubric (Exact Legal Tie-Breaker Priority Order)

| Tie-Break Rank | Official Criterion (Weight) | Concrete Proof Checklist (Must Be Visible in Video & Repo) | Owner | Target |
| :---: | :--- | :--- | :--- | :---: |
| **#1 (Highest)** | **Design (`25%` · Tie-Breaker #1)** | - [ ] `CLEAR_PATH` renders **`0` pixels** along parallel walls (`> 85%` blank).<br>- [ ] Horizon ring anchored at **`Z = 110 cm`** (`6.40 / 8.00 / 9.61 cm`) strictly outside `2.8°` fovea.<br>- [ ] Additive-safe bright palette (`#FFB800`, `#FF5252 + #00F0FF`, `#D9A05B`; `#000000` = 0 photons).<br>- [ ] `1:1` world-anchored `#00F0FF` contour on `HAZARD_ACQUIRED` (`1.0 s`).<br>- [ ] Single-hand SIK Control Pill at **`Z = 90 cm / -11.5°`** with two **`5.5 cm` (`3.5°`)** forgiving pinch buttons. | Clinical + Spatial Lead | **`5 / 5`** |
| **#2** | **Technical Implementation (`25%` · Tie-Breaker #2)** | - [ ] Pure hexagonal `Assets/Scripts/Core/` (`0` Lens Studio globals, `0` LLM calls, `< 0.20 ms/frame`, `0` per-frame allocs).<br>- [ ] **`24/24` Vitest tests PASS** (`tests/core/`) shown cleanly in terminal.<br>- [ ] **`6/6` strictly awaited LEAF scenarios PASS** (`Assets/Tests/PeliPrismLeafTests.ts`) with ESLint `no-floating-promises` + Red-Green mutation proof.<br>- [ ] `State 3: TRACKING_PAUSED` fail-safe + compiled `WorldQueryHazardSource` hardware parity (`F-09`). | Spatial + Verification Lead | **`5 / 5`** |
| **#3** | **Innovation / Idea (`25%` · Tie-Breaker #3)** | - [ ] **`0 / 216` Round 1 overlap** & **`0 / 25` sample overlap** — first software Vision Multiplexing field-expander on consumer waveguides.<br>- [ ] `3.7×` FOV protective radar inversion (`37°×32°` envelope vs. `10°` biological tunnel).<br>- [ ] `Simulated 10° Tunnel Mask` lets sighted judges experience tunnel blindness in `0:00–0:04`.<br>- [ ] Dynamic (`cart_01` re-arm) vs. Static (`cabinet_01` latch) cognitive filtering. | Clinical Lead | **`5 / 5`** |
| **#4** | **Presentation (`25%` · Tie-Breaker #4)** | - [ ] Working Preview hook in **`0:00–0:10`** (cabinet collision vs. PeliPrism save).<br>- [ ] Named personas (`P-01` Ananya, `P-02` Rameshwar) & `5M+` human pain stated immediately.<br>- [ ] Uncut **`45 s` walkthrough** (`0:10–0:55`) in chronological order.<br>- [ ] Explicit **`"Logic Proven"` vs. `"Feel Unproven"`** table & honest supplemental white-cane framing (`1:40–2:30`). | Clinical + Regulatory Lead | **`5 / 5`** |

---

## 8. Rehearsal Schedule (Dec 2 – Dec 6, 2026)

| Date | Session | Duration | Exact Focus & Pass Gate |
| :--- | :--- | :---: | :--- |
| **Wed Dec 2 (`14:30 IST`)** | **Rehearsal #1 — Live Review Dry Run (`3` Passes)** | `60 min` | Time the 90-second Zoom share (`P-01` blind hit -> PeliPrism save -> uncut walk -> `TRACKING_PAUSED` -> `6/6` LEAF). Test Zoom Stereo audio + record emergency uncompressed backup MP4. |
| **Thu Dec 3 (`22:00 IST` / `12:00 PM EST`)** | **Live Event — Devpost "Will It Ship?" Review** | `90 min` | Present `v0.9-rc1` to Joe Holmes & Darlyze Calixte; log every single timestamped critique; lock `PELI-26` surgical polish list within 30 minutes. |
| **Sat Dec 5 (`10:00 IST`)** | **Rehearsal #2 — Video Narration & Cursor Timing** | `45 min` | Run 2 timed dress rehearsals of the `0:10–0:55` uncut `WASD` + mouse-look traversal so camera turns are silky smooth (no jerky mouse flicks) and audio cues align cleanly with voiceover. |
| **Sat Dec 5 (`13:00 IST`)** | **Rehearsal #3 — Cold-Eyes Video Playback Audit** | `30 min` | Watch the exported `1080p60` video once **muted** (verify visual storytelling & additive legibility) and once on **headphones** (verify left/right HRTF audio pan, clarity, `< 3:00` runtime, and zero unauthorized medical claims). |
| **Sun Dec 6 (`17:00 IST`)** | **Final Pre-Flight Incognito Verification** | `30 min` | Open GitHub repo + YouTube video + Devpost draft in a clean incognito browser window; verify `devpost/design-brief.md` renders cleanly, all links resolve `200 OK`, and `v1.0.0` is tagged. |
