// Shared renderer: draws the map into an <svg>. The web page uses it now; the poster will use the
// same code, so nothing here may depend on the web page's controls or layout.
//
//   const map = ClimbMap.createMap(svgElement, { geo, theme });
//   map.setAreas(areas);         // the areas to show: entries of build/ranked-areas.json's `areas`
//   map.render(width, height);   // fit the lower 48 to this size and draw; call again on resize
//   map.setTheme(theme);
//
// `geo` is build/geo/lower48.json (TopoJSON with one object, `states`). Needs d3, topojson-client,
// symbols.js and spread.js.
//
// Markers that would overlap are spread apart (spread.js): the higher-ranked one keeps its true
// point, and a marker moved clear of its own point gets a leader line back to it.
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

    svg.selectAll("*").remove();
    const bg = svg.append("rect").attr("class", "background");
    const base = svg.append("g").attr("class", "base");
    const landPath = base.append("path").attr("class", "land");
    const borderPath = base.append("path").attr("class", "borders").attr("fill", "none");
    const coastPath = base.append("path").attr("class", "coast").attr("fill", "none");
    // Line widths stay the same at any scale, including when the web page zooms (later).
    base.selectAll("path").attr("vector-effect", "non-scaling-stroke").attr("stroke-linejoin", "round");
    const leaderLayer = svg.append("g").attr("class", "leaders");
    const markerLayer = svg.append("g").attr("class", "markers");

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

    function drawMarkers() {
      if (!size) return;
      const [x0, , x1] = path.bounds(land).flat();
      const k = Math.max(0.6, Math.min(1.3, (x1 - x0) / BASE_WIDTH));
      const shown = areas
        .map((a) => ({ a, p: projection([a.lon, a.lat]), kind: ClimbMap.kindOf(a.types) }))
        .filter((d) => d.p);
      for (const d of shown) d.r = ClimbMap.symbolRadius(d.kind, theme, k);
      const at = ClimbMap.spread(shown.map((d) => ({ x: d.p[0], y: d.p[1], r: d.r })),
        { width: size[0], height: size[1], gap: theme.marker.gap });
      shown.forEach((d, i) => { d.q = at[i]; });
      const key = (d) => d.a.name;
      const xy = (pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;

      // A leader line only once the marker no longer covers its own true point.
      const lead = theme.leader;
      leaderLayer.selectAll("g.leader")
        .data(shown.filter((d) => Math.hypot(d.q[0] - d.p[0], d.q[1] - d.p[1]) > d.r), key)
        .join((enter) => {
          const g = enter.append("g").attr("class", "leader");
          g.append("path").attr("fill", "none").attr("vector-effect", "non-scaling-stroke");
          g.append("circle");
          return g;
        })
        .call((g) => g.select("path").attr("d", (d) => `M${xy(d.p)}L${xy(d.q)}`)
          .attr("stroke", lead.stroke).attr("stroke-width", lead.width))
        .call((g) => g.select("circle").attr("cx", (d) => d.p[0].toFixed(1)).attr("cy", (d) => d.p[1].toFixed(1))
          .attr("r", lead.dotRadius * k).attr("fill", lead.stroke));

      // Lowest rank drawn first, so higher ranks stay on top (step 2), though spread markers no longer overlap.
      markerLayer.selectAll("g.marker")
        .data(shown.slice().reverse(), key)
        .join((enter) => {
          const g = enter.append("g").attr("class", "marker");
          g.append("title");
          return g;
        })
        .attr("transform", (d) => `translate(${xy(d.q)})`)
        .each(function (d) {
          ClimbMap.drawSymbol(d3.select(this), d.kind, ClimbMap.rockColour(d.a, theme), theme, k);
        })
        .order()
        .select("title").text((d) => `${d.a.name}, ${d.a.state} · rank ${d.a.rank_label} · ${d.a.rock.join(", ")}`);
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

    setTheme(theme);
    return { render, setTheme, setAreas, projection };
  }

  window.ClimbMap = Object.assign(window.ClimbMap || {}, { createMap });
})();
