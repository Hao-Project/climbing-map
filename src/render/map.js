// Shared renderer: draws the map into an <svg>. The web page uses it now; the poster will use the
// same code, so nothing here may depend on the web page's controls or layout.
//
//   const map = ClimbMap.createMap(svgElement, { geo, theme, onHover, onSelect });
//   map.setAreas(areas);         // the areas to show: entries of build/ranked-areas.json's `areas`
//   map.render(width, height);   // fit the lower 48 to this size and draw; call again on resize
//   map.setTheme(theme);
//   map.setTransform(t);         // pan and zoom: t is { k, x, y }, like a d3.zoom transform
//   map.relayout();              // choose what is drawn, and place it, again for t's scale
//   map.highlight(name);         // ring an area's marker and show its facts; null to clear
//   map.select(name);            // keep a heavier ring on an area's marker; null to clear
//
// `geo` is build/geo/lower48.json (TopoJSON with one object, `states`). Needs d3, topojson-client,
// symbols.js, facts.js, spread.js, labels.js and cities.js. `onHover(name)`, if given, is called with
// an area's name when the pointer enters its marker, and with null when it leaves; `onSelect(name)`
// when its marker is clicked. The map doesn't select the area by itself: the caller does, with
// `select`.
//
// Of the areas it is given, the map draws those it has room for (labels.js): each with its marker and
// its name, clear of the others. The top 20 are always drawn. Any other that would crowd its
// neighbours waits, and turns up once the map is zoomed in far enough. Highlighting or selecting an
// area that waits draws its marker for the time being.
//
// Markers are sized by tier, tier 1 largest (themes.js, marker.tierScale), and so is the names' type.
// Two markers that would overlap are moved apart (spread.js): the higher-ranked one keeps its true
// point, and a marker moved clear of its own point gets a leader line back to it. A long name goes on
// two lines. While few areas show, or once the map is zoomed in, a name with room under it has its
// `includes` callout and style line too. Hovering a marker rings it and shows the area's facts on a
// plate, inside the part of the map on screen.
//
// Major cities (cities.js) are drawn under the areas, for orientation, in the room the areas leave.
// They never move a marker or keep an area off the map. With the whole map in view only the largest
// cities show; zoomed in, smaller ones do too.
//
// Pan and zoom (used by the web page; the poster stays at t = identity): the base map is scaled by
// t.k and moved by (t.x, t.y). Markers, leader lines and names move with it but keep their size on
// screen. setTransform only moves things, so it can run on every frame of a gesture; relayout works
// out the layout again, for the new scale, and is meant for the end of a gesture. It does nothing if
// the scale hasn't changed since the last layout, so panning never moves a marker against the map.
// The layout covers the whole map at that scale, not just the part on screen, so where a marker goes
// doesn't depend on where the map is panned to.
(function () {
  const BASE_WIDTH = 1100;   // map width (px) at which markers are drawn at the theme's size
  const DETAIL_MAX = 20;     // names carry their `includes` callout and style line with this many areas or fewer
  const DETAIL_ZOOM = 3;     // ... or at this zoom or more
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
    let layout = null;                 // the map as last laid out: { k, kt, shown }, at scale k (draw)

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
    let hovered = null;          // the area highlighted: its entry in layout.shown
    let hoverPlate = null;       // the plate drawn for it, with its measured size (placeHover)
    let selected = null;         // the name of the area selected
    const ruler = document.createElement("canvas").getContext("2d");   // measures text

    function setTheme(t) {
      theme = t;
      bg.attr("fill", t.background);
      landPath.attr("fill", t.land);
      borderPath.attr("stroke", t.border).attr("stroke-width", t.borderWidth);
      coastPath.attr("stroke", t.coast).attr("stroke-width", t.coastWidth);
      draw();
    }

    // Highest rank first: the order they are given room in. The sort is stable, so areas in the same
    // range of ranks keep the data's order.
    function setAreas(list) {
      areas = list.slice().sort((a, b) => a.rank_min - b.rank_min);
      draw();
    }

    // Lay the map out for the current scale, and draw it: which areas are drawn, and where their markers
    // and names go (labels.js), then the cities in the room left (cities.js). Positions here are layout
    // coordinates: the projection's, times the zoom scale zk, with no panning. `k` is the markers' size,
    // which follows the map's fitted width, not the zoom, and `kt` the type's, which changes less.
    function draw() {
      if (!size) return;
      const zk = view.k;
      const t = theme.label;
      const [[x0], [x1]] = path.bounds(land);
      const k = Math.max(0.6, Math.min(1.3, (x1 - x0) / BASE_WIDTH));
      const kt = Math.max(0.85, Math.min(1.15, k));
      const bounds = { width: size[0] * zk, height: size[1] * zk };
      const at = ({ lon, lat }) => { const p = projection([lon, lat]); return p && [p[0] * zk, p[1] * zk]; };

      const shown = areas.map((a) => {
        const kind = ClimbMap.kindOf(a.types);
        const scale = k * (theme.marker.tierScale[a.tier] || 1);
        return {
          a, kind, scale, p: at(a), r: ClimbMap.symbolRadius(kind, theme, scale), box: ClimbMap.symbolBox(kind, theme, scale),
          forms: nameForms(a, kt),
        };
      }).filter((d) => d.p);
      const least = CITY_STEPS.find((c) => zk >= c.zoom - 1e-6).metro;
      const cities = ClimbMap.CITIES.filter((city) => city.metro >= least).map((city) => {
        const [x, y] = at(city);
        return { city, x, y };
      });
      const cityOpts = { half: citySize(k), gap: theme.city.gap, pad: theme.city.pad, apart: theme.city.apart * k };

      const detail = areas.length <= DETAIL_MAX || zk >= DETAIL_ZOOM - 1e-6;
      const placed = ClimbMap.placeAreas(shown.map((d) => ({
        x: d.p[0], y: d.p[1], r: d.r, box: d.box, rank: d.a.rank_min, limit: t.limits[d.a.tier],
        sizes: d.forms, more: detail ? d.forms.map((f) => withDetails(d.a, f, kt)) : null,
      })), {
        ...bounds, gap: t.gap, pad: t.pad, assoc: t.assoc * kt, reach: t.reach * kt, markerGap: theme.marker.gap,
        avoid: ClimbMap.openCities(cities, { boxes: [], lines: [] }, cityOpts).map((c) => c.square),
      });
      shown.forEach((d, i) => {
        d.on = placed[i];   // null while the area waits for room
        d.q = d.on ? [d.on.x, d.on.y] : d.p;
      });

      highlight(null);
      const before = new Set(layout ? layout.shown.filter((d) => d.on).map((d) => d.a.name) : []);
      const drawn = shown.filter((d) => d.on);
      layout = { k: zk, kt, shown };
      drawMarkers(drawn, k, before);
      drawNames(drawn, kt, before);
      const groups = writeCities(cities, k);
      const boxes = drawn.flatMap(({ on }) => [on.mark, on.label]);
      const lines = drawn.flatMap(({ on }) => [on.leader, on.tether].filter(Boolean));
      moveCities(groups, ClimbMap.placeCities(cities, { boxes, lines }, { ...bounds, ...cityOpts }));
      drawSelected();
      place();
    }

    const key = (d) => d.a.name;
    const symbol = (g, d) => ClimbMap.drawSymbol(g, d.kind, ClimbMap.rockColour(d.a, theme), theme, d.scale);

    // The markers, and the leader lines of those moved off their point. `before` has the names of the
    // areas drawn last time: the others get the class "new", for the web page to fade in.
    function drawMarkers(drawn, k, before) {
      const lead = theme.leader;
      leaderLayer.selectAll("g.leader")
        .data(drawn.filter((d) => d.on.leader), key)
        .join((enter) => {
          const g = enter.append("g").attr("class", "leader");
          g.append("path").attr("fill", "none").attr("vector-effect", "non-scaling-stroke");
          g.append("circle");
          return g;
        })
        .call((g) => g.select("path").attr("stroke", lead.stroke).attr("stroke-width", lead.width))
        .call((g) => g.select("circle").attr("r", lead.dotRadius * k).attr("fill", lead.stroke));

      // Lowest rank drawn first, so higher ranks stay on top.
      markerLayer.selectAll("g.marker")
        .data(drawn.slice().reverse(), key)
        .join((enter) => enter.append("g").attr("class", "marker")
          .on("pointerenter", (event, d) => { highlight(d.a.name); onHover(d.a.name); })
          .on("pointerleave", () => { highlight(null); onHover(null); })
          .on("click", (event, d) => onSelect(d.a.name)))
        .classed("new", (d) => !before.has(d.a.name))
        .each(function (d) { symbol(d3.select(this), d); })
        .order();
    }

    // The names, each where labels.js put it, with its details under it if they fit.
    function drawNames(drawn, kt, before) {
      const t = theme.label;
      labelLayer.selectAll("g.label")
        .data(drawn, key)
        .join((enter) => enter.append("g").attr("class", "label"))
        .classed("new", (d) => !before.has(d.a.name))
        .attr("display", null)
        .each(function (d) {
          d.node = this;
          const g = d3.select(this);
          const { spot, size: form, detail, tether, label } = d.on;
          const lines = d.forms[form].lines.map((text) => ({ text, kind: "name" }));
          if (detail) lines.push(...detailLines(d.a));
          const heights = writeLabel(g, lines, kt, tierType(d.a), d.forms[form].lineH);
          moveLabel(g, heights, spot, label.x1 - label.x0);
          // A name moved away from its marker: a tether from the marker's edge to the name.
          g.selectAll("line.tether")
            .data(tether ? [tether] : [])
            .join("line").attr("class", "tether")
            .attr("x1", (c) => c.x1.toFixed(1)).attr("y1", (c) => c.y1.toFixed(1))
            .attr("x2", (c) => c.x2.toFixed(1)).attr("y2", (c) => c.y2.toFixed(1))
            .attr("stroke", t.tether.stroke).attr("stroke-width", t.tether.width)
            .lower();
        });
    }

    const xy = (pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
    // A name is laid out next to its marker's spot at the layout's scale; this moves it to where that
    // marker is on screen now.
    const shift = (d) => `translate(${xy([d.sq[0] - d.q[0], d.sq[1] - d.q[1]])})`;

    // Put the markers, leader lines and names on screen for the current view. They were laid out at
    // scale layout.k, and the map is now view.k / layout.k times that size: each marker's spot and true
    // point scale with the map, and each name moves with its marker.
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
      selectLayer.selectChildren("g").attr("transform", (d) => `translate(${xy(d.sq)})`);
      cityLayer.selectAll("g.city").attr("transform", (d) => `translate(${xy(at([d.x, d.y]))})`);
      labelLayer.selectAll("g.label").attr("transform", shift);
      placeHover();
    }

    const find = (name) => (name != null && layout ? layout.shown.find((d) => d.a.name === name) : undefined);

    // A ring around area d's marker, in the group `g` centred on it. An area that waits for room has no
    // marker on the map, so it gets one here.
    function ring(g, d, width) {
      if (!d.on) symbol(g.append("g"), d);
      g.append("circle").attr("r", (d.r + 3).toFixed(1))
        .attr("fill", "none").attr("stroke", theme.label.ring).attr("stroke-width", width);
    }

    // The ring around the selected area's marker, if that area is among those shown.
    function drawSelected() {
      selectLayer.selectAll("*").remove();
      const d = find(selected);
      if (d) ring(selectLayer.append("g").datum(d), d, theme.label.selectedWidth);
    }

    function select(name) {
      selected = name;
      drawSelected();
      place();
    }

    const textWidth = (text, fontSize, weight, italic) => {
      ruler.font = `${italic ? "italic " : ""}${weight} ${fontSize}px ${theme.label.font}`;
      return ruler.measureText(text).width;
    };
    const tierType = (a) => theme.label.tiers[a.tier] || theme.label.tiers[1];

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

    // The details under a name: the crags the area includes (if any), then its styles, primary first.
    const detailLines = (a) => [
      ...(a.includes.length ? [{ text: a.includes.join(" · "), kind: "includes" }] : []),
      { text: a.styles.join(" · "), kind: "styles" },
    ];

    // The block a name takes up with the details under it.
    function withDetails(a, form, kt) {
      const fontSize = tierType(a).subSize * kt;
      const lines = detailLines(a);
      const widths = lines.map((l) => textWidth(l.text, fontSize, 400, l.kind === "includes") + theme.label.haloWidth);
      return { w: Math.max(form.w, ...widths), h: form.h + lines.length * fontSize * 1.25, lineH: form.lineH };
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
          .attr("font-weight", name ? ts.nameWeight : 400)
          .attr("font-style", line.kind === "includes" ? "italic" : null)
          .attr("fill", name ? ts.nameInk : t.subInk)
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

    // Draw the cities' squares and names, and measure the names: sets each city's w and h.
    function writeCities(cities, k) {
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
      return groups;
    }

    // Put each city's name at its spot; a city with none is hidden, square and name.
    function moveCities(groups, spots) {
      groups.each(function (d, i) {
        const s = spots[i];
        const g = d3.select(this).attr("display", s ? null : "none");
        if (!s) return;
        const inset = theme.label.haloWidth / 2;
        const x = s.align === "start" ? s.x + inset : s.align === "end" ? s.x + d.w - inset : s.x + d.w / 2;
        g.select("text").attr("text-anchor", s.align)
          .attr("x", (x - d.x).toFixed(1)).attr("y", (s.y + d.h * 0.8 - d.y).toFixed(1));
      });
    }

    // Half the side of a city's square, its outline included.
    const citySize = (k) => (theme.city.size * k + theme.city.strokeWidth) / 2;

    // Show which marker an area is: a ring around it, and its facts on a plate beside it, in place
    // of its name on the map. For hovering a marker, and on the web page a row of the area list.
    // Null clears it.
    function highlight(name) {
      hoverLayer.selectAll("*").remove();
      if (hovered) d3.select(hovered.node).attr("display", null);
      hovered = find(name) || null;
      const d = hovered;
      if (!d) return;
      const t = theme.label;
      const { padX, padY, edge } = t.hover;
      ring(hoverLayer.append("g").attr("transform", `translate(${xy(d.q)})`), d, t.ringWidth);
      const rect = hoverLayer.append("rect");
      const g = hoverLayer.append("g");
      const heights = writeLabel(g, hoverLines(d.a), layout.kt, t.hover);
      const w = Math.max(...g.selectAll("text").nodes().map((n) => n.getComputedTextLength())) + t.haloWidth;
      const plate = { w: w + 2 * padX, h: heights.reduce((s, v) => s + v, 0) + 2 * padY, lineH: heights[0] + 2 * padY };
      rect.attr("width", plate.w.toFixed(1)).attr("height", plate.h.toFixed(1)).attr("rx", 4)
        .attr("fill", t.plate).attr("stroke", edge).attr("stroke-width", 0.8);
      hoverPlate = { rect, g, heights, plate, w };
      placeHover();
    }

    // Put the ring and the plate where the highlighted marker is on screen now, the plate inside the
    // part of the map on screen. Runs again whenever the map moves, so a drag can't carry the plate
    // off the edge. With the marker itself off screen there is no plate: at the edge of the window
    // it would look like the facts of a place that is there.
    function placeHover() {
      const d = hovered;
      if (!d) return;
      const t = theme.label;
      const { rect, g, heights, plate, w } = hoverPlate;
      const onScreen = d.sq[0] >= 0 && d.sq[0] <= size[0] && d.sq[1] >= 0 && d.sq[1] <= size[1];
      hoverLayer.attr("transform", shift(d));
      rect.attr("display", onScreen ? null : "none");
      g.attr("display", onScreen ? null : "none");
      // Its name on the map makes way for the plate.
      d3.select(d.node).attr("display", onScreen ? "none" : null);
      if (!onScreen) return;
      // The part of the map on screen, in layout coordinates.
      const dx = d.sq[0] - d.q[0];
      const dy = d.sq[1] - d.q[1];
      const spot = ClimbMap.hoverSpot({ x: d.q[0], y: d.q[1], box: d.box }, plate,
        { x0: t.pad - dx, y0: t.pad - dy, x1: size[0] - t.pad - dx, y1: size[1] - t.pad - dy }, t.gap + 3);
      rect.attr("x", spot.x.toFixed(1)).attr("y", spot.y.toFixed(1));
      moveLabel(g, heights, { x: spot.x + t.hover.padX, y: spot.y + t.hover.padY, align: "start" }, w);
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
