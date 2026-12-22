# Merge or split: what counts as one area

Which neighbouring crags share one entry in `data/areas.yaml` ("one dot per destination"), and what that entry is called.

## The rule

The first draft had no rule for what counts as one area: Bishop and the Adirondacks were whole regions, while Lover's Leap and Donner Summit were separate cliffs that most climbers would both call Tahoe. The rule now:

- **Merge** when climbers name the trip by the region, or when one crag is only on the list because of its neighbour.
- **Keep separate** when each name stands on its own, or the two are different kinds of trip.
- **Name** a merged entry after the famous crag when one dominates; otherwise use the region or town. The other crags go in `includes`, and the map shows them under the area's name.

For scale: the Red River Gorge is about 15 miles end to end, and Summersville Lake is 18 miles from the New River Gorge proper. Both are treated as one area by everyone, so pairs up to that distance are fair to merge. New River Gorge has no `includes` for Summersville Lake or Meadow River Gorge, because climbers already take the name to cover them; the entry's point and climb count are for the gorge proper.

## Merged entries

| Entry | Includes | Miles apart | Why merged |
|---|---|---|---|
| Lake Tahoe | Lover's Leap, Donner Summit | 37 | Both are "Tahoe" to most climbers, and neither is a national name alone. |
| Chattanooga | Tennessee Wall, Foster Falls | 17 | The two route crags of a Chattanooga trip. |
| City of Rocks | Castle Rocks | 5 | Same granite, same trip; Castle Rocks was a borderline pick on its own. |
| Eldorado Canyon | Boulder Canyon | 7 | Boulder Canyon is the local cragging next to a tier-1 name. |
| Horseshoe Canyon Ranch | Sam's Throne | 17 | The two main areas of the Arkansas Ozarks. "Ozarks" would also be a fair name. |
| Flagstaff | Paradise Forks, Priest Draw, The Pit | 24 | None is a national name alone, and together they are what a Flagstaff trip means. Paradise Forks is the outlier, west of town. |
| North Shore | Palisade Head, Shovel Point | 2 | Two cliffs in one state park. "Palisade Head" would also be a fair name, since it has most of the climbing. |
| Wild Iris | Sinks Canyon | 12 | Both are "Lander" to most climbers, and Sinks Canyon wasn't on the list on its own. |

Sinks Canyon was on the list of areas left off in `ranking.md` until Claude proposed this merge and the owner agreed (2026-12-22). It has twice the climbs listed (717 against 340), and the two are 12 miles apart with Lander between them. The case for keeping them apart is their seasons: Wild Iris, at 9,000 feet, is a summer crag, while Sinks Canyon is lower and climbed all year. Opposite seasons are why Red Rock and Mount Charleston stay separate, but Mount Charleston is strong enough to have a dot of its own and Sinks Canyon wasn't. The merged entry's season is now year-round, with the description saying which crag is for which time of year.

The entry keeps the name Wild Iris, because that is the name climbers outside Wyoming know. Eldorado Canyon kept its name for the same reason, though Boulder Canyon has more climbs. "Lander" was the other choice. It names the trip and fits the year-round season better, but on the map it would hide the name of the crag most people are looking for.

## Kept separate on purpose

| Pair | Miles apart | Why separate |
|---|---|---|
| Bishop, Owens River Gorge | 13 | The gorge is a sport destination with its own name; Bishop is a bouldering trip. Bishop's entry is now bouldering only. |
| Stone Fort, Chattanooga | 16 | Stone Fort is known by name for its bouldering. |
| Yosemite Valley, Tuolumne Meadows | 14 | Both are famous names, with different seasons and styles. |
| Red Rock, Mount Charleston | 15 | Opposite seasons. |
| Flagstaff, Sedona | 22 | Different rock and a different kind of climbing: crags in the pines against sandstone towers. |
| Tuolumne Meadows, The Incredible Hulk | 18 | Different trailheads on opposite sides of the Sierra crest, and the Hulk is a backcountry wall. |

American Fork Canyon and Little Cottonwood Canyon (10 miles apart) and Virgin River Gorge and Moe's Valley (16 miles) were also considered for merging, as "Wasatch" and "St. George". The owner kept both pairs separate: each is two different kinds of climbing.

## Names

The two entries called The Needles carry their state in the name, "The Needles (SD)" and "The Needles (CA)", so they can be told apart on the map.
