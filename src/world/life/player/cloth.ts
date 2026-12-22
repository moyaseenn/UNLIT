// Cloth and everything else that hangs: points with weight, tied together. Gravity pulls, the air holds them back, the body is in their way, and the wool remembers a little how it was sewn.
// Everything is measured from where the player stands: x along the street, y up, z towards us. So running is a wind that blows into your face (docs/pictures/alive/real-world/cloth-and-ropes.md).
import { cross, dot, long, soft, sub, unit, type Bone, type V3 } from '../flesh'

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
  /** The points stay the same arrays and only get new numbers in them. Written with vectors that are made anew for every sum this was 4 MB of rubbish in every picture, and the biggest piece of work in it. */
  move(dt: number, home: V3[], air: Air, solids: Solid[]): void {
    const { p, q, hold, ties, drag, flag } = this, count = p.length, set = (to: V3, x: V3): void => { to[0] = x[0]; to[1] = x[1]; to[2] = x[2] }
    this.rest = Math.min(this.rest + dt, STEP * 5); const n = Math.floor(this.rest / STEP); if (!n) { for (let i = 0; i < count; i++) if (hold[i]! >= 1) { set(p[i]!, home[i]!); set(q[i]!, home[i]!) } return }
    this.rest -= n * STEP; for (let i = 0; i < count; i++) { const o = q[i]!; o[0] += air.push[0] * STEP; o[1] += air.push[1] * STEP; o[2] += air.push[2] * STEP }
    const [wx, wy, wz] = air.wind, U = Math.sqrt(wx * wx + wy * wy), quick = flag ? 6.28 * Math.min(5.5, (0.45 * U) / flag) : 0, whip = 0.1 * flag * quick * quick * soft(1.6, 3.4, U), blow = U * this.flutter, floor = air.floor ?? -Infinity, round = solids.map(c => { const x = c.b[0] - c.a[0], y = c.b[1] - c.a[1], z = c.b[2] - c.a[2]; return { a: c.a, x, y, z, l: x * x + y * y + z * z, r: c.r } })
    for (let s = 0; s < n; s++) {
      const t = air.time + s * STEP; this.beat = (this.beat + quick * STEP) % 6.2832
      for (let i = 0; i < count; i++) {
        const h = home[i]!, k = hold[i]!, a = p[i]!, b = q[i]!; if (k >= 1) { set(a, h); set(b, h); continue }
        const x = a[0], y = a[1], z = a[2], vx = (x - b[0]) / STEP, vy = (y - b[1]) / STEP, vz = (z - b[2]) / STEP, w = blow ? Math.sin(t * 23 - y * 13 + x * 9) + 0.6 * Math.sin(t * 37 + y * 21 + z * 17) : 0
        let ay = drag * (wy - vy) - G + blow * w * 0.6, az = drag * (wz - vz) + blow * w; const ax = drag * (wx - vx)
        if (whip) { const far = i / (count - 1), at = this.beat - far * Hanging.BEHIND; ay += whip * far * Math.sin(at); az += whip * far * 0.55 * Math.cos(at) }
        const nx = x + (vx + ax * STEP) * STEP, ny = y + (vy + ay * STEP) * STEP, nz = z + (vz + az * STEP) * STEP; b[0] = x; b[1] = y; b[2] = z; a[0] = nx + (h[0] - nx) * k; a[1] = ny + (h[1] - ny) * k; a[2] = nz + (h[2] - nz) * k
      }
      for (let r = 0; r < 3; r++) {
        for (const e of ties) {
          const a = p[e.i]!, b = p[e.j]!, x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, goal = l > e.long ? e.long : Math.max(l, e.long * e.least); if (goal === l) continue
          const ka = hold[e.i]! >= 1 ? 0 : 1, kb = hold[e.j]! >= 1 ? 0 : 1; if (!(ka + kb)) continue; const m = (l - goal) / l / (ka + kb); if (ka) { a[0] += x * m; a[1] += y * m; a[2] += z * m } if (kb) { b[0] -= x * m; b[1] -= y * m; b[2] -= z * m }
        }
        for (let i = 0; i < count; i++) { if (hold[i]! >= 1) continue; const a = p[i]!; for (const c of round) out(a, c); if (a[1] < floor) a[1] = floor }
      }
    }
  }
}
interface Round { a: V3; x: number; y: number; z: number; l: number; r: number }
/** a point that has got into something round comes out of it on the shortest way */
function out(p: V3, c: Round): void {
  const x = p[0] - c.a[0], y = p[1] - c.a[1], z = p[2] - c.a[2], t = c.l ? Math.min(1, Math.max(0, (x * c.x + y * c.y + z * c.z) / c.l)) : 0, ex = x - c.x * t, ey = y - c.y * t, ez = z - c.z * t, far2 = ex * ex + ey * ey + ez * ez; if (far2 >= c.r * c.r || far2 < 1e-12) return
  const k = c.r / Math.sqrt(far2) - 1; p[0] += ex * k; p[1] += ey * k; p[2] += ez * k
}

/** The three directions of a place in a net of cloth: across, down, and out of it. As columns of a bone without a place */
export function lie(across: V3, down: V3): [V3, V3, V3] { const n = unit(cross(across, down)), d = unit(sub(down, [n[0] * dot(down, n), n[1] * dot(down, n), n[2] * dot(down, n)])); return [cross(d, n), d, n] }
/** the bone that takes a point and its directions from how they rested to how they are now */
export function from(rest: [V3, V3, V3], at0: V3, now: [V3, V3, V3], at: V3): Bone {
  const r = (i: number, c: number): number => now[0][i]! * rest[0][c]! + now[1][i]! * rest[1][c]! + now[2][i]! * rest[2][c]!, o = [] as unknown as Bone
  for (let i = 0; i < 3; i++) { const a = r(i, 0), b = r(i, 1), c = r(i, 2); o[i * 4] = a; o[i * 4 + 1] = b; o[i * 4 + 2] = c; o[i * 4 + 3] = at[i]! - a * at0[0] - b * at0[1] - c * at0[2] } return o
}
