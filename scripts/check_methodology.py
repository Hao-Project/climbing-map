#!/usr/bin/env python3
"""Check that the notes in methodology/ still match data/areas.yaml and data/ranking.yaml.

    make check         # runs `make data` first; or: .venv/bin/python scripts/check_methodology.py

CLAUDE.md asks for these files to be kept in step with the data. This script checks the parts that
can be checked mechanically (the rules are listed in DESIGN.md) and prints every mismatch it finds.
It writes nothing. Run it after `make data`, which checks the data files themselves.
"""
import re
import sys
from pathlib import Path

import yaml

from build_data import FEATURES

ROOT = Path(__file__).resolve().parent.parent
AREAS = ROOT / "data" / "areas.yaml"
RANKING = ROOT / "data" / "ranking.yaml"
METHODOLOGY = ROOT / "methodology"
MIN_AREAS = 3                    # a feature tag needs this many areas...
FEW_AREAS_OK = {"sea-cliffs"}    # ...except these, agreed with the owner; the reasons are in features.md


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


def check_features(areas, errors):
    path = "methodology/features.md"
    text = (METHODOLOGY / "features.md").read_text()
    tags = next((body for _, h, body in sections(text) if h == "The tags"), "")
    listed = [r.get("Tag", "").strip("`") for r in first_table(tags)]
    if listed != FEATURES:
        errors.append(f"{path}: the table under \"The tags\" lists {listed}; build_data.py allows {FEATURES}")
    for tag in FEATURES:
        have = sum(1 for a in areas if tag in a["features"])
        need = 1 if tag in FEW_AREAS_OK else MIN_AREAS
        if have < need:
            errors.append(f"{path}: a tag needs at least {need} area(s); areas.yaml has `{tag}` on {have}")
    m = re.search(r"Checked against a source: (\d+) of (\d+)", text)
    if not m:
        errors.append(f"{path}: can't find the line \"Checked against a source: N of M\"")
        return
    checked, total = int(m.group(1)), int(m.group(2))
    if total != len(areas):
        errors.append(f"{path}: says \"of {total}\" areas; areas.yaml has {len(areas)}")
    if checked > total:
        errors.append(f"{path}: says {checked} checked, more than the {total} areas")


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


def check_ranking(groups, errors):
    """Every group in ranking.yaml has a section in ranking.md, under the right tier, listing the same areas."""
    path = "methodology/ranking.md"
    tier, found = None, {}
    for level, heading, body in sections((METHODOLOGY / "ranking.md").read_text()):
        if level == 2:
            m = re.match(r"Tier (\d)\b", heading)
            tier = int(m.group(1)) if m else None
        m = re.search(r"\branks (\d+)[–-](\d+)", heading, re.I)
        if m and tier is not None:
            found.setdefault((int(m.group(1)), int(m.group(2))), (tier, heading, body))
    for g in groups:
        lo, hi = (int(x) for x in str(g["ranks"]).split("-"))
        label = f"ranks {lo}–{hi}"
        if (lo, hi) not in found:
            errors.append(f"{path}: no section headed \"... {label}\" under \"## Tier {g['tier']}\"")
            continue
        tier, heading, body = found[(lo, hi)]
        if tier != g["tier"]:
            errors.append(f"{path}: \"{heading}\" is under tier {tier}; ranking.yaml puts {label} in tier {g['tier']}")
        rows = first_table(body)
        listed = [r.get("Area", "") for r in rows]
        if not listed:
            errors.append(f"{path}: \"{heading}\" has no table with an Area column")
            continue
        for n in sorted(set(g["areas"]) - set(listed)):
            errors.append(f"{path}: \"{heading}\" is missing {n}, which ranking.yaml puts in {label}")
        for n in sorted(set(listed) - set(g["areas"])):
            errors.append(f"{path}: \"{heading}\" lists {n}, which ranking.yaml doesn't put in {label}")
        if g.get("ranked") is True and set(listed) == set(g["areas"]):
            for i, n in enumerate(g["areas"]):
                r = next(r for r in rows if r.get("Area") == n)
                if r.get("Rank") != str(lo + i):
                    errors.append(f"{path}: gives {n} rank {r.get('Rank')}; ranking.yaml has {lo + i}")


def main():
    areas = yaml.safe_load(AREAS.read_text())
    groups = yaml.safe_load(RANKING.read_text())
    errors = []
    check_known_for(areas, errors)
    check_pitches(areas, errors)
    check_features(areas, errors)
    check_merge_or_split(areas, errors)
    check_ranking(groups, errors)
    if errors:
        print(f"{len(errors)} problem(s) in methodology/:", file=sys.stderr)
        for e in errors:
            print("  " + e, file=sys.stderr)
        sys.exit(1)
    print("methodology/ matches the data")


if __name__ == "__main__":
    main()
