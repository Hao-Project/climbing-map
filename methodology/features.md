# Choosing `features`

How the `features` field in `data/areas.yaml` is filled in. Where the field is shown, and the limits the build checks, are in `DESIGN.md`.

Agreed with the owner on 2026-12-13 and 2026-12-22. `rock` says what the rock is; `features` says what the climbing on it is known for: its shape, how the rock feels, its towers or its grades. That is much of what a climber wants to know when choosing a trip, and the rock key can't carry it: the same sandstone gives Indian Creek its splitter cracks and the Red River Gorge its steep pockets.

## The tags

| Tag | Means | Known for it, for example |
|---|---|---|
| `cracks` | Splitters, corners, chimneys and offwidths | Indian Creek, Yosemite Valley, Vedauwoo, Index |
| `slab` | Low-angle friction climbing | Looking Glass Rock, Tuolumne Meadows, Enchanted Rock, Joshua Tree |
| `steep` | Overhanging and pumpy | Red River Gorge, Rifle, Obed, Maple Canyon |
| `edges` | Face climbing on edges and crimps | New River Gorge, Smith Rock, Joe's Valley |
| `pockets` | Pockets and huecos | Red River Gorge, Ten Sleep Canyon, Hueco Tanks, Wild Iris |
| `slopers` | Rounded holds that rely on friction | Horse Pens 40, Stone Fort, Rocktown |
| `roofs` | Horizontal roofs and breaks | The Gunks, Obed, Chattanooga (Tennessee Wall) |
| `columns` | Columnar rock: stemming between the columns, the cracks that split them, or bolted routes on their faces | Devils Tower, Trout Creek, Vantage, Diablo Canyon |
| `knobs` | Knobs and crystals that stick out of the face (big ones are called chickenheads) | Tuolumne Meadows, Cochise Stronghold, Pinnacles, The Needles (SD) |
| `towers` | Free-standing towers and spires, climbed to a small summit | Castle Valley, Sedona, The Needles (SD) |
| `moderates` | Many good routes at easier grades | Red Rock, The Gunks, Lake Tahoe (Lover's Leap), Shelf Road |
| `stiff` | Hard for the grade, or "sandbagged" | Yosemite Valley, Eldorado Canyon, Seneca Rocks, Joshua Tree |
| `slick` | Smooth or polished rock with little friction | Devil's Lake, Great Falls, Rifle, American Fork Canyon |
| `sharp` | Rough or sharp rock that is hard on the skin | Vedauwoo, Bishop (the Buttermilks), Joshua Tree, Shelf Road |

## Rules

- **Known for, not found at.** Give a tag only if climbers would name that feature when asked what the area is known for. Yosemite has slabs, but it is known for cracks.
- **The most defining first,** as with `rock`. There is no limit, but few areas are known for more than two or three.
- **On every area, but the list can be empty.** `[]` says the area isn't known for any of these. Rocky Mountain National Park has cracks, but it is known for its alpine walls.
- **A tag needs at least three areas.** That keeps the list short enough to filter on. A tag only one area uses says less than the description already does.
- **Don't repeat other fields.** Maple Canyon's cobbles are already said by its rock, `conglomerate`. Long routes are in `pitches`; alpine, big wall and highball climbing belong in `styles`.

## Left out on purpose

- `offwidths`: inside `cracks`. Only Vedauwoo is clearly known for them.
- `stemming`: a way of moving, not a shape of the rock, and people stem in any corner. It is part of what `columns` means.
- `highballs`: a bouldering style, so it belongs in `styles`.
- `committing`: only the Black Canyon of the Gunnison is clearly known for it.
- `soft`: climbers would read it as easy for the grade. Rock that breaks when wet is a warning, so it goes in the description.
- `cobbles`: only Maple Canyon, and its rock already says it.

## Sources and checking

**Where the current values come from.** They were drafted on 2026-12-22 from the areas' descriptions in `areas.yaml` and from web searches asking what an area is known for (summaries of Mountain Project, guide and park pages, not the pages themselves). Until an area is checked, treat its tags as a draft.

**How to check one.** Open the area on Mountain Project and read its description, and those of its most-starred routes and problems. Give a tag when the description says the area is known for that feature, or when most of its best-known climbs have it. A feature that is only listed among others doesn't count. Do this by hand: the site's terms don't allow scraping, and OpenBeta has almost no descriptions. When an entry has `includes`, check those crags too.

**Recording it.** Once an area is checked, keep its tags or change them, and add it to the count below.

Checked against a source: 0 of 100.
