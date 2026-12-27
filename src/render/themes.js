// Map themes, read by the shared renderer (map.js, symbols.js) so the web page and the poster look
// the same: `atlas`, the one the page uses, and `minimal`. Vintage comes later (DESIGN.md, Themes).
// A theme is one object: the sizes and type in `shared`, and the colours of its own.
(function () {
  const shared = {
    borderWidth: 0.8,
    coastWidth: 0.8,
    water: {
      shoreWidth: 0.5,
      riverWidth: (rank) => (rank <= 5 ? 1.3 : rank <= 8 ? 1 : 0.7),   // px, by Natural Earth's rank
    },
    // Highways, drawn only when the map is zoomed in: thin and quiet, so they read as neither rivers nor
    // state lines. Interstates are wider, and their shields filled.
    road: {
      interstate: { width: 1.5 },
      us: { width: 0.9 },
      size: 9,               // px, the numbers, at a map about 1,100 px wide
      weight: 600,
      padX: 3.5,
      height: 12.5,
      apart: 260,            // px between two shields of one road
      clear: 26,             // px kept clear around a shield of other roads' shields
      pad: 5,                // px kept clear around it of markers and names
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
      otherRadius: 2.2,
      // Size by tier (DESIGN.md, Marker size): a scale on the marker's width, so tier 3's markers
      // have about half the area of tier 1's. Shape and colour are taken; size is the one
      // variable left, and the one read most readily as "more" and "less".
      tierScale: { 1: 1, 2: 0.86, 3: 0.72 },
    },
    // Major cities (cities.js): a small open square and a light, cool grey name, so they read as
    // part of the base map and not as areas. A square, because circles and triangles are areas.
    city: {
      size: 4,               // px, the side of the square, at a map about 1,100 px wide
      fill: "#ffffff",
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
    // small and grey, so the top destinations stand out and the local favorites recede.
    label: {
      font: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
      tiers: {
        1: { nameSize: 14, nameWeight: 700 },
        2: { nameSize: 12, nameWeight: 500 },
        3: { nameSize: 11, nameWeight: 400 },
      },
      // On a map less than `below` px wide, as on a phone or a small tablet, tier 1's names are all this size instead, so that
      // there is room for more of them: 10.7 px there, where 14 would be 11.9.
      phone: { below: 768, nameSize: 12.6 },
      accessInk: "#9a3412",  // the "Access issue" line of the hover label
      haloWidth: 3,
      haloOpacity: 0.9,
      gap: 3,                // px between a marker and its label
      pad: 2,                // px kept clear around each label
      wrapFrom: 118,         // px: a name longer than this goes on two lines where it can
      limits: { 1: Infinity, 2: 2.7, 3: 1.8 },   // what writing a name may cost, by tier (labels.js); past it, it is left out
      assoc: 16,             // px beside a name kept free of other markers where it can be, so it reads as its own marker's
      // The hover label: an area's facts on a plate. It is read, not scanned, so its type is one
      // size for every tier, and a little larger than the map's labels, and its plate is solid.
      hover: { nameSize: 13, nameWeight: 700, subSize: 11, padX: 7, padY: 5 },
      ringWidth: 1.5,
      selectedWidth: 2.5,    // the same ring, heavier, around the marker of the area selected
    },
  };

  const looks = {
    // The land coloured by height, like a school atlas: green lowlands, brown high country, white peaks
    // (methodology/terrain.md). Its colours are in the image, from HEIGHTS in scripts/basemap.py.
    atlas: {
      background: "#b4d8e0",   // the sea and the Great Lakes
      rim: "#cbe5ea",          // the paler water along the coast
      // Canada, Mexico and the rest: a plain colour, and how strongly their own heights and relief, and their
      // lakes and rivers, show over it.
      neighbours: { land: "#efecdf", ground: 0.55, water: 0.55 },
      land: "#e6e9be",         // under the image, until it has loaded
      ground: { image: "heights", opacity: 1 },
      border: "#8a7a5a",       // lines between states
      coast: "#6f9aa3",        // the lower-48 outline
      water: { lake: "#9fcad6", shore: "#6fa8ba", river: "#6fa8ba" },
      road: {
        interstate: { line: "#a8503a", shield: "#8f3f2c", edge: "#ffffff", ink: "#ffffff" },
        us: { line: "#b9705a", shield: "#fffaf0", edge: "#b9705a", ink: "#7a3a28" },
      },
      // Marker colour by rock group (symbols.js), chosen again for this land: yellow was lost on tan, so
      // volcanic is near black. Checked with the dataviz palette validator, all pairs: every pair stays
      // apart under protan and deutan simulation (worst ΔE 9.8, target 8) and under normal vision
      // (worst 17.4, floor 15), and every colour is at least 16 from every colour of the land.
      rock: {
        granite: "#793a99",
        sandstone: "#d62f00",
        volcanic: "#282a34",
        limestone: "#0062e4",
        metamorphic: "#007d4f",
        other: "#8b8a93",
      },
      marker: { other: "#5c5c5a" },   // an area that a filter leaves out: a small grey dot, with a light edge
      // The inks keep at least 4.5:1 on every colour of the land, the darkest brown included, but not on
      // the darkest slopes, where the halo keeps the names readable.
      city: { ink: "#3b4a50" },   // the square's outline and the name
      label: {
        tiers: { 1: { nameInk: "#1e1c14" }, 2: { nameInk: "#3a3626" }, 3: { nameInk: "#4a4431" } },
        subInk: "#5c5640",
        halo: "#fbf8e8",       // a soft outline keeps text readable over state lines and slopes
        hover: { nameInk: "#1e1c14", edge: "#cfc8a6" },
        plate: "#fdfcf4",      // under the hover label
        ring: "#24231a",       // around the marker of the area hovered on the map or in the list
      },
      legendInk: "#6b6750",    // fill of the shape symbols in the legend, which carry no rock
    },

    // Light grey land with a pale relief: the look until 2026-12-26.
    minimal: {
      background: "#f6f6f4",   // everything around the land: sea, Canada, Mexico
      land: "#e3e2de",
      ground: { image: "relief", opacity: 0.6 },   // how strongly the shaded relief shows
      border: "#a5a299",       // grey, since white ones get lost among the relief's lit slopes
      coast: "#c4c2bb",
      // Pale, and greyer than limestone's blue, so they stay behind the markers.
      water: { lake: "#c3d3de", shore: "#9db4c4", river: "#9db4c4" },
      road: {
        interstate: { line: "#b8a27c", shield: "#8d7a58", edge: "#ffffff", ink: "#ffffff" },
        us: { line: "#c4b496", shield: "#fbfaf6", edge: "#b8a27c", ink: "#6b5d43" },
      },
      // Checked the same way against the land colour: worst ΔE 8.3 under simulation, 17.6 under normal vision.
      rock: {
        granite: "#9b3fa8",
        sandstone: "#ec4647",
        volcanic: "#f2a600",
        limestone: "#257de0",
        metamorphic: "#008a17",
        other: "#8a8a8a",
      },
      marker: { other: "#7b786f" },
      // Every ink keeps a contrast of at least 4.5:1 on the land colour (tier 3's grey: 5.0:1).
      city: { ink: "#51657a" },
      label: {
        tiers: { 1: { nameInk: "#1d1d1a" }, 2: { nameInk: "#3b3b37" }, 3: { nameInk: "#5f5f59" } },
        subInk: "#5f5f5a",
        halo: "#f6f6f4",
        hover: { nameInk: "#1d1d1a", edge: "#c4c2bb" },
        plate: "#f6f6f4",
        ring: "#2b2b28",
      },
      legendInk: "#6b6b66",
    },
  };

  const isObject = (v) => v !== null && typeof v === "object";
  function merge(a, b) {
    const out = { ...a };
    for (const [key, v] of Object.entries(b)) out[key] = isObject(v) && isObject(a[key]) ? merge(a[key], v) : v;
    return out;
  }
  const themes = Object.fromEntries(Object.entries(looks).map(([key, look]) => [key, merge(shared, look)]));
  window.ClimbMap = Object.assign(window.ClimbMap || {}, { themes, defaultTheme: "atlas" });
})();
