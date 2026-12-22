/**
 * Papers on a rope, close in front of us: what you can do next, each on its own sheet. The rope is tied round two posts at the edges of the picture, as on a jetty. Somebody
 * pulls it tight and the papers come up out of the dark, somebody lets go and it all sinks again. Every paper hangs on two clothes pegs, has its weight and swings in the
 * one wind of the town (physics/wind.ts). Our flame comes over from the lantern and stands over the paper you've chosen, and its light is what you choose with.
 * How all that is in real life, with photos and numbers: docs/research/real/roof-letters.md.
 *
 * It's measured in metres of its own: the picture is HIGH of them high, more only in a narrow window where the papers wouldn't fit between the posts, and a centimetre of a real peg is CM of them.
 */
import { Group, Mesh, Vector3, type BufferGeometry, type Material, type PerspectiveCamera, type Vector4 } from 'three'
import { gust } from '../physics/wind'
import { PAPER } from '../render/ink'
import { paint } from '../render/paint/colours'
import { writingPaint } from '../render/paint/writing'
import { coil, cord, loaf } from './fronts/tower/forms'
import { RIGHT, chain, lathe, moved, shift, turnY, turnZ, Shape } from './fronts/tower/kit'
import { errand } from './life/flame-errand'
import type { Rule } from './pieces'
import type { V2, V3 } from './pen'
import { clear, prop } from './prop'
import { dressed } from './scrap'
import { shadeMat, shades, sheet, type Point, type Shade } from './sheet'
import { spell, type Letter, type Stroke } from './spell'
import type { World } from './world'

export const CM = 0.127
const HIGH = 12.4, HELD = 2.3, G = 981 * CM
/** how high a paper is, how big its letters are, how much room they have on both sides, how far two papers hang apart, and how thick they are */
const TALL = 1.78, TYPE = 0.7, SIDE = 0.62, APART = 0.8, THICK = 0.03
/** where the rope hangs in the middle, how much lower that is than at the posts, and how much of that is its own weight: the papers pull down the rest */
const ROPE = -3.72, SAG = 0.56, OWN = 0.2
/** the rope is made of pieces of this length: four full turns of its three strands, so the pattern runs on from one to the next */
export const TURN = 0.34
const PIECE = TURN * 4, R = 0.5 * CM
/** How a sheet of thick paper moves: as a pendulum it takes .73 s to and fro (its own weight and the air it has to push along), it twists a little faster, and it's stiff, so it bends fast and little. Each one: how fast (radians a second), and how soon it comes to rest */
const SWING = [8.6, 0.13], TWIST = [11.5, 0.15], BEND = [21, 0.25], DIP = [15, 0.24], BOW = [6.4, 0.9]

const RULES: Record<string, Rule> = {
  rope: ['hemp rope', { wear: 0.3, lines: 0.5, ink: 0.72 }], peg: ['#c79a5e board', { wear: 0.5, lines: 0.5, ink: 0.72 }], wire: ['steel metal', { lines: 0, ink: 0.5 }],
  post: ['old post', { wear: 0.8, lines: 0.9, ink: 1 }], hoop: ['iron metal', { wear: 0.8, lines: 0.4, ink: 0.86 }],
}

/** A tree grew upwards: the grain of what the lathe turned runs up and not round. */
const upright = (S: Shape): Shape => { S.uv = S.uv.map(([u, v]): V2 => [v, u]); return S }

/** where the pegs of a sheet are that's so wide */
const holds = (w: number): number[] => { const e = w / 2 - Math.min(0.5, w * 0.17); return w > 8 ? [-e, -e * 0.36, e * 0.36, e] : [-e, e] }

/** One clothes peg: two halves of wood, a wire that's wound three times between them, and its ends lie across the outside. It holds rope and paper, so its mouth is just under the rope. In centimetres, z towards us. */
export function clothesPeg(w: World, into: Group, x: number, z: number, yaw: number, lean: number, seed: number): void {
  const front: V2[] = [[0.05, -1.15], [0.05, -0.64], [0.3, -0.38], [0.42, 0], [0.3, 0.38], [0.08, 0.64], [0.1, 1.8], [0.68, 6.2], [1.12, 6.05], [1.0, 3.3], [0.94, 2.36], [0.76, 2.24], [0.76, 1.74], [0.94, 1.62], [0.88, 0.2], [0.64, -0.8], [0.36, -1.15]]
  const place = chain(q => [q[0] * CM, q[1] * CM, q[2] * CM], turnY(yaw), turnZ(lean), shift([x, 0, z])), half = (s: number): Shape => moved(loaf(RIGHT, front.map(([z, y]): V2 => [-z * s, y]), -0.52, 0.52, 0.1, { grain: 90 }), place)
  prop(w, into, seed, RULES, put => {
    put('pegA', 'peg', half(1)); put('pegB', 'peg', half(-1))
    put('spring', 'wire', moved(coil([-0.46, 1.98, 0], [0.46, 1.98, 0], 0.4, 0.1, 3, { per: 10, sides: 5 }), place))
    for (const s of [1, -1]) put('wire' + s, 'wire', moved(cord([[-0.6, 1.98, 0], [-0.62, 1.98, s * 0.5], [-0.5, 1.99, s * 0.84], [0, 2, s * 0.86], [0.5, 1.99, s * 0.84], [0.62, 1.98, s * 0.5], [0.6, 1.98, 0]], 0.1, { sides: 5 }), place))
  })
}

/** One piece of rope, four full turns: three strands, each round the other two. */
export function strands(): Shape {
  const n = 40, S = new Shape(), r0 = R * 0.54, r1 = R * 0.5
  for (let k = 0; k < 3; k++) S.add(cord(Array.from({ length: n + 1 }, (_, i): V3 => { const u = i / n, a = u * 4 * Math.PI * 2 + (k * Math.PI * 2) / 3; return [(u - 0.5) * PIECE, Math.cos(a) * r0, Math.sin(a) * r0] }), r1, { sides: 6, seed: 'strand' + k }), 0, k * 0.3)
  return S
}

/** Something on a spring with a weight on it. */
class Sway {
  v = 0
  constructor(public x: number, private how: readonly number[]) {}
  step(dt: number, to: number, push = 0): number { const [w, z] = this.how as [number, number]; this.v += (w * w * (to - this.x) - 2 * z * w * this.v + push) * dt; this.x += this.v * dt; return this.x }
}
/** One sheet. text: what is written on it. Or wide and high, in its own metres: an empty one, and the page writes on it (game/meet.ts). */
export interface Paper { text?: string; wide?: number; high?: number }
/** Something that lies on a paper. lies: where its corners are when the paper hangs still. long: its letters are written one after the other and that takes so many seconds, from since on */
interface Lying { mesh: Mesh<BufferGeometry>; lies: Float32Array; since: number; long: number }
interface Leaf { group: Group; body: Group; mesh: Mesh<BufferGeometry>; /** what lies on it: the shade of its pegs, its letters, and whatever the page writes there */ on: Map<string, Lying>; height: (x: number, y: number) => number; pegs: Group; x: number; w: number; h: number; /** how much of the wind's push it takes: a big sheet is heavy */ calm: number; flat: Point[]; swing: Sway; twist: Sway; bend: Sway; seed: number }

export class Hung {
  readonly group = new Group()
  /** where the papers are on the page, in CSS pixels, for the mouse */
  readonly boxes: { x0: number; y0: number; x1: number; y1: number }[] = []
  /** in front of what our flame stands while it's out here (life/flame-glim.ts) */
  readonly board = new Vector3()
  /** which one is chosen */
  on = 0
  /** called in every picture once the papers lie where they lie: the buttons for the mouse go along (game/front.ts) */
  laid: () => void = () => undefined
  /** our flame is out here with us, until the rope is let go */
  get open(): boolean { return !this.hold }
  private leaves: Leaf[] = []; private pieces: { group: Group; x: number }[] = []; private posts = new Group(); private half = 9; private far = 5
  /** how slack the rope is: 0 pulled tight, 1 let go and out of the picture */
  private slack = 1; private pull = 0; private hold = 1
  private dip = new Sway(0, DIP); private dips = 0
  /** our flame: where it stands, where it jumps to, and how far that jump is */
  private at: V2 | null = null; private from: V2 = [0, 0]; private hop = 1; private long = 0.3; private stands: number | string = -1
  private clock = 0; private wait = 0; private follows = true; private wide = 0; private back = new Vector3(); private lamp = new Vector3()
  private done: (() => void) | null = null

  /** how high the picture is in our metres, and where the rope hangs in it */
  private high = HIGH; private at0 = ROPE
  /** how much higher all of it is in the picture than in the beginning, and where that goes: for a big sheet we bend down, and then what is close goes up and the town stays */
  private up = new Sway(0, BOW); private lift = 0

  constructor(private w: World, private papers: readonly Paper[]) { w.scene.add(this.group); w.ink.before.add(this.update); w.hung = this; this.build(); this.raise(0.8) }

  /**
   * How high its rope is at x. By its own weight a rope hangs in a parabola (as long as it's nearly straight). Every weight that hangs on it pulls it down to a corner,
   * and from there it runs straight to both sides: the bending line of a string with loads on it. The heaviest is our flame's landing.
   */
  private rope(x: number): number {
    // between its pegs a sheet holds the rope straight: there's only as much of it there as the paper is wide. It sags where nothing is pegged to it
    for (const l of this.leaves) { const d = holds(l.w).at(-1)!; if (Math.abs(x - l.x) < d) { const a = this.loose(l.x - d), b = this.loose(l.x + d); return a + ((b - a) * (x - l.x + d)) / (2 * d) } }
    return this.loose(x)
  }
  private loose(x: number): number {
    const h = this.half, q = 1 - (x / h) ** 2, tent = (a: number): number => ((x < a ? (x + h) * (h - a) : (h - x) * (h + a)) / (h * h))
    let low = 0; for (const [a, w] of this.loads) low += w * tent(a)
    return this.at0 + SAG - (OWN + this.slack * this.far) * q - low - this.dip.x * tent(this.dips)
  }
  /** where the pegs pull at the rope, and how far each of them alone would pull it down in the middle */
  private loads: [number, number][] = []

  private build(): void {
    clear(this.group); this.leaves = []; this.pieces = []; this.posts = new Group(); this.group.add(this.posts); this.wide = innerWidth / innerHeight
    const { w } = this, ink = w.ink, width = this.papers.map(p => p.wide ?? ink.glyphs.width(p.text ?? '', 'voice') * TYPE + SIDE * 2), all = width.reduce((a, b) => a + b, 0) + APART * (width.length - 1)
    this.high = Math.max(HIGH, (all + 3.5) / this.wide); this.at0 = (ROPE * this.high) / HIGH; this.half = (this.high / 2) * this.wide - 0.72
    let x = -all / 2; this.papers.forEach((p, i) => { this.leaves.push(this.leaf(p.text ?? '', width[i]!, p.high ?? TALL, x + width[i]! / 2, i)); x += width[i]! + APART })
    // every peg carries half of its paper, and all of them together pull the middle of the rope down by what's left of its sag
    this.loads = this.leaves.flatMap(l => holds(l.w).map((p): [number, number] => [l.x + p, l.w])); const all4 = this.loads.reduce((a, [p, k]) => a + k * (1 - Math.abs(p) / this.half), 0); for (const l of this.loads) l[1] *= (SAG - OWN) / all4
    // let go, even the highest of them is under the lower edge of the picture
    this.far = (this.high / 2 + this.at0 + Math.max(this.lift, this.up.x) + 2.2) / Math.max(0.25, 1 - (all / 2 / this.half) ** 2)
    const one = new Group(); prop(w, one, 3, RULES, put => put('rope', 'rope', strands())); this.near(one)
    const count = Math.ceil((this.half * 2) / PIECE) + 1
    for (let i = 0; i < count; i++) { const g = i ? one.clone() : one; this.group.add(g); this.pieces.push({ group: g, x: (i - (count - 1) / 2) * PIECE }) }
    for (const s of [-1, 1]) this.post(s)
    this.near(this.group)
  }

  /** Nothing out here belongs to the street: only the lamps for what hangs in front of the lens shine on it (ink.lampMore). */
  private near(g: Group): void { g.traverse(o => { o.frustumCulled = false; const a = o instanceof Mesh ? (o.geometry as BufferGeometry).getAttribute('aS') : null; if (a) for (let i = 0; i < a.count; i++) a.setXYZ(i, PAPER + 0.5, 2.5, 0) }) }

  /** a pile of the jetty, with the end of the rope round it */
  private post(side: number): void {
    const g = new Group(), y = this.at0 + SAG, r = 0.44, wob = (i: number, j: number): V2 => [j > 5 ? 0 : 0.02 * Math.sin(i * 1.9 + j * 2.7 + side), 0]
    prop(this.w, g, 71 + side, RULES, put => {
      put('post', 'post', upright(lathe([[r * 1.06, -9.4], [r * 1.03, -5.2], [r * 1.02, -3.4], [r, -1.6], [r * 0.98, -0.2], [r * 0.96, 0.62], [r * 0.9, 0.78], [r * 0.5, 0.86], [0, 0.88]], 18, 9, 0, 0, { wob })))
      put('hoop', 'hoop', lathe([[r * 0.98, 0.42], [r * 1.07, 0.42], [r * 1.07, 0.58], [r * 0.98, 0.58]], 16))
      put('turns', 'rope', coil([0, -0.2, 0], [0, 0.2, 0], r + R * 0.86, R * 0.94, 3.2, { per: 18, sides: 7, from: 40 }))
      put('tail', 'rope', cord([[side * -0.18, -0.16, r + 0.03], [side * -0.2, -0.34, r + 0.09], [side * -0.13, -0.62, r + 0.08], [side * -0.19, -0.98, r + 0.07], [side * -0.16, -1.24, r + 0.08]], R * 0.92, { sides: 7, lump: 0.05 }))
      put('knot', 'rope', cord([[side * -0.18, -0.2, r + 0.0], [side * -0.3, -0.12, r + 0.1], [side * -0.2, 0.02, r + 0.13], [side * -0.08, -0.1, r + 0.12], [side * -0.18, -0.24, r + 0.05]], R * 0.9, { sides: 7 }))
    })
    g.position.set(side * this.half, y, 0); this.posts.add(g)
  }

  private leaf(text: string, w: number, h: number, x: number, i: number): Leaf {
    const g = new Group(), body = new Group(), pegs = new Group(), top = 1.5 * CM, ink = this.w.ink, turn = i % 2 ? -1 : 1 // it lies in front of the rope and reaches over it
    const list: Letter[] = []; let at = -(w - SIDE * 2) / 2, gap = 0; for (const ch of text) { const a = ink.glyphs.get(ch, 'voice').adv * TYPE; if (ch === ' ') gap = at + a / 2; list.push({ ch, x: at, wide: a, y: -h / 2 + top - TYPE * 0.235, z: 0, size: TYPE, ink: 0x20122e, dim: 1, face: 'voice' }); at += a }
    const held = holds(w), long = 0.6, own = 24 + i * 2, fold = gap || w * 0.03, c = sheet({ wide: w, high: h, top, fold, pegs: held, roll: [turn, long], thick: THICK, seed: 40 + i * 7 + Math.round(h * 10), step: w > 8 ? 0.26 : 0.12 })
    const mesh = new Mesh(dressed(c.uv, c.idx, 60 + i * 9, own, 2), this.w.paint!.solid), A = mesh.geometry.getAttribute('aA'), pale = paint('#fffaf0')
    c.flat.forEach((q, k) => { if (q.on === 1) A.setZ(k, own + 1); else if (q.on === 2) A.setX(k, pale) }) // the line of the pen runs between two numbers: so there's one round the rolled corner too
    // what keeps the light away: the pegs, the rope it hangs over, the crease down its middle, and the roll
    const cx = (turn * w) / 2 - turn * long * 0.78, cy = top - h + long * 0.78
    const dark: Shade[] = [...held.map(p => ({ x: p + 0.05, y: -0.06, w: 0.15, h: 0.27, k: 0.42 })), { x: 0, y: -0.15, w: w * 0.5, h: 0.1, k: 0.2 }, { x: fold, y: top - h / 2, w: 0.035, h: h * 0.47, k: 0.3 }, { x: cx, y: cy, w: long * 0.95, h: 0.09, turn: (turn * Math.PI) / 4, k: 0.3 }]
    const on = new Map<string, Lying>(); this.lies(body, on, 'shade', shades(dark, c.height, THICK / 2 + 0.01), (this.dusk ??= shadeMat()), 4.5); if (list.length) this.lies(body, on, 'text', this.onto(spell(ink, list), c.height), writingPaint(ink, true), 5)
    held.forEach((p, k) => clothesPeg(this.w, pegs, p, c.height(p, -0.05), k % 2 ? -24 : 27, k % 2 ? -4 + i * 3 : 3 - i * 5, 80 + i * 4 + k * 2))
    body.add(mesh, pegs); g.add(body); this.group.add(g)
    // a taller sheet swings more slowly, as every longer pendulum, and the same wind moves the heavier one less
    const slow = Math.sqrt(TALL / h), calm = (TALL / h) ** 1.5
    return { group: g, body, mesh, on, height: c.height, pegs, x, w, h, calm, flat: c.flat, swing: new Sway(0.25 * calm, [SWING[0]! * slow, SWING[1]!]), twist: new Sway(0, [TWIST[0]! * slow, TWIST[1]!]), bend: new Sway(0, [BEND[0]! * slow, BEND[1]!]), seed: 1.7 + i * 2.3 }
  }
  private dusk: ReturnType<typeof shadeMat> | null = null
  /** letters follow every fold of their paper */
  private onto(geo: BufferGeometry, height: Leaf['height']): BufferGeometry { const P = geo.getAttribute('position'); for (let k = 0; k < P.count; k++) P.setZ(k, height(P.getX(k), P.getY(k)) + THICK / 2 + 0.02); return geo }
  private lies(body: Group, on: Leaf['on'], name: string, geo: BufferGeometry, mat: Material, order: number, long = 0): void {
    const old = on.get(name); if (old) { old.mesh.geometry.dispose(); old.mesh.removeFromParent() }
    const mesh = new Mesh(geo, mat); mesh.renderOrder = order; mesh.frustumCulled = false; body.add(mesh); on.set(name, { mesh, lies: Float32Array.from(geo.getAttribute('position').array), since: this.clock, long }); if (long) geo.setDrawRange(0, 0)
  }
  /**
   * Write on a sheet, as somebody with a brush: letters, and lines from here to there, in metres from its upper left corner, to the right and down. What was written there under
   * the same name is gone. long: the letters come one after the other, and the last one after so many seconds.
   */
  write(i: number, name: string, letters: readonly Letter[], lines: readonly Stroke[] = [], long = 0): void {
    const l = this.leaves[i]; if (!l) return; const x = -l.w / 2, y = 1.5 * CM
    this.lies(l.body, l.on, name, this.onto(spell(this.w.ink, letters.map(q => ({ ...q, x: q.x + x, y: y - q.y })), lines.map(q => ({ ...q, x0: q.x0 + x, x1: q.x1 + x, y0: y - q.y0, y1: y - q.y1 }))), l.height), writingPaint(this.w.ink, true), 5, long)
  }
  /** Is this there right now, or is it gone for a moment: a cursor blinks. */
  show(i: number, name: string, on: boolean): void { const q = this.leaves[i]?.on.get(name); if (q) q.mesh.visible = on }

  /** How far the air and its swing move it towards us at (x, y). y: 0 at the rope, less further down. */
  private deep(l: Leaf, x: number, y: number, t: number, g: number): number {
    const v = Math.max(0, -y / l.h)
    return TALL * (Math.sin(l.swing.x) * v * (l.h / TALL) + l.twist.x * ((2 * x) / l.w) * v + l.bend.x * v * v) + 0.028 * g * v * v * Math.sin(1.9 * x - 6.9 * t + 2.2 * v + l.seed)
  }

  /** Lay one paper as it hangs right now. */
  private lay(l: Leaf, t: number, g: number): void {
    const P = l.mesh.geometry.attributes.position!.array as Float32Array, N = l.mesh.geometry.attributes.normal!.array as Int8Array, e = 0.04
    l.flat.forEach((q, i) => {
      const z = this.deep(l, q.x, q.y, t, g), zx = (this.deep(l, q.x + e, q.y, t, g) - z) / e, zy = (this.deep(l, q.x, q.y + e, t, g) - z) / e, nx = q.nx - zx * q.nz, ny = q.ny - zy * q.nz, k = 127 / (Math.hypot(nx, ny, q.nz) || 1)
      P[i * 3] = q.x; P[i * 3 + 1] = q.y; P[i * 3 + 2] = z + q.z; N[i * 4] = nx * k; N[i * 4 + 1] = ny * k; N[i * 4 + 2] = q.nz * k
    })
    for (const { mesh, lies: L, since, long } of l.on.values()) {
      const A = mesh.geometry.attributes.position!, Q = A.array as Float32Array; for (let i = 0; i < L.length; i += 3) Q[i + 2] = L[i + 2]! + this.deep(l, L[i]!, L[i + 1]!, t, g); A.needsUpdate = true
      if (long) { const all = mesh.geometry.index!.count / 6; mesh.geometry.setDrawRange(0, 6 * Math.min(all, Math.ceil((all * (t - since)) / long))) }
    }
    l.mesh.geometry.attributes.position!.needsUpdate = l.mesh.geometry.attributes.normal!.needsUpdate = true
  }

  /** Our flame goes to this one. */
  pick(i: number): void { this.on = i }
  /** It's this one: somebody gives the paper a tug. */
  tug(): void { const l = this.leaves[this.on]!; l.swing.v -= 2.6; this.dips = l.x; this.dip.v += 2.2; errand.kick += 1 }
  /** Let go of the rope. The promise ends when all of its papers are out of the picture. */
  drop(): Promise<void> { this.hold = 1; this.wait = 1e9; errand.out = false; return new Promise(r => (this.done = r)) }
  /** Pull it up, the first time or once more, in so many seconds from now. */
  raise(after = 0): void { this.wait = after; this.at = null; this.stands = -1 }
  /** While the rope hangs down out of the picture somebody pegs other papers to it and pulls it up again. */
  change(papers: readonly Paper[]): void {
    const high = Math.max(...papers.map(p => p.high ?? TALL)); this.papers = papers; this.on = 0; this.stand = null; this.lift = high > TALL ? high - TALL + 0.66 : 0; this.boxes.length = 0; this.build(); this.raise()
  }
  /** Where a paper hangs when everything has come to rest, for the page that is laid out on it: its upper left corner and its size, in CSS pixels, and how many of those are one of its metres. */
  sheet(i = 0): { x: number; y: number; w: number; h: number; m: number } {
    const l = this.leaves[i]!, m = innerHeight / this.high, { slack } = this, dip = this.dip.x; this.slack = this.dip.x = 0; const d = l.w / 2 - 0.5, top = (this.rope(l.x - d) + this.rope(l.x + d)) / 2 + 1.5 * CM + this.lift; this.slack = slack; this.dip.x = dip
    return { x: innerWidth / 2 + (l.x - l.w / 2) * m, y: innerHeight / 2 - top * m, w: l.w * m, h: l.h * m, m }
  }
  /** Where our flame stands on a sheet somebody writes on: beside the line where it goes on, in metres from its upper left corner. null: on the rope over it, as always. */
  stand: V2 | null = null

  /** Once in every picture, right before it's drawn. */
  private update = (dt: number, cam: PerspectiveCamera): void => {
    if (Math.abs(innerWidth / innerHeight - this.wide) > 0.002) this.build()
    this.clock += dt; const { ink, body } = this.w, t = this.clock, U = innerHeight / this.high, e = cam.matrixWorld.elements
    // in front of the lens, as long as the camera stands still for it
    if (this.follows) { cam.updateMatrixWorld(); const k = (2 * Math.tan((cam.fov * Math.PI) / 360) * HELD) / this.high; this.group.scale.setScalar(k); this.group.quaternion.setFromRotationMatrix(cam.matrixWorld); this.back.set(e[8]!, e[9]!, e[10]!); this.up.step(dt, this.lift); this.group.position.set(e[12]!, e[13]!, e[14]!).addScaledVector(this.back, -HELD).addScaledVector(this.lamp.set(e[4]!, e[5]!, e[6]!), this.up.x * k); this.board.copy(this.group.position).addScaledVector(this.back, 0.16) }

    this.wait -= dt; if (this.hold && this.wait <= 0) this.hold = 0
    // the rope: pulled in with both hands, or let go and falling with the air under its papers
    for (let left = Math.min(dt, 0.1); left > 0; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240), far = this.far
      if (this.hold) this.pull = Math.min(this.pull + ((0.62 * G) / far) * h, 22 / far); else this.pull += (92 * (0 - this.slack) - 2 * 0.74 * 9.6 * this.pull) * h
      this.slack += this.pull * h; if (this.slack > 1.02 && this.hold) { this.slack = 1.02; this.pull = 0 }
      this.dip.step(h, 0)
      for (const l of this.leaves) {
        const g = gust(body.x + l.x * 0.4, t), q = g * g * l.calm, s = l.seed; l.swing.step(h, 0, q * (1.25 * Math.sin(5.3 * t + s) + 0.62 * Math.sin(8.1 * t + s * 2.7)) + (this.hold ? 0 : this.pull * far * 0.9 * l.calm))
        l.twist.step(h, 0, q * (0.9 * Math.sin(6.7 * t + s * 1.9) + 0.6 * Math.sin(11.3 * t + s))); l.bend.step(h, (0.035 + 0.02 * g) * l.calm, q * 2.2 * Math.sin(13.7 * t + s) - l.swing.v * 2.2)
      }
    }
    if (this.slack >= 1 && this.done) { const d = this.done; this.done = null; d() }

    for (const p of this.pieces) { const a = Math.max(-this.half, p.x - PIECE / 2), b = Math.min(this.half, p.x + PIECE / 2), ya = this.rope(a), yb = this.rope(b); p.group.position.set((a + b) / 2, (ya + yb) / 2, 0); p.group.rotation.z = Math.atan2(yb - ya, b - a); p.group.scale.x = Math.hypot(b - a, yb - ya) / PIECE }
    this.leaves.forEach((l, i) => {
      const d = l.w / 2 - 0.5, y0 = this.rope(l.x - d), y1 = this.rope(l.x + d); l.group.position.set(l.x, (y0 + y1) / 2, R + THICK); l.group.rotation.z = Math.atan2(y1 - y0, 2 * d); l.pegs.rotation.x = -l.swing.x * 0.7
      this.lay(l, t, gust(body.x + l.x * 0.4, t))
      const cx = innerWidth / 2 + l.x * U, cy = innerHeight / 2 - (l.group.position.y + this.up.x) * U; this.boxes[i] = { x0: cx - (l.w / 2) * U, y0: cy - 0.5 * U, x1: cx + (l.w / 2) * U, y1: cy + (l.h + 0.05) * U }
    })
    this.flame(dt, U); this.laid()
    // two lights fall on it: the blue of the night sky, and our flame, which stands right over the paper you've chosen
    const k = this.group.scale.x; this.group.updateMatrixWorld(true); ink.lampMore(this.lamp.set(-9, 9, 15).applyMatrix4(this.group.matrixWorld), 34 * k, 'sky')
    if (errand.out || !errand.home) { // it burns nearer to us than the paper hangs. Its light falls where we see it
      const p = this.group.worldToLocal(this.lamp.copy(this.w.glim.pool)), eye = HELD / k, on = eye / Math.max(1, eye - p.z); const big = this.leaves[this.on]!.h > TALL; p.set(p.x * on, p.y * on - (big ? 0.6 : 0), Math.min(big ? 4.2 : 1.7, p.z)); ink.lampMore(p.applyMatrix4(this.group.matrixWorld), (big ? 19 : 8.6) * k, 'fire')
    }
    // and the pen is as fine for it as for everything one holds in one's hand
    const pen = ink.brush.uHeld!.value as Vector4; if (this.follows) pen.set(0.5, 0.18 + this.up.x / this.high / 2, 0.52, 0.2 + this.up.x / this.high / 2); else pen.set(0.5, 0.32, 0.52, 0.34)
    if (!this.follows && !this.seen(cam) && this.clock > this.left + 0.05) this.dispose()
  }

  /** Where our flame stands. It comes over once the rope is up, and jumps from one paper to the next as anything that jumps: pushed off, pulled down, and it lands with its weight. */
  private flame(dt: number, U: number): void {
    if (this.hold || this.slack > 0.12) return
    const goes = this.stand, l = this.leaves[this.on]!, key = goes ? `${goes}` : this.on, to: V2 = goes ? [l.x - l.w / 2 + goes[0], l.group.position.y + 1.5 * CM - goes[1]] : [l.x, this.rope(l.x) + 0.1], was = this.hop
    if (!this.at) { this.at = to; this.stands = key; this.hop = 1; errand.out = true }
    if (this.stands !== key && this.hop >= 1) { this.from = [...this.at] as V2; this.stands = key; this.hop = 0; this.long = 0.3 + 0.022 * Math.hypot(to[0] - this.at[0], to[1] - this.at[1]); errand.kick += 0.8 }
    if (this.hop < 1) {
      this.hop = Math.min(1, this.hop + dt / this.long); const u = this.hop; this.at = [this.from[0] + (to[0] - this.from[0]) * u, this.from[1] + (to[1] - this.from[1]) * u + 4 * u * (1 - u) * ((G * this.long ** 2) / 8) * 0.9]
      if (this.hop >= 1 && was < 1) { errand.kick -= 0.7; if (!goes) { this.dips = to[0]; this.dip.v += 1.3; l.swing.v += 1.5 * l.calm } }
    } else this.at = to
    Object.assign(errand, { x: innerWidth / 2 + this.at[0] * U, y: innerHeight / 2 - (this.at[1] + this.up.x) * U, high: (goes ? 0.8 : 0.98) * U, mood: 'calm', speed: 1, room: 1e3 }); errand.look = [0.15, -0.55]
  }

  /** From now on it stays where it is and the camera flies on past it. It's gone when its posts have left the picture at the sides, and not a moment sooner. */
  leave(): void { this.follows = false; this.left = this.clock }
  private left = 0
  /** Is anything of the two posts still in the picture? */
  private seen(cam: PerspectiveCamera): boolean {
    if (this.clock > this.left + 12) return false
    const tan = Math.tan((cam.fov * Math.PI) / 360) * cam.aspect, thick = 0.6 * this.group.scale.x
    return this.posts.children.some(p => { p.getWorldPosition(this.lamp).applyMatrix4(cam.matrixWorldInverse); return this.lamp.z < 0 && Math.abs(this.lamp.x) - thick < -this.lamp.z * tan })
  }
  dispose(): void { errand.out = false; this.w.ink.before.delete(this.update); (this.w.ink.brush.uHeld!.value as Vector4).set(-9, 0, 0, 0); clear(this.group); this.group.removeFromParent(); if (this.w.hung === this) this.w.hung = null }
}
