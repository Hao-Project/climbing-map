# Climbing map

Map of important US (lower 48) rock climbing areas, built as an interactive web page and a printable poster from one data file.

Read `DESIGN.md` before changing anything: it holds the decisions agreed with the owner and the hosting constraint (no remote tiles or images in the published page).

- `data/areas.yaml` is the source of truth. Don't reorder tiers or ranks without asking; the owner reviews that list.
- Check coordinates against each area's `source` link, never from memory alone.
- Look up coordinates only for areas newly added to `areas.yaml`, with `python3 scripts/openbeta.py search`; leave existing areas' coordinates as they are.
- `data/ranking-notes.md` explains the tiers and ranks. Update it whenever tiers or ranks change in `areas.yaml`.
- Generated files go in `build/` and `dist/`, which are gitignored.
