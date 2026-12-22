/**
 * The gate at the end of a street, and what sits on it.
 *
 * A town gate is a wall with an arch in it: an odd number of wedge stones, the keystone in the middle a
 * little bigger, each one leaning on the next until the two piers carry it all. The ring is about a fifth
 * as thick as half the arch is wide, which is what gates that still stand have.
 *
 * In front of it stand seven lamps on posts, 0 to 6. What's lit holds you, what's dark lets you through.
 * Everything is in the lot's own metres: x along the street with 0 in the middle, y up, z towards the reader.
 */
import { holds } from './holds'
import { Group, Mesh, Vector3, type RawShaderMaterial } from 'three'
import type { Ledge } from '../move/body'
import { ZONES } from '../render/shaders'
import { Kit, Notes, type Lamp } from './kit'
import { write } from './letters'
import { GreatMoth } from './moth'
import { PAT } from './palette'
import { arc, Pen, Sink, type V2, type V3 } from './pen'
import type { Dress } from './street'
import { yawAt } from './strip'
import type { World } from './world'

const LIT = ZONES - 1
export const LAMPS = 7
const PITCH = 1.06, WIDE = 0.94, TALL = 0.66, TOP = 1.08, Z0 = 0.5, Z1 = 1.2
/** middle of lamp n, metres from the middle of the lot */
export const lampX = (n: number): number => (n - 3) * PITCH

const HALF = 3.98, SPRING = 1.35, RISE = 3.3, RING = 0.9, WALL = 6.1, OUT = 5.12
/** how high the moth's middle is: its front feet hold on to the top of the wall, its belly hangs in front of the keystone */
const SEAT = 6.4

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
  for (let i = 0; i < LAMPS; i++) { p.ink('iron'); p.group(() => { p.move(lampX(i), 0, 0.88); p.lathe([[0.24, 0], [0.22, 0.05], [0.06, 0.11], [0.05, TOP - TALL - 0.1], [0.2, TOP - TALL]], 10) }) }
}

const round = (x0: number, y0: number, x1: number, y1: number, r: number): V2[] => [
  ...arc(x1 - r, y1 - r, r, 0, Math.PI / 2, 3), ...arc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, 3),
  ...arc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, 3), ...arc(x1 - r, y0 + r, r, Math.PI * 1.5, Math.PI * 2, 3)]

let mats: { own: RawShaderMaterial } | null = null
/** every moth is made once, and used again when you come back to its gate */
const made = new Map<string, GreatMoth>()

export class Gate {
  readonly group = new Group()
  readonly ledges: Ledge[] = []
  /** the moth on it, or null when it's gone or there never was one */
  moth: GreatMoth | null = null
  private bright: Mesh[] = []
  private dull: Mesh[] = []
  private shine: Lamp[] = []
  /** the stone in the air */
  private stone: { mesh: Mesh; p: Vector3; v: Vector3; age: number; hit: number; then: () => void; low: number } | null = null
  private ball: Mesh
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
    mats ??= { own: w.ink.worldMaterial(true) }
    mats.own.uniforms.uDynZone!.value = LIT
    for (let n = 0; n < LAMPS; n++) for (const lit of [true, false]) {
      const s = new Sink(), p = new Pen(s); p.free(0, 0, 0); p.flag = 4; this.lamp(new Kit(p, new Notes(), 5), String(n), lit)
      const m = new Mesh(s.build(), mats.own); m.frustumCulled = false; m.position.set(...w.out(l, lampX(n), 0, 0)); m.rotation.y = yaw; m.visible = !lit
      this.group.add(m); (lit ? this.bright : this.dull)[n] = m
      if (lit) { const g: Ledge = { id: `g${i}.${n}`, x0: l.s + lampX(n) - PITCH / 2, x1: l.s + lampX(n) + PITCH / 2, y: l.y + TOP, lit: false }; this.ledges.push(g); w.carry(i, g); g.lit = false }
    }
    // three soft lights for seven lamps, so the wall behind them glows
    this.shine = [-2.2, 0, 2.2].map(x => ({ p: w.out(l, x, TOP - 0.2, 1.9), r: 0, zone: LIT, s: l.s + x })); w.places[i]?.notes.lamps.push(...this.shine)
    const s = new Sink(), p = new Pen(s); p.free(0, 0, 0); p.flag = 4; p.ink('paper', PAT.flat); p.ball(0, 0, 0, 0.19, { seg: 12, rings: 8 }); p.ink('iron'); for (const y of [-0.17, 0.17]) p.group(() => { p.move(0, y, 0); p.lathe([[0.09, -0.03], [0.09, 0.03]], 8) })
    this.ball = new Mesh(s.build(), mats.own); this.ball.frustumCulled = false; this.ball.visible = false; this.group.add(this.ball)
    if (withMoth) { const id = w.island.lots[i]!.id; let m = made.get(id); if (!m) made.set(id, m = new GreatMoth(w.ink, id)); this.moth = m; m.flying = false; m.group.scale.setScalar(1); m.group.visible = true; for (let e = 0; e < 5; e++) m.lid(e, 1, true); this.group.add(m.group); this.seat() }
    w.scene.add(this.group); w.settle(); this.update(0)
  }
  private lamp(k: Kit, label: string, lit: boolean): void {
    const p = k.p, x0 = -WIDE / 2, x1 = WIDE / 2, y0 = TOP - TALL, y1 = TOP, r = 0.12, ring = round(x0, y0, x1, y1, r), size = TALL * 0.92, base = y0 + (TALL - size * 0.7) / 2, g = this.w.ink.glyphs
    if (lit) {
      p.ink('paper', PAT.flat); const id = p.id; p.slab(ring, Z0, Z1, { smooth: 0.5 })
      p.ink('paperTop', PAT.flat); p.quad([x0 + r * 0.7, y1 + 0.004, Z1], [x1 - r * 0.7, y1 + 0.004, Z1], [x1 - r * 0.7, y1 + 0.004, Z0], [x0 + r * 0.7, y1 + 0.004, Z0])
      p.ink('paperInk'); p.id = id; write(p, g, label, 0, base, Z1 + 0.012, size)
      return
    }
    p.ink('ghostPane', PAT.flat); p.id = 246; p.poly(ring, Z1 - 0.1)
    const path = ring.map(([x, y]) => [x, y, Z1] as V3); path.push(path[0]!)
    k.dash = (q: V3[], w = 0.045) => {
      const L: V3[] = [], R: V3[] = []
      q.forEach((c, i) => { const a = q[Math.max(0, i - 1)]!, b = q[Math.min(q.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, h = w / 2 / m; L.push([c[0] - dy * h, c[1] + dx * h, c[2]]); R.push([c[0] + dy * h, c[1] - dx * h, c[2]]) })
      p.ink('ghost', PAT.flat); p.id = 248; for (let i = 1; i < q.length; i++) p.quad(R[i - 1]!, R[i]!, L[i]!, L[i - 1]!)
    }
    k.dashes(path, 0.2, 0.13, 0.045)
    p.ink('ghost'); p.id = 247; write(p, g, label, 0, base, Z1 - 0.02, size, { outline: true })
  }

  // ---------------------------------------------------------------- the seven lamps
  set(n: number, lit: boolean): void {
    const g = this.ledges[n]; if (!g) return
    g.lit = lit; this.bright[n]!.visible = lit; this.dull[n]!.visible = !lit
    this.shine.forEach((q, k) => { q.r = 1.5 * this.ledges.filter((x, j) => x.lit && Math.abs(j - (1 + k * 2)) < 1.5).length })
    this.w.settle()
  }
  all(lit: boolean): void { for (let n = 0; n < LAMPS; n++) this.set(n, lit) }
  /** The lamp somebody stands on, or -1. */
  under(): number { const b = this.w.body; return b.on ? this.ledges.indexOf(b.on) : -1 }
  /** Over lamp n, for sparks and words. */
  at(n: number, up = 0): V3 { return this.w.out(this.w.lot(this.i), lampX(n), TOP + up, Z1) }

  // ---------------------------------------------------------------- the moth
  private seat(): void { const l = this.w.lot(this.i); this.moth!.group.position.set(...this.w.out(l, 0, SEAT, this.front())); this.moth!.group.rotation.set(0, yawAt(l.s), 0) }
  /** its feet are on the wall, so its middle is as far in front of it as its legs are long */
  private front(): number { return 0.12 + 0.082 * this.moth!.span }
  /** Where its head is. */
  head(): V3 { const l = this.w.lot(this.i); return this.w.out(l, 0, SEAT + 0.17 * (this.moth?.span ?? 10), 1) }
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
    this.time += dt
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
      m.group.position.set(...this.w.out(l, 0.35 * t * t, SEAT + 0.75 * t * t + 0.35 * Math.min(1, t) * Math.sin(this.time * BEAT * Math.PI * 2 - 1.2), this.front() + 0.5 * t * t)); m.group.rotation.z = -0.1 * Math.min(1, t)
      this.beat = Math.min(1, this.beat + dt * 3); if (t > 5.5) { m.group.visible = false; this.moth = null }
    }
    m.see.copy(this.w.kid.light); m.update(this.time, this.stir, this.fold, this.beat)
  }
  gone(): void {
    this.group.removeFromParent(); this.moth?.group.removeFromParent()
    for (const q of [...this.bright, ...this.dull, this.ball]) q.geometry.dispose()
    const all = this.w.places[this.i]?.notes.lamps; if (all) for (const q of this.shine) { const k = all.indexOf(q); if (k >= 0) all.splice(k, 1) }
    for (const g of this.ledges) g.lit = false
  }
}
/** metres a second, every second */
const G = 9.81
/** Wings this long beat about once a second: an atlas moth with a hand's width does eight, and it goes down with the root of the size. */
export const BEAT = 1.15
const P = new Vector3()
