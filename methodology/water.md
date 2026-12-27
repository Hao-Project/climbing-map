# Choosing the lakes and rivers

Which water the map draws, and at which zoom. How it is drawn is in `DESIGN.md`; the cutoffs are `WATER_STEPS` in `src/render/map.js`, and the limits of what is prepared are in `scripts/basemap.py`.

The owner asked on 2026-12-26 for lakes and a few rivers. Much of the climbing is in canyons that rivers cut: the Virgin made Zion, the Gunnison the Black Canyon, the New River its gorge. The cutoffs below are *default*.

- **By Natural Earth's rank.** Every lake and river there has a rank for how large and well known it is, 0 the first. The map goes by that and nothing else.
- **When:** the first ranks on the whole map, more on zooming in.

  | Zoom | Lakes up to rank | Rivers up to rank | Lakes | Named rivers |
  |---|---|---|---|---|
  | whole map | 5 | 6 | 37 | 41 |
  | from 1.5× | 7 | 8 | 74 | 114 |
  | from 3× | 8 | 11 | 97 | 452 |

- **No exceptions for climbing**, as with the cities. So a river can come in later than its canyon: the New from 1.5×, the Virgin, the Gunnison and the Merced from 3×. The river of the Red River Gorge isn't in the data at all.
- **No names.** Each would take room from an area's name.
- **A river goes on through its lakes.** The line under a lake is hidden by it. Where the lake is too small for the zoom, the line keeps the river whole; without it the Missouri broke off in the Dakotas.
- **A lake on the border is drawn whole,** also where it lies in Canada or Mexico: Lake of the Woods, Rainy Lake, Lake Champlain and Amistad Reservoir ended in a straight line at the border at first (*default*, 2026-12-27). Lakes wholly in those countries are left out, but for the largest, which Natural Earth cuts out of its outline of the land; they are the colour of the sea.
- **Left out:** canals. The Great Lakes are the colour of the sea, since both lie outside the outline of the states.

## Sources

All from Natural Earth, 1:10m, version 5.0.0:

- **Lakes:** [Lakes + Reservoirs](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/), file `ne_10m_lakes`. Its page says that they come mainly from World Data Bank 2, with many reservoirs added from imagery.
- **Rivers, to rank 9 and a few smaller:** [Rivers + lake centerlines](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/), file `ne_10m_rivers_lake_centerlines`, also from World Data Bank 2 and adjusted to fit a relief made from SRTM elevation data.
- **Smaller rivers, ranks 10 and 11:** the North America supplement on the same page, file `ne_10m_rivers_north_america`, from the North American Environmental Atlas of the Commission for Environmental Cooperation.
- **Ranks and names** are the columns `scalerank` and `name` in those files. Natural Earth says that the ranks are by relative importance, and gives no formula.
- **Right to use them:** public domain, the supplement included ([terms of use](https://www.naturalearthdata.com/about/terms-of-use/)).

`terrain.md` says where the files were downloaded and how a changed one is noticed.
