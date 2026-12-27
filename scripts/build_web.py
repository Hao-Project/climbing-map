#!/usr/bin/env python3
"""Assemble the web page in dist/web/ from src/ and the prepared geodata.

    make web          # runs `make geo` and `make data` first; or: python3 scripts/build_web.py

dist/web/ is rebuilt from scratch each time:
  index.html, style.css, app.js   from src/web/
  render/                         the shared renderer, from src/render/
  lib/                            D3 and topojson-client with their licences, from build/lib/
  data/geo.js                     build/geo/lower48.json, wrapped as a script
  data/basemap.js, data/*.webp    data/basemap/ (from `make basemap`, committed): the land, what is drawn on it,
                                  and its neighbours
  data/areas.js                   build/areas.json (from `make data`), wrapped as a script

Data is shipped as scripts (window.GEO = ...) rather than fetched as JSON, so the page also
works when index.html is opened straight from disk. Standard library only.
"""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dist" / "web"
GEO = ROOT / "build" / "geo" / "lower48.json"
LIB = ROOT / "build" / "lib"
AREAS = ROOT / "build" / "areas.json"
BASEMAP = ROOT / "data" / "basemap"


def main():
    missing = [p for p in (GEO, LIB / "d3.min.js", LIB / "topojson-client.min.js", AREAS) if not p.exists()]
    if missing:
        sys.exit(f"missing {', '.join(str(p.relative_to(ROOT)) for p in missing)}; run `make geo` and `make data` first")
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(ROOT / "src" / "web", OUT)
    shutil.copytree(ROOT / "src" / "render", OUT / "render")
    shutil.copytree(LIB, OUT / "lib")
    (OUT / "data").mkdir()
    (OUT / "data" / "geo.js").write_text("window.GEO = " + GEO.read_text().strip() + ";\n")
    images = ("relief", "heights")
    for image in BASEMAP.glob("*.webp"):
        shutil.copy(image, OUT / "data")
    read = lambda name: json.loads((BASEMAP / f"{name}.json").read_text())
    basemap = {"ground": {"images": {name: f"data/{name}.webp" for name in images}, **read("relief")},
               **{name: read(name) for name in ("heights", "neighbours", "water", "roads")}}
    for ground in basemap["neighbours"]["grounds"]:
        ground["image"] = f"data/{ground['image']}.webp"
    (OUT / "data" / "basemap.js").write_text("window.BASEMAP = " + json.dumps(basemap, separators=(",", ":")) + ";\n")
    (OUT / "data" / "areas.js").write_text("window.AREAS = " + AREAS.read_text().strip() + ";\n")
    files = sorted(p.relative_to(OUT) for p in OUT.rglob("*") if p.is_file())
    size = sum((OUT / f).stat().st_size for f in files)
    print(f"  wrote {OUT.relative_to(ROOT)}/ ({len(files)} files, {size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
