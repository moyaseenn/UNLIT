# Where UNLIT stands (read this first)

Last written: Monday Dec 21, 2026, 9:05 PM CST. The bar is docs/ASKS.md, newest message first. If this file and the code disagree, the code is right.



## Right now (Mon Dec 21, 9:05 PM): the art style first, everything else waits
Mo's message 11 in `docs/ASKS.md` set the order: get the painting style down, then the two players, then everybody else, then back to all the rest.

- **The practice house passed at 8:49 PM.** Eight fresh judges saw Krahn's four official pictures and ours, sides and order balanced. Two found hers, six took ours for the original. The same test had found our 7:30 PM house four times out of four. They were AI judges and four angles, so Mo's eyes are still the real test. Everything about it is in `~/Developer/unlit-try/table/` (`blind/r1-result.md` has the numbers, `HOW-*.md` say how it's done, `sync.mjs` keeps the copies together). Practice only: never in the game, never in git.
- **Now: our Radio Tower, lit and dark, until fresh judges say the same artist made both.** It's a giant old radio wearing grandmother's headphones, painted in the game's own renderer. Copy: `~/Developer/unlit-try/tower` (its parts, dirt and light in `tower/PAINT-PLAN.md`), renderer: `~/Developer/unlit-try/engine` (`docs/PAINT.md`, bench on port 4187). The test puts two buildings by other artists next to ours, so a yes means something: `table/blind/same.py`, `QUESTION-same.md`, `strangers.py`.
- **How to paint** stands in `docs/ART.md`, sections 2 to 11.
- **After the tower:** our two players on way C (modelled, then inked), recipe in `docs/research/characters.md` and `characters-ink.md`. The first living things in the style are the gull and the cat on the tower, being built now because Mo found the old gull's eye and feet broken.
- **What's paused** and where each job stopped: `docs/paused/*.md`. Four workflows (engines, core, Comma and memory, the Quay) were stopped on purpose and get resumed or replaced by fresh agents that read those notes first.

## Before that (Mon Dec 21, 5:05 PM)
- **The opening runs**: `src/game/` (`cold-open.ts`, `door.ts`, `game.ts`), film it with `node tools/film.mjs`. Played by the machine only.
- **How it teaches** is decided: `docs/LEARNING.md`, from all thirteen research reports. It wins over `docs/DESIGN.md` wherever they differ. Next from it: the road from the skill maps, the memory (`src/play`), the pieces floor, builds, Comma, the slate, then CS 65 rewritten to it.

## The order of work Mo set
1. CS 65 (Saltwick) all the way there. 2. CS 67 (Cogwick), AI CS 143 (Foxwick), ML CS 167 (Dawnwick), because Mo starts those on January 25, 2027. 3. CS 66 (Deepwick) and linear algebra MATH 80 (Starwick).

## What changed with the 4 PM message
- Mastery is the bar, not coverage: weeks later, empty file, unseen problem as big as a Drake project, build it, fix it, teach it to a character who only gets it when it was taught right (free answers, never a list), and linear algebra by hand. A course only closes when all of that has happened inside the story.
- The curriculum has to grow well past Relay's 165 lessons, from what Drake really teaches plus a top school's version of the same class. Relay's docs/NEXT.md items marked CUR- say what was missing.
- "Never make anyone write what the game hasn't taught, no matter where they start": the game has to find out what somebody already has and teach what's missing on the way, math included.
- Learning science and the best learning tools get researched properly (docs/research/), the scheduler is built on that, and whatever contradicts it gets changed.
- Real Git, real GitHub, a real project on their own laptop. True stories about computing and AI that are played, not read.
- Every place has to wow more than the last. Judge it moving, with sound.

## What exists and works (checked in Chromium)
- `src/world/`: the ink-and-lamp town. `lot.ts` is the building contract, `strip.ts` the street, `island.ts` builds one lot, `world.ts` light, camera, ground, frame loop. Benches: `/dev/world.html`, `/dev/front.html`, `/dev/floor.html` on port 4176 (`.cache/serve.sh`).
- `src/world/fronts/`: one drawn building (65-strings, the Radio Tower), everything else is a stand-in. `docs/FRONTS.md` is the drawing guide, `tools/fronts/look.mjs <id>` shows and checks a front.
- `src/world/shape.ts`: any answer becomes something to climb, tested on every old answer on all climbs.
- `src/stage/`: one floor of a building, from opener to written code to the light. `src/move/body.ts`: running, jumping, ropes, lines, lifts.
- `src/content/town/`: 132 buildings' words and jobs, 21 Great Moths, 7 of them committed, the rest being checked by a workflow.
- `src/engine/{python,java,git,explain}`, `src/net`, `src/audio`, `src/play` (saves, progress): being finished by two workflows, uncommitted.

## Not there yet
The game shell that ties it together, the opening, gates and moth fights, gifts, townspeople, the other five islands' scenery, map, mothbook, roof course, own program, two-player play, packing, every beginner playtest, Firefox and WebKit, slow laptops.
