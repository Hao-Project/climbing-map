# Climbing map: design

A map of the important rock climbing areas in the lower 48 US states, made in two forms (an interactive web page and a printable poster) from two hand-edited data files: one for the areas, one for their tiers. The point of the code is that the map can be rebuilt and updated by editing data and running one command.

Status: design agreed, the area list and tiers drafted, and the data build working (`make data`). The map is being built in small steps (see "Build order" below); steps 1 and 2 (the base map, and the areas as markers with a legend) are done, and so are the slider from step 5 that sets how many areas show, built ahead of step 3 at the owner's request, step 3a, which spreads crowded markers apart, step 4, the labels, and step 3b, pan and zoom. On 2026-12-18 the owner agreed a redesign of how the map thins out as more areas show: type and marker size by tier, details only while few areas show, the list of areas and the lens (see Behaviour). On 2026-12-22 the owner agreed where an area's details go: its facts on hover, everything in a card in the side panel on click. On 2026-12-23 the owner asked for major cities on the map, few of them until it is zoomed in; how they look and the cutoffs are *default*. The same day the owner asked to rethink how many areas the map shows, and left the calls to Claude: the list stays at 100, the map opens with the top 50 and brings up the rest on zooming in, no name covers a marker, and the lens and the leader lines are gone. What that changed is marked *area count* below; on 2026-12-24 the owner confirmed opening with 50 and a page that stays light in dark mode. On 2026-12-25 the owner replaced the ranks with three tiers, by how far people travel for an area, with no limit on the length of a tier or of the list and more regional areas in the East; the map then opened with the top two tiers. What that changed is marked *tiers* below, and where it differs from an earlier decision, it holds. On 2026-12-26 the owner asked for the map to open with the top tier alone (*opening*), and chose new names for the tiers: top destinations, worth a trip and local favorites, in place of worth a flight, worth a road trip and regional (*names*). The same day the owner used the page on a phone and asked for two fixes there; what they changed is marked *phones*. The owner also asked that day for terrain, water and, zoomed in, highways under the areas (*ground*), and for filters (*filters*). Last that day, the owner asked that a phone show the names of Yosemite Valley and the rest of the old top 10 (*first names*, `methodology/display.md`). That day the owner also chose a new look for the map in place of the grey one, out of ten drafts: the land coloured by height, as in a school atlas (*atlas*). Decisions below were made with the owner on 2026-12-11, 2026-12-13, 2026-12-14, 2026-12-17, 2026-12-18, 2026-12-22, 2026-12-24, 2026-12-25 and 2026-12-26; anything marked *default* is a reasonable starting choice that can change without asking.

This file covers how the map is built. How its content is chosen (what kind of climbing the map covers, which areas are on the list, which tier each is in and why, what counts as one area, `known_for`, `pitches`, `features`, `access_issue`, which rock comes first, and which cities are named) is in `methodology/`.

## Decisions

| Topic | Decision |
|---|---|
| Forms | Interactive web page **and** printable poster, both built from `data/areas.yaml` and `data/tiers.yaml` |
| Styles | Three themes, all built: **layered atlas** (*atlas*; it takes the place of topo, *default*), **clean minimal**, **vintage**. Web has a style switcher; poster takes `STYLE=` |
| How many areas | Each area is in one of three tiers, set in `data/tiers.yaml`: top destination, worth a trip, local favorite (*names*). Nothing is ranked inside a tier, and neither a tier nor the list has a limit (*tiers*; before, 100 areas ranked 1 to 100). There are 142 areas now: 29, 40 and 73. Web: a slider with three stops, one per tier (*default*). The map opens with the top tier, 29 areas (*opening*), and the other two join one at a time as the reader zooms in. See Behaviour, How many show. Poster: `TIERS=`, 1, 2 or 3 (*default*) |
| Marker shape | Shape = climbing type: ▲ routes, ● bouldering, ▲ with a dot inside = famous for both |
| Marker colour | Colour = primary rock type (`rock[0]`), with a legend. Kept when the tiers came in (owner, 2026-12-25). The eight rock keys are shown as six colours (*default*, 2026-12-13, for the owner to confirm): quartzite shares metamorphic's colour (it is a metamorphic rock), and conglomerate shares the grey of `other`. On a map any two markers can sit side by side, so every pair of colours must stay apart; checked with the dataviz palette validator against the land colour, no set of seven or eight marker colours does for colour-blind readers (protan and deutan simulation), and six do. The grouping is display only: the data keeps all eight keys. The layered atlas has six colours of its own, chosen for its land with the owner's leave to change them (*atlas*): each rock keeps its hue but volcanic, whose yellow was lost on tan and is near black there |
| Marker size | Size = tier: tier 1 largest, tier 3 about half its area (2026-12-18; scales on the width 1, 0.86 and 0.72, *default*). Shape and colour are taken, and size is the variable most readily read as more and less, so the lower tiers recede the way Airbnb's unlabelled "mini-pins" do beside its price pins. Within a tier both shapes have the same area (110 px² at a map 1,100 px wide), so a bouldering circle looks as big as a route triangle; at its first 72 px² the circle read as a smaller, lesser marker (2026-12-18) |
| On the map | A marker for every area the slider stands at, and its name beside it where there is clear room. A name never covers a marker or another name; the few with no room wait until the map is zoomed in (*area count*; before, with all 100 on the whole map at 1512×860, 22 markers had no name and 6 were under another area's). The name's type is set by tier: tier 1 large and bold, tier 2 medium, tier 3 small and grey (2026-12-18). Nothing is written under a name (owner, 2026-12-26). While few areas showed, or zoomed in close, it used to have its climbing styles there, but only where they fit: 8 of the 29 names at the opening view had none, which could look as if those areas had no style. The hover plate and the card give the styles. The crags an entry includes aren't on the map, neither under the name nor on hover: without a word to explain them, readers couldn't tell what the extra names were (owner, 2026-12-26). The card lists them as "Includes". Hovering shows the area's facts (see Behaviour). Top destinations get their names first, so every one of them has its name at every zoom while the slider follows it, on a laptop's screen. A phone has room for about 20 names, and ten areas come before the rest there (*first names*). If a reader puts all 142 areas on the whole map by hand, one of them waits until about 1.1× |
| Side panel (web) | The list of the areas on the map, by tier and kind of climbing, linked to their markers on hover (2026-12-18, *tiers*). Click an area, on the map or in the list, and a card at the top of the panel shows everything about it: name, state, tier and the kind it is counted under, included crags, rock, styles, pitches, features, season, known for, description, charts of its grades (2026-12-27), any access issue, and a link to its OpenBeta page (2026-12-22) |
| Known for | An optional one-name field: the formation, wall or route most climbers would name first (Castleton Tower for Castle Valley). Shown on hover, in the side panel's card, the poster side list and the table page; not on the map's own labels, which are the name alone |
| Features | Tags for what the climbing in an area is known for: cracks, slab, steep, edges, pockets, slopers, roofs, columns, knobs, towers, shore-cliffs, moderates, stiff, runout, slick, sharp, loose (2026-12-22; `shore-cliffs` and `runout` added 2026-12-23, the first as `sea-cliffs`, renamed 2026-12-30). `rock` can't say this: the same sandstone gives Indian Creek its cracks and the Red River Gorge its steep pockets. Shown on hover, in the side panel's card and on the table page, where the filter finds them, and in the map page's row of tags to filter by (*features row*); not on the markers, whose shape and colour are taken, nor on the poster's side list, which has little room |
| Grades | How hard the climbing is (owner, 2026-12-27; `methodology/grades.md`): the range at least 90% of the climbs are in, as one line on hover and on the table page ("Mostly 5.3–5.12"), and a chart for each kind of climbing in the side panel's card. Counted from OpenBeta by `make grades`. An area with fewer than 30 graded climbs of a kind shows nothing for it |
| Access issue | An optional note saying what is closed for now: the road in, or a main part of the climbing (owner, 2026-12-25; `methodology/access.md`). An area with one has an "Access issue" tag in the list, on hover, in the card and on the table page, where the filter finds it. The card and the table page give the note as well. The marker doesn't show it, since shape, colour and size are taken (*default*). The note has a field of its own, apart from the description, so it can go when the closure ends |
| Major cities | A few on the whole map, up to 55 zoomed in (metro areas of a million people or more, *default*; `methodology/cities.md`), as a small open square and a light, cool grey name, part of the base map for orientation (2026-12-23). A square, because circles and triangles are areas. Areas always win: see Behaviour |
| Side list (poster) | Markers are numbered; a column beside the map lists each area with season, known for, and a one-line description |
| Renderer | One renderer for both: D3, drawing SVG. The poster is a print layout of the same code, exported to vector PDF (and PNG) with Playwright |
| Extent | Lower 48 only. Projection: Albers equal-area conic (`d3.geoAlbers`), *default* |
| Crowded markers | Left where they are, 30 pairs of the 142 markers would overlap by their drawn shapes at the MacBook sizes, 15 of them among the top two tiers and 5 among the top destinations. The shared renderer (`spread.js`) places markers by tier, and within a tier in the order of `tiers.yaml`, which means nothing but has to be some order: each stays on its true point if that is clear, or else moves to the nearest point clear of every marker placed before it. If that point is round on the far side of one of them, more than 90° from its true direction, it goes to the nearest clear point within 60° of its true direction instead (*phones*): on a map 390 px wide or less, Yosemite Valley used to land east of Tuolumne Meadows. The ten areas of *first names* are placed before the rest at every width (owner, 2026-12-26), so it is Tuolumne Meadows that moves now. So of two overlapping markers the one in the higher tier stays put, showing another tier never moves the markers already shown, and no two markers overlap at any slider stop. Two triangles side by side may touch with their white rings, never with their colours (*area count*; each used to keep the whole circle around it clear, which moved markers further than needed). No marker moves far: on the whole map with the top two tiers, 15 move more than 3 px at 1512×860 and 17 at 1728×1000, the furthest (Tuolumne Meadows) 11 and 13 px, and from about 3.2× every one is on its true point. So the leader lines that tied a moved marker to its point are gone (*area count*). The same code runs on the web page and the poster. The web page also pans and zooms (step 3b): markers keep their size on screen, and at the end of each zoom everything is laid out again for the new scale. The Front Range, which was going to get an inset map if it looked tangled, doesn't need one: from about 2.8× every area on the map has its name, those included |
| Table page | `dist/areas.html`: the areas by tier and kind as a table to read, sort and filter. A standalone page for now; it may become a "List" view in the map page or one page of a site (not decided). Open: a CSV export of the table, deferred by the owner on 2026-12-11 |
| Hosting | Public GitHub repo, linked from the page's Feedback section (2026-12-30). The built web page (`dist/web/`) is hosted on Cloudflare Pages, unlisted: the page has `noindex`, `robots.txt` disallows everything and `_headers` sends `X-Robots-Tag: noindex` (all three come from `src/web/`). Anyone with the link can open it, so it is not private. Cloudflare settings: build command `make web`, output directory `dist/web`, Python 3.13 (owner, 2026-12-25) |
| Primary display | The web page on a MacBook Pro screen, in a browser window: the 14-inch screen or larger. Smaller screens come second (owner, 2026-12-18), but phones should work, upright and on their side (*phones*, 2026-12-26; see Behaviour) |
| Size | Never hard-coded. The web layout fits whatever viewport it gets from the 14-inch MacBook size up; the poster export takes its size as a parameter |
| Poster default size | `macbook`: a screen-sized image of a 14-inch MacBook Pro display. Print sizes come later |

## Constraint that shapes the build

The artifact host runs pages under a strict content security policy: remote images, tile servers and `fetch` to other hosts are blocked. Scripts may load only from a few CDNs (cdnjs.cloudflare.com preferred, also cdn.jsdelivr.net/npm, unpkg.com).

So the web page **cannot use tiled base maps** (OpenStreetMap, OpenTopoMap, Stamen, etc.). Instead:

- Download public-domain geodata once, at build time, and ship it with the page as the artifact's own files.
- Draw the base map ourselves with D3: state outlines from TopoJSON; for the land, a shaded-relief raster clipped and projected to the lower 48, shipped as a PNG/WebP file.
- Ship D3 and topojson-client with the page as its own files, pinned to exact versions and checked against their npm checksums. (The first plan loaded them from cdnjs; the owner agreed on 2026-12-13 to ship them instead, so the web page and the poster use the same files, the page works offline, and the build container, which cannot reach cdnjs, can test it.)

This is also why the poster can share the renderer: nothing depends on a live map service.

Data sources:
- State outlines: `us-atlas` 3.0.1, `states-10m.json`: the US Census Bureau's 2017 cartographic state boundaries as TopoJSON, not projected. `make geo` keeps the 48 states and DC. Credited in the page's panel.
- Cities: a fixed list in `src/render/cities.js`, with populations from the US Census Bureau and points from Natural Earth, both public domain (`methodology/cities.md`). Natural Earth is credited in the page's panel.
- Highways (*ground*): Natural Earth, 1:10m, public domain (`methodology/highways.md`), in `data/basemap/roads.json`.
- Lakes and rivers (*ground*): Natural Earth, 1:10m, public domain (`methodology/water.md`), each river made whole down to the sea, and simplified by `make basemap`, in `data/basemap/water.json`. Those of the lower 48 are cut to it; those of the countries around are objects of their own there.
- Terrain (*ground*, 2026-12-26): "Manual Shaded Relief of Contiguous US", drawn by hand by Tom Patterson in 2015 and published by Natural Earth, public domain (`methodology/terrain.md`). `make basemap` puts it into the map's projection, cuts it to the lower 48 and writes `data/basemap/relief.webp`. That file is committed, so the build needs neither the 12 MB original nor its host, which the build container can't reach. Natural Earth and Patterson are credited in the page's panel. (The first plan was a hillshade computed from AWS Terrain Tiles.)
- Heights (*atlas*, 2026-12-26): Mapzen's Terrain Tiles on AWS, which for the lower 48 are the U.S. Geological Survey's elevation data, credited in the page's panel. `make basemap` colours the land by them, lays Patterson's relief over it and writes `data/basemap/heights.webp`, with the colours in `heights.json` for the legend.
- Other countries (*atlas*, 2026-12-26): Natural Earth, 1:10m, public domain, as one SVG path in `data/basemap/neighbours.json`. Their land, at the owner's request the same day, is two images made the same way as the lower 48's: `neighbours-near.webp`, sharp, for what a window on a computer shows, and `neighbours-far.webp`, coarse, for the rest. The heights are from the same tiles, at lower zooms, where they are the U.S. Geological Survey's and NOAA's.

## Data: `data/areas.yaml` and `data/tiers.yaml`

Two files, both edited by hand, are the source of truth. `areas.yaml` says what each area is. `tiers.yaml` says which tier it is in, and which kind of climbing it is counted under. They are separate so that a change of opinion about an area's tier never touches the facts about it.

### `data/areas.yaml`

One entry per area, sorted by state, then name. No tier here.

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
  # access_issue: ...              # optional: what is closed for now; gives the area its "Access issue" tag
  source: https://openbeta.io/area/...   # where the coordinates come from; linked in the side panel's card

- name: Lake Tahoe
  includes: ["Lover's Leap", Donner Summit]   # optional: neighbouring crags merged into this entry
  types: [route, boulder]
  pitches: [single, multi]         # areas with routes only (so not Bishop): a set of single and multi
  multi_pitch: [trad, sport]       # areas with multi only: which of the two its multi-pitch routes are; for the filters, not shown
  ...
```

### `data/tiers.yaml`

A list of groups, one for each kind of climbing in each tier. Each group lists its areas by the name they have in `areas.yaml`.

```yaml
- tier: 1                 # 1 top destination, 2 worth a trip, 3 local favorite
  kind: multi-pitch trad  # what its areas are best known for
  areas:
    - Black Canyon of the Gunnison
    - Devils Tower
    ...

- tier: 1
  kind: single-pitch trad
  areas:
    - Indian Creek
    - Joshua Tree
...
```

To change an area's tier, move its name to another group. A group can hold any number of areas, so nothing else has to move. The areas of a group are listed by name, leaving out "The"; the order in the file doesn't matter, and the build sorts them.

### `data/grades.json` and `data/grade-pages.yaml`

`grades.json` has how many climbs of each grade every area has on OpenBeta, and the day they were counted. `make grades` writes it; don't edit it by hand. `grade-pages.yaml`, edited by hand, says which OpenBeta pages an area is counted from where its `source` isn't the right one, or not the only one (`methodology/grades.md`):

```yaml
Bishop:
  without: [Owens River Gorge]            # an area of its own, on Bishop's page; or a link, for a crag closed for good
City of Rocks:
  add:                                    # as well as `source`; `instead` is in place of it
    - https://openbeta.io/area/...   # Castle Rocks
Farley Ledges:
  none: true                              # count nothing
```

`make data` turns the counts into what the map shows, and adds it to each area in `build/areas.json`: `grades`, one entry for each chart (its kind, its number of climbs, the ends of the range and the number of climbs in each bar), and `grade_line`, the line for the hover plate and the table page.

### Rules the build checks

`make data` fails loudly, and writes nothing, on any of these:

- `lat`/`lon` inside the lower 48 bounding box; `state` one of the lower 48.
- `types` is a non-empty subset of `{boulder, route}`.
- `rock[0]` is one of the colour keys below.
- `includes`, where present, is a non-empty list of names.
- `pitches` is a non-empty set from `{single, multi}`. An area whose `types` include `route` must have it; a bouldering-only area must not. Order in `areas.yaml` doesn't matter; the build writes `single` before `multi`.
- `multi_pitch` is a non-empty set from `{trad, sport}`, each of them also in `styles`. An area with `multi` in its `pitches` must have it; any other must not.
- `features` is on every area: any number of tags, none twice, from `{cracks, slab, steep, edges, pockets, slopers, roofs, columns, knobs, towers, shore-cliffs, moderates, stiff, runout, slick, sharp, loose}`, or an empty list. The build keeps their order.
- `known_for`, where present, is one name of at most 40 characters, not the area's own name and not one of its `includes`.
- `access_issue`, where present, is a note of at most 120 characters.
- `season` is "Year-round", or one or more ranges of months or single months, like "Oct–Apr" or "Apr–Jun, Sep–Nov" (*filters*). The build works out the months in it and adds them to each area in `build/areas.json` as `months`, 1 to 12, for the month filter.
- `description` no longer than 160 characters, so it fits the poster side list.
- Every entry has a `source`, and no fields other than the ones above.
- `areas.yaml` is sorted by state, then name, and no name appears twice.
- Every area appears in `tiers.yaml` exactly once, and every name there is in `areas.yaml`.
- `tier` is 1, 2 or 3, and `kind` one of `multi-pitch trad`, `single-pitch trad`, `multi-pitch sport`, `single-pitch sport`, `bouldering`. Groups go by tier, then by kind in that order, and no pair of the two comes twice.
- An area's kind fits its own entry: `bouldering` needs `boulder` in its `types`; the others need that length in its `pitches`, and `sport`, or else `trad` or `toprope`, in its `styles`. The two multi-pitch kinds also need theirs in its `multi_pitch`.

- `grades.json` was counted from the pages each area has now, by its `source` and `grade-pages.yaml`, and has no other areas. If not, run `make grades`.
- `grade-pages.yaml` is sorted by name, names only areas in `areas.yaml`, and has no fields other than `add`, `instead`, `without` and `none`.

Rock colour keys (*default*; final colours are set per theme): `granite`, `sandstone`, `limestone`, `quartzite`, `volcanic`, `metamorphic`, `conglomerate`, `other`. Which rocks each key covers is in `methodology/rock.md`. The map draws them in six colour groups (see Marker colour above); `ROCK_GROUPS` in `src/render/symbols.js` sets the groups and each theme's `rock` sets their colours.

### Rules `make check` adds

`make check` runs `make data`, then checks that the notes in `methodology/` still match the data (`scripts/check_methodology.py`). It writes nothing; it lists every mismatch and fails:

- `tiers.md` has a section for each tier and each group in `tiers.yaml`, headed with its name and size ("## Top destinations (29)", "### Multi-pitch trad (14)"), and the first table in a group's section lists exactly that group's areas.
- `merge-or-split.md`: the "Merged entries" table has one row for each area with `includes`, listing the same crags; every name under "Kept separate on purpose" is in `areas.yaml`.
- `known-for.md`: "N of the M areas have one" matches the areas with a `known_for` and the total.
- `pitches.md`: in "Checked against a source: N of M", M is the number of areas with `pitches` and N is no more than M. Which areas were checked isn't recorded in the data, so N itself can't be checked. The table under "`multi_pitch`: trad, sport or both" has one row for each area with `sport` in its `multi_pitch`, and no others.
- `access.md`: the table under "Tagged now" has one row for each area with an `access_issue`, and no others. The sources and dates in it aren't checked.
- `grades.md`: the table under "The pages" has one row for each area in `data/grade-pages.yaml`, and no others.
- `display.md`: the table under "The top 10" has the names of `FIRST_NAMES` in `src/render/first.js`, in the same order, and each is a top destination.
- `features.md`: the same line, where M is the number of areas. Its table under "The tags" lists the tags the build allows, in the same order.

Prose in these files (the reasons given for a tier, a merge or a pick), and the counts and links in `tiers-sources.md`, aren't checked; that stays a job for review.

### Selecting the areas

Three tiers, by how far people travel for an area (owner, 2026-12-25):

- **Tier 1, top destinations** (29): reason enough to fly across the country. Yosemite Valley, Red River Gorge, Bishop, Hueco Tanks, Joshua Tree, Indian Creek, the Gunks, Red Rock, Joe's Valley, ...
- **Tier 2, worth a trip** (40): worth a long drive or a stop on a longer trip, but rarely the one reason for a flight.
- **Tier 3, local favorites** (73): among the best climbing around for the people who live near it. Each is compared with what else there is near it and not with the whole country, so the East can have as many as it needs.

An area gets a tier on its own evidence: lists and forum threads by climbers, visitor surveys, and who lives within a day's drive. `methodology/tiers.md` has the rules and the reason for each area, and `methodology/tiers-sources.md` every source and what was counted from it. The line for a top destination is a count. The line between worth a trip and local favorite is judgement, and so is which local favorites are on the list. Claude drafts, and the owner reviews.

One dot per destination: neighbouring crags that climbers treat as one trip are merged into one entry, with the others listed in `includes`. `methodology/merge-or-split.md` has the rules and the decisions.

Coordinates: one point per area, at the main climbing (not the nearest town). Take the point OpenBeta gives on the area's `source` page (Tishomingo, which has no page there, uses Mountain Project's); where a few outliers pull that more than 4 km off, use the median of the climbs on the page, and say so in a comment beside `lat`. Check each one against its `source` page; coordinates from memory can be miles off.

## Build

*Default* tooling: Python for data checks and the export step, a `Makefile` as the single entry point. The Makefile makes a project-local `.venv` from `requirements.txt` on first use, so only `python3` and `make` need to be installed.

```
make data                      # check areas.yaml and tiers.yaml; write build/areas.json and dist/areas.html
make check                     # make data, then check methodology/ matches the data
make geo                       # download and prepare geodata (once; cached in build/geo/)
make web                       # build dist/web/ (index.html + data + geo files)
make grades                    # only to count the climbs of each grade again, from OpenBeta: data/grades.json
make basemap                   # only to change what is drawn on the land: prepare data/basemap/ again
make poster STYLE=vintage TIERS=2 SIZE=macbook   # export dist/poster-vintage-tiers2-macbook.pdf and .png
make all                       # everything, all three styles
```

`make data`, `make check`, `make geo`, `make web`, `make grades` and `make basemap` exist so far. A GitHub Actions workflow (`.github/workflows/check.yml`) runs `make check` on every pull request and on pushes to `main`.

`make geo` (`scripts/geo.py`, standard library only) downloads `us-atlas`, `d3` and `topojson-client` from the npm registry once, checks each against the checksum pinned in the script, and caches the downloads in `build/geo/cache/`. It writes `build/geo/lower48.json` (the 49 outlines, with arcs no outline uses dropped) and `build/lib/` (the two libraries and the three licences).

`make web` (`scripts/build_web.py`) runs `make geo` and `make data`, then builds `dist/web/` from `src/web/`, `src/render/` and `build/`. Data goes into the page as scripts (`data/geo.js` sets `window.GEO`, `data/areas.js` sets `window.AREAS` from `build/areas.json`) rather than JSON to fetch, so `dist/web/index.html` also works opened straight from disk.

`make basemap` (`scripts/basemap.py`) downloads the Natural Earth files once, checks each against the checksum pinned in the script, and writes `data/basemap/`. It needs numpy and Pillow (`requirements-basemap.txt`), which nothing else does. It is run by hand and its output is committed, unlike everything else that is generated: the sources are fixed editions, and Cloudflare runs `make web` on every deploy.

`make grades` (`scripts/grades.py`) asks OpenBeta for every climb on the areas' pages, about a minute in all, and writes `data/grades.json`. Like `make basemap` it is run by hand and its output is committed, so that a build needs no answer from OpenBeta and a change in the grades is one to review. It stops if a climb would count for two areas, or if one area's page holds another's that isn't in its `without`.

`make data` writes two generated files:

- `build/areas.json`: the groups of `tiers.yaml`, and every area with its tier and kind, in the same order. This is the one file the map code reads.
- `dist/areas.html`: the table page, a single self-contained file to open in a browser.

Updating the map = edit `data/areas.yaml` or `data/tiers.yaml`, run `make all`, republish the web page.

### Build order

The web page in the clean minimal theme comes first, in small steps, each checked in a browser before the next:

1. Base map: geodata, the shared renderer's base layers, the page layout fitted to the window. *Done.*
2. The areas at their coordinates: markers by type and rock, and the legend. *Done.* Markers scale with the map's width (60–130% of their size at a map 1,100 px wide), and higher tiers are drawn on top.
3. Crowded markers: (a) spread apart, *done*; then, after step 4, (b) pan and zoom, *done*, and (c) a look at the Front Range, *done* with *area count* (2026-12-23): names wait for room there, and it needs nothing more. The owner moved labels ahead of 3b and 3c on 2026-12-14, so labels are placed on the spread markers from the start, zoom is built for markers and labels together, and the Front Range is judged with its labels showing.
4. Labels: names, facts on hover. *Done.* Redesigned twice: on 2026-12-18 (type and marker size by tier, details only while few areas show, the list of areas from step 5), and on 2026-12-23 with *area count* (names keep clear of markers and of each other, or wait; the number of areas follows the zoom).
5. Controls: the slider (*done*, built early, before step 3; by tier since *tiers*), the list of areas (*done*, 2026-12-18), the facts on hover and the card on click (*done*, 2026-12-22). The tier checkboxes planned here are dropped, since the slider now moves by tier (*tiers*, *default*).
6. Check at the MacBook sizes, then publish as a private artifact.

Then the layered atlas (done, 2026-12-26) and vintage themes, then the poster.

## Layout (*default*)

```
data/areas.yaml          source of truth: what each area is
data/tiers.yaml          source of truth: the tier of each area, and the kind of climbing it is counted under
data/grade-pages.yaml    which OpenBeta pages an area's grades are counted from, where `source` alone isn't right
data/grades.json         how many climbs of each grade an area has; generated by `make grades`, but committed
data/basemap/            what is drawn on the land; generated by `make basemap`, but committed
methodology/             how the content is chosen: scope.md, tiers.md, tiers-sources.md, merge-or-split.md, known-for.md, pitches.md, features.md, grades.md, access.md, rock.md, cities.md, terrain.md, water.md, highways.md, filters.md, display.md; trip-threads.yaml (forum threads counted for tiers.md)
src/render/              shared D3 renderer: map.js (projection, layers, markers, names, hover), spread.js (moves crowded markers apart), labels.js (where the names go, and which wait), first.js (the ten names that come first), cities.js (the major cities, and which show), roads.js (where the highways' numbers go), symbols.js (marker shapes, rock groups), facts.js (the words for an area's facts), themes.js
src/web/                 web page shell: index.html, style.css, app.js (legend, list of areas, details card, slider, how many show by zoom, pan and zoom; later: switcher)
src/poster/              poster page shell: title, legend, numbered side list
src/table/               template for the table page
scripts/                 build_data.py (check and join the data), check_methodology.py (methodology/ in step), trip_questions.py (count the threads in trip-threads.yaml), openbeta.py (coordinates), grades.py (count the climbs of each grade), geo.py (fetch geodata and libraries), basemap.py (prepare data/basemap/), build_web.py (assemble dist/web/); later: export poster (Playwright)
build/                   generated, gitignored
dist/                    outputs, gitignored
```

## Themes

Each theme is one object (colours, fonts, which image of the land, marker stroke) read by the shared renderer, so web and poster look the same. What the themes have in common, the sizes above all, is in `shared` in themes.js.

- **Layered atlas** (`atlas`, the page's theme): the land coloured by height, green lowlands to brown high country and white peaks, under the shaded relief, with a pale blue sea. Shows where the mountains are.
- **Clean minimal** (`minimal`): light grey land with a pale relief (*ground*), strong marker colours, sans-serif labels. The page's theme until *atlas*; it still draws as it did.
- **Vintage**: paper-toned ground, muted inks, serif labels, a guidebook feel. Strongest as a poster.

## Behaviour

Web page:
- Style switcher (three themes). Remember the last choice in `localStorage`, guarded by try/catch.
- The page is light whatever the viewer's light or dark setting (confirmed by the owner on 2026-12-24). The map always keeps its theme's own colours, and all three themes are light. The top bar and side panel used to follow the setting (until *area count*), which in dark mode put a black frame around a light map. Since *atlas* they are a pale tint of the map's paper.
- The slider sets which tiers show (*tiers*, *default*). It has three stops, "Top destinations", "+ worth a trip" and "+ local favorites" (*names*), each adding a tier to the one before, with a count beside it ("69 of 142 areas"). It sits in the top bar with the stops labelled under it, and starts at the first (*opening*). The stops are in app.js, and the counts come from the data. Before, it was "Show top N", with a stop at the end of each range of ranks (10, 20, 30, 40, 50, 75, all).
- Filters (*filters*, 2026-12-26, *default*; `methodology/filters.md` says why these): in the top bar, one month as a strip of twelve letters, and any of trad, sport, bouldering and multi-pitch. An area fits if it is in season that month and has every kind of climbing chosen. Multi-pitch narrows the kinds chosen with it: with sport, an area needs multi-pitch sport (owner, 2026-12-30). Bouldering with multi-pitch and no other kind fits nothing, and the line above the list says why.
  - Under the bar is a row of the 17 feature tags (*features row*; the owner chose it on 2026-12-30 from pictures of four: a menu in the bar, tags in the side panel, this row, and tags to click in the card). An area fits if it is known for at least one of the tags chosen. The tags carry no counts (owner, the same day). They come from the build (`features` in `build/areas.json`), in the order of the table in `methodology/features.md`, with a thin line before `moderates`, where the tags about the rock's shape end and those about what to expect begin (*default*).
  - Where the tags don't all fit, the row scrolls sideways, and "Scroll right to see all the tags →" stands at its right end until its last tag is in sight (owner). The words are a button that scrolls the row, and a mouse wheel turned over the row scrolls it too (*default*). All the tags fit from about 1,215 px wide.
  - The row takes 37 px from the map's height. At both MacBook sizes the same number of names is on the map as before, with each tier (checked on 2026-12-30). On a phone held upright the map keeps its size and starts 77 px lower. On a phone on its side the map gets shorter, and up to two names more wait until it is zoomed in, none of them among the first ten (five sizes, 667 to 932 px wide).
  - On a screen up to 360 px high and 560 to 1,500 px wide, such as a phone on its side under its browser's bars, the row is folded away behind a "Features" button (owner, 2026-12-30; the button and the 360 px are *default*). There the 37 px cost one of the first ten its name, mostly Bishop. The button is beside the title up to 790 px wide, and with the other filters from there, without the words "In season". The row opens over the map, which keeps its height; the button again, Esc, or a press on the map or the panel folds it away. The button is dark while tags are chosen.
  - The areas that don't fit turn into small grey dots at their true points, out of the list and out of reach of the pointer. They don't disappear, so the map still says that there is climbing there, in another month or of another kind. A dot takes no room from a marker or a name; a highway's number keeps clear of it.
  - The filters work on the areas that the slider shows, and leave the slider alone. A line above the list says what is chosen and how many fit ("January: 8 of these 29 areas fit", "Known for cracks or loose rock: ..."), with a link that moves the slider to the end when more areas fit than are shown ("Show all 39 that do").
  - An open card closes if its area doesn't fit. "Clear" clears the filters, and Reset does too.
  - Checked on 2026-12-26: all 208 combinations of a month and the four kinds against a separate count from the two YAML files. None is empty.
  - Checked in the same way on 2026-12-30: each tag alone, every pair of tags, and each tag with each month and with each kind. Some of those with a month or a kind are empty, and the line above the list says so.
  - Up to 1,500 px wide the filters go on a second line of the bar. From there to 1,600 px they share one line with the title and the slider, set closer together so the title isn't cut off. On a phone held upright, the months take a line of their own, wide enough for a finger. On a small phone on its side (up to 700 px wide) the filters keep to one line, without the words "In season", so the map keeps its height.
- How many show (*area count*, 2026-12-23; *tiers*). The map opens with the top tier alone, 29 areas (owner, 2026-12-26, *opening*; the top two tiers the day before, and the top 50 before that). The second tier joins from 1.5× and the third from 2.5× (`SHOW_BY_ZOOM` in app.js, *default*; on a phone less than 427 px wide the second waits until the map is 640 px wide, *first names*); the slider and the list follow. "+" doubles the zoom, so one press brings up the second tier and the next the third. With the third left at 2×, where it used to come in, one press would go from 29 areas to all 142. Moving the slider sets the tiers by hand, and it then holds at every zoom until Reset, which goes back to how the page opened, or until the slider is put back where the zoom would have it. Zooming out doesn't take away the area whose card is open.

  What opening with 29 costs is the East: 5 areas east of the Mississippi (the Gunks, New River Gorge, Red River Gorge, Stone Fort and Horse Pens 40) and none in the Midwest. What it gains is room: every name fits. From 1.5× all 69 of the top two tiers have their names, and from 2.5×, where the rest come in, all 142 but Stone Mountain, which gets its name from about 2.8× (measured at both window sizes, 2026-12-26, and again on 2026-12-30 with Acadia in the second tier).

  Until *opening* the map opened with more. Opening with about 50 came from looking at the page at 30, 40, 50, 75 and 100 on 2026-12-23, in both windows, zoomed out and in. At 30 and 40 the East was thin, with 4 and 7 areas east of the Mississippi and none in the Midwest. At 75 and 100 the third, smallest type came in, and about 10 and 16 markers had no name, most of them bunched in the Sierra, Utah and Colorado. The top two tiers are a few more than 50, still without the smallest type, and have 22 areas east of the Mississippi, two of them in the Midwest (Devil's Lake and Jackson Falls); 62 of the 69 have their names on the whole map, and all of them from about 1.45×. That is denser than maps that do this well: scaled to our map's width, Google Maps and Apple Maps name 18 and 22 places in the lower 48, and The Pudding's "A People Map of the US" 51.

  The list has no limit (*tiers*; it was held at 100 before), because the local favorites wait for zooming in.
- Labels have a hierarchy by tier (agreed with the owner on 2026-12-18). The name is set large and bold for tier 1, medium for tier 2, and small and grey for tier 3 (14, 12 and 11 px since *area count*, up from 12.5, 11 and 10; themes.js; every ink keeps at least 4.5:1 on the land, in the layered atlas on each of its eight colours, tier 3's 5.0:1 on the darkest; on a map less than 768 px wide tier 1 is 12.6, see *one size* in `methodology/display.md`), so the top destinations stand out and the local favorites recede: the type hierarchy of every atlas (Imhof, "Positioning Names on Maps", 1975). A label is the name alone (see "On the map" above).
- Where the names go (*area count*, 2026-12-23; labels.js). A name stands beside its marker, clear of every marker and of every other name, or it waits until the map is zoomed in. Over another area's marker, or level with one, it would be taken for that area's. With the top two tiers set by hand on the whole map seven have to wait at both window sizes: Moe's Valley, Virgin River Gorge, Owens River Gorge, Alabama Hills, Looking Glass Rock, Castle Valley and, since Acadia's name takes the room beside it, Cathedral and Whitehorse Ledges (back by about 1.3×). Hovering the marker shows the name.
  - Names are placed by tier, so the top destinations come first. Within a tier, which has no order, the name that fits best comes first.
  - Before any tier come ten names (*first names*, 2026-12-26; first.js, `methodology/display.md`), so that they are on the map on a phone too. On a map less than 768 px wide a name on two lines goes by its first line, which must be nearer to level with its own marker than with another one beside it (*first line* there; `misread` in labels.js). Neither they nor the other top destinations have a limit on what they may cost the names around them, but only the ten may stand where a name could be taken for another marker's, and none of the ten is moved there to let another name in (`first` in labels.js). That holds at every width; at both MacBook sizes every top destination still has its name. On a map less than 768 px wide the land also leaves room in the west for Yosemite Valley's name, measured in the font the device has (`westRoom` in map.js).
  - A name takes the best clear spot beside its marker: right, then left, then below and above, as level with the marker as it can be (Imhof again). To the side it may stand up to 4 px further off, to clear another marker. A spot is worse the closer it is to another marker that could be taken for its own. A name longer than 118 px goes on two lines where it can, and a shorter one of 12 letters or more may.
  - If no spot is clear, up to four names may move to let one in, and names trade places where that helps. A name that would push the others into poor spots is left out: `limits` in themes.js says how much it may cost them, less for a lower tier (*default*). The search for one name stops after 8,000 steps (`SEARCH_STEPS` in labels.js, *default*). Without that, a crowded name with no way in could hold up a phone-width map for two seconds or more (2026-12-26). Steps are counted, not time, so the same view still always looks the same.
  - Where everything goes depends on the tiers shown, the zoom and the window, and on nothing else. So the same view always looks the same, and selecting an area moves nothing (Been, Daiches and Yap, "Dynamic map labeling", 2006). A label used to keep the spot it had last time, and this paper was cited for it, but it asks for the opposite: the placement should not depend on how the reader got there.

  This replaces three things: the rule that a label may cover the markers of areas below it (agreed on 2026-12-17, issue #12); the tethers, which tied a top-20 name to its marker from further away (2026-12-18); and the lens, which set out the names of the markers around the pointer (2026-12-18). More areas had their names without them, counted when the ranks were still in place: 48 of the top 50 on the whole map, where it had been 44, and 84 of all 100, where it had been 78 and 82.

  Tried and dropped: leaving out the marker as well when its name had no room. "Show top 50", as the slider was then, showed 43, opening a card could take a neighbour off the map, and areas came and went while zooming in.
- Terrain (*ground*). The owner asked on 2026-12-26 for terrain, water and highways on the map: it is to be a climber's *Travel Atlas*, and flat grey land doesn't show why the climbing is where it is. The clean minimal theme had no relief before; it was kept for the topo theme.
  - The land is coloured by height (*atlas*). The relief was grey at first, and pale: the marker colours had been chosen on grey land, and green and brown would compete with them. The owner asked the same day for colour in place of the grey, and chose this out of ten drafts (`methodology/terrain.md`). What answers the old objection is that the marker colours were chosen again for this land: each is at least 16 (ΔE in OKLab, ×100) from all eight of its colours, and every pair passes the same check for colour-blind readers as before (worst ΔE 9.8, target 8).
  - It is one image, colours and shading together, made by `make basemap`; to change a colour, change `HEIGHTS` in basemap.py and run it again. The legend reads the colours from the same place.
  - On the darkest slopes the inks fall below 4.5:1 (tier 2's on 1% of the land, tier 3's on 5%, the cities' on 6%; tier 1's nowhere), and the names' halo keeps them readable. Symbols are harder to find on a textured background (AlHosani, dissertation, University of Kansas, 2009; read in abstract only), so the slopes turn at most 0.42 of the way to the shadow's brown.
  - Canada, Mexico and the rest are drawn too, without borders or names (*atlas*). Before, they were the colour of the sea, which with a blue sea made an island of the lower 48. Their land has its heights and relief as well (asked for by the owner on 2026-12-26), at 0.55 of full strength over a plain colour (`neighbours` in themes.js, *default*): at full strength the lower 48 were lost in the continent, at 0.35 the mountains over the border were hard to see. They reach far enough for a window of any shape. The sea is paler along the coast.
  - Natural Earth and the outline of the states draw the border a little apart, so a strip of the neighbours' plain colour lies under both along the border alone (`border` in neighbours.json), as wide on the ground at every zoom. A line around all of their outline did this at first; it put a pale edge on their coasts, hid narrow water such as the St. Lawrence, and left gaps zoomed in.
  - The rim along the coast follows it to within 0.6 px on screen, worked out again for each zoom (`RIM_STRAY` in map.js). With that and the strip, a frame of zooming takes about 95 ms of drawing in Chromium without a graphics card, at 1440×900, where it took 290 (32 before *atlas*; 2026-12-27). Not measured on a phone.
  - The state lines are thin, and darker than the land. They were white, and got lost among the lit slopes in the West.
  - The new look moved nothing: every marker, name, city and highway number is where it was (compared at seven views, zoomed out and in, on a laptop's screen and a phone's), and zooming still runs at 60 frames a second.
  - The image is 4,096 px wide, 2× up to about 1.8× zoom on a 14-inch screen. One of 6,144 px looked no sharper at 4×.
- Lakes and rivers (*ground*, *default*; `methodology/water.md`): pale blue, greyer than limestone's marker, under everything but the land and the state lines, and without names. The state lines were over the water until 2026-12-26: a river that is one, as the Ohio and much of the Mississippi are, lost its blue there and looked broken off. The largest show on the whole map, and more from 1.5× and 3× (`WATER_STEPS` in map.js). They never move a marker or a name. Those of Canada, Mexico and the rest (asked for by the owner on 2026-12-26) are at 0.55 of full strength, as their land is (`neighbours` in themes.js), and run on under the lower 48, so that no river has a gap at the border. They made the page about 260 KB larger, and zooming still runs at 60 frames a second.
- Highways (*ground*; `methodology/highways.md`): none on the whole map, interstates from 1.5×, and US highways in the West from 3× (`ROAD_STEPS` in map.js, *default*). Thin red-brown lines (tan in clean minimal) under the markers, with the number on a small shield (roads.js). A shield takes the room that markers, names and cities leave, so it never moves or hides one: every marker, name and city is where it was before the terrain, water and highways came in (compared at four zooms at 1512×860). They aren't in the legend, since the shields say what they are.
  - Zooming still runs at 60 frames a second, and laying the map out again after it takes up to about 70 ms (Chrome on the owner's MacBook).
- Major cities (2026-12-23). The whole map is busy, so it shows only a few, and more appear as the map is zoomed in, when a reader wants to know how far an area is from a city (agreed with the owner). By zoom, the cities that can show are those of metro areas of 4 million people or more, 2 million from 1.5×, and 1 million from 3× (*default*; `CITY_STEPS` in map.js; 2× and 4× before *area count*, too late for a reader who zooms in on the West to find its cities). They take the room the markers and names leave, largest first (cities.js): a city shows only if its square and its name are clear of every marker and name, and it is at least 45 px from any larger city shown. They never move a marker and never cost an area its name: every name is placed as if there were no cities, and only then does a name on top of a city move off it, if it has a spot nearly as good (*area count*; it does what the rule of 2026-12-24 did, more simply). Measured at both window sizes: 13 cities on the whole map, 28 at 1.5×, 32 or 33 at 2×, 52 or 53 at 3×, and all 55 at 4×. In the West, Los Angeles, San Francisco, Seattle and Phoenix always show (*opening*), Portland and Denver from 1.5×, Las Vegas and Sacramento from 1.6×, and Salt Lake City, a metro area of 1.3 million, from 3×. A city can go out again where a name needs its spot: Denver somewhere between 2.9× and 3.6×, Charlotte briefly around 1.9× at 1728×1000. Cities have no hover and can't be clicked.
- Hovering a marker, or its name (*area count*), rings the marker and shows the area's facts on a plate, in place of its label (2026-12-22): name and state; "Access issue", if it has one; rock, styles and pitches on one line ("sandstone · sport, trad · single pitch"); its grades ("Mostly 5.3–5.12", 2026-12-27; on two lines on a narrow map if there are three ranges, since on one the plate had no room beside the marker on a small phone, 2026-12-30); its features ("Features: steep, pockets"); what it is known for; season; its tier, with the kind of climbing it is counted under ("Top destination for multi-pitch trad", "Local favorite for bouldering"; *names*). A line with nothing to say is left out. The ring follows the marker's shape (*area count*; a circle ran into the names beside it). The pointer counts as on a marker up to 6 px from its edge, on the nearest one if there are two, so a small marker is as easy to hit as a large one (*area count*). The plate opens on the side where it covers the fewest markers, always fits in the part of the map on screen, also while the map is dragged, and doesn't show for a row of the list whose marker is off screen; its type is the same size for every tier, since it is there to be read. The description isn't on it: at about 120 characters (160 at most) it would take three or four lines, cover the markers around it, and flash up for every marker the pointer passes over. A finger can't hover, so on a touch screen a tap does both: it shows the plate, until the next tap on the map or until the card is closed, and opens the card (*phones*).
- The list of areas, in the side panel above the legend (2026-12-18): the areas on the map, in one section per group in `tiers.yaml` (*tiers*, *default*), each from west to east, since a group has no order of its own; its heading says so ("Top destinations for multi-pitch trad, west to east"; *names*). Each section's heading stays at the top of the list while its rows scroll past, so the heading there always names the group of the rows under it. Hovering or focusing a row rings its marker and shows its facts. Hovering a marker marks its row and, once the pointer has rested on the marker for 150 ms, scrolls the row to the middle of the list if it is out of view; the wait keeps the list from jumping for every marker the pointer passes over. The list has a soft shade along its bottom edge while there are more rows, because macOS hides the scrollbar and in a 14-inch window the list once ended right after a section, as if there were no more. The poster, which can't hover, keeps its numbered side list.
- Pan and zoom (d3.zoom): scroll or pinch to zoom, drag to pan, double-click to zoom in, and buttons in the map's bottom-right corner to zoom in, zoom out and reset (*default*). Zoom runs from 1 (the whole lower 48) to 4 (*area count*; 8 before): by then every marker is on its true point with its name beside it, and closer in there is only empty land. In a small window it goes on until the map is 4,000 px wide. "+" zooms in on the area whose card is open, or else on the middle of the areas on screen: the middle of the map is Kansas, with nothing to see. From there it may move by up to a name's width, if that gets more areas on screen with their names whole, the higher tiers first; without it, one press cut Yosemite Valley's name at the left edge at both window sizes (*area count*). Panning stops at the edges of the lower 48. Markers and names move with the map during a gesture but keep their size on screen; when the gesture ends, the map is laid out again for the new scale, and the areas that come in, and the names that change places, fade in. Panning alone never moves them against the map: the layout covers the whole map at that scale, so a name near the edge of the window can be cut off rather than moved, and it leaves the screen with its marker. Resizing the window keeps the place at the centre of the view, at the same zoom.
- Clicking a marker or its name, or a row of the list (or pressing Enter or Space on the row), selects the area (2026-12-22): a heavier ring stays on its marker, its row stays marked, and a card at the top of the side panel, in place of the hint, shows all its facts, its description and a link to its OpenBeta page. If the area is off screen, the map pans to it (*area count*). The link reads "See it on OpenBeta", not "Source": the page is where the coordinates come from, not the description. The card stays until another area is selected, × or Esc closes it, or the reader moves the slider to a stop that leaves the area out; clicking or dragging the empty map leaves it open. The list shrinks to make room, and scrolls by as much, so its rows stay where they were under the pointer. An access issue comes first in the card, above the facts: the tag, then the note. The charts of its grades come last, above the link (2026-12-27): one for each kind of climbing, with a heading that names it and gives the number of climbs and the range, and six bars, each with its number of climbs above it. The tallest bar of every chart is the same height (owner, 2026-12-28). The card is then too tall for the panel in some windows, and the panel scrolls (*default*). With one chart it fits a 14-inch window at all but 2 of 94 areas. With two (38 areas) the panel scrolls there by up to 113 px, which at 23 of them hides some of the colours of the land by height; with three (six areas), by up to 178 px, which hides the end of the legend above them too. In a 16-inch window the whole legend always shows. In a lower window, a card that would push the list out of sight scrolls by itself instead, so the row clicked always shows (2026-12-30).
- Feedback (owner, 2026-12-30). "Feedback", at the bottom of the side panel, says to use "Report a mistake" for a mistake in an area's details, and gives an email address, a link to open an issue and a link to the repo for anything else.
  - "Report a mistake" is in every card, on the line with the link to OpenBeta: on a line of its own it made the panel scroll in a 14-inch window at 29 more areas. To make room, "Grades: OpenBeta" and the month they were counted, the same for every area, went from that line to the credits (*default*).
  - It opens a window over the page, not the reader's email app, which many don't use (owner). The window asks what is wrong, how they know and, if they want a reply, their email. What was typed stays if the window is closed by accident and opened again for the same area.
  - A static page can't send email, so Web3Forms does (*default*): the page posts the report to it, and it emails the report to the map's address. The window says so, since the report goes through another company. `FORM_KEY` in app.js says which inbox; it isn't a secret, but anyone can use it to send mail there. If a report can't be sent, the window says so and gives the address; if it was closed while sending, it opens again to do so. While a report is being sent its text can't be changed, and the window stays on its area. On the artifact host, which blocks requests to other hosts, that would be every time.
  - The address is put together in app.js, so that it isn't whole in the page or the repo for spammers' programs to collect.
- Legend: the three shapes, the three marker sizes by tier, the rock colours and the city square, in two columns under the list of areas. Under them, across the panel, the colours of the land with the feet each starts at (*atlas*, *default*; on two lines on a small phone on its side), since colour now stands for two things: rock on the markers, height on the land.

Primary display, MacBook Pro:
- Screens are 16:10 at 2× pixel density. Default "looks like" sizes: 1512×982 CSS px (14-inch) and 1728×1117 (16-inch). After browser chrome the page usually gets about 1512×860 to 1728×1000.
- At those sizes the whole page fits one screen with no scrolling, except the side panel while some cards with charts are open (2026-12-27): map on the left filling the height, side panel (~360 px) on the right, controls in a slim top bar. In a lower window the side panel scrolls as a whole, so the legend and the credits can still be reached; opening a card scrolls it back to the top. The credits are folded into one line, "Credits", at the bottom of the panel, which opens when clicked and scrolls them into view (owner, 2026-12-28). "Feedback" is folded the same way beside it, so it takes no height until it is opened (2026-12-30).
- The lower 48 in Albers is about 1.6:1, which fits the space left of the panel well.
- Raster layers (the relief) are made at 2× so they stay sharp on Retina.
- The design is judged at the 14-inch size and up (owner, 2026-12-18).

Phones (*phones*, 2026-12-26; checked in Chromium's phone emulation, 360 to 915 px wide):
- The zoom buttons are in a row along the bottom of the map, where they cover no area's name (*first names*).
- Upright, the map takes the full width and the panel goes below it, so the card opens under the map.
- On its side (up to 500 px high, *default*), the panel stays beside the map, narrower, and scrolls as a whole. With the panel below, the map was taller than the screen and the card opened out of sight, so a tap seemed to do nothing.

Poster:
- Size comes from `SIZE=`, either a preset name or explicit dimensions (`SIZE=1600x1000px`, `SIZE=24x36in`). Presets live in one config file, *default* `config/sizes.yaml`.
- Starting presets: `macbook` (3024×1964 px, a 14-inch MacBook Pro screen at full resolution; the default), `macbook16` (3456×2234 px), and print sizes `18x24in` and `24x36in` for later.
- Layout scales with the size: the map takes most of the area, the numbered list is a column on one side. Font sizes are set relative to the sheet, not in fixed pixels.
- Print sizes are not tuned yet; they need a pass once the screen version looks right.
- With more than ~50 areas the side list gets crowded: shorten descriptions or use two columns.

## Open questions

- Print poster size and orientation (deferred; screen display comes first).
- Poster marker numbers: the areas have no ranks, so the numbers need an order of their own. Deferred by the owner.
- Whether rock colour stays readable in the vintage theme's muted palette (check once built).
- A name can go away again while zooming in, when the ones around it change places; its marker stays. While the slider follows the zoom it no longer happens (*opening*; checked every 0.05× from 1× to 4×). With the top two tiers set by hand on the whole map it happens to Alabama Hills below about 1.15×, Moe's Valley around 1.15× and Mount Blue Sky around 1.3× at both window sizes. With all 142 set by hand it happens to many more, below about 1.9×.
