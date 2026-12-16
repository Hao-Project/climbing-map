// Shared renderer: draws the map into an <svg>. The web page uses it now; the poster will use the
// same code, so nothing here may depend on the web page's controls or layout.
//
//   const map = ClimbMap.createMap(svgElement, { geo, theme });
//   map.setAreas(areas);         // the areas to show: entries of build/ranked-areas.json's `areas`
//   map.render(width, height);   // fit the lower 48 to this size and draw; call again on resize
//   map.setTheme(theme);
//   map.setTransform(t);         // pan and zoom: t is { k, x, y }, like a d3.zoom transform
//   map.relayout();              // spread the markers and place the labels again for t's scale
//
// `geo` is build/geo/lower48.json (TopoJSON with one object, `states`). Needs d3, topojson-client,
// symbols.js, spread.js and labels.js.
//
// Markers that would overlap are spread apart (spread.js): the higher-ranked one keeps its true
// point, and a marker moved clear of its own point gets a leader line back to it. Each marker has a
// label (name, `includes` callout, style line), placed in rank order beside its marker where it
// covers nothing (labels.js). A label with no room for all its lines shows just the name; one with
// no room even for that is hidden. Either way the full label shows while its marker is hovered.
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

  function createMap(svgNode, { geo, theme }) {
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
    const leaderLayer = svg.append("g").attr("class", "leaders");
    const markerLayer = svg.append("g").attr("class", "markers");
    const labelLayer = svg.append("g").attr("class", "labels").attr("pointer-events", "none");
    const hoverLayer = svg.append("g").attr("class", "hover-label").attr("pointer-events", "none");
    let labelInfo = new Map();   // area name → its label's lines, sizes and spot, for hover
    let hovered = null;          // the label info whose full label is showing on hover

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
        d.r = ClimbMap.symbolRadius(d.kind, theme, k);
        d.box = ClimbMap.symbolBox(d.kind, theme, k);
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
          g.append("title");
          g.on("pointerenter", (event, d) => showHoverLabel(d.a.name)).on("pointerleave", hideHoverLabel);
          return g;
        })
        .each(function (d) {
          ClimbMap.drawSymbol(d3.select(this), d.kind, ClimbMap.rockColour(d.a, theme), theme, k);
        })
        .order()
        .select("title").text((d) => `${d.a.name}, ${d.a.state} · rank ${d.a.rank_label} · ${d.a.rock.join(", ")}`);

      drawLabels(shown, k, zk);
      layout = { k: zk, shown };
      place();
    }

    const xy = (pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;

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
      const shift = (d) => `translate(${xy([d.sq[0] - d.q[0], d.sq[1] - d.q[1]])})`;
      labelLayer.selectAll("g.label").attr("transform", shift);
      if (hovered) hoverLayer.attr("transform", shift(hovered.d));
    }

    // A label's lines: the name, the crags it includes (if any) and its styles, primary first.
    function labelLines(a) {
      const lines = [{ text: a.name, kind: "name" }];
      if (a.includes.length) lines.push({ text: a.includes.join(" · "), kind: "includes" });
      lines.push({ text: a.styles.join(" · "), kind: "styles" });
      return lines;
    }

    // Write a label's lines into `g` (a <g>), styled by the theme; returns the line heights.
    function writeLabel(g, lines, kt) {
      const t = theme.label;
      g.selectAll("text").remove();
      return lines.map((line) => {
        const name = line.kind === "name";
        const fontSize = (name ? t.nameSize : t.subSize) * kt;
        g.append("text")
          .text(line.text)
          .attr("font-family", t.font)
          .attr("font-size", fontSize.toFixed(2))
          .attr("font-weight", name ? t.nameWeight : 400)
          .attr("font-style", line.kind === "includes" ? "italic" : null)
          .attr("fill", name ? t.nameInk : t.subInk)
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

    function drawLabels(shown, k, zk) {
      const kt = Math.max(0.85, Math.min(1.15, k));
      hideHoverLabel();
      const groups = labelLayer.selectAll("g.label")
        .data(shown, (d) => d.a.name)
        .join((enter) => enter.append("g").attr("class", "label"))
        .attr("display", null);
      // Write every label, then measure it: text has to be in the page, and shown, to be measured.
      const infos = [];
      groups.each(function (d) {
        const g = d3.select(this);
        const lines = labelLines(d.a);
        const heights = writeLabel(g, lines, kt);
        const widths = g.selectAll("text").nodes().map((n) => n.getComputedTextLength() + theme.label.haloWidth);
        // Two sizes to try: the full label, then the name alone (labels.js).
        const sizes = [
          { w: Math.max(...widths), h: heights.reduce((s, v) => s + v, 0), lineH: heights[0], lines: lines.length },
          { w: widths[0], h: heights[0], lineH: heights[0], lines: 1 },
        ];
        infos.push({ d, lines, heights, sizes });
      });
      const byName = new Map(infos.map((info) => [info.d.a.name, info]));
      const ordered = shown.map((d) => byName.get(d.a.name));
      const spots = ClimbMap.placeLabels(
        ordered.map((info) => ({ x: info.d.q[0], y: info.d.q[1], box: info.d.box, sizes: info.sizes })),
        {
          markers: shown.map((d) => ({ x: d.q[0], y: d.q[1], box: d.box })),
          leaders: shown.filter((d) => d.leader).map((d) => ({ x1: d.p[0], y1: d.p[1], x2: d.q[0], y2: d.q[1] })),
          width: size[0] * zk, height: size[1] * zk, gap: theme.label.gap, pad: theme.label.pad,
        });
      ordered.forEach((info, i) => Object.assign(info, spots[i], { kt }));
      labelInfo = byName;
      groups.each(function (d) {
        const info = byName.get(d.a.name);
        info.node = this;
        if (info.spot) moveLabel(d3.select(this), info, info.spot, info.sizes[info.size]);
        else d3.select(this).attr("display", "none");
      });
    }

    // While a marker whose label is hidden or shortened is hovered, show its full label on top, on
    // a light ground.
    function showHoverLabel(name) {
      const info = labelInfo.get(name);
      hideHoverLabel();
      if (!info || (info.spot && info.size === 0)) return;
      hovered = info;
      d3.select(info.node).attr("display", "none");   // the name-only label, while the full one shows
      hoverLayer.attr("transform", d3.select(info.node).attr("transform"));
      const full = info.sizes[0];
      hoverLayer.append("rect")
        .attr("x", (info.hover.x - 2).toFixed(1)).attr("y", (info.hover.y - 1).toFixed(1))
        .attr("width", (full.w + 4).toFixed(1)).attr("height", (full.h + 2).toFixed(1))
        .attr("rx", 3).attr("fill", theme.label.halo).attr("fill-opacity", 0.92);
      const g = hoverLayer.append("g");
      writeLabel(g, info.lines, info.kt);
      moveLabel(g, info, info.hover, full);
    }

    function hideHoverLabel() {
      hoverLayer.selectAll("*").remove();
      if (hovered && hovered.spot) d3.select(hovered.node).attr("display", null);
      hovered = null;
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
    return { render, setTheme, setAreas, setTransform, relayout, projection };
  }

  window.ClimbMap = Object.assign(window.ClimbMap || {}, { createMap });
})();
