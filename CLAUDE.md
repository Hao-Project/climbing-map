# Climbing map

Map of important US (lower 48) rock climbing areas, built as an interactive web page and a printable poster from two data files.

Read `DESIGN.md` before changing anything: it holds the decisions agreed with the owner and the hosting constraint (no remote tiles or images in the published page).

- `data/areas.yaml` (what each area is, sorted by state then name) and `data/tiers.yaml` (which tier each area is in, and the kind of climbing it is counted under) are the source of truth. Don't change tiers without asking; the owner reviews that list.
- For changes to the area list, the tiers or the data layout, propose and discuss first, with name options where a name is needed; edit only after the owner says to go ahead.
- After editing either file, run `make check`. It runs `make data`, which checks both and rebuilds `build/areas.json` and the table page `dist/areas.html`, then checks that `methodology/` still matches the data. CI runs the same on every pull request.
- Check coordinates against each area's `source` link, never from memory alone.
- Look up coordinates only for areas newly added to `areas.yaml`, with `python3 scripts/openbeta.py search`; leave existing areas' coordinates as they are.
- `methodology/` explains how the content is chosen: `tiers.md` (which tier each area is in, and why), `tiers-sources.md` (the sources behind that, with links and counts), `trip-threads.yaml` (forum threads counted for `tiers.md`, collected by hand; `scripts/trip_questions.py` counts them), `merge-or-split.md` (which crags share one entry, and its name), `known-for.md` (the `known_for` field), `pitches.md` (the `pitches` field), `features.md` (the `features` field), `access.md` (the `access_issue` field: which areas carry the "Access issue" tag, with sources), `rock.md` (which rock comes first in `rock`), `cities.md` (which cities the map names), `terrain.md` (which relief is under it), `water.md` (which lakes and rivers it draws), `highways.md` (which roads) and `filters.md` (what the map page can be filtered by, and why). Read the matching file before changing that part of the data.
- Keep those files in step with the data: `tiers.md` whenever `tiers.yaml` changes, with any new source in `tiers-sources.md`, `merge-or-split.md` whenever entries are merged or split, the count of names in `known-for.md` whenever a `known_for` is added or removed, the checked counts in `pitches.md` and `features.md` whenever a `pitches` or `features` value is checked against a source, and the table in `access.md` whenever an `access_issue` is added, changed or removed.
- New rules for choosing content go in `methodology/`, one file per topic with the rules first and the decisions below. Keep DESIGN.md to the build, the schema and the checks.
- An idea for a field or change that isn't built yet stays on its own branch, in a methodology file that says so. It merges only with the change it describes.
- Generated files go in `build/` and `dist/`, which are gitignored. The one exception is `data/basemap/` (terrain, water and highways), which `make basemap` generates and is committed; don't edit it by hand.
- `make web` builds the map page in `dist/web/` (open `dist/web/index.html`). Code shared by the web page and the poster goes in `src/render/` and must not depend on the web page's controls or layout.
