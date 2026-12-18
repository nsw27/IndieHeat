"""Bundle the career and portrait artwork into one offline HTML file."""

import argparse
import re
import shutil
import base64
import io
import json
from itertools import chain
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]


def portrait_data():
    portraits = {}
    assets = ROOT / "assets"
    for path in sorted(chain.from_iterable(assets.rglob("*" + ext) for ext in (".png", ".jpg", ".webp"))):
        if path.suffix == ".webp":
            portraits[path.relative_to(ROOT).as_posix()] = "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode("ascii")
            continue
        with Image.open(path) as source:
            image = source.convert("RGBA")
            limit = (1400, 900) if "moments" in path.as_posix() else (768, 768)
            image.thumbnail(limit, Image.Resampling.LANCZOS)
            with io.BytesIO() as stream:
                image.save(stream, format="WEBP", quality=93, method=6)
                encoded = base64.b64encode(stream.getvalue()).decode("ascii")
        portraits[path.relative_to(ROOT).as_posix()] = "data:image/webp;base64," + encoded
    return portraits


def build(output):
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for font in sorted((ROOT / "assets" / "fonts").glob("*.woff2")):
        url = font.relative_to(ROOT).as_posix()
        encoded = base64.b64encode(font.read_bytes()).decode("ascii")
        html = html.replace(f"url('{url}')", f"url('data:font/woff2;base64,{encoded}')")
    licenses = "\n\n".join(font.read_text(encoding="utf-8") for font in sorted((ROOT / "assets" / "fonts").glob("*-OFL.txt")))
    if "</script" in licenses.lower():
        raise ValueError("Cannot inline font licenses in index.html")
    html = html.replace("</head>", '<script type="text/plain" id="font-licenses">\n' + licenses + "\n</script>\n</head>", 1)
    link = '<link rel="stylesheet" href="ui.css">'
    stylesheet = (ROOT / "ui.css").read_text(encoding="utf-8")
    if html.count(link) != 1 or "</style" in stylesheet.lower():
        raise ValueError("Cannot inline ui.css in index.html")
    html = html.replace(link, "<style>\n" + stylesheet + "\n</style>", 1)
    portraits = json.dumps(portrait_data(), ensure_ascii=False).replace("<", r"\u003c")
    audio = {path.relative_to(ROOT).as_posix():
             "data:audio/ogg;base64," + base64.b64encode(path.read_bytes()).decode("ascii")
             for path in sorted((ROOT / "assets/audio").glob("*.ogg"))}
    for filename in ("portrait-frames.js", "bout.js", "backstage.js", "road-arcade.js", "comic-hud.js", "game-audio.js", "controller.js"):
        script = (ROOT / filename).read_text(encoding="utf-8")
        match = re.search(rf'<script src="{re.escape(filename)}(?:\?[^"]*)?"></script>', html)
        if not match or html.count(match.group(0)) != 1 or "</script" in script.lower():
            raise ValueError(f"Cannot inline {filename} in index.html")
        if filename == "bout.js":
            script = f"const OFFLINE_ART = {portraits};\n{script}"
        if filename == "game-audio.js":
            script = f"const OFFLINE_AUDIO = {json.dumps(audio)};\n{script}"
        html = html.replace(match.group(0), f"<script>\n{script}\n</script>", 1)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(html, encoding="utf-8")


def build_desktop(output):
    """Stage a fully offline Windows game without parsing an inline art atlas."""
    output.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(ROOT / "index.html", output / "IndieHeat.html")
    for name in ("ui.css", "portrait-frames.js", "bout.js", "backstage.js",
                 "road-arcade.js", "comic-hud.js", "game-audio.js", "controller.js"):
        shutil.copyfile(ROOT / name, output / name)
    for key, url in portrait_data().items():
        target = output / key
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(base64.b64decode(url.partition(",")[2], validate=True))
    for kind, patterns in (("audio", ("*.ogg",)), ("fonts", ("*.woff2", "*-OFL.txt"))):
        dest = output / "assets" / kind
        dest.mkdir(parents=True, exist_ok=True)
        for pattern in patterns:
            for source in (ROOT / "assets" / kind).glob(pattern):
                shutil.copyfile(source, dest / source.name)


def build_windows_icon(output):
    """Draw a compact, high-contrast Indie Heat badge at seven icon sizes."""
    from PIL import ImageDraw

    scale = 4
    image = Image.new("RGBA", (256 * scale, 256 * scale))
    ink = ImageDraw.Draw(image)

    def polygon(colour, points):
        ink.polygon([(x * scale, y * scale) for x, y in points], fill=colour)

    # Cream paper rim, midnight ink, red corner. Keep the centre free of
    # small decorative lines so the amber monogram is still clear at 16px.
    polygon("#f9e9b9", [(27, 5), (233, 5), (251, 23), (251, 229), (230, 251), (23, 251), (5, 233), (5, 26)])
    polygon("#152239", [(31, 15), (229, 15), (241, 27), (241, 225), (225, 241), (27, 241), (15, 229), (15, 30)])
    polygon("#942c39", [(241, 24), (241, 80), (204, 55), (229, 15)])
    polygon("#cf4a43", [(15, 226), (46, 194), (182, 194), (143, 241), (27, 241)])
    for y in (208, 218, 228):
        polygon("#f49a65", [(48, y), (130, y), (126, y + 3), (45, y + 3)])
    i_shape = [(44, 49), (109, 49), (104, 73), (89, 73), (73, 159), (90, 159), (85, 183), (21, 183),
               (25, 159), (40, 159), (57, 73), (39, 73)]
    h_shape = [(123, 49), (155, 49), (145, 100), (178, 100), (189, 49), (222, 49), (195, 183),
               (162, 183), (173, 129), (139, 129), (128, 183), (96, 183)]
    for glyph in (i_shape, h_shape):
        polygon("#090f19", [(x + 4, y + 5) for x, y in glyph])
        polygon("#ffcc43", glyph)
    output.parent.mkdir(parents=True, exist_ok=True)
    image.resize((256, 256), Image.Resampling.LANCZOS).save(output, sizes=[
        (16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)
    ])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--windows-icon", type=Path)
    parser.add_argument("--desktop", action="store_true", help="Stage separate local runtime files in OUTPUT.")
    args = parser.parse_args()
    (build_desktop if args.desktop else build)(args.output)
    if args.windows_icon:
        build_windows_icon(args.windows_icon)
