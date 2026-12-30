# Which tier an area is in

How `data/tiers.yaml` is filled in: what the three tiers mean, how each area got its tier, and the reason for each one. The sources, with links and what was counted from each, are in `tiers-sources.md`. Which places can be on the map at all is in `scope.md`.

Agreed with the owner on 2026-12-25. The tiers replace the ranks from 1 to 100 that came before (see "What this replaced").

## The three tiers

A tier says how far climbers travel for an area. The names were chosen by the owner on 2026-12-26; before, the tiers were called worth a flight, worth a road trip and regional.

| Tier | Areas | Means |
|---|---|---|
| Top destinations | 29 | Reason enough to fly across the country. |
| Worth a trip | 40 | Worth a long drive or a stop on a longer trip, but rarely the one reason for a flight. |
| Local favorites | 73 | Among the best climbing around for the people who live near it. |

- **Nothing is ranked inside a tier.** No source settles whether Rifle comes before Smith Rock, so areas are listed by name.
- **No tier has a set size** (owner, 2026-12-25). An area gets in on its own evidence, and none has to leave to make room.
- **Local favorites aren't compared with the whole country.** Each is compared with what else there is near it. That is why the East has so many, and why a western crag with more climbing than some of them can have no dot.
- **A tier is about travel, and quality is only part of that.** A superb area beside a city can be a local favorite because most of the people climbing there live nearby. Little Cottonwood Canyon is the clearest case.
- **The kinds aren't balanced.** Of the 69 areas in the first two tiers, 37 are counted under trad, 17 under sport and 15 under bouldering. The owner has seen this and left it.

Travel is the measure because it can be checked, at least in part. Climbers say in print where they would go, and visitor surveys count who came. It was also the first of the four questions behind the old ranks. Grading a place by the trip it deserves is the Michelin guides' idea: [their stars](https://guide.michelin.com/us/en/faq-frequently-asked-questions-us) mean worth a stop, worth a detour and worth a special journey.

## What an area is counted under

Each area is counted once, under the kind of climbing it is best known for: multi-pitch trad, single-pitch trad, multi-pitch sport, single-pitch sport, or bouldering.

- **Long and short routes are looked at separately** (owner, 2026-12-25). Lists of the best climbing rarely say which they mean, and only one of the eight trad lists used here, *Fifty Classic Climbs*, is about long routes. Areas such as the Black Canyon came out weaker than climbers think they are.
- **The kind has to fit the area's own entry.** The build checks it: an area counted under multi-pitch trad needs `multi` in its `pitches` and `trad` or `toprope` in its `styles`.
- **No area is counted under multi-pitch sport yet.** City of Rocks and Red Rock are the two that climbers name most for it, and both are better known for something else.

Some areas could be counted under another kind. None of these would change tier:

| Area | Counted under | Could also be | Why |
|---|---|---|---|
| City of Rocks | single-pitch trad | sport | Two sport lists name it and one trad list does. More trad is on record (305 climbs against 241). |
| Devil's Lake | single-pitch trad | bouldering | The two national lists that name it are about bouldering, and more problems are on record (1,436) than trad climbs (969). Its entry describes short trad and a lot of top-roping, so it is counted there. |
| Flagstaff | bouldering | trad, sport | Both state-by-state bouldering threads name Priest Draw. The 2014 list names Paradise Forks, for its cracks, and most of the climbs on its OpenBeta page are routes. |
| Unaweep Canyon | single-pitch trad | bouldering | 2,174 of its climbs on record are boulder problems, but its entry has routes only. The entry may need `boulder` in its `types`. |
| Clifton | single-pitch sport | trad | 92 sport climbs are on record and 75 trad. The proposal the owner saw had it as trad; the count moved it. |
| Mickey's Beach | single-pitch sport | bouldering | 89 sport climbs, 52 problems. |
| Mad River Gorge | single-pitch sport | bouldering | More problems are listed (164) than sport climbs (86), and it leads Ohio in both. |
| Bolton | single-pitch sport | trad, bouldering | About 150 to 170 of each. The two threads that name it for Vermont were asking about sport and about crags in general. |
| Chatfield Hollow | single-pitch sport | trad | More trad (33) than sport (14) is listed, but one of the two threads that name it was about sport. |
| Guest River Gorge | bouldering | sport | 699 problems, 209 sport climbs. |
| Cowell | bouldering | sport | 101 problems, 81 sport climbs. |
| Farley Ledges | single-pitch sport | bouldering | The [Access Fund](https://www.accessfund.org/latest-news/western-massachusetts-climbers-coalition-and-access-fund-secure-new-england-crag) counts about 400 pitches and as many problems. One bouldering list names it, and all four state-by-state threads do, two about bouldering and two about crags. |
| Harpers Ferry | multi-pitch trad | bouldering | More problems are listed (188) than trad climbs (85), but it is known for the cliff. |
| Tishomingo | single-pitch trad | bouldering | Mountain Project lists 57 problems and about 30 roped climbs, most of them top-ropes. |

## How the tiers were worked out

**1. Collect what climbers recommend.** Seventeen national lists by climbers: magazines, gear makers, guides, one book, and four people in a forum thread who each gave a full list. Then eight more sources that are about one kind of climbing. Sixteen lists by travel, camping and parks sites were read as well, but not counted, because they mostly name parks.

**2. Count each list only for the kind it is about.** A bouldering list says nothing about trad. That leaves eight lists for trad, eight for sport and seven for bouldering.

**3. Ask about long routes separately.** Three forum threads ask where to go for long trad routes, and 38 climbers in them name an area in the lower 48. Each climber counts once per area, however often they post.

**4. Draw the line for a top destination.** An area is a top destination when either is true:

- three or more of the lists of its kind name it;
- for long trad, three or more of the 38 climbers name it, and so does at least one of the 17 national lists.

Twenty of the 29 pass on the lists and eight more on the climbers. Devils Tower passes on neither and is there on the owner's call. Nothing in the other two tiers passes.

Three is a choice. The counts fall away gradually, with no gap to mark the place. With two lists as the line, seven areas worth a trip would become top destinations: Chattanooga, Rumney, Obed, Shelf Road, Moe's Valley, Pawtuckaway and Rocktown. Without the condition about national lists, four more would: Cannon Cliff, the Adirondacks, Cathedral and Whitehorse Ledges, and Cochise Stronghold.

**5. Compare with visitor surveys.** Only three found so far say which states climbers came from. At Indian Creek 45% came from outside Utah and Colorado, and at Grand Teton 42% came from the East, the Midwest and the Pacific states. Both are top destinations. At City of Rocks 72% of US visitors came from Idaho and Utah, and it is worth a trip. The other surveys only separate locals from everyone else, which says that people travel but not how far.

**6. Compare with who lives nearby.** For each area, the drive from the nearest city of 500,000 people or more, and how many people live in cities within five hours. Where climbers across the country name a place and almost nobody lives near it, they must be travelling: the Wind River Range, Ten Sleep Canyon, Devils Tower. This is a check and not part of the rule. The cities within five hours of the Gunks hold forty million people, and it is still a top destination, because climbers from everywhere else name it too.

**7. Sort the rest into worth a trip and local favorite by judgement.** Below the line for a top destination there is too little to count: twelve of the 40 areas worth a trip are named by no list and none of the 38 climbers. So each area was asked two things. Do climbers from elsewhere name it for its kind? Did most of the people climbing there have to travel? The evidence was the lists it is on, two threads that name bouldering areas state by state, and a forum list of 101 areas to climb at, from 2014. That last list names all 29 top destinations, 32 of the 39 areas worth a trip and 15 of the 73 local favorites there were then (Acadia, a local favorite until 2026-12-30, is on it too), so it helps but doesn't settle anything. This is the least certain step.

**8. Where that left a doubt, count who asks about going.** The owner's idea (2026-12-25): if people ask whether a place is worth visiting, that says something about how far they come. See "Do people ask about going there?".

**9. Choose the local favorites region by region.** See "How the local favorites were chosen".

## Do people ask about going there?

Eight areas were hard to place between worth a trip and local favorite. For each, the same question was put to a web search limited to the Mountain Project forum: "planning a trip to ..., visiting from out of town, advice". Of the first ten results, the threads about climbing at that area were counted. So the most an area can get is ten.

The same was done for 20 roped areas whose tier was not in doubt, to see whether the count means anything:

- **Eight or more:** City of Rocks, Vedauwoo, Linville Gorge and Seneca Rocks. All are worth a trip.
- **Three or fewer:** Jacks Canyon, Pinnacles, Gallatin Canyon, Independence Pass, Penitente Canyon and Mount Charleston. All are local favorites.
- **Four to seven:** four areas worth a trip and six local favorites, so a count there settles nothing. Acadia, with four, was one of the six; it has moved up since, on other evidence (see "Closest calls").

What it says about the eight:

| Area | Trip threads | What was done |
|---|---|---|
| Mount Lemmon | 10 | Stays worth a trip. |
| Owens River Gorge | 8 | Stays worth a trip. |
| Sedona | 8 | Moved up from local favorite to worth a trip. |
| Queen Creek | 5 | Not settled. Stays a local favorite. |
| Alabama Hills | 3 | Not settled, because a second wording gave a different answer (below). Moved up to worth a trip on the owner's call. |
| Little Cottonwood Canyon | 3 | Stays a local favorite. |
| American Fork Canyon | 2 | Stays a local favorite. |
| South Platte | 2 | Stays a local favorite. |

A second wording, "is ... worth a climbing trip from out of state", was tried on these eight and on four settled areas. Owens River Gorge got six and Mount Lemmon five. Alabama Hills got five as well, more than any of the four settled areas, which had three at most.

- **The bands were drawn after seeing the counts,** and from 20 areas, so they are a guide.
- **It doesn't work for bouldering.** Joe's Valley, a top destination, has one thread and Moe's Valley, which is worth a trip, has none. The forum is mostly about roped climbing.
- **It can't tell a top destination from an area worth a trip,** because areas worth a trip already reach the limit of ten.
- **The search's own answers were no use.** Asked whether an area is worth a trip, it said yes for nearly all of them, Denver's Clear Creek Canyon included. Only the threads were counted.

The threads are listed in `trip-threads.yaml`, and `scripts/trip_questions.py` counts them.

## Top destinations (29)

"Trad lists, of 8" is how many of the eight trad lists name the area; the sport and bouldering columns work the same way. "National lists, of 17" counts every list by climbers, whatever its kind. People within five hours are those of the 98 cities used here, so the real number is higher. In the last column, anything with a number or a named source was checked; the rest is general reputation. Which list names which area is in `tiers-sources.md`.

### Multi-pitch trad (14)

| Area | Trad lists, of 8 | Long-route climbers, of 38 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|---|
| Black Canyon of the Gunnison | 0 | 4 | 1 | Denver, 4.9 h | 2.9M | Long, committing trad with no easy way to retreat. No trad list names it, but four of the long-route climbers do. |
| Devils Tower | 1 | 1 | 3 | Denver, 5.8 h | 0.3M | Misses the rule, and is here on the owner's call. See "Closest calls". |
| Eldorado Canyon | 2 | 4 | 2 | Denver, 0.6 h | 3.3M | The trad routes that shaped Front Range climbing, open all year. It gets in through the long-route climbers. |
| Grand Teton | 1 | 4 | 2 | Salt Lake City, 4.9 h | 1.5M | The classic American alpine climb. In a 2015 survey 42% of its climbers came from the East, the Midwest and the Pacific states. |
| The Gunks | 6 | 4 | 7 | Albany, 1.3 h | 40.2M | The East's main trad area since the 1930s. About forty million people live in cities within five hours, and climbers everywhere else name it too. |
| High Sierra | 3 | 5 | 5 | Los Angeles, 4.7 h | 15.1M | Long alpine granite: the Incredible Hulk, Mount Whitney, the Palisades. More of the long-route climbers name it than any area but three. |
| Lake Tahoe | 1 | 4 | 3 | Sacramento, 2.4 h | 6.1M | Lover's Leap for moderate multi-pitch, Donner Summit beside the road. A close call. |
| The Needles (CA) | 0 | 3 | 1 | Fresno, 4.1 h | 13.1M | Granite cracks and faces a long way from any city. A close call. |
| Red Rock | 7 | 6 | 11 | Las Vegas, 1.0 h | 14.5M | Long moderate routes an hour from a big airport. On more trad lists than any other area but Yosemite, which ties it. |
| Rocky Mountain National Park | 1 | 6 | 6 | Denver, 1.7 h | 3.2M | The Diamond is one of the best-known alpine walls in the country. Its bouldering would make it a top destination as well. |
| Tuolumne Meadows | 3 | 4 | 4 | Fresno, 3.0 h | 6.1M | Yosemite's summer counterpart, with a strong identity of its own: domes, knobs and slabs. |
| Wind River Range | 1 | 3 | 2 | Salt Lake City, 5.7 h | under 0.1M | The Cirque of the Towers, a long walk from the road. Almost nobody lives within five hours, so nearly everyone there has travelled. |
| Yosemite Valley | 7 | 6 | 11 | Fresno, 2.0 h | 6.1M | The most important place in American climbing history, and still a worldwide draw. |
| Zion | 0 | 3 | 2 | Las Vegas, 2.7 h | 3.7M | Big walls of sandstone. Named for its long routes and by two of the national lists. |

### Single-pitch trad (2)

| Area | Trad lists, of 8 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|
| Indian Creek | 4 | 4 | Salt Lake City, 5.0 h | 1.5M | The world's reference for splitter cracks. In a 2021 survey 45% of visitors came from outside Utah and Colorado. |
| Joshua Tree | 3 | 10 | Los Angeles, 2.4 h | 20.8M | Thousands of routes and boulders, and the main winter trad area. Its bouldering would make it a top destination as well. |

### Single-pitch sport (7)

| Area | Sport lists, of 8 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|
| Maple Canyon | 4 | 2 | Salt Lake City, 1.9 h | 2.0M | Routes on cobbles set in the rock, unlike anywhere else in the country. |
| New River Gorge | 6 | 7 | Pittsburgh, 3.5 h | 16.4M | Sport and trad on miles of hard sandstone. A 2018 study took locals to be about 5% of its climbers. |
| Red River Gorge | 6 | 8 | Louisville, 2.2 h | 7.9M | The country's biggest sport climbing destination, with an international crowd. |
| Rifle | 6 | 4 | Denver, 3.1 h | 3.7M | Known worldwide for hard sport. Little of it is under 5.11, so fewer people can use it. |
| Smith Rock | 5 | 7 | Portland, 2.8 h | 2.2M | Where US sport climbing started, and still a major destination. |
| Ten Sleep Canyon | 3 | 2 | Denver, 6.2 h | 0.1M | The summer sport trip of the last decade or so, hours from any big city. Exactly three lists. |
| Wild Iris | 3 | 3 | Salt Lake City, 4.0 h | 2.0M | What climbers mean by "Lander", with Sinks Canyon. In 2021 about 80% of the climbing visits to Lander were by people from outside the county. Exactly three lists. |

### Bouldering (6)

| Area | Bouldering lists, of 7 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|
| Bishop | 7 | 7 | Los Angeles, 4.6 h | 15.1M | On every bouldering list. In 2019–20 only 7.5% of climbing visits were by locals. |
| Horse Pens 40 | 6 | 5 | Birmingham, 0.9 h | 9.1M | The classic southern bouldering venue. |
| Hueco Tanks | 7 | 6 | El Paso, 0.7 h | 2.5M | On every bouldering list. Modern US bouldering took shape here, and the V-scale was named here. |
| Joe's Valley | 7 | 5 | Salt Lake City, 2.9 h | 2.0M | On every bouldering list. With Bishop and Hueco, one of the three big western bouldering trips. |
| Leavenworth | 3 | 3 | Seattle, 2.1 h | 5.5M | The Northwest's bouldering trip, with trad beside it. Exactly three lists. |
| Stone Fort | 4 | 2 | Knoxville, 1.8 h | 9.3M | Chattanooga's main bouldering, on the Tennessee side of the state line. |

## Worth a trip (40)

The columns are the same.

### Multi-pitch trad (13)

All of these are on the 2014 list of 101 areas. For Washington Pass, the two climbers include the one who names Mazama and not the pass itself.

| Area | Trad lists, of 8 | Long-route climbers, of 38 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|---|
| Adirondacks | 0 | 3 | 0 | Albany, 2.0 h | 28.1M | Cliffs across a huge wild park. Three of the long-route climbers name it, but no national list does. |
| Cannon Cliff | 0 | 4 | 0 | Boston, 2.3 h | 7.8M | The biggest cliff in the Northeast. Four of the long-route climbers name it, but no national list does. |
| Castle Valley | 1 | 1 | 1 | Salt Lake City, 4.2 h | 1.9M | Desert towers. Castleton is one of the Fifty Classic Climbs. |
| Cathedral and Whitehorse Ledges | 1 | 3 | 0 | Boston, 2.8 h | 7.8M | New England's classic trad cliffs. Three of the long-route climbers name them, but no national list does. |
| Cochise Stronghold | 0 | 3 | 0 | Tucson, 2.2 h | 4.4M | Granite domes to climb in winter. Three of the long-route climbers name it, but no national list does. |
| Elephant's Perch | 0 | 1 | 1 | Salt Lake City, 5.5 h | 0.9M | Idaho's best-known wall, in the Sawtooths, five and a half hours from a big city. |
| Laurel Knob | 0 | 1 | 0 | Atlanta, 2.5 h | 9.6M | The tallest cliff in the East, over 1,000 feet, on land climbers own. |
| Linville Gorge | 0 | 0 | 0 | Charlotte, 3.3 h | 3.5M | Long routes in a wilderness gorge. Named nowhere but the 2014 list. |
| Looking Glass Rock | 0 | 0 | 0 | Charlotte, 2.7 h | 8.3M | The best-known multi-pitch rock in the Southeast. Named nowhere but the 2014 list. |
| Sedona | 0 | 0 | 0 | Phoenix, 1.8 h | 6.3M | Sandstone towers and desert multi-pitch. No list names it, but it is on the 2014 list, and climbers ask about trips there as often as they do for Seneca Rocks. |
| Seneca Rocks | 0 | 0 | 0 | Washington, DC, 2.7 h | 19.9M | A thin fin with a true summit, historic and known nationally. Named nowhere but the 2014 list. |
| Tahquitz and Suicide Rocks | 0 | 1 | 0 | Los Angeles, 1.9 h | 20.8M | Southern California's main long granite routes, and where the decimal grading system began. |
| Washington Pass | 1 | 2 | 2 | Seattle, 4.6 h | 3.5M | Alpine granite beside a highway: Liberty Bell is one of the Fifty Classic Climbs. Mazama adds long bolted routes for spring and fall. |

### Single-pitch trad (8)

| Area | Trad lists, of 8 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|
| Acadia | 0 | 0 | Boston, 4.7 h | 4.6M | Granite cliffs that drop into the Atlantic, in a national park nearly five hours from a big city. On the 2014 list, as its pick for Maine. The evidence is thin, so this is the owner's call. See "Closest calls". |
| Chattanooga | 2 | 2 | Knoxville, 2.2 h | 9.3M | Tennessee Wall for trad, Foster Falls for sport. In a 2018 study 70% of climbers had come 30 miles or more. One list short of a top destination. |
| City of Rocks | 1 | 2 | Salt Lake City, 2.9 h | 2.2M | Granite with cracks and bolted faces at every grade. In 2008, 72% of its US visitors came from Idaho and Utah, which is what an area worth a trip looks like. |
| Devil's Lake | 0 | 2 | Milwaukee, 2.0 h | 13.1M | The Midwest's main area. The national lists name it for its bouldering. |
| Index | 0 | 1 | Seattle, 1.2 h | 5.5M | Among the best granite in the Northwest, held back by rain. |
| The Needles (SD) | 0 | 2 | Denver, 5.6 h | 0.3M | Thin granite spires and runout climbing, a long way from any big city. |
| Trout Creek | 0 | 0 | Portland, 2.8 h | 2.2M | Long basalt cracks. Named nowhere but the 2014 list, and closed from mid-January to the end of August for eagles, some years with part of it open sooner. |
| Vedauwoo | 0 | 2 | Denver, 1.9 h | 3.3M | Known across the country for wide cracks. |

### Single-pitch sport (10)

| Area | Sport lists, of 8 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|
| Alabama Hills | 0 | 0 | Los Angeles, 3.4 h | 18.2M | Short bolted routes among boulders below Mount Whitney. The evidence is split, so this is the owner's call. See "Closest calls". |
| Horseshoe Canyon Ranch | 0 | 1 | Tulsa, 3.0 h | 6.6M | The Ozarks' main sport area. In a 2023 study 98% of the county's climbers came from outside it, and about 87% stayed the night. |
| Jackson Falls | 0 | 1 | St. Louis, 2.6 h | 8.9M | Often called the best sport climbing in the Midwest. |
| Mount Lemmon | 0 | 0 | Tucson, 0.9 h | 4.5M | More than 2,500 climbs up one road, some of them in season all year. The 2014 list is the only one that names it, but many climbers ask about trips there. |
| Obed | 2 | 1 | Knoxville, 1.2 h | 12.2M | Steep sandstone. In a 2023 study 62% of its visitors stayed overnight, for about three nights. One list short of a top destination. |
| Owens River Gorge | 0 | 1 | Fresno, 4.7 h | 15.1M | Hundreds of bolted routes next to Bishop, usually climbed on the same trip. |
| Rumney | 2 | 3 | Boston, 2.0 h | 7.8M | New England's main sport crag. One list short of a top destination. |
| Shelf Road | 2 | 1 | Denver, 2.4 h | 3.4M | Colorado's main winter sport area. One list short of a top destination. |
| Spearfish Canyon | 1 | 0 | Denver, 6.0 h | 0.1M | Limestone in the northern Black Hills, six hours from a big city. |
| Virgin River Gorge | 1 | 0 | Las Vegas, 1.5 h | 3.7M | Hard sport beside an interstate. The one list that names it is about runout routes. |

### Bouldering (9)

| Area | Bouldering lists, of 7 | National lists, of 17 | Nearest big city | People within 5 h | Why |
|---|---|---|---|---|---|
| Flagstaff | 0 | 0 | Phoenix, 2.1 h | 7.3M | Limestone roofs at Priest Draw, basalt cracks at Paradise Forks. On the 2014 list, and named in both state-by-state bouldering threads. |
| Grayson Highlands | 0 | 0 | Charlotte, 2.4 h | 5.1M | More than a thousand problems on high open meadows. Named in a state-by-state bouldering thread. |
| Ibex | 0 | 0 | Salt Lake City, 3.1 h | 2.0M | Quartzite in Utah's West Desert, with no services nearby. On the 2014 list, and named in a state-by-state bouldering thread. |
| Moe's Valley | 2 | 2 | Las Vegas, 1.9 h | 3.7M | St. George's winter sandstone. One list short of a top destination. |
| Mount Blue Sky (Mount Evans) | 1 | 1 | Denver, 1.2 h | 3.3M | Boulders at 11,000 to 12,000 feet, for the height of summer. |
| Pawtuckaway | 2 | 1 | Boston, 1.4 h | 26.8M | The best-known bouldering in New Hampshire. One list short of a top destination. |
| Rocktown | 2 | 1 | Atlanta, 2.2 h | 8.1M | Sandstone corridors in north Georgia, within reach of Chattanooga and Atlanta. One list short of a top destination. |
| Roy | 0 | 0 | Albuquerque, 3.7 h | 3.8M | Sandstone canyons on the high plains, a name that has spread in recent years. Named in a state-by-state bouldering thread. |
| Rumbling Bald | 1 | 1 | Charlotte, 1.8 h | 8.5M | A big winter boulder field, with granite cliffs above it. |

## Local favorites (73)

"Climbs" is OpenBeta's count for the area's `source`, December 2026. It depends on how much volunteers have entered, so it is a rough guide. The last column works as above.

### Multi-pitch trad (9)

| Area | State | Climbs | Nearest big city | Why |
|---|---|---|---|---|
| Blodgett Canyon | MT | 35 | Salt Lake City, 7.5 h | Western Montana's granite walls, in the Bitterroot. |
| Delaware Water Gap | NJ | 120 | New York, 2.0 h | The most trad in New Jersey, two hours from New York City. |
| Granite Mountain | AZ | 118 | Phoenix, 2.0 h | Prescott's big trad face. Closed part of each year for falcons. |
| Harpers Ferry | MD | 318 | Baltimore, 1.1 h | Routes of up to four pitches on a 200-foot cliff over the Potomac, a little over an hour from Baltimore and Washington. Named for Maryland in the 2023 bouldering thread. |
| Moore's Wall | NC | 317 | Charlotte, 1.9 h | Often called the best cragging in North Carolina. |
| South Platte | CO | 3,019 | Denver, 2.6 h | A very large granite area near Denver. Both sport threads name Devil's Head, which is part of it, so this is a closer call too. |
| Stone Mountain | NC | 69 | Charlotte, 1.7 h | Friction climbing on a 600-foot dome. On the 2014 list. |
| Table Rock (SC) | SC | 79 | Charlotte, 2.4 h | The most trad in South Carolina, with routes of up to seven pitches. |
| Tallulah Gorge | GA | 35 | Atlanta, 1.5 h | Long routes an hour and a half from Atlanta. A contender in the 2014 thread. |

### Single-pitch trad (17)

| Area | State | Climbs | Nearest big city | Why |
|---|---|---|---|---|
| Blue Mounds | MN | 350 | Omaha, 3.2 h | Red quartzite on the prairie, about 190 miles from the nearest area on the map. Third in Minnesota for trad, plus a lot of top-roping. |
| Crow Hill | MA | 43 | Providence, 1.1 h | Trad walls west of Boston, climbed for over a century. A contender in the 2014 thread. |
| Crowders Mountain | NC | 305 | Charlotte, 0.6 h | Charlotte's crag, and a good one to learn on. On America's State Parks' climbing list, though five North Carolina areas have more trad. |
| Enchanted Rock | TX | 366 | San Antonio, 1.8 h | The best granite in Texas; mostly a Texas draw. |
| Fremont Canyon | WY | 119 | Denver, 4.7 h | Central Wyoming granite, straight up out of the North Platte River. |
| Gallatin Canyon | MT | 396 | Salt Lake City, 5.6 h | Montana's main roadside area, south of Bozeman. |
| Grand Ledge | MI | 178 | Detroit, 1.6 h | The main crag in Michigan's Lower Peninsula. |
| Great Falls | VA | 254 | Washington, DC, 0.6 h | The climbing for Washington, DC; mostly top-roping. |
| Interstate Park (Taylors Falls) | MN | 166 | Minneapolis, 0.8 h | Basalt cliffs less than an hour from Minneapolis. |
| Mississippi Palisades | IL | 142 | Chicago, 2.7 h | The most trad in Illinois. |
| North Shore | MN | 102 (Palisade Head 80, Shovel Point 22) | Minneapolis, 3.4 h | Cliffs over Lake Superior; nothing else in the Midwest looks like it. |
| Old Rag | VA | 173 | Richmond, 2.0 h | Granite cracks about two hours from Washington and Richmond. On the 2014 list, and second in Virginia for trad after Great Falls. |
| Ragged Mountain | CT | 89 | Hartford, 0.4 h | Connecticut traprock, half an hour from Hartford. |
| Sand Rock | AL | 206 | Birmingham, 1.6 h | Alabama's main place to learn and top-rope. |
| Tishomingo | MS | none listed | Birmingham, 2.3 h | The only climbing found in Mississippi, more than 100 miles from the next area on the map. Mountain Project lists 87 climbs. A climber in one thread calls it nothing worth noting, so it is here for the people near it. |
| Unaweep Canyon | CO | 2,721 | Denver, 4.9 h | Western Colorado granite; a very large count, and not many people. |
| Wichita Mountains | OK | 829 | Oklahoma City, 1.4 h | Oklahoma granite, an hour and a half from Oklahoma City. |

### Single-pitch sport (30)

| Area | State | Climbs | Nearest big city | Why |
|---|---|---|---|---|
| American Fork Canyon | UT | 613 | Salt Lake City, 1.2 h | Utah's main limestone sport canyon, an hour or so from Salt Lake City. None of the eight sport lists names it. |
| Birdsboro | PA | 160 | Philadelphia, 1.2 h | A bolted quarry an hour or so from Philadelphia. Second in Pennsylvania for sport, after Safe Harbor. |
| Bolton | VT | 492 | Boston, 3.2 h | The most sport and the most trad in Vermont. Named in the 2011 and 2023 state-by-state threads. |
| The Breaks | VA | 348 | Knoxville, 3.2 h | The most sport in Virginia. Two climbers name it in the 2023 thread on must-do crags. |
| Chatfield Hollow | CT | 48 | Hartford, 0.7 h | Named for Connecticut in the 2011 sport thread and the 2023 thread on must-do crags. |
| Clear Creek Canyon | CO | 1,287 | Denver, 0.5 h | A lot of sport climbing half an hour from Denver; a local crag more than a destination. |
| Clifton | ME | 170 | Boston, 4.0 h | The most sport in Maine, on cliffs climbers own. |
| Diablo Canyon | NM | 343 | Albuquerque, 1.4 h | Basalt for Santa Fe and Albuquerque. |
| Farley Ledges | MA | none listed | Hartford, 1.3 h | The main sport crag in Massachusetts, with trad and bouldering too. Named in all four state-by-state threads. Climbs aren't listed because the landowners ask that routes not be published. |
| Hidden Valley | VA | none listed | Knoxville, 2.2 h | Named in the 2023 thread on must-do crags. Climbers own part of it. |
| Independence Pass | CO | 737 | Denver, 2.9 h | Summer granite above Aspen. |
| Jacks Canyon | AZ | 225 | Phoenix, 2.6 h | Northern Arizona limestone sport. |
| King's Bluff | TN | 176 | Nashville, 0.7 h | One of the four places in the 2023 Tennessee study. Third in the state for sport, on land climbers own. |
| Little River Canyon | AL | 171 | Birmingham, 1.8 h | The most sport in Alabama. On the 2014 list, and named in the 2023 thread on must-do crags. |
| Logan Canyon | UT | 312 | Salt Lake City, 1.5 h | Northern Utah sport. |
| Mad River Gorge | OH | 269 | Columbus, 0.8 h | The most sport and the most bouldering in Ohio. |
| Mickey's Beach | CA | 150 | San Francisco, 0.6 h | Hard sport and bouldering on the sand, less than an hour from San Francisco. The only climbing by the Pacific on the map. |
| Mount Charleston | NV | 357 | Las Vegas, 0.7 h | Limestone for Las Vegas when Red Rock is too hot. |
| Penitente Canyon | CO | 142 | Denver, 3.6 h | Tuff sport climbing in southern Colorado. |
| Pictured Rocks (IA) | IA | 82 | Milwaukee, 3.4 h | The most sport in Iowa. Named in the 2023 thread on must-do crags. |
| Pilot Mountain | NC | 112 | Charlotte, 1.7 h | One of the busiest crags in North Carolina, in a state with little sport climbing. On America's State Parks' climbing list. |
| Pinnacles | CA | 319 | San Francisco, 2.4 h | Volcanic crags for the Bay Area, in a national park. |
| Queen Creek | AZ | 926 | Phoenix, 1.2 h | Phoenix's main area: a lot of climbing, mostly used by the city. |
| Red Wing | MN | 157 | Minneapolis, 1.1 h | The most sport in Minnesota, an hour from Minneapolis. Named in the 2023 thread on must-do crags. |
| Reimers Ranch | TX | 309 | Austin, 0.7 h | Limestone sport west of Austin. |
| Robinson Bluff | MO | 218 | St. Louis, 1.2 h | The most sport in Missouri, an hour or so from St. Louis. |
| Safe Harbor | PA | 358 | Baltimore, 1.5 h | The most sport in Pennsylvania. |
| Shagg Crag | ME | 89 | Boston, 3.3 h | Named for Maine in the 2011 sport thread and the 2023 thread on must-do crags. |
| Vantage | WA | 585 | Seattle, 2.2 h | Basalt in central Washington, dry when Seattle is wet. |
| Willow River | WI | 48 | Minneapolis, 0.7 h | The hard sport climbing for Minneapolis and St. Paul: 16 of its climbs are 5.13 or harder, against 12 of the 138 sport climbs at Red Wing. Second in Wisconsin for sport, after Grandad Bluff (54). |

### Bouldering (17)

| Area | State | Climbs | Nearest big city | Why |
|---|---|---|---|---|
| Boat Rock | GA | 198 | Atlanta, 0.3 h | Atlanta's own bouldering, on land climbers own. Named in the 2007 and 2011 bouldering threads. |
| Boone | NC | 36 | Charlotte, 1.8 h | Boulder fields in the North Carolina mountains, named in the 2007 and 2011 bouldering threads. The count is for one of about seven fields; together they have about 190 listed, and more than that on the ground. |
| Cape Ann | MA | 1,417 | Boston, 0.7 h | The most bouldering in Massachusetts by a long way, 40 minutes from Boston. |
| Coopers Rock | WV | 572 | Pittsburgh, 1.4 h | Sandstone bouldering for northern West Virginia and Pittsburgh. |
| Cowell | AR | 197 | Tulsa, 3.5 h | The most bouldering in Arkansas. On Climb Europe's list, and named in the 2023 bouldering thread. |
| Duluth | MN | 381 | Minneapolis, 2.3 h | The most bouldering in Minnesota. Named in the 2023 bouldering thread. |
| Elephant Rocks | MO | 85 | St. Louis, 1.6 h | John Gill climbed here in the 1960s, and it is the one Missouri state park where bouldering is allowed. Third in the state by count. |
| Governor Dodge | WI | 351 | Milwaukee, 2.2 h | Second in Wisconsin for bouldering, after Devil's Lake. Named in the 2011 and 2023 bouldering threads. |
| Guest River Gorge | VA | 956 | Knoxville, 2.6 h | Second in Virginia for bouldering, after Grayson Highlands. Named in the 2023 thread on must-do crags. |
| Haycock Mountain | PA | 240 | Philadelphia, 1.2 h | Second in Pennsylvania for bouldering. Named in the 2023 bouldering thread. |
| Holy Boulders | IL | 216 | St. Louis, 2.2 h | The most bouldering in Illinois, counted with Giant City nearby. Climbers own it. Named in both 2023 threads. |
| Lincoln Woods | RI | 897 | Providence, 0.3 h | The bouldering for Providence and Boston; a big count. |
| Little Cottonwood Canyon | UT | 1,827 | Salt Lake City, 0.5 h | Granite and boulders half an hour from Salt Lake City. Well known outside Utah, but mostly climbed by people who live in the valley. |
| Marquette | MI | 519 | Milwaukee, 5.0 h | The most bouldering in Michigan. Named in the 2023 bouldering thread. |
| Mount Gretna | PA | 171 | Philadelphia, 1.3 h | Diabase boulders between Lebanon and Lancaster. Named in the 2023 bouldering thread. |
| Smugglers' Notch | VT | 389 | Boston, 3.5 h | Vermont's best-known bouldering. |
| Stoney Point | CA | 293 | Los Angeles, 0.5 h | Historic bouldering in a Los Angeles city park. |

## Closest calls

**Top destinations that could be worth a trip instead**

- **Devils Tower** is the one area that misses the rule: one trad list (*Fifty Classic Climbs*), one of the 38 climbers, three national lists. The owner calls it a top destination. The cities within five hours of it that were counted hold only about 300,000 people, so most of its climbers must come a long way. From 1989 to 1994 it had [5,742 climbers a year](https://www.nps.gov/deto/planyourvisit/upload/DETO-FCMP-1995-accessible.pdf) on average.
- **The Needles (CA)** and **Lake Tahoe** get in through the long-route climbers, and the owner confirmed both. The Needles has the least that passes: three climbers and one national list.
- **The Needles (CA), Zion and the Wind River Range** each have exactly three climbers, and one of the three is the same person, who posts in all three threads and names twenty areas. Without that person none of them would pass.
- **Joshua Tree, Ten Sleep Canyon, Wild Iris and Leavenworth** are on exactly three lists of their kind. Joshua Tree is also on ten national lists, so it is safer than the count suggests. Leavenworth is a top destination for its bouldering alone; no trad list names it.

**Worth a trip, but could be top destinations**

- The seven that are one list short: Chattanooga, Rumney, Obed, Shelf Road, Moe's Valley, Pawtuckaway and Rocktown.
- The four that enough long-route climbers name but no national list does: Cannon Cliff, the Adirondacks, Cathedral and Whitehorse Ledges, and Cochise Stronghold.

**Between worth a trip and local favorite**

- **Alabama Hills** is worth a trip on the owner's call: when the evidence can't settle it, it goes up (2026-12-25). No list names it, none of the 38 climbers does, and it is in neither the 2014 list nor the state-by-state threads. The Bureau of Land Management's [2023 report](https://www.blm.gov/sites/default/files/docs/2024-12/Alabama%20Hills%20NSA_Manager%20Report_FY23_Final.pdf) calls it a day or overnight destination and a stopover, and a [climbing gym's guide](https://touchstoneclimbing.com/?p=6186) says climbers speed through on the way to Bishop. For counting it as worth a trip: Los Angeles, the nearest big city, is 3.4 hours away, so most of its climbers have travelled. In the threads that were read, one climber was planning a couple of days there from Bakersfield, with a family, and another a weekend from Ventura, both just for the Alabama Hills. Someone from the Bay Area was weighing it against the Owens River Gorge on a trip to Death Valley, and a New Yorker was told to camp there on the way to somewhere else.
- **Acadia** moved up from local favorite on the owner's call (2026-12-30), after the owner asked whether people wouldn't go there for the sea cliffs.
  - **For:** the [National Park Service](https://home.nps.gov/acad/planyourvisit/climbing.htm) says sea cliff climbing like this isn't commonly available elsewhere. The nearest big city is 4.7 hours away, so it was an odd fit for a tier meant for people who live nearby. The 2014 list has it as the pick for Maine.
  - **Against:** no list counted here is known to name it, and it has four trip threads, which settles nothing. In a [thread comparing it with the Gunks](https://www.mountainproject.com/forum/message/107687942), one climber likes the climbing but wouldn't go there only to climb. Distance alone doesn't decide it either: Gallatin Canyon and Unaweep Canyon are as far from a big city and stay local favorites.
- **Owens River Gorge** is worth a trip, though no sport list names it. It is on one national list and the 2014 list, and one climber names it in each of two state-by-state threads. Eight trip threads back that up.
- **Mount Lemmon** looked like the weakest of the sport areas worth a trip, since it is on the 2014 list and nothing else. All ten threads the search found are about climbing there, most of them about when to come, so it stays.
- **American Fork Canyon, Little Cottonwood Canyon and Queen Creek** were in the old top 50 and are local favorites now. Each is beside a big city, and none of the lists of its kind names it. The trip threads agree for the two in Utah (two and three). Queen Creek has five, which settles nothing.
- **Sedona** moved up from local favorite on its eight trip threads, and the owner confirmed it (2026-12-26). Of the five that were read, one is from a climber coming from Salt Lake City for two days of climbing, and in another three people plan a week or more there. Nobody advised against going, except in the summer heat.
- **South Platte** now has the best case of the local favorites for moving up. Two sport lists name Devil's Head, which is part of it. It has two trip threads, but its climbing is spread over many separate crags, and people may ask about those by name.
- **Pilot Mountain and Mickey's Beach** were added because the owner asked about them (2026-12-25). Pilot Mountain is [one of the busiest crags](https://www.carolinaclimbers.org/node/839) in North Carolina, in a state short of sport climbing. Mickey's Beach is beside Stinson Beach and has the only climbing by the Pacific on the map. Castle Rock State Park, with more climbs (473), was the other choice for a second dot near San Francisco. In a [2012 thread](https://www.mountainproject.com/forum/message/107470548) asking where to climb near the city, two climbers recommended each, and one advised against Castle Rock.

## What else would earn a tier

An area has one tier, for the kind it is counted under. These would earn one for a second kind as well. The map doesn't show it.

| Area | Counted under | Would also be | Evidence |
|---|---|---|---|
| Rocky Mountain National Park | multi-pitch trad | a top destination for bouldering | 5 of the 7 bouldering lists |
| Joshua Tree | single-pitch trad | a top destination for bouldering | 4 of 7 |
| Red Rock | multi-pitch trad | a top destination for bouldering; worth a trip for sport, short and long | 4 of 7; 2 of the 8 sport lists; 7 of 42 climbers asked about long sport routes |
| Yosemite Valley | multi-pitch trad | a top destination for bouldering | 3 of 7 |
| Devil's Lake | single-pitch trad | worth a trip for bouldering | 2 of 7 |
| The Gunks | multi-pitch trad | worth a trip for bouldering | 2 of 7 |
| City of Rocks | single-pitch trad | worth a trip for sport, short and long | 2 of 8; 7 of 42 |
| Washington Pass | multi-pitch trad | worth a trip for long sport routes | 4 of 42 name Mazama |

## How the local favorites were chosen

There were 74 at first; Acadia has moved up since. Thirty-three of the 74 were on the map already, and none was dropped. The other 41 are new. All but one of them are in the East, where the owner asked for more; Laurel Knob, which is worth a trip, was found the same way.

1. OpenBeta's climbs in 31 eastern states were grouped, kind by kind, into crags within ten miles of each other.
2. For each state, the biggest groups were looked at, along with any group more than 15 miles from a dot.
3. An area was kept if climbers name it in a thread or a list, if it has the most climbs of its kind in its state or close to it, or if it is the crag a big city uses. The table gives the reason for each.
4. Access was checked for each one, and `tiers-sources.md` has what was found and where. Places that were closed, or where access was in doubt, were held back; three of them came in later (below).

No count draws this line, so it is the easiest part of the list for the owner to change. The West wasn't searched this way.

### Held back over access

Six areas were held back at first. The owner then asked for an "access issue" tag, and for areas whose closure is temporary to come in with it (2026-12-25). Checked again:

- **Farley Ledges, MA** came in with the tag. A landowner closed part of it in April 2026.
- **Tishomingo, MS** came in without it. The state park closed after an ice storm in January 2026, and this file said no word had been found of it reopening. It [reopened on February 11](https://darkhorsepressnow.com/news/2026-02-12/tishomingo-hugh-white-state-parks-to-reopen-several-facilities-remain-closed/).
- **Harpers Ferry, MD** came in without it. This file had the closed side as West Virginia's. It is [Virginia's](https://www.nps.gov/hafe/planyourvisit/climbing.htm), and the main cliff is in Maryland and open.
- **Muscatatuck, IN, and Great Barrington, MA,** stay off. Their limits aren't temporary.
- **Willow River, WI** stayed off at first, for its limits on climbing days. The owner has since decided that such limits don't keep an area off, and it came in as a local favorite (2026-12-26; `scope.md`). It isn't a place people travel to: in a [2019 thread](https://www.mountainproject.com/forum/topic/116723080/wisconsinupminnesota-sport-climbing) about sport climbing in the region, one climber says none of its sport crags is worth a trip. Grandad Bluff, with a few more sport climbs but only 10 at 5.12 or harder against Willow River's 36, wasn't looked into.

Vantage, Mount Charleston and Linville Gorge, which were on the map already, have the tag too. Vantage stays (owner, 2026-12-25). `access.md` has the rules, every tag with its source, and what was found at the other areas.

### Big enough, but not added

The biggest groups in the East that still have no dot, for the next time the list is looked at. The numbers are climbs of that kind on OpenBeta.

- **Trad:** Crane Mountain and Indian Lake, NY (273), New Durham, NH (187), Powerlinez, NY (148), Crawford Notch, NH (124), Camden Hills, ME (121), Quincy Quarries, MA (104), Cumberland Narrows, MD (95).
- **Sport:** north-west Arkansas around Fern (178), Monegaw Springs, MO (131), Ohiopyle, PA (129), southern Missouri around Providence and Wilton (112), Crane Lake, MN (103).
- **Bouldering:** Hammond Pond and Middlesex Fells, MA (557), Beach Pond and Arcadia, RI (381), Bald Rock, CT (322), the Merrimack Valley and Townsend, MA (290), Ohiopyle and Coll's Cove, PA (262), Charlottesville, VA (255).

Seven states still have no dot: Delaware, Florida, Indiana, Kansas, Louisiana, Nebraska and North Dakota.

## Considered and left off

Areas that were weighed for the list and left off. Each has a fair case, so the table gives both sides: what could put it on the list, and what kept it off. Climb counts are OpenBeta's, December 2026, and distances are to the nearest listed area.

| Area | Climbs | Case for including it | Why it's left off |
|---|---|---|---|
| Big Bend | 93 | The best-known bouldering near Moab: sandstone boulders beside the Colorado River, right off the road. Nothing on the map marks bouldering around Moab. | Five miles from Castle Valley, so its marker would sit on top of it. Joe's Valley, already listed, is the bouldering trip in Utah. |
| Black Mountain | 300 | Southern California's summer bouldering, on granite high in the San Jacinto Mountains. More climbs listed than many areas on the list. | Seven miles from Tahquitz and Suicide Rocks, which already put a dot on Idyllwild. It draws mostly from Southern California. |
| Canyonlands National Park | about 60 (52 in Island in the Sky) | Century Crack on the White Rim, often called the world's hardest offwidth (5.14b, first freed in 2011). The park also has early desert-tower first ascents, such as Standing Rock and the Taylor Canyon towers. | Few routes, most of them towers at the end of a 4WD road or a long walk, and few climbers go to the park to climb. Castle Valley already covers desert towers, and Vedauwoo wide cracks. Its districts are 15 to 32 miles from Indian Creek and Castle Valley, so a dot would crowd both. Merging it into Castle Valley was considered, but a backcountry tower trip isn't the same trip as roadside Castleton. |
| Clark Mountain | 2 | Home of Jumbo Love, which Chris Sharma climbed in 2008 as the world's first 5.15b. | It is known almost only for routes at the top of the grade scale, which few climbers will try. OpenBeta lists just two climbs, Jumbo Love and Suprême Jumbo Love. Red Rock is 41 miles away. |
| Exit 32 / Little Si | 157 | One of Seattle's local sport crags along I-90, about half an hour from the city. | A crag for climbing after work more than a place people travel to. Seattle already has Index, a bigger name 24 miles away. Exit 38, the bigger of the two I-90 crags, would be the one to add first. |
| Exit 38 | 501 | The bigger of the two I-90 crags near North Bend, with sport routes and bouldering, and more climbs listed than most areas on the list. Merged with Exit 32, ten miles west, as one North Bend entry, the two have about 660. | Mostly a draw for Seattle climbers, and few come from other states for it. Index, 27 miles away, is the best climbing near the city. Washington already has four areas on the list. |
| Governor Stable | 136 | One of Pennsylvania's best-known bouldering areas, 15 miles from Mount Gretna. | Private land. Members of Friends of Governor Stable can climb there only from January to August, because the landowners hunt the rest of the year, and access was lost once before, in 2007. |
| Hyalite | 79 | Bozeman's canyon, and one of the best-known ice climbing areas in the country. It has rock routes too. | Its name comes from ice, and this is a map of rock climbing (`scope.md`). Gallatin Canyon, 13 miles away, is Bozeman's main rock. |

## What this replaced

Until 2026-12-25 the areas were ranked: 1 to 20 one by one, the rest in ranges up to 100. That order was drafted from general reputation and checked against no source, and the owner decided against ranking areas at all (`git log` has the old file, `ranking.md`). What moved:

- Of the old top 20, nineteen are top destinations. City of Rocks is worth a trip.
- Of the 30 areas from 21 to 50, eight are top destinations (Grand Teton, Horse Pens 40, Lake Tahoe, Leavenworth, Maple Canyon, Stone Fort, Wild Iris and the Wind River Range), nineteen are worth a trip and three are local favorites.
- Of the 50 areas from 51 to 100, two are top destinations: The Needles (CA), and the High Sierra, which had been The Incredible Hulk alone. Nineteen are worth a trip, with Acadia, which moved up on 2026-12-30, and 29 are local favorites.

Two entries were widened at the same time (`merge-or-split.md`): The Incredible Hulk became High Sierra, and Washington Pass took in Mazama. Then 41 new areas came in: Laurel Knob as worth a trip and 40 local favorites, three of which had first been held back over access.

## Limits

- **Lists repeat each other.** Someone writing a list has read the others, so three lists aren't three separate opinions.
- **Four of the 17 national lists are single climbers in one forum thread.** Each gave a full list of their own, which is why they count.
- **Two of the eight trad lists don't say whether their writers climbed at the places they name** (Summitborn and Active Pro Climbing). Without them Indian Creek would have two trad lists and miss the rule. Eldorado Canyon would have none and still pass, on the long-route climbers.
- **The sport list about runout routes is about danger as much as quality.** It is the only one that names the Virgin River Gorge. Without it no top destination would drop out.
- **Forum threads show what the people who post there think,** and nobody chose them to stand for climbers in general.
- **The trip threads are the ten a search engine chose,** and it doesn't say how. The forum's own search wasn't used, and Reddit blocks the tools used here, so its climbing forums are missing.
- **The surveys were taken by different people, in different ways, from 2008 to 2023.**
