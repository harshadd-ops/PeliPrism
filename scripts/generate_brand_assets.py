#!/usr/bin/env python3
"""Deterministic SVG brand kit generator, headless Chromium rasterizer, and pixel verifier for PeliPrism AR."""

from __future__ import annotations

import argparse
import math
import os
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

OBSIDIAN = "#0B0F14"
PAPER = "#F8FAFC"
CERULEAN = "#4E94B2"
WAVEGUIDE_WHITE = "#E8EEF2"

ICON_SIZES = [16, 24, 32, 48, 64, 128, 256, 512, 1024]

# Apple superellipse squircle (64..448 inside 512x512)
SQUIRCLE_D = (
    "M256 64C389.7 64 448 122.3 448 256C448 389.7 389.7 448 256 448"
    "C122.3 448 64 389.7 64 256C64 122.3 122.3 64 256 64Z"
)
DATUM_D = (
    "M256 88C372.6 88 424 139.4 424 256C424 372.6 372.6 424 256 424"
    "C139.4 424 88 372.6 88 256C88 139.4 139.4 88 256 88Z"
)
RIM_D = (
    "M256 67C387.5 67 445 124.5 445 256C445 387.5 387.5 445 256 445"
    "C124.5 445 67 387.5 67 256C67 124.5 124.5 67 256 67Z"
)

# Centered optical aperture ring (r_out=66, r_in=32) at (256, 256)
APERTURE_RING_D = (
    "M 256 190 A 66 66 0 1 0 256 322 A 66 66 0 1 0 256 190 Z "
    "M 256 224 A 32 32 0 1 1 256 288 A 32 32 0 1 1 256 224 Z"
)


def filleted_arc_path(
    cx: float,
    cy: float,
    r_in: float,
    r_out: float,
    a_start_deg: float,
    a_end_deg: float,
    fillet: float = 4.2,
) -> str:
    """Construct concentric peripheral collector arc with machined corner fillets."""
    d_in = math.degrees(fillet / r_in)
    d_out = math.degrees(fillet / r_out)
    a1, a2 = a_start_deg, a_end_deg

    def pt(r: float, deg: float) -> tuple[float, float]:
        rad = math.radians(deg)
        return (cx + r * math.cos(rad), cy + r * math.sin(rad))

    p_in_s_arc = pt(r_in, a1 + d_in)
    p_in_e_arc = pt(r_in, a2 - d_in)
    p_in_e_rad = pt(r_in + fillet, a2)
    p_out_e_rad = pt(r_out - fillet, a2)
    p_out_e_arc = pt(r_out, a2 - d_out)
    p_out_s_arc = pt(r_out, a1 + d_out)
    p_out_s_rad = pt(r_out - fillet, a1)
    p_in_s_rad = pt(r_in + fillet, a1)

    large = 1 if abs(a2 - a1) > 180 else 0
    return (
        f"M {p_in_s_arc[0]:.2f} {p_in_s_arc[1]:.2f} "
        f"A {r_in} {r_in} 0 {large} 1 {p_in_e_arc[0]:.2f} {p_in_e_arc[1]:.2f} "
        f"A {fillet} {fillet} 0 0 0 {p_in_e_rad[0]:.2f} {p_in_e_rad[1]:.2f} "
        f"L {p_out_e_rad[0]:.2f} {p_out_e_rad[1]:.2f} "
        f"A {fillet} {fillet} 0 0 0 {p_out_e_arc[0]:.2f} {p_out_e_arc[1]:.2f} "
        f"A {r_out} {r_out} 0 {large} 0 {p_out_s_arc[0]:.2f} {p_out_s_arc[1]:.2f} "
        f"A {fillet} {fillet} 0 0 0 {p_out_s_rad[0]:.2f} {p_out_s_rad[1]:.2f} "
        f"L {p_in_s_rad[0]:.2f} {p_in_s_rad[1]:.2f} "
        f"A {fillet} {fillet} 0 0 0 {p_in_s_arc[0]:.2f} {p_in_s_arc[1]:.2f} Z"
    )


LEFT_ARC_D = filleted_arc_path(256.0, 256.0, 112.0, 142.0, 128.0, 232.0, fillet=4.2)
RIGHT_ARC_D = filleted_arc_path(256.0, 256.0, 112.0, 142.0, -52.0, 52.0, fillet=4.2)


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def rgb_distance(rgb_a: tuple[int, int, int], rgb_b: tuple[int, int, int]) -> float:
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(rgb_a, rgb_b)))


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


def shared_defs(prefix: str, light_wings: bool = False) -> str:
    """Return sculpted anodized-obsidian / brushed-platinum / optical-cerulean SVG defs."""
    if light_wings:
        wing_grad = (
            f'    <linearGradient id="{prefix}-wings" x1="25%" y1="0%" x2="75%" y2="100%">\n'
            '      <stop offset="0%" stop-color="#282A32"/>\n'
            '      <stop offset="45%" stop-color="#1B1C22"/>\n'
            '      <stop offset="100%" stop-color="#101115"/>\n'
            "    </linearGradient>\n"
            f'    <linearGradient id="{prefix}-wings-rim" x1="50%" y1="0%" x2="50%" y2="100%">\n'
            '      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>\n'
            '      <stop offset="40%" stop-color="#FFFFFF" stop-opacity="0.06"/>\n'
            '      <stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>\n'
            "    </linearGradient>\n"
            f'    <linearGradient id="{prefix}-optics" x1="210" y1="190" x2="302" y2="322" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#5BA3C2"/>\n'
            '      <stop offset="48%" stop-color="#387998"/>\n'
            '      <stop offset="100%" stop-color="#1F4E66"/>\n'
            "    </linearGradient>\n"
            f'    <linearGradient id="{prefix}-optics-rim" x1="256" y1="190" x2="256" y2="322" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.55"/>\n'
            '      <stop offset="50%" stop-color="#387998" stop-opacity="0.15"/>\n'
            '      <stop offset="100%" stop-color="#0F2D3D" stop-opacity="0.35"/>\n'
            "    </linearGradient>\n"
            f'    <radialGradient id="{prefix}-glow" cx="256" cy="256" r="102" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#387998" stop-opacity="0.16"/>\n'
            '      <stop offset="100%" stop-color="#387998" stop-opacity="0"/>\n'
            "    </radialGradient>"
        )
    else:
        wing_grad = (
            f'    <linearGradient id="{prefix}-wings" x1="140" y1="120" x2="372" y2="392" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#FFFFFF"/>\n'
            '      <stop offset="55%" stop-color="#E4E4E9"/>\n'
            '      <stop offset="100%" stop-color="#9E9EA9"/>\n'
            "    </linearGradient>\n"
            f'    <linearGradient id="{prefix}-wings-rim" x1="256" y1="110" x2="256" y2="402" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.90"/>\n'
            '      <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.20"/>\n'
            '      <stop offset="100%" stop-color="#9EA1AB" stop-opacity="0.25"/>\n'
            "    </linearGradient>\n"
            f'    <linearGradient id="{prefix}-optics" x1="210" y1="190" x2="302" y2="322" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#88C8E3"/>\n'
            '      <stop offset="45%" stop-color="#4B92B0"/>\n'
            '      <stop offset="100%" stop-color="#255A73"/>\n'
            "    </linearGradient>\n"
            f'    <linearGradient id="{prefix}-optics-rim" x1="256" y1="190" x2="256" y2="322" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.72"/>\n'
            '      <stop offset="50%" stop-color="#5299B8" stop-opacity="0.18"/>\n'
            '      <stop offset="100%" stop-color="#0F2D3D" stop-opacity="0.40"/>\n'
            "    </linearGradient>\n"
            f'    <radialGradient id="{prefix}-glow" cx="256" cy="256" r="102" gradientUnits="userSpaceOnUse">\n'
            '      <stop offset="0%" stop-color="#5299B8" stop-opacity="0.26"/>\n'
            '      <stop offset="100%" stop-color="#5299B8" stop-opacity="0"/>\n'
            "    </radialGradient>"
        )

    return (
        f'    <radialGradient id="{prefix}-stage" cx="256" cy="210" r="280" gradientUnits="userSpaceOnUse">\n'
        '      <stop offset="0%" stop-color="#19191d"/>\n'
        '      <stop offset="60%" stop-color="#0d0d10"/>\n'
        '      <stop offset="100%" stop-color="#060608"/>\n'
        "    </radialGradient>\n"
        f'    <linearGradient id="{prefix}-bg" x1="120" y1="64" x2="392" y2="448" gradientUnits="userSpaceOnUse">\n'
        '      <stop offset="0%" stop-color="#292930"/>\n'
        '      <stop offset="48%" stop-color="#141418"/>\n'
        '      <stop offset="100%" stop-color="#070709"/>\n'
        "    </linearGradient>\n"
        f'    <linearGradient id="{prefix}-rim" x1="256" y1="64" x2="256" y2="448" gradientUnits="userSpaceOnUse">\n'
        '      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.48"/>\n'
        '      <stop offset="38%" stop-color="#ffffff" stop-opacity="0.12"/>\n'
        '      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>\n'
        "    </linearGradient>\n"
        f'    <radialGradient id="{prefix}-well" cx="256" cy="176" r="220" gradientUnits="userSpaceOnUse">\n'
        '      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.075"/>\n'
        '      <stop offset="70%" stop-color="#ffffff" stop-opacity="0.01"/>\n'
        '      <stop offset="100%" stop-color="#000000" stop-opacity="0.28"/>\n'
        "    </radialGradient>\n"
        f'    <filter id="{prefix}-grain" x="0%" y="0%" width="100%" height="100%">\n'
        '      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="7" result="noise"/>\n'
        '      <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.04 0" in="noise" result="softNoise"/>\n'
        '      <feComposite in="softNoise" in2="SourceGraphic" operator="in"/>\n'
        "    </filter>\n"
        f'    <clipPath id="{prefix}-clip">\n'
        f'      <path d="{SQUIRCLE_D}"/>\n'
        "    </clipPath>\n"
        f"{wing_grad}"
    )


def build_symbol_paths(prefix: str, flat_wings: str | None = None, flat_core: str | None = None, transform: str | None = None) -> str:
    tf = f' transform="{transform}"' if transform else ""
    if flat_wings and flat_core:
        return (
            f'  <g id="brand-mark"{tf}>\n'
            f'    <path d="{LEFT_ARC_D}" fill="{flat_wings}" />\n'
            f'    <path d="{RIGHT_ARC_D}" fill="{flat_wings}" />\n'
            f'    <path d="{APERTURE_RING_D}" fill="{flat_core}" fill-rule="evenodd" />\n'
            "  </g>"
        )
    return (
        f'  <g id="brand-mark"{tf}>\n'
        f'    <path d="{LEFT_ARC_D}" fill="url(#{prefix}-wings)" stroke="url(#{prefix}-wings-rim)" stroke-width="1.3" stroke-linejoin="round" />\n'
        f'    <path d="{RIGHT_ARC_D}" fill="url(#{prefix}-wings)" stroke="url(#{prefix}-wings-rim)" stroke-width="1.3" stroke-linejoin="round" />\n'
        f'    <path d="{APERTURE_RING_D}" fill="url(#{prefix}-optics)" fill-rule="evenodd" stroke="url(#{prefix}-optics-rim)" stroke-width="1.4" />\n'
        "  </g>"
    )


def build_monolith_svg(with_stage: bool) -> str:
    p = "pp"
    defs = shared_defs(p, light_wings=False)
    stage_rect = f'  <rect width="512" height="512" fill="url(#{p}-stage)" />\n' if with_stage else ""
    # Scale squircle to fill 480x480 when transparent-corner icon, or 384x384 on full dark stage
    vessel_tf = "" if with_stage else ' transform="translate(256, 256) scale(1.25) translate(-256, -256)"'
    mark_tf = None if with_stage else "translate(256, 256) scale(1.18) translate(-256, -256)"

    vessel = (
        f'  <g id="monolith-vessel"{vessel_tf}>\n'
        f'    <path d="{SQUIRCLE_D}" fill="url(#{p}-bg)" />\n'
        f'    <g clip-path="url(#{p}-clip)">\n'
        f'      <rect x="64" y="64" width="384" height="384" fill="url(#{p}-well)" />\n'
        f'      <rect x="64" y="64" width="384" height="384" fill="#ffffff" filter="url(#{p}-grain)" />\n'
        f'      <circle cx="256" cy="256" r="102" fill="url(#{p}-glow)" />\n'
        "    </g>\n"
        f'    <path d="{DATUM_D}" stroke="#ffffff" stroke-opacity="0.06" stroke-width="3" />\n'
        f'    <path d="{RIM_D}" stroke="url(#{p}-rim)" stroke-width="5" />\n'
        "  </g>\n"
    )
    mark = build_symbol_paths(p, transform=mark_tf)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" fill="none">\n'
        f"  <defs>\n{defs}\n  </defs>\n"
        f"{stage_rect}{vessel}{mark}\n"
        "</svg>\n"
    )


def build_bare_symbol_svg(light_mode: bool = False, flat_wings: str | None = None, flat_core: str | None = None) -> str:
    tf = "translate(256, 256) scale(1.45) translate(-256, -256)"
    if flat_wings and flat_core:
        mark = build_symbol_paths("pp", flat_wings=flat_wings, flat_core=flat_core, transform=tf)
        return (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" fill="none">\n'
            f"{mark}\n"
            "</svg>\n"
        )
    p = "pp"
    defs = shared_defs(p, light_wings=light_mode)
    mark = build_symbol_paths(p, transform=tf)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" fill="none">\n'
        f"  <defs>\n{defs}\n  </defs>\n"
        f'  <circle cx="256" cy="256" r="138" fill="url(#{p}-glow)" />\n'
        f"{mark}\n"
        "</svg>\n"
    )


def build_lockup_svg(dark_mode: bool, bold_font: Path, semibold_font: Path) -> str:
    """Build 480x128 horizontal lockup SVG with sculpted bare symbol + outlined typography."""
    p = "pp"
    defs = shared_defs(p, light_wings=not dark_mode)
    if dark_mode:
        word_grad = (
            f'    <linearGradient id="{p}-word" x1="50%" y1="0%" x2="50%" y2="100%">\n'
            '      <stop offset="0%" stop-color="#FFFFFF"/>\n'
            '      <stop offset="100%" stop-color="#E4E5EC"/>\n'
            "    </linearGradient>"
        )
        divider_fill = PAPER
    else:
        word_grad = (
            f'    <linearGradient id="{p}-word" x1="50%" y1="0%" x2="50%" y2="100%">\n'
            '      <stop offset="0%" stop-color="#23252C"/>\n'
            '      <stop offset="100%" stop-color="#121317"/>\n'
            "    </linearGradient>"
        )
        divider_fill = "#18191F"

    baseline_y = 83.0
    peli_paths, peli_end_x = outline_text_paths(
        bold_font, "PeliPrism", cap_px=38.0, start_x=132.0, baseline_y=baseline_y, tracking_em=-0.02
    )
    divider_x = round(peli_end_x + 15.0, 2)
    ar_start_x = round(divider_x + 17.0, 2)
    ar_paths, _ = outline_text_paths(
        semibold_font, "AR", cap_px=30.0, start_x=ar_start_x, baseline_y=baseline_y, tracking_em=0.08
    )

    # Scale 512x512 symbol (radius 142 -> diameter 284) to ~94px height inside (16..112, 16..112)
    mark_tf = "translate(64, 64) scale(0.32) translate(-256, -256)"
    mark = build_symbol_paths(p, transform=mark_tf)
    peli_elems = "\n".join(f'    <path d="{d}" fill="url(#{p}-word)" />' for d in peli_paths)
    divider_elem = (
        f'    <rect x="{divider_x}" y="47" width="2" height="36" rx="1" fill="{divider_fill}" fill-opacity="0.30" />'
    )
    ar_elems = "\n".join(f'    <path d="{d}" fill="url(#{p}-word)" />' for d in ar_paths)

    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 128" width="480" height="128" fill="none">\n'
        f"  <defs>\n{defs}\n{word_grad}\n  </defs>\n"
        f"{mark}\n"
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
        BRAND_DIR / "peliprism-mark-tile.svg": build_monolith_svg(with_stage=False),
        BRAND_DIR / "peliprism-mark-stage.svg": build_monolith_svg(with_stage=True),
        BRAND_DIR / "peliprism-mark-dark.svg": build_bare_symbol_svg(light_mode=False),
        BRAND_DIR / "peliprism-mark-light.svg": build_bare_symbol_svg(light_mode=True),
        BRAND_DIR / "peliprism-mark-mono-dark.svg": build_bare_symbol_svg(flat_wings=OBSIDIAN, flat_core=OBSIDIAN),
        BRAND_DIR / "peliprism-mark-mono-light.svg": build_bare_symbol_svg(flat_wings=PAPER, flat_core=PAPER),
        BRAND_DIR / "peliprism-mark-waveguide.svg": build_bare_symbol_svg(flat_wings=WAVEGUIDE_WHITE, flat_core=CERULEAN),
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

    rasterize_svg_via_chromium(browser, svg_map[BRAND_DIR / "peliprism-mark-stage.svg"], 1024, 1024, LENS_ICON_PATH)


def verify_svgs(svg_paths: Iterable[Path]) -> None:
    for svg_path in svg_paths:
        assert svg_path.is_file(), f"Missing SVG: {svg_path}"
        raw = svg_path.read_text(encoding="utf-8")
        root = ET.fromstring(raw)

        for elem in root.iter():
            tag = elem.tag.split("}")[-1]
            assert tag not in {"text", "tspan", "image", "link"}, f"Forbidden <{tag}> in {svg_path.name}"
            if svg_path.name == "peliprism-mark-waveguide.svg":
                assert tag not in {"linearGradient", "radialGradient", "filter"}, (
                    f"Waveguide SVG must not contain <{tag}>"
                )

        mark_groups = [e for e in root.iter() if e.attrib.get("id") == "brand-mark"]
        assert len(mark_groups) == 1, f"Expected 1 #brand-mark group in {svg_path.name}"
        primitives = list(mark_groups[0])
        assert len(primitives) == 3, f"Expected 3 mark primitives in {svg_path.name}, got {len(primitives)}"


def verify_rasters() -> None:
    obs_rgb = hex_to_rgb(OBSIDIAN)
    paper_rgb = hex_to_rgb(PAPER)

    for size in ICON_SIZES:
        p = EXPORTS_DIR / f"peliprism-icon-{size}.png"
        assert p.is_file(), f"Missing icon export: {p}"
        with Image.open(p) as img:
            assert img.size == (size, size), f"{p.name} size {img.size} != {(size, size)}"
            rgba = img.convert("RGBA")
            alpha_00 = rgba.getpixel((0, 0))[3]
            assert alpha_00 <= 8, f"{p.name} corner (0,0) expected transparent squircle (alpha={alpha_00})"

    # 16x16 symmetrical foveal-aperture & platinum/sapphire separation checks at center (8, 8)
    with Image.open(EXPORTS_DIR / "peliprism-icon-16.png") as img16:
        arr = np.asarray(img16.convert("RGBA"))
        void_px = tuple(int(v) for v in arr[8, 8, :3])
        assert max(void_px) <= 75, f"16px center fovea void (8,8)={void_px} not dark"

        # Sapphire ring check along middle row (around x=6 and x=9)
        left_sapphire = arr[8, 6, :3]
        right_sapphire = arr[8, 9, :3]
        assert int(left_sapphire[2]) > int(left_sapphire[0]) + 15, f"16px left sapphire (6,8)={tuple(left_sapphire)}"
        assert int(right_sapphire[2]) > int(right_sapphire[0]) + 15, f"16px right sapphire (9,8)={tuple(right_sapphire)}"
        assert int(void_px[2]) + 40 < int(left_sapphire[2]), "16px fovea void not darker than sapphire ring"

        # Platinum peripheral collector wings around x=3 and x=12
        left_wing = tuple(int(v) for v in arr[8, 3, :3])
        right_wing = tuple(int(v) for v in arr[8, 12, :3])
        assert min(left_wing) >= 150, f"16px left platinum wing (3,8)={left_wing} too dark"
        assert min(right_wing) >= 150, f"16px right platinum wing (12,8)={right_wing} too dark"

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

    assert LENS_ICON_PATH.is_file(), f"Missing Lens icon: {LENS_ICON_PATH}"
    with Image.open(LENS_ICON_PATH) as licon:
        assert licon.size == (1024, 1024), f"Lens icon size {licon.size} != (1024, 1024)"
        arr_l = np.asarray(licon.convert("RGBA"))
        assert arr_l[0, 0, 3] == 255 and max(arr_l[0, 0, :3]) <= 20, f"Lens icon corner (0,0)={arr_l[0,0]}"
        bright_mask = np.min(arr_l[:, :, :3], axis=2) > 90
        lys, lxs = np.where(bright_mask)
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
        BRAND_DIR / "peliprism-mark-stage.svg",
        BRAND_DIR / "peliprism-mark-dark.svg",
        BRAND_DIR / "peliprism-mark-light.svg",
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
