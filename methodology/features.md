# Choosing `features`

How the `features` field in `data/areas.yaml` is filled in. Where the field is shown, and the limits the build checks, are in `DESIGN.md`.

Agreed with the owner on 2026-12-13, 2026-12-22 and 2026-12-23. `rock` says what the rock is; `features` says what the climbing on it is known for: its shape, how the rock feels, its towers or shore cliffs, its grades, or how far apart the protection is. That is much of what a climber wants to know when choosing a trip, and the rock key can't carry it: the same sandstone gives Indian Creek its splitter cracks and the Red River Gorge its steep pockets.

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
| `shore-cliffs` | Cliffs that rise straight out of the sea or a Great Lake | Acadia, North Shore, Mickey's Beach |
| `moderates` | Many good routes at easier grades | Red Rock, The Gunks, Lake Tahoe (Lover's Leap), Shelf Road |
| `stiff` | Hard for the grade, or "sandbagged" | Yosemite Valley, Eldorado Canyon, Seneca Rocks, Joshua Tree |
| `runout` | Long gaps between bolts or gear, so a fall can be long | Tuolumne Meadows, The Needles (SD), Cochise Stronghold, Tahquitz and Suicide Rocks |
| `slick` | Smooth or polished rock with little friction | Devil's Lake, Great Falls, Rifle, American Fork Canyon |
| `sharp` | Rough or sharp rock that is hard on the skin | Vedauwoo, Bishop (the Buttermilks), Joshua Tree, Shelf Road |
| `loose` | Rock that breaks or sheds, or "choss" | Vantage, Black Canyon of the Gunnison, Sedona, Cannon Cliff |

## Rules

- **Known for, not found at.** Give a tag only if climbers would name that feature when asked what the area is known for. Yosemite has slabs, but it is known for cracks.
- **The most defining first,** as with `rock`. There is no limit, but few areas are known for more than two or three.
- **On every area, but the list can be empty.** `[]` says the area isn't known for any of these. Rocky Mountain National Park has cracks, but it is known for its alpine walls. The same goes for High Sierra.
- **A tag needs at least three areas.** That keeps the list short enough to filter on. A tag only one area uses says less than the description already does.
- **No exceptions now.** `shore-cliffs` was one, with two areas (owner, 2026-12-23), until Mickey's Beach made it three. A new exception needs the owner's agreement and a reason here.
- **`shore-cliffs`, not `sea-cliffs`** (owner, 2026-12-30). It was `sea-cliffs` until then. Climbers do say "sea cliff" for North Shore too, but Lake Superior is a lake, and "Known for sea cliffs" over a place in Minnesota reads as a mistake. The new name is true of all three areas, and what the tag means hasn't changed.
- **Don't repeat other fields.** Maple Canyon's cobbles are already said by its rock, `conglomerate`. Long routes are in `pitches`; alpine, big wall and highball climbing belong in `styles`.

## Left out on purpose

- `chimneys`, `offwidths`: widths of crack, so they are inside `cracks`, as finger and hand cracks are. They usually define a route, not an area: Epinephrine is known for its chimneys, Red Rock isn't. Vedauwoo is the exception, known for its offwidths, and its description says so. Leaving them out loses little.
- `stemming`: a way of moving, not a shape of the rock, and people stem in any corner. It is part of what `columns` means.
- `highballs`: a bouldering style, so it belongs in `styles`.
- `committing`: only the Black Canyon of the Gunnison is clearly known for it.
- `soft`: climbers would read it as easy for the grade. Rock that breaks when wet, as at Zion and Sedona, is a warning, so it goes in the description.
- `choss`: the climbers' word for `loose`, but an insult too, and places like the Black Canyon and Cannon Cliff also have a lot of good rock. Loose rock is a warning, as soft rock is, but it is something climbers name an area for.
- `cobbles`: only Maple Canyon, and its rock already says it.
- History: it fits Eldorado Canyon, but also Yosemite, Smith Rock, Tahquitz, Hueco Tanks and more, so it wouldn't narrow anything down.
- A mix of everything: an empty list already says that.

## Close calls

Tags that were considered for an area and left off:

| Area | Left off | Why |
|---|---|---|
| The Gunks | `stiff` | Climbers disagree. Some call the grades below 5.10 sandbagged; others say they match other areas, and many of the classics have been upgraded since they were first graded. |
| Vedauwoo | `stiff` | Only one source clearly says so. |
| Queen Creek | `sharp`, `pockets`, `edges` | The rock is described with all three, but the area is known as the sport climbing and bouldering near Phoenix. |
| Little Cottonwood Canyon | `sharp` | The granite is called abrasive, but the canyon is known for its cracks and slabs. |
| Red Rock | `edges`, `cracks` | It has plenty of both, but it is known for long moderate routes and for variety. |
| City of Rocks | `edges`, `cracks`, `knobs` | It is known for good granite with a bit of everything. |
| Black Canyon of the Gunnison | `cracks` | It has clean cracks, but it is known for loose rock and for being serious. |
| Eldorado Canyon | `edges`, `roofs` | It is known for its history and its old-school grades. |
| Smith Rock | `pockets`, `knobs` | Both are there, but it is known for thin face climbing. |
| Tuolumne Meadows | `cracks` | It has good ones, but it is known for runout slabs and knobs. |
| The Needles (CA) | `knobs` | They make the faces climbable, but it is famous for its cracks. |
| Owens River Gorge | `edges`, `pockets` | It is known for how many bolted routes it has. |
| Rumney | `steep`, `edges` | It is known as New England's main sport crag, with routes at every angle. |
| Maple Canyon, Seneca Rocks, Rifle | `loose` | Only one or two climbers say so of each. |
| Great Falls | `moderates` | Most routes are easy to moderate, but it is known for top-roping on slick rock. |
| Gallatin Canyon | `moderates` | It has plenty of moderate trad, but a local guide warns that the grades are often sandbagged. |
| South Platte | `runout` | Its slabs are known for it, but the area is known as much for its cracks. Check this one first. |
| Cathedral and Whitehorse Ledges | `runout` | True of Whitehorse's slabs; nothing says so of Cathedral. |
| Virgin River Gorge | `runout` | One magazine ranks it among the most runout crags, but it is known for steep, hard routes. |

Tags that are in, but are the least certain, so check these first:

| Area | Tag | Why |
|---|---|---|
| American Fork Canyon | `slick` | Several sources call the limestone slick or polished, but the canyon is known first for steep pockets. |
| Rifle | `slick` | From our own description ("polished"); the searches didn't mention it. |
| Shelf Road | `sharp` | From our own description; climbers also call the rock grippy. |
| Penitente Canyon | `pockets` | From our own description; the searches didn't mention them. |
| Joe's Valley | `edges` | From our own description ("crimpy"); the searches didn't mention them. |
| Pinnacles | `loose` | The park service calls the rock weak and loose in places, but the area is known first for its knobs. |
| Diablo Canyon | `loose` | Rockfall is a known risk, but the sources are few. |
| Tahquitz and Suicide Rocks | `slab`, `runout` | True of Suicide; Tahquitz is known more for its history. |
| Cochise Stronghold | `runout` | From our own description ("spaced bolts") and comments on single routes, such as What's My Line. |
| Sand Rock | `moderates` | Our own description says most routes are easy to top-rope, which is about setting up the rope as much as the grades. |

## Sources and checking

**Where the current values come from.** They were drafted on 2026-12-22, with `runout`, `shore-cliffs` and Sand Rock's `moderates` added on 2026-12-23, from the areas' descriptions in `areas.yaml` and from web searches asking what an area is known for (summaries of Mountain Project, guide and park pages, not the pages themselves). The 41 areas added on 2026-12-25, and Willow River the day after, were drafted when they were added, from the pages listed for them in `tiers-sources.md`. Until an area is checked, treat its tags as a draft.

**How to check one.** Open the area on Mountain Project and read its description, and those of its most-starred routes and problems. Give a tag when the description says the area is known for that feature, or when most of its best-known climbs have it. A feature that is only listed among others doesn't count. Do this by hand: the site's terms don't allow scraping, and OpenBeta has almost no descriptions. When an entry has `includes`, check those crags too.

**Recording it.** Once an area is checked, keep its tags or change them, and add it to the count below.

Checked against a source: 0 of 142.
