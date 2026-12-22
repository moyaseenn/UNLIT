# The check that nothing floats, paused December 21, 2026, 6:20 PM

**Where it stands.** The named mistakes on the pier are fixed and in main (512001c). The check itself can't find anything yet: only its first part exists (it writes down every shape that gets drawn). No test, not in the build, ART.md untouched. Every open mistake below comes from reading the code and looking at pictures, not from a check.
Brief: `/Users/yaseenmo/Developer/unlit-try/BRIEF-attached.md`. Copy: `/Users/yaseenmo/Developer/unlit-try/attached`, port 4185. It type-checks, 31 tests pass.

## Only in my copy, not in main yet
- `tools/world/attached/watch.ts`: listens to the pen and the kit from outside. Per shape: kind, triangles in world metres, middle line and thickness of a rope or pipe, cloth or leaf, part of the street or not, which helper drew it, and the call stack. Run once over all 221 places: 113,050 shapes, 2.3 million triangles, 169 names, 0.8 seconds. Nobody uses it yet.
- `src/world/pen.ts`: `p.flies(why, draw)`, for the few things that may touch nothing. Not used yet either.
- `tools/world/close.mjs`: close-up pictures in a place's own metres. My camera lists are in `/Users/yaseenmo/Developer/unlit-try/shots/attached/lists/`, before and after pictures next to them. After-pictures 11 and 12 (Radio Tower) still show the old state, 5 needs a new one.

## How it's going to work (short files in `tools/world/attached/`)
1. `touch.ts`: real distances between triangles, a tree per shape, a grid over the island. Touching means closer than 0.025 m. Boxes and slabs are drawn without a back, so close them first, or a thing behind them seems to float.
2. `town.ts`: a whole island at once, because neighbours hold each other's ropes. `build()` for every place, plus what `Place` in `world.ts` adds: `moves` at rest and a bit later, the lift low, middle and high, gulls, owners at all five levels and `set.people` (real `Folk` with `Bones`, both run without a page), the rails of real `Answer`s, letters. If a `SetPiece`, `Front` or `Island` has a key it doesn't know, it stops and says so.
3. The ground is everything drawn with `shared = 1`, the sea (world y under 0), and what is out of sight behind the street. From there it walks from shape to shape. Cloth and leaves hold up only their own kind.
4. `rules.ts`, one short function each:
   - floats: no chain down to the ground.
   - loose end: the last 0.15 m of a rope or wire touches nothing, or only something that hangs on that same rope. Poles may end in the air at the top. A stiff bar that stops less than 0.35 m before something is a mistake.
   - stub: a hard piece over 0.25 m that only touches at its top. Lamps, bells, chains and a long low skirt under a ledge are fine.
   - one-sided: anything wider than 1.4 m whose holds are all on one side of its middle. Signs need a hold in each half.
   - lamp: held at its top or its foot, not at its side. A glow needs a lamp in its middle.
   - off its line: a flag, lantern or shirt of a garland has to touch that garland's own rope.
   - covered letter: from straight in front and 3 m to each side at the street's height, and from the stage camera for the answers. Over the edge: no board behind a letter. Letter widths can be read from `sign.woff2` (brotli is in Node, `hmtx` and `cmap` are easy to read).
   - cut off: a rope that goes in one side of a wall and out the other, a lamp, sign, window or cloth partly inside something solid.
   - people: feet on something, body not in a wall, not behind a letter.
5. A finding says what, file and line, place, metres, and how far the nearest thing is. Line numbers in the stack are those of the stripped file (kit.ts:824 of 497), so they have to be mapped back first.
6. `tests/attached.test.ts`: the ten old mistakes as they were (`git show 512001c~1:src/world/islands/pier.ts`, same for `kit.ts`), and new ones: two ropes tied only to each other, a knot in the air, a sign held on one side, a lamp stuck in a wall sideways, a strut 0.1 short, a rope through a house, a flag beside its rope but touching a wall, feet 0.1 above the ground, a glow without a lamp, a word wider than its board.

## Open mistakes, by where they come from
| What | Saltwick | Deepwick | Cogwick | Foxwick | Starwick | Dawnwick |
|---|---|---|---|---|---|---|
| Name covered by brackets of the first ledge (`ledge` console) | 10 and Radio Tower | 8 | 8 | 5 | 11 | 6 |
| Name covered at both ends by the ledge's white arch (`ledge` arch) | 13 | 18 | 2 | 3 | 8 | 6 |
| Struts under the second ledge stop 0.1 before the wall | 16 and Radio Tower | 14 | 14 | 4 | 13 | 6 |
| Beacon with a crown: the knob hangs above the spikes | 8 | 15 | 8 | 4 | 14 | 4 |
| Arch between two houses ends in the air on one side (`gap` arch) | 7 | 11 | 10 | 0 | 10 | 0 |
| Washing in the alley tied a metre above its walls (`gap` alley) | 8 | 14 | 6 | 0 | 0 | 0 |
| Two paper lanterns by the tree hang from nothing (`gap` tree) | 3 | 3 | 0 | 5 | 0 | 5 |
| Garland over the water tied to nothing (`near` lines) | 3 | 6 | 2 | 4 | 0 | 0 |
| Roofs and cypresses close to the camera stand on nothing (`near`) | 16 | 9 | 0 | 0 | 0 | 7 |
| Well: lantern hangs from nothing. Belvedere: lantern 0.08 under its ceiling | 3 | 3 | 2 | 1 | 3 | 1 |
- Everywhere: the houses behind start up to 2.7 m above the street and reach only 1.3 m further down, so from below they hang in the sky (`behind`, `lists/turns.json` shows it). Give them a foot of about 8 m.
- Everywhere: the rails the answers hang from reach back to z 0, but the upper walls stand at -0.1, -0.2 or further back. An owner on the first ledge stands behind the letters (`OWNER[1]`). Windows on `dome` houses stand up to 0.08 in front of the leaning wall.
- Saltwick: 5 places with masts and no boat under them, 2 with net strings that end in the air (`gap` nets). Radio Tower: the mast's right foot stands beside the roof.
- Fix for the names: hang the board in front, under the ledge's front edge, on two short chains (z 1.12 to 1.24). Give `ledge` the depth of the wall behind it, so brackets and struts reach it.

## Next step and commands
Write `touch.ts`, then "floats" alone over Saltwick, and look at what it says before writing more rules.
- Load the town in Node: `import { runnerImport } from 'vite'`, then `(await runnerImport('/abs/file.ts', { root, configFile: false, logLevel: 'error' })).module`. In the command and in the test the same module.
- `npx tsc --noEmit`, `npx vitest run`, `node tools/world/close.mjs <out folder> <list.json> [names]`, `python3 tools/fronts/sheet.py out.png <columns> <width> <files>`
