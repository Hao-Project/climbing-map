// Where the areas' names go (DESIGN.md, Behaviour).
//
//   const names = ClimbMap.placeNames(items, { width, height, gap, pad, assoc, avoid, narrow });
//   const spot = ClimbMap.hoverSpot(item, size, bounds, gap, marks);   // the hover label's place
//
// Every area shown has its marker on the map (spread.js). Its name goes beside the marker if there is
// room for it there, clear of every marker and of every other name; if there isn't, the marker stands
// without one until the map is zoomed in far enough. A name never covers a marker, since it would read
// as that marker's.
//
// `items` come highest tier first, each { x, y, box, tier, first, named, limit, sizes }:
//   x, y     where the area's marker is drawn
//   box      the marker's extents left, right, up and down from there
//   tier     a number, 1 the highest
//   first    whether its name must be written, even in a spot of last resort (LAST_RESORT)
//   named    whether its marker can be counted on to have its name, or nearly
//   limit    what writing its name may cost (below) before it is left out; Infinity for one that is
//            written wherever there is a way
//   sizes    the forms its name can take, each { w, h, lineH, cost }: the block's width and height, the
//            height of a line, and what that form costs (the name on one line, or on two)
//
// Names are placed by tier, so a higher tier always comes first; within a tier, which has no order,
// the name that fits best comes first. Each takes the cheapest spot that is free. If none is, the names
// in the way may move, as long as each still gets a clear spot of its own. "Cheapest" means nearest to
// how a reader expects to find it (Imhof, "Positioning Names on Maps", 1975): right of the marker, then
// left, then below and above, as level with it as can be, and no other marker near enough to be taken
// for its own. A name whose cheapest way in costs more than its limit is left out, so a minor area never
// pushes the names around it into poor spots.
//
// `avoid` is a list of boxes { x0, y0, x1, y1, cost }, the major cities. They have no say in which names
// are written: once all are placed, a name on top of one moves off it, if that makes its spot no worse
// than `cost`.
//
// `narrow` is for a map the width of a phone, where the markers of a column stand closer together than two
// lines of a name: there a name on two lines goes by its first line (misread), with less air around it.
//
// Returns one entry per item: null without a name, else { spot, label, size }: where the name goes
// ({ x, y, align }: the block's top-left corner, and how its lines align, "start", "middle" or "end"),
// the block's box, and which of `sizes` it takes. The same items always get the same places: nothing depends on what was drawn before (Been, Daiches and
// Yap, "Dynamic map labeling", 2006, desideratum D4). Pure geometry: no d3, no DOM.
(function () {
  const overlaps = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const grow = (r, dx, dy) => ({ x0: r.x0 - dx, y0: r.y0 - dy, x1: r.x1 + dx, y1: r.y1 + dy });
  const rect = (spot, z) => ({ x0: spot.x, y0: spot.y, x1: spot.x + z.w, y1: spot.y + z.h });

  // Lines: how much further below or above its marker a name may go, to clear another marker. Past
  // DROP it could be taken for a different marker's, so that costs LAST_RESORT more, and only a name
  // that must be written (`first`) goes there, never to make way for one that needn't be.
  const DROP = 0.5;
  const DROP_MOST = 1;
  const LAST_RESORT = 10;
  const NUDGE = 4;   // px: how much further to the side of its marker a name may go, to clear another marker

  // The spots beside a marker for a block of text, cheapest first, each { x, y, align, cost }. `gap` is
  // the space between the two. Right and left of the marker the block goes level with it, or higher or
  // lower as long as it still touches the marker's side, or a little further off (NUDGE); below and above, centred on it, or slid
  // sideways as long as some of it is still in line with the marker. In between, a few regular steps
  // are tried, and every place where the block just clears one of `others`, the boxes of the markers
  // around: that is how a name gets into a narrow gap. `pad` is the space kept beside those.
  function spotsBeside({ x, y, box }, { w, h, lineH }, gap, others = [], pad = 0) {
    const spots = [];
    const level = y - h / 2;
    const steps = [0, 0.25, 0.5, 0.75, 1];
    for (const [side, align, cost, away] of [[x + box.right + gap, "start", 0, 1], [x - box.left - gap - w, "end", 0.3, -1]]) {
      const lefts = [side];
      for (const c of others) {
        const left = away > 0 ? c.x1 + pad : c.x0 - pad - w;
        const nudge = (left - side) * away;
        if (nudge > 0 && nudge <= NUDGE && c.y0 < y + box.down + h && c.y1 > y - box.up - h) lefts.push(left);
      }
      for (const left of lefts) {
        const tops = steps.flatMap((s) => [level - s * lineH, level + s * lineH]);
        for (const c of others) if (c.x0 < left + w + pad && c.x1 > left - pad) tops.push(c.y1, c.y0 - h);
        for (const top of tops) {
          if (top + h < y - box.up || top > y + box.down) continue;
          spots.push({ x: left, y: top, align, cost: cost + 0.9 * Math.abs(top - level) / lineH + 0.15 * Math.abs(left - side) });
        }
      }
    }
    const middle = x - w / 2;
    const slides = [0, w / 6, w / 3, w / 2];
    for (const [near, away, cost] of [[y + box.down + gap, 1, 0.8], [y - box.up - gap - h, -1, 0.9]]) {
      const tops = [near];
      for (const c of others) {
        const top = away > 0 ? c.y1 : c.y0 - h;
        const drop = (top - near) * away;
        if (c.x0 < x + w + box.right && c.x1 > x - w - box.left && drop > 0 && drop <= DROP_MOST * lineH) tops.push(top);
      }
      for (const top of tops) {
        const lefts = slides.flatMap((s) => [middle + s, middle - s]);
        for (const c of others) if (c.y0 < top + h && c.y1 > top) lefts.push(c.x1 + pad, c.x0 - pad - w);
        for (const left of lefts) {
          if (left > x + box.right || left + w < x - box.left) continue;
          const slid = (left - middle) / w;
          const drop = Math.abs(top - near) / lineH;
          spots.push({
            x: left, y: top, align: slid > 0.45 ? "start" : slid < -0.45 ? "end" : "middle",
            cost: cost + Math.abs(slid) + 0.9 * drop + (drop > DROP ? LAST_RESORT : 0),
          });
        }
      }
    }
    return spots.sort((a, b) => a.cost - b.cost);
  }

  // Where the hover label goes: beside the marker, level with the label's first line or its last, or
  // below or above it, inside `bounds` { x0, y0, x1, y1 }, the part of the map on screen. Of the spots
  // that fit, the one that covers the fewest of `marks`, the boxes of the other markers. If none fits (a
  // marker at the very edge of the window), the first one, pushed inside.
  function hoverSpot({ x, y, box }, z, bounds, gap = 3, marks = []) {
    const right = x + box.right + gap;
    const left = x - box.left - gap - z.w;
    const first = y - z.lineH / 2;
    const last = y + z.lineH / 2 - z.h;
    const spots = [
      { x: right, y: first }, { x: left, y: first }, { x: right, y: last }, { x: left, y: last },
      ...spotsBeside({ x, y, box }, z, gap),
    ];
    let best = null;
    for (const s of spots) {
      const plate = rect(s, z);
      if (plate.x0 < bounds.x0 || plate.y0 < bounds.y0 || plate.x1 > bounds.x1 || plate.y1 > bounds.y1) continue;
      const covers = marks.filter((m) => overlaps(plate, m)).length;
      if (!best || covers < best.covers) best = { ...s, covers };
    }
    const inside = (v, size, lo, hi) => Math.max(lo, Math.min(v, hi - size));
    return best || { x: inside(right, z.w, bounds.x0, bounds.x1), y: inside(first, z.h, bounds.y0, bounds.y1) };
  }

  // What a name's spot costs beyond its place beside the marker. The units are the spots' own
  // (spotsBeside): 1 is about the difference between right of the marker and below it.
  const NEAR_MARKER = 2.5;    // another marker right beside the name, less the further away it is
  const NAMED = 0.7;          // that, times this, if that marker can be counted on to have its own name (`named`)
  const FIRST_LINE = 4;       // for a name on two lines, another marker nearly as level with its first line as its own is
  const MAX_MOVED = 4;        // how many names may move to let one in
  const HIGHER = 2;           // what a move costs a name of a higher tier than the one it is for counts this many times

  // How many steps the search for one name may take. The names it can't get in are the slow ones: on a map
  // the width of a phone, showing that a crowded one has no way in took 15,000 steps, again and again.
  // Counted in steps, not time, so the same view always looks the same. The most that a name that gets in
  // was seen to need is 7,500: on the whole map on a phone, for an area kept there by its open card.
  const SEARCH_STEPS = 8000;

  function placeNames(items, { width = Infinity, height = Infinity, gap = 3, pad = 2, assoc = 0, avoid = [], narrow = false } = {}) {
    const marks = items.map(({ x, y, box, named }) => ({
      x0: x - box.left, y0: y - box.up, x1: x + box.right, y1: y + box.down, named,
    }));
    const inMap = (r) => r.x0 >= pad && r.y0 >= pad && r.x1 <= width - pad && r.y1 <= height - pad;

    // For each item, the names that can get in its name's way, and the markers near enough to matter to
    // it, wherever the two names go.
    const reach = items.map((m, i) => {
      const across = Math.max(...m.sizes.map((z) => z.w));
      const down = Math.max(...m.sizes.map((z) => z.h + DROP_MOST * z.lineH));
      return grow(marks[i], gap + pad + across, gap + pad + down);
    });
    const near = reach.map((a, i) => reach.flatMap((b, j) => (j !== i && overlaps(a, b) ? [j] : [])));
    const others = reach.map((a, i) => marks.filter((b, j) => j !== i && overlaps(grow(a, assoc, assoc), b)));

    // What a name pays for a marker near it, which could be taken for its own: one beside it and level
    // with it, since that is where its own would be, or one right above or below it. A marker level with
    // the next line up or down doesn't count: names one under the other, each level with its own
    // marker, read as a list.
    function crowding(label, mark) {
      const x = (mark.x0 + mark.x1) / 2;
      const y = (mark.y0 + mark.y1) / 2;
      const dx = Math.max(0, mark.x0 - label.x1, label.x0 - mark.x1);
      const dy = x > label.x0 && x < label.x1
        ? Math.max(0, mark.y0 - label.y1, label.y0 - mark.y1)
        : Math.max(0, y - label.y1, label.y0 - y);
      return NEAR_MARKER * (mark.named ? NAMED : 1) * Math.max(0, 1 - Math.hypot(dx, 3 * dy) / assoc);
    }

    // A name on two lines is read from its first, and taken for the marker that line is level with. Centred on
    // its own marker, its first line is half a line above it, which in a column of markers can be beside the
    // next one up. So a two-line name to the side of its marker pays more the less its first line is nearer to
    // level with its own marker than with another one there, from half a line nearer down. Where it is no
    // nearer, the spot is one of last resort. A marker more than about half a marker further off than its own
    // doesn't count: its own stands in front of that one.
    function misread(label, z, own, mark) {
      if (!narrow || z.h < 1.5 * z.lineH || (label.x0 < own.x1 && label.x1 > own.x0)) return 0;
      const away = (r) => Math.max(0, r.x0 - label.x1, label.x0 - r.x1);
      if (away(mark) - away(own) > 0.6 * (own.x1 - own.x0)) return 0;
      const line = label.y0 + z.lineH / 2;
      const off = (r) => Math.abs(line - (r.y0 + r.y1) / 2);
      const nearer = (off(mark) - off(own)) / z.lineH;
      return nearer <= 0 ? LAST_RESORT : FIRST_LINE * Math.max(0, 0.5 - nearer);
    }

    // A name's block may touch a marker above or below it, since a line of text has some air of its own
    // there, but keeps `pad` from one beside it.
    const onMarker = (label, i) => others[i].some((mark) => overlaps(grow(label, pad - 1e-6, -1e-6), mark));
    // Names keep `pad` from each other sideways, and up and down enough to tell one name's lines from the
    // next: names of one line may stand like a list, but one of two lines needs more air.
    const roomFor = (label, z) => grow(label, pad, z.h > 1.5 * z.lineH ? (narrow ? 0.2 : 0.35) * z.lineH : pad / 2);
    const inWay = (a, b) => overlaps(a.room, b.label) || overlaps(b.room, a.label);

    // The spots for each name that are on the map and clear of every marker, cheapest first.
    const byCost = (a, b) => a.cost - b.cost;
    const spots = items.map((m, i) => m.sizes.flatMap((z, size) => spotsBeside(m, z, gap, others[i], pad).flatMap((spot) => {
      const label = rect(spot, z);
      if (!inMap(label) || onMarker(label, i)) return [];
      const wrong = Math.max(0, ...others[i].map((mark) => misread(label, z, marks[i], mark)));
      const last = spot.cost >= LAST_RESORT || wrong >= LAST_RESORT;
      if (last && !m.first) return [];
      const cost = spot.cost + z.cost + wrong + others[i].reduce((sum, mark) => sum + crowding(label, mark), 0);
      return [{ spot, size, label, room: roomFor(label, z), cost, last }];
    })).sort(byCost));

    const on = new Map();   // the names written so far: index → one of its `spots`

    // The least it can cost name n to move for item i's, clear of the spots `taken` so far; Infinity if
    // it can't. Looking ahead like this keeps the search from trying every way to seat the others first.
    function leastMove(n, taken, i) {
      const o = spots[n].find((s) => taken.every((at) => !inWay(s, at)));
      return o ? Math.max(0, o.cost - on.get(n).cost) * (items[n].tier < items[i].tier ? HIGHER : 1) : Infinity;
    }

    // The cheapest way to write item i's name for less than `limit`: { cost, names }, where `names` has
    // its spot and the new spot of each name that has to move for it; or null. A name moves to its next
    // best spot, and the names in the way there move in turn, up to MAX_MOVED in all.
    function wayIn(i, limit) {
      let best = null;
      let bound = limit;
      let steps = SEARCH_STEPS;
      const seat = (queue, names, spent) => {
        if (steps <= 0) return;
        steps--;
        if (!queue.length) { best = { cost: spent, names }; bound = spent; return; }
        const [j, ...rest] = queue;
        const was = on.has(j) ? on.get(j).cost : 0;
        const canLast = items[i].first || (on.has(j) && on.get(j).last);
        const taken = [...names.values()];
        const others = near[j].filter((n) => on.has(n) && !names.has(n) && !rest.includes(n));
        for (const o of spots[j]) {
          const cost = spent + Math.max(0, o.cost - was) * (items[j].tier < items[i].tier ? HIGHER : 1);
          if (cost >= bound) break;
          if (o.last && !canLast) continue;
          if (taken.some((at) => inWay(o, at))) continue;
          const next = [...rest, ...others.filter((n) => inWay(o, on.get(n)))];
          if (names.size + 1 + next.length > MAX_MOVED + 1) continue;
          const now = [...taken, o];
          if (cost + next.reduce((sum, n) => sum + leastMove(n, now, i), 0) >= bound) continue;
          seat(next, new Map(names).set(j, o), cost);
        }
      };
      seat([i], new Map(), 0);
      return best;
    }

    // Put each name in a better spot, if one is free or can be made free by moving others for less than
    // the name gains. Returns whether any moved. The total cost goes down each time, so it ends.
    function improve() {
      let moved = false;
      for (const i of [...on.keys()].sort((a, b) => a - b)) {
        const now = on.get(i);
        on.delete(i);
        const way = wayIn(i, now.cost - 1e-6);
        if (way) moved = true;
        for (const [j, o] of way ? way.names : [[i, now]]) on.set(j, o);
      }
      return moved;
    }

    // By tier; within a tier, the name that fits best first. When no more fit, the names are put in
    // better spots, and that may make room for another.
    for (let from = 0; from < items.length;) {
      let to = from;
      while (to < items.length && items[to].tier === items[from].tier) to++;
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
          for (const [j, o] of next.way.names) on.set(j, o);
          waiting.delete(next.i);
        }
      } while (improve() && waiting.size);
      from = to;
    }

    // Every name that gets in is in. Now they move off the boxes in `avoid` where they can.
    if (avoid.length) {
      for (const list of spots) {
        for (const o of list) for (const box of avoid) if (overlaps(o.label, box)) o.cost += box.cost;
        list.sort(byCost);
      }
      while (improve());
    }

    return items.map((_, i) => {
      const o = on.get(i);
      return o ? { spot: o.spot, label: o.label, size: o.size } : null;
    });
  }

  const root = typeof window !== "undefined" ? window : globalThis;
  // The geometry cities.js shares, to place the cities' names around these.
  const labelGeometry = { spotsBeside, overlaps };
  root.ClimbMap = Object.assign(root.ClimbMap || {}, { placeNames, hoverSpot, labelGeometry });
})();
