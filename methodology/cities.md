# Choosing the cities

Which cities the map names, for orientation. How they are drawn and when they show is in `DESIGN.md`; the list itself is in `src/render/cities.js`, since it is part of the base map and not of the climbing data.

The owner asked on 2026-12-23 for few cities on the whole map, which is busy already, with the rest showing as the reader zooms in. The cutoffs below are *default*.

- **In:** the main city of every metropolitan area in the lower 48 with 1,000,000 people or more in the 2020 census. That is 55 cities.
- **When:** the largest first. With the whole map in view only metro areas of 4,000,000 or more can show (15 cities), from 1.5× those of 2,000,000 or more (36), and from 3× all of them. (It was 2× and 4× at first. Brought forward on 2026-12-23: zoomed in on the West, the map had almost no cities on it.) A cutoff of 4 million falls in a gap, between Seattle (4.02 million) and Minneapolis (3.69).
- **Main city:** the first one in the Census Bureau's name for the area ("Dallas-Fort Worth-Arlington" is Dallas). So Riverside, San Jose and Virginia Beach are on the list, and Fort Worth, Oakland and Norfolk are not.
- **By metro area, not city limits:** city limits would put Jacksonville and Fort Worth ahead of Atlanta, Boston and Seattle.
- **No exceptions for climbing.** A smaller city near good climbing isn't added for that reason. This leaves out Albuquerque, El Paso, Boise, Knoxville, Chattanooga and Reno, all under a million.

## Sources

- Populations: US Census Bureau, 2020 census base for metropolitan statistical areas (`cbsa-est2023-alldata.csv`, column `ESTIMATESBASE2020`), which uses the 2023 boundaries. Public domain.
- Points: Natural Earth, 1:10m populated places, the points themselves and not the `latitude` and `longitude` columns, which are several miles off for some cities. Public domain. The Census Bureau's own points are the middle of each city's limits, which for San Francisco is in the ocean.

The list only needs another look after the next census.
