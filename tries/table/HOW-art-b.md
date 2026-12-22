# How I paint: roof tiles, doors, iron, bars, and the bristle brush
(art B, Monday December 21, 2026, corrected 8:30 PM. My part for docs/ART.md, art A collects it. Only the way of working is meant for the game, never her roof, her door or her marks.)

Sections 4, 5 and 7 are measured on her official pictures 9, 10, 11 and 14 now. The web viewer smears small marks and puts a gray rim on every line, so the first version of this file had both wrong.

One **dot** = one pixel of a picture 1600 wide = `S.dot` in world units. Widths are half widths, to each side of the path.

## 1. The order, on every single piece
1. **What lies under the paint** goes on first, over the whole piece: clay, bare wood, black. It gets its own light rim, middle and dark hollow. It shows later wherever the coat is gone.
2. **The coat** as one area with a border that was eaten at (`B.area`), never a rectangle and never the whole face. It stays away from joints and from one flank more than from the other.
3. **Big soft tones** inside the coat, two or three, close to each other (`B.clouds`, 50 to 90 dots long, 14 to 22 wide, along the grain).
4. **Long strokes** along the piece, few (4 to 6 on a tile), soft on both sides, strength .25 to .55.
5. **Dusk**: one deep cloud over the lower half or towards the joint.
6. **The torn end**: pale licks, dark licks, then black claws between them.
7. **Thin lines** last: a fold, a crack, a hair of light on a lip.
8. **Black joints** at the very end, always broken a little by noise.
Hold steps 2 to 7 back with a mask (`B.keep`), so nothing runs over the edge of the coat.

Judge the picture with the light off (`mode=6`) until it's right. Only then look at the lit one. Look at 3 times the size for place, size and tone, then at 7 times for the hand. What's wrong at 3 times can't be saved at 7.

## 2. Build it or paint it
Real shapes: every tile, its thick lip (.04 to .055 of a unit), the bell at its end, the pan between, the hood, the wheel, the strip along the eave with its fold, bars, straps, rings, studs. Paint only: claws, spokes, cracks, folds, clay, chips, wrinkles, every line inside a face, the black under a lip.
A roof is laid from six pieces that take any path and any width: `barrel`, `pan`, `pipe`, `trumpet`, `disc`, `pillow` (plus `ceiling` for its underside) in `tiles.ts`. The paint finds its way by itself, because every piece has the same paper: u from the upper to the lower end, v across, group 0 the back, group 1 the lip.
Every row differs: a few degrees of roll, 1 to 3 percent in width, joints up to 6 dots higher or lower.

## 3. The brush (`bristle.ts`)
| I want | I call | numbers that look like a hand |
|---|---|---|
| a long soft stroke along the grain | `B.pull(path, [.2w, w, w, .4w], colour)` | w 1.5 to 4, soft 2.5 to 4, hair 1.5 to 3, streak 60 to 90, a .25 to .55, load [.8, 1, .7] |
| a stroke that runs dry | the same with `load: [1, .2], fray: 20` | the hairs come apart by themselves |
| a lick at a torn end | `B.pull` | w 1.4 to 2.6, thin start, thick just before the end, soft .9 to 1.1, 14 to 52 long |
| a drawn ink line | `B.line(path, [.6, 1.6, 1.2, .4], INK)` | soft .7, never one width, `gap: .1` to `.3` so it breaks |
| a cloud | `B.clouds([tones])` or `B.patch(…, {soft: 12+})` | `size` along, `across` over the grain |
| paint that is left on a board | `m = B.area(outline, {bite, len, soft})`, then `B.tint(colour, m)` | tile bite 1.8, len 26, soft 7. Old boards bite .7, len 7, soft .9 |
| a worn pale border | `B.rim(m, colour, {w: 1.4 to 3.4, gap: .3 to .55})` | two or three thin ones on top of each other, each broken elsewhere |
| something exactly there | `B.at`, `B.lineAt`, `B.patchAt` | the same, but the path is in picture pixels, laid on through the camera |
`B.tint(colour, i => 0..1)` with `B.noise(along, across)` does everything that isn't a stroke.

**What looks like a computer, and what cures it.** Even spacing: place marks at `(k + random) / n`. One length: pick from 14, 22, 34, 52. One width: give a list of widths. Crisp on both sides: soft on one side, or a pale line right beside the dark one. A dashed line along an edge: let the edge sink into the dark in a few places instead. Waves from a sine: noise with two sizes. Too much: take half away, then look again. All my mistakes on this house were too many marks or too even ones, never too few.

## 4. Old glaze on clay (the roof, `glaze()` in `roof.ts`)
Think of three quiet zones on every tile: bare clay on top, a **calm** flat red in the middle, all the drama in the lowest third.
- **Clay**: olive brown, not orange (`#a9703c`, dark beside the red `#83431c`), a darker brown patch right next to the coat. It takes 15 to 35 percent of a tile: an arch above the red, plus one flank more than the other. Its border to the red is fairly hard, 4 dots, only on a big smooth roof 8. Dull (`.55`), or the lamp turns it yellow.
- **Coat**: round shoulder 8 to 30 dots below the joint, two tones close together, one soft wet light on every third tile, no more. No **broad** pale streaks on the calm part, that was our biggest tell from above. What belongs there is hair: 13 to 15 streaks a tile, .4 to 1.3 dots thin, 10 to 60 dots long, rising from between the teeth and thinnest at the top, six in ten a lighter red, three dark, one nearly white (`wet()`).
- **Claws**: a low, spiky band of black triangles, 6 to 9 dots apart and about 14 deep, a third of that black everywhere, three sizes laid over each other so it never looks like a saw. At the eave, where you see the tile flat, 27 deep and 9 apart. The black is a **warm dark gray** when it's lit (`#1c1714` in the paint), never the pure black of the outline.
- **Licks**: crisp pale and dark red strokes run up from between the claws, only in that lowest third, thin at the top and thick at the claw.
- **Lip under a broad tile**: a dark red strip .05 to .08 of a unit high with streaks running along the edge, then black. Round tiles get only a pale hair there.
- **Wet shoulder**: a broken, soft lilac red streak on the flank that looks to the **back** of the house, only on the lower two thirds. White dashes in a row look fake, we tried.
- **First tiles under the metal**: mostly clay with a red patch, and a dark wine band where they go in under it.
- **Few flat sides**: a round tile has 8 or 9 over its visible half, a round head 7. Then the outline gets real corners like hers. Smooth curves give it away at once.
- **Fold**: rare. One tile in three gets one short sharp line, light on one side, dark on the other.
- **Upper rim**: a thin lilac gray line on the lower courses, soft and only on part of the width.
- **Courses**: every course is one step darker and calmer on the way down (about 100, 74, 61 percent of the first red), broad tiles are pinker than round ones.
- **Every tile's end has to lie clearly above the next one.** Ours sank in by 3 hundredths, and with them went the claws, the dark strip and the line.
- **Underside**: its own flat boards, brighter towards the eave, long soft strokes, one edge with clay, thin black licks at the lower end.

## 5. Wheels, round heads, strips
- **Wheel**: 16 spokes, dark **brown**, not black (`#2a0b0b`), thin (.5 to .74), a softer pale one beside each, every spoke turned by up to a seventh of a gap, one in ten too short. Broken pale ring inside the rim. Hub: a thin brown ring with a red eye that is **not** in its middle, no bright dot, or it looks like a pearl. The red is brick (`#981c23`), not pink. The wheel sits far enough forward that the hood throws no shadow on it.
- **Round head** (stud, bolt, `head()`): black rim, one middle tone, one soft light spot up on one side, a thin pale crescent low on the other. Big worn bolts are brown, not gray.
- **Strip along the eave**: the shape does most of it. The front leans back 25 degrees, a thin fold a third from the top waves up and down by .014, and the side that turns under is **rounded** (50, 56, 62, 68 degrees), so it stays bright instead of going black. The tile above runs right to its edge with claws on it, there's no black ledge in between. Its ends show, with the outline round them. Paint: soft upright bands, thin bent wrinkles every .1 of a unit, one to three tiny glints, two to four white sparks in the black edge on top, one line where it turns under, brown on the underside only near the wheels.

## 6. Door, iron, bars (`door.ts`)
- **Old boards**: start with black. The red that is left is an outline with fingers at both ends and gaps you see through (area). Inside: dark red strokes from both ends towards the middle, 1.5 to 3.5 wide, few pink ones, then the pale broken border.
- **Flat iron**: middle gray with brown in it, one lighter and one darker cloud, one long pinkish light along **one** side, a few dark ones on the other, two black lines that follow the borders without ever being parallel to them. No scratches.
- **Bars of a window**: the front is one lighter soft stroke beside one dark soft stroke, blended over a third of the width. The deep sides go to near black toward the back (.4 of a unit is enough). Black only in the corners where bars cross. Cut edges light up in some places and vanish in others.
- **Boards behind a window**: light only in the middle, darker to the top and the sides. That makes the depth.

## 7. The black line
- Outside: the black hull. **Pure black** (she has 1 to 4 of 255 all the way round, no gray rim), 5 to 5.5 pixels thick in a close picture 1600 wide, 3.5 in the one from above. Even, not thicker below. Measure it across the line, not along a row of pixels.
- Two blacks, always: the outline is black, painted black is warm dark gray in the light. Side by side they make the line look drawn and the paint look painted.
- The hull is pushed out by 1.1 times the piece's `ink`, the shape itself grows by .28 of it. Things that must touch have to allow for that.
- Thinner where the piece runs in under another one (`inkAt`). A hull that stands out beside a rod seen from the front gives a hard black wall, so let it get thinner towards the lower half of the rod.
- An open shell gets **no** line under its lip. Paint that one.
- Box corners: use the angle to the eye without its sign, or the line glows gray there.

## 8. Light
The paint carries nearly all of it. The lamp adds warm and cool, one crisp shadow and the glints. Dark painted lines are cut into the surface a little (`gloss.ts`: .03 for glaze, .04 for strips, .11 for logs), so every line gets a thin light just below it. More than that and it looks like plastic.

## 9. Finding a place on a shape
Point at the same spot in two pictures taken from different sides, cross both rays, and you have it to about one pixel. Three such points give a tile its path. Then turn the colour off and lay one picture over the other in red and green: what's gray sits right.

## 10. Speed
220 dots a unit, a sheet takes 20 to 90 ms, the whole roof (278 sheets) 7 seconds. One change, one look, always beside the picture you aim for.
