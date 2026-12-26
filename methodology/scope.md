# What the map covers

Which places can be on the map at all: what kind of climbing, and where. An area has to pass this before anything else in `methodology/` applies to it. Only then does `tiers.md` give it a tier, `merge-or-split.md` decide what it takes in, and the other files fill in its fields.

Agreed with the owner on 2026-12-13: the map stays a map of rock climbing, and the rule is written down here. The wording below, and the call marked *draft*, are Claude's (2026-12-26), for the owner to review.

## The rule

**An area can be on the map if its main draw is climbing on rock, it is in the lower 48, and climbers are allowed there.**

- **Climbing on rock** means routes of any length, however they are protected, bouldering, and deep-water soloing. The `styles` in `areas.yaml` name all but the last (sport, trad, toprope, big wall, alpine, bouldering), and aid climbing comes in with big walls.
- **The setting doesn't matter.** A rock route high in the mountains is in, just as one beside a road is. How far people travel for it sets its tier, as for any other area (`tiers.md`).
- **The main draw decides** when an area has more than one kind of climbing. An area known first for ice, with some rock, is out (Hyalite). An area known for its rock, with ice in winter, is in for its rock (Cannon Cliff, Rocky Mountain National Park).
- **The lower 48** is the map's extent (`DESIGN.md`). The build checks every area's point and state against it.
- **Climbers are allowed there** follows the rule in `access.md`. A lasting ban, or land where climbers have no permission and none is expected, keeps an area off. A temporary closure doesn't; the area gets an "Access issue" tag instead. Standing limits don't keep an area off either, such as set days or hours, permits and fees: climbers are still allowed there (Willow River, closed to them on Saturdays).

**What this file doesn't decide.** Which tier an area is in, and which local favorites make the list, is for `tiers.md`. So is leaving off an area whose dot would sit on a neighbour's (Big Bend, Black Mountain). What counts as one area is in `merge-or-split.md`. Clark Mountain and Exit 38 are in scope, and are left off for reasons given in `tiers.md`.

## Out of scope

| What | Why | For example |
|---|---|---|
| Ice and mixed climbing | The main draw isn't rock | Ouray, Lake Willoughby, Hyalite |
| Snow and glacier mountaineering | The goal is a summit by snow or ice, not a rock route | Mount Rainier, Mount Shasta |
| Gyms and other artificial walls | Not rock | |
| Alaska and Hawaii | Outside the map's extent | |
| Areas closed for good, or with no permission | The rule in `access.md` | Muscatatuck, Great Barrington |

Areas left off for scope are listed with the other areas left off, with their reasons: in `tiers.md` under "Considered and left off" (Hyalite), or in `access.md` under "Kept off the map over access".

## In scope, at the edges

| What | Why it's in | Areas |
|---|---|---|
| Alpine rock | The goal is a rock route | The eight areas with `alpine` in `styles`: Cannon Cliff, Elephant's Perch, Grand Teton, High Sierra, Rocky Mountain National Park, Tuolumne Meadows, Washington Pass, Wind River Range |
| Big walls and aid | Long routes on rock; they count as `multi` in `pitches` | Yosemite Valley, Zion |
| Top-roping | Climbing on rock, however it is protected | Grand Ledge (top-rope only), Great Falls |
| Deep-water soloing | Climbing on rock, with water below instead of a rope or pads (see the decision below) | Fremont Canyon, on the map for its trad and sport, has some |
| Areas with standing limits | Climbers are allowed there, only not at all times (see the decision below) | Willow River, not on the map yet |
| Rock areas that also have ice | In for their rock (see the call below) | Cannon Cliff, the Adirondacks, Rocky Mountain National Park |

## Decisions

### Rock only (owner, 2026-12-13)

The owner asked why the map has no ice climbing. Nothing in how areas are chosen had decided it: the project was set up as a map of rock climbing, and the rule had never been written down. Four options were weighed:

| Option | Outcome |
|---|---|
| Keep to rock, and write the scope down | **Chosen.** This file. |
| Ice as a layer of its own: a separate list and tiers, a marker shape of its own, a switch to show it, kept out of `tiers.yaml` | Not now. It needs a new list with sources of its own, new build checks, a new legend entry, and a source for coordinates (how much ice OpenBeta covers hasn't been checked). It is the way to go if the map is ever meant to be one of US climbing rather than US rock climbing. |
| Mention ice on the rock areas that have it | It would leave out the areas known only for ice (Ouray, Lake Willoughby), and so give a false picture of ice climbing. |
| Put ice areas in the same tiers | The tiers count lists only for their own kind of climbing, and none of the lists is about ice. |

### Deep-water soloing is in (owner, 2026-12-26)

A first draft of this file had deep-water soloing out as a kind of its own. The owner put it in scope: it is climbing on rock. Only the rule changed. No area is on the map for its deep-water soloing, `styles` has no word for it, and it is neither one of the kinds in `tiers.yaml` nor a filter on the map page.

### No tag for deep-water soloing (owner, 2026-12-26)

[Issue 31](https://github.com/Hao-Project/climbing-map/issues/31) asked whether to tag the areas that have it. The owner chose no tag: too few areas on the map have a good case for one, and most of the best-known US places for it, such as Lake Powell and Lake Travis, aren't on the map, so a tag on a few areas could look like the full list. `styles` doesn't promise to name every kind of climbing an area has.

Fremont Canyon's `description` says that some of its routes can be deep-water soloed. That rests on Mountain Project's page for [Alcovanath](https://www.mountainproject.com/area/122721827/alcovanath?print=1), the part of the canyon by Alcova, and a comment on its page for [The Bridge](https://mountainproject.com/area/105827664/the-bridge?print=1). Both were read through search results only, on 2026-12-26, and no rule on falling or jumping into the water there was looked up. *Open: read both pages, and check for such a rule.*

### Standing limits don't rule an area out (owner, 2026-12-26)

Willow River, WI had been kept off for its limits: no climbing on Saturdays, and shorter hours on Fridays and Sundays in the warm months. The owner decided that it belongs on the map. The rule above is Claude's wording of that: an area with standing limits is in scope, since climbers are allowed there the rest of the time. It isn't on the map yet; adding it is [issue 30](https://github.com/Hao-Project/climbing-map/issues/30).

### Ice at rock areas isn't mentioned (*draft*)

An area that is in for its rock describes its rock climbing. Its `description`, `styles` and `season` don't mention ice, and none does now. If a few entries mentioned it and the rest didn't, readers could take those few as the map's list of places to climb ice. `season` also feeds the month filter (`filters.md`), so winter months added for ice would show an area as in season in January when its rock isn't. For the owner to confirm.
