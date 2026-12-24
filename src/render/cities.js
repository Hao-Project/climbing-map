// Major cities, drawn under the areas so a reader can place them (methodology/cities.md says which
// cities, and why). They are part of the base map, not of the areas: they carry no facts, and
// nothing about an area depends on them.
//
//   ClimbMap.CITIES;             // [{ name, metro, lat, lon }], largest metro area first
//   const open = ClimbMap.openCities(items, taken, { half, apart });
//   const spots = ClimbMap.placeCities(items, taken, { width, height, half, gap, pad, apart });
//   const { labels, bare, cities } = ClimbMap.placeNames(labelItems, items, markers, { width, height, reserve, label, city });
//
// `placeCities` says which cities show, and where each name goes. `items` come largest city first,
// each { x, y, w, h }: the city's point and the size of its name. `taken` is what is on the map
// already, and always wins: { boxes, lines }, the areas' markers and labels as { x0, y0, x1, y1 },
// and their leader lines and tethers as { x1, y1, x2, y2 }. A city shows only if
//   - it is at least `apart` px from every larger city shown, so a cluster of cities is named by
//     its largest, and the others appear as the map is zoomed in;
//   - its square, `half` px either side of its point, is clear of everything on the map;
//   - so is its name, by `pad` px, in one of the spots beside it that labels.js tries.
// Otherwise it is left out, square and name together: a square with no name says nothing.
// Returns one spot per item, { x, y, align } as in labels.js, or null.
//
// `openCities` is asked first, before the areas' labels are placed, with only the markers and
// leader lines in `taken`: the boxes of the squares that could still show, which the labels then
// keep off (labels.js, `avoid` and `reserved`). Returns { item, square } for each.
//
// `placeNames` places the areas' labels and the cities together, so that no area loses its label to
// a city. `labelItems` are as placeLabels takes them, `markers` is the `taken` for openCities, and
// `label` and `city` are the options of placeLabels and placeCities. It places the labels as if there
// were no cities (`bare`), then again keeping off the open cities' squares, always if `reserve`, else
// only in a tie. If that hides a label `bare` shows, the city nearest that label is no longer kept
// clear, and neither is a city that doesn't show in the end; then the labels are placed again, until
// neither happens. With no city kept clear the labels are as in `bare`, so it always ends. A city not
// kept clear still shows if there happens to be room. The labels prefer their spots in `bare`, so they
// differ from it only because of a city, and `bare` is what the caller should remember for `prefer`.
// Pure geometry: no d3, no DOM.
(function () {
  // Populations: 2020 census, metropolitan statistical areas (US Census Bureau, public domain).
  // Points: the main city of each, from Natural Earth's 1:10m populated places (public domain).
  const CITIES = [
    { name: "New York", metro: 20081990, lat: 40.72, lon: -74.00 },
    { name: "Los Angeles", metro: 13200973, lat: 34.05, lon: -118.23 },
    { name: "Chicago", metro: 9450304, lat: 41.85, lon: -87.64 },
    { name: "Dallas", metro: 7637398, lat: 32.77, lon: -96.79 },
    { name: "Houston", metro: 7149604, lat: 29.74, lon: -95.35 },
    { name: "Washington, D.C.", metro: 6278594, lat: 38.90, lon: -77.01 },
    { name: "Philadelphia", metro: 6245020, lat: 39.95, lon: -75.18 },
    { name: "Miami", metro: 6138356, lat: 25.79, lon: -80.23 },
    { name: "Atlanta", metro: 6106847, lat: 33.74, lon: -84.37 },
    { name: "Boston", metro: 4944611, lat: 42.33, lon: -71.07 },
    { name: "Phoenix", metro: 4851102, lat: 33.45, lon: -112.07 },
    { name: "San Francisco", metro: 4748982, lat: 37.78, lon: -122.40 },
    { name: "Riverside", metro: 4599842, lat: 33.94, lon: -117.40 },
    { name: "Detroit", metro: 4392390, lat: 42.33, lon: -83.05 },
    { name: "Seattle", metro: 4018797, lat: 47.60, lon: -122.32 },
    { name: "Minneapolis", metro: 3690271, lat: 44.98, lon: -93.25 },
    { name: "San Diego", metro: 3298648, lat: 32.72, lon: -117.15 },
    { name: "Tampa", metro: 3175291, lat: 27.95, lon: -82.46 },
    { name: "Denver", metro: 2963814, lat: 39.74, lon: -104.99 },
    { name: "Baltimore", metro: 2844523, lat: 39.28, lon: -76.61 },
    { name: "St. Louis", metro: 2820285, lat: 38.64, lon: -90.24 },
    { name: "Orlando", metro: 2673391, lat: 28.51, lon: -81.38 },
    { name: "Charlotte", metro: 2660348, lat: 35.21, lon: -80.83 },
    { name: "San Antonio", metro: 2558115, lat: 29.42, lon: -98.49 },
    { name: "Portland", metro: 2512843, lat: 45.52, lon: -122.68 },
    { name: "Pittsburgh", metro: 2457036, lat: 40.43, lon: -80.00 },
    { name: "Sacramento", metro: 2397388, lat: 38.58, lon: -121.47 },
    { name: "Austin", metro: 2283379, lat: 30.27, lon: -97.74 },
    { name: "Las Vegas", metro: 2265475, lat: 36.16, lon: -115.15 },
    { name: "Cincinnati", metro: 2249781, lat: 39.16, lon: -84.46 },
    { name: "Kansas City", metro: 2192065, lat: 39.11, lon: -94.61 },
    { name: "Cleveland", metro: 2185727, lat: 41.47, lon: -81.70 },
    { name: "Columbus", metro: 2138941, lat: 39.98, lon: -82.99 },
    { name: "Indianapolis", metro: 2089636, lat: 39.75, lon: -86.17 },
    { name: "Nashville", metro: 2014420, lat: 36.17, lon: -86.78 },
    { name: "San Jose", metro: 2000489, lat: 37.33, lon: -121.89 },
    { name: "Virginia Beach", metro: 1780062, lat: 36.86, lon: -75.98 },
    { name: "Providence", metro: 1676579, lat: 41.82, lon: -71.42 },
    { name: "Jacksonville", metro: 1605844, lat: 30.33, lon: -81.67 },
    { name: "Milwaukee", metro: 1574713, lat: 43.03, lon: -87.92 },
    { name: "Oklahoma City", metro: 1425703, lat: 35.47, lon: -97.52 },
    { name: "Raleigh", metro: 1413967, lat: 35.77, lon: -78.65 },
    { name: "Louisville", metro: 1362145, lat: 38.23, lon: -85.75 },
    { name: "Memphis", metro: 1345436, lat: 35.14, lon: -90.03 },
    { name: "Richmond", metro: 1314424, lat: 37.55, lon: -77.45 },
    { name: "Salt Lake City", metro: 1257939, lat: 40.78, lon: -111.93 },
    { name: "Birmingham", metro: 1180632, lat: 33.53, lon: -86.82 },
    { name: "Buffalo", metro: 1166897, lat: 42.88, lon: -78.88 },
    { name: "Fresno", metro: 1164904, lat: 36.75, lon: -119.77 },
    { name: "Hartford", metro: 1150500, lat: 41.77, lon: -72.68 },
    { name: "Grand Rapids", metro: 1149996, lat: 42.96, lon: -85.67 },
    { name: "Rochester", metro: 1065398, lat: 43.17, lon: -77.62 },
    { name: "Tucson", metro: 1043435, lat: 32.21, lon: -110.89 },
    { name: "Tulsa", metro: 1015338, lat: 36.12, lon: -95.93 },
    { name: "New Orleans", metro: 1007286, lat: 29.97, lon: -90.09 },
  ];

  const squareAt = (x, y, half) => ({ x0: x - half, y0: y - half, x1: x + half, y1: y + half });
  const isFree = (r, boxes, lines) => {
    const { overlaps, crosses } = ClimbMap.labelGeometry;
    return boxes.every((b) => !overlaps(r, b)) && lines.every((l) => !crosses(r, l.x1, l.y1, l.x2, l.y2));
  };

  function openCities(items, taken, { half = 2, apart = 0 } = {}) {
    const open = [];
    for (const item of items) {
      const { x, y } = item;
      if (open.some((c) => Math.hypot(c.x - x, c.y - y) < apart)) continue;
      const square = squareAt(x, y, half);
      if (isFree(square, taken.boxes, taken.lines)) open.push({ x, y, item, square });
    }
    return open.map(({ item, square }) => ({ item, square }));
  }

  function placeCities(items, taken, { width = Infinity, height = Infinity, half = 2, gap = 3, pad = 2, apart = 0 } = {}) {
    const { labelSpots } = ClimbMap.labelGeometry;
    const boxes = taken.boxes.slice();
    const free = (r) => isFree(r, boxes, taken.lines);
    const inMap = (r) => r.x0 >= 0 && r.y0 >= 0 && r.x1 <= width && r.y1 <= height;
    const shown = [];
    return items.map(({ x, y, w, h }) => {
      if (shown.some((c) => Math.hypot(c.x - x, c.y - y) < apart)) return null;
      const square = squareAt(x, y, half);
      if (!free(square)) return null;
      const box = { left: half, right: half, up: half, down: half };
      const block = (s) => ({ x0: s.x - pad, y0: s.y - pad, x1: s.x + w + pad, y1: s.y + h + pad });
      const spot = labelSpots({ x, y, box, w, h, lineH: h }, gap).find((s) => inMap(block(s)) && free(block(s)));
      if (!spot) return null;
      shown.push({ x, y });
      boxes.push(square, { x0: spot.x, y0: spot.y, x1: spot.x + w, y1: spot.y + h });
      return spot;
    });
  }

  function placeNames(labelItems, items, markers, { width, height, reserve = false, label = {}, city = {} } = {}) {
    const place = (list, squares) => ClimbMap.placeLabels(list,
      { width, height, ...label, [reserve ? "reserved" : "avoid"]: squares });
    const bare = place(labelItems, []);
    const again = labelItems.map((item, i) => ({ ...item, prefer: bare[i].index }));
    let kept = openCities(items, markers, city);
    for (;;) {
      const labels = kept.length ? place(again, kept.map((c) => c.square)) : bare;
      const lost = labels.findIndex((l, i) => !l.spot && bare[i].spot);
      if (lost >= 0) {
        const { x, y } = labelItems[lost];
        const far = (c) => Math.hypot(c.item.x - x, c.item.y - y);
        const nearest = kept.reduce((a, b) => (far(b) < far(a) ? b : a));
        kept = kept.filter((c) => c !== nearest);
        continue;
      }
      const boxes = markers.boxes.slice();
      const lines = markers.lines.slice();
      labels.forEach(({ spot, size, tether }, i) => {
        const z = labelItems[i].sizes[size];
        if (spot) boxes.push({ x0: spot.x, y0: spot.y, x1: spot.x + z.w, y1: spot.y + z.h });
        if (tether) lines.push(tether);
      });
      const cities = placeCities(items, { boxes, lines }, { width, height, ...city });
      const shown = new Set(items.filter((_, i) => cities[i]));
      if (kept.every((c) => shown.has(c.item))) return { labels, bare, cities };
      kept = kept.filter((c) => shown.has(c.item));
    }
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { CITIES, openCities, placeCities, placeNames });
})();
