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
    html = "\n".join(line for line in html.split("\n")
                     if not line.strip().startswith("@import url('https://fonts.googleapis.com/"))
    portraits = json.dumps(portrait_data(), ensure_ascii=False).replace("<", r"\u003c")
    for filename in ("bout.js", "backstage.js"):
        script = (ROOT / filename).read_text(encoding="utf-8")
        script_tag = f'<script src="{filename}"></script>'
        if html.count(script_tag) != 1 or "</script" in script.lower():
            raise ValueError(f"Cannot inline {filename} in index.html")
        if filename == "bout.js":
            script = f"const OFFLINE_ART = {portraits};\n{script}"
        html = html.replace(script_tag, f"<script>\n{script}\n</script>")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    build(parser.parse_args().output)
