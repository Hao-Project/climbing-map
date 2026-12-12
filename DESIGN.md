# Climbing map: design

A map of the important rock climbing areas in the lower 48 US states, made in two forms (an interactive web page and a printable poster) from one hand-edited data file. The point of the code is that the map can be rebuilt and updated by editing data and running one command.

Status: design agreed and the area list drafted (`data/areas.yaml`); no map code yet. Decisions below were made with the owner on 2026-12-11; anything marked *default* is a reasonable starting choice that can change without asking.

## Decisions

| Topic | Decision |
|---|---|
| Forms | Interactive web page **and** printable poster, both built from `data/areas.yaml` |
| Styles | Three themes, all built: **topo**, **clean minimal**, **vintage**. Web has a style switcher; poster takes `STYLE=` |
| How many areas | Each area has a `tier` and a `rank`. The top 20 are ranked one by one; the rest are in ranges (21–30, 31–40, ...) with no order inside a range. Web: a stepped "show top N" slider that stops at the end of each range, plus tier filter. Poster: `TOP=`, one of the same stops |
| Marker shape | Shape = climbing type: ▲ routes, ● bouldering, ▲ with a dot inside = famous for both |
| Marker colour | Colour = primary rock type, with a legend |
| On the map | Name, plus climbing style (sport, trad, etc.) as a small label under it. An entry that merges neighbouring crags also shows them as a callout under the name ("Tennessee Wall · Foster Falls" under "Chattanooga") |
| Side panel (web) | Click an area: panel shows name, rock, styles, season, description |
| Side list (poster) | Markers are numbered; a column beside the map lists each area with season and a one-line description |
| Renderer | One renderer for both: D3, drawing SVG. The poster is a print layout of the same code, exported to vector PDF (and PNG) with Playwright |
| Extent | Lower 48 only. Projection: Albers equal-area conic (`d3.geoAlbers`), *default* |
| Hosting | Private GitHub repo. The built web page is published as a private Claude artifact the owner can choose to share |
| Primary display | The web page on a MacBook Pro screen, in a browser window. Optimise for this first; other sizes must work but come second |
| Size | Never hard-coded. The web layout fits whatever viewport it gets; the poster export takes its size as a parameter |
| Poster default size | `macbook`: a screen-sized image of a 14-inch MacBook Pro display. Print sizes come later |

## Constraint that shapes the build

The artifact host runs pages under a strict content security policy: remote images, tile servers and `fetch` to other hosts are blocked. Scripts may load only from a few CDNs (cdnjs.cloudflare.com preferred, also cdn.jsdelivr.net/npm, unpkg.com).

So the web page **cannot use tiled base maps** (OpenStreetMap, OpenTopoMap, Stamen, etc.). Instead:

- Download public-domain geodata once, at build time, and ship it with the page as the artifact's own files.
- Draw the base map ourselves with D3: state outlines from TopoJSON; for the topo style, a shaded-relief raster clipped and projected to the lower 48, shipped as a PNG/WebP file.
- Load D3 and topojson-client from cdnjs, pinned to exact versions.

This is also why the poster can share the renderer: nothing depends on a live map service.

Candidate data sources (*default*, check licences when adding):
- State outlines: `us-atlas` (US Census cartographic boundaries, packaged as TopoJSON) or Natural Earth admin-1.
- Relief: Natural Earth shaded relief or a USGS/SRTM-derived hillshade, reprojected to Albers and cropped.

## Data: `data/areas.yaml`

One entry per area. This file is the source of truth and is edited by hand.

```yaml
- name: Bishop
  state: CA
  lat: 37.37
  lon: -118.40
  types: [boulder]                 # marker shape; [boulder, route] => combined icon
  rock: [granite, volcanic]        # first entry is the primary rock => marker colour
  styles: [bouldering]
  season: Oct–Apr
  tier: 1                          # 1 iconic, 2 major, 3 regional
  rank: 3                          # 1 = most important; a single number for the top 20
  description: Granite highballs in the Buttermilks and volcanic tuff boulders in the Happy and Sad canyons.
  source: https://openbeta.io/area/...   # for checking coordinates; not shown

- name: Lake Tahoe
  includes: ["Lover's Leap", Donner Summit]   # optional: neighbouring crags merged into this entry
  ...
  tier: 2
  rank: 41-50                      # below the top 20, a range; no order inside it
```

Rules the build should check (fail loudly on any of these):
- `lat`/`lon` inside the lower 48 bounding box.
- `types` is a non-empty subset of `{boulder, route}`.
- `rock[0]` is one of the colour keys below.
- `tier` in `{1, 2, 3}`; ranks sorted by tier (no tier-2 area ranked above a tier-1 area).
- `rank` is a single number or a range `a-b`. Single ranks are unique and run from 1 with no gaps. Each range holds exactly as many areas as it spans, and the ranges follow on from the single ranks with no gaps or overlaps.
- `includes`, where present, is a non-empty list of names.
- `description` under ~160 characters, so it fits the poster side list.
- Every entry has a `source`.

Rock colour keys (*default*; final colours are set per theme): `granite`, `sandstone`, `limestone`, `quartzite`, `volcanic` (tuff, basalt, rhyolite), `metamorphic` (gneiss, schist), `conglomerate`, `other`.

### Selecting the areas

Target: roughly 90 to 100 areas (87 now), so the slider has range from 10 to all of them.

- **Tier 1, iconic** (exactly 20, ranks 1–20): national destinations climbers travel across the country for. Yosemite Valley, Red River Gorge, Bishop, Hueco Tanks, Joshua Tree, Indian Creek, the Gunks, Red Rocks, Joe's Valley, ...
- **Tier 2, major** (30, ranks 21–50 in three ranges of ten): well known nationally, strong draw but less of a pilgrimage.
- **Tier 3, regional** (the rest, in two ranges: 51–70 strong regional, 71 on): the best area in a region, mostly visited by people within driving distance.

Placing an area in a tier is fairly defensible; the exact order inside a tier is opinion. That is why only the top 20 have a rank of their own and the rest share a range. Claude drafts the list and the owner reviews and reorders it before any map code depends on it. `data/ranking-notes.md` gives the reasons.

One dot per destination: neighbouring crags that climbers treat as one trip are merged into one entry, with the others listed in `includes`. A merged entry keeps the famous crag's name when one dominates (City of Rocks, with Castle Rocks) and otherwise takes the region or town (Lake Tahoe, Chattanooga). Crags whose names stand on their own stay separate even when close (Bishop and Owens River Gorge).

Coordinates: one point per area, at the main climbing (not the nearest town). Check each one against its `source` page; coordinates from memory can be miles off.

## Build

*Default* tooling: Python managed with `uv` for data checks and the export step, a `Makefile` as the single entry point.

```
make data                      # validate areas.yaml, write build/areas.json
make geo                       # download and prepare geodata (once; cached in build/geo/)
make web                       # build dist/web/ (index.html + data + geo files)
make poster STYLE=vintage TOP=50 SIZE=macbook   # export dist/poster-vintage-top50-macbook.pdf and .png
make all                       # everything, all three styles
```

Updating the map = edit `data/areas.yaml`, run `make all`, republish the web page.

## Layout (*default*)

```
data/areas.yaml          source of truth
src/render/              shared D3 renderer (map, markers, themes)
src/web/                 web page shell: switcher, slider, side panel
src/poster/              poster page shell: title, legend, numbered side list
scripts/                 validate, fetch geodata, export poster (Playwright)
build/                   generated, gitignored
dist/                    outputs, gitignored
```

## Themes

Each theme is one object (colours, fonts, relief on/off, marker stroke) read by the shared renderer, so web and poster look the same.

- **Topo**: shaded relief, earthy greens and browns, thin state lines. Shows where the mountains are.
- **Clean minimal**: light grey land, no relief, strong marker colours, sans-serif labels.
- **Vintage**: paper-toned ground, muted inks, serif labels, a guidebook feel. Strongest as a poster.

## Behaviour

Web page:
- Style switcher (three themes). Remember the last choice in `localStorage`, guarded by try/catch.
- "Show top N" slider, plus tier checkboxes. The slider is stepped: it stops at 10, at 20, and at the end of each range (30, 40, 50, 70, all), so a range is shown whole or not at all. The stops are read from the data, not hard-coded.
- Labels thin out when markers collide; a hidden label still shows on hover. The `includes` callout is part of the label and hides with it.
- Click a marker: side panel (on a phone, a bottom sheet) with the details.
- Legend: the three shapes and the rock colours.

Primary display, MacBook Pro:
- Screens are 16:10 at 2× pixel density. Default "looks like" sizes: 1512×982 CSS px (14-inch) and 1728×1117 (16-inch). After browser chrome the page usually gets about 1512×860 to 1728×1000.
- At those sizes the whole page fits one screen with no scrolling: map on the left filling the height, side panel (~360 px) on the right, controls in a slim top bar.
- The lower 48 in Albers is about 1.6:1, which fits the space left of the panel well.
- Raster layers (the topo relief) are made at 2× so they stay sharp on Retina.
- Smaller windows and phones: the panel becomes a bottom sheet and the map takes the full width.

Poster:
- Size comes from `SIZE=`, either a preset name or explicit dimensions (`SIZE=1600x1000px`, `SIZE=24x36in`). Presets live in one config file, *default* `config/sizes.yaml`.
- Starting presets: `macbook` (3024×1964 px, a 14-inch MacBook Pro screen at full resolution; the default), `macbook16` (3456×2234 px), and print sizes `18x24in` and `24x36in` for later.
- Layout scales with the size: the map takes most of the area, the numbered list is a column on one side. Font sizes are set relative to the sheet, not in fixed pixels.
- Print sizes are not tuned yet; they need a pass once the screen version looks right.
- With more than ~50 areas the side list gets crowded: shorten descriptions or use two columns.

## Open questions

- Print poster size and orientation (deferred; screen display comes first).
- Poster marker numbers: with ranges they can't simply be ranks. Deferred by the owner.
- Whether rock colour stays readable in the vintage theme's muted palette (check once built).
- Label collision approach: simple greedy placement first; change only if it looks bad.
