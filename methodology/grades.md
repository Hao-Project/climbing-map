# Showing the grades

How hard the climbing in an area is: which grades the map shows, and where they come from. **Not built yet.** This file is on its own branch and merges with the change it describes.

Under "Agreed" is what the owner agreed on 2026-12-27. Under "Proposed" is what still needs the owner's yes.

## Agreed

- **A range on hover, a chart in the card.** The hover plate gets one line with the range of grades. The card in the side panel gets the chart. The plate already has up to seven lines and covers the markers near it, and one line is quicker to compare between areas than a chart.
- **Too few climbs, nothing shown.** With fewer than 30 graded climbs of a kind, an area shows no range and no chart for that kind. A few climbs say more about who entered them than about the area.
- **Nothing on Farley Ledges.** Its landowners ask that its routes not be published (`tiers-sources.md`), so it stays blank even if someone enters them.
- **Bishop and the Owens River Gorge are counted apart.** Each is an entry of its own, but OpenBeta has the gorge inside its Bishop page. A climb counts for one entry only: where one entry's page is inside another's, the outer entry leaves the inner one's climbs out. This is the only such pair in the list.

| Entry | Climbs | What it shows |
|---|---|---|
| Owens River Gorge | 935 routes, no boulder problems | Routes |
| Bishop, without the gorge | 643 routes, 1,391 boulder problems | Boulder problems only, since it is listed for bouldering |

- **The counts follow `merge-or-split.md`.** An entry's grades are those of every crag it stands for, its `includes` among them, and crags kept as entries of their own are never counted in each other. A crag that isn't on the map (Whiteside Mountain, Rose Ledge) isn't counted for its neighbour. The pages to add for this are under "Proposed".
- **The chart shows shares, not counts:** how tall a bar is says what part of the area's climbs have that grade. 5.12 is 19% of Smith Rock's routes (229 of 1,175) and 32% of Rifle's (144 of 446). Drawn by count, Smith Rock's bar would be the taller one, though Rifle is the harder place.
- **The range holds at least 90% of the climbs, and the line says "mostly":** "Mostly 5.3–5.12" for the Gunks. The easiest 5% and the hardest 5% are left out, and the ends are whole grades. The hover line has no number to say so, and the card explains it under the chart: "At least 9 in 10 of the 900 routes on OpenBeta are 5.3–5.12." That holds everywhere: the lowest share is 90.6%, and the typical one 96%. Three narrower or wider ranges were weighed:

  | Range | The Gunks | Rifle | Why not |
  |---|---|---|---|
  | The middle half | 5.6–5.10 | 5.11–5.13 | Turns away people who have plenty to climb: 15% of the Gunks' trad is 5.11 or harder |
  | The middle 80% | 5.4–5.11 | 5.10–5.13 | Claude's choice, as it is narrower and gives fewer areas V0–V10. The owner chose 90% |
  | Easiest to hardest | 5.0–5.13 | 5.0–5.14 | Most areas have something at 5.5 or easier and something at 5.13 or harder, whatever they are like in between |
- **The route chart has six bars:** ≤5.7, 5.8–5.9, 5.10, 5.11, 5.12 and 5.13+, with one bar for everything up to 5.7. Claude proposed splitting that bar at 5.5, since it holds 40% or more of the routes at five areas (High Sierra, Devil's Lake, Great Falls, Delaware Water Gap and Mississippi Palisades); the owner preferred one. The range line still says how far down the grades go. 5.10 and up are a bar each, without the letters a to d, because many routes are entered without one (267 of Indian Creek's are plain 5.10).

## Proposed

1. **An area with both routes and bouldering** (22 areas) shows both, never added together, since 5.10 and V3 are on different scales. The word "bouldering" goes before its range only when routes are on the line too. The kind the area is counted under in `tiers.yaml` comes first. On hover they share the one line; in the card each has a chart of its own. If only one of them has 30 climbs, only that one shows.
2. **Only the kinds an area is listed for,** going by `types`. The Gunks has 227 boulder problems on OpenBeta but is listed for routes, so it shows routes. Whether to list its bouldering is [#39](https://github.com/Hao-Project/climbing-map/issues/39).
3. **Trad and sport apart,** where an area lists both in `styles` and has 30 of each: 31 areas. Added together, they hide that the two differ. On hover: "Mostly trad 5.5–5.11 · sport 5.7–5.13 · bouldering V0–V9", for Red Rock. The longest such line is shorter than the longest line on the plate today.
   - Where both come out the same, the line gives the range once, without the styles: Independence Pass, South Platte, Vantage and Washington Pass.
   - A route that can be climbed either way counts as trad. In a split area, routes that are only top-roped are in neither.
   - An area that isn't split shows all its routes as one, even those of a style it isn't listed for (238 of Leavenworth's 809 are sport).

   | Area | Trad | Sport |
   |---|---|---|
   | Red Rock | 5.5–5.11 | 5.7–5.13 |
   | Red River Gorge | 5.4–5.11 | 5.8–5.13 |
   | Smith Rock | 5.5–5.12 | 5.8–5.13 |
   | New River Gorge | 5.6–5.12 | 5.8–5.13 |

4. **More than one page for an entry that needs it.** `source` is one page, chosen for the coordinates, and for these 13 entries it leaves out crags that the entry stands for. The grades would come from a list of pages, kept apart from `source`, so no coordinates move. The script should stop if a page holds, or is inside, another entry's page, unless it is told to leave that part out as for Bishop.

   | Entry | Climbs on its page | Left out |
   |---|---|---|
   | Joshua Tree | 1,068 | Most of the park, which has 6,447, with 1,259 on its bouldering page |
   | Adirondacks | 144, the High Peaks only | Most of the park, which has 1,878 |
   | Eldorado Canyon | 1,219 | Boulder Canyon (1,786) |
   | Wild Iris | 340 | Sinks Canyon (717) |
   | New River Gorge | 1,145 | Meadow River Gorge (411) and Summersville (272), which the name covers |
   | Flagstaff | 690, with The Pit | Flagstaff's bouldering (675, Priest Draw among it) and Paradise Forks (151) |
   | Horseshoe Canyon Ranch | 651 | Sam's Throne (410 with the crags around it) |
   | City of Rocks | 565 | Castle Rocks (307) |
   | Washington Pass | 99 | Mazama (175, nearly all sport) |
   | Chattanooga | 234, Tennessee Wall only | Foster Falls (159) |
   | Cathedral and Whitehorse Ledges | 218, Cathedral only | Whitehorse (145) |
   | Delaware Water Gap | 120, Mount Tammany only | Mount Minsi (22) |
   | North Shore | 80, Palisade Head only | Shovel Point (22) |

   *Open:* these were found from `includes` and from pages named after one part of an entry; the other entries haven't been gone through one by one. Two to look at are Boone, whose page is the Blowing Rock boulders alone (36), and The Needles (SD), whose page is Custer State Park (615) while the Needles of Rushmore have a page of their own (1,270).
5. **The bouldering chart's bars** are V0–V1, V2–V3, V4–V5, V6–V7, V8–V9 and V10+: six, like the routes.
   **All charts share one scale of height,** so a bar in one card can be compared with a bar in another. The tallest bar anywhere is 63% (V0–V1 at Queen Creek), and the typical chart's tallest is about 32%. If each chart filled its own height, the tallest bars at Clear Creek Canyon (21%) and at High Sierra (55%) would look the same. Each bar has its share written above it.
6. **The number of climbs goes in the card, beside each chart, and not on hover.** With trad, sport and bouldering on one line it would mean three more numbers there. It is also the number entered on OpenBeta, which can look like the number that exist, or like a measure of how good an area is.
7. **The counts are a dated copy in the repository,** made by a script that is run by hand, like `data/basemap/`. The map then builds without asking OpenBeta, and a change in the grades shows up as a change to review. The card gives the source and the date.
8. **Shown on the table page too,** as the same line as on hover. Not on the poster, whose side list has little room.

## Known limits

The design was tried on every area on 2026-12-27, with the pages in 4 added and the gorge taken out of Bishop. No climb was counted for two areas. 138 of the 142 areas get at least one range. The other four get none: Farley Ledges, Hidden Valley, Tishomingo and Elephant's Perch, which has 18 climbs.

- **Bouldering ranges say little.** 13 of the 44 are V0–V10. The chart has to tell those areas apart.
- **Areas with 30 to 59 climbs are less certain.** There are 15, and there one to three climbs set each end of the range. In a test that redrew the climbs at random, an end moved by two grades or more 12% of the time, against 1% for areas with 120 or more.
- **A grade isn't the same everywhere.** 5.9 at an area tagged `stiff` is harder than 5.9 elsewhere, and the range can't show it.

## Source

[OpenBeta](https://openbeta.io), read on 2026-12-27: 81,226 climbs on the 141 pages in `source`, nearly all with a grade. Tishomingo has no page there; Hidden Valley and Farley Ledges have pages with no climbs. Volunteers enter the climbs and nothing says how good each one is, so the grades are those of what has been entered, not of what is worth climbing. A route counts once however many pitches it has, at its overall grade.
