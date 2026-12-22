/**
 * The gate at the end of a street, and what sits on it.
 *
 * A town gate is a wall with an arch in it: an odd number of wedge stones, the keystone in the middle a
 * little bigger, each one leaning on the next until the two piers carry it all. The ring is about a fifth
 * as thick as half the arch is wide, which is what gates that still stand have.
 *
 * In front of it hang seven boards on an iron rod between two posts, 0 to 6, the same lanterns that say an answer on every house (rack.ts). What's lit holds you. What's put out
 * swings round its rod and lets you through.
 * Everything is in the lot's own metres: x along the street with 0 in the middle, y up, z towards the reader.
 */
import { holds } from './holds'
import { DoubleSide, Group, Vector3, type RawShaderMaterial } from 'three'
import type { Ledge } from '../move/body'
import { ZONES } from '../render/shaders'
import { loaf } from './fronts/tower/forms'
import { FACE } from './fronts/tower/kit'
import type { Kit, Lamp } from './kit'
import { Lanterns, type Box } from './lanterns'
import { GreatMoth } from './moth'
import { PAT } from './palette'
import { arc, type V2, type V3 } from './pen'
import { clear, prop } from './prop'
import { DEEP, OUT as HANGS, rack, rimOf } from './rack'
import type { Dress } from './street'
import { yawAt } from './strip'
import type { World } from './world'

const LIT = ZONES - 1
export const LAMPS = 7
const PITCH = 1.06, WIDE = 1.0, TALL = 0.72, TOP = 1.08, FACE_Z = HANGS + DEEP / 2
/** middle of lamp n, metres from the middle of the lot */
export const lampX = (n: number): number => (n - 3) * PITCH

const HALF = 3.98, SPRING = 1.35, RISE = 3.3, RING = 0.9, WALL = 6.1, OUT = 5.12
/** where the moth sits, and how big it is next to a wall of six metres */
const SEAT = 7.0, SIZE = 0.72, FRONT = 1.7

/** The stone part, which belongs to the street like any house and is lit along with its place. */
export function drawGate(k: Kit, d: Dress): void {
  const p = k.p, r = k.r, [wall] = d.back.walls, [trim] = d.back.trim, [accent] = d.back.accent
  const ring = arc(0, SPRING, HALF + RING - 0.05, Math.PI, 0, 30, RISE + RING - 0.05)
  p.ink(wall!, PAT.brick, d.wall2); p.slab([[-OUT, SPRING], ...ring, [OUT, SPRING], [OUT, WALL], [-OUT, WALL]], -1.2, 0, { back: true, smooth: 0.8 })
  const n = 15
  for (let i = 0; i < n; i++) {
    const key = i === 7, gap = 0.006, a = (Math.PI * i) / n + gap, b = (Math.PI * (i + 1)) / n - gap, t = RING * (key ? 1.24 : 1)
    p.ink(key ? 'mustard' : i % 2 ? trim! : accent!, PAT.flat)
    p.slab([...arc(0, SPRING, HALF + t, a, b, 3, RISE + t), ...arc(0, SPRING, HALF, b, a, 3, RISE)], -1.26, key ? 0.26 : 0.1 + r.range(0, 0.03), { back: true })
  }
  for (const s of [-1, 1]) {
    // the piers: three courses of hewn stone, no joint above another
    let y = 0
    for (const [q, h] of [[0.46, 0.5], [0.62, 0.42], [0.4, 0.43]] as const) {
      const x0 = HALF - 0.06, x1 = OUT + 0.08, m = x0 + (x1 - x0) * q
      for (const [a, b] of [[x0, m - 0.015], [m + 0.015, x1]] as const) { p.ink(d.wall, PAT.flat); const o = r.range(0, 0.035); p.box(s < 0 ? -b : a, y, -1.3, s < 0 ? -a : b, y + h - 0.015, 0.16 + o, { tx: 0.015, tz: 0.015 }) }
      y += h
    }
    p.ink('bone'); p.box(s * (HALF + OUT) / 2 - 0.74, SPRING - 0.02, -1.36, s * (HALF + OUT) / 2 + 0.74, SPRING + 0.17, 0.3); holds(k, s * (HALF + OUT) / 2 - 0.74, s * (HALF + OUT) / 2 + 0.74, SPRING + 0.17)
    k.wallLamp(s * 4.6, 3.1, 0, 0.9, 5.4, { side: s < 0 ? -1 : 1 })
  }
  p.ink('bone'); p.box(-OUT - 0.12, WALL, -1.34, OUT + 0.12, WALL + 0.18, 0.16)
  k.crown(-OUT, OUT, WALL + 0.18, -1.12, -0.12, wall!, { w: 0.66, h: 0.56, gap: 0.4, step: true })
  k.lantern(0, SPRING + RISE - 0.42, -0.55, 1.05, 6.4, { from: SPRING + RISE })
}

/** the stone that's thrown: a pebble from the beach, like the ones on the ledge beside the program (dev/small.ts) */
const PEBBLE = Array.from({ length: 18 }, (_, k): V2 => { const a = (k / 18) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); return [0.19 * Math.sign(x) * Math.abs(x) ** 0.8 + 0.012 * Math.sin(y * 4 + x), 0.125 * Math.sign(y) * Math.abs(y) ** 0.9 + 0.01 * Math.sin(x * 2.6 + 1)] })

/** drawn once and used again on every gate: the wings alone take a while to paint */
let mats: { ink: RawShaderMaterial; body: RawShaderMaterial } | null = null
let drawn: GreatMoth | null = null

export class Gate {
  readonly group = new Group()
  readonly ledges: Ledge[] = []
  /** the moth on it, or null when it's gone or there never was one */
  moth: GreatMoth | null = null
  private row: Lanterns
  private shine: Lamp[] = []
  /** the stone in the air */
  private stone: { mesh: Group; p: Vector3; v: Vector3; age: number; hit: number; then: () => void; low: number } | null = null
  private ball = new Group()
  /** seconds since it left */
  private away = -1
  private time = 0
  /** 1 folded up and asleep, 0 awake */
  fold = 1
  /** how much it shivers, and how hard it beats its wings */
  stir = 0
  beat = 0
  private wake = 0
  /** 1 as long as it's meant to be awake */
  awake = 0

  constructor(private w: World, readonly i: number, withMoth: boolean) {
    const l = w.lot(i), yaw = yawAt(l.s)
    if (!mats) { mats = { ink: w.ink.worldMaterial(), body: w.ink.worldMaterial(true) }; mats.ink.side = DoubleSide; mats.body.uniforms.uDynZone!.value = LIT }
    this.row = new Lanterns(w, w.ink.glyphs, mats.ink); this.row.group.position.set(...w.out(l, 0, 0, 0)); this.row.group.rotation.y = yaw; this.group.add(this.row.group)
    this.row.hold('gate', put => rack(put, [{ x0: lampX(0) - PITCH / 2, x1: lampX(LAMPS - 1) + PITCH / 2, y: TOP, h: TALL }], 0, () => null))
    for (let n = 0; n < LAMPS; n++) { const g: Ledge = { id: `g${i}.${n}`, x0: l.s + lampX(n) - PITCH / 2, x1: l.s + lampX(n) + PITCH / 2, y: l.y + TOP, lit: false, thick: TALL }; this.ledges.push(g); w.carry(i, g); g.lit = false }
    // three soft lights for seven lamps, so the wall behind them glows
    this.shine = [-2.2, 0, 2.2].map(x => ({ p: w.out(l, x, TOP - 0.2, 1.9), r: 0, zone: LIT, s: l.s + x })); w.places[i]?.notes.lamps.push(...this.shine); this.hang()
    prop(w, this.ball, 7, { stone: ['#b3a798 skin', { wear: 0.5, lines: 0.4, ink: 1.6 }] }, put => put('stone', 'stone', loaf(FACE, PEBBLE, -0.085, 0.085, 0.06, { steps: 5 }))); this.ball.visible = false; this.group.add(this.ball)
    if (withMoth) { this.moth = drawn ??= new GreatMoth(mats.body, w.ink.shared); this.moth.group.scale.setScalar(SIZE); this.moth.group.visible = true; for (let e = 0; e < 5; e++) this.moth.lid(e, 1, true); this.group.add(this.moth.group); this.seat() }
    w.scene.add(this.group); w.settle(); this.update(0)
  }

  // ---------------------------------------------------------------- the seven lamps
  /** Shows which of them burn. The first one that changes does so at once, the last one `spread` seconds later. */
  private hang(spread = 0): void {
    const w = WIDE, size = Math.min((TALL - 2 * rimOf(w, TALL)) * 0.99, 0.9)
    this.row.show(this.ledges.map((g, n): Box => ({ row: 0, col: n, x: lampX(n), y: TOP - TALL / 2, w, h: TALL, look: g.lit ? 'lit' : 'want', words: [{ text: String(n), x: 0, y: -size * 0.35, size }], fixed: false })), 0, spread)
    this.shine.forEach((q, k) => { q.r = 1.5 * this.ledges.filter((x, j) => x.lit && Math.abs(j - (1 + k * 2)) < 1.5).length })
    this.w.settle()
  }
  set(n: number, lit: boolean): void { const g = this.ledges[n]; if (g && g.lit !== lit) { g.lit = lit; this.hang() } }
  all(lit: boolean): void { for (const g of this.ledges) g.lit = lit; this.hang(0.5) }
  /** The lamp somebody stands on, or -1. */
  under(): number { const b = this.w.body; return b.on ? this.ledges.indexOf(b.on) : -1 }
  /** Over lamp n, for sparks and words. */
  at(n: number, up = 0): V3 { return this.w.out(this.w.lot(this.i), lampX(n), TOP + up, FACE_Z) }

  // ---------------------------------------------------------------- the moth
  private seat(): void { const l = this.w.lot(this.i); this.moth!.group.position.set(...this.w.out(l, 0, SEAT, FRONT)); this.moth!.group.rotation.set(0, yawAt(l.s), 0) }
  /** Where its head is. */
  head(): V3 { const l = this.w.lot(this.i); return this.w.out(l, 0, SEAT + 1.75 * SIZE, 1) }
  /** Where eye n is right now, in the world. */
  eye(n: number): V3 { this.group.updateMatrixWorld(true); const v = this.moth!.eyeAt(n, P); return [v.x, v.y, v.z] }
  /** It lifts off and doesn't come back. */
  leave(): void { this.away = 0 }
  get flying(): boolean { return this.away >= 0 }

  // ---------------------------------------------------------------- the thrown stone
  /** From the lamplighter's hand to an eye, on the curve a real throw has. What happens there is up to whoever threw it. */
  toss(to: V3, then: () => void): void {
    const k = this.w.kid.light, T = 0.55 + Math.hypot(to[0] - k.x, to[1] - k.y, to[2] - k.z) * 0.045, v = new Vector3((to[0] - k.x) / T, (to[1] - k.y) / T + 0.5 * G * T, (to[2] - k.z) / T)
    this.stone = { mesh: this.ball, p: k.clone(), v, age: 0, hit: T, then, low: this.w.lot(this.i).y + 0.19 }; this.ball.visible = true
  }
  /** It was no use: the stone falls down the front of the wall and rolls out. */
  drop(): void { const s = this.stone; if (s) { s.hit = 1e9; s.v.multiplyScalar(-0.16); s.v.y = 0.6 } }
  spent(): void { this.stone = null; this.ball.visible = false }

  update(dt: number): void {
    this.time += dt; this.row.step(dt)
    const m = this.moth, s = this.stone
    if (s) {
      s.age += dt; s.v.y -= G * dt; s.p.addScaledVector(s.v, dt)
      if (s.p.y < s.low) { s.p.y = s.low; s.v.y *= -0.38; s.v.x *= 0.6; s.v.z *= 0.6 }
      s.mesh.position.copy(s.p); s.mesh.rotation.z += dt * 5
      if (s.age >= s.hit) { s.hit = 1e9; s.then() }
      if (s.age > 3.4) this.spent()
    }
    if (!m) return
    this.wake += (this.awake - this.wake) * Math.min(1, dt * 2.4); m.wake.value = this.wake
    if (this.away >= 0) {
      // up and out over the roofs. Every beat pushes it, between two beats it sinks a little
      this.away += dt; const t = this.away, l = this.w.lot(this.i)
      m.group.position.set(...this.w.out(l, 0.35 * t * t, SEAT + 0.75 * t * t + 0.35 * Math.min(1, t) * Math.sin(this.time * BEAT * Math.PI * 2 - 1.2), FRONT + 0.5 * t * t)); m.group.rotation.z = -0.1 * Math.min(1, t)
      this.beat = Math.min(1, this.beat + dt * 3); if (t > 5.5) { m.group.visible = false; this.moth = null }
    }
    m.update(this.time, this.stir, this.fold, this.beat)
  }
  gone(): void {
    this.group.removeFromParent(); this.moth?.group.removeFromParent()
    this.row.dispose(); clear(this.ball)
    const all = this.w.places[this.i]?.notes.lamps; if (all) for (const q of this.shine) { const k = all.indexOf(q); if (k >= 0) all.splice(k, 1) }
    for (const g of this.ledges) g.lit = false
  }
}
/** metres a second, every second */
const G = 9.81
/** Wings this long beat about once a second: an atlas moth with a hand's width does eight, and it goes down with the root of the size. */
export const BEAT = 1.15
const P = new Vector3()
