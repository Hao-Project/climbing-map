// Web page: puts the shared renderer's map in the page, keeps it fitted to the window, fills
// the legend, and runs the "show top N" slider and pan and zoom.
{
  const pane = document.getElementById("map");
  const fail = (msg) => {
    const p = document.createElement("p");
    p.className = "error";
    p.textContent = msg;
    document.getElementById("panel").prepend(p);
  };

  // One legend row: a small SVG symbol drawn by the shared renderer, then its label.
  const legendRow = (list, label, draw) => {
    const li = document.createElement("li");
    const svg = d3.select(li).append("svg").attr("width", 20).attr("height", 20).attr("viewBox", "-10 -10 20 20")
      .attr("aria-hidden", "true");
    draw(svg);
    li.append(label);
    list.append(li);
  };

  function fillLegend(theme) {
    const types = document.getElementById("legend-type");
    const rocks = document.getElementById("legend-rock");
    types.replaceChildren();
    rocks.replaceChildren();
    for (const t of ClimbMap.TYPES) {
      legendRow(types, t.label, (svg) => ClimbMap.drawSymbol(svg, t.kind, theme.legendInk, theme));
    }
    // Rock is shown as a square swatch, so the legend doesn't suggest a climbing type.
    for (const g of ClimbMap.ROCK_GROUPS) {
      legendRow(rocks, g.label, (svg) => svg.append("rect").attr("x", -6).attr("y", -6).attr("width", 12)
        .attr("height", 12).attr("rx", 2.5).attr("fill", theme.rock[g.key]));
    }
  }

  // "Show top N": a slider that moves in steps, one per stop in build/ranked-areas.json (10, 20,
  // 30, 40, 50, 75, all). Each stop ends a group in ranking.yaml, so a range of ranks such as
  // 41–50 is shown whole or not at all. It starts at all (DESIGN.md, Behaviour).
  function setupTopN(map, { stops, areas }) {
    const range = document.getElementById("top-n-range");
    const ticks = document.getElementById("top-n-ticks");
    const count = document.getElementById("top-n-count");
    const total = areas.length;
    const last = stops.length - 1;

    function show() {
      const i = Number(range.value);
      const n = stops[i];
      const shown = areas.filter((a) => a.rank_max <= n);
      map.setAreas(shown);
      count.textContent = n >= total ? `All ${total} areas` : `${shown.length} of ${total} areas`;
      range.setAttribute("aria-valuetext", n >= total ? `all ${total} areas` : `top ${n} areas`);
      range.style.setProperty("--p", i / last);
      ticks.querySelectorAll("span").forEach((t, j) => t.classList.toggle("on", j === i));
    }

    range.max = last;
    range.value = last;
    stops.forEach((n, i) => {
      const t = document.createElement("span");
      t.textContent = n >= total ? "All" : n;
      t.style.setProperty("--p", i / last);
      t.addEventListener("click", () => { range.value = i; show(); });
      ticks.append(t);
    });
    range.addEventListener("input", show);
    document.getElementById("top-n").hidden = false;
    show();
  }

  // Pan and zoom (DESIGN.md, Behaviour), with d3.zoom: scroll or pinch to zoom, drag to pan,
  // double-click to zoom in (shift-double-click to zoom out), and the buttons in the map's corner.
  // While a gesture runs the base map scales and the markers and labels move with it, keeping
  // their size; when it ends they are spread and placed again for the new scale. Zoom runs from 1
  // (the whole lower 48) to MAX_ZOOM, and the map can't be panned past the edges of the lower 48.
  // Returns the function that fits the map to the pane, which keeps the view when the pane resizes.
  const MAX_ZOOM = 8;

  function setupZoom(map, svgNode) {
    const svg = d3.select(svgNode);
    const zoomIn = document.getElementById("zoom-in");
    const zoomOut = document.getElementById("zoom-out");
    const reset = document.getElementById("zoom-reset");

    const zoom = d3.zoom()
      .scaleExtent([1, MAX_ZOOM])
      .on("zoom", (event) => {
        const t = event.transform;
        map.setTransform(t);
        pane.classList.toggle("zoomed", t.k > 1);
        zoomIn.disabled = t.k >= MAX_ZOOM - 1e-6;
        zoomOut.disabled = reset.disabled = t.k <= 1 + 1e-6;
      })
      .on("end", () => map.relayout());
    svg.call(zoom);

    const animate = () => svg.transition().duration(250);
    zoomIn.addEventListener("click", () => animate().call(zoom.scaleBy, 2));
    zoomOut.addEventListener("click", () => animate().call(zoom.scaleBy, 0.5));
    reset.addEventListener("click", () => animate().call(zoom.transform, d3.zoomIdentity));
    zoomOut.disabled = reset.disabled = true;
    document.getElementById("zoom-controls").hidden = false;

    // Fit the map to the pane. When zoomed in, the place at the centre of the view stays at the
    // centre, at the same zoom.
    let last = null;
    return function fit() {
      const w = pane.clientWidth;
      const h = pane.clientHeight;
      if (!(w > 0 && h > 0)) return;
      const t = d3.zoomTransform(svgNode);
      const centre = last && t.k > 1 ? map.projection.invert(t.invert([last[0] / 2, last[1] / 2])) : null;
      zoom.translateExtent([[0, 0], [w, h]]);
      map.render(w, h);
      last = [w, h];
      if (centre) svg.call(zoom.translateTo, ...map.projection(centre));
    };
  }

  if (!window.d3 || !window.topojson || !window.GEO || !window.AREAS || !window.ClimbMap) {
    fail("The map could not load one of its files. Rebuild with `make web`.");
  } else {
    const theme = ClimbMap.themes[ClimbMap.defaultTheme];
    pane.style.setProperty("--map-bg", theme.background);
    const map = ClimbMap.createMap(document.getElementById("map-svg"), { geo: window.GEO, theme });
    setupTopN(map, window.AREAS);
    fillLegend(theme);
    const fit = setupZoom(map, document.getElementById("map-svg"));
    const mapResize = new ResizeObserver(fit);
    mapResize.observe(pane);
  }
}
