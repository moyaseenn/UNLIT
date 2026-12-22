# Brief: nothing floats, ever

Mo, about a string of lights tied to nothing: "what is this holding on to? can't have mistakes like this ever." You fix every one of them in the whole game, and then you make it impossible.

## Read first, in this order

1. `docs/ASKS.md`, the whole file. **The last message is your job**, the part that starts with "Next, nothing can ever float again".
2. `docs/TEAM.md`, the team's note. Write a `doing` line now: `node tools/team.mjs "attached" doing "..."`. Read it again before you say you're done, and add what you learned.
3. `docs/ART.md`, section 1.
4. `docs/pictures/look-check/what-they-said.md`, its first part names the mistakes with file and line. Open `mo-arrow-lights-tied-to-nothing.png`, `zoom-lights.png` and `zoom-more-floating.png` next to it.
5. The code: `src/world/pen.ts` (`Sink`, `Pen`: every shape in the world goes through here, each `ink()` starts a new part with its own id), `kit.ts`, `lot.ts`, `blocks.ts`, `street.ts`, `island.ts` (`build`), `houses.ts`, `extras.ts`, `answers.ts`, `islands/*.ts`, `fronts/*.ts`, and `tools/fronts/contract.ts` (a check that already builds fronts outside the game).

## Where you work

`~/Developer/unlit-try/attached`, a copy of the project with its own server on **port 4185**. The main project in `~/Developer/unlit` is only for reading, except the shared docs, which are the same files. No commits, no installs, no internet, no other servers. The computer is shared by many, so close every browser you open.

"street" is working on the light and the staging of the same street (`pier.ts`, `kit.ts` lamps, `shaders.ts`) in another copy and waits for your fixes. So do this first, within your first half hour:

**1. Fix the named ones in `pier.ts` and `kit.ts`.** Properly, not by moving an end until it touches. What would a person who hangs lights for a living do? A string of lights runs from the pole to a post in the water, tied round it with a visible knot. The lamps under the sign hang from two brackets on chains. A paper lantern has a cord and a hook over the rope. A washing line runs between a chimney and a hook in the wall. A sign on a roof stands on two legs with a brace. A lamp on a wall has an arm. A stall lamp hangs from the pole under the awning. Those little things are what makes a drawing believable, so draw them so that they look good. Then tell `main` with SendMessage (one line, which files), so they can go to the other team.

**2. The check.** One command, `node tools/world/attached.mts` (all of the town) and `… <island or front id>` (one of them), that builds everything the game can show and finds whatever isn't attached. Ideas, yours to improve:
- Every part (one id) is a lump. Two lumps touch when their surfaces come closer than a small distance. The ground, the street and the sea wall are the root. Whatever has no chain of touching lumps down to the root is floating. That catches everything, also what was drawn straight with `p.tube` or `p.box`, and also stubs, arches and half bricks, without anybody having to remember to register something.
- That alone isn't enough for lines: a rope tied at one end is connected. So every open end of every thin line (a long thin tube, whoever drew it) has to touch something other than itself, and lanterns, flags and washing have to touch their line.
- A lamp must hang or stand: something real at its top or its foot, not only its own light touching a wall.
- A sign needs its posts, chains or bolts, on both sides if it's wide.
- Nothing in front of a letter. From the street's camera no bracket, cloth, lamp or beam covers a word, and no word runs over the edge of its board. "Radio Tower" and "Nets mended" have brackets over letters today.
- Nothing cut off: no part that pokes through a wall it doesn't belong to, no person standing in a wall, behind a letter, or with their feet above the ground.
- Flying things say so in the code (`flies`), one by one, with a reason: birds, moths, smoke, halos, a balloon. No lists of exceptions by name in the check itself.
- The distance is small. The flags to the right of the Saltwick sign miss their pole by 0.4 and that has to be caught. So does a sign that stops 0.1 short of its pole.
- When something fails it says what, where (file and line if you can get it from the stack when the shape is drawn, else the drawing function, the lot and the spot in metres) and how far away the nearest thing is, so somebody can fix it without searching.
- It also looks at things that move (`moves`, `lift`, flags, washing) in their resting place, and it stays fast: the whole town in under a minute.

**3. Prove that it catches them.** Keep the ten known mistakes as small examples in a test (`tests/attached.test.ts`), exactly as they were, and show that the check fails on each. Then try to fool it: invent ten more ways something could float, be cut off or cover a letter, and add those.

**4. Run it over everything** (all six islands, every front, gates, rests, the row behind, the lift, the ferry, the far town if it's built the same way) and fix what it finds. If a class of mistakes comes from one helper, fix the helper. Then look with your own eyes at every island end to end, day and night, at the street's height, because a check only finds what it was made for. Whatever you see that it missed becomes a new rule.

**5. Turn it on.** It runs in `npm run build` and in the tests, and the build stops when something floats. The pieces for the new art style will be modelled shapes later, so say in `docs/ART.md` in three lines how somebody who makes a new piece keeps the check happy.

## What you hand in

Before and after pictures of every named mistake, zoomed in, in `~/Developer/unlit-try/shots/attached/`. What the check found in the whole game: how many, of which kind. Which files changed. What it can't see, honestly. Somebody who didn't make it will then walk through every street looking for things that float, and every one they find means the check gets a new rule.
