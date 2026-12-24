// Map themes, read by the shared renderer (map.js, symbols.js) so the web page and the poster look
// the same. One object per theme. Only "minimal" exists so far; topo and vintage come later
// (DESIGN.md, Themes).
(function () {
  const themes = {
    minimal: {
      label: "Clean minimal",
      background: "#f6f6f4",   // everything around the land: sea, Canada, Mexico
      land: "#e3e2de",
      border: "#ffffff",       // lines between states
      borderWidth: 1,
      coast: "#c4c2bb",        // the lower-48 outline
      coastWidth: 0.8,
      relief: false,
      // Marker colour by rock group (symbols.js). Checked with the dataviz palette validator against
      // the land colour, all pairs: every pair stays apart under protan and deutan simulation
      // (worst ΔE 8.3, target 8) and under normal vision (worst 17.6, floor 15). Grey is "Other".
      rock: {
        granite: "#9b3fa8",
        sandstone: "#ec4647",
        volcanic: "#f2a600",
        limestone: "#257de0",
        metamorphic: "#008a17",
        other: "#8a8a8a",
      },
      marker: {
        // Both shapes have the same area (px², at a map about 1,100 px wide), so a bouldering circle
        // looks as big as a route triangle of its tier: at 72 px² the circle read as a smaller,
        // lesser marker, which size now means (2026-12-18).
        circleArea: 110,
        triangleArea: 110,
        stroke: "#ffffff",     // a ring that keeps touching markers apart
        strokeWidth: 1.2,
        dot: "#ffffff",        // the dot inside the triangle for "routes and bouldering"
        dotRadius: 1.8,
        gap: 1,                // px kept clear between the rings of markers spread apart
        // Size by tier (DESIGN.md, Marker size): a scale on the marker's width, so tier 3's markers
        // have about half the area of tier 1's. Shape and colour are taken; size is the one
        // variable left, and the one read most readily as "more" and "less".
        tierScale: { 1: 1, 2: 0.86, 3: 0.72 },
      },
      // A marker moved off its true point by spread.js: a thin line back to the point, and a dot on it.
      leader: {
        stroke: "#6b6b66",
        width: 0.8,
        dotRadius: 1.6,        // at a map about 1,100 px wide, like the markers
      },
      // Major cities (cities.js): a small open square and a light, cool grey name, so they read as
      // part of the base map and not as areas. A square, because circles and triangles are areas and
      // a grey dot ends a leader line. The ink keeps 4.5:1 on the land colour.
      city: {
        size: 4,               // px, the side of the square, at a map about 1,100 px wide
        fill: "#ffffff",
        ink: "#51657a",        // the square's outline and the name
        strokeWidth: 1.1,
        nameSize: 10,
        nameWeight: 400,
        gap: 3,                // px between the square and the name
        pad: 2,                // px kept clear around the name
        apart: 45,             // px between two cities shown: closer than that, only the larger shows
      },
      // Map labels: the name, then the `includes` callout and the style line, smaller. Sizes are px
      // at a map about 1,100 px wide; they scale with the map less than markers do (85–115%).
      // The name's type follows the tier (DESIGN.md, Behaviour): tier 1 large and bold, tier 3
      // small and grey, so the iconic areas stand out and the regional ones recede. Every ink keeps
      // a contrast of at least 4.5:1 on the land colour (tier 3's grey: 5.0:1).
      label: {
        font: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
        tiers: {
          1: { nameSize: 13.5, nameWeight: 700, nameInk: "#1d1d1a", subSize: 10 },
          2: { nameSize: 11.5, nameWeight: 500, nameInk: "#3b3b37", subSize: 9.5 },
          3: { nameSize: 10.5, nameWeight: 400, nameInk: "#5f5f59", subSize: 9.5 },
        },
        subInk: "#5f5f5a",
        halo: "#f6f6f4",       // a soft outline in the background colour keeps text readable over state lines
        haloWidth: 3,
        haloOpacity: 0.9,
        gap: 3,                // px between a marker and its label
        pad: 2,                // px kept clear around each label
        wrapFrom: 118,         // px: a name longer than this goes on two lines where it can
        limits: { 1: Infinity, 2: 3, 3: 2.4 },   // what an area's way in may cost, by tier (labels.js); past it, it waits
        assoc: 16,             // px beside a name kept free of other markers where it can be, so it reads as its own marker's
        reach: 60,             // px: how far a top-20 label may move from its marker, tied to it by a tether
        tether: { stroke: "#8a8a84", width: 0.7 },
        // The hover label: an area's facts on a plate. It is read, not scanned, so its type is one
        // size for every tier, and a little larger than the map's labels, and its plate is solid.
        hover: { nameSize: 13, nameWeight: 700, nameInk: "#1d1d1a", subSize: 11, padX: 7, padY: 5, edge: "#c4c2bb" },
        plate: "#f6f6f4",      // under the hover label
        ring: "#2b2b28",       // around the marker of the area hovered on the map or in the list
        ringWidth: 1.5,
        selectedWidth: 2.5,    // the same ring, heavier, around the marker of the area selected
      },
      legendInk: "#6b6b66",    // fill of the shape symbols in the legend, which carry no rock
    },
  };
  window.ClimbMap = Object.assign(window.ClimbMap || {}, { themes, defaultTheme: "minimal" });
})();
