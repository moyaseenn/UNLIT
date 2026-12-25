/**
 * The sign the code is painted on: dark planks in a rough wooden frame, one plank for every line of code. Two chains hold it, they come down from
 * the arm of a harbour crane that lies across the top of the picture. Lamps on that arm shine on it, the order is pegged to a rope between the chains,
 * and beside the order hang the values the program works with (values.ts).
 *
 * It is always parallel to the picture, so the page can lay its letters on the planks to the dot. It's built in own metres, DOTS of the page long
 * each, and scaled to where it hangs (Easel): so its wood looks the same from near and from far.
 * x to the right, y up, z towards us, 0,0,0 is the middle of the face with the letters. How such signs hang and swing: docs/research/real/sign.md.
 */
import { Group, Mesh, Vector3, type Object3D } from 'three'
import { noise } from '../audio/noise'
import type { World } from './world'
import type { Peg } from './answers'
import { cloth, cord, wood } from './fronts/tower/forms'
import { rod } from './fronts/tower/build'
import type { Shape } from './fronts/tower/shape'
import type { Rule } from './pieces'
import { rng, type Rng, type V3 } from './pen'
import { clear, prop, type Put } from './prop'
import { NightBoards } from './nights'
import { soon } from './raise'
import { geometry, ready, type Ready } from './ready'
import { bulbsOf, DOTS, hooksOf, PARTS, sizeOf, wooden, type Face, type Timber } from './signwood'
import { Values } from './values'
import { Writing, type Written } from './writing'
import { Harbor } from './harbor'
import type { Board } from './life/moth/perch'
export { DOTS, type Face } from './signwood'

/** Where the sign hangs: the middle of its face in the world, how it is turned, how many metres one dot of the page is there, and how far it is hauled up (0 it hangs, 1 it's out of the picture). */
export interface Easel { at: V3; yaw: number; m: number; up: number }
/** A sheet of paper, in dots of the page, from the face's upper left corner: its own upper left corner (down is more), how wide and how high. */
export interface Sheet { x: number; y: number; wide: number; high: number }

/** how far down the picture the lower edge of the arm is, in dots of the page */
export const ARM = 24
/** seconds for one swing on chains this long, in the world about 40 cm: 2 pi times the root of length over gravity */
const SWING = 1.27
const RULES: Record<string, Rule> = { rope: ['hemp rope', { ink: 1.2 }], sheet: ['#fff4dc cloth', { wear: 0, lines: 0.12, ink: 1.4 }], peg: ['cut planks', { ink: 1.2 }], strap: ['iron metal', { ink: 1.2 }] }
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
  /** the picture under it, where the house has one: a cut through the harbor */
  readonly harbor: Harbor | null
  private readonly bulbs: { at: V3; r: number }[]
  /** Its wood and iron are there. Until then it waits above the picture (World.rigging). */
  built = false
  private timber: Record<Timber, Object3D[]> = { crane: [], board: [], chain: [] }; private gone = false
  /** half the face, and how thick the frame is, in own metres */
  private readonly w2: number; private readonly h2: number; private readonly rim: number; private readonly arm: number
  private age = 0
  private easel: Easel = { at: [0, -999, 0], yaw: 0, m: 0.01, up: 1 }

  /** was: the sign that hangs in the picture right now, if this one takes its place. It lends its wood until the new one is there. */
  constructor(private w: World, readonly face: Face, was: Sign | null = null) {
    const { w2, h2, rim, arm } = sizeOf(face); this.w2 = w2; this.h2 = h2; this.rim = rim; this.arm = arm; this.bulbs = bulbsOf(face)
    for (const x of this.hooks) { const g = new Group(); g.position.set(x, this.arm, 0); this.chains.push(g); this.group.add(g) }
    this.carpenter(was)
    this.values = new Values(w, DOTS, face.over - ARM); this.values.group.position.y = this.arm - 0.2
    this.writing = new Writing(w, { x: c => this.edge(c), y: n => this.middle(n), letter: face.letter / DOTS, size: face.size / DOTS }); this.hung.add(this.writing.group)
    this.nights = new NightBoards(w, DOTS); const beside = new Group(); beside.position.y = this.h2; beside.add(this.nights.group); this.hung.add(beside)
    this.harbor = face.view && w.paint ? new Harbor(w, face, was?.harbor ?? null) : null; if (this.harbor) this.hung.add(this.harbor.group)
    this.group.add(this.hung, this.paper, this.values.group); this.group.traverse(o => { o.frustumCulled = false }); w.scene.add(this.group)
  }

  // ---- where things are, in the world
  /** the face as somebody sees it who sits down on it (life/moth/perch.ts) */
  readonly board: Board = { world: (x, y, z) => this.world(x, y, z), on: (x, y) => [x / DOTS, this.h2 - y / DOTS], dot: 1 / DOTS, metre: 1 }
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
    const was = this.went; this.went = e.up
    this.board.metre = e.m * DOTS; this.easel = e; this.age = e.up > 0.02 ? 0 : this.age + dt
    // it comes down on its chains, swings a little to the side, and air and iron take that away again
    const t = this.age, swing = t < 5 ? 0.05 * Math.exp(-t * 0.95) * Math.sin((t / SWING) * Math.PI * 2) : 0, away = e.up * (this.arm + this.h2 + this.rim + 0.8)
    this.group.scale.setScalar(e.m * DOTS); this.group.rotation.set(0, e.yaw, 0); this.group.position.set(e.at[0], e.at[1] + away * e.m * DOTS, e.at[2]); this.group.updateMatrixWorld(true)
    this.values.step(dt); this.nights.step(dt); this.writing.step(dt); this.harbor?.step(dt, this.w.camera.position); this.pull(dt); this.sounds(was, dt); this.hung.position.x = swing; for (const c of this.chains) c.rotation.z = swing / (this.arm - this.h2)
  }
  /** Paint this on the planks. */
  write(o: Written): void { this.writing.paint(o) }
  /** What one hears of it, in the picture in which one sees it: iron links for every bit of the way, and wood on iron when it hangs. (NaN: it was only just built, and what hangs there just hangs there.) */
  private went = NaN; private links = 0
  private sounds(was: number, dt: number): void {
    const up = this.went, far = Math.abs(up - was); if (!far || !dt || Math.min(up, was) > 1.1) return
    const arm = this.world(0, this.arm, 0); this.links += far * 9; if (this.links >= 1) { this.links %= 1; noise('link', { at: arm, force: Math.min(1, (far / dt) * 0.35) }) }
    if (was > 0.02 && up <= 0.02) { noise('set', { at: this.world(0, -this.h2, 0), force: 1, n: 0 }); noise('link', { at: arm, force: 1 }) }
  }
  /** How far something is moved on the screen, in dots, because it hangs in front of the letters' plane and not in it. x, y in dots from the middle of the face's upper edge. */
  before(x: number, y: number, z: number): { x: number; y: number } { const at = [x / DOTS, this.h2 - y / DOTS] as const, a = this.w.project(this.world(...at, 0)), b = this.w.project(this.world(...at, z)); return { x: b.x - a.x, y: b.y - a.y } }
  /** Where the corners of the face are on the screen right now: upper left, upper right, lower right, lower left. The letters of the page belong exactly there. */
  get corners(): { x: number; y: number }[] { return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => this.w.project(this.world(x! * this.w2, y! * this.h2, 0))) }

  private piece(into: Group, seed: number, draw: (put: Put) => void): void { prop(this.w, into, seed, RULES, draw) }
  /** Its wood and iron are drawn beside the game (signwood.ts). Where nobody helps, or a script has stopped the clock, it's done here and at once. */
  private carpenter(was: Sign | null): void {
    const { face } = this, drawn = PARTS.map(part => soon({ thing: part, face }))
    if (drawn.includes(undefined)) { for (const part of PARTS) this.nail(part, ready(wooden(part, face))); this.built = true; return }
    if (was?.built) { for (const part of PARTS) for (const o of was.timber[part].splice(0)) { this.timber[part].push(o); this.into(part)[part === 'chain' ? (this.timber.chain.length - 1) % 2 : 0]!.add(o) } this.built = true }
    void Promise.all(drawn).then(async all => {
      await this.harbor?.drawn; if (this.gone) return // it doesn't come down before the picture under it is there too
      PARTS.forEach((part, i) => this.nail(part, all[i] ?? ready(wooden(part, face)))); this.built = true
    })
  }
  private into(part: Timber): Group[] { return part === 'crane' ? [this.group] : part === 'board' ? [this.hung] : this.chains }
  /** Hang this up, instead of what was there. */
  private nail(part: Timber, r: Ready): void {
    for (const o of this.timber[part].splice(0)) { o.removeFromParent(); if (o instanceof Mesh) o.geometry.dispose() }
    for (const [n, mat, order] of [[r.paint, this.w.paint!.solid, 0], [r.marks, this.w.paint!.marks, 3]] as const) {
      if (!n) continue; const g = geometry(n)
      for (const into of this.into(part)) { const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; this.timber[part].push(m); into.add(m) }
    }
  }
  /** Where along the board the two chains are. */
  private get hooks(): number[] { return hooksOf(this.face) }

  // ---- the order: a sheet of thick paper, two wooden pegs, and a rope between the chains. Its weight pulls the rope down where the pegs are.
  // It's let down on that rope from behind the arm, and pulled up there again
  private up = 1; private wants = 1; private deep = 0; private mid: V3 = [0, 0, 0]
  /** How far the order is above its place, in dots of the page. */
  get lifted(): number { return this.paper.position.y * DOTS }
  /** Nothing of it can be seen. */
  get rolled(): boolean { return this.up >= 1 }
  /** Let this order down, or pull up the one that hangs there. */
  order(o: Sheet | null): void {
    this.wants = o ? 0 : 1; if (!o) { this.values.hold(this.up < 1 ? 0.36 : 0); return }
    clear(this.paper); if (this.age < 0.05) this.up = 0; else this.values.hold(0.42) // (the sign itself is still coming down, and brings it along)
    const x = -this.w2 + o.x / DOTS, y = this.h2 - o.y / DOTS, wide = o.wide / DOTS, high = o.high / DOTS, r = rng(Math.round(o.wide + o.high * 7)), [a, b] = this.hooks as [number, number]
    this.deep = this.arm - y + high; this.mid = [x + wide / 2, y, 0]
    this.piece(this.paper, 91, put => {
      const at = [0.13, 0.87].map((u): V3 => [x + wide * u, y + 0.015, 0.1])
      // each end is tied to the next chain on its side, or to a ring under the arm where none hangs there
      const [from, to] = ([[x, -1], [x + wide, 1]] as const).map(([edge, way]): V3 => {
        const far = [a, b].map(hook => (hook - edge) * way).filter(d => d > 0.25); if (far.length) return [edge + way * Math.min(...far), y + 0.32, 0.02]
        const end: V3 = [edge, this.arm - 0.3, 0.06]; put('ring' + way, 'strap', rod(Array.from({ length: 9 }, (_, k): V3 => { const q = (k / 8) * Math.PI * 2; return [end[0] + Math.cos(q) * 0.06, end[1] + 0.05 + Math.sin(q) * 0.07, end[2]] }), 0.02, 5)); return end
      }) as [V3, V3]
      put('rope', 'rope', cord([...hangs(from, at[0]!, 0.05, 6), ...hangs(at[0]!, at[1]!, 0.045, 7).slice(1), ...hangs(at[1]!, to, 0.05, 6).slice(1)], 0.034, { lump: 0.08, seed: 'line' }))
      put('sheet', 'sheet', paper(x, y, wide, high, r, this.h2 + this.rim + 0.06))
      at.forEach((q, k) => this.clip(put, q, k, r.range(-0.1, 0.1)))
    })
    this.paper.traverse(o => { o.frustumCulled = false }); this.pull(0)
  }
  /** It's let down fast and slows down before it stops, a hand's work: about half a second. */
  private pull(dt: number): void {
    const was = this.up
    this.up = this.wants > this.up ? Math.min(1, this.up + dt / 0.42) : Math.max(0, this.up - dt / 0.6)
    const u = this.up, far = u * u * (3 - 2 * u); this.paper.position.y = this.deep * far; this.paper.visible = this.deep * (1 - far) > 0.1 // (before that only its lower edge would stick out of the beam)
    if (u === was || !dt || this.age < 0.05) return // (up there it never stands quite still)
    // paper on its way, and then the two pegs and the rope that take its weight
    const at = this.world(...this.mid); if (was >= 1 && !this.wants) noise('page', { at }); if (was <= 0 && this.wants) noise('page', { at, gain: 0.7 }); if (u <= 0) { noise('peg', { at }); noise('creak', { at, size: 0.1, force: 0.35 }) }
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
  dispose(): void { this.gone = true; this.values.dispose(); this.nights.dispose(); this.writing.dispose(); this.harbor?.dispose(); clear(this.group); this.group.removeFromParent() }
}

/** A rope from a to b that sags by so much in its middle. */
const hangs = (a: V3, b: V3, sag: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] })
/** A sheet pegged at two spots: between them its edge follows the rope, below it rolls a little towards us, and its foot was torn off a roll. beam: how high the sign's frame reaches. A long order lies over it, and the wood doesn't come through the paper */
function paper(x: number, y: number, wide: number, high: number, r: Rng, beam: number): Shape {
  const over = (at: number): number => { const t = Math.max(0, Math.min(1, (beam + 0.16 - at) / 0.2)); return t * t * (3 - 2 * t) }
  const nu = 18, nv = 9, torn = Array.from({ length: nu + 1 }, (_, i) => (i % nu ? r.range(-0.035, 0.035) : 0)), bow = r.range(-0.03, 0.03)
  return cloth((u, v) => [x + wide * u, y - 0.145 * u * (1 - u) * (1 - v) - v * (high + torn[Math.round(u * nu)]!), 0.12 + 0.05 * Math.sin(u * Math.PI * 2 + 0.6) * v + (v > 0.72 ? (v - 0.72) ** 2 * 1.6 : 0) + bow * v + 0.19 * over(y - v * high)], nu, nv, 0.02, [wide, high])
}
