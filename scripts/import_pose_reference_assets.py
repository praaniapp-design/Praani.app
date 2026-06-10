#!/usr/bin/env python3
"""
Copy a folder of reference pose PNGs into assets/yoga/poses/ using normalized_poses.json.

Expected source names (primary):
  ForwardBendBigToe.png   -> assets/yoga/poses/forward-bend-big-toe.png

Also accepts slug filenames:
  forward-bend-big-toe.png

Usage (repo root):
  python scripts/import_pose_reference_assets.py "C:\\path\\to\\pose\\folder"
  python scripts/import_pose_reference_assets.py "C:\\path\\to\\pose\\folder" --dry-run
  python scripts/import_pose_reference_assets.py "C:\\path\\to\\pose\\folder" --report-only
"""

from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
POSES_JSON = REPO_ROOT / "data" / "yoga" / "normalized_poses.json"
OUT_DIR = REPO_ROOT / "assets" / "yoga" / "poses"
REPORT_PATH = REPO_ROOT / "pose-import-report.txt"


def load_poses() -> list[dict]:
    return json.loads(POSES_JSON.read_text(encoding="utf-8"))


def index_source_files(source: Path) -> dict[str, Path]:
    """Lowercase stem -> file path (first wins on collision)."""
    index: dict[str, Path] = {}
    for ext in ("*.png", "*.PNG", "*.webp", "*.WEBP"):
        for path in source.glob(ext):
            if not path.is_file():
                continue
            key = path.stem.lower()
            index.setdefault(key, path)
    return index


def find_source_for_pose(pose: dict, index: dict[str, Path]) -> Path | None:
    raw = pose["raw_name"]
    slug = pose["slug"]
    candidates = [
        raw.lower(),
        raw.replace("_", "").lower(),
        slug.lower(),
        slug.replace("-", "").lower(),
    ]
    for key in candidates:
        if key in index:
            return index[key]
    return None


def main() -> None:
    parser = argparse.ArgumentParser(description="Import reference pose PNGs into the app.")
    parser.add_argument("source_dir", type=Path, help="Folder with reference pose images")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print matches only; do not copy files",
    )
    parser.add_argument(
        "--report-only",
        action="store_true",
        help="Write pose-import-report.txt and exit (no copies)",
    )
    args = parser.parse_args()

    source = args.source_dir.expanduser().resolve()
    if not source.is_dir():
        raise SystemExit(f"Source folder not found: {source}")

    poses = load_poses()
    index = index_source_files(source)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    matched: list[tuple[str, str, Path]] = []
    missing: list[tuple[str, str]] = []
    used_sources: set[Path] = set()

    for pose in poses:
        src = find_source_for_pose(pose, index)
        dest_name = pose["image"]
        if src is None:
            missing.append((pose["slug"], pose["raw_name"]))
            continue
        matched.append((pose["slug"], dest_name, src))
        used_sources.add(src)

    extras = sorted(
        p.name for p in index.values() if p not in used_sources
    )

    lines = [
        f"Source: {source}",
        f"Poses in catalog: {len(poses)}",
        f"Source files found: {len(index)}",
        f"Matched: {len(matched)}",
        f"Missing from source: {len(missing)}",
        f"Extra in source (unused): {len(extras)}",
        "",
    ]

    if missing:
        lines.append("--- Missing (need these in source folder) ---")
        for slug, raw in missing:
            lines.append(f"  {raw}.png  (slug: {slug})")
        lines.append("")

    if extras:
        lines.append("--- Extra source files (no catalog match) ---")
        for name in extras[:50]:
            lines.append(f"  {name}")
        if len(extras) > 50:
            lines.append(f"  ... and {len(extras) - 50} more")
        lines.append("")

    if not args.dry_run and not args.report_only:
        for _slug, dest_name, src in matched:
            shutil.copy2(src, OUT_DIR / dest_name)

    lines.append("--- Sample matches ---")
    for slug, dest_name, src in matched[:10]:
        lines.append(f"  {src.name} -> {dest_name} ({slug})")

    report = "\n".join(lines)
    REPORT_PATH.write_text(report, encoding="utf-8")
    print(report)
    print(f"\nReport saved: {REPORT_PATH}")

    if args.dry_run or args.report_only:
        print("\nNo files copied (--dry-run or --report-only).")
    else:
        print(f"\nCopied {len(matched)} files to {OUT_DIR}")
        print("Next: node scripts/generate_pose_illustrations.js")


if __name__ == "__main__":
    main()
