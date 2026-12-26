// Crowded markers (DESIGN.md, Crowded markers): moves markers apart so that no two overlap.
//
//   const at = ClimbMap.spread(items, { width, height, gap });   // [[x, y], ...], one per item
//
// `items` come most important first, each { x, y, r }: the marker's true point and the radius of the
// circle to keep clear around it. Markers are placed one at a time, in that order. Each stays
// on its true point if nothing placed before it is in the way; otherwise it moves to the nearest
// point where it is clear of all of them, by `gap` px. If that takes it round to the far side of one
// of them, more than FLIP from its true direction, it goes to the nearest clear point within SWING of
// its true direction from each instead, so an area west of another isn't drawn east of it. In a
// crowd so tight that no such point is near, the nearest clear point has to do. So:
//   - of two overlapping markers, the one that comes first stays put;
//   - a marker's place depends only on the markers before it, so showing more areas after them never
//     moves the ones already shown;
//   - the result is the same every time (no randomness, no iterations to converge).
// Markers also stay inside the width × height box. Pure geometry: no d3, no DOM.
(function () {
  const FLIP = Math.PI / 2;
  const SWING = Math.PI / 3;
  const STEPS = 120;   // points tried around each marker for one on the right side

  function spread(items, { width = Infinity, height = Infinity, gap = 0 } = {}) {
    const placed = [];
    return items.map(({ x, y, r }) => {
      let at = nearestFree(x, y, r, placed, width, height, gap);
      const moved = at[0] !== x || at[1] !== y;
      if (moved && !within(FLIP, at[0], at[1], x, y, placed)) at = nearestOnSide(x, y, r, placed, width, height, gap) || at;
      placed.push({ x: at[0], y: at[1], r, trueX: x, trueY: y });
      return at;
    });
  }

  // The point nearest (x, y) where a circle of radius r overlaps none of `placed`. Each placed
  // circle keeps the new centre out of a disc of radius r + its own radius + gap. The nearest point
  // outside a set of discs is either the nearest point on one disc's edge, or a point where two
  // edges cross, so only those are tried. Discs too far away to matter are left out of the
  // candidates (but not of the check), and the search widens until a free point turns up.
  function nearestFree(x, y, r, placed, width, height, gap) {
    const inBox = (px, py) => px >= r && px <= width - r && py >= r && py <= height - r;
    const discs = placed.map((c) => ({ x: c.x, y: c.y, R: r + c.r + gap }));
    const free = (px, py) => inBox(px, py) &&
      discs.every((d) => (px - d.x) ** 2 + (py - d.y) ** 2 >= d.R * d.R - 1e-6);
    if (free(x, y)) return [x, y];

    const maxR = Math.max(...discs.map((d) => d.R));
    const far = Math.hypot(Math.min(width, 1e5), Math.min(height, 1e5));
    for (let reach = 2 * maxR; ; reach *= 2) {
      const near = discs.filter((d) => Math.hypot(x - d.x, y - d.y) <= reach + d.R);
      let best = null;
      let bestDist = Infinity;
      const tryPoint = (px, py) => {
        const dist = Math.hypot(px - x, py - y);
        if (dist < bestDist && free(px, py)) { best = [px, py]; bestDist = dist; }
      };
      for (const d of near) {
        const dx = x - d.x;
        const dy = y - d.y;
        const len = Math.hypot(dx, dy);
        if (len > 1e-9) {
          tryPoint(d.x + (dx / len) * d.R, d.y + (dy / len) * d.R);
        } else {
          // On the same point as a placed marker: any direction is as near; try twelve, down first.
          for (let i = 0; i < 12; i++) {
            const a = Math.PI / 2 + (i * Math.PI) / 6;
            tryPoint(d.x + Math.cos(a) * d.R, d.y + Math.sin(a) * d.R);
          }
        }
      }
      for (let i = 0; i < near.length; i++) {
        for (let j = i + 1; j < near.length; j++) {
          for (const p of crossings(near[i], near[j])) tryPoint(p[0], p[1]);
        }
      }
      // A point this near is the nearest overall: any disc edge through a nearer point is in `near`.
      if (best && bestDist <= reach) return best;
      if (reach > far) return best || [x, y];
    }
  }

  // Whether a marker with its true point at (x, y), put at (px, py), is seen from every placed one within
  // `angle` of its true direction.
  function within(angle, px, py, x, y, placed) {
    return placed.every((c) => {
      const [ux, uy, vx, vy] = [x - c.trueX, y - c.trueY, px - c.x, py - c.y];
      return ux * vx + uy * vy >= Math.cos(angle) * Math.hypot(ux, uy) * Math.hypot(vx, vy) - 1e-9;
    });
  }

  // Like nearestFree, but within SWING of its true direction from every placed marker: the nearest of STEPS points around
  // each marker nearby, or null if there is none within two markers' widths.
  function nearestOnSide(x, y, r, placed, width, height, gap) {
    const free = (px, py) => px >= r && px <= width - r && py >= r && py <= height - r &&
      placed.every((c) => Math.hypot(px - c.x, py - c.y) >= r + c.r + gap - 1e-6);
    let best = null;
    let bestDist = 2 * Math.max(...placed.map((c) => r + c.r + gap));
    for (const c of placed) {
      const R = r + c.r + gap;
      if (Math.hypot(x - c.x, y - c.y) > bestDist + R) continue;
      const from = Math.atan2(y - c.trueY, x - c.trueX);
      for (let i = 0; i < STEPS; i++) {
        const a = from + (i * 2 * Math.PI) / STEPS;
        const px = c.x + Math.cos(a) * R;
        const py = c.y + Math.sin(a) * R;
        const dist = Math.hypot(px - x, py - y);
        if (dist < bestDist && free(px, py) && within(SWING, px, py, x, y, placed)) { best = [px, py]; bestDist = dist; }
      }
    }
    return best;
  }

  // Where the edges of two discs cross: zero, one or two points.
  function crossings(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy);
    if (d < 1e-9 || d > a.R + b.R || d < Math.abs(a.R - b.R)) return [];
    const along = (a.R * a.R - b.R * b.R + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, a.R * a.R - along * along));
    const mx = a.x + (dx * along) / d;
    const my = a.y + (dy * along) / d;
    return [[mx + (dy * h) / d, my - (dx * h) / d], [mx - (dy * h) / d, my + (dx * h) / d]];
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { spread });
})();
