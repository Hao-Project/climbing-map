// Labels (DESIGN.md, Behaviour): where each marker's label goes, or whether it is hidden.
//
//   const spots = ClimbMap.placeLabels(items, { width, height, gap, pad, assoc, reach, avoid, reserved });
//   const spot = ClimbMap.hoverSpot(item, size, bounds, gap);   // the hover label's place
//
// `items` come highest rank first, each { x, y, box, leader, rank, sizes, prefer, tether }: the marker's centre, its box (extents left, right, up and down from the centre), its
// leader line { x1, y1, x2, y2 } if it has one (else null), its rank (a number, 1 the highest;
// areas in one range of ranks share it), and the label's sizes to try, longest first, each
// { w, h, lineH }: the block's width and height and the height of its first line. `prefer` is the index of the spot the label took last
// time (in the order `candidates` lists them), or null. `tether` says whether the label may move
// away from its marker, tied to it by a thin line (the map allows it for the top 20).
//
// Labels are placed greedily, in that order, so a higher rank always chooses first. Each takes
// the first of these that works, trying its sizes longest first within each:
//   1. A spot beside its marker that stays on the map, is clear by `pad` px of every marker, leader
//      line and label already placed, and also has no other marker within `assoc` px of its text
//      (half that above and below), so the label reads as its own marker's and no other's (Imhof).
//   2. The same without that extra room.
//   3. A spot beside its marker that covers only markers and leader lines of areas ranked below it,
//      never another label or an area of its own rank or above: of these, the one that covers the
//      fewest. So a label is never hidden by an area ranked below it.
//   4. For a tether item, a spot further out, up to `reach` px from the marker, tied to it by a thin
//      line. The label follows the rules of 3; the line crosses no marker, label or other line.
//      Of these, the one that covers the fewest, and the nearest of those.
// Within 1 and 2 the spot taken last time is tried first, so a label stays where it was when the
// slider or a zoom changes what is around it, as long as that spot is still clear (Been, Daiches
// and Yap, "Dynamic map labeling", 2006: labels shouldn't jump about as the view changes).
//
// `reserved` and `avoid` are lists of boxes { x0, y0, x1, y1 }: the major cities' squares
// (cities.js). No label may cover a `reserved` box, whatever its rank. An `avoid` box only settles
// ties: within 1 and within 2, among the spots for the same size of label, the first that covers
// none of them is taken, if there is one. So it never shortens the label itself or sends it to a
// worse kind of spot, though a label that moves can take room from one ranked below it.
//
// Returns one { spot, size, index, tether } per item: the spot taken (null if none was found, and
// the label is hidden), the index of the size used, the spot's index for `prefer` next time (null
// for a tethered label), and the tether { x1, y1, x2, y2 } if the label sits away from its marker
// (else null). A spot is { x, y, align }: the block's top-left corner, and how its lines align
// ("start", "middle" or "end"). Pure geometry: no d3, no DOM.
(function () {
  // The spots tried beside a marker, in order of preference. `gap` is the space between the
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

  // The spots tried away from a marker, for a tether: rings 10 px apart out to `reach`, each
  // trying right, left, below, above and then the four diagonals. (ax, ay) is where the line meets
  // the label: the middle of its first line's near side, or its near corner on a diagonal.
  function tetherSpots({ x, y, box, w, h, lineH }, gap, reach) {
    const spots = [];
    const r = Math.max(box.left, box.right, box.up, box.down);
    for (let d = r + gap + 10; d <= reach; d += 10) {
      const e = d * Math.SQRT1_2;
      spots.push(
        { x: x + d, y: y - lineH / 2, align: "start", ax: x + d, ay: y },
        { x: x - d - w, y: y - lineH / 2, align: "end", ax: x - d, ay: y },
        { x: x - w / 2, y: y + d, align: "middle", ax: x, ay: y + d },
        { x: x - w / 2, y: y - d - h, align: "middle", ax: x, ay: y - d },
        { x: x + e, y: y + e, align: "start", ax: x + e, ay: y + e },
        { x: x - e - w, y: y + e, align: "end", ax: x - e, ay: y + e },
        { x: x + e, y: y - e - h, align: "start", ax: x + e, ay: y - e },
        { x: x - e - w, y: y - e - h, align: "end", ax: x - e, ay: y - e },
      );
      for (let j = spots.length - 8; j < spots.length; j++) spots[j].ring = d;
    }
    return spots;
  }

  // Where the hover label goes: the first spot beside the marker that keeps it inside `bounds`
  // { x0, y0, x1, y1 }, the part of the map on screen. It may cover other markers. If no spot fits
  // (a marker at the very edge of the window), the first one, pushed inside.
  function hoverSpot({ x, y, box }, z, bounds, gap = 3) {
    const spots = candidates({ x, y, box, ...z }, gap);
    const fits = (s) => s.x >= bounds.x0 && s.y >= bounds.y0 && s.x + z.w <= bounds.x1 && s.y + z.h <= bounds.y1;
    const inside = (v, size, lo, hi) => Math.max(lo, Math.min(v, hi - size));
    return spots.find(fits)
      || { ...spots[0], x: inside(spots[0].x, z.w, bounds.x0, bounds.x1), y: inside(spots[0].y, z.h, bounds.y0, bounds.y1) };
  }

  const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const grow = (r, dx, dy) => ({ x0: r.x0 - dx, y0: r.y0 - dy, x1: r.x1 + dx, y1: r.y1 + dy });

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

  // Do two segments cross? Touching at an end doesn't count.
  function cut(a, b) {
    const side = (s, px, py) => Math.sign((s.x2 - s.x1) * (py - s.y1) - (s.y2 - s.y1) * (px - s.x1));
    return side(b, a.x1, a.y1) * side(b, a.x2, a.y2) < 0 && side(a, b.x1, b.y1) * side(a, b.x2, b.y2) < 0;
  }

  function placeLabels(items, { width = Infinity, height = Infinity, gap = 3, pad = 2, assoc = 0, reach = 0, avoid = [], reserved = [] } = {}) {
    const marks = items.map((m) => ({
      x0: m.x - m.box.left, x1: m.x + m.box.right, y0: m.y - m.box.up, y1: m.y + m.box.down,
    }));
    // Does rectangle r touch item j's marker or leader line?
    const touches = (r, j) => {
      const l = items[j].leader;
      return overlaps(r, marks[j]) || (l != null && crosses(r, l.x1, l.y1, l.x2, l.y2));
    };
    const placed = reserved.slice();   // the boxes no label may cover: `reserved`, and the labels placed so far
    const lines = [];    // the tethers drawn so far
    const out = items.map(() => ({ spot: null, size: 0, index: null, tether: null }));
    const inMap = (s, z) => s.x >= pad && s.y >= pad && s.x + z.w <= width - pad && s.y + z.h <= height - pad;
    const block = (spot, z) => ({ x0: spot.x - pad, y0: spot.y - pad, x1: spot.x + z.w + pad, y1: spot.y + z.h + pad });
    const free = (r) => placed.every((p) => !overlaps(r, p)) && lines.every((l) => !crosses(r, l.x1, l.y1, l.x2, l.y2));
    // How many markers ranked below item i does r touch? Infinity if it touches one of its own
    // rank or above (its own marker included).
    const cover = (r, i) => {
      let n = 0;
      for (let j = 0; j < items.length; j++) {
        if (!touches(r, j)) continue;
        if (!(items[j].rank > items[i].rank)) return Infinity;
        n++;
      }
      return n;
    };

    items.forEach((item, i) => {
      // Every spot beside the marker, at every size, in the order tried, that stays on the map and
      // clear of the labels and tethers already placed. The spot taken last time goes first
      // within each size.
      const open = item.sizes.flatMap((z, size) => {
        const spots = candidates({ ...item, ...z }, gap).map((spot, index) => ({ spot, index, size, z }));
        if (item.prefer != null && spots[item.prefer]) spots.unshift(...spots.splice(item.prefer, 1));
        return spots;
      }).filter((t) => inMap(t.spot, t.z)).map((t) => ({ ...t, r: block(t.spot, t.z) })).filter((t) => free(t.r));
      const clear = (t) => items.every((_, j) => !touches(t.r, j));
      const alone = (t) => items.every((_, j) => j === i || !overlaps(grow(t.r, assoc, assoc / 2), marks[j]));
      const uncovers = (t) => avoid.every((b) => !overlaps(t.r, b));
      const first = (ok) => {
        const t = open.find(ok);
        return t && (open.find((u) => u.size === t.size && uncovers(u) && ok(u)) || t);
      };
      let pick = first((t) => clear(t) && alone(t)) || first(clear);
      if (!pick) {
        let fewest = Infinity;
        for (const t of open) {
          const n = cover(t.r, i);
          if (n < fewest) { fewest = n; pick = t; }
        }
      }
      if (!pick && item.tether) pick = tether(item, i);
      if (!pick) return;
      const { spot, size, index, z, line } = pick;
      placed.push({ x0: spot.x, y0: spot.y, x1: spot.x + z.w, y1: spot.y + z.h });
      if (line) lines.push(line);
      Object.assign(out[i], { spot, size, index: line ? null : index, tether: line || null });
    });

    // Rule 4: a spot away from the marker, on a line from the marker's edge to the label.
    function tether(item, i) {
      const r0 = Math.max(item.box.left, item.box.right, item.box.up, item.box.down) + 1;
      const others = items.flatMap((m, j) => (j !== i && m.leader ? [m.leader] : []));
      // Nearest ring first; within a ring, the longer size first, then the order of the sides.
      const tries = item.sizes.flatMap((z, size) => tetherSpots({ ...item, ...z }, gap, reach)
        .map((spot) => ({ spot, size, z })))
        .sort((a, b) => a.spot.ring - b.spot.ring || a.size - b.size);
      let best = null;
      let fewest = Infinity;
      for (const { spot, size, z } of tries) {
        if (!inMap(spot, z)) continue;
        const r = block(spot, z);
        if (!free(r)) continue;
        const n = cover(r, i);
        if (n >= fewest) continue;
        const len = Math.hypot(spot.ax - item.x, spot.ay - item.y);
        const line = {
          x1: item.x + ((spot.ax - item.x) / len) * r0, y1: item.y + ((spot.ay - item.y) / len) * r0,
          x2: spot.ax, y2: spot.ay,
        };
        const blocked = placed.some((p) => crosses(p, line.x1, line.y1, line.x2, line.y2))
          || marks.some((m, j) => j !== i && crosses(m, line.x1, line.y1, line.x2, line.y2))
          || others.some((l) => cut(line, l)) || lines.some((l) => cut(line, l));
        if (blocked) continue;
        fewest = n;
        best = { spot, size, index: null, z, line };
        if (n === 0) break;
      }
      return best;
    }
    return out;
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  // The geometry cities.js shares, to place the cities' names around these labels.
  const labelGeometry = { labelSpots: candidates, overlaps, crosses };
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { placeLabels, hoverSpot, labelGeometry });
})();
