# How things get painted

For everybody who builds something for UNLIT in the painted style. Written by "engine", Monday, December 21, 2026. Since 10:15 PM the whole game looks like this. The bench page is `/dev/paint.html`, the street is `/dev/world.html?paint` (add `&hold` to keep it still).

![the tower](../../shots/engine/33-tower-writing-0.png)

**The idea in four lines.** There's one shared gray picture with 22 painted strips on it (planks, boards, stone, metal, rope, marks and so on, 0.81 MB for the whole town). A strip says where paint is light and dark, where a black line runs, where it's rubbed off and where it's cool. A *colour* says what these four look like. So "mint board" and "coral board" are the same strokes in two paints. The light comes from our lamps, never from the paint.

## 1. A shape becomes a painted piece

You have shapes from the toolbox (`build.ts`, `shape.ts`: beam, rod, lathe, slab, arch). You say once what each kind of thing is painted with. That's all.

```ts
import { Make } from '../src/world/make'

const m = new Make(pen, 3)
m.pieces(pieces, {
  // first: what things are made of. A colour, then a strip
  'painted plank': 'sea board',
  'bare wood':     'wood post',
  iron:            ['iron metal', { wear: 0.8 }],     // the same with more
  'clear glass':   'glass clear',
  // then: what is special about some of them. No paint named = painted like everything made of the same
  sill:            { holds: 'lit' },                  // a ledge
  'key#':          { holds: 'lit' },                  // key0, key1, key2 ...
  'patch-nail':    { under: ['rust', 0.4] },
  'speaker-c':     ['hemp weave', { lay: 'front' }],
})
```

`pieces` is any list of `{ name, S: { p, uv }, of }`: its name, its shape, what it's made of in a word. The Radio Tower's list goes in as it is, see `dev/paint-tower.ts`: 15 materials and 19 special ones paint the whole building. When the shape changes, the paint follows by itself, no line of code changes.

**Which rule counts.** The first that fits:
1. a whole name (`sill`),
2. a name with a number (`'key#'`),
3. the beginning of a name (`sill` also finds `sill-back`), or its end with a star (`'*-heater'`), the longest first,
4. what it's made of (`iron`).

Careful with short beginnings: `lid` also finds `lid-knee`. If something looks odd, that's mostly why.

**The tower paints itself.** The bench page takes its rules and marks from the tower's own copy, `tower/tower/src/paint.ts`: `RULES` as above, and `MARKS` as a list, `['mark', 'rust', [-3.5, 9.1], { size: 0.7 }]` or `['foot', 'tide', [-2.4, 1.1], [2.5, 1.1]]`. Change it, reload the page, nobody has to wait for the engine.

**What you can add** in the second part:

| word | what it does | normal |
|---|---|---|
| `wear` | how much paint is rubbed off, 0 to 2 | 1 |
| `lines` | how many of the black lines are drawn, 0 to 2 | 1 |
| `ink` | how fat its outline is, 0 to 2 | 1 |
| `holds` | `true`: you can always stand on it. `'lit'`: only when it's lit | no |
| `end` | the colour of its sawn ends | bare wood on wood |
| `under` | a mark that hangs below it, and how big: `['rust', 0.6]` | none |
| `lay` | new paper, seen from the `'front'`, `'side'` or `'above'`. For cloth and glass turned on a lathe, where the paper would run round in rings | off |
| `own` | a picture from the building's own sheet, see 6 | none |
| `seed` | another look of the same strip | by chance |

A colour can also be any plain one: `'#7a3b2a skin'`. The six paints are mixed from it.

**Two flat words.** `'glass plain'` is one flat colour without strokes (a heating wire, a bead). `'glass clear'` is round glass you see through: it draws its own black border, a pale line beside it and a bent window in it, and what stands inside shows.

**Things that shine by themselves** get the colour `glass` (a dial, a window). They're dull blue in the dark and glow when the light reaches them.

## 2. The names

Strips: `shots/engine/names/strips.png`, colours: `shots/engine/names/colours.png`, marks: `shots/engine/names/marks.png`.

![strips](../../shots/engine/names/strips.png)

| for | strip |
|---|---|
| bare planks, shelves, signs | `plank` |
| crooked beams, posts, branches | `post` |
| painted wood | `board` |
| one flat face that should look like many planks | `planks`, `boards` |
| cut stones, steps, kerb | `stone` |
| walls of big stones | `blocks` |
| the ground | `cobble`, through `m.ground` |
| house walls | `plaster`, bricks only as a mark where plaster fell off, `brick` for a chimney |
| roofs | `tile`, through `m.tiles` |
| iron, brass, copper | `metal` |
| smooth things: clay, ivory, leather, enamel | `skin` |
| rope, wire with cloth on it | `rope` |
| flags, awnings, curtains | `cloth` |
| coarse cloth: loudspeaker, sacks, armchair | `weave` |

![colours](../../shots/engine/names/colours.png)

## 3. What a shape needs

1. Three corners for every triangle, turning so that the outside is outside.
2. Paper for every corner, in **metres**: `u` along the grain, `v` across it. The toolbox does that. Don't squeeze it to 0..1, the strokes would grow with the piece.
3. Edges broken by a narrow slanted face, 2 to 5 cm. That's where the pale worn edge and the dark one are painted. A sharp corner gets neither.
4. One real piece for every plank, stone, bolt. A piece gets its own outline, its own strip and its own ends.
5. No thin sheets seen from both sides, unless the piece says `twoSided`.

Found out from the shape alone, so nobody has to say it: which faces belong together, where the sawn ends are, which edges look up to the moon (pale, worn) and which look down (dark), what's round.

**Don't model or paint these, they come by themselves:** the black outline (thicker below and where things overlap, thinner far away), the dark band under everything that sticks out, the shadow of the street, the warm brushed rings round a lamp, the thin violet edge the moon draws at night, the light in the cuts of the wood when we stand close.

## 4. Ledges: "this one carries you"

`holds` draws one pale line along the front of the top, and only there: wood worn bare by boots, wider here and thinner there, never brighter than the wood round a lamp (a straight white one looked like neon from afar).
- `holds: 'lit'`: lit it's warm and whole, dark it's pale and dashed. That's a ledge that carries you only with light.
- `holds: true`: always one whole line.

Lay nothing over that front edge. On the Radio Tower the lace hangs over the roof's edge and hides the line, so there the lace has `holds: 'lit'` itself. That works on a picture from the own sheet too.

## 5. Marks, laid on by hand

Every building gets about a dozen, small, and never the same row twice. **Two numbers** are enough: where you see it from the front, x and y in metres. The mark is thrown at the building like a wet sheet and lies down on whatever it hits, over bumps and joints, and stops where the thing stops. What runs along a foot (`m.foot`) lies on everything it meets and runs out at its two ends.

```ts
m.mark('rust',  [-3.5, 9.1])                          // hangs from there
m.mark('stain', [1.7, 2.1], { size: 1.2, k: 0.8 })    // k: how strong
m.mark('flake', [7.6, 2.3], { flip: true, turn: 8 })  // plaster fallen off, bricks under it
m.mark('chip',  [1, 0.9, 0.06], { on: [0, 0, 1] })    // three numbers: flat, exactly there
m.foot('moss',  [2.3, 0], [4.4, 0], { high: 0.8 })    // along the foot, from here to there
m.foot('tide',  [-2.4, 1.1], [2.5, 1.1])
```

![marks](../../shots/engine/names/marks.png)

A mark must lie on something that isn't its own colour. Rust on brown wood is nearly lost, on iron and blue paint it sings.

## 6. A building's own sheet

One per building, for what makes it itself: dial, sign, lace, chalk. 1024 x 512 dots in full colour with a see-through ground, 5.5 x 2.75 metres, so 186 dots to the metre everywhere. In the game 60 KB at most. Six of them lie on the chip at the same time, the one that wasn't needed for the longest makes room.

```ts
m.own('tower', { dial: [0, 0, 4.12, 2.06], plate: [0.02, 2.12, 1.48, 0.38], days: [0.02, 0.02, 0.52, 0.26] })   // left, top, wide, high, in metres

'dial-glass': { own: true }        // this piece's paper already is its place on the sheet
sign:         { own: 'plate' }     // this picture covers the front of the piece, and hangs crooked when the piece does
m.mark('days', [-2.45, 8.4])       // or thrown at the building like every mark
```

On something that shines (`glass`) the picture shines too: dull blue in the dark, warm when the light reaches it. Pack it with `node tools/paint/own.ts tower <picture.png>`. The bench page shows the tower's png directly, so a new version is there after a reload.

## 7. Short calls without the toolbox

All in metres, all with the same words at the end (`mat`, `paint`, `wear`, `lines`, `ink`, `holds`):

```ts
m.plank([0, 1, 0], [2, 1, 0], 0.26, 0.05, { mat: 'mint', paint: 'board', sag: 0.02 })  // from, to, wide, thick
m.post([0, 0, 0], [0.1, 2.4, 0], 0.09, { crooked: 0.05 })
m.stone(0, 0, 0,  0.8, 0.4, 0.5)
m.rope([a, b, c], 0.03)      m.coil([0, 1, 0], 0.13, 0.03, 4)
m.tiles(a, b, c, d)          m.cloth((x, y) => [...], { long: 2, wide: 3, stripes: 7 })
m.barrel(0, 0, 0)            m.turned([[0.2, 0], [0.3, 0.4], [0.1, 0.5]], 16, { mat: 'coral', paint: 'skin' })
m.ground(-13, 13, -3, 3, { near: [[2, 1, 1.6]] })    // few stones drawn, more of them near [x, z, how far]
m.under(x, y, z, wide, deep) m.glow(x, y, z, r)      // a soft dark on the ground, a lamp's glow
```

The pen has one more, `p.plank(low, high)`: one long board bent round something, like the side of a boat, between a lower and an upper line with as many points. The grain runs along it without a seam.

## 8. How to look at it

`/dev/paint.html?what=tower|row|plank|names` and these, in any mix:

| word | |
|---|---|
| `light=` | `lit`, `half`, `dark`, `day` |
| `show=` | `finished`, `paint` (no light), `gray` (no paint) |
| `cam=` | `game` (the street), `write&floor=0..3`, `near`, `close&at=&dist=&up=&aim=` |
| `eye=x,y,z&look=x,y,z&fov=` | any place |
| `lan=x&lany=y` | our lantern stands there |
| `q=0..5` | the level for weak and strong computers |
| `run` | slides past |

`what=tower&bare` leaves the marks away.

## 9. The evening, the sky and the sea

- **The evening.** `uDusk` is 1 and `uTown` .07 in the game, so the lamps do the work. A lamp is half as bright at .38 of its reach and a fifth at twice that (`paint/light.ts`). Our lantern is the brightest thing in the street. Bodies (`paint/body.ts`) copy the same sum on the processor: whoever changes one has to change the other.
- **Three lanterns, three places.** `ink.shared.uLantern` is ours, `ink.shared.uOther` the second player's, `ink.shared.uHost` that of whoever lives here and calls from the door (place and reach, off is `0,-999,0,.01`). The names are in `CARRIED` in `paint/light.ts`, and `ink.carry(at, reach, middle, who)` fills them. Nobody ever writes into somebody else's place: as long as two shared one, somebody always stood in the dark beside their own burning lamp. Walls and stones get the light of all three, a body the one that reaches furthest over it, and a person is asked once for all their pieces (`Stand.whole`), so a jacket and a head never disagree. Only ours throws shadows.
- **The night** (`paint/night.ts`) reads one gray sheet, `public/assets/paint/sky.webp`, painted by `tools/paint/sky.py` (about two minutes): clouds, brush strokes and the moon as a ball with balls bitten out of it. The colours are the four inks of each island. The clouds drift .03 degrees a second, the silver edge always looks at the moon.
- **The sea** is one sum of twelve real waves (`src/physics/sea.ts`), and everybody asks the same one: the picture (`paint/sea.ts`) and whatever swims. `sea.height(x, z)` says how high the water stands there now, `sea.slope(x, z)` how steep it is. The quay wall throws the waves back, so at the stone they're twice as high. The first 30 m in front of a wall are a real skin that goes up and down, further out it's flat and only painted. Sky, town, hulls, moon and lamps are mirrored, worked out for every dot, nothing is drawn. Up to y 1.5 stone and wood are painted wet (`paint/shaders.ts`).
- **Something that swims.** Put a `Floating` into `sea.floats` (place, half its length and width, how high, its color) and it gets rings, stands in the mirror, and with `open: true` the water stays out of it. Take it out again when you leave. How it moves is `src/physics/boat.ts`: weight, its own beat, ropes that only pull when they're tight. The boats themselves are in `src/world/boats.ts`, one line each in `HARBOUR`. A boat nobody sees rests and costs nothing.
- **Old patterns** (stripes, zigzag, letters) keep the old shader. For stripes there's `k.striped`, for paper lanterns `k.paper`, both painted.
- A missing sheet never stops the game: without `sky.webp` the old sky stays, without `strips.webp` the old look.
- The server only knows the files in `public/` that were there when it started. A new sheet needs a new start, or it comes back as a web page ("could not be decoded").

**What it costs**, Saltwick, all lit, 1280 by 720, everybody's pieces in, 11:03 PM: our code 2 to 4 ms a picture with the processor slowed six times (one in ten up to 9 ms), the chip of this Mac .8 ms at level 0, 1.4 at level 1, 2.3 at level 3. A weak laptop hasn't been measured, only this Mac slowed down, and a browser can't slow the chip.

Each lantern is counted by itself, never the middle between two. Light: what lands from the strongest, plus a third of the others, because the eye gets used to it. Mirror: a lacquered door shows every lamp where it hangs. With the average direction of two lanterns there was a lamp in the middle that nobody carried: a blue door turned white, and along the border of one light a white line ran across the wood.

## 10. Not there yet

- Nothing splashes when a wave slaps into a corner, and no water runs back down the wall.
- Only Saltwick has a harbour. On the other islands the sea lies behind the houses.
- The second player's lantern throws no shadows.
- `half` in `World.usePaint` (a quarter of the memory) is built but nobody switches it on.
