/**
 * Things that hang and swing: scarf ends, braids, apron strings, a cord, a cat's tail.
 * A string of points that remember where they were a moment ago, so they arrive later than the body
 * does, swing past, and settle. They never go inside the person they hang on.
 */
import { Quaternion, Vector3 } from 'three'
import type { Rig } from './rig'

const d = new Vector3(), e = new Vector3(), q = new Quaternion()
export interface ChainSpec {
  /** the bone it hangs on, and its own bones from the top down */
  on: number; bones: number[]
  /** where it hangs at rest, one point more than there are bones */
  rest: Vector3[]
  /** 0 falls straight down, 1 keeps the shape it was made in */
  stiff: number
  /** how quickly it comes to rest, 0 to 1 */
  calm?: number
  /** lifted by this much weight: below zero it floats up like a cat's tail */
  fall?: number
  /** how thick it is: stays this far off the coat */
  thick?: number
}
export class Chain {
  private p: Vector3[]; private o: Vector3[]; private len: number[]; private dir: Vector3[]; private made = false
  constructor(readonly s: ChainSpec) { this.p = s.rest.map(x => x.clone()); this.o = s.rest.map(x => x.clone()); this.dir = s.bones.map((_, i) => new Vector3().subVectors(s.rest[i + 1]!, s.rest[i]!)); this.len = this.dir.map(x => x.length()); for (const x of this.dir) x.normalize() }
  /** `went` is how far the person moved since the last time, seen from the person; `clear` pushes a point out of the coat. */
  update(rig: Rig, dt: number, went: Vector3, turned: number, wind: Vector3, clear: ((p: Vector3, far: number) => void) | null): void {
    const { p, o, s, len } = this, n = s.bones.length, Q = rig.q[s.on]!, c = Math.cos(-turned), k = Math.sin(-turned)
    if (!this.made) { this.made = true; for (let i = 0; i <= n; i++) { rig.place(s.on, s.rest[i]!, p[i]!); o[i]!.copy(p[i]!) } }
    // the world stood still while the person moved
    for (let i = 1; i <= n; i++) for (const x of [p[i]!, o[i]!]) { const X = x.x * c + x.z * k, Z = -x.x * k + x.z * c; x.set(X - went.x, x.y - went.y, Z - went.z) }
    rig.place(s.on, s.rest[0]!, p[0]!); o[0]!.copy(p[0]!)
    const keep = 1 - (s.calm ?? 0.06) * 60 * dt, g = -(s.fall ?? 1) * 9.8 * dt * dt
    for (let i = 1; i <= n; i++) {
      const x = p[i]!, y = o[i]!; d.subVectors(x, y).multiplyScalar(Math.max(0, keep)); y.copy(x); x.add(d); x.y += g; x.addScaledVector(wind, dt * dt * (0.5 + i / n))
      // it would like to keep its shape, a little
      e.copy(this.dir[i - 1]!).applyQuaternion(Q).multiplyScalar(len[i - 1]!).add(p[i - 1]!); x.lerp(e, 1 - (1 - s.stiff) ** (60 * dt))
    }
    for (let r = 0; r < 3; r++) for (let i = 1; i <= n; i++) { d.subVectors(p[i]!, p[i - 1]!); const L = d.length() || 1e-6; p[i]!.copy(p[i - 1]!).addScaledVector(d, len[i - 1]! / L); if (clear) clear(p[i]!, s.thick ?? 0.02) }
    for (let i = 0; i < n; i++) { const b = s.bones[i]!; rig.p[b]!.copy(p[i]!); d.subVectors(p[i + 1]!, p[i]!).normalize(); e.copy(this.dir[i]!).applyQuaternion(Q); rig.q[b]!.copy(q.setFromUnitVectors(e, d)).multiply(Q) }
  }
}
