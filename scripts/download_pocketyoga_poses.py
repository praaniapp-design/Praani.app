#!/usr/bin/env python3
"""
Download Pocket Yoga pose PNGs from the Hugging Face omergoshen/yoga_poses dataset
and copy them into assets/yoga/poses/ using normalized_poses.json slugs.

Source JSON (bundled or live):
  data/yoga/hf_yoga_poses.json
  https://huggingface.co/datasets/omergoshen/yoga_poses

Image URLs point at pocketyoga.com, e.g.:
  https://pocketyoga.com/assets/images/full/ForwardBendBigToe.png

Usage (repo root):
  python scripts/download_pocketyoga_poses.py
  python scripts/download_pocketyoga_poses.py --dry-run
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

REPO_ROOT = Path(__file__).resolve().parent.parent
HF_JSON = REPO_ROOT / "data" / "yoga" / "hf_yoga_poses.json"
HF_URL = "https://huggingface.co/datasets/omergoshen/yoga_poses/raw/main/yoga_poses.json"
POSES_JSON = REPO_ROOT / "data" / "yoga" / "normalized_poses.json"
CACHE_DIR = REPO_ROOT / "assets" / "yoga" / "poses-source-pocketyoga"
OUT_DIR = REPO_ROOT / "assets" / "yoga" / "poses"
REPORT_PATH = REPO_ROOT / "pose-pocketyoga-import-report.txt"


def fetch_hf_json() -> list[dict]:
    if HF_JSON.exists():
        return json.loads(HF_JSON.read_text(encoding="utf-8"))
    print(f"Fetching {HF_URL} ...")
    with urllib.request.urlopen(HF_URL, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    HF_JSON.parent.mkdir(parents=True, exist_ok=True)
    HF_JSON.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return data


def photo_stem(url: str) -> str:
    name = Path(urlparse(url).path).stem
    return re.sub(r"_[LR]$", "", name)


def download(url: str, dest: Path, retries: int = 3) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 1000:
        return
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "HeyLinda-PoseImport/1.0"})
            with urllib.request.urlopen(req, timeout=60) as resp:
                dest.write_bytes(resp.read())
            return
        except (urllib.error.URLError, TimeoutError) as err:
            last_err = err
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed to download {url}: {last_err}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    hf_rows = fetch_hf_json()
    catalog = json.loads(POSES_JSON.read_text(encoding="utf-8"))
    by_raw = {p["raw_name"].lower(): p for p in catalog}

    matched: list[tuple[dict, dict, str]] = []
    skipped: list[str] = []

    for row in hf_rows:
        url = (row.get("photo_url") or "").strip()
        if not url:
            skipped.append(f"no url: {row.get('name')}")
            continue
        raw = photo_stem(url)
        pose = by_raw.get(raw.lower())
        if not pose:
            skipped.append(f"no catalog match: {raw} ({row.get('name')})")
            continue
        matched.append((row, pose, url))

    lines = [
        "Pocket Yoga / HF omergoshen/yoga_poses import",
        f"HF rows: {len(hf_rows)}",
        f"Matched to catalog: {len(matched)}",
        f"Skipped: {len(skipped)}",
        f"Catalog total: {len(catalog)} (remaining without Pocket Yoga art: {len(catalog) - len(matched)})",
        "",
    ]

    if not args.dry_run:
        OUT_DIR.mkdir(parents=True, exist_ok=True)
        CACHE_DIR.mkdir(parents=True, exist_ok=True)

    for row, pose, url in matched:
        filename = Path(urlparse(url).path).name
        cache_path = CACHE_DIR / filename
        dest_path = OUT_DIR / pose["image"]
        lines.append(f"  {filename} -> {pose['image']} ({pose['slug']})")

        if args.dry_run:
            continue

        download(url, cache_path)
        shutil.copy2(cache_path, dest_path)

    if skipped:
        lines.extend(["", "--- Skipped ---", *skipped])

    report = "\n".join(lines)
    REPORT_PATH.write_text(report, encoding="utf-8")
    print(report)
    print(f"\nReport: {REPORT_PATH}")

    if args.dry_run:
        print("\nDry run — no files downloaded.")
    else:
        print(f"\nDownloaded cache: {CACHE_DIR}")
        print(f"Updated {len(matched)} files in {OUT_DIR}")
        print("Next: node scripts/generate_pose_illustrations.js")


if __name__ == "__main__":
    main()
