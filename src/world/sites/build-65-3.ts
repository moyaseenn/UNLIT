// The Safe With a Temper: Grandmother's little bank at the end of The Market, and its door has a face. The dial is its nose, ten lamps are its mouth, and iron lids fall
// over its eyes when somebody says the same number twice. Whoever talks to it stands in front of it, because it opens towards them, as slowly as two tons of iron do.
// docs/research/real/safe.md has the photos, the weights and the sums.
import { Group, Mesh } from 'three'
import { noise } from '../../audio/noise'
import { speech } from '../../audio/speech'
import type { Json } from '../../engine/types'
import type { Kit } from '../kit'
import { Make } from '../make'
import { painted } from '../nights'
import type { Folk } from '../people'
import type { V3 } from '../pen'
import { LIT } from '../prop'
import { beam, bolt, lathe, rod } from '../fronts/tower/build'
import { cloth, loaf, wood, type WoodOpt } from '../fronts/tower/forms'
import { FACE } from '../fronts/tower/kit'
import { Lens, type Frame } from '../shot'
import { yawAt, type Lot } from '../strip'
import type { World } from '../world'
import { heap, piece, type Act, type Kept, type SiteDef, type Thing } from './site'

/** the door: half as wide as this, from here to there, how thick it is, and the pins it hangs on */
const WIDE = 1.02, LOW = 0.62, HIGH = 3.22, BACK = -0.12, FRONT = 0.16, HINGE: V3 = [1.07, 0, 0.0]
/** its face: the eyes, the nose, the little window over it, the mouth, and the three bars on each cheek */
const EYE: V3 = [0.54, 2.72, 0.1], BALL = 0.27, NOSE: V3 = [0, 1.68, FRONT + 0.03], DIAL = 0.36, NUMBER: V3 = [0, 2.275, FRONT + 0.02], MOUTH = 1.06, LAMPS = 10, BARS = [2.0, 1.68, 1.36] as const
/** the room behind it, the lantern on the roof, and where the string with the letters hangs */
const MAST: V3 = [0, 7.36, -0.2], STRING: V3 = [-0.92, 2.5, -0.62]
const DEG = Math.PI / 180, AJAR = 76 * DEG, /** and so far that it stands in front of nothing when a whole word hangs in there: the column beside it has 14 cm of air left */ WIDER = 97 * DEG

type Shape = ReturnType<typeof rod>
type List = { name: string; S: Shape }[]
const RULES: Record<string, string | [string, object]> = {
  stone: ['#a08f6e stone', { ink: 1.6, wear: 0.5, lines: 0.5 }], dusk: ['#87785c stone', { ink: 1.6, wear: 0.5, lines: 0.55 }], pale: ['#c4b083 stone', { ink: 1.6, wear: 0.4, lines: 0.4 }], slate: ['#3f4a6b stone', { ink: 1.6, wear: 0.4, lines: 0.6 }],
  frame: ['#24574c skin', { wear: 0.45, lines: 0.2, ink: 1.6 }], enamel: ['#1d5244 plain', { wear: 0.18, lines: 0.03, ink: 1.6 }],
  green: ['#2f6b57 metal', { wear: 0.45, lines: 0.35, ink: 1.6 }], deep: ['#1f4a43 metal', { wear: 0.45, lines: 0.4, ink: 1.5 }], iron: ['iron metal', { wear: 0.4, lines: 0.4 }], steel: ['#b9c0c9 metal', { wear: 0.3, lines: 0.35, ink: 1.3 }], brass: ['brass metal', { wear: 0.25, lines: 0.4 }],
  gold: ['#e0ad3f plain', { ink: 0 }], dark: ['#1d1430 plain', { ink: 0 }], black: ['#241a35 skin', { wear: 0.3, lines: 0.15, ink: 1.3 }], white: ['#f4ead0 skin', { wear: 0.15, lines: 0.06, ink: 1.3 }], pupil: ['#1a1030 plain', { ink: 0 }], shine: ['#ffffff plain', { ink: 0 }], red: ['#d2503f plain', { ink: 0.6 }],
  tick: ['#f0dfb8 plain', { ink: 0 }], plate: ['#f6e6c0 skin', { wear: 0.3, lines: 0.1, ink: 1.3 }], glass: ['glass skin', { lines: 0 }], off: ['#5b5274 skin', { wear: 0.2, lines: 0.1, ink: 1.3 }], oak: ['#a8683a planks', { wear: 0.3, lines: 0.45, ink: 1.4 }], back: ['#6b4327 planks', { wear: 0.3, lines: 0.5, ink: 1.2 }],
  card: ['#f6e6c0 skin', { wear: 0.3, lines: 0.12, ink: 1.3 }], string: ['#f0dfb8 rope', { ink: 1 }], lemon: ['mustard skin', { wear: 0.35, lines: 0.2, ink: 1.3 }], crate: ['#b98a50 planks', { wear: 0.4, lines: 0.6, ink: 1.4 }], dust: ['#a79ab8 cloth', { wear: 0.2, lines: 0.1, ink: 1 }],
}
const INK = 0x2a1440, PALE = 0xf0dfb8
const bar = (a: V3, b: V3, w: number, d: number, face: V3 = [0, 0, 1], o: WoodOpt = {}): Shape => wood([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], w, d, face, { seed: a.join() + b.join(), n: 2, edge: 0.02, crooked: 0.008, chip: 0.015, ...o })
/** a flat piece cut out of a plate, its front looking at the reader */
const cut = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, round = 0.012): Shape => loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, round)
/** a round one round x, y */
const disc = (x: number, y: number, r: number, z0: number, z1: number, round = 0.012, n = 24): Shape => loaf(FACE, Array.from({ length: n }, (_, q): [number, number] => { const a = (q / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r] }), z0, z1, Math.min(round, r * 0.4))
const ring = (x: number, y: number, z: number, r: number, thick: number, n = 24): Shape => rod(Array.from({ length: n + 1 }, (_, q): V3 => { const a = (q / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z] }), thick, 7, { end: [false, false] })
/** the mouth is a little bent, its corners hang */
const sag = (x: number): number => -0.09 * (x / 0.8) ** 2
/** where the n-th lamp of its mouth sits */
const lampAt = (n: number): [number, number] => { const x = -0.72 + n * 0.16; return [x, MOUTH + sag(x)] }

function draw(k: Kit): void {
  if (!k.p.paint) return
  const m = new Make(k.p, 73), list: List = [], add = (name: string, S: Shape): void => { list.push({ name, S }) }
  // two steps up to it
  m.stone(-2.62, -0.4, -2.0, 2.62, 0.15, 0.86); m.stone(-2.38, 0.1, -2.0, 2.38, 0.3, 0.58)
  // the wall: courses of cut stone, every second one shifted by half a block, and over the door a key stone that holds them
  const block = (x0: number, y0: number, x1: number, y1: number, q: number): void => add(['stone', 'dusk', 'pale', 'stone', 'dusk'][q % 5]! + q, loaf(FACE, [[x0 + 0.008, y0 + 0.008], [x1 - 0.008, y0 + 0.008], [x1 - 0.008, y1 - 0.008], [x0 + 0.008, y1 - 0.008]], -0.42, -0.03 + 0.02 * ((q * 7) % 3), 0.03))
  let q = 0
  for (let r = 0; r < 8; r++) for (const s of [-1, 1]) {
    const y0 = 0.3 + r * 0.535, y1 = y0 + 0.535, x = r % 2 ? [1.3, 1.72, 2.24] : [1.3, 1.98, 2.24]
    for (let j = 0; j < 2; j++) { const [a, b] = [x[j]! * s, x[j + 1]! * s]; block(Math.min(a, b), y0, Math.max(a, b), y1, q++) }
  }
  for (const [y0, y1, xs] of [[3.51, 4.04, [-1.3, -0.72, -0.24, 0.24, 0.72, 1.3]], [4.04, 4.58, [-1.3, -0.46, 0.46, 1.3]]] as const) for (let j = 0; j + 1 < xs.length; j++) block(xs[j]!, y0, xs[j + 1]!, y1, q++)
  // the frame it shuts into: a step, and a step again, with a round rivet at every hand's width and the three keepers its bars slide into
  for (const s of [-1, 1]) {
    add('frame-post', bar([s * 1.17, 0.3, -0.08], [s * 1.17, 3.5, -0.08], 0.26, 0.4)); add('green-step', cut(Math.min(s * 1.045, s * 1.1), 0.56, Math.max(s * 1.045, s * 1.1), 3.28, 0.06, 0.16))
    for (let i = 0; i < 11; i++) if (!BARS.some(y => Math.abs(y - (0.46 + i * 0.29)) < 0.13)) add('iron-rivet', bolt([s * 1.2, 0.46 + i * 0.29, 0.12], [0, 0, 1], 0.032))
    for (const y of BARS) { add('iron-keeper', cut(Math.min(s * 1.1, s * 1.27), y - 0.1, Math.max(s * 1.1, s * 1.27), y + 0.1, 0.1, 0.32, 0.02)); add('brass-cap', bolt([s * 1.285, y, 0.23], [s, 0, 0], 0.045)) }
  }
  add('frame-top', bar([-1.3, 3.37, -0.08], [1.3, 3.37, -0.08], 0.28, 0.4)); add('frame-sill', bar([-1.3, 0.44, -0.08], [1.3, 0.44, -0.08], 0.28, 0.42)); for (let i = 0; i < 8; i++) add('iron-rivet', bolt([-0.98 + i * 0.28, 3.4, 0.12], [0, 0, 1], 0.032))
  // the pins the door hangs on
  for (const y of [1.02, 2.86]) add('iron-pin', lathe([[0.03, y - 0.24], [0.075, y - 0.22], [0.085, y - 0.18], [0.085, y + 0.18], [0.075, y + 0.22], [0.03, y + 0.24]], 10, 0, HINGE[0] + 0.03, HINGE[2] + 0.2, { capTop: true, capBottom: true }))
  // two columns, fat as in a drawing: a square foot, a roll, the shaft that swells a little, and a plate on top
  for (const s of [-1, 1]) {
    const x = s * 1.82, z = 0.2
    add('pale-foot', bar([x, 0.3, z], [x, 0.44, z], 0.62, 0.62)); add('pale-roll', lathe([[0.27, 0.44], [0.31, 0.48], [0.31, 0.53], [0.26, 0.57], [0.23, 0.6]], 16, 0, x, z)); add('stone-shaft', lathe([[0.225, 0.58], [0.235, 1.6], [0.225, 2.7], [0.19, 4.12]], 16, 0, x, z))
    add('pale-neck', lathe([[0.19, 4.08], [0.225, 4.12], [0.225, 4.17], [0.2, 4.2], [0.3, 4.36], [0.32, 4.42]], 16, 0, x, z)); add('pale-plate', bar([x, 4.42, z], [x, 4.56, z], 0.7, 0.66))
  }
  // what lies on them: a beam, the board with its name, a ledge, and the gable with a brass keyhole in it
  add('pale-beam', beam([-2.42, 4.68, -0.06], [2.42, 4.68, -0.06], 0.22, 1.0, [0, 0, 1], { bevel: 0.02 })); add('enamel-board', cut(-2.3, 4.8, 2.3, 5.3, -0.4, 0.38, 0.015)); for (const y of [4.83, 5.27]) add('gold', cut(-2.2, y - 0.012, 2.2, y + 0.012, 0.378, 0.386, 0.002))
  add('pale-ledge', beam([-2.62, 5.39, -0.02], [2.62, 5.39, -0.02], 0.18, 1.2, [0, 0, 1], { bevel: 0.03 })); add('stone-gable', loaf(FACE, [[-2.36, 5.46], [2.36, 5.46], [0, 6.52]], -0.4, 0.3, 0.02))
  for (const s of [-1, 1]) { add('pale-slope', wood([[s * 2.72, 5.5, 0.02], [s * 1.36, 6.1, 0.02], [0, 6.7, 0.02]], 0.17, 1.14, [0, 0, 1], { seed: 'g' + s, n: 2, edge: 0.03, crooked: 0.01, chip: 0.02 })); add('slate-roof', wood([[s * 2.6, 5.56, -1.2], [0, 6.72, -1.2]], 0.1, 1.5, [0, 0, 1], { seed: 'r' + s, n: 1, edge: 0.02 })) }
  add('brass-shield', disc(0, 5.88, 0.3, 0.28, 0.36, 0.03)); add('dark', disc(0, 5.94, 0.085, 0.355, 0.366, 0.002, 16)); add('dark', loaf(FACE, [[-0.045, 5.92], [0.045, 5.92], [0.085, 5.7], [-0.085, 5.7]], 0.355, 0.366, 0.002))
  // a globe on the front of each column, and two shades on bent arms that look down on the name
  for (const s of [-1, 1]) {
    const x = s * 1.82; add('brass-plate', bolt([x, 3.02, 0.42], [0, 0, 1], 0.085, 0.03, 14)); add('brass-arm', rod([[x, 3.02, 0.43], [x, 2.96, 0.56], [x, 2.98, 0.69], [x, 3.1, 0.74]], 0.022, 7))
    add('brass-cup', lathe([[0.03, 3.09], [0.075, 3.12], [0.115, 3.19], [0.12, 3.22]], 12, 0, x, 0.74, { capBottom: true })); add('glass', lathe([[0.09, 3.2], [0.14, 3.28], [0.15, 3.36], [0.12, 3.45], [0.05, 3.51]], 12, 0, x, 0.74)); add('brass-cap', lathe([[0.075, 3.49], [0.05, 3.54], [0.018, 3.58], [0, 3.62]], 10, 0, x, 0.74))
    const u = s * 1.05; add('brass-arm', rod([[u, 5.47, 0.5], [u, 5.66, 0.62], [u, 5.7, 0.8], [u, 5.6, 0.93]], 0.02, 7)); add('brass-shade', lathe([[0.03, 5.62], [0.055, 5.6], [0.15, 5.5], [0.155, 5.475]], 12, 0, u, 0.94, { capTop: true })); add('glass', lathe([[0.05, 5.45], [0.07, 5.49], [0.035, 5.55]], 8, 0, u, 0.94, { capBottom: true }))
  }
  // the lantern that waits for the flame
  { const [x, y, z] = MAST; add('pale-block', bar([x, 6.6, z], [x, 6.86, z], 0.56, 0.56)); add('brass-crown', lathe([[0.3, y - 0.44], [0.33, y - 0.36], [0.22, y - 0.28], [0.22, y - 0.22]], 12, 0, x, z, { capTop: true, capBottom: true })); add('iron-stem', lathe([[0.09, 6.84], [0.07, y - 0.42]], 8, 0, x, z)); add('glass', lathe([[0.18, y - 0.22], [0.23, y - 0.06], [0.23, y + 0.12], [0.18, y + 0.24]], 12, 0, x, z))
    add('brass-hood', lathe([[0.3, y + 0.22], [0.25, y + 0.3], [0.09, y + 0.44], [0.05, y + 0.52], [0, y + 0.53]], 12, 0, x, z, { capBottom: true })) }
  // the room behind the door: boards, a floor, two shelves with boxes nobody has opened, and a hook at each end of the string
  for (let i = 0; i < 7; i++) add('back-board', bar([-1.1 + i * 0.366, 0.56, -1.72], [-1.1 + i * 0.366, 3.4, -1.72], 0.355, 0.07)); for (const s of [-1, 1]) add('back-side', bar([s * 1.26, 0.56, -1.05], [s * 1.26, 3.4, -1.05], 1.36, 0.08, [-s, 0, 0]))
  add('oak-floor', bar([-1.28, 0.56, -1.0], [1.28, 0.56, -1.0], 1.5, 0.08, [0, 1, 0])); add('back-top', bar([-1.28, 3.44, -1.0], [1.28, 3.44, -1.0], 1.5, 0.08, [0, -1, 0])); for (const y of [1.18, 1.76]) add('oak-shelf', bar([-1.22, y, -1.48], [1.22, y, -1.48], 0.44, 0.06, [0, 1, 0]))
  for (const [x, y, w, h, n] of [[-0.86, 0.6, 0.4, 0.3, 'green-box'], [-0.36, 0.6, 0.46, 0.24, 'red-box'], [-0.9, 1.21, 0.32, 0.34, 'oak-box'], [-0.42, 1.21, 0.44, 0.22, 'deep-box'], [0.16, 1.21, 0.36, 0.3, 'oak-box'], [-0.7, 1.79, 0.5, 0.22, 'red-box'], [0.0, 1.79, 0.38, 0.32, 'green-box']] as const) { add(n, bar([x, y, -1.44], [x, y + h, -1.44], w, 0.3)); add('brass-lock', bolt([x, y + h * 0.55, -1.285], [0, 0, 1], 0.03)) }
  add('string', rod([[STRING[0] - 0.24, STRING[1] + 0.05, STRING[2]], [-0.2, STRING[1], STRING[2]], [0.84, STRING[1] + 0.05, STRING[2]]], 0.014, 5)); for (const x of [STRING[0] - 0.26, 0.86]) add('iron-hook', bolt([x, STRING[1] + 0.05, STRING[2]], [0, 0, 1], 0.03))
  // what the market left in front of it: a crate, and lemons in it
  for (const s of [0, 1]) { const y = 0.02 + s * 0.17; add('crate-slat', bar([2.74, y + 0.08, 0.66], [3.36, y + 0.08, 0.66], 0.14, 0.03)); add('crate-slat', bar([2.74, y + 0.08, 0.24], [3.36, y + 0.08, 0.24], 0.14, 0.03)); for (const x of [2.74, 3.36]) add('crate-side', bar([x, y + 0.08, 0.22], [x, y + 0.08, 0.68], 0.14, 0.03, [1, 0, 0])) }
  for (let i = 0; i < 8; i++) { const x = 2.86 + (i % 4) * 0.13, z = 0.36 + Math.floor(i / 4) * 0.17, y = 0.36 + 0.02 * (i % 3); add('lemon', lathe([[0, y - 0.07], [0.055, y - 0.045], [0.078, y], [0.055, y + 0.045], [0.02, y + 0.07], [0, y + 0.085]], 9, i * 40, x, z)) }
  m.pieces(list, RULES)
  m.under(0, 0, 0.0, 5.6, 2.6); m.under(0, 0.3, 0.1, 4.6, 1.0); m.under(3.05, 0, 0.45, 0.9, 0.7); m.foot('moss', [-2.62, 0, 0.87], [-1.5, 0, 0.87]); m.foot('dirt', [1.4, 0, 0.87], [2.62, 0, 0.87])
  k.lamp(...MAST, 5.4, 1.2); m.glow(...MAST, 0.62); k.lamp(-0.2, 3.0, -0.5, 2.7, 1.1); for (const s of [-1, 1]) { k.lamp(s * 1.82, 3.35, 0.86, 3.9, 0.8); m.glow(s * 1.82, 3.35, 0.74, 0.34); m.glow(s * 1.05, 5.46, 0.94, 0.2) } k.lamp(0, 2.9, 2.9, 5, 0); k.lamp(0, 5.3, 2.1, 4.4, 0)
  k.n.veils.push(...m.veils)
  k.words(0, 4.925, 0.39, 'PATIENCE', 0.3, { mat: 'bone', dark: 'cloth' })
}

/** goes after a place and stops there */
class Glide {
  v = 0
  constructor(public y: number, public want = y, private w = 9, private damp = 1) {}
  update(dt: number): void { for (let t = Math.min(dt, 0.1); t > 0; t -= 1 / 120) { const h = Math.min(t, 1 / 120); this.v += (this.w * this.w * (this.want - this.y) - 2 * this.damp * this.w * this.v) * h; this.y += this.v * h } }
  now(y: number): void { this.y = this.want = y; this.v = 0 }
}
/** something heavy that is let go: it falls, and hops once where it stops */
class Fall {
  y: number; private v = 0
  constructor(public want: number, private lift = 5) { this.y = want }
  /** metres (or parts) a second when it landed, so whoever asks can hear it */
  update(dt: number): number {
    let hit = 0
    for (let t = Math.min(dt, 0.1); t > 0; t -= 1 / 240) {
      const h = Math.min(t, 1 / 240), left = this.want - this.y
      if (left < 0 || (left === 0 && this.v)) { this.v -= 14 * h; this.y += this.v * h; if (this.y <= this.want) { hit = Math.max(hit, -this.v); this.y = this.want; this.v = this.v < -0.6 ? -this.v * 0.22 : 0 } } else { this.v = 0; this.y += Math.min(left, this.lift * h) }
    }
    return hit
  }
}

interface Card { mesh: Group; swing: number; v: number; t: number }

class Safe implements Thing {
  readonly mesh = new Group()
  readonly you = 1.98
  readonly owner: V3 = [-1.78, 0, 1.15]
  readonly top: V3 = MAST
  readonly voice = 'moth' as const
  readonly low = 2
  readonly plays = [{ name: 'secret', label: 'Hide a new number', x: 2.5 }]
  private place = new Group(); private door = new Group(); private leaf = new Group()
  private eyes: { ball: Group; up: Group; low: Group }[] = []; private dial!: Group; private figures!: Group; private jaw!: Group; private lit!: ReturnType<typeof heap>; private bars: Group[] = []; private pins!: Group; private puffs: Group[] = []; private cards: Card[] = []
  /** where it looks, sideways and up, 1 is as far as an eye goes. Eyes jump, they don't glide */
  private side = new Glide(0, 0, 42); private high = new Glide(0, 0, 42)
  /** 1 open, 0 shut: the upper lids are iron and fall, the lower ones come up by themselves */
  private lids = [new Fall(1, 7), new Fall(1, 7)]; private under = new Glide(0, 0, 12); private frown = new Glide(0, 0, 14)
  private turn = new Glide(0, 0, 10); private chin = new Glide(0, 0, 26); private slide = BARS.map(() => new Glide(0, 0, 24, 0.7)); private shake = 0; private shook = 0
  private angle = 0; private speed = 0; private goal = 0; private hurry = false
  private on = 0; private want = 0; private wait = 0; private lone = 0; private puff = 9; private blink = 3; private passed = 0; private shown: string | null = null
  private secret = 47; private said: number | null = null; private opened = false; private shut = false; private hush = 0
  constructor(private w: World, private l: Lot, private i: number) {
    this.place.position.set(...w.out(l, 0, 0, 0)); this.place.rotation.y = yawAt(l.s); this.mesh.add(this.place)
    this.door.position.set(...HINGE); this.leaf.position.set(-HINGE[0], -HINGE[1], -HINGE[2]); this.door.add(this.leaf); this.place.add(this.door)
  }
  /** Its parts are drawn one after the other, so no picture waits for all of them */
  *rise(): Generator<void, this> {
    const { w, i } = this
    const make = (seed: number, list: List, zone = i): Mesh => piece(w, zone, seed, m => m.pieces(list, RULES)), put = (mesh: Mesh, into = this.leaf): Group => { const g = new Group(); g.add(mesh); into.add(g); return g }, again = (m: Mesh): Mesh => { const c = new Mesh(m.geometry, m.material); c.frustumCulled = false; return c }
    put(make(3, this.slab())); yield
    // the eyes: a ball in a ring that can really look, two iron lids that turn round the same middle
    const ball = make(5, [{ name: 'white', S: lathe(Array.from({ length: 11 }, (_, q): [number, number] => { const a = (-90 + q * 18) * DEG; return [Math.cos(a) * BALL, Math.sin(a) * BALL] }), 18) }, { name: 'pupil', S: disc(0, 0, 0.115, BALL - 0.03, BALL + 0.004, 0.01, 18) }, { name: 'shine', S: disc(-0.04, 0.045, 0.03, BALL + 0.002, BALL + 0.012, 0.003, 10) }])
    const shell = (from: number, to: number): Shape => cloth((u, v) => { const b = (-84 + 168 * u) * DEG, a = (from + (to - from) * v) * DEG, r = BALL + 0.028; return [Math.sin(b) * r, Math.cos(b) * r * Math.sin(a), Math.cos(b) * r * Math.cos(a)] }, 12, 7, 0.022, [0.8, 0.5])
    const upper = make(6, [{ name: 'deep-lid', S: shell(0, 118) }, { name: 'brass-edge', S: rod(Array.from({ length: 13 }, (_, q): V3 => { const b = (-84 + 14 * q) * DEG, r = BALL + 0.036; return [Math.sin(b) * r, 0, Math.cos(b) * r] }), 0.016, 6) }]), lower = make(7, [{ name: 'deep-lid', S: shell(-100, 0) }])
    for (const [q, s] of [-1, 1].entries()) {
      const g = new Group(); g.position.set(EYE[0] * s, EYE[1], EYE[2]); this.leaf.add(g)
      this.eyes.push({ ball: put(q ? again(ball) : ball, g), up: put(q ? again(upper) : upper, g), low: put(q ? again(lower) : lower, g) })
    }
    yield
    // the nose: a black dial with a hundred lines and a brass knob
    const at = (n: number, r: number): [number, number] => [Math.sin(n * 3.6 * DEG) * r, Math.cos(n * 3.6 * DEG) * r]
    this.dial = put(make(8, [
      { name: 'black', S: disc(0, 0, DIAL, -0.01, 0.05, 0.02, 36) }, { name: 'steel-rim', S: ring(0, 0, 0.03, DIAL + 0.005, 0.02, 36) },
      ...Array.from({ length: 50 }, (_, q) => { const n = q * 2, long = n % 10 ? 0.032 : 0.055, a = at(n, DIAL - 0.022), b = at(n, DIAL - 0.022 - long); return { name: 'tick', S: beam([a[0], a[1], 0.05], [b[0], b[1], 0.05], n % 10 ? 0.008 : 0.014, 0.006, [0, 0, 1], { bevel: 0.001 }) } }),
      { name: 'brass-cone', S: disc(0, 0, 0.15, 0.04, 0.1, 0.03, 20) }, { name: 'brass-knob', S: disc(0, 0, 0.095, 0.09, 0.2, 0.03, 12) }, { name: 'iron-dot', S: bolt([0, 0, 0.2], [0, 0, 1], 0.03) },
    ])); this.dial.position.set(...NOSE)
    yield
    for (let n = 0; n < 100; n += 10) { const g = new Group(), t = painted(w, [{ text: String(n), x: 0, y: -0.03, size: 0.082, ink: PALE }], 'code'), [x, y] = at(n, DIAL - 0.125); g.position.set(x, y, 0.053); g.rotation.z = -n * 3.6 * DEG; g.add(t); this.dial.add(g) }
    this.figures = new Group(); this.figures.position.set(NUMBER[0], NUMBER[1] - 0.102, NUMBER[2] + 0.03); this.leaf.add(this.figures)
    yield
    // the mouth: ten lamps behind a lip that goes up and down when it talks
    const bulb = (m: Make, n: number, name: string, r: number): void => { const [x, y] = lampAt(n); m.pieces([{ name, S: bolt([x, y, FRONT + 0.03], [0, 0, 1], r, r * 0.9, 12) }], RULES) }
    const off = heap(w, i, LAMPS, (m, n) => bulb(m, n, 'off', 0.062)); off.show(LAMPS); this.leaf.add(off.mesh); this.lit = heap(w, LIT, LAMPS, (m, n) => bulb(m, n, 'glass', 0.066)); this.leaf.add(this.lit.mesh)
    yield; const lip = Array.from({ length: 9 }, (_, q): V3 => { const x = -0.84 + q * 0.21; return [x, MOUTH - 0.115 + sag(x), FRONT + 0.105] })
    this.jaw = put(make(10, [{ name: 'green-chin', S: loaf(FACE, [...lip.map((p): [number, number] => [p[0], p[1]]), [0.84, 0.7], [-0.84, 0.7]].reverse() as [number, number][], FRONT + 0.014, FRONT + 0.11, 0.015) }, { name: 'brass-lip', S: rod(lip, 0.034, 7) }, ...[-0.62, -0.2, 0.2, 0.62].map(x => ({ name: 'iron-rivet', S: bolt([x, 0.78, FRONT + 0.11], [0, 0, 1], 0.024) }))]))
    yield
    // three bars on each cheek, and the round bolts in its free edge
    const long = make(11, [{ name: 'steel-bar', S: rod([[0.5, 0, FRONT + 0.075], [1.22, 0, FRONT + 0.075]], 0.044, 9) }, { name: 'brass-knob', S: lathe([[0, -0.07], [0.055, -0.05], [0.065, 0], [0.055, 0.05], [0, 0.07]], 10, 0, 0.5, FRONT + 0.075) }])
    for (const y of BARS) for (const s of [-1, 1]) { const g = put(this.bars.length ? again(long) : long); g.position.y = y; g.rotation.z = s < 0 ? Math.PI : 0; this.bars.push(g) }
    this.pins = put(make(12, [0.86, 1.3, 1.74, 2.18, 2.62, 3.02].map(y => ({ name: 'steel-pin', S: rod([[-0.92, y, 0.02], [-1.1, y, 0.02]], 0.062, 11) }))))
    yield
    // dust from its hinges when it's cross, and the cards on the string
    const cloud = make(13, [{ name: 'dust', S: lathe([[0, -0.8], [0.55, -0.6], [0.85, -0.1], [0.72, 0.42], [0.36, 0.78], [0, 0.86]], 9) }]); for (let q = 0; q < 8; q++) { const g = put(q ? again(cloud) : cloud, this.place); g.visible = false; this.puffs.push(g) }
    this.night({ secret: 47, word: 'LEMON' }, true); return this
  }
  /** everything on the door that doesn't move against it */
  private slab(): List {
    const list: List = [], add = (name: string, S: Shape): void => { list.push({ name, S }) }, F = FRONT
    add('green-door', loaf(FACE, [[-WIDE, LOW], [WIDE, LOW], [WIDE, HIGH], [-WIDE, HIGH]], BACK, F, 0.03))
    for (const s of [-1, 1]) { add('deep-edge', cut(Math.min(s * 0.92, s * 1.0), LOW + 0.03, Math.max(s * 0.92, s * 1.0), HIGH - 0.03, F - 0.01, F + 0.035)); for (let q = 0; q < 9; q++) { const y = 0.74 + q * 0.3; if (!BARS.some(b => Math.abs(b - y) < 0.1)) add('iron-rivet', bolt([s * 0.96, y, F + 0.035], [0, 0, 1], 0.024)) } }
    for (const y of [LOW + 0.05, HIGH - 0.05]) { add('deep-edge', cut(-0.92, y - 0.04, 0.92, y + 0.04, F - 0.01, F + 0.035)); for (let q = 0; q < 6; q++) add('iron-rivet', bolt([-0.75 + q * 0.3, y, F + 0.035], [0, 0, 1], 0.024)) }
    // thin gold lines, the way old safes were painted
    const gold = (x0: number, y0: number, x1: number, y1: number): void => { add('gold', cut(x0, y0, x1, y1, F - 0.004, F + 0.004, 0.001)) }, X = 0.86, A = LOW + 0.14, B = HIGH - 0.14, t = 0.014
    gold(-X, B - t, X, B); for (const s of [-1, 1]) gold(Math.min(s * X, s * (X - t)), A + 0.55, Math.max(s * X, s * (X - t)), B)
    for (const s of [-1, 1]) {
      const [x, y] = [EYE[0] * s, EYE[1]]; add('dark', disc(x, y, 0.33, F - 0.005, F + 0.01, 0.004, 28)); add('brass-ring', ring(x, y, F + 0.02, 0.345, 0.045, 28)); for (const u of [-1, 1]) add('brass-pivot', bolt([x + u * 0.31, y, F + 0.05], [0, 0, 1], 0.045))
      for (const b of BARS) for (const u of [0.62, 0.86]) add('iron-staple', cut(s * u - 0.045, b - 0.085, s * u + 0.045, b + 0.085, F - 0.01, F + 0.15, 0.02))
      add('brass-curl', rod(Array.from({ length: 16 }, (_, q): V3 => { const a = (q / 15) * 1.7 * Math.PI, r = 0.1 * (1 - (q / 15) * 0.75); return [s * (0.13 + Math.sin(a) * r), 3.04 - Math.cos(a) * r * 0.7, F + 0.012] }), 0.011, 5))
    }
    add('brass-plate', disc(NOSE[0], NOSE[1], DIAL + 0.08, F - 0.01, F + 0.025, 0.012, 36)); add('red', loaf(FACE, [[-0.045, NOSE[1] + DIAL + 0.085], [0.045, NOSE[1] + DIAL + 0.085], [0, NOSE[1] + DIAL + 0.01]], F + 0.02, F + 0.07, 0.006))
    add('brass-frame', cut(NUMBER[0] - 0.27, NUMBER[1] - 0.155, NUMBER[0] + 0.27, NUMBER[1] + 0.155, F - 0.01, F + 0.03)); add('plate', cut(NUMBER[0] - 0.235, NUMBER[1] - 0.122, NUMBER[0] + 0.235, NUMBER[1] + 0.122, F + 0.02, F + 0.04, 0.006))
    const top = Array.from({ length: 9 }, (_, q): V3 => { const x = -0.86 + q * 0.215; return [x, MOUTH + 0.125 + sag(x), F + 0.045] })
    add('dark', loaf(FACE, [...top.map((p): [number, number] => [p[0], p[1] - 0.305]), ...top.map((p): [number, number] => [p[0], p[1]]).reverse()], F - 0.005, F + 0.012, 0.003)); add('brass-lip', rod(top, 0.036, 7))
    // the edge that looks at you when it's open: a brass collar for every bolt, and a plate the lock sits behind
    for (const y of [0.86, 1.3, 1.74, 2.18, 2.62, 3.02]) add('brass-collar', bolt([-WIDE - 0.002, y, 0.02], [-1, 0, 0], 0.088, 0.02, 14)); add('deep-spine', cut(-0.92, LOW + 0.12, 0.8, HIGH - 0.12, BACK - 0.05, BACK + 0.01))
    for (const y of [1.02, 2.86]) add('iron-strap', bar([0.72, y, F + 0.02], [1.06, y, F + 0.02], 0.15, 0.05))
    return list
  }
  lens(f: Frame): Lens {
    const turn = -4 * DEG, m = Math.min(f.h * 0.11, (f.x1 - f.x0) / 5.85), far = new Lens([0, 0, 0], turn, f.w, f.h), d = far.f / m, side = ((f.x0 + f.x1) / 2 - f.w / 2) / m - 0.22, up = (f.floor + f.h * 0.015 - f.h / 2) / m
    return new Lens([-far.out[0] * d - far.right[0] * side, up, 0.4 - far.out[1] * d - far.right[1] * side], turn, f.w, f.h)
  }
  night(values: Record<string, Json>, now = false): void {
    this.secret = Math.round(Number(values.secret) || 0); void values.word; if (!now) return
    this.angle = this.goal = this.speed = 0; this.clean(); this.turn.now(0); for (const s of this.slide) s.now(0)
  }
  /** a new talk begins: whatever it was cross about is forgotten */
  private clean(): void {
    this.opened = this.shut = false; this.said = null; this.want = 0; this.write(null); this.goal = 0; for (const l of this.lids) l.want = 1; this.under.want = 0; this.frown.want = 0; this.chin.want = 0; this.high.want = 0; this.side.want = 0; for (const s of this.slide) s.want = 0; this.turn.want = this.near(0)
    for (const c of this.cards) c.t = Math.min(c.t, 0) - 1
  }
  /** the number stands in the little window over the nose */
  private write(text: string | null): void {
    if (text === this.shown) return
    this.shown = text; for (const c of this.figures.children) (c as Mesh).geometry.dispose(); this.figures.clear(); if (text) this.figures.add(painted(this.w, [{ text, x: 0, y: 0, size: 0.245, ink: INK }], 'code'))
  }
  /** the shorter way round to this number, from where the dial stands */
  private near(n: number): number { const now = this.turn.y, d = (((n - now) % 100) + 100) % 100; return now + (d > 50 ? d - 100 : d) }
  private at(p: V3): V3 { const a = this.angle, x = p[0] - HINGE[0], z = p[2] - HINGE[2]; return this.out([HINGE[0] + x * Math.cos(a) + z * Math.sin(a), p[1], HINGE[2] - x * Math.sin(a) + z * Math.cos(a)]) }
  private out(p: V3): V3 { return this.w.out(this.l, ...p) }
  private look(side: number, high: number): void { this.side.want = side; this.high.want = high }
  async begin(o: Act): Promise<void> {
    this.clean(); this.hurry = true; for (let t = 0; t < 70 && this.angle > 0.01; t++) await o.rest(0.06); this.hurry = false
    for (const s of this.slide) s.want = 0.45; this.look(-0.9, 0.1); await o.rest(0.3)
  }
  /** Teodora says a number: the dial turns there, and the number stands over it */
  async asked(reply: string, o: Act): Promise<void> {
    const n = /^\s*\d{1,2}\s*$/.test(reply) ? Number(reply) : null; this.said = n; this.want = 0; for (const l of this.lids) l.want = 1; this.under.want = this.frown.want = 0; this.look(-0.95, 0.05); speech.say('owner', reply, 0); await o.rest(0.25)
    if (n === null) { this.write(null); this.under.want = 0.5; await o.rest(0.5); return }
    this.turn.want = this.near(n); for (let t = 0; t < 26 && Math.abs(this.turn.want - this.turn.y) > 0.6; t++) await o.rest(0.05)
    this.write(String(n)); noise('peg', { at: this.at(NOSE) }); await o.rest(0.16)
  }
  async line(text: string, _n: number, o: Act): Promise<void> {
    const t = text.trim(), first = t.split(/\s+/)[0] ?? '', stars = Math.min(LAMPS, (t.match(/\*/g) ?? []).length), whole = /^\d+$/.test(t); o.say(text)
    if (first === 'HIGHER' || first === 'LOWER') {
      const up = first === 'HIGHER', lie = this.said !== null && (up ? this.said >= this.secret : this.said <= this.secret)
      this.look(-0.25, up ? 1 : -1); await o.rest(0.2); this.want = stars; await o.rest(0.25 + stars * 0.065); if (lie) { this.look(0.95, up ? 0.35 : -0.2); this.lids[0]!.want = 0.72; this.turn.v += 60 }
      await o.rest(0.35)
    } else if (first === 'SULK') {
      this.want = 0; this.chin.want = 1; this.look(1, -0.35); this.frown.want = 1; for (const l of this.lids) l.want = 0.34; await o.rest(0.2); this.puff = 0; noise('slap', { at: this.at(NOSE), force: 0.7 }); this.turn.want = this.near(0); this.write(null); await o.rest(1.1)
    } else if (first === 'OPEN') {
      this.opened = true; this.look(-0.9, 0); this.want = LAMPS; for (const l of this.lids) l.want = 1; this.frown.want = 0; if (/\d/.test(t)) this.write(t.replace(/\D/g, '').slice(0, 3)); await o.rest(0.3)
      for (const s of this.slide) { s.want = 1; noise('dock', { at: this.at(NOSE), force: 0.8 }); await o.rest(0.2) }
      noise('door', { at: this.out(HINGE), force: 1 }); this.goal = AJAR; for (let q = 0; q < 60 && this.goal - this.angle > 0.03; q++) await o.rest(0.05); this.look(-1, 0.1) // open, it peeks at us from the side
    } else if (first === 'SHUT') {
      this.shut = true; this.want = 0; this.look(0, -0.3); for (const l of this.lids) l.want = 0; this.chin.want = 1; await o.rest(0.25); this.slam(); await o.rest(0.5)
    } else if (this.shut && whole) { this.write(t.slice(0, 3)); this.slam(); await o.rest(0.62) } // it counts from inside, and every number is a thump
    else if (this.shut && /\d/.test(t)) {
      const [tens = 0, ones = 0] = (t.match(/\d+/g) ?? []).map(Number), n = Math.min(99, /tens/.test(t) ? tens * 10 + ones : tens); this.lids[1]!.want = 0.5; this.look(-0.9, 0); this.turn.want = this.near(n); for (let q = 0; q < 26 && Math.abs(this.turn.want - this.turn.y) > 0.6; q++) await o.rest(0.05)
      this.write(String(n)); noise('peg', { at: this.at(NOSE) }); await o.rest(0.7)
    } else if (this.opened) { const all = t.split(/\s+/), letters = all.every(c => [...c].length === 1) ? all : [...t].filter(c => c.trim()); if (letters.length > 2) this.goal = WIDER; for (const c of letters.slice(0, 7)) { this.hangUp(c, letters.length); await o.rest(0.17) } await o.rest(0.5) }
    else await o.rest(0.6)
  }
  async end(o: Act): Promise<void> { await o.rest(0.3) }
  /** all three bars shoot home, and the whole door feels it */
  private slam(): void { for (const s of this.slide) { s.y = Math.max(s.y, 0.5); s.want = 0 } this.shake = 1; this.puff = Math.min(this.puff, 0.25); noise('dock', { at: this.at(NOSE), force: 1.2 }) }
  /** one more letter on its card, and the string swings a little */
  private hangUp(letter: string, of: number): void {
    const n = this.cards.filter(c => c.t >= 0).length, wide = Math.min(0.265, 1.5 / Math.max(1, of)), g = new Group(), turn = (n % 2 ? 1 : -1) * 0.02
    g.add(piece(this.w, LIT, 40 + n, m => m.pieces([{ name: 'card', S: cut(-wide * 0.46, -0.36, wide * 0.46, -0.03, -0.008, 0.008, 0.006) }, { name: 'brass-clip', S: cut(-0.022, -0.06, 0.022, 0.03, 0.004, 0.022, 0.006) }], RULES)), painted(this.w, [{ text: letter, x: 0, y: -0.295, size: 0.21, ink: INK }], 'code')); (g.children[1] as Mesh).position.z = 0.012
    g.position.set(STRING[0] + wide * (n + 0.5), STRING[1] + 0.01, STRING[2] + 0.02); g.rotation.z = turn; this.place.add(g); this.cards.push({ mesh: g, swing: 0.5, v: 0, t: 0 }); noise('page', { at: this.out(STRING), force: 0.6 })
  }
  speaks(up: boolean): void { this.hush = up ? 1 : 0 }
  mouth(): V3 { return this.at([0, MOUTH - 0.05, FRONT + 0.1]) }
  keep(): Kept[] { return [[this.at([0, 2.2, FRONT]), 0.2 + 0.85 * Math.cos(this.angle), 0.93, 1.34], ...(this.opened ? [[this.out([-0.1, STRING[1] - 0.2, STRING[2]]), 0.85, 0.3, 0.3] as Kept] : [])] }
  /** the open door stands across the pavement, and people walk round it */
  aside(x: number): number {
    const a = this.angle, long = WIDE + HINGE[0], z = Math.sin(a) * long + 0.42; if (z < 1.62) return 0
    const near = Math.max(0, 1 - Math.max(HINGE[0] - Math.cos(a) * long - x, x - HINGE[0] - 0.4, 0) / 1.1); return 1.6 + (z - 1.6) * near * near * (3 - 2 * near)
  }
  update(dt: number, o: { clock: number; writing: boolean }): void {
    // out in the street nobody waits for ever: a while after the last word it closes again
    this.lone = this.opened && !o.writing && this.angle === this.goal ? this.lone + dt : 0; if (this.lone > 7) this.clean()
    const h = Math.min(dt, 0.05), far = this.goal - this.angle
    // two tons on a pin: it hardly wants to start, and nobody stops it quickly
    if (this.angle !== this.goal || this.speed) {
      const most = this.hurry ? 1.9 : 0.8, pull = this.hurry ? 3 : 0.95, want = Math.sign(far) * Math.min(most, Math.sqrt(2 * (this.hurry ? 2.4 : 0.6) * Math.abs(far))); this.speed += Math.max(-pull * h, Math.min(pull * h, want - this.speed)); this.angle += this.speed * h
      if (Math.abs(this.goal - this.angle) < 0.004 && Math.abs(this.speed) < 0.08) { this.angle = this.goal; this.speed = 0; if (!this.goal) { this.shake = 0.7; noise('dock', { at: this.out(HINGE), force: 1 }) } } else if (this.angle < 0) { this.angle = 0; this.speed = 0 }
    }
    this.shake = Math.max(0, this.shake - dt * 3.2); this.shook += dt * 62; this.door.rotation.y = this.angle; this.leaf.position.x = -HINGE[0] + 0.012 * this.shake * Math.sin(this.shook)
    // it looks around when nobody asks it anything, and it blinks
    const kid = this.w.kid.group.position, me = this.out([0, EYE[1], 0]), c = Math.cos(yawAt(this.l.s)), dx = (kid.x - me[0]) * c, idle = !o.writing && !this.shut && !this.opened && this.lids[0]!.want === 1; if (idle) { const s = Math.max(-1, Math.min(1, dx / 3.2)); if (Math.abs(s - this.side.want) > 0.22) this.side.want = s; this.high.want = -0.25 }
    this.blink -= dt; const wink = this.blink < 0.13 && this.blink > 0 && this.lids[0]!.want > 0.6; if (this.blink < 0) this.blink = 2.4 + 3.1 * Math.abs(Math.sin(o.clock * 1.7))
    this.side.update(dt); this.high.update(dt); this.under.update(dt); this.frown.update(dt)
    for (const [q, e] of this.eyes.entries()) {
      const lid = this.lids[q]!, hit = lid.update(dt); if (hit > 1.2) noise('set', { at: this.at(EYE), force: Math.min(1, hit * 0.2) })
      const open = wink ? Math.min(lid.y, 0.12) : lid.y; e.ball.rotation.set(-this.high.y * 27 * DEG, this.side.y * 34 * DEG, 0)
      // shut they meet a little under the middle, open the upper one is up in the brow
      e.up.rotation.set(-(-22 + 88 * open) * DEG, 0, (q ? 1 : -1) * this.frown.y * 13 * DEG, 'ZXY'); e.low.rotation.x = (62 * Math.min(1, open * 1.15) - 34 * this.under.y + 24 * (1 - Math.min(1, open * 1.15)) - 2) * DEG
    }
    // the dial turns the short way, and every number it passes is a click
    this.turn.update(dt); this.dial.rotation.z = this.turn.y * 3.6 * DEG; const tick = Math.round(this.turn.y); if (tick !== this.passed) { this.passed = tick; noise('tick', { at: this.at(NOSE), force: 0.5 }) }
    // it moves its lip while it talks
    this.chin.update(dt); this.jaw.position.y = this.chin.y * 0.105 - 0.055 * (this.hush ? speech.open(this.voice) : 0)
    this.wait -= dt; if (this.on !== this.want && this.wait <= 0) { this.on += Math.sign(this.want - this.on); this.wait = this.want > this.on ? 0.06 : 0.035; this.lit.show(this.on); if (this.on <= this.want && this.on) noise('lamp', { at: this.mouth(), n: this.on, force: 0.7 }) }
    for (const [q, s] of this.slide.entries()) { s.update(dt); for (const u of [0, 1]) this.bars[q * 2 + u]!.position.x = (u ? -1 : 1) * 0.24 * s.y } this.pins.position.x = 0.075 * Math.min(1, this.slide[1]!.y)
    // dust: it shoots out, the air stops it, and it is gone
    this.puff += dt; for (const [q, g] of this.puffs.entries()) { const t = this.puff - (q % 4) * 0.03, s = q < 4 ? -1 : 1, u = 1 - Math.exp(-t * 5); g.visible = t > 0 && t < 0.85; if (g.visible) { const k = 0.05 + 0.12 * Math.sin(Math.PI * Math.min(1, (t / 0.85) ** 0.6)) * (1 - 0.12 * (q % 4)); g.scale.setScalar(k); g.position.set(s * (1.08 + u * (0.32 + 0.1 * (q % 4))), 2.86 - (q % 4) * 0.14 + u * 0.24 + t * 0.12, 0.3); g.rotation.z = q + t * 2 } }
    this.cards = this.cards.filter(k => {
      if (k.t < 0) { for (const c of k.mesh.children) (c as Mesh).geometry.dispose(); k.mesh.removeFromParent(); return false } // the door is shut again, or a new talk began
      k.t += dt; k.v += (-24 * k.swing - 1.6 * k.v) * h; k.swing += k.v * h; k.mesh.rotation.x = k.swing * 0.5; k.mesh.scale.setScalar(Math.min(1, 0.4 + k.t * 5)); return true
    })
  }
  keeper(o: Folk, a: { near: boolean; writing: boolean; level: number }): void {
    const w = this.w, l = this.l; w.stand(o, l, ...this.owner)
    const to = yawAt(l.s) + (a.writing ? (o.pose === 'talk' ? 0.6 : 0.95) : a.near ? 0.45 : 0.85); o.yaw += Math.atan2(Math.sin(to - o.yaw), Math.cos(to - o.yaw)) * 0.14
    if (o.pose !== 'talk') o.pose = a.near ? (a.writing ? 'idle' : a.level >= 5 ? 'wave' : 'beckon') : a.level >= 5 ? 'idle' : 'think'
    o.look = a.near && !a.writing ? w.kid.light : null
  }
  dispose(): void { this.write(null); for (const c of this.cards) for (const m of c.mesh.children) (m as Mesh).geometry.dispose(); void this.i; this.mesh.removeFromParent() }
}
export default {
  who: { build: 'small', head: 'bun', extra: 'glasses' },
  draw,
  make: (w, l, i) => new Safe(w, l, i).rise(),
} satisfies SiteDef
