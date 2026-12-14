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
        circleArea: 72,        // px², at a map about 1,100 px wide
        triangleArea: 110,
        stroke: "#ffffff",     // a ring that keeps touching markers apart
        strokeWidth: 1.2,
        dot: "#ffffff",        // the dot inside the triangle for "routes and bouldering"
        dotRadius: 1.8,
        gap: 1,                // px kept clear between the rings of markers spread apart
      },
      // A marker moved off its true point by spread.js: a thin line back to the point, and a dot on it.
      leader: {
        stroke: "#6b6b66",
        width: 0.8,
        dotRadius: 1.6,        // at a map about 1,100 px wide, like the markers
      },
      // Map labels: the name, then the `includes` callout and the style line, smaller. Sizes are px
      // at a map about 1,100 px wide; they scale with the map less than markers do (85–115%).
      label: {
        font: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
        nameSize: 12,
        nameWeight: 600,
        nameInk: "#2b2b28",
        subSize: 10,
        subInk: "#5f5f5a",
        halo: "#f6f6f4",       // a soft outline in the background colour keeps text readable over state lines
        haloWidth: 3,
        haloOpacity: 0.9,
        gap: 3,                // px between a marker and its label
        pad: 2,                // px kept clear around each label
      },
      legendInk: "#6b6b66",    // fill of the shape symbols in the legend, which carry no rock
    },
  };
  window.ClimbMap = Object.assign(window.ClimbMap || {}, { themes, defaultTheme: "minimal" });
})();
