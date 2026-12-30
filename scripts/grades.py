#!/usr/bin/env python3
"""Count the climbs of each grade in every area, from OpenBeta, into data/grades.json.

    make grades        # or: .venv/bin/python scripts/grades.py

Run by hand: after an area is added, after a `source` or data/grade-pages.yaml changes, or to bring the
counts up to date. It takes about a minute. The file is committed, so `make data` needs no network;
don't edit it. `make data` turns the counts into the range and the chart (build_data.py), and stops if
an area's pages have changed since they were counted. The rules are in methodology/grades.md.

data/grades.json has the day it was made (`read`) and, for each area, the pages counted and how many
climbs have each grade: `trad`, `sport` and `other` routes by the number after "5.", and `bouldering`
by V grade. All kinds are counted, whether or not the area is listed for them.
"""
import datetime
import json
import re
import sys
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import yaml

import openbeta

ROOT = Path(__file__).resolve().parent.parent
AREAS = ROOT / "data" / "areas.yaml"
PAGES = ROOT / "data" / "grade-pages.yaml"
OUT = ROOT / "data" / "grades.json"
KINDS = ["trad", "sport", "other", "bouldering"]
FIELDS = {"add", "instead", "without", "none"}
WORKERS = 6
DEPTH = 9      # levels of sub-areas asked for; a page that goes deeper stops the script


def uuids(urls):
    return [m.group(1) if (m := openbeta.UUID_RE.search(u)) else None for u in urls]


def pages_for(area, extra):
    """The uuids of the pages an area is counted from: `source`, as changed by its entry in grade-pages.yaml."""
    if extra.get("none"):
        return []
    urls = extra.get("instead") or [area["source"], *extra.get("add", [])]
    return [u for u in uuids(urls) if u]      # Tishomingo's `source` isn't on OpenBeta


def check_pages(pages, by_name, errors):
    """Check grade-pages.yaml itself."""
    err = lambda name, msg: errors.append(f"grade-pages.yaml: {name}: {msg}")
    for name, p in pages.items():
        if name not in by_name:
            err(name, "not in areas.yaml")
        if not isinstance(p, dict) or not p or set(p) - FIELDS:
            err(name, f"expected one or more of {sorted(FIELDS)}")
            continue
        if ("none" in p and len(p) > 1) or ("add" in p and "instead" in p):
            err(name, "`none` goes alone, and `add` and `instead` don't go together")
        for key in ("add", "instead"):
            if key in p and not (isinstance(p[key], list) and p[key] and all(uuids(p[key]))):
                err(name, f"`{key}` must be a list of openbeta.io/area/ links")
        for other in p.get("without", []):
            if other not in by_name and not uuids([other])[0]:
                err(name, f"`without` has {other!r}, which is neither in areas.yaml nor an openbeta.io/area/ link")
    if list(pages) != sorted(pages):
        errors.append("grade-pages.yaml: not sorted by name")


def route_grade(yds):
    """The number after "5.", or None. "Easy 5th" is 5.0 to 5.4, and counts as 5.4. 3rd and 4th class
    are scrambling, not climbing, and aren't counted."""
    if m := re.match(r"5\.(\d+)", yds or ""):
        return int(m.group(1))
    return 4 if (yds or "").lower().startswith("easy 5th") else None


def boulder_grade(v):
    """The V grade as a number, or None. VB and V-easy, below V0, count as V0."""
    v = (v or "").lower()
    if v.startswith(("vb", "v-easy")):
        return 0
    m = re.match(r"v(\d+)", v)
    return int(m.group(1)) if m else None


def kind_and_grade(climb):
    """A climb can be of several types at once. One marked as bouldering is a route all the same if its only grade is
    a route's: a highball that is led or top-roped, or a short climb graded like one."""
    grades, is_a = climb["grades"] or {}, climb["type"]
    if is_a["bouldering"] and (grade := boulder_grade(grades.get("vscale"))) is not None:
        return "bouldering", grade
    kind = "trad" if is_a["trad"] else "sport" if is_a["sport"] else "other"
    return kind, route_grade(grades.get("yds"))


def ask(query):
    for wait in (2, 5, 15, None):
        try:
            return openbeta.gql(query)
        except OSError:           # OpenBeta answers "bad gateway" now and then
            if wait is None:
                raise
            time.sleep(wait)


def climbs_of(uuid, skip):
    """The climbs on a page and on all the pages under it, except those in `skip`."""
    fields = "uuid children{uuid}"
    for _ in range(DEPTH):
        fields = ("uuid climbs{uuid grades{yds vscale} type{trad sport bouldering}} "
                  f"children{{{fields}}}")
    page = ask(f'{{area(uuid:"{uuid}"){{{fields}}}}}')["area"]
    if page is None:
        sys.exit(f"{uuid} is not on OpenBeta")

    def walk(a):
        if a["uuid"] in skip:
            return
        if "climbs" not in a:
            sys.exit(f"{uuid} has more than {DEPTH} levels of sub-areas; raise DEPTH")
        yield from a["climbs"] or []
        for child in a["children"] or []:
            yield from walk(child)

    return list(walk(page))


def check_nesting(plan, ancestors):
    """Stop if a page holds another area's page, unless that area is in its `without`."""
    owner = {u: name for name, p in plan.items() for u in p["pages"]}
    bad = [f"{outer}'s page {a} holds {name}'s; add {name} to its `without` in grade-pages.yaml"
           for u, name in owner.items() for a in ancestors[u]
           if (outer := owner.get(a)) not in (None, name) and name not in plan[outer]["without"]]
    if bad:
        sys.exit("\n".join(sorted(set(bad))))


def main():
    areas = yaml.safe_load(AREAS.read_text())
    extra = yaml.safe_load(PAGES.read_text())
    errors = []
    check_pages(extra, {a["name"] for a in areas}, errors)
    if errors:
        sys.exit("\n".join(errors))
    plan = {a["name"]: {"pages": pages_for(a, extra.get(a["name"], {})), "without": extra.get(a["name"], {}).get("without", [])}
            for a in areas}
    pages = [u for p in plan.values() for u in p["pages"]]
    # The pages an area leaves out: its links in `without`, and the pages of the areas named there.
    links = {name: [u for u in uuids(p["without"]) if u] for name, p in plan.items()}
    skip = {name: {*links[name], *(u for other in p["without"] if other in plan for u in plan[other]["pages"])}
            for name, p in plan.items()}
    asked = pages + [u for us in links.values() for u in us]
    found = ask("{" + " ".join(f'p{i}: area(uuid:"{u}"){{uuid ancestors}}' for i, u in enumerate(asked)) + "}")
    if missing := [u for i, u in enumerate(asked) if found[f"p{i}"] is None]:
        sys.exit(f"not on OpenBeta: {', '.join(missing)}")
    ancestors = {u: [a for a in found[f"p{i}"]["ancestors"] if a != u] for i, u in enumerate(asked)}
    check_nesting(plan, {u: ancestors[u] for u in pages})
    if astray := [f"{name}: {u} in `without` is not under any of its pages" for name, us in links.items()
                  for u in us if not set(ancestors[u]) & set(plan[name]["pages"])]:
        sys.exit("\n".join(astray))

    def fetch(u):
        return u, climbs_of(u, skip[next(n for n, p in plan.items() if u in p["pages"])])

    with ThreadPoolExecutor(WORKERS) as pool:
        climbs = dict(pool.map(fetch, pages))
    out, seen = {}, {}
    for name, p in sorted(plan.items()):
        mine = {c["uuid"]: c for u in p["pages"] for c in climbs[u]}
        for c in mine:
            if seen.setdefault(c, name) != name:
                sys.exit(f"climb {c} is counted for both {seen[c]} and {name}")
        count = {kind: Counter() for kind in KINDS}
        for c in mine.values():
            kind, grade = kind_and_grade(c)
            if grade is not None:
                count[kind][grade] += 1
        out[name] = {"pages": p["pages"], **({"without": p["without"]} if p["without"] else {}),
                     **{kind: {str(g): n for g, n in sorted(c.items())} for kind, c in count.items() if c}}
    # One area to a line, so that a change shows up in the diff as the areas it touches.
    lines = ",\n".join(f"  {json.dumps(n, ensure_ascii=False)}: {json.dumps(a)}" for n, a in out.items())
    OUT.write_text(f'{{\n "read": "{datetime.date.today().isoformat()}",\n "areas": {{\n{lines}\n }}\n}}\n')
    total = sum(sum(a.get(k, {}).values()) for a in out.values() for k in KINDS)
    print(f"{total} graded climbs in {sum(1 for a in out.values() if set(a) & set(KINDS))} of {len(out)} areas")
    print("  wrote", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
