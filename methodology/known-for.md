# Choosing `known_for`

How the optional `known_for` field in `data/areas.yaml` is filled in. Where the field is shown, and the limits the build checks, are in `DESIGN.md`.

Agreed with the owner on 2026-12-12. `known_for` is one name: the formation, wall, route or problem most climbers would name first for the area. It must stand out from the rest of the area:

- **Not the bulk of the area.** South Peak holds most of Seneca's climbing, so naming it adds nothing to "Seneca Rocks". The same goes for North Mountain at Hueco Tanks.
- **Not one of several of similar standing.** Rifle's walls, Ten Sleep's sectors and City of Rocks' formations are close enough that picking one would be arbitrary.
- **Fame decides it, not size.** Climb counts help spot the "bulk of the area" case, but the Motherlode is one 65-climb wall and still stands out in the Red River Gorge.
- **Known for its climbing,** not as a sightseeing landmark (Devil's Doorway at Devil's Lake was left out for this).

Prefer a formation over a route on it where both qualify (El Capitan, not The Nose), since more people recognise it. When the area is a single formation, that formation can't be the pick, because it is the area's own name. The pick, if there is one, is then a route on it: Durrance Route on Devils Tower, Exum Ridge on the Grand Teton, Mountaineers Route on Elephant's Perch.

Leave the field empty when nothing passes, including areas whose `includes` already carry the names. One name only: a list would bring back the "several of similar standing" cases.

Check each name against the area's OpenBeta tree. A source can be narrower than its entry (Intersection Rock sits outside Joshua Tree's "Central Joshua Tree" source), so the build does not check this; it is done by hand when a name is added. 32 of the 142 areas have one. The 41 areas added on 2026-12-25 and Willow River, added the day after, haven't been looked at for this yet, so none of them does.
