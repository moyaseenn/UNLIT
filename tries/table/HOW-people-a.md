# How I paint: the three marks, wood, rope, knots, writing
(people A, Monday December 21, 2026, 8:58 PM. My part for docs/ART.md, art A collects it. Only the way of working is meant for the game, never her stairs, her sign or her marks. The files to copy from: `ink.ts, grain.ts, wood.ts, rope.ts, lash.ts, knots.ts, sign.ts` in `~/Developer/unlit-try/people-a/house/src`. Take them from there, not from the table: the table has been closed since 8:51 PM, and what is marked **new** below lies only in my copy. Hers, the version that passed and mine next to each other: `~/Developer/unlit-try/shots/wood/55-sign-and-stairs-hers-passed-my-copy.png`.)

Everything here is measured on her official pictures 9, 10, 11 and 14. The web viewer blurs small marks and draws hairlines that nobody sees in the finished picture.

One **dot** = one pixel of a picture 1600 wide = `S.dot` = .0077 units on the house. `S.px(x, y)` turns a place in the picture into a place on the paper.

## 1. Three kinds of marks, always in this order (`ink.ts`)
| Mark | What it's for | Call | Numbers that look like a hand |
|---|---|---|---|
| **tone** | one shadow, one worn field, one cloud | `tone(S, outline, colour, { edge, rag, lump, run })` | cut edge: edge .7 to 1.5. Torn edge: rag .5, lump 5. Cloud: edge 4, rag 6, lump 9. `run: [from, to]` lets it run out on the far side |
| **mottle** | any place that stays flat and is bigger than your thumb | `mottle(S, area, colours, how many, size, { a: .5 })` | two colours lighter and two darker than the base, all close to it |
| **line** | the drawing, last of all | `line(S, path, { w, press, soft })` | w 2.5 to 4 where a board ends (`PRESS.out`), 1 to 2 across its middle (`PRESS.both`), .8 to 2.4 for grain. soft .5 is a brush, .9 is a line that has sunk into the wood |

- A tone has **one sure edge**. The other side runs out. If both sides are sharp it's a sticker, if both are soft it's fog.
- A line is never one width and never ends square. It starts thick at an edge and runs out into the board.
- Between black and colour there's nearly always a **third thing**: a light splinter between two lines, a redder rim, a soft dark. `lean` hangs a soft shade on one side of a line, `glint` a thin light edge. That's what is missing when it looks printed.
- Black is only for splits, holes and the outline. Grain is dark red brown (`#260e07`), at .85.
- Lines are dull (`dull: 1`), so only the strips between them catch light.

## 2. Round wood: rails, posts, poles (`rail`, `post` in `wood.ts`)
**Shape.** Eight sides, hardly any bend. The ends make it hand cut: a pole gets thinner over its last .34 units (30, 54, 76, 93, 100 percent at 0, .05, .13, .23, .34), blunt, never round. Every post has its own tip (`TIPS`): a slanted flat one, a pointed one, a flat six-sided one, a dome. A post is a quarter thinner above its rope than below.

**Paint, in this order:**
1. one calm brown (`#6e3b20` rails, `#86421f` posts)
2. `streaks`: many short soft ones, 1.6 to 4.4 wide, a .5, half of them orange or red, half gray brown. With only this on it, it must already look like wood
3. a warm glaze at both ends (`#a2502a`), 30 dots long, its border pushed about by a cloud. Only the very tip is light (`#b5643a`, 9 dots)
4. `veins`: long dark lines 3.5 dots apart that wave each on their own, run into one, stay together and part again. They stop a little before the tip
5. posts only: the light cut on top (`#c87e45`) with a **sharp** border where the knife came out, a calm warm zone under it with no lines, then two or three cracks from the crown down

## 3. Planks (`board` in `wood.ts`)
A plank is three different pieces of paint. Painted the same all round, it looks like a box.
- **Side:** quiet. Tan brown (`#6c4a29`) with wide soft streaks, warmer at one end, olive at the other (`#5f5a30` at .45). No grain lines. Along the upper edge a ragged black wedge that starts as nothing and is .03 to .045 units thick at the far end, along the lower edge the same black, thin and broken.
- **Top (new):** here the **broad soft streaks do the work**: bright orange along the middle (`#9c4711`, `#ab5516`, `#b36222`), dark red brown between them (`#5a2a12`, `#6d3a20`), a cold gray towards both ends (`#5c4b4c` at .4). Then the grain: dark brown and never black (`#38170e`), 1.6 to 3.2 wide, 7 dots apart, every line waving on its own. Black only for the three to five splits that come in from the ends.
- **The same top looks like two different paintings, and that's the light's work (new).** From above the grain stays calm. Along the board it stands out, because the cool light from behind lies on the paint and never on a drawn line, not even on a brown one (`smoothstep(.018, .05, ...)` at `BEHIND` in `light.ts`). My first tops had black lines instead: a comb from above, and still flat along the board.
- **An end that sticks out has frayed (new):** the last seventh is blue black (`#15181b`), with a split every 3 to 7 dots and light splinters (`#c98a48`) standing between them. The other end stays plain.
- **Sawn end:** black first, then a row of warm lumps (`#c97f3d`, light corner `#e8b27a`, dark foot `#a5571b`) with 2 to 3 dots of black between them. The first is small and bitten, the second is wide and torn across like a smile, the others have one fine crack. Beside it the side crumbles into black.

## 4. Rope (`twisted` for thin rope, `wound` for thick)
- **Two colours, no line between them:** cream `#706a56` and tan `#5e4630`. On thin rope the border is only a soft brown (`#23140b`, 1.1 wide, .8). Thick rope (the sign) gets one black line per strand that starts thick on the left and runs out on the right.
- **Which way it turns:** the lines climb from lower left to upper right on an upright rope. Look at this first, it's what people see without knowing it. Read left and right **off the paper** (the sign of its area, `lie` in `rope.ts`), never off the way the rope hangs. I had guessed it from the picture, and three of the seven ropes on the sign were wound the wrong way even after I had called it fixed.
- **How long a strand is:** on thin rope about one rope's width for cream and the same for tan. On the sign (rope 13 wide) 23.5 dots, and a line climbs about as much as the rope is wide (**new**, before that I had 29.5 and too flat). No two the same, the length sways by a tenth.
- **Where the first strand starts (new):** say it with one place, `mark: [x, y, which colour lies below]`. All the others follow from it.
- **Where a rope looks down it has gone green** (`#41705a` at .5, `weed`, **new**): at the feet and under a knot. Two dots of it are enough.
- **Ends:** at a board's edge a rope has a **round head** that looks 5 dots over it, with the outline round the head.
- **Six sides, sharp bends.** A soft tube looks like a hose.

## 5. Knots
- **On the wood:** all of them are one knot, tied once (`KNOT` in `knots.ts`, 17 places) and turned a new way at every joint with `tied(KNOT, place, turn, size, flip)`. Nobody sees that it's the same. From one side it's a ring round the end of a rail, from the other an X.
- The rail lies **in front of** the ring, not behind it. Close to the eye a second, smaller turn lies inside the first (size .66 of it).
- **Far away** only a small thin cross stays, tight on the wood (`drape`), with no black round it.
- **A knot on a flat board is a real knot (new).** Seen from the front, an overhand knot is a wreath of three turns round a dark middle. Tie it from the same rod: `a = sin q + 2 sin 2q`, `b = cos q - 2 cos 2q`, height `-sin 3q * .034`, 34 points, rope .046 thick, 31 to 37 dots across, a little narrower than high. It holds from every side and throws its own shadow. My drawn cushions looked like walnuts from the second side on.
- **A rope hugs what it holds.** Five of the eight judges named loops that stand off the post with a hole to look through. If you can see through a turn, pull it tight.

## 6. Writing on wood (`sign.ts`)
1. Write it as **strokes** (a path and a width, 6 to 9 dots), each with its own slight bend, a little wider at both ends, cut crooked.
2. Under it, the dark rim: thicker below and to the left, nearly gone in some places.
3. White that isn't white (`#f0eff1`), gray where the paint is thin, broken up by light and dark brush streaks. One stroke is nearly all gray, that's what makes it old.
4. A few scratches where the wood looks through, and two of the board's lines run on **over** the letters.

## 7. Two things about the light I had to find first
- **Flat tops that you look along are lilac**, however brown or gray their paint is. It's the cool light behind the house. Without it no shade of brown was right. It's in street's hands now: the colour is `BEHIND` in `light.ts`, how much a material takes is one number in `bounce.ts` (step boards .8, posts and rails .4, plants 0). The top of the lowest step is 157 122 134 now, hers 161 122 134.
- **Shine sits in the strips between the lines**, because every dark line is cut into the surface (`cut` in `gloss.ts`). Planks .04, poles .05, rope .02.

## 8. Putting a thing where it belongs
One picture never tells how far away something is. **Two pictures fix any straight stick, three fix a knot.** Mark the same corner in both, shoot a ray through each, take the place where they meet. Rails went from 10 dots off to 1 or 2 that way, and everything I had placed by eye had to move.
- **A board that looks bent isn't bent, its corners lie at different depths (new).** Mark the same corner in two pictures and give every corner its own depth (`deep` in `slab`, `build.ts`). Her sign's left end folds back by a tenth of a unit, and that fold was what ours lacked.
- **Two boards are two boards.** Five judges named the sign: stepped ends and an open gap, not one block with a line on it.
- **A thin strip at the edge of one picture is broad in another.** Paint it there: `through(S, view, () => ...)` in `ink.ts` (**new**).
- **To find what's wrong in a big area, blur both pictures** (about 12 dots) and look only at where ours is lighter or darker. Small marks hide a wrong tone.

For our own things there's no second picture, so do the other half of it: look at it from three sides before painting it.

## 9. What gives a computer away, and the cure
| It looks like | because | cure |
|---|---|---|
| a comb | lines evenly far apart | gap times .55 to 1.5, some lines run into one |
| a sticker | every edge equally sharp | one sure edge, the other runs out |
| plastic | one brown all round | side, top and end are three different paintings |
| a hose | rope with soft bends | six sides, sharp bends, blunt ends |
| a walnut | black lines inside a small thing | black goes round it, not into it |
| a toy | round ends, all alike | a different cut on every post |
| dead | right colour, no third thing | a light splinter, a redder rim, a cold end |

**Look at 3 times the size for place, size and tone, at 8 times for the hand, and at the official picture before you believe the viewer.** Paint only first, light second.

## 10. What isn't right yet
- Two rings at the lowest post still stand off a little, with a hole in the middle. Hers have one too, but smaller.
- The cream strand of the sign's rope is a fifth too dark in the light (ours 151 128 92, hers 181 150 109).
- Seen from above, deck and steps are still a little too pale and pink (deck 120 76 65, hers 111 58 41).
- The light lumps at the sawn ends of the steps show from above, hers hardly do.
- The scaffold under the lowest steps is made up in part. Her logs there are redder and darker, and there's one more post with a knot between the first two.
- Her nail heads have a bright upper left and a black hollow round them. Ours are flat gray.
