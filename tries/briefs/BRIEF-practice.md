# The practice copy: picture 10, one to one

Mo's words are in `docs/ASKS.md` (last message, 4:55 PM). Read them again before you say anything is done. In short: **if we take this style, we master it first.** Rebuild the front of the teapot house exactly as picture 10 shows it, all painted by us, put it next to hers from the same angle, find every little difference, fix it, again and again, until agents who have never seen either can't tell which one is hers. The test that gets closer wins and its way of working becomes the way the whole game is made.

**Hers:** `docs/pictures/teapot-10-close-up-door-and-spout.webp`, 1600 x 1280. PNG copies are in `~/Developer/unlit/.cache/teapot/`, close-ups in `~/Developer/unlit/.cache/practice/hers-*.png`.
Picture 18 is the same model bare, from a higher and farther camera. 17 bare from the left. 11 and 9 painted, from two other sides. 7 the painted planks, 6 the painted tiles, 3 and 4 the thick outline, 8 her lights. The write-up is summed up in `docs/ART.md`.

## The rules
- **Every mark is ours.** Looking, measuring, reading a colour or a position off her picture with your eyes or with the ruler is how every student copies a master, and that's fine. Never load her picture (or any part of it) in the program that paints or models, never auto-trace, vectorise, filter, sample or project it. Your page has to look the same with `docs/pictures/` missing.
- **It stays here.** Everything lives in `practice/` in your copy. Git ignores that folder. Nothing from it goes into the game, a commit or the internet: no house, no sign, no part of its shapes. What goes into the game later is HOW it's made: the brushes, the recipes, the lights, the outline.
- **It has to be a real picture from our engine**: WebGL in the browser, a page at `/practice/index.html` in your copy, camera free to move a little, so what you learn works in the game. A Blender render doesn't count.
- **General recipes, special marks.** Write wood, chipped paint, plaster, stone, metal, roof tile, rope and leaves as functions that work on any piece of any size with a seed. The exact crack in the exact place is an argument you pass in. If a trick only works on this one picture, it doesn't help us.

## Two different ways, so we learn something
- **Art A: all in code.** Shapes from code (Pen or your own), a brush program in TypeScript that paints the sheets, everything lit and outlined live. The painting may run ahead of time in Chromium and be saved as our own WebP, so it can take minutes and use anything a browser can do.
- **Art B: the artist's own way.** Blender 5.2.2 is already on this Mac: `/Applications/Blender.app/Contents/MacOS/Blender --background --python your.py`. Model there by script (bevels, crooked planks, low-poly corners like hers), bake dark corners and edges, paint the sheets with your own brush program (numpy, scipy, cv2 are here) and bring it into the page as one small file. Then live light and outline in WebGL.
Either of you may change the way when it stops getting closer. Say so in TEAM.md.

## In this order
1. **Camera and bare shapes.** Horizon close to the top of the red rim (y about 760 to 775 of 1280), camera a little below the middle of the house, looking slightly up, strong perspective. Fit it, don't guess it: write down 30 or more points you can name (tile rounds, plank corners, bolts, rim ends, bowl rims, spout corners) and let a least-squares fit find the camera and the sizes. Finish when the thick outlines in `lines.png` are mostly black (both), within 4 px, everywhere. Her shapes are LOW POLY: corners show on the arch, the spout, the tiles, the bolts have 8 sides. Copy that, a perfectly round arch is wrong.
2. **Light on grey shapes.** Warm key from the front left and above, soft fill, cool light from behind that puts a lilac-white edge on the tops of the arch, the rim and the lid. Real cast shadows: the sign on the wall and down to the arch, the rim on the tub (crisp lower edge, greenish), the roof on the green posts, the plants on the metal, the lattice on the boards behind it.
3. **The outline.** Black, about 6 px at 1600 wide on every silhouette and between objects, made by a pushed-out copy, so it has corners. It gets thicker close to the camera. None on grass and leaves (bamboo has a thinner one).
4. **Flat colours in the right place**, from the table below. Run the ruler.
5. **Materials, one at a time, close up** (ruler areas), at least three passes each. Biggest first: chipped green paint, red beam, wall and stones, metal, sign wood, roof, stairs and rope, door, lattice, steps, pots and bamboo, grass.
6. **Whole picture, ruler, worst squares first**, again and again.

## The ruler
`python3 ~/Developer/unlit-try/ruler/beside.py <yours.png> <folder> [area ...]` writes hers and yours side by side, every area close up at the same zoom, a line overlay and a list of the squares that differ most, in words. For scale: a blurred copy of hers gives 2.8, hers moved by 6 px 5.9, her own picture 11 (same artist, other angle) 32, a flat blue page 65. The number only tells you where to look. The eye decides, and in the end the eyes of somebody new.

## What I saw at 3.4 times zoom
- **Chipped paint (green arch, green posts).** Under it is black, not wood. On top sits a paint shape with torn ends: at the ends it breaks into long fingers along the grain, at the sides it's only nibbled. The paint has a thin, very light mint line right along its own border, 1 to 2 px, not everywhere. Inside: three or four greens in long broad strokes along the grain, sides soft, ends crisp. Between paint and black, here and there, short flat strokes of pure orange with round ends, 3 to 5 px wide. Black cracks run in from the ends or from a bolt, thick at the start, ending in a point, with a mint line along one side. A few tiny specks.
- **Red beam.** Flat strong red, long wavy strokes in pink and a darker red along the grain, orange broken stripes along the top and bottom edge, black dry strokes running in from both ends, a little transparent green mixed into the first few centimetres.
- **Red door.** Dark brown-black boards, the red is what is left: flat shapes with torn ends, a slightly lighter red line around them, a second darker red inside near the ends.
- **Sign wood.** Terracotta with watery patches (soft on one side, a crisp edge on the other), a lighter chamfer along the top, thin black lines that wander along the grain, cracks at the plank ends drawn as two lines meeting in a point with one side filled cream-orange, a thin line that follows the plank's edge a little inside it with round corners, a touch of green light along the bottom edge. The writing is paint: off-white strokes with square ends and a thin dark line, dirty grey where it runs under the ropes.
- **Plaster (wall, tub).** Soft cloudy patches of three warm yellows, orange-brown towards edges and under things, almost no marks. Four or five bricks half drawn with one broken thin line and a slightly different patch inside.
- **Cream stones.** Chunky blocks with cut corners, lighter plane edges with small chips, burnt orange in the corners, the drawn line goes all the way round, thick and thin.
- **Metal.** Painted lilac-grey, with flat orange-brown rust whose border is wavy and has a thin in-between tone. The shine is real light: white, crisp, long soft-box shapes that follow the bend, plus a light line close to the edge. The rust doesn't shine.
- **Bolts.** Eight-sided, three or four facets of brown, a dark line below left, a short drawn arc beside them.
- **Rope.** Two colours in stripes, olive-tan and brown, a black slanted line between them that is thick in the middle and pointed at both ends. The knot is a lump of three or four loops.
- **Roof tiles.** Glossy red with brown-orange worn bands at the joints, long thin dark streaks across the flat front ones, the round ends have a wheel with about 16 thin spokes, light on one side of each.
- **Steps.** Grey-brown, darker grey patches, drawn cracks that fork, lilac-white light on the top edges, moss green low down.
- **Plants.** Bamboo: dark green, one long light stripe on each piece, black outline, joints. Grass: near-black at the root, two greens, yellow-green tips and one lit edge, no outline.

## Her colours, measured (biggest share first)
| where | colours |
|---|---|
| background | #435a67 everywhere, completely flat |
| green arch, lit | #0fc4ac #198c7b #56f2e4 #4fdac8, black under it #221914 |
| green post on the tub | #1fd8bd #28947d, orange #ea8f44 to #ff6a10 |
| red beam | #fc2b2d #fb393a #f84f49 #f1665e |
| red door | #ad312c #9c4039 #562720, black #0d0c09 |
| roof tiles, front / top | #b02627 #88201d #531917 / #ee302f #af422c #662a21 #e26a74 |
| wall, lit / near the edge | #fedf8b #fcc473 / #fed484 #fdab5b #ef8940 |
| cream stones | #fdb968 #fcd082 #f0a053 #aa723f |
| tub plaster | #fbc176 #f8b66a #eebb72 #e6a057 |
| spout | #8e7266 #6b5248 #1c1814, shine #f2e5db to white, rust #bd6825 #bf7d57 |
| lid knob | #543a33 #885f4f #662620 |
| sign | #c47c51 #875335 #55321f, letters #decfb5 to #fffef5 |
| bowls | #916c27 #ba8747 #af5f2d |
| steps | #5f5445 #857462 #2b221a #606460, moss #506f34 |
| stairs | #584024 #967782 #39271c #a76e44 |
| fence left | #9b865d #845937 #c16536, rail #7b7452 #919871 |
| grass | #0c0f07 #2a3517 #4e641f #7aa131 |
| bamboo | #090b06 #2e401e #53813b |
Painted lines are about 2 px, silhouettes 6, the thickest places 10. 13% of the whole picture is nearly black.

## What somebody new notices first in a copy
Everything a bit too even: spacing, line width, the same scratch twice, noise where a stroke should be, soft blur where hers is crisp, round where hers has corners, no shadow under things, too clean ends, greys without any colour in them, missing the odd little marks that have no reason.

## When to report
After step 4, and then after every full round, send me (`main`, with SendMessage) one line with the path of your picture and what is still wrong, and go on without waiting. Keep pictures of every round as `practice/rounds/01.png`, `02.png`, … so we can see whether it gets closer. When you think a stranger couldn't tell, say so: I run the test with people who weren't here. Afterwards you write down exactly how you did it, step by step with numbers, so everybody else can do the same.
