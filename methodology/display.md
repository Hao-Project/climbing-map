# Choosing whose name comes first

Which areas must have their name on the map at every size of screen. How names are placed is in `DESIGN.md` (Behaviour); the list the map reads is `FIRST_NAMES` in `src/render/first.js`, and `make check` compares it with the table here.

The owner asked for this on 2026-12-26: on a phone the map opened without Yosemite Valley's name. The map has room there for about 20 names (17 to 22 on phones held upright), and 29 areas want one, so something has to say which go first.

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
4. **A name still never covers a marker.** Where the spots beside its marker are taken, one of the ten goes a little further away.
5. **All top destinations have names of one size** (*one size*; owner, 2026-12-26). Size means tier on this map, so a smaller name would read as a lesser area. On a map less than 768 px wide they are all a little smaller than on a wide one, 10.7 px in place of 11.9, which leaves room for more of them.
6. **A name on two lines goes by its first line** (*first line*; owner, 2026-12-26). On a map less than 768 px wide, a two-line name beside its marker has its first line nearer to level with that marker than with any other marker there. That line is what a reader matches to a marker.
7. **The other top destinations wait where there is no room,** which is mostly on a phone. They used to be written even beside the wrong marker. Now a name with no other spot waits until the map is zoomed in.

To change the ten, edit the table and `FIRST_NAMES` together, then look at the page at 320, 360, 390 and 430 px wide. The list should stay short: each name on it takes room from the others.

## Decisions

All of these are *default*, made on 2026-12-26 to keep the rules on a phone.

- **Room in the west.** On a phone Yosemite Valley's marker was about 33 px from the edge of the screen, with other areas' markers on its other sides, so its name fitted nowhere, however early it was placed. The map now leaves room for it over the ocean, which makes the land about 8% smaller at 390 px wide.
- **One size in place of two.** At first any of the ten could be set at 82% (9.8 px) where its other spots were poor. Yosemite Valley's name was, on every phone held upright, beside Lake Tahoe's at full size, and the owner asked whether that was an issue. With one size of 10.7 px, the ten phone widths tried show one or two more names at first, and the ten all have theirs. Keeping 11.9 px for all of them leaves out Red Rock's name up to 360 px wide. The price is that the second tier's names, 10.2 px, are nearly as large; bold and darker type tells the two apart.
- **Up to 768 px,** and not only on a phone: between 640 and 768 px, as on a small tablet, up to two names would be lost if the type stayed large.
- **"Yosemite" beside Lake Tahoe's marker.** The markers of the Sierra stand about 10 px apart on a phone, and the two lines of "Yosemite Valley" 12 px. Centred on its marker, as two-line names were, its first line was nearer to Lake Tahoe's marker at 390 px, and at some other widths (360 and 408 px) the whole name stood a line too high. The owner took it for Lake Tahoe's. Now its first line is level with its own marker, or up to 3 px above it on phones less than about 370 px wide, where Bishop's name is right below. For this a two-line name keeps a little less space above and below it on such a map. Wider maps have room, and keep the names where they were.
- **The room in the west is measured.** It was a fixed 60 px, which fitted the font the page was tried with to about 1 px. On the owner's iPhone 16 Pro, whose font is Apple's, "Yosemite Valley" stood above Lake Tahoe's marker, and a font 4% wider than ours does the same here at every upright phone width. Now the name is measured in the font the device has, and the land leaves as much room as it needs. A wider font makes the land a little smaller.
- **The zoom buttons are in a row** along the bottom on a phone. Stacked in the corner, they covered part of "Red River Gorge", and a map that isn't zoomed in can't be moved from under them.
- **The second tier comes in a little later on phones held upright:** when the map is 640 px wide, which is 1.6× zoom at 402 px and 2× at 320 px, in place of 1.5×. Before that its markers take the room of names that have to be there: Red Rock's and Bishop's at first (576 px, for the smallest phones), and Yosemite Valley's on phones of 390 to 440 px. One press of "+" still brings it in.
- **Little changes on a wide map.** Compared at both MacBook sizes, from 1× to 4×: the same areas have names while the map follows the zoom. Tuolumne Meadows' marker moves (11 px on the 14-inch screen) where Yosemite Valley's did, and at 14 inches one city fewer shows at first. With all 141 areas set by hand on the whole map, one or two names differ.

## Where it falls short

- **Bishop on some phones.** On a map up to about 430 px wide, which includes most iPhones, its name stands under The Needles' marker, below its own: the markers around it leave no room any nearer. Red Rock's name is a little far from its marker too, on maps less than 350 px wide. A tap on the name shows which marker is meant, and zooming in puts it right.
- **Yosemite Valley while zooming.** In 3 of 428 phone views tried, all at 1.5× zoom, its name is still nearer another marker. None is on a phone of 344 to 430 px held upright.
- **More tiers set by hand on the whole map.** With 69 or 142 areas on a phone at 1×, the markers fill the West, and three or four of the ten have no name (Indian Creek, Red Rock, Joe's Valley and, up to about 415 px, Bishop). At 320 px Yosemite Valley and Red River Gorge are left out as well. Only covering other markers would make room.

## Checked

Before the ten markers came first at every width:

In Chromium on 2026-12-26: the opening map at every width from 320 to 900 px; six phone widths at every 0.1× of zoom up to 4×; and the page itself on 11 phone sizes, with each month and each kind of climbing chosen, and with "+" and Reset. Phones have a font of their own, so the opening map was also tried with all text 8% wider and 8% narrower. Not yet seen on a real phone.

After it, the same day: the opening map at widths from 320 to 1,300 px; six phone widths, a tablet and both MacBook sizes at eight zooms up to 4×; and four phone widths with every combination of a month and the kinds of climbing. The ten had their names each time. On a map 750 px wide or more all 29 top destinations have theirs at first. At 730 and 740 px, in a window about 1,090 to 1,100 px wide, Tuolumne Meadows or High Sierra can have to wait.

After *one size*, the same day, compared with the version before: the opening map at every fourth width from 320 to 1,300 px; six phone widths, a tablet and three wider maps at zooms up to 4×; 13 sizes of a phone on its side at seven zooms; and four phone widths with every combination of a month and the kinds of climbing (832 cases). The ten had their names each time, all top destinations in one size. On maps 768 px wide or more everything is where it was, but for one width (836 px), where one name had been set smaller. In a few cases on a phone, zoomed in or filtered, one or two of the other top destinations lose their name; in many more, one gains it. With all text 8% wider, Red Rock and Joe's Valley have no name at 320 px. Not yet seen on a real phone.

After *first line*, the same day: the same views again, with the same result for the ten and for the sizes, and nothing moved on a map 768 px wide or more. A few of the other top destinations gain or lose their name on a phone, about as many each way.

After the room in the west was measured, the same day: the same views again, and the opening map at 15 widths with text from 12% narrower to 20% wider. Yosemite Valley's name is beside its own marker each time on a phone held upright, and Bishop's is left out at 320 px from 12% wider. The check before this one had missed the fault: it left out names above or below their marker. Text widths are the part to try first after a change here, since no Apple font is on the machine that checks it.

After the row of feature tags came in under the bar, on 2026-12-30: the opening map at 13 widths from 560 to 1,000 px, as on a phone on its side, each at seven heights from 300 to 375 px. The row took 37 px from the map, and on screens up to 345 px high (360 at 560 px wide) one or two of the ten lost their names, mostly Bishop. So it is folded away behind a button up to 360 px high (`DESIGN.md`, Behaviour). With that the ten have their names each time but at 560×300 and 560×320, where Bishop, and at 300 Joe's Valley, had none before the row either. A phone's browser leaves the page less height than the screen has, so low screens have to be tried too.
