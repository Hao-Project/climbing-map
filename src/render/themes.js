// Map themes, read by the shared renderer (map.js, symbols.js) so the web page and the poster look
// the same. One object per theme. Only "minimal" exists so far; topo and vintage come later
// (DESIGN.md, Themes).
(function () {
  const themes = {
    minimal: {
      label: "Clean minimal",
      background: "#f6f6f4",   // everything around the land: sea, Canada, Mexico
      land: "#e3e2de",
      border: "#a5a299",       // lines between states: grey, since white ones get lost among the relief's lit slopes
      borderWidth: 0.8,
      coast: "#c4c2bb",        // the lower-48 outline
      coastWidth: 0.8,
      relief: 0.6,             // how strongly the shaded relief shows, 0 to 1; 0 leaves it out
      // Lakes and rivers: pale, and greyer than limestone's blue, so they stay behind the markers.
      water: {
        lake: "#c3d3de",
        shore: "#9db4c4",
        shoreWidth: 0.5,
        river: "#9db4c4",
        riverWidth: (rank) => (rank <= 5 ? 1.3 : rank <= 8 ? 1 : 0.7),   // px, by Natural Earth's rank
      },
      // Highways, drawn only when the map is zoomed in: a quiet tan, so they read as neither rivers nor
      // state lines. Interstates are wider, and their shields filled.
      road: {
        interstate: { line: "#b8a27c", width: 1.5, shield: "#8d7a58", edge: "#ffffff", ink: "#ffffff" },
        us: { line: "#c4b496", width: 0.9, shield: "#fbfaf6", edge: "#b8a27c", ink: "#6b5d43" },
        size: 9,               // px, the numbers, at a map about 1,100 px wide
        weight: 600,
        padX: 3.5,
        height: 12.5,
        apart: 260,            // px between two shields of one road
        clear: 26,             // px kept clear around a shield of other roads' shields
        pad: 5,                // px kept clear around it of markers and names
      },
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
        other: "#7b786f",      // an area that a filter leaves out: a small grey dot, with a light edge
        otherRadius: 2.2,
        // Size by tier (DESIGN.md, Marker size): a scale on the marker's width, so tier 3's markers
        // have about half the area of tier 1's. Shape and colour are taken; size is the one
        // variable left, and the one read most readily as "more" and "less".
        tierScale: { 1: 1, 2: 0.86, 3: 0.72 },
      },
      // Major cities (cities.js): a small open square and a light, cool grey name, so they read as
      // part of the base map and not as areas. A square, because circles and triangles are areas. The
      // ink keeps 4.5:1 on the land colour.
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
      // Map labels: the areas' names. Sizes are px at a map about 1,100 px wide; they scale with
      // the map less than markers do (85–115%).
      // The name's type follows the tier (DESIGN.md, Behaviour): tier 1 large and bold, tier 3
      // small and grey, so the top destinations stand out and the local favorites recede. Every ink keeps
      // a contrast of at least 4.5:1 on the land colour (tier 3's grey: 5.0:1).
      label: {
        font: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
        tiers: {
          1: { nameSize: 14, nameWeight: 700, nameInk: "#1d1d1a" },
          2: { nameSize: 12, nameWeight: 500, nameInk: "#3b3b37" },
          3: { nameSize: 11, nameWeight: 400, nameInk: "#5f5f59" },
        },
        subInk: "#5f5f5a",
        accessInk: "#9a3412",  // the "Access issue" line of the hover label
        halo: "#f6f6f4",       // a soft outline in the background colour keeps text readable over state lines
        haloWidth: 3,
        haloOpacity: 0.9,
        gap: 3,                // px between a marker and its label
        pad: 2,                // px kept clear around each label
        wrapFrom: 118,         // px: a name longer than this goes on two lines where it can
        // What writing a name may cost, by tier (labels.js); past it, it is left out. A name that comes first
        // (first.js) has no limit. Tier 1's is under labels.js's LAST_RESORT, so no name of it stands by
        // another area's marker, or pushes one of the first there.
        limits: { 1: 8, 2: 2.7, 3: 1.8 },
        // A name that comes first (first.js) may be set this much smaller where it has no other way in: 10 px
        // on a phone, still larger than the cities'.
        small: { scale: 0.82, cost: 1.5 },
        assoc: 16,             // px beside a name kept free of other markers where it can be, so it reads as its own marker's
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
