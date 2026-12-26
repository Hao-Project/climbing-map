// The areas whose names come first (methodology/display.md): the ten that must have their name on the map
// at every size of screen, a phone's included. map.js gives their markers
// and their names room before all others, whatever the width of the map.
//
// This is a rule for drawing, not a rank: nothing on the page calls them a top 10, and inside a tier the
// areas are still in no order (methodology/tiers.md). The list is here and not in data/ for that reason.
// `make check` compares it with display.md.
(function () {
  const FIRST_NAMES = [
    "Yosemite Valley",
    "Red River Gorge",
    "Bishop",
    "Joshua Tree",
    "Indian Creek",
    "Red Rock",
    "Hueco Tanks",
    "The Gunks",
    "Joe's Valley",
    "Smith Rock",
  ];

  const root = typeof window !== "undefined" ? window : globalThis;
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { FIRST_NAMES });
})();
