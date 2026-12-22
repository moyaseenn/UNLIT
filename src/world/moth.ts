/**
 * The Great Moth that sits on a gate. It's the same animal as the small ones round our lantern (life/moth), as wide as a
 * house: the same fur, the same wings that bend, the same light through them. Every gate has its own kind (life/moth/great.ts).
 * What's here is how it behaves: how it breathes, how it shows its eyes, how it takes a hit, how it warms up and flies home.
 *
 *   wake.value     0 asleep, only ink and moonlight, 1 its own colours, lit from the lamps at its feet
 *   lid(n, to)     an eye opens (0) or shuts (1). 0 hind left, 1 hind right, 2 front left, 3 front right, 4 its own face
 *   eyeAt(n, out)  where that eye is right now
 *   hit(n)         something struck eye n: it jerks back
 *   see            what it looks at: the lantern
 */
import { Color, Euler, Group, Quaternion, Vector3, Vector4, type IUniform } from 'three'
import type { Ink } from '../render/ink'
import { Flock, type Moth } from './life/moth/flock'
import { familyOf, greatOf } from './life/moth/great'
import { HINGE } from './life/moth/kinds'
import { mothMaterial } from './life/moth/look'
import { sheetOf } from './life/paper'

const TAU = Math.PI * 2, mix = (a: number, b: number, t: number): number => a + (b - a) * t, colour = (h: string): Vector3 => { const c = new Color(h).convertLinearToSRGB(); return new Vector3(c.r, c.g, c.b) }
/** nose up, its back towards the street */
const ON_WALL = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2).premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2))
const V = new Vector3(), Q = new Quaternion(), E = new Euler()

export class GreatMoth {
  /** where its middle is, and which way the wall behind it looks. turn: how it's turned in the air instead, while it flies */
  readonly group = new Group(); readonly turn = new Quaternion(); flying = false
  readonly wake: IUniform<number> = { value: 0 }; readonly see = new Vector3(); readonly span: number
  private flock: Flock; private m: Moth; private it; private lids = [1, 1, 1, 1, 1].map(now => ({ now, to: now })); private pain = 0; private last = 0; private phase = 0
  private u: { uPose: IUniform<Vector4>; uEye: IUniform<Vector4[]>; uLid: IUniform<number[]>; uLidCol: IUniform<Vector3>; uIris: IUniform<Vector3>; uFoot: IUniform<Vector3>; uSee: IUniform<Vector3>; uWake: IUniform<number> }

  constructor(ink: Ink, id: string) {
    const { id: own, it } = greatOf(id), c = colour(it.lid); this.it = it; this.span = it.span
    this.u = { uPose: { value: new Vector4() }, uEye: { value: [new Vector4(...it.eyes.fore, 0), new Vector4(...it.eyes.hind, 0)] }, uLid: { value: [1, 1, 1, 1, 1] }, uLidCol: { value: c }, uIris: { value: colour(it.iris) }, uFoot: { value: new Vector3(0, -0.62, 0.78) }, uSee: { value: new Vector3() }, uWake: this.wake }
    this.flock = new Flock(mothMaterial(ink, sheetOf(`great-${own}`, [c.x * 200, c.y * 200, c.z * 200]), this.u, familyOf(it)), 1, 'big')
    this.m = { x: 0, y: 0, z: 0, size: it.span, turn: [0, 0, 0, 1], beat: 0, open: 0, middle: 0.1, folded: 1, kind: 0, seed: 0.3, sits: 1, awake: 0 }
    this.group.add(this.flock.mesh)
  }
  lid(n: number, to: number, now = false): void { const e = this.lids[n]; if (!e) return; e.to = to; if (now) e.now = to }
  hit(): void { this.pain = 1 }
  /** Where an eye is in the world. The same sum as in life/moth/look.ts, without the bending */
  eyeAt(n: number, out: Vector3): Vector3 {
    const m = this.m, size = m.size; this.place()
    if (n > 3) out.set(0.118, 0.03, 0); else {
      const hind = n < 2, side = n % 2 ? 1 : -1, [x, y] = hind ? this.it.eyes.hind : this.it.eyes.fore, h = hind ? HINGE.hind : HINGE.fore, s = this.it.kind.sits, rad = Math.PI / 180, a = TAU * (m.beat - (hind ? 0.07 : 0))
      const up = mix(m.middle + m.open * (hind ? 0.82 : 1) * Math.cos(a), (hind ? s[3] : s[1]) * rad, m.folded), sweep = mix(-0.28 * m.open * Math.cos(a - 0.5) - (hind ? 0.06 : 0), (hind ? s[2] : s[0]) * rad, m.folded) + (1 - m.folded) * (hind ? this.u.uPose.value.y : this.u.uPose.value.x), c = Math.cos(sweep), k = Math.sin(sweep)
      out.set(h[0] + x * k + y * c, h[1] + 0.026 * m.folded + Math.sin(up) * (x * c - y * k), (h[2] + Math.cos(up) * (x * c - y * k)) * side)
    }
    return out.multiplyScalar(size).applyQuaternion(Q.set(...m.turn)).add(V.set(m.x, m.y, m.z))
  }
  private place(): void { const m = this.m, g = this.group; g.updateWorldMatrix(true, false); V.setFromMatrixPosition(g.matrixWorld); m.x = V.x; m.y = V.y; m.z = V.z; m.size = this.it.span * g.scale.x; if (this.flying) Q.copy(this.turn); else Q.copy(ON_WALL).premultiply(g.quaternion); m.turn = [Q.x, Q.y, Q.z, Q.w] }
  /**
   * Asleep its front wings lie over the hind ones, and it breathes. Before a big moth can fly it shivers for a while to
   * warm its muscles: small, quick, and it goes nowhere. Then come real beats, about one a second for wings this long.
   * With every eye that shuts it gets more tired, and its wings hang lower.
   */
  update(t: number, stir = 0, fold = 0, beat = 0): void {
    const d = Math.max(0, Math.min(0.05, t - this.last)), m = this.m, u = this.u, pose = this.it.pose ?? [0.15, 0]; this.last = t; this.pain *= Math.exp(-3.4 * d)
    for (const [i, e] of this.lids.entries()) { e.now += Math.max(-3.4 * d, Math.min(5.5 * d, e.to - e.now)); u.uLid.value[i] = e.now }
    const tired = this.wake.value * this.lids.slice(0, 4).reduce((n, e) => n + e.now, 0) / 4, jerk = this.pain * Math.sin(Math.min(1, (1 - this.pain) * 5) * Math.PI * 0.5), breath = Math.sin(t * 1.15), shake = (stir + jerk * 0.9) * 0.05 * Math.sin(t * 57)
    this.phase = (this.phase + d * (this.flying ? 1.5 : 1.15)) % 1; m.beat = this.phase; m.open = beat * (this.flying ? 0.95 : 0.6); m.folded = Math.min(1, Math.max(fold, jerk * 0.42))
    m.middle = 0.1 + 0.035 * breath - 0.1 * tired * (1 - beat) + shake + 0.25 * jerk; m.sits = this.flying ? Math.max(0, m.sits - d * 2.5) : 1; m.awake = this.wake.value
    u.uPose.value.set(pose[0] * (1 - 0.95 * tired) * (1 - 0.7 * beat) + 0.02 * breath - 0.16 * tired, pose[1] - 0.05 * tired - 0.012 * breath, t, 0)
    this.place(); const g = this.group; E.setFromQuaternion(g.quaternion, 'YXZ'); const yaw = E.y, c = Math.cos(yaw), s = Math.sin(yaw)
    u.uFoot.value.set(0.78 * s, -0.62, 0.78 * c); V.copy(this.see).sub(g.position); const x = V.x * c - V.z * s, y = V.y, l = Math.hypot(x, y, 2.5) || 1; u.uSee.value.set(x / l, y / l, 0)
    this.flock.show([m])
  }
}
