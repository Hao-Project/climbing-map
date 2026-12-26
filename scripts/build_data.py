#!/usr/bin/env python3
"""Check data/areas.yaml and data/tiers.yaml, then join them.

    make data          # or: .venv/bin/python scripts/build_data.py

Writes two generated files (never edit them by hand):
  build/areas.json   every area with its tier and the kind of climbing it is counted under, in the
                     order of tiers.yaml; this is what the map code reads
  dist/areas.html    the same list as a table to read in a browser: sort it, filter it

If either source file breaks a rule in DESIGN.md, every problem is printed and nothing is written.
"""
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
AREAS = ROOT / "data" / "areas.yaml"
TIERS = ROOT / "data" / "tiers.yaml"
TEMPLATE = ROOT / "src" / "table" / "areas.html"
OUT_JSON = ROOT / "build" / "areas.json"
OUT_HTML = ROOT / "dist" / "areas.html"

REQUIRED = ["name", "state", "lat", "lon", "types", "rock", "styles", "season", "description", "source"]
# `pitches` is required for areas with routes, and `features` for all but may be empty; see check_areas.
OPTIONAL = ["includes", "known_for", "pitches", "features", "access_issue"]
TYPES = {"boulder", "route"}
ROCKS = {"granite", "sandstone", "limestone", "quartzite", "volcanic", "metamorphic", "conglomerate", "other"}
LOWER_48 = set(
    "AL AZ AR CA CO CT DE FL GA ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND "
    "OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split()
)
LAT, LON = (24.4, 49.4), (-125.0, -66.9)   # bounding box of the lower 48
MAX_DESCRIPTION = 160                      # so a description fits the poster's side list
PITCHES = ["single", "multi"]              # a set; written out in this order whatever the order in areas.yaml
FEATURES = ["cracks", "slab", "steep", "edges", "pockets", "slopers", "roofs", "columns", "knobs",
            "towers", "sea-cliffs", "moderates", "stiff", "runout", "slick", "sharp", "loose"]   # kept in the order of areas.yaml
MAX_KNOWN_FOR = 40                         # one name, short enough for a line of its own
MAX_ACCESS_ISSUE = 120                     # a sentence or two in the side panel's card
# The kinds of climbing an area can be counted under, in the order the groups of a tier come in.
KINDS = ["multi-pitch trad", "single-pitch trad", "multi-pitch sport", "single-pitch sport", "bouldering"]


def is_list_of_strings(v):
    return isinstance(v, list) and bool(v) and all(isinstance(x, str) and x.strip() for x in v)


def check_areas(areas, errors):
    if not isinstance(areas, list) or not areas:
        errors.append("areas.yaml: expected a list of areas")
        return {}
    by_name = {}
    for i, a in enumerate(areas, 1):
        if not isinstance(a, dict) or not isinstance(a.get("name"), str):
            errors.append(f"areas.yaml: entry {i} has no name")
            continue
        name = a["name"]
        err = lambda msg: errors.append(f"areas.yaml: {name}: {msg}")
        if name in by_name:
            err("listed twice")
        by_name[name] = a
        for key in REQUIRED:
            if a.get(key) in (None, "", []):
                err(f"missing `{key}`")
        for key in a:
            if key not in REQUIRED + OPTIONAL:
                err(f"unknown field `{key}`")
        if "state" in a and a["state"] not in LOWER_48:
            err(f"state {a['state']!r} is not one of the lower 48")
        for key, (lo, hi) in (("lat", LAT), ("lon", LON)):
            v = a.get(key)
            if v is not None and not (isinstance(v, (int, float)) and lo <= v <= hi):
                err(f"`{key}` {v!r} is outside the lower 48 ({lo} to {hi})")
        if "types" in a and not (is_list_of_strings(a["types"]) and set(a["types"]) <= TYPES):
            err(f"`types` must be a non-empty list from {sorted(TYPES)}")
        if "rock" in a:
            if not is_list_of_strings(a["rock"]):
                err("`rock` must be a non-empty list")
            elif a["rock"][0] not in ROCKS:
                err(f"primary rock {a['rock'][0]!r} is not a colour key {sorted(ROCKS)}")
        if "styles" in a and not is_list_of_strings(a["styles"]):
            err("`styles` must be a non-empty list")
        if "includes" in a and not is_list_of_strings(a["includes"]):
            err("`includes` must be a non-empty list of names")
        has_routes = isinstance(a.get("types"), list) and "route" in a["types"]
        if "pitches" in a:
            p = a["pitches"]
            if not has_routes:
                err("`pitches` is only for areas with routes")
            elif not (is_list_of_strings(p) and set(p) <= set(PITCHES) and len(set(p)) == len(p)):
                err(f"`pitches` must be a non-empty set from {PITCHES}, each at most once")
        elif has_routes:
            err("missing `pitches`")
        if "features" not in a:
            err("missing `features` (use [] if the area isn't known for any)")
        else:
            f = a["features"]
            if not (f == [] or is_list_of_strings(f)) or not set(f) <= set(FEATURES):
                err(f"`features` must be a list from {FEATURES}, or []")
            elif len(set(f)) < len(f):
                err("`features` must have each tag at most once")
        k = a.get("known_for")
        if k is not None:
            if not (isinstance(k, str) and k.strip()):
                err("`known_for` must be one name")
            elif len(k) > MAX_KNOWN_FOR:
                err(f"`known_for` is {len(k)} characters; the limit is {MAX_KNOWN_FOR}")
            elif k == name or k in (a.get("includes") or []):
                err(f"`known_for` {k!r} repeats the area's name or one of its `includes`")
        if "access_issue" in a:
            x = a["access_issue"]
            if not (isinstance(x, str) and x.strip()):
                err("`access_issue` must say what is closed; leave the field out if nothing is")
            elif len(x) > MAX_ACCESS_ISSUE:
                err(f"`access_issue` is {len(x)} characters; the limit is {MAX_ACCESS_ISSUE}")
        if isinstance(a.get("season"), str) and months(a["season"]) is None:
            err(f"`season` {a['season']!r} can't be read; write it like 'Oct–Apr', 'Apr–Jun, Sep–Nov' or 'Year-round'")
        d = a.get("description")
        if isinstance(d, str) and len(d) > MAX_DESCRIPTION:
            err(f"description is {len(d)} characters; the limit is {MAX_DESCRIPTION}")
        s = a.get("source")
        if s is not None and not (isinstance(s, str) and re.match(r"https?://", s)):
            err("`source` must be a web link")
    key = lambda a: (str(a.get("state", "")), a["name"].lower())
    named = [a for a in areas if isinstance(a, dict) and isinstance(a.get("name"), str)]
    for prev, cur in zip(named, named[1:]):
        if key(cur) < key(prev):
            errors.append(f"areas.yaml: not sorted by state then name: {cur['name']} ({cur.get('state')}) "
                          f"should come before {prev['name']} ({prev.get('state')})")
    return by_name


MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def months(season):
    """The months of a season as numbers, 1 to 12: "Oct–Apr", "Apr–Jun, Sep–Nov", "Year-round". None if it can't be read."""
    if season == "Year-round":
        return list(range(1, 13))
    out = set()
    for part in season.split(", "):
        ends = part.split("–")
        if len(ends) > 2 or not set(ends) <= set(MONTHS):
            return None
        first, last = MONTHS.index(ends[0]), MONTHS.index(ends[-1])
        out |= {(first + i) % 12 + 1 for i in range((last - first) % 12 + 1)}
    return sorted(out)


def contradiction(area, kind):
    """Why an area can't be counted under `kind`, going by its own entry; None if it can."""
    types, pitches, styles = (area[k] if isinstance(area.get(k), list) else [] for k in ("types", "pitches", "styles"))
    if kind == "bouldering":
        return None if "boulder" in types else "its `types` have no boulder"
    pitch, style = kind.split("-pitch ")
    if pitch not in pitches:
        return f"its `pitches` don't include {pitch}"
    fits = {"trad": ("trad", "toprope"), "sport": ("sport",)}[style]   # a crag for top-roping counts as trad
    return None if any(s in styles for s in fits) else f"its `styles` don't include {' or '.join(fits)}"


def check_tiers(groups, by_name, errors):
    """Return the groups as [(tier, kind, [names])], or [] if the file's shape is wrong."""
    if not isinstance(groups, list) or not groups:
        errors.append("tiers.yaml: expected a list of groups")
        return []
    out, seen, last = [], {}, None
    for i, g in enumerate(groups, 1):
        tier, kind, names = (g.get(k) if isinstance(g, dict) else None for k in ("tier", "kind", "areas"))
        if tier not in (1, 2, 3) or kind not in KINDS or not is_list_of_strings(names):
            errors.append(f"tiers.yaml: group {i}: needs a `tier` (1, 2 or 3), a `kind` (one of {KINDS}) "
                          "and `areas`, a non-empty list of names")
            return []
        label = f"tiers.yaml: tier {tier}, {kind}"
        place = (tier, KINDS.index(kind))
        if last is not None and place <= last:
            errors.append(f"{label}: out of order; groups go by tier, then by kind in the order {KINDS}, each once")
        last = place
        for n in names:
            if n in seen:
                errors.append(f"{label}: {n!r} is already under {seen[n]}")
            seen[n] = f"tier {tier}, {kind}"
            if n not in by_name:
                errors.append(f"{label}: {n!r} is not in areas.yaml")
            elif (why := contradiction(by_name[n], kind)):
                errors.append(f"{label}: {n} can't be counted here: {why} in areas.yaml")
        out.append((tier, kind, names))
    for n in by_name:
        if n not in seen:
            errors.append(f"tiers.yaml: {n!r} is in areas.yaml but has no tier")
    return out


def join(by_name, tiers):
    areas, groups = [], []
    for tier, kind, names in tiers:
        groups.append({"tier": tier, "kind": kind})
        for n in sorted(names, key=lambda n: re.sub(r"^The ", "", n).lower()):
            a = by_name[n]
            areas.append({"name": n, "includes": a.get("includes", []), "known_for": a.get("known_for"), "state": a["state"],
                          "tier": tier, "kind": kind,
                          "pitches": [p for p in PITCHES if p in a.get("pitches", [])], "features": a["features"],
                          "access_issue": a.get("access_issue"), "months": months(a["season"]),
                          **{k: a[k] for k in ("lat", "lon", "types", "rock", "styles", "season", "description", "source")}})
    return {"groups": groups, "areas": areas}


def main():
    errors = []
    by_name = check_areas(yaml.safe_load(AREAS.read_text()), errors)
    tiers = check_tiers(yaml.safe_load(TIERS.read_text()), by_name, errors)
    if errors:
        print(f"{len(errors)} problem(s); nothing written:", file=sys.stderr)
        for e in errors:
            print("  " + e, file=sys.stderr)
        sys.exit(1)
    data = join(by_name, tiers)
    OUT_JSON.parent.mkdir(exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    # "</" is escaped so that no text in the data can end the page's <script> block early.
    embedded = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    OUT_HTML.parent.mkdir(exist_ok=True)
    OUT_HTML.write_text(TEMPLATE.read_text().replace("/*__DATA__*/null", embedded))
    count = [sum(a["tier"] == tier for a in data["areas"]) for tier in (1, 2, 3)]
    print(f"{len(data['areas'])} areas: {count[0]} top destinations, {count[1]} worth a trip, {count[2]} local favorites; "
          f"{sum(1 for a in data['areas'] if a['access_issue'])} with an access issue")
    for p in (OUT_JSON, OUT_HTML):
        print("  wrote", p.relative_to(ROOT))


if __name__ == "__main__":
    main()
