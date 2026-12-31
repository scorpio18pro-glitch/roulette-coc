#!/usr/bin/env python3
"""
Optimize all Clash of Clans PNG assets in ./assets/ into lightweight 256x256 WebP
images in ./assets/optimized/ for fast loading on mobile, desktop, and OBS.
Uses parallel threads and skips already up-to-date WebP outputs.
"""

from __future__ import annotations

import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
OUT_DIR = ASSETS_DIR / "optimized"
MAX_SIZE = (256, 256)
WEBP_QUALITY = 84


def slugify_stem(stem: str) -> str:
    """Convert Supercell filenames into clean, URL-safe slugs."""
    s = stem.strip().lower()
    s = re.sub(r"^icon_hv_", "", s)
    s = re.sub(r"_new$", "", s)
    s = s.replace(".", "")
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return s


def process_one(src: Path) -> tuple[str, str, int, int, bool]:
    slug = slugify_stem(src.stem)
    dest = OUT_DIR / f"{slug}.webp"
    before_bytes = src.stat().st_size

    if dest.exists() and dest.stat().st_mtime >= src.stat().st_mtime:
        return slug, dest.name, before_bytes, dest.stat().st_size, True

    with Image.open(src) as img:
        rgba = img.convert("RGBA")
        rgba.thumbnail(MAX_SIZE, Image.Resampling.LANCZOS)
        rgba.save(dest, format="WEBP", quality=WEBP_QUALITY, method=5)

    return slug, dest.name, before_bytes, dest.stat().st_size, False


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
    converted = 0

    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(process_one, png_files))

    for slug, dest_name, before_bytes, after_bytes, skipped in results:
        total_before += before_bytes
        total_after += after_bytes
        manifest[slug] = f"./assets/optimized/{dest_name}"
        if not skipped:
            converted += 1
            print(f"NEW  {dest_name:44s} {before_bytes / 1024:8.1f} KB -> {after_bytes / 1024:5.1f} KB")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, sort_keys=True), encoding="utf-8")

    ratio = (1 - total_after / total_before) * 100 if total_before else 0
    print("-" * 80)
    print(
        f"Total {len(png_files)} icons ({converted} newly converted): "
        f"{total_before / (1024 * 1024):.2f} MB -> {total_after / 1024:.1f} KB "
        f"({ratio:.1f}% reduction)"
    )


if __name__ == "__main__":
    optimize_assets()
