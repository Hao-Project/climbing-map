# Choosing `features` (proposal)

**Status: an idea, not built.** No area in `data/areas.yaml` has this field yet, and the build doesn't know it. Discussed with the owner on 2026-12-13 and 2026-12-22. Merge this file only together with the field, since `methodology/` gets no placeholder files.

## What it's for

`rock` says what the rock is. `features` would say what the climbing on it is shaped like: cracks, pockets, roofs. That is much of what a climber wants to know when choosing a trip, and the rock key can't carry it: the same sandstone gives Indian Creek its splitter cracks and the Red River Gorge its steep pockets.

It would also let the table page, and later the map, filter by it ("show me crack climbing"). The table page's filter already searches the descriptions, but it finds only the areas whose description happens to use the word.

How the rock feels to touch (soft, sharp, slick) is a separate proposal, `surface`, on the `surface-field` branch.

## The field

```yaml
- name: Red River Gorge
  features: [steep, pockets]
```

- Up to 3 tags from the list below, the most defining first.
- On every area, so that a filter by feature misses nobody. An area not known for any one shape gets an empty list, `[]`, which says it was looked at and nothing stood out.

## The tags (draft)

| Tag | Means | Areas known for it (draft, unchecked) |
|---|---|---|
| `cracks` | Splitters, corners, chimneys and offwidths | Indian Creek, Yosemite Valley, Vedauwoo, Index |
| `slab` | Low-angle friction climbing | Tuolumne Meadows, Cathedral and Whitehorse Ledges, Enchanted Rock, Joshua Tree |
| `steep` | Overhanging and pumpy | Red River Gorge, Rifle, Obed, Maple Canyon |
| `edges` | Face climbing on edges and crimps | New River Gorge, Seneca Rocks, Joe's Valley |
| `pockets` | Pockets and huecos | Red River Gorge, Ten Sleep Canyon, Hueco Tanks, Rocktown |
| `slopers` | Rounded holds that rely on friction | Horse Pens 40, Stone Fort, Rocktown |
| `roofs` | Horizontal roofs and breaks | The Gunks, Hueco Tanks, Chattanooga (Tennessee Wall) |
| `columns` | Columnar rock: stemming between the columns, the cracks that split them, or bolted routes on their faces | Devils Tower, Trout Creek, Vantage, Diablo Canyon |
| `knobs` | Knobs and crystals that stick out of the face (big ones are called chickenheads) | Tuolumne Meadows, Cochise Stronghold, Pinnacles, The Needles (SD) |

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
- `offwidths`: inside `cracks`. Only Vedauwoo is clearly known for them, short of the three areas a tag needs.
- `stemming`: a way of moving, not a shape of the rock, and people stem in any corner. It is part of what `columns` means.
- `cobbles`: only Maple Canyon, and its rock already says it.

## Sources and checking

Check an area's tags on its Mountain Project page: the area description, and the descriptions and photos of its most-starred routes and problems. Give a tag when a good share of the best-known climbs have that feature, not when any climb does. Keep a count here, as `pitches.md` does: "Checked against a source: N of 100".

## Decided on 2026-12-22

- `knobs` and `columns` stay; `offwidths` stays inside `cracks`.
- On every area, with an empty list allowed. A forced tag would break "known for, not found at".
- The most defining tag comes first, as with `rock`. The build keeps the order.
- Shown on the map page when hovering an area, in the details card, and on the table page. Not on the markers, whose shape and colour are taken, nor on the poster's side list, which has little room.
- The name is `features`. Also considered: `character`, `terrain`.

## What building it would touch

- `DESIGN.md`: the field in the `areas.yaml` schema, and a rule under "Rules the build checks" (tags from the list, at most 3, no repeats).
- `scripts/build_data.py`: that check, and the field passed into `build/ranked-areas.json`.
- `src/render/facts.js` and `map.js`: the tags on the hover plate.
- `src/web/app.js`: a row in the details card.
- `src/table/`: a column, and the tags among the words the filter searches.
- `CLAUDE.md`: this file in the list of methodology files, and its checked count under "keep those files in step".
- `scripts/check_methodology.py`: the checked count, as for `pitches.md`.
- `data/areas.yaml`: tags for all 100 areas, drafted, reviewed by the owner, then checked.
