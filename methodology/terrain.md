# Choosing the terrain

Which relief the map shows under the areas. How it is drawn is in `DESIGN.md`; its strength is `relief` in `src/render/themes.js`, and how the image is prepared is in `scripts/basemap.py`.

The owner asked on 2026-12-26 for terrain, so that the map shows why the climbing is where it is. The rest is *default*.

- **Relief only:** the shape of the land in grey light and shade. No height colours, forest or desert, since colour on this map means the kind of rock.
- **A relief drawn by hand for maps of this size.** It leaves out small hills and keeps the ranges clear, and it was fitted to Natural Earth's rivers, which the map draws too.
- **Pale:** 0.6 of full strength. Markers and names come first, and symbols are harder to find on a textured background (AlHosani, below).
- **The same everywhere and at every zoom.** Nothing is made stronger where there is climbing. So a low crag away from the mountains stands on ground that looks flat here.

## Sources

- **The relief:** [Manual Shaded Relief of Contiguous US](https://www.naturalearthdata.com/10m-manual-shaded-relief/manual-shaded-relief-of-contiguous-us/), 1:10m, by Tom Patterson, December 2015, published by Natural Earth. Its page says that he drew it in Photoshop with a stylus, with SRTM elevation data as the reference. File: `US_MSR_10M`, dated 2015-12-30, which has no version number.
- **Right to use it:** public domain, and no credit is needed ([terms of use](https://www.naturalearthdata.com/about/terms-of-use/)). The page credits Natural Earth and Patterson anyway.
- **Symbols on a textured background:** Naeema AlHosani, [The Perceptual Interaction of Simple and Complex Point Symbol Shapes and Background Textures in Visual Search on Tourist Maps](https://kuscholarworks.ku.edu/entities/publication/68cc151b-1f4c-42e2-a247-8f1de4bb8784), dissertation, University of Kansas, 2009. Only the abstract was read.

The files were downloaded on 2026-12-26 from Natural Earth's file host, `naciscdn.org`, because the links on its site gave an error that day. `scripts/basemap.py` has the checksum of each one, so a changed file is noticed.
