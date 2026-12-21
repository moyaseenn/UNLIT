# How the art is made

Until the test on the Radio Tower is decided this file holds what we learned from two artists Mo loves. After that it becomes the one guide for the whole game: people, buildings, streets, menus, the code screen, all six islands, as if one person drew them.

We learn how they did it. We never copy the house, its red-roof-and-turquoise-door look, or any picture of theirs, and none of their pictures goes into the game. The pictures are in `docs/pictures` (open the `.webp` files with the Read tool, or make a PNG first).

## Kassondra Krahn: the teapot house in 3D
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

## Jourdan Tuffan: the painting it came from
https://www.artstation.com/artwork/1vPre, opened by the lead at full size (the site only opens in a real browser). It's even better than the 3D house, and here's what nobody tells you:

1. **The line isn't black.** It's a dark warm brown, darker and thicker outside and in corners, thin and often broken inside, and on a person it takes the colour of what it's on: dark red on a red jacket, brown on skin.
2. **Under the painting is a very plain 3D model**, only there for the light. Everything you love was added after: the crooked outline, the chipped ends, the lines, the brush.
3. **The people wear the house's own colours.** The grandmother's jacket is the red of the roof and her beads are the blue-green of the door. Same line, same brush, same three tones. That's why they belong there.
4. **One big simple shape each.** The grandmother is an egg leaning forward on two thin legs with tiny shoes. Her head is about a third of her. One hand holds the stick, the other one rests on her back. The kid holds a map in one hand and her own head in the other. The gardener has both hands in a plant. Everybody is caught in the middle of something, and hands are always busy with a real thing.
5. **Light is warm, shadow is blue.** Wide shadows with soft corners fall over walls and ground. That one split does most of the work.
6. **The ground is brushed too**, in wide strokes of almost the same colour.
7. **Clutter comes in small heaps with big quiet places next to them.** A toolbox, a cloth and a trowel on the deck, then a metre of bare plaster.
8. **Wood:** the outline itself is chipped and wobbles, three to five long lines, ends lighter. **Metal:** dark, light, dark, light in bands along the shape, blue from the sky, warm from the ground, one thin white line. **Old paint:** along an edge the orange underneath shows as a thin broken strip. **Tiles:** a light stripe down the middle, dirt between the rows, every lower edge a bit broken.

## What that means for us
- Our game has something neither of them has: **the light is the game.** Hard-edged lamplight that shows where you can stand comes first. If a brush stroke or a line makes a ledge harder to find or code harder to read, the stroke goes.
- We already have the warm key (lamps) and the blue shadow side (night). What's missing is the cool light from behind (the moon) on lit things, the thin lines inside each material, lighter worn edges, dark in the corners, and a line that takes its colour from what it's drawn on.
- **A painted sheet, made by code when the game starts**, is the closest thing we have to her paint: one picture with a couple of dozen small paintings on it (plank, plank end, stone, tile, plaster with a few half-drawn bricks, old paint, metal, cloth, hair), stroke by stroke. It stores what kind of paint is where (how light, where a line is, where the edge is worn, where it shines) and not the colours, so every material keeps its own colours, the lamplight still decides what's lit, and the same stroke works in the dark as a pale line. Looking a stroke up in a picture is also much cheaper than working it out for every dot on the screen.
- We already use a few pieces over and over (`src/world/kit.ts`). They have to become as good as her planks and tiles, and a little different each time.
- People and buildings share colours, line and brush, always.
