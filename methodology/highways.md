# Choosing the highways

Which roads the map draws, and at which zoom. How they are drawn is in `DESIGN.md`; the zooms are `ROAD_STEPS` in `src/render/map.js`, and what is prepared is set in `scripts/basemap.py`.

The owner asked on 2026-12-26 for highways, only when the map is zoomed in: on the whole map they would run under the names in the West. The rest is *default*.

- **From 1.5×: the interstates** with one or two digits, 35E and 35W included. The three-digit ones are loops and spurs of cities, too small for this map.
- **From 3×: US highways too, west of I-35 and I-29.** Those two run from the Mexican border to the Canadian one, so every road that is cut there ends at another road.
  - In the West the interstates miss much of the climbing. Of the 69 areas there, 17 are more than 80 km from one, among them Yosemite, Bishop, Smith Rock, the Tetons and Indian Creek. US 395, 97, 191 and others are how you get there.
  - In the East only 2 of 73 are that far (Marquette and Tishomingo), and with all the US highways drawn there, their numbers drowned the areas.
- **Left out:** state highways, and business, alternate and bypass routes. So the last miles to many areas aren't on the map.
- **Numbers** are on small shields, filled for interstates and open for US highways. They take the room that the areas and the cities leave, and a road with no room has none.

## Corrections

Natural Earth has some stretches under the wrong number. That left a gap in one highway and put a wrong shield on another. `RENUMBERED` in `scripts/basemap.py` puts them right:

| Stretch | There as | Is |
|---|---|---|
| El Dorado to Wichita, Kansas | I-235 | [I-35](https://en.wikipedia.org/wiki/Kansas_Turnpike), the Kansas Turnpike; the real I-235 goes around Wichita |
| Tulsa to Big Cabin, Oklahoma | I-244 | [I-44](https://en.wikipedia.org/wiki/Will_Rogers_Turnpike), the Will Rogers Turnpike |
| Through Tulsa | I-75 | drawn as I-44. The road is [I-244](https://en.wikipedia.org/wiki/Interstate_244), but it is the only one through the city in the data, and without it I-44 has a gap |
| By Fort Smith, Arkansas | I-44 | [I-40](https://en.wikipedia.org/wiki/Interstate_40_in_Arkansas) |
| York towards Lincoln, Nebraska | I-70 | [I-80](https://en.wikipedia.org/wiki/Interstate_80_in_Nebraska) |
| West of Fort Lauderdale, Florida | I-70 | [I-75](https://en.wikipedia.org/wiki/Interstate_75_in_Florida) |
| East of Portland, Oregon | I-5 | [I-84](https://en.wikipedia.org/wiki/Interstate_84_in_Oregon) |
| Chicago to the Indiana line | I-55 | [I-90](https://en.wikipedia.org/wiki/Interstate_90_in_Illinois), the Chicago Skyway |
| South of Cincinnati, in Kentucky | no number | [I-75](https://en.wikipedia.org/wiki/Interstate_75_in_Kentucky), shared with I-71 |
| Guymon to Elmwood, Oklahoma | US 3 | [US 412](https://en.wikipedia.org/wiki/U.S._Route_412_in_Oklahoma), shared with the state's highway 3 |

Left out, since they aren't US highways:

- **Mexico's highways [1D](https://en.wikipedia.org/wiki/Mexican_Federal_Highway_1D), [2](https://en.wikipedia.org/wiki/Mexican_Federal_Highway_2) and [2D](https://en.wikipedia.org/wiki/Mexican_Federal_Highway_2D)**, which run along the border at Tijuana, Agua Prieta and Ciudad Juárez.
- **"US 437"** by Rapid City, South Dakota. There is no such highway.

The interstates were searched for more on 2026-12-26: for a piece whose two ends both meet another interstate, and for one far from the rest of its number. Others may be left, above all among the US highways.

## Sources

- **The roads:** Natural Earth, 1:10m [Roads](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/roads/), version 5.0.0. File: `ne_10m_roads`. The map uses its lines, numbers (`name`) and classes (`level`: Interstate, Federal). Natural Earth's page says that its North American roads come from the North American Environmental Atlas of the Commission for Environmental Cooperation. It gives no date for them, so a new or renumbered highway may be missing.
- **Right to use them:** public domain ([terms of use](https://www.naturalearthdata.com/about/terms-of-use/)).
- **The corrections:** the Wikipedia pages linked above.
- **The distances:** measured on 2026-12-26 in a straight line, from each area's point in `areas.yaml` to the nearest interstate in that file.

`terrain.md` says where the files were downloaded and how a changed one is noticed.
