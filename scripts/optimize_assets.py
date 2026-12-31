#!/usr/bin/env python3
"""
Optimize all Clash of Clans PNG assets in ./assets/ into lightweight 256x256 WebP
images in ./assets/optimized/ for fast loading on mobile, desktop, and OBS.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
OUT_DIR = ASSETS_DIR / "optimized"
MAX_SIZE = (256, 256)
WEBP_QUALITY = 84


def slugify_stem(stem: str) -> str:
    """Convert Supercell filenames like 'Icon_HV_Spell_Lightning_new' into clean slugs."""
    s = stem.strip().lower()
    s = re.sub(r"^icon_hv_", "", s)
    s = re.sub(r"_new$", "", s)
    s = s.replace(".", "")
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return s


def optimize_assets() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    png_files = sorted(
        p for p in ASSETS_DIR.rglob("*.png")
        if OUT_DIR not in p.parents
    )

    if not png_files:
        print("No PNG files found in assets/.")
        return

    manifest: dict[str, str] = {}
    total_before = 0
    total_after = 0

    for src in png_files:
        slug = slugify_stem(src.stem)
        dest = OUT_DIR / f"{slug}.webp"
        before_bytes = src.stat().st_size
        total_before += before_bytes

        with Image.open(src) as img:
            rgba = img.convert("RGBA")
            # Trim transparent padding slightly? Better keep original framing so icons align consistently.
            rgba.thumbnail(MAX_SIZE, Image.Resampling.LANCZOS)
            rgba.save(dest, format="WEBP", quality=WEBP_QUALITY, method=6)

        after_bytes = dest.stat().st_size
        total_after += after_bytes
        manifest[slug] = f"./assets/optimized/{dest.name}"
        print(
            f"{src.name:42s} -> {dest.name:30s} "
            f"{before_bytes / 1024:8.1f} KB -> {after_bytes / 1024:5.1f} KB"
        )

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, sort_keys=True), encoding="utf-8")

    ratio = (1 - total_after / total_before) * 100 if total_before else 0
    print("-" * 92)
    print(
        f"Optimized {len(png_files)} icons: "
        f"{total_before / (1024 * 1024):.2f} MB -> {total_after / 1024:.1f} KB "
        f"({ratio:.1f}% reduction)"
    )


if __name__ == "__main__":
    optimize_assets()
