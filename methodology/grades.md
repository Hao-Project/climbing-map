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

## Proposed

1. **An area with both routes and bouldering** (22 areas) shows both, never added together, since 5.10 and V3 are on different scales. The kind the area is counted under in `tiers.yaml` comes first. On hover they share the one line; in the card each has a chart of its own. If only one of them has 30 climbs, only that one shows.
2. **Only the kinds an area is listed for,** going by `types`. The Gunks has 227 boulder problems on OpenBeta but is listed for routes, so it shows routes.
3. **Trad and sport apart,** where an area lists both in `styles` and has 30 of each. Together they hide what a reader needs: a trad climber and a sport climber at Red Rock find different grades. On hover: "Trad 5.8–5.10 · sport 5.10–5.12 · bouldering V1–V5".

   | Area | Trad, middle half | Sport, middle half |
   |---|---|---|
   | Red Rock | 5.8–5.10 | 5.10–5.12 |
   | Red River Gorge | 5.7–5.10 | 5.10–5.12 |
   | Smith Rock | 5.8–5.10 | 5.10–5.12 |
   | New River Gorge | 5.9–5.11 | 5.10–5.12 |

4. **The range is the middle half:** a quarter of the climbs are easier and a quarter are harder. The easiest and hardest climb would give nearly every area the same wide range.
5. **More than one page for an entry that needs it.** `source` is one page, chosen for the coordinates, and for at least nine entries it leaves out crags that belong to the entry. The grades would come from a list of pages, kept apart from `source`, so no coordinates move.

   | Entry | Its page leaves out |
   |---|---|
   | Joshua Tree | Most of the park: the page has 1,068 climbs and the park 6,447, with 1,259 on the park's bouldering page |
   | Flagstaff | Paradise Forks (151), Priest Draw (137), and The Pit, whose page isn't found yet |
   | Eldorado Canyon | Boulder Canyon (1,786, more than Eldorado's own 1,219) |
   | Wild Iris | Sinks Canyon (717, more than Wild Iris's own 340) |
   | Horseshoe Canyon Ranch | Sam's Throne (410 with the crags around it) |
   | City of Rocks | Castle Rocks (307) |
   | Washington Pass | Mazama (175, nearly all sport; Washington Pass has 99) |
   | Chattanooga | Foster Falls (159) |
   | North Shore | Shovel Point (22) |

6. **The chart's bars** are ≤5.7, 5.8–5.9, 5.10, 5.11, 5.12 and 5.13+ for routes, and V0–V1, V2–V3, V4–V5, V6–V7, V8–V9 and V10+ for bouldering. They show shares, not counts, so a large area and a small one can be compared, with the number of climbs written beside the chart.

## Source

[OpenBeta](https://openbeta.io), read on 2026-12-27: 81,226 climbs on the 141 pages in `source`, nearly all with a grade. Tishomingo has no page there; Hidden Valley and Farley Ledges have pages with no climbs. Volunteers enter the climbs and nothing says how good each one is, so the grades are those of what has been entered, not of what is worth climbing. A route counts once however many pitches it has, at its overall grade.
