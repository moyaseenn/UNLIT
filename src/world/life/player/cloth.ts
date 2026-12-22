// Cloth and everything else that hangs: points with weight, tied together. Gravity pulls, the air holds them back, the body is in their way, and the wool remembers a little how it was sewn.
// Everything is measured from where the player stands: x along the street, y up, z towards us. So running is a wind that blows into your face (docs/pictures/alive/real-world/cloth-and-ropes.md).
import { add, cross, dot, long, soft, sub, unit, type Bone, type V3 } from '../flesh'

/** something round that cloth can't go through: a stick with this radius */
export interface Solid { a: V3; b: V3; r: number }
export interface Air { /** the wind as it feels to somebody who moves, metres a second */ wind: V3; /** how the player's speed just changed: things that hang don't know about it yet */ push: V3; /** height of the ground under the boots, or undefined in the air */ floor?: number; time: number }
interface Tie { i: number; j: number; long: number; /** how much shorter it may get: 1 = a stick, .3 = cloth that folds */ least: number }

const STEP = 1 / 90, G = 9.8
export class Hanging {
  readonly p: V3[]; private q: V3[]; private ties: Tie[] = []; private rest = 0
  /** hold: how strongly each point goes back to its place on the body in one step, 1 = it is sewn on. drag: how hard the air has it (9.8 / the speed at which it hangs at 45 degrees) */
  /** A strip that is held at one end flaps like a flag: a wave runs from there to the free end and grows on the way, faster in more wind, 0.45 × wind / length times a second (measured, cloth-and-ropes.md). In a light wind it only hangs and sways. flag: how long it is, in metres. beat: where the wave is, in radians */
  flag = 0; beat = 0
  /** how far the wave is behind at this part of the strip, 0..1 */
  static readonly BEHIND = 3.4
  constructor(start: V3[], private hold: number[], private drag: number, private flutter = 0) { this.p = start.map(x => [...x]); this.q = start.map(x => [...x]) }
  tie(i: number, j: number, least = 1): void { this.ties.push({ i, j, long: long(sub(this.p[i]!, this.p[j]!)), least }) }
  /** put everything where it belongs, without a past */
  calm(at: V3[]): void { at.forEach((x, i) => { this.p[i] = [...x]; this.q[i] = [...x] }); this.rest = 0 }
  move(dt: number, home: V3[], air: Air, solids: Solid[]): void {
    this.rest = Math.min(this.rest + dt, STEP * 5); const n = Math.floor(this.rest / STEP); if (!n) { home.forEach((h, i) => { if (this.hold[i]! >= 1) { this.p[i] = h; this.q[i] = h } }); return }
    this.rest -= n * STEP; for (let i = 0; i < this.q.length; i++) this.q[i] = add(this.q[i]!, air.push, STEP)
    for (let s = 0; s < n; s++) {
      const t = air.time + s * STEP, U = Math.hypot(air.wind[0], air.wind[1]), quick = this.flag ? 6.28 * Math.min(5.5, (0.45 * U) / this.flag) : 0, whip = 0.1 * this.flag * quick * quick * soft(1.6, 3.4, U); this.beat = (this.beat + quick * STEP) % 6.2832
      for (let i = 0; i < this.p.length; i++) {
        const h = home[i]!, k = this.hold[i]!; if (k >= 1) { this.p[i] = h; this.q[i] = h; continue }
        const p = this.p[i]!, q = this.q[i]!, v: V3 = [(p[0] - q[0]) / STEP, (p[1] - q[1]) / STEP, (p[2] - q[2]) / STEP], a: V3 = [this.drag * (air.wind[0] - v[0]), this.drag * (air.wind[1] - v[1]) - G, this.drag * (air.wind[2] - v[2])]
        const blow = Math.hypot(air.wind[0], air.wind[1]) * this.flutter, w = Math.sin(t * 23 - p[1] * 13 + p[0] * 9) + 0.6 * Math.sin(t * 37 + p[1] * 21 + p[2] * 17); a[1] += blow * w * 0.6; a[2] += blow * w
        if (whip) { const far = i / (this.p.length - 1), at = this.beat - far * Hanging.BEHIND; a[1] += whip * far * Math.sin(at); a[2] += whip * far * 0.55 * Math.cos(at) }
        const next: V3 = [p[0] + (v[0] + a[0] * STEP) * STEP, p[1] + (v[1] + a[1] * STEP) * STEP, p[2] + (v[2] + a[2] * STEP) * STEP]; this.q[i] = p; this.p[i] = [next[0] + (h[0] - next[0]) * k, next[1] + (h[1] - next[1]) * k, next[2] + (h[2] - next[2]) * k]
      }
      for (let r = 0; r < 3; r++) {
        for (const e of this.ties) { const a = this.p[e.i]!, b = this.p[e.j]!, d = sub(b, a), l = long(d) || 1e-6, goal = l > e.long ? e.long : Math.max(l, e.long * e.least); if (goal === l) continue; const ka = this.hold[e.i]! >= 1 ? 0 : 1, kb = this.hold[e.j]! >= 1 ? 0 : 1, all = ka + kb; if (!all) continue; const m = (l - goal) / l / all; if (ka) this.p[e.i] = add(a, d, m); if (kb) this.p[e.j] = add(b, d, -m) }
        for (let i = 0; i < this.p.length; i++) { if (this.hold[i]! >= 1) continue; let p = this.p[i]!; for (const c of solids) p = out(p, c); if (air.floor !== undefined && p[1] < air.floor) p = [p[0], air.floor, p[2]]; this.p[i] = p }
      }
    }
  }
}
function out(p: V3, c: Solid): V3 {
  const d = sub(c.b, c.a), l = dot(d, d), t = l ? Math.min(1, Math.max(0, dot(sub(p, c.a), d) / l)) : 0, m = add(c.a, d, t), e = sub(p, m), far = long(e); return far >= c.r || far < 1e-6 ? p : add(m, e, c.r / far)
}

/** The three directions of a place in a net of cloth: across, down, and out of it. As columns of a bone without a place */
export function lie(across: V3, down: V3): [V3, V3, V3] { const n = unit(cross(across, down)), d = unit(sub(down, [n[0] * dot(down, n), n[1] * dot(down, n), n[2] * dot(down, n)])); return [cross(d, n), d, n] }
/** the bone that takes a point and its directions from how they rested to how they are now */
export function from(rest: [V3, V3, V3], at0: V3, now: [V3, V3, V3], at: V3): Bone {
  const r = (i: number, c: number): number => now[0][i]! * rest[0][c]! + now[1][i]! * rest[1][c]! + now[2][i]! * rest[2][c]!, o = [] as unknown as Bone
  for (let i = 0; i < 3; i++) { const a = r(i, 0), b = r(i, 1), c = r(i, 2); o[i * 4] = a; o[i * 4 + 1] = b; o[i * 4 + 2] = c; o[i * 4 + 3] = at[i]! - a * at0[0] - b * at0[1] - c * at0[2] } return o
}
