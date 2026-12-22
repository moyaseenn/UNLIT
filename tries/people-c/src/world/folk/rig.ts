/**
 * The bones inside a person and how they move. Everything is measured in the person's own
 * space: feet on the floor at zero, looking along +z, y up. A bone's rest place is only a
 * point; a pose gives every bone a turn and a new place, and the skin follows up to four
 * of them. Between any two bones that bend sharply sits a helper that takes half the turn,
 * so shoulders, elbows, hips and knees keep their flesh.
 */
import { Matrix4, Quaternion, Vector3 } from 'three'
import type { P3 } from './cage'
import type { Sheet } from './sheet'

export type Side = 0 | 1 // 0 is x below zero, on the reader's left when the person faces them
export const HIPS = 0, BELLY = 1, CHEST = 2, NECK = 3, HEAD = 4, JAW = 5
/** an arm: collarbone, half shoulder, upper arm without its twist and with it, half elbow, forearm, its twist, hand, first finger, the others, thumb */
export const CLAV = 0, SHO = 1, UP = 2, UPT = 3, ELB = 4, FORE = 5, FORT = 6, HAND = 7, IDX1 = 8, IDX2 = 9, FIN1 = 10, FIN2 = 11, THU1 = 12, THU2 = 13
export const arm = (s: Side, k: number): number => 6 + s * 14 + k
/** a leg: half hip, thigh, half knee, shin, foot, toes */
export const HIPH = 0, THIGH = 1, KNEE = 2, SHIN = 3, FOOT = 4, TOE = 5
export const leg = (s: Side, k: number): number => 34 + s * 6 + k
/** nine strips of skirt, coat or cloak, from the front round to the front again, two parts each */
export const STRIPS = 9
export const strip = (c: number, k: number): number => 46 + c * 2 + k
/** what this person wears or carries besides */
export const MORE = 64

export interface Joints {
  hips: P3; belly: P3; chest: P3; neck: P3; head: P3; jaw: P3
  /** the reader's right side, the other is its mirror */
  clav: P3; shoulder: P3; elbow: P3; wrist: P3; hip: P3; knee: P3; ankle: P3; ball: P3
  /** which way the palm looks and the fingers point at rest */
  palm: P3; fingers: P3
  /** how big the hand is, wrist to fingertip in metres */
  hand: number
  /** where the skirt hangs from: height, half width, depth front and back, and the height of its knee */
  skirt: { y: number; w: number; f: number; b: number; z: number; mid: number; hem: number; /** how much room it leaves for a leg */ room?: number }
}

/** What a pose asks for. Angles in radians, places in metres. */
export interface Want {
  root: Vector3; lean: number; turn: number; roll: number
  bend: number; side: number; twist: number
  nod: number; look: number; tilt: number
  shrug: [number, number]
  hands: [HandWant, HandWant]; feet: [FootWant, FootWant]
  breath: number
}
export interface HandWant {
  /** where the wrist would like to be, seen from the chest at rest */
  at: Vector3
  /** 0 the place moves with the chest, 1 it stays where it is in the room */
  free: number
  /** which way the elbow points */
  pole: Vector3
  /** the way the fingers point and the palm looks; zero length leaves it to the arm */
  dir: Vector3; palm: Vector3
  curl: number; first: number; thumb: number
}
export interface FootWant { at: Vector3; yaw: number; pitch: number; toe: number; pole: number }

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1)
const q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), qa = new Quaternion(), qb = new Quaternion()
const a1 = new Vector3(), a2 = new Vector3(), a3 = new Vector3(), a4 = new Vector3(), a5 = new Vector3(), a6 = new Vector3(), a7 = new Vector3(), a8 = new Vector3()
const mb = new Matrix4(), q4 = new Quaternion(), b1 = new Vector3(), b2 = new Vector3(), b3 = new Vector3()
/** the ways round an elbow tries, one after the other */
const SWINGS = [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.8, -1.8]

/** The turn that takes one pair of directions onto another. */
function frame(q: Quaternion, d: Vector3, h: Vector3): Quaternion { a7.crossVectors(d, h).normalize(); a8.crossVectors(a7, d); return q.setFromRotationMatrix(mb.makeBasis(d, a8, a7)) }

export class Rig {
  readonly rest: Vector3[] = Array.from({ length: 96 }, () => new Vector3())
  readonly q: Quaternion[] = Array.from({ length: 96 }, () => new Quaternion())
  readonly p: Vector3[] = Array.from({ length: 96 }, () => new Vector3())
  readonly s: Vector3[] = Array.from({ length: 96 }, () => new Vector3(1, 1, 1))
  /** bones in use */
  n = MORE
  private up: [number, number]; private fo: [number, number]; private th: number; private sh: number
  private qUp: Quaternion[] = []; private qFo: Quaternion[] = []; private qHa: Quaternion[] = []
  private dUp: Vector3[] = []; private dFo: Vector3[] = []
  readonly wrist = [new Vector3(), new Vector3()]
  readonly elbow = [new Vector3(), new Vector3()]
  /** swing of every strip of skirt: outwards, sideways, and the same for its lower half */
  readonly hang = Array.from({ length: STRIPS }, () => ({ a: 0, b: 0, c: 0, va: 0, vb: 0, vc: 0 }))

  constructor(readonly j: Joints) {
    const r = this.rest, set = (i: number, p: P3, m = 1): void => { r[i]!.set(p[0] * m, p[1], p[2]) }
    set(HIPS, j.hips); set(BELLY, j.belly); set(CHEST, j.chest); set(NECK, j.neck); set(HEAD, j.head); set(JAW, j.jaw)
    const len = (a: P3, b: P3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
    this.up = [len(j.shoulder, j.elbow), len(j.shoulder, j.elbow)]; this.fo = [len(j.elbow, j.wrist), len(j.elbow, j.wrist)]
    this.th = len(j.hip, j.knee); this.sh = len(j.knee, j.ankle)
    for (const s of [0, 1] as Side[]) {
      const m = s ? 1 : -1
      set(arm(s, CLAV), j.clav, m); for (const k of [SHO, UP, UPT]) set(arm(s, k), j.shoulder, m); for (const k of [ELB, FORE, FORT]) set(arm(s, k), j.elbow, m); set(arm(s, HAND), j.wrist, m)
      for (const k of [HIPH, THIGH]) set(leg(s, k), j.hip, m); for (const k of [KNEE, SHIN]) set(leg(s, k), j.knee, m); set(leg(s, FOOT), j.ankle, m); set(leg(s, TOE), j.ball, m)
      const S = r[arm(s, UP)]!, E = r[arm(s, ELB)]!, W = r[arm(s, HAND)]!, d = new Vector3().subVectors(E, S).normalize(), f = new Vector3().subVectors(W, E).normalize(), h = new Vector3().crossVectors(d, f).normalize()
      this.dUp.push(d); this.dFo.push(f)
      this.qUp.push(frame(new Quaternion(), d, h).invert()); this.qFo.push(frame(new Quaternion(), f, h).invert())
      const fd = new Vector3(j.fingers[0] * m, j.fingers[1], j.fingers[2]).normalize(), pn = new Vector3(j.palm[0] * m, j.palm[1], j.palm[2]); pn.addScaledVector(fd, -pn.dot(fd)).normalize()
      this.qHa.push(frame(new Quaternion(), fd, pn).invert())
      // knuckles: the first finger lies on the side of the thumb
      const side = this.thumbSide(s), at = (i: number, along: number, across: number, down: number): void => { r[arm(s, i)]!.copy(W).addScaledVector(fd, along * j.hand).addScaledVector(side, across * j.hand).addScaledVector(pn, down * j.hand) }
      at(IDX1, 0.50, 0.15, 0); at(IDX2, 0.74, 0.15, 0.01); at(FIN1, 0.50, -0.07, 0); at(FIN2, 0.74, -0.07, 0.01); at(THU1, 0.16, 0.20, 0.04); at(THU2, 0.40, 0.38, 0.09)
    }
    for (let c = 0; c < STRIPS; c++) { const a = (c / (STRIPS - 1)) * Math.PI * 2, k = j.skirt; r[strip(c, 0)]!.set(Math.sin(a) * k.w, k.y, k.z + Math.cos(a) * (Math.cos(a) > 0 ? k.f : k.b)); r[strip(c, 1)]!.copy(r[strip(c, 0)]!).setY(k.mid) }
  }
  /** at rest: from the little finger to the thumb */
  thumbSide(s: Side): Vector3 { const j = this.j, m = s ? 1 : -1, fd = new Vector3(j.fingers[0] * m, j.fingers[1], j.fingers[2]).normalize(), pn = new Vector3(j.palm[0] * m, j.palm[1], j.palm[2]); pn.addScaledVector(fd, -pn.dot(fd)).normalize(); return new Vector3().crossVectors(pn, fd).multiplyScalar(s ? 1 : -1) }
  fingerDir(s: Side): Vector3 { const f = this.j.fingers; return new Vector3(f[0] * (s ? 1 : -1), f[1], f[2]).normalize() }
  palmDir(s: Side): Vector3 { const p = this.j.palm, f = this.fingerDir(s), n = new Vector3(p[0] * (s ? 1 : -1), p[1], p[2]); return n.addScaledVector(f, -n.dot(f)).normalize() }

  /** Where a point that belongs to a bone is now. */
  place(i: number, rest: Vector3, out: Vector3): Vector3 { return out.copy(rest).sub(this.rest[i]!).multiply(this.s[i]!).applyQuaternion(this.q[i]!).add(this.p[i]!) }
  /** Hangs a bone on another one with a turn of its own. */
  hangOn(i: number, on: number, turn?: Quaternion): void { this.place(on, this.rest[i]!, this.p[i]!); this.q[i]!.copy(this.q[on]!); if (turn) this.q[i]!.multiply(turn) }
  matrix(i: number, m: Matrix4): Matrix4 { const r = this.rest[i]!; m.compose(this.p[i]!, this.q[i]!, this.s[i]!); const e = m.elements; e[12]! -= e[0]! * r.x + e[4]! * r.y + e[8]! * r.z; e[13]! -= e[1]! * r.x + e[5]! * r.y + e[9]! * r.z; e[14]! -= e[2]! * r.x + e[6]! * r.y + e[10]! * r.z; return m }
  euler(q: Quaternion, x: number, y: number, z: number): Quaternion { q.setFromAxisAngle(Y, y); q.multiply(qa.setFromAxisAngle(X, x)); return q.multiply(qa.setFromAxisAngle(Z, z)) }

  /** The trunk, neck and head. Legs and arms come after it. */
  trunk(w: Want): void {
    const { q, p, rest, s } = this
    p[HIPS]!.copy(rest[HIPS]!).add(w.root); this.euler(q[HIPS]!, w.lean, w.turn, w.roll)
    this.hangOn(BELLY, HIPS, this.euler(q1, w.bend * 0.45, w.twist * 0.4, w.side * 0.45))
    this.hangOn(CHEST, BELLY, this.euler(q1, w.bend * 0.55, w.twist * 0.6, w.side * 0.55))
    s[CHEST]!.set(1 + w.breath * 0.012, 1 + w.breath * 0.006, 1 + w.breath * 0.022)
    this.hangOn(NECK, CHEST, this.euler(q1, w.nod * 0.4, w.look * 0.4, w.tilt * 0.4))
    this.hangOn(HEAD, NECK, this.euler(q1, w.nod * 0.6, w.look * 0.6, w.tilt * 0.6))
    for (const k of [0, 1] as Side[]) this.hangOn(arm(k, CLAV), CHEST, this.euler(q1, 0, 0, (k ? 1 : -1) * (w.shrug[k] + w.breath * 0.03)))
    q[JAW]!.copy(q[HEAD]!); this.place(HEAD, rest[JAW]!, p[JAW]!)
  }
  /** Opens the jaw a little. */
  jaw(down: number): void { this.place(HEAD, this.rest[JAW]!, this.p[JAW]!); this.p[JAW]!.addScaledVector(a1.set(0, 1, 0).applyQuaternion(this.q[HEAD]!), -down) }

  /** Pushes a point out of the coat, seen from the chest at rest; so elbows and forearms go round a belly and never through it. */
  keep: ((p: Vector3, far: number) => void) | null = null
  /** how far every elbow has swung out of its way */
  private swing = [0, 0]
  /** how deep an arm with its elbow here would sink into the coat */
  private sunk(S: Vector3, E: Vector3, T: Vector3): number {
    const C = this.p[CHEST]!, R = this.rest[CHEST]!, back = q4.copy(this.q[CHEST]!).invert(); let n = 0
    for (let i = 0; i < 4; i++) { const p = i === 0 ? b1.copy(S).lerp(E, 0.7) : i === 1 ? b1.copy(E) : b1.copy(E).lerp(T, i === 2 ? 0.35 : 0.7); p.sub(C).applyQuaternion(back).add(R); b2.copy(p); this.keep!(p, 0.042); n += p.distanceTo(b2) }
    return n
  }

  arms(w: Want, dt = 1): void { for (const s of [0, 1] as Side[]) this.arm(s, w.hands[s], dt) }
  private arm(s: Side, h: HandWant, dt: number): void {
    const { q, p, rest } = this, cl = arm(s, CLAV), S = this.place(cl, rest[arm(s, UP)]!, p[arm(s, UP)]!), la = this.up[s]!, lb = this.fo[s]!, T = this.wrist[s]!
    // the wish is told from the chest at rest: carry it along with the chest, or leave it hanging in the room
    this.place(CHEST, h.at, a1); T.copy(a1).lerp(h.at, h.free)
    const line = a2.subVectors(T, S); let d = line.length(); const far = (la + lb) * 0.985, near = Math.abs(la - lb) + 0.09
    if (d < 1e-4) { line.set(0, -1, 0); d = 1 } line.multiplyScalar(1 / d)
    const D = Math.min(far, Math.max(near, d)); T.copy(S).addScaledVector(line, D)
    const pole = a3.copy(h.pole).applyQuaternion(q3.copy(q[CHEST]!).slerp(q1.identity(), h.free)); pole.addScaledVector(line, -pole.dot(line)); if (pole.lengthSq() < 1e-6) pole.set(0, 0, -1).addScaledVector(line, line.z); pole.normalize()
    const along = (la * la - lb * lb + D * D) / (2 * D), out = Math.sqrt(Math.max(0, la * la - along * along)), E = this.elbow[s]!, base = b3.copy(pole)
    const turn = (a: number): Vector3 => { pole.copy(base).applyAxisAngle(line, a); return E.copy(S).addScaledVector(line, along).addScaledVector(pole, out) }
    turn(0)
    if (this.keep) {
      let best = 0, cost = this.sunk(S, E, T) * 24
      if (cost > 0.12) for (const a of SWINGS) { const c = this.sunk(S, turn(a), T) * 24 + Math.abs(a) * 0.25; if (c < cost) { cost = c; best = a } }
      this.swing[s]! += (best - this.swing[s]!) * Math.min(1, dt * 10); turn(this.swing[s]!)
    }
    const du = a4.subVectors(E, S).normalize(), df = a5.subVectors(T, E).normalize(), hinge = a6.crossVectors(pole, line).normalize()
    // upper arm: once by the shortest way, once with the elbow where it belongs
    const shortest = q2.setFromUnitVectors(this.dUp[s]!, a1.copy(du).applyQuaternion(qb.copy(q[cl]!).invert())), sw = q[arm(s, UP)]!.copy(q[cl]!).multiply(shortest)
    q[arm(s, UPT)]!.copy(frame(q1, du, hinge)).multiply(this.qUp[s]!)
    q[arm(s, SHO)]!.copy(q[cl]!).slerp(sw, 0.5)
    q[arm(s, FORE)]!.copy(frame(q1, df, hinge)).multiply(this.qFo[s]!)
    q[arm(s, ELB)]!.copy(q[arm(s, UPT)]!).slerp(q[arm(s, FORE)]!, 0.5)
    for (const k of [SHO, UPT]) p[arm(s, k)]!.copy(S)
    for (const k of [ELB, FORE, FORT]) p[arm(s, k)]!.copy(E)
    // a bent elbow keeps its width
    const cos = Math.sqrt(Math.max(0.2, (1 + du.dot(df)) / 2)), wide = Math.min(1.35, 1 / cos); this.s[arm(s, ELB)]!.set(wide, 1, wide)
    // the hand: its own way, but never further round than a wrist goes
    const Q = q[arm(s, HAND)]!, F = q[arm(s, FORE)]!; p[arm(s, HAND)]!.copy(T)
    if (h.dir.lengthSq() > 0.01) {
      const cq = q3.copy(q[CHEST]!).slerp(q1.identity(), h.free), fd = a1.copy(h.dir).applyQuaternion(cq).normalize(), pn = a2.copy(h.palm).applyQuaternion(cq); pn.addScaledVector(fd, -pn.dot(fd)).normalize()
      Q.copy(frame(q1, fd, pn)).multiply(this.qHa[s]!)
      const off = q2.copy(F).invert().multiply(Q); if (off.w < 0) off.set(-off.x, -off.y, -off.z, -off.w)
      // the part of it that is a twist of the forearm
      const ax = this.dFo[s]!, t = off.x * ax.x + off.y * ax.y + off.z * ax.z, tw = qa.set(ax.x * t, ax.y * t, ax.z * t, off.w).normalize()
      const swing = qb.copy(off).multiply(q1.copy(tw).invert()), ang = 2 * Math.acos(Math.min(1, Math.abs(swing.w)))
      if (ang > 1.05) swing.slerp(q1.identity(), 1 - 1.05 / ang)
      Q.copy(F).multiply(swing).multiply(tw); q[arm(s, FORT)]!.copy(F).multiply(q1.identity().slerp(tw, 0.7))
    } else { Q.copy(F); q[arm(s, FORT)]!.copy(F) }
    // fingers close towards the palm
    const fd = this.fingerDir(s), pn = this.palmDir(s), ax = new Vector3().crossVectors(fd, pn), th = this.thumbSide(s)
    this.hangOn(arm(s, IDX1), arm(s, HAND), q1.setFromAxisAngle(ax, h.first * 1.35)); this.hangOn(arm(s, IDX2), arm(s, IDX1), q1.setFromAxisAngle(ax, h.first * 1.5))
    this.hangOn(arm(s, FIN1), arm(s, HAND), q1.setFromAxisAngle(ax, h.curl * 1.4)); this.hangOn(arm(s, FIN2), arm(s, FIN1), q1.setFromAxisAngle(ax, h.curl * 1.55))
    // the thumb comes round in front of the palm, then bends
    q1.setFromAxisAngle(fd, (s ? 1 : -1) * -h.thumb * 0.9).multiply(q2.setFromAxisAngle(a1.crossVectors(th, pn).normalize(), h.thumb * 0.35)); this.hangOn(arm(s, THU1), arm(s, HAND), q1)
    this.hangOn(arm(s, THU2), arm(s, THU1), q1.setFromAxisAngle(a1.crossVectors(th, fd).normalize(), -h.thumb * 0.0).multiply(q2.setFromAxisAngle(ax, h.thumb * 0.5)))
  }

  legs(w: Want): void {
    const { q, p, rest } = this
    for (const s of [0, 1] as Side[]) {
      const f = w.feet[s], H = this.place(HIPS, rest[leg(s, THIGH)]!, p[leg(s, THIGH)]!), foot = this.euler(q[leg(s, FOOT)]!, f.pitch, f.yaw, 0)
      const A = a1.copy(f.at), line = a2.subVectors(A, H); let d = line.length(); line.multiplyScalar(1 / (d || 1))
      d = Math.min((this.th + this.sh) * 0.995, Math.max(Math.abs(this.th - this.sh) + 0.04, d)); A.copy(H).addScaledVector(line, d)
      const pole = a3.set(Math.sin(f.yaw * 0.7 + f.pole + w.turn * 0.4), 0, Math.cos(f.yaw * 0.7 + f.pole + w.turn * 0.4)); pole.addScaledVector(line, -pole.dot(line)); if (pole.lengthSq() < 1e-6) pole.set(0, 1, 0); pole.normalize()
      const along = (this.th * this.th - this.sh * this.sh + d * d) / (2 * d), out = Math.sqrt(Math.max(0, this.th * this.th - along * along)), K = a4.copy(H).addScaledVector(line, along).addScaledVector(pole, out)
      const dt = a5.subVectors(K, H).normalize(), ds = a6.subVectors(A, K).normalize(), hinge = new Vector3().crossVectors(line, pole).normalize()
      const rt = new Vector3().subVectors(rest[leg(s, SHIN)]!, rest[leg(s, THIGH)]!).normalize(), rs = new Vector3().subVectors(rest[leg(s, FOOT)]!, rest[leg(s, SHIN)]!).normalize(), rh = new Vector3(-1, 0, 0)
      const T = q[leg(s, THIGH)]!.copy(frame(q1, dt, hinge)).multiply(frame(q2, rt, rh.clone().addScaledVector(rt, -rh.dot(rt)).normalize()).invert())
      const S = q[leg(s, SHIN)]!.copy(frame(q1, ds, hinge)).multiply(frame(q2, rs, rh.addScaledVector(rs, -rh.dot(rs)).normalize()).invert())
      q[leg(s, HIPH)]!.copy(q[HIPS]!).slerp(T, 0.5); q[leg(s, KNEE)]!.copy(T).slerp(S, 0.5)
      const wide = Math.min(1.4, 1 / Math.sqrt(Math.max(0.2, (1 + dt.dot(ds)) / 2))); this.s[leg(s, KNEE)]!.set(1, 1, wide)
      p[leg(s, HIPH)]!.copy(H); for (const k of [KNEE, SHIN]) p[leg(s, k)]!.copy(K); p[leg(s, FOOT)]!.copy(A)
      this.hangOn(leg(s, TOE), leg(s, FOOT), q1.setFromAxisAngle(X, f.toe)); void foot
    }
  }

  /**
   * Skirts, coats and cloaks: strips that swing on springs, each in two parts. `pull` is the way the air and
   * the body's own hurry push them (towards +z is forwards), and no strip ever goes inside a leg: a leg is felt
   * by the two strips on either side of it, first by the upper parts, then by the lower ones.
   */
  skirt(dt: number, pull: Vector3, flare: number, loose: number): void {
    const { rest, q, p } = this, k = this.j.skirt, room = k.room ?? 0.085, gap = (Math.PI * 2) / (STRIPS - 1), inv = qb.copy(q[HIPS]!).invert(), hips = p[HIPS]!, up = this.need, low = this.need2
    const push = a1.copy(pull).applyQuaternion(inv), top = k.y - rest[HIPS]!.y, zc = k.z - rest[HIPS]!.z, l1 = k.y - k.mid
    const radius = (f: number, y: number): number => this.wide(f, y)
    // where the legs are, going round the body: direction, distance from the middle, depth below the hang point, how thick
    const legs: [number, number, number, number][] = []
    for (const s of [0, 1] as Side[]) {
      const T = a2.copy(p[leg(s, THIGH)]!).sub(hips).applyQuaternion(inv), K = a3.copy(p[leg(s, SHIN)]!).sub(hips).applyQuaternion(inv), A = a4.copy(p[leg(s, FOOT)]!).sub(hips).applyQuaternion(inv)
      const bent = 1 - a5.subVectors(K, T).normalize().dot(a6.subVectors(A, K).normalize()) // a raised knee takes more room
      for (const [f, t, n] of [[T, K, 4], [K, A, 4]] as const) for (let i = 1; i <= n; i++) { const e = i / n, x = f.x + (t.x - f.x) * e, y = f.y + (t.y - f.y) * e, z = f.z + (t.z - f.z) * e - zc; legs.push([Math.atan2(x, z), Math.hypot(x, z) * 1.05, top - y, room + bent * (f === T ? 0.045 * e : 0.045 * (1 - e))]) }
    }
    // `from` is how far down the cloth the pivot is: the cloth may already lean in or out below it, and that much is not asked again
    const feel = (need: Float64Array, out: (f: number) => number, deep: (f: number) => number, floor: number, from: number): void => {
      need.fill(-9)
      for (const [f, d, y, thick] of legs) {
        const drop = y - deep(f); if (drop < floor) continue
        const e = d * 1.04 - out(f), far = Math.hypot(e, drop), own = Math.atan2(radius(f, from + far) - radius(f, from), far), want = Math.atan2(e, drop) + Math.asin(Math.min(1, thick / far)) - own, wide = gap + Math.atan2(thick, Math.max(0.05, d))
        for (let c = 0; c < STRIPS - 1; c++) { const off = Math.abs(Math.atan2(Math.sin(f - c * gap), Math.cos(f - c * gap))); if (off < wide) { const near = Math.min(1, (wide - off) / (wide - gap * 0.8)); need[c] = Math.max(need[c]!, want * near + Math.min(want, 0) * (1 - near)) } }
      }
      need[STRIPS - 1] = need[0]!
    }
    feel(up, f => radius(f, 0), () => 0, 0.05, 0)
    for (let c = 0; c < STRIPS; c++) {
      const a = c * gap, rx = Math.sin(a), rz = Math.cos(a), h = this.hang[c]!, i = strip(c, 0); this.place(HIPS, rest[i]!, p[i]!)
      const out = push.x * rx + push.z * rz, side = push.x * rz - push.z * rx, stiff = 60, damp = 8.5
      h.va += ((flare + out * loose - h.a) * stiff - h.va * damp) * dt; h.a += h.va * dt; h.vb += ((side * loose - h.b) * stiff - h.vb * damp) * dt; h.b += h.vb * dt
      if (h.a < up[c]!) { h.a = up[c]!; if (h.va < 0) h.va = 0 } if (h.a > 1.9) h.a = 1.9
    }
    // the lower halves hang from where the upper ones end
    const at = (f: number, g: (h: number) => number): number => { const t = (((f / gap) % (STRIPS - 1)) + STRIPS - 1) % (STRIPS - 1), n = Math.floor(t), e = t - n; return g(this.hang[n]!.a) * (1 - e) + g(this.hang[n + 1]!.a) * e }
    const lean = (f: number): number => radius(f, l1) - radius(f, 0)
    feel(low, f => radius(f, 0) + at(f, x => Math.sin(x) * l1 + Math.cos(x) * lean(f)), f => at(f, x => Math.cos(x) * l1 - Math.sin(x) * lean(f)), 0.06, l1)
    for (let c = 0; c < STRIPS; c++) {
      const a = c * gap, rx = Math.sin(a), rz = Math.cos(a), h = this.hang[c]!, i = strip(c, 0), j = strip(c, 1), out = push.x * rx + push.z * rz, stiff = 33, damp = 6
      h.vc += ((Math.min(h.a, 0.5) * 0.55 + out * loose * 1.3 - h.c) * stiff - h.vc * damp) * dt; h.c += h.vc * dt; if (h.c < low[c]!) { h.c = low[c]!; if (h.vc < 0) h.vc = 0 } h.c = Math.min(1.5, Math.max(-0.6, h.c))
      // outwards is a turn about the tangent, sideways about the way out
      const ax = a5.set(-rz, 0, rx), rad = a6.set(rx, 0, rz)
      q[i]!.copy(q[HIPS]!).multiply(q1.setFromAxisAngle(ax, h.a)).multiply(q2.setFromAxisAngle(rad, h.b)); this.place(i, rest[j]!, p[j]!); q[j]!.copy(q[HIPS]!).multiply(q1.setFromAxisAngle(ax, h.c)).multiply(q2.setFromAxisAngle(rad, h.b * 1.5))
    }
  }
  private need = new Float64Array(STRIPS); private need2 = new Float64Array(STRIPS)
  /** The cloth below the waist as it was modelled: for 24 ways out, how far from the middle it is, every few centimetres down. */
  private cloth: Float64Array | null = null; private step = 0.05
  drape(on: Sheet): void {
    const k = this.j.skirt, N = 24, M = 12, t = new Float64Array(N * M), lowest = on.at(0, 0).p.y; this.step = Math.max(0.01, (k.y - lowest) / (M - 1))
    for (let i = 0; i < N; i++) {
      const line: [number, number][] = []
      for (let r = 0; r < on.rows; r += 0.5) { const q = on.at(r, (i / N) * on.cols).p; line.push([k.y - q.y, Math.hypot(q.x, q.z - k.z)]); if (q.y > k.y) break }
      for (let y = 0; y < M; y++) { const d = y * this.step; let a = line[0]!, b = a; for (const q of line) { if (q[0] >= d) a = q; else { b = q; break } } const e = a[0] - b[0]; t[i * M + y] = Math.abs(e) < 1e-5 ? a[1] : b[1] + ((a[1] - b[1]) * (d - b[0])) / e }
    }
    this.cloth = t
  }
  /** how far the cloth is from the middle, that way out and that far below where it hangs from */
  private wide(f: number, y: number): number {
    const t = this.cloth, k = this.j.skirt
    if (!t) { const s = Math.sin(f), c = Math.cos(f); return 1 / Math.hypot(s / k.w, c / (c > 0 ? k.f : k.b)) }
    const N = 24, M = 12, u = (((f / (Math.PI * 2)) % 1) + 1) % 1 * N, i = Math.floor(u) % N, e = u - Math.floor(u), v = Math.min(M - 1.001, Math.max(0, y / this.step)), r = Math.floor(v), g = v - r, at = (a: number, b: number): number => t[(a % N) * M + b]!
    return (at(i, r) * (1 - e) + at(i + 1, r) * e) * (1 - g) + (at(i, r + 1) * (1 - e) + at(i + 1, r + 1) * e) * g
  }
}
