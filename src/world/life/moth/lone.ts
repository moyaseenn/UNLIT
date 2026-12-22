// One single moth that somebody can lead through a scene: it sits somewhere, warms up, flies along a few points, lands on the last one, or goes home into the moon.
//   w.lone.sit(point, out)            its feet on that point. out: away from the wall or the board it sits on (up for a roof)
//   w.lone.fly(points, seconds, out)  it shivers, takes off, flies past the points and sits down on the last one. out: how that one faces, the same as before when left out
//   w.lone.leave()                    up and away into the moon
//   w.lone.at, .sitting, .full        where it is, whether it sits, and 0 to 1 how full of stolen light its wings are
// A blue underwing: a gray scrap of bark as long as it sits, and when it opens its wings the blue band shines. How it takes off and lands is in docs/research/real/moth.md.
import { CatmullRomCurve3, Vector3, type Mesh } from 'three'
import { noise } from '../../../audio/noise'
import type { Ink } from '../../../render/ink'
import { sheetOf } from '../paper'
import { Flock, type Moth } from './flock'
import { facing, type P3 } from './fly'
import { beats } from './kinds'
import { mothMaterial } from './look'
import { FEET } from './shape'

const UP = new Vector3(0, 1, 0), WARM = 0.7, SIZE = 0.62, soft = (a: number, b: number, x: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const V = new Vector3(), A = new Vector3(), B = new Vector3(), N = new Vector3(), Q = new Vector3()

export class Lone {
  readonly mesh: Mesh; readonly at = new Vector3(0, -900, 0); sitting = false; full = 0
  private flock: Flock; private m: Moth; private out = new Vector3(0, 0, 1); private way: CatmullRomCurve3 | null = null; private t = 0; private seconds = 1; private away = false; private time = 0
  private v = new Vector3(); private a = new Vector3(); private last = new Vector3(); private nose = new Vector3(0, 1, 0); private back = new Vector3(0, 0, 1)
  constructor(ink: Ink, private moon: () => Vector3) {
    this.flock = new Flock(mothMaterial(ink, sheetOf('moth', [120, 112, 140])), 1); this.mesh = this.flock.mesh; this.mesh.visible = false
    this.m = { x: 0, y: -900, z: 0, size: SIZE, turn: [0, 0, 0, 1], beat: 0, open: 0, middle: 0.2, folded: 1, kind: 3, seed: 0.42, sits: 1, awake: 1 }
  }
  sit(point: P3, out: P3): void { this.out.set(out.x, out.y, out.z).normalize(); this.at.set(point.x, point.y, point.z).addScaledVector(this.out, -FEET * SIZE); this.last.copy(this.at); this.way = null; this.sitting = true; this.away = false; this.mesh.visible = true; this.rest(1); this.m.folded = 1; this.m.sits = 1; this.m.open = 0; this.show() }
  fly(points: P3[], seconds: number, out: P3 = this.out): void {
    if (!this.mesh.visible) { const p = points[0]!; this.sit(p, out) }
    const to = new Vector3(out.x, out.y, out.z).normalize(), list = points.map(p => new Vector3(p.x, p.y, p.z)); list[list.length - 1]!.addScaledVector(to, -FEET * SIZE)
    // it pushes off away from where it sat, and comes in from the front of where it lands
    const first = this.at.clone().addScaledVector(this.sitting ? this.out : UP, 0.5); first.y += 0.25; const end = list[list.length - 1]!, before = end.clone().addScaledVector(to, 0.55); before.y -= 0.12
    this.way = new CatmullRomCurve3([this.at.clone(), first, ...list.slice(0, -1).filter(p => p.distanceTo(first) > 0.6), before, end], false, 'centripetal'); this.out.copy(to); this.t = this.sitting ? -WARM : 0; this.seconds = Math.max(0.8, seconds); this.away = false; this.sitting = false
  }
  leave(): void { if (!this.mesh.visible || this.away) return; this.away = true; this.t = this.sitting ? -WARM : 0; this.sitting = false; this.way = null }
  gone(): void { this.mesh.visible = false; this.sitting = false; this.way = null; this.away = false; this.at.set(0, -900, 0) }

  /** head up, its back to us, flat on whatever it sits on */
  private rest(k: number): void { N.copy(Math.abs(this.out.y) > 0.8 ? Q.set(-this.out.z || 1, 0, this.out.x) : UP); N.addScaledVector(this.out, -N.dot(this.out)).normalize(); this.nose.lerp(N, k).normalize(); this.back.lerp(this.out, k); this.back.addScaledVector(this.nose, -this.back.dot(this.nose)).normalize() }

  update(dt: number): void {
    if (!this.mesh.visible || dt <= 0) return
    dt = Math.min(dt, 0.05); this.time += dt; const m = this.m
    if (this.sitting) { this.rest(Math.min(1, dt * 8)); m.sits += (1 - m.sits) * Math.min(1, dt * 12); m.folded = Math.min(1, m.folded + dt / 0.3); m.open = 0.02 * Math.max(0, Math.sin(this.time * 0.7) - 0.9) * 10; this.show(); return }
    this.t += dt
    if (this.t < 0) { // before it can fly it has to get warm: small, quick strokes that lead nowhere
      const w = soft(-WARM, -WARM + 0.25, this.t); m.folded = 1 - 0.8 * w; m.open = 0.1 * w; m.middle = 0.55 * w; m.beat = (m.beat + dt * 21) % 1; m.sits = 1; this.show(); return
    }
    const T = this.seconds, u = this.way ? Math.min(1, this.t / T) : 0
    if (this.way) { // fast in the middle, slower and slower towards the end, the way everything lands
      const k = u < 0.5 ? 1.45 * u - 0.45 * u * (1 - 2 * u) : 1 - (1 - u) * (0.55 + 0.9 * (1 - u)); this.way.getPoint(Math.max(0, Math.min(1, k)), Q); const w = soft(0, 0.18, u) * (1 - soft(0.72, 0.95, u)), t = this.time
      Q.x += w * 0.22 * Math.sin(t * 5.1); Q.z += w * 0.2 * Math.sin(t * 4.3 + 1); Q.y += w * (0.2 * Math.sin(t * 6.7 + 2) + 0.1 * Math.sin(t * 11))
    } else { A.copy(this.moon()).sub(this.at).normalize().multiplyScalar(4 + 9 * this.t); A.y += 5 * Math.exp(-this.t); A.x += 1.6 * Math.sin(this.time * 5); V.copy(this.v).lerp(A, Math.min(1, dt * 2.4)); Q.copy(this.at).addScaledVector(V, dt); if (this.t > 9) { this.gone(); return } }
    V.copy(Q).sub(this.at).multiplyScalar(1 / dt); A.copy(V).sub(this.v).multiplyScalar(1 / dt); if (A.length() > 40) A.setLength(40); this.a.lerp(A, Math.min(1, dt * 10)); this.v.copy(V); this.at.copy(Q)
    const land = this.way ? soft(0.86, 0.985, u) : 0, off = soft(0, 0.16, this.t), turn = Math.min(1, dt * 11)
    N.set(V.x, V.y * 0.7, V.z); if (N.lengthSq() < 0.05) N.copy(this.nose); N.normalize(); B.set(this.a.x * 0.7, 9.81 + Math.max(-5, this.a.y * 0.35), this.a.z * 0.7).normalize(); this.nose.lerp(N, turn * off * (1 - land)).normalize(); this.back.lerp(B, turn * off * (1 - land)); if (land) this.rest(Math.min(1, dt * 13 * land)); this.back.addScaledVector(this.nose, -this.back.dot(this.nose)); if (this.back.lengthSq() < 1e-3) this.back.set(0, 1, 0.01); this.back.normalize()
    m.folded = Math.max(0, m.folded - dt * 9); m.sits += ((land > 0.4 ? 1 : 0) - m.sits) * Math.min(1, dt * 9); m.open += (1.12 - 0.25 * land - m.open) * Math.min(1, dt * (this.t < 0.3 ? 9 : 6)); m.middle = 0.12 + 0.3 * land
    const was = m.beat; m.beat = (m.beat + dt * beats(SIZE) * 1.35) % 1; if (m.beat < was) noise('flap', { at: this.at, size: 0.3, force: 0.6 })
    if (this.way && u >= 1) { this.sitting = true; this.way = null; m.open = 0; this.v.set(0, 0, 0); this.a.set(0, 0, 0) }
    this.show()
  }
  private show(): void { const m = this.m; m.x = this.at.x; m.y = this.at.y; m.z = this.at.z; m.awake = 1 + this.full; m.turn = facing([this.nose.x, this.nose.y, this.nose.z], [this.back.x, this.back.y, this.back.z], this.sitting || this.t < 0 ? 0 : 0.2); this.flock.show([m]) }
}
