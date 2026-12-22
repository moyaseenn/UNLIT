// The Parrot Who Judges You: a birdcage as tall as a house with its door wide open, a pair of scales in it, and the Admiral on top of the scales.
// Your sleep lies in the left pan, a pillow for each hour, and what you ate in the right one, a ship's biscuit each. A pillow weighs as much as two biscuits, so the scales really
// work out hours * 2 - biscuits, and the needle stands in front of the four opinions he may have. docs/research/real/scales.md and parrot.md.
import { Group, type Mesh } from 'three'
import type { Json } from '../../engine/types'
import { Parrot } from '../life/parrot/parrot'
import { chain as bones, shift as at, type Bone } from '../life/flesh'
import type { Kit } from '../kit'
import { Make } from '../make'
import type { Folk } from '../people'
import type { V3 } from '../pen'
import { arch, beam, bolt, lathe, rod, slab } from '../fronts/tower/build'
import { cord, loaf, stuffed, wood } from '../fronts/tower/forms'
import { FACE } from '../fronts/tower/kit'
import { plane } from '../fronts/tower/plane'
import { Lens, type Frame } from '../shot'
import { FACADE, yawAt, type Lot } from '../strip'
import type { World } from '../world'
import { Scales } from './scales'
import { heap, piece, type Act, type Kept, type SiteDef, type Thing } from './site'

/** the cage: its middle, how wide it is inside, where the dome begins, how high that goes */
const Z = -2.1, R = 2.62, DOME = 6.3, RISE = 2.85, DOOR = 41
/** the edge the beam lies on, how long an arm is, how far the pans hang below its ends */
const PIVOT: V3 = [0, 3.42, Z + 0.15], ARM = 1.45, CHAIN = 1.2
/** kg: a biscuit, a pillow, and what makes the needle go 1.5 degrees for every point of mood */
const BISCUIT = 0.8, PILLOW = 1.6, LOW = 44, HEAVY = 66
/** no cap: this end is inside of something */
const OPEN: [false, false] = [false, false]
/** how far below the edge the four opinions end and the ring with the numbers begins, and where that ends */
const RING = 1.3, RIM = 1.62
const DEG = Math.PI / 180
/** how far the needle stands off for this mood, in degrees */
const angle = (mood: number): number => Math.atan((mood * BISCUIT * ARM) / LOW) / DEG
const round = (deg: number, y: number, r = R): V3 => [Math.sin(deg * DEG) * r, y, Z + Math.cos(deg * DEG) * r]
const IRON: [string, object] = ['iron metal', { wear: 0.4, lines: 0.4 }], BRASS: [string, object] = ['brass metal', { wear: 0.25, lines: 0.4 }], STONE: [string, object] = ['#8f8465 stone', { ink: 1.7, wear: 0.5, lines: 0.5 }], BEAM: [string, object] = ['#b36d3d planks', { wear: 0.25, lines: 0.42, ink: 2 }]

/** One wing of the door, standing open beside the way in */
const leaf = (s: 1 | -1): { name: string; S: ReturnType<typeof rod> }[] => {
  const h = round(DOOR * s, 0), out: V3 = [0.95 * s, 0, 0.31], p = (u: number, y: number): V3 => [h[0] + out[0] * u, y, h[2] + out[2] * u + 0.06], W = 1.66, bow = (u: number): number => 3.95 + 0.86 * Math.sin((1 - u / W) * 90 * DEG), n = 5
  return [
    { name: 'iron-leaf', S: rod([p(0.02, 0.5), p(W, 0.5), ...Array.from({ length: 9 }, (_, i) => p(W * (1 - i / 8), bow(W * (1 - i / 8)))), p(0.02, 0.5)], 0.045, 6) },
    ...Array.from({ length: n }, (_, i) => { const u = (W * (i + 1)) / (n + 1); return { name: 'iron-bar', S: rod([p(u, 0.5), p(u, bow(u))], 0.026, 5, { end: OPEN }) } }),
    { name: 'iron-cross', S: rod([p(0.02, 2.1), p(W, 2.1)], 0.034, 6) }, { name: 'brass-latch', S: bolt(p(W - 0.02, 2.1), [0, 0, 1], 0.1) },
    ...[0.9, 3.4].map(y => ({ name: 'brass-hinge', S: lathe([[0.075, y], [0.085, y + 0.05], [0.085, y + 0.24], [0.075, y + 0.29]], 8, 0, h[0], h[2] + 0.02, { capTop: true, capBottom: true }) })),
  ]
}

function draw(k: Kit): void {
  if (!k.p.paint) return
  const m = new Make(k.p, 41), bars = 26, list: { name: string; S: ReturnType<typeof rod> }[] = [], add = (name: string, S: ReturnType<typeof rod>): void => { list.push({ name, S }) }
  const dome = (t: number): [number, number] => [R * Math.cos(t * 82 * DEG), DOME + RISE * Math.sin(t * 90 * DEG)], ring = (y: number, r: number, thick: number, from = 0, to = 360): void => add('iron-ring', rod(Array.from({ length: 41 }, (_, i) => round(from + ((to - from) * i) / 40, y, r)), thick, 6, { end: from === 0 && to === 360 ? OPEN : 0.02 }))
  add('stone-foot', lathe([[3.12, -0.9], [3.12, 0.1], [3.04, 0.16], [2.9, 0.18], [2.9, 0.34], [2.84, 0.4]], 34, 0, 0, Z, { capTop: true }))
  for (let i = 0; i < bars; i++) {
    const a = ((i + 0.5) * 360) / bars, d = Math.abs(((a + 180) % 360) - 180), low = d < DOOR ? 4.3 + 0.95 * Math.sqrt(Math.max(0, 1 - (d / DOOR) ** 2)) : 0.36
    add('iron-bar', rod([round(a, low), ...(low < 2 ? [round(a, 2.4), round(a, 4.4)] : []), round(a, DOME), ...[0.14, 0.3, 0.47, 0.65, 0.84, 1].map(t => { const [r, y] = dome(t); return round(a, y, r) })], 0.03, 5, { end: OPEN }))
  }
  ring(0.46, R, 0.055, DOOR, 360 - DOOR); ring(2.45, R, 0.04, DOOR, 360 - DOOR); ring(4.35, R, 0.04, DOOR, 360 - DOOR); ring(5.42, R, 0.05); ring(DOME, R, 0.075); { const [r, y] = dome(0.47); ring(y, r, 0.04) }
  // the way in: two posts and the arch between them
  for (const s of [1, -1]) add('iron-post', rod([round(DOOR * s, 0.3), round(DOOR * s, 4.3)], 0.075, 8)); add('iron-arch', rod(Array.from({ length: 17 }, (_, i) => { const a = -DOOR + (2 * DOOR * i) / 16; return round(a, 4.3 + 0.95 * Math.sqrt(Math.max(0, 1 - (a / DOOR) ** 2))) }), 0.075, 8)); add('brass-star', bolt(round(0, 5.27, R + 0.05), [0, 0, 1], 0.17))
  list.push(...leaf(1), ...leaf(-1))
  // his name on a board over the way in, strapped to the two rings
  { const z = Z + R + 0.1, x = 2.05, a = 5.5, b = 6.12, plank = (name: string, p: V3, q: V3, t: number): void => add(name, wood([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], q], t, 0.13, [0, 0, 1], { seed: name, n: 2, edge: 0.02, crooked: 0.008, chip: 0.02 }))
    add('board', loaf(FACE, [[-x, a], [x, a], [x, b], [-x, b]], z - 0.03, z + 0.05, 0.01)); for (const y of [a, b]) plank('rail' + y, [-x - 0.09, y, z + 0.02], [x + 0.09, y, z + 0.02], 0.1); for (const s of [-1, 1]) { plank('rail' + s, [s * x, a, z + 0.02], [s * x, b, z + 0.02], 0.1); add('iron-strap', rod([[s * 1.3, 5.36, z - 0.09], [s * 1.3, 6.36, z - 0.09]], 0.04, 6)) } }
  // the little lantern on top, and the ring to hang it from a moon
  add('brass-crown', lathe([[0.5, 9.04], [0.54, 9.14], [0.36, 9.24], [0.36, 9.32]], 14, 0, 0, Z, { capTop: true, capBottom: true })); add('glass', lathe([[0.27, 9.32], [0.33, 9.52], [0.33, 9.76], [0.26, 9.92]], 12, 0, 0, Z)); add('brass-cap', lathe([[0.42, 9.9], [0.36, 9.99], [0.12, 10.2], [0.07, 10.3], [0, 10.32]], 14, 0, 0, Z, { capBottom: true })); add('iron-hang', rod(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 360 * DEG; return [Math.sin(a) * 0.19, 10.5 + Math.cos(a) * 0.19, Z] as V3 }), 0.035, 6, { end: OPEN }))
  // the scales' own foot and column, turned like a chair leg, and the two cheeks the edge lies on
  add('stone-block', lathe([[0.68, 0.36], [0.68, 0.6], [0.6, 0.7], [0.56, 0.72]], 8, 22.5, 0, PIVOT[2], { capTop: true })); add('brass-column', lathe([[0.36, 0.7], [0.38, 0.79], [0.25, 0.86], [0.17, 1.02], [0.2, 1.24], [0.14, 1.36], [0.11, 1.5], [0.105, 2.72], [0.165, 2.8], [0.165, 2.9], [0.1, 2.98], [0.095, PIVOT[1] - 0.16]], 12, 0, 0, PIVOT[2]))
  for (const s of [1, -1]) add('iron-cheek', slab(plane([0, 0, 1], PIVOT[2] + s * 0.12), [[-0.1, 3.1], [0.1, 3.1], [0.07, PIVOT[1] + 0.03], [-0.07, PIVOT[1] + 0.03]], -0.025, 0.025, 0.01)); add('brass-pin', bolt([0, PIVOT[1], PIVOT[2] + 0.145], [0, 0, 1], 0.06))
  // the face behind the needle: four opinions, a notch where one becomes the next, and under them a pale ring with the numbers on it
  const face = plane([0, 0, 1], PIVOT[2] + 0.13), part = (name: string, from: number, to: number): void => add(name, arch(face, 0, PIVOT[1], 0.98, RING, 0, 0.05, 180 - angle(from), 180 - angle(to), 6, { bevel: 0.012 }))
  part('zone-dark', -26, 0); part('zone-red', 0, 6); part('zone-gold', 6, 12); part('zone-mint', 12, 26); add('scale', arch(face, 0, PIVOT[1], RING, RIM, 0, 0.045, 180 - angle(-26), 180 - angle(26), 16, { bevel: 0.012 })); add('brass-rim', arch(face, 0, PIVOT[1], RIM, RIM + 0.07, -0.01, 0.08, 180 - angle(-26.5), 180 - angle(26.5), 16)); add('iron-arm', beam([0, 1.99, PIVOT[2] + 0.03], [0, 1.99, PIVOT[2] + 0.1], 0.34, 0.1, [0, 1, 0]))
  for (const q of [0, 6, 12]) { const a = angle(q) * DEG, p = (r: number): V3 => [Math.sin(a) * r, PIVOT[1] - Math.cos(a) * r, PIVOT[2] + 0.2]; add('notch', rod([p(0.95), p(RING + 0.05)], 0.016, 5)) }
  // where it all comes from: a basket of pillows on the left, a tin of biscuits on the right
  add('basket', lathe([[0.36, 0], [0.43, 0.2], [0.45, 0.42], [0.41, 0.42], [0.38, 0.2]], 14, 0, -2.62, 0.62)); add('tin', lathe([[0.3, 0], [0.32, 0.03], [0.31, 0.5], [0.335, 0.52], [0.335, 0.57], [0.28, 0.57], [0.27, 0.3]], 14, 0, 2.62, 0.62)); add('tin-band', lathe([[0.322, 0.16], [0.325, 0.4]], 14, 0, 2.62, 0.62))
  for (const [i, [x, z, y]] of ([[-2.78, 0.6, 0.3], [-2.5, 0.72, 0.36], [-2.62, 0.5, 0.44]] as const).entries()) list.push(...pillow([x, y, z], 40 * i, i)); for (let i = 0; i < 6; i++) add('biscuit', biscuit([2.62 + Math.sin(i * 2.4) * 0.07, 0.4 + i * 0.056, 0.62 + Math.cos(i * 2.4) * 0.07], i * 40))
  m.pieces(list, RULES)
  m.under(0, 0.0, Z, 6.6, 6.6); m.under(-2.62, 0, 0.62, 1.1, 1); m.under(2.62, 0, 0.62, 0.9, 0.8); m.under(0, 0.41, PIVOT[2], 1.7, 1.5); m.foot('moss', [-2.6, 0, Z + 1.72], [-1.2, 0, Z + 2.87]); m.foot('dirt', [1.2, 0, Z + 2.87], [2.6, 0, Z + 1.72])
  k.lamp(0, 9.62, Z, 5.2, 1.3); k.lamp(-1.72, 4.62, 0.12, 4.2, 0.8); k.lamp(1.72, 4.62, 0.12, 4.2, 0.8); k.lamp(0, 4.9, 2.3, 5.4, 0)
  for (const s of [1, -1]) m.glow(1.72 * s, 4.62, 0.12, 0.42); m.glow(0, 9.62, Z, 0.8)
  k.n.veils.push(...m.veils)
  for (const q of [0, 6, 12]) { const a = angle(q) * DEG; const r = (RING + 0.05 + RIM) / 2; k.words(Math.sin(a) * r, PIVOT[1] - Math.cos(a) * r - 0.075, PIVOT[2] + 0.182, String(q), 0.15, { mat: 'plum', dark: 'cloth' }) }
  k.words(0, 5.665, Z + R + 0.185, 'THE ADMIRAL', 0.3, { mat: 'bone', dark: 'cloth' })
}
const RULES: Record<string, string | [string, object]> = {
  iron: IRON, brass: BRASS, stone: STONE, glass: ['glass skin', { lines: 0 }], notch: ['plum skin', { lines: 0 }], scale: ['#f0deb8 skin', { wear: 0.35, lines: 0.2 }], board: ['#3b2a56 planks', { wear: 0.3, lines: 0.5 }], 'rail#': ['#b8543a planks', { wear: 0.4, lines: 0.5, ink: 1.4 }], 'zone-dark': ['#6a4a8c skin', { wear: 0.4, lines: 0.3 }], 'zone-red': ['#d2503f skin', { wear: 0.4, lines: 0.3 }], 'zone-gold': ['#efb23c skin', { wear: 0.4, lines: 0.3 }], 'zone-mint': ['#53c39a skin', { wear: 0.4, lines: 0.3 }], tip: ['#fff1d2 skin', { lines: 0 }],
  basket: ['#b36d3d planks', { wear: 0.4, lines: 0.8 }], tin: ['teal metal', { wear: 0.5, lines: 0.4 }], 'tin-band': ['coral metal', { wear: 0.4, lines: 0.3, ink: 0.5 }], biscuit: ['#d9a45c skin', { lines: 0.9, wear: 0.6 }], hole: ['#7a4a22 plain', { ink: 0 }], piping: ['#8a3d3a rope', { ink: 0.5, lines: 0.3 }], 'pillow-0': ['bone cloth', { lines: 0.5 }], 'pillow-1': ['mint cloth', { lines: 0.5 }], 'pillow-2': ['coral cloth', { lines: 0.5 }], wood: BEAM, rope: ['iron metal', { wear: 0.3, lines: 0.3 }],
}

/** a ship's biscuit: baked twice, hard as a board and as thick as two fingers, so three of them on a pan are three and nobody has to guess */
const biscuit = (c: V3, turn = 0): ReturnType<typeof rod> => lathe([[0.138, c[1]], [0.168, c[1] + 0.018], [0.166, c[1] + 0.05], [0.13, c[1] + 0.068]], 11, turn, c[0], c[2], { capTop: true, wob: (i, j) => [0.008 * Math.sin(i * 2.7 + c[0] * 40 + j), 0.004 * Math.sin(i * 1.9 + c[2] * 30)] })
/** a cushion: thick in the middle, a cord sewn round its edge and a tuft at every corner. Without those it's a stone */
const pillow = (c: V3, turn: number, k: number): { name: string; S: ReturnType<typeof rod> }[] => {
  const X: V3 = [Math.cos(turn * DEG), 0, Math.sin(turn * DEG)], S: V3 = [-X[2], 0, X[0]], p = (u: number, v: number, y = 0): V3 => [c[0] + X[0] * u + S[0] * v, c[1] + y, c[2] + X[2] * u + S[2] * v], soft = (t: number): number => Math.sign(t) * Math.abs(t) ** 0.42
  return [
    { name: 'pillow-' + k, S: stuffed([[-0.185, 0.105, 0.014], [-0.15, 0.12, 0.04], [-0.075, 0.112, 0.062], [0, 0.108, 0.068], [0.075, 0.112, 0.062], [0.15, 0.12, 0.04], [0.185, 0.105, 0.014]].map(([d, w, h]) => ({ c: p(d!, 0), w: w!, h: h!, side: S, up: [0, 1, 0] as V3 })), 12, [0.6, 0.9]) },
    { name: 'piping', S: rod(Array.from({ length: 21 }, (_, q) => { const a = (q / 20) * 360 * DEG; return p(0.186 * soft(Math.cos(a)), 0.118 * soft(Math.sin(a))) }), 0.013, 5, { end: OPEN }) },
    ...([[1, 1], [1, -1], [-1, 1], [-1, -1]] as const).map(([u, v]) => ({ name: 'piping', S: rod([p(0.178 * u, 0.108 * v), p(0.205 * u, 0.128 * v, -0.004), p(0.236 * u, 0.146 * v, -0.022)], t => 0.012 + 0.014 * Math.sin(t * 2.6), 6) })),
  ]
}

/** where the n-th thing lies in its pan, from the middle of the board. Whoever counts them has to see every one: biscuits in small stacks at the front, pillows two by two */
const lies = (side: 0 | 1, n: number): V3 => {
  if (side) { const [x, z] = PILES[Math.floor(n / 4) % 6]!; return [x + 0.011 * Math.sin(n * 2.3), 0.07 * (n % 4), z] }
  return [(n % 2 ? 0.215 : -0.215) + 0.012 * Math.sin(n * 1.7), 0.07 + 0.118 * Math.floor(n / 2), 0.17 + 0.015 * Math.sin(n * 2.9)]
}
const MOST = [12, 24] as const, PILES: [number, number][] = [[-0.19, 0.32], [0.19, 0.3], [0, -0.02], [-0.37, -0.02], [0.37, -0.03], [0, -0.37]]

interface Fly { mesh: Group; side: 0 | 1; from: V3; to: () => V3; t: number; long: number; in: boolean; spin: number }

class Admiral implements Thing {
  readonly mesh = new Group()
  readonly you = 1.15
  readonly owner: V3 = [-0.62, 0, 1.0]
  readonly top: V3 = [0, 9.62, Z]
  readonly voice = 'owner' as const
  /** beside the board there's just room for two lines between the hoop of the cage and the top of his head */
  readonly atOnce = 2
  readonly plays = [{ name: 'biscuits', label: 'Eat a biscuit', x: 2.7 }]
  private scales = new Scales(ARM, LOW, HEAVY, CHAIN)
  private beam!: Group; private pans!: [Group, Group]; private heaps!: [ReturnType<typeof heap>, ReturnType<typeof heap>]; private bird!: Parrot; private place: Group; private home: Bone
  /** what there should be, what lies there, what is in the air */
  private want: [number, number] = [0, 0]; private there: [number, number] = [0, 0]; private air: Fly[] = []; private pool: [Group[], Group[]] = [[], []]; private wait = 0; private rain = false; private throws = 0
  constructor(private w: World, private l: Lot, private i: number) {
    this.place = new Group(); this.place.position.set(...w.out(l, 0, 0, 0)); this.place.rotation.y = yawAt(l.s); this.mesh.add(this.place)
    this.home = [l.tx, 0, -l.tz, l.x + l.tz * FACADE, 0, 1, 0, l.y, l.tz, 0, l.tx, l.z - l.tx * FACADE]
  }
  /** Beam, pans, heaps and bird are drawn one after the other, so no picture waits for all of them */
  *rise(): Generator<void, this> {
    const { w, i } = this, put = (m: Mesh, g = new Group()): Group => { g.add(m); this.place.add(g); return g }
    this.beam = put(piece(w, i, 7, m => m.pieces([
      { name: 'wood', S: slab(plane([0, 0, 1], 0), [[-ARM - 0.05, -0.02], [-0.5, -0.12], [0, -0.17], [0.5, -0.12], [ARM + 0.05, -0.02], [ARM + 0.05, 0.075], [0.5, 0.1], [0, 0.14], [-0.5, 0.1], [-ARM - 0.05, 0.075]], -0.06, 0.06, 0.02) },
      ...[-1, 1].flatMap(s => [{ name: 'brass', S: rod([[s * (ARM - 0.1), 0.03, 0], [s * (ARM + 0.12), 0.03, 0]], 0.092, 8) }, { name: 'iron-hook', S: rod([[s * ARM, -0.03, 0], [s * ARM, -0.12, 0.02], [s * (ARM + 0.03), -0.16, 0.03], [s * ARM, -0.2, 0.02], [s * (ARM - 0.04), -0.16, 0]], 0.02, 6) }]),
      // his perch, on two short posts
      { name: 'iron-perch', S: rod([[-0.42, 0.27, 0.0], [0.42, 0.27, 0.0]], 0.052, 9) }, ...[-1, 1].map(s => ({ name: 'brass-post', S: rod([[s * 0.34, 0.08, 0], [s * 0.34, 0.25, 0]], 0.035, 7) })), ...[-1, 1].map(s => ({ name: 'brass-ball', S: lathe([[0, 0.2], [0.07, 0.23], [0.075, 0.28], [0.04, 0.335], [0, 0.345]], 9, 0, s * 0.45, 0) })),
      // the needle hangs in front of the column
      { name: 'tip-needle', S: rod([[0, 0.02, 0.27], [0, -1, 0.27]], 0.03, 7) }, { name: 'brass-hub', S: bolt([0, 0, 0.21], [0, 0, 1], 0.1) }, { name: 'tip', S: slab(plane([0, 0, 1], 0.27), [[0, -RING], [0.08, -1.02], [0, -0.93], [-0.08, -1.02]], -0.015, 0.03, 0.008) },
    ], RULES)))
    this.beam.position.set(...PIVOT); yield
    const pan = (s: number): Group => put(piece(w, i, 11 + s, m => m.pieces([
      ...[90, 210, 330].map(a => ({ name: 'rope', S: cord([[0, -0.2, 0], [Math.cos(a * DEG) * 0.26, -0.2 - CHAIN * 0.48, Math.sin(a * DEG) * 0.26], [Math.cos(a * DEG) * 0.52, -CHAIN - 0.12, Math.sin(a * DEG) * 0.52]], 0.017, { sides: 5 }) })), { name: 'brass-ring', S: lathe([[0.0, -0.27], [0.05, -0.25], [0.055, -0.2], [0.03, -0.15], [0, -0.145]], 8) },
      { name: 'wood', S: lathe([[0.42, -CHAIN - 0.23], [0.55, -CHAIN - 0.21], [0.58, -CHAIN - 0.17], [0.57, -CHAIN - 0.12]], 18, 0, 0, 0, { capTop: true, capBottom: true }) }, { name: 'brass-band', S: lathe([[0.586, -CHAIN - 0.19], [0.586, -CHAIN - 0.145]], 18) },
    ], RULES)))
    const left = pan(0); yield; this.pans = [left, pan(1)]; yield
    const one = (side: 0 | 1) => (m: Make, n: number): void => { const p = lies(side, n), c: V3 = [p[0], p[1] - CHAIN - 0.12, p[2]]; if (side) m.pieces([{ name: 'biscuit', S: biscuit(c, n * 37) }], RULES); else m.pieces(pillow(c, 11 * Math.sin(n * 2.1), (n + Math.floor(n / 2)) % 3), RULES) }
    const a = heap(w, i, MOST[0], one(0)); yield; const b = heap(w, i, MOST[1], one(1)); yield; this.heaps = [a, b]; this.pans.forEach((p, s) => p.add(this.heaps[s]!.mesh))
    this.bird = new Parrot(w.ink, 63); this.mesh.add(this.bird.mesh)
    this.night({ biscuits: 3, hours: 8, rain: false }, true); return this
  }
  lens(f: Frame): Lens {
    // the pans, the bird and his words over his head fill the free part of the picture. Pure numbers, so it fits every screen
    const turn = -9 * DEG, m = Math.min(f.h * 0.125, (f.x1 - f.x0) / 4.3), far = new Lens([0, 0, 0], turn, f.w, f.h), d = far.f / m, side = ((f.x0 + f.x1) / 2 - 8 - f.w / 2) / m, up = PIVOT[1] + 2.6 - (f.h * 0.485) / m
    return new Lens([-far.out[0] * d - far.right[0] * side, up, PIVOT[2] - far.out[1] * d - far.right[1] * side], turn, f.w, f.h)
  }
  night(values: Record<string, Json>, now = false): void {
    const n = (k: string, most: number): number => Math.max(0, Math.min(most, Math.round(Number(values[k]) || 0))); this.want = [n('hours', MOST[0]), n('biscuits', MOST[1])]; this.rain = values.rain === true
    if (now) { for (const f of this.air) this.rest(f); this.air.length = 0; this.there = [...this.want]; this.scales.left = this.there[0] * PILLOW; this.scales.right = this.there[1] * BISCUIT; this.scales.still(); this.heaps.forEach((h, s) => h.show(this.there[s]!)) }
  }
  get mood(): number { return this.want[0] * 2 - this.want[1] }
  /** first everything has landed, and the needle has made up its mind */
  async begin(o: Act): Promise<void> { this.bird.aside = true; for (let t = 0; t < 40 && this.moving; t++) await o.rest(0.06) }
  async line(text: string, n: number, o: Act): Promise<void> {
    // he looks where the words come from: at you, at the biscuits, at the needle, and up at the sky before he gives advice
    this.bird.listenTo(n === 1 ? this.panAt(1, 0.1) : n === 2 ? this.dial() : n === 3 ? this.out([1.5, 9, 6]) : null); await o.rest(n ? 0.26 : 0.12)
    this.bird.listenTo(null); this.bird.speak(text); o.say(text); await o.rest(this.bird.long + 0.22); this.bird.hush()
  }
  async end(): Promise<void> { this.bird.hush() }
  speaks(up: boolean): void { if (up && !this.bird.aside) this.bird.listenTo(null); this.bird.aside = up }
  mouth(): V3 { return this.bird.mouth() }
  face(): { at: V3; r: number } { return this.bird.face() }
  /** his head and his chest, the dial under him, and the whole board with his name: a paper that starts right behind the last letter still looks as if it lay on it */
  keep(): Kept[] { const h = this.bird.face().at; return [[h, 0.27, 0.3, 0.7], [this.dial(), 1.0, 0.5, 0.42], [this.out([0, 5.77, Z + R + 0.185]), 1.85, 0.24, 0.24]] }
  private get moving(): boolean { return this.air.length > 0 || this.there.some((n, s) => n !== this.want[s]) || Math.abs(this.scales.speed) > 0.05 }
  private out(p: V3): V3 { return this.w.out(this.l, ...p) }
  private dial(): V3 { return this.out([0, PIVOT[1] - 1.3, PIVOT[2] + 0.3]) }
  private hook(side: 0 | 1): V3 { const a = this.scales.tilt, s = side ? 1 : -1; return [PIVOT[0] + s * ARM * Math.cos(a), PIVOT[1] + s * ARM * Math.sin(a), PIVOT[2]] }
  private panAt(side: 0 | 1, up = 0, x = 0, z = 0): V3 { const h = this.hook(side), a = this.scales.swing[side] * (side ? 1 : -1); return this.out([h[0] + x + Math.sin(a) * CHAIN, h[1] - (CHAIN + 0.12) * Math.cos(a) + up, h[2] + z]) }
  /** the next one that is missing gets thrown in, the next one too many comes back out. Lale does it, from where the owner stands */
  private supply(dt: number): void {
    this.wait -= dt; if (this.wait > 0) return
    for (const side of [0, 1] as const) {
      const coming = this.air.filter(f => f.side === side && f.in).length, have = this.there[side] + coming, hand: V3 = [this.owner[0] + 0.25, 1.15, this.owner[2] - 0.2]
      if (have < this.want[side]) { const n = have, p = lies(side, n); this.fly(side, this.out(hand), () => this.panAt(side, p[1], p[0], p[2]), true); this.wait = 0.13; return }
      if (this.there[side] > this.want[side] && !coming) { const n = --this.there[side], p = lies(side, n), from = this.panAt(side, p[1], p[0], p[2]); this.scales.take(side, side ? BISCUIT : PILLOW); this.heaps[side]!.show(n); this.fly(side, from, () => this.out(side ? [2.62, 0.5, 0.62] : [-2.62, 0.4, 0.62]), false); this.wait = 0.09; return }
    }
  }
  private fly(side: 0 | 1, from: V3, to: () => V3, inwards: boolean): void {
    let g = this.pool[side].pop(); if (!g) { g = new Group(); g.add(piece(this.w, this.i, 3, m => m.pieces(side ? [{ name: 'biscuit', S: biscuit([0, -0.034, 0]) }] : pillow([0, 0, 0], 0, this.throws % 3), RULES))); this.mesh.add(g) }
    g.visible = true; this.throws++; this.air.push({ mesh: g, side, from, to, t: 0, long: inwards ? 0.62 : 0.7, in: inwards, spin: (this.throws % 2 ? 1 : -1) * (4 + (this.throws % 3)) })
  }
  private rest(f: Fly): void { f.mesh.visible = false; this.pool[f.side].push(f.mesh) }
  update(dt: number, o: { camera: World['camera']; clock: number; level: number; writing: boolean }): void {
    this.supply(dt)
    this.air = this.air.filter(f => {
      f.t += dt; const T = f.long, t = Math.min(f.t, T), to = f.to(), u = t / T, up = (to[1] - f.from[1]) / T + 0.5 * 9.81 * T // thrown so hard that it comes down exactly there
      f.mesh.position.set(f.from[0] + (to[0] - f.from[0]) * u, f.from[1] + up * t - 0.5 * 9.81 * t * t, f.from[2] + (to[2] - f.from[2]) * u); f.mesh.rotation.set(f.side ? f.spin * (T - t) : f.spin * 0.3 * (T - t), yawAt(this.l.s), 0)
      if (f.t < T) return true
      if (f.in) { this.there[f.side]++; this.heaps[f.side]!.show(this.there[f.side]!); this.scales.land(f.side, f.side ? BISCUIT : PILLOW, Math.abs(up - 9.81 * T)); if (!this.bird.busy) this.bird.glance(this.panAt(f.side, 0.1), 0.7) }
      this.rest(f); return false
    })
    this.scales.update(dt); const a = this.scales.tilt
    this.beam.rotation.z = a; for (const s of [0, 1] as const) { const h = this.hook(s); this.pans[s].position.set(...h); this.pans[s].rotation.z = this.scales.swing[s] * (s ? 1 : -1) }
    // the Admiral holds on to his perch, a hand's breadth above the edge the beam turns on
    const up = 0.27 + 0.052, perch: V3 = [PIVOT[0] - Math.sin(a) * up, PIVOT[1] + Math.cos(a) * up, PIVOT[2]], m = this.mood
    this.bird.fat = Math.min(1, this.there[1] / 20); this.bird.feels = m >= 12 ? 'blush' : m >= 6 ? 'calm' : m >= 0 ? 'bored' : 'pin'; const kid = this.w.kid.group.position
    this.bird.update({ dt, place: bones(this.home, at(perch)), tip: a / DEG, speed: this.scales.speed / DEG, watch: [kid.x, kid.y + 1.05, kid.z], camera: o.camera, clock: o.clock })
    void this.rain; void o.level; void o.writing
  }
  keeper(o: Folk, at: { near: boolean; writing: boolean; level: number }): void {
    const w = this.w, l = this.l, busy = this.air.some(f => f.in && f.t < 0.25); w.stand(o, l, ...this.owner)
    const to = yawAt(l.s) + (at.writing ? (o.pose === 'talk' ? 0.7 : busy ? 2.6 : 0.55) : 0.35); o.yaw += Math.atan2(Math.sin(to - o.yaw), Math.cos(to - o.yaw)) * 0.16
    if (o.pose !== 'talk') o.pose = busy ? 'work' : at.near ? (at.writing ? 'idle' : at.level >= 5 ? 'wave' : 'beckon') : at.level >= 5 ? 'idle' : 'cold'
    o.look = at.near ? w.kid.light : null
  }
  dispose(): void { this.bird.dispose(); this.mesh.removeFromParent() }
}
export default {
  who: { build: 'child', head: 'cap', extra: 'bag' },
  draw,
  make: (w, l, i) => new Admiral(w, l, i).rise(),
} satisfies SiteDef
