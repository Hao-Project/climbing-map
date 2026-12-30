// Web page: puts the shared renderer's map in the page, keeps it fitted to the window, fills
// the legend, the list of areas and the details card, and runs the filters, the slider that sets how
// many areas show, and pan and zoom.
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
    const tiers = document.getElementById("legend-tier");
    const rocks = document.getElementById("legend-rock");
    types.replaceChildren();
    tiers.replaceChildren();
    rocks.replaceChildren();
    const cities = document.getElementById("legend-city");
    cities.replaceChildren();
    for (const tier of [1, 2, 3]) {
      legendRow(tiers, ClimbMap.TIER_NAMES[tier],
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
    // The land's colours, where they stand for its height.
    const byHeight = theme.ground.image === "heights";
    document.getElementById("legend-heights").hidden = !byHeight;
    document.getElementById("legend-height").replaceChildren(...(byHeight ? window.BASEMAP.heights : []).map(({ feet, colour }) => {
      const li = document.createElement("li");
      const swatch = document.createElement("i");
      swatch.style.background = colour;
      li.append(swatch, feet.toLocaleString("en-US"));
      return li;
    }));
  }

  // The list of areas (DESIGN.md, Behaviour): the areas on the map, one section per group in
  // tiers.yaml (Top destinations, multi-pitch trad; ...; Local favorites, bouldering), each under a heading that
  // stays at the top of the list while its rows scroll past. The areas of a group, which have no order,
  // are listed from west to east, as its heading says. Hovering a row (or focusing it) rings its marker
  // and shows its facts; hovering a marker marks its row and, once the pointer has rested there
  // REVEAL_DELAY ms, scrolls the row to the middle of the list if it is out of view. Clicking a row (or
  // pressing Enter or Space on it) calls `onSelect(name)`.
  // Returns { update(shown), mark(name), select(name), hold(change), scrolls(), focus(name) }.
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

    // Whether the list has a scroll of its own in this layout (style.css), even while its rows all fit.
    const scrolls = () => getComputedStyle(root).overflowY !== "visible";

    // Scroll the list so the row is in the middle, unless it is in view already, below its
    // section's heading.
    function centre(li) {
      const box = root.getBoundingClientRect();
      const r = li.getBoundingClientRect();
      const head = li.closest("section").querySelector("h2").getBoundingClientRect().height;
      if (r.top >= box.top + head && r.bottom <= box.bottom) return;
      root.scrollTop += r.top - box.top - (root.clientHeight - r.height) / 2;
    }

    function row(a) {
      const li = document.createElement("li");
      li.className = `t${a.tier}`;
      li.tabIndex = 0;
      const svg = d3.select(li).append("svg").attr("width", 16).attr("height", 16).attr("viewBox", "-10 -10 20 20")
        .attr("aria-hidden", "true");
      ClimbMap.drawSymbol(svg, ClimbMap.kindOf(a.types), ClimbMap.rockColour(a, theme), theme, theme.marker.tierScale[a.tier]);
      const name = document.createElement("span");
      name.className = "name";
      name.textContent = a.name;
      const state = document.createElement("span");
      state.className = "state";
      state.textContent = a.state;
      li.append(name);
      if (a.access_issue) li.append(accessTag());
      li.append(state);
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
        const members = shown.filter((a) => a.tier === g.tier && a.kind === g.kind);
        if (!members.length) continue;
        const section = document.createElement("section");
        const h = document.createElement("h2");
        const kind = document.createElement("span");
        kind.textContent = `for ${g.kind}, west to east`;
        h.append(`${ClimbMap.TIER_HEADINGS[g.tier]} `, kind);
        members.sort((a, b) => a.lon - b.lon);
        const list = document.createElement("ul");
        for (const a of members) list.append(row(a));
        section.append(h, list);
        root.append(section);
      }
      root.scrollTop = top;
      more();
      if (rows.has(selected)) select(selected);
    }
    const focus = (name) => { const li = rows.get(name); if (li) li.focus({ preventScroll: true }); };
    return { update, mark, select, hold, scrolls, focus };
  }

  // The small tag on an area with an `access_issue`, in the list and in the card.
  function accessTag() {
    const tag = document.createElement("span");
    tag.className = "access-tag";
    tag.textContent = ClimbMap.ACCESS_TAG;
    return tag;
  }

  // How an area's climbs of one kind are spread over the grades (methodology/grades.md): a heading, then a
  // bar for each group of grades, with its number of climbs above it. The tallest bar of every chart is
  // the same height, so the charts show the shape of the spread, and the numbers how much there is.
  function gradeChart({ kind, climbs, from, to, bars }) {
    const labels = window.AREAS.grade_bars[kind === "bouldering" ? "bouldering" : "routes"];
    const tallest = Math.max(...bars);
    const number = (n) => n.toLocaleString("en-US");
    const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
    const figure = document.createElement("figure");
    const heading = document.createElement("figcaption");
    const title = { routes: "Route", trad: "Trad", sport: "Sport", bouldering: "Bouldering" }[kind];
    const range = from === to ? from : `${from}–${to}`;
    heading.append(make("b", `${title} grades`), " ",
      make("span", `${number(climbs)} ${kind === "bouldering" ? "problems" : "routes"}, 90%+ are ${range}`));
    const chart = document.createElement("ul");
    chart.append(...bars.map((n, i) => {
      const li = document.createElement("li");
      const bar = document.createElement("i");
      bar.style.setProperty("--part", n / tallest);
      li.append(make("b", number(n)), bar, make("span", labels[i]));
      return li;
    }));
    figure.append(heading, chart);
    return figure;
  }

  // The details card (DESIGN.md, Behaviour): everything about the area selected, at the top of the
  // panel in place of the hint. Clicking a marker or a row of the list opens it; it stays until
  // another area is selected, it is closed (×, or Esc), or the slider or a filter takes the area off the map.
  // `onChange` is called when the area selected changes, and `onReport(area)` when its "Report a mistake" is
  // clicked. Returns { open(name), current(), update(shown) }.
  function setupCard(theme, areas, map, list, onChange, onReport) {
    const card = document.getElementById("card");
    const hint = document.getElementById("hint");
    const byName = new Map(areas.map((a) => [a.name, a]));
    let current = null;

    function fill(a) {
      ClimbMap.drawSymbol(d3.select("#card-symbol"), ClimbMap.kindOf(a.types), ClimbMap.rockColour(a, theme), theme);
      const state = document.createElement("span");
      state.textContent = a.state;
      document.getElementById("card-name").replaceChildren(`${a.name} `, state);
      document.getElementById("card-tier").textContent = ClimbMap.tierText(a);
      const access = document.getElementById("card-access");
      access.hidden = !a.access_issue;
      access.replaceChildren(...(a.access_issue ? [accessTag(), ` ${a.access_issue}`] : []));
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
      const grades = document.getElementById("card-grades");
      grades.hidden = !a.grades.length;
      grades.replaceChildren(...a.grades.map(gradeChart));
      // Not called "source": the page is where the coordinates come from, not the description.
      const link = document.getElementById("card-link");
      const host = new URL(a.source).hostname.replace(/^www\./, "");
      link.textContent = `See it on ${host === "openbeta.io" ? "OpenBeta" : host} ↗`;
      link.href = a.source;
    }

    function open(name) {
      const a = byName.get(name);
      if (!a) return;
      if (name !== current) list.hold(() => { fill(a); card.hidden = false; hint.hidden = true; card.scrollTop = 0; });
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
    document.getElementById("card-report").addEventListener("click", (event) => { if (event.detail < 2) onReport(byName.get(current)); });
    document.getElementById("card-close").addEventListener("click", (event) => {
      if (!event.detail) { closeByKey(); return; }
      close();
      map.highlight(null);   // after a tap on the map the facts are still there
      list.mark(null);
    });
    // Esc in the report window closes that window alone.
    document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !document.querySelector("dialog[open]")) closeByKey(); });
    const update = (shown) => { if (current != null && !shown.some((a) => a.name === current)) close(); };
    return { open, current: () => current, update };
  }

  // Feedback (DESIGN.md, Behaviour). The address is put together here, so that it isn't whole in the page or the
  // repo for spammers' programs to collect. FORM_KEY says which inbox Web3Forms sends a report to. It isn't
  // a secret: it is in the page for anyone to read, and only lets them send to that inbox.
  const FEEDBACK_EMAIL = ["climbingmap.feedback", "gmail.com"].join("@");
  const FORM_URL = "https://api.web3forms.com/submit";
  const FORM_KEY = "c5521f1b-53ab-4838-9c5b-7caf95ba4c5c";
  const SEND_TIMEOUT = 20000;   // ms

  // The window that "Report a mistake" opens. What was typed stays if it is closed by accident and opened
  // again for the same area. While a report is being sent, the window stays on it, whichever area it is opened
  // from, and if the report can't be sent, the window opens again to say so. Returns open(area).
  function setupReport() {
    const [dialog, form, fields, what, source, email, status, send, via] =
      ["report", "report-form", "report-fields", "report-what", "report-source", "report-email", "report-status", "report-send", "report-via"]
        .map((id) => document.getElementById(id));
    let area = null;
    let state = "write";   // or "sending", "sent" or "failed"

    function show(now) {
      state = now;
      const sent = state === "sent";
      // What is typed after Send wouldn't be in the report.
      for (const box of [what, source, email]) box.readOnly = sent || state === "sending";
      fields.hidden = sent;
      via.hidden = sent;
      send.disabled = state === "sending";
      send.textContent = { sending: "Sending…", sent: "Close" }[state] || "Send";
      status.classList.toggle("failed", state === "failed");
      status.replaceChildren(...{
        sent: ["Thank you! Your report is on its way."],
        failed: ["This couldn't be sent. Try again, or email it to ", FEEDBACK_EMAIL, "."],
      }[state] || []);
    }

    function open(a) {
      if (state === "sent" || (a !== area && state !== "sending")) {
        area = a;
        form.reset();
        show("write");
        document.getElementById("report-area").textContent = `${a.name}, ${a.state}`;
      }
      dialog.showModal();
      what.focus();
    }

    async function submit() {
      show("sending");
      let ok = false;
      const stop = new AbortController();   // AbortSignal.timeout isn't in Safari 15
      const timer = setTimeout(() => stop.abort(), SEND_TIMEOUT);
      try {
        const answer = await fetch(FORM_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: FORM_KEY,
            subject: `Mistake on the climbing map: ${area.name}, ${area.state}`,
            from_name: "Climbing map",
            ...(email.value ? { email: email.value } : {}),   // what a reply goes to
            message: what.value.trim(),
            "How they know": source.value.trim() || "(not said)",
          }),
          signal: stop.signal,
        });
        ok = answer.ok && (await answer.json()).success === true;
      } catch { /* offline, blocked or too slow: said in the window */ }
      clearTimeout(timer);
      show(ok ? "sent" : "failed");
      if (!ok && !dialog.open) dialog.showModal();
    }

    what.addEventListener("input", () => what.setCustomValidity(what.value.trim() ? "" : "Please say what is wrong."));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (state === "sent") dialog.close();
      else submit();
    });
    document.getElementById("report-close").addEventListener("click", () => dialog.close());
    return open;
  }

  // The filters in the top bar and the row under it (DESIGN.md, Behaviour): one month, any of CLIMBING, and any
  // of the feature tags. An area fits if it is in season that month, has every kind of climbing chosen, and is
  // known for at least one of the features chosen. So a second kind narrows the map and a second feature widens it.
  // Multi-pitch says something about the kinds chosen with it: with Sport, the multi-pitch routes have to be sport.
  // methodology/filters.md says why these. `onChange` is called when a choice changes.
  // Returns { fits(area), active(), says(), why(), clear() }; `says` is what is chosen, in words, and `why` the reason
  // that nothing can fit it, or "".
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  // `long`: whether its multi-pitch routes are of this kind. Bouldering has none, so it goes without.
  const TRAD = { label: "Trad", has: (a) => a.styles.includes("trad") || a.kind.endsWith("trad"),   // top-roping crags are counted under trad
    long: (a) => a.multi_pitch.includes("trad") };
  const SPORT = { label: "Sport", has: (a) => a.styles.includes("sport"), long: (a) => a.multi_pitch.includes("sport") };
  const BOULDERING = { label: "Bouldering", has: (a) => a.styles.includes("bouldering") };
  const MULTI_PITCH = { label: "Multi-pitch", has: (a) => a.multi_pitch.length > 0 };
  const CLIMBING = [TRAD, SPORT, BOULDERING, MULTI_PITCH];

  // The first of the tags about what to expect. Those before it are about the shape of the rock; a line sets the two apart.
  const EXPECT_FROM = "moderates";
  // After "known for", a tag that is an adjective needs a noun: "known for cracks or loose rock".
  const KNOWN_FOR = {
    steep: "steep climbing", stiff: "stiff grades", runout: "runout routes",
    slick: "slick rock", sharp: "sharp rock", loose: "loose rock",
  };

  function setupFilters(onChange) {
    const clearButton = document.getElementById("filter-clear");
    const featuresToggle = document.getElementById("features-toggle");
    let month = null;             // 1 to 12, or null for any
    const climbing = new Set();   // entries of CLIMBING
    const features = new Set();   // tags
    const TAGS = window.AREAS.features;
    const press = (set, item) => { if (!set.delete(item)) set.add(item); };

    // A button that is on or off, in the group with this id.
    const toggle = (group, text, name, isOn, press) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      if (name !== text) { b.title = name; b.setAttribute("aria-label", name); }
      b.addEventListener("click", () => { press(); update(); });
      document.getElementById(group).append(b);
      return () => b.setAttribute("aria-pressed", isOn());
    };
    const show = [
      ...MONTHS.map((name, i) => toggle("filter-months", name[0], name, () => month === i + 1, () => { month = month === i + 1 ? null : i + 1; })),
      ...CLIMBING.map((c) => toggle("filter-climbing", c.label, c.label, () => climbing.has(c), () => press(climbing, c))),
      ...TAGS.map((t) => toggle("filter-features", t, t, () => features.has(t), () => press(features, t))),
    ];
    const active = () => month != null || climbing.size > 0 || features.size > 0;
    const paint = () => {
      show.forEach((f) => f());
      clearButton.classList.toggle("off", !active());
      clearButton.disabled = !active();
      // While the row is folded away, its button says that tags are chosen.
      featuresToggle.classList.toggle("chosen", features.size > 0);
      featuresToggle.setAttribute("aria-label", features.size ? `Features, ${features.size} chosen` : "Features");
    };
    function update() { paint(); onChange(); }
    function clear() {
      if (!active()) return;
      month = null;
      climbing.clear();
      features.clear();
      update();
    }
    clearButton.addEventListener("click", clear);
    paint();
    document.getElementById("filters").hidden = false;
    setupFeaturesRow();
    // "January, Trad, known for cracks or slab"; "Known for cracks" on its own.
    function says() {
      const chosen = [...(month == null ? [] : [MONTHS[month - 1]]), ...CLIMBING.filter((c) => climbing.has(c)).map((c) => c.label)];
      if (features.size) chosen.push(`${chosen.length ? "known" : "Known"} for ${TAGS.filter((t) => features.has(t)).map((t) => KNOWN_FOR[t] || t).join(" or ")}`);
      return chosen.join(", ");
    }
    // Bouldering with multi-pitch, and no kind of climbing that has pitches.
    const noPitches = () => climbing.has(MULTI_PITCH) && climbing.has(BOULDERING) && !climbing.has(TRAD) && !climbing.has(SPORT);
    const why = () => (noPitches() ? "Bouldering has no pitches. Add Trad or Sport to find areas with both." : "");
    const climbs = (a) => !noPitches()
      && [...climbing].every((c) => c.has(a) && (!climbing.has(MULTI_PITCH) || !c.long || c.long(a)));
    const fits = (a) => (month == null || a.months.includes(month)) && climbs(a)
      && (!features.size || a.features.some((t) => features.has(t)));
    return { active, says, why, clear, fits };
  }

  // The row of tags scrolls sideways where they don't all fit. While there are more to the right, words say so
  // (they scroll it too, when clicked), and the tags fade out at an edge that has more behind it.
  function setupFeaturesRow() {
    const box = document.getElementById("features");
    const row = document.getElementById("filter-features");
    const line = document.createElement("i");
    line.setAttribute("aria-hidden", "true");
    row.insertBefore(line, row.children[window.AREAS.features.indexOf(EXPECT_FROM)]);
    const left = () => row.scrollWidth - row.clientWidth - row.scrollLeft;
    const mark = () => {
      box.classList.toggle("more-right", left() > 4);
      box.classList.toggle("more-left", row.scrollLeft > 4);
    };
    row.addEventListener("scroll", mark, { passive: true });
    document.getElementById("features-more").addEventListener("click", () => {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      row.scrollBy({ left: row.clientWidth / 2, behavior: smooth ? "smooth" : "auto" });
    });
    // A mouse wheel only turns up and down.
    row.addEventListener("wheel", (event) => {
      if (event.deltaX || event.ctrlKey || !(event.deltaY > 0 ? left() > 1 : row.scrollLeft > 0)) return;
      event.preventDefault();
      row.scrollLeft += event.deltaY;
    }, { passive: false });
    box.hidden = false;
    new ResizeObserver(mark).observe(row);
    mark();

    // On a low screen the row is folded away behind a button, and opens over the map (style.css). Elsewhere the
    // button isn't shown, and whether the row is open makes no difference.
    const toggle = document.getElementById("features-toggle");
    const open = (on) => { box.classList.toggle("open", on); toggle.setAttribute("aria-expanded", on); mark(); };
    toggle.addEventListener("click", () => open(!box.classList.contains("open")));
    // A press on the map or the panel folds it away again. One in the bar doesn't: that may be another filter.
    document.querySelector("main").addEventListener("pointerdown", () => open(false), { capture: true });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !box.classList.contains("open")) return;
      const inside = box.contains(document.activeElement);
      open(false);
      if (inside) toggle.focus();
    });
  }

  // How many areas show, by zoom, until the reader sets it (DESIGN.md, How many show): the map opens with
  // the top tier alone, and the other two join it, one at a time, as zooming in makes room.
  // "+" and a double-click double the zoom, so each press as far as 4× brings up one tier.
  // On a phone held upright the second tier also waits until the map is `width` px wide (the pane's width times the
  // zoom): before that its markers take the room of names that have to be there (methodology/display.md).
  const SHOW_BY_ZOOM = [{ zoom: 2.5, tier: 3 }, { zoom: 1.5, width: 640, tier: 2 }, { zoom: 0, tier: 1 }];

  // The slider's stops. Each shows every area down to one tier.
  const STOPS = [
    { tier: 1, tick: "Top destinations", says: "top destinations" },
    { tier: 2, tick: "+ worth a trip", says: "top destinations and areas worth a trip" },
    { tier: 3, tick: "+ local favorites", says: "top destinations, areas worth a trip and local favorites" },
  ];

  // The slider that sets which tiers show. It follows the zoom (SHOW_BY_ZOOM) until the reader moves it;
  // a stop set by hand stays, whatever the zoom, until `reset`, or until the reader puts the slider
  // back where the zoom would have it. `onMove` is called when the reader moves it.
  //
  // Zooming out doesn't take the area whose card is open off the map: it stays until the card closes
  // or another area is selected (`selected`).
  //
  // Of the areas at a stop, those that don't fit the filters are grey dots on the map and aren't in the list.
  // A line above the list says how many fit, and brings up the rest of those that do.
  // Returns { follow(zoom), reset(), byHand(), selected(), refresh(), shown() }; `follow` says whether it
  // drew the map, and `refresh` is for when the filters change.
  function setupShow(map, list, card, areas, filters, onMove) {
    const range = document.getElementById("show-range");
    const ticks = document.getElementById("show-ticks");
    const count = document.getElementById("show-count");
    const zoomHint = document.getElementById("hint-zoom");
    const note = document.getElementById("filter-note");
    const total = areas.length;
    const last = STOPS.length - 1;
    let at = -1;          // the stop the slider is at
    let byZoom = 0;       // the stop the zoom would have it at
    let byHand = false;   // whether the reader has it at another
    let kept = null;      // the area on the map only because its card is open
    let shown = [];

    function show(i) {
      const { tier, says } = STOPS[i];
      const atStop = areas.filter((a) => a.tier <= tier);
      const fitting = areas.filter(filters.fits);
      const n = fitting.filter((a) => a.tier <= tier).length;
      const open = byHand ? undefined : fitting.find((a) => a.name === card.current());
      kept = open && open.tier > tier ? open.name : null;
      shown = fitting.filter((a) => a.tier <= tier || a.name === kept);
      at = i;
      range.value = i;
      map.setAreas(shown, atStop.filter((a) => !filters.fits(a)));
      fillNote(n, atStop.length, fitting.length);
      list.update(shown);
      card.update(shown);
      count.textContent = n === total ? `All ${total} areas` : `${n} of ${total} areas`;
      range.setAttribute("aria-valuetext", says);
      range.style.setProperty("--p", i / last);
      ticks.querySelectorAll("span").forEach((t, j) => t.classList.toggle("on", j === i));
      zoomHint.hidden = byHand || i === last || n === fitting.length;   // "Zoom in and more areas appear": not then
    }

    // The line above the list, while a filter is on: `n` of the `of` areas at this stop fit, and `all` of all.
    function fillNote(n, of, all) {
      note.hidden = !filters.active();
      if (note.hidden) return;
      const text = !all ? `no area fits. ${filters.why()}`.trim() : n === of ? `all ${of} areas shown fit.`
        : `${n || "none"} of these ${of} areas ${n === 1 ? "fits" : "fit"}. The grey dots don't. `;
      const chosen = document.createElement("b");
      chosen.textContent = `${filters.says()}:`;
      note.replaceChildren(chosen, " ", text);
      if (all > n) {
        const more = document.createElement("button");
        more.type = "button";
        more.textContent = all === 1 ? "Show the one that does" : `Show all ${all} that ${n ? "do" : "fit"}`;
        more.addEventListener("click", () => move(last));
        note.append(" ", more);
      }
    }

    function follow(zoom) {
      // The pane has no width while the page is hidden, as in a frame that isn't shown yet.
      const { tier } = SHOW_BY_ZOOM.find((s) => zoom >= s.zoom - 1e-6 && zoom * pane.clientWidth >= (s.width || 0) - 1e-6);
      byZoom = STOPS.findIndex((s) => s.tier === tier);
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
    STOPS.forEach(({ tick }, i) => {
      const t = document.createElement("span");
      t.textContent = tick;
      t.style.setProperty("--p", i / last);
      t.addEventListener("click", () => move(i));
      ticks.append(t);
    });
    range.addEventListener("input", () => move(Number(range.value)));
    document.getElementById("show").hidden = false;
    return {
      follow,
      reset: () => { byHand = false; },
      refresh: () => { if (at >= 0) show(byHand ? at : byZoom); },   // after `reset`, not the stop it was at
      byHand: () => byHand,
      selected: () => { if (kept != null && kept !== card.current()) show(at); },
      shown: () => shown,
    };
  }

  // Pan and zoom (DESIGN.md, Behaviour), with d3.zoom: scroll or pinch to zoom, drag to pan,
  // double-click to zoom in (shift-double-click to zoom out), and the buttons in the map's corner.
  // While a gesture runs the base map scales and the markers and labels move with it, keeping
  // their size; when it ends the map is laid out again for the new scale, and the slider may bring up
  // more areas. Zoom runs from 1 (the whole lower 48) to MAX_ZOOM, or further in a small window, until
  // the map is MAX_WIDTH px wide: by then every marker is on its true point with its name beside it, and
  // there is nothing more to see. The map can't be panned past the edges of the lower 48. "Reset" goes
  // back to how the page opened: the whole map, the number of areas it opens with, and no filters.
  // Returns { fit, buttons, show }: `fit` fits the map to the pane, and keeps the view when the pane
  // resizes; `buttons` brings the buttons up to date; `show(area)` pans to an area that is off screen.
  const MAX_ZOOM = 4;
  const MAX_WIDTH = 4000;

  function setupZoom(map, svgNode, slider, card, filters) {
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
      .on("end", (event) => { if (!slider.follow(event.transform.k)) map.relayout(); });
    svg.call(zoom);

    function buttons() {
      const { k } = d3.zoomTransform(svgNode);
      zoomIn.disabled = k >= maxZoom() - 1e-6;
      zoomOut.disabled = k <= 1 + 1e-6;
      reset.disabled = zoomOut.disabled && !slider.byHand() && !filters.active();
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
      const seen = slider.shown().filter((a) => onScreen(a, t));
      const open = seen.filter((a) => a.name === card.current());
      if (!seen.length) animate().call(zoom.scaleBy, 2);
      else animate().call(zoom.transform, viewOf(open.length ? open : seen, Math.min(2 * t.k, maxZoom())));
    });
    zoomOut.addEventListener("click", () => animate().call(zoom.scaleBy, 0.5));
    reset.addEventListener("click", () => { slider.reset(); filters.clear(); animate().call(zoom.transform, d3.zoomIdentity); });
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
      slider.follow(t.k);   // which tiers show can depend on the width
      last = [w, h];
      if (centre) svg.call(zoom.translateTo, ...map.projection(centre));
    }
    return { fit, buttons, show };
  }

  if (!window.d3 || !window.topojson || !window.GEO || !window.BASEMAP || !window.AREAS || !window.ClimbMap) {
    fail("The map could not load one of its files. Rebuild with `make web`.");
  } else {
    const theme = ClimbMap.themes[ClimbMap.defaultTheme];
    pane.style.setProperty("--map-bg", theme.background);
    let list = null;
    let card = null;
    let slider = null;
    let zoom = null;
    const { areas, groups } = window.AREAS;
    const map = ClimbMap.createMap(document.getElementById("map-svg"), {
      geo: window.GEO, basemap: window.BASEMAP, theme, onHover: (name) => list.mark(name), onSelect: (name) => {
        card.open(name);
        document.getElementById("panel").scrollTop = 0;   // to the card, where the panel scrolls (style.css)
      },
    });
    list = setupList(theme, groups, map.highlight, (name) => {
      card.open(name);
      // To the card, as above, in a low window. On a phone on its side the panel is one long page, and it stays where it is.
      if (list.scrolls()) {
        list.hold(() => { document.getElementById("panel").scrollTop = 0; });
        list.select(name);   // the list may have scrolled the row out of view to keep its place
      }
      zoom.show(areas.find((a) => a.name === name));
    });
    card = setupCard(theme, areas, map, list, () => slider.selected(), setupReport());
    const filters = setupFilters(() => { slider.refresh(); zoom.buttons(); });
    slider = setupShow(map, list, card, areas, filters, () => zoom.buttons());
    slider.follow(1);
    zoom = setupZoom(map, document.getElementById("map-svg"), slider, card, filters);
    fillLegend(theme);
    const read = new Date(`${window.AREAS.grades_read}T12:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" });
    document.getElementById("grades-read").textContent = `, ${read}`;
    const address = document.getElementById("feedback-email");
    address.textContent = FEEDBACK_EMAIL;
    address.href = `mailto:${FEEDBACK_EMAIL}`;
    // These open at the very bottom, which can be out of sight: bring them into view.
    for (const id of ["feedback", "credit"]) {
      const fold = document.getElementById(id);
      fold.addEventListener("toggle", () => { if (fold.open) fold.scrollIntoView({ block: "nearest" }); });
    }
    const mapResize = new ResizeObserver(zoom.fit);
    mapResize.observe(pane);
  }
}
