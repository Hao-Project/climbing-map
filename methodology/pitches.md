# Choosing `pitches`

How the `pitches` field in `data/areas.yaml` is filled in. The limits the build checks are in `DESIGN.md`.

Agreed with the owner on 2026-12-12 and 2026-12-13. `pitches` is a set of `single` and `multi`: the route lengths an area is known for, not every length found there.

- **`single`**: routes of one rope length.
- **`multi`**: routes of several pitches. Big walls count as `multi`; big wall stays a style in `styles` (Yosemite Valley and Zion).
- **Both** when the area is known for both, such as Red Rock or Smith Rock.
- **`single` only** when an area has some multi-pitch it isn't known for. Uncertain cases default to `single` (Joshua Tree, Enchanted Rock, Vedauwoo and others).
- **Left out** for bouldering-only areas. Whether an area has routes is set by its `types`, not here; where a bouldering area's nearby route climbing is its own entry (Owens River Gorge for Bishop), `merge-or-split.md` says why.

## Sources and checking

**Where the current values come from.** They were drafted from general knowledge of each area and reviewed by the owner, except those of the 41 areas added on 2026-12-25 and of Willow River, added the day after, which were drafted from the pages read for them and which the owner hasn't reviewed. None has yet been checked against a source page. Until one is, treat each value as a draft.

**How to check one.**

- Open the area's `source` page on OpenBeta, or the same area on Mountain Project, and look at its best-known routes: the most starred, and the ones named in the `description` or `known_for`. Mountain Project route pages give the pitch count, for example "Trad, 5 pitches, 600 ft".
- Give `multi` when a good share of those best-known routes are multi-pitch, not when any multi-pitch route exists. Give `single` on the same terms.
- Counts are a guide only. Red Rock has thousands of single-pitch sport routes but is still known for long multi-pitch, so the call stays a judgment.
- When the source is narrower than the entry (an entry with `includes`, or a source that covers one part of the area), check the other parts too.

**Recording it.** Once an area is checked, keep its value or change it, and add it to the count below.

Checked against a source: 0 of 117.

A script can't do this from OpenBeta. It has a field for pitch counts, but on 2026-12-25 it was empty nearly everywhere: filled in for none of the 142 climbs at Devils Tower, none of the 1,127 at the Gunks, and 3 of the 1,234 at Smith Rock.
