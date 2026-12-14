# Rock keys and colours: open ideas

**Status: open, not decided.** Ideas discussed with the owner on 2026-12-13, who hasn't decided yet. Nothing here changes the data, the build or the map. What is agreed about `rock` is in `rock.md` (PR #6). When an idea is decided, move it into `rock.md` or `DESIGN.md` and drop it from here; don't merge this file to main as it stands, since `methodology/` gets no placeholder files.

## 1. Which colour quartzite shares

Now: quartzite shares metamorphic's colour, and the legend says "Metamorphic and quartzite". The label is fine, since it lists both, but DESIGN.md's reason, "(it is a metamorphic rock)", is true for only about half of the six quartzite areas:

| Kind | Areas |
|---|---|
| Metamorphic quartzite | Devil's Lake (sure); Linville Gorge, Moore's Wall (probably) |
| Sandstone cemented hard by silica (sedimentary) | The Gunks, Seneca Rocks (sure); Ibex (climbing guides call it sedimentary) |

Options:

- **Keep it with metamorphic, and rewrite DESIGN.md's reason.** Claude's lean after the discussion. The groups stay balanced (14 areas against sandstone's 22), half the quartzite is metamorphic anyway, and no code changes. Against: Seneca and the New River Gorge, nearly the same rock, keep different colours.
- **Move it to sandstone's colour**, with the legend "Sandstone and quartzite" and metamorphic alone. Every quartzite began as quartz sandstone, and the eastern quartzite crags climb much like the East's hard sandstone. Against: the groups become 28 and 8, and quartzite is harder than most sandstone, which the label hides.

Either way the map keeps six colours, so the colour-blind check still holds. The change would be `ROCK_GROUPS` in `src/render/symbols.js` and DESIGN.md's Marker colour row.

## 2. Whether `quartzite` stays a key

The owner's idea: drop `quartzite` and call it `metamorphic`. The catch is the table above: three of the six aren't metamorphic. The options:

- **Keep `quartzite` as a key** (now). It is the name climbers use for all six.
- **Sort by origin:** Devil's Lake, Linville Gorge and Moore's Wall to `metamorphic`; the Gunks, Seneca Rocks and Ibex to `sandstone` (or the Gunks to `conglomerate`). Correct geology, but the side panel would no longer say the word climbers know these places by, and each area needs checking against a source first.
- **Fold all six into `metamorphic`.** Mislabels three.

This ties in with `rock.md`'s open edge (does `quartzite` cover the sedimentary kind?) and its Gunks call.

## 3. Rock names inside the families

`metamorphic` and `volcanic` are a geologist's family words; the other keys are rock names climbers use. The idea: give the data the rock's own name and let the colour stand for the family.

- `metamorphic` would become `gneiss` (Black Canyon of the Gunnison, Gallatin Canyon, Clear Creek Canyon, probably the Adirondacks), `schist` (Rumney, Smugglers' Notch, Great Falls), and possibly `quartzite` (see 2).
- `volcanic` would become `tuff` (Smith Rock, Owens River Gorge), `basalt` (Vantage, Trout Creek, Diablo Canyon, Interstate Park) and `rhyolite` (Grayson Highlands, North Shore).

These are drafts from general knowledge and `ranking.md`'s notes; none is checked. The colours wouldn't change: the six colour groups would just list more keys. The side panel and the table page would say "gneiss" instead of "metamorphic", which tells a climber more: gneiss often climbs much like granite, while schist is layered and can be crimpy or flaky.

Split both families or neither; splitting one would leave the keys following two principles.

What it would cost:

- A data layout change, so it is proposed and discussed first (CLAUDE.md).
- About 22 areas checked against sources, with odd cases to decide: the Adirondacks' anorthosite, Pinnacles' volcanic breccia, Devils Tower's phonolite, and Ragged Mountain (not looked at yet).
- `ROCKS` in `scripts/build_data.py`, `ROCK_GROUPS` in `src/render/symbols.js`, the key list in DESIGN.md, and the table in `rock.md`.

It improves the side panel and the table page, not the map, so it isn't urgent.
