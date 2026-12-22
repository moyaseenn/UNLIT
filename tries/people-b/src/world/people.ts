/**
 * Everybody who lives in the Six Wicks. A person is a drawing on a sheet that always faces the
 * reader (src/world/drawn) and is drawn again whenever they move, like in an animated film. This
 * file decides which way the sheet stands, how they are turned towards us, where they look and
 * how fine the drawing has to be. What they look like is in drawn/cast, how they move in drawn/act.
 */
import { Matrix4, Vector3, Vector4, type Mesh, type RawShaderMaterial } from 'three'
import type { OwnerLook } from '../content/town'
import { Act, C, chance, drift, type Pose } from './drawn/act'
import { bo } from './drawn/cast/bo'
import { dov } from './drawn/cast/dov'
import { marisol } from './drawn/cast/marisol'
import { nura } from './drawn/cast/nura'
import { tomasz } from './drawn/cast/tomasz'
import { wen } from './drawn/cast/wen'
import { CALM, Head } from './drawn/face'
import { Figure, Stance } from './drawn/figure'
import { Paper } from './drawn/paper'
import { Sway, type Design, type Who } from './drawn/person'
import { clamp, mix, step } from './drawn/way'

/** how many bones one flock of gulls gets */
export const BONES = 25
export type { Pose }
export interface Colours { skin: string; hair: string; top: string; low: string; trim: string; shoe: string }
export type Holds = 'fiddle' | 'squeezebox' | 'drum' | 'tray' | 'basket' | 'net'

/** where the reader's eye is. The world says so once a frame. */
export const EYE = new Vector3()
/** the lamps that burn around here (place and reach) and how many there are, and the lamplighter's own light. The world says so too. */
export const LIGHTS = { lamps: [] as Vector4[], n: 0, own: new Vector4(0, -999, 0, 0.01) }
/** One body, one head and one stance are enough for everybody: they are filled again for each drawing. */
const F = new Figure(), H = new Head(), Q = new Stance(), M = new Matrix4(), MOOD = { ...CALM }
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
const headAt = (x: number, y: number, ear: number, out: Float64Array, o: number): void => { const u = ear < 0 ? x : H.ear(ear) + x; F.lift(H.px(u, y), H.py(u, y), F.mid + 0.16, out, o) }

export class Folk {
  readonly mesh: Mesh
  pose: Pose = 'idle'
  /** where they stand, which way they face (0 = out to the sea), and the light they stand in */
  readonly at = new Vector3()
  yaw = 0; zone = 0
  /** metres a second while walking */
  pace = 0
  /** somebody or something worth looking at, in the world */
  look: Vector3 | null = null
  /** 0 mouth shut, 1 wide open, while a voice plays */
  voice = 0
  private readonly d: Design; private readonly act: Act; private readonly paper: Paper; private readonly who_: Who
  /** drawn turn of the body and the head, their speeds, and which side they face */
  private th = 0; private thV = 0; private side = 0; private hd = 0; private hdV = 0; private hSide = 0
  private hop = 0; private hopV = 0
  /** the hem swings after the hips, and stands off when they come down */
  private readonly hem = new Sway(0.055, 1.35, 0.12, 0.13); private readonly flare = new Sway(0.11, 1.7, 0.16, 0.3); private hipAt = 0; private highAt = 0
  private x = NaN; private y = 0; private ax = 0; private az = 0; private vx = 0; private vy = 0; private hv = 0

  constructor(_bones: unknown, mat: RawShaderMaterial, readonly who: OwnerLook, private seed: number, _c: Partial<Colours> = {}, _h?: Holds) {
    this.d = { nura, tomasz, marisol, bo, dov, wen }[who.portrait ?? 'nura']; this.act = new Act(this.d.manner, seed); this.paper = new Paper(mat); this.mesh = this.paper.mesh
    this.who_ = { F, q: Q, H, M: MOOD, A: this.act, S: this.d.sways(), t: 0, vx: 0, vy: 0, hv: 0, hidden: [false, false] }
  }
  get tall(): number { const d = this.d; return d.frame.slices[0]!.y + d.up + d.R * 1.35 }
  dispose(): void { this.paper.dispose() }
  /**
   * One light for the whole person: which way it comes from on their sheet and how strong it is where they stand.
   * It follows slowly, so walking past a lamp turns the light round them like it would round a statue.
   */
  private lamp(dt: number, fx: number, fz: number): void {
    const at = this.at, k = this.paper.key, up = at.y + this.tall * 0.62; let x = -0.3 * 0.1, y = 0.75 * 0.1, z = 0.45 * 0.1, best = 0.25
    const from = (l: Vector4, weight: number): void => { const dx = l.x - at.x, dy = l.y - up, dz = l.z - at.z, d = Math.hypot(dx, dy, dz) || 1, f = 1 - d / l.w; if (f <= 0) return; const g = (f * f * weight) / d; x += (dx * fz - dz * fx) * g; y += dy * g; z += (dx * fx + dz * fz) * g; best = Math.max(best, f) }
    for (let i = 0; i < LIGHTS.n; i++) from(LIGHTS.lamps[i]!, 1)
    from(LIGHTS.own, 0.8)
    // it never comes from straight behind or from below the belt, or there would be nobody to see
    const l = Math.hypot(x, y, z) || 1; x /= l; y = Math.max(0.18, y / l); z = Math.max(0.34, z / l); const n = Math.hypot(x, y, z), g = this.x !== this.x ? 1 : Math.min(1, dt * 5)
    k.set(k.x + (x / n - k.x) * g, k.y + (y / n - k.y) * g, k.z + (z / n - k.z) * g, k.w + (best - k.w) * g)
  }
  /** a hop of joy, or a fright */
  jump(k = 1): void { this.hopV += 2.6 * k }

  update(dt: number): void {
    const d = this.d, A = this.act, h = Math.min(dt, 1 / 30), n = A.now, at = this.at
    // ---- the sheet stands upright and faces the reader
    const dx = EYE.x - at.x, dz = EYE.z - at.z, flat = Math.hypot(dx, dz) || 1, fx = dx / flat, fz = dz / flat, over = EYE.y - at.y - 0.8, view = Math.atan2(fx, fz)
    M.set(fz, 0, fx, at.x, 0, 1, 0, at.y, -fx, 0, fz, at.z, 0, 0, 0, 1); this.mesh.matrix.copy(M); this.mesh.matrixWorldNeedsUpdate = true
    this.lamp(dt, fx, fz)
    // ---- how far they're turned. Never quite straight at us: a three-quarter view is always kinder
    const real = wrap(this.yaw - view); if (real > 0.12 || !this.side) this.side = real >= 0 ? 1 : -1; else if (real < -0.12) this.side = -1
    const wantT = this.side * mix(d.turn, 1.16, step(0.2, 1.5, Math.abs(real)))
    if (this.x !== this.x) { this.th = wantT; this.hd = this.side * 0.55 }
    this.thV += ((wantT - this.th) * 240 - this.thV * 24) * h; this.th += this.thV * h
    const e = clamp(over / flat, -0.12, 0.45), glide = clamp(Math.abs(Math.sin(real)) / Math.max(0.2, Math.abs(Math.sin(this.th))), 0.25, 1.25)
    // ---- the pose
    A.voice = this.voice; A.near = this.side > 0 ? 0 : 1; A.begin(this.pose, dt, this.pace, glide)
    this.hopV += (-this.hop * 170 - this.hopV * 9) * h; this.hop += this.hopV * h; const up = Math.max(0, this.hop), sq = Math.min(0, this.hop)
    Q.fold = n[C.fold]!; Q.side = n[C.side]!; Q.twist = n[C.twist]!; Q.hipX = n[C.hipX]!; Q.hipY = n[C.hipY]! - up - sq * 0.5; Q.hipZ = n[C.hipZ]!
    Q.shrug[0] = n[C.shrug]!; Q.shrug[1] = n[C.shrug + 1]!; Q.elbow[0] = n[C.elbow]!; Q.elbow[1] = n[C.elbow + 1]!
    Q.hips = n[C.hips]!; Q.chest = n[C.chest]!; for (let i = 0; i < 8; i++) Q.foot[i] = n[C.foot + i]!; Q.foot[1]! += up; Q.foot[5]! += up
    const c = Math.cos(this.th), s = Math.sin(this.th), hip = Q.hipX * c + Q.hipZ * s, high = -Q.hipY; if (dt > 0) { this.hem.to(dt, this.hv + (hip - this.hipAt) / dt); this.flare.to(dt, (high - this.highAt) / dt) } this.hipAt = hip; this.highAt = high
    Q.hemX = this.hem.a * c; Q.hemZ = this.hem.a * s; Q.flare = this.flare.a
    const z = Math.hypot(flat, over), fine = z < 4.2 ? 2 : z < 11 ? 1 : 0, per = fine ? 6 : 3
    F.bend(d.frame, Q, this.th, e, per)
    // ---- the head: looks where there's something to see, but stays turned to the reader
    const W = this.who_, gaze = this.look && this.pose !== 'asleep' && this.pose !== 'work'
    let turn = this.side * clamp(0.56 + n[C.turn]!, 0.12, 1.1), gx = n[C.gx]!, gy = n[C.gy]!, nod = n[C.nod]!
    if (gaze) {
      const lx = this.look!.x - at.x, lz = this.look!.z - at.z, a = wrap(Math.atan2(lx, lz) - view), up2 = Math.atan2(this.look!.y - at.y - this.tall * 0.8, Math.hypot(lx, lz)); if (Math.abs(a) > 0.1 || !this.hSide) this.hSide = a >= 0 ? 1 : -1
      turn = this.hSide * clamp(Math.abs(a) * 0.62 + 0.12, 0.3, 0.95); gx = clamp((Math.abs(a) - 0.5) * 0.8, -0.5, 0.75); gy = clamp(up2 * 1.4, -0.8, 0.8); nod -= clamp(up2, -0.5, 0.5) * 0.45
    } else this.hSide = this.side
    this.hdV += ((turn - this.hd) * 190 - this.hdV * 19) * h; this.hd += this.hdV * h
    H.R = d.R; H.m = this.hd >= 0 ? 1 : -1; H.t = Math.abs(this.hd); H.nod = nod; H.tilt = -(n[C.tilt]! * c + nod * 0.55 * s) + F.na * 0.45
    const reach = d.ahead + n[C.reach]!, lean = F.na * 0.7, ux = -Math.sin(lean) * (d.up + n[C.rise]!), uy = Math.cos(lean) * (d.up + n[C.rise]!)
    H.x = F.nx + ux + s * reach; H.y = F.ny + uy - e * c * reach - nod * 0.05
    A.hands(F, headAt, dt); for (let i = 0; i < 6; i++) Q.hand[i] = n[C.hand + i]!
    Q.tip[0] = n[C.tip]!; Q.tip[1] = n[C.tip + 1]!; F.limbs(Q)
    // ---- what swings, swings by how fast it's carried over the paper
    if (this.x === this.x && dt > 0) { const wx = ((at.x - this.ax) * fz - (at.z - this.az) * fx) / dt, k = Math.min(1, dt * 14), jump = Math.abs(wx) > 12; this.vx += ((jump ? 0 : (H.x - this.x) / dt + wx) - this.vx) * k; this.vy += ((H.y - this.y) / dt - this.vy) * k; this.hv += ((jump ? 0 : wx) - this.hv) * k }
    this.x = H.x; this.y = H.y; this.ax = at.x; this.az = at.z
    W.t = A.t; W.vx = this.vx; W.vy = this.vy; W.hv = this.hv; A.mood(MOOD); MOOD.gx = clamp(gx, -1, 1); MOOD.gy = clamp(gy, -1, 1); d.swing(W, dt)
    // ---- and the drawing itself
    const line = 0.00196 * z * clamp(Math.pow(17 / z, 0.62), 0.3, 1.6)
    this.paper.begin(this.zone, line, fine > 1 ? 8 : fine ? 5 : 3, fine, Math.floor(A.t * 2 + this.seed) % 5); d.draw(this.paper, W); this.paper.end()
    void chance; void drift
  }
}
