#!/usr/bin/env python3
"""Prepare the base map's terrain, water, highways and neighbours, into data/basemap/.

    make basemap      # runs `make geo` first, for the outline of the lower 48
    .venv/bin/python scripts/basemap.py water roads   # only these of the layers in LAYERS

Run it by hand, and only to change what the base map shows: its files are committed, unlike everything
else that is generated, so `make web` (and the host, which runs it on every deploy) needs neither these
downloads nor numpy and Pillow (requirements-basemap.txt). The sources are fixed editions. The relief, the heights and
the neighbours share their place on the map and their colours, so naming one of them runs all three.

Downloads each file in SOURCES once, checks it against its pinned checksum and caches it in
build/geo/cache/, before it writes anything. Then writes, all but the neighbours and the water for the lower 48 only:
  data/basemap/relief.webp   shaded relief in the map's own projection (d3.geoAlbers), grey, with flat
                             ground at FLAT
  data/basemap/relief.json   where that image goes: its corners, in units of the projection's scale from
                             its translate point, so it fits the map at any size (map.js, render)
  data/basemap/heights.webp  the same relief in the same place, on land coloured by height
  data/basemap/heights.json  those colours, and the height in feet that each starts at, for the legend
  data/basemap/neighbours.json   Canada, Mexico and what else is around, as one SVG path, their border with the lower 48
                             as another, and where these go:
  data/basemap/neighbours-near.webp, neighbours-far.webp   their land, coloured and shaded like heights.webp: sharp
                             around the lower 48, coarse beyond
  data/basemap/water.json    lakes and rivers, TopoJSON, each with Natural Earth's rank (0 is the largest);
                             a river has the same rank all the way down (whole_rivers). Those of the neighbours too
  data/basemap/roads.json    interstates, and US highways in the West, TopoJSON, one line per number

methodology/ (terrain.md, water.md, highways.md) says what is in and at which zoom it shows. Natural Earth
is in the public domain. The relief was drawn by hand by Tom Patterson, in 2015. The heights are from Mapzen's
Terrain Tiles: the U.S. Geological Survey's elevation data, and far from the lower 48 also NOAA's. They ask for a credit.
"""
import hashlib
import heapq
import io
import itertools
import json
import math
import re
import struct
import sys
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import NamedTuple

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "build" / "geo" / "cache"
OUTLINE = ROOT / "build" / "geo" / "lower48.json"
OUT = ROOT / "data" / "basemap"

HOST = "https://naciscdn.org/naturalearth/10m/"   # Natural Earth's file host
SOURCES = {   # file: (folder, sha256)
    "US_MSR_10M": ("raster", "ffec6df6531836820fdbe428c485ce4bb2c4cd116ff11bc507436d534dc28690"),
    "ne_10m_lakes": ("physical", "0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a"),
    "ne_10m_rivers_lake_centerlines": ("physical", "ded71b01870855ccfe19b51f2ec14c9bb48fae23c0e9f3c11974d426433b5c38"),
    "ne_10m_rivers_north_america": ("physical", "7fbe85a2acbf1f3ef4361a16bb39677ad1ea86f888be1689f7a4caeafc7529e8"),
    "ne_10m_roads": ("cultural", "880b235383a1e1ccf33f4ea6f82b6755a2ffbce07e3974e412b43e88fe954ae9"),
    "ne_10m_admin_0_countries_lakes": ("cultural", "3f1596b05b4a19bd97f3a54731497cffbb4dbed4cda494084e73dd6dd3d37264"),
}
TILES = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium"   # heights, as Web Mercator tiles of 256 px
TILES_SHA256 = {      # by zoom: of all the tiles that one image needs, one after the other
    7: "d9782a5cc6b594df89827beba6e4282218b67b2f9702a8cb0dabae62059fa583",   # the lower 48, about 1 km to a pixel, as in the image
    6: "1474381394d51b2584b054b19109e6e7ccf24de931bc66f75e122a6e9d9f8a16",   # around it
    5: "194f63eba2dd3858fe8be8a5f1becb9210c5df1b3049da400c84c9d0d9f16594",   # and farther away
}

WIDTH = 4096          # px, the relief image: as wide as the map is at about 3.5x on a 14-inch screen
FLAT = 226            # the grey of flat ground in it, about that of the land in themes.js
SOURCE_FLAT = 203     # and in Patterson's image
QUALITY = 80          # WebP
MARGIN = 6            # px of the image kept past the coast, under the clip the map draws it with

# The land by height (methodology/terrain.md): the feet each colour starts at. Below the first one too.
HEIGHTS = [(0, "#b9d4a4"), (500, "#cfdfb0"), (1000, "#e6e9be"), (2000, "#f5ebc3"),
           (3500, "#f3dcab"), (5000, "#eac898"), (7000, "#ddb283"), (9000, "#f8efe4")]
SHADOW, SHADOW_MOST = "#7d5433", 0.42   # what a slope away from the light turns to, and how far at most
LIGHT, LIGHT_MOST = "#fffdf0", 0.45     # and one towards it
SMOOTH = 3            # px: the heights are blurred this much, so the steps between colours run clean

# How far around the lower 48 its neighbours are drawn, in units of the projection's scale from its translate
# point (x0, y0, x1, y1). The lower 48 are about 0.72 by 0.46. NEAR is what a window on a computer shows of the rest, and
# where a reader zooms in. Beyond it, which very tall or wide windows show, and a tablet held upright, all is rougher.
AROUND = (-1.2, -1.2, 1.2, 1.2)
NEAR = (-0.45, -0.35, 0.45, 0.35)
ROUGH, ROUGHER = 1, 5   # px their outlines may stray, on a map FULL px wide: no line is drawn along them
BORDER_GAP = 5        # px, on the same map: how far apart Natural Earth and the lower 48's outline draw their border, but for a few points
SMALLEST = 12         # px, on the same map: islands and lakes smaller than this both ways are left out
GROUNDS = {           # the images of their land: the box, its width in px, the tiles' zoom, and the lon and lat they cover
    "neighbours-far": (AROUND, 2048, 5, (-179.9, -40, -25, 84)),
    "neighbours-near": (NEAR, 3072, 6, (-139.5, 14.5, -53.5, 59.5)),
}
DRAWN = (-134, 6, -52, 56)   # lon and lat of the corners of Patterson's relief, which goes well past the lower 48
FADE = 3              # degrees inside its edge over which it gives way to shading worked out from the heights

TOLERANCE = 0.4       # px a line may stray when simplified, on a map FULL px wide, the largest it gets
FULL = 4600
GRID = 30000          # steps across the lower 48 that coordinates are rounded to: about 150 m
LAST_LAKE = 8         # Natural Earth's rank of the smallest lakes and rivers kept
LAST_RIVER = 11       # smaller ones are kept only where a river shown needs them (methodology/water.md)
FAR_LAKE, FAR_RIVER = 5, 6   # and beyond NEAR: those of the whole map
RERANKED = {("Santee", "974"): 8}   # a wrong rank in Natural Earth, by name and `rivernum`: 0 there, as if larger than the Mississippi
KM = 1 / 6371         # in units of the projection's scale
JOIN = 1.5 * KM       # how far the end of a river may be from the one it joins
SMALL_FALL = 60       # metres
MOUTH = 0.1 * KM      # the size of the squares an estuary is searched in for the way to the sea
MOUTH_REACHES = (25 * KM, 120 * KM)   # and how far around the river's end: the wider only if the first has no way out
GREAT_LAKES = {"Lake Superior", "Lake Michigan", "Lake Huron", "Lake Erie", "Lake Ontario", "Lake Saint Clair",
               "Georgian Bay", "Whitefish Bay", "Saginaw Bay", "North Channel", "St. Marys River"}   # the outline leaves them out already
CUT_OUT = {"Lake Winnipeg", "Great Slave Lake", "McLeod Bay", "Great Bear Lake"}   # and these are left out of Canada's

# Stretches whose number is wrong in Natural Earth, by `uident` and the name there (some share a `uident`):
# the right number, or None to leave the stretch out (methodology/highways.md, Corrections).
RENUMBERED = {
    ("146405", "235"): "35",    # El Dorado to Wichita
    ("163705", "244"): "44",    # Tulsa to Big Cabin, Oklahoma
    ("163905", "75"): "44",     # through Tulsa, two pieces
    ("164405", "75"): "44",
    ("170405", "44"): "40",     # by Fort Smith, Arkansas, two pieces
    ("170605", "44"): "40",
    ("110805", "70"): "80",     # York towards Lincoln, Nebraska
    ("231205", "70"): "75",     # west of Fort Lauderdale
    ("23805", "5"): "84",       # east of Portland, Oregon
    ("90305", "55"): "90",      # the Chicago Skyway
    ("120005", ""): "75",       # south of Cincinnati, shared with I-71
    ("36081", "3"): "412",      # Guymon to Elmwood, Oklahoma, with the state's highway 3
    ("32364", "437"): None,     # by Rapid City, South Dakota: there is no US 437
}
MEXICO_2 = 40    # degrees: a "US 2" south of this is Mexico's highway 2, on the border; the real one is near Canada


# --- The map's projection: d3.geoAlbers, on a sphere, at scale 1 around its translate point ---

_rad = math.radians
_s0, _s1 = math.sin(_rad(29.5)), math.sin(_rad(45.5))
_N = (_s0 + _s1) / 2
_C = 1 + _s0 * (2 * _N - _s0)
_R0 = math.sqrt(_C) / _N


def _raw(lam, phi):
    r = np.sqrt(_C - 2 * _N * np.sin(phi)) / _N
    return r * np.sin(lam * _N), _R0 - r * np.cos(lam * _N)


_CX, _CY = _raw(_rad(-0.6), _rad(38.7))


def project(lon, lat):
    x, y = _raw(np.radians(np.asarray(lon, float) + 96), np.radians(np.asarray(lat, float)))
    return x - _CX, _CY - y


def unproject(x, y):
    x, y = x + _CX, _R0 - (_CY - y)
    phi = np.arcsin(np.clip((_C - (x * x + y * y) * _N * _N) / (2 * _N), -1, 1))
    return np.degrees(np.arctan2(x, y) / _N) - 96, np.degrees(phi)


# --- Reading the sources ---

def source(name):
    folder, want = SOURCES[name]
    path = CACHE / f"{name}.zip"
    if not (path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == want):
        url = f"{HOST}{folder}/{name}.zip"
        print(f"  downloading {url}")
        req = urllib.request.Request(url, headers={"User-Agent": "climbing-map-build"})
        with urllib.request.urlopen(req, timeout=300) as r:
            data = r.read()
        if hashlib.sha256(data).hexdigest() != want:
            sys.exit(f"{name}: download does not match its pinned checksum; nothing in {OUT.relative_to(ROOT)} was changed")
        CACHE.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return zipfile.ZipFile(path)


def shapes(name):
    """Yield (record, parts) for each shape of a shapefile of lines or polygons: parts are (n, 2) arrays of lon, lat."""
    z = source(name)
    dbf, shp = z.read(name + ".dbf"), z.read(name + ".shp")
    _, header, length = struct.unpack("<IHH", dbf[4:12])
    fields, at = [], 32
    while dbf[at] != 13:
        fields.append((dbf[at:at + 11].split(b"\0")[0].decode(), dbf[at + 16]))
        at += 32
    at, row = 100, header
    while at < len(shp):
        size = struct.unpack(">i", shp[at + 4:at + 8])[0] * 2
        record, p = {}, row + 1
        for key, width in fields:
            record[key] = dbf[p:p + width].decode("utf-8", "replace").replace("\0", "").strip()
            p += width
        if struct.unpack("<i", shp[at + 8:at + 12])[0]:
            n_parts, n_points = struct.unpack("<ii", shp[at + 44:at + 52])
            starts = struct.unpack(f"<{n_parts}i", shp[at + 52:at + 52 + 4 * n_parts])
            points = np.frombuffer(shp, "<f8", 2 * n_points, at + 52 + 4 * n_parts).reshape(-1, 2)
            yield record, np.split(points, starts[1:])
        at += 8 + size
        row += length


def outline():
    """The rings of the lower 48, as (n, 2) arrays of lon, lat, from the TopoJSON the map draws."""
    topo = json.loads(OUTLINE.read_text())
    if "transform" in topo:
        (kx, ky), (tx, ty) = topo["transform"]["scale"], topo["transform"]["translate"]
        arcs = [np.cumsum(np.array(a), axis=0) * (kx, ky) + (tx, ty) for a in topo["arcs"]]
    else:
        arcs = [np.array(a, float) for a in topo["arcs"]]
    for g in topo["objects"]["states"]["geometries"]:
        for polygon in [g["arcs"]] if g["type"] == "Polygon" else g["arcs"]:
            yield np.vstack([arcs[i] if i >= 0 else arcs[~i][::-1] for i in polygon[0]])


# --- Writing TopoJSON ---

class Topology:
    """Collects lines, then writes them as TopoJSON: simplified, rounded to a grid, and as steps."""

    def __init__(self, box, unit):
        self.box, self.unit = box, unit      # lon and lat of the corners; the size of 1 px on the map at FULL
        self.arcs, self.objects = [], {}
        self.scale = [(box[2] - box[0]) / GRID, (box[3] - box[1]) / GRID]

    def add(self, points, closed=False, tolerance=TOLERANCE):
        """Add one line and return its number, or None if nothing is left of it."""
        xy = np.column_stack(project(points[:, 0], points[:, 1]))
        kept = points[simplify(xy, tolerance * self.unit)]
        q = np.round((kept - self.box[:2]) / self.scale).astype(int)
        q = q[np.r_[True, np.any(np.diff(q, axis=0) != 0, axis=1)]]
        if len(q) < (4 if closed else 2):
            return None
        self.arcs.append(np.vstack([q[:1], np.diff(q, axis=0)]).tolist())
        return len(self.arcs) - 1

    def write(self, path):
        topo = {"type": "Topology", "transform": {"scale": self.scale, "translate": list(self.box[:2])},
                "objects": {k: {"type": "GeometryCollection", "geometries": g} for k, g in self.objects.items()},
                "arcs": self.arcs}
        path.write_text(json.dumps(topo, separators=(",", ":")) + "\n")
        points = sum(map(len, self.arcs))
        print(f"  wrote {path.relative_to(ROOT)}  ({points} points, {path.stat().st_size / 1024:.0f} KB)")


def simplify(xy, tolerance):
    """Douglas-Peucker: the indexes of the points to keep."""
    keep = np.zeros(len(xy), bool)
    keep[[0, -1]] = True
    todo = [(0, len(xy) - 1)]
    while todo:
        a, b = todo.pop()
        if b - a < 2:
            continue
        d, p = xy[b] - xy[a], xy[a + 1:b] - xy[a]
        length = math.hypot(*d)
        away = np.abs(d[0] * p[:, 1] - d[1] * p[:, 0]) / length if length > 1e-12 else np.hypot(p[:, 0], p[:, 1])
        i = int(np.argmax(away))
        if away[i] > tolerance:
            keep[a + 1 + i] = True
            todo += [(a, a + 1 + i), (a + 1 + i, b)]
    return np.flatnonzero(keep)


# --- The lower 48 as a mask, to cut everything to ---

class Grid(NamedTuple):
    """The pixels of an image in the map's projection: its corner and 1 px, in units of the projection's scale."""
    x0: float
    y0: float
    px: float
    size: tuple


class Land:
    def __init__(self):
        rings = list(outline())
        lonlat = np.vstack(rings)
        self.lonlat = (*lonlat.min(axis=0), *lonlat.max(axis=0))
        projected = [np.column_stack(project(r[:, 0], r[:, 1])) for r in rings]
        xy = np.vstack(projected)
        (x0, y0), (x1, y1) = xy.min(axis=0), xy.max(axis=0)
        self.px = (x1 - x0) / (WIDTH - 2 * MARGIN)       # 1 px of the image, in units of the projection's scale
        self.x0, self.y0 = x0 - MARGIN * self.px, y0 - MARGIN * self.px
        self.width = x1 - x0
        self.size = (WIDTH, math.ceil((y1 - y0) / self.px) + 2 * MARGIN)
        image = Image.new("L", self.size, 0)
        draw = ImageDraw.Draw(image)
        for ring in projected:
            draw.polygon([tuple(p) for p in (ring - (self.x0, self.y0)) / self.px], fill=255, outline=255)
        self.near = np.asarray(image.filter(ImageFilter.MaxFilter(2 * MARGIN + 1))) > 0   # the land and MARGIN px around it

    def has(self, points):
        x, y = project(points[:, 0], points[:, 1])
        col, row = ((x - self.x0) / self.px).astype(int), ((y - self.y0) / self.px).astype(int)
        inside = (col >= 0) & (row >= 0) & (col < self.size[0]) & (row < self.size[1])
        found = np.zeros(len(points), bool)
        found[inside] = self.near[row[inside], col[inside]]
        return found

    def cut(self, points):
        """The stretches of a line on the land or at its edge."""
        return stretches(points, self.has(points))


def stretches(points, on):
    """The stretches of a line whose points are `on`, each with the point before and after."""
    on = on | np.r_[on[1:], False] | np.r_[False, on[:-1]]
    edges = np.flatnonzero(np.diff(np.r_[False, on, False].astype(int)))
    return [points[a:b] for a, b in edges.reshape(-1, 2) if b - a > 1]


# --- The layers ---

def shaded(grid):
    """Patterson's relief in the map's projection, as greys with flat ground at FLAT. `grid` is a Grid, or the Land."""
    z = source("US_MSR_10M")
    kx, _, _, ky, left, top = map(float, z.read("US_MSR_10M/US_MSR.tfw").split())   # Web Mercator metres
    Image.MAX_IMAGE_PIXELS = None
    grey = Image.open(io.BytesIO(z.read("US_MSR_10M/US_MSR.tif")))
    if (less := int(grid.px / 2 * 6378137 * 1.3 / kx)) > 1:      # for a coarse image; 1.3 is Web Mercator's stretch at 40 degrees
        grey = grey.reduce(less)
        left, top, kx, ky = left + (less - 1) / 2 * kx, top + (less - 1) / 2 * ky, kx * less, ky * less
    grey = np.asarray(grey, np.float32)
    # Twice the size first, then halved, so a pixel is the mean of the ground it covers.
    w, h = 2 * grid.size[0], 2 * grid.size[1]
    out = np.empty((h, w), np.float32)
    xs = grid.x0 + (np.arange(w) + 0.5) * grid.px / 2
    for r in range(h):
        lon, lat = unproject(xs, np.full(w, grid.y0 + (r + 0.5) * grid.px / 2))
        mx = 6378137 * np.radians(lon)
        my = 6378137 * np.log(np.tan(np.pi / 4 + np.radians(np.clip(lat, -85, 85)) / 2))
        # The .tfw gives the middle of the first pixel.
        c, q = np.clip((mx - left) / kx, 0, grey.shape[1] - 1.001), np.clip((my - top) / ky, 0, grey.shape[0] - 1.001)
        ci, qi = c.astype(int), q.astype(int)
        fc, fq = c - ci, q - qi
        out[r] = (grey[qi, ci] * (1 - fc) + grey[qi, ci + 1] * fc) * (1 - fq) + \
                 (grey[qi + 1, ci] * (1 - fc) + grey[qi + 1, ci + 1] * fc) * fq
    return out.reshape(h // 2, 2, w // 2, 2).mean(axis=(1, 3)) + FLAT - SOURCE_FLAT


def relief(land, unit):
    path = OUT / "relief.webp"
    grey = shaded(land)
    grey[~land.near] = FLAT
    Image.fromarray(np.clip(np.round(grey), 0, 255).astype(np.uint8)).convert("RGB").save(path, quality=QUALITY, method=6)
    box = {"x0": land.x0, "y0": land.y0, "x1": land.x0 + land.size[0] * land.px, "y1": land.y0 + land.size[1] * land.px}
    (OUT / "relief.json").write_text(json.dumps({k: round(v, 7) for k, v in box.items()}) + "\n")
    print(f"  wrote {path.relative_to(ROOT)}  ({land.size[0]} x {land.size[1]} px, {path.stat().st_size / 1024:.0f} KB)")


def tile_column(lon, n):
    return (lon + 180) / 360 * n


def tile_row(lat, n):
    return (1 - np.arcsinh(np.tan(np.radians(np.clip(lat, -85, 85)))) / np.pi) / 2 * n


def tiles(zoom, lonlat):
    """The terrain tiles that cover `lonlat`, checked: the column and row of each, and its file's bytes."""
    n = 2 ** zoom
    west, south, east, north = lonlat
    x0, x1 = int(tile_column(west - 0.1, n)), int(tile_column(east + 0.1, n))
    y0, y1 = int(tile_row(north + 0.1, n)), int(tile_row(south - 0.1, n))
    folder = CACHE / f"terrain-tiles-{zoom}"
    spots = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]

    def tile(spot):
        path = folder / "{}-{}.png".format(*spot)
        if not path.exists():
            req = urllib.request.Request(f"{TILES}/{zoom}/{spot[0]}/{spot[1]}.png", headers={"User-Agent": "climbing-map-build"})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            part = path.with_suffix(".part")     # renamed once whole, so a tile in the cache is never cut short
            part.write_bytes(data)
            part.replace(path)
        return path.read_bytes()

    if not folder.exists():
        print(f"  downloading {len(spots)} tiles from {TILES}")
    folder.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(16) as pool:
        files = list(pool.map(tile, spots))
    if (found := hashlib.sha256(b"".join(files)).hexdigest()) != TILES_SHA256[zoom]:
        sys.exit(f"terrain tiles at zoom {zoom}: they do not match their pinned checksum ({found}); nothing in "
                 f"{OUT.relative_to(ROOT)} was changed. Delete {folder.relative_to(ROOT)} and run this again to download them anew")
    return spots, files


def elevation(grid, zoom, lonlat):
    """The height of the ground in metres, in the map's projection, from the tiles that cover `lonlat`."""
    n = 2 ** zoom
    spots, files = tiles(zoom, lonlat)
    (x0, y0), (x1, y1) = spots[0], spots[-1]
    metres = np.empty(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for (x, y), data in zip(spots, files):
        red, green, blue = np.moveaxis(np.asarray(Image.open(io.BytesIO(data)).convert("RGB"), np.float32), 2, 0)
        metres[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = red * 256 + green + blue / 256 - 32768

    w, h = grid.size
    lon, lat = unproject(*np.meshgrid(grid.x0 + (np.arange(w) + 0.5) * grid.px, grid.y0 + (np.arange(h) + 0.5) * grid.px))
    c = np.clip((tile_column(lon, n) - x0) * 256 - 0.5, 0, metres.shape[1] - 1.001)
    r = np.clip((tile_row(lat, n) - y0) * 256 - 0.5, 0, metres.shape[0] - 1.001)
    ci, ri = c.astype(int), r.astype(int)
    fc, fr = c - ci, r - ri
    return ((metres[ri, ci] * (1 - fc) + metres[ri, ci + 1] * fc) * (1 - fr) +
            (metres[ri + 1, ci] * (1 - fc) + metres[ri + 1, ci + 1] * fc) * fr).astype(np.float32)


def blurred(a, sigma):
    """A Gaussian blur, its edges continued outwards."""
    reach = math.ceil(3 * sigma)
    k = np.exp(-0.5 * (np.arange(-reach, reach + 1) / sigma) ** 2)
    k /= k.sum()
    for axis in (0, 1):
        wide = np.pad(a, [(reach, reach) if i == axis else (0, 0) for i in (0, 1)], "edge")
        a = sum(w * np.take(wide, range(i, i + a.shape[axis]), axis) for i, w in enumerate(k)).astype(np.float32)
    return a


# Colours are mixed in OKLab (Ottosson, 2020), where a step halfway looks halfway: mixed as sRGB numbers, the
# shadows on green land went grey.
_LMS = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566],
                 [0.0883024619, 0.2817188376, 0.6299787005]])
_LAB = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099],
                 [0.0259040371, 0.7827717662, -0.8086757660]])


def oklab(colour):
    c = np.array([int(colour[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return (_LAB @ np.cbrt(_LMS @ c)).astype(np.float32)


def srgb(lab):
    c = np.clip(((lab @ np.linalg.inv(_LAB).T) ** 3) @ np.linalg.inv(_LMS).T, 0, 1)
    return np.round(np.where(c <= 0.0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - 0.055) * 255).astype(np.uint8)


def coloured(feet, lit):
    """The land by height, in OKLab, with a relief over it: `lit` is below 0 in the shade, above it in the light."""
    slope = np.hypot(*np.gradient(feet)) + 1e-3        # feet to a pixel: a step's edge is one pixel soft
    out = np.broadcast_to(oklab(HEIGHTS[0][1]), (*feet.shape, 3))
    mix = lambda colour, share: out + (oklab(colour) - out) * share[..., None]
    for start, colour in HEIGHTS[1:]:
        out = mix(colour, np.clip((feet - start) / slope + 0.5, 0, 1))
    out = mix(SHADOW, SHADOW_MOST * np.clip(-lit / 62, 0, 1) ** 0.85)
    return mix(LIGHT, LIGHT_MOST * np.clip(lit / (255 - FLAT), 0, 1) ** 1.1)


def heights(land, unit):
    feet = blurred(elevation(land, 7, land.lonlat), SMOOTH) / 0.3048
    out = coloured(feet, shaded(land) - FLAT)
    out[~land.near] = oklab(HEIGHTS[0][1])
    path = OUT / "heights.webp"
    Image.fromarray(srgb(out)).save(path, quality=86, method=6)
    (OUT / "heights.json").write_text(json.dumps([{"feet": f, "colour": c} for f, c in HEIGHTS]) + "\n")
    print(f"  wrote {path.relative_to(ROOT)}  ({land.size[0]} x {land.size[1]} px, {path.stat().st_size / 1024:.0f} KB)")


def cropped(ring, box):
    """A ring cut to a box (Sutherland and Hodgman): where it leaves the box it runs along the edge."""
    for axis, edge, sign in ((0, box[0], 1), (1, box[1], 1), (0, box[2], -1), (1, box[3], -1)):
        if not len(ring):
            break
        far = (ring[:, axis] - edge) * sign             # below 0 outside
        after, far_after = np.roll(ring, -1, axis=0), np.roll(far, -1)
        with np.errstate(divide="ignore", invalid="ignore"):
            crossing = ring + (after - ring) * (far / (far - far_after))[:, None]
        points = np.stack([ring, crossing], axis=1).reshape(-1, 2)
        ring = points[np.stack([far >= 0, (far >= 0) != (far_after >= 0)], axis=1).ravel()]
    return ring


def grid_of(box, width):
    px = (box[2] - box[0]) / width
    return Grid(box[0], box[1], px, (width, round((box[3] - box[1]) / px)))


def ground_around(land, name, rings):
    """Write an image of the neighbours' land, whose outlines are `rings`, and return where it goes."""
    box, width, zoom, lonlat = GROUNDS[name]
    grid = grid_of(box, width)
    px = grid.px
    feet = blurred(elevation(grid, zoom, lonlat), SMOOTH * land.px / px) / 0.3048   # as smooth on the ground as the lower 48
    drawn = shaded(grid) - FLAT
    lon, lat = unproject(*np.meshgrid(grid.x0 + (np.arange(width) + 0.5) * px, grid.y0 + (np.arange(grid.size[1]) + 0.5) * px))
    share = np.clip(np.minimum.reduce([lon - DRAWN[0], lat - DRAWN[1], DRAWN[2] - lon, DRAWN[3] - lat]) / FADE, 0, 1)
    image = Image.new("L", grid.size, 0)
    draw = ImageDraw.Draw(image)
    for ring in rings:
        draw.polygon([tuple(p) for p in (ring - (grid.x0, grid.y0)) / px], fill=255, outline=255)
    on = np.asarray(image) > 0
    # Light from the north-west, as in the drawn relief: ground that rises to the south-east is lit. As strong as
    # that relief, by the spread of both where there are both.
    down, right = np.gradient(np.maximum(feet, 0))
    slope, both = down + right, on & (share == 1)
    lit = share * drawn + (1 - share) * slope * (drawn[both].std() / slope[both].std())
    out = coloured(feet, lit)
    out[np.asarray(image.filter(ImageFilter.MaxFilter(2 * MARGIN + 1))) == 0] = oklab(HEIGHTS[0][1])
    path = OUT / f"{name}.webp"
    Image.fromarray(srgb(out)).save(path, quality=QUALITY, method=6)
    print(f"  wrote {path.relative_to(ROOT)}  ({grid.size[0]} x {grid.size[1]} px, {path.stat().st_size / 1024:.0f} KB)")
    return {"image": name, "x0": box[0], "y0": box[1], "x1": box[2], "y1": round(box[1] + grid.size[1] * px, 7)}


def svg_path(q):
    """Points in whole steps as part of an SVG path: the first, then the way from each to the next."""
    return "M{},{}l".format(*q[0]) + " ".join("{},{}".format(*d) for d in np.diff(q, axis=0))


def neighbours(land, unit):
    """What is around the lower 48, so that the sea can have a colour of its own. One path, since it is drawn in one.

    Natural Earth's border and the one in the lower 48's outline are up to BORDER_GAP apart, so the map also draws the
    border itself, that far to each side, under both, so that the sea doesn't show between them. It is the stretches of the
    neighbours' outlines whose points are in the lower 48's as well, so no coast or lake shore is in it.
    """
    west, south, east, north = land.lonlat
    step = unit / 2                                    # the paths' numbers are whole steps of this
    parts, points, drawn, border = [], 0, [], []
    countries = [(r["ADM0_A3"], ring) for r, rings in shapes("ne_10m_admin_0_countries_lakes") for ring in rings]
    ours = lambda country, ring: (country == "USA" and ring[:, 1].min() > south - 1 and ring[:, 1].max() < north + 1
                                  and ring[:, 0].min() > west - 1)
    shared = {tuple(p) for country, ring in countries if ours(country, ring) for p in ring}
    for country, ring in countries:
        lon, lat = ring[:, 0], ring[:, 1]
        if lon.min() > -25 or lat.max() < -56:
            continue                               # the other side of the world, which this projection folds in, and Antarctica
        if ours(country, ring):
            continue                               # the lower 48 themselves
        on = np.array([tuple(p) in shared for p in ring])
        for a, b in np.flatnonzero(np.diff(np.r_[False, on, False].astype(int))).reshape(-1, 2):
            line = np.column_stack(project(lon[a:b], lat[a:b]))
            if np.ptp(line, axis=0).max() > SMALLEST * unit:   # Point Roberts' is shorter, and would only be a speck in the water
                border.append(svg_path(np.round(line[simplify(line, ROUGH * unit)] / step).astype(int)))
        xy = cropped(np.column_stack(project(lon, lat)), AROUND)
        if len(xy) < 3:
            continue
        near = ((xy > NEAR[:2]) & (xy < NEAR[2:])).all(axis=1)
        if np.ptp(xy, axis=0).max() < SMALLEST * unit * (1 if near.any() else ROUGHER):
            continue
        xy, near = np.vstack([xy, xy[:1]]), np.r_[near, near[:1]]
        keep = simplify(xy, ROUGH * unit)
        keep = keep[near[keep] | np.isin(keep, simplify(xy, ROUGHER * unit))]
        q = np.round(xy[keep] / step).astype(int)
        q = q[np.r_[True, np.any(np.diff(q, axis=0) != 0, axis=1)]][:-1]
        if len(q) > 2:
            parts.append(svg_path(q) + "z")
            points += len(q)
            drawn.append(q * step)
    path = OUT / "neighbours.json"
    grounds = [ground_around(land, name, drawn) for name in GROUNDS]
    path.write_text(json.dumps({"step": float(f"{step:.6g}"), "grounds": grounds, "path": "".join(parts),
                                "border": "".join(border), "borderWidth": round(2 * BORDER_GAP * unit / step)}) + "\n")
    print(f"  wrote {path.relative_to(ROOT)}  ({points} points, {path.stat().st_size / 1024:.0f} KB)")


def nearest(point, line):
    """The point of a line that is nearest to `point`, and how far that is."""
    a, d = line[:-1], np.diff(line, axis=0)
    along = np.clip(((point - a) * d).sum(axis=1) / np.maximum((d * d).sum(axis=1), 1e-30), 0, 1)
    spots = a + along[:, None] * d
    away = np.hypot(*(spots - point).T)
    return spots[away.argmin()], away.min()


def within(xy, box):
    return ((xy > box[:2]) & (xy < box[2:])).all(axis=1)


def river_pieces(land):
    """Natural Earth's rivers in the lower 48 and around, in the pieces they come in: {name, rank, line, xy, fall, near}.
    `line` is lon and lat, `xy` the same projected; both run downstream, and `fall` is how far down that is, in metres.
    The file has them in either direction, so it goes by the valley floor: the slope of the lowest ground beside the
    line. `near` is whether any of it is in NEAR."""
    grids = [(land, elevation(land, 7, land.lonlat))]
    for box, width, zoom, lonlat in (GROUNDS["neighbours-near"], GROUNDS["neighbours-far"]):
        grids.append((grid := grid_of(box, width), elevation(grid, zoom, lonlat)))
    floors = [(grid, np.minimum.reduce([np.roll(metres, k, (0, 1)) for k in itertools.product((-1, 0, 1), repeat=2)]))
              for grid, metres in grids]

    def fall(line, xy):
        grid, floor = floors[0 if land.has(line).all() else 1 if within(xy, NEAR).all() else 2]
        col, row = (((xy - (grid.x0, grid.y0)) / grid.px).astype(int).clip(0, np.array(grid.size) - 1)).T
        along = np.r_[0, np.cumsum(np.hypot(*np.diff(xy, axis=0).T))]
        return -np.polyfit(along / along[-1], floor[row, col], 1)[0]

    pieces = []
    for name in ("ne_10m_rivers_lake_centerlines", "ne_10m_rivers_north_america"):
        for r, parts in shapes(name):
            # A "Lake Centerline" is a river's way through a lake: under the lake where that shows, and
            # without it the river would break off at every reservoir too small for the zoom.
            if not r["featurecla"].startswith(("River", "Lake Centerline")):
                continue   # canals
            rank = RERANKED.get((r["name"], r["rivernum"]), int(r["scalerank"]))
            for line in parts:
                if line[:, 0].min() > -25:
                    continue   # the other side of the world
                xy = np.column_stack(project(line[:, 0], line[:, 1]))
                if not within(xy, AROUND).any():
                    continue
                piece = {"name": r["name"], "rank": rank, "line": line, "xy": xy, "fall": fall(line, xy),
                         "near": within(xy, NEAR).any()}
                pieces.append(piece if piece["fall"] >= 0 else turned(piece))
    return pieces


def turned(piece):
    return {**piece, "line": piece["line"][::-1], "xy": piece["xy"][::-1], "fall": -piece["fall"]}


def whole_rivers(land):
    """The rivers to draw, as `river_pieces`, each complete: from any piece that shows, the water shows all the way down.

    Natural Earth ranks the pieces of a river one by one, so by rank alone a river can lose its middle or its
    end. Here a piece also gets the rank of a larger one that flows into it, and of a larger one of the same
    name that it touches. Then what still ends short of the sea is led there through its estuary (Sea)."""
    pieces = river_pieces(land)
    boxes = np.array([[*p["xy"].min(axis=0) - JOIN, *p["xy"].max(axis=0) + JOIN] for p in pieces])

    def touching(i, end):
        """The pieces that an end of piece i is at: [(how far, the piece's number, the spot on it)], the nearest first."""
        at = pieces[i]["xy"][end]
        close = np.flatnonzero(((boxes[:, :2] <= at) & (boxes[:, 2:] >= at)).all(axis=1))
        found = [(away, j, spot) for j in map(int, close) if j != i
                 for spot, away in [nearest(at, pieces[j]["xy"])] if away <= JOIN]
        return sorted(found, key=lambda t: t[:2])

    sea = Sea(land)
    below = [touching(i, -1) for i in range(len(pieces))]
    above = [touching(i, 0) for i in range(len(pieces))]
    for i, p in enumerate(pieces):
        # Heights can't be trusted over a small fall. There, an end that no river is at is the river's mouth if it is
        # at the sea, and its source if not.
        if p["fall"] < SMALL_FALL and bool(above[i]) != bool(below[i]):
            loose = p["xy"][0 if below[i] else -1]
            if (len(sea.way(loose)) > 0) == bool(below[i]):
                pieces[i], below[i], above[i] = turned(p), above[i], below[i]
    sea.taken.clear()
    # What a piece flows into: whatever it ends at, unless that ends there too (a confluence).
    into = [[j for _, j, _ in t if np.hypot(*(pieces[i]["xy"][-1] - pieces[j]["xy"][-1])) > JOIN] for i, t in enumerate(below)]
    same = [set() for _ in pieces]
    for i, p in enumerate(pieces):
        for _, j, _ in below[i] + above[i]:
            if p["name"] and p["name"] == pieces[j]["name"]:
                same[i].add(j)
                same[j].add(i)
    todo = [(p["rank"], i) for i, p in enumerate(pieces) if p["rank"] <= (LAST_RIVER if p["near"] else FAR_RIVER)]
    drawn = {i for _, i in todo}
    heapq.heapify(todo)
    while todo:
        rank, i = heapq.heappop(todo)
        if rank > pieces[i]["rank"]:
            continue
        # Where a river divides, only its largest arm is needed.
        down = min(into[i], key=lambda j: (pieces[j]["rank"], -len(pieces[j]["xy"])), default=None)
        for j in same[i] | ({down} - {None}):
            if pieces[j]["rank"] > rank or j not in drawn:
                pieces[j]["rank"] = min(rank, pieces[j]["rank"])
                drawn.add(j)
                heapq.heappush(todo, (pieces[j]["rank"], j))

    for i in sorted(drawn, key=lambda i: pieces[i]["rank"]):
        p = pieces[i]
        joins = [t for t in below[i] if t[1] in drawn and pieces[t[1]]["rank"] <= p["rank"]]
        more = [joins[0][2]] if joins else sea.way(p["xy"][-1])
        if len(more):
            p["line"] = np.vstack([p["line"], np.column_stack(unproject(*np.array(more).T))])
    return [pieces[i] for i in sorted(drawn)]


def ringed(xy):
    """A ring as (n, 2), with its corners: (x0, y0, x1, y1)."""
    ring = np.column_stack(xy)
    return ring, (*ring.min(axis=0), *ring.max(axis=0))


def filled(grid, *layers):
    """The pixels of a grid that rings cover. Each layer is (rings, fill), drawn over the ones before; 0 clears."""
    w, h = grid.size
    image = Image.new("L", grid.size, 0)
    draw = ImageDraw.Draw(image)
    x1, y1 = grid.x0 + w * grid.px, grid.y0 + h * grid.px
    for rings, fill in layers:
        for ring, box in rings:
            if box[0] < x1 and box[2] > grid.x0 and box[1] < y1 and box[3] > grid.y0:
                q = cropped((ring - (grid.x0, grid.y0)) / grid.px, (-9, -9, w + 9, h + 9))
                if len(q) > 2:
                    draw.polygon([tuple(p) for p in q], fill=fill)
    return np.asarray(image) > 0


class Abroad:
    """Cuts a line to the land around the lower 48, and a little way into them, where it is under their own land."""

    def __init__(self, land):
        sea = Sea(land)
        self.land = land
        self.deep = np.asarray(Image.fromarray(land.near).convert("L").filter(ImageFilter.MinFilter(4 * MARGIN + 1))) > 0
        self.masks = [(grid, filled(grid, (sea.home + sea.abroad, 255), (sea.lakes, 0)))
                      for grid in (grid_of(NEAR, 8192), grid_of(AROUND, 4096))]

    def has(self, xy):
        found = np.zeros(len(xy), bool)
        for grid, mask in reversed(self.masks):         # the finer one last
            col, row = ((xy - (grid.x0, grid.y0)) / grid.px).astype(int).T
            inside = (xy > (grid.x0, grid.y0)).all(axis=1) & (col < grid.size[0]) & (row < grid.size[1])
            found[inside] = mask[row[inside], col[inside]]
        col, row = ((xy - (self.land.x0, self.land.y0)) / self.land.px).astype(int).T
        inside = (xy > (self.land.x0, self.land.y0)).all(axis=1) & (col < self.land.size[0]) & (row < self.land.size[1])
        found[inside] &= ~self.deep[row[inside], col[inside]]
        return found

    def cut(self, line):
        xy = np.column_stack(project(line[:, 0], line[:, 1]))
        steps = np.maximum(1, np.ceil(np.hypot(*np.diff(xy, axis=0).T) / KM)).astype(int)     # a point every km
        at = np.r_[np.concatenate([i + np.arange(n) / n for i, n in enumerate(steps)]), len(line) - 1]
        fine = np.column_stack([np.interp(at, np.arange(len(line)), line[:, k]) for k in (0, 1)])
        return stretches(fine, self.has(np.column_stack(project(fine[:, 0], fine[:, 1]))))


class Sea:
    """Finds the way from a river's end to the sea.

    Natural Earth's rivers stop where its coast begins, and its coast goes far up an estuary: the Hudson's to
    Peekskill, the Potomac's to Washington. The outline of the states has most of that as land. So between the two
    the way goes over what is water in Natural Earth, down the middle, until it is outside the outline."""

    def __init__(self, land):
        # Rings, each with its corners.
        self.states = [ringed(project(r[:, 0], r[:, 1])) for r in outline()]
        self.home, self.lakes, self.abroad = [], [], []
        for r, rings in shapes("ne_10m_admin_0_countries_lakes"):
            for ring in rings:
                lon, lat = ring[:, 0], ring[:, 1]
                if lon.min() > -25 or lat.max() < -56:
                    continue                               # as in `neighbours`
                turn = (lon * np.roll(lat, -1) - np.roll(lon, -1) * lat).sum()    # above 0: a hole, which is a lake
                kind = self.lakes if turn > 0 else self.home if r["ADM0_A3"] == "USA" else self.abroad
                kind.append(ringed(project(lon, lat)))
        self.taken = set()      # the squares that ways found before go over

    def way(self, start):
        """The points from `start` to the sea, or to a way found before; none if there is no water at `start`."""
        for reach in MOUTH_REACHES:
            if (found := self.way_within(reach, start)) is not None:
                return found
        return []

    def way_within(self, reach, start):
        """The same within `reach` of `start`; None if there is water, but no way out of it that near."""
        n = round(2 * reach / MOUTH)
        corner = np.floor(start / MOUTH).astype(int) - n // 2

        grid = Grid(*(corner * MOUTH), MOUTH, (n, n))
        states = filled(grid, (self.states, 255))
        dry = filled(grid, (self.home, 255), (self.lakes, 0)) & states | filled(grid, (self.abroad, 255), (self.lakes, 0))
        rows, cols = np.nonzero(~dry)
        away = np.hypot(cols + 0.5 - n // 2, rows + 0.5 - n // 2) * MOUTH
        if not len(away) or away.min() > JOIN:
            return []
        # How far from the bank, up to 8 squares: the middle is cheaper.
        middle, wet = np.zeros((n, n), np.uint8), ~dry
        for _ in range(8):
            for axis in (0, 1):
                wet = wet & np.roll(wet, 1, axis) & np.roll(wet, -1, axis)
            middle += wet
        cost = 1 + 4 / (1 + middle)
        first = int(rows[away.argmin()]), int(cols[away.argmin()])
        best, before, todo = {first: 0}, {}, [(0, first)]
        while todo:
            far, at = heapq.heappop(todo)
            if far > best[at]:
                continue
            r, c = at
            if not states[at] or (c + corner[0], r + corner[1]) in self.taken:
                break
            for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                to = r + dr, c + dc
                if 0 <= to[0] < n and 0 <= to[1] < n and not dry[to]:
                    total = far + math.hypot(dr, dc) * cost[to]
                    if total < best.get(to, math.inf):
                        best[to], before[to] = total, at
                        heapq.heappush(todo, (total, to))
        else:
            return None
        squares = [at]
        while squares[-1] != first:
            squares.append(before[squares[-1]])
        squares = [(c + corner[0], r + corner[1]) for r, c in reversed(squares)]
        self.taken.update(squares)
        return (np.array(squares) + 0.5) * MOUTH


def water(land, unit):
    """The lakes and rivers of the lower 48, and those of the countries around as objects of their own, since the map
    draws them paler. What crosses the border is in both."""
    topo = Topology(land.lonlat, unit)
    lakes, lakes_abroad = [], []
    for r, parts in shapes("ne_10m_lakes"):
        rank, xy = int(r["scalerank"]), np.column_stack(project(*parts[0].T))
        if rank > LAST_LAKE or r["name"] in GREAT_LAKES | CUT_OUT or parts[0][:, 0].min() > -25:
            continue
        home = land.has(parts[0])
        near = within(xy, NEAR).any()
        if not home.all() and (near or within(xy, AROUND).any() and rank <= FAR_LAKE):
            rings = [topo.add(p, closed=True, tolerance=ROUGH if near else ROUGHER) for p in parts]
            rings = [[i] for i in rings if i is not None]
            if rings:
                lakes_abroad.append({"type": "Polygon", "arcs": rings, "properties": {"rank": rank, "name": r["name"]}})
        if home.any():
            rings = [topo.add(p, closed=True) for p in parts if land.has(p).any()]
            rings = [[i] for i in rings if i is not None]
            if rings:
                lakes.append({"type": "Polygon", "arcs": rings, "properties": {"rank": rank, "name": r["name"]}})
    # The pieces of one rank are drawn as one.
    rivers, rivers_abroad = {}, {}
    abroad = Abroad(land)
    for river in whole_rivers(land):
        for kind, cut, tolerance in ((rivers, land, TOLERANCE), (rivers_abroad, abroad, ROUGH if river["near"] else ROUGHER)):
            for piece in cut.cut(river["line"]):
                i = topo.add(piece, tolerance=tolerance)
                if i is not None:
                    kind.setdefault(river["rank"], []).append([i])
    in_order = lambda g: (g["properties"]["rank"], g["properties"]["name"])
    as_one = lambda ranks: [{"type": "MultiLineString", "arcs": ranks[k], "properties": {"rank": k}} for k in sorted(ranks)]
    topo.objects = {"lakes": sorted(lakes, key=in_order), "rivers": as_one(rivers),
                    "lakesAbroad": sorted(lakes_abroad, key=in_order), "riversAbroad": as_one(rivers_abroad)}
    topo.write(OUT / "water.json")


def number_of(record):
    """A road's number, put right where Natural Earth has it wrong; None for one to leave out."""
    return RENUMBERED.get((record["uident"], record["name"]), record["name"])


def west_of(lines):
    """A test for points west of some lines that run from south to north: of the westernmost, where there are
    several. South and north of all of them nothing is."""
    step = 0.05   # degrees of latitude
    edge = {}
    for line in lines:
        for (x0, y0), (x1, y1) in zip(line[:-1], line[1:]):
            n = int(abs(y1 - y0) / step) + 2
            for x, y in zip(np.linspace(x0, x1, n), np.linspace(y0, y1, n)):
                row = math.floor(y / step)
                edge[row] = min(x, edge.get(row, 180))
    # Between two lines there can be a row that neither reaches (I-35 and I-29 at Kansas City): it takes the
    # edge of the row below it, or every road in it would be cut, all the way to the Pacific.
    for row in range(min(edge), max(edge)):
        edge.setdefault(row, edge.get(row - 1))
    return lambda points: np.array([x <= edge.get(math.floor(y / step), -180) for x, y in points])


def roads(land, unit):
    topo = Topology(land.lonlat, unit)
    routes = {}
    everything = list(shapes("ne_10m_roads"))
    in_west = west_of([p for r, parts in everything for p in parts
                       if r["level"] == "Interstate" and number_of(r) in ("35", "35E", "35W", "29")])
    for r, parts in everything:
        kind = {"Interstate": "interstate", "Federal": "us"}.get(r["level"])
        name = number_of(r) or ""
        # 35E and 35W, but no business, alternate or other special routes ("BUS95", "89A"), nor Mexico's 1D and 2D.
        number = re.fullmatch(r"(\d+)[EW]?" if kind == "interstate" else r"(\d+)", name)
        if r["sov_a3"] != "USA" or r["featurecla"] != "Road" or not kind or not number:
            continue
        if kind == "interstate" and len(number[1]) > 2:
            continue   # the loops and spurs of cities
        for p in parts:
            if kind == "us" and name == "2" and p[:, 1].max() < MEXICO_2:
                continue
            pieces = land.cut(p)
            if kind == "us":   # in the East an interstate is never far (methodology/highways.md)
                pieces = [q for piece in pieces for q in stretches(piece, in_west(piece))]
            for piece in pieces:
                i = topo.add(piece)
                if i is not None:
                    routes.setdefault((kind, name), []).append([i])
    topo.objects = {"roads": [
        {"type": "MultiLineString", "arcs": arcs, "properties": {"kind": kind, "number": number}}
        for (kind, number), arcs in sorted(routes.items())]}
    topo.write(OUT / "roads.json")


LAYERS = {"relief": relief, "heights": heights, "neighbours": neighbours, "water": water, "roads": roads}
TOGETHER = ("relief", "heights", "neighbours")   # one place on the map and one set of colours: never only some of them
NEEDS = {             # the files in SOURCES that each reads
    "relief": ["US_MSR_10M"],
    "heights": ["US_MSR_10M"],
    "neighbours": ["US_MSR_10M", "ne_10m_admin_0_countries_lakes"],
    "water": ["ne_10m_lakes", "ne_10m_rivers_lake_centerlines", "ne_10m_rivers_north_america", "ne_10m_admin_0_countries_lakes"],
    "roads": ["ne_10m_roads"],
}


def fetch(names, land):
    """Download and check all that these layers need, so that a file that doesn't match stops the run before the first is written."""
    for name in dict.fromkeys(n for layer in names for n in NEEDS[layer]):
        source(name)
    if "heights" in names or "water" in names:         # the water goes by the heights too: which way a river flows
        tiles(7, land.lonlat)
    if "neighbours" in names or "water" in names:
        for _, _, zoom, lonlat in GROUNDS.values():
            tiles(zoom, lonlat)


def main():
    names = sys.argv[1:] or list(LAYERS)
    if unknown := [n for n in names if n not in LAYERS]:
        sys.exit(f"no layer {', '.join(unknown)}; there are {', '.join(LAYERS)}")
    if not OUTLINE.exists():
        sys.exit(f"missing {OUTLINE.relative_to(ROOT)}; run `make geo` first")
    if any(n in TOGETHER for n in names):
        names = [n for n in LAYERS if n in names or n in TOGETHER]
    OUT.mkdir(parents=True, exist_ok=True)
    land = Land()
    fetch(names, land)
    for name in names:
        LAYERS[name](land, land.width / FULL)


if __name__ == "__main__":
    main()
