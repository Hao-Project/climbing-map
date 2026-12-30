# Choosing the filters

What the map page lets a reader filter the areas by. How the filters look and behave is in `DESIGN.md`; the kinds of climbing are `CLIMBING` in `src/web/app.js`, the months come from the `season` field, and the features are the tags in `features.md`.

The owner asked on 2026-12-26 for filters, and for some thought about which. The page is for finding somewhere to go, so a filter is in when it answers a question that people have before they pick a place, when it changes the map a lot, and when every area has the data for it. All of it is *default*, but for the features, which the owner asked for on 2026-12-30.

## In

- **The month.** "Where can I climb in January?" could only be answered by opening one area after another: 39 of the 142 areas are in season then, 51 in July and 128 in October. One month at a time, since most trips are in one month. A month is in season or it isn't, so an area that is fine in a warm week of March can still be left out in March.
- **Trad, sport, bouldering, multi-pitch.** Whether there is anything there for you to climb: 91, 67, 47 and 42 areas.
  - An area fits when it has that kind of climbing at all, going by `styles` and `pitches`, and not by the one kind that `tiers.yaml` counts it under. So Joshua Tree fits bouldering.
  - With two chosen, an area must have both: a trip for someone who climbs sport and a friend who boulders.
  - Multi-pitch isn't a kind of its own, but says something about the kinds chosen with it (owner, 2026-12-30). It goes by `multi_pitch` (`pitches.md`):

    | Chosen with multi-pitch | An area fits if it has | Areas |
    |---|---|---|
    | nothing else | multi-pitch routes, trad or sport | 42 |
    | trad | multi-pitch trad | 41 |
    | sport | multi-pitch sport | 11 |
    | trad and sport | both of those | 10 |
    | bouldering | nothing fits, since bouldering has no pitches; the line above the list says so | 0 |
    | bouldering and trad, or sport, or both | bouldering, and multi-pitch routes of each of the others | 7 with trad, 3 with sport |

    Before, the page asked only whether an area had sport and had multi-pitch routes, which could be trad. Bouldering with multi-pitch gave seven areas, for their roped routes. Those are now found by choosing trad or sport as well, which is the one case where another kind brings areas back.
  - The one area with only top-roping, Grand Ledge, fits trad, as it does in `tiers.yaml`.
- **Features** (cracks, pockets, slab and the rest of the 17 tags). For someone who wants a certain kind of climbing. They were left out at first, because an area without a tag may still have the thing: 64 of the 142 areas have no tag at all, and Red Rock has plenty of cracks without the tag. So the page says "Known for cracks", never "has cracks", and the areas that don't fit stay on the map as grey dots.
  - With two chosen, an area needs only one of them, unlike the kinds of climbing. Few areas have two tags: of the 136 pairs of tags, 106 have no area with both.
  - All 17 are there, also the ones that are warnings, such as `loose` and `sharp`. A tag that someone wants to avoid can be looked up as well.
  - The label is "Features", the word in the card. "Known for" is taken there by the climb or wall an area is known for (`known-for.md`).
  - Most tags are on few areas, from 18 with `cracks` to 3 with `towers`. `towers` and `shore-cliffs` are on none of the top destinations, which are all that the map opens with. The line above the list then says that none fits, and has the link that shows the ones that do.

## Left out

- **Grade.** Probably the most useful one missing, since a place can be too hard or too easy for you. The map now has the grades of 138 areas (`grades.md`), so it could be built; what isn't settled is what a reader would pick, and how much an area must have at that grade to fit.
- **Distance or drive from home.** Useful for a weekend. It needs the reader's city, and drive times that would have to be looked up beforehand, since the page can't ask a server. The highways show some of it.
- **Rock.** The markers' colours already show it at a glance, and few people pick a trip by it.
- **State.** The map is that filter.
- **Access issue.** Four areas, and each says so already.

## Sources

The filters add no data of their own, so they are as good as the fields they read. The counts above are from `areas.yaml` on 2026-12-26, and those for the features and for multi-pitch on 2026-12-30.

- **Seasons.** Those of the 41 areas added on 2026-12-25, and of Willow River, added the day after, come from ten years of daily weather, adjusted to what climbers say (`tiers-sources.md`). Those of the first 100 have no source written down. The weather agreed with them in 80% of months, so some months at either end of a season may be wrong, and the filter makes that matter more than it did. *Open: check the first 100 against the weather, area by area.*
- **Pitches:** drafted, and most of them not checked (`pitches.md`, which also has the sources for multi-pitch sport). **Styles** have no notes of their own.
- **Features:** drafted, and none checked against a source yet (`features.md`). The filter makes a wrong or missing tag matter more than it did.
