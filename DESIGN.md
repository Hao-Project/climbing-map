# Climbing map: design

A map of the important rock climbing areas in the lower 48 US states, made in two forms (an interactive web page and a printable poster) from two hand-edited data files: one for the areas, one for their ranking. The point of the code is that the map can be rebuilt and updated by editing data and running one command.

Status: design agreed, the area list and ranking drafted, and the data build working (`make data`). The map is being built in small steps (see "Build order" below); steps 1 and 2 (the base map, and the areas as markers with a legend) are done, and so are the "show top N" slider from step 5, built ahead of step 3 at the owner's request so the top lists can be seen on the map, step 3a, which spreads crowded markers apart, step 4, the labels, and step 3b, pan and zoom. On 2026-12-18 the owner agreed a redesign of how the map thins out as more areas show: type and marker size by tier, details only while few areas show, the list of areas and the lens (see Behaviour). On 2026-12-22 the owner agreed where an area's details go: its facts on hover, everything in a card in the side panel on click. On 2026-12-23 the owner asked for major cities on the map, few of them until it is zoomed in; how they look and the cutoffs are *default*. Decisions below were made with the owner on 2026-12-11, 2026-12-13, 2026-12-14, 2026-12-17, 2026-12-18 and 2026-12-22; anything marked *default* is a reasonable starting choice that can change without asking.

This file covers how the map is built. How its content is chosen (which areas are on the list, how they rank, what counts as one area, `known_for`, `pitches`, `features`, which rock comes first, and which cities are named) is in `methodology/`.

## Decisions

| Topic | Decision |
|---|---|
| Forms | Interactive web page **and** printable poster, both built from `data/areas.yaml` and `data/ranking.yaml` |
| Styles | Three themes, all built: **topo**, **clean minimal**, **vintage**. Web has a style switcher; poster takes `STYLE=` |
| How many areas | Each area has a tier and a rank, set in `data/ranking.yaml`. The top 20 are ranked one by one; the rest are in ranges (21–30, 31–40, ...) with no order inside a range. Web: a stepped "show top N" slider that stops at the end of each range, plus tier filter. Poster: `TOP=`, one of the same stops |
| Marker shape | Shape = climbing type: ▲ routes, ● bouldering, ▲ with a dot inside = famous for both |
| Marker colour | Colour = primary rock type (`rock[0]`), with a legend. The eight rock keys are shown as six colours (*default*, 2026-12-13, for the owner to confirm): quartzite shares metamorphic's colour (it is a metamorphic rock), and conglomerate shares the grey of `other`. On a map any two markers can sit side by side, so every pair of colours must stay apart; checked with the dataviz palette validator against the land colour, no set of seven or eight marker colours does for colour-blind readers (protan and deutan simulation), and six do. The grouping is display only: the data keeps all eight keys |
| Marker size | Size = tier: tier 1 largest, tier 3 about half its area (2026-12-18; scales on the width 1, 0.86 and 0.72, *default*). Shape and colour are taken, and size is the variable most readily read as more and less, so the lower tiers recede the way Airbnb's unlabelled "mini-pins" do beside its price pins. Within a tier both shapes have the same area (110 px² at a map 1,100 px wide), so a bouldering circle looks as big as a route triangle; at its first 72 px² the circle read as a smaller, lesser marker (2026-12-18) |
| On the map | Name, its type set by tier: tier 1 large and bold, tier 2 medium, tier 3 small and grey (2026-12-18). While 20 areas or fewer show, or the map is zoomed to 2× or more, also the climbing style (sport, trad, etc.) as a small line under it, and for an entry that merges neighbouring crags, those crags as a callout under the name ("Tennessee Wall · Foster Falls" under "Chattanooga"); otherwise the name alone (2026-12-18). Hovering shows the area's facts (see Behaviour). Every top-20 area has a label at every slider stop (2026-12-18) |
| Side panel (web) | The list of the areas on the map, by group of ranks, linked to their markers on hover (2026-12-18). Click an area, on the map or in the list, and a card at the top of the panel shows everything about it: name, state, tier and rank, included crags, rock, styles, pitches, features, season, known for, description, and a link to its OpenBeta page (2026-12-22) |
| Known for | An optional one-name field: the formation, wall or route most climbers would name first (Castleton Tower for Castle Valley). Shown on hover, in the side panel's card, the poster side list and the table page; not on the map's own labels, which already carry the name, style and `includes` callout |
| Features | Tags for what the climbing in an area is known for: cracks, slab, steep, edges, pockets, slopers, roofs, columns, knobs, towers, sea-cliffs, moderates, stiff, runout, slick, sharp, loose (2026-12-22; `sea-cliffs` and `runout` added 2026-12-23). `rock` can't say this: the same sandstone gives Indian Creek its cracks and the Red River Gorge its steep pockets. Shown on hover, in the side panel's card and on the table page, where the filter finds them; not on the markers, whose shape and colour are taken, nor on the poster's side list, which has little room |
| Major cities | A few on the whole map, up to 55 zoomed in (metro areas of a million people or more, *default*; `methodology/cities.md`), as a small open square and a light, cool grey name, part of the base map for orientation (2026-12-23). A square, because circles and triangles are areas and a grey dot ends a leader line. Areas always win: see Behaviour |
| Side list (poster) | Markers are numbered; a column beside the map lists each area with season, known for, and a one-line description |
| Renderer | One renderer for both: D3, drawing SVG. The poster is a print layout of the same code, exported to vector PDF (and PNG) with Playwright |
| Extent | Lower 48 only. Projection: Albers equal-area conic (`d3.geoAlbers`), *default* |
| Crowded markers | Left where they are, 17 pairs of the 100 markers overlap by their drawn shapes at both MacBook sizes, 2 of them in the top 20 (measured on 2026-12-18 with markers sized by tier and both shapes the same area; 22 measured the same way before). The shared renderer (`spread.js`) places markers in rank order: each stays on its true point if that is clear, or else moves to the nearest point clear of every marker ranked above it. So of two overlapping markers the higher-ranked one stays put, showing more areas never moves the ones already shown, and no two markers overlap at any slider stop. A marker moved off its own point gets a thin leader line back to it, ending in a dot. The same code runs on the web page and the poster. The web page also pans and zooms (step 3b): markers keep their size on screen, and at the end of each zoom they are spread again, and the labels placed again, for the new scale. If the Front Range cluster looks tangled, it gets a small inset map instead |
| Table page | `dist/ranked-areas.html`: the areas in ranked order as a table to read, sort and filter. A standalone page for now; it may become a "List" view in the map page or one page of a site (not decided). Open: a CSV export of the table, deferred by the owner on 2026-12-11 |
| Hosting | Private GitHub repo. The built web page is published as a private Claude artifact the owner can choose to share |
| Primary display | The web page on a MacBook Pro screen, in a browser window: the 14-inch screen or larger. Smaller screens, phones included, don't need to work (owner, 2026-12-18) |
| Size | Never hard-coded. The web layout fits whatever viewport it gets from the 14-inch MacBook size up; the poster export takes its size as a parameter |
| Poster default size | `macbook`: a screen-sized image of a 14-inch MacBook Pro display. Print sizes come later |

## Constraint that shapes the build

The artifact host runs pages under a strict content security policy: remote images, tile servers and `fetch` to other hosts are blocked. Scripts may load only from a few CDNs (cdnjs.cloudflare.com preferred, also cdn.jsdelivr.net/npm, unpkg.com).

So the web page **cannot use tiled base maps** (OpenStreetMap, OpenTopoMap, Stamen, etc.). Instead:

- Download public-domain geodata once, at build time, and ship it with the page as the artifact's own files.
- Draw the base map ourselves with D3: state outlines from TopoJSON; for the topo style, a shaded-relief raster clipped and projected to the lower 48, shipped as a PNG/WebP file.
- Ship D3 and topojson-client with the page as its own files, pinned to exact versions and checked against their npm checksums. (The first plan loaded them from cdnjs; the owner agreed on 2026-12-13 to ship them instead, so the web page and the poster use the same files, the page works offline, and the build container, which cannot reach cdnjs, can test it.)

This is also why the poster can share the renderer: nothing depends on a live map service.

Data sources:
- State outlines: `us-atlas` 3.0.1, `states-10m.json`: the US Census Bureau's 2017 cartographic state boundaries as TopoJSON, not projected. `make geo` keeps the 48 states and DC. Credited in the page's panel.
- Cities: a fixed list in `src/render/cities.js`, with populations from the US Census Bureau and points from Natural Earth, both public domain (`methodology/cities.md`). Natural Earth is credited in the page's panel.
- Relief (*default*, for the topo theme, not built yet): a hillshade computed from AWS Terrain Tiles (USGS 3DEP and SRTM in the US, public domain; the credit line in the Tilezen attribution guide is required), reprojected to Albers and cropped. Natural Earth shaded relief is the alternative, but its host is not reachable from the build container.

## Data: `data/areas.yaml` and `data/ranking.yaml`

Two files, both edited by hand, are the source of truth. `areas.yaml` says what each area is. `ranking.yaml` says how the areas are tiered and ranked. They are separate so that a change of opinion about the ranking never touches the facts about an area.

### `data/areas.yaml`

One entry per area, sorted by state, then name. No tier or rank here.

```yaml
- name: Bishop
  state: CA
  lat: 37.37
  lon: -118.40
  types: [boulder]                 # marker shape; [boulder, route] => combined icon
  rock: [granite, volcanic]        # first entry is the primary rock => marker colour
  styles: [bouldering]
  features: [sharp]                # every area: what it is known for, the most defining first; [] if it isn't known for any
  season: Oct–Apr
  description: Granite highballs in the Buttermilks and volcanic tuff boulders in the Happy and Sad canyons.
  known_for: The Buttermilks       # optional: the one part most climbers would name first
  source: https://openbeta.io/area/...   # where the coordinates come from; linked in the side panel's card

- name: Lake Tahoe
  includes: ["Lover's Leap", Donner Summit]   # optional: neighbouring crags merged into this entry
  types: [route, boulder]
  pitches: [single, multi]         # areas with routes only (so not Bishop): a set of single and multi
  ...
```

### `data/ranking.yaml`

A list of groups, in ranking order. Each group is a block of ranks in one tier, and lists its areas by the name they have in `areas.yaml`.

```yaml
- tier: 1                 # 1 iconic, 2 major, 3 regional
  ranks: 1-20
  ranked: true            # ranked one by one, in the order listed
  areas:
    - Yosemite Valley
    - Red River Gorge
    ...

- tier: 2
  ranks: 21-30            # a range: the areas share it, with no order inside
  areas:
    - American Fork Canyon
    - Grand Teton
    ...
```

To change the ranking, move a name. Moving an area between ranges means moving another one back, so each range still holds the number its `ranks` span.

### Rules the build checks

`make data` fails loudly, and writes nothing, on any of these:

- `lat`/`lon` inside the lower 48 bounding box; `state` one of the lower 48.
- `types` is a non-empty subset of `{boulder, route}`.
- `rock[0]` is one of the colour keys below.
- `includes`, where present, is a non-empty list of names.
- `pitches` is a non-empty set from `{single, multi}`. An area whose `types` include `route` must have it; a bouldering-only area must not. Order in `areas.yaml` doesn't matter; the build writes `single` before `multi`.
- `features` is on every area: any number of tags, none twice, from `{cracks, slab, steep, edges, pockets, slopers, roofs, columns, knobs, towers, sea-cliffs, moderates, stiff, runout, slick, sharp, loose}`, or an empty list. The build keeps their order.
- `known_for`, where present, is one name of at most 40 characters, not the area's own name and not one of its `includes`.
- `description` no longer than 160 characters, so it fits the poster side list.
- Every entry has a `source`, and no fields other than the ones above.
- `areas.yaml` is sorted by state, then name, and no name appears twice.
- Every area appears in `ranking.yaml` exactly once, and every name there is in `areas.yaml`.
- Groups run from rank 1 with no gaps or overlaps; each holds exactly as many areas as its `ranks` span.
- `tier` in `{1, 2, 3}` and never decreasing down the file (no tier-2 area ranked above a tier-1 area).

Rock colour keys (*default*; final colours are set per theme): `granite`, `sandstone`, `limestone`, `quartzite`, `volcanic`, `metamorphic`, `conglomerate`, `other`. Which rocks each key covers is in `methodology/rock.md`. The map draws them in six colour groups (see Marker colour above); `ROCK_GROUPS` in `src/render/symbols.js` sets the groups and each theme's `rock` sets their colours.

### Rules `make check` adds

`make check` runs `make data`, then checks that the notes in `methodology/` still match the data (`scripts/check_methodology.py`). It writes nothing; it lists every mismatch and fails:

- `ranking.md` has a section for each group in `ranking.yaml`, headed with its ranks ("Ranks 21–30: ...", "Tier 1: iconic (ranks 1–20)") and under the right "## Tier N" heading. Its table lists exactly that group's areas, and for a group ranked one by one, at the same ranks.
- `merge-or-split.md`: the "Merged entries" table has one row for each area with `includes`, listing the same crags; every name under "Kept separate on purpose" is in `areas.yaml`.
- `known-for.md`: "N of the M areas have one" matches the areas with a `known_for` and the total.
- `pitches.md`: in "Checked against a source: N of M", M is the number of areas with `pitches` and N is no more than M. Which areas were checked isn't recorded in the data, so N itself can't be checked.
- `features.md`: the same line, where M is the number of areas. Its table under "The tags" lists the tags the build allows, in the same order.

Prose in these files (the reasons given for a placement, a merge or a pick) isn't checked; that stays a job for review.

### Selecting the areas

The list holds 100 areas, so the slider has range from 10 to all of them.

- **Tier 1, iconic** (exactly 20, ranks 1–20): national destinations climbers travel across the country for. Yosemite Valley, Red River Gorge, Bishop, Hueco Tanks, Joshua Tree, Indian Creek, the Gunks, Red Rocks, Joe's Valley, ...
- **Tier 2, major** (30, ranks 21–50 in three ranges of ten): well known nationally, strong draw but less of a pilgrimage.
- **Tier 3, regional** (50, in two ranges of 25: 51–75 strong regional, 76–100): the best area in a region, mostly visited by people within driving distance.

Placing an area in a tier is fairly defensible; the exact order inside a tier is opinion. That is why only the top 20 have a rank of their own and the rest share a range. Claude drafts the list and the owner reviews and reorders it before any map code depends on it. `methodology/ranking.md` gives the reasons.

One dot per destination: neighbouring crags that climbers treat as one trip are merged into one entry, with the others listed in `includes`. `methodology/merge-or-split.md` has the rules and the decisions.

Coordinates: one point per area, at the main climbing (not the nearest town). Check each one against its `source` page; coordinates from memory can be miles off.

## Build

*Default* tooling: Python for data checks and the export step, a `Makefile` as the single entry point. The Makefile makes a project-local `.venv` from `requirements.txt` on first use, so only `python3` and `make` need to be installed.

```
make data                      # check areas.yaml and ranking.yaml; write build/ranked-areas.json and dist/ranked-areas.html
make check                     # make data, then check methodology/ matches the data
make geo                       # download and prepare geodata (once; cached in build/geo/)
make web                       # build dist/web/ (index.html + data + geo files)
make poster STYLE=vintage TOP=50 SIZE=macbook   # export dist/poster-vintage-top50-macbook.pdf and .png
make all                       # everything, all three styles
```

`make data`, `make check`, `make geo` and `make web` exist so far. A GitHub Actions workflow (`.github/workflows/check.yml`) runs `make check` on every pull request and on pushes to `main`.

`make geo` (`scripts/geo.py`, standard library only) downloads `us-atlas`, `d3` and `topojson-client` from the npm registry once, checks each against the checksum pinned in the script, and caches the downloads in `build/geo/cache/`. It writes `build/geo/lower48.json` (the 49 outlines, with arcs no outline uses dropped) and `build/lib/` (the two libraries and the three licences).

`make web` (`scripts/build_web.py`) runs `make geo` and `make data`, then builds `dist/web/` from `src/web/`, `src/render/` and `build/`. Data goes into the page as scripts (`data/geo.js` sets `window.GEO`, `data/areas.js` sets `window.AREAS` from `build/ranked-areas.json`) rather than JSON to fetch, so `dist/web/index.html` also works opened straight from disk.

`make data` writes two generated files:

- `build/ranked-areas.json`: every area with its tier and rank, in ranking order, plus the slider stops. This is the one file the map code reads. A rank is stored as `rank_min`, `rank_max` and a label ("7", "41–50"), so the map code never parses a range.
- `dist/ranked-areas.html`: the table page, a single self-contained file to open in a browser.

Updating the map = edit `data/areas.yaml` or `data/ranking.yaml`, run `make all`, republish the web page.

### Build order

The web page in the clean minimal theme comes first, in small steps, each checked in a browser before the next:

1. Base map: geodata, the shared renderer's base layers, the page layout fitted to the window. *Done.*
2. The areas at their coordinates: markers by type and rock, and the legend. *Done.* Markers scale with the map's width (60–130% of their size at a map 1,100 px wide), and higher ranks are drawn on top.
3. Crowded markers: (a) spread with leader lines, *done*; then, after step 4, (b) pan and zoom, *done*, and (c) a look at the Front Range. The owner moved labels ahead of 3b and 3c on 2026-12-14, so labels are placed on the spread markers from the start, zoom is built for markers and labels together, and the Front Range is judged with its labels showing.
4. Labels: name, style line, `includes` callout, hidden on collision and shown on hover. *Done.* Redesigned on 2026-12-18: type and marker size by tier, details only while few areas show, tethers so the top 20 always have a label, the list of areas (from step 5) and the lens (the first answer to 3c). Next: 3c, judged with the lens.
5. Controls: the stepped slider (*done*, built early, before step 3), the list of areas (*done*, 2026-12-18), the facts on hover and the card on click (*done*, 2026-12-22), tier checkboxes.
6. Check at the MacBook sizes, then publish as a private artifact.

Then the topo and vintage themes (with the relief layer), then the poster.

## Layout (*default*)

```
data/areas.yaml          source of truth: what each area is
data/ranking.yaml        source of truth: tiers and ranks
methodology/             how the content is chosen: ranking.md, merge-or-split.md, known-for.md, pitches.md, features.md, rock.md, cities.md
src/render/              shared D3 renderer: map.js (projection, layers, markers, leader lines, labels, hover, the lens), spread.js (moves crowded markers apart), labels.js (where each label goes), cities.js (the major cities, and which show), lens.js (where the lens puts its names), symbols.js (marker shapes, rock groups), facts.js (the words for an area's facts), themes.js
src/web/                 web page shell: index.html, style.css, app.js (legend, list of areas, details card, top-N slider, pan and zoom, the lens's pointer; later: switcher)
src/poster/              poster page shell: title, legend, numbered side list
src/table/               template for the table page
scripts/                 build_data.py (check and join the data), check_methodology.py (methodology/ in step), openbeta.py (coordinates), geo.py (fetch geodata and libraries), build_web.py (assemble dist/web/); later: export poster (Playwright)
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
- The map keeps its theme's own colours whatever the viewer's light or dark setting; the top bar and side panel follow that setting (*default*).
- "Show top N" slider, plus tier checkboxes. The slider is stepped: it stops at 10, at 20, and at the end of each range (30, 40, 50, 75, all), so a range is shown whole or not at all. The stops come from `build/ranked-areas.json`, not from the map code. It sits in the top bar, with the stops labelled under it and a count beside it ("20 of 100 areas"), and starts at all (*default*).
- Labels have a hierarchy by tier (agreed with the owner on 2026-12-18). The name is set large and bold for tier 1, medium for tier 2, and small and grey for tier 3 (themes.js; every ink keeps at least 4.5:1 on the land, tier 3's grey 5.0:1), so the iconic areas stand out and the regional ones recede: the type hierarchy of every atlas (Imhof, "Positioning Names on Maps", 1975). While 20 areas or fewer show, or the map is zoomed to 2× or more, a label also has its `includes` callout and style line under the name; otherwise it is the name alone. Both thresholds are constants in map.js.
- Labels thin out when markers collide. They are placed in rank order, so a higher rank always chooses first, each beside its own marker and on the map (labels.js). A label takes the first of these that works:
  1. a spot clear of every marker, leader line and label that also keeps other markers 10 px from its sides and 5 px from its top and bottom, so it reads as its own marker's label and no other's (*default*, 2026-12-18);
  2. a spot clear of them all, without that room;
  3. a spot that covers only markers and leader lines of areas ranked below it, never another label or an area of its own rank or above: the one that covers the fewest (agreed with the owner on 2026-12-17, issue #12). A covered marker is drawn in full under the label's halo: the fainter markers tried first read as glitches, and were dropped on 2026-12-18;
  4. for a top-20 area only, a spot up to 60 px from its marker, tied to it by a thin grey line (a *tether*), that covers no marker of its own rank or above and whose line crosses no marker, label or other line: the one that covers the fewest, then the nearest (2026-12-18). So every top-20 area has a label at every slider stop.

  The spots beside a marker are tried right, left, below and above, then raised, then slid sideways, with the full label and then the name alone. Within 1 and 2 the spot a label took last time comes first, so labels stay put when the slider or a zoom changes what is around them (Been, Daiches and Yap, "Dynamic map labeling", 2006). A label hides only when areas of its own rank or above leave it no room, never for a lower-ranked one.
- Major cities (2026-12-23). The whole map is busy, so it shows only a few, and more appear as the map is zoomed in, when a reader wants to know how far an area is from a city (agreed with the owner). By zoom, the cities that can show are those of metro areas of 4 million people or more, 2 million from 2×, and 1 million from 4× (*default*; `CITY_STEPS` in map.js). They take the room the markers and labels leave, largest first (cities.js): a city shows only if its square and its name are clear of every marker, leader line, label and tether, and it is at least 45 px from any larger city shown. They never move a marker and never hide a label. With the whole map in view a label gives way to a city only in a tie: within 1 and within 2 above, among the spots for the same size of label. From 2× labels keep off the squares of the cities that could show, though a label may be cut to its name for it; without that Denver was hidden up to 8× by the labels of the areas beside it. If keeping off a city would hide a label that shows without cities, at any zoom, the city nearest that label is no longer kept clear, and the labels are placed again; the same goes for a city that wouldn't show in the end (2026-12-24, after cities hid Shelf Road at 2× and Hueco Tanks on a phone). The cost falls on the cities: with all 100 areas at 2×, Denver doesn't show at 1512×860, nor Las Vegas at 1728×1000. Measured at 1512×860 / 1728×1000 with all 100 areas: 11 / 10 cities with the whole map in view, 32 / 32 at 2×, 55 / 55 at 4× and 8×. No label was lost to a city at 11 map sizes from 360 to 1368 px wide, at every slider stop and ten zooms from 1× to 8×; with the whole map in view at most 2 labels move at the desktop sizes, 4 on a phone. Denver, Las Vegas and Salt Lake City don't show on the whole map; all three do from 4×. Cities have no hover and can't be clicked.
- Hovering a marker rings it and shows the area's facts on a plate, in place of its label (2026-12-22): name and state; the `includes` callout; rock, styles and pitches on one line ("sandstone · sport, trad · single pitch"); its features ("Features: steep, pockets"); what it is known for; season; tier and rank ("Iconic · rank 9", "Regional · ranks 76–100"). A line with nothing to say is left out. The plate always fits in the part of the map on screen, also while the map is dragged, and doesn't show for a row of the list whose marker is off screen; its type is the same size for every tier, since it is there to be read. The description isn't on it: at about 120 characters (160 at most) it would take three or four lines, cover the markers around it, and flash up for every marker the pointer passes over.
- The list of areas, in the side panel above the legend (2026-12-18): the areas the slider shows, in one section per group of ranks in `ranking.yaml` (Iconic 1–20, Major 21–30, 31–40 and 41–50, Regional 51–75 and 76–100), the top 20 by rank and the areas of each range from west to east, since a range has no order of its own. Each section's heading stays at the top of the list while its rows scroll past, so the heading there always names the range of the rows under it. Hovering or focusing a row rings its marker and shows its facts. Hovering a marker marks its row and, once the pointer has rested on the marker for 150 ms, scrolls the row to the middle of the list if it is out of view; the wait keeps the list from jumping for every marker the pointer passes over. Every area has a name to find this way, labelled on the map or not, without a number to match against a key; the poster, which can't hover, keeps its numbered side list.
- The lens (2026-12-18, sizes *default*): in a crowded spot, the names of the markers within 30 px of the pointer are set out in two columns either side of it, each joined to its marker by a line, at most 14 of them (excentric labelling: Fekete and Plaisant, CHI 1999). It shows only where at least two markers are in reach and at least one of them has no label, follows the pointer, and hides while a button is down and during pan and zoom; while it shows, the hover label waits under it, so there an area's facts are a click away (or a hover on its row in the list). It is the first answer to the Front Range (3c); an inset map only if it isn't enough.
- Pan and zoom (d3.zoom): scroll or pinch to zoom, drag to pan, double-click to zoom in, and buttons in the map's bottom-right corner to zoom in, zoom out and reset (*default*). Zoom runs from 1 (the whole lower 48) to 8, and panning stops at the edges of the lower 48. Markers, leader lines and labels move with the map during a gesture but keep their size on screen; when the gesture ends, the markers are spread again and the labels placed again for the new scale. Panning alone never moves them against the map: the layout covers the whole map at that scale, so a label near the edge of the window can be cut off rather than moved. Resizing the window keeps the place at the centre of the view, at the same zoom.
- Clicking a marker, or a row of the list (or pressing Enter or Space on the row), selects the area (2026-12-22): a heavier ring stays on its marker, its row stays marked, and a card at the top of the side panel, in place of the hint, shows all its facts, its description and a link to its OpenBeta page. The link reads "See it on OpenBeta", not "Source": the page is where the coordinates come from, not the description. The card stays until another area is selected, × or Esc closes it, or the slider takes the area off the map; clicking or dragging the empty map leaves it open. The list shrinks to make room, and scrolls by as much, so its rows stay where they were under the pointer. Access notes in the card are to be added separately.
- Legend: the three shapes, the three marker sizes by tier, the rock colours and the city square, in two columns under the list of areas.

Primary display, MacBook Pro:
- Screens are 16:10 at 2× pixel density. Default "looks like" sizes: 1512×982 CSS px (14-inch) and 1728×1117 (16-inch). After browser chrome the page usually gets about 1512×860 to 1728×1000.
- At those sizes the whole page fits one screen with no scrolling: map on the left filling the height, side panel (~360 px) on the right, controls in a slim top bar.
- The lower 48 in Albers is about 1.6:1, which fits the space left of the panel well.
- Raster layers (the topo relief) are made at 2× so they stay sharp on Retina.
- Smaller screens, phones included, don't need to work (owner, 2026-12-18), so the map is checked only at the 14-inch size and up. The narrow-window rules already in `style.css` (map full width, panel below it) stay, but aren't checked or extended.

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
- Labels after the 2026-12-18 redesign (Behaviour). Measured at 1512×860 / 1728×1000 with the whole map in view: every top-20 area has a label at every slider stop (Black Canyon of the Gunnison by a tether at 20); with all 100 showing, 78 / 82 labels, up from 68 / 72 before the redesign, and at 50, 44 / 44 of 50, up from 37 / 39. Moving the slider from all to 75 moves 1 of the 59 / 61 labels shown at both; from 75 to 50, 2 of 44 at both sizes. Of the 21–30 areas, American Fork Canyon and Maple Canyon are still unlabelled in that view (both are in the list). Still open: the Front Range with the lens (3c), and how the markers under labels read in a browser.
