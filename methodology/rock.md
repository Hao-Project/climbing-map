# Choosing `rock`

How the `rock` field in `data/areas.yaml` is filled in. The limits the build checks, and how the keys are grouped into marker colours, are in `DESIGN.md`.

## The rule

Agreed with the owner on 2026-12-13.

- **`rock[0]` is the rock most of the area's climbing is on.** It sets the marker colour.

Flagstaff shows how it works: most of the climbs in its source are on volcanic rock, so `volcanic` comes before `limestone` (see its open call below).

## The keys

`rock` uses eight keys. An area's rock gets its key in three steps:

1. **Name the rock the climbing is on.** Take it from the area's `source` page or its Mountain Project page. Where those are vague, use a geology source, such as the park's pages or the state geological survey's.
2. **Find the key that covers that rock** in the table below.
3. **If no key covers it, use `other`.** If two keys could, it's a call for the owner: list it under "Open calls".

| Key | Covers | For example |
|---|---|---|
| `granite` | Granite and its close relatives, such as granodiorite and quartz monzonite | Yosemite Valley, Tuolumne Meadows, Joshua Tree |
| `sandstone` | Every sandstone, from the hard quartz sandstone of the East to the softer desert sandstone of the West | New River Gorge, Red River Gorge, Indian Creek, Red Rock |
| `limestone` | Limestone, and dolomite, which climbs much like it | Rifle, Ten Sleep Canyon (dolomite) |
| `volcanic` | Tuff, basalt, rhyolite and other volcanic rock | Smith Rock (tuff), Vantage (basalt), Devils Tower (phonolite) |
| `metamorphic` | Gneiss, schist and other layered metamorphic rock | Black Canyon of the Gunnison, Rumney |
| `quartzite` | Quartzite, a very hard rock of almost pure quartz. Whether it also covers sandstone cemented that hard is open (below) | Devil's Lake; Seneca Rocks and the Gunks for now |
| `conglomerate` | Pebbles and cobbles set in finer rock | Maple Canyon |
| `other` | Rock none of the keys covers | Hueco Tanks (syenite), Mickey's Beach (no source found names its rock) |

### Why these keys

- **The names climbers use.** The map is for climbers, so a key is the name a climber would give the rock, not a geologist's (see granite below).
- **Families where no single rock has many areas.** `volcanic` and `metamorphic` each gather several rocks. No one of them, tuff or basalt or gneiss, has enough areas to need a key of its own.
- **Few enough to colour.** Only six marker colours stay distinct for colour-blind readers, so the eight keys already share six colours (DESIGN.md, Marker colour). A finer split couldn't be shown on the map.
- **Exact in the data where the map lumps.** The side panel and the table page show the key itself, so `quartzite` and `conglomerate` stay their own keys though the map draws them in another group's colour.

**Why `granite` and not "granite-like".** Much of the rock climbers call granite isn't granite to a geologist: Half Dome and Tuolumne's domes are mostly granodiorite. The key already covers those relatives, so calling it "granite-like" would say what it means more exactly, but wouldn't move a single area. It would mean renaming the key in nearly 50 entries and in the build, and a legend that says "Granite-like" tells a climber less than "Granite", the word they already use for all these rocks. So the key keeps the climbers' word, and the table says what it covers. A wider name wouldn't settle where the family ends either: Hueco's syenite has little quartz, and is a call whatever the key is named.

**Sandstone stays one key** (owner, 2026-12-13). The hard, nearly pure quartz sandstone of the East (the New River Gorge) climbs very differently from the softer desert sandstone of the West (Indian Creek's Wingate, Zion's Navajo, Red Rock's Aztec), which is weak when wet. But the two kinds sit in different halves of the country, so on the map a separate colour would only repeat the geography, and there is no seventh colour to give it. Some areas, such as Eldorado's hard red sandstone, would also need a call either way. Where the difference matters, the description names the sandstone, as Indian Creek's, Zion's and Red Rock's do.

Two edges are not settled, and both come up in the open calls below: whether `granite` stretches to syenite (Hueco Tanks), and whether `quartzite` means only the metamorphic rock or any hard quartz rock cemented by silica (the Gunks, and Seneca Rocks with it).

## Open calls

Most `rock` values were drafted from general knowledge and haven't been checked against a source. The first six below were flagged to the owner, five in the first draft and Flagstaff when it was added (both 2026-12-11); the rest came with the areas added on 2026-12-25. None has been discussed yet, so each keeps its current value until the owner decides. The notes on what sources say for the first five come from a quick search of geology and climbing pages on 2026-12-13, not from each area's `source`.

- **Hueco Tanks: `other`.** The rock is syenite porphyry, a cousin of granite with little quartz, which some sources loosely call granite. If `granite` stretches that far, Hueco moves to it. Hueco and Mickey's Beach are the only areas with `other` first, and their markers share the grey with Maple Canyon's conglomerate.
- **The Gunks: `quartzite`.** The cliffs are the Shawangunk Conglomerate: quartz pebbles and sand cemented by silica, a sedimentary rock. The area's own description calls it "quartz conglomerate". Seneca Rocks, also `quartzite`, is in the Tuscarora, the same quartz-rich layer laid down at the same time farther south-west, so the two should be decided together. `conglomerate` would follow the formation's name, but would put the Gunks in grey with Maple Canyon's cobbles, which climb nothing like it. `quartzite` treats it as hard quartz rock, as Seneca's entry does, and puts it in metamorphic's colour though neither rock is metamorphic.
- **Grayson Highlands: `volcanic`.** The boulders are rhyolite of the Mount Rogers Formation. The sources found support the current value. `metamorphic` would fit only if the boulders counted as metamorphosed rhyolite, and none of the sources says so.
- **Smugglers' Notch: `metamorphic`.** The cliffs are schist, and most of the boulders below them fell from those cliffs. The sources found support the current value.
- **Grand Teton: `metamorphic` first, then `granite`.** The range's core is gneiss, but the park's geology pages say the Grand Teton and most of the peaks around it are carved from granite that intruded the gneiss. If most of the entry's climbing is on that granite, the rule puts `granite` first.
- **Flagstaff: `volcanic` first, then `limestone`.** Most of the climbs in its source are on volcanic rock (Mount Elden, Paradise Forks, the Oak Creek Overlook); The Pit and Priest Draw are limestone. Limestone would also be defensible.
- **Washington Pass: `granite` first, then `volcanic`.** The granite is the pass itself. Goat Wall at Mazama is volcanic rock that has been metamorphosed, so `metamorphic` would also be fair there.
- **Diabase: `volcanic`** (Birdsboro, Haycock Mountain, Mount Gretna). Diabase has the make-up of basalt but cooled below the surface, so a geologist wouldn't call it volcanic. No key fits it better.
- **Duluth: `volcanic`.** Ely's Peak is basalt. The rest is probably gabbro, which cooled underground as diabase does.
- **Delaware Water Gap: `quartzite`.** The same call as the Gunks, on the same ridge; decide them together.
- **Mickey's Beach: `other`.** No source found names the rock.
- **Harpers Ferry: `quartzite`.** The climbing pages don't name the rock. The Geological Survey maps the cliffs of Maryland Heights as the [Weverton Formation](https://ngmdb.usgs.gov/Geolex/Units/MarylandHeights_2664.html), quartzite with darker siltstone between.
- **Table Rock (SC): `metamorphic`.** Some sources call it granite and others a gneiss that formed from granite, so `granite` would also be fair.
- **Marquette: `metamorphic` first, then `granite`.** Mountain Project gives gneiss and granite without saying which has more of the climbing.
