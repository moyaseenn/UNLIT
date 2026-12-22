# How the art is made

Until the test on the Radio Tower is decided this file holds what we learned from two artists Mo loves. After that it becomes the one guide for the whole game: people, buildings, streets, menus, the code screen, all six islands, as if one person drew them.

We learn how they did it. We never copy the house, its red-roof-and-turquoise-door look, or any picture of theirs, and none of their pictures goes into the game. The pictures are in `docs/pictures` (open the `.webp` files with the Read tool, or make a PNG first).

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

## 2. Kassondra Krahn: the teapot house in 3D
Write-up: https://80.lv/articles/001agt-002mrs-004adk-embellishing-a-teapot-house-with-cel-shading. Read by the lead on December 21, 2026. No shader with light steps at all: it's plain shapes, good paint and good lines.

1. **Two kinds of line.** A thick one around everything, made from a flipped copy of the shape pushed out a little (about half a percent of the house's height, picture 4). Alone it looked plain (picture 3). What made it a drawing were the thin dark lines painted onto the wood, the tiles and the stone (pictures 6 and 7). Plants keep only their painted lines, because a thick line around every leaf was too busy.
2. **The paint, in this order:** one flat colour for each material, small differences in how much it shines, a slightly lighter tone along the edges (rubbed out wherever it got heavy), touches of the opposite colour, painted shadows and lights, and the thin dark lines last.
3. **Her first tiles looked too real.** Big, simple strokes fixed it. Look at picture 7: a plank is a dark red-brown, six or seven long lines that never run the whole way, a lighter end with short cuts in it, and that's all.
4. **Three lights:** a warm main one, a soft one from the opposite side so the dark parts don't die, and a bluish one from behind that draws the outline of the whole building. She set them on the grey shapes first (picture 3) and hardly touched them again.
5. **A few very good pieces, used over and over:** planks, posts, stones, tiles, a door frame. Turned, not copied straight.
6. **Leaves hide the seams**, wherever a plank meets the ground.
7. The base under the house was built four times, because it was never planned. Plan what a thing stands on.

8. **Mo's find, and it's the whole trick (picture 10 next to picture 18):** under the paint the wall is totally plain, a tube with a few faces. The bricks are painted on, there are only four or five of them, and they're only half drawn. The lines in the wood and the writing on the sign are paint too. Real shapes are only the big chunky things you'd feel with your hand: ropes, bolts, roof tiles, plank ends, the frame of the door. **Build the big chunky stuff, paint the small stuff.** It looks better and it's faster.
9. What the lead sees up close (pictures 9, 10, 11): the paint on the door frame is three tones of one colour in long strokes that follow the curve. Along its edges the orange underneath shows as a thin broken strip. The wall is two or three close tones in big soft-shaped clouds, brightest where the light hits, with one crack coming down from a stone. The metal is grey with brown patches and one strong white streak. Every plank has a notch at its end that goes into its outline.

## 3. Jourdan Tuffan: the painting it came from
https://www.artstation.com/artwork/1vPre, opened by the lead at full size (the site only opens in a real browser). It's even better than the 3D house, and here's what nobody tells you:

1. **The line isn't black.** It's a dark warm brown, darker and thicker outside and in corners, thin and often broken inside, and on a person it takes the colour of what it's on: dark red on a red jacket, brown on skin.
2. **Under the painting is a very plain 3D model**, only there for the light. Everything you love was added after: the crooked outline, the chipped ends, the lines, the brush.
3. **The people wear the house's own colours.** The grandmother's jacket is the red of the roof and her beads are the blue-green of the door. Same line, same brush, same three tones. That's why they belong there.
4. **One big simple shape each.** The grandmother is an egg leaning forward on two thin legs with tiny shoes. Her head is about a third of her. One hand holds the stick, the other one rests on her back. The kid holds a map in one hand and her own head in the other. The gardener has both hands in a plant. Everybody is caught in the middle of something, and hands are always busy with a real thing.
5. **Light is warm, shadow is blue.** Wide shadows with soft corners fall over walls and ground. That one split does most of the work.
6. **The ground is brushed too**, in wide strokes of almost the same colour.
7. **Clutter comes in small heaps with big quiet places next to them.** A toolbox, a cloth and a trowel on the deck, then a metre of bare plaster.
8. **Wood:** the outline itself is chipped and wobbles, three to five long lines, ends lighter. **Metal:** dark, light, dark, light in bands along the shape, blue from the sky, warm from the ground, one thin white line. **Old paint:** along an edge the orange underneath shows as a thin broken strip. **Tiles:** a light stripe down the middle, dirt between the rows, every lower edge a bit broken.

## 4. What that means for us
- Our game has something neither of them has: **the light is the game.** Hard-edged lamplight that shows where you can stand comes first. If a brush stroke or a line makes a ledge harder to find or code harder to read, the stroke goes.
- The warm key (lamps) and the blue shadow side (night) aren't there yet the way they should be: today the lit town is all one brightness and lamps are flat discs. Section 1 says how it has to be. After that come the cool light from behind (the moon) on lit things, the thin lines inside each material, lighter worn edges, dark in the corners, and a line that takes its colour from what it's drawn on.
- **A painted sheet, made by code when the game starts**, is the closest thing we have to her paint: one picture with a couple of dozen small paintings on it (plank, plank end, stone, tile, plaster with a few half-drawn bricks, old paint, metal, cloth, hair), stroke by stroke. It stores what kind of paint is where (how light, where a line is, where the edge is worn, where it shines) and not the colours, so every material keeps its own colours, the lamplight still decides what's lit, and the same stroke works in the dark as a pale line. Looking a stroke up in a picture is also much cheaper than working it out for every dot on the screen.
- We already use a few pieces over and over (`src/world/kit.ts`). They have to become as good as her planks and tiles, and a little different each time.
- People and buildings share colours, line and brush, always.
