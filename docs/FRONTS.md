# Drawing a building

Every building in the Six Wicks is one drawing, made by hand, in code: `src/world/fronts/<lesson id>.ts`. The player sees it twice. First as a black shape under the moon, drawn only in pale lines. Then, floor by floor, in full colour as their own programs light it. They climb it with their feet, so it is a level too.

Read first, in this order: `src/world/lot.ts` (where the ledges are), `src/world/fronts/65-strings.ts` (the Radio Tower, the model to match), `src/world/blocks.ts` (shared climbable parts), `src/world/kit.ts` (windows, doors, awnings, roofs, lamps…), `src/world/pen.ts` (the pen). Then the building's own file, `src/content/town/places/<id>.ts`: its `kind`, its three `features`, what is `alive` about it, its `gift`, its owner. Those features are promises made to the player in words. All three have to be visible in the drawing, and `alive` has to move.

## What makes one good

1. **You know what it is from its black shape alone.** Not a box with a sign. The water tower is a fat tank on thin legs, the bakery is a loaf, the clock mender's house is a clock with a door in it. Pick the one object this place is about and make it enormous. Two buildings that could be swapped without anybody noticing are both wrong.
2. **Three sizes of shape.** One giant thing, a handful of middle things, a few tiny ones that reward a second look (a cat, a mug on a sill, a ladder with one rung missing). Mostly empty, calm surface between them. Detail everywhere is noise.
3. **One joke or one small story**, told only with things. Never with explaining words.
4. **Crooked by hand.** Things lean, sag, bulge, are patched. `p.warp`, `p.rz(0.03)`, sagging roofs, a chimney that isn't straight. Nothing in this town was drawn with a ruler. (The ledges are the exception: flat and exact.)
5. **It changes when it wakes up.** Windows warm, smoke, one or two parts that start to move. In the dark it should look a little sad and very drawable, in the light like the best shop in the world.

## The rules the climb depends on

All in the building's own metres: x along the street (0 = middle), y up from the pavement, z out from the wall towards the reader. **Always draw it unmirrored** (door on the right). The street mirrors half of them by itself.

| what | where |
|---|---|
| door | x 3.45, about 1.2 wide |
| LOW terrace | x 1.7 to 5.2, top at y 3.6 |
| HIGH terrace | x -5.2 to -1.7, top at y 7.2 |
| ROOF deck | x -3 to 3, top at y 10.8 |
| PERCH and beacon | x -0.9 to 0.9, top at y 14.4, the lamp hangs at y 15.9 |
| first answer | x -5.1 to 1.3, y 0.25 to 3.6 |
| second answer | x -3.2 to 3.2, y 3.85 to 7.2 |
| third answer | x -1.3 to 5.1, y 7.45 to 10.8 |
| beacon's answer | x -3.2 to 3.2, y 11 to 14.4 |

- Terraces, deck and perch reach from the wall to z 1.5 and are drawn with `ledge` / `terraces`, `deck`, `perch` or `mast`, because those also draw the dashed line that stands for them in the dark. You choose their look (`mat`, `edge`, `under`, `round`, `lip`) and may add to them, but their tops stay exactly where they are.
- **Answers hang at z 0.84 to 1.14 in front of the wall.** In those four areas nothing of the building may come further out than z 0.7, and what is behind them has to be calm: a plain wall, a big smooth shape, or open sky. No windows, no lettering, no busy pattern right behind an answer. Brick (`PAT.brick`) is fine, it only draws a few bricks.
- People walk along the ledges between z 0.42 and 1.28, so nothing stands there up to 1.7 m. Pots and lamps go against the wall (z < 0.4) or hang.
- The street in front stays free from z 1.25 to 4.4 up to 2.2 m. Steps, a mat, a small thing beside the door up to z 1.2 are fine.
- Keep a strip of 0.5 m free at x 1.75 on the street, x 2.1 on LOW and x -2.1 on HIGH, from the wall outwards. The lamp is plugged in there.
- Nothing wider than x ±5.7 (±6.6 above 9 m), nothing further out than z 2.2, nothing higher than about 19.
- Everything else is yours. There does not have to be a wall, a storey or a roof. A ship, a windmill, a teapot, a tree, a pile of suitcases all work as long as the ledges are attached to something believable.
- `nameplate(k, name)` puts the name over the door. Or paint it anywhere it can be read from the street with `k.words` / `k.board`, at least 0.36 tall. No other readable words, at most one or two like OPEN, and never real brands, code, or numbers that could be an answer.
- The beacon lamp is always `lampHouse` (inside `mast` or on its own over your own pole). It looks the same on every roof in the world, because it means the same.

## Light

**Changed on December 21: read section 1 of `docs/ART.md` first, it wins.** A lit building is a building at night with a few good lamps on it, not a building by day. Two or three lamps a floor at most, where somebody would really hang one, and real dark between them. Their light falls off in painted steps, and only the ledges keep a clean bright edge everywhere. `k.lamp(x, y, z, reach, halo)` is one light, halo 0 for an invisible one, which is only for the inside of a room or a doorway. Hanging lanterns (`k.lantern`, `k.paper`, `k.garland` with a reach) bring their own. `k.spill` is the warm patch a door or window throws on the pavement.

The black line round everything is drawn by the renderer, from edges between surfaces. You never draw outlines. A part gets its own line when it has its own `p.ink(...)` call (each call starts a new part). Two shapes that should melt together share one id: `const id = p.id; … p.id = id`. Things thinner than 0.03 m vanish in the street view.

Every material knows its night and day colours. `p.ink('cream', PAT.brick, 'coral')` = colour, pattern, second colour. Materials: walls and trims `cream bone coral rose mustard mint teal brick plum`, structure `stone wood iron sand`, plants `leaf bloom`, cloth `cloth`, light `pane paneMint paneDark glass fire hearth glow`, and the islands' own `jade moss rock copper steel violet lime ice silver gold snow`. Never invent hex colours, never add a material.

| island | walls and trims | what the place is made of |
|---|---|---|
| Saltwick, harbour town (amber) | cream, rose, coral, mustard, mint, teal, plum | plaster, domes, arches, tiled roofs, awnings, rope, boats |
| Deepwick, a city down a well (jade) | jade, mint, teal, bone, rock, gold, plum | carved rock, keyhole arches, chains, water, moss, roots, glow-worms |
| Cogwick, a clockwork tower (copper, rose) | copper, rose, brick, steel, gold, cream | iron, rivets, gears, pipes, steam, pendulums, moulds |
| Foxwick, a night fair (violet, lime) | violet, lime, plum, rose, cream, gold | tents, striped cloth, painted boards, bulbs, curtains, paper foxes |
| Starwick, an observatory (ice, silver) | ice, silver, snow, steel, violet, gold | glass, brass rings, lenses, arches, thin columns, stars |
| Dawnwick, the mountain of lanterns (gold) | gold, cream, bone, brick, rose, plum, coral | paper walls, dark beams, stacked roofs, stone, lanterns, old trees |

Two or three wall colours per building, one accent, the rest quiet. Neighbours should not match: the row is listed in `src/content/path.ts`, look at the ones next to yours.

## Things that move

`moves: [{ at: [x, y, z], draw(p) {…}, move(g, t) {…} }]`. `draw` gets a bare pen with 0,0,0 at `at`, `g` is that part's own Group, `t` is the seconds since the light reached it (0 while it is dark: leave it in its resting pose, or hide it if it is made of light). At most 8 of them, up to 600 triangles each, no allocation in `move`. Small, slow and characterful beats busy. `p.sway = 0.3` makes leaves and cloth move in the wind on their own.

## The size of it

Aim for 5,000 to 11,000 triangles, never more than 16,000. Spheres and tubes are what costs: use low `seg` and `sides` for small things.

## How to work

The bench server is already running on port 4176. Never start, stop or restart one.

    node tools/fronts/look.mjs <id>                 one sheet: whole building dark and lit, the street view dark and lit, all four climbs, plus the contract report
    node tools/fronts/look.mjs <id> whole lit       single pictures at full size (dark lit whole wholedark climb0 climb1 climb2 climb3)
    node tools/fronts/look.mjs <id> film            six moments of the lit building, to see the moving parts
    node tools/fronts/look.mjs <id> report          only the report

1. Decide the giant thing. Write down its silhouette in one sentence. If the sentence could be about another building in the same street, decide again.
2. Block it in with big shapes only, look at the dark whole picture, fix proportions there. Most drawings are won or lost here.
3. Add the middle things, the lamps, the colours. Look at the lit pictures, first in gray. Half of the building in the dark is right. If the letters, the ledges and the door don't lead, move the lamps, don't add any.
4. Add the small things and the moves. Look at the film.
5. Look at each picture as an art director who has never seen the building: is it charming, is it clear, is it crooked in the right way, does an answer in front of it read at once? Fix the worst thing. Do this at least four times.
6. `node tools/fronts/look.mjs <id>` must end with "The contract holds."

Each file starts with one comment line: the building's name and the idea of the drawing in one sentence. Write tight code: loops for repeated things, small helper functions in the same file, no dead code. Only touch your own files under `src/world/fronts/`. If a shared part is broken or missing something, say so in your report instead of changing it.
