# Scope: ideas under discussion (temporary)

**This file is temporary.** It collects ideas from a discussion with the owner on 2026-12-13 about what the map covers. Nothing here is decided except where it says so. Once the open questions are answered, the agreed parts move into a permanent `methodology/scope.md` and this file is deleted.

## Why this came up

The owner asked why the map has no ice climbing, and whether that is covered by the ranking methodology.

It isn't. Ice is left out by the project's scope, which is set by the first line of `DESIGN.md`: "important rock climbing areas in the lower 48". The ranking (`ranking.md`) only orders areas that are already in scope; it never decides what kind of climbing counts. The map's design assumes rock too: marker colour is the primary rock type, and marker shape is routes or bouldering. Ice has neither.

The gap: scope is not written down anywhere as a rule. Ice, mixed, snow and glacier, and deep-water soloing were never ruled on, only never considered.

## The rule the data already follows

The list applies a rule nobody stated:

- Alpine rock is in: Grand Teton, Wind River Range, The Incredible Hulk, Washington Pass, the Diamond in Rocky Mountain National Park.
- Big walls are in: Yosemite Valley, Zion, Black Canyon of the Gunnison.
- The Grand Teton was moved out of tier 1 because "it is alpine climbing more than rock climbing". That reason tests how much of a trip is rock climbing.

Proposed wording: **an area is in scope if its main draw is climbing on rock, in the lower 48, whatever the setting (alpine, desert, roadside).** This is inferred from the data, not yet confirmed by the owner.

## Options considered for ice

| Option | What it means | Verdict |
|---|---|---|
| A | Stay rock only, and write the scope down | **Chosen by the owner** |
| B | Ice as a separate layer: its own short list and tiers, its own marker shape, a toggle; not part of the 100 | Possible later, if the map is meant to be "US climbing" rather than "US rock climbing". Costly: new data, a second ranking, new build checks, coordinates sources (OpenBeta's ice coverage is probably thin, unchecked) |
| C | Mention ice on rock areas that also have it (RMNP, Cannon, Adirondacks, Smugglers' Notch, Cathedral and Whitehorse) | Cheap, but leaves out ice-only venues (Ouray, Lake Willoughby, Cody), so it misrepresents ice climbing |
| D | Put ice areas into the same ranked 100 | Rejected: the ranking questions can't compare Ouray with Rumney, rock areas would have to drop out, and the colour key breaks |

## Draft content for `scope.md`

- **In:** rock climbing in the lower 48: sport, trad, top-rope, big wall and aid, alpine rock, bouldering.
- **Edge case already decided:** alpine areas are in when the objective is a rock route (Grand Teton, The Incredible Hulk). Long approaches and a narrow audience count against them in the ranking, not in scope.
- **Out:** ice and mixed; snow and glacier mountaineering; deep-water soloing as its own category; gyms; Alaska and Hawaii.
- **Not scope.md's job:** how good an area must be to make the list, the 100-area cap, and what "the best area in its region" means for tier 3. Those stay in `ranking.md`.

## Open questions for the owner

1. **Ice at rock areas.** Should the description of an area with both rock and ice (RMNP, Cannon) mention the ice, or say nothing about it?
2. **Access.** Is "open to climbers" part of scope? Governor Stable was left off partly for being on private land with pass access, but Hueco Tanks is in despite limited access. At present access is a ranking factor, not a scope rule.
3. **The scope wording** above: does it say what the owner means?

## Related clean-up of `DESIGN.md` (proposed, not started)

`DESIGN.md` should say how the map is built; `methodology/` should say what is on it and why. The test for each paragraph: if it would change when the owner changes their mind about which areas are on the map, it belongs in `methodology/`.

- Move "Selecting the areas" out of `DESIGN.md`. The tier definitions and the review process repeat `ranking.md`; the merge rule becomes a link; the coordinates rule moves into the `lat`/`lon` field description.
- Trim the "Known for" row in the decisions table to where the field is shown, with a link to `known-for.md` for the definition.
- Keep the rest: purpose, decisions table, hosting constraint, data schema, build checks, build commands, layout, themes, behaviour, build-only open questions.
- When `scope.md` exists: list it in `CLAUDE.md` with a keep-in-step rule, add scope to the content topics named in `DESIGN.md`, and link to it from the top of `ranking.md`.
