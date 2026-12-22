# Brief: the whole screen first

You make the screen work before anybody paints it. Nobody else has this job.

## Read first, in this order

1. `docs/ASKS.md`, the whole file. It's Mo in Mo's own words. **The last message is your job.**
2. `docs/TEAM.md`, the team's note. Write a `doing` line now: `node tools/team.mjs "street" doing "..."`. Read it again before you say you're done, and add what you learned.
3. `docs/ART.md`, section 1. It says who leads on each screen, how bright each thing is, what light looks like. If a number in the table turns out wrong once you see it on the screen, change the table and say why.
4. `docs/pictures/look-check/what-they-said.md`, then open the pictures next to it with the Read tool: `dark-street-vs-lit-street.png` (left is the model, right is the problem), `game-1` to `game-8`, `mo-arrow-lights-tied-to-nothing.png`.
5. `docs/research/games.md` lines 94 to 159 (A1 to A20 and the colour script for Saltwick).
6. The code: `src/world/islands/pier.ts` (the street), `src/game/cold-open.ts` (the run through it), `src/world/world.ts` (camera `rig`, `shot`, `folk`), `src/world/street.ts`, `houses.ts` (the row behind), `kit.ts` (`lamp`, `haloAt`, `lantern`, `spill`), `src/render/ink.ts` and `shaders.ts` (`WORLD_FRAG`: `lit`, `field`, `pool`, `hot`, `lan`, `glowF`, `day`, `night`).

## Where you work

`~/Developer/unlit-try/street`, a copy of the project with its own server on **port 4182**. Change whatever you need in there. The main project in `~/Developer/unlit` is only for reading, except the shared docs, which are the same files. No commits, no installs, no internet, no other servers. The computer is shared by many, so close every browser you open and don't run two at once.

- `node tools/film.mjs 'http://127.0.0.1:4182/…' <out.mp4> <w> <h> <fps> '<steps>'` films, `node .cache/play.mjs '<url>' <out prefix> <w> <h> 'wait 500; shot a; key …; eval …'` plays and takes pictures. Look at how `tools/film.mjs` filmed the opening (`proof/04-opening` in the main project is the film Mo means with "1 second" and "28 seconds").
- Two people work near you. **"attached"** makes sure nothing floats: ropes, lamps, signs, and will fix those things in `pier.ts` within the next half hour and tell you through the team note. Take those fixes over (`git -C ~/Developer/unlit show main:src/world/islands/pier.ts`, once they're in main) instead of making your own. **Two teams are drawing new people.** You use today's people, but where they stand, in what groups and what they do together is yours.

## The job

**1. A way to look.** A gray view of the real game (`?gray`), and one command, `node tools/look/gray.mjs <port> <out folder>`, that plays the opening's run by itself and takes a picture every half second from the first frame until the tower's letters are lit: once in colour, once in gray at 160 pixels and slightly blurred, all on contact sheets, with a small mark at the character's place. This stays in the project. Everybody will use it on every screen, so give it a way to do a list of other screens too.

**2. The street in gray.** No new paint. Work out the values and the staging until the gray pictures work, the whole run, not one good frame:
- A night market. Busy, warm, loud, so it hurts when the moths take the light. Many small lights, dark shapes cut out against glowing stalls, stall roofs dark, real dark in between.
- Our lantern is the brightest thing on the street. The moon stays as it is.
- Our character is found in one second in every single frame. Nobody and nothing ever between them and the camera. The strip they run on is theirs, everybody else is behind it. Calm and dark behind their head. At least 9 percent of the picture tall in the street, so the camera probably comes closer.
- People in small groups with a story you get in one look (two haggle over a fish, a kid hides behind a skirt, three listen to the fiddle, somebody reaches for a lantern), and they notice the lantern when it passes.
- Three layers with the eyes half closed: what you can touch, the houses behind (half the contrast, thin quiet lines, few windows), the far town (flat).
- Something nearly black right in front of the camera at the edges now and then, never over the path.
- The ground is a big quiet shape with a clear front edge. Large stones, few lines, no blotches.
- You always see where you can stand: one clean, bright edge on everything that holds you, in the light and in the dark.
- The same for the rest of the run: the long roof, the bandstand, the lift and the town from above, the fall, the dark street, the Radio Tower. The dark street at 28 seconds must stay as good as it is, or get better.

**3. Light that looks like light.** Then, and only then. A nearly white middle, then two or three painted steps outwards, each darker and redder, with brushed edges between them. Faces, walls and goods near a lamp get a warm edge on the side that looks at it and stay dark on the other. The lantern does this strongest and it lights the character's own face from below. No flat discs, no sticks around a lamp, no soft photographic glow. Only the light that holds you ends in one hard, clean line. Today at most 16 lamps are counted per picture (`LAMPS`), and it has to run smoothly on a weak laptop (`LITE`), so work it out per lamp cheaply.

What a lit town looks like away from the lamps is a third state you'll need: not the moths' blue dark, but the town's own colours, deep and dark, at night.

**4. The other screens.** The code screen (the code leads, brighter than the flame, the lanterns on the rope and the moon), somebody talking, the town from far away, a beacon being lit. The code screen is `src/stage/stage.css` and `dev/floor.html?id=65-strings&step=floor0`. Change values there, not how it works.

**5. Write how** into `docs/ART.md`, section 1: only what somebody needs to do the same on a new street, with the exact names in the code.

## How to know it's good

Put your picture at 1 second next to the one at 28 seconds. Shrink both to 160 pixels, gray. Does yours lead the same way? Do that for every half second of the run. Then look at it in colour at full size and ask: is this a market you'd want to walk into, and would you be sad if it went dark? Then as somebody who has never seen it: where am I, where can I go?

Ways this goes wrong: the street gets so dark that the moths seem to have been there already. A ledge between two lamps looks like one you'd fall through. One frame works and two seconds later the character is lost. The moon gets dimmed. The code screen's lantern beats the code. You polish a stand-in house that will be thrown away (everything but the Radio Tower and the pier is a stand-in).

Work in rounds: change, photograph, name the three weakest things, fix them. Expect ten rounds or more. **Keep our colours, the moon and the sea.** Four people who saw it for the first time loved those.

## What you hand in

After the gray street works, and again after the light, send `main` one message (SendMessage) with the paths of the pictures and what's still weak, then go on without waiting. Before and after, same moments (1, 4, 8, 12, 20 and 28 seconds), once in gray and once in colour, plus a film of the whole run, all in `~/Developer/unlit-try/shots/street/`. At the end: which files changed, what it costs per picture on this machine, what's still weak. Somebody who didn't make it will then walk through all of it.
