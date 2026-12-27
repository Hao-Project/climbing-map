# Choosing the lakes and rivers

Which water the map draws, and at which zoom. How it is drawn is in `DESIGN.md`; the cutoffs are `WATER_STEPS` in `src/render/map.js`, and the limits of what is prepared are in `scripts/basemap.py`.

The owner asked on 2026-12-26 for lakes and a few rivers. Much of the climbing is in canyons that rivers cut: the Virgin made Zion, the Gunnison the Black Canyon, the New River its gorge. The cutoffs below are *default*.

- **By Natural Earth's rank.** Every lake and river there has a rank for how large and well known it is, 0 the first. The map goes by that, and by one more rule: a river that shows is drawn whole (below).
- **When:** the first ranks on the whole map, more on zooming in.

  | Zoom | Lakes up to rank | Rivers up to rank | Lakes in the lower 48 | Named rivers there |
  |---|---|---|---|---|
  | whole map | 5 | 6 | 37 | 41 |
  | from 1.5× | 7 | 8 | 74 | 114 |
  | from 3× | 8 | 11 | 97 | 462 |

- **No exceptions for climbing**, as with the cities. So a river can come in later than its canyon: the New from 1.5×, the Virgin, the Gunnison and the Merced from 3×. The river of the Red River Gorge isn't in the data at all.
- **No names.** Each would take room from an area's name.
- **A river is drawn whole, down to the sea.** The owner noticed on 2026-12-26 that some rivers were not. Going by rank alone broke them off, in three ways:
  - *The pieces of a river have ranks of their own.* At 3×, 22 rivers stopped where the next piece down was of rank 12, which the map leaves out: the Flambeau short of the Chippewa, the Neches halfway to the Gulf. Others, as the Clearwater in Idaho, had a gap or no upper end. So a piece also gets the rank of a larger one that flows into it, and of a larger one of the same name that it touches. That brings in pieces of rank 12, and with them ten more names.
  - *Natural Earth's rivers end where the tide begins*, since its coast goes far up an estuary, and the outline of the states has most of that as land. The Hudson stopped at Peekskill, the Potomac at Washington, the Sacramento and the San Joaquin short of the bay. Now each goes on down the middle of what is water in Natural Earth.
  - *The Santee's rank is wrong there*: 0, above the Mississippi's 1, so the whole map had a stub of it on the coast of South Carolina. It is 8 here, as for the Congaree, which it goes on from.

  What still ends inland does so on the ground too, in the deserts of the West: the Humboldt, Owens, Mojave, Amargosa, Quinn, Sevier, Big Lost and Santa Cruz.
- **Rivers don't stop at the border.** The owner asked on 2026-12-26 for those of Canada and Mexico too. They go by the same ranks and are drawn whole as well, only paler, like the land they are on. So the Red River of the North is on the whole map: its part in Canada is of rank 6, the part in the United States of rank 7. *Default*:
  - *Their lakes are drawn too.* Many of Canada's rivers run from lake to lake, and Lake of the Woods was cut in half.
  - *Far from the lower 48*, where only a tall or wide window reaches (`NEAR` in basemap.py), only what the whole map shows is drawn, at any zoom.
  - *Ten short stretches lead nowhere from 3×*, none of them at the border. The Santa María and the Casas Grandes in Chihuahua and one in southern Alberta are in basins without a way to the sea; the others break off in Natural Earth's file.
- **A river goes on through its lakes.** The line under a lake is hidden by it. Where the lake is too small for the zoom, the line keeps the river whole; without it the Missouri broke off in the Dakotas.
- **Left out:** canals. The Great Lakes are the colour of the sea, since both lie outside the outline of the states. So are Lake Winnipeg, Great Slave Lake and Great Bear Lake, which are left out of Canada's outline.

## Sources

All from Natural Earth, 1:10m, version 5.0.0:

- **Lakes:** [Lakes + Reservoirs](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/), file `ne_10m_lakes`. Its page says that they come mainly from World Data Bank 2, with many reservoirs added from imagery.
- **Rivers, to rank 9 and a few smaller:** [Rivers + lake centerlines](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/), file `ne_10m_rivers_lake_centerlines`, also from World Data Bank 2 and adjusted to fit a relief made from SRTM elevation data.
- **Smaller rivers, ranks 10 and 11, and the few of rank 12 that they flow into:** the North America supplement on the same page, file `ne_10m_rivers_north_america`, from the North American Environmental Atlas of the Commission for Environmental Cooperation.
- **Estuaries:** the coast in [Admin 0 – Countries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/), file `ne_10m_admin_0_countries_lakes`, which the neighbouring countries come from as well.
- **Which way a river flows** isn't in those files. It is worked out from the heights that colour the land (`terrain.md`).
- **Ranks and names** are the columns `scalerank` and `name` in those files. Natural Earth says that the ranks are by relative importance, and gives no formula.
- **Right to use them:** public domain, the supplement included ([terms of use](https://www.naturalearthdata.com/about/terms-of-use/)).

`terrain.md` says where the files were downloaded and how a changed one is noticed.
