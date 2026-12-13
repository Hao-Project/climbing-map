// Shared renderer: draws the map into an <svg>. The web page uses it now; the poster will use the
// same code, so nothing here may depend on the web page's controls or layout.
//
//   const map = ClimbMap.createMap(svgElement, { geo, theme });
//   map.render(width, height);   // fit the lower 48 to this size and draw; call again on resize
//   map.setTheme(theme);
//
// `geo` is build/geo/lower48.json (TopoJSON with one object, `states`). Needs d3 and topojson-client.
(function () {
  function createMap(svgNode, { geo, theme }) {
    const svg = d3.select(svgNode);
    const land = topojson.merge(geo, geo.objects.states.geometries);
    const borders = topojson.mesh(geo, geo.objects.states, (a, b) => a !== b);

    // Albers equal-area conic with d3's lower-48 defaults: standard parallels 29.5° and 45.5° N,
    // central meridian 96° W. Only the scale and translation change with the size.
    const projection = d3.geoAlbers();
    const path = d3.geoPath(projection);

    svg.selectAll("*").remove();
    const bg = svg.append("rect").attr("class", "background");
    const base = svg.append("g").attr("class", "base");
    const landPath = base.append("path").attr("class", "land");
    const borderPath = base.append("path").attr("class", "borders").attr("fill", "none");
    const coastPath = base.append("path").attr("class", "coast").attr("fill", "none");
    // Line widths stay the same at any scale, including when the web page zooms (later).
    base.selectAll("path").attr("vector-effect", "non-scaling-stroke").attr("stroke-linejoin", "round");

    function setTheme(t) {
      theme = t;
      bg.attr("fill", t.background);
      landPath.attr("fill", t.land);
      borderPath.attr("stroke", t.border).attr("stroke-width", t.borderWidth);
      coastPath.attr("stroke", t.coast).attr("stroke-width", t.coastWidth);
    }

    function render(width, height) {
      if (!(width > 0 && height > 0)) return;
      const pad = Math.max(12, 0.04 * Math.min(width, height));
      projection.fitExtent([[pad, pad], [width - pad, height - pad]], land);
      svg.attr("viewBox", `0 0 ${width} ${height}`).attr("width", width).attr("height", height);
      bg.attr("width", width).attr("height", height);
      landPath.attr("d", path(land));
      borderPath.attr("d", path(borders));
      coastPath.attr("d", path(land));
    }

    setTheme(theme);
    return { render, setTheme, projection };
  }

  window.ClimbMap = Object.assign(window.ClimbMap || {}, { createMap });
})();
