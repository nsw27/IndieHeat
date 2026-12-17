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
    source = ROOT / "assets/bushido/wrestler/Determined Bushido Tightens His Glove-6.png"
    with Image.open(source) as portrait:
        rgba = portrait.convert("RGBA")
        # Keep the face and upper body legible on the Windows taskbar.
        width, height = rgba.size
        frame = rgba.crop((width * .20, height * .02, width * .80, height * .62))
        from PIL import ImageOps
        tile = ImageOps.fit(frame, (236, 236), method=Image.Resampling.LANCZOS)
        icon = Image.new("RGBA", (256, 256), "#8b3d38")
        icon.alpha_composite(tile, (10, 10))
        output.parent.mkdir(parents=True, exist_ok=True)
        icon.save(output, sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--windows-icon", type=Path)
    parser.add_argument("--desktop", action="store_true", help="Stage separate local runtime files in OUTPUT.")
    args = parser.parse_args()
    (build_desktop if args.desktop else build)(args.output)
    if args.windows_icon:
        build_windows_icon(args.windows_icon)
