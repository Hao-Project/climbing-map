# Choosing `features` (proposal)

**Status: an idea, not built.** No area in `data/areas.yaml` has this field yet, and the build doesn't know it. Discussed with the owner on 2026-12-13, to be worked on later. Merge this file only together with the field, since `methodology/` gets no placeholder files.

## What it's for

`rock` says what the rock is. `features` would say what the climbing on it is shaped like: cracks, pockets, roofs. That is much of what a climber wants to know when choosing a trip, and the rock key can't carry it: the same sandstone gives Indian Creek its splitter cracks and the Red River Gorge its steep pockets.

It would also let the table page, and later the map, filter by it ("show me crack climbing"), which nothing on the page can do now.

How the rock feels to touch (soft, sharp, slick) is a separate proposal, `surface`, on the `surface-field` branch.

## The field

```yaml
- name: Red River Gorge
  features: [steep, pockets]
```

- 1–3 tags from the list below.
- On every area, so that a filter by feature misses nobody.

## The tags (draft)

| Tag | Means | Areas known for it (draft, unchecked) |
|---|---|---|
| `cracks` | Splitters, corners, chimneys and offwidths | Indian Creek, Yosemite Valley, Vedauwoo, Index |
| `slab` | Low-angle friction climbing | Tuolumne Meadows, Cathedral and Whitehorse Ledges |
| `steep` | Overhanging and pumpy | Red River Gorge, Rifle, Obed, Maple Canyon |
| `edges` | Face climbing on edges and crimps | New River Gorge, Seneca Rocks, Joe's Valley |
| `pockets` | Pockets and huecos | Red River Gorge, Ten Sleep Canyon, Hueco Tanks, Rocktown |
| `slopers` | Rounded holds that rely on friction | Horse Pens 40, Stone Fort |
| `roofs` | Horizontal roofs and breaks | The Gunks, Hueco Tanks, Chattanooga (Tennessee Wall) |
| `columns` | Columnar rock, climbed up the cracks between the columns | Devils Tower, Trout Creek, Vantage |
| `knobs` | Knobs and crystals on the face | Tuolumne Meadows |

A few areas as they might look:

```yaml
- name: The Gunks
  features: [roofs, edges]
- name: Hueco Tanks
  features: [steep, pockets, roofs]
- name: Devils Tower
  features: [columns, cracks]
- name: Maple Canyon
  features: [steep]
```

Most of these come from the areas' current descriptions ("steep, pocketed sandstone", "horizontal roofs and ledges"), the rest from general knowledge. None is checked.

## Rules (proposed)

- **Known for, not found at.** The tags an area is known for, not everything found there, as with `pitches`. Yosemite has slabs, but it is known for cracks.
- **A tag needs at least three areas.** That keeps the list short enough to filter on. A tag only one area uses says less than the description already does.
- **Don't repeat other fields.** Maple Canyon's cobbles are already said by its rock, `conglomerate`. Highball bouldering belongs in `styles`.
- **Shape, not surface.** Soft, sharp and slick go in `surface`.

## Left out on purpose

- `towers` (Castle Valley, Sedona, The Needles (SD)): an objective, not the shape of the climbing.
- `highballs`: a bouldering style, so it belongs in `styles`.
- `offwidths`: inside `cracks` for now, though Vedauwoo is a case for its own tag.
- `cobbles`: only Maple Canyon, and its rock already says it.

## Sources and checking

Check an area's tags on its Mountain Project page: the area description, and the descriptions and photos of its most-starred routes and problems. Give a tag when a good share of the best-known climbs have that feature, not when any climb does. Keep a count here, as `pitches.md` does: "Checked against a source: N of 100".

## Open questions

- Is `knobs` worth keeping, with only one area it surely fits?
- On every area, or optional like `known_for`? On every area makes the filter complete but means 100 calls.
- Where it shows: the side panel and the table page for sure. The poster's side list has little room. Not on the markers, whose shape and colour are taken.
- Order: most defining tag first, or sorted by the build?
- Name: `features`. Also considered: `character`, `terrain`.

## What building it would touch

- `DESIGN.md`: the field in the `areas.yaml` schema, and a rule under "Rules the build checks" (tags from the list, 1–3, no repeats).
- `scripts/build_data.py`: that check, and the field passed into `build/ranked-areas.json`.
- `src/table/`: a column and a filter. The side panel comes with map step 5.
- `CLAUDE.md`: this file in the list of methodology files, and its checked count under "keep those files in step".
- `scripts/check_methodology.py`: the checked count, as for `pitches.md`.
- `data/areas.yaml`: tags for all 100 areas, drafted, reviewed by the owner, then checked.
