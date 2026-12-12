#!/usr/bin/env python3
"""Look up climbing areas in OpenBeta and check data/areas.yaml against it.

OpenBeta (openbeta.io) carries Mountain Project's area tree, with coordinates.
For a parent area, its point is the average of its sub-areas.

    python3 scripts/openbeta.py search "Joe's Valley" "Rifle"   # find candidates and their uuids
    python3 scripts/openbeta.py check                           # compare areas.yaml with OpenBeta

`search` prints US matches, most climbs first: climb count, lat/lon, path, uuid.
Pick the match by its path, and put https://openbeta.io/area/<uuid> in `source`.

`check` reads each entry's `source` uuid and reports:
  - entries whose lat/lon is more than 1 km from the source's point
    (expected for entries marked "median" in a comment);
  - sources whose averaged point is skewed by outlying sub-areas, with the median
    of the sub-areas as a better point.

Standard library only. It reads areas.yaml line by line, so it assumes the file's
current layout: one `key: value` per line, entries starting with `- name:`.
"""
import json
import math
import re
import statistics
import sys
import urllib.request
from pathlib import Path

API = "https://api.openbeta.io/"
AREAS = Path(__file__).resolve().parent.parent / "data" / "areas.yaml"
UUID_RE = re.compile(r"openbeta\.io/area/([0-9a-f-]{36})")


def gql(query, variables=None):
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    req = urllib.request.Request(API, body, {"Content-Type": "application/json", "User-Agent": "climbing-map-build"})
    with urllib.request.urlopen(req, timeout=180) as r:
        out = json.load(r)
    if out.get("errors"):
        sys.exit(f"OpenBeta error: {out['errors']}")
    return out["data"]


def km(lat1, lon1, lat2, lon2):
    # Equirectangular approximation; fine at these distances.
    return 6371 * math.hypot(math.radians(lat2 - lat1), math.radians(lon2 - lon1) * math.cos(math.radians(lat1)))


def search(names):
    q = "query($n:String!){ areas(filter:{area_name:{match:$n}}){ area_name uuid pathTokens totalClimbs metadata{lat lng} } }"
    for name in names:
        print(f"## {name}")
        rows = [r for r in gql(q, {"n": name})["areas"] if r["pathTokens"][0] == "USA"]
        rows.sort(key=lambda r: -(r["totalClimbs"] or 0))
        if not rows:
            print("  no US match")
        for r in rows[:8]:
            m = r["metadata"]
            print(f"  {r['totalClimbs']:>6} {m['lat']:.4f},{m['lng']:.4f}  {' > '.join(r['pathTokens'][1:])}  {r['uuid']}")


def read_areas():
    entries, cur = [], None
    for line in AREAS.read_text().splitlines():
        if line.startswith("- name:"):
            cur = {"name": line.split(":", 1)[1].strip().strip('"')}
            entries.append(cur)
        elif cur is not None:
            m = re.match(r"\s+(lat|lon|source):\s*([^#]+?)\s*(#.*)?$", line)
            if m:
                cur[m.group(1)] = m.group(2)
                if m.group(1) == "lat":
                    cur["median"] = bool(m.group(3) and "median" in m.group(3))
    for e in entries:
        e["lat"], e["lon"] = float(e["lat"]), float(e["lon"])
        m = UUID_RE.search(e.get("source", ""))
        e["uuid"] = m.group(1) if m else None
    return entries


def check():
    entries = read_areas()
    missing = [e["name"] for e in entries if not e["uuid"]]
    if missing:
        print("No OpenBeta source:", ", ".join(missing))
    entries = [e for e in entries if e["uuid"]]
    fields = "area_name totalClimbs metadata{lat lng} children{ area_name totalClimbs metadata{lat lng} }"
    data = gql("{" + " ".join(f'a{i}: area(uuid:"{e["uuid"]}"){{ {fields} }}' for i, e in enumerate(entries)) + "}")
    moved, skewed = [], []
    for i, e in enumerate(entries):
        d = data[f"a{i}"]
        if d is None:
            moved.append(f"{e['name']}: source uuid not found in OpenBeta")
            continue
        lat, lon = d["metadata"]["lat"], d["metadata"]["lng"]
        dist = km(e["lat"], e["lon"], lat, lon)
        if dist > 1:
            note = " (marked median, expected)" if e["median"] else ""
            moved.append(f"{e['name']}: {dist:.1f} km from source point {lat:.4f},{lon:.4f}{note}")
        kids = [c for c in d["children"] if c["metadata"]["lat"]]
        if len(kids) >= 3:
            mlat = statistics.median(c["metadata"]["lat"] for c in kids)
            mlon = statistics.median(c["metadata"]["lng"] for c in kids)
            skew = km(lat, lon, mlat, mlon)
            if skew > 4:
                far = max(kids, key=lambda c: km(lat, lon, c["metadata"]["lat"], c["metadata"]["lng"]))
                fd = km(lat, lon, far["metadata"]["lat"], far["metadata"]["lng"])
                skewed.append(f"{e['name']}: average is {skew:.1f} km from median {mlat:.4f},{mlon:.4f}; "
                              f"farthest sub-area {far['area_name']!r} is {fd:.0f} km out")
    print(f"Checked {len(entries)} entries against OpenBeta.")
    print("\nCoordinates that differ from the source:" if moved else "\nAll coordinates match their source.")
    for line in moved:
        print("  " + line)
    print("\nSources skewed by outlying sub-areas:" if skewed else "\nNo skewed sources.")
    for line in skewed:
        print("  " + line)


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "search":
        search(sys.argv[2:])
    elif sys.argv[1:] == ["check"]:
        check()
    else:
        sys.exit(__doc__)
