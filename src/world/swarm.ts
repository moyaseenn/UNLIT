/**
 * The night they come for the light. Two arms of moths (life/moth) out of the moon: first one, then ten, then all of them. They fly along the way the opening gives them,
 * dive at every lamp that is still lit, crowd on it until it goes out, and hurry on to the next. When everything is dark they turn in a funnel over the lift and climb back into the moon.
 * Every moth steers for itself, the way bodies in the air do (docs/research/real/moth.md): it can only push so hard, it leans into every turn, and nobody comes too close to us or between us and her.
 * `Theft` is the letters of the signs, which go with them.
 */
import { CatmullRomCurve3, Group, Mesh, Vector3 } from 'three'
import { noise } from '../audio/noise'
import type { Ink } from '../render/ink'
import { Flock, type Moth } from './life/moth/flock'
import { behind, facing, type Clear, type P3 } from './life/moth/fly'
import { beats, NIGHT } from './life/moth/kinds'
import { mothMaterial } from './life/moth/look'
import { sheetOf } from './life/paper'
import { rng } from './pen'

const STEPS = 72, UP = new Vector3(0, 1, 0)
/** One arm of the swarm: the way it takes, and how far it is. */
export class Swarm {
  /** seconds since they set out. Below zero nobody is flying. */
  age = -1; seconds = 1; private way: Vector3[] = []
  /** from where we watch them come */
  from: { eye: Vector3; look: Vector3 } | null = null
  /** They come along these points, the first one far away, the last one past whoever is watching. from: with it the first ones fly straight at us */
  fly(through: Vector3[], seconds: number, from: Swarm['from'] = null): void { this.from = from; this.way = new CatmullRomCurve3(through).getPoints(STEPS); this.seconds = seconds; this.age = 0 }
  /** Where the middle of the arm is at a moment, 0 to 1. */
  at(u: number, out: Vector3): Vector3 { const k = Math.max(0, Math.min(STEPS - 0.001, u * STEPS)), i = Math.floor(k); return out.lerpVectors(this.way[i]!, this.way[i + 1]!, k - i) }
}

/** What they see. Everything in the world's metres */
export interface Night {
  eye: Vector3; right: Vector3; up: Vector3; back: Vector3; dots: number
  /** her head, level out of the houses towards us, where the moon stands, and whether we look at her from close by */
  her: P3; out: P3; moon: Vector3; close: boolean
  /** a place on the front of the houses here */
  wall: P3
  /** every lamp and lit window around. Asked once, when they set out */
  lamps: () => Lamp[]
}
export interface Lamp { p: readonly number[]; lit: () => number }
type Task = 'wait' | 'scout' | 'way' | 'lamp' | 'funnel' | 'home' | 'gone'
interface Wild extends Moth { arm: number; late: number; round: number; wide: number; vx: number; vy: number; vz: number; ax: number; ay: number; az: number; n: number[]; b: number[]; task: Task; lamp: Lamp | null; t: number; spin: number; scout: number; px: number; py: number; pz: number; span: number; full: number; jx: number; jy: number; jz: number; next: number }
/** the first ones: where they come from and where they pass us, metres to the side and up in the picture */
const FIRST = [[-9, 6, 6.4, 3], [22, 8, 8.4, 1.6], [12, -3, 5.4, -2.6], [30, 13, 7.2, 4.6], [-4, 12, 4.4, 5.4], [18, 1, 10, -1]]
const EACH = 230, SCOUTS = 6, FAR = 34 // moths in one arm, how many of them come past us first, how many dots wide one has to be to get its fur
/** So far away from the moon each of them begins to get lost in its light, and here it's gone, in metres. Nobody waits for the others and nobody stops there */
const LOST = 95, HOME = 14
const soft = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const away = (m: P3, from: P3): number => Math.hypot(m.x - from.x, m.y - from.y, m.z - from.z)
const G = new Vector3(), VG = new Vector3(), A = new Vector3(), B = new Vector3(), T = new Vector3(), S = new Vector3()

export class Raid {
  readonly mesh = new Group(); readonly arms = [new Swarm(), new Swarm()]
  private near: Flock; private far: Flock; private all: Wild[] = []; private r = rng(77); private crowd = new Map<Lamp, number>(); private lamps: Lamp[] = []; private fell = -1; private quiet = 0; private behind = new Vector3()
  /** what nobody flies in front of right now (game/feel.ts) */
  clear: Clear[] = []
  constructor(ink: Ink) { const mat = mothMaterial(ink, sheetOf('moth', [120, 112, 140]), { uBehind: { value: this.behind } }); this.near = new Flock(mat, 90); this.far = new Flock(mat, 2 * EACH, 'far'); this.mesh.add(this.near.mesh, this.far.mesh); this.mesh.visible = false }
  /** they are here, and not all on their way home yet */
  get flying(): boolean { return this.all.some(m => m.task !== 'home' && m.task !== 'gone') }

  private gather(k: number): void {
    const r = this.r, fists = Array.from({ length: 9 }, (_, i) => ({ late: 0.12 + 0.86 * ((i + r()) / 9), round: r() * 6.28, wide: 0.25 + 0.6 * r() })) // they come in fists, not evenly like rain
    this.all = this.all.filter(m => m.arm !== k)
    for (let i = 0; i < EACH; i++) {
      const f = fists[Math.floor(r() * 9)]!, alone = r() < 0.3, scout = i < SCOUTS ? i + 1 : 0, span = scout ? 1.5 + 0.5 * r() : 0.85 + 2 * r() ** 2.2
      this.all.push({ x: 0, y: -900, z: 0, size: 0, span, turn: [0, 0, 0, 1], beat: r(), open: 1, middle: 0.12, folded: 0, kind: NIGHT[Math.floor(r() * NIGHT.length)]!, seed: r(), sits: 0, awake: 1, arm: k, late: scout ? (scout === 1 ? (k ? 0.24 : 0.03) : 0.2 + 0.03 * scout + 0.02 * r()) : alone ? 0.05 + 0.95 * r() : Math.max(0.05, f.late + 0.05 * (r() + r() - 1)), round: alone ? r() * 6.28 : f.round + 1.5 * (r() - 0.5), wide: alone ? Math.sqrt(r()) : Math.min(1, f.wide + 0.35 * (r() - 0.5)), vx: 0, vy: 0, vz: 0, ax: 0, ay: 0, az: 0, n: [1, 0, 0], b: [0, 1, 0], task: 'wait', lamp: null, t: 0, spin: 2.6 + 2.4 * r(), scout, px: 0, py: 0, pz: 0, full: 0, jx: 0, jy: 0, jz: 0, next: r() * 0.4 })
    }
  }

  update(dt: number, w: Night): void {
    for (const [k, a] of this.arms.entries()) { if (a.age === 0) { this.gather(k); this.lamps = w.lamps(); this.crowd.clear() } if (a.age >= 0) { a.age += dt; if (a.age > a.seconds * 1.4 && !this.all.some(m => m.arm === k)) a.age = -1 } }
    this.all = this.all.filter(m => m.task !== 'gone')
    if (!this.all.length) { this.mesh.visible = false; this.fell = -1; return }
    this.mesh.visible = true; this.quiet -= dt; if (w.close && this.fell < 0) this.fell = 0; else if (this.fell >= 0) this.fell += dt
    const n = Math.max(1, Math.ceil(Math.min(dt, 0.1) * 60)), h = Math.min(dt, 0.1) / n; for (let i = 0; i < n; i++) for (const m of this.all) this.step(m, h, w)
    const near: Wild[] = [], far: Wild[] = []; this.behind.copy(w.moon).sub(w.eye).normalize()
    for (const m of this.all) {
      if (m.task === 'wait' || m.task === 'gone') continue
      const dx = m.x - w.eye.x, dy = m.y - w.eye.y, dz = m.z - w.eye.z, d = Math.hypot(dx, dy, dz), ahead = -(dx * w.back.x + dy * w.back.y + dz * w.back.z); if (ahead < -2) continue
      m.size = m.span * (m.scout ? soft(1.6, 2.4, d) : soft(3.6, 5.2, d)) * (m.task === 'home' ? soft(HOME, LOST, away(m, w.moon)) : 1); m.deep = m.task === 'scout' ? 0 : behind(m, { clear: this.clear, out: w.out, wall: w.wall }, m.size / 2); (m.size * w.dots / Math.max(ahead, 0.5) > FAR ? near : far).push(m)
    }
    this.near.show(near.slice(0, 90)); this.far.show(far)
  }

  private step(m: Wild, h: number, w: Night): void {
    const a = this.arms[m.arm]!; if (a.age < 0) return
    const Tm = a.seconds, late = m.late * Tm * 0.7, u = (a.age - late) / Tm
    if (m.task === 'wait') {
      if (u <= 0) return
      if (this.fell > 0.2) { m.task = 'gone'; return } // too late to come
      if (m.scout && !a.from) { m.task = 'gone'; return }
      m.task = m.scout ? 'scout' : 'way'
      if (m.scout) { // they come straight at us, over the roofs, and past us on both sides. All of it seen from the picture we get to see
        const side = m.arm ? -1 : 1, i = m.scout - 1, one = i === 0 && !m.arm, eye = a.from!.eye; T.copy(a.from!.look).sub(eye).normalize(); S.crossVectors(T, UP).normalize(); B.crossVectors(S, T); if (one) { m.kind = NIGHT[0]!; m.span = 2 }
        const [x0, y0, x1, y1] = one ? [3, 4.4, 4.9, 0.3] : FIRST[i]!; A.copy(eye).addScaledVector(T, one ? 54 : 60 + 5 * i).addScaledVector(S, side * x0!).addScaledVector(B, y0!); m.x = A.x; m.y = A.y; m.z = A.z
        A.copy(eye).addScaledVector(T, -4).addScaledVector(S, side * x1!).addScaledVector(B, y1!); m.px = A.x; m.py = A.y; m.pz = A.z; m.vx = -14 * T.x; m.vy = -14 * T.y; m.vz = -14 * T.z
      }
      else { this.place(m, a, 0.002, G, VG); m.x = G.x; m.y = G.y; m.z = G.z; m.vx = VG.x; m.vy = VG.y; m.vz = VG.z }
    }
    m.t += h; m.awake += (1 + m.full - m.awake) * Math.min(1, h * 7)
    let stiff = 2.6, most = 40, push = 60
    if (this.fell >= 0 && m.task !== 'home' && m.task !== 'scout') { if (m.task !== 'funnel') { m.task = 'funnel'; m.t = 0; m.lamp = null } }
    if (m.task === 'scout') { // fast over the roofs, slowly enough past us to look it in the eye
      G.set(m.px, m.py, m.pz); const d = Math.hypot(m.px - m.x, m.py - m.y, m.pz - m.z); VG.set(0, 0, 0); stiff = 9; most = 9 + 13 * soft(12, 44, d); push = 46; if (d < 1.6) { m.task = 'gone'; m.y = -900 }
    }
    if (m.task === 'gone') return
    if (m.task === 'way') {
      this.place(m, a, Math.min(u, 1), G, VG); const sp = VG.length(); most = sp * 1.35 + 14; push = 34 + sp * 2.2
      if (u >= 1) { m.task = 'home'; m.t = 0 }
      else if (u > 0.2 && u < 0.76 && (m.next -= h) < 0) { // the nearest lamp ahead that still burns and isn't covered yet
        m.next = 0.15 + 0.3 * this.r(); let best: Lamp | null = null, near = 17; const fx = m.x + m.vx * 0.35, fy = m.y + m.vy * 0.35, fz = m.z + m.vz * 0.35
        if (this.r() < 0.75) for (const l of this.lamps) { const d = Math.hypot(l.p[0]! - fx, l.p[1]! - fy, l.p[2]! - fz); if (d < near && (this.crowd.get(l) ?? 0) < 6 && Math.hypot(l.p[0]! - w.her.x, l.p[2]! - w.her.z) > 3.6 && l.lit() > 0.5) { near = d; best = l } }
        if (best) { m.task = 'lamp'; m.lamp = best; m.t = 0; this.crowd.set(best, (this.crowd.get(best) ?? 0) + 1) }
      }
    }
    if (m.task === 'lamp') {
      const l = m.lamp!, q = m.round + m.spin * m.t, r = (0.45 + 0.35 * m.wide) * (0.6 + m.span * 0.4); G.set(l.p[0]! + Math.cos(q) * r, l.p[1]! + 0.25 * Math.sin(q * 1.7 + m.round), l.p[2]! + Math.sin(q) * r); VG.set(0, 0, 0); stiff = 5; most = 30; push = 130
      if (l.lit() < 0.3) m.full = 1
      if (l.lit() < 0.3 || m.t > 2.4) { this.crowd.set(l, (this.crowd.get(l) ?? 1) - 1); m.late += m.t / (Tm * 0.7); m.lamp = null; m.task = 'way'; m.next = 0.25 * this.r(); m.vy += 4; m.t = 9 } // gone out: up, with a start, and on
    }
    if (m.task === 'funnel') { // round and up behind the lift, leaning into the turn
      const q = m.round + 1.3 * this.fell, R = 3.4 + 3.2 * m.wide, cx = w.her.x + w.out.x * 0.4 - w.right.x * 1.6, cz = w.her.z + w.out.z * 0.4 - w.right.z * 1.6, y = w.her.y + 3.4 + 6 * ((m.seed * 7) % 1) + 0.9 * this.fell
      G.set(cx + Math.cos(q) * R, y, cz + Math.sin(q) * R); VG.set(-Math.sin(q) * R * 1.3, 0.9, Math.cos(q) * R * 1.3); stiff = 1.5; most = 16; push = 46
      if (m.t > 1 + 3.2 * ((m.seed * 13) % 1)) { m.task = 'home'; m.t = 0 }
    }
    if (m.task === 'home') { G.copy(w.moon); VG.set(0, 0, 0); stiff = 1; most = 13 + 9 * m.t; push = 30 + 10 * m.t; if (away(m, w.moon) < HOME) { m.task = 'gone'; return } }

    // where it wants to go, as fast as it may, and no harder than it can push
    A.set(G.x - m.x, G.y - m.y, G.z - m.z).multiplyScalar(stiff).add(VG); if (A.length() > most) A.setLength(most)
    if ((m.jx -= h) < 0) { m.jx = 0.18 + 0.4 * this.r(); m.jy = (this.r() - 0.5) * 2; m.jz = (this.r() - 0.5) * 2 } // moths never fly smoothly
    T.set(m.vx, m.vy, m.vz); const speed = T.length() || 1e-3; S.crossVectors(T, UP).multiplyScalar(1 / speed); A.sub(T).multiplyScalar(4.5).addScaledVector(S, m.jy * (7 + speed * 0.35)); A.y += m.jz * (6 + speed * 0.25)
    // never too close to us, and never between us and her
    B.set(m.x - w.eye.x, m.y - w.eye.y, m.z - w.eye.z); const d = B.length() || 1; if (d < 11 && m.task !== 'scout') A.addScaledVector(B, (52 * (1 - d / 11)) / d)
    if (w.close) { const hx = w.her.x - w.eye.x, hy = w.her.y - w.eye.y, hz = w.her.z - w.eye.z, L = Math.hypot(hx, hy, hz) || 1, on = Math.max(0, Math.min(1.12, (B.x * hx + B.y * hy + B.z * hz) / (L * L))), px = B.x - hx * on, py = B.y - hy * on, pz = B.z - hz * on, r = Math.hypot(px, py, pz) || 1e-3, free = 3.6; if (r < free) { push = 120; const f = (150 * (1 - r / free)) / r; A.x += px * f; A.y += Math.abs(py) * f + 12; A.z += pz * f } }
    // and no other face and no word disappears behind them: the way from our eye to each of them stays free
    if (m.task !== 'scout') for (const q of this.clear) {
      const hx = q.x - w.eye.x, hy = q.y - w.eye.y, hz = q.z - w.eye.z, on = (B.x * hx + B.y * hy + B.z * hz) / (hx * hx + hy * hy + hz * hz); if (q.glass || on < 0.05 || on > 1.08) continue
      const px = B.x - hx * on, py = B.y - hy * on, pz = B.z - hz * on, along = px * w.out.z - pz * w.out.x, half = (q.half ?? 0) * on, side = along - Math.max(-half, Math.min(half, along)), r = Math.hypot(side, py) || 1e-3, free = q.r * on + m.span * 0.55 + 0.2
      if (r < free) { push = 120; const f = (110 * (1 - r / free)) / r; A.x += w.out.z * side * f; A.y += py * f; A.z -= w.out.x * side * f }
    }
    if (A.length() > push) A.setLength(push)
    m.vx += A.x * h; m.vy += A.y * h; m.vz += A.z * h; m.x += m.vx * h; m.y += m.vy * h; m.z += m.vz * h
    const k = Math.min(1, h * 9); m.ax += (A.x - m.ax) * k; m.ay += (A.y - m.ay) * k; m.az += (A.z - m.az) * k
    // the wings carry it: its back points where the push goes, its nose where it flies
    const lean = Math.min(1, 15 / Math.max(1, Math.hypot(m.ax, m.az))); B.set(m.ax * lean, 9.81 + Math.max(-6, m.ay * 0.35), m.az * lean).normalize(); T.set(m.vx, m.vy * 0.7, m.vz); if (T.lengthSq() < 0.5) T.set(m.n[0]!, m.n[1]!, m.n[2]!); T.normalize()
    const turn = Math.min(1, h * 10); for (let i = 0; i < 3; i++) { m.n[i]! += (T.getComponent(i) - m.n[i]!) * turn; m.b[i]! += (B.getComponent(i) - m.b[i]!) * turn }
    T.set(m.n[0]!, m.n[1]!, m.n[2]!).normalize(); B.set(m.b[0]!, m.b[1]!, m.b[2]!); B.addScaledVector(T, -B.dot(T)); if (B.lengthSq() < 1e-4) B.copy(UP).addScaledVector(T, -T.y); B.normalize(); m.turn = facing([T.x, T.y, T.z], [B.x, B.y, B.z], 0.2)
    const work = Math.max(0.35, Math.min(1.7, Math.hypot(m.ax, m.ay + 9.81, m.az) / 14)), glide = m.span > 1.3 && work < 0.75 ? soft(0.75, 0.5, work) : 0 // the big ones glide whenever they can
    const was = m.beat; m.beat = (m.beat + beats(m.span) * (0.8 + 0.3 * work) * (1 - 0.6 * glide) * h) % 1; if (m.beat < was && d < 13 && this.quiet <= 0) { this.quiet = 0.045; noise('flap', { at: m, size: Math.min(1, m.span * 0.42), force: 0.95 - 0.4 * glide }) } // a wing we can hear comes down
    m.open += ((0.78 + 0.28 * work) * (1 - 0.8 * glide) - m.open) * Math.min(1, h * 6); m.middle = 0.12 + 0.16 * glide
  }

  /** its place in the arm at a moment: the arm turns round itself like a rope and is narrow far out, wide over the roofs */
  private place(m: Wild, a: Swarm, u: number, at: Vector3, speed: Vector3): void {
    const wide = 3.5 + 11 * Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.62), q = m.round + 0.55 * a.age + 5 * u; a.at(u, at); a.at(Math.min(1, u + 0.02), T); speed.copy(T).sub(a.at(Math.max(0, u - 0.02), S)).multiplyScalar(1 / (0.04 * a.seconds))
    S.crossVectors(speed, UP).normalize(); at.addScaledVector(S, Math.cos(q) * m.wide * wide).addScaledVector(UP, Math.sin(q) * m.wide * wide * 0.55)
  }
}

/** One sign losing its letters, and getting them back. Works on any mesh made of letter quads. */
export class Theft {
  private home: Float32Array
  private list: { at: number; mid: Vector3; spin: number; drift: Vector3 }[] = []
  private age = 0
  /** 1 while they fly away, -1 while they come home, 0 at rest */
  private way: 1 | -1 | 0 = 0
  /** they're somewhere with the moths, and nobody has called them home yet */
  away = false

  constructor(private mesh: Mesh, seed = 3) {
    this.home = (mesh.geometry.getAttribute('position').array as Float32Array).slice()
    const r = rng(seed), n = this.home.length / 12
    for (let i = 0; i < n; i++) {
      const mid = new Vector3(); for (let k = 0; k < 4; k++) mid.add(new Vector3(...(this.home.slice((i * 4 + k) * 3, (i * 4 + k) * 3 + 3) as unknown as [number, number, number])))
      this.list.push({ at: (i / Math.max(1, n)) * 0.9 + r() * 0.3, mid: mid.multiplyScalar(0.25), spin: (r() - 0.5) * 7, drift: new Vector3(r() - 0.5, r() * 0.6 + 0.3, r() - 0.5) })
    }
  }
  take(): void { this.way = 1; this.age = 0; this.away = true }
  giveBack(): void { this.way = -1; this.age = 0; this.away = false }
  /** `to` is where the stream is: letters go after it. */
  update(dt: number, to: Vector3, right: Vector3, up: Vector3): void {
    if (!this.way) return
    this.age += dt
    const pos = this.mesh.geometry.getAttribute('position'), P = pos.array as Float32Array, v = new Vector3(), go = new Vector3()
    let moving = false
    this.list.forEach((l, i) => {
      const t = Math.max(0, this.age - l.at), u = this.way > 0 ? t / 2.4 : 1 - Math.min(1, t / 0.55)
      if (this.way > 0 ? u < 1 : u > 0) moving = true
      const e = Math.max(0, Math.min(1, u)), far = e * e, turn = l.spin * (this.way > 0 ? far : e * 0.25), C = Math.cos(turn), S = Math.sin(turn), size = this.way > 0 ? 1 - 0.75 * far : 1 - e
      go.copy(l.mid)
      if (this.way > 0) go.lerp(to, far * 0.9).addScaledVector(l.drift, Math.sin(e * Math.PI) * 5).addScaledVector(up, Math.min(1, t * 3) * 0.25)
      else go.addScaledVector(up, e * 0.5)
      for (let k = 0; k < 4; k++) {
        const q = (i * 4 + k) * 3
        v.set(this.home[q]! - l.mid.x, this.home[q + 1]! - l.mid.y, this.home[q + 2]! - l.mid.z)
        const x = v.dot(right), y = v.dot(up); v.copy(go).addScaledVector(right, (x * C - y * S) * size).addScaledVector(up, (x * S + y * C) * size)
        if (u <= 0) { P[q] = this.home[q]!; P[q + 1] = this.home[q + 1]!; P[q + 2] = this.home[q + 2]! } else if (this.way > 0 && u >= 1) P[q + 1] = -900
        else { P[q] = v.x; P[q + 1] = v.y; P[q + 2] = v.z }
      }
    })
    pos.needsUpdate = true
    if (!moving) this.way = 0
  }
}
