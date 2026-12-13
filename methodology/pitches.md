# Choosing `pitches`

How the `pitches` field in `data/areas.yaml` is filled in. The limits the build checks are in `DESIGN.md`.

Agreed with the owner on 2026-12-12 and 2026-12-13. `pitches` is a set of `single` and `multi`: the route lengths an area is known for, not every length found there.

- **`single`**: routes of one rope length.
- **`multi`**: routes of several pitches. Big walls count as `multi`; big wall stays a style in `styles` (Yosemite Valley and Zion).
- **Both** when the area is known for both, such as Red Rock or Smith Rock.
- **`single` only** when an area has some multi-pitch it isn't known for. Uncertain cases default to `single` (Joshua Tree, Enchanted Rock, Vedauwoo and others).
- **Left out** for bouldering-only areas.

The values were drafted from general knowledge and reviewed by the owner; they are not yet checked against each `source` page. Of the 85 areas with routes, 50 are `[single]`, 18 `[multi]` and 17 `[single, multi]`.
