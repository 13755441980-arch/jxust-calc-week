"""Draw the local, dependency-free brand icons for the study PWA.

Requires Pillow and Windows' bundled Microsoft YaHei / Georgia fonts.
Run from the repository root: python scripts/make_icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "icons"
OUT.mkdir(exist_ok=True)
S = 1024
NAVY = "#13213A"
CREAM = "#FFF8E8"
BLUE = "#2B59FF"
YELLOW = "#FFD45A"
ORANGE = "#FF815E"
FONT_DIR = Path("C:/Windows/Fonts")


def font(name: str, size: int):
    return ImageFont.truetype(str(FONT_DIR / name), size)


canvas = Image.new("RGBA", (S, S), NAVY)

# Warm decorative shapes, kept inside the likely rounded-icon crop.
decor = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(decor)
d.ellipse((668, 68, 930, 330), fill=YELLOW)
d.ellipse((78, 734, 360, 1016), fill=BLUE)
d.rounded_rectangle((715, 760, 880, 925), radius=42, fill=ORANGE)
decor = decor.filter(ImageFilter.GaussianBlur(1.2))
canvas.alpha_composite(decor)

# A soft shadow grounds the cream revision card.
shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
ImageDraw.Draw(shadow).rounded_rectangle((180, 164, 852, 884), radius=118, fill=(2, 9, 24, 150))
shadow = shadow.filter(ImageFilter.GaussianBlur(32))
canvas.alpha_composite(shadow)

# Tilted revision-card / flash-card.
card = Image.new("RGBA", (S, S), (0, 0, 0, 0))
cd = ImageDraw.Draw(card)
cd.rounded_rectangle((186, 146, 838, 858), radius=112, fill=CREAM)
cd.rounded_rectangle((316, 172, 708, 236), radius=32, fill=YELLOW)
cd.rounded_rectangle((300, 742, 722, 768), radius=13, fill=BLUE)
cd.rounded_rectangle((300, 790, 580, 808), radius=9, fill="#C8BFAE")
cd.text((512, 508), "7", font=font("georgiab.ttf", 470), anchor="mm", fill=NAVY)

# Two small rings suggest active recall / repetition.
cd.ellipse((276, 426, 326, 476), fill=ORANGE)
cd.ellipse((704, 426, 754, 476), fill=BLUE)
card = card.rotate(-5, resample=Image.Resampling.BICUBIC, center=(512, 512))
canvas.alpha_composite(card)

# A small Chinese badge adds the local context of the seven-day sprint.
badge = Image.new("RGBA", (S, S), (0, 0, 0, 0))
bd = ImageDraw.Draw(badge)
bd.rounded_rectangle((552, 680, 848, 824), radius=70, fill=NAVY)
bd.text((700, 750), "高数", font=font("msyhbd.ttc", 80), anchor="mm", fill=CREAM)
badge = badge.rotate(-5, resample=Image.Resampling.BICUBIC, center=(512, 512))
canvas.alpha_composite(badge)

# Downsample for crisp, compact PNG icons.
for name, size in {
    "icon-192.png": 192,
    "icon-512.png": 512,
    "maskable-512.png": 512,
    "apple-touch-icon.png": 180,
}.items():
    canvas.resize((size, size), Image.Resampling.LANCZOS).convert("RGB").save(
        OUT / name, optimize=True
    )

print("icons written to", OUT)
