// Marker symbols and the legend's groups, shared by the map, the web page's legend and the poster.
//
// Shape = climbing type: triangle for routes, circle for bouldering, triangle with a dot for both.
// Colour = the area's primary rock (rock[0]), by rock group. Size = tier: callers pass `k` times
// the theme's marker.tierScale for the area's tier. The eight rock keys in areas.yaml are
// shown as six colours: on a map any two markers can sit side by side, and no set of seven or eight
// marker colours stays distinguishable for colour-blind readers (DESIGN.md, Marker colour).
(function () {
  const ROCK_GROUPS = [
    { key: "granite", label: "Granite", rocks: ["granite"] },
    { key: "sandstone", label: "Sandstone", rocks: ["sandstone"] },
    { key: "volcanic", label: "Volcanic", rocks: ["volcanic"] },
    { key: "limestone", label: "Limestone", rocks: ["limestone"] },
    { key: "metamorphic", label: "Metamorphic and quartzite", rocks: ["metamorphic", "quartzite"] },
    { key: "other", label: "Other", rocks: ["conglomerate", "other"] },
  ];
  const GROUP_OF = Object.fromEntries(ROCK_GROUPS.flatMap((g) => g.rocks.map((r) => [r, g.key])));

  // Tier names (DESIGN.md, Selecting the areas): for one area, in the legend, the hover label and the card,
  // and for all the areas of a tier, in the headings of the list.
  const TIER_NAMES = { 1: "Top destination", 2: "Worth a trip", 3: "Local favorite" };
  const TIER_HEADINGS = { 1: "Top destinations", 2: "Worth a trip", 3: "Local favorites" };

  const TYPES = [
    { kind: "route", label: "Routes" },
    { kind: "boulder", label: "Bouldering" },
    { kind: "both", label: "Routes and bouldering" },
  ];

  const kindOf = (types) =>
    types.includes("route") ? (types.includes("boulder") ? "both" : "route") : "boulder";
  const rockGroup = (area) => GROUP_OF[area.rock[0]] || "other";
  const rockColour = (area, theme) => theme.rock[rockGroup(area)];

  // The outline of a symbol centred on (0, 0). d3 centres the triangle on its centroid.
  const outline = (kind, theme, k) => (kind === "boulder"
    ? d3.symbol(d3.symbolCircle, theme.marker.circleArea * k * k)()
    : d3.symbol(d3.symbolTriangle, theme.marker.triangleArea * k * k)());

  // Draw one symbol centred on (0, 0) inside the d3 selection `g`, replacing any drawn before.
  // `k` scales it with the map (1 at a map about 1,100 px wide).
  function drawSymbol(g, kind, fill, theme, k = 1) {
    const m = theme.marker;
    g.selectAll(".sym").remove();
    const s = g.append("g").attr("class", "sym");
    s.append("path")
      .attr("d", outline(kind, theme, k))
      .attr("fill", fill)
      .attr("stroke", m.stroke)
      .attr("stroke-width", m.strokeWidth)
      .attr("stroke-linejoin", "round")
      .attr("vector-effect", "non-scaling-stroke");
    if (kind === "both") s.append("circle").attr("r", m.dotRadius * k).attr("fill", m.dot);
  }

  // Draw a ring `width` px wide around that symbol, right outside its white one and following its shape.
  // It goes under the symbol, so before it in `g`.
  function drawRing(g, kind, colour, width, theme, k = 1) {
    g.append("path").attr("d", outline(kind, theme, k)).attr("fill", colour)
      .attr("stroke", colour).attr("stroke-width", theme.marker.strokeWidth + 2 * width).attr("stroke-linejoin", "round");
  }

  // Draw a city's square centred on (0, 0) inside `g`, replacing any drawn before.
  function drawCity(g, theme, k = 1) {
    const c = theme.city;
    const side = c.size * k;
    g.selectAll("rect.city-square").data([0]).join("rect").attr("class", "city-square")
      .attr("x", -side / 2).attr("y", -side / 2).attr("width", side).attr("height", side)
      .attr("fill", c.fill).attr("stroke", c.ink).attr("stroke-width", c.strokeWidth);
  }

  // Radius of the smallest circle about (0, 0) that holds the symbol drawSymbol draws, its ring
  // included. d3 puts a triangle of area A on its centroid, with its corners 2·√(A / 3√3) away; a
  // circle of area A has radius √(A / π). The ring doesn't scale with k.
  function symbolRadius(kind, theme, k = 1) {
    const m = theme.marker;
    const r = kind === "boulder"
      ? Math.sqrt(m.circleArea / Math.PI)
      : 2 * Math.sqrt(m.triangleArea / (3 * Math.sqrt(3)));
    return r * k + m.strokeWidth / 2;
  }

  // Radius of the circle to keep clear around it (spread.js). A triangle fills less than half of the
  // circle that holds it, so it makes do with a smaller one: two markers side by side may then touch
  // with their rings, never with their colours.
  const symbolSpace = (kind, theme, k = 1) => symbolRadius(kind, theme, k) * (kind === "boulder" ? 1 : 0.85);

  // The box around that symbol, ring included, as distances from (0, 0): { left, right, up, down }.
  // The triangle's apex is 2e above its centroid and its base e below, with e = √(A / 3√3); its
  // base is 2√3·e wide.
  function symbolBox(kind, theme, k = 1) {
    const m = theme.marker;
    const ring = m.strokeWidth / 2;
    if (kind === "boulder") {
      const r = Math.sqrt(m.circleArea / Math.PI) * k + ring;
      return { left: r, right: r, up: r, down: r };
    }
    const e = Math.sqrt(m.triangleArea / (3 * Math.sqrt(3))) * k;
    const half = Math.sqrt(3) * e + ring;
    return { left: half, right: half, up: 2 * e + ring, down: e + ring };
  }

  window.ClimbMap = Object.assign(window.ClimbMap || {}, {
    ROCK_GROUPS, TIER_NAMES, TIER_HEADINGS, TYPES, kindOf, rockGroup, rockColour, drawSymbol, drawRing, drawCity,
    symbolRadius, symbolSpace, symbolBox,
  });
})();
