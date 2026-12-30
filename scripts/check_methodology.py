#!/usr/bin/env python3
"""Check that the notes in methodology/ still match data/areas.yaml and data/tiers.yaml.

    make check         # runs `make data` first; or: .venv/bin/python scripts/check_methodology.py

CLAUDE.md asks for these files to be kept in step with the data. This script checks the parts that
can be checked mechanically (the rules are listed in DESIGN.md) and prints every mismatch it finds.
It writes nothing. Run it after `make data`, which checks the data files themselves.
"""
import re
import sys
from pathlib import Path

import yaml

from build_data import FEATURES, KINDS
from grades import PAGES

ROOT = Path(__file__).resolve().parent.parent
AREAS = ROOT / "data" / "areas.yaml"
TIERS = ROOT / "data" / "tiers.yaml"
METHODOLOGY = ROOT / "methodology"
FIRST = ROOT / "src" / "render" / "first.js"
TIER_NAMES = {1: "Top destinations", 2: "Worth a trip", 3: "Local favorites"}   # the headings in tiers.md


def sections(text):
    """Split markdown into [(level, heading, body)], one per heading; text before the first heading is dropped."""
    out = []
    for m in re.finditer(r"^(#+) (.+)\n((?:(?!#+ ).*\n?)*)", text, re.M):
        out.append((len(m.group(1)), m.group(2).strip(), m.group(3)))
    return out


def first_table(body):
    """The first markdown table in `body`, as a list of {column: cell} rows."""
    lines = [l.strip() for l in body.splitlines()]
    start = next((i for i, l in enumerate(lines) if l.startswith("|")), None)
    if start is None:
        return []
    rows = []
    for l in lines[start:]:
        if not l.startswith("|"):
            break
        rows.append([c.strip() for c in l.strip("|").split("|")])
    header, data = rows[0], rows[2:]   # rows[1] is the |---| line
    return [dict(zip(header, r)) for r in data]


def check_known_for(areas, errors):
    path = "methodology/known-for.md"
    m = re.search(r"(\d+) of the (\d+) areas have one", (METHODOLOGY / "known-for.md").read_text())
    if not m:
        errors.append(f"{path}: can't find the sentence \"N of the M areas have one\"")
        return
    have = sum(1 for a in areas if a.get("known_for"))
    said = (int(m.group(1)), int(m.group(2)))
    if said != (have, len(areas)):
        errors.append(f"{path}: says {said[0]} of the {said[1]} areas have a `known_for`; "
                      f"areas.yaml has {have} of {len(areas)}")


def check_pitches(areas, errors):
    path = "methodology/pitches.md"
    m = re.search(r"Checked against a source: (\d+) of (\d+)", (METHODOLOGY / "pitches.md").read_text())
    if not m:
        errors.append(f"{path}: can't find the line \"Checked against a source: N of M\"")
        return
    checked, total = int(m.group(1)), int(m.group(2))
    have = sum(1 for a in areas if "pitches" in a)
    if total != have:
        errors.append(f"{path}: says \"of {total}\" areas with `pitches`; areas.yaml has {have}")
    if checked > total:
        errors.append(f"{path}: says {checked} checked, more than the {total} areas with `pitches`")


def check_multi_pitch(areas, errors):
    """The table in the `multi_pitch` section of pitches.md lists exactly the areas with multi-pitch sport."""
    path = "methodology/pitches.md"
    body = next((body for _, h, body in sections((METHODOLOGY / "pitches.md").read_text()) if h.startswith("`multi_pitch`")), None)
    if body is None:
        errors.append(f"{path}: no \"`multi_pitch`\" section")
        return
    listed = [r.get("Area", "") for r in first_table(body)]
    have = [a["name"] for a in areas if "sport" in a.get("multi_pitch", [])]
    for n in sorted(set(have) - set(listed)):
        errors.append(f"{path}: {n} has `sport` in its `multi_pitch` in areas.yaml but no row in the table")
    for n in sorted(set(listed) - set(have)):
        errors.append(f"{path}: the `multi_pitch` table lists {n!r}, which has no `sport` in its `multi_pitch` in areas.yaml")
    for n in sorted({n for n in listed if listed.count(n) > 1}):
        errors.append(f"{path}: the `multi_pitch` table lists {n} twice")


def check_features(areas, errors):
    path = "methodology/features.md"
    text = (METHODOLOGY / "features.md").read_text()
    tags = next((body for _, h, body in sections(text) if h == "The tags"), "")
    listed = [r.get("Tag", "").strip("`") for r in first_table(tags)]
    if listed != FEATURES:
        errors.append(f"{path}: the table under \"The tags\" lists {listed}; build_data.py allows {FEATURES}")
    m = re.search(r"Checked against a source: (\d+) of (\d+)", text)
    if not m:
        errors.append(f"{path}: can't find the line \"Checked against a source: N of M\"")
        return
    checked, total = int(m.group(1)), int(m.group(2))
    if total != len(areas):
        errors.append(f"{path}: says \"of {total}\" areas; areas.yaml has {len(areas)}")
    if checked > total:
        errors.append(f"{path}: says {checked} checked, more than the {total} areas")


def check_access(areas, errors):
    """The table under "Tagged now" in access.md lists exactly the areas with an `access_issue`."""
    path = "methodology/access.md"
    body = next((body for _, h, body in sections((METHODOLOGY / "access.md").read_text()) if h == "Tagged now"), None)
    if body is None:
        errors.append(f"{path}: no \"Tagged now\" section")
        return
    listed = [r.get("Area", "") for r in first_table(body)]
    have = [a["name"] for a in areas if a.get("access_issue")]
    for n in sorted(set(have) - set(listed)):
        errors.append(f"{path}: {n} has an `access_issue` in areas.yaml but no row under \"Tagged now\"")
    for n in sorted(set(listed) - set(have)):
        errors.append(f"{path}: \"Tagged now\" lists {n!r}, which has no `access_issue` in areas.yaml")
    for n in sorted({n for n in listed if listed.count(n) > 1}):
        errors.append(f"{path}: \"Tagged now\" lists {n} twice")


def check_grades(errors):
    """The table under "The pages" in grades.md lists exactly the areas in grade-pages.yaml."""
    path = "methodology/grades.md"
    body = next((body for _, h, body in sections((METHODOLOGY / "grades.md").read_text()) if h == "The pages"), "")
    listed = [r.get("Entry", "") for r in first_table(body)]
    have = list(yaml.safe_load(PAGES.read_text()))
    if sorted(listed) != sorted(have):
        errors.append(f"{path}: the table under \"The pages\" and data/grade-pages.yaml differ on "
                      f"{', '.join(sorted(set(listed) ^ set(have))) or 'an area listed twice'}")


def check_display(groups, errors):
    """The table under "The top 10" in display.md lists the names in first.js, all of them top destinations."""
    path = "methodology/display.md"
    body = next((body for _, h, body in sections((METHODOLOGY / "display.md").read_text()) if h == "The top 10"), "")
    listed = [r.get("Area", "") for r in first_table(body)]
    m = re.search(r"FIRST_NAMES = \[(.*?)\]", FIRST.read_text(), re.S)
    drawn = re.findall(r'"([^"]+)"', m.group(1)) if m else []
    if not drawn:
        errors.append("src/render/first.js: can't find the names in FIRST_NAMES")
    if listed != drawn:
        errors.append(f"{path}: the table under \"The top 10\" lists {listed}; FIRST_NAMES in src/render/first.js has {drawn}")
    top = {n for g in groups if g["tier"] == 1 for n in g["areas"]}
    for n in drawn:
        if n not in top:
            errors.append(f"src/render/first.js: {n!r} is not a top destination in tiers.yaml, so the map may open without it")


def check_merge_or_split(areas, errors):
    path = "methodology/merge-or-split.md"
    by_name = {a["name"]: a for a in areas}
    secs = {h: body for _, h, body in sections((METHODOLOGY / "merge-or-split.md").read_text())}
    merged = secs.get("Merged entries")
    if merged is None:
        errors.append(f"{path}: no \"Merged entries\" section")
    else:
        table = {r.get("Entry", ""): r.get("Includes", "") for r in first_table(merged)}
        for name, a in by_name.items():
            if "includes" in a and name not in table:
                errors.append(f"{path}: {name} has `includes` in areas.yaml but no row under \"Merged entries\"")
        for name, inc in table.items():
            if name not in by_name:
                errors.append(f"{path}: \"Merged entries\" lists {name!r}, which is not in areas.yaml")
            elif set(inc.split(", ")) != set(by_name[name].get("includes", [])):
                errors.append(f"{path}: \"Merged entries\" gives {name} the includes \"{inc}\"; "
                              f"areas.yaml has \"{', '.join(by_name[name].get('includes', []))}\"")
    kept = secs.get("Kept separate on purpose")
    if kept is None:
        errors.append(f"{path}: no \"Kept separate on purpose\" section")
    else:
        for r in first_table(kept):
            for name in r.get("Pair", "").split(", "):
                if name not in by_name:
                    errors.append(f"{path}: \"Kept separate on purpose\" names {name!r}, which is not in areas.yaml")


def check_tiers(groups, errors):
    """Every tier and every group in tiers.yaml has a section in tiers.md, headed with its size and listing the same areas."""
    path = "methodology/tiers.md"
    tiers = {name: tier for tier, name in TIER_NAMES.items()}
    kinds = {k.capitalize(): k for k in KINDS}
    said, tables, tier = {}, {}, None
    for level, heading, body in sections((METHODOLOGY / "tiers.md").read_text()):
        name, size = (m.group(1), int(m.group(2))) if (m := re.fullmatch(r"(.+) \((\d+)\)", heading)) else (heading, None)
        if level == 2:
            tier = tiers.get(name)
            if tier:
                said[tier] = size
        elif level == 3 and tier and name in kinds:
            said[(tier, kinds[name])] = size
            tables[(tier, kinds[name])] = [r.get("Area", "") for r in first_table(body)]
    have = {(g["tier"], g["kind"]): g["areas"] for g in groups}
    for t, name in TIER_NAMES.items():
        size = sum(len(a) for (tier, _), a in have.items() if tier == t)
        if t not in said:
            errors.append(f"{path}: no section headed \"## {name} ({size})\"")
        elif said[t] != size:
            errors.append(f"{path}: the heading \"{name}\" gives {said[t]}; tiers.yaml has {size} areas in that tier")
    for (t, kind), areas in have.items():
        label = f"\"{TIER_NAMES[t]}\", {kind}"
        if (t, kind) not in tables:
            errors.append(f"{path}: no section headed \"### {kind.capitalize()} ({len(areas)})\" under \"{TIER_NAMES[t]}\"")
            continue
        if said[(t, kind)] != len(areas):
            errors.append(f"{path}: {label}: the heading gives {said[(t, kind)]}; tiers.yaml has {len(areas)}")
        listed = tables[(t, kind)]
        for n in sorted(set(areas) - set(listed)):
            errors.append(f"{path}: {label}: the table is missing {n}, which tiers.yaml puts there")
        for n in sorted(set(listed) - set(areas)):
            errors.append(f"{path}: {label}: the table lists {n!r}, which tiers.yaml doesn't put there")
        for n in sorted({n for n in listed if listed.count(n) > 1}):
            errors.append(f"{path}: {label}: the table lists {n} twice")
    for t, kind in tables.keys() - have.keys():
        errors.append(f"{path}: a section on {kind} under \"{TIER_NAMES[t]}\", which has no such group in tiers.yaml")


def main():
    areas = yaml.safe_load(AREAS.read_text())
    groups = yaml.safe_load(TIERS.read_text())
    errors = []
    check_known_for(areas, errors)
    check_pitches(areas, errors)
    check_multi_pitch(areas, errors)
    check_features(areas, errors)
    check_access(areas, errors)
    check_grades(errors)
    check_display(groups, errors)
    check_merge_or_split(areas, errors)
    check_tiers(groups, errors)
    if errors:
        print(f"{len(errors)} problem(s) in methodology/:", file=sys.stderr)
        for e in errors:
            print("  " + e, file=sys.stderr)
        sys.exit(1)
    print("methodology/ matches the data")


if __name__ == "__main__":
    main()
