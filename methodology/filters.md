# Choosing the filters

What the map page lets a reader filter the areas by. How the filters look and behave is in `DESIGN.md`; the kinds of climbing are `CLIMBING` in `src/web/app.js`, and the months come from the `season` field.

The owner asked on 2026-12-26 for filters, and for some thought about which. The page is for finding somewhere to go, so a filter is in when it answers a question that people have before they pick a place, when it changes the map a lot, and when every area has the data for it. All of it is *default*.

## In

- **The month.** "Where can I climb in January?" could only be answered by opening one area after another: 39 of the 142 areas are in season then, 51 in July and 128 in October. One month at a time, since most trips are in one month. A month is in season or it isn't, so an area that is fine in a warm week of March can still be left out in March.
- **Trad, sport, bouldering, multi-pitch.** Whether there is anything there for you to climb: 91, 67, 47 and 41 areas.
  - An area fits when it has that kind of climbing at all, going by `styles` and `pitches`, and not by the one kind that `tiers.yaml` counts it under. So Joshua Tree fits bouldering.
  - With two chosen, an area must have both: a trip for someone who climbs sport and a friend who boulders. That doesn't promise the two on one route. Sport with multi-pitch gives areas with sport routes and with long routes, and the long ones may be trad.
  - The one area with only top-roping, Grand Ledge, fits trad, as it does in `tiers.yaml`.

## Left out

- **Grade.** Probably the most useful one missing, since a place can be too hard or too easy for you. The map now has the grades of 138 areas (`grades.md`), so it could be built; what isn't settled is what a reader would pick, and how much an area must have at that grade to fit.
- **Distance or drive from home.** Useful for a weekend. It needs the reader's city, and drive times that would have to be looked up beforehand, since the page can't ask a server. The highways show some of it.
- **Rock.** The markers' colours already show it at a glance, and few people pick a trip by it.
- **Features** (cracks, pockets, slab). An area without a tag may still have the thing, so a filter would hide good answers.
- **State.** The map is that filter.
- **Access issue.** Four areas, and each says so already.

## Sources

The filters add no data of their own, so they are as good as the fields they read. The counts above are from `areas.yaml` on 2026-12-26.

- **Seasons.** Those of the 41 areas added on 2026-12-25, and of Willow River, added the day after, come from ten years of daily weather, adjusted to what climbers say (`tiers-sources.md`). Those of the first 100 have no source written down. The weather agreed with them in 80% of months, so some months at either end of a season may be wrong, and the filter makes that matter more than it did. *Open: check the first 100 against the weather, area by area.*
- **Pitches:** drafted, and most of them not checked (`pitches.md`). **Styles** have no notes of their own.
