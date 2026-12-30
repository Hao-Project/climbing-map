// Shared renderer: draws the map into an <svg>. The web page uses it now; the poster will use the
// same code, so nothing here may depend on the web page's controls or layout.
//
//   const map = ClimbMap.createMap(svgElement, { geo, basemap, theme, onHover, onSelect });
//   map.setAreas(areas, others); // the areas to show: entries of build/areas.json's `areas`; `others`, if
//                                // given, are only small grey dots
//   map.render(width, height);   // fit the lower 48 to this size and draw; call again on resize
//   map.setTheme(theme);
//   map.setTransform(t);         // pan and zoom: t is { k, x, y }, like a d3.zoom transform
//   map.relayout();              // place the markers and names again, for t's scale
//   map.highlight(name);         // ring an area's marker and show its facts; null to clear
//   map.select(name);            // ring an area's marker, heavier, until another is selected; null to clear
//
// `geo` is build/geo/lower48.json (TopoJSON with one object, `states`). `basemap` is what is drawn on the
// land, from data/basemap/ (scripts/basemap.py): { ground, heights, neighbours, water, roads }. `ground` is
// { images, x0, y0, x1, y1 }: the images of the land, by name (the theme says which), and their corners, in units
// of the projection's scale from its translate point. `heights` is the colours of the one coloured by height, for
// a legend. `neighbours` is the countries around the lower 48, { path, border, borderWidth, step, grounds }: an SVG path in
// steps of that many of the same units, their border with the lower 48 as another, and how wide to draw it, and the images
// of their land, each { image, x0, y0, x1, y1 }, the coarsest first. Then the lakes and rivers (TopoJSON, each with a `rank`,
// 0 for the largest; those around the lower 48 in `lakesAbroad` and `riversAbroad`), and the highways
// (TopoJSON, each with its `kind`, "interstate" or "us", and its `number`). Needs d3, topojson-client, symbols.js, facts.js, spread.js,
// labels.js, first.js, cities.js and roads.js. `onHover(name)`, if given, is called with
// an area's name when the pointer comes to its marker or its name (or a finger taps it), and with null
// when it leaves;
// `onSelect(name)` when either is clicked. The map doesn't select the area by itself: the caller does,
// with `select`.
//
// Every area it is given has its marker on the map. Markers are sized by tier, tier 1 largest (themes.js,
// marker.tierScale), and so is the names' type. Two markers that would overlap are moved apart
// (spread.js): the one in the higher tier keeps its true point, and the other goes to the nearest free one.
// An area's name is beside its marker wherever there is room for it (labels.js): on the whole map a few
// markers in crowded spots have none, and zoomed in all of them do. A long name goes on two lines. Ten areas
// (first.js) get their names before the rest, so that those are there on a phone too.
// Hovering a marker or a name rings the marker and shows the area's facts on a plate, inside the part
// of the map on screen. A finger can't hover, so a tap does the same, until the next tap on the map.
//
// Major cities (cities.js) are drawn under the areas, for orientation, in the room the areas leave.
// They never move a marker or cost an area its name. With the whole map in view only the largest cities
// show; zoomed in, smaller ones do too.
//
// Highways show only zoomed in (ROAD_STEPS), the interstates first, with their numbers on small shields in
// the room that the areas and the cities leave (roads.js).
//
// Pan and zoom (used by the web page; the poster stays at t = identity): the base map is scaled by
// t.k and moved by (t.x, t.y). Markers and names move with it but keep their size on screen.
// setTransform only moves things, so it can run on every frame of a gesture; relayout works out the
// layout again, for the new scale, and is meant for the end of a gesture. It does nothing if the
// scale hasn't changed since the last layout, so panning never moves a marker against the map.
// The layout covers the whole map at that scale, not just the part on screen, so where a marker goes
// doesn't depend on where the map is panned to.
(function () {
  const BASE_WIDTH = 1100;   // map width (px) at which markers are drawn at the theme's size
  const REACH = 6;           // px: how near a marker's edge the pointer has to be to be on it
  // Room is kept in the west, so that Yosemite Valley's name fits beside its marker, over the ocean, on a narrow
  // map (westRoom). The other side of the marker is full of the Sierra's other markers. On wider maps the coast
  // is far enough in already.
  const WEST_NAME = "Yosemite Valley";
  const WEST_SHARE = 0.067;   // how far in from the land's west edge its marker is, of the land's width
  // The least that markers and type scale down to, on a map much narrower than BASE_WIDTH.
  const LEAST_MARKER = 0.6;
  const LEAST_TYPE = 0.85;
  // The cities, by zoom: the smallest metro area whose city may show, and how much an area's name gives up
  // to keep off one (labels.js, `avoid`). A few on the whole map, where the areas have little room to
  // give; more closer in, where they have, and a reader wants to know what an area is near.
  const CITY_STEPS = [
    { zoom: 3, metro: 1e6, cost: 2 }, { zoom: 1.5, metro: 2e6, cost: 2 }, { zoom: 0, metro: 4e6, cost: 0.6 },
  ];

  // How far the rim along the coast may stray from it, in px on screen at the scale last laid out. Its strokes are
  // wide, and slow to draw along every point of the coast.
  const RIM_STRAY = 0.6;

  // The water, by zoom: the lowest of Natural Earth's ranks that shows (methodology/water.md).
  const WATER_STEPS = [
    { zoom: 3, lakes: 8, rivers: 11 }, { zoom: 1.5, lakes: 7, rivers: 8 }, { zoom: 0, lakes: 5, rivers: 6 },
  ];

  // The highways, by zoom: the kinds that show (methodology/highways.md).
  const ROAD_STEPS = [{ zoom: 3, kinds: ["interstate", "us"] }, { zoom: 1.5, kinds: ["interstate"] }, { zoom: 0, kinds: [] }];

  // The points of a line that it needs to stay within `stray` of its course (Douglas and Peucker).
  function thinned(points, stray) {
    const keep = new Set([0, points.length - 1]);
    const todo = [[0, points.length - 1]];
    while (todo.length) {
      const [a, b] = todo.pop();
      const [x, y] = points[a];
      const dx = points[b][0] - x;
      const dy = points[b][1] - y;
      const length = Math.hypot(dx, dy);
      let far = 0;
      let at = -1;
      for (let i = a + 1; i < b; i += 1) {
        const px = points[i][0] - x;
        const py = points[i][1] - y;
        const away = length > 1e-9 ? Math.abs(dx * py - dy * px) / length : Math.hypot(px, py);
        if (away > far) { far = away; at = i; }
      }
      if (far > stray) { keep.add(at); todo.push([a, at], [at, b]); }
    }
    return points.filter((_, i) => keep.has(i));
  }

  const isFirst = (a) => ClimbMap.FIRST_NAMES.includes(a.name);

  let maps = 0;   // maps made on this page, for an id of each one's own

  function createMap(svgNode, { geo, basemap, theme, onHover = () => {}, onSelect = () => {} }) {
    const svg = d3.select(svgNode);
    const land = topojson.merge(geo, geo.objects.states.geometries);
    const borders = topojson.mesh(geo, geo.objects.states, (a, b) => a !== b);

    // Albers equal-area conic with d3's lower-48 defaults: standard parallels 29.5° and 45.5° N,
    // central meridian 96° W. Only the scale and translation change with the size.
    const projection = d3.geoAlbers();
    const path = d3.geoPath(projection);
    let size = null;
    let areas = [];
    let others = [];                   // the areas that are only dots (setAreas)
    let view = { k: 1, x: 0, y: 0 };   // the current pan and zoom
    let coast = [];                    // the outline's rings, projected (render), for the rim
    let layout = null;                 // the map as last laid out: { k, kt, shown }, at scale k (draw)

    svg.selectAll("*").remove();
    const bg = svg.append("rect").attr("class", "background");
    const base = svg.append("g").attr("class", "base");
    // Around the lower 48, for a theme whose sea has a colour of its own: a paler rim along the coast, then the
    // other countries over it, so that the rim is only in the water. The Great Lakes are water here too.
    const rimPaths = base.append("g").attr("class", "rim").attr("fill", "none").selectAll("path").data([26, 15, 7]).join("path");   // px, widest first
    // Their land is cut off at their coast, and paler than the lower 48's: the plain colour under it shows through.
    const clipId = `climbmap-land-${++maps}`;
    const around = base.append("g").attr("class", "neighbours");
    // Under their land and the lower 48's: it closes the gap that is left where two sources draw one border.
    const seamPath = around.append("path").attr("class", "seam").attr("fill", "none").attr("d", basemap.neighbours.border)
      .attr("stroke-width", basemap.neighbours.borderWidth);
    const neighbourPath = around.append("path").attr("d", basemap.neighbours.path);
    around.append("clipPath").attr("id", `${clipId}-around`).append("path").attr("d", basemap.neighbours.path);
    const neighbourPaths = around.selectAll("path");
    const neighbourGround = around.append("g").attr("clip-path", `url(#${clipId}-around)`);
    const neighbourImages = neighbourGround.selectAll("image").data(basemap.neighbours.grounds).join("image")
      .attr("preserveAspectRatio", "none").attr("href", (d) => d.image);
    // Their lakes and rivers run on under the lower 48, so that none breaks off at the border.
    const waterAround = around.append("g").attr("class", "water");
    const landPath = base.append("path").attr("class", "land");
    // What lies on the land, cut off at its coast and borders.
    const clipPath = base.append("clipPath").attr("id", clipId).append("path");
    const ground = base.append("g").attr("class", "ground").attr("clip-path", `url(#${clipId})`);
    const groundImage = ground.append("image").attr("class", "ground-image").attr("preserveAspectRatio", "none");
    // The state lines go under the water: over it, a river that is one (the Ohio, much of the Mississippi) lost its
    // blue there and looked broken off.
    const borderPath = ground.append("path").attr("class", "borders").attr("fill", "none");
    // One path for each rank of river and of lake, so a rank can come in with the zoom.
    const waterRanks = (kind, object) => d3.groups(topojson.feature(basemap.water, basemap.water.objects[object]).features, (f) => f.properties.rank)
      .map(([rank, features]) => ({ kind, rank, shape: { type: "FeatureCollection", features } }));
    const drawWater = (g, rivers, lakes) => g.selectAll("path")
      .data([...waterRanks("rivers", rivers), ...waterRanks("lakes", lakes)])
      .join("path").attr("class", (d) => `${d.kind} new`).attr("stroke-linecap", "round").nodes();
    const waterPaths = d3.selectAll([
      ...drawWater(waterAround, "riversAbroad", "lakesAbroad"),
      ...drawWater(ground.append("g").attr("class", "water"), "rivers", "lakes"),
    ]);
    // The highways: one path for each kind, US highways first so the interstates cross over them.
    const routes = topojson.feature(basemap.roads, basemap.roads.objects.roads).features
      .map((f) => ({ ...f.properties, geometry: f.geometry }))
      .sort((a, b) => (a.kind === "us") - (b.kind === "us") || parseInt(a.number, 10) - parseInt(b.number, 10));
    const roadPaths = ground.append("g").attr("class", "roads").selectAll("path").data(["us", "interstate"])
      .join("path").attr("class", (kind) => `${kind} new`).attr("fill", "none").attr("stroke-linecap", "round");
    const coastPath = base.append("path").attr("class", "coast").attr("fill", "none");
    // Line widths stay the same at any scale, including when the web page zooms. Not the seam's: the gap grows with the map.
    base.selectAll("path").attr("vector-effect", "non-scaling-stroke").attr("stroke-linejoin", "round");
    seamPath.attr("vector-effect", null);
    const shieldLayer = svg.append("g").attr("class", "shields").attr("pointer-events", "none");
    const dotLayer = svg.append("g").attr("class", "dots").attr("pointer-events", "none");
    const cityLayer = svg.append("g").attr("class", "cities").attr("pointer-events", "none");
    const markerLayer = svg.append("g").attr("class", "markers");
    const selectLayer = svg.append("g").attr("class", "selected").attr("pointer-events", "none");
    const labelLayer = svg.append("g").attr("class", "labels").attr("pointer-events", "none");
    const hoverLayer = svg.append("g").attr("class", "hover-label").attr("pointer-events", "none");
    let shieldScale = null;      // the scale the shields were last put at (place)
    let hovered = null;          // the area highlighted: its entry in layout.shown
    let hoverPlate = null;       // the plate drawn for it, with its measured size (placeHover)
    let selected = null;         // the name of the area selected
    const ruler = document.createElement("canvas").getContext("2d");   // measures text

    function setTheme(t) {
      theme = t;
      bg.attr("fill", t.background);
      landPath.attr("fill", t.land);
      groundImage.attr("href", basemap.ground.images[t.ground.image]).attr("opacity", t.ground.opacity);
      rimPaths.attr("display", t.rim ? null : "none").attr("stroke", t.rim).attr("stroke-width", (width) => width).attr("stroke-opacity", 0.38);
      around.attr("display", t.neighbours ? null : "none");
      if (t.neighbours) {
        neighbourPath.attr("fill", t.neighbours.land);
        seamPath.attr("stroke", t.neighbours.land);
        neighbourGround.attr("opacity", t.neighbours.ground);
        waterAround.attr("opacity", t.neighbours.water);
      }
      const w = t.water;
      waterPaths.attr("fill", (d) => (d.kind === "lakes" ? w.lake : "none")).attr("stroke", (d) => (d.kind === "lakes" ? w.shore : w.river))
        .attr("stroke-width", (d) => (d.kind === "lakes" ? w.shoreWidth : w.riverWidth(d.rank)));
      roadPaths.attr("stroke", (kind) => t.road[kind].line).attr("stroke-width", (kind) => t.road[kind].width);
      borderPath.attr("stroke", t.border).attr("stroke-width", t.borderWidth);
      coastPath.attr("stroke", t.coast).attr("stroke-width", t.coastWidth);
      draw();
    }

    // By tier: the order they are given room in. The sort is stable, so the areas of a tier keep the
    // data's order.
    function setAreas(list, rest = []) {
      areas = list.slice().sort((a, b) => a.tier - b.tier);
      others = rest;
      draw();
    }

    // Lay the map out for the current scale, and draw it: the markers (spread.js), the areas' names around
    // them (labels.js), then the cities in the room left (cities.js). Positions here are layout
    // coordinates: the projection's, times the zoom scale zk, with no panning. `k` is the markers' size,
    // which follows the map's fitted width, not the zoom, and `kt` the type's, which changes less.
    function draw() {
      if (!size) return;
      const zk = view.k;
      const t = theme.label;
      const [[x0], [x1]] = path.bounds(land);
      const k = Math.max(LEAST_MARKER, Math.min(1.3, (x1 - x0) / BASE_WIDTH));
      const kt = Math.max(LEAST_TYPE, Math.min(1.15, k));
      const bounds = { width: size[0] * zk, height: size[1] * zk };
      const at = ({ lon, lat }) => { const p = projection([lon, lat]); return p && [p[0] * zk, p[1] * zk]; };

      // The areas whose names come first (first.js) get room before the rest, for their markers and their names.
      const shown = [...areas.filter(isFirst), ...areas.filter((a) => !isFirst(a))].map((a) => {
        const kind = ClimbMap.kindOf(a.types);
        return { a, kind, scale: k * (theme.marker.tierScale[a.tier] || 1), p: at(a) };
      }).filter((d) => d.p);
      const points = ClimbMap.spread(shown.map((d) => ({ x: d.p[0], y: d.p[1], r: ClimbMap.symbolSpace(d.kind, theme, d.scale) })), bounds);
      shown.forEach((d, i) => {
        const [x, y] = d.q = points[i];
        d.r = ClimbMap.symbolRadius(d.kind, theme, d.scale);
        d.box = ClimbMap.symbolBox(d.kind, theme, d.scale);
        d.mark = { x0: x - d.box.left, y0: y - d.box.up, x1: x + d.box.right, y1: y + d.box.down };
      });
      const marks = shown.map((d) => d.mark);

      rimPaths.attr("d", coast.map((ring) => `M${thinned(ring, RIM_STRAY / zk).map((p) => p.map((v) => v.toFixed(2))).join("L")}Z`).join(""));
      const wet = WATER_STEPS.find((c) => zk >= c.zoom - 1e-6);
      waterPaths.attr("display", (d) => (d.rank <= wet[d.kind] ? null : "none"));
      const { kinds } = ROAD_STEPS.find((c) => zk >= c.zoom - 1e-6);
      roadPaths.attr("display", (kind) => (kinds.includes(kind) ? null : "none"));

      const step = CITY_STEPS.find((c) => zk >= c.zoom - 1e-6);
      const citySize = theme.city.nameSize * kt;
      const cities = ClimbMap.CITIES.filter((city) => city.metro >= step.metro).map((city) => {
        const [x, y] = at(city);
        return { city, x, y, w: textWidth(city.name, citySize, theme.city.nameWeight) + t.haloWidth, h: citySize * 1.2 };
      });
      const cityOpts = {
        half: (theme.city.size * k + theme.city.strokeWidth) / 2,   // half the side of a square, its outline included
        gap: theme.city.gap, pad: theme.city.pad, apart: theme.city.apart * k,
      };

      for (const d of shown) d.forms = nameForms(d.a, kt);
      // The names that come first are placed as a tier of their own, above the others.
      const names = ClimbMap.placeNames(shown.map(({ a, q, box, forms }) => ({
        x: q[0], y: q[1], box, tier: isFirst(a) ? 0 : a.tier, first: isFirst(a), named: a.tier === 1,
        limit: isFirst(a) ? Infinity : t.limits[a.tier],
        sizes: forms,
      })), {
        ...bounds, gap: t.gap, pad: t.pad, assoc: t.assoc * kt, narrow: isNarrow(),
        avoid: ClimbMap.openCities(cities, marks, cityOpts).map((box) => ({ ...box, cost: step.cost })),
      });
      shown.forEach((d, i) => { d.on = names[i]; });   // null for a name with no room

      // The dots are at their true points, under the cities, markers and names, and take no room from them. Only
      // the highways' numbers keep clear of them.
      const dots = others.map((a) => ({ a, p: at(a) })).filter((d) => d.p);
      const dotSize = (theme.marker.otherRadius + 0.4) * k;   // its light edge included
      const dotBoxes = dots.map(({ p: [x, y] }) => ({ x0: x - dotSize, y0: y - dotSize, x1: x + dotSize, y1: y + dotSize }));
      dotLayer.selectAll("circle").data(dots, (d) => d.a.name)
        .join((enter) => enter.append("circle").attr("class", "new"))
        .attr("r", (theme.marker.otherRadius * k).toFixed(2)).attr("fill", theme.marker.other)
        .attr("stroke", theme.marker.stroke).attr("stroke-width", (0.8 * k).toFixed(2));

      const over = hovered && hovered.a.name;
      highlight(null);
      layout = { k: zk, kt, shown };
      drawMarkers(shown);
      drawNames(shown.filter((d) => d.on), kt);
      const labels = shown.flatMap((d) => (d.on ? [d.on.label] : []));
      const citySpots = ClimbMap.placeCities(cities, [...marks, ...labels], { ...bounds, ...cityOpts });
      drawCities(cities, citySpots, k, citySize);
      const cityBoxes = cities.flatMap(({ x, y, w, h }, i) => (citySpots[i] ? [
        { x0: x - cityOpts.half, y0: y - cityOpts.half, x1: x + cityOpts.half, y1: y + cityOpts.half },
        { x0: citySpots[i].x, y0: citySpots[i].y, x1: citySpots[i].x + w, y1: citySpots[i].y + h },
      ] : []));
      drawShields(kinds, [...marks, ...labels, ...cityBoxes, ...dotBoxes], bounds, zk, kt);
      drawSelected();
      place();
      highlight(over);
    }

    // The markers. One that wasn't there before has the class "new", for the web page to fade in.
    function drawMarkers(shown) {
      // The lowest tier is drawn first, so the higher ones stay on top.
      markerLayer.selectAll("g.marker")
        .data(shown.slice().reverse(), (d) => d.a.name)
        .join((enter) => enter.append("g").attr("class", "marker new"))
        .each(function (d) { symbol(d3.select(this), d); })
        .order();
    }

    // The names, each where labels.js put it. A name that has changed its place beside its marker, or its
    // lines, is a new one here: it fades in at its new place.
    function drawNames(named, kt) {
      const place = ({ a, q, forms, on: { spot, size: form } }) =>
        [a.name, form, spot.align, Math.round((2 * (spot.y - q[1])) / forms[form].lineH)].join();
      labelLayer.selectAll("g.label")
        .data(named, place)
        .join((enter) => enter.append("g").attr("class", "label new"))
        .each(function (d) {
          d.node = this;
          const g = d3.select(this);
          const { spot, size: form, label } = d.on;
          const lines = d.forms[form].lines.map((text) => ({ text, kind: "name" }));
          const heights = writeLabel(g, lines, kt, tierType(d.a), d.forms[form].lineH);
          moveLabel(g, heights, spot, label.x1 - label.x0);
        });
    }

    const xy = (pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
    // A name is laid out next to its marker's spot at the layout's scale; this moves it to where that
    // marker is on screen now.
    const shift = (d) => `translate(${xy([d.sq[0] - d.q[0], d.sq[1] - d.q[1]])})`;
    const onScreen = ({ sq: [x, y] }) => x >= 0 && x <= size[0] && y >= 0 && y <= size[1];

    // Put the markers and names on screen for the current view. They were laid out at scale layout.k,
    // and the map is now view.k / layout.k times that size: each marker's spot scales with the map, and
    // each name moves with its marker, and leaves the screen with it.
    function place() {
      if (!layout) return;
      const s = view.k / layout.k;
      const at = (pt) => [pt[0] * s + view.x, pt[1] * s + view.y];
      for (const d of layout.shown) d.sq = at(d.q);
      markerLayer.selectAll("g.marker").attr("transform", (d) => `translate(${xy(d.sq)})`);
      selectLayer.selectAll("g.ringed").attr("transform", (d) => `translate(${xy(d.sq)})`);
      dotLayer.selectAll("circle").attr("transform", (d) => `translate(${xy(at(d.p))})`);
      cityLayer.selectAll("g.city").attr("transform", (d) => `translate(${xy(at([d.x, d.y]))})`);
      // There can be hundreds of shields: a pan moves them as one, and only a zoom each by itself.
      shieldLayer.attr("transform", `translate(${xy([view.x, view.y])})`);
      if (shieldScale !== s) {
        shieldLayer.selectAll("g.shield").attr("transform", (d) => `translate(${xy([d.x * s, d.y * s])})`);
        shieldScale = s;
      }
      labelLayer.selectAll("g.label").attr("transform", shift).attr("display", (d) => (onScreen(d) ? null : "none"));
      placeHover();
    }

    // The area at a point on screen: the one whose marker or name is there, or else the one whose marker
    // is nearest, within REACH. So a small marker is as easy to hit as a large one, and two side by side
    // share the space between them.
    function areaAt(x, y) {
      let best = null;
      let least = REACH;
      for (const d of layout ? layout.shown : []) {
        if (!onScreen(d)) continue;
        const px = x - d.sq[0] + d.q[0];
        const py = y - d.sq[1] + d.q[1];
        const box = d.on && d.on.label;
        const onName = box && px >= box.x0 && px <= box.x1 && py >= box.y0 && py <= box.y1;
        const away = Math.min(Math.hypot(px - d.q[0], py - d.q[1]) - d.r, onName ? 0 : Infinity);
        if (away < least) { best = d; least = away; }
      }
      return best;
    }

    let pointed = null;          // the name of the area the pointer is on
    function point(d) {
      const name = d ? d.a.name : null;
      if (name === pointed) return;
      pointed = name;
      svg.classed("on-area", name != null);
      highlight(name);
      onHover(name);
    }
    let finger = false;          // whether the last press on the map was a finger's
    svg.on("pointerdown.area", (event) => {
      finger = event.pointerType === "touch";
    }).on("pointermove.area", (event) => {
      if (event.buttons || event.pointerType === "touch") return;   // a drag, or a finger
      point(areaAt(...d3.pointer(event, svgNode)));
    }).on("pointerleave.area", (event) => {
      if (event.pointerType !== "touch") point(null);   // a finger "leaves" whenever it is lifted
    }).on("click.area", (event) => {
      const d = areaAt(...d3.pointer(event, svgNode));
      if (finger) {
        pointed = undefined;   // the list may have changed the highlight since the last tap
        point(d);
      }
      if (d) onSelect(d.a.name);
    });

    const find = (name) => (name != null && layout ? layout.shown.find((d) => d.a.name === name) : undefined);

    const symbol = (g, d) => ClimbMap.drawSymbol(g, d.kind, ClimbMap.rockColour(d.a, theme), theme, d.scale);
    // Area d's marker once more, on top of the others and with a ring around it, in the layer `g`.
    function ring(g, d, width) {
      const s = g.append("g").attr("class", "ringed").datum(d);
      ClimbMap.drawRing(s, d.kind, theme.label.ring, width, theme, d.scale);
      symbol(s, d);
      return s;
    }

    // The ring around the selected area's marker, if that area is among those shown.
    function drawSelected() {
      selectLayer.selectAll("*").remove();
      const d = find(selected);
      if (d) ring(selectLayer, d, theme.label.selectedWidth);
    }

    function select(name) {
      selected = name;
      drawSelected();
      place();
    }

    const textWidth = (text, fontSize, weight) => {
      ruler.font = `${weight} ${fontSize}px ${theme.label.font}`;
      return ruler.measureText(text).width;
    };
    const isNarrow = () => size[0] < theme.label.phone.below;   // as on a phone or a small tablet

    // The type an area's name is set in: its tier's, and on a narrow map a little smaller for tier 1. It depends on
    // nothing else, so two names of one tier are never of different sizes.
    function tierType(a) {
      const { tiers, phone } = theme.label;
      const ts = tiers[a.tier] || tiers[1];
      return ts === tiers[1] && isNarrow() ? { ...ts, nameSize: phone.nameSize } : ts;
    }

    // How far in from the map's west edge WEST_NAME's marker has to be for its name to fit, on two lines, left of
    // it; 0 on a wide map. The name is measured, in the font the device has: with a fixed room, a font a little
    // wider than the one it was tried with left the name no spot but one by another area's marker.
    function westRoom() {
      if (!isNarrow()) return 0;
      const t = theme.label;
      const ts = tierType({ tier: 1 });
      const text = Math.max(...ClimbMap.wrapName(WEST_NAME).map((line) => textWidth(line, ts.nameSize * LEAST_TYPE, ts.nameWeight)));
      const marker = ClimbMap.symbolBox("route", theme, Math.max(LEAST_MARKER, size[0] / BASE_WIDTH)).left;
      return Math.ceil(t.pad + t.haloWidth + text + t.gap + marker) + 1;
    }

    // The forms an area's name can take on the map (labels.js, `sizes`): on one line, and for a longer
    // name on two. Past `wrapFrom` px two lines are the usual form, since a long line crosses half a
    // state and shuts out the names around it.
    function nameForms(a, kt) {
      const t = theme.label;
      const ts = tierType(a);
      const fontSize = ts.nameSize * kt;
      const width = (text) => textWidth(text, fontSize, ts.nameWeight) + t.haloWidth;
      const lineH = fontSize * 1.16;
      const one = width(a.name);
      const long = one > t.wrapFrom * kt;
      const forms = [{ lines: [a.name], w: one, h: lineH, lineH, cost: long ? 0.6 : 0 }];
      const two = ClimbMap.wrapName(a.name);
      if (two) {
        const w = Math.max(...two.map(width));
        if (w < 0.8 * one) forms.push({ lines: two, w, h: 2 * lineH, lineH, cost: long ? 0 : 0.35 });
      }
      return forms;
    }

    // The hover label's lines: every short fact about the area (facts.js). The crags it includes, the
    // description and the link are left to the web page's details card (DESIGN.md, Behaviour).
    function hoverLines(a) {
      const lines = [{ text: `${a.name}, ${a.state}`, kind: "name" }];
      if (a.access_issue) lines.push({ text: ClimbMap.ACCESS_TAG, kind: "access" });
      lines.push({ text: ClimbMap.climbingText(a), kind: "climbing" });
      // Three ranges go on two lines on a narrow map: on one, the plate is as wide as a small phone, and covers the marker.
      const ranges = a.grade_line.split(" · ");
      const grades = isNarrow() && ranges.length > 2 ? [`${ranges.slice(0, 2).join(" · ")} ·`, ranges.slice(2).join(" · ")] : [a.grade_line];
      if (a.grade_line) lines.push(...grades.map((text) => ({ text, kind: "grades" })));
      if (a.features.length) lines.push({ text: ClimbMap.featuresText(a), kind: "features" });
      if (a.known_for) lines.push({ text: `Known for ${a.known_for}`, kind: "known" });
      lines.push({ text: ClimbMap.seasonText(a), kind: "season" }, { text: ClimbMap.tierText(a), kind: "tier" });
      return lines;
    }

    // Write a label's lines into `g` (a <g>), in the type `ts` (themes.js: one of label.tiers, or
    // label.hover), the name's lines `lineH` apart; returns the line heights.
    function writeLabel(g, lines, kt, ts, lineH = ts.nameSize * kt * 1.2) {
      const t = theme.label;
      g.selectAll("text").remove();
      return lines.map((line) => {
        const name = line.kind === "name";
        const fontSize = (name ? ts.nameSize : ts.subSize) * kt;
        g.append("text")
          .text(line.text)
          .attr("font-family", t.font)
          .attr("font-size", fontSize.toFixed(2))
          .attr("font-weight", name ? ts.nameWeight : line.kind === "access" ? 600 : 400)
          .attr("fill", name ? ts.nameInk : line.kind === "access" ? t.accessInk : t.subInk)
          .attr("stroke", t.halo).attr("stroke-width", t.haloWidth).attr("stroke-opacity", t.haloOpacity)
          .attr("stroke-linejoin", "round").attr("paint-order", "stroke");
        return name ? lineH : fontSize * 1.25;
      });
    }

    // Put a written label's lines in place: its block, `w` wide, at the spot.
    function moveLabel(g, heights, spot, w) {
      const inset = theme.label.haloWidth / 2;
      const x = spot.align === "start" ? spot.x + inset : spot.align === "end" ? spot.x + w - inset : spot.x + w / 2;
      let top = spot.y;
      g.selectAll("text").each(function (_, i) {
        d3.select(this).attr("x", x.toFixed(1)).attr("y", (top + heights[i] * 0.8).toFixed(1)).attr("text-anchor", spot.align);
        top += heights[i];
      });
    }

    // The cities that have a spot, square and name; one with none isn't drawn.
    function drawCities(cities, spots, k, fontSize) {
      const c = theme.city;
      const t = theme.label;
      cityLayer.selectAll("g.city")
        .data(cities.map((d, i) => ({ ...d, spot: spots[i] })).filter((d) => d.spot), (d) => d.city.name)
        .join((enter) => {
          const g = enter.append("g").attr("class", "city new");
          g.append("text").text((d) => d.city.name);
          return g;
        })
        .each(function ({ x, y, w, h, spot }) {
          const g = d3.select(this);
          const inset = t.haloWidth / 2;
          const left = spot.align === "start" ? spot.x + inset : spot.align === "end" ? spot.x + w - inset : spot.x + w / 2;
          ClimbMap.drawCity(g, theme, k);
          g.select("text").attr("font-family", t.font).attr("font-size", fontSize.toFixed(2))
            .attr("font-weight", c.nameWeight).attr("fill", c.ink)
            .attr("stroke", t.halo).attr("stroke-width", t.haloWidth).attr("stroke-opacity", t.haloOpacity)
            .attr("stroke-linejoin", "round").attr("paint-order", "stroke").attr("text-anchor", spot.align)
            .attr("x", (left - x).toFixed(1)).attr("y", (spot.y + h * 0.8 - y).toFixed(1));
        });
    }

    // The highways' numbers, each on its shield where roads.js finds room for it.
    function drawShields(kinds, taken, bounds, zk, kt) {
      const t = theme.road;
      const fontSize = t.size * kt;
      const h = t.height * kt;
      const shown = routes.filter((r) => kinds.includes(r.kind)).map((r) => ({
        r, h, w: Math.max(h, textWidth(r.number, fontSize, t.weight) + 2 * t.padX * kt),
        lines: r.lines.map((line) => line.map(([x, y]) => [x * zk, y * zk])),
      }));
      const spots = ClimbMap.placeShields(shown, taken, { ...bounds, pad: t.pad, apart: t.apart, clear: t.clear });
      shieldScale = null;
      shieldLayer.selectAll("g.shield").data(spots.map((s) => ({ ...s, ...shown[s.route] })), (d) => `${d.r.kind} ${d.r.number} ${d.x.toFixed()},${d.y.toFixed()}`)
        .join((enter) => {
          const g = enter.append("g").attr("class", "shield new");
          g.append("rect");
          g.append("text").attr("text-anchor", "middle");
          return g;
        })
        .each(function ({ r, w }) {
          const c = t[r.kind];
          const g = d3.select(this);
          g.select("rect").attr("x", (-w / 2).toFixed(1)).attr("y", (-h / 2).toFixed(1)).attr("width", w.toFixed(1)).attr("height", h.toFixed(1))
            .attr("rx", 3 * kt).attr("fill", c.shield).attr("stroke", c.edge).attr("stroke-width", 0.8);
          g.select("text").text(r.number).attr("y", (fontSize * 0.36).toFixed(1)).attr("font-family", theme.label.font)
            .attr("font-size", fontSize.toFixed(2)).attr("font-weight", t.weight).attr("fill", c.ink);
        });
    }

    // Show which marker an area is: a ring around it, and its facts on a plate beside it, in place
    // of its name on the map. For hovering the map, and on the web page a row of the area list.
    // Null clears it.
    function highlight(name) {
      hoverLayer.selectAll("*").remove();
      if (hovered && hovered.node) d3.select(hovered.node).attr("visibility", null);
      hovered = find(name) || null;
      const d = hovered;
      if (!d) return;
      const t = theme.label;
      const { padX, padY, edge } = t.hover;
      ring(hoverLayer, d, t.ringWidth).attr("transform", `translate(${xy(d.q)})`);
      const rect = hoverLayer.append("rect");
      const g = hoverLayer.append("g");
      const heights = writeLabel(g, hoverLines(d.a), layout.kt, t.hover);
      const w = Math.max(...g.selectAll("text").nodes().map((n) => n.getComputedTextLength())) + t.haloWidth;
      const plate = { w: w + 2 * padX, h: heights.reduce((s, v) => s + v, 0) + 2 * padY, lineH: heights[0] + 2 * padY };
      rect.attr("width", plate.w.toFixed(1)).attr("height", plate.h.toFixed(1)).attr("rx", 4)
        .attr("fill", t.plate).attr("stroke", edge).attr("stroke-width", 0.8);
      hoverPlate = { rect, g, heights, plate, w, spot: null };
      placeHover();
    }

    // Put the ring and the plate where the highlighted marker is on screen now, the plate inside the
    // part of the map on screen, on the side of the marker where it covers the fewest others. Runs again
    // whenever the map moves, so a drag can't carry the plate off the edge; it changes sides only then.
    // With the marker itself off screen there is no plate: at the edge of the window it would look like
    // the facts of a place that is there.
    function placeHover() {
      const d = hovered;
      if (!d) return;
      const t = theme.label;
      const { rect, g, heights, plate, w } = hoverPlate;
      const seen = onScreen(d);
      hoverLayer.attr("transform", shift(d));
      rect.attr("display", seen ? null : "none");
      g.attr("display", seen ? null : "none");
      // Its name on the map makes way for the plate.
      if (d.node) d3.select(d.node).attr("visibility", seen ? "hidden" : null);
      if (!seen) return;
      // The part of the map on screen, in layout coordinates.
      const dx = d.sq[0] - d.q[0];
      const dy = d.sq[1] - d.q[1];
      const bounds = { x0: t.pad - dx, y0: t.pad - dy, x1: size[0] - t.pad - dx, y1: size[1] - t.pad - dy };
      let { spot } = hoverPlate;
      if (!spot || spot.x < bounds.x0 || spot.y < bounds.y0 || spot.x + plate.w > bounds.x1 || spot.y + plate.h > bounds.y1) {
        const marks = layout.shown.filter((e) => e !== d && onScreen(e)).map((e) => e.mark);
        spot = ClimbMap.hoverSpot({ x: d.q[0], y: d.q[1], box: d.box }, plate, bounds, t.gap + 3, marks);
        hoverPlate.spot = spot;
      }
      rect.attr("x", spot.x.toFixed(1)).attr("y", spot.y.toFixed(1));
      moveLabel(g, heights, { x: spot.x + t.hover.padX, y: spot.y + t.hover.padY, align: "start" }, w);
    }

    function render(width, height) {
      if (!(width > 0 && height > 0)) return;
      size = [width, height];
      const pad = Math.max(12, 0.04 * Math.min(width, height));
      const west = Math.max(pad, (westRoom() - WEST_SHARE * (width - pad)) / (1 - WEST_SHARE));
      projection.fitExtent([[west, pad], [width - pad, height - pad]], land);
      svg.attr("viewBox", `0 0 ${width} ${height}`).attr("width", width).attr("height", height);
      bg.attr("width", width).attr("height", height);
      const shape = path(land);
      landPath.attr("d", shape);
      clipPath.attr("d", shape);
      const { ground: at, neighbours } = basemap;
      const s = projection.scale();
      const [tx, ty] = projection.translate();
      const fit = (image, box) => image.attr("x", tx + s * box.x0).attr("y", ty + s * box.y0)
        .attr("width", s * (box.x1 - box.x0)).attr("height", s * (box.y1 - box.y0));
      fit(groundImage, at);
      neighbourImages.each(function (d) { fit(d3.select(this), d); });
      neighbourPaths.attr("transform", `translate(${tx},${ty}) scale(${s * neighbours.step})`);
      coast = (land.type === "Polygon" ? [land.coordinates] : land.coordinates).flat().map((ring) => ring.map(projection));
      waterPaths.attr("d", (d) => path(d.shape));
      roadPaths.attr("d", (kind) => path({ type: "GeometryCollection", geometries: routes.filter((r) => r.kind === kind).map((r) => r.geometry) }));
      for (const r of routes) r.lines = r.geometry.coordinates.map((line) => line.map(projection));
      borderPath.attr("d", path(borders));
      coastPath.attr("d", shape);
      draw();
    }

    function setTransform(t) {
      view = { k: t.k, x: t.x, y: t.y };
      base.attr("transform", `translate(${t.x},${t.y}) scale(${t.k})`);
      place();
    }

    function relayout() {
      if (!layout || layout.k !== view.k) draw();
    }

    setTheme(theme);
    return { render, setTheme, setAreas, setTransform, relayout, highlight, select, projection };
  }

  window.ClimbMap = Object.assign(window.ClimbMap || {}, { createMap });
})();
