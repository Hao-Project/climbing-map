// Web page: puts the shared renderer's map in the page, keeps it fitted to the window, fills
// the legend, the list of areas and the details card, and runs the "show top N" slider and pan
// and zoom.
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

  // The list of areas (DESIGN.md, Behaviour): the top areas the slider stands at, one section per
  // group of ranks in ranking.yaml (Iconic 1–20, Major 21–30, ..., Regional 76–100), each under a
  // heading that stays at the top of the list while its rows scroll past. The top 20 are listed by
  // rank; the areas of a range, which have no order, from west to east, as its heading says. Hovering
  // a row (or focusing it) rings its marker and shows its facts; hovering a marker marks its row and,
  // once the pointer has rested there REVEAL_DELAY ms, scrolls the row to the middle of the list if
  // it is out of view. Clicking a row (or pressing Enter or Space on it) calls `onSelect(name)`.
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

    // Whether there are more rows below the list's bottom edge: it gets a shade there (style.css).
    const more = () => root.classList.toggle("more", root.scrollHeight - root.scrollTop - root.clientHeight > 6);
    root.addEventListener("scroll", more, { passive: true });
    new ResizeObserver(more).observe(root);

    // List the areas in `shown`. The list keeps its place: the areas a zoom adds come at the end.
    function update(shown) {
      clearTimeout(reveal);
      const top = root.scrollTop;
      root.replaceChildren();
      rows.clear();
      on = null;
      for (const g of groups) {
        const members = shown.filter((a) => a.rank_min >= g.rank_min && a.rank_max <= g.rank_max);
        if (!members.length) continue;
        const section = document.createElement("section");
        const h = document.createElement("h2");
        const ranks = document.createElement("span");
        ranks.textContent = g.ranked ? g.label : `${g.label}, west to east`;
        h.append(`${ClimbMap.TIER_NAMES[g.tier]} `, ranks);
        members.sort(g.ranked ? (a, b) => a.rank_min - b.rank_min : (a, b) => a.lon - b.lon);
        const list = document.createElement(g.ranked ? "ol" : "ul");
        for (const a of members) list.append(row(a, g.ranked));
        section.append(h, list);
        root.append(section);
      }
      root.scrollTop = top;
      more();
      if (rows.has(selected)) select(selected);
    }
    const focus = (name) => { const li = rows.get(name); if (li) li.focus({ preventScroll: true }); };
    return { update, mark, select, hold, focus };
  }

  // The details card (DESIGN.md, Behaviour): everything about the area selected, at the top of the
  // panel in place of the hint. Clicking a marker or a row of the list opens it; it stays until
  // another area is selected, it is closed (×, or Esc), or the slider takes the area off the map.
  // `onChange` is called when the area selected changes. Returns { open(name), current(), update(shown) }.
  function setupCard(theme, areas, map, list, onChange) {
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
      onChange();
    }

    function close() {
      if (current == null) return;
      list.hold(() => { card.hidden = true; hint.hidden = false; });
      current = null;
      map.select(null);
      list.select(null);
      onChange();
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
    return { open, current: () => current, update };
  }

  // How many areas show, by zoom, until the reader sets a number (DESIGN.md, How many show): the map
  // opens with the top 50, and the rest join them as zooming in makes room. Each step shows the
  // slider's highest stop that is no more than `top`.
  const SHOW_BY_ZOOM = [{ zoom: 2, top: Infinity }, { zoom: 1.5, top: 75 }, { zoom: 0, top: 50 }];

  // "Show top N": a slider that moves in steps, one per stop in build/ranked-areas.json (10, 20,
  // 30, 40, 50, 75, all). Each stop ends a group in ranking.yaml, so a range of ranks such as
  // 41–50 is shown whole or not at all. It follows the zoom (SHOW_BY_ZOOM) until the reader moves it;
  // a number set by hand stays, whatever the zoom, until `reset`, or until the reader puts the slider
  // back where the zoom would have it. `onMove` is called when the reader moves it.
  //
  // Zooming out doesn't take the area whose card is open off the map: it stays until the card closes
  // or another area is selected (`selected`).
  // Returns { follow(zoom), reset(), byHand(), selected(), shown() }; `follow` says whether it drew
  // the map.
  function setupTopN(map, list, card, { stops, areas }, onMove) {
    const range = document.getElementById("top-n-range");
    const ticks = document.getElementById("top-n-ticks");
    const count = document.getElementById("top-n-count");
    const zoomHint = document.getElementById("hint-zoom");
    const total = areas.length;
    const last = stops.length - 1;
    let at = -1;          // the stop the slider is at
    let byZoom = 0;       // the stop the zoom would have it at
    let byHand = false;   // whether the reader has it at another
    let kept = null;      // the area on the map only because its card is open
    let shown = [];

    function show(i) {
      const n = stops[i];
      const open = byHand ? undefined : areas.find((a) => a.name === card.current());
      kept = open && open.rank_max > n ? open.name : null;
      shown = areas.filter((a) => a.rank_max <= n || a.name === kept);
      at = i;
      range.value = i;
      map.setAreas(shown);
      list.update(shown);
      card.update(shown);
      count.textContent = n >= total ? `All ${total} areas` : `${n} of ${total} areas`;
      range.setAttribute("aria-valuetext", n >= total ? `all ${total} areas` : `top ${n} areas`);
      range.style.setProperty("--p", i / last);
      ticks.querySelectorAll("span").forEach((t, j) => t.classList.toggle("on", j === i));
      zoomHint.hidden = byHand || i === last;   // "Zoom in and more areas appear": not then
    }

    function follow(zoom) {
      const { top } = SHOW_BY_ZOOM.find((s) => zoom >= s.zoom - 1e-6);
      byZoom = Math.max(0, stops.filter((n) => n <= top).length - 1);
      if (byHand || byZoom === at) return false;
      show(byZoom);
      return true;
    }

    function move(i) {
      byHand = i !== byZoom;
      show(i);
      onMove();
    }

    range.max = last;
    stops.forEach((n, i) => {
      const t = document.createElement("span");
      t.textContent = n >= total ? "All" : n;
      t.style.setProperty("--p", i / last);
      t.addEventListener("click", () => move(i));
      ticks.append(t);
    });
    range.addEventListener("input", () => move(Number(range.value)));
    document.getElementById("top-n").hidden = false;
    return {
      follow,
      reset: () => { byHand = false; },
      byHand: () => byHand,
      selected: () => { if (kept != null && kept !== card.current()) show(at); },
      shown: () => shown,
    };
  }

  // Pan and zoom (DESIGN.md, Behaviour), with d3.zoom: scroll or pinch to zoom, drag to pan,
  // double-click to zoom in (shift-double-click to zoom out), and the buttons in the map's corner.
  // While a gesture runs the base map scales and the markers and labels move with it, keeping
  // their size; when it ends the map is laid out again for the new scale, and `topN` may bring up
  // more areas. Zoom runs from 1 (the whole lower 48) to MAX_ZOOM, or further in a small window, until
  // the map is MAX_WIDTH px wide: by then every marker is on its true point with its name beside it, and
  // there is nothing more to see. The map can't be panned past the edges of the lower 48. "Reset" goes
  // back to how the page opened: the whole map, and the number of areas it opens with.
  // Returns { fit, buttons, show }: `fit` fits the map to the pane, and keeps the view when the pane
  // resizes; `buttons` brings the buttons up to date; `show(area)` pans to an area that is off screen.
  const MAX_ZOOM = 4;
  const MAX_WIDTH = 4000;

  function setupZoom(map, svgNode, topN, card) {
    const svg = d3.select(svgNode);
    const zoomIn = document.getElementById("zoom-in");
    const zoomOut = document.getElementById("zoom-out");
    const reset = document.getElementById("zoom-reset");
    const maxZoom = () => zoom.scaleExtent()[1];

    const zoom = d3.zoom()
      .scaleExtent([1, MAX_ZOOM])
      .clickDistance(4)   // a click on a marker still counts if the pointer slips a little
      .on("zoom", (event) => {
        map.setTransform(event.transform);
        pane.classList.toggle("zoomed", event.transform.k > 1);
        buttons();
      })
      .on("end", (event) => { if (!topN.follow(event.transform.k)) map.relayout(); });
    svg.call(zoom);

    function buttons() {
      const { k } = d3.zoomTransform(svgNode);
      zoomIn.disabled = k >= maxZoom() - 1e-6;
      zoomOut.disabled = k <= 1 + 1e-6;
      reset.disabled = zoomOut.disabled && !topN.byHand();
    }

    // Where an area is on the fitted map (at zoom 1), and whether that is on screen at `t`, not right at
    // the edge.
    const EDGE = 24;
    const place = (a) => map.projection([a.lon, a.lat]);
    const onScreen = (a, t) => {
      const [x, y] = t.apply(place(a));
      return x >= EDGE && x <= pane.clientWidth - EDGE && y >= EDGE && y <= pane.clientHeight - EDGE;
    };

    const animate = () => svg.transition().duration(250);

    // The view of `areas` at zoom `k`: around the middle of them, or up to NUDGE px from there if that gets
    // more of them on screen with their names whole, the higher tiers first. ROOM is what a name can take
    // up between its marker and the map's edge: its width at the sides, about a line above and below.
    const ROOM = [140, 24];
    const NUDGE = 130;
    function viewOf(areas, k) {
      const size = [pane.clientWidth, pane.clientHeight];
      const spots = areas.map((a) => ({ at: place(a).map((v) => v * k), worth: 4 - a.tier }));
      // Where the view's left edge can go, and its top edge: the middle first, then wherever an area just fits.
      const [lefts, tops] = [0, 1].map((i) => {
        const onMap = (v) => Math.max(0, Math.min(v, size[i] * (k - 1)));
        const middle = onMap(d3.median(spots, (s) => s.at[i]) - size[i] / 2);
        const fits = spots.flatMap((s) => [s.at[i] - ROOM[i], s.at[i] - size[i] + ROOM[i]]).map(onMap);
        return [middle, ...fits.filter((v) => Math.abs(v - middle) <= NUDGE)];
      });
      const whole = (s, corner) => [0, 1].every((i) => Math.abs(s.at[i] - corner[i] - size[i] / 2) <= size[i] / 2 - ROOM[i] + 0.5);
      const views = d3.cross(lefts, tops, (...corner) => ({
        corner,
        worth: d3.sum(spots, (s) => (whole(s, corner) ? s.worth : 0)),
        off: Math.hypot(corner[0] - lefts[0], corner[1] - tops[0]),
      }));
      const [x, y] = views.sort((a, b) => b.worth - a.worth || a.off - b.off)[0].corner;
      return d3.zoomIdentity.translate(-x, -y).scale(k);
    }

    // "+" zooms in on the area whose card is open, if it is on screen, or else on the areas on screen. The
    // middle of the map is Kansas, with nothing to see.
    zoomIn.addEventListener("click", () => {
      const t = d3.zoomTransform(svgNode);
      const seen = topN.shown().filter((a) => onScreen(a, t));
      const open = seen.filter((a) => a.name === card.current());
      if (!seen.length) animate().call(zoom.scaleBy, 2);
      else animate().call(zoom.transform, viewOf(open.length ? open : seen, Math.min(2 * t.k, maxZoom())));
    });
    zoomOut.addEventListener("click", () => animate().call(zoom.scaleBy, 0.5));
    reset.addEventListener("click", () => { topN.reset(); animate().call(zoom.transform, d3.zoomIdentity); });
    buttons();
    document.getElementById("zoom-controls").hidden = false;

    function show(a) {
      if (!onScreen(a, d3.zoomTransform(svgNode))) svg.transition().duration(400).call(zoom.translateTo, ...place(a));
    }

    // Fit the map to the pane. When zoomed in, the place at the centre of the view stays at the
    // centre, at the same zoom.
    let last = null;
    function fit() {
      const w = pane.clientWidth;
      const h = pane.clientHeight;
      if (!(w > 0 && h > 0)) return;
      const t = d3.zoomTransform(svgNode);
      const centre = last && t.k > 1 ? map.projection.invert(t.invert([last[0] / 2, last[1] / 2])) : null;
      zoom.translateExtent([[0, 0], [w, h]]).scaleExtent([1, Math.max(MAX_ZOOM, MAX_WIDTH / w)]);
      map.render(w, h);
      last = [w, h];
      if (centre) svg.call(zoom.translateTo, ...map.projection(centre));
    }
    return { fit, buttons, show };
  }

  if (!window.d3 || !window.topojson || !window.GEO || !window.AREAS || !window.ClimbMap) {
    fail("The map could not load one of its files. Rebuild with `make web`.");
  } else {
    const theme = ClimbMap.themes[ClimbMap.defaultTheme];
    pane.style.setProperty("--map-bg", theme.background);
    let list = null;
    let card = null;
    let topN = null;
    let zoom = null;
    const { areas, groups } = window.AREAS;
    const map = ClimbMap.createMap(document.getElementById("map-svg"), {
      geo: window.GEO, theme, onHover: (name) => list.mark(name), onSelect: (name) => card.open(name),
    });
    list = setupList(theme, groups, map.highlight, (name) => {
      card.open(name);
      zoom.show(areas.find((a) => a.name === name));
    });
    card = setupCard(theme, areas, map, list, () => topN.selected());
    topN = setupTopN(map, list, card, window.AREAS, () => zoom.buttons());
    topN.follow(1);
    zoom = setupZoom(map, document.getElementById("map-svg"), topN, card);
    fillLegend(theme, groups);
    const mapResize = new ResizeObserver(zoom.fit);
    mapResize.observe(pane);
  }
}
