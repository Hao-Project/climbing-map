#!/usr/bin/env python3
"""Download the map's geodata and libraries, pinned and checked, and prepare them.

    make geo          # or: python3 scripts/geo.py

Fetches each package below from the npm registry once, checks it against its pinned
checksum, and caches the download in build/geo/cache/. Then writes:
  build/geo/lower48.json        US state outlines (TopoJSON), lower 48 and DC only
  build/lib/d3.min.js           D3, shipped with the page rather than loaded from a CDN
  build/lib/topojson-client.min.js
  build/lib/LICENSE-<package>   each package's licence, shipped with it

Standard library only. To change a version, update its tarball URL and integrity together;
both come from https://registry.npmjs.org/<package>/<version> (the `dist` field).
"""
import base64
import hashlib
import json
import sys
import tarfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "build" / "geo" / "cache"
GEO_OUT = ROOT / "build" / "geo" / "lower48.json"
LIB = ROOT / "build" / "lib"

# package: (version, sha512 integrity of the tarball, {file in the package: file written to build/})
PACKAGES = {
    "us-atlas": ("3.0.1",
                 "sha512-wEIZCq0ImPvGblTd8gZMqNNCPkQshugMUG/8nkSWXb02+XqNFREg9atHOKP9w6prLZTpqcLhSvdBW81MkV3/0Q==",
                 {"states-10m.json": None, "LICENSE": LIB / "LICENSE-us-atlas"}),
    "d3": ("7.9.2",
           "sha512-ZKb/mONPVKzaO5UlcWcwN8bS4ezvQaYu+bsou+XgNABdGC800kwH651ADTbbTxMPHW13UlvbQafdmJQDk1w7Mg==",
           {"dist/d3.min.js": LIB / "d3.min.js", "LICENSE": LIB / "LICENSE-d3"}),
    "topojson-client": ("3.1.0",
                        "sha512-605uxS6bcYxGXw9qi62XyrV6Q3xwbndjachmNxu8HWTtVPxZfEJN9fd/SZS1Q54Sn2y0TMyMxFj/cJINqGHrKw==",
                        {"dist/topojson-client.min.js": LIB / "topojson-client.min.js",
                         "LICENSE": LIB / "LICENSE-topojson-client"}),
}

# State FIPS codes left out: Alaska, Hawaii and the territories (American Samoa, Guam,
# Northern Mariana Islands, Puerto Rico, US Virgin Islands). DC (11) stays in.
NOT_LOWER_48 = {"02", "15", "60", "66", "69", "72", "78"}


def fetch(name, version, integrity):
    """Return the package's tarball, downloading it unless a checked copy is cached."""
    path = CACHE / f"{name}-{version}.tgz"
    algo, want = integrity.split("-", 1)
    check = lambda data: base64.b64encode(hashlib.new(algo, data).digest()).decode() == want
    if path.exists() and check(path.read_bytes()):
        return path
    url = f"https://registry.npmjs.org/{name}/-/{name}-{version}.tgz"
    print(f"  downloading {url}")
    req = urllib.request.Request(url, headers={"User-Agent": "climbing-map-build"})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = r.read()
    if not check(data):
        sys.exit(f"{name}@{version}: download does not match its pinned checksum; nothing written")
    CACHE.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return path


def read_member(tgz, member):
    with tarfile.open(tgz) as t:
        f = t.extractfile(f"package/{member}")
        if f is None:
            sys.exit(f"{tgz.name}: no file {member}")
        return f.read()


def lower48(topo):
    """Keep the lower 48 states and DC; drop the nation object and every arc no state uses."""
    states = topo["objects"]["states"]
    states["geometries"] = [g for g in states["geometries"] if g["id"] not in NOT_LOWER_48]
    if len(states["geometries"]) != 49:
        sys.exit(f"states-10m.json: expected 49 lower-48 states and DC, found {len(states['geometries'])}")

    def walk(arcs, fn):   # arcs nest by geometry type; the leaves are arc indexes
        return [walk(a, fn) for a in arcs] if isinstance(arcs, list) else fn(arcs)

    used = set()
    for g in states["geometries"]:
        walk(g["arcs"], lambda i: used.add(i if i >= 0 else ~i))
    new = {old: n for n, old in enumerate(sorted(used))}
    for g in states["geometries"]:   # a negative index ~i means arc i reversed
        g["arcs"] = walk(g["arcs"], lambda i: new[i] if i >= 0 else ~new[~i])
    topo["arcs"] = [topo["arcs"][old] for old in sorted(used)]
    topo["objects"] = {"states": states}
    topo.pop("bbox", None)
    return topo


def main():
    LIB.mkdir(parents=True, exist_ok=True)
    for name, (version, integrity, files) in PACKAGES.items():
        tgz = fetch(name, version, integrity)
        for member, out in files.items():
            data = read_member(tgz, member)
            if member == "states-10m.json":
                GEO_OUT.write_text(json.dumps(lower48(json.loads(data)), separators=(",", ":")) + "\n")
                out = GEO_OUT
            else:
                out.write_bytes(data)
            print(f"  wrote {out.relative_to(ROOT)}  ({name}@{version})")


if __name__ == "__main__":
    main()
