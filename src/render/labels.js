// Which areas are drawn, and where their names go (DESIGN.md, Behaviour).
//
//   const placed = ClimbMap.placeAreas(items, { width, height, gap, pad, assoc, markerGap, avoid });
//   const spot = ClimbMap.hoverSpot(item, size, bounds, gap);   // the hover label's place
//
// An area is drawn with its marker and its name, or not at all: a marker without a name says little,
// and a name that covers another area's marker reads as that area's. Where there is no room for both,
// the area waits until the map is zoomed in far enough to make some. So the map is as full as it can
// be without being crowded: a small area next to a famous one waits, and one that is alone in its
// region doesn't.
//
// `items` come highest rank first, each { x, y, r, box, rank, limit, sizes, more }:
//   x, y     the area's true point
//   r, box   its marker's radius, and the marker's extents left, right, up and down from its centre
//   rank     a number, 1 the highest; areas in one range of ranks share it
//   limit    what its way in may cost (below) before it waits; Infinity for one that gets in wherever
//            there is a way
//   sizes    the forms its name can take, each { w, h, lineH, cost }: the block's width and height, the
//            height of a line, and what that form costs (the name on one line, or on two)
//   more     for each of `sizes`, the same name with the details under it, { w, h, lineH }; or null
//
// Areas are taken by rank, so a higher rank always comes first; within a range, which has no order,
// the area that fits best comes first. A marker that would overlap one drawn already moves aside
// (spread.js), but never so far that it no longer marks its own point. The name takes the cheapest
// spot beside its marker that is clear of every other marker and name drawn. If there is none, the
// names in the way may move, as long as each still gets a clear spot of its own. "Cheapest" means
// nearest to how a reader expects to find it (Imhof, "Positioning Names on Maps", 1975): right of the
// marker, then left, then below and above; no other marker near enough to be taken for its own. An
// area whose cheapest way in costs more than its limit waits, so a minor area never pushes the names
// around it into poor spots.
//
// `avoid` is a list of boxes { x0, y0, x1, y1 }, the major cities. They have no say in which areas
// are drawn: once all are placed, a name on top of one moves off it if it has a spot nearly as good.
//
// Returns one entry per item: null if the area waits, else { x, y, mark, spot, label, size, detail }:
// where its marker goes, and the marker's box; where its name goes ({ x, y, align }: the block's
// top-left corner, and how its lines align, "start", "middle" or "end"), and the block's box; which
// of `sizes` it takes; and whether the details fit under the name too. The same items always get the
// same places: nothing depends on what was drawn before (Been, Daiches and Yap, "Dynamic map
// labeling", 2006, desideratum D4). Pure geometry: no d3, no DOM.
(function () {
  const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const grow = (r, dx, dy) => ({ x0: r.x0 - dx, y0: r.y0 - dy, x1: r.x1 + dx, y1: r.y1 + dy });
  const rect = (spot, z) => ({ x0: spot.x, y0: spot.y, x1: spot.x + z.w, y1: spot.y + z.h });

  // The spots beside a marker, and what each costs. `gap` is the space between the marker and its
  // name. Right and left, level with the marker, then raised or lowered by half a line; then below
  // and above, centred, then slid sideways until the name's edge is over the marker's centre.
  function spotsBeside({ x, y, box }, { w, h, lineH }, gap) {
    const right = x + box.right + gap;
    const left = x - box.left - gap - w;
    const below = y + box.down + gap;
    const above = y - box.up - gap - h;
    const level = y - h / 2;
    const spots = [
      { x: right, y: level, align: "start", cost: 0 },
      { x: left, y: level, align: "end", cost: 0.3 },
      { x: right, y: level - lineH / 2, align: "start", cost: 0.45 },
      { x: right, y: level + lineH / 2, align: "start", cost: 0.45 },
      { x: left, y: level - lineH / 2, align: "end", cost: 0.75 },
      { x: left, y: level + lineH / 2, align: "end", cost: 0.75 },
      { x: x - w / 2, y: below, align: "middle", cost: 0.8 },
      { x: x - w / 2, y: above, align: "middle", cost: 0.9 },
    ];
    for (const [slide, cost] of [[1 / 6, 1], [1 / 3, 1.15], [1 / 2, 1.3]]) {
      for (const [top, extra] of [[below, 0], [above, 0.1]]) {
        spots.push({ x: x - w / 2 + slide * w, y: top, align: slide === 1 / 2 ? "start" : "middle", cost: cost + extra });
        spots.push({ x: x - w / 2 - slide * w, y: top, align: slide === 1 / 2 ? "end" : "middle", cost: cost + extra });
      }
    }
    return spots;
  }

  // Where the hover label goes: the first spot beside the marker that keeps it inside `bounds`
  // { x0, y0, x1, y1 }, the part of the map on screen. It may cover other markers. If no spot fits
  // (a marker at the very edge of the window), the first one, pushed inside.
  function hoverSpot({ x, y, box }, z, bounds, gap = 3) {
    // Level with the name, the plate's first line, before level with the plate's middle.
    const right = x + box.right + gap;
    const left = x - box.left - gap - z.w;
    const spots = [
      { x: right, y: y - z.lineH / 2 }, { x: left, y: y - z.lineH / 2 },
      { x: right, y: y + z.lineH / 2 - z.h }, { x: left, y: y + z.lineH / 2 - z.h },
      ...spotsBeside({ x, y, box }, z, gap),
    ];
    const fits = (s) => s.x >= bounds.x0 && s.y >= bounds.y0 && s.x + z.w <= bounds.x1 && s.y + z.h <= bounds.y1;
    const inside = (v, size, lo, hi) => Math.max(lo, Math.min(v, hi - size));
    return spots.find(fits)
      || { ...spots[0], x: inside(spots[0].x, z.w, bounds.x0, bounds.x1), y: inside(spots[0].y, z.h, bounds.y0, bounds.y1) };
  }

  // What a name's spot costs beyond its place beside the marker. The units are the spots' own
  // (spotsBeside): 1 is about the difference between right of the marker and below it.
  const NEAR_MARKER = 2.5;    // another marker right beside the name, less the further away it is
  const OVER_AVOID = 0.6;     // each box in `avoid` it covers
  const FOR_DETAILS = 1;      // how much more a name's spot may cost if its details fit there
  const MAX_MOVED = 4;        // how many names may move to let one area in
  const ASIDE = 1;            // how far a marker may move from its true point, in its own radii: with one
  const ASIDE_MUST = 2;       // the point is still under it. An area with no limit may move twice that.

  function placeAreas(items, {
    width = Infinity, height = Infinity, gap = 3, pad = 2, assoc = 0, markerGap = 0, avoid = [],
  } = {}) {
    // The areas drawn so far: index → { x, y, mark, spot, z, size, label, room, cost, detail }.
    const on = new Map();
    const inMap = (r) => r.x0 >= pad && r.y0 >= pad && r.x1 <= width - pad && r.y1 <= height - pad;

    // For each item, the others close enough to get in its way, wherever their names go.
    const spans = items.map((m) => {
      const far = (1 + ASIDE_MUST) * m.r + gap + pad + assoc;
      const blocks = m.more || m.sizes;
      return grow({ x0: m.x, y0: m.y, x1: m.x, y1: m.y }, far + Math.max(...blocks.map((z) => z.w)), far + Math.max(...blocks.map((z) => z.h)));
    });
    const near = spans.map((a, i) => spans.flatMap((c, j) => (j !== i && overlaps(a, c) ? [j] : [])));

    // Where item i's marker would go: its true point, or the nearest point clear of the markers drawn
    // (spread.js); null if that is too far away.
    function markerAt(i) {
      const m = items[i];
      const [x, y] = ClimbMap.freePoint(m.x, m.y, m.r, [...on].map(([j, a]) => ({ x: a.x, y: a.y, r: items[j].r })), width, height, markerGap);
      if (Math.hypot(x - m.x, y - m.y) > (m.limit === Infinity ? ASIDE_MUST : ASIDE) * m.r) return null;
      return { x, y, mark: { x0: x - m.box.left, x1: x + m.box.right, y0: y - m.box.up, y1: y + m.box.down } };
    }

    // What a name pays for a marker near it, which could be taken for its own. One level with the name
    // is the most misleading, since that is where its own would be; one above or below counts less.
    function crowding(label, mark) {
      const dx = Math.max(0, mark.x0 - label.x1, label.x0 - mark.x1);
      const dy = Math.max(0, mark.y0 - label.y1, label.y0 - mark.y1);
      return NEAR_MARKER * Math.max(0, 1 - Math.hypot(dx, 3 * dy) / assoc);
    }

    // What a name pays for the boxes in `avoid` it covers: nothing until every area is placed.
    let keepOff = [];
    const covered = (label) => OVER_AVOID * keepOff.filter((box) => overlaps(label, box)).length;

    // The spots for item i's name beside its marker at `at`, cheapest first: those on the map, and clear
    // of every marker drawn, whatever names are in the way. They only change when a marker is drawn
    // nearby, so they are kept until then.
    const kept = new Map();
    function spotsFor(i, at) {
      if (kept.has(i)) return kept.get(i);
      const m = items[i];
      const others = near[i].filter((j) => on.has(j)).map((j) => on.get(j));
      const found = m.sizes.flatMap((z, size) => spotsBeside({ ...at, box: m.box }, z, gap).map((spot) => {
        const label = rect(spot, z);
        const room = grow(label, pad, pad / 2);
        if (!inMap(label) || others.some((a) => overlaps(room, a.mark))) return null;
        const cost = spot.cost + z.cost + others.reduce((sum, a) => sum + crowding(label, a.mark), 0) + covered(label);
        return { spot, z, size, label, room, cost };
      })).filter(Boolean).sort((a, c) => a.cost - c.cost);
      kept.set(i, found);
      return found;
    }

    const inWay = (o, a) => overlaps(o.room, a.label);

    // The cheapest way to draw item i for less than `limit`: { cost, at, names }, where `names` has the
    // new spot of its name and of each name that has to move for it; or null. A name moves to its next
    // best spot, and the names in the way there move in turn, up to MAX_MOVED in all.
    function wayIn(i, limit) {
      const at = markerAt(i);
      if (!at) return null;
      const around = near[i].filter((j) => on.has(j));
      const under = around.filter((j) => overlaps(on.get(j).room, at.mark));
      // Each name's spots, with the new marker there too.
      const choices = new Map([[i, spotsFor(i, at)]]);
      const choicesOf = (j) => {
        if (!choices.has(j)) {
          choices.set(j, spotsFor(j, on.get(j)).filter((o) => !overlaps(o.room, at.mark))
            .map((o) => ({ ...o, cost: o.cost + crowding(o.label, at.mark) })).sort((a, c) => a.cost - c.cost));
        }
        return choices.get(j);
      };
      let best = null;
      let bound = limit;
      const seat = (queue, names, spent) => {
        if (!queue.length) {
          // The names that stay where they are may have the new marker beside them.
          const cost = spent + around.reduce((sum, j) => sum + (names.has(j) ? 0 : crowding(on.get(j).label, at.mark)), 0);
          if (cost < bound) { best = { cost, at, names }; bound = cost; }
          return;
        }
        const [j, ...rest] = queue;
        const was = on.has(j) ? on.get(j).cost : 0;
        for (const o of choicesOf(j)) {
          const cost = spent + Math.max(0, o.cost - was);
          if (cost >= bound) break;
          const hit = near[j].filter((n) => on.has(n) && !rest.includes(n) && inWay(o, names.get(n) || on.get(n)));
          if (hit.some((n) => names.has(n)) || (names.has(i) && j !== i && inWay(o, names.get(i)))) continue;
          if (names.size + queue.length + hit.length > MAX_MOVED + 1) continue;
          seat([...rest, ...hit], new Map(names).set(j, o), cost);
        }
      };
      seat([i, ...under], new Map(), 0);
      return best;
    }

    // Draw item i, with the names moved for it.
    function drawIn(i, { at, names }) {
      for (const j of near[i]) {
        kept.delete(j);
        if (on.has(j) && !names.has(j)) on.set(j, { ...on.get(j), cost: on.get(j).cost + crowding(on.get(j).label, at.mark) });
      }
      for (const [j, o] of names) on.set(j, { ...(j === i ? at : on.get(j)), ...o });
      kept.delete(i);
    }

    // Let each name move to a better spot if one has come free. Returns whether any did.
    function improve() {
      let moved = false;
      for (const i of [...on.keys()].sort((a, c) => a - c)) {
        const a = on.get(i);
        const names = near[i].filter((j) => on.has(j)).map((j) => on.get(j));
        const o = spotsFor(i, a).find((c) => c.cost >= a.cost - 1e-9 || !names.some((n) => inWay(c, n)));
        if (o && o.cost < a.cost - 1e-9) { on.set(i, { ...a, ...o }); moved = true; }
      }
      return moved;
    }

    // By rank; within a range, the area that fits best first. When no more fit, the names are put in
    // better spots, and that may make room for another.
    for (let from = 0; from < items.length;) {
      let to = from;
      while (to < items.length && items[to].rank === items[from].rank) to++;
      const waiting = new Set();
      for (let i = from; i < to; i++) waiting.add(i);
      do {
        for (;;) {
          let next = null;
          for (const i of waiting) {
            const way = wayIn(i, Math.min(items[i].limit, next ? next.way.cost : Infinity));
            if (way) next = { i, way };
          }
          if (!next) break;
          drawIn(next.i, next.way);
          waiting.delete(next.i);
        }
      } while (improve() && waiting.size);
      from = to;
    }

    // Every area that gets in is in. Now the names move off the boxes in `avoid` where they can.
    keepOff = avoid;
    kept.clear();
    for (const a of on.values()) a.cost += covered(a.label);
    while (improve());

    // Last, the details under each name that has room for them, by rank. A name may move for its own
    // details, to a spot that costs a little more, but no other name does.
    for (const i of [...on.keys()].sort((a, c) => a - c)) {
      const a = on.get(i);
      if (!items[i].more) continue;
      const around = near[i].filter((j) => on.has(j)).map((j) => on.get(j));
      for (const o of spotsFor(i, a)) {
        if (o.cost > a.cost + FOR_DETAILS) break;
        const z = items[i].more[o.size];
        const above = o.label.y1 <= a.mark.y0;   // the block grows up, away from the marker
        const slack = o.z.w - z.w;
        const spot = {
          ...o.spot,
          x: o.spot.x + (o.spot.align === "start" ? 0 : o.spot.align === "end" ? slack : slack / 2),
          y: o.spot.y + (above ? o.z.h - z.h : 0),
        };
        const label = rect(spot, z);
        const room = grow(label, pad, pad / 2);
        if (!inMap(label) || overlaps(label, a.mark) || avoid.some((box) => overlaps(label, box))) continue;
        if (around.some((c) => overlaps(room, c.mark) || inWay({ room }, c))) continue;
        on.set(i, { ...a, ...o, spot, label, room, detail: true });
        break;
      }
    }

    return items.map((_, i) => {
      const a = on.get(i);
      return a ? { x: a.x, y: a.y, mark: a.mark, spot: a.spot, label: a.label, size: a.size, detail: !!a.detail } : null;
    });
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  // The geometry cities.js shares, to place the cities' names around these.
  const labelGeometry = { spotsBeside, overlaps };
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { placeAreas, hoverSpot, labelGeometry });
})();
