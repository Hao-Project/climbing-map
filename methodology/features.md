# Choosing `features`

How the `features` field in `data/areas.yaml` is filled in. Where the field is shown, and the limits the build checks, are in `DESIGN.md`.

Agreed with the owner on 2026-12-13 and 2026-12-22. `rock` says what the rock is; `features` says what the climbing on it is shaped like. That is much of what a climber wants to know when choosing a trip, and the rock key can't carry it: the same sandstone gives Indian Creek its splitter cracks and the Red River Gorge its steep pockets.

## The tags

| Tag | Means | Known for it, for example |
|---|---|---|
| `cracks` | Splitters, corners, chimneys and offwidths | Indian Creek, Yosemite Valley, Vedauwoo, Index |
| `slab` | Low-angle friction climbing | Looking Glass Rock, Tuolumne Meadows, Enchanted Rock, Joshua Tree |
| `steep` | Overhanging and pumpy | Red River Gorge, Rifle, Obed, Maple Canyon |
| `edges` | Face climbing on edges and crimps | New River Gorge, Smith Rock, Joe's Valley |
| `pockets` | Pockets and huecos | Red River Gorge, Ten Sleep Canyon, Hueco Tanks, Wild Iris |
| `slopers` | Rounded holds that rely on friction | Horse Pens 40, Stone Fort, Rocktown, Coopers Rock |
| `roofs` | Horizontal roofs and breaks | The Gunks, Obed, Chattanooga (Tennessee Wall) |
| `columns` | Columnar rock: stemming between the columns, the cracks that split them, or bolted routes on their faces | Devils Tower, Trout Creek, Vantage, Diablo Canyon |
| `knobs` | Knobs and crystals that stick out of the face (big ones are called chickenheads) | Tuolumne Meadows, Cochise Stronghold, Pinnacles, The Needles (SD) |

## Rules

- **Known for, not found at.** The tags an area is known for, not everything found there, as with `pitches`. Yosemite has slabs, but it is known for cracks.
- **Up to three, the most defining first,** as with `rock`.
- **On every area, but the list can be empty.** `[]` says the area was looked at and no one shape stood out. A forced tag would break the first rule.
- **A tag needs at least three areas.** That keeps the list short enough to filter on. A tag only one area uses says less than the description already does.
- **Don't repeat other fields.** Maple Canyon's cobbles are already said by its rock, `conglomerate`. Highball bouldering belongs in `styles`.
- **Shape, not surface.** How the rock feels (soft, sharp, slick) is not a feature.

## Left out on purpose

- `offwidths`: inside `cracks`. Only Vedauwoo is clearly known for them.
- `stemming`: a way of moving, not a shape of the rock, and people stem in any corner. It is part of what `columns` means.
- `towers`: an objective, not the shape of the climbing.
- `highballs`: a bouldering style, so it belongs in `styles`.
- `cobbles`: only Maple Canyon, and its rock already says it.

## Sources and checking

**Where the current values come from.** They were drafted on 2026-12-22 from the areas' descriptions in `areas.yaml` and, where those didn't settle it, from web searches (summaries of Mountain Project, guide and park pages, not the pages themselves). Until an area is checked, treat its tags as a draft.

**How to check one.** Open the area on Mountain Project and read its description, and those of its most-starred routes and problems. Give a tag when a good share of the best-known climbs have that feature, not when any climb does. Do this by hand: the site's terms don't allow scraping, and OpenBeta has almost no descriptions. When an entry has `includes`, check those crags too.

**Recording it.** Once an area is checked, keep its tags or change them, and add it to the count below.

Checked against a source: 0 of 100.

Searches didn't settle these, so their empty lists mean "not known yet": Horseshoe Canyon Ranch, Linville Gorge, Clear Creek Canyon and Roy.
