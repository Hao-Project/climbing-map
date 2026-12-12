# Climbing map

Map of important US (lower 48) rock climbing areas, built as an interactive web page and a printable poster from three data files.

Read `DESIGN.md` before changing anything: it holds the decisions agreed with the owner and the hosting constraint (no remote tiles or images in the published page).

- `data/areas.yaml` (what each area is, sorted by state then name) and `data/ranking.yaml` (tiers and ranks) are the source of truth. Don't change tiers or ranks without asking; the owner reviews that list.
- `data/visits.yaml` is the owner's own list of areas visited and to visit. Change it only when the owner says which areas to add or move; never guess where they have been.
- For changes to the area list, the ranking or the data layout, propose and discuss first, with name options where a name is needed; edit only after the owner says to go ahead.
- After editing any of the three files, run `make data`. It checks them all and rebuilds `build/ranked-areas.json` and the table page `dist/ranked-areas.html`.
- Check coordinates against each area's `source` link, never from memory alone.
- Look up coordinates only for areas newly added to `areas.yaml`, with `python3 scripts/openbeta.py search`; leave existing areas' coordinates as they are.
- `data/ranking-notes.md` explains the tiers and ranks. Update it whenever `ranking.yaml` changes.
- Generated files go in `build/` and `dist/`, which are gitignored.
