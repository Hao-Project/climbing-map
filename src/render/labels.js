// Labels (DESIGN.md, Behaviour): where each marker's label goes, or whether it is hidden.
//
//   const spots = ClimbMap.placeLabels(items, { markers, leaders, width, height, gap, pad });
//
// `items` come highest rank first, each { x, y, box, sizes }: the marker's centre, its box (extents
// left, right, up and down from the centre), and the label's sizes, longest first, each
// { w, h, lineH }: the block's width and height and the height of its first line. (The map passes
// two: the full label, then the name alone.) Labels are placed greedily, in that order. Each tries
// the spots around its marker in turn (see candidates) with its full size, then with each shorter
// one, and takes the first spot that stays inside the map and clear, by `pad` px, of every marker,
// every leader line and every label already placed.
//
// Returns one { spot, size, hover } per item: the spot taken (null if none was clear, and the
// label is hidden), the index of the size used, and the spot to show the full label in on hover.
// A spot is { x, y, align }: the block's top-left corner, and how its lines align ("start",
// "middle" or "end"). Pure geometry: no d3, no DOM.
(function () {
  // The spots tried around a marker, in order of preference. `gap` is the space between the
  // marker and its label. First the four sides: right and left with the first line centred on the
  // marker, then below and above, centred. Then right and left with the label raised so that it
  // ends level with the marker, or centred on it. Last, below and above slid sideways, a sixth of
  // the label's width at a time, until its edge is over the marker's centre.
  function candidates({ x, y, box, w, h, lineH }, gap) {
    const right = x + box.right + gap;
    const left = x - box.left - gap - w;
    const below = y + box.down + gap;
    const above = y - box.up - gap - h;
    const spots = [
      { x: right, y: y - lineH / 2, align: "start" },
      { x: left, y: y - lineH / 2, align: "end" },
      { x: x - w / 2, y: below, align: "middle" },
      { x: x - w / 2, y: above, align: "middle" },
      { x: right, y: y + lineH / 2 - h, align: "start" },
      { x: left, y: y + lineH / 2 - h, align: "end" },
      { x: right, y: y - h / 2, align: "start" },
      { x: left, y: y - h / 2, align: "end" },
    ];
    for (let i = 1; i <= 3; i++) {
      const shift = (i * w) / 6;
      for (const top of [below, above]) {
        spots.push({ x: x - w / 2 + shift, y: top, align: "start" });
        spots.push({ x: x - w / 2 - shift, y: top, align: "end" });
      }
    }
    return spots;
  }

  const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

  // Does the segment from (x1, y1) to (x2, y2) pass through rectangle r? (Liang–Barsky clipping.)
  function crosses(r, x1, y1, x2, y2) {
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;
    for (const [p, q] of [[-dx, x1 - r.x0], [dx, r.x1 - x1], [-dy, y1 - r.y0], [dy, r.y1 - y1]]) {
      if (p === 0) {
        if (q < 0) return false;
      } else {
        const t = q / p;
        if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
        else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
    }
    return true;
  }

  function placeLabels(items, { markers = [], leaders = [], width = Infinity, height = Infinity, gap = 3, pad = 2 } = {}) {
    const markerRects = markers.map((m) => ({
      x0: m.x - m.box.left, x1: m.x + m.box.right, y0: m.y - m.box.up, y1: m.y + m.box.down,
    }));
    const placed = [];
    return items.map((item) => {
      const inMap = (s, z) => s.x >= pad && s.y >= pad && s.x + z.w <= width - pad && s.y + z.h <= height - pad;
      const clear = (s, z) => {
        const r = { x0: s.x - pad, y0: s.y - pad, x1: s.x + z.w + pad, y1: s.y + z.h + pad };
        return markerRects.every((m) => !overlaps(r, m)) &&
          leaders.every((l) => !crosses(r, l.x1, l.y1, l.x2, l.y2)) &&
          placed.every((p) => !overlaps(r, p));
      };
      const full = item.sizes[0];
      const fullSpots = candidates({ ...item, ...full }, gap);
      const hover = fullSpots.find((s) => inMap(s, full)) || fullSpots[0];
      for (let size = 0; size < item.sizes.length; size++) {
        const z = item.sizes[size];
        const spot = (size ? candidates({ ...item, ...z }, gap) : fullSpots).find((s) => inMap(s, z) && clear(s, z));
        if (spot) {
          placed.push({ x0: spot.x, y0: spot.y, x1: spot.x + z.w, y1: spot.y + z.h });
          return { spot, size, hover };
        }
      }
      return { spot: null, size: 0, hover };
    });
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { placeLabels });
})();
