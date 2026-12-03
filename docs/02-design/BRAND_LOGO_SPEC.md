# PeliPrism AR — Brand Mark & Logo Specification
> Project: PeliPrism AR · Owner: harshadd-ops · Status: Draft v1.1 (Round 1 Resolved) · Last updated: 2026-12-03
> Related: [Design System](./DESIGN_SYSTEM.md) · [UI Spec](./UI_SPEC.md) · [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Devpost Design Brief](../../devpost/design-brief.md)

---

## 1. Problem Statement & Design Principle

`PeliPrism AR` (`build/peliprism-ar`) has a spatial runtime design system (`DESIGN_SYSTEM.md`) and 3D preview assets, but lacks a canonical project mark, favicon/app icon, Lens Studio project icon, and GitHub/Devpost header lockup.

A generic multi-color neon AR icon conflicts with the project's clinical restraint and becomes unreadable at `16×16 px`, whereas using raw runtime HUD proportions (`0.45 cm` stroke on `8.00 cm` radius, `5.6%` thickness-to-radius) or literal `51° / 10°` (`5.1:1`) scaling collapses the central ring to sub-pixel noise at favicon sizes.

**Core Principle:** Construct a single two-primitive geometric mark—an **open central optical aperture** (intact `20/20` fovea) paired with an **asymmetric `10 o'clock` prism-beveled outer crescent** (`10°–51°` peripheral collision compression)—that preserves silhouette clarity from `16×16 px` to `1024×1024 px` using a strict 3-token neutral/amber palette (`#0B0F14`, `#F8FAFC`, `#D99B26`).

---

## 2. Goals & Non-Goals

### 2.1 In-Scope Goals
1. **Canonical Geometric Mark (`1:1` viewBox `0 0 128 128`):** Strictly two SVG primitives inside `<g id="brand-mark">` (one hollow circular aperture ring, one `10 o'clock` prism-beveled crescent) with zero gradients, drop shadows, or decorative tick clutter.
2. **Dark, Light & Monochrome Asset Suite:**
   - Primary universal app/icon tile (`#0B0F14` rounded-square `rx="28"` containing `#F8FAFC` aperture + `#D99B26` crescent).
   - Dual-theme horizontal `PeliPrism AR` wordmark lockups (`480×128`) for `README.md` (`<picture>` dark/light switching) and Devpost banners, with typography converted to deterministic `<path>` outlines via `fontTools`.
   - Single-ink monochrome SVGs (`#0B0F14` and `#F8FAFC`) for bare print/watermark use.
   - Additive-safe waveguide mark (`#E8EEF2` + `#D99B26` on an alpha-transparent canvas with no background `<rect>`) staged in `devpost/brand/` for optional future stationary `CMP-07` onboarding card use (without editing `SikControlPillAdapter.ts`).
3. **Raster Exports & Deterministic Legibility Gate:** PNG renders across `[16, 24, 32, 48, 64, 128, 256, 512, 1024]` px plus `960×256` lockup PNGs and `Assets/Textures/peliprism_lens_icon_1024.png` (`rx="0"`), verified automatically for padding, contrast, central hole openness, and ring-to-crescent gap separation at `16 px`.
4. **Repository & Lens Integration:** Store brand assets in `devpost/brand/`, generator/verification tooling in `scripts/`, Lens icon PNG in `Assets/Textures/peliprism_lens_icon_1024.png`, and document brand color tokens in `docs/02-design/DESIGN_SYSTEM.md` §3.4 and `README.md`.

### 2.2 Out-of-Scope Non-Goals
1. **Zero Runtime Mobility Changes:** Never modify `Assets/Scripts/Core/`, `PeliPrismConfig.ts`, `HorizonRingRenderer.ts`, `SikControlPillAdapter.ts`, or `State 0 CLEAR_PATH` (`0` HUD pixels during walking).
2. **No `.esproj` Hash Fabrication:** Do not manually edit `iconHash` or `videoPreviewHash` in `PeliPrismAR.esproj` (hashes are computed by Lens Studio `5.23.2` when assigning the icon in-editor, which also auto-creates `Assets/Textures/peliprism_lens_icon_1024.png.meta`).
3. **No Windows `Assets/` Case Collision:** Never create a lowercase `assets/` directory (on Windows NTFS `assets/` resolves into Lens Studio's `Assets/` directory).
4. **No `package.json` Native Bloat:** Do not add heavy native rasterization dependencies (`sharp`, `playwright`, `@resvg/resvg-js`) to `package.json` or `.github/workflows/ci.yml`.

---

## 3. Color System, WCAG Contrast & Waveguide Boundary

### 3.1 Brand Palette Tokens (Distinct from Runtime Safety Tokens)

Brand colors govern repository, Devpost, video intro, and app icon surfaces. They are separate from runtime optical safety tokens (`#FFB800`, `#FF5252`, `#00F0FF`, `#D9A05B` in `DESIGN_SYSTEM.md` §3.1).

| Token | Hex | Role | Contrast vs `#0B0F14` | Contrast vs `#F8FAFC` / `#FFFFFF` | WCAG 2.2 Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--pp-brand-obsidian` | `#0B0F14` | Primary icon tile fill, light-mode text & monochrome ink | `1.00:1` | `18.37:1` / `19.22:1` | Passes AA/AAA |
| `--pp-brand-paper` | `#F8FAFC` | Dark-mode central aperture, dark-mode wordmark & light export canvas | `18.37:1` | `1.00:1` | Passes AA/AAA |
| `--pp-brand-amber` | `#D99B26` | `10 o'clock` outer prism crescent accent | **`7.93:1`** | `2.32:1` / `2.42:1` *(Fails 3:1)* | Passes on `#0B0F14`; **never unframed on light bg** |
| `--pp-brand-waveguide-white` | `#E8EEF2` | Optional stationary `CMP-07` onboarding card aperture (`F-10`) | `16.42:1` (`17.94:1` vs `#000000`) | — | Complies with `DESIGN_SYSTEM.md` §3.1 (`#FFFFFF` ban) |

### 3.2 Light-Surface Contrast Enforcement Rule
Because `#D99B26` on `#F8FAFC` (`2.32:1`) fails WCAG 2.2 SC 1.4.11 (`>= 3.0:1` non-text graphics), **light-mode brand lockups must enclose the two-primitive mark inside the `#0B0F14` rounded-square badge (`rx="28"`)** (preserving `7.93:1` amber contrast and `18.37:1` aperture contrast without introducing a fourth color), paired with `#0B0F14` wordmark text. For bare unboxed light-background placement, use the single-ink `#0B0F14` monochrome SVG (`19.22:1`). Note that `#F8FAFC` is strictly an external brand paper surface (`DESIGN_SYSTEM.md` §3.4), keeping `#F7F9FB` intact for the v1 Clinic Portal (§3.3) and `#E8EEF2` intact as the waveguide cap (§3.1).

---

## 4. Exact Parametric Geometry & `16 px` Legibility Invariants

All coordinates below use a **`128 × 128` SVG `viewBox="0 0 128 128"`** (`+X` right, `+Y` down; SVG angle `0°` = `+X` 3 o'clock, `270°` = `-Y` 12 o'clock, **`210°` SVG / `300°` clock bearing = `10 o'clock`**).

### 4.1 Two-Primitive Construction & Optical Centering
To balance the upper-left `10 o'clock` crescent visually inside the square canvas, the shared optical center `C_in = (cx, cy)` is offset down-right to **`(80.0, 75.0)`**:

1. **Primitive 1 — Central Optical Aperture (Hollow Annulus):**
   - Center: `C_in = (80.0, 75.0)`.
   - Inner open void radius: `r_in = 15.0` (`diameter = 30.0` = `23.4%` of `128`, leaving a `3.75 px` empty hole at `16×16`).
   - Outer ring radius: `r_ring_out = 28.0` (radial ring thickness `w_ring = 13.0` = `10.16%` of `128` = `1.625 px` at `16×16`).
   - Verbatim SVG `<path>` (`fill-rule="evenodd"`):
     `M 80 47 A 28 28 0 1 0 80 103 A 28 28 0 1 0 80 47 Z M 80 60 A 15 15 0 1 1 80 90 A 15 15 0 1 1 80 60 Z`

2. **Primitive 2 — `10 o'clock` Refractive Prism Crescent (`210°` SVG / `300°` clock bearing):**
   - Clear radial gap outside aperture: `gap = 13.0` (`10.16%` of `128` = `1.625 px` at `16×16`), setting concentric inner arc radius `r_c_in = 41.0` centered at `C_in = (80.0, 75.0)`.
   - Eccentric outer circle: radius `r_c_out = 45.0` centered at `C_out = (80.0 + 18.0·cos(210°), 75.0 + 18.0·sin(210°)) = (64.41, 66.00)` (`d_shift = 18.0` along `210°`), giving a peak crescent thickness at `210°` of **`22.0` units (`45 + 18 - 41 = 17.2%` of `128` = `2.75 px` at `16×16`)**.
   - Radial prism cuts: Rays from `C_in = (80.0, 75.0)` at `θ_start = 138°` and `θ_end = 282°` (`144°` angular span centered at `210°`) intersect `C_in` at `r_c_in = 41.0` and intersect `C_out` at `r_ray = d_shift·cos(72°) + sqrt((d_shift·cos(72°))² - (d_shift² - r_c_out²)) = 47.18` (straight radial prism bevel thickness `6.18` units = `0.77 px` at `16×16`):
     - `P_in_1 = (49.53, 102.43)` -> `P_out_1 = (44.94, 106.57)` (`138°` radial bevel)
     - `P_in_2 = (88.52, 34.90)` -> `P_out_2 = (89.81, 28.85)` (`282°` radial bevel)
   - Verbatim SVG `<path>`:
     `M 49.53 102.43 A 41 41 0 0 1 88.52 34.90 L 89.81 28.85 A 45 45 0 0 0 44.94 106.57 Z`

3. **Tile Container (When Framed):**
   - Rounded-square tile (`peliprism-mark-tile.svg`): `<rect x="0" y="0" width="128" height="128" rx="28" fill="#0B0F14"/>`.
   - Full-bleed Lens Studio / maskable square (`Assets/Textures/peliprism_lens_icon_1024.png`): generated from an in-memory `rx="0"` variant (`<rect x="0" y="0" width="128" height="128" rx="0" fill="#0B0F14"/>`).
   - Combined mark bounding box sits within `x ∈ [19.41, 108.00]`, `y ∈ [21.00, 106.57]` (`>= 19.41` units / `15.2%` minimum margin on all four edges, optically centered within `0.3` units horizontally and `0.2` units vertically).

### 4.2 Minimum Geometric Thresholds (Checked at `16×16 px`)

| Metric | SVG Ratio (`% of 128`) | `16×16 px` Equivalent | Pass Threshold |
| :--- | :--- | :--- | :--- |
| Central aperture inner void diameter | `30.0 / 128` (`23.4%`) | `3.75 px` | `>= 22%` (`>= 3.5 px`) |
| Aperture ring radial thickness | `13.0 / 128` (`10.2%`) | `1.63 px` | `>= 9%` (`>= 1.4 px`) |
| Aperture-to-crescent clear gap | `13.0 / 128` (`10.2%`) | `1.63 px` | `>= 10%` (`>= 1.5 px`) |
| Crescent peak thickness (`210°`) | `22.0 / 128` (`17.2%`) | `2.75 px` | `>= 16%` (`>= 2.5 px`) |
| Safe margin (tiled icon) | `>= 19.41 / 128` (`15.2%`) | `>= 2.43 px` | `>= 10%` (`>= 1.5 px`) |

---

## 5. Wordmark Lockup, Layout Coordinates & Typography Rules

1. **Exact Text & Casing:** `PeliPrism AR` (never `Peliprism`, `PELIPRISM`, or `PeliPrism-AR`).
2. **Font Sourcing & Deterministic `<path>` Outlining:** Use Python `fontTools` (`TTFont` + `SVGPathPen`) to convert every wordmark glyph into static `<path>` outlines—zero live `<text>` tags may remain in distributed lockup SVGs:
   - Primary font resolution: If `--font-dir` (or `PELIPRISM_FONT_DIR`) contains `NotoSans-Bold.ttf` and `NotoSans-SemiBold.ttf`, extract from those files (`DESIGN_SYSTEM.md` §4.2 primary Latin stack).
   - Verified host fallback: Otherwise extract from `C:\Windows\Fonts\segoeuib.ttf` (`PeliPrism`, Bold `700`) and `C:\Windows\Fonts\seguisb.ttf` (`AR`, SemiBold `600`).
   - Hard pre-flight failure: If neither font pair exists, exit with code `1` (never fall back silently to Arial or DejaVu).
3. **Canonical `480 × 128` Horizontal Lockup Geometry (`viewBox="0 0 480 128"`):**
   - **Mark Group (`<g id="brand-mark">`):** Placed at `(x=16, y=16)` with scale `0.75` (`96 × 96` footprint).
     - `peliprism-lockup-dark.svg`: Unboxed mark (`#F8FAFC` aperture + `#D99B26` crescent) on transparent canvas; `#F8FAFC` wordmark.
     - `peliprism-lockup-light.svg`: `#0B0F14` `rx="28"` rounded-square badge containing `#F8FAFC` aperture + `#D99B26` crescent on transparent canvas; `#0B0F14` wordmark.
   - **Wordmark Group (`<g id="brand-wordmark">`):**
     - `PeliPrism`: Bold `700`, cap-scaled to `38 px` height (`~50 pt` font size), tracking `-0.02em`, baseline `y = 78`, starting at `x = 134` (`22 px` gap from mark right edge `112`).
     - Vertical hairline divider: `<rect x="364" y="45" width="2" height="38" rx="1" fill="#F8FAFC" fill-opacity="0.35"/>` (dark) or `fill="#0B0F14" fill-opacity="0.35"` (light) — stays strictly inside the 3-color palette.
     - `AR`: SemiBold `600`, cap-scaled to `32 px` height (`~42 pt` font size), tracking `+0.08em`, baseline `y = 78`, starting at `x = 382`.
   - **Raster Lockup Exports (`960 × 256`):** `peliprism-lockup-dark-960.png` renders on opaque `#0B0F14` canvas; `peliprism-lockup-light-960.png` renders on opaque `#F8FAFC` canvas.
4. **Minimum Width & `README.md` Embedding:** Horizontal lockups are prohibited below `160 px` width (use the standalone icon mark below `160 px`). In `README.md`, insert this exact markup immediately above `# PeliPrism AR`:
   ```html
   <p align="center">
     <picture>
       <source media="(prefers-color-scheme: dark)" srcset="./devpost/brand/peliprism-lockup-dark.svg" />
       <img src="./devpost/brand/peliprism-lockup-light.svg" alt="PeliPrism AR" width="420" />
     </picture>
   </p>
   ```

---

## 6. Target File Boundary & Architecture

Every file created or modified during implementation is restricted to this exact allowlist:

| Action | Repository-Relative Path (inside `build/peliprism-ar/`) | Purpose |
| :--- | :--- | :--- |
| **Create** | `scripts/generate_brand_assets.py` | Deterministic SVG generator + headless Chromium (`msedge.exe` -> `chrome.exe`) & Pillow (`PIL`) rasterizer + pixel/margin/contrast verifier (`--verify-only` flag supported). |
| **Create** | `devpost/brand/peliprism-mark-tile.svg` | Canonical `128×128` `#0B0F14` `rx="28"` rounded-square mark (`#F8FAFC` aperture + `#D99B26` `10 o'clock` crescent). |
| **Create** | `devpost/brand/peliprism-mark-dark.svg` | Transparent dark-bg mark (`#F8FAFC` aperture + `#D99B26` crescent, no background `<rect>`). |
| **Create** | `devpost/brand/peliprism-mark-mono-dark.svg` | Transparent `1`-color monochrome mark (`#0B0F14`, no background `<rect>`). |
| **Create** | `devpost/brand/peliprism-mark-mono-light.svg` | Transparent `1`-color monochrome mark (`#F8FAFC`, no background `<rect>`). |
| **Create** | `devpost/brand/peliprism-mark-waveguide.svg` | Additive-safe mark (`#E8EEF2` + `#D99B26`, alpha-transparent canvas with no `<rect>`). |
| **Create** | `devpost/brand/peliprism-lockup-dark.svg` | Horizontal lockup (`480×128`) for GitHub Dark / dark banners. |
| **Create** | `devpost/brand/peliprism-lockup-light.svg` | Horizontal lockup (`480×128`) for GitHub Light / Devpost (`#0B0F14` `rx="28"` badge + `#0B0F14` wordmark). |
| **Create** | `devpost/brand/exports/peliprism-icon-16.png` | `16×16` favicon PNG export (from `peliprism-mark-tile.svg`). |
| **Create** | `devpost/brand/exports/peliprism-icon-24.png` | `24×24` PNG export. |
| **Create** | `devpost/brand/exports/peliprism-icon-32.png` | `32×32` PNG export. |
| **Create** | `devpost/brand/exports/peliprism-icon-48.png` | `48×48` PNG export. |
| **Create** | `devpost/brand/exports/peliprism-icon-64.png` | `64×64` PNG export. |
| **Create** | `devpost/brand/exports/peliprism-icon-128.png` | `128×128` PNG export. |
| **Create** | `devpost/brand/exports/peliprism-icon-256.png` | `256×256` PNG export. |
| **Create** | `devpost/brand/exports/peliprism-icon-512.png` | `512×512` PNG export. |
| **Create** | `devpost/brand/exports/peliprism-icon-1024.png` | `1024×1024` PNG export (`rx="28"` tile). |
| **Create** | `devpost/brand/exports/peliprism-lockup-dark-960.png` | `960×256` PNG lockup on `#0B0F14` canvas. |
| **Create** | `devpost/brand/exports/peliprism-lockup-light-960.png` | `960×256` PNG lockup on `#F8FAFC` canvas. |
| **Create** | `Assets/Textures/peliprism_lens_icon_1024.png` | Full-bleed `1024×1024` Lens Studio project/store icon (`rx="0"`, `#0B0F14` canvas). Note: Lens Studio `5.23.2` will auto-create `Assets/Textures/peliprism_lens_icon_1024.png.meta` when opened in-editor. |
| **Modify** | `README.md` | Insert `<picture>` theme-aware `PeliPrism AR` lockup banner immediately above `# PeliPrism AR`. |
| **Modify** | `docs/02-design/DESIGN_SYSTEM.md` | Append `### 3.4 Brand & Repository Identity Tokens (Non-Runtime)` preserving existing `§3.3` unchanged. |

---

## 7. Alternatives Considered

1. **Literal Optical Scale (`5.1:1` outer-to-inner radius ratio, `5.6%` stroke):** Rejected because at `16×16 px` the inner aperture drops to `~3 px` outer diameter and `0.39 px` stroke, collapsing the central hole.
2. **Unboxed `#D99B26` Amber Crescent on Light Mode (`#F8FAFC` / `#FFFFFF`):** Rejected because `#D99B26` against `#F8FAFC` gives `2.32:1` contrast, failing WCAG 2.2 SC 1.4.11 (`>= 3.0:1`). Using the `#0B0F14` rounded-square badge on light lockups raises accent contrast to `7.93:1` with zero extra colors.
3. **Symmetric `12 o'clock` or `3 o'clock` Crescent:** Rejected because `12 o'clock` overlaps semantically with the `CMP-03` `TRACKING_PAUSED` fail-safe glyph, and a symmetric `C`-arc reads like a generic spinner. Anchoring at `10 o'clock` (`210°` SVG / `300°` clock bearing) ties directly to the primary `cabinet_01` demo hazard.
4. **Adding `sharp`, `playwright`, or `puppeteer` to `package.json`:** Rejected to avoid modifying CI (`ci.yml`) or introducing native binary install failures when Windows host already provides Python `3.13` + `Pillow 12.2` + `NumPy` + `fontTools` + headless `msedge.exe` / `chrome.exe`.
5. **Storing Assets in `assets/brand/`:** Rejected because Windows NTFS treats `assets/` as Lens Studio's `Assets/` folder, polluting `.esproj` asset indexing.

---

## 8. Risks, Mitigations & Verification Plan

### 8.1 Identified Risks & Mitigations
- **Risk 1 — Font Metric Drift or Missing Font:** Mitigated by `fontTools` `<path>` glyph outlining in `scripts/generate_brand_assets.py` (with hard exit code `1` if neither `NotoSans` nor `segoeuib.ttf` / `seguisb.ttf` exists) and visual inspection of `peliprism-lockup-{dark,light}-960.png`.
- **Risk 2 — Chromium Headless Minimum Viewport / White Background:** Mitigated by wrapping each SVG in an HTML page sized explicitly to `1024×1024` (icons) or `960×256` (lockups) with `html,body{margin:0;background:transparent;}`, launching `msedge.exe` (fallback `chrome.exe`) with `--headless=new --disable-gpu --default-background-color=00000000 --window-size=1280,1280 --force-device-scale-factor=1 --screenshot=...`, cropping to exact target box `(0, 0, W, H)` in `Pillow`, and downsampling icons via `Image.Resampling.LANCZOS`.
- **Risk 3 — Sub-pixel Bleed Between Aperture and Crescent at `16 px`:** Mitigated by `13.0`-unit (`1.625 px`) gap and automated pixel sampling at `(10.00, 9.375)` optical center.
- **Risk 4 — Accidental Regression of Core Tests / TypeScript / ESLint:** Mitigated by keeping `Assets/Scripts/Core/` untouched and running `npx vitest run`, `npm run typecheck`, and `npm run lint` after final integration.

### 8.2 Verification Acceptance Criteria
1. **SVG Structural Checks:** Valid XML, `<= 2` primitives inside `<g id="brand-mark">`, zero `<image>` or external `<link>` tags, zero live `<text>` tags in lockup SVGs, and strict hex allowlist (`#0B0F14`, `#F8FAFC`, `#D99B26`, `#E8EEF2`).
2. **Raster Pixel Checks (`16..1024 px`, `960×256`, & `Assets/Textures/peliprism_lens_icon_1024.png`):**
   - Exact image dimensions match target size (`N×N` for icons, `960×256` for lockups).
   - At `16×16 px` (scaled optical center `(10.00, 9.375)`): central void pixel `(10, 9)` matches `#0B0F14` (RGB Euclidean distance `<= 35`), aperture ring sample `(12, 9)` (`r ≈ 2.69 px` from optical center) matches `#F8FAFC` (`<= 45`), clear-gap sample `(6, 7)` (`r ≈ 4.31 px` along `210°`) matches `#0B0F14` (`<= 35`), and crescent peak sample `(4, 6)` (`r ≈ 6.50 px` along `210°`) matches `#D99B26` (`<= 45`).
   - Non-background icon margin `>= 10%` on `peliprism-icon-{16..1024}.png` (`>= 1.5 px` at `16×16`) and on `Assets/Textures/peliprism_lens_icon_1024.png` (`>= 102 px` margin from edge to mark pixels, with `(0, 0)` corner pixel equal to `#0B0F14` alpha `255` confirming `rx="0"` full-bleed).
   - `peliprism-icon-{16..1024}.png` outer corner `(0, 0)` has `alpha <= 8` (confirming `rx="28"` transparent corners under Lanczos resampling).
3. **Visual Inspection Gate:** Read rendered PNGs (`16`, `64`, `512`, `1024`, `peliprism_lens_icon_1024.png`, and `960×256` dark/light lockups) via `read_file` to confirm clean anti-aliasing, balanced centering, crisp radial prism tips, and legible typography.
4. **Repo Regression Gate:** `npx vitest run` (`24/24` pass), `npm run typecheck`, and `npm run lint` pass cleanly in `build/peliprism-ar`.

---

## 9. Phased Execution & Actionable Steps

Execute one phase per atomic task in `/ralph-loop`:

1. **Phase 1 — Generator Script & SVG Masters:**
   - Create `scripts/generate_brand_assets.py` implementing exact parametric SVG generation (`§4.1`), `fontTools` `<path>` glyph extraction (`§5.2`), headless Edge/Chrome + Pillow rasterization (`§8.1`), and `--verify-only` checks (`§8.2`).
   - Run `python scripts/generate_brand_assets.py --svg-only` and verify all 7 SVG files in `devpost/brand/` pass `§8.2` Item 1.
2. **Phase 2 — Raster PNG Exports & Legibility Verification:**
   - Run `python scripts/generate_brand_assets.py` to export all 9 icon PNGs (`16..1024`) and both `960×256` lockup PNGs in `devpost/brand/exports/`.
   - Pass all `§8.2` Item 2 pixel assertions and visually inspect rendered PNGs (`§8.2` Item 3).
3. **Phase 3 — Lens Studio `1024×1024` Icon Export:**
   - Export and verify `Assets/Textures/peliprism_lens_icon_1024.png` (`rx="0"` full-bleed `#0B0F14` background, `1024×1024` PNG, opaque `(0,0)` corner, `>= 102 px` mark margin).
4. **Phase 4 — Documentation Integration & Repo Regression Gate:**
   - Insert `<picture>` lockup markup (`§5.4`) into `README.md` above `# PeliPrism AR`.
   - Append `### 3.4 Brand & Repository Identity Tokens (Non-Runtime)` into `docs/02-design/DESIGN_SYSTEM.md` after line 78 (`§3.3`).
   - Run `python scripts/generate_brand_assets.py --verify-only`, `npx vitest run`, `npm run typecheck`, and `npm run lint`.
