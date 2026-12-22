# Read this first

Made Monday, December 21, 2026, about 9:45 PM, by Mo's other chat. It only read and watched, and changed nothing in the game. **Copy this folder to `docs/pictures/alive` before you use it.** It sits in a temp folder that gets cleaned up, and `docs/pictures` never goes to GitHub. Photos of the real things that you save go there too, never into the game.

| File | What it is |
|---|---|
| `all-six-islands-old-and-new-paint.png` | one spot on every island, the way the game looks right now and with your new paint on |
| `same-street-old-and-new-paint.png` | one street of Saltwick, bigger |
| `real-world/` | the real math, with links, for birds, cloth and ropes, water and smoke and fire, bodies, moths and paper, shadows, how to build the physics, and physics in the coding part. Each page says what's wrong with ours by file and line |
| `cat.md`, `gull.md`, `light.md` | what the real ones look like, what's wrong with ours, how to build it, photos to open. A start for each |
| `no-shadow-under-her.png` | our player between two lamps without a shadow. The code leaves people out of the shadows on purpose, see `real-world/shadows.md` |
| `the-cat-mo-sent.webp` | the cat Mo says doesn't look like a real cat |
| `weird-spots-all-over.png` | six of the mistakes on one sheet, the one Mo has seen |
| `pictures/` | all 36, with the numbers used below |
| `everything-that-moves.md` | 48 things that move, where in the code, what's missing and how bad it is, plus 24 things that never move but should |
| `research.md` | 113 findings from 97 opened pages, mostly about how things move. Also a start. It says little about what things look like, so that still has to be looked up |
| `gull-hop-15-frames.png`, `gull-eye-and-feet.png` | the gull, frame by frame |
| `blender-test.py` | a small script that proves Blender runs here without a window |

## Mo's message, step by step, with the exact files

**1. Research first.** Put the rule at the top of `docs/TEAM.md`, above "Three things to read before you start", and into every brief, word for word. A helper only knows what the brief says. The gull and the cat came out the way they did because their brief never asked for it. One page per thing in `docs/research/real/`, so nobody looks the same thing up twice. Look there first, and in `docs/research/` and this folder. For something small a quick look and five lines are enough. A page has:

- what the real thing looks like from the front, the side, the back and above, with photos you opened and looked at
- how it's built and what it weighs, or what it's closest to if it's invented
- how it moves, with the math, the units and a real film to hold ours against
- how two or three of the best artists or games do it in a style like ours
- the numbers we'll use, where we leave the real ones on purpose, and why
- how the checker can tell that it's right

No page, no start. The checker opens the page and the real film next to ours, and that's the whole test.

**2. Real physics.** `real-world/` has a start for birds, cloth and ropes, water and smoke and fire, bodies, moths and paper, shadows, how to build it, and physics in the coding part. `light.md` is about lamps. Each page has the math, what's wrong with ours by file and line, and where a game should leave the real numbers.

**3. The new look in the real game.** Next section. The market street doesn't have to be done in gray first anymore (`docs/NEXT.md`, first line of P2).

**4. The Radio Tower.** `unlit-try/table/blind/same/r1-result.md` has the five things. Four are in the shared paint and the light, so every house gets better with them. The fifth is mostly too many little marks on the tower itself. One fresh look after that, then the style is done. The exits in P1 that ask for 6 of 8 judges, for the tower, the players and everybody else, turn into one fresh look too. `BRIEF-players.md` says to wait for the style. They don't have to wait.

**5. The coding part.** From `docs/paused` take only what the Quay needs, `tower-and-boat.md` (floors 1 to 3) and `memory.md` first. Saving is written in `src/play` (commit afa5352) and nothing uses it yet, `src/game/game.ts` line 25 still runs on a stand-in that forgets everything when the page closes. Sound is already in the game, `sound.md` is only about ten effects. Build the three floors in the old tower if the new one isn't in yet.

**6. Then keep going**, worst thing first: the Quay, then the other eight streets of Saltwick, then the other islands.

## The real game hasn't changed yet

`src/render` and `src/world` in the project are the same as at 6:04 PM (512001c). Everything new sits in copies. But the switch is already written, in `unlit-try/engine`: `src/world/repaint.ts` turns every old material into a painted strip without touching one house, and `World.usePaint()` turns it on. To see it, open `dev/world.html` there with `&paint` in the address. I opened that page for all six islands at 9:22 PM, eighth house, everything lit, once without and once with `&paint`. All twelve came up in under a second with no errors, and it's `all-six-islands-old-and-new-paint.png`.

What still has the old look with it on: people, animals, water, sky, moon, and a few patterns like stripes and lattices. Nobody has measured it on a weak laptop. The houses are still the old boxes with three floors, so that part comes later, one real building at a time. And the light needs work. Nearly every house has a bright round spot in the middle of its wall, like the Tailor's in the bigger picture. No lamp stands there, while the wall right beside the street lamp stays dark. `light.md` is about exactly that.

For whoever moves it in, checked at 9:27 PM:

- `usePaint` has to run before `w.open` in `src/game/game.ts`, line 56. The game only opens Saltwick today.
- Copy only `src/render` and `src/world`. The copy's `editor.ts`, `perform.ts` and `65-variables.ts` are older than the project's and would undo newer work.
- The copy isn't committed and was still being changed at 9:23 PM, so take it at a moment when it type-checks.
- The project already has 32 type errors from the paused memory draft, so a clean type check can't be the gate until those are fixed.
- It costs about 40 to 60 percent more graphics time on this Mac at 1280 by 720, 3.8 instead of 2.4 ms at the top level and 0.32 instead of 0.23 at the lowest. Nobody has seen it moving yet, or on a real weak laptop.

## Why the gull and the cat got through

Four reasons, and each one can happen again with anything else.

1. Nobody looked anything up. The helper who made both opened no web page at all, and in the whole game chat there were about 2,600 look-ups today and not one about a gull, a bird or a cat. It was also busy with a whole tower at the time.
2. The hop moved every corner of the bird up and down together (`tower/clip.mjs`, line 38). Nothing in the body caused it.
3. A gull doesn't move like that. In the one study of it, 317 filmed steps, a gull never hopped. It walks, one foot at a time (research 17).
4. The film was judged on one sheet of 20 small pictures, 375 dots wide each. You can't see an eye or a foot on that.

## What's weird right now

Films: **A** `proof/04-opening/2026-12-21-the-night-the-moths-come.mp4`, **B** `unlit-try/shots/street/before/roofs/run.mp4`, **R1** and **R2** `unlit-try/shots/engine/20-run-first.mp4` and `39-run-past-tower.mp4`, **W** `unlit-try/shots/tower/paint2-6-waking-up.mp4`, **I** `unlit-try/shots/people-c/ink-test.mp4`.

People, gull and buildings are being made new, so these belong in the new ones. Don't repair the old dolls. "Checked" means two of us looked. The rest was seen by one.

| Picture | Where | What | |
|---|---|---|---|
| 01 | A 5.3 s | she jumps and her body goes through a wooden walkway | checked |
| 02 | B 35.2 s | a neighbor stands on the ground, one frame later on the roof (`world.ts` 491 to 496) | checked |
| 03 | A 22 to 23.2 s | she falls from the lift and there's no hit, no landing, no dust | |
| 04 | B 34.0 s | HELLO pops in, two loose L's first. This is the best moment of the game | checked |
| 05 | A 24.6 to 32.8 s | the town goes dark and everybody keeps the same pose | checked |
| 06 | B 0.5 to 3 s | run and jump are stiff: no crouch, one pose in the air, the awning doesn't dip (`figures.ts` 164) | checked |
| 07 | A 21.2 to 22.2 s | letters flash for one frame in random places | |
| 08 | A 22.2 to 22.8 s | moths near the camera are plain flat plates | checked |
| 09 | A 18.9 s | all moths change color within three frames | |
| 10 | A 1.5 to 1.9 s | dust is hard white stones | checked |
| 11 | A 14.5 to 22.2 s | orange light on the water under no lamp | |
| 12 | B 5.1 to 5.7 s | gulls fly through a solid roof | checked |
| 13 | B 33.1 s | poles pop in when the code screen opens | |
| 14 | B 33.1 to 34 s | a ghost bracket sits in the typing box | checked |
| 15 | A 2 to 6 s | the smoke is one solid sausage | checked |
| 16 | A 12.8 to 15.5 s | the moon grows while the camera pulls back | not sure |
| 17, 18 | W 6.5 and 11.4 s | the gull's hop, and its eye breaks when it blinks | checked |
| 19 to 23 | R1, R2 | light with no lamp, a house lit next to a dead lantern, the camera turns in one frame, the sky sticks to the screen, the street ends in nothing. These two are engine tests, so look first whether the real game does it | |
| 24 | R1 0 to 3 s | a board leans on nothing | checked |
| 25 | R1 0 to 2.2 s | the brace on the lamp post never touches the arm | checked |
| 26 | W 6.4 s | the big bulb turns on and nothing around it gets brighter | checked |
| 27, 28 | I 25 to 27 s | a walker hangs over its shadow, and an arm folds into a stump | |
| 29 | I 19 s | the black jumps from one side of the coat to the other in six frames | |
| 30 | R1 3.3 to 4 s | a white line flashes in the curb | |
| 31 | R1 1 to 1.9 s | half the rope is brown, half is cream | checked |
| 32 | W 3.5 to 8 s | the machine wakes up and then does nothing | |
| 33 | W 4.3 to 8 s | the cat is a row of blocks and doesn't breathe | checked |
| 34, 35 | W 9.9 s | up close the ink breaks into saw teeth, and a stain crawls on the wing | first one checked |
| 36 | R2 | the slabs under the tower look pasted on | |

**Already fixed, don't do it again** (512001c, 6:04 PM): lanterns with no string, the lamp beside the Saltwick sign, the washing line, the flags and the lift's rope. A and B are older than that.

**What's great, keep it:** the lantern and its little flame, the small moths, gulls startling one by one, warm light in a blue night, light spreading like wet paint, and the tower's jokes.

## How the real ones move

- **Gull:** walks, never hops. The head jumps to a new spot in one to three frames, then holds dead still. The blink is a pale film sliding sideways for about a tenth of a second, mostly while the head turns, and the eye stays round. Take-off is crouch, push with the legs, then wings. It looks at you first, walks away second and flies last, and its neighbors follow a moment later (17 to 21).
- **Cat:** the ear flicks within two or three frames of a noise, the eyes and head follow a quarter second later. One breath takes just under three seconds and shows in the flank (22).
- **Moths:** they don't fly at a lamp. They keep their back turned to it, and that's why they circle (23).
- **Our players:** the body leaves the ground the moment the key goes down, and the crouch shows inside the pose. Three different looks for up, top and down. Knees and cloak take the landing, never the whole figure with its pole. The higher the fall, the deeper the bend, and it's over in about a third of a second (11, 45, 46).
- **A town:** same body, same move and same beat is what gives a crowd away. Two neighbors are never in step (41, 75, 112).

## One set of rules for everything that moves

1. Look up the real one before you make it: how it looks from all sides, how it's built, how it moves, and how good artists do it in a style like ours. Open the photos and look at them. If it's invented, decide what it's closest to and what it weighs.
2. Get ready, do it, go a bit too far, settle. Nothing starts or stops at full speed.
3. Nothing changes its pose, place, size or color in one frame.
4. Eyes go first, then the head, then the body.
5. One wind moves the smoke, cloth, ropes, flags, water and the sound (25 to 29).
6. What you touch answers: awnings dip, ropes swing, signs creak, birds look.
7. Every light has a lamp, and a lamp that's on changes at least three things that aren't the lamp: what it sits on, the nearest wall, and the ground (`light.md`).
8. Stand still for 30 seconds. At least three things happen on their own, and nothing repeats while you watch.
9. While somebody reads or writes code, everything behind it calms down (42, 43).
10. The bigger the moment, the bigger the effect. Walking gets almost nothing, and code that works gets the most (54).
11. Same speed at 30, 60 and 120 pictures a second (13), and a setting for less motion that reaches the 3D town too.

## What a script checks first, on every film

| Check | Limit | From |
|---|---|---|
| a foot that carries weight slides | under 20 mm | study, 21 mm is where people see it (9) |
| a thing jumps between two frames | zero, unless it's on a list with a reason | ours |
| a hop where all parts move the same | zero | ours |
| a body goes through a floor, a roof or another body | zero | ours |
| a thing with nothing holding it | gap under 5 mm in every frame | the usual allowance (107) |
| sound against picture | 0 to 50 ms after it, never before | ours, stricter than TV (57) |
| one slow frame | never over 50 ms | study (55) |
| flashes | at most 3 a second | web standard (63) |

You already have a start on the "nothing holding it" one in `docs/paused/attached.md`. Start small, with jumps between two frames, bodies going through things, and hops where all parts move the same. One helper, one tool, and nobody waits for it. Until it runs, somebody going through the film frame by frame is enough.

## Then one pair of fresh eyes

Somebody who didn't make it, in the real game, once at normal speed and once frame by frame. At most six pictures on a sheet, straight from the game, the thing itself at least 400 dots wide, and close-ups of eyes, hands and feet at the blink, the take-off, the top and the landing. They describe what they see first and judge second. Ask "which of these two is better", old next to new, and never ask for a score. AI eyes miss exactly this kind of mistake about one time in five (95, 96), so slip a broken one in now and then to see if they catch it.

Fix what anybody would notice right away. The rest goes on a list, worst first, and that list gets worked off once the opening and the three floors of the Radio Tower play.

## Blender

Don't move the game there. The style is our own engine's paint and ink, and Blender can't do that part for us. It's on this Mac (5.2.2) for a shape or a skeleton that's quicker to make there, and nothing has to be connected:

    /Applications/Blender.app/Contents/MacOS/Blender --background --python blender-test.py -- out.glb

The test took a tenth of a second: one smooth body of 762 corners, tied to four bones, with a short crouch and push, in a 48 KB file. If a job is already going well in code, leave it there.

## What nobody knows yet

No film was checked with sound. `everything-that-moves.md` was read in the code and not watched. Limits marked "ours" are our own guesses, so change them when the real thing says otherwise.
