# Merge or split: what counts as one area

Which neighbouring crags share one entry in `data/areas.yaml` ("one dot per destination"), and what that entry is called.

## The rule

The first draft had no rule for what counts as one area: Bishop and the Adirondacks were whole regions, while Lover's Leap and Donner Summit were separate cliffs that most climbers would both call Tahoe. The rule now:

- **Merge** when climbers name the trip by the region, or when one crag is only on the list because of its neighbour.
- **Keep separate** when each name stands on its own, or the two are different kinds of trip.
- **Name** a merged entry after the famous crag when one dominates; otherwise use the region or town. The other crags go in `includes`, which the area's card on the map page shows as "Includes".

For scale: the Red River Gorge is about 15 miles end to end, and Summersville Lake is 18 miles from the New River Gorge proper. Both are treated as one area by everyone, so pairs up to that distance are fair to merge. New River Gorge has no `includes` for Summersville Lake or Meadow River Gorge, because climbers already take the name to cover them; the entry's point and climb count are for the gorge proper.

## Merged entries

| Entry | Includes | Miles apart | Why merged |
|---|---|---|---|
| Lake Tahoe | Lover's Leap, Donner Summit | 37 | Both are "Tahoe" to most climbers, and neither is a national name alone. |
| Chattanooga | Tennessee Wall, Foster Falls | 17 | The two route crags of a Chattanooga trip. |
| City of Rocks | Castle Rocks | 5 | Same granite, same trip; Castle Rocks was a borderline pick on its own. |
| Eldorado Canyon | Boulder Canyon | 7 | Boulder Canyon is the local cragging next to a famous name. |
| Horseshoe Canyon Ranch | Sam's Throne | 17 | The two main areas of the Arkansas Ozarks. "Ozarks" would also be a fair name. |
| Flagstaff | Paradise Forks, Priest Draw, The Pit | 24 | None is a national name alone, and together they are what a Flagstaff trip means. Paradise Forks is the outlier, west of town. |
| North Shore | Palisade Head, Shovel Point | 2 | Two cliffs in one state park. "Palisade Head" would also be a fair name, since it has most of the climbing. |
| Wild Iris | Sinks Canyon | 12 | Both are "Lander" to most climbers, and Sinks Canyon wasn't on the list on its own. |
| Washington Pass | Mazama | 11 | Long routes on both sides of the same highway: alpine granite at the pass, bolted routes down the valley at Mazama. Alone, neither had a case for a higher tier than worth a trip. |

Sinks Canyon was on the list of areas left off (now in `tiers.md`) until Claude proposed this merge and the owner agreed (2026-12-22). It has twice the climbs listed (717 against 340), and the two are 12 miles apart with Lander between them. The case for keeping them apart is their seasons: Wild Iris, at 9,000 feet, is a summer crag, while Sinks Canyon is lower and climbed all year. Opposite seasons are why Red Rock and Mount Charleston stay separate, but Mount Charleston is strong enough to have a dot of its own and Sinks Canyon wasn't. The merged entry's season is now year-round, with the description saying which crag is for which time of year.

The entry keeps the name Wild Iris, because that is the name climbers outside Wyoming know. Eldorado Canyon kept its name for the same reason, though Boulder Canyon has more climbs. "Lander" was the other choice. It names the trip and fits the year-round season better, but on the map it would hide the name of the crag most people are looking for.

## Widened on 2026-12-25

Claude proposed both with the new tiers, and the owner agreed.

**The Incredible Hulk became High Sierra.** The old entry was one wall, and no list counted in `tiers.md` names it by itself. The lists name the High Sierra as a whole, or Mount Whitney, the Clyde Minaret or Charlotte Dome, and five climbers who were asked about long routes name the High Sierra. Together that passes the rule for a top destination. The entry follows OpenBeta's own High Sierra page, which holds the Hulk, the Minarets, the Palisades and Whitney, and `known_for` keeps the Hulk's name. The page covers a long stretch of the range, so the marker stands at the middle of its climbs, well south of the Hulk. Tuolumne Meadows, Yosemite Valley and The Needles (CA) are in the Sierra Nevada too, but each is a trip of its own and keeps its own dot.

**Washington Pass took in Mazama.** Climbers name Mazama for its long bolted routes and the pass for alpine granite, and the two are 11 miles apart on one highway. The pass keeps the name because it is the better known, and because Mazama is a village.

## Kept separate on purpose

| Pair | Miles apart | Why separate |
|---|---|---|
| Bishop, Owens River Gorge | 13 | The gorge is a sport destination with its own name; Bishop is a bouldering trip. Bishop's entry is now bouldering only. |
| Stone Fort, Chattanooga | 16 | Stone Fort is known by name for its bouldering. |
| Yosemite Valley, Tuolumne Meadows | 14 | Both are famous names, with different seasons and styles. |
| Red Rock, Mount Charleston | 15 | Opposite seasons. |
| Flagstaff, Sedona | 22 | Different rock and a different kind of climbing: crags in the pines against sandstone towers. |
| Tuolumne Meadows, High Sierra | 69 | Domes beside a road against walls that take hours to walk to. The Hulk, part of the High Sierra entry, is 18 miles from Tuolumne. |
| High Sierra, Bishop | 14 | The peaks are above the town, but one trip is alpine climbing in summer and the other bouldering in winter. |
| High Sierra, Alabama Hills | 44 | Short sport routes in the desert. Mount Whitney, part of High Sierra, is 9 miles from them. |
| Pilot Mountain, Moore's Wall | 11 | Two state parks: short sport routes and top-roping at one, longer trad at the other. |
| Bolton, Smugglers' Notch | 12 | Mostly routes at one, bouldering at the other. |
| Cowell, Horseshoe Canyon Ranch | 13 | Mostly bouldering against mostly sport. Sam's Throne, part of the ranch's entry, is nearer to Cowell than the ranch is, so this is the closest call of the new pairs. |
| Little River Canyon, Sand Rock | 15 | Steep sport in a canyon against easy top-roping. |
| Table Rock (SC), Looking Glass Rock | 18 | Different states, and each has its own name. |
| Laurel Knob, Looking Glass Rock | 18 | Each has its own name for long routes. |
| Guest River Gorge, Hidden Valley | 18 | Mostly bouldering at one, sport routes at the other. |
| Boone, Linville Gorge | 20 | Bouldering against long trad in a wilderness gorge. |

American Fork Canyon and Little Cottonwood Canyon (10 miles apart) and Virgin River Gorge and Moe's Valley (16 miles) were also considered for merging, as "Wasatch" and "St. George". The owner kept both pairs separate: each is two different kinds of climbing.

The pairs with an area added on 2026-12-25 were drafted by Claude, and the owner hasn't gone through them one by one. Whiteside Mountain, 73 climbs and about 7 miles from Laurel Knob, isn't on the map. It could join Laurel Knob's `includes`. Rose Ledge, 66 climbs and under two miles from Farley Ledges, could join that entry the same way; its parking lot is the way in while the main one is closed.

## Names

The two entries called The Needles carry their state in the name, "The Needles (SD)" and "The Needles (CA)", so they can be told apart on the map.

Two of the areas added on 2026-12-25 carry their state for the same reason, though their namesakes aren't areas here. Table Rock (SC) is easily taken for the Table Rock in Linville Gorge, which is that area's `known_for`. Pictured Rocks (IA) is easily taken for the national lakeshore in Michigan.

Mickey's Beach is named after the crag (owner, 2026-12-25). Stinson Beach, the town beside it, is the name more people know, and it is in the description.
