// Web page: puts the shared renderer's map in the page, keeps it fitted to the window, fills
// the legend, the list of areas and the details card, and runs the "show top N" slider, pan and
// zoom, and the lens.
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

  // Each tier's ranks, from build/ranked-areas.json's groups: { 1: "1–20", ... }.
  const tierRanks = (groups) => Object.fromEntries([1, 2, 3].map((tier) => {
    const gs = groups.filter((g) => g.tier === tier);
    return [tier, `${Math.min(...gs.map((g) => g.rank_min))}–${Math.max(...gs.map((g) => g.rank_max))}`];
  }));

  function fillLegend(theme, groups) {
    const types = document.getElementById("legend-type");
    const tiers = document.getElementById("legend-tier");
    const rocks = document.getElementById("legend-rock");
    types.replaceChildren();
    tiers.replaceChildren();
    rocks.replaceChildren();
    const cities = document.getElementById("legend-city");
    cities.replaceChildren();
    const ranks = tierRanks(groups);
    for (const tier of [1, 2, 3]) {
      legendRow(tiers, `${ClimbMap.TIER_NAMES[tier]}, ${ranks[tier]}`,
        (svg) => ClimbMap.drawSymbol(svg, "route", theme.legendInk, theme, theme.marker.tierScale[tier]));
    }
    for (const t of ClimbMap.TYPES) {
      legendRow(types, t.label, (svg) => ClimbMap.drawSymbol(svg, t.kind, theme.legendInk, theme));
    }
    // Rock is shown as a square swatch, so the legend doesn't suggest a climbing type.
    for (const g of ClimbMap.ROCK_GROUPS) {
      legendRow(rocks, g.label, (svg) => svg.append("rect").attr("x", -6).attr("y", -6).attr("width", 12)
        .attr("height", 12).attr("rx", 2.5).attr("fill", theme.rock[g.key]));
    }
    legendRow(cities, "Major city", (svg) => ClimbMap.drawCity(svg, theme, 1.5));
  }

  // The list of areas (DESIGN.md, Behaviour): the areas on the map, one section per group of ranks
  // in ranking.yaml (Iconic 1–20, Major 21–30, ..., Regional 76–100), each under a heading that
  // stays at the top of the list while its rows scroll past. The top 20 are listed by rank; the
  // areas of a range, which have no order, from west to east. Hovering a row (or focusing it) rings
  // its marker and shows its facts; hovering a marker marks its row and, once the pointer has
  // rested there REVEAL_DELAY ms, scrolls the row to the middle of the list if it is out of view.
  // Clicking a row (or pressing Enter or Space on it) calls `onSelect(name)`.
  // Returns { update(shown), mark(name), select(name), hold(change), focus(name) }.
  const REVEAL_DELAY = 150;   // so the list doesn't jump for every marker the pointer passes over

  function setupList(theme, groups, highlight, onSelect) {
    const root = document.getElementById("area-list");
    const rows = new Map();   // area name → its <li>
    let on = null;
    let selected = null;      // the name of the area selected
    let reveal = 0;

    function mark(name, scroll = true) {
      clearTimeout(reveal);
      if (on) on.classList.remove("on");
      on = name != null ? rows.get(name) || null : null;
      if (!on) return;
      on.classList.add("on");
      const li = on;
      if (scroll) reveal = setTimeout(() => centre(li), REVEAL_DELAY);
    }

    // Mark the selected area's row, and bring it into view; null for none.
    function select(name) {
      clearTimeout(reveal);
      const old = rows.get(selected);
      if (old) { old.classList.remove("selected"); old.removeAttribute("aria-current"); }
      selected = name;
      const li = rows.get(name);
      if (!li) return;
      li.classList.add("selected");
      li.setAttribute("aria-current", "true");
      centre(li);
    }

    // Run `change`, which may move the top of the list (the card above it opening, closing or
    // changing height), and scroll the list by as much, so its rows stay where they are on screen.
    function hold(change) {
      const top = root.getBoundingClientRect().top;
      change();
      root.scrollTop += root.getBoundingClientRect().top - top;
    }

    // Scroll the list so the row is in the middle, unless it is in view already, below its
    // section's heading.
    function centre(li) {
      const box = root.getBoundingClientRect();
      const r = li.getBoundingClientRect();
      const head = li.closest("section").querySelector("h2").getBoundingClientRect().height;
      if (r.top >= box.top + head && r.bottom <= box.bottom) return;
      root.scrollTop += r.top - box.top - (root.clientHeight - r.height) / 2;
    }

    function row(a, ranked) {
      const li = document.createElement("li");
      li.className = `t${a.tier}`;
      li.tabIndex = 0;
      if (ranked) {
        const rank = document.createElement("span");
        rank.className = "rank";
        rank.textContent = a.rank_label;
        li.append(rank);
      }
      const svg = d3.select(li).append("svg").attr("width", 16).attr("height", 16).attr("viewBox", "-10 -10 20 20")
        .attr("aria-hidden", "true");
      ClimbMap.drawSymbol(svg, ClimbMap.kindOf(a.types), ClimbMap.rockColour(a, theme), theme, theme.marker.tierScale[a.tier]);
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = a.name;
      const state = document.createElement("span");
      state.className = "state";
      state.textContent = a.state;
      li.append(name, state);
      const enter = () => { highlight(a.name); mark(a.name, false); };
      const leave = () => { highlight(null); mark(null); };
      li.addEventListener("pointerenter", enter);
      li.addEventListener("pointerleave", leave);
      li.addEventListener("focus", enter);
      // Clicking a marker takes the focus off a row, but the marker's own highlight stays.
      li.addEventListener("blur", () => { if (on === li) leave(); });
      li.addEventListener("click", () => onSelect(a.name));
      li.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();   // Space would scroll the list
        onSelect(a.name);
      });
      rows.set(a.name, li);
      return li;
    }

    function update(shown) {
      clearTimeout(reveal);
      root.replaceChildren();
      rows.clear();
      on = null;
      for (const g of groups) {
        const members = shown.filter((a) => a.rank_min >= g.rank_min && a.rank_max <= g.rank_max);
        if (!members.length) continue;
        const section = document.createElement("section");
        const h = document.createElement("h2");
        const ranks = document.createElement("span");
        ranks.textContent = g.label;
        h.append(`${ClimbMap.TIER_NAMES[g.tier]} `, ranks);
        members.sort(g.ranked ? (a, b) => a.rank_min - b.rank_min : (a, b) => a.lon - b.lon);
        const list = document.createElement(g.ranked ? "ol" : "ul");
        for (const a of members) list.append(row(a, g.ranked));
        section.append(h, list);
        root.append(section);
      }
      if (rows.has(selected)) select(selected);
    }
    const focus = (name) => { const li = rows.get(name); if (li) li.focus({ preventScroll: true }); };
    return { update, mark, select, hold, focus };
  }

  // The details card (DESIGN.md, Behaviour): everything about the area selected, at the top of the
  // panel in place of the hint. Clicking a marker or a row of the list opens it; it stays until
  // another area is selected, it is closed (×, or Esc), or the slider takes the area off the map.
  // Returns { open(name), close(), update(shown) }.
  function setupCard(theme, areas, map, list) {
    const card = document.getElementById("card");
    const hint = document.getElementById("hint");
    const byName = new Map(areas.map((a) => [a.name, a]));
    let current = null;

    function fill(a) {
      ClimbMap.drawSymbol(d3.select("#card-symbol"), ClimbMap.kindOf(a.types), ClimbMap.rockColour(a, theme), theme);
      const state = document.createElement("span");
      state.textContent = a.state;
      document.getElementById("card-name").replaceChildren(`${a.name} `, state);
      document.getElementById("card-rank").textContent = ClimbMap.rankText(a);
      const facts = [
        ["Includes", a.includes.join(", ")],
        ["Rock", a.rock.join(", ")],
        ["Style", a.styles.join(", ")],
        ["Pitches", a.pitches.join(" and ")],
        ["Features", a.features.join(", ")],
        ["Season", a.season],
        ["Known for", a.known_for],
      ].filter(([, value]) => value);
      document.getElementById("card-facts").replaceChildren(...facts.flatMap(([label, value]) => {
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        return [dt, dd];
      }));
      document.getElementById("card-text").textContent = a.description;
      // Not called "source": the page is where the coordinates come from, not the description.
      const link = document.getElementById("card-link");
      const host = new URL(a.source).hostname.replace(/^www\./, "");
      link.textContent = `See it on ${host === "openbeta.io" ? "OpenBeta" : host} ↗`;
      link.href = a.source;
    }

    function open(name) {
      const a = byName.get(name);
      if (!a) return;
      if (name !== current) list.hold(() => { fill(a); card.hidden = false; hint.hidden = true; });
      current = name;
      map.select(name);
      list.select(name);
    }

    function close() {
      if (current == null) return;
      list.hold(() => { card.hidden = true; hint.hidden = false; });
      current = null;
      map.select(null);
      list.select(null);
    }

    // Closing from the keyboard with the focus in the card hands it back to the area's row, rather
    // than losing it with the card.
    function closeByKey() {
      const name = current;
      const inside = card.contains(document.activeElement);
      close();
      if (inside) list.focus(name);
    }

    // Double-clicking a row near the top of the list: the first click opens the card there, which
    // can put the link under the pointer. The second click must not follow it.
    document.getElementById("card-link").addEventListener("click", (event) => { if (event.detail > 1) event.preventDefault(); });
    document.getElementById("card-close").addEventListener("click", (event) => (event.detail ? close() : closeByKey()));
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeByKey(); });
    const update = (shown) => { if (current != null && !shown.some((a) => a.name === current)) close(); };
    return { open, close, update };
  }

  // "Show top N": a slider that moves in steps, one per stop in build/ranked-areas.json (10, 20,
  // 30, 40, 50, 75, all). Each stop ends a group in ranking.yaml, so a range of ranks such as
  // 41–50 is shown whole or not at all. It starts at all (DESIGN.md, Behaviour).
  function setupTopN(map, list, card, { stops, areas }) {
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
      list.update(shown);
      card.update(shown);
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
      .clickDistance(4)   // a click on a marker still counts if the pointer slips a little
      .on("zoom", (event) => {
        const t = event.transform;
        map.setTransform(t);
        pane.classList.toggle("zoomed", t.k > 1);
        zoomIn.disabled = t.k >= MAX_ZOOM - 1e-6;
        zoomOut.disabled = reset.disabled = t.k <= 1 + 1e-6;
      })
      .on("start", () => map.hideLens())
      .on("end", () => map.relayout());
    svg.call(zoom);

    // The lens (DESIGN.md, Behaviour): the names around the pointer in a crowded spot, while it
    // moves over the map with no button down. At most one update a frame.
    let frame = 0;
    svg.on("pointermove.lens", (event) => {
      cancelAnimationFrame(frame);
      if (event.buttons) { map.hideLens(); return; }
      const [x, y] = d3.pointer(event, svgNode);
      frame = requestAnimationFrame(() => map.lensAt(x, y));
    }).on("pointerleave.lens", () => {
      cancelAnimationFrame(frame);
      map.hideLens();
    });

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
    let list = null;
    let card = null;
    const open = (name) => card.open(name);
    const map = ClimbMap.createMap(document.getElementById("map-svg"), {
      geo: window.GEO, theme, onHover: (name) => list && list.mark(name), onSelect: open,
    });
    list = setupList(theme, window.AREAS.groups, map.highlight, open);
    card = setupCard(theme, window.AREAS.areas, map, list);
    setupTopN(map, list, card, window.AREAS);
    fillLegend(theme, window.AREAS.groups);
    const fit = setupZoom(map, document.getElementById("map-svg"));
    const mapResize = new ResizeObserver(fit);
    mapResize.observe(pane);
  }
}
