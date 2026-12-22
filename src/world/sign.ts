/**
 * The sign the code is painted on: dark planks in a rough wooden frame, one plank for every line of code. Two chains hold it, they come down from
 * the arm of a harbour crane that lies across the top of the picture. Lamps on that arm shine on it, the order is pegged to a rope between the chains,
 * and beside the order hang the values the program works with (values.ts).
 *
 * It is always parallel to the picture, so the page can lay its letters on the planks to the dot. It's built in own metres, DOTS of the page long
 * each, and scaled to where it hangs (Easel): so its wood looks the same from near and from far.
 * x to the right, y up, z towards us, 0,0,0 is the middle of the face with the letters. How such signs hang and swing: docs/research/real/sign.md.
 */
import { Group, Vector3 } from 'three'
import type { World } from './world'
import type { Peg } from './answers'
import { cloth, cord, loaf, wood } from './fronts/tower/forms'
import { bolt, lathe, rod } from './fronts/tower/build'
import { FACE, moved, shift } from './fronts/tower/kit'
import type { Shape } from './fronts/tower/shape'
import type { Rule } from './pieces'
import { rng, type Rng, type V2, type V3 } from './pen'
import { clear, prop, type Put } from './prop'
import { NightBoards } from './nights'
import { Values } from './values'
import { Writing, type Written } from './writing'

/** Where the sign hangs: the middle of its face in the world, how it is turned, how many metres one dot of the page is there, and how far it is hauled up (0 it hangs, 1 it's out of the picture). */
export interface Easel { at: V3; yaw: number; m: number; up: number }
/** What the page says about the letters, in its dots: how wide and high the face is, how much bare wood is over the first line, its lines and how high one is, how far in the first letter stands, how wide one is and how big the font, how much of the picture is above the face and to the right of its middle.
 *  reach: how far things hang to the left of its middle, on the arm. values: some hang beside the order. says, tell, most: the room under the sign for what the program says, how wide one of those letters may get, and how many of them stand side by side at most. deep: and the room down to the keys, for a program that says too much. */
export interface Face { wide: number; high: number; top: number; rows: number; row: number; left: number; letter: number; size: number; over: number; right: number; reach: number; values: boolean; says: number; deep: number; tell: number; most: number }
/** A sheet of paper, in dots of the page, from the face's upper left corner: its own upper left corner (down is more), how wide and how high. */
export interface Sheet { x: number; y: number; wide: number; high: number }

/** dots of the page in one of its metres */
export const DOTS = 62
/** how far down the picture the lower edge of the arm is, in dots of the page */
export const ARM = 24
/** seconds for one swing on chains this long, in the world about 40 cm: 2 pi times the root of length over gravity */
const SWING = 1.27
const TIMBER = '#a8622f planks', ROUGH = { wear: 0.35, lines: 0.5, ink: 2 }
const RULES: Record<string, Rule> = {
  'line#': ['#262f3c slate', { wear: 0.35, lines: 0.2, ink: 1 }], back: ['#0c0f16 plain', { ink: 0 }],
  frame: [TIMBER, ROUGH], arm: [TIMBER, { ...ROUGH, lines: 0.6 }], shoe: ['iron metal', { ink: 1.6 }], strap: ['iron metal', { ink: 1.2 }], nail: ['iron metal', { ink: 0.8 }],
  chain: ['steel metal', { ink: 1 }], lamp: ['iron metal', { ink: 1.2 }], shade: ['bone skin', { wear: 0.5, ink: 1.4 }], bulb: ['glass skin', { lines: 0, ink: 0.5 }],
  rope: ['hemp rope', { ink: 1.2 }], sheet: ['#fff4dc cloth', { wear: 0, lines: 0.12, ink: 1.4 }], peg: ['cut planks', { ink: 1.2 }],
}
const plate = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, round = 0.03): Shape => loaf(FACE, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z0, z1, round)
const P = new Vector3()

export class Sign {
  readonly group = new Group()
  /** all that hangs on the chains and swings with them */
  private hung = new Group()
  private chains: Group[] = []
  private paper = new Group()
  /** the values beside the order */
  readonly values: Values
  /** the nights or the wishes, on the left post */
  readonly nights: NightBoards
  private writing: Writing
  private bulbs: { at: V3; r: number }[] = []
  /** half the face, and how thick the frame is, in own metres */
  private readonly w2: number; private readonly h2: number; private readonly rim: number; private readonly arm: number
  private age = 0
  private easel: Easel = { at: [0, -999, 0], yaw: 0, m: 0.01, up: 1 }

  constructor(private w: World, readonly face: Face) {
    this.w2 = face.wide / DOTS / 2; this.h2 = face.high / DOTS / 2
    this.rim = Math.min(0.42, Math.max(0.24, (face.row / DOTS) * 0.34)); this.arm = this.h2 + face.over / DOTS - 0.2
    this.piece(this.group, 31, put => this.crane(put)); this.piece(this.hung, 57, put => this.board(put))
    for (const x of this.hooks) {
      const g = new Group(); g.position.set(x, this.arm, 0); this.chains.push(g); this.group.add(g)
      this.piece(g, 77, put => this.links(put, [0, -0.27, -0.09], [0, this.h2 + this.rim + 0.12 - this.arm, -0.09]))
    }
    this.values = new Values(w, DOTS, face.over - ARM); this.values.group.position.y = this.arm - 0.2
    this.writing = new Writing(w, { x: c => this.edge(c), y: n => this.middle(n), letter: face.letter / DOTS, size: face.size / DOTS }); this.hung.add(this.writing.group)
    this.nights = new NightBoards(w, DOTS); const beside = new Group(); beside.position.y = this.h2; beside.add(this.nights.group); this.hung.add(beside)
    this.group.add(this.hung, this.paper, this.values.group); this.group.traverse(o => { o.frustumCulled = false }); w.scene.add(this.group)
  }

  // ---- where things are, in the world
  private world(x: number, y: number, z: number): V3 { P.set(x + this.hung.position.x, y, z); this.group.localToWorld(P); return [P.x, P.y, P.z] }
  private edge(c: number): number { return -this.w2 + (this.face.left + c * this.face.letter) / DOTS }
  private middle(n: number): number { return this.h2 - (this.face.top + (n - 0.5) * this.face.row) / DOTS }
  /** Where line n of the code (from 1) is: the middle of its first and of its last letter, and how high a letter is. */
  line(n: number, letters = 1): { a: V3; b: V3; high: number } { return { a: this.world(this.edge(0.5), this.middle(n), 0), b: this.world(this.edge(letters - 0.5), this.middle(n), 0), high: this.face.row * 0.45 * this.easel.m } }
  /** The upper left corner of letter c (from 0) of line n (from 1). */
  at(n: number, c: number): V3 { return this.world(this.edge(c), this.middle(n) + (this.face.row / DOTS) * 0.225, 0) }
  /** the iron on the frame's upper left corner */
  get post(): V3 { return this.world(-this.w2 - this.rim / 2, this.h2 + this.rim + 0.05, 0.05) }
  /** What the program says hangs small from the lower edge of the frame. */
  get peg(): Peg { const m = this.easel.m, f = this.face; return { at: this.world(0, -this.h2 - this.rim, 0), yaw: this.easel.yaw, wide: f.wide * m, high: f.says * m, deep: f.deep * m, letter: f.tell * m, most: f.most, rise: this.rim * DOTS * m } }
  /** what lights the sign */
  get lamps(): { p: V3; r: number }[] { const s = this.easel.m * DOTS; const from = this.arm - 0.2; return [...this.bulbs, ...this.values.lamps.map(l => ({ at: [l.at[0], l.at[1] + from, l.at[2]] as V3, r: l.r }))].map(b => ({ p: this.world(...b.at), r: b.r * s })) }

  /** Hang it there. */
  place(e: Easel, dt: number): void {
    this.easel = e; this.age = e.up > 0.02 ? 0 : this.age + dt
    // it comes down on its chains, swings a little to the side, and air and iron take that away again
    const t = this.age, swing = t < 5 ? 0.05 * Math.exp(-t * 0.95) * Math.sin((t / SWING) * Math.PI * 2) : 0, away = e.up * (this.arm + this.h2 + this.rim + 0.8)
    this.group.scale.setScalar(e.m * DOTS); this.group.rotation.set(0, e.yaw, 0); this.group.position.set(e.at[0], e.at[1] + away * e.m * DOTS, e.at[2]); this.group.updateMatrixWorld(true)
    this.values.step(dt); this.nights.step(dt); this.writing.step(dt); this.pull(dt); this.hung.position.x = swing; for (const c of this.chains) c.rotation.z = swing / (this.arm - this.h2)
  }
  /** Paint this on the planks. */
  write(o: Written): void { this.writing.paint(o) }
  /** How far something is moved on the screen, in dots, because it hangs in front of the letters' plane and not in it. x, y in dots from the middle of the face's upper edge. */
  before(x: number, y: number, z: number): { x: number; y: number } { const at = [x / DOTS, this.h2 - y / DOTS] as const, a = this.w.project(this.world(...at, 0)), b = this.w.project(this.world(...at, z)); return { x: b.x - a.x, y: b.y - a.y } }
  /** Where the corners of the face are on the screen right now: upper left, upper right, lower right, lower left. The letters of the page belong exactly there. */
  get corners(): { x: number; y: number }[] { return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => this.w.project(this.world(x! * this.w2, y! * this.h2, 0))) }

  private piece(into: Group, seed: number, draw: (put: Put) => void): void { prop(this.w, into, seed, RULES, draw) }

  // ---- the crane's arm. We see its iron tip, the rest goes out of the picture to where the crane stands
  private crane(put: Put): void {
    const y = this.arm, tip = Math.min(this.hooks[0]! - 0.95, -this.face.reach / DOTS), end = this.face.right / DOTS + 1.5, n = 8
    put('crane-arm', 'arm', wood(Array.from({ length: n + 1 }, (_, i): V3 => [tip + ((end - tip) * i) / n, y - 0.03 * Math.sin((i / n) * Math.PI), 0]), 0.42, 0.44, [0, 0, 1], { seed: 'arm', n, edge: 0.06, crooked: 0.02, chip: [0.05, 0.05] }))
    put('shoe', 'shoe', loaf(FACE, [[tip - 0.06, y - 0.2], [tip + 0.3, y - 0.24], [tip + 0.3, y + 0.24], [tip - 0.06, y + 0.2]], -0.25, 0.25, 0.04))
    for (const s of [-0.13, 0.13]) put('nail-tip' + s, 'nail', bolt([tip + 0.16, y + s, 0.25], [0, 0, 1], 0.045))
    // Enamel lamps on the arm look down on the letters and on the order. They hang far out, so nothing is ever behind them
    // (where values hang, those have the right half of the arm, and shine themselves)
    const left = this.face.values ? -this.face.reach / DOTS : -this.w2, wide = this.face.values ? (this.w2 - left) * 0.52 : 2 * this.w2, many = Math.max(1, Math.round(wide / 3.6)); for (let i = 0; i < many; i++) {
      const x = left + (wide * (i + 0.5)) / many, low = y - 0.2
      put('lamp-neck' + i, 'lamp', rod([[x, low + 0.2, 0.2], [x, low + 0.24, 0.6], [x, low + 0.16, 1.02], [x, low, 1.1]], 0.032, 7)); this.bulbs.push(this.shade(put, [x, low, 1.1], 'a' + i, 9))
    }
    for (const x of this.hooks) { put('band' + x, 'strap', plate(x - 0.08, y - 0.27, x + 0.08, y + 0.26, -0.27, 0.27)); put('nail-band' + x, 'nail', bolt([x, y - 0.12, 0.27], [0, 0, 1], 0.045)) }
  }
  /** Where along the board the two chains are. */
  private get hooks(): number[] { const x = this.w2 - Math.min(2.05, this.w2 * 0.42), end = this.w2 - 0.32; return this.face.values ? [-end, end] : [-x, x] } // (where values hang too, the chains are out of their way)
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
    // one plank for each line of code and one over and under them, a dark joint between them, their ends behind the frame
    const over = this.face.top / DOTS, planks = [over, ...Array.from({ length: rows }, () => row), 2 * h2 - over - rows * row].filter(high => high > 0.06); let top = h2
    planks.forEach((high, i) => {
      const y = (top -= high) + high / 2
      put('line' + i, 'line', wood([[-w2 - t * 0.92, y, -0.06], [0, y + r.range(-0.006, 0.006), -0.06], [w2 + t * 0.92, y, -0.06]], high - 0.028, 0.1, [0, 0, 1], { seed: 'line' + i, n: 2, edge: 0.022, crooked: 0.004, chip: 0, open: true }))
    })
    // the frame: two posts, and two beams that stick out over them
    for (const [name, x] of [['frame-left', -w2 - t / 2], ['frame-right', w2 + t / 2]] as const) put(name, 'frame', wood([[x, -h2 - t * 0.6, -0.02], [x + r.range(-0.015, 0.015), 0, -0.02], [x, h2 + t * 0.6, -0.02]], t, 0.24, [0, 0, 1], { seed: name, n: 2, edge: 0.045, crooked: 0.014, chip: 0.03 }))
    for (const [name, y, out] of [['frame-top', h2 + t / 2, 0.16], ['frame-foot', -h2 - t / 2, 0.1]] as const) put(name, 'frame', wood([[-w2 - t - out, y, 0], [0, y + r.range(-0.02, 0.02), 0], [w2 + t + out, y, 0]], t, 0.3, [0, 0, 1], { seed: name, n: 2, edge: 0.05, crooked: 0.018, chip: 0.07 }))
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { // iron on the four corners, with nails
      const cx = sx * (w2 + t / 2), cy = sy * (h2 + t / 2), a = t * 0.36, l = t * 1.25, q = (u: number, v: number): V2 => [cx - sx * u, cy - sy * v]
      put('strap' + sx + sy, 'strap', loaf(FACE, [q(-a, -a), q(l, -a), q(l, a), q(a, a), q(a, l), q(-a, l)], 0.14, 0.185, 0.015))
      for (const [u, v] of [[0, 0], [l * 0.76, 0], [0, l * 0.76]] as const) put('nail' + sx + sy + u + v, 'nail', bolt([...q(u, v), 0.18] as V3, [0, 0, 1], t * 0.11))
    }
    for (const x of this.hooks) { // the rings the chains hold on to
      put('ring' + x, 'chain', rod(Array.from({ length: 11 }, (_, k): V3 => { const a = (k / 10) * Math.PI * 2; return [x + Math.cos(a) * 0.09, h2 + t + 0.09 + Math.sin(a) * 0.1, -0.09] }), 0.032, 5))
      put('foot' + x, 'strap', loaf(FACE, [[x - 0.13, h2 + t - 0.06], [x + 0.13, h2 + t - 0.06], [x + 0.1, h2 + t + 0.05], [x - 0.1, h2 + t + 0.05]], -0.16, 0.17, 0.02))
    }
  }
  /** An enamel shade with its bulb, held at p. Gives back where its light comes from. */
  private shade(put: Put, p: V3, name: string, r: number): { at: V3; r: number } {
    const f = shift(p)
    put('shade' + name, 'shade', moved(lathe([[0.34, -0.3], [0.35, -0.26], [0.27, -0.12], [0.14, -0.04], [0.1, 0.04], [0, 0.06]], 14), f)); put('bulb' + name, 'bulb', moved(lathe([[0, -0.42], [0.09, -0.4], [0.14, -0.32], [0.12, -0.24], [0.06, -0.16]], 10), f))
    return { at: [p[0], p[1] - 0.46, p[2] + 0.05], r }
  }

  // ---- the order: a sheet of thick paper, two wooden pegs, and a rope between the chains. Its weight pulls the rope down where the pegs are.
  // It's let down on that rope from behind the arm, and pulled up there again
  private up = 1; private wants = 1; private deep = 0
  /** How far the order is above its place, in dots of the page. */
  get lifted(): number { return this.paper.position.y * DOTS }
  /** Nothing of it can be seen. */
  get rolled(): boolean { return this.up >= 1 }
  /** Let this order down, or pull up the one that hangs there. */
  order(o: Sheet | null): void {
    this.wants = o ? 0 : 1; if (!o) { this.values.hold(this.up < 1 ? 0.36 : 0); return }
    clear(this.paper); if (this.age < 0.05) this.up = 0; else this.values.hold(0.42) // (the sign itself is still coming down, and brings it along)
    const x = -this.w2 + o.x / DOTS, y = this.h2 - o.y / DOTS, wide = o.wide / DOTS, high = o.high / DOTS, r = rng(Math.round(o.wide + o.high * 7)), [a, b] = this.hooks as [number, number]
    this.deep = this.arm - y + high
    this.piece(this.paper, 91, put => {
      const at = [0.13, 0.87].map((u): V3 => [x + wide * u, y + 0.015, 0.1]), from: V3 = [Math.min(a, x - 0.3), y + 0.34, 0.02], to: V3 = [Math.max(b, x + wide + 0.3), y + 0.3, 0.02]
      put('rope', 'rope', cord([...hangs(from, at[0]!, 0.05, 6), ...hangs(at[0]!, at[1]!, 0.045, 7).slice(1), ...hangs(at[1]!, to, 0.05, 6).slice(1)], 0.034, { lump: 0.08, seed: 'line' }))
      put('sheet', 'sheet', paper(x, y, wide, high, r, this.h2 + this.rim + 0.06))
      at.forEach((q, k) => this.clip(put, q, k, r.range(-0.1, 0.1)))
    })
    this.paper.traverse(o => { o.frustumCulled = false }); this.pull(0)
  }
  /** It's let down fast and slows down before it stops, a hand's work: about half a second. */
  private pull(dt: number): void {
    this.up = this.wants > this.up ? Math.min(1, this.up + dt / 0.42) : Math.max(0, this.up - dt / 0.6)
    const u = this.up; this.paper.position.y = this.deep * u * u * (3 - 2 * u); this.paper.visible = u < 1
  }
  private clip(put: Put, q: V3, k: number, lean: number): void {
    const tall = 0.36, n: V3 = [Math.sin(lean), Math.cos(lean), 0], z = q[2]
    put('peg' + k, 'peg', wood([[q[0] - n[0] * tall * 0.55, q[1] - n[1] * tall * 0.55, z + 0.08], [q[0], q[1], z + 0.095], [q[0] + n[0] * tall * 0.45, q[1] + n[1] * tall * 0.45, z + 0.13]], 0.12, 0.05, [0, 0, 1], { seed: 'peg' + k, n: 2, m: 1, edge: 0.015, chip: 0.01, wide: t => 0.86 + 0.3 * t }))
    put('spring' + k, 'strap', rod([[q[0] - 0.075, q[1] + 0.02, z + 0.11], [q[0], q[1] + 0.03, z + 0.145], [q[0] + 0.075, q[1] + 0.02, z + 0.11]], 0.016, 5))
  }

  /** where the outer edge of its left post is, from the middle */
  get left(): number { return -this.w2 - this.rim }
  /** and where its frame ends below, from the upper edge of the face */
  get low(): number { return -2 * this.h2 - this.rim }
  dispose(): void { this.values.dispose(); this.nights.dispose(); this.writing.dispose(); clear(this.group); this.group.removeFromParent() }
}

/** A rope from a to b that sags by so much in its middle. */
const hangs = (a: V3, b: V3, sag: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] })
/** A sheet pegged at two spots: between them its edge follows the rope, below it rolls a little towards us, and its foot was torn off a roll. beam: how high the sign's frame reaches. A long order lies over it, and the wood doesn't come through the paper */
function paper(x: number, y: number, wide: number, high: number, r: Rng, beam: number): Shape {
  const over = (at: number): number => { const t = Math.max(0, Math.min(1, (beam + 0.16 - at) / 0.2)); return t * t * (3 - 2 * t) }
  const nu = 18, nv = 9, torn = Array.from({ length: nu + 1 }, (_, i) => (i % nu ? r.range(-0.035, 0.035) : 0)), bow = r.range(-0.03, 0.03)
  return cloth((u, v) => [x + wide * u, y - 0.145 * u * (1 - u) * (1 - v) - v * (high + torn[Math.round(u * nu)]!), 0.12 + 0.05 * Math.sin(u * Math.PI * 2 + 0.6) * v + (v > 0.72 ? (v - 0.72) ** 2 * 1.6 : 0) + bow * v + 0.19 * over(y - v * high)], nu, nv, 0.02, [wide, high])
}
