# The street, paused December 21, 6:15 PM

The job is in `~/Developer/unlit-try/BRIEF-street.md`, the values in `docs/ART.md` section 1. The copy is `~/Developer/unlit-try/street` (port 4182, reload the page after a change). It type-checks, runs, and its 31 tests pass. **The street itself still looks like before**, everything below the pictures is a worked-out plan.

## Done
- `tools/look/`: `gray.mjs` plays the opening by itself, takes a picture every half second, and makes contact sheets in gray (160 pixels, blurred) and colour. `where.js` measures our character, `feet.js` runs, `sheet.py` makes the sheets, `screens.mjs` names other screens (only `code` so far).
- Pictures and film of the old street: `~/Developer/unlit-try/shots/street/before/roofs` and `/ground`.
- `pen.ts`, `kit.ts`, `islands/pier.ts`: attached's fixes taken over as they were (commit 512001c). Hang everything with `tie eye chain bracket wallLamp`.
- `src/world/palette.ts`: `STEPS`, six new brightness rows for every material (its night colour, two lamp steps, three lantern steps), each keeping its own hue. **No shader reads them yet**, so nothing looks different.

## What the old street measures (brightness 0 to 100)
| | over the roofs, 81 pictures | along the ground, 94 pictures |
|---|---|---|
| something brighter than the lantern (it has about 69, awnings and stalls 95) | 75 | 91 |
| bright or busy behind our character's head (33 to 80, should be under 34) | 79 | 93 |
| something stands in front of them (at 0 seconds, on the ground also at 3.5 and 7.5, and the moths from 21.5 to 23) | 5 | 7 |
| how tall they usually are, in percent of the picture | 8.9 | 9.1 |

On the gray sheets I couldn't find them from 0 to 22 seconds, and found them at once from 23.5 on (my own look, nobody else has checked).

## Plan, in this order
**Values** (`shaders.ts` WORLD_FRAG, `palette.ts`)
1. A lit town is `deep` everywhere, tops a little lighter, sides darker, no shadow map and no hatching there. Only near a lamp a step more: 38, then 55. The dark stays exactly as it is.
2. A lamp counts only on faces that look at it, the strongest one wins. So somebody in front of a stall lamp is a dark shape with a warm edge.
3. Lamps come from a small table with a row for each place (12 each, neighbours that reach over included, rebuilt every frame) instead of the 16 nearest. No popping, and the town keeps its small lights from far away.
4. Houses behind (r over 8): half the contrast, quiet lines (free code 4 in the ink pass), a quarter of the windows lit, none over 45. In front of the street (r under -4): nearly black, by r and not by depth, because the camera moves.
5. Delete `bright()` in `pier.ts` and the lamps without a halo in `65-strings.ts` and `_plain.ts`. They cause the cream blotches.
6. A material `edge` (66, no outline, needs no lamp) on the front of everything that holds: kerb, crates, awning hems, gutter, lookout, drum, lift, ledges. Dashes stay for the dark.
7. Paving: large slabs, few joints. Smoke, sign letters and nets no brighter than 55.

**Camera and staging** (`world.ts`, `pier.ts`, `street.ts`, `island.ts`)
8. `rig` 21 to about 17, with the same tilt so the moon stays put (up 4.6, aim 3.9). Our character is then about 11 percent.
9. Their lane on the ground is r -0.4 (z 2.9), in front of everybody. On ledges z 1.1. In the air they only change lanes over a ledge. Everything else stays at z 2.2 or less, house lamps (`island.ts`, last line) move behind the lane.
10. Right behind their head is whatever stands at z 1 and y 0.7, so the stall counters: dark cloth, no stripes. Stalls: cloth only 1.5 m out with a shorter hem, lamp behind the seller, light on the back cloth and the goods.
11. People in small stories: two haggle over a fish, a kid hides behind a skirt, three listen to the fiddle, somebody reaches for a lantern. All look up when the lantern passes. Nobody else in red.
12. Near the camera only things from below or hanging from above, nothing across the path (no masts).

**Light, after the gray run works** (`HALO_FRAG`, `INK_FRAG`)
13. Halos: a nearly white middle, then brush strokes running round it in two or three rings, each darker and redder. No rays, no disc. Over the sky they add up instead of covering it (clear alpha 1, `sky * a + colour`).
14. Borders between steps are brushed, only the light that holds you ends in one hard line. The character's own material gets a lower lantern, so the face is lit from below.

## Numbers I had worked out for this (added 8:55 PM, none of it tried on the screen yet)
- **Lamps:** a float picture with one row per place and 12 columns, the first one with w <= 0 ends the row. The light at a dot is `f = field - .22 * (1 - facing) + brush`, the brush is `noise(vec2(u.x * .11, u.y * .9))`. Faces that look away stay deep. The next step starts at f of about .3 to .42.
- **Our lantern:** steps near 0, .28 and .5 (brightness 42, 62, 85). On walls it reaches .62 as far in the lit town and all the way in the dark, because second 28 has to stay as good as it is. Our own character always gets at least the outer step, so it needs its own lantern value.
- **Layers by r:** nearly black below -4, behind from 7.5 on with ink class 4.
- **Stalls:** cloth out 1.5, drop .38, scallops .16, counter .92 high, cloth at the back at z -.3, lamp at about z .2 and y 1.75.
- **Standing edge:** about (212, 174, 126) in the light, pale blue violet at night, about 9 cm. Windows 48 to 60. The pool of light on the ground about #965c3a. A lamp reaches about .5.
- **Camera:** up 4.6 and aim 3.87 at distance 17.

**What the teapot house changes** (`~/Developer/unlit-try/table/HOW-light-and-metal.md`, section 8, ten rules for many lamps): points 1, 2, 13 and 14 should be built on engine's painted light and not on the old shader. So look at what engine has first, or it gets built twice.

## Next step
Write points 1 to 6 in one go, then `gray.mjs`, name the three weakest things, fix, repeat. When the gray run stands, send Mo the before and after (1, 4, 8, 12, 20, 28 seconds) before any light. Then the code screen, talking, the town from far away, a beacon, and how it's done into `docs/ART.md` section 1. `?gray` for the live game is still missing. If the teapot style changes how light and paint work, points 1, 2, 13 and 14 follow it. Everything else stays true.

## Commands
    node tools/look/gray.mjs 4182 <out folder>            # over the roofs, add --film for a film
    node tools/look/gray.mjs 4182 <out folder> low        # along the ground
    npm run typecheck && npm test
