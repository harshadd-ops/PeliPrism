# PeliPrism AR — Brand Mark & Logo Specification
> Project: PeliPrism AR · Owner: harshadd-ops · Status: Approved v2.0 (Monolith Optical Aperture) · Last updated: 2026-12-03
> Related: [Design System](./DESIGN_SYSTEM.md) · [UI Spec](./UI_SPEC.md) · [Project Brief](../00-overview/PROJECT_BRIEF.md) · [Devpost Design Brief](../../devpost/design-brief.md)

---

## 1. Problem Statement & Design Principle

`PeliPrism AR` (`build/peliprism-ar`) needs a canonical project mark, favicon/app icon suite, Lens Studio project icon, and GitHub/Devpost header lockup that matches the calm, sculpted hardware-monolith aesthetic of the project portfolio (`Mudra`, `Margdarshak`, `Talos`, `GallaVani`) while accurately expressing PeliPrism AR's optical physics.

Generic multi-color neon AR icons or lopsided caution-yellow arcs feel agitated and conflict with clinical low-vision restraint. Conversely, raw runtime HUD proportions (`0.45 cm` stroke on `8.00 cm` radius) vanish at `16×16 px`.

**Core Principle:** Construct a **bilaterally symmetrical, precision-machined optical mark** composed of strictly three geometric elements—two wide-field **peripheral collector arcs** (`104°` left and right arcs with `4.2`-unit machined corner fillets) cradling a centered **optical cerulean-sapphire aperture ring** around an **unobstructed open central fovea**—housed inside an anodized obsidian Apple superellipse squircle vessel for app/icon contexts and paired with a clean `PeliPrism | AR` wordmark for repository and Devpost headers.

---

## 2. Goals & Non-Goals

### 2.1 In-Scope Goals
1. **Canonical Symmetrical Mark (`512 × 512` viewBox):**
   - Two symmetrical wide-field peripheral collector arcs (`r_in = 112`, `r_out = 142`, spanning `128°..232°` left and `-52°..52°` right, `4.2`-unit corner fillets).
   - Centered optical aperture ring (`r_in = 32`, `r_out = 66`) leaving a `64`-unit (`12.5%`) unobstructed central fovea void and `46`-unit radial gap to the collector arcs.
2. **Monolith Vessel, Dark/Light Symbol & Monochrome/Waveguide Suite:**
   - **App/Icon Squircle (`peliprism-mark-tile.svg`):** Continuous Apple superellipse squircle (`64..448` inside `512×512`) with anodized obsidian gradient (`#292930 -> #141418 -> #070709`), specular rim bevel, subtle inner datum ring, brushed-platinum collector arcs (`#FFFFFF -> #E4E4E9 -> #9E9EA9`), and calm optical sapphire-cerulean center aperture (`#88C8E3 -> #4B92B0 -> #255A73`).
   - **Full-Bleed Stage Monolith (`peliprism-mark-stage.svg` & `Assets/Textures/peliprism_lens_icon_1024.png`):** Same superellipse monolith centered over `#060608 -> #19191D` stage for `1024×1024` Lens Studio / store icons.
   - **Bare Dark & Light Symbols (`peliprism-mark-dark.svg`, `peliprism-mark-light.svg`):** Standalone symbol scaled cleanly into `512×512` (`brushed platinum` on dark; `anodized obsidian #282A32 -> #101115` + deepened sapphire `#5BA3C2 -> #387998 -> #1F4E66` on light).
   - **Flat Monochrome & Additive Waveguide Vectors:** `peliprism-mark-mono-dark.svg` (`#0B0F14`), `peliprism-mark-mono-light.svg` (`#F8FAFC`), and `peliprism-mark-waveguide.svg` (`#E8EEF2` + `#4E94B2` on alpha-transparent canvas, zero gradients/filters).
   - **Dual-Theme Horizontal Lockups (`480×128`):** `peliprism-lockup-dark.svg` and `peliprism-lockup-light.svg` with outlined `fontTools` `<path>` `PeliPrism | AR` typography for `README.md` (`<picture>` dark/light switching) and `960×256` PNG exports.
3. **Raster Exports & Legibility Gate:** Export `[16, 24, 32, 48, 64, 128, 256, 512, 1024]` px PNGs, `960×256` lockups, and `Assets/Textures/peliprism_lens_icon_1024.png`, verified automatically for margins, foveal center openness, sapphire/platinum color separation at `16 px`, and visual inspection.
4. **Repository & Lens Integration:** Store brand assets in `devpost/brand/`, generator/verification script in `scripts/`, Lens icon PNG in `Assets/Textures/peliprism_lens_icon_1024.png`, and document tokens in `docs/02-design/DESIGN_SYSTEM.md` §3.4 and `README.md`.

### 2.2 Out-of-Scope Non-Goals
1. **Zero Runtime Mobility Changes:** Never modify `Assets/Scripts/Core/`, `PeliPrismConfig.ts`, `HorizonRingRenderer.ts`, `SikControlPillAdapter.ts`, or `State 0 CLEAR_PATH` (`0` HUD pixels during walking).
2. **No `.esproj` Hash Fabrication:** Do not manually edit `iconHash` or `videoPreviewHash` in `PeliPrismAR.esproj` (hashes are computed by Lens Studio `5.23.2` when assigning the icon in-editor, which also auto-creates `Assets/Textures/peliprism_lens_icon_1024.png.meta`).
3. **No Windows `Assets/` Case Collision:** Never create a lowercase `assets/` directory (on Windows NTFS `assets/` resolves into Lens Studio's `Assets/` directory).
4. **No `package.json` Native Bloat:** Do not add heavy native rasterization dependencies (`sharp`, `playwright`, `@resvg/resvg-js`) to `package.json` or `.github/workflows/ci.yml`.

---

## 3. Color System, WCAG Contrast & Waveguide Boundary

### 3.1 Brand Palette Tokens (Distinct from Runtime Safety Tokens)

Brand colors govern repository, Devpost, video intro, and app icon surfaces. They derive from PeliPrism AR's optical depth-clarity hue family (`--pp-cue-acquired` `#00F0FF` reduced in chroma to calm clinical sapphire-cerulean) while staying strictly separate from runtime safety tokens (`#FFB800`, `#FF5252`, `#00F0FF`, `#D9A05B` in `DESIGN_SYSTEM.md` §3.1).

| Token | Hex / Stop Range | Role | Contrast Notes |
| :--- | :--- | :--- | :--- |
| `--pp-brand-obsidian` | `#0B0F14` (monolith `#292930 → #141418 → #070709`) | Monolith vessel, light-mode wings & light-mode wordmark | `18.37:1` vs `#F8FAFC` / `19.22:1` vs `#FFFFFF` |
| `--pp-brand-paper` | `#F8FAFC` (platinum `#FFFFFF → #E4E4E9 → #9E9EA9`) | Dark-mode collector wings, dark-mode wordmark & light export canvas | `18.37:1` vs `#0B0F14` |
| `--pp-brand-cerulean` | `#4E94B2` (dark `#88C8E3 → #4B92B0 → #255A73`; light `#5BA3C2 → #387998 → #1F4E66`) | Centered optical aperture ring | `#4E94B2`: `5.68:1` on `#0B0F14`, `3.24:1` on `#F8FAFC`; `#387998`: `4.64:1` on `#F8FAFC` |
| `--pp-brand-waveguide-white` | `#E8EEF2` | Optional stationary `CMP-07` onboarding card wings (`F-10`) | `16.42:1` vs `#0B0F14`, `17.94:1` vs `#000000` (`DESIGN_SYSTEM.md` §3.1 compliant) |

### 3.2 Light/Dark Polarity Parity
Dark-surface variants use brushed platinum (`#FFFFFF → #9E9EA9`) collector arcs paired with `#88C8E3 → #255A73` optical sapphire. Light-surface variants invert the collector arcs to anodized obsidian (`#282A32 → #101115`) paired with deepened optical sapphire (`#5BA3C2 → #1F4E66`, passing WCAG AA/SC 1.4.11 on `#F8FAFC` and `#FFFFFF`), while `#F7F9FB` remains untouched for the v1 Clinic Portal (`DESIGN_SYSTEM.md` §3.3).

---

## 4. Exact Parametric Geometry & `16 px` Legibility Invariants

All symbol coordinates below use a **`512 × 512` SVG `viewBox="0 0 512 512"`** centered at **`(256.0, 256.0)`**:

### 4.1 Three-Element Symmetrical Construction
1. **Superellipse Squircle Vessel (Tiled & Stage Variants):**
   - Path: `M256 64C389.7 64 448 122.3 448 256C448 389.7 389.7 448 256 448C122.3 448 64 389.7 64 256C64 122.3 122.3 64 256 64Z`.
   - Includes `3 px` inner datum ring (`88..424`, `#FFFFFF` at `6%` opacity) and `5 px` top-lit specular rim bevel (`67..445`).
   - Note: In `peliprism-mark-tile.svg`, the squircle fills `16..496` (scale `1.25` from `64..448` around `(256, 256)`) with transparent outer corners so `16×16` icons fill the tile cleanly (`>= 1 px` transparent margin, `>= 2 px` inside the vessel to the arcs).
2. **Outer Peripheral Collector Arcs (`2` Symmetrical Primitives):**
   - Center `(256.0, 256.0)`, `r_in = 112.0`, `r_out = 142.0` (`30.0`-unit radial thickness), machined corner fillet `r_fillet = 4.2`.
   - Left arc spans `128°` to `232°` (`104°`); Right arc spans `-52°` to `+52°` (`104°`).
3. **Centered Optical Aperture Ring (`1` Primitive):**
   - Center `(256.0, 256.0)`, `r_out = 66.0`, `r_in = 32.0` (`34.0`-unit ring thickness, `64.0`-unit hollow fovea void, `46.0`-unit clear radial gap to the outer collector arcs).
   - SVG `<path fill-rule="evenodd">`: `M 256 190 A 66 66 0 1 0 256 322 A 66 66 0 1 0 256 190 Z M 256 224 A 32 32 0 1 1 256 288 A 32 32 0 1 1 256 224 Z`.

### 4.2 `16×16 px` Legibility & Separation Thresholds (`peliprism-icon-16.png`)
Because `peliprism-mark-tile.svg` scales the `64..448` squircle (`384` units) to `480` units (`×1.25`, leaving `16 px` outer margin in `512`), at `16×16 px` (`÷32` from `512`):
- Center `(8, 8)` sits inside the unobstructed dark fovea void (`max(R, G, B) <= 75`, strictly darker than the surrounding sapphire ring).
- Left & right collector arcs sit cleanly inside `[2..13]` with `>= 2 px` outer margin from image edges and `min(R, G, B) >= 165` platinum luminance.
- Optical sapphire ring sits cleanly between center void and dark gap (`B > R + 15` on left/right ring pixels).

---

## 5. Wordmark Lockup, Layout Coordinates & Typography Rules

1. **Exact Text & Casing:** `PeliPrism AR` (never `Peliprism`, `PELIPRISM`, or `PeliPrism-AR`).
2. **Font Sourcing & Deterministic `<path>` Outlining:** Use Python `fontTools` (`TTFont` + `SVGPathPen`) to convert every wordmark glyph into static `<path>` outlines—zero live `<text>` tags may remain in distributed lockup SVGs:
   - Primary font resolution: If `--font-dir` (or `PELIPRISM_FONT_DIR`) contains `NotoSans-Bold.ttf` and `NotoSans-SemiBold.ttf`, extract from those files (`DESIGN_SYSTEM.md` §4.2 primary Latin stack).
   - Verified host fallback: Otherwise extract from `C:\Windows\Fonts\segoeuib.ttf` (`PeliPrism`, Bold `700`) and `C:\Windows\Fonts\seguisb.ttf` (`AR`, SemiBold `600`).
   - Hard pre-flight failure: If neither font pair exists, exit with code `1`.
3. **Canonical `480 × 128` Horizontal Lockup Geometry (`viewBox="0 0 480 128"`):**
   - **Mark Group (`<g id="brand-mark">`):** Placed inside `x ∈ [16, 112], y ∈ [16, 112]` (`96 × 96` footprint).
     - `peliprism-lockup-dark.svg`: Anodized squircle tile (`16..112`) or bare platinum+sapphire symbol (`16..112`) — uses the bare high-contrast platinum + sapphire symbol (`scale 0.28` centered at `(64, 64)`) paired with brushed-platinum `#FFFFFF → #E4E5EC` `PeliPrism | AR` wordmark on transparent canvas (`peliprism-lockup-dark-960.png` on `#0B0F14`).
     - `peliprism-lockup-light.svg`: Bare anodized-obsidian + deep-sapphire symbol (`scale 0.28` centered at `(64, 64)`) paired with anodized-obsidian `#23252C → #121317` `PeliPrism | AR` wordmark on transparent canvas (`peliprism-lockup-light-960.png` on `#F8FAFC`).
   - **Wordmark Group (`<g id="brand-wordmark">`):**
     - `PeliPrism`: Bold `700`, cap-scaled to `38 px`, tracking `-0.02em`, baseline `y = 83`, starting at `x = 132`.
     - Vertical hairline divider: `2 px` wide (`y = 47..83`, `rx="1"`), `15 px` after `PeliPrism` end X, `fill-opacity="0.30"`.
     - `AR`: SemiBold `600`, cap-scaled to `30 px`, tracking `+0.08em`, baseline `y = 83`, starting `17 px` after divider X.
4. **Minimum Width & `README.md` Embedding:** Horizontal lockups are prohibited below `160 px` width. In `README.md`, insert above `# PeliPrism AR`:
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

| Action | Repository-Relative Path (inside `build/peliprism-ar/`) | Purpose |
| :--- | :--- | :--- |
| **Create** | `scripts/generate_brand_assets.py` | Deterministic SVG generator + headless Chromium (`msedge.exe` -> `chrome.exe`) & Pillow (`PIL`) rasterizer + pixel/margin verifier (`--svg-only` & `--verify-only`). |
| **Create** | `devpost/brand/peliprism-mark-tile.svg` | Canonical `512×512` transparent-corner anodized squircle monolith icon. |
| **Create** | `devpost/brand/peliprism-mark-stage.svg` | Full-bleed `512×512` dark-stage monolith icon (`#060608 → #19191D`). |
| **Create** | `devpost/brand/peliprism-mark-dark.svg` | Bare brushed-platinum + optical sapphire symbol on transparent canvas. |
| **Create** | `devpost/brand/peliprism-mark-light.svg` | Bare anodized-obsidian + optical sapphire symbol on transparent canvas. |
| **Create** | `devpost/brand/peliprism-mark-mono-dark.svg` | Flat `1`-color `#0B0F14` symbol on transparent canvas. |
| **Create** | `devpost/brand/peliprism-mark-mono-light.svg` | Flat `1`-color `#F8FAFC` symbol on transparent canvas. |
| **Create** | `devpost/brand/peliprism-mark-waveguide.svg` | Flat `#E8EEF2` + `#4E94B2` additive-safe symbol on transparent canvas (zero gradients/filters). |
| **Create** | `devpost/brand/peliprism-lockup-dark.svg` | `480×128` horizontal dark-mode lockup. |
| **Create** | `devpost/brand/peliprism-lockup-light.svg` | `480×128` horizontal light-mode lockup. |
| **Create** | `devpost/brand/exports/peliprism-icon-{16,24,32,48,64,128,256,512,1024}.png` | Transparent-corner squircle PNG exports across all 9 icon sizes. |
| **Create** | `devpost/brand/exports/peliprism-lockup-dark-960.png` | `960×256` dark-mode lockup PNG on `#0B0F14`. |
| **Create** | `devpost/brand/exports/peliprism-lockup-light-960.png` | `960×256` light-mode lockup PNG on `#F8FAFC`. |
| **Create** | `Assets/Textures/peliprism_lens_icon_1024.png` | Full-bleed `1024×1024` Lens Studio project/store icon (from `peliprism-mark-stage.svg`). |
| **Modify** | `README.md` | Insert `<picture>` theme-aware `PeliPrism AR` lockup banner immediately above `# PeliPrism AR`. |
| **Modify** | `docs/02-design/DESIGN_SYSTEM.md` | Append `### 3.4 Brand & Repository Identity Tokens (Non-Runtime)` preserving existing `§3.3` unchanged. |

---

## 7. Alternatives Considered

1. **Asymmetric `10 o'clock` Yellow / Cerulean Crescent:** Rejected after visual review because off-axis asymmetry lacked architectural calm and read as agitated/lopsided compared to the portfolio's centered monolith grammar (`Mudra`, `Margdarshak`, `Talos`, `GallaVani`).
2. **Flat Chalk-White + Rounded Rectangle (`rx="28"`):** Rejected because flat surfaces lacked the precision hardware depth (anodized superellipse gradient, specular rim bevel, brushed platinum) established in `Mudra` and `Margdarshak`.
3. **Adding `sharp`, `playwright`, or `puppeteer` to `package.json`:** Rejected to avoid modifying CI (`ci.yml`) when Windows provides Python `3.13` + `Pillow 12.2` + `NumPy` + `fontTools` + headless `msedge.exe` / `chrome.exe`.
4. **Storing Assets in `assets/brand/`:** Rejected due to Windows NTFS case-insensitive collision with Lens Studio's `Assets/` folder.

---

## 8. Verification & Phased Execution

1. **SVG Structural Gate:** Valid XML, `3` primitives inside `<g id="brand-mark">`, zero `<text>`, `<image>`, or `<link>` tags, and zero gradients/filters in `peliprism-mark-waveguide.svg`.
2. **Raster Pixel Gate:** Exact dimensions for all 9 icon sizes + `960×256` lockups + `1024×1024` Lens icon; `16×16` transparent outer corners (`alpha <= 8`), dark foveal center `(8, 8)` (`min(RGB) <= 45`), sapphire ring hue separation, and `>= 10%` Lens icon margin.
3. **Visual Inspection Gate:** Visually inspect `peliprism-icon-512.png`, `peliprism_lens_icon_1024.png`, and `peliprism-lockup-{dark,light}-960.png` via `read_file`.
4. **Repo Regression Gate:** `python scripts/generate_brand_assets.py --verify-only`, `npx vitest run` (`24/24`), `npm run typecheck`, and `npm run lint`.
