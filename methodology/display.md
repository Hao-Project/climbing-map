# Choosing whose name comes first

Which areas must have their name on the map at every size of screen. How names are placed is in `DESIGN.md` (Behaviour); the list the map reads is `FIRST_NAMES` in `src/render/first.js`, and `make check` compares it with the table here.

The owner asked for this on 2026-12-26: on a phone the map opened without Yosemite Valley's name. The map has room there for about 20 names, and 29 areas want one, so something has to say which go first.

## The top 10

| Area | Old rank |
|---|---|
| Yosemite Valley | 1 |
| Red River Gorge | 2 |
| Bishop | 3 |
| Joshua Tree | 4 |
| Indian Creek | 5 |
| Red Rock | 6 |
| Hueco Tanks | 7 |
| The Gunks | 8 |
| Joe's Valley | 9 |
| Smith Rock | 10 |

- **Where it comes from.** These are ranks 1 to 10 of the ranking the map had until 2026-12-25, when the tiers replaced it (`data/ranking.yaml`, the version before commit `92b5a0e`). The owner chose to use it again for this. The ten were the same in every version of that file.
- **How good it is.** The old ranking was judgement, drawn from each area's reputation, and wasn't checked against sources. That is enough to decide whose name goes first on a small screen, and no more than that. All ten are top destinations by the evidence in `tiers.md` too.
- **It isn't a rank.** The page never says "top 10", and doesn't mark these areas in any way. Inside a tier the areas are still in no order. That is why the list is with the drawing code and not in `data/`.

## The rules

1. **Each of the ten has its name whenever the map follows the zoom**, on any screen from 320 px wide, upright or on its side. An area that a filter leaves out is a grey dot without a name, one of the ten or not.
2. **They get room first.** Their names are placed before all others, and no other name can push one of them next to another area's marker. Their markers get room first too, so Yosemite Valley's stays on its true point and Tuolumne Meadows' moves. Both hold at every width, not only on a phone (owner, 2026-12-26).
3. **Among the ten there is no order.** The name that fits best goes first, as in a tier.
4. **A name still never covers a marker.** One of the ten may be set smaller (82%, about 10 px on a phone) where its other spots are poor, or where that leaves room for one more name; the owner preferred more names to larger ones (2026-12-26). If that isn't enough it goes a little further from its marker.
5. **The other top destinations wait where there is no room,** which is mostly on a phone. They used to be written even beside the wrong marker. Now a name with no other spot waits until the map is zoomed in.

To change the ten, edit the table and `FIRST_NAMES` together, then look at the page at 320, 360, 390 and 430 px wide. The list should stay short: each name on it takes room from the others.

## Decisions

All of these are *default*, made on 2026-12-26 to keep the rules on a phone.

- **Room in the west.** On a phone Yosemite Valley's marker was about 33 px from the edge of the screen, with other areas' markers on its other sides, so its name fitted nowhere, however early it was placed. The map now leaves room for it over the ocean, which makes the land about 8% smaller at 390 px wide.
- **The zoom buttons are in a row** along the bottom on a phone. Stacked in the corner, they covered part of "Red River Gorge", and a map that isn't zoomed in can't be moved from under them.
- **The second tier comes in a little later on the smallest phones:** when the map is 576 px wide, which is 1.6× zoom at 360 px and 1.8× at 320 px, in place of 1.5×. Before that its markers take the room of Red Rock's name and Bishop's. One press of "+" still brings it in.
- **Little changes on a wide map.** Compared at both MacBook sizes, from 1× to 4×: the same areas have names while the map follows the zoom. Tuolumne Meadows' marker moves (11 px on the 14-inch screen) where Yosemite Valley's did, and at 14 inches one city fewer shows at first. With all 141 areas set by hand on the whole map, one or two names differ.

## Where it falls short

- **Bishop on some phones.** On a map about 375 to 415 px wide, which includes many iPhones, its name stands under The Needles' marker, below its own: the markers around it leave no room any nearer. Joe's Valley's name is a little far from its marker too, on maps less than 340 px wide. A tap on the name shows which marker is meant, and zooming in puts it right.
- **More tiers set by hand on the whole map.** With 68 or 141 areas on a phone at 1×, the markers fill the West, and up to four of the ten have no name (Bishop, Indian Creek, Red Rock and Joe's Valley). Only covering other markers would make room.

## Checked

Before the ten markers came first at every width:

In Chromium on 2026-12-26: the opening map at every width from 320 to 900 px; six phone widths at every 0.1× of zoom up to 4×; and the page itself on 11 phone sizes, with each month and each kind of climbing chosen, and with "+" and Reset. Phones have a font of their own, so the opening map was also tried with all text 8% wider and 8% narrower. Not yet seen on a real phone.

After it, the same day: the opening map at widths from 320 to 1,300 px; six phone widths, a tablet and both MacBook sizes at eight zooms up to 4×; and four phone widths with every combination of a month and the kinds of climbing. The ten had their names each time. On a map 750 px wide or more all 29 top destinations have theirs at first. At 730 and 740 px, in a window about 1,090 to 1,100 px wide, Tuolumne Meadows or High Sierra can have to wait.
