# Choosing `rock`

How the `rock` field in `data/areas.yaml` is filled in. The limits the build checks, and how the keys are grouped into marker colours, are in `DESIGN.md`.

## The rule

Agreed with the owner on 2026-12-13.

- **`rock[0]` is the rock most of the area's climbing is on.** It sets the marker colour.

This is the reasoning behind Flagstaff's `volcanic` in `ranking.md`: most of the climbs in its source are on volcanic rock, and The Pit and Priest Draw are limestone.

## The keys

`rock` uses eight keys: `granite`, `sandstone`, `limestone`, `quartzite`, `volcanic`, `metamorphic`, `conglomerate` and `other`. What shaped them:

- **The names climbers use.** The map is for climbers, so a key is the name a climber would give the rock, not a geologist's. `granite` covers granite's close relatives too: Half Dome and Tuolumne's domes are mostly granodiorite, and climbers call them granite.
- **Families where no single rock has many areas.** `volcanic` covers tuff, basalt and rhyolite (Smith Rock's tuff, Vantage's basalt), and `metamorphic` covers gneiss and schist. None of those rocks has enough areas to need a key of its own.
- **Few enough to colour.** Only six marker colours stay distinct for colour-blind readers, so the eight keys already share six colours (DESIGN.md, Marker colour). A finer split couldn't be shown on the map.
- **Exact in the data where the map lumps.** The side panel and the table page show the key itself, so `quartzite` and `conglomerate` stay their own keys though the map draws them in another group's colour.
- **`other`** is for rock that fits none of them.

**Sandstone stays one key** (owner, 2026-12-13). The hard, nearly pure quartz sandstone of the East (the New River Gorge) climbs very differently from the softer desert sandstone of the West (Indian Creek's Wingate, Zion's Navajo, Red Rock's Aztec), which is weak when wet. But the two kinds sit in different halves of the country, so on the map a separate colour would only repeat the geography, and there is no seventh colour to give it. Some areas, such as Eldorado's hard red sandstone, would also need a call either way. Where the difference matters, the description names the sandstone, as Indian Creek's, Zion's and Red Rock's do.

Two edges are not settled, and both come up in the open calls below: whether `granite` stretches to syenite (Hueco Tanks), and whether `quartzite` means only the metamorphic rock or any hard quartz rock cemented by silica (the Gunks, and Seneca Rocks with it).

## Open calls

Most `rock` values were drafted from general knowledge and haven't been checked against a source. Five were flagged to the owner in the first draft (2026-12-11) and haven't been discussed, so each keeps its current value until the owner decides. The notes on what sources say come from a quick search of geology and climbing pages on 2026-12-13, not from each area's `source`.

- **Hueco Tanks: `other`.** The rock is syenite porphyry, a cousin of granite with little quartz, which some sources loosely call granite. If `granite` stretches that far, Hueco moves to it. Hueco is the only area with `other` first, so its marker shares the grey only with Maple Canyon's conglomerate.
- **The Gunks: `quartzite`.** The cliffs are the Shawangunk Conglomerate: quartz pebbles and sand cemented by silica, a sedimentary rock. The area's own description calls it "quartz conglomerate". Seneca Rocks, also `quartzite`, is in the Tuscarora, the same quartz-rich layer laid down at the same time farther south-west, so the two should be decided together. `conglomerate` would follow the formation's name, but would put the Gunks in grey with Maple Canyon's cobbles, which climb nothing like it. `quartzite` treats it as hard quartz rock, as Seneca's entry does, and puts it in metamorphic's colour though neither rock is metamorphic.
- **Grayson Highlands: `volcanic`.** The boulders are rhyolite of the Mount Rogers Formation. The sources found support the current value. `metamorphic` would fit only if the boulders counted as metamorphosed rhyolite, and none of the sources says so.
- **Smugglers' Notch: `metamorphic`.** The cliffs are schist, and most of the boulders below them fell from those cliffs. The sources found support the current value.
- **Grand Teton: `metamorphic` first, then `granite`.** The range's core is gneiss, but the park's geology pages say the Grand Teton and most of the peaks around it are carved from granite that intruded the gneiss. If most of the entry's climbing is on that granite, the rule puts `granite` first.

Flagstaff's call is open too. It stays in `ranking.md` with the other calls on the thirteen areas added last.
