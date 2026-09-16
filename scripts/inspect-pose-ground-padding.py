"""Report bottom transparent padding for representative yoga pose PNGs."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
POSES = ROOT / "assets" / "yoga" / "poses"
SLUGS = (
    "mountain",
    "cat",
    "forward-bend",
    "cow",
    "downward-facing-dog",
    "neutral",
)


def bottom_transparent_ratio(path: Path) -> tuple[int, int, int, float]:
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    alpha = im.getchannel("A")
    last_opaque = -1
    for y in range(h - 1, -1, -1):
        row = alpha.crop((0, y, w, y + 1))
        if row.getextrema()[1] > 8:
            last_opaque = y
            break
    pad = h - 1 - last_opaque if last_opaque >= 0 else h
    return w, h, pad, pad / h if h else 0.0


def main() -> None:
    for slug in SLUGS:
        path = POSES / f"{slug}.png"
        if not path.exists():
            print(f"{slug}: MISSING")
            continue
        w, h, pad, ratio = bottom_transparent_ratio(path)
        print(f"{slug}: {w}x{h} bottom_pad={pad}px ({ratio:.1%})")


if __name__ == "__main__":
    main()
