from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / "高数试卷核验" / "预览"
TARGET = ROOT / "assets"
TARGET.mkdir(exist_ok=True)

for letter in ("A", "B"):
    source = SOURCE / f"高等数学_一_期终{letter}卷_官网_p1.png"
    image = Image.open(source).convert("RGB")
    image = ImageOps.contain(image, (520, 736), Image.Resampling.LANCZOS)
    result = Image.new("RGB", (520, 736), "#f4f1ea")
    left = (result.width - image.width) // 2
    top = (result.height - image.height) // 2
    result.paste(image, (left, top))
    output = TARGET / f"paper-{letter.lower()}-thumb.png"
    result.save(output, optimize=True)
    print(output.name, result.size, output.stat().st_size)
