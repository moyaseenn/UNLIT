# Where UNLIT stands (read this first)

Last written: Monday Dec 21, 2026, 4:10 PM CST. The bar is docs/ASKS.md, newest message first. If this file and the code disagree, the code is right.


## Where we are (Mon Dec 21, 2026, 5:20 PM)

- **The look is being mastered first** (Mo, 4:55 PM). Art A and art B each rebuild picture 10 of the teapot house for practice in `~/Developer/unlit-try/art-a` and `art-b`, folder `practice/`, never in git. Brief `BRIEF-practice.md`, ruler `ruler/beside.py`, both in `~/Developer/unlit-try/`. When a stranger can't tell: write the way of working into `docs/ART.md`, our Radio Tower lit and dark, one whole street with people and a code screen, then everything in `docs/LOOK.md`.
- **People** are being rebuilt three ways in `people-a`, `people-b`, `people-c` (same folder), pictures land in `shots/`. Mo wants a before and after first.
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
