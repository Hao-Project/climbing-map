// Shared renderer: draws the map into an <svg>. The web page uses it now; the poster will use the
// same code, so nothing here may depend on the web page's controls or layout.
//
//   const map = ClimbMap.createMap(svgElement, { geo, theme, onHover, onSelect });
//   map.setAreas(areas);         // the areas to show: entries of build/ranked-areas.json's `areas`
//   map.render(width, height);   // fit the lower 48 to this size and draw; call again on resize
//   map.setTheme(theme);
//   map.setTransform(t);         // pan and zoom: t is { k, x, y }, like a d3.zoom transform
//   map.relayout();              // spread the markers and place the labels again for t's scale
//   map.highlight(name);         // ring an area's marker and show its facts; null to clear
//   map.select(name);            // keep a heavier ring on an area's marker; null to clear
//   map.lensAt(x, y);            // the names around a point on screen, in a crowded spot
//   map.hideLens();
//
// `geo` is build/geo/lower48.json (TopoJSON with one object, `states`). Needs d3, topojson-client,
// symbols.js, facts.js, spread.js, labels.js, cities.js and lens.js. `onHover(name)`, if given, is called with
// an area's name when the pointer enters its marker, and with null when it leaves; `onSelect(name)`
// when its marker is clicked. The map doesn't select the area by itself: the caller does, with
// `select`.
//
// Markers are sized by tier, tier 1 largest (themes.js, marker.tierScale). Markers that would
// overlap are spread apart (spread.js): the higher-ranked one keeps its true point, and a marker
// moved clear of its own point gets a leader line back to it. Each marker has a label, its name's
// type set by tier, placed in rank order beside its marker (labels.js). While few areas show, or
// once the map is zoomed in, a label has its `includes` callout and style line under the name;
// otherwise it is the name alone. A label with no clear spot may cover the markers of lower-ranked
// areas, and a top-20 label with no room beside its marker moves a little away, tied to it by a
// thin line (a tether);
// a label is hidden only if areas of its own rank or above leave no room. Hovering a marker rings
// it and shows the area's facts on a plate, inside the part of the map on screen. In a crowded spot
// the lens sets out the names around the pointer instead.
//
// Major cities (cities.js) are drawn under the areas, for orientation. They are placed last, in the
// room the areas' markers and labels leave, so they never move a marker or cover a label. With the
// whole map in view only the largest cities show, and a label gives way to one only in a tie, between
// equally good spots; zoomed in, smaller cities show too, and labels keep off their squares.
//
// Pan and zoom (used by the web page; the poster stays at t = identity): the base map is scaled by
// t.k and moved by (t.x, t.y). Markers, leader lines and labels move with it but keep their size on
// screen. setTransform only moves things, so it can run on every frame of a gesture; relayout
// spreads the markers and places the labels again, for the new scale, and is meant for the end of
// a gesture. It does nothing if the scale hasn't changed since the last layout, so panning never
// moves a marker against the map. The layout covers the whole map at that scale, not just the part
// on screen, so where a marker goes doesn't depend on where the map is panned to.
(function () {
  const BASE_WIDTH = 1100;   // map width (px) at which markers are drawn at the theme's size
  const DETAIL_MAX = 20;     // labels carry their `includes` callout and style line with this many areas or fewer
  const DETAIL_ZOOM = 2;     // ... or at this zoom or more
  const CITY_ZOOM = 2;       // from this zoom, labels keep off the cities' squares; before it, only in a tie
  // The smallest metro area whose city may show, by zoom: a few cities on the whole map, more closer in.
  const CITY_STEPS = [{ zoom: 4, metro: 1e6 }, { zoom: 2, metro: 2e6 }, { zoom: 0, metro: 4e6 }];

  function createMap(svgNode, { geo, theme, onHover = () => {}, onSelect = () => {} }) {
    const svg = d3.select(svgNode);
    const land = topojson.merge(geo, geo.objects.states.geometries);
    const borders = topojson.mesh(geo, geo.objects.states, (a, b) => a !== b);

    // Albers equal-area conic with d3's lower-48 defaults: standard parallels 29.5° and 45.5° N,
    // central meridian 96° W. Only the scale and translation change with the size.
    const projection = d3.geoAlbers();
    const path = d3.geoPath(projection);
    let size = null;
    let areas = [];
    let view = { k: 1, x: 0, y: 0 };   // the current pan and zoom
    let layout = null;                 // the markers as last laid out: { k, shown }, at scale k

    svg.selectAll("*").remove();
    const bg = svg.append("rect").attr("class", "background");
    const base = svg.append("g").attr("class", "base");
    const landPath = base.append("path").attr("class", "land");
    const borderPath = base.append("path").attr("class", "borders").attr("fill", "none");
    const coastPath = base.append("path").attr("class", "coast").attr("fill", "none");
    // Line widths stay the same at any scale, including when the web page zooms.
    base.selectAll("path").attr("vector-effect", "non-scaling-stroke").attr("stroke-linejoin", "round");
    const cityLayer = svg.append("g").attr("class", "cities").attr("pointer-events", "none");
    const leaderLayer = svg.append("g").attr("class", "leaders");
    const markerLayer = svg.append("g").attr("class", "markers");
    const selectLayer = svg.append("g").attr("class", "selected").attr("pointer-events", "none");
    const labelLayer = svg.append("g").attr("class", "labels").attr("pointer-events", "none");
    const hoverLayer = svg.append("g").attr("class", "hover-label").attr("pointer-events", "none");
    const lensLayer = svg.append("g").attr("class", "lens").attr("pointer-events", "none");
    let labelInfo = new Map();   // area name → its label's lines, sizes and spot, for hover
    let hovered = null;          // the label info of the area highlighted
    let hoverPlate = null;       // the plate drawn for it, with its measured size (placeHover)
    let selected = null;         // the name of the area selected
    const lastSpot = new Map();  // area name → the spot its label took last time (labels.js, prefer)

    function setTheme(t) {
      theme = t;
      bg.attr("fill", t.background);
      landPath.attr("fill", t.land);
      borderPath.attr("stroke", t.border).attr("stroke-width", t.borderWidth);
      coastPath.attr("stroke", t.coast).attr("stroke-width", t.coastWidth);
      drawMarkers();
    }

    // Highest rank first: the order markers are spread in. The sort is stable, so areas in the same
    // range of ranks keep the data's order.
    function setAreas(list) {
      areas = list.slice().sort((a, b) => a.rank_min - b.rank_min);
      drawMarkers();
    }

    // Spread the markers and place the labels for the current scale, then put them on screen.
    // Positions here are layout coordinates: the projection's, times the zoom scale zk, with no
    // panning. `k` is the markers' size, which follows the map's fitted width, not the zoom.
    function drawMarkers() {
      if (!size) return;
      const zk = view.k;
      const [x0, , x1] = path.bounds(land).flat();
      const k = Math.max(0.6, Math.min(1.3, (x1 - x0) / BASE_WIDTH));
      const shown = areas
        .map((a) => ({ a, p: projection([a.lon, a.lat]), kind: ClimbMap.kindOf(a.types) }))
        .filter((d) => d.p);
      for (const d of shown) d.p = [d.p[0] * zk, d.p[1] * zk];
      for (const d of shown) {
        d.mk = k * (theme.marker.tierScale[d.a.tier] || 1);
        d.r = ClimbMap.symbolRadius(d.kind, theme, d.mk);
        d.box = ClimbMap.symbolBox(d.kind, theme, d.mk);
      }
      const at = ClimbMap.spread(shown.map((d) => ({ x: d.p[0], y: d.p[1], r: d.r })),
        { width: size[0] * zk, height: size[1] * zk, gap: theme.marker.gap });
      // A leader line only once the marker no longer covers its own true point.
      shown.forEach((d, i) => {
        d.q = at[i];
        d.leader = Math.hypot(d.q[0] - d.p[0], d.q[1] - d.p[1]) > d.r;
      });
      const key = (d) => d.a.name;

      const lead = theme.leader;
      leaderLayer.selectAll("g.leader")
        .data(shown.filter((d) => d.leader), key)
        .join((enter) => {
          const g = enter.append("g").attr("class", "leader");
          g.append("path").attr("fill", "none").attr("vector-effect", "non-scaling-stroke");
          g.append("circle");
          return g;
        })
        .call((g) => g.select("path").attr("stroke", lead.stroke).attr("stroke-width", lead.width))
        .call((g) => g.select("circle").attr("r", lead.dotRadius * k).attr("fill", lead.stroke));

      // Lowest rank drawn first, so higher ranks stay on top (step 2), though spread markers no longer overlap.
      markerLayer.selectAll("g.marker")
        .data(shown.slice().reverse(), key)
        .join((enter) => {
          const g = enter.append("g").attr("class", "marker");
          g.on("pointerenter", (event, d) => { highlight(d.a.name); onHover(d.a.name); })
            .on("pointerleave", () => { highlight(null); onHover(null); })
            .on("click", (event, d) => onSelect(d.a.name));
          return g;
        })
        .each(function (d) {
          ClimbMap.drawSymbol(d3.select(this), d.kind, ClimbMap.rockColour(d.a, theme), theme, d.mk);
        })
        .order();

      // The cities go in last, but the labels are told where they are, to keep off them.
      const least = CITY_STEPS.find((s) => zk >= s.zoom - 1e-6).metro;
      const cities = ClimbMap.CITIES.filter((city) => city.metro >= least).map((city) => {
        const [x, y] = projection([city.lon, city.lat]);
        return { city, x: x * zk, y: y * zk };
      });
      const taken = {
        boxes: shown.map(({ q, box }) => ({ x0: q[0] - box.left, x1: q[0] + box.right, y0: q[1] - box.up, y1: q[1] + box.down })),
        lines: shown.filter((d) => d.leader).map(({ p, q }) => ({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] })),
      };
      const open = ClimbMap.openCities(cities, taken, { half: citySize(k), apart: theme.city.apart * k });
      drawLabels(shown, k, zk, zk >= CITY_ZOOM - 1e-6 ? { reserved: open } : { avoid: open });
      drawCities(cities, taken, shown, k, zk);
      layout = { k: zk, shown };
      place();
    }

    const xy = (pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
    // A label is laid out next to its marker's spot at the layout's scale; this moves it to where
    // that marker is on screen now.
    const shift = (d) => `translate(${xy([d.sq[0] - d.q[0], d.sq[1] - d.q[1]])})`;

    // Put the markers, leader lines and labels on screen for the current view. They were laid out
    // at scale layout.k, and the map is now view.k / layout.k times that size: each marker's spot
    // and true point scale with the map, and each label moves with its marker.
    function place() {
      if (!layout) return;
      const s = view.k / layout.k;
      const at = (pt) => [pt[0] * s + view.x, pt[1] * s + view.y];
      for (const d of layout.shown) {
        d.sp = at(d.p);
        d.sq = at(d.q);
      }
      leaderLayer.selectAll("g.leader")
        .call((g) => g.select("path").attr("d", (d) => `M${xy(d.sp)}L${xy(d.sq)}`))
        .call((g) => g.select("circle").attr("cx", (d) => d.sp[0].toFixed(1)).attr("cy", (d) => d.sp[1].toFixed(1)));
      markerLayer.selectAll("g.marker").attr("transform", (d) => `translate(${xy(d.sq)})`);
      cityLayer.selectAll("g.city").attr("transform", (d) => `translate(${xy(at([d.x, d.y]))})`);
      labelLayer.selectAll("g.label").attr("transform", shift);
      placeHover();
      drawSelected();
    }

    // The ring around the selected area's marker, if that area is on the map.
    function drawSelected() {
      const d = selected != null && layout ? layout.shown.find((m) => m.a.name === selected) : null;
      selectLayer.selectAll("circle").data(d && d.sq ? [d] : []).join("circle")
        .attr("cx", (m) => m.sq[0].toFixed(1)).attr("cy", (m) => m.sq[1].toFixed(1)).attr("r", (m) => (m.r + 3).toFixed(1))
        .attr("fill", "none").attr("stroke", theme.label.ring).attr("stroke-width", theme.label.selectedWidth);
    }

    function select(name) {
      selected = name;
      drawSelected();
    }

    // A label's lines: the name, the crags it includes (if any) and its styles, primary first.
    function labelLines(a) {
      const lines = [{ text: a.name, kind: "name" }];
      if (a.includes.length) lines.push({ text: a.includes.join(" · "), kind: "includes" });
      lines.push({ text: a.styles.join(" · "), kind: "styles" });
      return lines;
    }

    // The hover label's lines: every short fact about the area (facts.js). The description and the
    // link are left to the web page's details card (DESIGN.md, Behaviour).
    function hoverLines(a) {
      const lines = [{ text: `${a.name}, ${a.state}`, kind: "name" }];
      if (a.includes.length) lines.push({ text: a.includes.join(" · "), kind: "includes" });
      lines.push({ text: ClimbMap.climbingText(a), kind: "climbing" });
      if (a.features.length) lines.push({ text: ClimbMap.featuresText(a), kind: "features" });
      if (a.known_for) lines.push({ text: `Known for ${a.known_for}`, kind: "known" });
      lines.push({ text: ClimbMap.seasonText(a), kind: "season" }, { text: ClimbMap.rankText(a), kind: "rank" });
      return lines;
    }

    // Write a label's lines into `g` (a <g>), in the type `ts` (themes.js: one of label.tiers, or
    // label.hover); returns the line heights.
    function writeLabel(g, lines, kt, ts) {
      const t = theme.label;
      g.selectAll("text").remove();
      return lines.map((line) => {
        const name = line.kind === "name";
        const fontSize = (name ? ts.nameSize : ts.subSize) * kt;
        g.append("text")
          .text(line.text)
          .attr("font-family", t.font)
          .attr("font-size", fontSize.toFixed(2))
          .attr("font-weight", name ? ts.nameWeight : 400)
          .attr("font-style", line.kind === "includes" ? "italic" : null)
          .attr("fill", name ? ts.nameInk : t.subInk)
          .attr("stroke", t.halo).attr("stroke-width", t.haloWidth).attr("stroke-opacity", t.haloOpacity)
          .attr("stroke-linejoin", "round").attr("paint-order", "stroke");
        return fontSize * (name ? 1.2 : 1.25);
      });
    }

    // Put a written label's lines in place, with its block (of size `z`) at the spot. A label
    // shortened to its name hides its other lines.
    function moveLabel(g, info, spot, z) {
      const inset = theme.label.haloWidth / 2;
      const x = spot.align === "start" ? spot.x + inset : spot.align === "end" ? spot.x + z.w - inset : spot.x + z.w / 2;
      const anchor = spot.align === "middle" ? "middle" : spot.align;
      let top = spot.y;
      g.selectAll("text").each(function (_, i) {
        const lh = info.heights[i];
        d3.select(this).attr("x", x.toFixed(1)).attr("y", (top + lh * 0.8).toFixed(1)).attr("text-anchor", anchor)
          .attr("display", i < z.lines ? null : "none");
        top += lh;
      });
    }

    // `cityBoxes` is { avoid } or { reserved }: the cities' squares, as placeLabels takes them.
    function drawLabels(shown, k, zk, cityBoxes) {
      const t = theme.label;
      const kt = Math.max(0.85, Math.min(1.15, k));
      // The `includes` callout and the style line only while few areas show or the map is zoomed
      // in; otherwise the name alone. Hovering shows the rest (DESIGN.md, Behaviour).
      const detail = shown.length <= DETAIL_MAX || zk >= DETAIL_ZOOM - 1e-6;
      highlight(null);
      hideLens();
      const groups = labelLayer.selectAll("g.label")
        .data(shown, (d) => d.a.name)
        .join((enter) => enter.append("g").attr("class", "label"))
        .attr("display", null);
      // Write every label with all its lines, then measure it: text has to be in the page, and
      // shown, to be measured. Lines beyond the size placed are hidden (moveLabel).
      const infos = [];
      groups.each(function (d) {
        const g = d3.select(this);
        const lines = labelLines(d.a);
        const heights = writeLabel(g, lines, kt, t.tiers[d.a.tier] || t.tiers[1]);
        const widths = g.selectAll("text").nodes().map((n) => n.getComputedTextLength() + t.haloWidth);
        const block = (n) => ({
          w: Math.max(...widths.slice(0, n)), h: heights.slice(0, n).reduce((s, v) => s + v, 0), lineH: heights[0], lines: n,
        });
        const full = block(lines.length);
        // The sizes to try (labels.js): the full label, then the name alone; or just the name.
        infos.push({ d, heights, sizes: detail ? [full, block(1)] : [block(1)] });
      });
      const byName = new Map(infos.map((info) => [info.d.a.name, info]));
      const ordered = shown.map((d) => byName.get(d.a.name));
      const spots = ClimbMap.placeLabels(
        ordered.map(({ d, sizes }) => ({
          x: d.q[0], y: d.q[1], box: d.box, rank: d.a.rank_min, sizes,
          prefer: lastSpot.has(d.a.name) ? lastSpot.get(d.a.name) : null,
          tether: d.a.tier === 1,
          leader: d.leader ? { x1: d.p[0], y1: d.p[1], x2: d.q[0], y2: d.q[1] } : null,
        })),
        { width: size[0] * zk, height: size[1] * zk, gap: t.gap, pad: t.pad, assoc: t.assoc * kt, reach: t.reach * kt, ...cityBoxes });
      ordered.forEach((info, i) => {
        Object.assign(info, spots[i], { kt });
        if (spots[i].index != null) lastSpot.set(info.d.a.name, spots[i].index);
      });
      labelInfo = byName;
      groups.each(function (d) {
        const info = byName.get(d.a.name);
        info.node = this;
        const g = d3.select(this);
        // A label moved away from its marker: a tether from the marker's edge to the label.
        g.selectAll("line.tether")
          .data(info.spot && info.tether ? [info.tether] : [])
          .join("line").attr("class", "tether")
          .attr("x1", (c) => c.x1.toFixed(1)).attr("y1", (c) => c.y1.toFixed(1))
          .attr("x2", (c) => c.x2.toFixed(1)).attr("y2", (c) => c.y2.toFixed(1))
          .attr("stroke", t.tether.stroke).attr("stroke-width", t.tether.width)
          .lower();
        if (info.spot) moveLabel(g, info, info.spot, info.sizes[info.size]);
        else g.attr("display", "none");
      });
    }

    // The cities, in the room left by the markers and labels just laid out. `cities` and `taken`
    // come from drawMarkers: the cities' points, and the markers and leader lines in the way.
    function drawCities(cities, taken, shown, k, zk) {
      const c = theme.city;
      const t = theme.label;
      const fontSize = c.nameSize * Math.max(0.85, Math.min(1.15, k));
      const h = fontSize * 1.2;
      const groups = cityLayer.selectAll("g.city")
        .data(cities, (d) => d.city.name)
        .join((enter) => {
          const g = enter.append("g").attr("class", "city");
          g.append("text").text((d) => d.city.name);
          return g;
        })
        .attr("display", null);   // hidden text can't be measured
      groups.each(function (d) {
        const g = d3.select(this);
        ClimbMap.drawCity(g, theme, k);
        const text = g.select("text").attr("font-family", t.font).attr("font-size", fontSize.toFixed(2))
          .attr("font-weight", c.nameWeight).attr("fill", c.ink)
          .attr("stroke", t.halo).attr("stroke-width", t.haloWidth).attr("stroke-opacity", t.haloOpacity)
          .attr("stroke-linejoin", "round").attr("paint-order", "stroke");
        Object.assign(d, { w: text.node().getComputedTextLength() + t.haloWidth, h });
      });
      const boxes = taken.boxes.slice();
      const lines = taken.lines.slice();
      for (const { a } of shown) {
        const { spot, size: i, sizes, tether } = labelInfo.get(a.name);
        if (spot) boxes.push({ x0: spot.x, y0: spot.y, x1: spot.x + sizes[i].w, y1: spot.y + sizes[i].h });
        if (tether) lines.push(tether);
      }
      const spots = ClimbMap.placeCities(cities, { boxes, lines },
        { width: size[0] * zk, height: size[1] * zk, half: citySize(k), gap: c.gap, pad: c.pad, apart: c.apart * k });
      groups.each(function (d, i) {
        const s = spots[i];
        const g = d3.select(this).attr("display", s ? null : "none");
        if (!s) return;
        const inset = t.haloWidth / 2;
        const x = s.align === "start" ? s.x + inset : s.align === "end" ? s.x + d.w - inset : s.x + d.w / 2;
        g.select("text").attr("text-anchor", s.align)
          .attr("x", (x - d.x).toFixed(1)).attr("y", (s.y + h * 0.8 - d.y).toFixed(1));
      });
    }

    // Half the side of a city's square, its outline included.
    const citySize = (k) => (theme.city.size * k + theme.city.strokeWidth) / 2;

    // Show which marker an area is: a ring around it, and its facts on a plate beside it, in place
    // of its label on the map. For hovering a marker, and on the web page a row of the area list.
    // Null clears it.
    function highlight(name) {
      hoverLayer.selectAll("*").remove();
      if (hovered && hovered.spot) d3.select(hovered.node).attr("display", null);
      hovered = null;
      const info = name != null ? labelInfo.get(name) : null;
      if (!info || !info.d.sq) return;
      hovered = info;
      const t = theme.label;
      const { padX, padY, edge } = t.hover;
      const d = info.d;
      // The lens may have hidden this layer, and hidden text can't be measured: show it for now.
      const display = hoverLayer.attr("display");
      hoverLayer.attr("display", null);
      hoverLayer.append("circle")
        .attr("cx", d.q[0].toFixed(1)).attr("cy", d.q[1].toFixed(1)).attr("r", (d.r + 3).toFixed(1))
        .attr("fill", "none").attr("stroke", t.ring).attr("stroke-width", t.ringWidth);
      const rect = hoverLayer.append("rect");
      const g = hoverLayer.append("g");
      const lines = hoverLines(d.a);
      const heights = writeLabel(g, lines, info.kt, t.hover);
      const w = Math.max(...g.selectAll("text").nodes().map((n) => n.getComputedTextLength())) + t.haloWidth;
      const plate = { w: w + 2 * padX, h: heights.reduce((s, v) => s + v, 0) + 2 * padY, lineH: heights[0] + 2 * padY };
      rect.attr("width", plate.w.toFixed(1)).attr("height", plate.h.toFixed(1)).attr("rx", 4)
        .attr("fill", t.plate).attr("stroke", edge).attr("stroke-width", 0.8);
      hoverPlate = { rect, g, heights, plate, text: { w, lines: lines.length } };
      placeHover();
      hoverLayer.attr("display", display);
    }

    // Put the ring and the plate where the highlighted marker is on screen now, the plate inside the
    // part of the map on screen. Runs again whenever the map moves, so a drag can't carry the plate
    // off the edge. With the marker itself off screen there is no plate: at the edge of the window
    // it would look like the facts of a place that is there.
    function placeHover() {
      if (!hovered) return;
      const t = theme.label;
      const { d, node } = hovered;
      const { rect, g, heights, plate, text } = hoverPlate;
      const onScreen = d.sq[0] >= 0 && d.sq[0] <= size[0] && d.sq[1] >= 0 && d.sq[1] <= size[1];
      hoverLayer.attr("transform", shift(d));
      rect.attr("display", onScreen ? null : "none");
      g.attr("display", onScreen ? null : "none");
      // Its label on the map makes way for the plate.
      d3.select(node).attr("display", onScreen || !hovered.spot ? "none" : null);
      if (!onScreen) return;
      // The part of the map on screen, in layout coordinates.
      const dx = d.sq[0] - d.q[0];
      const dy = d.sq[1] - d.q[1];
      const spot = ClimbMap.hoverSpot({ x: d.q[0], y: d.q[1], box: d.box }, plate,
        { x0: t.pad - dx, y0: t.pad - dy, x1: size[0] - t.pad - dx, y1: size[1] - t.pad - dy }, t.gap + 3);
      rect.attr("x", spot.x.toFixed(1)).attr("y", spot.y.toFixed(1));
      moveLabel(g, { heights }, { x: spot.x + t.hover.padX, y: spot.y + t.hover.padY, align: "start" }, text);
    }

    // The lens (DESIGN.md, Behaviour): with the pointer at (px, py) on screen, the names of the
    // markers within the lens's radius, in columns either side of it, each joined to its marker by
    // a line (excentric labelling: Fekete and Plaisant, CHI 1999). It shows only where at least two
    // markers are in reach and one of them has no label on the map, and while it shows, the hover
    // label and ring wait underneath. Returns whether it shows.
    function lensAt(px, py) {
      const L = theme.label.lens;
      const near = layout ? layout.shown.filter((d) => d.sq && Math.hypot(d.sq[0] - px, d.sq[1] - py) <= L.radius) : [];
      const hidden = near.filter((d) => { const info = labelInfo.get(d.a.name); return info && !info.spot; });
      if (near.length < 2 || !hidden.length) return hideLens();
      lensLayer.selectAll("*").remove();
      hoverLayer.attr("display", "none");
      const t = theme.label;
      const kt = labelInfo.get(near[0].a.name).kt;   // the labels' type scale (drawLabels)
      lensLayer.append("circle").attr("cx", px).attr("cy", py).attr("r", L.radius)
        .attr("fill", "none").attr("stroke", L.stroke).attr("stroke-width", 1).attr("stroke-dasharray", "3 2");
      const lineLayer = lensLayer.append("g");
      const nameLayer = lensLayer.append("g");
      const list = near.slice().sort((a, b) => a.a.rank_min - b.a.rank_min);
      const items = list.slice(0, L.max).map((d) => {
        const ts = t.tiers[d.a.tier] || t.tiers[1];
        const fontSize = ts.nameSize * kt;
        const g = nameLayer.append("g");
        const rect = g.append("rect").attr("rx", 3).attr("fill", t.plate).attr("fill-opacity", t.plateOpacity);
        const text = g.append("text").text(d.a.name)
          .attr("font-family", t.font).attr("font-size", fontSize.toFixed(2))
          .attr("font-weight", ts.nameWeight).attr("fill", ts.nameInk);
        return { d, rect, text, x: d.sq[0], y: d.sq[1], w: text.node().getComputedTextLength() + 8, h: fontSize * 1.35, fontSize };
      });
      const spots = ClimbMap.lensLayout(items, { cx: px, cy: py, r: L.radius, width: size[0], height: size[1] });
      items.forEach((it, i) => {
        const s = spots[i];
        it.rect.attr("x", s.x.toFixed(1)).attr("y", s.y.toFixed(1)).attr("width", it.w.toFixed(1)).attr("height", it.h.toFixed(1));
        it.text.attr("x", (s.align === "end" ? s.x + it.w - 4 : s.x + 4).toFixed(1))
          .attr("y", (s.y + it.h / 2 + it.fontSize * 0.35).toFixed(1))
          .attr("text-anchor", s.align);
        lineLayer.append("line")
          .attr("x1", it.x.toFixed(1)).attr("y1", it.y.toFixed(1)).attr("x2", s.ax.toFixed(1)).attr("y2", s.ay.toFixed(1))
          .attr("stroke", L.stroke).attr("stroke-width", 0.8);
        lineLayer.append("circle").attr("cx", it.x.toFixed(1)).attr("cy", it.y.toFixed(1))
          .attr("r", (it.d.r + 2).toFixed(1)).attr("fill", "none").attr("stroke", L.stroke).attr("stroke-width", 1);
      });
      if (list.length > items.length) {
        nameLayer.append("text").text(`and ${list.length - items.length} more: zoom in`)
          .attr("x", px).attr("y", Math.min(size[1] - 6, py + L.radius + 14))
          .attr("text-anchor", "middle").attr("font-family", t.font).attr("font-size", (10 * kt).toFixed(2))
          .attr("fill", t.subInk).attr("stroke", t.halo).attr("stroke-width", t.haloWidth).attr("paint-order", "stroke");
      }
      return true;
    }

    function hideLens() {
      lensLayer.selectAll("*").remove();
      hoverLayer.attr("display", null);
      return false;
    }

    function render(width, height) {
      if (!(width > 0 && height > 0)) return;
      size = [width, height];
      const pad = Math.max(12, 0.04 * Math.min(width, height));
      projection.fitExtent([[pad, pad], [width - pad, height - pad]], land);
      svg.attr("viewBox", `0 0 ${width} ${height}`).attr("width", width).attr("height", height);
      bg.attr("width", width).attr("height", height);
      landPath.attr("d", path(land));
      borderPath.attr("d", path(borders));
      coastPath.attr("d", path(land));
      drawMarkers();
    }

    function setTransform(t) {
      view = { k: t.k, x: t.x, y: t.y };
      base.attr("transform", `translate(${t.x},${t.y}) scale(${t.k})`);
      place();
    }

    function relayout() {
      if (!layout || layout.k !== view.k) drawMarkers();
    }

    setTheme(theme);
    return { render, setTheme, setAreas, setTransform, relayout, highlight, select, lensAt, hideLens, projection };
  }

  window.ClimbMap = Object.assign(window.ClimbMap || {}, { createMap });
})();
