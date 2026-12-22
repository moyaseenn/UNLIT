/**
 * The sign the code is painted on: dark planks in a rough wooden frame, one plank for every line of code. Two chains hold it, they come down from
 * the arm of a harbour crane that lies across the top of the picture. Lamps shine on it, and the order is pegged to a rope between the chains.
 *
 * It is always parallel to the picture, so the page can lay its letters on the planks to the dot. It's built in own metres, DOTS of the page long
 * each, and scaled to where it hangs (Easel): so its wood looks the same from near and from far.
 * x to the right, y up, z towards us, 0,0,0 is the middle of the face with the letters. How such signs hang and swing: docs/research/real/sign.md.
 */
import { Group, Mesh, Vector3 } from 'three'
import type { World } from './world'
import { cloth, cord, loaf, wood } from './fronts/tower/forms'
import { bolt, lathe, rod } from './fronts/tower/build'
import { FACE, moved, shift } from './fronts/tower/kit'
import type { Shape } from './fronts/tower/shape'
import { Make } from './make'
import type { Piece, Rule } from './pieces'
import { Pen, rng, Sink, wedges, type Rng, type V2, type V3 } from './pen'
import { ZONES } from '../render/shaders'

/** Where the sign hangs: the middle of its face in the world, how it is turned, how many metres one dot of the page is there, and how far it is hauled up (0 it hangs, 1 it's out of the picture). */
export interface Easel { at: V3; yaw: number; m: number; up: number }
/** What the page says about the letters, in its dots: how wide the face is, its lines and how high one is, how far in the first letter stands and how wide one is, how much of the picture is above the face and to the right of its middle. */
export interface Face { wide: number; rows: number; row: number; left: number; letter: number; over: number; right: number }
/** A sheet of paper, in dots of the page, from the face's upper left corner: its own upper left corner (down is more), how wide and how high. */
export interface Sheet { x: number; y: number; wide: number; high: number }

/** the zone that is never dark: here only lamps decide how bright something is */
const LIT = ZONES - 1
const DOTS = 62
/** seconds for one swing on chains this long, in the world about 40 cm: 2 pi times the root of length over gravity */
const SWING = 1.27
const TIMBER = '#a8622f planks', ROUGH = { wear: 0.35, lines: 0.5, ink: 2 }
const RULES: Record<string, Rule> = {
  'line#': ['#2f3947 board', { wear: 0.35, lines: 0.22, ink: 1 }], back: ['#0c0f16 plain', { ink: 0 }],
  frame: [TIMBER, ROUGH], arm: [TIMBER, { ...ROUGH, lines: 0.6 }], shoe: ['iron metal', { ink: 1.6 }], strap: ['iron metal', { ink: 1.2 }], nail: ['iron metal', { ink: 0.8 }],
  chain: ['steel metal', { ink: 1 }], lamp: ['iron metal', { ink: 1.2 }], shade: ['bone skin', { wear: 0.5, ink: 1.4 }], bulb: ['glass skin', { lines: 0, ink: 0.5 }],
  rope: ['hemp rope', { ink: 1.2 }], sheet: ['#fff4dc cloth', { wear: 0, lines: 0.12, ink: 1.4 }], peg: ['cut planks', { ink: 1.2 }],
}
type Put = (name: string, of: string, S: Shape) => void
const plate = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, round = 0.03): Shape => loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, round)
const clear = (g: Group): void => { g.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() }); g.clear() }
const P = new Vector3()

export class Sign {
  readonly group = new Group()
  /** all that hangs on the chains and swings with them */
  private hung = new Group()
  private chains: Group[] = []
  private paper = new Group()
  private bulbs: { at: V3; r: number }[] = []
  private paperBulb: { at: V3; r: number } | null = null
  /** half the face, and how thick the frame is, in own metres */
  private readonly w2: number; private readonly h2: number; private readonly rim: number; private readonly arm: number
  private age = 0
  private easel: Easel = { at: [0, -999, 0], yaw: 0, m: 0.01, up: 1 }

  constructor(private w: World, readonly face: Face) {
    this.w2 = face.wide / DOTS / 2; this.h2 = (face.rows * face.row) / DOTS / 2
    this.rim = Math.min(0.42, Math.max(0.24, (face.row / DOTS) * 0.34)); this.arm = this.h2 + face.over / DOTS - 0.2
    this.piece(this.group, 31, put => this.crane(put)); this.piece(this.hung, 57, put => this.board(put))
    for (const x of this.hooks) {
      const g = new Group(); g.position.set(x, this.arm, 0); this.chains.push(g); this.group.add(g)
      this.piece(g, 77, put => this.links(put, [0, -0.27, 0], [0, this.h2 + this.rim + 0.12 - this.arm, 0.05]))
    }
    this.group.add(this.hung, this.paper); this.group.traverse(o => { o.frustumCulled = false }); w.scene.add(this.group)
  }

  // ---- where things are, in the world
  private world(x: number, y: number, z: number): V3 { P.set(x + this.hung.position.x, y, z); this.group.localToWorld(P); return [P.x, P.y, P.z] }
  private edge(c: number): number { return -this.w2 + (this.face.left + c * this.face.letter) / DOTS }
  private middle(n: number): number { return this.h2 - ((n - 0.5) * this.face.row) / DOTS }
  /** Where line n of the code (from 1) is: the middle of its first and of its last letter, and how high a letter is. */
  line(n: number, letters = 1): { a: V3; b: V3; high: number } { return { a: this.world(this.edge(0.5), this.middle(n), 0), b: this.world(this.edge(letters - 0.5), this.middle(n), 0), high: this.face.row * 0.45 * this.easel.m } }
  /** The upper left corner of letter c (from 0) of line n (from 1). */
  at(n: number, c: number): V3 { return this.world(this.edge(c), this.middle(n) + (this.face.row / DOTS) * 0.225, 0) }
  /** the iron on the frame's upper left corner */
  get post(): V3 { return this.world(-this.w2 - this.rim / 2, this.h2 + this.rim + 0.05, 0.05) }
  /** Hook k (from 0) of n on the lower edge of the frame. */
  hook(k: number, n: number): V3 { return this.world(-this.w2 + (2 * this.w2 * (k + 0.5)) / n, -this.h2 - this.rim, 0) }
  /** what lights the sign */
  get lamps(): { p: V3; r: number }[] { const s = this.easel.m * DOTS; return [...this.bulbs, ...(this.paperBulb ? [this.paperBulb] : [])].map(b => ({ p: this.world(...b.at), r: b.r * s })) }

  /** Hang it there. It gives back how many dots of the page the letters have to go along with it, across and down. */
  place(e: Easel, dt: number): { x: number; y: number } {
    this.easel = e; this.age = e.up > 0.02 ? 0 : this.age + dt
    // it comes down on its chains, swings a little to the side, and air and iron take that away again
    const t = this.age, swing = t < 5 ? 0.05 * Math.exp(-t * 0.95) * Math.sin((t / SWING) * Math.PI * 2) : 0, away = e.up * (this.arm + this.h2 + this.rim + 0.8)
    this.group.scale.setScalar(e.m * DOTS); this.group.rotation.set(0, e.yaw, 0); this.group.position.set(e.at[0], e.at[1] + away * e.m * DOTS, e.at[2]); this.group.updateMatrixWorld(true)
    this.hung.position.x = swing; for (const c of this.chains) c.rotation.z = swing / (this.arm - this.h2)
    return { x: Math.abs(swing * DOTS) < 0.2 ? 0 : swing * DOTS, y: -away * DOTS }
  }

  /** Paint something and hang it in a group. */
  private piece(into: Group, seed: number, draw: (put: Put) => void): void {
    const w = this.w, list: Piece[] = []; if (!w.paint) return
    draw((name, of, S) => { list.push({ name, of, S }) })
    const p = new Pen(new Sink()).free(0, 0, 0); p.zone = LIT; p.paint = new Sink(true); p.marks = new Sink(true); p.repaint = true
    new Make(p, seed).pieces(list, RULES)
    for (const [sink, mat, order] of [[p.paint, w.paint.solid, 0], [p.marks, w.paint.marks, 3]] as const) {
      const g = sink.count ? wedges(sink, 1, !order)[0] : undefined; if (!g) continue
      const q = new Mesh(g, mat); q.renderOrder = order; q.frustumCulled = false; into.add(q)
    }
  }

  // ---- the crane's arm. We see its iron tip, the rest goes out of the picture to where the crane stands
  private crane(put: Put): void {
    const y = this.arm, tip = this.hooks[0]! - 0.95, end = this.face.right / DOTS + 1.5, n = 8
    put('crane-arm', 'arm', wood(Array.from({ length: n + 1 }, (_, i): V3 => [tip + ((end - tip) * i) / n, y - 0.03 * Math.sin((i / n) * Math.PI), 0]), 0.42, 0.44, [0, 0, 1], { seed: 'arm', n, edge: 0.06, crooked: 0.02, chip: [0.05, 0.05] }))
    put('shoe', 'shoe', loaf(FACE, [[tip - 0.06, y - 0.2], [tip + 0.3, y - 0.24], [tip + 0.3, y + 0.24], [tip - 0.06, y + 0.2]], -0.25, 0.25, 0.04))
    for (const s of [-0.13, 0.13]) put('nail-tip' + s, 'nail', bolt([tip + 0.16, y + s, 0.25], [0, 0, 1], 0.045))
    for (const x of this.hooks) { put('band' + x, 'strap', plate(x - 0.08, y - 0.27, x + 0.08, y + 0.26, -0.27, 0.27)); put('nail-band' + x, 'nail', bolt([x, y - 0.12, 0.27], [0, 0, 1], 0.045)) }
  }
  /** Where along the board the two chains are. */
  private get hooks(): number[] { const x = this.w2 - Math.min(0.9, this.w2 * 0.28); return [-x, x] }
  /** A chain of big links, every other one seen from the side. */
  private links(put: Put, a: V3, b: V3): void {
    const L = a[1] - b[1], n = Math.max(2, Math.round(L / 0.2)), h = L / n, r = 0.075, tall = h / 2 + 0.035
    for (let i = 0; i < n; i++) {
      const y = a[1] - (i + 0.5) * h, z = a[2] + ((b[2] - a[2]) * (i + 0.5)) / n
      put('link' + i, 'chain', rod(Array.from({ length: 11 }, (_, k): V3 => { const q = (k / 10) * Math.PI * 2, u = Math.cos(q) * r, v = Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.7 * tall; return i % 2 ? [a[0] + u * 0.25, y + v, z + u] : [a[0] + u, y + v, z + u * 0.2] }), 0.026, 5))
    }
  }

  // ---- the board
  private board(put: Put): void {
    const { w2, h2, rim: t } = this, rows = this.face.rows, row = this.face.row / DOTS, r = rng(rows * 7 + 3)
    put('back', 'back', plate(-w2 - 0.05, -h2 - 0.05, w2 + 0.05, h2 + 0.05, -0.17, -0.12, 0.01))
    for (let i = 0; i < rows; i++) { // one plank for each line, a dark joint between them, their ends behind the frame
      const y = h2 - (i + 0.5) * row
      put('line' + i, 'line', wood([[-w2 - t * 0.92, y, -0.06], [0, y + r.range(-0.006, 0.006), -0.06], [w2 + t * 0.92, y, -0.06]], row - 0.028, 0.1, [0, 0, 1], { seed: 'line' + i, n: 2, edge: 0.022, crooked: 0.004, chip: 0, open: true }))
    }
    // the frame: two posts, and two beams that stick out over them
    for (const [name, x] of [['frame-left', -w2 - t / 2], ['frame-right', w2 + t / 2]] as const) put(name, 'frame', wood([[x, -h2 - t * 0.6, -0.02], [x + r.range(-0.015, 0.015), 0, -0.02], [x, h2 + t * 0.6, -0.02]], t, 0.24, [0, 0, 1], { seed: name, n: 2, edge: 0.045, crooked: 0.014, chip: 0.03 }))
    for (const [name, y, out] of [['frame-top', h2 + t / 2, 0.16], ['frame-foot', -h2 - t / 2, 0.1]] as const) put(name, 'frame', wood([[-w2 - t - out, y, 0], [0, y + r.range(-0.02, 0.02), 0], [w2 + t + out, y, 0]], t, 0.3, [0, 0, 1], { seed: name, n: 2, edge: 0.05, crooked: 0.018, chip: 0.07 }))
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { // iron on the four corners, with nails
      const cx = sx * (w2 + t / 2), cy = sy * (h2 + t / 2), a = t * 0.36, l = t * 1.25, q = (u: number, v: number): V2 => [cx - sx * u, cy - sy * v]
      put('strap' + sx + sy, 'strap', loaf(FACE, [q(-a, -a), q(l, -a), q(l, a), q(a, a), q(a, l), q(-a, l)], 0.14, 0.185, 0.015))
      for (const [u, v] of [[0, 0], [l * 0.76, 0], [0, l * 0.76]] as const) put('nail' + sx + sy + u + v, 'nail', bolt([...q(u, v), 0.18] as V3, [0, 0, 1], t * 0.11))
    }
    for (const x of this.hooks) { // the rings the chains hold on to
      put('ring' + x, 'chain', rod(Array.from({ length: 11 }, (_, k): V3 => { const a = (k / 10) * Math.PI * 2; return [x + Math.cos(a) * 0.09, h2 + t + 0.09 + Math.sin(a) * 0.1, 0.05] }), 0.032, 5))
      put('foot' + x, 'strap', loaf(FACE, [[x - 0.13, h2 + t - 0.06], [x + 0.13, h2 + t - 0.06], [x + 0.1, h2 + t + 0.05], [x - 0.1, h2 + t + 0.05]], -0.16, 0.17, 0.02))
    }
    // lamps on goosenecks look down on the letters
    const n = Math.max(1, Math.round((2 * w2) / 4.2)); for (let i = 0; i < n; i++) this.gooseneck(put, -w2 + (2 * w2 * (i + 0.5)) / n, h2 + t)
  }
  private gooseneck(put: Put, x: number, y: number): void {
    const out = 0.95, top = y + 0.72, s = 'g' + x
    put('lamp-foot' + s, 'lamp', loaf(FACE, [[x - 0.11, y - 0.03], [x + 0.11, y - 0.03], [x + 0.08, y + 0.08], [x - 0.08, y + 0.08]], -0.1, 0.12, 0.02))
    put('lamp-neck' + s, 'lamp', rod([[x, y, 0], [x, y + 0.4, -0.02], [x, top - 0.04, 0.1], [x, top + 0.06, 0.36], [x, top, 0.66], [x, top - 0.12, out - 0.08], [x, top - 0.24, out]], 0.032, 7))
    this.bulbs.push(this.shade(put, [x, top - 0.24, out], s, 7.5))
  }
  /** An enamel shade with its bulb, held at p. Gives back where its light comes from. */
  private shade(put: Put, p: V3, name: string, r: number): { at: V3; r: number } {
    const f = shift(p)
    put('shade' + name, 'shade', moved(lathe([[0.34, -0.3], [0.35, -0.26], [0.27, -0.12], [0.14, -0.04], [0.1, 0.04], [0, 0.06]], 14), f)); put('bulb' + name, 'bulb', moved(lathe([[0, -0.42], [0.09, -0.4], [0.14, -0.32], [0.12, -0.24], [0.06, -0.16]], 10), f))
    return { at: [p[0], p[1] - 0.46, p[2] + 0.05], r }
  }

  // ---- the order: a sheet of thick paper, two wooden pegs, and a rope between the chains. Its weight pulls the rope down where the pegs are
  order(o: Sheet | null): void {
    clear(this.paper); this.paperBulb = null; if (!o) return
    const x = -this.w2 + o.x / DOTS, y = this.h2 - o.y / DOTS, wide = o.wide / DOTS, high = o.high / DOTS, r = rng(Math.round(o.wide + o.high * 7)), [a, b] = this.hooks as [number, number]
    this.piece(this.paper, 91, put => {
      const at = [0.13, 0.87].map((u): V3 => [x + wide * u, y + 0.015, 0.1]), from: V3 = [Math.min(a, x - 0.3), y + 0.34, 0.02], to: V3 = [Math.max(b, x + wide + 0.3), y + 0.3, 0.02]
      put('rope', 'rope', cord([...hangs(from, at[0]!, 0.05, 6), ...hangs(at[0]!, at[1]!, 0.045, 7).slice(1), ...hangs(at[1]!, to, 0.05, 6).slice(1)], 0.034, { lump: 0.08, seed: 'line' }))
      put('sheet', 'sheet', paper(x, y, wide, high, r))
      at.forEach((q, k) => this.peg(put, q, k, r.range(-0.1, 0.1)))
      // a lamp on the arm shines on it
      const lx = x + wide / 2, ly = this.arm - 0.2
      put('lamp-neck-p', 'lamp', rod([[lx, ly + 0.2, 0.2], [lx, ly + 0.24, 0.6], [lx, ly + 0.16, 1.02], [lx, ly, 1.1]], 0.032, 7)); this.paperBulb = this.shade(put, [lx, ly, 1.1], 'p', 8)
    })
    this.paper.traverse(o => { o.frustumCulled = false })
  }
  private peg(put: Put, q: V3, k: number, lean: number): void {
    const tall = 0.36, n: V3 = [Math.sin(lean), Math.cos(lean), 0], z = q[2]
    put('peg' + k, 'peg', wood([[q[0] - n[0] * tall * 0.55, q[1] - n[1] * tall * 0.55, z + 0.08], [q[0], q[1], z + 0.095], [q[0] + n[0] * tall * 0.45, q[1] + n[1] * tall * 0.45, z + 0.13]], 0.12, 0.05, [0, 0, 1], { seed: 'peg' + k, n: 2, m: 1, edge: 0.015, chip: 0.01, wide: t => 0.86 + 0.3 * t }))
    put('spring' + k, 'strap', rod([[q[0] - 0.075, q[1] + 0.02, z + 0.11], [q[0], q[1] + 0.03, z + 0.145], [q[0] + 0.075, q[1] + 0.02, z + 0.11]], 0.016, 5))
  }

  dispose(): void { clear(this.group); this.group.removeFromParent() }
}

/** A rope from a to b that sags by so much in its middle. */
const hangs = (a: V3, b: V3, sag: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] })
/** A sheet pegged at two spots: between them its edge follows the rope, below it rolls a little towards us, and its foot was torn off a roll. */
function paper(x: number, y: number, wide: number, high: number, r: Rng): Shape {
  const nu = 18, nv = 7, torn = Array.from({ length: nu + 1 }, (_, i) => (i % nu ? r.range(-0.035, 0.035) : 0)), bow = r.range(-0.03, 0.03)
  return cloth((u, v) => [x + wide * u, y - 0.145 * u * (1 - u) * (1 - v) - v * (high + torn[Math.round(u * nu)]!), 0.12 + 0.05 * Math.sin(u * Math.PI * 2 + 0.6) * v + (v > 0.72 ? (v - 0.72) ** 2 * 1.6 : 0) + bow * v], nu, nv, 0.02, [wide, high])
}
