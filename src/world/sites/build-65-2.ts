// @ts-nocheck -- A DRAFT: never compiled, never seen, nothing imports it yet. This line goes as soon as somebody works on it.
// The Stair Organ: a street organ as big as a house whose stairs come up out of the ground, one for each note, as high as its number. The wind that lifts a stair also sounds its pipe: pipe 1
// is the longest and the deepest, seven numbers further up a pipe is half as long and sounds an octave higher. Stand on a stair and it gives a little and sounds again, like a pedal.
// The tune hangs on the roll as holes, the rope with the pennants says how high a stair may go, the red cuff on the left pole how far everything moves up. docs/research/real/stair-organ.md
import { Group, Mesh } from 'three'
import type { Json } from '../../engine/types'
import { noise } from '../../audio/noise'
import type { Ledge } from '../../move/body'
import { gust, leanOf } from '../../physics/wind'
import type { Kit } from '../kit'
import { nameMesh } from '../letters'
import { Make } from '../make'
import type { Folk } from '../people'
import type { V3 } from '../pen'
import { arch, beam, bolt, lathe, rod, slab } from '../fronts/tower/build'
import { cord } from '../fronts/tower/forms'
import { plane } from '../fronts/tower/plane'
import { Lens, type Frame } from '../shot'
import { yawAt, type Lot } from '../strip'
import type { World } from '../world'
import { piece, type SiteDef, type Thing } from './site'

/** one number is this much of a stair: low enough to walk up when the next note is one higher */
const STEP = 0.3
/** the stairs: how many there are, where the first one stands, how far apart, how wide, and how deep they lie in front of the way she walks */
const N = 6, X0 = -0.6, PITCH = 0.78, WIDE = 0.73, NEAR = 2.06, FAR = 1.16, MOST = 14
const at = (k: number): number => X0 + k * PITCH
/** the case behind them, the poles beside them, the roll, and where the pipes stand */
const L = -1.32, R = 4.02, BACK = -1.5, ROLL = [3.3, 4.12] as const, FEET = 4.52, POLE = [-1.18, 3.86] as const, PZ = 0.34
const DEG = Math.PI / 180, OPEN: [false, false] = [false, false], FRONT = plane([0, 0, 1], 0)
const WHEEL: V3 = [-2.38, 1.32, -0.12]
/** pipe n, 1 to 14: seven further and it is half as long. Thinner too, but less so, or the high ones would only hiss */
const long = (n: number): number => 2.35 * 2 ** (-(n - 1) / 7), fat = (n: number): number => 0.185 * 2 ** (-(n - 1) / 11)
const pipeAt: number[] = []; { let x = L + 0.32; for (let n = 1; n <= MOST; n++) { x += fat(n); pipeAt[n] = x; x += fat(n) + 0.075 } }

type Shape = ReturnType<typeof rod>
const TEAL: [string, object] = ['#1f6f73 planks', { wear: 0.35, lines: 0.45 }], CORAL: [string, object] = ['#d2503f planks', { wear: 0.35, lines: 0.35, ink: 1.6 }], BONE: [string, object] = ['#f0dfb8 planks', { wear: 0.4, lines: 0.3, ink: 1.5 }], BRASS: [string, object] = ['brass metal', { wear: 0.25, lines: 0.4 }], IRON: [string, object] = ['iron metal', { wear: 0.4, lines: 0.4 }], WOOD: [string, object] = ['#b36d3d planks', { wear: 0.25, lines: 0.42, ink: 1.6 }]
const RULES: Record<string, string | [string, object]> = {
  teal: TEAL, coral: CORAL, bone: BONE, brass: BRASS, iron: IRON, wood: WOOD, stone: ['#8f8465 stone', { ink: 1.7, wear: 0.5, lines: 0.5 }], paper: ['#f6e6c0 skin', { wear: 0.35, lines: 0.12, ink: 1.4 }], line: ['#c9ab7a plain', { ink: 0 }], hole: ['#2a1a33 plain', { ink: 0 }], tin: ['#cfd3d8 metal', { wear: 0.3, lines: 0.35, ink: 1.2 }], dark: ['#241a38 skin', { lines: 0, ink: 0.6 }], glass: ['glass skin', { lines: 0 }], leather: ['#8a3b2e cloth', { lines: 0.5 }], hemp: ['hemp rope', { ink: 1 }],
  'flag-0': ['coral cloth', { lines: 0.3 }], 'flag-1': ['mustard cloth', { lines: 0.3 }], 'flag-2': ['mint cloth', { lines: 0.3 }], plate: ['#f6e6c0 skin', { wear: 0.3, lines: 0.1, ink: 1.4 }], red: ['#d2503f skin', { wear: 0.3, lines: 0.1, ink: 1.4 }],
}

function draw(k: Kit): void {
  if (!k.p.paint) return
  const m = new Make(k.p, 57), list: { name: string; S: Shape }[] = [], add = (name: string, S: Shape): void => { list.push({ name, S }) }
  const bar = (name: string, a: V3, b: V3, w: number, d: number): void => add(name, beam(a, b, w, d, [0, 0, 1], { bevel: 0.025 }))
  m.stone(L - 2.1, -0.4, BACK - 0.25, R + 0.28, 0.13, -0.02)
  // the case: boards behind, a frame in front, an arch in each of the three fields
  add('teal-back', slab(FRONT, [[L, 0.12], [R, 0.12], [R, FEET - 0.1], [L, FEET - 0.1]], -0.62, -0.5, 0.02)); for (const x of [L + 0.05, R - 0.05]) add('teal-side', slab(plane([1, 0, 0], x), [[0.5, 0.12], [-BACK, 0.12], [-BACK, FEET - 0.1], [0.5, FEET - 0.1]], -0.05, 0.05, 0.02))
  const field = (R - L) / 3; for (let i = 0; i < 4; i++) bar('coral-post', [L + field * i, 0.12, -0.4], [L + field * i, ROLL[0] - 0.05, -0.4], 0.2, 0.26)
  for (const y of [0.24, ROLL[0] - 0.14]) bar('coral-rail', [L - 0.1, y, -0.38], [R + 0.1, y, -0.38], 0.22, 0.3)
  for (let i = 0; i < 3; i++) { const x = L + field * (i + 0.5); add('bone-arch', arch(FRONT, x, 1.95, 0.56, 0.68, -0.5, -0.4, -90, 90, 14)); for (const s of [-1, 1]) bar('bone-leg', [x + s * 0.62, 0.36, -0.45], [x + s * 0.62, 1.97, -0.45], 0.12, 0.1); add('brass-key', bolt([x, 2.62, -0.36], [0, 0, 1], 0.13)) }
  // the roll the tune hangs on, wound from one side to the other
  add('teal-roll', slab(FRONT, [[L, ROLL[0] - 0.06], [R, ROLL[0] - 0.06], [R, ROLL[1] + 0.08], [L, ROLL[1] + 0.08]], -0.5, -0.24, 0.02)); add('paper', slab(FRONT, [[L + 0.2, ROLL[0]], [R - 0.2, ROLL[0]], [R - 0.2, ROLL[1]], [L + 0.2, ROLL[1]]], -0.23, -0.2, 0.004))
  for (let i = 1; i < 5; i++) { const y = ROLL[0] + ((ROLL[1] - ROLL[0]) * i) / 5; add('line', slab(FRONT, [[L + 0.24, y - 0.008], [R - 0.24, y - 0.008], [R - 0.24, y + 0.008], [L + 0.24, y + 0.008]], -0.2, -0.196, 0)) }
  for (const x of [L + 0.12, R - 0.12]) { add('paper-wound', lathe([[0.13, ROLL[0] - 0.02], [0.13, ROLL[1] + 0.02]], 12, 0, x, -0.16)); for (const [a, b] of [[ROLL[0] - 0.12, ROLL[0] - 0.02], [ROLL[1] + 0.02, ROLL[1] + 0.12]] as const) add('brass-cap', lathe([[0.16, a], [0.17, (a + b) / 2], [0.16, b]], 12, 0, x, -0.16, { capTop: true, capBottom: true })) }
  // the board with its name, its upper edge cut like a wave, and the chest the pipes stand in
  const wave = Array.from({ length: 25 }, (_, i): [number, number] => { const u = i / 24; return [R + 0.14 - (R - L + 0.28) * u, FEET + 0.02 + 0.1 * Math.abs(Math.sin(u * Math.PI * 4)) + 0.12 * Math.sin(u * Math.PI)] })
  add('coral-name', slab(FRONT, [[L - 0.14, ROLL[1] + 0.02], [R + 0.14, ROLL[1] + 0.02], ...wave], -0.3, -0.14, 0.03)); add('teal-chest', slab(FRONT, [[L, FEET - 0.2], [R, FEET - 0.2], [R, FEET - 0.02], [L, FEET - 0.02]], -1.1, -0.3, 0.02))
  // the lantern that waits for the flame, on a post behind the short pipes
  bar('wood-mast', [3.42, FEET - 0.1, -0.95], [3.42, 6.5, -0.95], 0.14, 0.14); add('brass-crown', lathe([[0.34, 6.46], [0.36, 6.54], [0.24, 6.62], [0.24, 6.68]], 12, 0, 3.42, -0.95, { capTop: true, capBottom: true })); add('glass', lathe([[0.2, 6.68], [0.25, 6.86], [0.25, 7.04], [0.2, 7.18]], 12, 0, 3.42, -0.95)); add('brass-hood', lathe([[0.32, 7.16], [0.27, 7.24], [0.09, 7.42], [0, 7.46]], 12, 0, 3.42, -0.95, { capBottom: true }))
  // two poles with a band for every number, and an iron collar round each hole in the ground
  for (const x of POLE) { add('wood-pole', rod([[x, 0, PZ], [x, 4.3, PZ]], 0.05, 9)); add('brass-ball', lathe([[0, 4.28], [0.08, 4.32], [0.09, 4.38], [0.05, 4.45], [0, 4.47]], 10, 0, x, PZ)); for (let n = 1; n <= MOST; n++) add('bone-band', lathe([[0.056, n * STEP - 0.03], [0.064, n * STEP - 0.02], [0.064, n * STEP + 0.02], [0.056, n * STEP + 0.03]], 9, 0, x, PZ)); add('stone-pole', lathe([[0.2, 0], [0.2, 0.08], [0.13, 0.16]], 10, 0, x, PZ, { capTop: true })) }
  for (let q = 0; q < N; q++) { const x = at(q), a = WIDE / 2 + 0.02, F = plane([0, 1, 0], 0.012); void F; for (const [p, r, w, d] of [[[x - a, 0.015, NEAR + 0.03], [x + a, 0.015, NEAR + 0.03], 0.05, 0.06], [[x - a, 0.015, FAR - 0.03], [x + a, 0.015, FAR - 0.03], 0.05, 0.06], [[x - a, 0.015, FAR - 0.03], [x - a, 0.015, NEAR + 0.03], 0.05, 0.05], [[x + a, 0.015, FAR - 0.03], [x + a, 0.015, NEAR + 0.03], 0.05, 0.05]] as [V3, V3, number, number][]) add('iron-collar', beam(p, r, w, d, [0, 1, 0], { bevel: 0.008 })) }
  // the trestle the bellows lie on, and the bearing of the wheel
  for (const x of [-3.28, -1.72]) for (const z of [-1.35, -0.55]) bar('wood-leg', [x, 0.12, z], [x, 1.5, z], 0.12, 0.12); bar('wood-top', [-3.42, 1.55, -0.95], [-1.58, 1.55, -0.95], 0.12, 1.1); bar('wood-bearing', [WHEEL[0], 0.12, -0.36], [WHEEL[0], WHEEL[1] + 0.12, -0.36], 0.2, 0.16); add('wood-duct', beam([-1.7, 1.0, -0.95], [L + 0.1, 1.0, -0.95], 0.3, 0.3, [0, 0, 1], { bevel: 0.02 }))
  m.pieces(list, RULES)
  m.under(1.35, 0.0, -0.1, 5.9, 1.2); m.under(-2.5, 0.13, -0.9, 2.2, 1.2); for (const x of POLE) m.under(x, 0, PZ, 0.6, 0.5); m.foot('moss', [L - 2.0, 0, 0.0], [L - 0.9, 0, 0.0]); m.foot('dirt', [R - 1.4, 0, 0.0], [R + 0.2, 0, 0.0])
  k.lamp(3.42, 6.92, -0.95, 5, 1.2); m.glow(3.42, 6.92, -0.95, 0.7); for (const x of [L + 0.02, R - 0.02]) { k.lamp(x, ROLL[0] - 0.42, 0.3, 4.4, 0.8); m.glow(x, ROLL[0] - 0.42, 0.3, 0.4) }
  k.lamp((L + R) / 2, 2.4, 2.6, 5.2, 0)
  k.n.veils.push(...m.veils)
  k.words((L + R) / 2, ROLL[1] + 0.13, -0.12, 'THE STAIR ORGAN', 0.27, { mat: 'bone', dark: 'cloth' }); for (const n of [2, 4, 6, 8, 10, 12]) k.words(POLE[0] - 0.24, n * STEP - 0.075, PZ + 0.02, String(n), 0.17, { mat: 'bone', dark: 'cloth' })
}

/** goes after a height the way a thing on wind does: quickly, a little too far, and then it sits */
class Spring {
  v = 0; want = 0
  constructor(public y = 0, private k = 190, private c = 17) { this.want = y }
  update(dt: number): void { for (let t = Math.min(dt, 0.1); t > 0; t -= 1 / 240) { const h = Math.min(t, 1 / 240); this.v += ((this.want - this.y) * this.k - this.v * this.c) * h; this.y += this.v * h } }
  get still(): boolean { return Math.abs(this.want - this.y) < 0.004 && Math.abs(this.v) < 0.02 }
}
interface Stair { mesh: Group; h: Spring; /** its number, 0 lies in the ground */ n: number; plate: Mesh; ledge: Ledge; clicks: number; under: boolean }

class Organ implements Thing {
  readonly mesh = new Group()
  readonly you = -1.72
  readonly owner: V3 = [-2.86, 0, 0.5]
  readonly top: V3 = [3.42, 6.92, -0.95]
  readonly voice = 'none' as const
  readonly plays = [{ name: 'tune', label: 'Turn the roll', x: -2.35 }]
  private place = new Group(); private stairs: Stair[] = []; private pipes: { mesh: Mesh; hop: Spring }[] = []; private holes: Group[] = []; private rope: Group; private cuff: Group; private wheel: Group; private bag: Group; private lid: Group
  private numbers: Mesh[] = []; private count: { mesh: Group; plate: Mesh }; private flag: { mesh: Group; plate: Mesh; h: Spring }
  private ropeAt = new Spring(2.7, 60, 11); private cuffAt = new Spring(0, 60, 11); private air = new Spring(0.35, 30, 9); private spin = 0; private turn = 0; private tune: number[] = []; private playing = false
  constructor(private w: World, private l: Lot, private i: number) {
    this.place.position.set(...w.out(l, 0, 0, 0)); this.place.rotation.y = yawAt(l.s); this.mesh.add(this.place)
    const put = (mesh: Mesh | null, g = new Group(), into: Group = this.place): Group => { if (mesh) g.add(mesh); into.add(g); return g }, make = (seed: number, list: { name: string; S: Shape }[]): Mesh => piece(w, i, seed, m => m.pieces(list, RULES))
    for (let n = 0; n <= 99; n++) if (n <= MOST + 6) this.numbers.push(nameMesh([{ text: String(n), size: 0.2, at: [0, 0, 0], tx: 1, tz: 0, tilt: 0, zone: i, s: l.s, r: 0, mat: 'ink', dark: 'cloth', face: 'code' }], w.ink.glyphs, w.sheet)!)
    // one stair: a tread of oak with a brass nose, on a post that is painted new for every number
    const post: { name: string; S: Shape }[] = [{ name: 'wood-tread', S: beam([-WIDE / 2, -0.045, (NEAR + FAR) / 2], [WIDE / 2, -0.045, (NEAR + FAR) / 2], 0.09, NEAR - FAR, [0, 0, 1], { bevel: 0.015 }) }, { name: 'brass-nose', S: beam([-WIDE / 2, -0.03, NEAR + 0.02], [WIDE / 2, -0.03, NEAR + 0.02], 0.05, 0.045, [0, 0, 1], { bevel: 0.012 }) }, { name: 'plate', S: beam([-0.17, -0.235, NEAR - 0.02], [0.17, -0.235, NEAR - 0.02], 0.24, 0.04, [0, 0, 1], { bevel: 0.015 }) }, { name: 'iron-hanger', S: rod([[-0.12, -0.12, NEAR - 0.03], [-0.12, -0.02, NEAR - 0.03]], 0.012, 5) }, { name: 'iron-hanger', S: rod([[0.12, -0.12, NEAR - 0.03], [0.12, -0.02, NEAR - 0.03]], 0.012, 5) }]
    for (let n = 0; n < MOST; n++) post.push({ name: n % 2 ? 'wood-post' : 'bone-post', S: beam([0, -0.09 - n * STEP, 1.56], [0, -0.09 - (n + 1) * STEP, 1.56], 0.36, 0.34, [0, 0, 1], { bevel: 0.02, end: OPEN, n: 1 }) })
    const first = make(3, post)
    for (let q = 0; q < N; q++) {
      const g = put(q ? new Mesh(first.geometry, first.material) : first); (g.children[0] as Mesh).frustumCulled = false; g.position.set(at(q), 0, 0); const plate = this.number(g, [0, -0.3, NEAR + 0.004])
      const ledge: Ledge = { id: `o${i}.${q}`, x0: l.s + at(q) - WIDE / 2 - 0.02, x1: l.s + at(q) + WIDE / 2 + 0.02, y: l.y - 9, lit: false }; w.carry(i, ledge); this.stairs.push({ mesh: g, h: new Spring(), n: 0, plate, ledge, clicks: 0, under: false })
    }
    for (let n = 1; n <= MOST; n++) {
      const r = fat(n), y = FEET + 0.3, h = long(n), mesh = make(n, [{ name: 'tin', S: lathe([[0.03, FEET - 0.03], [r * 0.6, FEET + 0.14], [r, y]], 11, 0, 0, 0) }, { name: 'tin', S: lathe([[r, y], [r, y + h * 0.5], [r, y + h], [r * 0.86, y + h + 0.004]], 13, 0, 0, 0) }, { name: 'dark', S: lathe([[r * 0.86, y + h], [0, y + h - 0.004]], 11, 0, 0, 0) }, { name: 'dark-mouth', S: slab(plane([0, 0, 1], r * 0.99), [[-r * 0.52, y + 0.01], [r * 0.52, y + 0.01], [r * 0.52, y + r * 0.62], [-r * 0.52, y + r * 0.62]], -0.01, 0.012, 0.004) }, { name: 'tin-lip', S: slab(plane([0, 0, 1], r), [[-r * 0.6, y + r * 0.62], [r * 0.6, y + r * 0.62], [0, y + r * 2.1]], -0.01, 0.022, 0.006) }])
      const g = put(mesh); g.position.set(pipeAt[n]!, 0, -0.62); this.pipes.push({ mesh, hop: new Spring(0, 420, 14) })
    }
    for (let q = 0; q < N; q++) this.holes.push(put(q ? new Mesh((this.holes[0]!.children[0] as Mesh).geometry, first.material) : make(5, [{ name: 'hole', S: slab(FRONT, [[-0.24, -0.032], [0.24, -0.032], [0.27, 0], [0.24, 0.032], [-0.24, 0.032], [-0.27, 0]], -0.2, -0.185, 0) }])))
    // the rope with its pennants, taut, so its upper edge is one height
    const sag = (u: number): number => -0.05 * 4 * u * (1 - u), len = POLE[1] - POLE[0], flags = 13
    this.rope = put(make(7, [{ name: 'hemp', S: cord(Array.from({ length: 13 }, (_, q): V3 => [POLE[0] + (len * q) / 12, sag(q / 12), 0]), 0.022, { sides: 6 }) }, ...POLE.map(x => ({ name: 'brass-ring', S: lathe([[0.075, -0.05], [0.09, -0.02], [0.09, 0.02], [0.075, 0.05]], 10, 0, x, 0) })), ...Array.from({ length: flags }, (_, q) => { const u = (q + 0.5) / flags, x = POLE[0] + len * u, y = sag(u) - 0.02; return { name: `flag-${q % 3}`, S: slab(FRONT, [[x, y - 0.25], [x + 0.13, y], [x - 0.13, y]], -0.008, 0.008, 0) } })])); this.rope.position.z = PZ
    this.cuff = put(make(8, [{ name: 'red', S: lathe([[0.1, -0.05], [0.115, -0.03], [0.115, 0.03], [0.1, 0.05]], 12, 0, 0, 0, { capTop: true, capBottom: true }) }, { name: 'red-hand', S: slab(FRONT, [[0.1, -0.05], [0.34, 0], [0.1, 0.05]], -0.02, 0.02, 0.006) }])); this.cuff.position.set(POLE[0], 0, PZ)
    this.wheel = put(make(9, [{ name: 'iron-rim', S: rod(Array.from({ length: 29 }, (_, q): V3 => [Math.sin((q / 28) * 2 * Math.PI) * 0.6, Math.cos((q / 28) * 2 * Math.PI) * 0.6, 0]), 0.05, 7, { end: OPEN }) }, ...Array.from({ length: 6 }, (_, q) => ({ name: 'coral-spoke', S: beam([0, 0, 0], [Math.sin(q * 60 * DEG) * 0.58, Math.cos(q * 60 * DEG) * 0.58, 0], 0.075, 0.05, [0, 0, 1], { bevel: 0.012 }) })), { name: 'brass-hub', S: bolt([0, 0, 0.04], [0, 0, 1], 0.13) }, { name: 'iron-axle', S: rod([[0, 0, -0.3], [0, 0, 0.04]], 0.045, 8) }, { name: 'wood-grip', S: rod([[0, 0.45, 0.02], [0, 0.45, 0.3]], 0.04, 8) }])); this.wheel.position.set(...WHEEL)
    // the bellows: folds of leather between two boards, a stone on top that presses the wind out evenly
    this.bag = put(make(10, [{ name: 'leather', S: lathe(Array.from({ length: 9 }, (_, q): [number, number] => [q % 2 ? 0.66 : 0.8, q / 8]), 4, 45, 0, 0) }])); this.bag.position.set(-2.5, 1.62, -0.95); this.bag.scale.set(1.25, 0.4, 0.78)
    this.lid = put(make(11, [{ name: 'wood-lid', S: beam([-0.8, 0.05, 0], [0.8, 0.05, 0], 0.1, 0.98, [0, 0, 1], { bevel: 0.02 }) }, { name: 'stone-weight', S: lathe([[0.26, 0.1], [0.28, 0.14], [0.27, 0.32], [0.2, 0.36]], 9, 10, -0.3, 0, { capTop: true }) }, { name: 'stone-weight', S: lathe([[0.2, 0.1], [0.22, 0.13], [0.2, 0.26], [0.15, 0.29]], 8, 25, 0.35, 0.05, { capTop: true }) }])); this.lid.position.set(-2.5, 2.05, -0.95)
    // a little board on the right pole for the number that comes after the tune, and a red one on a stick for a stair that would go too high
    const board = (name: string, seed: number): Group => put(make(seed, [{ name, S: beam([-0.25, 0, 0], [0.25, 0, 0], 0.36, 0.05, [0, 0, 1], { bevel: 0.02 }) }, { name: 'brass-hook', S: rod([[-0.42, 0.1, -0.02], [-0.25, 0.1, -0.02]], 0.022, 6) }]))
    const c = board('plate', 12); c.position.set(POLE[1] + 0.46, 1.62, PZ); this.count = { mesh: c, plate: this.number(c, [0, -0.08, 0.03]) }; const f = board('red', 13); f.position.set(POLE[1] + 0.46, 0, PZ); f.visible = false; this.flag = { mesh: f, plate: this.number(f, [0, -0.08, 0.03]), h: new Spring(0, 90, 12) }
    this.night({ tune: [3, 5, 0, 6, 7, 2], up: 1, top: 9 }, true)
  }
  /** an empty place for a number on something that moves */
  private number(into: Group, p: V3): Mesh { const m = new Mesh(this.numbers[0]!.geometry, this.numbers[0]!.material); m.frustumCulled = false; m.visible = false; m.position.set(...p); into.add(m); return m }
  private write(m: Mesh, text: string | null): void { const n = text === null ? -1 : Number(text), g = Number.isInteger(n) ? this.numbers[n] : undefined; m.visible = !!g; if (g) m.geometry = g.geometry }
  lens(f: Frame): Lens {
    const turn = -7 * DEG, m = Math.min(f.h * 0.112, (f.x1 - f.x0) / 7.7), far = new Lens([0, 0, 0], turn, f.w, f.h), d = far.f / m, side = ((f.x0 + f.x1) / 2 - f.w / 2) / m - 0.55, up = (f.floor - f.h / 2) / m
    return new Lens([-far.out[0] * d - far.right[0] * side, up, 0.6 - far.out[1] * d - far.right[1] * side], turn, f.w, f.h)
  }
  night(values: Record<string, Json>, now = false): void {
    const n = (v: Json | undefined, most: number): number => Math.max(0, Math.min(most, Math.round(Number(v) || 0))), tune = Array.isArray(values.tune) ? values.tune.map(v => n(v, MOST)) : []
    if (JSON.stringify(tune) !== JSON.stringify(this.tune)) this.sink()
    this.tune = tune; this.ropeAt.want = n(values.top, MOST) * STEP; this.cuffAt.want = n(values.up, 8) * STEP
    this.holes.forEach((g, q) => { const v = tune[q] ?? 0; g.visible = v > 0; g.position.set(at(q), ROLL[0] + 0.04 + (v / (MOST + 1)) * (ROLL[1] - ROLL[0] - 0.04), 0) })
    if (now) { this.ropeAt.y = this.ropeAt.want; this.cuffAt.y = this.cuffAt.want }
  }
  /** everything goes back into the ground */
  private sink(): void { for (const s of this.stairs) { s.h.want = 0; s.n = 0; this.write(s.plate, null) } this.write(this.count.plate, null); this.flag.mesh.visible = false; this.flag.h.y = this.flag.h.want = 0 }
  async perform(lines: string[], o: Parameters<Thing['perform']>[1]): Promise<void> {
    const up = this.stairs.some(s => s.h.y > 0.05); this.sink(); this.playing = true; this.spin = Math.max(this.spin, 2.6); await o.rest(up ? 0.45 : 0.2)
    const whole = (line: string): number => (/^\s*\d+(\.0)?\s*$/.test(line) ? Number(line) : NaN)
    if (lines.length === 1 && this.tune.length > 1 && whole(lines[0]!) >= 0) {
      // it doesn't start: the wind goes out of the bag, and a red board says how high it would have been
      this.air.want = 0.12; this.spin = 0.6; const n = whole(lines[0]!); noise('dock', { at: this.out(WHEEL), force: 0.6 }); this.flag.mesh.visible = true; this.flag.h.want = Math.min(n, MOST + 2) * STEP; this.write(this.flag.plate, String(n)); await o.rest(1.1)
    } else for (const [q, line] of lines.entries()) {
      const s = this.stairs[q], n = whole(line)
      if (s && q < Math.max(this.tune.length, lines.length > N ? N : 0)) { if (n >= 0) { this.lift(s, n, line.trim()); await o.rest(0.36) } else { o.say(line); await o.rest(0.5) } }
      else if (q <= this.tune.length) { if (n >= 0) { this.write(this.count.plate, String(n)); noise('set', { at: this.out([POLE[1] + 0.46, 1.62, PZ]) }) } else o.say(line); await o.rest(0.5) } else break
    }
    for (let t = 0; t < 30 && this.stairs.some(s => !s.h.still); t++) await o.rest(0.05)
    this.playing = false; this.air.want = 0.35; await o.rest(0.4)
  }
  private lift(s: Stair, n: number, text: string): void { s.n = Math.min(n, MOST); s.clicks = 0; s.h.want = s.n * STEP; this.write(s.plate, n ? text : null); this.air.want = 0.3 + 0.12 * Math.sin(n * 3); if (n) this.sound(s) }
  /** the pipe with the stair's number speaks, up in its row */
  private sound(s: Stair, force = 1): void { const n = Math.max(1, Math.min(MOST, s.n)), p = this.pipes[n - 1]!; p.hop.v += 0.9 * force; noise('note', { n, at: this.out([pipeAt[n]!, FEET + 0.5, -0.6]), force }) }
  mouth(): V3 { return this.out([L + 0.55, (ROLL[0] + ROLL[1]) / 2, -0.1]) }
  keep(): [V3, number, number, number][] { return [[this.out([at(2.5), 1.4, NEAR]), 2.35, 1.6, 1.4]] }
  private out(p: V3): V3 { return this.w.out(this.l, ...p) }
  update(dt: number, o: { camera: World['camera']; clock: number; level: number; writing: boolean }): void {
    const w = this.w, l = this.l
    for (const s of this.stairs) {
      const on = w.body.on === s.ledge && s.n > 0
      if (on && !s.under) { s.h.v -= Math.min(1.2, 0.25 + Math.abs(w.body.vy) * 0.08); if (!this.playing) this.sound(s, 0.8) } // like a pedal: it gives, and its pipe speaks
      s.under = on; const goal = s.n * STEP; s.h.want = goal - (on ? 0.035 : 0); const was = Math.floor(Math.max(0, s.h.y) / STEP + 0.04); s.h.update(dt); const now = Math.floor(Math.max(0, s.h.y) / STEP + 0.04)
      if (now > was && now <= s.n && now > s.clicks) { s.clicks = now; noise('tooth', { at: this.out([s.mesh.position.x, 0, 1.6]), force: 0.5 }) } // the pawl falls into the next notch
      s.mesh.position.y = s.h.y + 0.03; s.ledge.y = l.y + s.h.y + 0.03; s.ledge.lit = s.h.y > 0.12
    }
    for (const p of this.pipes) { p.hop.update(dt); p.mesh.position.y = Math.max(0, p.hop.y) }
    this.ropeAt.update(dt); this.rope.position.y = this.ropeAt.y; this.rope.rotation.x = Math.asin(Math.min(0.9, leanOf(gust(l.s, o.clock), 0.12))) * 0.6 * Math.sin(o.clock * 2.1); this.cuffAt.update(dt); this.cuff.position.y = this.cuffAt.y + 0.06
    this.flag.h.update(dt); this.flag.mesh.position.y = Math.max(0.3, this.flag.h.y)
    // the wheel fills the bag, the stone on it presses the wind out again
    this.spin += ((this.playing ? 5.2 : 0) - this.spin) * Math.min(1, dt * (this.playing ? 5 : 0.8)); this.turn += this.spin * dt; this.wheel.rotation.z = -this.turn
    const breath = 0.05 * Math.sin(this.turn * 2) * Math.min(1, this.spin); this.air.update(dt); const high = Math.max(0.1, this.air.y + breath + (this.playing ? 0.18 : 0)); this.bag.scale.y = high; this.lid.position.y = 1.62 + high
    void o.level; void o.writing
  }
  keeper(o: Folk, at: { near: boolean; writing: boolean; level: number }): void {
    const w = this.w, l = this.l; w.stand(o, l, ...this.owner)
    const to = yawAt(l.s) + (this.playing ? 0.5 : at.writing ? (o.pose === 'talk' ? 0.75 : 0.6) : 0.35); o.yaw += Math.atan2(Math.sin(to - o.yaw), Math.cos(to - o.yaw)) * 0.14
    if (o.pose !== 'talk') o.pose = this.playing ? 'work' : at.near ? (at.writing ? 'idle' : at.level >= 5 ? 'wave' : 'beckon') : at.level >= 5 ? 'idle' : 'cold'
    o.look = at.near ? w.kid.light : null
  }
  dispose(): void { this.mesh.removeFromParent() }
}
export default {
  who: { build: 'tall', head: 'hat', extra: 'moustache' },
  draw,
  make: (w, l, i) => new Organ(w, l, i),
} satisfies SiteDef
