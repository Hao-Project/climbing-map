#!/usr/bin/env python3
"""Check data/areas.yaml and data/ranking.yaml, then join them.

    make data          # or: .venv/bin/python scripts/build_data.py

Writes two generated files (never edit them by hand):
  build/ranked-areas.json   every area with its tier and rank, in ranking order, plus the
                            slider stops; this is what the map code reads
  dist/ranked-areas.html    the same list as a table to read in a browser: sort it, filter it

If either source file breaks a rule in DESIGN.md, every problem is printed and nothing is written.
"""
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
AREAS = ROOT / "data" / "areas.yaml"
RANKING = ROOT / "data" / "ranking.yaml"
TEMPLATE = ROOT / "src" / "table" / "ranked-areas.html"
OUT_JSON = ROOT / "build" / "ranked-areas.json"
OUT_HTML = ROOT / "dist" / "ranked-areas.html"

REQUIRED = ["name", "state", "lat", "lon", "types", "rock", "styles", "season", "description", "source"]
# `pitches` is required for areas with routes, and `features` for all but may be empty; see check_areas.
OPTIONAL = ["includes", "known_for", "pitches", "features"]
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
            "towers", "moderates", "stiff"]
MAX_FEATURES = 3                           # kept in the order of areas.yaml, the most defining first
MAX_KNOWN_FOR = 40                         # one name, short enough for a line of its own
STEP = 10                                  # slider stops inside a group that is ranked one by one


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
            err("missing `features` (use [] if the area isn't known for any one shape)")
        else:
            f = a["features"]
            if not (f == [] or is_list_of_strings(f)) or not set(f) <= set(FEATURES):
                err(f"`features` must be a list from {FEATURES}, or []")
            elif len(f) > MAX_FEATURES or len(set(f)) < len(f):
                err(f"`features` must be at most {MAX_FEATURES} tags, each at most once")
        k = a.get("known_for")
        if k is not None:
            if not (isinstance(k, str) and k.strip()):
                err("`known_for` must be one name")
            elif len(k) > MAX_KNOWN_FOR:
                err(f"`known_for` is {len(k)} characters; the limit is {MAX_KNOWN_FOR}")
            elif k == name or k in (a.get("includes") or []):
                err(f"`known_for` {k!r} repeats the area's name or one of its `includes`")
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


def check_ranking(groups, by_name, errors):
    """Return [(group, [names])] with the ranks parsed, or [] if the file's shape is wrong."""
    if not isinstance(groups, list) or not groups:
        errors.append("ranking.yaml: expected a list of groups")
        return []
    out, seen, next_rank, last_tier = [], {}, 1, 1
    for g in groups:
        ranks = str(g.get("ranks", "")) if isinstance(g, dict) else ""
        label = f"ranking.yaml: group {ranks or '?'}"
        m = re.fullmatch(r"(\d+)-(\d+)", ranks)
        if not m:
            errors.append(f"{label}: `ranks` must be a range such as 21-30")
            return []
        lo, hi = int(m.group(1)), int(m.group(2))
        names = g.get("areas")
        if not is_list_of_strings(names):
            errors.append(f"{label}: `areas` must be a non-empty list of names")
            return []
        if g.get("tier") not in (1, 2, 3):
            errors.append(f"{label}: `tier` must be 1, 2 or 3")
        elif g["tier"] < last_tier:
            errors.append(f"{label}: tier {g['tier']} comes after tier {last_tier}")
        else:
            last_tier = g["tier"]
        if lo != next_rank:
            errors.append(f"{label}: should start at rank {next_rank}, straight after the group before it")
        if hi - lo + 1 != len(names):
            errors.append(f"{label}: spans {hi - lo + 1} ranks but lists {len(names)} areas")
        next_rank = hi + 1
        for n in names:
            if n not in by_name:
                errors.append(f"{label}: {n!r} is not in areas.yaml")
            if n in seen:
                errors.append(f"{label}: {n!r} is already in group {seen[n]}")
            seen[n] = ranks
        out.append(({"tier": g.get("tier"), "lo": lo, "hi": hi, "ranked": g.get("ranked") is True}, names))
    for n in by_name:
        if n not in seen:
            errors.append(f"ranking.yaml: {n!r} is in areas.yaml but has no rank")
    return out


def join(by_name, ranked_groups):
    areas, groups, stops = [], [], []
    for g, names in ranked_groups:
        label = f"{g['lo']}–{g['hi']}"
        groups.append({"tier": g["tier"], "rank_min": g["lo"], "rank_max": g["hi"], "label": label, "ranked": g["ranked"]})
        if g["ranked"]:
            stops += [r for r in range(g["lo"], g["hi"]) if r % STEP == 0]
        else:
            names = sorted(names, key=lambda n: re.sub(r"^The ", "", n).lower())
        stops.append(g["hi"])
        for i, n in enumerate(names):
            a = by_name[n]
            rank = {"rank_min": g["lo"] + i, "rank_max": g["lo"] + i, "rank_label": str(g["lo"] + i)} if g["ranked"] \
                else {"rank_min": g["lo"], "rank_max": g["hi"], "rank_label": label}
            areas.append({"name": n, "includes": a.get("includes", []), "known_for": a.get("known_for"), "state": a["state"],
                          "tier": g["tier"], **rank,
                          "pitches": [p for p in PITCHES if p in a.get("pitches", [])], "features": a["features"],
                          **{k: a[k] for k in ("lat", "lon", "types", "rock", "styles", "season", "description", "source")}})
    return {"stops": stops, "groups": groups, "areas": areas}


def main():
    errors = []
    by_name = check_areas(yaml.safe_load(AREAS.read_text()), errors)
    ranked_groups = check_ranking(yaml.safe_load(RANKING.read_text()), by_name, errors)
    if errors:
        print(f"{len(errors)} problem(s); nothing written:", file=sys.stderr)
        for e in errors:
            print("  " + e, file=sys.stderr)
        sys.exit(1)
    data = join(by_name, ranked_groups)
    OUT_JSON.parent.mkdir(exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    # "</" is escaped so that no text in the data can end the page's <script> block early.
    embedded = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    OUT_HTML.parent.mkdir(exist_ok=True)
    OUT_HTML.write_text(TEMPLATE.read_text().replace("/*__DATA__*/null", embedded))
    print(f"{len(data['areas'])} areas in {len(data['groups'])} groups; slider stops {data['stops']}")
    for p in (OUT_JSON, OUT_HTML):
        print("  wrote", p.relative_to(ROOT))


if __name__ == "__main__":
    main()
