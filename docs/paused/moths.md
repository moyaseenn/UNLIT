# The moths, paused December 21, 6:20 PM

The copy is `~/Developer/unlit-try/people-a` (port 4170, shows what you save after a second). It type-checks and runs. **The game still has the paper moths**, all of this lives in `src/moth/` and on the bench. Pictures, old and new: `~/Developer/unlit-try/shots/moths`. Look at `progress-1-five-kinds.png` first.

## How a moth is made
One small system of its own, so it fits whichever people win. Pen class 3, so the town's pen draws nothing on it.
- `curve.ts` soft curves. `wings.ts` 22 wing shapes from real moths, all told apart at 60 pixels in black. `brush.ts` paints a wing with Canvas 2D (veins, spots, eyes, hand-made signs of code). `kinds.ts` colours, wings and sizes of a kind.
- `sheet.ts` turns that into a colour picture and a distance picture (so edges stay sharp at any size), and draws the fur: four strips of hair, each lock with a light, a dark and a line.
- `clay.ts` is the modelling: `Rig` (joints), `Clay` (tubes, nets, wings), `Trunk` (a body along a curve, rows of fur round it). Everything with an outline goes in twice, the second time a little fatter and a step behind.
- `light.ts` is its paint: three crisp tones from the wing's own colours, a thick dark line outside, thin lines inside. Dark: nearly black, a pale edge towards the moon.
- `body.ts` the street moth, `moth.ts` how it sits (roof), opens, flies, warms up, tastes and plants its feet. `comma-body.ts` is Comma, written, never looked at.
- Outside `src/moth/` only `src/render/shaders.ts` changed: `HEAD` and `PAST` are exported.

## Known faults
Wing nets end too early, so the luna's tails and Comma's lower wings are cut off straight (`Wing.net`). A wing root sticks out at the back when it sits. The right feeler bends flat over the wing. Eyes are plain dark balls (`light.ts`, `kind == 3.`). 1,422 triangles, wanted 900: fewer legs sides, no second copy inside the fur. Comma has 52 joints, `BONES` is 44. `stubborn-scales` needs rounder blocks.

## Street kinds (cut, idea, colours)
Done: wrong-hook, dropped-result (luna), sleepwalker, stubborn-scales, comma (his underside, bark with a white comma, is missing). One species per kind of mistake is in `src/engine/explain/moths.ts` (`HUNTED`, 59 in all). To paint:
- nearly: hawk, pairs of almost equal streaks, n beside m, grey-lilac and pink. paper-number: atlas, cream windows with digits, cinnamon. crossed-sign: plume, feathers barred with + and −, ash, teal, coral.
- long-shadow: albatross, a small light square throws a long dark streak, blue-black. edge: burnet, coral spots, the last one cut by the edge. forgetter: clearwing, real panes, wasp body.
- early-bird: hummingbird moth, olive and orange, fan tail. wrong-room: steps, bars indented like stairs, peach and plum. lost-comma: arrow, a silver comma and a row of dots with one missing, bronze.
- upstream: stream, chevrons pointing up, turquoise on black. mirror-wing: `<` against `>`, teal against pink. tall-letter: sail, a big A and a small a, old rose. wrong-hinge: gull, brass hinge at the elbow, walnut.
- miscount: points, gold rings, five in front and four behind. wide-gap: gap, dashes with one wide hole, ice blue. name-tag: tag, a punched hole, manila. plain-moth: plain, faint dots.
- The other 38: a shape from the list, their pattern and their own colours. All 59 can sit on the code screen.

## Comma
The whole moth is the mark: a round ball of fluff (the dot) and a banded tail that curls once. Upright, looks at you, half a metre tall. One feeler is a feather, the other a comma. Low, wide-set eyes. **A light goes on in his eyes for everything he has understood, none to four**, like windows. The tongue is his mouth: rolled up at rest, a question mark when confused, straight out like a party horn when amazed. Wings hang like a cloak, bark outside, sunset inside, and carry his program when they open. Two arms with mitts, a smaller pair holds his string of six paper tags. Oat, cream and cinnamon, never the player's red. Moods: proud (hands on hips, chin up), confused (head tilted, brows uneven), sleepy (wings as a blanket), scared (small eyes, hides behind his wings, fur on end), amazed. At most 3,000 triangles, moods readable at 120 pixels.

## Great Moths
The same parts, up to 12,000 triangles, a wing sheet of 1,024 to 2,048, patterns in words in `docs/TOWN.md` (25 of them). Three to five eyes on the wings at fixed places, one per idea, two hits each, and a calm field for the program (`sheet.touch`). Sits on the gate, opens slowly, lamps near it go down one by one. Beaten: `uFade` lets it come apart into dust and letters that fly back to their signs. A little sad, never cruel.

## Swarm
At least 400 in two draws, moved in the vertex shader along one path, no outlines. A river out of the bite in the moon: dense in the middle, some break off, specks far away, a few huge black ones at the edges of the picture and never over the path. Letters join it. Keep `Swarm` (`fly, at, update, age, seconds`) and `Theft` (`take, giveBack, update`) from `src/world/swarm.ts`, and the small moths at the lamps (`Flock` in `world/figures.ts`) use the same mesh.

## Next steps
1. Lengthen the wing nets, draw the eyes, look at Comma and work on him in rounds. 2. Give wrong-hook a face and bring it under 900. 3. Paint the kinds. 4. `view.ts`: the same moth on a small see-through canvas for the code screen (`src/stage/stage.ts`, `mothSvg`) and the Mothbook. 5. Great Moths. 6. Swarm. 7. Film, before and after, a moth section in `docs/ART.md`.

## Commands (in the copy)
- Look: `http://127.0.0.1:4170/dev/moth.html?who=wrong-hook&cz=3&state=sit&play`, also `who=all`, `dark`, `dark&lamp=4`, `wall`. Wings flat: `/dev/wings.html?paint`, black: `/dev/wings.html`.
- Pictures: `node .cache/bench.mjs "<address>" <start of name> 1200 800 a= sit='moths[0].state="sit"; step(90); null'`, side by side with `python3 .cache/tile.py out.png 900 2 a.png b.png`.
- The swarm from the opening's camera: `node .cache/swarm-shots.mjs <start of name> [port] [seconds…]`.
- Types: `npx tsc --noEmit -p . | grep -v tools/puzzles`. My sculpted people are kept in `.cache/people-attic`.
