#!/usr/bin/env python3
"""Deterministic SVG brand kit generator, headless Chromium rasterizer, and pixel verifier for PeliPrism AR."""

from __future__ import annotations

import argparse
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Iterable

import numpy as np
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
BRAND_DIR = REPO_ROOT / "devpost" / "brand"
EXPORTS_DIR = BRAND_DIR / "exports"
LENS_ICON_PATH = REPO_ROOT / "Assets" / "Textures" / "peliprism_lens_icon_1024.png"

# Canonical Brand Palette (BRAND_LOGO_SPEC.md §3.1)
OBSIDIAN = "#0B0F14"
PAPER = "#F8FAFC"
AMBER = "#D99B26"
WAVEGUIDE_WHITE = "#E8EEF2"
ALLOWED_HEXES = {OBSIDIAN, PAPER, AMBER, WAVEGUIDE_WHITE}

# Canonical Mark Geometry on 128x128 viewBox (BRAND_LOGO_SPEC.md §4.1)
APERTURE_PATH = (
    "M 80 47 A 28 28 0 1 0 80 103 A 28 28 0 1 0 80 47 Z "
    "M 80 60 A 15 15 0 1 1 80 90 A 15 15 0 1 1 80 60 Z"
)
CRESCENT_PATH = (
    "M 49.53 102.43 A 41 41 0 0 1 88.52 34.90 "
    "L 89.81 28.85 A 45 45 0 0 0 44.94 106.57 Z"
)

ICON_SIZES = [16, 24, 32, 48, 64, 128, 256, 512, 1024]


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def resolve_font_pair(font_dir: Path | None) -> tuple[Path, Path]:
    """Resolve Bold (700) and SemiBold (600) TTF files or fail hard."""
    candidates: list[tuple[Path, Path]] = []
    search_dir = font_dir or (Path(os.environ["PELIPRISM_FONT_DIR"]) if os.environ.get("PELIPRISM_FONT_DIR") else None)
    if search_dir is not None:
        candidates.append((search_dir / "NotoSans-Bold.ttf", search_dir / "NotoSans-SemiBold.ttf"))
    win_fonts = Path(r"C:\Windows\Fonts")
    candidates.append((win_fonts / "segoeuib.ttf", win_fonts / "seguisb.ttf"))

    for bold_path, semibold_path in candidates:
        if bold_path.is_file() and semibold_path.is_file():
            return bold_path, semibold_path

    raise FileNotFoundError(
        "Required font pair not found. Supply NotoSans-Bold.ttf/NotoSans-SemiBold.ttf via --font-dir "
        "or ensure C:\\Windows\\Fonts\\segoeuib.ttf and seguisb.ttf exist."
    )


def outline_text_paths(
    font_path: Path,
    text: str,
    cap_px: float,
    start_x: float,
    baseline_y: float,
    tracking_em: float,
) -> tuple[list[str], float]:
    """Convert text into deterministic SVG <path d='...'> strings using fontTools."""
    tt = TTFont(str(font_path))
    upm = float(tt["head"].unitsPerEm)
    cap_h = float(tt["OS/2"].sCapHeight)
    scale = cap_px / cap_h
    cmap = tt.getBestCmap()
    glyph_set = tt.getGlyphSet()
    hmtx = tt["hmtx"]

    paths: list[str] = []
    cursor_x = start_x
    for idx, ch in enumerate(text):
        glyph_name = cmap[ord(ch)]
        svg_pen = SVGPathPen(glyph_set)
        t_pen = TransformPen(svg_pen, (scale, 0.0, 0.0, -scale, cursor_x, baseline_y))
        glyph_set[glyph_name].draw(t_pen)
        d = svg_pen.getCommands()
        if d:
            paths.append(d)
        adv_width, _ = hmtx[glyph_name]
        cursor_x += adv_width * scale
        if idx < len(text) - 1:
            cursor_x += tracking_em * upm * scale

    return paths, cursor_x


def build_mark_group(aperture_fill: str, crescent_fill: str, transform: str | None = None) -> str:
    tf = f' transform="{transform}"' if transform else ""
    return (
        f'  <g id="brand-mark"{tf}>\n'
        f'    <path d="{APERTURE_PATH}" fill="{aperture_fill}" fill-rule="evenodd" />\n'
        f'    <path d="{CRESCENT_PATH}" fill="{crescent_fill}" />\n'
        f"  </g>"
    )


def build_icon_svg(
    aperture_fill: str,
    crescent_fill: str,
    bg_fill: str | None = None,
    rx: int = 28,
) -> str:
    bg_elem = f'  <rect x="0" y="0" width="128" height="128" rx="{rx}" fill="{bg_fill}" />\n' if bg_fill else ""
    mark = build_mark_group(aperture_fill, crescent_fill)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" fill="none">\n'
        f"{bg_elem}{mark}\n"
        "</svg>\n"
    )


def build_lockup_svg(
    dark_mode: bool,
    bold_font: Path,
    semibold_font: Path,
) -> str:
    """Build 480x128 horizontal lockup SVG with outlined wordmark glyphs."""
    baseline_y = 83.0
    peli_paths, peli_end_x = outline_text_paths(
        bold_font, "PeliPrism", cap_px=38.0, start_x=130.0, baseline_y=baseline_y, tracking_em=-0.02
    )
    divider_x = round(peli_end_x + 15.0, 2)
    ar_start_x = round(divider_x + 17.0, 2)
    ar_paths, _ = outline_text_paths(
        semibold_font, "AR", cap_px=30.0, start_x=ar_start_x, baseline_y=baseline_y, tracking_em=0.08
    )

    if dark_mode:
        tile_rect = ""
        text_fill = PAPER
    else:
        tile_rect = f'  <rect x="16" y="16" width="96" height="96" rx="21" fill="{OBSIDIAN}" />\n'
        text_fill = OBSIDIAN

    mark_group = build_mark_group(PAPER, AMBER, transform="translate(16, 16) scale(0.75)")
    peli_elems = "\n".join(f'    <path d="{d}" fill="{text_fill}" />' for d in peli_paths)
    divider_elem = (
        f'    <rect x="{divider_x}" y="47" width="2" height="36" rx="1" fill="{text_fill}" fill-opacity="0.35" />'
    )
    ar_elems = "\n".join(f'    <path d="{d}" fill="{text_fill}" />' for d in ar_paths)

    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 128" width="480" height="128" fill="none">\n'
        f"{tile_rect}{mark_group}\n"
        '  <g id="brand-wordmark">\n'
        f"{peli_elems}\n"
        f"{divider_elem}\n"
        f"{ar_elems}\n"
        "  </g>\n"
        "</svg>\n"
    )


def find_chromium() -> Path:
    candidates = [
        Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
        Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
    ]
    for p in candidates:
        if p.is_file():
            return p
    for cmd in ("msedge", "chrome", "google-chrome"):
        found = shutil.which(cmd)
        if found:
            return Path(found)
    raise FileNotFoundError("Neither Microsoft Edge nor Google Chrome executable was found for headless rasterization.")


def rasterize_svg_via_chromium(
    browser: Path,
    svg_content: str,
    width: int,
    height: int,
    out_png: Path,
    bg_hex: str | None = None,
) -> None:
    """Render SVG via headless Chromium at exact pixel viewport with optional solid background."""
    bg_css = bg_hex if bg_hex else "transparent"
    win_w = max(width, 640)
    win_h = max(height, 480)
    html = (
        "<!doctype html><html><head><meta charset='utf-8'><style>"
        f"html,body{{margin:0;padding:0;width:{width}px;height:{height}px;overflow:hidden;background:{bg_css};}}"
        f"svg{{display:block;width:{width}px;height:{height}px;}}"
        "</style></head><body>"
        f"{svg_content}"
        "</body></html>"
    )
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        html_path = tmp / "render.html"
        raw_png = tmp / "raw.png"
        html_path.write_text(html, encoding="utf-8")
        cmd = [
            str(browser),
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--hide-scrollbars",
            "--default-background-color=00000000",
            f"--window-size={win_w},{win_h}",
            "--force-device-scale-factor=1",
            f"--screenshot={raw_png}",
            html_path.as_uri(),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.returncode != 0 or not raw_png.is_file():
            raise RuntimeError(f"Chromium rasterization failed ({res.returncode}): {res.stderr}")
        out_png.parent.mkdir(parents=True, exist_ok=True)
        with Image.open(raw_png) as img:
            cropped = img.convert("RGBA").crop((0, 0, width, height))
            cropped.save(out_png, format="PNG")


def generate_svgs(font_dir: Path | None) -> dict[Path, str]:
    bold_font, semibold_font = resolve_font_pair(font_dir)
    BRAND_DIR.mkdir(parents=True, exist_ok=True)

    outputs: dict[Path, str] = {
        BRAND_DIR / "peliprism-mark-tile.svg": build_icon_svg(PAPER, AMBER, bg_fill=OBSIDIAN, rx=28),
        BRAND_DIR / "peliprism-mark-dark.svg": build_icon_svg(PAPER, AMBER, bg_fill=None),
        BRAND_DIR / "peliprism-mark-mono-dark.svg": build_icon_svg(OBSIDIAN, OBSIDIAN, bg_fill=None),
        BRAND_DIR / "peliprism-mark-mono-light.svg": build_icon_svg(PAPER, PAPER, bg_fill=None),
        BRAND_DIR / "peliprism-mark-waveguide.svg": build_icon_svg(WAVEGUIDE_WHITE, AMBER, bg_fill=None),
        BRAND_DIR / "peliprism-lockup-dark.svg": build_lockup_svg(True, bold_font, semibold_font),
        BRAND_DIR / "peliprism-lockup-light.svg": build_lockup_svg(False, bold_font, semibold_font),
    }
    for path, content in outputs.items():
        path.write_text(content, encoding="utf-8")
    return outputs


def generate_rasters(svg_map: dict[Path, str]) -> None:
    browser = find_chromium()
    EXPORTS_DIR.mkdir(parents=True, exist_ok=True)

    tile_1024 = EXPORTS_DIR / "peliprism-icon-1024.png"
    rasterize_svg_via_chromium(browser, svg_map[BRAND_DIR / "peliprism-mark-tile.svg"], 1024, 1024, tile_1024)
    with Image.open(tile_1024) as master_tile:
        for size in ICON_SIZES:
            if size == 1024:
                continue
            resized = master_tile.resize((size, size), Image.Resampling.LANCZOS)
            resized.save(EXPORTS_DIR / f"peliprism-icon-{size}.png", format="PNG")

    rasterize_svg_via_chromium(
        browser,
        svg_map[BRAND_DIR / "peliprism-lockup-dark.svg"],
        960,
        256,
        EXPORTS_DIR / "peliprism-lockup-dark-960.png",
        bg_hex=OBSIDIAN,
    )
    rasterize_svg_via_chromium(
        browser,
        svg_map[BRAND_DIR / "peliprism-lockup-light.svg"],
        960,
        256,
        EXPORTS_DIR / "peliprism-lockup-light-960.png",
        bg_hex=PAPER,
    )

    lens_svg = build_icon_svg(PAPER, AMBER, bg_fill=OBSIDIAN, rx=0)
    rasterize_svg_via_chromium(browser, lens_svg, 1024, 1024, LENS_ICON_PATH)


def rgb_distance(rgb_a: tuple[int, int, int], rgb_b: tuple[int, int, int]) -> float:
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(rgb_a, rgb_b)))


def verify_svgs(svg_paths: Iterable[Path]) -> None:
    hex_re = re.compile(r"#[0-9A-Fa-f]{6}")
    for svg_path in svg_paths:
        assert svg_path.is_file(), f"Missing SVG: {svg_path}"
        raw = svg_path.read_text(encoding="utf-8")
        root = ET.fromstring(raw)

        # Zero <text>, <image>, or <link>
        for elem in root.iter():
            tag = elem.tag.split("}")[-1]
            assert tag not in {"text", "tspan", "image", "link"}, f"Forbidden <{tag}> in {svg_path.name}"

        # Hex allowlist check
        found_hexes = {h.upper() for h in hex_re.findall(raw)}
        disallowed = found_hexes - ALLOWED_HEXES
        assert not disallowed, f"Disallowed hex colors {disallowed} in {svg_path.name}"

        # <= 2 primitives inside <g id="brand-mark">
        mark_groups = [e for e in root.iter() if e.attrib.get("id") == "brand-mark"]
        assert len(mark_groups) == 1, f"Expected 1 #brand-mark group in {svg_path.name}"
        primitives = list(mark_groups[0])
        assert len(primitives) <= 2, f"Expected <= 2 mark primitives in {svg_path.name}, got {len(primitives)}"


def verify_rasters() -> None:
    obs_rgb = hex_to_rgb(OBSIDIAN)
    paper_rgb = hex_to_rgb(PAPER)
    amber_rgb = hex_to_rgb(AMBER)

    for size in ICON_SIZES:
        p = EXPORTS_DIR / f"peliprism-icon-{size}.png"
        assert p.is_file(), f"Missing icon export: {p}"
        with Image.open(p) as img:
            assert img.size == (size, size), f"{p.name} size {img.size} != {(size, size)}"
            rgba = img.convert("RGBA")
            assert rgba.getpixel((0, 0))[3] <= 8, f"{p.name} corner (0,0) expected transparent rx=28 (alpha={rgba.getpixel((0, 0))[3]})"

    # 16x16 legibility & separation checks anchored at optical center (10.00, 9.375)
    with Image.open(EXPORTS_DIR / "peliprism-icon-16.png") as img16:
        arr = np.asarray(img16.convert("RGBA"))
        # Margin >= 10% (>= 1.5 px -> outermost 1 px ring must have zero PAPER/AMBER pixels)
        non_obs_mask = (np.linalg.norm(arr[:, :, :3].astype(float) - np.array(obs_rgb), axis=2) > 40.0) & (arr[:, :, 3] > 20)
        ys, xs = np.where(non_obs_mask)
        assert xs.min() >= 2 and xs.max() <= 13, f"16px horizontal margin violated: x in [{xs.min()}, {xs.max()}]"
        assert ys.min() >= 2 and ys.max() <= 13, f"16px vertical margin violated: y in [{ys.min()}, {ys.max()}]"

        void_px = tuple(int(v) for v in arr[9, 10, :3])
        ring_px = tuple(int(v) for v in arr[9, 12, :3])
        gap_px = tuple(int(v) for v in arr[7, 6, :3])
        crescent_px = tuple(int(v) for v in arr[6, 4, :3])

        assert rgb_distance(void_px, obs_rgb) <= 35.0, f"16px fovea void (10,9)={void_px} != OBSIDIAN"
        assert rgb_distance(ring_px, paper_rgb) <= 45.0, f"16px aperture ring (12,9)={ring_px} != PAPER"
        assert rgb_distance(gap_px, obs_rgb) <= 35.0, f"16px clear gap (6,7)={gap_px} != OBSIDIAN"
        assert rgb_distance(crescent_px, amber_rgb) <= 45.0, f"16px crescent peak (4,6)={crescent_px} != AMBER"

    # Lockup checks
    for name, expected_bg in [
        ("peliprism-lockup-dark-960.png", obs_rgb),
        ("peliprism-lockup-light-960.png", paper_rgb),
    ]:
        lp = EXPORTS_DIR / name
        assert lp.is_file(), f"Missing lockup export: {lp}"
        with Image.open(lp) as limg:
            assert limg.size == (960, 256), f"{name} size {limg.size} != (960, 256)"
            corner = limg.convert("RGBA").getpixel((0, 0))
            assert corner[3] == 255 and rgb_distance(corner[:3], expected_bg) <= 2.0, f"{name} corner {corner}"

    # Lens Studio full-bleed 1024x1024 icon check
    assert LENS_ICON_PATH.is_file(), f"Missing Lens icon: {LENS_ICON_PATH}"
    with Image.open(LENS_ICON_PATH) as licon:
        assert licon.size == (1024, 1024), f"Lens icon size {licon.size} != (1024, 1024)"
        arr_l = np.asarray(licon.convert("RGBA"))
        corner_l = tuple(int(v) for v in arr_l[0, 0, :3])
        assert arr_l[0, 0, 3] == 255 and rgb_distance(corner_l, obs_rgb) <= 2.0, f"Lens icon (0,0)={arr_l[0,0]}"
        non_obs_l = np.linalg.norm(arr_l[:, :, :3].astype(float) - np.array(obs_rgb), axis=2) > 40.0
        lys, lxs = np.where(non_obs_l)
        assert lxs.min() >= 102 and (1023 - lxs.max()) >= 102, f"Lens icon X margin < 102: [{lxs.min()}, {lxs.max()}]"
        assert lys.min() >= 102 and (1023 - lys.max()) >= 102, f"Lens icon Y margin < 102: [{lys.min()}, {lys.max()}]"


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate and verify PeliPrism AR brand assets.")
    parser.add_argument("--font-dir", type=Path, default=None, help="Directory with NotoSans-Bold.ttf & SemiBold.")
    parser.add_argument("--svg-only", action="store_true", help="Generate and verify SVGs only.")
    parser.add_argument("--verify-only", action="store_true", help="Run verification checks on existing outputs.")
    args = parser.parse_args()

    svg_files = [
        BRAND_DIR / "peliprism-mark-tile.svg",
        BRAND_DIR / "peliprism-mark-dark.svg",
        BRAND_DIR / "peliprism-mark-mono-dark.svg",
        BRAND_DIR / "peliprism-mark-mono-light.svg",
        BRAND_DIR / "peliprism-mark-waveguide.svg",
        BRAND_DIR / "peliprism-lockup-dark.svg",
        BRAND_DIR / "peliprism-lockup-light.svg",
    ]

    if args.verify_only:
        verify_svgs(svg_files)
        verify_rasters()
        print("OK: All SVG and raster brand verification checks passed.")
        return 0

    svg_map = generate_svgs(args.font_dir)
    verify_svgs(svg_map.keys())
    if args.svg_only:
        print("OK: SVG generation and verification passed.")
        return 0

    generate_rasters(svg_map)
    verify_rasters()
    print("OK: Full brand SVG + raster generation and verification passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
