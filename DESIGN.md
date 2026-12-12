# Climbing map: design

A map of the important rock climbing areas in the lower 48 US states, made in two forms (an interactive web page and a printable poster) from one hand-edited data file. The point of the code is that the map can be rebuilt and updated by editing data and running one command.

Status: design agreed, nothing built yet. Decisions below were made with the owner on 2026-12-11; anything marked *default* is a reasonable starting choice that can change without asking.

## Decisions

| Topic | Decision |
|---|---|
| Forms | Interactive web page **and** printable poster, both built from `data/areas.yaml` |
| Styles | Three themes, all built: **topo**, **clean minimal**, **vintage**. Web has a style switcher; poster takes `STYLE=` |
| How many areas | Each area has a `tier` and a `rank`. Web: "show top N" slider plus tier filter. Poster: `TOP=` |
| Marker shape | Shape = climbing type: ▲ routes, ● bouldering, ▲ with a dot inside = famous for both |
| Marker colour | Colour = primary rock type, with a legend |
| On the map | Name, plus climbing style (sport, trad, etc.) as a small label under it |
| Side panel (web) | Click an area: panel shows name, rock, styles, season, description |
| Side list (poster) | Markers are numbered; a column beside the map lists each area with season and a one-line description |
| Renderer | One renderer for both: D3, drawing SVG. The poster is a print layout of the same code, exported to vector PDF (and PNG) with Playwright |
| Extent | Lower 48 only. Projection: Albers equal-area conic (`d3.geoAlbers`), *default* |
| Hosting | Private GitHub repo. The built web page is published as a private Claude artifact the owner can choose to share |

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
  types: [boulder, route]          # marker shape; both => combined icon
  rock: [granite, volcanic]        # first entry is the primary rock => marker colour
  styles: [bouldering, sport, trad]
  season: Oct–Apr
  tier: 1                          # 1 iconic, 2 major, 3 regional
  rank: 4                          # global order, 1 = most important; unique
  description: Granite highballs in the Buttermilks and volcanic tuff boulders in the Happy and Sad canyons.
  source: https://www.mountainproject.com/area/...   # for checking coordinates; not shown
```

Rules the build should check (fail loudly on any of these):
- `lat`/`lon` inside the lower 48 bounding box.
- `types` is a non-empty subset of `{boulder, route}`.
- `rock[0]` is one of the colour keys below.
- `tier` in `{1, 2, 3}`; `rank` unique; ranks sorted by tier (no tier-2 area ranked above a tier-1 area).
- `description` under ~160 characters, so it fits the poster side list.
- Every entry has a `source`.

Rock colour keys (*default*; final colours are set per theme): `granite`, `sandstone`, `limestone`, `quartzite`, `volcanic` (tuff, basalt, rhyolite), `metamorphic` (gneiss, schist), `conglomerate`, `other`.

### Selecting the areas

Target: about 100 areas, so the slider has range from ~10 to ~100.

- **Tier 1, iconic** (~20–25): national destinations climbers travel across the country for. Yosemite Valley, Red River Gorge, Bishop, Hueco Tanks, Joshua Tree, Indian Creek, the Gunks, Red Rocks, Joe's Valley, ...
- **Tier 2, major** (~30–40): well known nationally, strong draw but less of a pilgrimage.
- **Tier 3, regional** (~40): the best area in a region, mostly visited by people within driving distance.

Placing an area in a tier is fairly defensible; the exact `rank` inside a tier is opinion. Claude drafts the list and the owner reviews and reorders it before any map code depends on it.

Coordinates: one point per area, at the main climbing (not the nearest town). Check each one against its `source` page; coordinates from memory can be miles off.

## Build

*Default* tooling: Python managed with `uv` for data checks and the export step, a `Makefile` as the single entry point.

```
make data                      # validate areas.yaml, write build/areas.json
make geo                       # download and prepare geodata (once; cached in build/geo/)
make web                       # build dist/web/ (index.html + data + geo files)
make poster STYLE=vintage TOP=50   # export dist/poster-vintage-top50.pdf and .png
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
- "Show top N" slider, plus tier checkboxes. N counts by `rank`.
- Labels thin out when markers collide; a hidden label still shows on hover.
- Click a marker: side panel (on a phone, a bottom sheet) with the details.
- Legend: the three shapes and the rock colours.

Poster:
- *Default* size 24×36 in, landscape. Map takes most of the sheet; the numbered list is a column on one side.
- With more than ~50 areas the side list gets crowded: shorten descriptions or use two columns.

## Open questions

- Poster paper size and orientation.
- Whether rock colour stays readable in the vintage theme's muted palette (check once built).
- Label collision approach: simple greedy placement first; change only if it looks bad.
