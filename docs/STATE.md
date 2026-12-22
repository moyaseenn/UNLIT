# Where UNLIT stands

## Right now (Monday Dec 21, 10:30 PM): finished tonight, by 1 AM

The newest orders are messages 14, 15 and 16 in docs/ASKS.md. The real game (this folder, branch main) opens at any minute: nobody edits here. Everybody has a copy in ~/Developer/unlit-try/live/<name> (git worktrees, branch live/<name>), hands a piece in with tools/ready.mjs, and tools/land.mjs (running, log .cache/land.log, pid .cache/land.pid, order .cache/order.txt) merges one at a time, packs it into one file, opens title and six islands, and only then moves main. Every version that opened has a tag opens-HHMM and is packed as dist/UNLIT.html.

Who (ids in the lead's summary): play (doors, saves, title, then two laptops by 12:30), words (ten git houses), engine (sky, moon, water, awnings), street (shadows), people-c (gull, cat, two players), people-a (townspeople), watcher (tools/watch/houses.mjs plays every house), java-one and java-two (Cogwick's 24 houses), gates (Great Moths, since 10:28), lead (ferry, src/game/ferry.ts). Finished: art A, art B, tower, attached.

Every 15 minutes the lead checks everybody and sends Mo one line, every 30 minutes a picture. 12:30 to 1:00 is only checking.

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
