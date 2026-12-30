# Choosing `pitches` and `multi_pitch`

How the `pitches` and `multi_pitch` fields in `data/areas.yaml` is filled in. The limits the build checks are in `DESIGN.md`.

Agreed with the owner on 2026-12-12 and 2026-12-13. `pitches` is a set of `single` and `multi`: the route lengths an area is known for, not every length found there.

- **`single`**: routes of one rope length.
- **`multi`**: routes of several pitches. Big walls count as `multi`; big wall stays a style in `styles` (Yosemite Valley and Zion).
- **Both** when the area is known for both, such as Red Rock or Smith Rock.
- **`single` only** when an area has some multi-pitch it isn't known for. Uncertain cases default to `single` (Joshua Tree, Enchanted Rock, Vedauwoo and others).
- **Left out** for bouldering-only areas. Whether an area has routes is set by its `types`, not here; where a bouldering area's nearby route climbing is its own entry (Owens River Gorge for Bishop), `merge-or-split.md` says why.

## `multi_pitch`: trad, sport or both

Agreed with the owner on 2026-12-30. `multi_pitch` is on every area with `multi` in its `pitches`, and says what the multi-pitch routes are: `trad`, `sport` or both. It is for the filters (`filters.md`): without it, Sport with Multi-pitch couldn't tell multi-pitch sport from sport on short routes beside multi-pitch trad. The page doesn't show it.

- **`sport`** when at least two climbers in the threads about long sport routes (`tiers-sources.md`) name the area for them, or Mountain Project lists at least two routes there as sport with two pitches or more. A route listed as "Trad, Sport" doesn't count.
- **That is a lower bar than for `pitches`,** which is about what an area is known for. The filter asks whether there is any for you to climb. So `sport` here doesn't mean that people go there for it: Index has a few such routes among many more on gear.
- **`trad`** when the multi-pitch routes that the area is known for are trad. All 41 areas that had `multi` before this field have it. That comes from the same general knowledge as `pitches`, and wasn't checked again.
- **It doesn't make an area `multi`.** An area with a few multi-pitch sport routes that it isn't known for stays `single`, without this field, and so isn't found by the filter. *Open: the other areas marked `single` that have sport weren't searched for such routes. Only Clear Creek Canyon was, because the threads name it.*

These have `sport`:

| Area | Climbers, of 42 | Why |
|---|---|---|
| City of Rocks | 7 | |
| Clear Creek Canyon | 4 | The only one with no multi-pitch trad. Mountain Project's [list for Golden](https://www.mountainproject.com/area/105800295/golden) has Playin' Hooky, Black Gold and others. It was marked `single` until 2026-12-30. |
| Cochise Stronghold | | The Peacemaker and Stampede, seven pitches each, are listed as sport on [its page](https://www.mountainproject.com/area/105738034/cochise-stronghold). The page also says that nearly all its multi-pitch "sport" needs a piece of gear now and then, so this one is close. |
| Eldorado Canyon | 4 | For Boulder Canyon, part of the entry. Eldorado itself is trad. |
| Index | | [Beat Box](https://www.mountainproject.com/route/106555299/beat-box) and [Walking Legend](https://www.mountainproject.com/route/111127336/walking-legend), three pitches each. |
| Lake Tahoe | 2 | For the Emigrant Wall on Carson Pass, which is on Lake Tahoe's OpenBeta page. [The Pass](https://www.mountainproject.com/route/113499344/the-pass) has four pitches. |
| Little Cottonwood Canyon | | On the Hellgate Cliffs: [Hellgate Highway](https://www.mountainproject.com/route/112137271/hellgate-highway), four pitches, and [The Pearly Gates](https://www.mountainproject.com/route/112188183/the-pearly-gates), three. |
| Red Rock | 7 | |
| Smith Rock | 4 | |
| South Platte | 2 | |
| Washington Pass | 4 | For Mazama, part of the entry. |

The Mountain Project pages were read on 2026-12-30 through a search engine's extracts, since the site couldn't be opened from where the work was done. *Open: look at the pages themselves, Cochise Stronghold and Little Cottonwood Canyon first.*

Rocky Mountain National Park is named by four of the climbers too, and has no `sport`. The multi-pitch sport routes that a search found near it, such as The Brown Palace, are at Mary's Bust in the Estes Park valley, which isn't on the entry's OpenBeta page. *Open: whether the entry should take in those crags.*

## Sources and checking

**Where the current values come from.** They were drafted from general knowledge of each area and reviewed by the owner, except those of the 41 areas added on 2026-12-25 and of Willow River, added the day after, which were drafted from the pages read for them and which the owner hasn't reviewed. Only Clear Creek Canyon has been checked against a source since (2026-12-30, see above). Treat each of the others as a draft.

**How to check one.**

- Open the area's `source` page on OpenBeta, or the same area on Mountain Project, and look at its best-known routes: the most starred, and the ones named in the `description` or `known_for`. Mountain Project route pages give the pitch count, for example "Trad, 5 pitches, 600 ft".
- Give `multi` when a good share of those best-known routes are multi-pitch, not when any multi-pitch route exists. Give `single` on the same terms.
- Counts are a guide only. Red Rock has thousands of single-pitch sport routes but is still known for long multi-pitch, so the call stays a judgment.
- When the source is narrower than the entry (an entry with `includes`, or a source that covers one part of the area), check the other parts too.

**Recording it.** Once an area is checked, keep its value or change it, and add it to the count below.

Checked against a source: 1 of 117.

A script can't do this from OpenBeta. It has a field for pitch counts, but on 2026-12-25 it was empty nearly everywhere: filled in for none of the 142 climbs at Devils Tower, none of the 1,127 at the Gunks, and 3 of the 1,234 at Smith Rock.
