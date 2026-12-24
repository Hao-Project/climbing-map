# Why the areas are tiered and ranked the way they are

Notes on `data/ranking.yaml`, which sets the tier and rank of each area in `data/areas.yaml`. Claude drafted the list on 2026-12-11 and reworked it with the owner the same day: the top 20 are ranked one by one, everything below is in ranges, and some neighbouring crags were merged into one entry (see `merge-or-split.md`). Thirteen areas were then added to bring the list from 87 to 100, and tier 3 was recut into two ranges of 25; see "From 87 to 100" below. The placements inside tiers 2 and 3 are still Claude's draft for the owner to adjust.

## What the order is based on

There is no survey or official ranking of US climbing areas. These placements are judgement, drawn from the general reputation of each area: guidebooks, climbing media, how often an area comes up as a trip destination, and its place in climbing history. None of it was checked against a source the way the coordinates were. Treat the tiers as fairly defensible and the order inside a tier as opinion.

Four questions decided where an area went, in roughly this order of weight:

1. **Who travels there?** Climbers from across the country and abroad (tier 1), climbers from neighbouring states and the occasional road trip (tier 2), or mostly people within a few hours' drive (tier 3).
2. **Is it the defining place for something?** Indian Creek for splitter cracks, Smith Rock for the start of US sport climbing, Hueco for modern bouldering. Being the reference point for a style counts for a lot.
3. **How much and how good?** Size and quality of the climbing. OpenBeta's climb counts (in the lists below) are one rough signal, but a weak one: they reward dense sport and bouldering areas and areas with keen data entry, and they undercount alpine areas. The Grand Teton has 33 entries and the Bishop area has 2,969; that says more about how each is recorded than about importance.
4. **How wide is the appeal?** Areas with something for most climbers (many grades, many styles, easy access) are placed above specialist areas: hard-only sport (Rifle), committing trad (Black Canyon), long approaches or alpine (Wind Rivers, Tetons). The map's slider is for a general climbing audience, so a small number should show the places most climbers would recognise.

Tier 3 also has a different job: **the best area in a region**. That is why Michigan, Minnesota, Oklahoma and Connecticut show up, while some stronger areas sitting next to a bigger neighbour were left off (Black Mountain, Hyalite, Big Bend; see "Considered and left off" below).

## How the ranks work

Only the top 20 have a rank of their own. Below that, a single number would claim more than anyone knows: there is no honest way to say whether an area is 43rd or 47th. So the rest are in ranges, and areas in the same range are not ordered against each other. In `ranking.yaml` and in the tables below they are listed by name.

| Tier | Ranks | Areas | How ranked |
|---|---|---|---|
| 1, iconic | 1–20 | 20 | One by one |
| 2, major | 21–30, 31–40, 41–50 | 30 | Three ranges of ten |
| 3, regional | 51–75 | 25 | One range: strong regional areas |
| 3, regional | 76–100 | 25 | One range: the best area in its region |

The slider on the map stops at the end of each range (10, 20, 30, 40, 50, 75, and all 100), so a range is shown whole or not at all. The map opens with the top 50, and the other two ranges come in as the reader zooms in (`DESIGN.md`, Behaviour). An area next to a bigger name may have to wait longer for its name; that is about room, and says nothing about its rank.

The tier-2 ranges were cut from the first draft's order, which ran from areas with a national name and broad appeal, through areas that draw mostly from their own region, to areas that are excellent but specialised or out of the way. The two tier-3 ranges are new. The first draft listed tier 3 by region with no order of importance, which put Great Falls above Alabama Hills; the split fixes that. The ranges were 51–70 and 71–87 until the list grew to 100; they are now 51–75 and 76–100, and no area that was already listed changed range.

## Tier 1: iconic (ranks 1–20)

| Rank | Area | Climbs* | Why here |
|---|---|---|---|
| 1 | Yosemite Valley | 1,505 | The most important area in American climbing history, and still a worldwide draw. Nothing else is close. |
| 2 | Red River Gorge | 2,674 | The country's biggest sport climbing destination, with an international crowd and huge depth at every grade. |
| 3 | Bishop | 2,034 (Bishop area without the gorge) | The top US bouldering destination. A winter pilgrimage. |
| 4 | Joshua Tree | 1,068 (central area only) | Thousands of routes and boulders, the main winter trad area, and a long history. |
| 5 | Indian Creek | 1,502 | The world's reference crack area. Narrow appeal (crack climbing only) is the only thing holding it below 4. |
| 6 | Red Rock | 3,017 | Huge variety and volume, from sport crags to 2,000-foot trad, next to a major airport. |
| 7 | Hueco Tanks | 646 | Where modern US bouldering took shape; the V-scale was named here. Ranked below 6 because access limits now cap how many people can go. |
| 8 | The Gunks | 1,127 | The main trad area in the East since the 1930s, close to New York City. |
| 9 | Joe's Valley | 671 | With Bishop and Hueco, one of the three big western bouldering trips. |
| 10 | Smith Rock | 1,234 | Where US sport climbing started. Still a major destination. |
| 11 | New River Gorge | 1,145 (gorge proper only) | The East's other big destination, for both sport and trad. Close to the RRG in quality, smaller draw. |
| 12 | Rifle | 452 | Famous worldwide for hard sport. Ranked mid-tier because it's mostly 5.11 and up. |
| 13 | Eldorado Canyon | 1,219 (plus 1,786 in Boulder Canyon) | Front Range trad history, and climbable all year. |
| 14 | Tuolumne Meadows | 835 | Yosemite's summer counterpart, with a strong identity of its own (knob slabs, domes). |
| 15 | Rocky Mountain National Park | 523 | The Diamond is one of the country's best-known alpine walls; the bouldering is a summer destination too. |
| 16 | Devils Tower | 142 | One of the most recognisable rock formations in the country, with a single, classic style. |
| 17 | City of Rocks | 565 (plus 307 in Castle Rocks) | A destination for road-trippers from all over the West. A close call against tier 2. |
| 18 | Ten Sleep Canyon | 800 | The country's main summer sport destination in the last decade or so. Its reputation is newer than most of tier 1. |
| 19 | Zion | 367 | Big-wall sandstone; a specialist draw, but a well-known one. |
| 20 | Black Canyon of the Gunnison | 134 | A legendary, committing trad venue. Narrow appeal keeps it low in the tier. |

\* OpenBeta climb counts for the source area, December 2026. A rough signal only; see above.

Grand Teton was 21st in the first draft. It moved to tier 2 to make this a top 20: it is alpine climbing more than rock climbing, so it was the odd one out.

**Closest calls on the tier-1 line:** City of Rocks, Ten Sleep and Black Canyon could all fairly move down to tier 2. Seneca Rocks, Stone Fort, Horse Pens 40 and Maple Canyon could fairly move up. Southern sandstone bouldering (Stone Fort, HP40, Rocktown) is the strongest case for moving up: people do travel across the country for it, and leaving it out makes tier 1 look western-heavy.

## Tier 2: major (ranks 21–50)

### Ranks 21–30: a national name and broad appeal

| Area | Climbs | Why here |
|---|---|---|
| American Fork Canyon | 613 | Utah's main limestone sport canyon. |
| Grand Teton | 33 | The classic American alpine climb; moved down from tier 1. |
| Index | 756 | Among the best granite in the Northwest, held back by weather. |
| Leavenworth | 1,650 | Big bouldering and trad area for the Northwest. |
| Little Cottonwood Canyon | 1,827 | Great granite and bouldering at a city's edge; more local than destination. |
| Maple Canyon | 673 | Unlike anywhere else (cobblestone conglomerate), a well-known summer sport trip. |
| Owens River Gorge | 935 | A major sport area, though often climbed as part of a Bishop trip. |
| Seneca Rocks | 352 | Historic, unusual (a true summit), and known nationally. |
| Shelf Road | 1,196 | Colorado's main winter sport area, with a lot of routes. |
| Wild Iris | 340 (plus 717 in Sinks Canyon) | A summer sport destination, with Sinks Canyon for the rest of the year. |

### Ranks 31–40: strong, drawing mostly from their own region

| Area | Climbs | Why here |
|---|---|---|
| Castle Valley | 60 | The desert towers. Low count, high recognition (Castleton Tower). |
| Cochise Stronghold | 597 | A winter trad destination in the Southwest. |
| Horse Pens 40 | 353 | The classic southern bouldering venue. |
| Horseshoe Canyon Ranch | 651 (plus 410 at Sam's Throne) | The Ozarks' main sport area. |
| Queen Creek | 926 | Phoenix's main area: big volume, mostly regional draw. |
| Rumney | 1,098 | New England's main sport crag. |
| Stone Fort | 357 | Hosted the Triple Crown bouldering series with HP40 and Rocktown; see the tier-1 closest calls. |
| Tahquitz and Suicide Rocks | 619 | Historic (where the decimal grading system began), and Southern California's main granite trad. |
| Vedauwoo | 1,110 | Famous for wide cracks, and well known for it. |
| Wind River Range | 220 | Superb alpine granite, but the long approaches limit who goes. |

### Ranks 41–50: regional draw, specialised or seasonal

| Area | Climbs | Why here |
|---|---|---|
| Cathedral and Whitehorse Ledges | 218 | Classic New England trad, historically important. |
| Chattanooga | 393 (Tennessee Wall 234, Foster Falls 159) | Classic southern trad at Tennessee Wall, with Foster Falls for sport. |
| Devil's Lake | 2,642 | The Midwest's main area and very busy, but mostly a regional draw. The case for a higher range is good. |
| Lake Tahoe | 3,686 (the whole Tahoe region) | Lover's Leap is Tahoe's classic trad cliff, and Donner Summit its roadside granite. A lot of climbing, mostly drawing from California and Nevada. |
| Looking Glass Rock | 158 | The best-known multipitch rock in the Southeast. |
| Mount Blue Sky (Mount Evans) | 166 | High-altitude summer bouldering, known but seasonal. |
| Mount Lemmon | 2,586 | Huge volume and climbable all year, but mostly used by Tucson and Phoenix climbers. Could be a range higher. |
| The Needles (SD) | 615 | Unusual and historic, though runout climbing narrows the appeal. |
| Rocktown | 264 | Southern bouldering; slightly less known than Stone Fort and HP40. |
| Virgin River Gorge | 61 | Known for hard sport; narrow appeal. |

**Likely to move:** Stone Fort and Horse Pens 40 sat just below the 21–30 line in the first draft and have a good case for it. Devil's Lake and Mount Lemmon are probably a range too low for how much climbing they get. Lake Tahoe and Chattanooga were placed where Lover's Leap and Tennessee Wall stood; as merged destinations they may deserve 31–40.

## Tier 3: regional (ranks 51–100)

### Ranks 51–75: strong regional areas

Areas that people from other states do visit, or that came close to tier 2. Four of them were in tier 2 in the first draft and moved down so that tier 2 ends at 50: Clear Creek Canyon, Enchanted Rock, Mount Charleston and Washington Pass. Five were added when the list grew to 100: Flagstaff, The Incredible Hulk, Roy, Sedona and South Platte.

| Area | Climbs | Why it's here |
|---|---|---|
| Acadia | 296 | Maine's sea cliffs, in a national park; unusual. |
| Adirondacks | 144 (High Peaks only) | New York's big wild park, with much more climbing than this count suggests. |
| Alabama Hills | 430 | Eastern Sierra granite and a road-trip stop in its own right, often a Bishop rest day. |
| Cannon Cliff | 82 | The biggest cliff in the Northeast. |
| Clear Creek Canyon | 1,287 | Lots of Front Range sport; a local crag more than a destination. |
| Enchanted Rock | 366 | The best granite in Texas; mostly a Texas draw. |
| Flagstaff | 690 (plus 151 at Paradise Forks and 137 around Priest Draw) | Northern Arizona's centre for climbing: basalt cracks, limestone sport and limestone roof bouldering. |
| Grayson Highlands | 1,222 | Virginia's main bouldering; a big count. |
| The Incredible Hulk | 20 | The best-known alpine rock wall in the High Sierra, which otherwise had no dot. Low count, like the Tetons. |
| Jackson Falls | 528 | Often called the best sport climbing in the Midwest. |
| Linville Gorge | 335 | North Carolina's wilderness trad. |
| Moe's Valley | 347 | St. George bouldering. |
| Mount Charleston | 357 | Summer limestone for Las Vegas; a regional and seasonal complement to Red Rock. |
| The Needles (CA) | 98 | Superb southern Sierra granite; remote. Arguably tier 2. |
| Obed | 590 | Tennessee's steep sport area beyond Chattanooga. |
| Pawtuckaway | 917 | New Hampshire bouldering. |
| Pinnacles | 319 | The Bay Area's volcanic crags, in a national park. |
| Reimers Ranch | 309 | Central Texas limestone sport. |
| Roy | 112 | Sandstone bouldering in north-east New Mexico that has become a national name in recent years. |
| Rumbling Bald | 465 | North Carolina granite and bouldering. |
| Sedona | 525 | Sandstone spires; people do travel for the towers. |
| South Platte | 3,019 | A very large granite trad area near Denver; the biggest omission from the first 87. |
| Spearfish Canyon | 847 | South Dakota limestone sport. |
| Vantage | 585 | Central Washington basalt. |
| Washington Pass | 99 | Accessible alpine granite; seasonal, and mostly Northwest climbers. |

### Ranks 76–100: the best area in its region

Mostly visited by people within driving distance. Eight were added when the list grew to 100: Blodgett Canyon, Coopers Rock, Elephant's Perch, Independence Pass, Lincoln Woods, Moore's Wall, North Shore and Stoney Point.

| Area | Climbs | Why it's on the list |
|---|---|---|
| Blodgett Canyon | 35 | Western Montana's granite walls, in the Bitterroot. |
| Coopers Rock | 572 | Sandstone bouldering for northern West Virginia and Pittsburgh. |
| Diablo Canyon | 343 | New Mexico basalt. |
| Elephant's Perch | 18 | Idaho's best-known wall, in the Sawtooths. |
| Fremont Canyon | 119 | Central Wyoming granite. |
| Gallatin Canyon | 396 | Montana's main roadside area. |
| Grand Ledge | 178 | Michigan's main crag. |
| Granite Mountain | 118 | Prescott's big trad face. |
| Great Falls | 254 | The climbing for the Washington, DC area; mostly top-roping. |
| Ibex | 219 | Remote West Desert quartzite. |
| Independence Pass | 737 | Summer granite above Aspen. |
| Interstate Park (Taylors Falls) | 166 | Minnesota and Wisconsin basalt. |
| Jacks Canyon | 225 | Northern Arizona limestone sport. |
| Lincoln Woods | 897 | The bouldering for Providence and Boston; a big count. |
| Logan Canyon | 312 | Northern Utah sport. |
| Moore's Wall | 317 | Often called the best cragging in North Carolina. |
| North Shore | 102 (Palisade Head 80, Shovel Point 22) | Cliffs over Lake Superior; nothing else in the Midwest looks like it. |
| Penitente Canyon | 142 | Southern Colorado tuff sport. |
| Ragged Mountain | 89 | Connecticut traprock. |
| Sand Rock | 206 | Alabama's main place to learn and top-rope. |
| Smugglers' Notch | 389 | Vermont bouldering. |
| Stoney Point | 293 | Historic Los Angeles bouldering; here for the city, as Great Falls is for Washington, DC. |
| Trout Creek | 114 | Oregon basalt cracks, with seasonal closures. |
| Unaweep Canyon | 2,721 | Western Colorado granite; a very large count. |
| Wichita Mountains | 829 | Oklahoma granite. |

**Closest calls between the two ranges:** which tier-3 areas count as "strong regional" is Claude's draft and the least certain part of the list. Trout Creek, Wichita Mountains and Unaweep Canyon could fairly move up. Reimers Ranch, Pinnacles, Acadia and Moe's Valley could fairly move down. Of the areas added later, Moore's Wall, Independence Pass and Elephant's Perch have the best case for 51–75; they are in 76–100 only because that left every earlier placement where it was.

## From 87 to 100

The first draft had 92 areas and the merges took out five. The owner then asked for 100, and on 2026-12-11 approved thirteen additions that Claude proposed. An earlier version of these notes said that going to 100 would mean areas below the regional bar. That was too pessimistic: several of the thirteen are stronger than much of the old bottom range and had simply been missed.

- **Added for quality:** South Platte, The Incredible Hulk, Flagstaff, Roy, Sedona, Moore's Wall, Elephant's Perch, Independence Pass.
- **Added for coverage** (a region or a big city with no dot): North Shore, Coopers Rock, Lincoln Woods, Stoney Point, Blodgett Canyon.

For the last three places the owner chose quality over coverage, which brought in Sedona, Independence Pass and Blodgett Canyon ahead of Governor Stable (Pennsylvania) and Mad River Gorge (Ohio). The map is more western for it: California has 12 areas, Colorado 11, Utah 10 and Arizona 8.

Claude's calls among the thirteen, for the owner to check:

- **The Incredible Hulk** stands in for High Sierra alpine rock. Any choice crowds something: the Hulk is 18 miles from Tuolumne Meadows, and Mount Whitney, the other candidate, is about 10 miles from Alabama Hills.
- **North Shore** is named for the region, though by the naming rule "Palisade Head" has a claim.
- **Which range each went in.** Five went into 51–75 and eight into 76–100, which fills both ranges to 25 without moving any earlier area.

On 2026-12-23 the total was looked at again, because the map felt too full with all 100 on it, and it stays at 100. The trouble was drawing all of them on the whole country at once. Zoomed in to about 2.4×, every area has its marker and its name on the map, so a shorter list would lose areas and gain nothing. The map opens with the top 50 instead (`DESIGN.md`, Behaviour, How many show).

## Considered and left off

Areas that were weighed for the list and left off. Each has a fair case, so the table gives both sides: what could put it on the list, and what kept it off. Climb counts are OpenBeta's, December 2026, and distances are to the nearest listed area.

| Area | Climbs | Case for including it | Why it's left off |
|---|---|---|---|
| Big Bend | 93 | The best-known bouldering near Moab: sandstone boulders beside the Colorado River, right off the road. Nothing on the map marks bouldering around Moab. | Five miles from Castle Valley, so its marker would sit on top of it. Joe's Valley, already listed, is the bouldering trip in Utah. |
| Black Mountain | 300 | Southern California's summer bouldering, on granite high in the San Jacinto Mountains. More climbs listed than many areas on the list. | Seven miles from Tahquitz and Suicide Rocks, which already put a dot on Idyllwild. It draws mostly from Southern California. |
| Canyonlands National Park | about 60 (52 in Island in the Sky) | Century Crack on the White Rim, often called the world's hardest offwidth (5.14b, first freed in 2011). The park also has early desert-tower first ascents, such as Standing Rock and the Taylor Canyon towers. | Few routes, most of them towers at the end of a 4WD road or a long walk, and few climbers go to the park to climb. Castle Valley already covers desert towers, and Vedauwoo wide cracks. Its districts are 15 to 32 miles from Indian Creek and Castle Valley, so a dot would crowd both. Merging it into Castle Valley was considered, but a backcountry tower trip isn't the same trip as roadside Castleton. |
| Clark Mountain | 2 | Home of Jumbo Love, which Chris Sharma climbed in 2008 as the world's first 5.15b. | It is known almost only for routes at the top of the grade scale, which few climbers will try. OpenBeta lists just two climbs, Jumbo Love and Suprême Jumbo Love. Red Rock is 41 miles away. |
| Exit 32 / Little Si | 157 | One of Seattle's local sport crags along I-90, about half an hour from the city. | A crag for climbing after work more than a place people travel to. Seattle already has Index, a bigger name 24 miles away, and Washington already has four areas on the list. Exit 38, the bigger of the two I-90 crags, would be the one to add first. |
| Exit 38 | 501 | The bigger of the two I-90 crags near North Bend, with sport routes and bouldering, and more climbs listed than most areas on the list. Merged with Exit 32, ten miles west, as one North Bend entry, the two have about 660. | Mostly a draw for Seattle climbers, and few come from other states for it. The bottom range of the list is for the best area in a region, and around Seattle that is Index, 27 miles away. Washington already has four areas on the list. |
| Governor Stable | 136 | One of Pennsylvania's best-known bouldering areas, in a state with no dot. Great Falls, the nearest listed area, is 84 miles away. | Private land. Members of Friends of Governor Stable can climb there only from January to August, because the landowners hunt the rest of the year, and access was lost once before, in 2007. For the last places in the 100 the owner chose quality over coverage. |
| Hyalite | 79 | Bozeman's canyon, and one of the best-known ice climbing areas in the country. It has rock routes too. | Its name comes from ice, and this is a map of rock climbing. Gallatin Canyon, 13 miles away, is Bozeman's main rock. |
| Mad River Gorge | 269 | Ohio's biggest climbing area, with sport, trad and bouldering near Springfield, between Dayton and Columbus. Ohio has no dot, and the nearest listed area is the Red River Gorge, 153 miles away. | It opened officially only in 2017, after many years closed to climbers, and is little known outside Ohio. For the last places in the 100 the owner chose quality over coverage. |
| Stone Mountain | 69 | A big granite dome in a state park, known for friction climbing on its slabs. | North Carolina already has four areas (Looking Glass Rock, Linville Gorge, Rumbling Bald and Moore's Wall), and Moore's Wall is 42 miles away. Grayson Highlands, over the Virginia line, is closer still at 29 miles. |

## Gaps

- **States with nothing:** mostly the Plains and parts of the Midwest and Southeast, where there's little rock worth travelling for. Missouri, Pennsylvania, Ohio and South Carolina have climbing that could earn a tier-3 spot if the owner wants wider coverage.
- **Bishop's source still contains the gorge.** OpenBeta's "Bishop Area" includes Owens River Gorge (935 of its 2,969 climbs). The entry's point and link are unchanged; only the count above leaves the gorge out.
