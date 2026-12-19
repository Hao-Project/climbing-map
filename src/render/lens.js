// The lens (DESIGN.md, Behaviour): where the names go when the web page sets out the markers
// around the pointer in a crowded spot. Excentric labelling, after Fekete and Plaisant,
// "Excentric labeling: dynamic neighborhood labeling for data visualization", CHI 1999.
//
//   const spots = ClimbMap.lensLayout(items, { cx, cy, r, gap, width, height, pad });
//
// `items` are the markers inside the lens, each { x, y, w, h }: the marker's spot on screen and the
// size of its name's block. The lens is a circle of radius r about (cx, cy). Names of markers left
// of the centre go in a column to the left of the circle, right-aligned; the others in a column to
// the right. Each column is sorted top to bottom by its markers' height on the map, so the lines
// from markers to names don't cross within a column, and centred on the lens, kept on the map. A
// column that would run off the side of the map gives its names to the other one.
//
// Returns one { x, y, align, ax, ay } per item: the block's top-left corner, its alignment ("end"
// on the left, "start" on the right), and where the line from the marker meets it. Pure geometry:
// no d3, no DOM.
(function () {
  function lensLayout(items, { cx, cy, r, gap = 14, width = Infinity, height = Infinity, pad = 4 } = {}) {
    let left = items.filter((d) => d.x < cx);
    let right = items.filter((d) => d.x >= cx);
    const widest = (list) => Math.max(0, ...list.map((d) => d.w));
    if (cx - r - gap - widest(left) < pad) {
      right = right.concat(left);
      left = [];
    } else if (cx + r + gap + widest(right) > width - pad) {
      left = left.concat(right);
      right = [];
    }
    const at = new Map();
    for (const [list, side] of [[left, -1], [right, 1]]) {
      list.sort((a, b) => a.y - b.y);
      const total = list.reduce((s, d) => s + d.h, 0);
      let top = Math.max(pad, Math.min(height - pad - total, cy - total / 2));
      const ax = cx + side * (r + gap);
      for (const d of list) {
        at.set(d, { x: side < 0 ? ax - d.w : ax, y: top, align: side < 0 ? "end" : "start", ax, ay: top + d.h / 2 });
        top += d.h;
      }
    }
    return items.map((d) => at.get(d));
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { lensLayout });
})();
