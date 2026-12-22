/**
 * The cats of the town. They sit on walls, benches and roofs and watch the street. A real cat holds its head still for
 * seconds and then turns it in a quarter of one, its ears go their own way, the tip of its tail swings now and then,
 * and whoever comes close and stays gets a slow blink (docs/research/real/cat.md).
 */
import { Matrix4, Vector3, type Mesh, type PerspectiveCamera } from 'three'
import type { Ink } from '../render/ink'
import { PAINT, PLAIN } from '../render/paint/names'
import { DARK, Dressed, PART, RoundPen, type Piece } from './dressed'
import { arc, rng, Sink, type V3 } from './pen'
import { TAU } from './strip'

/** where one sits: in the world, metres along the street and back from its front edge, how big it is and which way it looks */
export interface Seat { at: V3; s: number; back: number; size: number; yaw: number; zone: number }

const B = { body: 0, head: 1, eyes: 2, earL: 3, earR: 4, tail: 5 } as const
/** the tail lies round its feet: from the rump to the tip */
const TAIL: V3[] = [[0.02, 0.036, -0.13], [0.09, 0.032, -0.135], [0.15, 0.03, -0.09], [0.174, 0.029, -0.015], [0.158, 0.029, 0.065], [0.11, 0.028, 0.12], [0.045, 0.027, 0.148]]
const BONES = B.tail + TAIL.length - 1
const HEAD = new Vector3(0, 0.318, 0.066), EAR = new Vector3(0.05, 0.088, 0.012)
/** fur, and the white of its chest and paws */
const FUR: [fur: string, white: string][] = [['#2c2529', '#e3d2ae'], ['#b8692f', '#e7cf9f'], ['#7d7067', '#ddcba6'], ['#2c2529', '#2c2529'], ['#dcc598', '#efe0c0']]

function draw(sink: Sink, seed: number): Piece[] {
  const p = new RoundPen(sink), r = rng(seed), [fur, white] = r.pick(FUR), pieces: Piece[] = []
  const on = (bone: number, part: number, dark: number, line: number, what: () => void): void => { pieces.push({ from: sink.count, bone, part, dark, line }); p.free(0, 0, 0); what() }
  const coat = (c = fur): unknown => p.ink(c, PAINT.weave), flat = (c: string): unknown => p.ink(c, PLAIN)
  const blob = (at: V3, wide: number, k: V3, seg = 12): void => p.group(() => { p.move(...at); p.scale(...k); p.ball(0, 0, 0, wide, { seg, rings: Math.max(5, seg - 4) }) })
  on(B.body, PART.trunk, DARK.round, 4, () => {
    coat(); p.group(() => { p.move(0, 0, -0.045); p.rx(0.2); p.scale(1, 1, 1.12); p.lathe([[0.075, 0], [0.122, 0.022], [0.134, 0.08], [0.12, 0.15], [0.096, 0.21], [0.076, 0.262], [0.05, 0.3], [0, 0.31]], 18) })
    coat(white); blob([0, 0.2, 0.058], 0.058, [1, 1.45, 0.8])
  })
  for (const q of [-1, 1]) {
    on(B.body, q < 0 ? PART.legL : PART.legR, DARK.limb, 3, () => { coat(); blob([q * 0.093, 0.075, -0.005], 0.076, [0.62, 1, 1.15]); coat(white); blob([q * 0.1, 0.02, 0.085], 0.03, [1, 0.62, 1.5], 9) }) // the thigh, and the hind foot under it
    on(B.body, q < 0 ? PART.armL : PART.armR, DARK.limb, 3, () => { coat(); p.tube([[q * 0.036, 0.19, 0.06], [q * 0.038, 0.1, 0.088], [q * 0.039, 0.03, 0.1]], t => 0.031 - 0.007 * t, 9); coat(white); blob([q * 0.04, 0.021, 0.112], 0.031, [1, 0.68, 1.3], 9) })
  }
  on(B.head, PART.head, DARK.calm, 4, () => {
    coat(); blob([0, 0.03, 0.01], 0.083, [1.14, 0.94, 0.98], 14); for (const q of [-1, 1]) blob([q * 0.052, 0.006, 0.034], 0.044, [1, 0.85, 1])
    coat(white); blob([0, 0.002, 0.072], 0.037, [1.15, 0.74, 0.8]); flat('#c98d78'); blob([0, 0.017, 0.101], 0.011, [1.2, 0.8, 0.8], 7)
  })
  on(B.eyes, PART.head, DARK.never, 0, () => { // big and round at night, with a narrow black slit
    for (const q of [-1, 1]) p.group(() => { p.ry(q * 0.44); p.rz(q * 0.14); flat('#d8b24a'); p.poly(arc(0, 0, 0.0215, 0, TAU, 14, 0.0195), 0.088); flat('#17100e'); p.poly(arc(-q * 0.001, 0, 0.0095, 0, TAU, 10, 0.0165), 0.0905) })
  })
  for (const [bone, q] of [[B.earL, -1], [B.earR, 1]] as const) on(bone, PART.head, DARK.calm, 3, () => { coat(); p.scale(1, 1, 0.5); p.lathe([[0.037, -0.012], [0.03, 0.022], [0.015, 0.05], [0, 0.066]], 10); flat('#c98d78'); p.poly([[-0.019 + q * 0.003, 0.004], [0.019 + q * 0.003, 0.004], [q * 0.002, 0.046]], 0.037) })
  for (let i = 0; i + 1 < TAIL.length; i++) on(B.tail + i, PART.thing, DARK.limb, 4, () => {
    const a = TAIL[i]!, b = TAIL[i + 1]!, w = 0.029 - 0.0016 * i, tip = i + 2 === TAIL.length; coat(tip ? white : fur)
    p.tube([[0, 0, 0], [b[0] - a[0], b[1] - a[1], b[2] - a[2]]], w, 9); blob([0, 0, 0], w, [1, 1, 1], 9); if (tip) blob([b[0] - a[0], b[1] - a[1], b[2] - a[2]], w, [1, 1, 1], 9)
  })
  return pieces
}

const M = Array.from({ length: BONES }, () => new Matrix4()), A = new Matrix4(), X = new Matrix4(), Z = new Matrix4()
const turn = (nod: number, side: number, tilt: number): Matrix4 => A.makeRotationY(side).multiply(X.makeRotationX(nod)).multiply(Z.makeRotationZ(tilt))
/** how far through something that starts every `every` seconds and lasts `long`: 0 .. 1, and 0 the rest of the time */
const moment = (t: number, every: number, long: number): number => { const u = t % every; return u < long ? u / long : 0 }

export class Cat {
  readonly at: Vector3
  private body: Dressed
  private t: number
  /** which way its head points, how fast that changes, where to, and how long it still holds it there */
  private side = 0; private speed = 0; private to = 0; private hold = 0; private nod = 0
  /** how long somebody has been close */
  private near = 0
  constructor(ink: Ink, private seat: Seat, private seed: number) {
    const sink = new Sink(); this.body = new Dressed(ink, sink, draw(sink, seed), BONES); this.at = new Vector3(...seat.at); this.t = seed * 7.3
  }
  get mesh(): Mesh { return this.body.mesh }
  get tall(): number { return 0.45 * this.seat.size }

  update(dt: number, who: Vector3, camera: PerspectiveCamera): void {
    this.t += dt; const t = this.t, h = Math.min(dt, 1 / 30), k = this.seat.size
    // It watches whoever is near. Otherwise it looks somewhere else every few seconds
    const x = who.x - this.at.x, z = who.z - this.at.z, far = Math.hypot(x, z); let a = Math.atan2(x, z) - this.seat.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.near = far < 2.2 ? this.near + dt : 0
    if (far < 7) this.to = Math.max(-1.25, Math.min(1.25, a)); else if ((this.hold -= dt) < 0) { this.hold = 2 + 4 * Math.abs(Math.sin(t * 5.1)); this.to = 1.1 * Math.sin(t * 3.7 + this.seed) }
    this.speed += ((this.to - this.side) * 260 - this.speed * 28) * h; this.side += this.speed * h
    this.nod += ((far < 7 ? Math.max(-0.4, Math.min(0.5, Math.atan2(this.at.y + 0.35 * k - who.y, Math.max(0.6, far)))) : 0.05) - this.nod) * Math.min(1, dt * 9)
    const breath = Math.sin(t * 2.2), swish = moment(t, 5.3, 1.5), ear = moment(t + 1.7, 6.1, 0.24), other = moment(t, 9.7, 0.24)
    M[B.body]!.makeRotationY(this.seat.yaw).setPosition(this.at).multiply(A.makeScale(k * (1 + 0.008 * breath), k, k * (1 + 0.014 * breath)))
    M[B.head]!.copy(M[B.body]!).multiply(A.makeTranslation(HEAD.x, HEAD.y + 0.002 * breath, HEAD.z)).multiply(turn(this.nod, this.side, 0.08 * Math.sin(t * 0.31 + this.seed)))
    // a blink takes a seventh of a second, the slow one for a friend a whole second
    const love = this.near > 1.5 ? moment(this.near - 1.5, 6.5, 1.1) : 0, shut = love ? Math.min(1, 2.6 * Math.sin(love * Math.PI)) : moment(t, 5.9, 0.15) ? 1 : 0
    M[B.eyes]!.copy(M[B.head]!).multiply(A.makeTranslation(0, 0.042, 0.01)).multiply(A.makeScale(1, 1 - 0.92 * shut, 1))
    for (const [bone, q, flick] of [[B.earL, -1, ear], [B.earR, 1, other]] as const) M[bone]!.copy(M[B.head]!).multiply(A.makeTranslation(q * EAR.x, EAR.y, EAR.z)).multiply(turn(-0.08, q * (0.25 + 0.75 * Math.sin(flick * Math.PI)), -q * 0.26))
    // the tail: the swing starts in the middle and runs out into the tip, which also lifts
    for (let i = 0; i + 1 < TAIL.length; i++) {
      const at = TAIL[i]!, from = i ? TAIL[i - 1]! : [0, 0, 0], loose = Math.max(0, i - 2) / 3, w = loose * (0.05 * Math.sin(t * 1.1 - i * 0.5) + 0.42 * Math.sin(swish * Math.PI) * Math.sin(swish * TAU * 1.5 - i * 0.6))
      M[B.tail + i]!.copy(M[i ? B.tail + i - 1 : B.body]!).multiply(A.makeTranslation(at[0] - from[0]!, at[1] - from[1]!, at[2] - from[2]!)).multiply(turn(0, w, -0.16 * loose * Math.sin(swish * Math.PI)))
    }
    this.body.pose(M); this.body.light(this.at, this.tall, { time: t, zone: this.seat.zone, camera, s: this.seat.s, back: this.seat.back })
  }
  dispose(): void { this.body.dispose() }
}
