# How I plant: grass, leaf plants, pot plants, moss, rocks, ground, flowers
(garden, Monday December 21, 2026, 8:41 PM. My part for docs/ART.md, art A collects it. Only the way of working is meant for the game, never her plants or her marks. The files to copy from: `house/src/grass.ts, leaves.ts, plants.ts, pots.ts, ground.ts, rocks.ts, flowers.ts`.)

**Size.** One unit is about half a meter (a step of the stairs is .36 high, a pot 1.26 wide, the tall rock .8 out of the ground). `k` is always the size of one copy. Colors are plain paint colors, before any light.

## 0. The one rule that made the biggest difference
A bed is **not an even lawn**. It has three layers, from the open ground to the wall:
1. **The rim: few, big, bright.** Broad bent blades, 2 to 3 out of one foot, some of them lying flat out over the open ground. Each one reads as its own shape. This layer is what people see.
2. **Between: whole leaf plants** and one pair of very tall blades (1.5 units) here and there.
3. **Behind, up to the wall: dark.** Slim blades whose green is only a hair, close together. Nobody counts them. They only make the inside dark.

My first bed was the opposite, middle sized blades spread evenly. It looked like a carpet of black spikes. The number of blades wasn't the problem, the missing layers were.
Everything stands **close to walls, posts, pots and steps**. The open ground stays open, with nothing on it but a few flowers and one or two rocks.

## 1. A blade of grass (9 triangles, no outline copy)
- **Shape:** a flat strip of 5 snips that ends in a point. Width at 0, 22, 45, 67, 85, 100 percent of the length: 100, 82, 60, 40, 22, 0 percent. No fold.
- **The big sickles are fuller:** at half height they still have 77 percent of their foot. So I make every blade that is wider than .2 at the foot a third wider than I measure it.
- **Eight blades are painted once** and used for all 1211. Length x width at the foot: 1 x .33, .95 x .26, .9 x .2, .75 x .15, .8 x .1, .75 x .05, .42 x .1, and a hair .9 x .02. A copy may be 1.6 times as long, but its width stays about the same.
- **Bend:** like a sickle. Hardly anything at the foot, most of it in the upper half (`bend = t^1.6`). 15 to 35 degrees from foot to tip, the outer ones of a hand twice that. A straight blade looks like a cut paper triangle.
- **A lying blade** rests on the ground with its whole width. Lift its foot by .6 of its width, or half of it is buried and nobody sees its green.
- **Paint, in this order:**
  1. everything black `#040303`
  2. the green lies inside. The black border keeps its width all the way up: .024 on the thin side, .037 on the thick side of the biggest blade, so the green closes by itself at **80 percent** and the last fifth is a black claw
  3. the green from foot to tip: `#12330e` 0, `#1c4914` 12 %, `#28551a` 30 %, `#36661f` 44 %, `#548229` 57 %, `#739e2e` 71 %, `#80a833` 88 %. So it's **dark green up to 45 percent, and light only from 60 percent on.** Shift that by streaks along the blade (plus minus 11 percent), never one clean line across
  4. a thin crisp light line on the thin side, a wide soft one on the thick side (`#8cad3d`), weaker near the foot
  5. a hair of brown (`#5c4514`) where the green meets the black, broken

## 2. A hand and a tuft
- **A hand:** 3 to 5 blades out of one foot (all feet inside .06). The middle one stands and is the longest, the outer ones are a quarter shorter, lean 45 degrees and bend further out. Leave gaps where you can see through.
- **Which way the flat side looks** matters more than anything else. Turn it towards where people stand, plus minus 25 degrees, and give every fifth hand another side. A blade seen from its edge is a black line.
- **Sizes:** at the rim k .7 to 1, in the corners k .5 to .6. Hands at the rim stand .3 to .7 apart, never in a row and never at one height.
- **The dark filling:** fans of 3 to 5 slim blades, k .6 to 1, .31 apart, turned any way.
- **How dark is right** (measure a cut-out of the finished picture): 12 to 18 percent of the dots light green, 24 to 38 percent black, the rest dark green. Above 40 percent black it turns into spikes. Above 20 percent light it turns into salad.
- **How many:** a full bed 18 blades on one square unit, a corner at the stairs 10, a loose edge 3.

## 3. The big leaf plant (182 triangles, no outline copy)
- **One plant for the whole island,** 7 leaves of 26 triangles, set down again from k .4 to 1.05, turned another way each time. Around a rock, three small ones (k .45) beat one big one.
- **A leaf** climbs out of the dark middle, bends over and hangs. 1.1 to 1.5 long at k 1, .55 wide at the widest place (just before the middle), cut with 6 straight snips, folded along the middle line (24 degrees at the stalk, 13 at the tip). The feet lie .13 below the middle. Tips end between .1 above and .5 below the middle, all around, two of them close together and one gap.
- Small ones (below k .5) need leaves 1.3 times as wide, or only black veins are left.
- **Paint:** beside the middle line `#0a0f01` at the stalk, `#1b2907`, `#2a4a03`, `#40630e`, `#667a2b` at the tip. Towards the rim lighter and more olive: `#0d1303`, `#2b3b13`, `#445d1f`, `#5c7824`, `#6b802e`. Between two veins one soft light panel. Three to four **burnt spots** at the rim, orange brown `#5c5216` with a dark core `#3d2b0d`. Then 3 to 4 veins on each side, 1 to 1.5 dots, bent forward, and the middle line 3.2 dots at the stalk and .8 at the tip. The black rim is painted: .016 on one side, .046 on the other, everything black from 92 percent on.
- Under a roof it's nearly black and only its outline reads. That's right.

## 4. The bush in the pots (2438 triangles, twice that with its outline)
- **Seven stems** with 4 to 12 joints and straight pieces between them. The kinks are wanted. At the foot .07 to .09 thick (radius), at the end .001. One of the fat ones is sawn off and grew on beside the cut. One bush for all pots, only turned.
- **23 leaves,** in pairs at the ends, a few single ones on the way. A pointed almond, .1 to .3 long, .07 to .17 wide, .014 thick with a real edge, so from the side it's a sliver and from the front a whole leaf.
- **Outline** .03 on stems, .02 on leaves. For thin things the shape itself must not grow with the outline (`swell: 0`), or the thin ends get fat.
- **Paint:** dark at the foot `#1b3c16`, then `#30652a` to `#39752f`, one long soft lighter stroke along one side. Leaves `#214b21` with a darker half. Stems shine (`smooth .81`), leaves hardly.
- **Cheaper for an island:** 5 sides instead of 8 and leaves of 8 triangles without a copy. I didn't build that one, but counted it's about 730, or 1,280 with the outline of the stems.

## 5. A pot (465 triangles, 913 with outline)
Bowl with a foot, 16 sides. Pale clay `#b2975e` underneath, over it olive water that ran down from the lip, `#8d7840` and then `#7f6b2d`, darker clouds `#796728` and `#675919` with round bellies that stop at different heights, a dark band under the lip over the top 13 percent `#4a3e07`, a lip line, lighter streaks `#a18c50`. The foot is lighter and has short black ribs. Earth inside, dark, no outline. Outline .055.

## 6. Moss (0 triangles)
Moss is **a wet tint on the stone, not a new color on top.** New = green x the stone's own lightness, so cracks and dark places stay dark. Green between `#2f430a` and `#3e5413`, strength up to .95.
Where: at the foot of a wall up to .34 high, on steps .24, on flat slabs .13, then up in strips along corners and joints. Never in the middle of a clean face and never on the front edge of a step. The border is soft (9 to 16 dots) and pushed in and out by two noises, a big one and a small one.

## 7. A rock (34 to 58 triangles, twice that with its outline)
- Draw how far it reaches at 4 to 6 heights, seen from three sides, then wrap everything tight (`wrap` in `rocks.ts`). That gives big flat faces by itself. A tall one leans, a low one lies in front of it. **Groups of two or three, never one alone in a bed.**
- **Paint:** one flat gray `#66665f` to `#6b6b6b`, a few soft upright smudges one step darker, no light edge. Then a net of thin black cracks: 9 small cells in one nest on the side that looks at us, 15 big ones around it. A third of the small lines is missing. Lines .011 to .02 wide, thicker where three meet. Outline .055.
- Sink it. A third to a half of every rock is under the ground.

## 8. The ground (one piece, 38,900 triangles, 34,000 of them only in the torn rim)
- Nearly flat. From the house it falls about .4 to the front edge and .6 to the left and the back.
- **Paint, big to small, no line anywhere:** `#466207` all over. Close to the walls bright green clouds `#386a03`, `#487204`, `#2d6002`. The very brightest `#3b8204` only at the foot of the wall and before the steps. **Further out it turns olive and yellow** `#62601a`, `#6e6e1e`. Towards the tear it gets brown and dark `#3a3a10`, and the last hair is `#1a2305`.
- **Dark under the tufts:** a soft disc `#1b2807` under every clump, .4 to .95 in radius, strength .78, its border pushed around by noise. Without it the grass floats. This one helped as much as the blades.
- A few small dapples `#33380d`, `#2b2f0b` in small groups, .1 to .3 wide, only here and there. Clouds are 1 to 2 units wide. If you see round spots, it's camouflage and the noise is too small.
- **The torn rim:** an outline drawn by hand with bays and tongues, plus two noises (each about .1 deep, one of them three times finer), three holes and five little islands off the coast.
- **For the island:** cut the rim with cells of .12 instead of .04. That's about 3,800 triangles for the same coast (counted, not built).

## 9. A flower (80 triangles, no outline copy)
5 petals, .24 to .52 long, widest at 62 percent (there .45 of its length to each side), overlapping, a bit steeper than the ground (13 to 18 degrees) so they show their face. Heart dark `#300b2a`, then `#5e1753`, `#74266a`, `#8f4486`, light rim `#b075a7`. A thin black line around the outer half, none at the heart, a thin fold in every petal. They must not mirror anything, or the heart turns gray. **8 to 10 on the whole island, in pairs, one big and one small,** always out on the open ground beside grass.

## 10. What it costs
| thing | triangles | with outline copy |
|---|---|---|
| a blade | 9 | 9 |
| a hand of 4 | 36 | 36 |
| 1 square unit of full bed (18 blades) | about 165 | 165 |
| a leaf plant | 182 | 182 |
| a bush in a pot, as I built it | 2,438 | 4,876 |
| a bush, cheap version (counted, not built) | about 730 | 1,280 |
| a pot | 465 | 913 |
| a rock | about 48 | 96 |
| a flower | 80 | 80 |
| all grass of the house | 10,899 | 10,899 |
| all leaf plants (10) | 1,716 | 1,716 |

All grass is one piece with one sheet, all leaf plants are another one, so a whole garden costs **two draw calls**. For an island, build one hand, one tuft and one plant, and set them down as copies.

## 11. Plant a bed in ten minutes
1. Draw the line of the wall, the posts and the steps. The bed is .8 to 1.5 wide along it.
2. Dark discs into the ground.
3. Two or three leaf plants, .8 to 1.2 apart, one of them half behind a post.
4. The rocks, then a small plant beside each.
5. Hands at the rim. Every third blade lies out over the ground.
6. One tall pair where the wall is dull.
7. Slim dark filling behind.
8. Two flowers outside.
9. Look at it **from above and from the eye height of a player**, light off first. Squint: you should see a dark band with bright sickles in front of it. If you see stripes, take a third of the blades out.

## 12. Mistakes I made, so you don't
- I read her blades off the web viewer, which smears small marks, and got a hundred thin ones. **Read shapes from the big official pictures.**
- A leaf that looks short may point at you. Cross two sight lines from two pictures before you give it a length. A gap below .1 is right, above .3 it's another leaf.
- Two cameras that look almost the same way (front and stairs) never give a depth. Take one from the side or from above.
- When a blade is set again with better numbers, take the old one out. I had seven of them standing there twice, and one leaned the wrong way right beside the good one.
- Black borders that shrink with the blade: small blades turn black. Keep one width for each kind.
- Light green at the foot. It kills the depth of the whole bed.
