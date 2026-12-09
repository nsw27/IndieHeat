"""Bundle the career and portrait artwork into one offline HTML file."""

import argparse
import base64
import io
import json
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]


def portrait_data():
    portraits = {}
    for path in sorted((ROOT / "assets").rglob("*.png")):
        with Image.open(path) as source:
            image = source.convert("RGBA")
            image.thumbnail((768, 768), Image.Resampling.LANCZOS)
            with io.BytesIO() as stream:
                image.save(stream, format="WEBP", quality=93, method=6)
                encoded = base64.b64encode(stream.getvalue()).decode("ascii")
        portraits[path.relative_to(ROOT).as_posix()] = "data:image/webp;base64," + encoded
    return portraits


def build(output):
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    bout = (ROOT / "bout.js").read_text(encoding="utf-8")
    html = "\n".join(line for line in html.split("\n")
                     if not line.strip().startswith("@import url('https://fonts.googleapis.com/"))
    script_tag = '<script src="bout.js"></script>'
    if html.count(script_tag) != 1:
        raise ValueError("Expected one bout script in index.html")
    if "</script" in bout.lower():
        raise ValueError("Bout script contains an unescaped HTML script terminator")
    portraits = json.dumps(portrait_data(), ensure_ascii=False).replace("<", r"\u003c")
    html = html.replace(script_tag, f"<script>\nconst OFFLINE_ART = {portraits};\n{bout}\n</script>")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    build(parser.parse_args().output)
