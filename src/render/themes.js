// Map themes, read by the shared renderer (map.js) so the web page and the poster look the same.
// One object per theme. Only "minimal" exists so far; topo and vintage come later (DESIGN.md, Themes).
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
    },
  };
  window.ClimbMap = Object.assign(window.ClimbMap || {}, { themes, defaultTheme: "minimal" });
})();
