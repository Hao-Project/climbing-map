// Web page: puts the shared renderer's map in the page, keeps it fitted to the window, fills
// the legend, and runs the "show top N" slider.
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

  if (!window.d3 || !window.topojson || !window.GEO || !window.AREAS || !window.ClimbMap) {
    fail("The map could not load one of its files. Rebuild with `make web`.");
  } else {
    const theme = ClimbMap.themes[ClimbMap.defaultTheme];
    pane.style.setProperty("--map-bg", theme.background);
    const map = ClimbMap.createMap(document.getElementById("map-svg"), { geo: window.GEO, theme });
    setupTopN(map, window.AREAS);
    fillLegend(theme);
    const draw = () => map.render(pane.clientWidth, pane.clientHeight);
    const mapResize = new ResizeObserver(draw);
    mapResize.observe(pane);
  }
}
