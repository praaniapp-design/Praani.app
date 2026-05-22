#!/usr/bin/env python3
"""
Download yoga pose PNGs from the public Yoga API and save as app pose ids.

Run from the repository root (heylinda-app):

  pip install -r scripts/requirements-yoga-download.txt
  python scripts/download_yoga_poses.py

Outputs:
  - assets/yoga/poses/{id}.png  (one per app pose id; does not touch neutral.png)
  - pose-mapping.csv            (repo root)
  - missing-poses.txt           (repo root, only if any misses)

API: https://github.com/alexcumplido/yoga-api

Matching is English-name first (plus ``NAME_MAPPING`` synonyms). A few app poses are not
in the API under any name; those use ``APP_SEMANTIC_OVERRIDE_API_ID`` with the closest
reasonable illustration (see comments there). Re-run ``scripts/report_pose_image_duplicates.py``
to find identical PNG bytes across pose ids.
"""
from __future__ import annotations

import csv
import re
import sys
import unicodedata
from pathlib import Path

import requests

API_URL = "https://yoga-api-nzy4.onrender.com/v1/poses"
REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = REPO_ROOT / "assets" / "yoga" / "poses"
CSV_PATH = REPO_ROOT / "pose-mapping.csv"
MISSING_PATH = REPO_ROOT / "missing-poses.txt"

# App pose id -> english_name (must match data/yoga-poses.ts)
APP_POSES: dict[int, str] = {
    1: "Standing Forward Fold",
    2: "Bound Angle",
    3: "Cat",
    4: "Child's Pose",
    5: "Butterfly",
    8: "Cow",
    16: "Downward-Facing Dog",
    17: "Easy Pose",
    27: "Mountain Pose",
    36: "Seated Forward Bend",
    41: "Tree Pose",
    46: "Warrior I",
    60: "Thread the Needle",
    61: "Halfway Lift",
    62: "Low Lunge",
    63: "Plank",
    64: "Chaturanga",
    65: "Upward-Facing Dog",
    66: "Warrior II",
    67: "Warrior III",
    68: "Triangle Pose",
    69: "Chair Pose",
    70: "Extended Side Angle",
    71: "Crescent Lunge",
    72: "Pigeon Pose",
    73: "Seated Spinal Twist",
    74: "Bridge Pose",
    75: "Supine Twist",
    76: "Happy Baby",
    77: "Legs Up the Wall",
    78: "Sphinx Pose",
    79: "Corpse Pose",
}

# app pose id -> yoga-api pose id. Used only when there is no correct name/synonym match,
# or when the only name match would be clearly wrong for common cueing (see comments).
APP_SEMANTIC_OVERRIDE_API_ID: dict[int, int] = {
    # Tadasana / Mountain is not in this API; crescent moon is an upright standing balance
    # (Pyramid was mistaken in-app for Down Dog–like shapes).
    27: 39,
    # No supine spinal-twist asset; shoulder-stand is a distinct supine/inversion line.
    75: 33,
    # No happy-baby asset; wheel is another supine backbend so it does not duplicate Bridge (74).
    76: 47,
}


def pose_by_api_id(api_poses: list[dict], api_id: int) -> dict | None:
    for pose in api_poses:
        if pose.get("id") == api_id:
            return pose
    return None


# API english_name / naming variants -> try after exact app_name
NAME_MAPPING: dict[str, list[str]] = {
    # Prefer API #20 over #38: same standing fold family but Cloudinary asset batch
    # matches Cat/Cow/Child/Dog (3075–3085) instead of the later 3093 "Standing Forward Bend" art.
    "Standing Forward Fold": [
        "Forward Bend with Shoulder Opener",
        "Standing Forward Bend",
        "Forward Fold",
        "Uttanasana",
    ],
    "Bound Angle": [
        "Bound Angle Pose",
        "Baddha Konasana",
    ],
    "Child's Pose": [
        "Child Pose",
        "Balasana",
    ],
    "Butterfly": [
        "Butterfly Pose",
    ],
    "Downward-Facing Dog": [
        "Downward Dog",
        "Downward Facing Dog",
        "Adho Mukha Svanasana",
    ],
    "Easy Pose": [
        "Easy",
        "Sukhasana",
        "Lotus",
    ],
    "Mountain Pose": [
        "Mountain",
        "Tadasana",
    ],
    "Seated Forward Bend": [
        "Seated Forward Fold",
        "Paschimottanasana",
    ],
    "Tree Pose": [
        "Tree",
        "Vrksasana",
    ],
    "Warrior I": [
        "Warrior 1",
        "Warrior One",
    ],
    "Warrior II": [
        "Warrior 2",
        "Warrior Two",
    ],
    "Warrior III": [
        "Warrior 3",
        "Warrior Three",
    ],
    "Triangle Pose": [
        "Triangle",
        "Trikonasana",
    ],
    "Chair Pose": [
        "Chair",
        "Utkatasana",
    ],
    "Corpse Pose": [
        "Corpse",
        "Savasana",
    ],
    # API has 48 poses; these bridge naming gaps (verify images after download).
    "Pigeon Pose": [
        "Pigeon",
        "King Pigeon",
        "Supta Kapotasana",
        "Eka Pada Rajakapotasana",
    ],
    "Seated Spinal Twist": [
        "Half Lord of the Fishes",
        "Ardha Matsyendrasana",
    ],
    "Bridge Pose": [
        "Bridge",
        "Setu Bandha Sarvangasana",
    ],
    "Sphinx Pose": [
        "Sphinx",
        "Salamba Bhujangasana",
    ],
    "Halfway Lift": [
        "Extended Hand to Toe",
        "Pyramid",
        "Standing Forward Bend",
    ],
    "Thread the Needle": [
        "Child's Pose",
        "Child Pose",
        "Balasana",
    ],
    "Chaturanga": [
        "Plank",
    ],
    "Legs Up the Wall": [
        "Plow",
    ],
}


def normalize(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9]+", "", text)
    return text


def strip_accents(text: str) -> str:
    nkfd = unicodedata.normalize("NFKD", text)
    return "".join(c for c in nkfd if not unicodedata.combining(c))


def name_keys(raw: str | None) -> set[str]:
    if not raw or not str(raw).strip():
        return set()
    s = str(raw).strip()
    keys = {normalize(s), normalize(strip_accents(s))}
    keys.discard("")
    return keys


def register_pose(api_lookup: dict[str, dict], pose: dict) -> None:
    """Index one API pose under english + adapted + full sanskrit (accent-stripped keys)."""
    keys: set[str] = set()
    for field in ("english_name", "sanskrit_name_adapted", "sanskrit_name"):
        keys |= name_keys(pose.get(field))

    for k in keys:
        if not k:
            continue
        if k in api_lookup and api_lookup[k].get("id") != pose.get("id"):
            prev = api_lookup[k].get("english_name")
            print(f"  [warn] lookup key collision: {k!r} <- {prev!r} vs {pose.get('english_name')!r}")
        api_lookup[k] = pose


def load_api_poses() -> list[dict]:
    print(f"Fetching {API_URL} ...")
    r = requests.get(API_URL, timeout=45)
    r.raise_for_status()
    data = r.json()
    if isinstance(data, list):
        return data
    if isinstance(data, dict) and "poses" in data and isinstance(data["poses"], list):
        return data["poses"]
    print(f"Unexpected JSON shape: {type(data).__name__}", file=sys.stderr)
    sys.exit(1)


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    api_poses = load_api_poses()
    print(f"Fetched {len(api_poses)} API poses")

    api_lookup: dict[str, dict] = {}
    for pose in api_poses:
        register_pose(api_lookup, pose)
    print(f"Built lookup with {len(api_lookup)} keys")

    mapping_rows: list[dict] = []
    missing: list[str] = []

    for app_id, app_name in sorted(APP_POSES.items()):
        matched: dict | None = None
        matched_candidate: str | None = None
        override_api_id = APP_SEMANTIC_OVERRIDE_API_ID.get(app_id)
        if override_api_id is not None:
            matched = pose_by_api_id(api_poses, override_api_id)
            matched_candidate = f"APP_SEMANTIC_OVERRIDE_API_ID->{override_api_id}"
        else:
            candidates = [app_name]
            if app_name in NAME_MAPPING:
                candidates.extend(NAME_MAPPING[app_name])
            for candidate in candidates:
                key = normalize(candidate)
                if key in api_lookup:
                    matched = api_lookup[key]
                    matched_candidate = candidate
                    break

        if not matched:
            if override_api_id is not None:
                print(f"  [miss] APP_SEMANTIC_OVERRIDE_API_ID {override_api_id} not in API for app_id={app_id}")
            else:
                print(f"  [miss] No API match: app_id={app_id} name={app_name!r}")
            missing.append(f"{app_id}\t{app_name}")
            continue

        png_url = matched.get("url_png")
        if not png_url:
            print(f"  [miss] No url_png: app_id={app_id} name={app_name!r}")
            missing.append(f"{app_id}\t{app_name}\t(no url_png)")
            continue

        out_path = OUTPUT_DIR / f"{app_id}.png"
        print(f"  [get] {app_id}.png <= API #{matched.get('id')} {matched.get('english_name')!r} (via {matched_candidate!r})")

        img = requests.get(png_url, timeout=45)
        img.raise_for_status()
        out_path.write_bytes(img.content)

        mapping_rows.append(
            {
                "app_id": app_id,
                "app_name": app_name,
                "api_english_name": matched.get("english_name", ""),
                "api_id": matched.get("id", ""),
                "filename": f"{app_id}.png",
                "url_png": png_url,
            }
        )

    with CSV_PATH.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(
            f,
            fieldnames=["app_id", "app_name", "api_english_name", "api_id", "filename", "url_png"],
        )
        w.writeheader()
        for row in mapping_rows:
            w.writerow(row)

    if missing:
        MISSING_PATH.write_text("\n".join(missing) + "\n", encoding="utf-8")
    elif MISSING_PATH.exists():
        MISSING_PATH.unlink()

    print()
    print("--------------------------------")
    print(f"Downloaded: {len(mapping_rows)} / {len(APP_POSES)}")
    print(f"Missing:    {len(missing)}")
    print("--------------------------------")
    print(f"Assets: {OUTPUT_DIR}")
    print(f"CSV:    {CSV_PATH}")
    if missing:
        print(f"Missing file: {MISSING_PATH}")
    print()
    print("Next: visually verify each PNG matches the pose in data/yoga-poses.ts")
    print("Then: npm run test:yoga-illustrations")


if __name__ == "__main__":
    main()
