# How the art is made

This is the one guide for how UNLIT looks: people, buildings, streets, menus, the code screen, all six islands, as if one person drew them. Section 1 is about the whole screen and wins over everything else in here. Section 2 is the page to start with. Sections 3 to 10 say how one thing is shaped, painted, inked and lit.

We learned it from two artists Mo loves (section 11). We never copy the house, its red-roof-and-turquoise-door look, or any picture of theirs, and none of their pictures goes into the game. The pictures are in `docs/pictures` (open the `.webp` files with the Read tool, or make a PNG first).

## 1. The whole screen comes first (Mo, December 21, 5:38 PM)
Four fresh agents looked at our screens and all four said it: paint won't fix a screen that doesn't work in gray. So every screen is built in gray, checked in gray, and only then painted. Their words and pictures are in `docs/pictures/look-check/what-they-said.md`. Our best picture is the opening at 28 seconds: a dark town and one lantern. Every other screen has to work the same way. This section wins over anything else in this file, over `FRONTS.md`, `DESIGN.md` and every brief.

**Who leads.** One thing on every screen, and this is the order:
| Screen | 1st | 2nd | 3rd | quiet |
|---|---|---|---|---|
| Running, anywhere | our character and the lantern | where you can stand next | whoever has something to say | everything else |
| Writing code | the code | the answer on the building | the flame, small and calm | order, lanterns, people, town |
| Talking | the face that talks | what they hold or point at | our character | the street |
| A beacon being lit | the beacon | the wave of light going through the town | the crowd | code, words |
| Menus, map, title | the one thing you do next | where you are | | the rest |

**How bright, on a scale from 0 (black) to 100 (white).** The moon keeps its 90 and isn't part of this.
| What | Lit town | Town without light |
|---|---|---|
| Our lantern: the flame, then three painted steps outwards | 100, 85, 62, 42 | the same |
| Every other lamp: a small middle, then two steps | 82, 55, 38 | out |
| Between the lamps: ground, walls, awnings | 14 to 26, in the town's own colours | 6 to 16, blue |
| The edge you can stand on, everywhere, all the time | 60 or more, one clean line | pale and dashed when it won't hold you |
| Houses behind | 18 to 30, all close together, few windows, none over 45 | 10 to 18 |
| Far hills and towers | 24 to 32, no lines inside | 14 to 20 |
| Right in front of the camera | under 8, only at the edges of the picture, never over the path | the same |

**The lit town is a night market, not a day.** It's busy because of many small lamps, people cut out dark against glowing stalls, steam, flags, reflections in the wet stone and things that move. Stalls glow from the inside like lanterns, their roofs are dark. There's real dark between them. That's what makes it hurt when the moths take it.

**Light looks like light.** A nearly white middle. Then two or three painted steps, each a bit darker and redder, out into the night, and the edges of the steps look brushed. Faces, walls and goods close to a lamp get a warm edge on the side that looks at it, and dark on the side that doesn't. No flat discs, no sticks around a lamp, no soft photographic glow. Only the light that holds you has a hard, clean end.

**Our character is found in one second, in every frame of every run.** Nothing is ever between them and the camera, no person, crate, post or leaf. The strip they run on belongs to them, everybody else stands behind it. What's behind their head is calm and dark. Nobody else wears their red. They're at least 9 percent of the picture tall in the street, 18 percent when people talk.

**Three layers you can tell apart with your eyes half closed.** Front: strong contrast, thick lines, full colour. Behind: half the contrast, thin lines in a colour close to what they're on, bluer. Far: flat shapes, no lines.

**Nothing floats, nothing is cut off, nothing is covered.** Every rope is tied at both ends to something you can see, every lamp hangs from a hook or stands on something, every sign has posts or bolts. The build checks it (`tools/world/`) and stops. No bracket, cloth, lamp or person covers a letter.

**The quick check.** Shrink a real screenshot to 160 pixels, blur it a little, turn it gray. Without the moon, what should lead is the first thing you see. Do it every half second of a run, not on one good frame.

**When a place is done.** Somebody who didn't make it walks through all of it and looks for anything floating, cut off or covered. Then fresh agents look at it next to pictures of the best looking games there are. If ours doesn't hold up, it isn't done.

## 2. Start here

**What it is.**
1. Big plain shapes, a little crooked, thick enough to hold in your hand.
2. Paint that is calm nearly everywhere. The drama sits at ends, edges and joints, and only there.
3. Black in three ways: a line around the thing, thin lines painted on it, and the dark in its gaps.
4. One warm lamp. It adds warmth, one shadow and a few glints. **With the light off the thing already looks finished.**
5. Every mark was made once, by hand. No two have the same length, the same width or the same distance to the next one.

**A dot** is one pixel of a picture 1600 wide. All sizes of marks are in dots, because what counts is how big a mark is on the screen, not in the world. In our game:

| camera | what fits in it | 1 dot is | paint this for it |
|---|---|---|---|
| street, running past | 14 m high | 1.5 cm | torn ends, big tones, worn strips, gaps between boards |
| writing, one floor | 6.6 m high | 0.75 cm | hairs, cracks, pale lines, nail heads |

**The order of work for one building.**
| | do this | go on when |
|---|---|---|
| 1 | the whole screen in gray (section 1) | what should lead is the first thing you see, at 160 pixels |
| 2 | the shapes, still gray (section 3) | the outline alone, filled black, says what it is. Nothing is straight, nothing floats |
| 3 | one plain colour for each material, light off (section 4) | three or four colours carry it, and it looks good this flat |
| 4 | the paint, light off, in seven coats (below, section 5) | it could hang on a wall like this |
| 5 | the black line round it (section 6) | thick on big round things, thin on what lies on others, gone where a piece runs in |
| 6 | the light on (section 7) | nothing in the paint had to be made stronger for it |
| 7 | plants, moss, rope ends, one heap of clutter | they sit at feet, corners and joints. The big faces stay empty |
| 8 | take a third of the marks away again | you don't miss them |

**The seven coats.** Every piece of every material gets them in this order. Leave one out if a material doesn't have it, never swap them.
1. **What lies under.** Black, bare wood or clay, over the whole piece.
2. **The coat.** One calm colour, no more than 4 percent lighter or darker anywhere. Its border is cut by hand and stays away from the edge: 5 to 7 dots along the long sides, 4 to 22 dots at the ends, in 3 to 5 uneven teeth.
3. **Two to five big soft tones** inside the coat. They follow the edges and the foot, never the middle.
4. **Hairs.** Long lines along the grain that you can only just see.
5. **Worn strips.** Short, on the torn border itself. The width goes from 2 to 6 dots and back within 10 to 20 dots, then the strip is gone.
6. **Pale lines**, 1.5 to 5 dots, right beside black or worn places.
7. **Black last.** Cracks that come in from the ends, thick at the edge and gone in the middle.

**How you check yourself.** Put yours next to her official pictures (`docs/pictures/teapot-9…`, `teapot-10…`, `teapot-11…` and `teapot-14….webp`), same size on the screen, and look four times:
- **Whole, 160 pixels wide, gray.** Is it one clear shape with one place that leads?
- **Whole, in colour, light off.** Does it hold together with few colours? Is most of it calm?
- **3 times bigger.** Is every mark in the right place, the right size, the right strength? What's wrong here can't be saved later.
- **7 times bigger.** Does every line change its width? Is there a third colour between black and paint? Are any two neighbours alike?

**Where a stranger looks first**, so look there before anybody else does:
- Two boards are two boards, with stepped ends and a real gap between them. Never one block with a line painted on it.
- A rope hugs its post. No loop stands off so that you look through a hole.
- What sits behind something sits centred behind it, like the plate behind a door knob.
- Undersides get their layers too: shadow tone, grain, edge. A flat plane there is the first thing that shows.
- End faces of steps, stones and boards carry the light edge and the cracks on round the corner.
- Grain on a post is long and clear. A soft change from light to dark is no grain.

Then lit, half lit and dark, from the street and from the writing camera. Then somebody who didn't make it looks. A builder's own look is never proof.

## 3. Shapes
**Build what you could feel with your hand, paint the rest.** Built: boards, their broken edges, posts, stones, tiles with a thick lip, bolts, straps, ropes, rings, sills. Painted: grain, cracks, chips, bricks, wrinkles, folds, writing, dirt, every line inside a face. A joint between two boards is built, not painted: two pieces, one a little longer, one a little further out, and you can see into the gap.

**One clear mistake for each piece, and a small wander on top.** The clear one is a belly, a lean or a taper that you see from far away. The wander is ten times smaller and you only see it close up. Never a straight box, never one that is crooked everywhere.

| | how much |
|---|---|
| **Bulge** | about 3 percent of the height for a belly. At 10 it's a cartoon barrel, at 0 it comes from a shop. A wall does the opposite: nearly straight, then 8 percent narrower in its top fifth. A round frame is widest a little under its middle, and more to one side |
| **Tilt** | things on one wall are never parallel, 2 to 4 degrees apart is enough. One thing leans a lot (17 degrees), and only one. Upright posts 0 to 2 degrees off. Boards of a stair or a deck turn 0 to 28 degrees from one to the next and roll 2 to 7 |
| **Taper** | a board is 0 to 16 percent wider at one end, one in thirteen up to 40. A post is a quarter thinner at the top. A strut has a thin waist and a heavy foot |
| **Steps and rows** | never two of the same height or width: .41, .38, .35, .25, .31, .59 is a good stair. Slats, tiles, planks: 1 to 3 percent in width, a few degrees of roll, joints up to 6 dots higher or lower |
| **Rounding** | big beams: one slanted cut of 2 to 5 cm along each edge. Boards: the upper edge rounded by a third of their thickness, corners cut, a few dents. Stones: corners cut by a fifth, edges by a tenth, like loaves |
| **Sides** | round things show them: rods and bolts have 7 or 8, a wheel 16, a big drum 28 |
| **Standing out** | thin things lie nearly flat on the wall. One or two things stand out a lot |

**Ends.** Every end is different and every end goes somewhere. A bar runs into its frame, a peg into its strut, a lid lies on its pot. Poles get thinner over their last hand's width, down to 58 percent, then a flat cut. Posts have a cut tip, off centre, each one another shape. Beams stick out past the post they lie on, never twice the same length. Nothing bright shines through a gap: paint the hidden side of a hole dark.

**Few good pieces, used over and over**, turned, scaled and mirrored: one plank, one knot, one leaf plant, eight blades of grass, six kinds of tile. Nobody sees that they are the same.

**In the game** (PAINT.md, 3): edges broken by 2 to 5 cm, one real piece for every plank and stone, paper in metres.

## 4. Colours
**Three or four for a whole building**, plus one small thing in a colour nobody else has. The coat of the biggest part, the wood, the wall, the metal. People in front of it wear the same colours.

**One paint is a family of seven.** Take the coat and work the others out from it:
| | from the coat | turquoise as an example | red as an example |
|---|---|---|---|
| coat | | `#00b9b9` | `#f0202a` |
| calm changes in it | 4 percent up and down | `#00c6c2` `#07b6b5` | |
| dark tone | 70 percent as bright | `#138380` | `#b80d10` |
| deep tone, in corners and at the foot | half as bright | `#0e6664` | `#a60013` |
| pale line | brighter, two thirds of the strength of colour | `#4fdbe2` | `#ef7076` |
| worn | what lies under it, always warmer: orange, bare wood, rust | `#e4601c`, at its thin end `#8a3512` | `#d1550a` |
| torn wood and gaps | gray brown, never pure black | `#2a2520` | `#2a2520` |

Dark tones are the coat's own colour, darker. Never mix black or gray into them. A pale line is never white.

**Plain paint that works for the other materials.**
| | coat | light | dark | last lines |
|---|---|---|---|---|
| wood, lying | `#6e3b20` | `#8f4720` `#99501f` | `#57301b` `#4e2b18` | `#1f0b04` |
| wood, standing | `#86421f` | `#9c4e28` `#a5552c` | `#6d351a` | `#2c0f05` |
| wood, fresh cut | `#c87e45` | `#dda06a` | `#a55c2c` | `#30130a` |
| plank, its side | `#784b23` | `#94602f` | `#4f2d13`, olive `#5f5a30` | `#080301` |
| plaster | `#d4a56e` | `#dcb480` | `#c78a50`, stains `#be7d44` `#ae632f` | `#3a2826` |
| cut stone | `#574c4a` | edge `#756a67`, chips `#857974` | `#504745` | `#241614`, thin ones `#3a2826` |
| rock | `#6b6b6b` | none | `#5c5c5d` | `#0d0c0b` |
| fired clay, bare | `#a9703c` | `#b2975e` | `#83431c` | `#1c1714` |
| flat iron | `#5c5a5a` | `#8c7a77`, one side only | `#4c4b4c` | near black |
| round metal | `#4d4342` | `#a69999`, rims `#c6b1b2` | `#322c2b`, rust `#8a5431` | near black |
| rope | cream `#706a56`, tan `#5e4630` | | | `#23140b` |

Only rock is a real gray. Every other gray leans to brown, olive or lilac.

**Paint darker and calmer than you want it.** The lamp makes everything it reaches lighter and warmer:
| paint | faces us, in the light | turned away | in shadow, left side |
|---|---|---|---|
| turquoise `#00b9b9` | `#00dfc9` | `#00ad9e` | `#005856` |
| plaster `#d4a56e` | `#ffc778` | `#d29b5d` | `#754d30` |
| wood `#6e3b20` | `#8c4924` | `#6d371a` | `#3a1709` |
| rock `#6c6c6c` | `#8a8376` | `#6b655b` | `#39302f` |

So a paint that already glows turns into plastic, and a white has nowhere to go. In our town it's the same near a lamp, one ring further out a thing looks about as you painted it, and asleep it's blue with hardly any colour of its own.

## 5. The brush, material by material
For each one: what the eye sees, the marks in their order, the line for the game, and where the hand-made version is. "By hand" means our own brushes, in `~/Developer/unlit-try/art-a/house/src` (`paint.ts, brush.ts, bristle.ts, coat.ts, grain.ts, ink.ts, smoke.ts`). Those files hold only ways of painting, nothing of the house. "Game" means the words of the renderer, `~/Developer/unlit-try/engine/docs/PAINT.md`, called PAINT.md below.

### Bare wood, round: poles, posts, branches
A warm brown with many short soft streaks, a bundle of long dark lines that run into each other and part again, both ends warmer.
1. Calm brown.
2. Short soft streaks, 1.6 to 4.4 dots wide, half strength. Half of them orange or red, half gray brown. With only this on it, it has to look like wood already.
3. A warm glaze over the last 30 dots at both ends (`#a2502a`), its border pushed about. Only the last 9 dots are pale (`#b5643a`).
4. **Five to eight long lines, however thick the pole is**, 1 to 2 dots wide. They wave, two run into one, stay together, part again. They stop before the tip.
5. A post gets a light cut on top (`#c87e45`) with a sharp border where the knife came out, under it a calm warm place without lines, then two or three cracks from the crown down.
6. A lying pole is a little paler along its upper third.

Game: `'bare wood': ['wood post', { wear: .3, lines: .6 }]`. By hand: `rail(S)`, `post(S, { cap, cracks })` in `wood.ts`.

### Planks
A plank is three different paintings. Painted the same all round it looks like a box.
- **The side** is quiet: tan brown, wide soft streaks (5 to 14 dots), warmer at one end, olive at the other. No grain. Along the upper edge a ragged black wedge that starts as nothing and ends 4 to 6 dots thick. Along the lower edge the same, thin and broken.
- **The top**: broad soft streaks do the work, bright orange along the middle (`#a24b1c`), dark red brown (`#4f2310`), cold gray lilac towards both ends (`#76605f`, half strength). Then few lines, about one for every 9 dots of width, never evenly: **three to five on a normal board, one to three metres long, thin at both ends, calm between them.** Then two to four real splits that come in from the ends, 3 to 6 dots wide there.
- **The sawn end**: black, then a row of warm lumps (`#c97f3d`, light corner, dark foot) with 2 or 3 dots of black between them. The first one is small and bitten, the second wide and torn across.

Game: `['wood plank', { lines: .6 }]`, `end` for the sawn ends. By hand: `board(S)` in `wood.ts`.

### Painted wood, old
The most important one. Calm paint with torn ends, a thin warm strip where it broke off, and black that comes in from the ends.
1. Black under everything.
2. The coat, border cut by hand: 5 to 7 dots away from the long sides, at the ends 4 to 22, in 3 to 5 teeth of different width. The gaps between teeth follow the grain and some run 10 to 40 dots into the paint.
3. Calm clouds in it, 70 dots long and 9 across, 4 percent up and down.
4. One dark tone along the long side that looks away from the light, 9 to 20 dots wide and soft. One deep tone over the lower end. A lighter one in the upper half, hardly to be seen.
5. **The worn strip lies on the torn border itself**: outside it black, inside it pale paint. 8 to 60 dots long, 2 to 6 wide, on a quarter to a third of the border, most at ends, corners and round nails. Its thin end turns dark brown. No glow round it.
6. Pale lines just inside the border, 1.5 to 5 wide, 20 to 120 long, on about half of it, one side more than the other.
7. Two to four cracks from each end, 6 to 9 dots thick at the edge and half a dot in the middle. One in three has a pale line beside it.
8. Where the paint is gone at an end you see dark gray brown wood (`#2a2520`), one jagged black line 2 to 3.4 dots wide in it, and a pale hair just above that line.
9. Three to six short ticks of the dark tone somewhere in the calm part. That's all that happens there.

Game: `'painted plank': ['sea board', { wear: 1 }]`. By hand: `board(S, border, { main, calm })` in `green.ts`, `chip(S, { … })` in `recipes.ts`.

### Lacquer: smooth, shiny paint
Railings, rims, a boat, a letter box. Hardly any chips, long soft changes along the whole length.
1. The strong colour, calm. On a board of 1000 dots about 80 long hairs, 1 to 3 wide, that you only just see.
2. A dusty lighter tone over the worn end, 70 dots long and soft. The foot towards that end gets the deep tone.
3. Upper edge: a dark band under it, then a pale band, both changing their width slowly.
4. Two or three worn strips that melt into the coat at both ends.
5. Black cracks from the ends, thick there, gone in the middle.
6. The narrow side that looks up is the same colour with dust on it, paler and grayer.

Game: `['coral skin', { wear: .4, lines: .5 }]`. By hand: `lacquer(S, lo, hi, …)` in `red.ts`.

### Plaster, with half-drawn bricks
The quietest thing in the picture. Two or three very close tones, and dirt along everything that touches it.
1. One warm colour.
2. Two or three clouds of close tones for each open field, 100 dots and more, soft.
3. **Brown along everything it touches**: under a sill, beside a post, at the foot, round a stone. Wide and soft, 30 to 90 dots, strongest right at the edge. A stripe looks like tape, it has to be a zone.
4. Under a ledge: a thin dark line 1.7 dots, then 2 or 3 dots of plaster, then a second thin line. That's a painted shadow edge, and it does more than any crack.
5. Bricks: four or five in one place, near a corner. A warm cloud without a border, the ends of a thin broken brown line at two or three of its sides, one pale line beside it. Never a whole outline.
6. One or two cracks for the whole wall. They start at a stone or a corner and end in nothing.

Game: `'plaster'` and one `m.mark('flake', …)` where bricks show. By hand: `plaster(S, seed)`, `brick(m, …)` in `stone.ts`.

### Cut stone: steps, blocks, kerb
Dark olive gray with one light edge that somebody hit with a chisel.
1. Dark gray brown, two close tones in it.
2. **The light edge**: a paler lilac gray band 4 to 9 dots high along the top of the front, bent down at the corners. Above it a thin dark line (1 dot), below it a thicker one (2 dots), both broken.
3. Two or three cracks per stone, V shaped, each with a pale chip beside it.
4. Lines on stone have a brown breath round them: the same line again, twice as wide, a third as strong, brown.
5. The top is flatter and warmer than the front, nearly without marks.
6. Moss: a wet green tint, not a new colour. At the foot, up along corners and joints, never on the front edge of a step, never in the middle of a clean face.

Game: `'stone stone'`, `m.foot('moss', …)`. By hand: `hewn(S, …)` in `steps.ts`.

### Rock
Few big flat faces, one gray, a net of black cracks, and that's it.
1. One gray, a few soft upright smudges one step darker, no light edges.
2. A net of cracks: one nest of nine small cells on the side that looks at us, fifteen big cells round it. A third of the lines is missing. 1 to 4 dots, thickest where three meet.
3. A third to a half of every rock is in the ground. Two or three together, one tall and leaning, one low in front of it.

By hand: `rocks.ts`.

### Roof tiles
Three quiet zones on every tile: bare clay on top, calm colour in the middle, all the drama in the lowest third.
1. Clay under everything, olive brown, dull. It shows on 15 to 35 percent of a tile: an arch at the top and one flank.
2. The glaze, two tones close together. It starts 8 to 30 dots below the joint with a round shoulder.
3. In the lowest third: pale and dark licks run up between **black claws**, 6 to 9 dots apart and about 14 deep, three sizes over each other so that it never looks like a saw.
4. The lip: a dark red strip, then black.
5. One tile in three gets one short sharp fold. No other lines.
6. Every row is one step darker and calmer than the one above it.

Game: `m.tiles(…)` with `'brick tile'`. By hand: `tiles.ts` for the shapes, `glaze(S, …)` in `roof.ts`.

### Metal
- **Flat iron** (straps, hinges): middle gray with brown in it, one lighter and one darker cloud, one long pale light along **one** side, two black lines that follow the borders and are never parallel to them. No scratches.
- **Round metal** (pipes, knobs, a kettle): one ramp from nearly black to pale lilac, broken up into big soft smoky patches, 40 to 120 dots. The dark patches are where the lamp's streak will show, so never paint the streak. Rust seeps from joints downwards. Along every rim a pale worn line and a black one right beside it. Brass is the same with `#4a2a0c`, `#b57d26` and `#ffdf80`, and green brown `#5c5a2a` in the grooves.
- **Bolts and nails**: a black hollow round the head, one middle tone, one soft light spot at the upper left, a thin pale crescent low on the other side. Rust under one of three, always hanging down.

Game: `['iron metal', { wear: .5 }]`, `under: ['rust', .4]`. By hand: `iron(…)`, `head(…)` in `door.ts`, `smoke(…)`, `worn(…)` in `smoke.ts`.

### Rope and knots
1. Two colours, cream and tan. **No black between the strands**, only a soft brown. Black lies round the rope and round a knot.
2. The lines climb from lower left to upper right on an upright rope. One strand is about as long as the rope is wide, and no two the same.
3. Six sides and sharp bends. A soft tube looks like a hose.
4. Ends have a round head that sticks out 5 dots over the edge.
5. It lies tight on what it's tied to, every turn against the one before. A loop that stands off reads as a mistake.
6. A knot on a flat board is a rose: five or six broad bands that turn into one dark middle, two or three black slivers outside.
7. One knot, tied once and turned a new way at every joint.

Game: `['hemp rope']`, `m.rope(…)`, `m.coil(…)`. By hand: `twisted(S)`, `wound(S)` in `rope.ts`, `tied(…)` in `lash.ts`.

### Cloth: flags, awnings, sails, jackets
Hers has none, so this one is ours, by the same rules. Nobody has checked it next to the other materials yet.
1. One calm colour. Stripes or patches are painted on it, not sewn from other shapes.
2. Folds start where it hangs, two or three from every point. Each has **one hard side and one that runs out**, wide at the top and gone at two thirds of the way.
3. Between two folds one soft light tone, nowhere else.
4. The hem: a dark band 4 to 8 dots, a pale seam above it, stitches in twos and threes with pauses.
5. Torn places are like torn paint: black under it, three to five uneven teeth, threads instead of cracks.
6. One patch in a neighbour's colour, sewn on crooked.

Game: `'coral cloth'`, `lay: 'front'` on bent things, `m.cloth(…)`.

### Plants
- **A bed has three layers.** In front few, big, bright blades, two or three from one foot, some lying out over the ground. Then whole leaf plants. Behind them, up to the wall, dark slim blades that nobody counts.
- **A blade** is a strip with five snips that bends in its upper half. Dark green up to 45 percent of its length, light only from 60 percent on, the last fifth a black claw. Its black border keeps one width all the way up.
- **A leaf**: dark at the stalk, lighter and more olive to the rim, one soft light panel between two veins, three burnt spots, three or four veins a side.
- **No outline copy** on leaves and grass, their black is painted. Pots and thick stems have one.
- 12 to 18 percent of a bed is light green, 24 to 38 percent black. More black turns it into spikes, more light into salad.
- A dark soft disc on the ground under every tuft, or it floats.
- Everything stands close to walls, posts, pots and steps. The open ground stays open.

By hand: `grass.ts, leaves.ts, plants.ts, pots.ts, flowers.ts`. All the numbers for a bed, a pot, a bush: `~/Developer/unlit-try/table/HOW-garden.md`.

### Ground and paving
Big, soft, no lines except where two stones meet. Dirt grass: one green, brighter clouds near walls, olive and yellow further out, brown at the edge. Clouds one or two metres wide. If you see round spots it's camouflage, and the noise is too small. Paving: most stones are not drawn at all. Draw a few whole ones near a wall or a lamp, for the rest only a corner here and there.

### Writing on things
Letters are strokes, a path and a width (6 to 9 dots), each a little bent, a little wider at both ends, cut crooked. A dark rim under them, thicker below and to the left, nearly gone in places. White isn't white (`#eef0f1`), gray where the paint is thin. Two of the board's own lines run on over the letters. Names are read from the end of the street, so no crack ever crosses the middle of a letter.

## 6. The three black lines
| | what it is | how wide | colour | never |
|---|---|---|---|---|
| **Round the thing** | a copy of the shape, pushed out and turned inside out | 5 to 6 dots, 3.5 when you look from far above. Even all the way round. Big round things in front of others get the full width, boards and stones two thirds, things that lie on others a third or none | **pure black, no light on it** | on leaves, grass, flowers. Under the lip of an open shell |
| **On the thing** | painted cracks, grain, chips | 1 to 6 dots. Thick where it comes from an edge, half a dot where it ends | the darkest tone of what it's on: red brown on wood, brown on stone, warm near black on paint | one width from end to end, square ends |
| **In its gaps** | the dark between two boards, under a rim, in a torn end | as wide as the gap, which changes | warm dark gray, so that the outline beside it is still blacker | one solid hole as big as a bolt. Put a line, a splinter or an inner side into it |

- Two blacks side by side are part of the look: the outline is black, painted black shows a little warmth in the light.
- The outline gets thinner where a piece runs in under another one.
- Of a whole picture about an eighth is nearly black, of a close look at a painted part one dot in twenty. If you have three times that, a gap became a hole.
- **Between black and colour there is a third thing nearly everywhere**: a pale splinter, a redder rim, a soft dark. That's what is missing when it looks printed.

## 7. Light and shine
What the light does, so that you don't paint it:
- **One warm lamp** from the upper right in front, `2.03 1.83 1.40` in linear light. It multiplies the paint.
- **Hardly anything in the shadow**: about a tenth, a little redder from the left.
- **One shadow with a crisp edge.**
- **A cool light from behind** (176 degrees round, 10 up). It lies like a lilac film on flat tops that you look along, wood and stone, and draws a thin bright edge on tiles and logs. Never on plants. Without it no brown looks right.
- **Shine belongs to the material**, not to the paint: lacquer and glazed clay smooth, planks half, old wood and rope hardly, stone, earth and grass not at all. Bare metal mirrors more the darker its paint is, that's why the white streak only shows on dark patches.
- **Dark painted lines are cut into the surface a little** (.03 to .05 of a unit on glaze, paint and planks, .11 on logs). So each one gets a thin light below it, by itself. More than that looks like plastic.

In our game the lamps are ours and the light is the game. Its rings, its shadow and the moon come from the renderer (PAINT.md, 3). In the dark a painted line is paler than what it lies on, so everything you painted still reads.

**If a stroke makes a ledge harder to find or code harder to read, the stroke goes.** Nothing lies over the front edge of a ledge.

## 8. What goes into the paint, and what never does
| always painted | never painted |
|---|---|
| dirt and brown zones where things touch | the lamp's light on a face |
| a darker foot, darker corners | the white streak on metal and glaze |
| the thin double line under a rim | the shadow one thing throws on another |
| worn strips, pale lines, cracks | the outline |
| a paler upper edge on wood and stone, very little | the lilac film on tops |
| the dark of a gap that is really closed | rings round a lamp |

If it looks flat, the paint is wrong, not the light. Turn the light off and fix it there.

## 9. Ten mistakes
| | it looks like | because | cure |
|---|---|---|---|
| 1 | a comb | marks sit at even distances | gaps from half to one and a half times the average, two lines run into one |
| 2 | wire | a line keeps one width | give every line a list of widths, start it at an edge, let it end in nothing |
| 3 | noise | too many marks | take half away, then look again. It was nearly always too many, never too few |
| 4 | a sticker | both sides of a tone are sharp | one sure side, the other runs out |
| 5 | neon | the worn strip glows or lies alone in the paint | put it on the torn border, black outside, pale paint inside, no soft rim |
| 6 | a coloured box | the coat runs right up to the edge | keep it 5 dots away, let it tear at the ends |
| 7 | holes | torn ends and gaps are solid black | gray brown wood, one jagged line, a pale hair |
| 8 | tape | dirt is a stripe along the edge | make it a wide soft zone, strongest at the edge |
| 9 | wallpaper | every brick, every stone, every board tells a story | draw four or five, leave the rest calm |
| 10 | a toy | the same piece twice, ends all alike | turn it, flip it, another end on each |

Also: painted shine (plastic), an outline on leaves (a hedge of wire), gray without a colour in it (concrete), a pale line that is white (chalk).

## 10. The same hand on everything else
- **People** wear the colours of the house they belong to. The same outline, the same three tones, the same worn edges on boots, straps and tools. One big simple shape each, big hands that hold a real thing, 12 to 18 percent solid black inside the body. More: `docs/PEOPLE.md` and `docs/research/characters-ink.md`.
- **Sea, sky, far hills**: only coats 2 and 3. Big soft tones, a few long strokes, no lines, no outline.
- **Menus and signs** are things, not rectangles: a painted board or an enamel plate with a thickness, torn at two corners, held by bolts or rope. The middle, where words stand, is one calm coat without hairs or tones. A button that is pressed lies flatter: thinner outline, no shadow. Not tested yet.
- **The code screen** has the calmest coat in the game: one dark colour, nothing in it behind the letters or a letter's height around them. All the drama is in its frame. The letters are plain type, never painted. Not tested yet.
- **Clutter** comes in small heaps with a metre of nothing beside them.

## 11. Where it comes from
**Kassondra Krahn** built the teapot house in 3D: https://80.lv/articles/001agt-002mrs-004adk-embellishing-a-teapot-house-with-cel-shading. Plain shapes, good paint, good lines, no trick in the light. From her: two kinds of line, because the thick one alone looked plain. Big simple strokes instead of realistic ones. Few very good pieces used over and over. Leaves that hide the seams. Under the paint her wall is a plain tube, the bricks are only painted on, there are four or five of them and they're half drawn. Plan what a thing stands on, she built that part four times.

**Jourdan Tuffan** made the painting it came from: https://www.artstation.com/artwork/1vPre. From him: the line takes the colour of what it's on. People wear the house's own colours, that's why they belong there. Everybody is caught in the middle of something and holds a real thing. Light is warm, shadow is blue, and that one split does most of the work. The ground is brushed too, in wide strokes of almost one colour. Small heaps, big quiet places.

What we have and they don't: **the light is the game.** It shows where you can stand, so it comes before every brush stroke.
