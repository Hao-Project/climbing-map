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

## Proposed

1. **An area with both routes and bouldering** (22 areas) shows both, never added together, since 5.10 and V3 are on different scales. The kind the area is counted under in `tiers.yaml` comes first. On hover they share the one line; in the card each has a chart of its own. If only one of them has 30 climbs, only that one shows.
2. **Only the kinds an area is listed for,** going by `types`. The Gunks has 227 boulder problems on OpenBeta but is listed for routes, so it shows routes. Whether to list its bouldering is [#39](https://github.com/Hao-Project/climbing-map/issues/39).
3. **Trad and sport apart,** where an area lists both in `styles` and has 30 of each. Together they hide what a reader needs: a trad climber and a sport climber at Red Rock find different grades. On hover, going by the middle half: "Mostly trad 5.8–5.10 · sport 5.10–5.12 · bouldering V1–V5".

   | Area | Trad, middle half | Sport, middle half |
   |---|---|---|
   | Red Rock | 5.8–5.10 | 5.10–5.12 |
   | Red River Gorge | 5.7–5.10 | 5.10–5.12 |
   | Smith Rock | 5.8–5.10 | 5.10–5.12 |
   | New River Gorge | 5.9–5.11 | 5.10–5.12 |

4. **The range leaves out the easiest and the hardest tenth, and the line says "mostly":** "Mostly 5.4–5.11" for the Gunks. *Open:* the owner is choosing between this and the middle half, which leaves out a quarter at each end. Claude first proposed the middle half and changed its mind on seeing the two side by side (2026-12-27). Both are rounded out to whole grades.

   | Area | Routes | Middle half | Without the tenths |
   |---|---|---|---|
   | Rifle | 452 | 5.11–5.13 | 5.10–5.13 |
   | The Gunks | 900 | 5.6–5.10 | 5.4–5.11 |
   | Seneca Rocks | 352 | 5.7–5.10 | 5.4–5.11 |
   | Great Falls | 248 | 5.5–5.10 | 5.3–5.11 |
   | Red River Gorge, trad | 717 | 5.7–5.10 | 5.6–5.11 |
   | Red River Gorge, sport | 1,849 | 5.10–5.12 | 5.9–5.12 |
   | New River Gorge, trad | 607 | 5.9–5.11 | 5.7–5.12 |
   | New River Gorge, sport | 966 | 5.10–5.12 | 5.9–5.13 |
   | Indian Creek | 1,495 | 5.10–5.11 | 5.10–5.12 |

   New River Gorge has the Meadow and Summersville in it, as in 5 below.

   - **For leaving out the tenths:** the line is there to say whether a place is too hard or too easy for you, and the middle half can turn away people who have plenty to climb. It gives sport at the Red as 5.10–5.12, though 261 sport routes there are 5.9 or easier. It is also nearer to what people take a range to mean: 80% to 97% of the climbs are inside it, against 52% to 88%.
   - **For the middle half:** it is narrower, so it says more about where most of the climbing is.
   - **"Mostly" either way.** Neither range is the easiest and hardest climb there, and a range on its own reads as if it were.

   Weighed and dropped:

   | Instead | The Gunks | Rifle | Why not |
   |---|---|---|---|
   | Easiest to hardest | 5.0–5.13 | 5.0–5.14 | Most areas have something at 5.5 or easier and something at 5.13 or harder, whatever they are like in between |
   | The middle grade alone | 5.8 | 5.12 | Short, but it is 5.10 at 55 of the 113 areas with enough routes |
   | Shares by level | 66% up to 5.9, 27% 5.10–5.11, 7% 5.12 and up | 5%, 32%, 63% | The clearest answer to "is there enough for me?", but too long for one line. The chart shows it |

5. **More than one page for an entry that needs it.** `source` is one page, chosen for the coordinates, and for these 13 entries it leaves out crags that the entry stands for. The grades would come from a list of pages, kept apart from `source`, so no coordinates move. The script should stop if a page holds, or is inside, another entry's page, unless it is told to leave that part out as for Bishop.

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
6. **The chart's bars** are ≤5.7, 5.8–5.9, 5.10, 5.11, 5.12 and 5.13+ for routes, and V0–V1, V2–V3, V4–V5, V6–V7, V8–V9 and V10+ for bouldering.
7. **The number of climbs goes in the card, beside each chart, and not on hover.** With trad, sport and bouldering on one line it would mean three more numbers there. It is also the number entered on OpenBeta, which can look like the number that exist, or like a measure of how good an area is.

## Source

[OpenBeta](https://openbeta.io), read on 2026-12-27: 81,226 climbs on the 141 pages in `source`, nearly all with a grade. Tishomingo has no page there; Hidden Valley and Farley Ledges have pages with no climbs. Volunteers enter the climbs and nothing says how good each one is, so the grades are those of what has been entered, not of what is worth climbing. A route counts once however many pitches it has, at its overall grade.
