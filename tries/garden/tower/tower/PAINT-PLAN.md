# How the Radio Tower gets painted

(tower, Monday December 21, 2026, after the third round of paint. For whoever paints it. The shape is `src/tower.ts`, the same plan as rules for the game's renderer is `src/paint.ts`, the picture sheet is `sheet/tower-sheet.png`.)

## 1. The idea in five lines

Two main colours: **deep sea blue** boards, worn down to orange wood, and **warm wood with brass**. With them **cream** (keys, lace, lamp, flower pot, paws) and **one red thing, the needle**. Nothing else is allowed to be red, not even a little.
The radio's own parts (dial frame, loudspeaker ring, window ring) are varnished and honey coloured, so they step forward. The posts and beams that carry the house are rougher and darker, so they step back.
Old, but loved: somebody still oils the brass, waters the plant and counts the days in chalk.
**Small things on big things are painted, never built** from little pieces with an outline of their own: letters on the keys, nail heads, stitches, the front of the tiny radio, the wires in the glass, the coat in the hall. A line round something smaller than a hand turns into a black box.
Every joke is small and sits where the eye comes last: the name first, the sun second, the door third, then the cat, the plug, the book.
In the dark it's one blue shape with a few moon edges. Lit, it's a warm face with a glowing dial.

## 2. Part by part

"Worn" is what shows where the coat is gone. "Pale" means rubbed by hands, feet or weather. The names are the names of the pieces.

| part (names) | made of | main colour | worn | dark | pale and rubbed |
|---|---|---|---|---|---|
| front boards (`low0..8`, `high0..6`), side boards (`left0..9`, `right0..9`) | painted plank | **three blues side by side**, deep `#0d3f7c`, middle `#1484c0`, bleached turquoise `#4cc6be`, never two of the same next to each other. Every board has its own fixed dice (`seed`) | bare orange wood `#d8702a` lies on them as pieces of its own, torn along the grain: `bare-foot-*` where the sea stood, `bare-side-low5` beside the door where hands go, `bare-side-high1` one long strip left of the dial, and three more `bare-side-*`. On the sides whole planks are bare (0, and one in the middle) | joints, the crack behind the patch, a deep band under the sill, the lid and the keys | long left edges, thin, broken |
| posts, beams, knees, cornice, plinth (`frame-`, `plinth`, `cornice`, `knee-`, `lid-`, `sill-`, and `ear-`, the pegs the cups sit on) | bare wood | warm brown `#98563a` | lighter wood `#cf8c5c` at breaks and sawn ends | undersides, where a beam goes in behind another one | upper edges, the front edge of sill and lid most of all, people stand there |
| cuffs, straps, springs, hook (`cuff-`, `sill-strap`, `spring-`, `port-hinge`, `cable-hook`, `patch-nail`) | iron | `#46455c` | rust `#9a4a1e` at bolts and lower edges, it runs down from there | underside | upper edges, thin and blue |
| rings (`speaker-rim`, `dial-arch`, `port-rim`, `door-ring`) | varnished wood | honey `#c47a38` | raw wood where the varnish came off, lower left of the loudspeaker (backs lean there) | inner lip, joints between the bent pieces | the whole upper left curve, one long broken light |
| patch board (`patch`) | new wood | pale `#cf8a55` | nothing yet, it's the newest thing here | its shadow on the blue | none. Behind it `crack-glow`: the evening light inside comes through what the board doesn't cover |
| sun, rays (`sun`, `ray`) | wood, sun once painted yellow | sun mustard `#cc8424`, rays pale wood | brown wood in the sun's scratches | the gap behind the rays | the sun's top |
| waves (`wave`) | painted plank | sea blue, one step lighter than the walls | orange at the tips of the waves | between the two rows | the tips |
| loudspeaker (`speaker-cone`, `-roll`, `-cap`, `-lip`) | cloth with gold diamonds from the own sheet, black roll, brown lip | brown `#6c4528`, threads `#edc066` | the cloth is thin in the middle | deeper to the middle, never flat. The lip stays dull `#7a4a24`, a bright one looks like a hole between the rays | none |
| dial glass (`dial-glass`) | glass, own sheet | warm yellow, palest in the middle, letters `#16212c` | a few age spots, a crack, a moth that got in | thin line under the frame | one wide pale window across the upper left, never over the name |
| needle (`needle`) | iron | red `#f0503f` | bare iron at the thick end | its shadow on the glass | the tip |
| dial moon and hub, knobs (`dial-moon`, `dial-hub`, `door-knob`, `port-cap`) | brass | `#b57d26` | green brown in the grooves `#5c5a2a` | grooves, the gap of the door is a dark warm red brown (`door-inside`, `door-sleeve`), so the brass stands free | ribs of the big knob at hand height, and its bar: this is where everybody turns it |
| headphone bands (`band-`) | worn steel | gray `#8c827c`, colder at the back | rust where the collars sit | underside | the top, long and broken |
| cups (`cup-`, `cup-ring-`, `fork-`, `collar-`) | black shells, brass collars | soot `#2a2228`, brass | brown | towards the box | rim of the shell |
| cushions (`cushion-`), head pad (`pad0`, `pad1`, `pad2`) | leather | saddle brown `#9a4a2a` | pale cracked leather on top | where one sleeve goes in under the next | the front edge of the middle one (the perch). The stitches are the mark `seam` |
| lace (`doily` hangs, `doily-top` lies on the lid) | own sheet, crochet with holes that show the wood | cream `#d6cab0`, a step darker than the dial, which has to stay the brightest | none | holes | its front edge is the line you stand on |
| valves (`valve-*`: `-cup`, `-glass`, `-fire`, `-core`, `-heater`, `-post`, `-cap`) | brass cup, clear glass, inside it a small painting on flat shapes: a red orange glow, a paler core, a pale hot wire | brass, `#d9501c`, `#ff9d2e`, wire like glass | green brown on the cup | posts, cap | rim of the cup |
| bulb (`bulb`, `-fire`, `-wire`, `-wire-edge`, `-stem`, `-cup`, `-spring`) | clear glass, brass, steel. Its glow and its curly wire are painted on flat shapes | see-through, warm | none, it's the newest idea in town | thread of the cup | window on the glass, upper left |
| armchair (`chair`), tiny radio (`tiny`) | velvet, mustard box | faded blue green `#0f97a0` | nearly gray on the arms and in the seat | under the seat, under the arms | arms, top of the back |
| aerial (`aerial`, `-tip`, `-foot`), wind sock (`sock`, `sock-hoop`, `sock-rope`) | brass, so it stays apart from the steel bands behind it. The sock is one piece of cloth, cream and sea blue, its stripes stand on the own sheet, five tight turns of rope hold it | brass, `#ecdcb8`, `#23749f` | green brown at the joints | one side, all along, the folds of the cloth | the other side, one thin line |
| gull (`gull-`, `-eye`, `-pupil`, `-lid`) | feathers | bone, wings stone gray, beak and legs mustard, round pale eye under a heavy lid | none | belly | back. The eye is the joke: it looks at the bulb and has heard this programme before |
| cat (`cat-`) | fur | cream, ears, stripes and tail ginger `#dd8436` | none | under the chin | back, when the window is lit |
| keys (`key0..4`) | cream enamel, letters painted on (marks `kH` `kE` `kL` `kO`) | bone `#e3d3b8`, blue `#1c5384` | iron at the chipped corners | between the keys | tops and front edges, the third key's edge most |
| door (`door-knob` the ribbed brass rim, `door-plank0..3`, `door-bar` its handle, `door-ring`, `door-sleeve`, `hinge-`, `door-lamp`, `door-step`) | brass, painted planks, varnished ring, iron hinges, cream lamp, stone steps | see knobs, planks in turns pale and blue, iron `#46455c` | rust under the hinges | behind the leaf | middle of both steps |
| hall behind it (`hall-wall`, `-panel`, `-floor`, `-rail`, `-ledge`, `-coat*`, `-umbrella*`, `-buttons`, `-boot*`) | nothing but flat painted shapes, each 1 to 2 cm in front of the last, so that none throws a shadow on the next | bright glass as a wall, in front of it dark blue coat, brown umbrella, yellow boots: things you know by their outline alone | none | the lower half is dark wood | the wall right behind the coat |
| window (`port-glass`, `port-bar`, `port-sill`, `port-pot`, `port-leaf`) | glass, wood, cream pot, a plant in dull green | warm yellow, wood | | corners of the glass | sill, where the cat sleeps |
| cable and plug (`cable`, `plug`) | cloth over wire, brown bakelite, brass pins | hemp, `#7c3a22` | bare thread at the hook | | belly of the plug |
| books (`book-low-`, `book-high-`, `book-title`) | blue leather with gold, mustard cloth, paper | sea blue, mustard | gray corners | under the plinth | bands on the spine |
| plate (`plate`) | brass, own sheet | brass, letters dark | | the hole of the lost screw | rim |
| bun feet (`foot-`) | turned wood | `#6e4128` | | where they touch the stones, one short hard shadow | belly |
| stones it stands on (`quay-`) | stone | only for my own pictures, the street brings its own | | | |
| inside, back (`inside`, `back`, `crown`, `floor`) | nobody looks | soot, dark wood | | all of it | none |

## 3. Dirt, and where it goes

- **Rust** runs down from the cuffs on the posts, the two bolts under the sill, the window's hinge, the door's hinges and the one screw of the plate. Always down, one long and one short, never a pair.
- **Water** hangs under the sill (a broken dark fringe on the blue), under the keys, and drips once under the window sill.
- **Tide line** right across the front at y 1.1, a pale salty edge with brown below. Moss only at the two outer feet, not in the middle, people walk there.
- **Soot** on the underside of the bands right above the tallest valve.
- **Chalk**: twelve strokes on the blue beside the dial (somebody counts the days), and an arrow with TURN between the patch and the door. Both are pictures on the sheet (`days`, `turn`). Bare wood runs round TURN, never under it.
- **Cracks**: one runs up and one down from under the patch, that's what it was nailed on for.
- Leave empty and calm: the blue above the high sill to the left of the dial, the blue under the window, the lace. The head of the lantern-bearer needs them.

## 4. What glows, and in which order

The lamps stand in `LAMPS` (paint.ts) in this order, the film `tower/clip.mjs` shows it with times.

1. **Dial**, three lamps close to the glass. It flickers twice and stands. RADIO TOWER can be read from the end of the street. The needle sleeps on FOG, passes MORE FOG and finds GRANDMA. With the dial grows a big soft lamp far in front of the house (`front`, 10 m out, reach 25): it puts the whole front into the two warm steps, so that the edge of the light falls on the street and never across the house.
2. **Loudspeaker**, the moment the needle has found her. Red brown from deep inside, the rays stand dark in front of it, then the light comes round and they turn pale.
3. **Door**: the hall behind it, the little lamp above the step, and in the same moment the light falls out over the step and the stones (`BEAMS` in paint.ts, one for every height it lies on, narrow at the door and wide outside). It's the first light of this house that reaches the street.
4. **Round window.** The cat gets a gold back and does not wake up.
5. **Valves**, one with every floor: small, middle, tall.
6. **Bulb**, the beacon at y 16.5, flickers twice. The game's halo belongs there.

For this every shining part needs a light zone of its own (the renderer has 64 of them), the walls have one zone that grows out of the dial: radius 2.2 when the dial wakes, 5.2, 7.8, 9, and 12.4 at the end.
Dark before that: dial dull blue with the name still readable, valves empty bottles, bulb gray.

## 5. What moves (names and pivots, metres)

| what | turns or moves | about |
|---|---|---|
| `needle` | FOG is at -64 degrees, MORE FOG at -23, GRANDMA at 28 (that's how it's built), FISH at 64. It shoots over a little and trembles while it searches | x .24, y 7.52, axis z |
| `speaker-cone`, `speaker-cap`, `speaker-roll` | in and out .06 with every letter | z |
| `sun` | up and down .05, `wave0` and `wave1` sideways .04 against each other | y, x |
| `key0..4` with `key-letter0..4` | the pressed one goes down .05 only when nobody stands on it | y |
| `door-knob`, `door-bar`, `door-plank0..3` | open 43 degrees in the shape, may swing 38 to 48. Less, and the coat disappears | x 4.44, z -.4, axis y |
| `bulb-*` | wobbles 4 degrees on its spring | x 0, y 14.4, z -.62 |
| `gull-*` | hops with every loud word, .1 to .7 high, ducks before it. `gull-lid` comes down .11 for a slow blink | y 14.02 |
| `cat-tail` | below y 4.2 it swings .11 to both sides | the end of the shelf, x 3.45 |
| `sock` | never keeps still: the wind lifts it .1, and a slow wave of .15 runs down it, a little stronger with every hand it's further from the hoop | hoop at x 5.40, y 16.36, z -1.80, it points to -.85, -.07, -.52, 1.75 long |
| `cable` below the hook, `plug` | swings 5 degrees | x -5.1, y 6.5, axis z |
| `valve-*-fire`, `valve-*-heater` | blink in turn | |
| `band-`, `pad`, `cup-`, `cushion-`, `fork-`, `collar-` and what stands on them | nod 2 degrees, only with the beacon | y 8, z -1.6, axis x |

## 6. What I learned while painting it (true for every house)

- **Wood**: the strip `planks` on beams, posts and rings gives the few long lines that follow the board. `post` and `plank` give short flecks and it looks spotted. `wear` .3, `lines` .6.
- **Black line**: `ink: 2` on everything that makes the outer edge or stands in front of something big, 1.3 to 1.6 on middle things, .3 to .8 on small ones, 0 on what is smaller than the line itself (stitches, eyes, a nose). Measured at 1600 dots: 2 gives 4 to 5 dots with the renderer's base line of .036 and 6 with .045.
- **Light**: a flat front needs a lamp that stands far in front of it. Lamps close to the wall only light what sticks out.
- **Glow behind glass**: nothing thick may stand in front of a glowing core, or its shadow makes the core dull. Flat discs and thin wires are fine. An orange core with a pale wire burns, a pale core with a dark wire looks like a lantern.
- **Inside out**: a lathe drawn from top to bottom, or a shape mirrored with -x, shows its far inner wall. `check.mjs` names them.
- **Small things**: painted as marks (they have no outline, take the light of what they lie on and go round it) or as flat shapes close behind each other. Built from pieces, every one of them gets a black line, and from close up a nail becomes a bolt and an eye becomes three boxes.
- **Bare wood** next to paint is worth more than any stroke in the strip. It's a skin of its own, 3 cm above the board, `ink` 0, and its edge has to be torn along the grain: slivers that grow slowly wider and break off. Steps across the grain look like a key.
- **An open door** needs three things: an outline you know behind it, a bright wall behind that, and light on the ground in front. All three together say door before anything else does.
- **Rope** lies on what it goes round, no air between them.
- **The name on a house and the answers**: an answer may hang over the name while the player is still in the building, because then the answer leads. When the player has left the building, the answers fold away and the name is free again from the street.

Still to do by hand: dust in the lower corners of the dial, the hollow in the armchair, soot in the tops of the valves.

## 7. The own sheet

`sheet/tower-sheet.png`, 1024 x 512, 186 dots to the metre, drawn by `sheet/draw.mjs` from letters made stroke by stroke (no font). Places are in `ON` (tower.ts) as left, top, wide, high in metres: `dial`, `cloth`, `lace`, `crochet`, `plate`, `title`, `days`, `turn`, `kH` `kE` `kL` `kO` (letters), `face` (tiny radio), `nail`, `stud`, `seam`, `sock` (one stripe of each colour). Pieces in `own` (kit.ts) already carry their place on it as their paper: `dial-glass`, `speaker-cone`, `doily`, `doily-top`, `plate-face`, `book-title`, `sock`. The others are thrown on as marks. It's full now.

## 8. How to look at it

- The game's renderer: `node tower/painted.mjs out.png "light=lit&cam=game&at=0" 1440 810` (light = lit, half, dark, day), all pictures: `tower/painted.sh <name>`
- The film of the tower waking up: `node tower/clip.mjs out.mp4`, or single moments of it: `node tower/clip.mjs out.mp4 1280 30 1.3,7.45`
- The bare shape: `tower/set.sh <name>`, the rules of the front: `node tower/check.mjs`
