/**
 * How people hold themselves. A pose only says where hands, feet, spine and face would like
 * to be, a little differently every moment; springs in `people.ts` take them there. Places for
 * the hands are looked up on the coat the person really wears, so a hand on a hip lies on it.
 */
import { Vector3 } from 'three'
import type { Beat, MoodName, Sight } from './face'
import type { Torso } from './parts'
import { arm, ELB, HAND, leg, SHIN, FOOT, THIGH, UP, type Rig, type Side, type Want } from './rig'
import { clamp, lerp, smooth } from './sheet'

export type Pose = 'idle' | 'talk' | 'point' | 'wave' | 'cheer' | 'work' | 'asleep' | 'sit' | 'walk' | 'cold' | 'think' | 'dance' | 'startle' | 'carry' | 'lean' | 'beckon'

/** A place for a hand: where the palm rests, which way fingers and palm go, where the elbow points. */
export interface Grip { palmAt: Vector3; dir: Vector3; palm: Vector3; pole: Vector3; curl: number; first?: number; thumb?: number; free?: number }
export type Habit = 'hang' | 'cord' | 'watch' | 'paddle' | 'pet' | 'bell' | 'hip' | 'back' | 'belly' | 'pocket' | 'chest' | 'strap' | 'cane' | 'mic' | 'book' | 'stamp' | 'shoulder' | 'count' | 'jar' | 'offer' | 'lapel' | 'hold' | 'tray'
/** How far fingers, first finger and thumb are bent round a thing, where its long end is (1 above the thumb, -1 below the little finger, 0 neither), how long that is and how thick at the end. */
export type Fist = readonly [curl: number, first: number, thumb: number, end: -1 | 0 | 1, long?: number, thick?: number]
/** What one doesn't throw about, however happy one is. */
const STEADY: readonly Habit[] = ['book', 'watch', 'jar', 'tray']
/** The way somebody stands, before they do anything: it tells who they are from across the street. */
export interface Stance {
  /** leans back (below zero) or forward, from the hips and with the chest, and carries the chin high or low */
  lean?: number; bend?: number; nod?: number
  /** feet: how far apart, how much they turn out */
  wide?: number; out?: number
  /** how much of the weight goes on one leg, how much the knees give */
  sway?: number; knees?: number
}
export interface Fit {
  rig: Rig; torso: Torso
  /** length of an arm and of a leg, size of the hand */
  A: number; G: number; hand: number
  chin: Vector3
  /** what the hands do when nothing asks for them: chosen for every person */
  habit: [Habit, Habit]
  /** a hand that never lets go of what it holds */
  busy: [boolean, boolean]
  /** a hand that is closed round something keeps its fingers so whatever it does */
  full: [Fist | null, Fist | null]
  mood: MoodName
  /** what goes on in them while nothing else does, over and over */
  scene?: readonly Beat[]
  /** half the width of head and hat: a raised hand stays beside it */
  wide: number
  /** heavier people move later and less */
  heft: number
  /** seat height */
  seat: number
  /** how they stand when nobody asks for anything */
  stance?: Stance
  /** what this person does in a pose in their own way */
  own?: Partial<Record<Pose, (a: Act, w: Want, T: number, t: number) => MoodName>>
  /** the top of the head of an animal beside them */
  pet?: Vector3
}

const v = (x: number, y: number, z: number): Vector3 => new Vector3(x, y, z)
const sgn = (s: Side): number => (s ? 1 : -1)
/** never the same twice, never far from nothing */
export const drift = (t: number, k: number): number => (Math.sin(t * 0.73 + k * 1.7) + Math.sin(t * 1.13 + k * 4.1) * 0.7 + Math.sin(t * 0.41 + k * 2.3) * 0.9) / 2.6

export class Act {
  /** which foot carries the weight, -1 to 1, and when it changes */
  weight: number; private nextShift: number
  /** which hand talks */
  lead: Side
  phase = 0
  /** how close what they speak into is to the mouth */
  near = 0
  /** what they look at, and whether they only just turned to it */
  sight: Sight = 'you'; turned = false
  constructor(readonly fit: Fit, private rand: () => number) { this.weight = rand() < 0.5 ? -0.7 : 0.7; this.lead = this.stuck(1) !== this.stuck(0) ? (this.stuck(1) ? 0 : 1) : fit.busy[1] !== fit.busy[0] ? (fit.busy[1] ? 0 : 1) : rand() < 0.5 ? 0 : 1; this.nextShift = 1.5 + rand() * 5 }

  /** This hand has its hands full, so to speak. */
  private stuck(s: Side): boolean { return this.fit.busy[s] && STEADY.includes(this.fit.habit[s]) }
  /** The moment of the scene that is on now. */
  private moment(T: number): Beat {
    const all = this.fit.scene; if (!all) return [this.fit.mood, 'you', 1]
    let u = T % all.reduce((n, b) => n + b[2], 0); for (const b of all) { if (u < b[2]) return b; u -= b[2] } return all[0]!
  }
  private see(s: Sight): void { this.turned = this.sight !== s; this.sight = s }

  /** a point on the coat: row up the body, column round it, lifted off by so much */
  on(row: number, col: number, off: number): { p: Vector3; n: Vector3 } { const q = this.fit.torso.sheet.at(row, col, off); return { p: q.p, n: q.n } }
  private S(s: Side): Vector3 { return this.fit.rig.rest[arm(s, UP)]! }

  put(w: Want, s: Side, g: Grip): void {
    const h = w.hands[s], d = g.dir.clone().normalize()
    h.at.copy(g.palmAt).addScaledVector(d, -0.42 * this.fit.hand); h.dir.copy(d); h.palm.copy(g.palm); h.pole.copy(g.pole); h.curl = g.curl; h.first = g.first ?? g.curl; h.thumb = g.thumb ?? 0.3; h.free = g.free ?? 0
  }
  /** by shoulder and arm lengths: out, up, forward */
  reach(w: Want, s: Side, x: number, y: number, z: number, dir: [number, number, number], palm: [number, number, number], curl: number, o: { pole?: [number, number, number]; first?: number; thumb?: number } = {}): void {
    const g = sgn(s), A = this.fit.A, h = w.hands[s]
    h.at.copy(this.S(s)).add(v(g * x * A, y * A, z * A)); h.dir.set(g * dir[0], dir[1], dir[2]); h.palm.set(g * palm[0], palm[1], palm[2]); const p = o.pole ?? [0.5, -0.6, -0.6]; h.pole.set(g * p[0], p[1], p[2]); h.curl = curl; h.first = o.first ?? curl; h.thumb = o.thumb ?? 0.2; h.free = 0
  }

  /** far enough out that a raised hand never covers the face */
  private beside(s: Side, x: number): number { return Math.max(x, (this.fit.wide + 0.36 * this.fit.hand - Math.abs(this.S(s).x)) / this.fit.A) }

  habit(w: Want, s: Side, k: Habit, t: number): void {
    const f = this.fit, g = sgn(s), H = f.torso.hole
    if (k === 'hip') { const q = this.on(H - 2.1, s ? 2.75 : 9.25, 0.018); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.25, -0.62, 0.55), palm: q.n.clone().negate(), pole: v(g, 0.1, -0.75), curl: 0.35, thumb: -0.1 }) }
    else if (k === 'back') { const q = this.on(H - 1.55, s ? 4.75 : 7.25, 0.03); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.9, -0.25, -0.2), palm: q.n, pole: v(g * 1, -0.05, -0.35), curl: 0.5, thumb: 0.2 }) }
    else if (k === 'belly') { const q = this.on(H - 1.5, s ? 0.75 : 11.25, 0.022); this.put(w, s, { palmAt: q.p, dir: v(-g, -0.12, 0.2), palm: q.n.clone().negate(), pole: v(g, -0.7, -0.3), curl: 0.28 }) }
    else if (k === 'chest') { const q = this.on(H + 0.6, s ? 0.6 : 11.4, 0.022); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.85, 0.5, 0), palm: q.n.clone().negate(), pole: v(g, -0.6, -0.1), curl: 0.2 }) }
    else if (k === 'lapel') { const q = this.on(H + 0.35, s ? 1.05 : 10.95, 0.03); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.5, 0.85, 0), palm: q.n.clone().negate(), pole: v(g, -0.7, -0.2), curl: 0.75, thumb: 0.5 }) }
    else if (k === 'strap') { const q = this.on(H + 0.9, s ? 1.35 : 10.65, 0.035); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.6, 0.7, 0.1), palm: q.n.clone().negate(), pole: v(g, -0.9, 0), curl: 0.8, thumb: 0.6 }) }
    else if (k === 'pocket') { const q = this.on(H - 2.6, s ? 2.1 : 9.9, 0.012); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.2, -0.95, 0.25), palm: q.n.clone().negate(), pole: v(g, 0, -0.8), curl: 0.2, thumb: 0 }) }
    else if (k === 'mic') { // the fist round the handle, the microphone's head up by the chin
      const c = f.chin, up = v(-g * 0.3, 0.85, -0.35).normalize(), b = 0.006 * Math.sin(t * 1.3), near = this.near
      this.put(w, s, { palmAt: v(g * lerp(0.085, 0.03, near), c.y - lerp(0.12, -0.015, near) + b, c.z + lerp(0.11, 0.085, near)).addScaledVector(up, -0.92 * f.hand), dir: v(-g * 0.75, -0.1, 0.6), palm: v(-g * 0.475, -0.44, -0.67), pole: v(g, -0.85, 0.0), curl: 0.78, first: 0.62, thumb: 0.75 })
    }
    else if (k === 'cord') { const q = this.on(H - 1.55, s ? 1.5 : 10.5, 0.105); this.put(w, s, { palmAt: q.p.add(v(0, 0.010 * Math.sin(t * 0.9), 0)), dir: v(-g * 0.85, 0.10, 0.45), palm: v(-g * 0.15, 0.80, -0.55), pole: v(g, -0.7, -0.4), curl: 0.72, first: 0.55, thumb: 0.45 }) }
    else if (k === 'watch') { // lies open on the palm, close enough to read
      const q = this.on(H - 0.95, s ? 1.15 : 10.85, 0.135); this.put(w, s, { palmAt: q.p.add(v(0, 0.012 * Math.sin(t * 0.8), 0)), dir: v(-g * 0.90, 0.05, 0.42), palm: v(-g * 0.05, 0.74, 0.67), pole: v(g, -0.8, -0.35), curl: 0.30, first: 0.22, thumb: 0.05 })
    }
    else if (k === 'paddle') { // a sign on a stick, held up beside the head and turned now and then
      const S = this.S(s), up = v(g * 0.16, 0.98, 0.10).normalize(), turn = Math.PI * smooth(0.0, 0.5, t % 6) - Math.PI * smooth(3.0, 3.5, t % 6), dir = v(-g * 0.45, 0, 0.89), pn = v(-g * 0.89, 0, -0.45); dir.applyAxisAngle(up, 0.12 * Math.sin(turn))
      this.put(w, s, { palmAt: v(g * Math.max(f.wide + 0.02, Math.abs(S.x) + 0.62 * f.A), S.y - 0.10 + 0.006 * Math.sin(t * 1.7), S.z + 0.50 * f.A), dir, palm: pn, pole: v(g, -0.75, -0.3), curl: 0.82, first: 0.76, thumb: 0.8 })
    }
    else if (k === 'cane') { const S = this.S(s), y = f.G * 1.02; this.put(w, s, { palmAt: v(S.x + g * 0.10 * f.A, y, S.z + 0.62 * f.A), dir: v(-g * 0.1, -0.25, 0.95), palm: v(0, -1, -0.1), pole: v(g, -0.4, -0.7), curl: 0.8, thumb: 0.8, free: 1 }) }
    else if (k === 'book') { const q = this.on(H - 0.6, s ? 0.9 : 11.1, 0.16); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.75, 0.1, 0.65), palm: v(0, 1, -0.15), pole: v(g, -0.9, -0.2), curl: 0.12, thumb: -0.25 }) }
    else if (k === 'stamp') { const b = this.on(H - 0.5, s ? 0.7 : 11.3, 0.17), up = 0.10 + 0.012 * Math.sin(t * 0.9); this.put(w, s, { palmAt: b.p.add(v(g * 0.10, up, 0.02)), dir: v(-g * 0.80, -0.05, 0.55), palm: v(-g * 0.45, -0.25, -0.85), pole: v(g, -0.55, -0.35), curl: 0.78, first: 0.72, thumb: 0.8 }) }
    else if (k === 'bell') { // hangs from the fist, and every now and then somebody has to hear it
      const S = this.S(s), u = t % 8.8, loud = smooth(2.5, 2.8, u) * (1 - smooth(4.1, 4.4, u)), a = loud * 0.55 * Math.sin(t * 15), up = v(g * (0.18 + a), 0.97, 0.12).normalize(), pn = v(-g * 0.8, 0, -0.6); pn.addScaledVector(up, -pn.dot(up)).normalize(); const dir = v(0, 0, 0).crossVectors(up, pn).multiplyScalar(g)
      this.put(w, s, { palmAt: v(g * (Math.max(f.wide, Math.abs(S.x)) + 0.42 * f.A), S.y + lerp(-0.02, 0.16, loud) + 0.02 * loud * Math.abs(Math.sin(t * 15)), S.z + 0.50 * f.A), dir, palm: pn, pole: v(g, -0.8, -0.3), curl: 0.85, first: 0.8, thumb: 0.85 })
    }
    else if (k === 'pet') { // in the pocket, until she looks at it
      if (this.sight !== s || !f.pet) return this.habit(w, s, 'pocket', t)
      const e = Math.sin(t * 3.4); this.put(w, s, { palmAt: f.pet.clone().add(v(g * -0.012, 0.012 + 0.006 * e, -0.012 + 0.03 * e)), dir: v(g * 0.62, -0.45 + 0.12 * e, 0.64), palm: v(g * 0.1, -0.95, -0.25), pole: v(g, 0.3, -0.7), curl: 0.18, first: 0.1, thumb: 0.1 }); w.side += g * 0.24; w.root.y -= 0.045; w.root.x += g * 0.02; w.bend += 0.12
    }
    else if (k === 'shoulder') { // something long lies on the shoulder, its heavy end behind
      const S = this.S(s), up = v(g * 0.50, 0.72, -0.52).normalize(), pn = v(-g, 0, 0); pn.addScaledVector(up, -pn.dot(up)).normalize(); const dir = v(0, 0, 0).crossVectors(up, pn).multiplyScalar(g)
      this.put(w, s, { palmAt: v(S.x + g * 0.03, S.y - 0.125 + 0.004 * Math.sin(t * 1.4), S.z + 0.235), dir, palm: pn, pole: v(g * 0.8, -1, -0.15), curl: 0.8, thumb: 0.8 })
    }
    else if (k === 'count') { // one, two, three, where was I
      const u = (t * 0.62 + 0.3) % 5, n = Math.floor(u), q = this.on(H - 0.2, s ? 1.0 : 11.0, 0.17), e = 0.012 * Math.max(0, Math.sin((u % 1) * Math.PI * 2))
      this.put(w, s, { palmAt: q.p.add(v(g * 0.05, e, 0)), dir: v(-g * 0.42, 0.72, 0.42), palm: v(-g * 0.35, 0.40, -0.85), pole: v(g, -0.9, -0.15), curl: n >= 3 ? 0.05 : 0.92, first: n >= 2 ? 0.0 : 0.92, thumb: n >= 1 ? -0.2 : 0.7 })
    }
    else if (k === 'jar') { const q = this.on(H - 1.55, s ? 1.45 : 10.55, 0.175); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.9, -0.05, 0.25), palm: q.n.clone().negate().add(v(0, 0.5, 0)), pole: v(g, -0.35, -0.7), curl: 0.42, thumb: 0.0 }) }
    else if (k === 'offer') { // holds it out, thinks again, takes it back
      const u = t % 7.5, out = smooth(0.2, 0.9, u) * (1 - smooth(4.0, 4.6, u)), h = w.hands[s], q = this.on(H - 0.5, s ? 0.9 : 11.1, 0.075)
      this.reach(w, s, -0.02, -0.40, 0.78, [-0.22, 0.12, 0.95], [-0.15, 0.98, -0.1], 0.2, { pole: [0.7, -1, -0.1] })
      h.at.lerp(q.p.add(v(g * 0.05, -0.02, 0)), 1 - out); h.dir.lerp(v(-g * 0.85, 0.35, 0.35), 1 - out).normalize(); h.palm.lerp(v(-g * 0.2, 0.55, -0.8), 1 - out).normalize()
    }
    else if (k === 'hold') { const q = this.on(H - 0.9, s ? 1.1 : 10.9, 0.1); this.put(w, s, { palmAt: q.p, dir: v(-g * 0.55, 0.1, 0.8), palm: v(-g * 0.8, 0.45, -0.2), pole: v(g, -0.8, -0.4), curl: 0.7, thumb: 0.8 }) }
    else { // hanging: never quite straight, the hands a little in front
      const q = this.on(H - 2.2, s ? 2.7 : 9.3, 0), r = 0.012 * drift(t, s * 3 + 1), S = this.S(s), x = Math.max(Math.abs(q.p.x) + 0.05, Math.abs(S.x) + 0.10 * f.A)
      this.put(w, s, { palmAt: v(g * (x + r), S.y - 0.97 * f.A, S.z + 0.12 * f.A + r), dir: v(-g * 0.10, -0.95, 0.24), palm: v(-g * 0.95, -0.08, -0.15), pole: v(g * 0.55, 0, -1), curl: 0.32, first: 0.2, thumb: 0.25 })
    }
  }

  /** Standing: the weight on one leg, the hips over it, the shoulders the other way. */
  stand(w: Want, dt: number, t: number): void {
    const f = this.fit
    this.nextShift -= dt; if (this.nextShift < 0) { this.weight = -Math.sign(this.weight) * (0.55 + 0.4 * this.rand()); this.nextShift = 3 + this.rand() * 6 }
    const o = f.stance ?? {}, k = this.weight + drift(t, 5) * 0.12, S = k * (o.sway ?? 1)
    // the hip over the standing leg goes out and up, the shoulders lean the other way, the head comes back: one soft S
    w.root.set(S * 0.062, -0.016 - 0.012 * Math.abs(S) - (o.knees ?? 0), 0); w.roll = S * 0.085; w.side = -S * 0.185; w.tilt = S * 0.085 + 0.03 * drift(t, 6)
    w.turn = -S * 0.10 + 0.02 * drift(t, 9); w.twist = S * 0.17 + 0.02 * drift(t, 7); w.lean = o.lean ?? 0; w.bend = (o.bend ?? 0) + 0.015 * drift(t, 2)
    w.nod = (o.nod ?? 0) + 0.03 * drift(t, 3); w.look = 0.05 * drift(t, 4); w.shrug[0] = w.shrug[1] = 0
    for (const s of [0, 1] as Side[]) {
      const g = sgn(s), A = f.rig.rest[leg(s, FOOT)]!, on = Math.max(0, S * g), free = Math.max(0, -S * g), ft = w.feet[s]
      ft.at.copy(A); ft.at.x = A.x * (o.wide ?? 1) + g * (0.012 + 0.045 * free - 0.02 * on); ft.at.z += 0.075 * free; ft.yaw = g * ((o.out ?? 0.28) + 0.34 * free); ft.pitch = 0; ft.toe = 0; ft.pole = g * (0.1 + 0.25 * free)
    }
  }
  private walk(w: Want, dt: number, pace: number): void {
    const f = this.fit, V = Math.abs(pace), T = clamp(0.92 * Math.sqrt(f.G / 0.62) * (1.15 / Math.max(0.5, V)) ** 0.35, 0.55, 1.25), duty = 0.58
    this.phase = (this.phase + dt / T) % 1
    const a = (V * T * duty) / 2
    w.root.set(0, 0, 0); let load = 0
    for (const s of [0, 1] as Side[]) {
      const g = sgn(s), A = f.rig.rest[leg(s, FOOT)]!, u = (this.phase + (s ? 0.5 : 0)) % 1, ft = w.feet[s]
      ft.at.copy(A); ft.at.x = A.x * 0.62; ft.yaw = g * 0.12; ft.pole = g * 0.06
      if (u < duty) { const q = u / duty; ft.at.z = A.z + lerp(a, -a, q); const off = smooth(0.62, 1, q); ft.pitch = q < 0.14 ? -0.42 * (1 - q / 0.14) : off * 0.72; ft.toe = -off * 0.62; ft.at.y = A.y + off * 0.055 * f.G / 0.6 + (q < 0.14 ? 0.012 * (1 - q / 0.14) : 0); load += g * Math.sin(Math.PI * q) }
      else { const q = (u - duty) / (1 - duty), e = q * q * (3 - 2 * q); ft.at.z = A.z + lerp(-a, a, e); ft.at.y = A.y + (0.055 * (1 - e) + 0.085 * Math.sin(Math.PI * Math.min(1, q * 1.05))) * (f.G / 0.6); ft.pitch = lerp(0.85, -0.42, smooth(0.15, 0.95, q)); ft.toe = -0.5 * (1 - smooth(0, 0.4, q)) }
    }
    const c = this.phase * Math.PI * 2, bob = Math.cos(c * 2 + 0.9)
    const o = f.stance ?? {}, sway = o.sway ?? 1; w.root.y = -0.024 - 0.027 * bob * (f.G / 0.6) - (o.knees ?? 0) * 0.6; w.root.x = load * 0.030 * sway; w.roll = load * 0.050 * sway; w.turn = Math.cos(c) * 0.16; w.twist = -Math.cos(c) * 0.36; w.side = -load * 0.115 * sway; w.lean = 0.06 + V * 0.04 + (o.lean ?? 0) * 0.7; w.bend = 0.02 + (o.bend ?? 0) * 0.7 + 0.03 * Math.cos(c * 2 + 0.4)
    w.nod = (o.nod ?? 0) - 0.02 - 0.03 * Math.cos(c * 2 + 0.1); w.look = Math.cos(c) * 0.10; w.tilt = load * 0.06; w.shrug[0] = w.shrug[1] = 0
    for (const s of [0, 1] as Side[]) {
      const g = sgn(s), z = Math.cos(c + (s ? 0 : Math.PI) + 0.35), S = this.S(s), A = f.A, h = w.hands[s]
      h.at.copy(S).add(v(g * (0.20 * A + (this.on(f.torso.hole - 2.2, s ? 2.7 : 9.3, 0).p.x * g - Math.abs(S.x)) * 0.5), A * (-0.88 + 0.10 * Math.max(0, z)), A * (0.10 + 0.40 * z))); h.dir.set(-g * 0.15, -0.85, 0.35 + z * 0.35); h.palm.set(-g * 0.9, -0.1, -0.2); h.pole.set(g * 0.35, -0.1, -1); h.curl = 0.45; h.first = 0.35; h.thumb = 0.35; h.free = 0
    }
  }

  /** Fills in what this pose wants now; t is how long it has been going, T a clock that never stops. Gives back the face for it. */
  pose(p: Pose, w: Want, dt: number, t: number, T: number, pace: number, voice: number): MoodName {
    const mood = this.choose(p, w, dt, t, T, pace, voice)
    const up = p === 'wave' || p === 'cheer' || p === 'startle' || p === 'beckon' || p === 'dance' || p === 'talk'
    for (const s of [0, 1] as Side[]) {
      const f = this.fit.full[s], h = w.hands[s], g = sgn(s); if (!f) continue
      h.curl = f[0]; h.first = p === 'point' && f[3] !== 1 && h.first < 0.1 ? h.first : f[1]; h.thumb = f[2]
      // a long thing in a raised hand points up and away from the face, so the hand turns its back to the reader
      if (up && f[3] === 1 && h.at.y > this.S(s).y - 0.1 * this.fit.A && !(this.fit.busy[s] && (p === 'beckon'))) { const long = v(g * 0.62, 0.76, 0.18).normalize(), pn = v(-g * 0.15, 0.05, -1); pn.addScaledVector(long, -pn.dot(long)).normalize(); h.palm.copy(pn); h.dir.crossVectors(long, pn).multiplyScalar(g) }
    }
    return mood
  }
  /** Puts the weight on one leg on purpose: -1 the reader's left, 1 the right. */
  private onto(k: number): void { this.weight = k; this.nextShift = 1.2 }
  /** A foot that carries nothing: pushed out, back and up on its toes. */
  private toes(w: Want, s: Side, x: number, z: number, up: number): void { const f = w.feet[s]; f.at.x += sgn(s) * x; f.at.z += z; f.pitch = up; f.toe = -up * 0.8 }
  /** Can this hand do something else for a moment? A microphone stays at the mouth, a full tray stays level. */
  private loose(s: Side): boolean { return !this.stuck(s) && !(this.fit.busy[s] && this.fit.habit[s] === 'mic') }

  /** What talking hands do. A new one every second or two, and the whole body goes along. */
  private gesture(n: number, w: Want, k: number, beat: number, T: number): void {
    const L = this.lead, g = sgn(L), O: Side = L ? 0 : 1, free = this.loose(L), other = !this.fit.busy[O]
    switch (n % 6) {
      case 0: // here, look
        if (free) this.reach(w, L, 0.42, -0.30 + 0.05 * beat * k, 0.74, [0.30, 0.35, 0.88], [-0.25, 0.92, -0.2], 0.14, { pole: [0.6, -1, -0.3], thumb: -0.1 })
        w.lean += 0.07; w.side -= g * 0.08; w.root.x += g * 0.02; w.tilt += g * 0.05; break
      case 1: // who knows
        for (const s of [0, 1] as Side[]) if (s === L ? free : other) this.reach(w, s, 0.66, -0.26 + 0.03 * beat, 0.42, [0.72, 0.35, 0.5], [0, 0.92, 0.25], 0.08, { pole: [0.5, -1, -0.4], thumb: -0.2 })
        w.shrug[0] += 0.34; w.shrug[1] += 0.34; w.tilt += g * 0.15; w.lean -= 0.04; w.nod += 0.03; break
      case 2: // now listen
        if (free) this.reach(w, L, 0.36, 0.20 + 0.04 * beat * k, 0.52, [0.05, 0.98, 0.12], [-0.1, 0.05, 1], 1, { pole: [0.8, -1, -0.2], first: -0.02, thumb: 0.5 })
        w.lean += 0.09; w.bend += 0.05; w.nod -= 0.06; w.shrug[L] += 0.14; w.tilt -= g * 0.07; break
      case 3: // me? well
        if (free) this.habit(w, L, 'chest', T)
        w.bend -= 0.05; w.lean -= 0.03; w.tilt += g * 0.11; w.side += g * 0.05; break
      case 4: { // first this, then that
        const c = Math.abs(Math.sin(T * 5.4)); if (free) this.reach(w, L, 0.22 + 0.12 * Math.sin(T * 2.7), -0.36 + 0.20 * c, 0.78, [-0.1, 0.16, 1], [-1, 0.1, 0], 0.04, { pole: [0.6, -1, -0.3], thumb: -0.1 })
        w.lean += 0.06; w.nod += 0.05 * (1 - c); break
      }
      default: // this big
        if (free) this.reach(w, L, 0.80, 0.42 + 0.04 * beat, 0.22, [0.66, 0.74, 0.1], [-0.3, 0.35, 0.88], 0.04, { pole: [0.6, -1, -0.2], thumb: -0.25 })
        w.side += g * 0.15; w.bend -= 0.08; w.lean -= 0.03; w.nod -= 0.07; w.shrug[L] += 0.12
    }
  }

  private choose(p: Pose, w: Want, dt: number, t: number, T: number, pace: number, voice: number): MoodName {
    const f = this.fit, L = this.lead, O: Side = L ? 0 : 1, g = sgn(L), beat = Math.sin(T * 5.1) * 0.5 + Math.sin(T * 3.3 + 1) * 0.5, now = this.moment(T), heavy = 1 - f.heft * 0.5
    const at: Sight = p === 'idle' || p === 'sit' || p === 'lean' || p === 'carry' ? now[1] : p === 'work' ? (T % 6.4 < 4.6 ? L : 'you') : p === 'point' ? (t % 4.2 < 1.3 ? 'off' : 'you') : p === 'think' ? (T % 5.2 < 3.4 ? 'up' : 'you') : 'you'
    this.see(at)
    if (p === 'walk' || Math.abs(pace) > 0.05) { this.walk(w, dt, pace || 1); for (const s of [0, 1] as Side[]) if (f.busy[s]) this.habit(w, s, f.habit[s], T); return f.mood }
    if (p !== 'talk') this.near += (0 - this.near) * Math.min(1, dt * 4)
    if (p === 'wave' || p === 'think' || p === 'beckon') this.onto(-g); else if (p === 'lean') this.onto(g)
    this.stand(w, dt, T); this.habit(w, 0, f.habit[0], T); this.habit(w, 1, f.habit[1], T)
    const own = f.own?.[p]; if (own) return own(this, w, T, t)
    switch (p) {
      case 'idle': return now[0]
      case 'talk': {
        this.near += (1 - this.near) * Math.min(1, dt * 6)
        const k = 0.4 + 0.6 * voice; this.gesture(Math.floor(T / 1.75), w, k, beat, T)
        w.nod += 0.05 * beat * k; w.bend += 0.02 * beat * k; w.turn += 0.05 * Math.sin(T * 0.9); return f.mood
      }
      case 'point': { // one straight line from the heel behind to the tip of the finger
        const s: Side = f.busy[1] && !this.stuck(0) ? 0 : 1, q = sgn(s), b: Side = s ? 0 : 1, tap = Math.max(0, Math.sin(t * 5)) * (t % 3 < 1.2 ? 1 : 0)
        this.reach(w, s, 0.90 + 0.05 * tap, 0.17 + 0.02 * tap, 0.30, [0.93, 0.17, 0.32], [0, -1, 0.15], 1, { pole: [0.2, -1, -0.3], first: -0.02, thumb: 0.55 })
        w.root.set(q * 0.085, -0.045, 0.01); w.turn = q * 0.36; w.twist = q * 0.20; w.roll = -q * 0.05; w.side = -q * 0.15; w.tilt = q * 0.10; w.lean += 0.05; w.shrug[s] += 0.12
        const F = w.feet[s], B = w.feet[b]; F.at.copy(f.rig.rest[leg(s, FOOT)]!); F.at.x += q * 0.09; F.yaw = q * 0.95; B.at.copy(f.rig.rest[leg(b, FOOT)]!); B.at.x -= q * 0.10; B.at.z -= 0.05; B.yaw = q * 0.55; B.pitch = 0.5; B.toe = -0.42
        if (!f.busy[b]) this.habit(w, b, 'hip', T); return 'grin'
      }
      case 'wave': { // up on the toes behind that arm
        const s = L, q = sgn(s), e = Math.sin(T * 8.2), k = smooth(0.1, 0.45, t)
        this.reach(w, s, this.beside(s, 0.40) + 0.26 + 0.14 * e * k, 0.74 - 0.05 * Math.abs(e), 0.20, [0.06 + 0.48 * e * k, 0.95, 0], [0, 0, 1], 0.02, { pole: [1, -0.35, -0.15], thumb: -0.3 })
        w.side += q * 0.17; w.tilt = -q * 0.02; w.bend -= 0.05; w.shrug[s] += 0.24; w.root.y += 0.010 + 0.005 * e; this.toes(w, s, 0.05, -0.09, 0.62); return 'grin'
      }
      case 'cheer': { // deep down, up, and everything flies
        const c = T * 1.18, u = c % 1, side = Math.floor(c) % 2 ? 1 : -1, down = smooth(0, 0.13, u) * (1 - smooth(0.19, 0.30, u)) + 0.75 * smooth(0.74, 0.80, u) * (1 - smooth(0.86, 1, u)), air = Math.max(0, Math.sin(Math.PI * clamp((u - 0.27) / 0.50))), high = smooth(0.16, 0.32, u) * (1 - 0.35 * smooth(0.76, 0.92, u))
        w.root.set(side * 0.03 * air, air * 0.21 * heavy - down * 0.13 * (f.G / 0.6), 0); w.bend = 0.24 * down - 0.17 * air; w.nod = 0.03 - 0.16 * air - 0.10 * down; w.roll = side * 0.07 * air; w.side = side * 0.12 * air; w.tilt = -side * 0.08 * air; w.turn = side * 0.12 * air; w.twist = 0
        for (const s of [0, 1] as Side[]) {
          const q = sgn(s), ft = w.feet[s], kick = q === side; ft.at.copy(f.rig.rest[leg(s, FOOT)]!); ft.at.x += q * (0.02 + 0.07 * air * (kick ? 1 : 0.2)); ft.at.y += air * 0.21 * heavy * (kick ? 1.35 : 1.0); ft.at.z += kick ? -0.16 * air : 0.05 * air; ft.pitch = air * (kick ? 1.15 : 0.55); ft.toe = -0.3 * air; ft.yaw = q * (0.3 + 0.25 * down)
          if (!this.stuck(s)) this.reach(w, s, this.beside(s, 0.46) + 0.12 * high - 0.12 * down, lerp(-0.35, 0.80, high) - 0.12 * down, 0.14 + 0.12 * down, [0.35, 0.93, 0], [-0.15, 0.05, 0.98], s === L ? 0.95 : 0.03, { pole: [1, -0.45, -0.2], thumb: s === L ? 0.8 : -0.3 })
          w.shrug[s] = 0.26 * high
        }
        return 'beam'
      }
      case 'work': {
        const a = T * 3.1
        for (const s of [0, 1] as Side[]) { if (f.busy[s] && f.habit[s] !== 'mic') { this.habit(w, s, f.habit[s], T); continue } const q = this.on(f.torso.hole - 0.7, s ? 0.95 : 11.05, 0.13), c = s === L ? 1 : 0.3; this.put(w, s, { palmAt: q.p.add(v(Math.cos(a) * 0.035 * c, Math.sin(a) * 0.03 * c, Math.sin(a * 0.5) * 0.02 * c)), dir: v(-sgn(s) * 0.55, 0.05, 0.85), palm: v(-sgn(s) * 0.75, -0.5, -0.2), pole: v(sgn(s), -0.8, -0.4), curl: s === L ? 0.6 : 0.45, first: 0.4, thumb: 0.6 }) }
        w.bend += 0.17; w.nod += 0.12 + 0.03 * Math.sin(a * 0.5); w.tilt += g * 0.10; w.lean += 0.03; return 'busy'
      }
      case 'asleep': { // sinks and sinks, and catches itself
        const u = (T * 0.15) % 1, sink = u < 0.86 ? (u / 0.86) ** 1.6 : 1 - smooth(0.86, 0.90, u), b = Math.sin(T * 1.05)
        w.bend = 0.12 + 0.16 * sink + 0.02 * b; w.nod = 0.16 + 0.16 * sink + 0.02 * b; w.tilt = g * (0.12 + 0.20 * sink); w.side = -g * (0.06 + 0.15 * sink); w.lean += 0.04 * sink; w.root.y -= 0.015 + 0.045 * sink; w.breath = b * 1.6; w.shrug[0] = w.shrug[1] = -0.05
        for (const s of [0, 1] as Side[]) if (!f.busy[s]) this.reach(w, s, 0.14, -0.96, 0.10 + 0.10 * sink, [0, -0.98, 0.2], [-0.95, 0, -0.1], 0.35, { pole: [0.4, 0, -1] }); return 'asleep'
      }
      case 'sit': {
        const y = f.seat, H = f.rig.rest[leg(0, THIGH)]!.y, th = H - f.rig.rest[leg(0, SHIN)]!.y
        w.root.set(0, y - H + 0.05, 0); w.roll = 0; w.side = g * 0.05 + 0.03 * drift(T, 1); w.lean = -0.06; w.bend = 0.10 + 0.02 * drift(T, 2); w.tilt = -g * 0.06
        for (const s of [0, 1] as Side[]) {
          const ft = w.feet[s], q = sgn(s), A = f.rig.rest[leg(s, FOOT)]!; ft.at.set(A.x + q * 0.03, A.y, th * 0.92 + 0.03 * s); ft.yaw = q * 0.22; ft.pole = q * 0.12
          const held = f.full[s]
          if (held && !f.busy[s]) { // what a hand holds stands on the knee
            const up = v(q * 0.12, 0.98, 0.14).normalize(), pn = v(-q * 0.8, 0, -0.6); pn.addScaledVector(up, -pn.dot(up)).normalize(); const dir = v(0, 0, 0).crossVectors(up, pn).multiplyScalar(q)
            this.put(w, s, { palmAt: v(A.x + q * 0.07, y + (held[3] < 0 ? 0.30 : 0.20), th * 0.80), dir, palm: pn, pole: v(q, -0.3, -0.6), curl: held[0], free: 1 })
          }
          else if (!f.busy[s]) { const K = v(A.x + q * 0.02, y + 0.10, th * 0.72), h = w.hands[s]; h.at.copy(K).add(v(q * 0.01, 0.045, -0.05)); h.dir.set(-q * 0.15, -0.30, 0.95); h.palm.set(0, -1, -0.2); h.pole.set(q, -0.1, -0.5); h.curl = 0.3; h.first = 0.25; h.thumb = 0.1; h.free = 1 }
        }
        w.nod += 0.02; return now[0]
      }
      case 'cold': { // makes itself small, stamps, blows
        const sh = Math.sin(T * 38) * (0.4 + 0.6 * Math.max(0, Math.sin(T * 0.9))), st = (T * 2.6) % 6, up = Math.max(0, Math.sin(Math.PI * clamp(st % 1))) * (st < 3 ? 1 : 0), on: Side = Math.floor(st) % 2 ? 1 : 0
        for (const s of [0, 1] as Side[]) { if (f.busy[s]) continue; const q = sgn(s), rub = 0.05 * Math.sin(T * 9 + s * 2), a = this.on(f.torso.hole - (s === L ? 0.35 : 0.75) + rub, s ? 10.65 : 1.35, s === L ? 0.085 : 0.045); this.put(w, s, { palmAt: a.p, dir: v(-q * 0.93, 0.20, -0.10), palm: a.n.clone().negate(), pole: v(q * 1, -0.75, -0.25), curl: 0.22, thumb: 0.05 }) }
        w.shrug[0] = w.shrug[1] = 0.48; w.bend = 0.24 + (f.stance?.bend ?? 0) * 0.5; w.nod = -0.04; w.lean = 0.04; w.side = -g * 0.05; w.roll = 0; w.tilt = g * 0.07; w.root.y = -0.045; w.root.x = 0.0018 * sh; w.twist = 0.008 * sh
        for (const s of [0, 1] as Side[]) { const ft = w.feet[s]; ft.at.copy(f.rig.rest[leg(s, FOOT)]!); ft.at.x *= 0.72; ft.yaw = -sgn(s) * 0.12; if (s === on) { ft.at.y += 0.055 * up; ft.pitch = 0.3 * up } } return 'cold'
      }
      case 'think': {
        const c = f.chin, tap = Math.max(0, Math.sin(T * 6.5)) * (T % 4 < 1.6 ? 1 : 0)
        if (!f.busy[L]) this.put(w, L, { palmAt: v(g * 0.045, c.y - 0.055, c.z + 0.012), dir: v(-g * 0.45, 0.86, -0.1), palm: v(-g * 0.35, 0.25, -0.9), pole: v(g * 1, -0.9, -0.25), curl: 0.62, first: 0.18 + 0.12 * Math.max(0, Math.sin(T * 2.6)), thumb: 0.1 })
        if (!f.busy[O]) { const q = this.on(f.torso.hole - 0.6, O ? 11.6 : 0.4, 0.05); this.put(w, O, { palmAt: q.p, dir: v(-sgn(O), 0.1, 0.15), palm: v(0, 0.75, -0.6), pole: v(sgn(O), -0.9, -0.2), curl: 0.45 }) }
        w.tilt = g * 0.19; w.nod -= 0.08; w.look -= g * 0.16; w.bend -= 0.05; w.lean -= 0.04; w.feet[L].at.x += g * 0.05; w.feet[L].at.z += 0.05; w.feet[L].pitch = -0.28 * tap; return 'think'
      }
      case 'dance': {
        const b = (T * 1.95) % 2, u = b % 1, side = b < 1 ? 1 : -1, hop = Math.sin(Math.PI * u), k = heavy + 0.12
        w.root.set(side * 0.095 * hop * k, -0.075 + hop * 0.085 * k, 0); w.roll = side * 0.18 * hop * k; w.side = -side * 0.36 * hop * k; w.turn = side * 0.22 * hop; w.twist = -side * 0.35 * hop; w.tilt = side * 0.24 * hop; w.nod = -0.08 + 0.10 * (1 - hop); w.bend = 0.03
        for (const s of [0, 1] as Side[]) {
          const q = sgn(s), on = q === side, ft = w.feet[s]; ft.at.copy(f.rig.rest[leg(s, FOOT)]!); ft.at.x += q * 0.02; ft.yaw = q * 0.35; if (!on) { ft.at.x += q * 0.10 * hop; ft.at.y += hop * 0.15 * k; ft.at.z += hop * 0.06; ft.pitch = 0.7 * hop; ft.toe = -0.2 * hop }
          if (!this.stuck(s)) this.reach(w, s, on ? 0.50 : 0.62, on ? 0.34 + 0.46 * hop : -0.10 - 0.30 * hop, 0.28, [0.45, on ? 0.88 : -0.15, 0.35], [0, on ? 0.1 : -0.9, on ? 0.95 : 0.1], 0.10, { pole: [0.9, -0.9, -0.2], thumb: -0.15 }); w.shrug[s] = on ? 0.14 * hop : 0
        }
        return 'grin'
      }
      case 'startle': { // everything jumps back at once and stays there, shaking
        const j = Math.exp(-t * 4.2), hop = Math.max(0, Math.sin(Math.PI * clamp(t / 0.30))) * 0.14 * heavy, sh = 0.004 * Math.sin(T * 34) * smooth(0.5, 0.9, t)
        w.root.set(-g * 0.05 + sh, hop - 0.045, -0.09 - 0.05 * j); w.lean = -0.23 - 0.10 * j; w.bend = -0.04 + 0.10 * (1 - j); w.nod = 0.06; w.tilt = -g * 0.08; w.side = g * 0.10; w.roll = 0; w.turn = -g * 0.18; w.twist = g * 0.12; w.shrug[0] = w.shrug[1] = 0.46
        for (const s of [0, 1] as Side[]) {
          const front = s === L, q = sgn(s), ft = w.feet[s]
          if (!this.stuck(s)) this.reach(w, s, front ? 0.52 : 0.60, front ? 0.20 + 0.16 * j : 0.46 + 0.18 * j, front ? 0.60 : 0.22, [0.30, 0.92, 0.1], [0.1, 0.0, 1], -0.05, { pole: [1, -0.7, -0.3], thumb: -0.4 }); else w.hands[s].at.y -= 0.05
          ft.at.copy(f.rig.rest[leg(s, FOOT)]!); ft.at.y += hop * 1.1 + (front ? 0.05 + 0.07 * j : 0); ft.at.x += q * 0.05; ft.at.z += front ? 0.15 : -0.07; ft.pitch = front ? -0.45 : 0.15 * j; ft.yaw = q * 0.35
        }
        return 'gasp'
      }
      case 'carry': { for (const s of [0, 1] as Side[]) { const q = this.on(f.torso.hole - 1.0, s ? 1.35 : 10.65, 0.15); this.put(w, s, { palmAt: q.p, dir: v(-sgn(s) * 0.35, 0.05, 0.95), palm: v(-sgn(s) * 0.55, 0.85, 0), pole: v(sgn(s), -0.7, -0.6), curl: 0.42, thumb: 0.3 }) } w.lean -= 0.09; w.bend -= 0.05; w.root.z += 0.03; w.root.y -= 0.03; return now[0] }
      case 'lean': {
        const ft = w.feet[O], A = f.rig.rest[leg(L, FOOT)]!
        w.root.set(g * 0.12, -0.02, 0); w.roll = g * 0.06; w.side = -g * 0.30; w.tilt = g * 0.16; ft.at.x = A.x * 1.5; ft.at.z += 0.12; ft.yaw = -g * 0.1; ft.pitch = 0.5; ft.toe = -0.4; w.feet[L].yaw = g * 0.35
        if (!f.busy[O]) this.habit(w, O, f.full[O] ? f.habit[O] : 'hip', T); if (!f.busy[L]) this.habit(w, L, f.full[L] ? f.habit[L] : 'pocket', T); return f.mood === 'stern' ? 'doubt' : 'smirk'
      }
      case 'beckon': { // comes from far out and high, scoops the air in
        const u = (T * 1.25) % 1, on = (T % 3.6) < 2.4 ? 1 : 0.12, c = (0.5 - 0.5 * Math.cos(u * Math.PI * 2)) * on
        if (this.loose(L)) this.reach(w, L, 0.74 - 0.42 * c, 0.44 - 0.52 * c, 0.42 + 0.14 * c, [0.35 - 0.5 * c, 0.85 - 0.5 * c, 0.35], [-0.2, 0.3, 0.9 - 1.8 * c], 0.05 + 0.55 * c, { pole: [0.8, -1, -0.1], thumb: 0 })
        w.lean += 0.08 + 0.03 * c; w.bend += 0.06 + 0.05 * c; w.tilt = g * 0.16; w.side += g * 0.04 - g * 0.10 * c; w.shrug[L] += 0.14 * (1 - c); w.nod -= 0.03; this.toes(w, L, 0.04, -0.10, 0.5); return 'grin'
      }
    }
  }
}
export const lengths = (r: Rig): { A: number; G: number } => { const d = (a: number, b: number): number => r.rest[a]!.distanceTo(r.rest[b]!); return { A: d(arm(1, UP), arm(1, ELB)) + d(arm(1, ELB), arm(1, HAND)), G: d(leg(1, THIGH), leg(1, SHIN)) + d(leg(1, SHIN), leg(1, FOOT)) } }
