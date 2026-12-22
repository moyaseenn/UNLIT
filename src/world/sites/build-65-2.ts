// The Stair Organ: a street organ as big as a house, and every note it plays comes up out of the ground as a stair, as high as its number.
// The tune hangs on the roll as holes, each one right above its stair. A striped rope says how high a stair may go (`top`), a red hand on the left pole how far
// everything moves up (`up`). The wind that lifts a stair also blows its pipe: the 1 is the longest and the deepest, the 8 is half as long and sounds an octave higher.
// A stair sits on air like a real one would, so the higher it stands the softer it is, and it gives when somebody lands on it. docs/research/real/stair-organ.md has the numbers.
import { Group, Mesh } from 'three'
import type { Json } from '../../engine/types'
import { noise } from '../../audio/noise'
import type { Ledge } from '../../move/body'
import { gust, leanOf } from '../../physics/wind'
import type { Kit } from '../kit'
import { Make } from '../make'
import { painted } from '../nights'
import type { Folk } from '../people'
import type { V3 } from '../pen'
import { LIT } from '../prop'
import { arch, beam, bolt, lathe, rod } from '../fronts/tower/build'
import { cord, loaf, wood, type WoodOpt } from '../fronts/tower/forms'
import { FACE } from '../fronts/tower/kit'
import { plane } from '../fronts/tower/plane'
import { Lens, type Frame } from '../shot'
import { yawAt, type Lot } from '../strip'
import type { World } from '../world'
import { piece, type Act, type Kept, type SiteDef, type Thing } from './site'

/** one number is this much of a stair: low enough to walk up when the next note is one higher */
const STEP = 0.3
/** the stairs: how many there are, where the middle of the first one is, how far apart, how wide, how deep they lie, and the highest number they can do */
const N = 6, X0 = -0.9, PITCH = 0.56, WIDE = 0.53, NEAR = 2.06, FAR = 1.16, MIDZ = (NEAR + FAR) / 2, MOST = 14
const at = (k: number): number => X0 + k * PITCH
/** a stair catches whoever has their middle a bit less than a hand beyond its edge. The body itself reaches 32 cm further than a ledge (move/body.ts), and with that nobody stands in the air over the next stair */
const EDGE = PITCH / 2 - 0.2
/** the case behind them, the poles beside them, the roll with the tune, where the pipes stand, and the lantern */
const L = -1.5, R = 2.52, MID = (L + R) / 2, BACK = -1.5, ROLL = [3.22, 3.94] as const, FEET = 4.6, POLE = [-1.34, 2.36] as const, MAST: V3 = [2.14, 6.42, -0.95]
/** the wheel Kofi turns, and the bellows over his head */
const WHEEL: V3 = [-2.26, 1.12, -0.34], RIM = 0.6, CRANK = 0.26, LOFT = 2.72, BAG: V3 = [-2.36, LOFT + 0.09, -0.95]
/** the house behind the bellows, where Kofi's aunt lives: its corners, the floor of her balcony, and the middle of her door */
const HOME = { x0: -4.75, x1: -1.64, z: -1.74, deep: -3.4, eaves: 6.42 }, FLOOR = 4.22, DOOR = -2.72, HALF = 0.47, SPRING = FLOOR + 1.46, RAIL = -0.8
const DEG = Math.PI / 180, OPEN: [false, false] = [false, false]
/** do re mi as the real scale has them: how many times faster each one swings than the 1. Twice as fast is an octave higher, in a pipe half as long */
const SCALE = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8]
const times = (n: number): number => SCALE[(n - 1) % 7]! * 2 ** Math.floor((n - 1) / 7)
/** pipe n, 1 to 14. It gets thinner more slowly than shorter, half as thick only every 17th half step, or the high ones would do nothing but hiss */
const long = (n: number): number => 2.35 / times(n), fat = (n: number): number => 0.152 / times(n) ** 0.75
const pipeAt: number[] = []; { let x = L + 0.2; for (let n = 1; n <= MOST; n++) { x += fat(n); pipeAt[n] = x; x += fat(n) + 0.05 } }
/** where a note's hole sits on the roll: the higher the number, the further up */
const hole = (v: number): number => ROLL[0] + 0.07 + ((v - 1) / (MOST - 1)) * (ROLL[1] - ROLL[0] - 0.14)

type Shape = ReturnType<typeof rod>
type List = { name: string; S: Shape }[]
const PLANK = { wear: 0.35, lines: 0.5, ink: 1.4 }
const RULES: Record<string, string | [string, object]> = {
  teal: ['#1f6f73 planks', PLANK], coral: ['#b8543a planks', { wear: 0.4, lines: 0.5, ink: 1.4 }], cream: ['#e6d2a2 planks', { wear: 0.35, lines: 0.35, ink: 1.4 }], bone: ['#f0dfb8 planks', { wear: 0.4, lines: 0.3, ink: 1.4 }], board: ['#3b2a56 planks', { wear: 0.3, lines: 0.5 }], lip: ['#2a1a33 plain', { ink: 0 }],
  oak: ['#b36d3d planks', { wear: 0.25, lines: 0.42, ink: 1.4 }], pale: ['#d9a05c planks', { wear: 0.3, lines: 0.42, ink: 1.4 }], pine: ['#c98d4e planks', { wear: 0.3, lines: 0.5, ink: 1.4 }], brass: ['brass metal', { wear: 0.25, lines: 0.4 }], iron: ['iron metal', { wear: 0.4, lines: 0.4 }],
  stone: ['#8f8465 stone', { ink: 1.7, wear: 0.5, lines: 0.5 }], paper: ['#c9a671 skin', { wear: 0.35, lines: 0.12, ink: 1.4 }], line: ['#a5814e plain', { ink: 0 }], hole: ['#2a1a33 plain', { ink: 0 }], tin: ['#cdd4da metal', { wear: 0.3, lines: 0.35, ink: 1.2 }],
  glass: ['glass skin', { lines: 0 }], leather: ['#8a3b2e cloth', { lines: 0.5 }], rope: ['#f0dfb8 rope', { ink: 1 }], stripe: ['#d2503f rope', { ink: 1 }], plate: ['#f6e6c0 skin', { wear: 0.3, lines: 0.1, ink: 1.4 }], red: ['#d2503f planks', { wear: 0.3, lines: 0.2, ink: 1.4 }],
  wall: ['#a8644e plaster', { wear: 0.55, lines: 0.4 }], timber: ['#8a5230 planks', { wear: 0.35, lines: 0.5, ink: 1.4 }], leaf: ['#2f8a80 planks', PLANK], room: ['#7a3d38 planks', { wear: 0.2, lines: 0.3 }],
  'ribbon-0': ['coral cloth', { lines: 0.3 }], 'ribbon-1': ['mustard cloth', { lines: 0.3 }], 'ribbon-2': ['mint cloth', { lines: 0.3 }],
}
const INK = 0x2a1440, PALE = 0xf6e6c0
/** a straight piece of timber from a to b */
const bar = (a: V3, b: V3, w: number, d: number, face: V3 = [0, 0, 1], o: WoodOpt = {}): Shape => wood([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], w, d, face, { seed: a.join() + b.join(), n: 2, edge: 0.02, crooked: 0.008, chip: 0.02, ...o })
/** a flat piece cut out of a board, its front looking at the reader */
const cut = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, round = 0.012): Shape => loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, round)
/** a round one */
const disc = (r: number, z0: number, z1: number, squash = 1): Shape => loaf(FACE, Array.from({ length: 18 }, (_, q): [number, number] => [Math.cos(q * 20 * DEG) * r, Math.sin(q * 20 * DEG) * r * squash]), z0, z1, Math.min(0.01, r * 0.1))

function draw(k: Kit): void {
  if (!k.p.paint) return
  const m = new Make(k.p, 57), list: List = [], add = (name: string, S: Shape): void => { list.push({ name, S }) }
  m.stone(-3.42, -0.4, BACK - 0.25, R + 0.3, 0.13, -0.02)
  // the case: boards behind, four posts with turned columns on them, an arch in each of the three fields and in it wooden pipes that got too old to stand in front
  for (let i = 0; i < 8; i++) { const w = (R - L) / 8, x = L + w * (i + 0.5); add('teal-back', bar([x, 0.12, -0.56], [x, FEET - 0.2, -0.56], w - 0.012, 0.07)) }
  for (const x of [L + 0.05, R - 0.05]) add('teal-side', bar([x, 0.12, (BACK - 0.5) / 2], [x, FEET - 0.2, (BACK - 0.5) / 2], -BACK - 0.4, 0.09, [1, 0, 0]))
  const field = (R - L) / 3
  for (let i = 0; i < 4; i++) {
    const x = L + field * i; add('coral-post', bar([x, 0.12, -0.42], [x, ROLL[0] - 0.08, -0.42], 0.26, 0.24))
    add('bone-column', lathe([[0.11, 0.3], [0.12, 0.36], [0.075, 0.44], [0.085, 0.8], [0.095, 1.5], [0.08, 2.5], [0.075, 2.62], [0.115, 2.7], [0.12, 2.78], [0.07, 2.82]], 10, 0, x, -0.26))
    for (const y of [0.4, 2.66]) add('brass-ring', lathe([[0.09, y - 0.03], [0.112, y], [0.09, y + 0.03]], 10, 0, x, -0.26))
  }
  for (const y of [0.24, ROLL[0] - 0.16]) add('coral-rail', bar([L - 0.12, y, -0.36], [R + 0.12, y, -0.36], 0.2, 0.3))
  for (let i = 0; i < 3; i++) {
    const x = L + field * (i + 0.5); add('bone-arch', arch(FACE, x, 2.1, 0.44, 0.56, -0.5, -0.4, -90, 90, 14)); add('brass-key', bolt([x, 2.62, -0.36], [0, 0, 1], 0.1))
    for (const s of [-1, 1]) add('bone-leg', bar([x + s * 0.5, 0.34, -0.45], [x + s * 0.5, 2.12, -0.45], 0.12, 0.1))
    for (let q = 0; q < 4; q++) { const u = x - 0.3 + q * 0.2, h = [1.5, 1.86, 1.7, 1.34][(q + i) % 4]!; add('pine-old', beam([u, 0.34, -0.48], [u, 0.34 + h, -0.48], 0.15, 0.1, [0, 0, 1], { bevel: 0.012 })); add('lip', cut(u - 0.045, 0.58, u + 0.045, 0.66, -0.43, -0.424, 0.002)) }
  }
  // the roll the tune hangs on, wound from one side to the other
  add('teal-roll', bar([L, (ROLL[0] + ROLL[1]) / 2, -0.4], [R, (ROLL[0] + ROLL[1]) / 2, -0.4], ROLL[1] - ROLL[0] + 0.18, 0.22)); add('paper', cut(L + 0.22, ROLL[0], R - 0.22, ROLL[1], -0.27, -0.25, 0.004))
  for (let n = 1; n <= MOST; n++) add('line', cut(L + 0.26, hole(n) - 0.004, R - 0.26, hole(n) + 0.004, -0.249, -0.246, 0.001))
  for (const x of [L + 0.14, R - 0.14]) {
    add('paper-wound', lathe([[0.12, ROLL[0] - 0.02], [0.12, ROLL[1] + 0.02]], 12, 0, x, -0.2))
    for (const [a, b] of [[ROLL[0] - 0.13, ROLL[0] - 0.02], [ROLL[1] + 0.02, ROLL[1] + 0.13]] as const) add('brass-cap', lathe([[0.15, a], [0.165, (a + b) / 2], [0.15, b]], 12, 0, x, -0.2, { capTop: true, capBottom: true }))
  }
  // two little lamps on bent arms over the board, so its name can be read from the other end of the street
  for (const s of [-1, 1]) { const x = MID + s * 0.86; add('brass-arm', rod([[x, 4.6, -0.22], [x, 4.76, -0.12], [x, 4.8, 0.06], [x, 4.72, 0.2]], 0.017, 6)); add('brass-shade', lathe([[0.03, 4.735], [0.05, 4.72], [0.13, 4.63], [0.135, 4.61]], 10, 0, x, 0.21, { capTop: true })); add('glass', lathe([[0.05, 4.6], [0.06, 4.63], [0.03, 4.68]], 8, 0, x, 0.21, { capBottom: true })) }
  // the board with its name, a carved curl at each end, and the chest the pipes stand in
  const a = 4.06, b = 4.52, z = -0.2; add('board-name', cut(L + 0.3, a, R - 0.3, b, z - 0.05, z + 0.04)); for (const y of [a, b]) add('coral-rail', bar([L + 0.2, y, z], [R - 0.2, y, z], 0.09, 0.13))
  for (const s of [-1, 1]) {
    const x = MID + s * ((R - L) / 2 - 0.28); add('coral-end', bar([x, a, z], [x, b, z], 0.09, 0.13))
    add('brass-curl', rod(Array.from({ length: 22 }, (_, i): V3 => { const t = i / 21, w = t * 2.4 * Math.PI, r = 0.25 * (1 - t * 0.8); return [x + s * (0.24 - Math.cos(w) * r), 4.28 + Math.sin(w) * r, z + 0.02] }), (t: number) => 0.045 * (1 - t * 0.45), 7))
  }
  add('teal-chest', beam([L, FEET - 0.1, -0.72], [R, FEET - 0.1, -0.72], 0.2, 0.92, [0, 0, 1], { bevel: 0.02 })); add('coral-lip', bar([L - 0.08, FEET, -0.24], [R + 0.08, FEET, -0.24], 0.07, 0.1))
  // the pipes: a foot like a carrot, the mouth, the body, and a rim where somebody tuned it
  for (let n = 1; n <= MOST; n++) {
    const x = pipeAt[n]!, r = fat(n), y = FEET + 0.12 + r * 2.2, h = long(n), q = -0.6
    add('tin', lathe([[0.03, FEET - 0.02], [r * 0.55, FEET + 0.1], [r, y]], 11, 0, x, q)); add('tin', lathe([[r, y], [r, y + h * 0.5], [r, y + h], [r * 0.84, y + h + 0.004]], 13, 0, x, q))
    add('brass-band', lathe([[r + 0.004, y + h - 0.09], [r + 0.02, y + h - 0.07], [r + 0.02, y + h - 0.02], [r + 0.004, y + h]], 13, 0, x, q)); add('coral-band', lathe([[r + 0.003, y + h * 0.58], [r + 0.012, y + h * 0.59], [r + 0.012, y + h * 0.66], [r + 0.003, y + h * 0.67]], 13, 0, x, q))
    add('lip', cut(x - r * 0.62, y + 0.03, x + r * 0.62, y + 0.03 + r * 0.8, q + r - 0.03, q + r + 0.006, 0.004)); add('brass-lip', bar([x - r * 0.72, y + 0.02, q + r + 0.004], [x + r * 0.72, y + 0.02, q + r + 0.004], 0.028, 0.03))
  }
  // the lantern that waits for the flame, on a mast behind the short pipes
  { const [x, y, q] = MAST; add('oak-mast', bar([x, FEET - 0.1, q], [x, y - 0.42, q], 0.13, 0.13)); add('brass-crown', lathe([[0.3, y - 0.44], [0.33, y - 0.36], [0.22, y - 0.28], [0.22, y - 0.22]], 12, 0, x, q, { capTop: true, capBottom: true })); add('glass', lathe([[0.18, y - 0.22], [0.23, y - 0.06], [0.23, y + 0.12], [0.18, y + 0.24]], 12, 0, x, q)); add('brass-hood', lathe([[0.3, y + 0.22], [0.25, y + 0.3], [0.09, y + 0.46], [0, y + 0.5]], 12, 0, x, q, { capBottom: true })) }
  // two poles with a ring for every number, and an iron frame round the holes in the ground
  for (const x of POLE) {
    add('oak-pole', rod([[x, 0, MIDZ], [x, MOST * STEP + 0.24, MIDZ]], 0.045, 9)); add('brass-ball', lathe([[0, 4.42], [0.075, 4.46], [0.085, 4.52], [0.05, 4.59], [0, 4.61]], 10, 0, x, MIDZ)); add('stone-pole', lathe([[0.17, 0], [0.17, 0.07], [0.11, 0.14]], 10, 0, x, MIDZ, { capTop: true }))
    for (let n = 1; n <= MOST; n++) add('bone-ring', lathe([[0.05, n * STEP - 0.02], [0.058, n * STEP - 0.012], [0.058, n * STEP + 0.012], [0.05, n * STEP + 0.02]], 9, 0, x, MIDZ))
  }
  { const from = at(0) - PITCH / 2, to = at(N - 1) + PITCH / 2; for (const q of [FAR - 0.04, NEAR + 0.04]) add('iron-frame', beam([from - 0.05, 0.012, q], [to + 0.05, 0.012, q], 0.05, 0.05, [0, 1, 0], { bevel: 0.008 })); for (let q = 0; q <= N; q++) { const x = from + q * PITCH; add('iron-frame', beam([x, 0.01, FAR - 0.04], [x, 0.01, NEAR + 0.04], q % N ? 0.02 : 0.06, 0.04, [0, 1, 0], { bevel: 0.006 })) } }
  home(m, add)
  // the loft the bellows lie on, the duct that takes their wind to the case, and the bearing of the wheel
  for (const x of [-3.2, -1.62]) for (const q of [-1.42, -0.52]) add('oak-leg', bar([x, 0.12, q], [x, LOFT, q], 0.11, 0.11))
  add('oak-top', bar([-3.32, LOFT, -0.96], [-1.5, LOFT, -0.96], 1.14, 0.1, [0, 1, 0])); add('oak-brace', bar([-3.2, 2.0, -0.5], [-1.62, 2.62, -0.5], 0.08, 0.06)); add('pine-duct', beam([-1.6, LOFT + 0.22, -0.95], [L + 0.06, LOFT + 0.22, -0.95], 0.26, 0.26, [0, 0, 1], { bevel: 0.02 }))
  add('oak-bearing', bar([WHEEL[0], 0.12, WHEEL[2] - 0.2], [WHEEL[0], WHEEL[1] + 0.14, WHEEL[2] - 0.2], 0.2, 0.13)); for (const s of [-1, 1]) add('oak-foot', bar([WHEEL[0] + s * 0.42, 0.16, WHEEL[2] - 0.2], [WHEEL[0], 0.72, WHEEL[2] - 0.2], 0.1, 0.1))
  m.pieces(list, RULES)
  m.under(MID, 0.0, -0.1, R - L + 0.6, 1.2); m.under(-2.4, 0.13, -0.9, 2.2, 1.3); for (const x of POLE) m.under(x, 0, MIDZ, 0.5, 0.45); m.foot('moss', [-3.3, 0, 0.0], [-2.4, 0, 0.0]); m.foot('dirt', [R - 1.4, 0, 0.0], [R + 0.2, 0, 0.0])
  k.lamp(...MAST, 5, 1.2); m.glow(...MAST, 0.62); for (const x of [L + 0.02, R - 0.02]) { k.lamp(x, 3.0, 0.28, 4.4, 0.8); m.glow(x, 3.0, 0.28, 0.36) } k.lamp(MID, 2.3, 4.3, 6.6, 0); k.lamp(MID, 4.66, 0.62, 2.6, 0); for (const s of [-1, 1]) m.glow(MID + s * 0.86, 4.61, 0.21, 0.2); k.lamp(-2.2, 2.3, 0.7, 3, 0.35); k.lamp(DOOR + 0.86, FLOOR + 1.5, HOME.z + 0.34, 3.2, 0.5); m.glow(DOOR + 0.86, FLOOR + 1.5, HOME.z + 0.34, 0.24)
  k.n.veils.push(...m.veils)
  k.words(MID, 4.19, -0.15, 'THE STAIR ORGAN', 0.24, { mat: 'bone', dark: 'cloth', fit: 2.9 })
}

/** Where the aunt lives: plaster between timber, a balcony on two bent brackets, and a door that is shut as long as she can't hear anything */
function home(m: Make, add: (name: string, S: Shape) => void): void {
  const { x0, x1, z, deep, eaves } = HOME, r = HALF + 0.04, top = eaves + 0.14, a = DOOR - r, b = DOOR + r
  add('wall-left', cut(x0, 0.12, a, top, deep, z)); add('wall-right', cut(b, 0.12, x1, top, deep, z)); add('wall-low', cut(a, 0.12, b, FLOOR - 0.06, deep, z))
  add('wall-top', loaf(FACE, [...Array.from({ length: 13 }, (_, q): [number, number] => [DOOR - Math.cos(q * 15 * DEG) * r, SPRING + Math.sin(q * 15 * DEG) * r]), [b, top], [a, top]], deep, z, 0.012))
  const side = plane([1, 0, 0], 0); for (const [x, q] of [[x1, 0], [x0 + 0.1, 0]] as const) add('wall-gable', loaf(side, [[-z, top - 0.02], [-deep, top - 0.02], [-deep, eaves + 0.92]], x - 0.1 + q, x + q, 0.01))
  for (const x of [x0 + 0.08, a - 0.1, b + 0.1, x1 - 0.08]) add('timber-post', bar([x, 0.12, z + 0.02], [x, eaves, z + 0.02], 0.15, 0.1))
  for (const y of [FLOOR - 0.14, eaves - 0.07]) add('timber-rail', bar([x0, y, z + 0.03], [x1, y, z + 0.03], 0.15, 0.12))
  add('timber-brace', bar([x0 + 0.2, FLOOR + 0.1, z + 0.01], [a - 0.2, eaves - 0.2, z + 0.01], 0.12, 0.08)); add('timber-brace', bar([x1 - 0.14, FLOOR + 0.1, z + 0.01], [b + 0.18, FLOOR + 1.1, z + 0.01], 0.1, 0.08))
  // her door: a frame of pale wood with a round top, and behind it a room
  add('bone-arch', arch(FACE, DOOR, SPRING, HALF, HALF + 0.1, z - 0.03, z + 0.06, -90, 90, 14)); for (const s of [-1, 1]) add('bone-leg', bar([DOOR + s * (HALF + 0.05), FLOOR, z + 0.015], [DOOR + s * (HALF + 0.05), SPRING, z + 0.015], 0.1, 0.09))
  add('room-floor', bar([DOOR, FLOOR - 0.03, deep + 0.1], [DOOR, FLOOR - 0.03, z], r * 2, 0.06, [0, 1, 0]))
  // the balcony: a floor on brackets, and a rail with turned posts she can lean on
  const from = DOOR - 1.04, to = DOOR + 1.0
  add('timber-floor', bar([from, FLOOR - 0.05, (RAIL + z) / 2 - 0.02], [to, FLOOR - 0.05, (RAIL + z) / 2 - 0.02], RAIL - z + 0.1, 0.1, [0, 1, 0])); add('coral-edge', bar([from - 0.04, FLOOR - 0.08, RAIL + 0.03], [to + 0.04, FLOOR - 0.08, RAIL + 0.03], 0.17, 0.07))
  for (const x of [from + 0.14, to - 0.14]) add('timber-bracket', wood([[x, 3.42, z + 0.06], [x, 3.84, z + 0.3], [x, FLOOR - 0.16, RAIL - 0.06]], 0.11, 0.1, [1, 0, 0], { seed: x, n: 5, edge: 0.02 }))
  add('coral-rail', bar([from - 0.05, FLOOR + 0.84, RAIL], [to + 0.05, FLOOR + 0.84, RAIL], 0.09, 0.12)); add('timber-foot', bar([from, FLOOR + 0.09, RAIL], [to, FLOOR + 0.09, RAIL], 0.06, 0.07))
  for (const x of [from, to]) { add('coral-side', bar([x, FLOOR + 0.84, RAIL], [x, FLOOR + 0.84, z], 0.08, 0.1, [1, 0, 0])); add('timber-corner', bar([x, FLOOR, RAIL], [x, FLOOR + 0.94, RAIL], 0.11, 0.11)); add('brass-knob', lathe([[0.03, FLOOR + 0.93], [0.075, FLOOR + 0.99], [0.07, FLOOR + 1.06], [0, FLOOR + 1.1]], 9, 0, x, RAIL)) }
  for (let q = 1; q < 8; q++) { const x = from + ((to - from) * q) / 8; add('bone-turned', lathe([[0.03, FLOOR + 0.12], [0.045, FLOOR + 0.2], [0.02, FLOOR + 0.3], [0.05, FLOOR + 0.48], [0.022, FLOOR + 0.66], [0.04, FLOOR + 0.74], [0.03, FLOOR + 0.8]], 8, 0, x, RAIL)) }
  // a lantern on a hook beside the door, and the roof
  { const [x, y, q] = [DOOR + 0.86, FLOOR + 1.5, z + 0.34]; add('iron-hook', rod([[x, y + 0.46, z + 0.04], [x, y + 0.5, q - 0.08], [x, y + 0.42, q], [x, y + 0.28, q]], 0.018, 6)); add('brass-hood', lathe([[0.13, y + 0.13], [0.1, y + 0.18], [0.03, y + 0.27], [0, y + 0.29]], 9, 0, x, q, { capBottom: true })); add('glass', lathe([[0.075, y - 0.12], [0.095, y - 0.02], [0.095, y + 0.06], [0.08, y + 0.14]], 9, 0, x, q)); add('brass-foot', lathe([[0.05, y - 0.17], [0.1, y - 0.15], [0.09, y - 0.11]], 9, 0, x, q, { capTop: true, capBottom: true })) }
  add('timber-eaves', bar([x0 - 0.18, eaves - 0.02, z + 0.32], [x1 + 0.18, eaves - 0.02, z + 0.32], 0.12, 0.08))
  m.tiles([x0 - 0.22, eaves - 0.02, z + 0.42], [x1 + 0.2, eaves - 0.02, z + 0.42], [x1 + 0.14, eaves + 0.98, deep], [x0 - 0.14, eaves + 0.98, deep])
}

/**
 * A stair on its cushion of air. The bellows blow it full at an even rate, and the air under it is the spring it sits on. In a closed box that spring would be 1.4 x 101,325 Pa x 0.48 m² / height,
 * so 45,000 N/m at 1.5 m and hard as stone. Ours breathes through the bellows, which give way, and that makes it five times softer: somebody of 60 kg sinks in 6 cm and swings twice.
 */
class Cushion {
  y = 0; v = 0; goal = 0; load = 0; private air = 0; private flow = 0
  update(dt: number): void {
    for (let t = Math.min(dt, 0.1); t > 0; t -= 1 / 240) {
      const h = Math.min(t, 1 / 240), left = this.goal - this.air, most = left > 0 ? 2.3 : 3.2, want = Math.sign(left) * Math.min(most, Math.sqrt(2 * 11 * Math.abs(left)))
      this.flow += Math.max(-24 * h, Math.min(24 * h, want - this.flow)); this.air += Math.abs(left) < 0.002 ? left : this.flow * h
      const kg = 60 + this.load, spring = 13500 / Math.max(0.4, this.y), w = Math.sqrt(spring / kg)
      this.v += (w * w * (this.air - this.y) - (this.load / kg) * 9.81 - 2 * 0.24 * w * this.v) * h; this.y += this.v * h; if (this.y < 0) { this.y = 0; this.v = Math.max(0, this.v) }
    }
  }
  /** it has arrived, or nearly */
  get there(): boolean { return Math.abs(this.goal - this.y) < 0.06 && Math.abs(this.v) < 0.5 }
}
/** goes after a place and stops there */
class Glide {
  private v = 0
  constructor(public y: number, public want = y, private w = 9, private damp = 1) {}
  update(dt: number): void { for (let t = Math.min(dt, 0.1); t > 0; t -= 1 / 120) { const h = Math.min(t, 1 / 120); this.v += (this.w * this.w * (this.want - this.y) - 2 * this.damp * this.w * this.v) * h; this.y += this.v * h } }
  now(y: number): void { this.y = this.want = y; this.v = 0 }
}
/** a place on something that moves where a painted number stands */
class Plate {
  private g = new Group(); private was: string | null = null
  constructor(private w: World, into: Group, p: V3, private size: number, private ink = INK) { this.g.position.set(...p); into.add(this.g) }
  write(text: string | null): void {
    if (text === this.was) return
    this.was = text; for (const c of this.g.children) (c as Mesh).geometry.dispose(); this.g.clear()
    if (text) this.g.add(painted(this.w, [{ text, x: 0, y: -this.size * 0.35, size: this.size, ink: this.ink }], 'code'))
  }
}
interface Stair { mesh: Group; air: Cushion; /** its number, 0 lies in the ground */ n: number; plate: Plate; ledge: Ledge; under: boolean }

class Organ implements Thing {
  readonly mesh = new Group()
  done?: number
  readonly you = 2.75
  readonly owner: V3 = [WHEEL[0] - 0.52, 0, 0.12]
  readonly top: V3 = MAST
  readonly voice = 'none' as const
  readonly plays: NonNullable<Thing['plays']> = [{ name: 'tune', label: 'Turn the roll', x: 2.9, key: [3.75, 1.9, 0.8] }]
  readonly stays = true
  private place = new Group(); private stairs: Stair[] = []; private holes: Group[] = []; private reader!: Group; private ribbons: { mesh: Group; blow: number }[] = []
  private rope: Group[] = []; private ropePlate!: Group; private ropeText!: Plate; private bell!: Group; private cuff!: Group; private flag!: Group; private flagText!: Plate; private count!: Plate; private glow!: Mesh
  private wheel!: Group; private crank!: Group; private bag!: Group; private lid!: Group
  private ropeAt = new Glide(9 * STEP); private cuffAt = new Glide(0); private flagAt = new Glide(0, 0, 7, 0.6); private readAt = new Glide(L + 0.42, L + 0.42, 13); private wind = new Glide(0.35, 0.35, 5, 0.8); private roll = new Glide(0)
  private aunt!: Folk; private leaves!: Group[]; private room!: Mesh; private open = new Glide(0, 0, 4.2, 0.8); /** how far she has come out to the rail, 0 to 1 */ private out1 = 0; private first = true
  private spin = 0; private turn = 0; private bellAt = 0; private bellV = 0; private rung = false
  /** the tune on the roll, the one that is rolling in, the highest stair, and what it has played so far */
  private tune: number[] = []; private coming: number[] | null = null; private most = 9; private heard: number[] = []; private refused = false; private playing = false
  constructor(private w: World, private l: Lot, private i: number) { this.place.position.set(...w.out(l, 0, 0, 0)); this.place.rotation.y = yawAt(l.s); this.mesh.add(this.place) }
  /** Its parts are drawn one after the other, so no picture waits for all of them */
  *rise(): Generator<void, this> {
    const { w, l, i } = this
    const make = (seed: number, list: List): Mesh => piece(w, i, seed, m => m.pieces(list, RULES)), put = (mesh: Mesh): Group => { const g = new Group(); g.add(mesh); this.place.add(g); return g }, again = (m: Mesh): Mesh => { const c = new Mesh(m.geometry, m.material); c.frustumCulled = false; return c }
    // one stair: a tread of oak with a brass nose on a tall box, a board of its own colour for every number, and a plate for the number it is
    const box = make(3, [
      { name: 'oak-tread', S: bar([-WIDE / 2, -0.04, MIDZ], [WIDE / 2, -0.04, MIDZ], NEAR - FAR, 0.08, [0, 1, 0]) }, { name: 'brass-nose', S: rod([[-WIDE / 2, -0.035, NEAR + 0.005], [WIDE / 2, -0.035, NEAR + 0.005]], 0.036, 7) },
      { name: 'oak-box', S: beam([0, -0.08, MIDZ - 0.03], [0, -MOST * STEP - 0.1, MIDZ - 0.03], WIDE - 0.05, NEAR - FAR - 0.1, [0, 0, 1], { bevel: 0.015, end: OPEN }) },
      ...Array.from({ length: MOST }, (_, n) => ({ name: n % 2 ? 'cream-front' : 'coral-front', S: bar([-WIDE / 2 + 0.012, -(n + 0.5) * STEP - 0.03, NEAR - 0.05], [WIDE / 2 - 0.012, -(n + 0.5) * STEP - 0.03, NEAR - 0.05], STEP - 0.014, 0.05) })),
      { name: 'brass-ring', S: rod(Array.from({ length: 21 }, (_, q): V3 => [Math.sin(q * 18 * DEG) * 0.125, -0.185 + Math.cos(q * 18 * DEG) * 0.125, NEAR - 0.008]), 0.018, 7, { end: OPEN }) },
    ])
    yield
    // the number burns in a round lamp on its front, like the values on the sign
    const lamp = piece(w, LIT, 4, m => m.pieces([{ name: 'glass', S: loaf(FACE, Array.from({ length: 20 }, (_, q): [number, number] => [Math.cos(q * 18 * DEG) * 0.12, -0.185 + Math.sin(q * 18 * DEG) * 0.12]), NEAR - 0.03, NEAR - 0.006, 0.012) }], RULES))
    for (let q = 0; q < N; q++) {
      const g = put(q ? again(box) : box), ledge: Ledge = { id: `o${i}.${q}`, x0: l.s + at(q) - EDGE, x1: l.s + at(q) + EDGE, y: l.y - 9, lit: false }; g.position.x = at(q); g.add(q ? again(lamp) : lamp); w.carry(i, ledge)
      this.stairs.push({ mesh: g, air: new Cushion(), n: 0, plate: new Plate(w, g, [0, -0.185, NEAR + 0.004], 0.165), ledge, under: false })
    }
    yield
    // the holes in the paper: a lamp burns behind it, and once a hole has been read its light comes through and stays. A brass frame on rollers does the reading
    const dot = make(5, [{ name: 'hole', S: disc(0.12, 0, 0.006, 0.42) }]), shine = piece(w, LIT, 5, m => m.pieces([{ name: 'glass', S: disc(0.105, 0.004, 0.012, 0.4) }], RULES)); for (let q = 0; q < N; q++) { const g = put(q ? again(dot) : dot); g.add(q ? again(shine) : shine); this.holes.push(g) }
    yield; const [low, high] = [ROLL[0] - 0.05, ROLL[1] + 0.03]
    this.reader = put(make(6, [...[-1, 1].map(s => ({ name: 'brass-bar', S: rod([[s * 0.17, low, 0], [s * 0.17, high, 0]], 0.021, 7) })), ...[low, high].map(y => ({ name: 'brass-bar', S: rod([[-0.2, y, 0], [0.2, y, 0]], 0.03, 7) })), ...[low, high].flatMap(y => [-1, 1].map(s => ({ name: 'iron-roller', S: bolt([s * 0.17, y, 0.02], [0, 0, 1], 0.045, 0.03, 10) })))]))
    yield
    // a ribbon at the mouth of every pipe: it only flies while wind comes out
    for (let n = 1; n <= MOST; n++) { const r = fat(n), g = put(make(20 + n, [{ name: `ribbon-${n % 3}`, S: loaf(FACE, [[-0.03, 0], [0.03, 0], [0.026, -0.16], [0, -0.13], [-0.026, -0.16]], -0.004, 0.004, 0.002) }])); g.position.set(pipeAt[n]!, FEET + 0.12 + r * 2.2 + 0.05, -0.6 + r + 0.03); this.ribbons.push({ mesh: g, blow: 0 }); if (n % 5 === 0) yield }
    yield
    // the rope: a striped piece from stair to stair, so one that goes too high lifts it. At its right end hangs the number it is tied at, and a bell
    const bit = make(7, Array.from({ length: 4 }, (_, q) => ({ name: q % 2 ? 'stripe' : 'rope', S: cord([[q / 4, 0, 0], [(q + 0.5) / 4, 0, 0], [(q + 1) / 4, 0, 0]], 0.03, { sides: 7 }) }))); for (let q = 0; q <= N; q++) this.rope.push(put(q ? again(bit) : bit))
    const sign = (name: string, seed: number): Group => put(make(seed, [{ name, S: cut(-0.2, -0.15, 0.2, 0.15, -0.025, 0.025) }, { name: 'brass-hook', S: rod([[-0.27, 0, -0.02], [-0.18, 0, -0.02]], 0.03, 6) }]))
    yield; this.ropePlate = sign('plate', 12); this.ropeText = new Plate(w, this.ropePlate, [0, 0, 0.032], 0.24); this.flag = sign('red', 13); this.flagText = new Plate(w, this.flag, [0, 0, 0.032], 0.24, PALE)
    this.bell = put(make(14, [{ name: 'brass-bell', S: lathe([[0.115, -0.24], [0.1, -0.21], [0.07, -0.12], [0.05, -0.06], [0.02, -0.03], [0, -0.025]], 11, 0, 0, 0) }, { name: 'iron-clapper', S: rod([[0, -0.08, 0], [0, -0.25, 0]], 0.02, 6) }]))
    this.cuff = put(make(8, [{ name: 'red-ring', S: lathe([[0.07, -0.06], [0.09, -0.04], [0.09, 0.04], [0.07, 0.06]], 12, 0, 0, 0, { capTop: true, capBottom: true }) }, { name: 'red-hand', S: loaf(FACE, [[0.07, -0.04], [0.19, -0.05], [0.31, 0], [0.19, 0.05], [0.07, 0.04]], -0.02, 0.025, 0.01) }]))
    yield
    // the wheel with its crank, and the bellows: folds of leather between two boards, stones on top that press the wind out evenly
    const spoke = (a: number, r: number): V3 => [Math.sin(a * DEG) * r, Math.cos(a * DEG) * r, 0]
    this.wheel = put(make(9, [{ name: 'iron-rim', S: rod(Array.from({ length: 33 }, (_, q): V3 => spoke((q * 360) / 32, RIM)), 0.05, 8, { end: OPEN }) }, ...Array.from({ length: 6 }, (_, q) => ({ name: 'coral-spoke', S: bar(spoke(q * 60, 0.08), spoke(q * 60, RIM - 0.03), 0.085, 0.05) })), { name: 'brass-hub', S: bolt([0, 0, 0.06], [0, 0, 1], 0.1) }, { name: 'iron-arm', S: bar([0, -0.05, 0.05], [0, CRANK + 0.04, 0.05], 0.07, 0.04) }, { name: 'oak-grip', S: rod([[0, CRANK, 0.05], [0, CRANK, 0.4]], 0.03, 8) }]))
    this.wheel.position.set(...WHEEL); this.crank = put(make(10, [{ name: 'iron-rod', S: rod([[0, 0, 0], [0, 1, 0]], 0.03, 6) }]))
    yield; this.bag = put(make(11, [{ name: 'leather', S: lathe(Array.from({ length: 9 }, (_, q): [number, number] => [q % 2 ? 0.7 : 0.84, q / 8]), 4, 45, 0, 0) }])); this.bag.position.set(...BAG); this.bag.scale.set(1.1, 0.4, 0.66)
    this.lid = put(make(12, [{ name: 'oak-lid', S: bar([-0.74, 0.04, 0], [0.74, 0.04, 0], 0.92, 0.08, [0, 1, 0]) }, { name: 'stone-a', S: lathe([[0.25, 0.08], [0.28, 0.13], [0.26, 0.3], [0.19, 0.34]], 8, 12, -0.32, 0.05, { capTop: true }) }, { name: 'stone-b', S: lathe([[0.22, 0.08], [0.25, 0.12], [0.23, 0.25], [0.16, 0.29]], 7, 40, 0.28, 0, { capTop: true }) }])); this.lid.position.set(BAG[0], 0, BAG[2])
    yield
    // how many you climbed: a plate under the lantern
    const under = put(make(15, [{ name: 'brass-frame', S: disc(0.32, -0.04, 0.02) }, { name: 'plate', S: disc(0.26, 0, 0.035) }])); this.glow = piece(w, LIT, 16, m => m.pieces([{ name: 'glass', S: disc(0.26, 0.002, 0.038) }], RULES)); this.glow.visible = false; under.add(this.glow); under.position.set(MAST[0], MAST[1] - 0.82, MAST[2] + 0.12); this.count = new Plate(w, under, [0, 0, 0.044], 0.4)
    yield
    // the aunt behind the balcony. Her door is shut until the tune is loud enough for her
    this.aunt = w.person({ build: 'round', head: 'bun', extra: 'shawl' }, 23); this.aunt.zone = i; yield
    const half = HALF - 0.012, edge = Array.from({ length: 8 }, (_, q): [number, number] => { const x = half * (1 - q / 7); return [x, SPRING + Math.sqrt(Math.max(0, half * half - (half - x) ** 2))] })
    this.leaves = [1, -1].map((s, q) => { const g = put(make(30 + q, [{ name: 'leaf', S: loaf(FACE, s > 0 ? [[0, FLOOR + 0.02], [half, FLOOR + 0.02], ...edge] : [[-half, FLOOR + 0.02], [0, FLOOR + 0.02], ...edge.map(([x, y]): [number, number] => [-x, y]).reverse()], -0.02, 0.025, 0.01) }, ...[0.3, 1.2].map(y => ({ name: 'timber-batten', S: cut(Math.min(0.03, s * (half - 0.03)), FLOOR + y, Math.max(-0.03, s * (half - 0.03)), FLOOR + y + 0.1, 0.02, 0.045) })), { name: 'brass-pull', S: bolt([s * (half - 0.07), FLOOR + 0.86, 0.025], [0, 0, 1], 0.035) }])); g.position.set(DOOR - s * HALF, 0, HOME.z + 0.07); return g })
    this.room = piece(w, LIT, 31, m => m.pieces([{ name: 'glass', S: cut(DOOR - HALF - 0.04, FLOOR, DOOR + HALF + 0.04, SPRING + HALF + 0.04, HOME.deep + 0.12, HOME.deep + 0.14) }], RULES)); this.place.add(this.room)
    this.night({ tune: [3, 5, 0, 6, 7, 2], up: 1, top: 9 }, true); return this
  }
  lens(f: Frame): Lens {
    const turn = -9 * DEG, m = Math.min(f.h * 0.108, (f.x1 - f.x0) / 6.3), far = new Lens([0, 0, 0], turn, f.w, f.h), d = far.f / m, side = ((f.x0 + f.x1) / 2 - f.w / 2) / m + 0.25, up = (f.floor - f.h / 2) / m
    return new Lens([-far.out[0] * d - far.right[0] * side, up, 0.6 - far.out[1] * d - far.right[1] * side], turn, f.w, f.h)
  }
  night(values: Record<string, Json>, now = false): void {
    const n = (v: Json | undefined, most: number): number => Math.max(0, Math.min(most, Math.round(Number(v) || 0))), tune = Array.isArray(values.tune) ? values.tune.map(v => n(v, MOST)) : []
    this.most = n(values.top, MOST); this.ropeAt.want = this.most * STEP; this.ropeText.write(String(this.most)); this.cuffAt.want = n(values.up, 8) * STEP
    if (now) { this.tune = tune; this.coming = null; this.roll.now(0); this.ropeAt.now(this.ropeAt.want); this.cuffAt.now(this.cuffAt.want); return }
    if (JSON.stringify(tune) === JSON.stringify(this.coming ?? this.tune)) return
    this.sink(); this.coming = tune; this.roll.now(0); this.roll.want = 1; noise('page', { at: this.out([MID, 3.6, 0]) }) // the old tune rolls away to the left, the new one comes from the right
  }
  /** everything goes back into the ground */
  private sink(): void { for (const s of this.stairs) { s.air.goal = 0; s.n = 0 } this.count.write(null); this.glow.visible = false; this.flagAt.want = 0; this.heard = []; this.refused = false; this.readAt.want = L + 0.42 }
  private get resting(): boolean { return this.stairs.every(s => s.air.goal > 0 || s.air.y < 0.03) && !this.coming }
  async begin(o: Act): Promise<void> { this.sink(); for (let t = 0; t < 40 && !this.resting; t++) await o.rest(0.06); this.playing = true; this.wind.want = 0.62; await o.rest(0.35) }
  async line(text: string, n: number, o: Act): Promise<void> {
    const v = /^\s*\d+(\.0)?\s*$/.test(text) ? Number(text) : NaN
    if (!(v >= 0)) { o.say(text); await o.rest(0.6); return } // that's nothing a stair can be, so it only stands there as words
    if (n === this.tune.length) { this.count.write(String(v)); this.glow.visible = true; noise('set', { at: this.out(MAST) }); await o.rest(0.7); return }
    // the very first number is higher than the rope: it doesn't even begin, a red board climbs the pole and the wind goes out of the bag
    if ((!n && v > this.most) || v > MOST) { this.refused = true; this.flagText.write(String(v)); this.flagAt.want = Math.min(v, MOST) * STEP; this.wind.want = 0.12; this.playing = false; noise('dock', { at: this.out(BAG), force: 0.6 }); await o.rest(1.3); return }
    const q = n % N, s = this.stairs[q]!; this.readAt.want = at(q); this.heard.push(v); s.n = v; s.air.goal = v * STEP; if (v) s.plate.write(String(v)); this.blow(q)
    for (let t = 0; t < 40 && !s.air.there && !o.quick; t++) await o.rest(0.05)
    await o.rest(0.12)
  }
  /** all stairs are up: it plays the whole tune once from the first to the last */
  async end(o: Act): Promise<void> {
    if (this.heard.length > 1 && this.heard.length <= N && !this.refused && !o.quick) { await o.rest(0.3); for (const [q, v] of this.heard.entries()) { this.readAt.want = at(q); this.blow(q); if (v) this.stairs[q]!.air.v -= 0.35; await o.rest(0.3) } }
    this.playing = false; this.wind.want = 0.35; await o.rest(0.3)
  }
  /** wind for this stair: its pipe sounds, up in its row, and the ribbon at its mouth flies */
  private blow(q: number, force = 1): void { const n = Math.min(MOST, this.stairs[q]!.n); if (!n) return; this.ribbons[n - 1]!.blow = 0.5; noise('note', { n, at: this.out([pipeAt[n]!, FEET + 0.5, -0.6]), force }) }
  mouth(): V3 { return this.out([L + 0.3, 4.3, -0.1]) }
  keep(): Kept[] {
    const up = this.stairs.flatMap((s, q): Kept[] => { const y = Math.max(s.air.goal, s.air.y); return s.n && y > 0.1 ? [[this.out([at(q), y - 0.155, NEAR]), 0.17, 0.17, 0.17], [this.out([at(q), 0, NEAR]), PITCH / 2, y + 0.06, 0, 70]] : [] }) // the numbers never, the boards below them rather not
    return [...up, [this.out([MID, (ROLL[0] + ROLL[1]) / 2, -0.2]), (R - L) / 2 - 0.2, 0.4, 0.4, 170], [this.out([POLE[1] + 0.27, this.ropeAt.y, MIDZ]), 0.25, 0.2, 0.2]]
  }
  private out(p: V3): V3 { return this.w.out(this.l, ...p) }
  update(dt: number, o: { clock: number }): void {
    this.listens(dt)
    const w = this.w, l = this.l, h = Math.min(dt, 0.05)
    for (const [q, s] of this.stairs.entries()) {
      const on = w.body.on === s.ledge && s.n > 0; s.air.load = on ? 60 : 0
      if (on && !s.under) { s.air.v -= Math.min(1.6, Math.abs(w.body.vy) * 0.3 + 0.2); if (!this.playing) this.blow(q, 0.8) } // like a pedal: it gives, and its pipe sounds
      s.under = on; s.air.update(dt); if (!s.n && s.air.y < 0.02) s.plate.write(null)
      s.mesh.position.y = s.air.y + 0.03; s.ledge.y = l.y + s.air.y + 0.03; s.ledge.lit = s.air.y > 0.12
    }
    // the rope hangs through a little. A stair that goes higher takes it along, and then the bell at its end rings
    this.ropeAt.update(dt); const tied = this.ropeAt.y + 0.13, nodes: [number, number][] = [[POLE[0], tied], ...this.stairs.map((s, q): [number, number] => [at(q), Math.max(tied - 0.03 * Math.sin(((q + 1) / (N + 1)) * Math.PI), s.air.y + 0.065)]), [POLE[1], tied]]
    this.rope.forEach((g, q) => { const a = nodes[q]!, b = nodes[q + 1]!; g.position.set(a[0], a[1], MIDZ); g.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); g.scale.x = Math.hypot(b[0] - a[0], b[1] - a[1]) })
    const high = Math.max(...this.stairs.map(s => s.air.y)) > tied + 0.03, lean = leanOf(gust(l.s, o.clock), 0.12); if (high && !this.rung) { this.bellV += 7; noise('bell', { at: this.out([POLE[1], tied, MIDZ]) }) } this.rung = high
    this.bellV += (-49 * Math.sin(this.bellAt - lean * 0.1) - 1.1 * this.bellV) * h; this.bellAt += this.bellV * h; this.bell.position.set(POLE[1] - 0.13, tied - 0.03, MIDZ + 0.06); this.bell.rotation.z = this.bellAt
    this.ropePlate.position.set(POLE[1] + 0.27, tied - 0.1, MIDZ + 0.02); this.cuffAt.update(dt); this.cuff.position.set(POLE[0], this.cuffAt.y + 0.07, MIDZ); this.flagAt.update(dt); this.flag.visible = this.flagAt.y > 0.12; this.flag.position.set(POLE[1] + 0.27, Math.max(0.2, this.flagAt.y + 0.03), MIDZ + 0.08)
    // the roll: a new tune comes in from the right as the old one goes, and the finger stands over the note that plays
    if (this.coming) { this.roll.update(dt); if (this.roll.y > 0.5) this.tune = this.coming; if (this.roll.y > 0.995) { this.coming = null; this.roll.now(0) } }
    const wide = R - L, slide = this.coming ? (this.roll.y > 0.5 ? (1 - this.roll.y) * wide : -this.roll.y * wide) : 0
    this.holes.forEach((g, q) => { const v = this.tune[q] ?? 0, x = at(q) + slide; g.visible = v > 0 && x > L + 0.36 && x < R - 0.36; g.position.set(x, hole(Math.max(1, v)), -0.248); g.children[1]!.visible = q < this.heard.length })
    this.readAt.update(dt); this.reader.position.set(this.readAt.y, 0, -0.2)
    for (const [k, r] of this.ribbons.entries()) { r.blow = Math.max(0, r.blow - dt); const fly = Math.min(1, r.blow * 6); r.mesh.rotation.x += (-fly * (1.25 + 0.22 * Math.sin(o.clock * 31 + k)) - lean * 0.12 - r.mesh.rotation.x) * Math.min(1, dt * 14) }
    // the wheel works the bellows with its crank, the stones on top press the wind out again
    this.spin += ((this.playing ? 4.6 : 0) - this.spin) * Math.min(1, dt * (this.playing ? 2.2 : 0.9)); this.turn += this.spin * dt; this.wheel.rotation.z = -this.turn
    const pin: V3 = [WHEEL[0] + Math.sin(this.turn) * CRANK, WHEEL[1] + Math.cos(this.turn) * CRANK, WHEEL[2] - 0.12], x = WHEEL[0] - pin[0], y = LOFT - 0.06 - pin[1]; this.crank.position.set(...pin); this.crank.rotation.z = -Math.atan2(x, y); this.crank.scale.y = Math.hypot(x, y)
    this.wind.update(dt); const full = Math.max(0.1, this.wind.y + 0.04 * Math.cos(this.turn) * Math.min(1, this.spin)); this.bag.scale.y = full; this.lid.position.y = BAG[1] + full
  }
  /** The aunt: as soon as the tune comes high enough for her the door goes open, she walks to the rail, and from then on she dances whenever it plays */
  private listens(dt: number): void {
    const f = this.aunt, level = this.done ?? 0, up = level >= 2; if (this.first && this.done !== undefined) { this.first = false; if (up) { this.open.now(1); this.out1 = 1 } }
    this.open.want = up ? 1 : 0; this.open.update(dt); this.leaves.forEach((g, q) => { g.rotation.y = (q ? 1 : -1) * this.open.y * 166 * DEG }); this.room.visible = this.open.y > 0.02
    const was = this.out1; if (this.open.y > 0.8) this.out1 = Math.min(1, was + dt / 1.5)
    const go = this.out1 > was; this.w.stand(f, this.l, DOOR, FLOOR, HOME.deep + 0.7 + this.out1 * (RAIL - 0.44 - HOME.deep - 0.7)); f.yaw = yawAt(this.l.s) + 0.12; f.pace = go ? 0.8 : 0
    f.handle.set(...this.out([DOOR + 0.06, FLOOR + 0.93, RAIL + 0.02])); f.pose = go ? 'walk' : this.playing ? 'dance' : this.out1 < 1 ? 'idle' : level >= 5 && Math.sin(this.turn + this.w.clock * 0.42) > 0.72 ? 'wave' : 'crank'
    f.look = this.out1 >= 1 ? this.w.kid.light : null
  }
  keeper(o: Folk, a: { near: boolean; writing: boolean; level: number }): void {
    const w = this.w, l = this.l; w.stand(o, l, ...this.owner)
    const to = yawAt(l.s) + (this.playing ? 1.25 : a.writing ? (o.pose === 'talk' ? 0.75 : 0.6) : 0.35); o.yaw += Math.atan2(Math.sin(to - o.yaw), Math.cos(to - o.yaw)) * 0.14
    // the handle as it will be when his hands get there, a good quarter of a second later
    const lead = this.turn + this.spin * 0.27; o.handle.set(...this.out([WHEEL[0] + Math.sin(lead) * CRANK, WHEEL[1] + Math.cos(lead) * CRANK, WHEEL[2] + 0.24]))
    if (o.pose !== 'talk') o.pose = this.playing ? 'crank' : a.near ? (a.writing ? 'idle' : a.level >= 5 ? 'wave' : 'beckon') : a.level >= 5 ? 'idle' : 'cold'
    o.look = a.near ? w.kid.light : null
  }
  dispose(): void { for (const p of [...this.stairs.map(s => s.plate), this.ropeText, this.flagText, this.count]) p.write(null); if (this.w.folk.includes(this.aunt)) this.w.goodbye(this.aunt); this.mesh.removeFromParent() }
}
export default {
  who: { build: 'tall', head: 'hat', extra: 'moustache' },
  draw,
  make: (w, l, i) => new Organ(w, l, i).rise(),
} satisfies SiteDef
