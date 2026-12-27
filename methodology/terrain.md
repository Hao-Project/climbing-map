# Choosing the terrain

Which land the map shows under the areas, and in which colours. How it is drawn is in `DESIGN.md`; the colours and the shading are at the top of `scripts/basemap.py` (`HEIGHTS`, `SHADOW`, `LIGHT`), and the image is made there.

The owner asked on 2026-12-26 for terrain, so that the map shows why the climbing is where it is, and later that day for colour in place of the first, grey version. Out of ten drafts they chose the layered atlas: the land coloured by height, as in a school atlas. The rest is *default*.

- **Colour means height.** Green lowlands, yellow plains, brown high country, white peaks. It is why there is so much climbing in the West, and the Appalachians show too. The markers' colour still means the kind of rock, so the legend has a key for each.
- **Eight steps, in round feet.** They are closer together low down: in even steps, the East would be one colour.

  | From (feet) | Colour | Where, for example |
  |---|---|---|
  | 0 | green | the Gulf coast, Florida, California's Central Valley |
  | 500 | light green | much of the Midwest |
  | 1,000 | pale yellow-green | the eastern Great Plains, the Ozarks |
  | 2,000 | cream | the middle of the Great Plains, much of the high ground in the southern Appalachians |
  | 3,500 | light tan | the western Great Plains, the highest Appalachians, Moab |
  | 5,000 | tan | Denver, much of Utah and Nevada |
  | 7,000 | brown | high plateaus and the lower Rockies |
  | 9,000 | white | the high Rockies, the crest of the Sierra |

- **White is height, not snow or ice.**
- **No forest or desert.** One of the drafts had them. It was more like the view from the air, but the mountains were harder to see in it.
- **The shading is a relief drawn by hand for maps of this size.** It leaves out small hills and keeps the ranges clear, and it was fitted to Natural Earth's rivers, which the map draws too.
- **The heights are smoothed a little,** so the steps between colours run clean. A narrow canyon or a single peak can be lost in that: the colour is for a region, not for a crag's own height.
- **The same everywhere and at every zoom.** Nothing is made stronger where there is climbing. So a low crag away from the mountains stands on ground that looks flat here.
- **Canada, Mexico and the rest have the same colours and shading, only paler.** The owner asked for their terrain on 2026-12-26: the Rockies and the Sierra Madre don't stop at the border. They are paler because the map is of the lower 48, and have no borders, rivers or names. Of their lakes, only the largest show, and those that cross the border (`water.md`).

What it costs: zoomed in on Utah and Colorado most of the land is above 5,000 feet, so most of it is brown, and there the shading does the work.

## Sources

- **The relief:** [Manual Shaded Relief of Contiguous US](https://www.naturalearthdata.com/10m-manual-shaded-relief/manual-shaded-relief-of-contiguous-us/), 1:10m, by Tom Patterson, December 2015, published by Natural Earth. Its page says that he drew it in Photoshop with a stylus, with SRTM elevation data as the reference. It goes past the lower 48, over Canada as far as 56° N, Mexico, Central America and the Caribbean. North of that, which only a tablet held upright and other tall windows more than 900 px wide show, the shading is worked out from the heights, and one gives way to the other over 3 degrees. File: `US_MSR_10M`, dated 2015-12-30, which has no version number.
- **The heights:** [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), made by Mapzen and kept on Amazon's open data registry, zoom 7, about 1 km to a pixel here. At this zoom they are made from the U.S. Geological Survey's SRTM and GMTED2010, with NOAA's ETOPO1 for the sea. Around the lower 48 zoom 6 is used, and farther away zoom 5; those are from GMTED2010 and NOAA's ETOPO1, by the sources that each tile names when it is downloaded ([data sources](https://github.com/tilezen/joerd/blob/master/docs/data-sources.md)).
- **Other countries:** Natural Earth, [Admin 0 – Countries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/), 1:10m, the edition without the large lakes, file `ne_10m_admin_0_countries_lakes`.
- **Right to use them:** Natural Earth is in the public domain, and no credit is needed ([terms of use](https://www.naturalearthdata.com/about/terms-of-use/)). The page credits Natural Earth and Patterson anyway. The tiles ask for a credit to the U.S. Geological Survey and NOAA ([attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)), and the page gives it. The credits for Canada's and Mexico's own data don't apply: no tile used around the lower 48 names them as a source.
- **Symbols on a textured background:** Naeema AlHosani, [The Perceptual Interaction of Simple and Complex Point Symbol Shapes and Background Textures in Visual Search on Tourist Maps](https://kuscholarworks.ku.edu/entities/publication/68cc151b-1f4c-42e2-a247-8f1de4bb8784), dissertation, University of Kansas, 2009. Only the abstract was read.

The files were downloaded on 2026-12-26: Natural Earth's from its file host, `naciscdn.org`, because the links on its site gave an error that day, and the tiles from Amazon's. `scripts/basemap.py` has a checksum for each file, and one for all the tiles together, so a change is noticed.
