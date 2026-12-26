#!/usr/bin/env python3
"""Count the forum threads in which people ask about climbing at an area.

    .venv/bin/python scripts/trip_questions.py        # the table in methodology/tiers-sources.md
    .venv/bin/python scripts/trip_questions.py -v     # also each thread, and why one isn't counted

Reads methodology/trip-threads.yaml, which holds what two fixed searches found for each area. A thread
counts when its title names the area and it isn't news, or about something other than climbing there.
It doesn't go online: the forum's terms don't allow scripts, so the searches are run by hand.
"""
import re
import sys
from pathlib import Path

import yaml

THREADS = Path(__file__).resolve().parent.parent / "methodology" / "trip-threads.yaml"
# News and access notices, new guidebooks, lost things, jobs and moves, and other sports.
NOT_A_VISIT = re.compile(r"closures?\b|changes|on fire|alert|access issue|\bpsa\b|draft|items taken|^new .*guidebook|"
                         r"job beta|moving|rock type|appreciation|non climbing|ski touring|biking|hik(es?|ing)\b|trail runs", re.I)


def skipped(title, names):
    """Why a thread isn't counted; None if it is."""
    if not any(re.search(n, title, re.I) for n in names):
        return "doesn't name the area"
    return "not about climbing there" if NOT_A_VISIT.search(title) else None


def main():
    verbose = "-v" in sys.argv[1:]
    rows = []
    for area in yaml.safe_load(THREADS.read_text()):
        counts = {}
        for search in ("planning", "worth"):
            if search not in area:
                continue
            threads = dict(t.split(" ", 1) for t in area[search])   # by number, so none counts twice
            why = {n: skipped(t, area["names"]) for n, t in threads.items()}
            counts[search] = sum(w is None for w in why.values())
            if verbose:
                for n, t in threads.items():
                    print(f"{area['area']:25} {search:9} {'counted' if why[n] is None else why[n]:25} {n} {t}")
        rows.append((area, counts))
    tier = {"open": "undecided", 1: "top destination", 2: "worth a trip", 3: "local favorite"}
    print("| Area | Was | Planning a trip | Is it worth it |\n|---|---|---|---|")
    for area, c in sorted(rows, key=lambda r: (r[0].get("bouldering", False), -r[1]["planning"], r[0]["area"])):
        kind = ", bouldering" if area.get("bouldering") else ""
        print(f"| {area['area']} | {tier[area['was']]}{kind} | {c['planning']} | {c.get('worth', '')} |")


if __name__ == "__main__":
    main()
