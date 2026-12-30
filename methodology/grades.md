# Showing the grades

How hard the climbing in an area is: which grades the map shows, and where they come from. The build and the files are in `DESIGN.md`.

Agreed with the owner on 2026-12-27.

## The rules

**What is shown.** The hover plate has one line, the range most of the grades are in: "Mostly 5.3–5.12" for the Gunks. The table page has the same line. The card has a chart for each kind of climbing. The poster has neither, since its side list has little room.

**Which kinds.**

- **Only the kinds an area is listed for,** going by `types`. The Gunks and Yosemite Valley have bouldering on OpenBeta but are listed for routes, so they show routes. Whether to list their bouldering is [#39](https://github.com/Hao-Project/climbing-map/issues/39).
- **Routes and bouldering are never added together,** since 5.10 and V3 are on different scales. An area with both shows both.
- **Trad and sport are apart** where an area lists both in `styles` and has 30 of each: 31 areas. Otherwise all its routes are one, even those of a style it isn't listed for. A route that can be climbed either way counts as trad. Where trad and sport are apart, routes that are only top-roped are in neither.
- **The kind the area is counted under comes first** (`tiers.yaml`): "Trad mostly 5.5–5.11 · sport mostly 5.7–5.13 · bouldering mostly V0–V9" for Red Rock (owner, 2026-12-28; "Mostly trad 5.5–5.11 · …" could be read as an area that is mostly trad). Where trad and sport have the same range the line gives it once, without the styles, as at Washington Pass; the card still has a chart for each.
- **Nothing for a kind with fewer than 30 graded climbs.** So few say more about who entered them than about the area.

**The range.** At least 90% of the climbs are inside it. The easiest 5% and the hardest 5% are left out, and the ends are whole grades. The line says "mostly" because a range on its own reads as the easiest and the hardest climb there. It has no number to say how many; the card does: "895 routes, 90%+ are 5.3–5.12".

**The chart.**

- **Counts, not shares** (owner, 2026-12-28). The number above a bar is how many climbs have those grades.
- **The tallest bar of every chart is the same height,** so each chart shows the shape of the spread, and the numbers show how much there is. A bar can't be compared by height with one in another chart: 501 trad routes at Red Rock and 247 sport routes are both the tallest of theirs.
- **A heading over each chart** says which kind it is, how many climbs are counted, and the range: "Trad grades", "1,435 routes, 90%+ are 5.5–5.11".
- **Six bars for routes:** ≤5.7, 5.8–5.9, 5.10, 5.11, 5.12 and 5.13+. From 5.10 up there is one bar to a grade, without the letters a to d, because many routes are entered without one (267 of Indian Creek's are plain 5.10).
- **Six for bouldering:** V0–V1, V2–V3, V4–V5, V6–V7, V8–V9 and V10+.
- **The number of climbs is in the card only.** On the hover line it would mean up to three more numbers. It is also the number entered on OpenBeta, which can look like the number that exist, or like a measure of how good an area is.

**What counts as a climb.** Every climb with a grade, once, however many pitches it has. 3rd and 4th class are scrambling and don't count. "Easy 5th" is 5.0 to 5.4, and counts as 5.4. VB and V-easy count as V0. A climb OpenBeta marks as bouldering whose only grade is a 5.x one counts as a route: most of these are also marked trad, sport or top-rope (275 of 368 on 2026-12-28).

**Whose climbs.** An entry's grades are those of every crag it stands for (`merge-or-split.md`). A climb counts for one entry only. A crag that isn't on the map, such as Whiteside Mountain or Rose Ledge, isn't counted for its neighbour.

**Crags closed for good aren't counted,** by the rule in `access.md`: climbing banned for good, or land where climbers have no permission and none is expected. The table below has the ones found. A crag closed for a time still counts.

## The pages

Most areas are counted from their `source` page. That page was chosen for the coordinates, and for some entries it leaves out crags the entry stands for, or holds another entry's. `data/grade-pages.yaml` says what is counted for those, and `make check` checks that they are the areas in this table.

| Entry | Climbs on its `source` page | Counted for the grades |
|---|---|---|
| Adirondacks | 144, the High Peaks only | The whole park (1,878) |
| Bishop | 2,969, with the Owens River Gorge | Without the gorge, which is an entry of its own (935). It is listed for bouldering only, so its 646 other routes don't show either |
| Boone | 36, the Blowing Rock boulders only | All the boulder fields in North Carolina's northern mountains, without Linville Gorge |
| Cathedral and Whitehorse Ledges | 218, Cathedral only | Whitehorse as well (145) |
| Chattanooga | 234, Tennessee Wall only | Foster Falls as well (159) |
| City of Rocks | 565 | Castle Rocks as well (307), without the seven formations there (19) that are on federal land. The Bureau of Land Management [closed it to climbing](https://www.mountainproject.com/area/105739331/castle-rocks) for good in 2013, to protect a cultural site |
| Delaware Water Gap | 120, Mount Tammany only | Mount Minsi as well (22) |
| Eldorado Canyon | 1,219 | Boulder Canyon as well (1,786) |
| Farley Ledges | None | Nothing, even if someone enters them: the landowners ask that its routes not be published (`tiers-sources.md`) |
| Flagstaff | 690, with The Pit | Flagstaff's bouldering as well (675, Priest Draw among it), and Paradise Forks (151) |
| Horseshoe Canyon Ranch | 651 | Sam's Throne and the crags around it as well (410) |
| Interstate Park (Taylors Falls) | 166, the Minnesota side only | The Wisconsin side as well (170) |
| Joshua Tree | 1,068, the middle of the park only | The whole park (6,447) |
| New River Gorge | 1,145, the gorge proper | Meadow River Gorge (411) and Summersville (272) as well, which the name covers. On the Meadow only the Lower Meadow and the Meadow Top boulders count (167): the Upper Meadow (118) and the South Side (126) are private land, [closed to climbing](https://www.nracofficial.org/access) |
| North Shore | 80, Palisade Head only | Shovel Point as well (22) |
| Rocky Mountain National Park | 523 | Lumpy Ridge as well (400), which is in the park |
| Washington Pass | 99 | Mazama as well (175, nearly all sport) |
| Wild Iris | 340 | Sinks Canyon as well (717) |

The other pages were compared with their entries' names and descriptions on 2026-12-27, and hold what those say. Two are narrower than the name might suggest. The Needles (SD) is counted from Custer State Park, where its description puts it, and not from the crags around Mount Rushmore (883), which are mostly sport. Grand Teton is the one peak (33), and not the range around it (300 in the park).

## Known limits

138 of the 142 areas show at least one range. The other four show none: Farley Ledges; Hidden Valley, whose page is empty; Tishomingo, which has no page; and Elephant's Perch, with 18 climbs.

- **Volunteers enter the climbs,** so the grades are those of what has been entered, not of all there is. Nothing says how good a climb is.
- **Bouldering ranges say little.** 13 of the 44 are V0–V10. The chart has to tell those areas apart.
- **15 ranges rest on 30 to 59 climbs,** where one to three climbs set each end. In a test that redrew the climbs at random, an end moved by two grades or more 12% of the time, against 1% with 120 climbs or more.
- **A grade isn't the same everywhere.** 5.9 at an area tagged `stiff` is harder than 5.9 elsewhere, and the range can't show it.
- **Other closed crags may be counted.** Only those whose page name says so, and the Upper Meadow, were looked into. Two small ones with "closed" in their names still count, since it wasn't found whether that is for good: Tiger Blood at Duluth (4 climbs) and the Maverick Boulder at Joshua Tree (1).
- **The counts are from one day.** `make grades` brings them up to date.

## Decided along the way

**How wide the range is.** Three others were weighed:

| Range | The Gunks | Rifle | Why not |
|---|---|---|---|
| The middle half | 5.6–5.10 | 5.11–5.13 | It turns away people who have plenty to climb: about 15% of the Gunks' trad is 5.11 or harder |
| The middle 80% | 5.4–5.11 | 5.10–5.13 | Claude's choice, since it is narrower and fewer areas come out as V0–V10. The owner chose 90% |
| Easiest to hardest | 5.0–5.13 | 5.0–5.14 | Most areas have something at 5.5 or easier and something at 5.13 or harder, whatever they are like in between |

The typical grade alone was left out as well: it is 5.10 for nearly half of the ranges for routes.

**One bar up to 5.7** (owner). Claude proposed splitting it at 5.5, since it holds 40% or more of the routes at four areas: Delaware Water Gap, Devil's Lake, Great Falls and Mississippi Palisades. The range says how far down the grades go.

**The range on hover and the chart in the card,** and not a chart on hover. The plate already had up to seven lines and covers the markers near it, and one line is quicker to compare between areas.

**Counts in the chart** (owner, 2026-12-28). It first gave shares, with every chart on one scale, so that a bar in one card could be compared with one in another. The owner chose counts, with charts of one height.

## Source

[OpenBeta](https://openbeta.io), read on 2026-12-30: 93,109 graded climbs in 139 areas, in `data/grades.json`.
