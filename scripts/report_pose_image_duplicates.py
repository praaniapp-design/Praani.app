#!/usr/bin/env python3
"""Report bundled yoga pose PNGs that share identical file bytes (duplicate thumbnails)."""

from __future__ import annotations

import hashlib
from collections import defaultdict
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
POSE_DIR = REPO_ROOT / "assets" / "yoga" / "poses"


def file_hash(path: Path) -> str:
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()[:16]


def main() -> None:
    groups: dict[str, list[str]] = defaultdict(list)
    for path in sorted(POSE_DIR.glob("*.png")):
        if path.name == "neutral.png":
            continue
        groups[file_hash(path)].append(path.name)

    dups = [(h, names) for h, names in groups.items() if len(names) > 1]
    dups.sort(key=lambda x: (-len(x[1]), x[1][0]))

    print(f"Scanned: {POSE_DIR}")
    print(f"Duplicate groups: {len(dups)}")
    for h, names in dups:
        ids = sorted(int(n.replace(".png", "")) for n in names if n[:-4].isdigit())
        print(f"  sha256[:16]={h}  files={names}  ids={ids}")


if __name__ == "__main__":
    main()
