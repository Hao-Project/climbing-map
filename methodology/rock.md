# Choosing `rock`

How the `rock` field in `data/areas.yaml` is filled in. The rock keys, how they are grouped into marker colours, and the limits the build checks are in `DESIGN.md`.

## The rule

Agreed with the owner on 2026-12-13.

- **`rock[0]` is the rock most of the area's climbing is on.** It sets the marker colour.

This is the reasoning behind Flagstaff's `volcanic` in `ranking.md`: most of the climbs in its source are on volcanic rock, and The Pit and Priest Draw are limestone.

The rule decides which rock comes first. It doesn't decide which key a rock belongs to when its geological name and the name climbers use differ, as at Hueco Tanks and the Gunks below.

## Sources

Most `rock` values were drafted from general knowledge and haven't been checked against a source. `ranking.md` names the three that were: Priest Draw, Palisade Head and Blodgett Canyon.

## Open calls

Five calls from the first draft (2026-12-11). They were flagged to the owner then but haven't been discussed, so each keeps its current value until the owner decides. The notes on what sources say come from a quick search of geology and climbing pages on 2026-12-13, not from each area's `source`.

- **Hueco Tanks: `other`.** The rock is syenite porphyry, an igneous rock like granite but with little quartz. `other` goes by the rock's name; `granite` would go by the looser name some sources give it. Hueco is the only area with `other` first, so its marker shares the grey only with Maple Canyon's conglomerate.
- **The Gunks: `quartzite`.** The cliffs are the Shawangunk Conglomerate: quartz pebbles and sand cemented by silica, a sedimentary rock. The area's own description calls it "quartz conglomerate", and `conglomerate` would follow the formation's name. The choice changes the colour: the map draws quartzite in metamorphic's colour and conglomerate in the grey of `other`, and this rock isn't metamorphic.
- **Grayson Highlands: `volcanic`.** The boulders are rhyolite of the Mount Rogers Formation. The sources found support the current value. `metamorphic` would fit only if the boulders counted as metamorphosed rhyolite, and none of the sources says so.
- **Smugglers' Notch: `metamorphic`.** The cliffs are schist, and most of the boulders below them fell from those cliffs. The sources found support the current value.
- **Grand Teton: `metamorphic` first, then `granite`.** The range's core is gneiss, but the park's geology pages say the Grand Teton and most of the peaks around it are carved from granite that intruded the gneiss. If most of the entry's climbing is on that granite, the rule puts `granite` first.

Flagstaff's call is open too. It stays in `ranking.md` with the other calls on the thirteen areas added last.
