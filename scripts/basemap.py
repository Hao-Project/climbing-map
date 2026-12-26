#!/usr/bin/env python3
"""Prepare the base map's terrain, water and highways from Natural Earth, into data/basemap/.

    make basemap      # runs `make geo` first, for the outline of the lower 48

Run it by hand, and only to change what the base map shows: its files are committed, unlike everything
else that is generated, so `make web` (and the host, which runs it on every deploy) needs neither these
downloads nor numpy and Pillow (requirements-basemap.txt). The sources are fixed editions.

Downloads each file in SOURCES once, checks it against its pinned checksum and caches it in
build/geo/cache/. Then writes, all of it for the lower 48 only:
  data/basemap/relief.webp   shaded relief in the map's own projection (d3.geoAlbers), grey, with flat
                             ground at FLAT
  data/basemap/relief.json   where that image goes: its corners, in units of the projection's scale from
                             its translate point, so it fits the map at any size (map.js, render)
  data/basemap/water.json    lakes and rivers, TopoJSON, each with Natural Earth's rank (0 is the largest)
  data/basemap/roads.json    interstates, and US highways in the West, TopoJSON, one line per number

methodology/ (terrain.md, water.md, highways.md) says what is in and at which zoom it shows. Natural Earth
is in the public domain. The relief was drawn by hand by Tom Patterson, in 2015.
"""
import hashlib
import io
import json
import math
import re
import struct
import sys
import urllib.request
import zipfile
from pathlib import Path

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
}

WIDTH = 4096          # px, the relief image: as wide as the map is at about 3.5x on a 14-inch screen
FLAT = 226            # the grey of flat ground in it, about that of the land in themes.js
SOURCE_FLAT = 203     # and in Patterson's image
QUALITY = 80          # WebP
MARGIN = 6            # px of the image kept past the coast, under the clip the map draws it with

TOLERANCE = 0.4       # px a line may stray when simplified, on a map FULL px wide, the largest it gets
FULL = 4600
GRID = 30000          # steps across the lower 48 that coordinates are rounded to: about 150 m
LAST_LAKE = 8         # Natural Earth's rank of the smallest lakes and rivers kept
LAST_RIVER = 11
GREAT_LAKES = {"Lake Superior", "Lake Michigan", "Lake Huron", "Lake Erie", "Lake Ontario", "Lake Saint Clair",
               "Georgian Bay", "Whitefish Bay", "Saginaw Bay", "North Channel", "St. Marys River"}   # the outline leaves them out already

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
            sys.exit(f"{name}: download does not match its pinned checksum; nothing written")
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

    def add(self, points, closed=False):
        """Add one line and return its number, or None if nothing is left of it."""
        xy = np.column_stack(project(points[:, 0], points[:, 1]))
        kept = points[simplify(xy, TOLERANCE * self.unit)]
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


# --- The three layers ---

def relief(land):
    z = source("US_MSR_10M")
    kx, _, _, ky, left, top = map(float, z.read("US_MSR_10M/US_MSR.tfw").split())   # Web Mercator metres
    Image.MAX_IMAGE_PIXELS = None
    grey = np.asarray(Image.open(io.BytesIO(z.read("US_MSR_10M/US_MSR.tif"))), np.float32)
    # Twice the size first, then halved, so a pixel is the mean of the ground it covers.
    w, h = 2 * land.size[0], 2 * land.size[1]
    out = np.empty((h, w), np.float32)
    xs = land.x0 + (np.arange(w) + 0.5) * land.px / 2
    for r in range(h):
        lon, lat = unproject(xs, np.full(w, land.y0 + (r + 0.5) * land.px / 2))
        mx = 6378137 * np.radians(lon)
        my = 6378137 * np.log(np.tan(np.pi / 4 + np.radians(lat) / 2))
        # The .tfw gives the middle of the first pixel.
        c, q = np.clip((mx - left) / kx, 0, grey.shape[1] - 1.001), np.clip((my - top) / ky, 0, grey.shape[0] - 1.001)
        ci, qi = c.astype(int), q.astype(int)
        fc, fq = c - ci, q - qi
        out[r] = (grey[qi, ci] * (1 - fc) + grey[qi, ci + 1] * fc) * (1 - fq) + \
                 (grey[qi + 1, ci] * (1 - fc) + grey[qi + 1, ci + 1] * fc) * fq
    out = out.reshape(h // 2, 2, w // 2, 2).mean(axis=(1, 3)) + FLAT - SOURCE_FLAT
    out[~land.near] = FLAT
    path = OUT / "relief.webp"
    Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8)).convert("RGB").save(path, quality=QUALITY, method=6)
    box = {"x0": land.x0, "y0": land.y0, "x1": land.x0 + land.size[0] * land.px, "y1": land.y0 + land.size[1] * land.px}
    (OUT / "relief.json").write_text(json.dumps({k: round(v, 7) for k, v in box.items()}) + "\n")
    print(f"  wrote {path.relative_to(ROOT)}  ({land.size[0]} x {land.size[1]} px, {path.stat().st_size / 1024:.0f} KB)")


def water(land, unit):
    topo = Topology(land.lonlat, unit)
    lakes = []
    for r, parts in shapes("ne_10m_lakes"):
        rank = int(r["scalerank"])
        if rank > LAST_LAKE or r["name"] in GREAT_LAKES:
            continue
        rings = [topo.add(p, closed=True) for p in parts if land.has(p).any()]
        rings = [[i] for i in rings if i is not None]
        if rings:
            lakes.append({"type": "Polygon", "arcs": rings, "properties": {"rank": rank, "name": r["name"]}})
    # A river is in many pieces, some with a rank of their own; the pieces of one rank are drawn as one.
    rivers = {}
    for name in ("ne_10m_rivers_lake_centerlines", "ne_10m_rivers_north_america"):
        for r, parts in shapes(name):
            rank = int(r["scalerank"])
            # A "Lake Centerline" is a river's way through a lake: under the lake where that shows, and
            # without it the river would break off at every reservoir too small for the zoom.
            if rank > LAST_RIVER or not r["featurecla"].startswith(("River", "Lake Centerline")):
                continue   # canals
            for p in parts:
                for piece in land.cut(p):
                    i = topo.add(piece)
                    if i is not None:
                        rivers.setdefault(rank, []).append([i])
    topo.objects = {
        "lakes": sorted(lakes, key=lambda g: (g["properties"]["rank"], g["properties"]["name"])),
        "rivers": [{"type": "MultiLineString", "arcs": rivers[k], "properties": {"rank": k}} for k in sorted(rivers)],
    }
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


def main():
    if not OUTLINE.exists():
        sys.exit(f"missing {OUTLINE.relative_to(ROOT)}; run `make geo` first")
    OUT.mkdir(parents=True, exist_ok=True)
    land = Land()
    unit = land.width / FULL
    relief(land)
    water(land, unit)
    roads(land, unit)


if __name__ == "__main__":
    main()
