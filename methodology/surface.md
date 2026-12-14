# Choosing `surface` (proposal)

**Status: an idea, not built.** No area in `data/areas.yaml` has this field yet, and the build doesn't know it. Discussed with the owner on 2026-12-13, to be worked on later. Merge this file only together with the field, since `methodology/` gets no placeholder files.

## What it's for

How the rock feels to touch: soft, sharp, slick. The shape of the climbing (cracks, pockets, roofs) is a separate proposal, `features`, on the `features-field` branch. The two are separate fields because their rules differ: every area has a shape, but only a few are known for their surface. And one surface tag, `soft`, is something a climber has to act on.

It would also give the difference between eastern and desert sandstone a place in the data. `rock.md` keeps sandstone one key and doesn't show the difference by colour.

## The field

```yaml
- name: Indian Creek
  surface: [soft]
```

- Optional, like `known_for`: only on areas widely known for their surface. Most areas would have none.
- One or two tags from the list below.

## The tags (draft)

| Tag | Means | Areas (draft, unchecked) | Why it earns a tag |
|---|---|---|---|
| `soft` | Weak when wet: wait a day or two after rain | Zion, Indian Creek, Castle Valley, Red Rock | A rule climbers follow, and one the Access Fund and land managers publish |
| `sharp` | Rough, hard on skin | Joshua Tree | It changes how you plan a trip: tape, rest days |
| `slick` | Smooth or polished | Devil's Lake, Stoney Point, Rifle | It changes how a grade feels |

On `soft`: the Access Fund says desert sandstone can lose up to 75% of its strength when wet, though measured losses range from about 15% to 75% depending on how wet the rock is. Zion's description already carries the warning; the others don't.

## Rules (proposed)

- **Widely known, and a source says it.** Surface is the most subjective thing about rock, so tag only what climbers widely agree on and a source states.
- **Something a climber would act on:** wait after rain, tape up, expect the grades to feel hard.
- **Not conditions.** Friction that comes and goes with temperature and humidity isn't a surface tag; `season` covers when to go.
- **Recheck now and then.** Polish grows with traffic, so a `slick` tag can go out of date, and a new one can become due.

## Left out on purpose

- `loose`: an area without the tag would look solid, which is a dangerous thing to imply. Loose rock is route-level information, not something for a map.
- `grippy`: nearly every area would claim it, and the absence of `slick` says enough.

## Sources and checking

Check a tag against the area's Mountain Project page and, for `soft`, the land manager's or the Access Fund's guidance. Keep a count here: "Checked against a source: N of M", where M is the number of areas with a `surface`.

## Open questions

- `sharp` has one sure area. Does the "at least three areas" rule from `features` apply here, or is one widely known area enough?
- Are there `soft` areas beyond desert sandstone?
- Should `soft` show in the side panel as a note ("Wait a day or two after rain") rather than a tag?
- Name: `surface`. Also considered: `feel`, which could read as covering shape too, and `texture`, which geologists use for grain size.

## What building it would touch

- `DESIGN.md`: the field in the `areas.yaml` schema, and a rule under "Rules the build checks" (optional; tags from the list, one or two, no repeats).
- `scripts/build_data.py`: that check, and the field passed into `build/ranked-areas.json`.
- `src/table/`: a column and a filter. The side panel comes with map step 5.
- `CLAUDE.md`: this file in the list of methodology files, and its checked count under "keep those files in step".
- `scripts/check_methodology.py`: the checked count.
- `data/areas.yaml`: tags for the few areas that qualify, drafted, reviewed by the owner, then checked.
