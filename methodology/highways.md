# Choosing the highways

Which roads the map draws, and at which zoom. How they are drawn is in `DESIGN.md`; the zooms are `ROAD_STEPS` in `src/render/map.js`, and what is prepared is set in `scripts/basemap.py`.

The owner asked on 2026-12-26 for highways, only when the map is zoomed in: on the whole map they would run under the names in the West. The rest is *default*.

- **From 1.5×: the interstates** with one or two digits, 35E and 35W included. The three-digit ones are loops and spurs of cities, too small for this map.
- **From 3×: US highways too, west of I-35 and I-29.** Those two run from the Mexican border to the Canadian one, so every road that is cut there ends at another road.
  - In the West the interstates miss much of the climbing. Of the 69 areas there, 17 are more than 80 km from one, among them Yosemite, Bishop, Smith Rock, the Tetons and Indian Creek. US 395, 97, 191 and others are how you get there.
  - In the East only 2 of 72 are that far (Marquette and Tishomingo), and with all the US highways drawn there, their numbers drowned the areas.
- **Left out:** state highways, and business, alternate and bypass routes. So the last miles to many areas aren't on the map.
- **Numbers** are on small shields, filled for interstates and open for US highways. They take the room that the areas and the cities leave, and a road with no room has none.

## Corrections

Natural Earth has the wrong number on part of two turnpikes, which left a gap in the interstate. `RENUMBERED` in `scripts/basemap.py` puts them right:

- **I-35 from El Dorado to Wichita**, there as 235. The [Kansas Turnpike](https://en.wikipedia.org/wiki/Kansas_Turnpike) is I-35 from the Oklahoma line to Emporia; the real I-235 goes around Wichita.
- **I-44 from Tulsa to Big Cabin, Oklahoma**, there as 244. The [Will Rogers Turnpike](https://en.wikipedia.org/wiki/Will_Rogers_Turnpike) is I-44 for its whole length; the real I-244 is inside Tulsa.

## Sources

- **The roads:** Natural Earth, 1:10m [Roads](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/roads/), version 5.0.0. File: `ne_10m_roads`. The map uses its lines, numbers (`name`) and classes (`level`: Interstate, Federal). Natural Earth's page says that its North American roads come from the North American Environmental Atlas of the Commission for Environmental Cooperation. It gives no date for them, so a new or renumbered highway may be missing.
- **Right to use them:** public domain ([terms of use](https://www.naturalearthdata.com/about/terms-of-use/)).
- **The two corrections:** the Wikipedia pages linked above.
- **The distances:** measured on 2026-12-26 in a straight line, from each area's point in `areas.yaml` to the nearest interstate in that file.

`terrain.md` says where the files were downloaded and how a changed one is noticed.
