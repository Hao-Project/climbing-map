// Highway shields: where the numbers of the interstates and US highways go on the map. The lines
// themselves are drawn by map.js; methodology/highways.md says which roads show, and at which zoom.
//
//   const spots = ClimbMap.placeShields(routes, taken, { width, height, pad, apart, clear });
//
// `routes` come most important first, each { w, h, lines }: the size of its shield, and its lines as
// lists of points [x, y]. `taken` is what is on the map already, and always wins: the boxes
// { x0, y0, x1, y1 } of the markers, the names and the cities. A shield sits on its road, clear of all of
// them by `pad` px, at least `apart` px from the last one of the same road and `clear` px from any other.
// Where a road has no such spot it has no shield: the line is there all the same.
// Returns the spots, { route, x, y }, `route` being the route's place in `routes`.
//
// The same input always gives the same spots. Pure geometry: no d3, no DOM.
(function () {
  const STEP = 12;    // px between the points of a road that are tried
  const CELL = 64;    // px: what is taken is looked up by the square of the map it is in

  function placeShields(routes, taken, { width = Infinity, height = Infinity, pad = 3, apart = 300, clear = 40 } = {}) {
    const cells = new Map();
    const each = (b, fn) => {
      for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) {
        for (let j = Math.floor(b.y0 / CELL); j <= Math.floor(b.y1 / CELL); j++) if (fn(`${i},${j}`)) return true;
      }
      return false;
    };
    const take = (b) => { each(b, (key) => { if (!cells.has(key)) cells.set(key, []); cells.get(key).push(b); }); };
    const hits = (b) => each(b, (key) => (cells.get(key) || []).some((c) => b.x0 < c.x1 && b.x1 > c.x0 && b.y0 < c.y1 && b.y1 > c.y0));
    taken.forEach(take);

    const spots = [];
    routes.forEach(({ w, h, lines }, route) => {
      const own = [];
      const box = (x, y, by) => ({ x0: x - w / 2 - by, y0: y - h / 2 - by, x1: x + w / 2 + by, y1: y + h / 2 + by });
      const attempt = (x, y) => {
        if (x < w || y < h || x > width - w || y > height - h) return;
        if (own.some((s) => Math.hypot(s.x - x, s.y - y) < apart)) return;
        if (hits(box(x, y, pad))) return;
        own.push({ route, x, y });
        take(box(x, y, clear));
      };
      // The longest lines first, each from its middle out, so a shield sits well along its road.
      for (const points of along(lines)) {
        const middle = points.length >> 1;
        for (let i = 0; i < points.length; i++) {
          const p = points[middle + (i % 2 ? (i + 1) >> 1 : -(i >> 1))];
          if (p) attempt(p[0], p[1]);
        }
      }
      spots.push(...own);
    });
    return spots;
  }

  // Points every STEP px along each line, the longest line first. A line shorter than that has none.
  function along(lines) {
    return lines.map((line) => {
      const points = [];
      let next = STEP / 2;
      let at = 0;
      for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1];
        const [bx, by] = line[i];
        const d = Math.hypot(bx - ax, by - ay);
        for (; next <= at + d; next += STEP) {
          const f = (next - at) / d;
          points.push([ax + (bx - ax) * f, ay + (by - ay) * f]);
        }
        at += d;
      }
      return points;
    }).filter((points) => points.length).sort((a, b) => b.length - a.length);
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { placeShields });
})();
