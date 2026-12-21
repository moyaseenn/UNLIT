/** Gulls. They sit where they like, look about, and leave in a hurry when somebody comes running. */
import { Matrix4, Mesh, Vector3, type RawShaderMaterial } from 'three'
import { Bones } from './bones'
import { PAT } from './palette'
import { arc, Pen, Sink } from './pen'
import { BONES } from './people'
import { TAU } from './strip'

/** as many as fit in one person's worth of bones */
const MOST = Math.floor(BONES / 3)
interface Bird { home: Vector3; yaw: number; at: Vector3; v: Vector3; state: 'sit' | 'up' | 'back'; t: number; flap: number; seed: number }

const M = new Matrix4(), W = new Matrix4(), R = new Matrix4(), V = new Vector3()

export class Gulls {
  readonly mesh: Mesh
  private birds: Bird[]
  private base: number
  private clock = 0
  constructor(private bones: Bones, mat: RawShaderMaterial, homes: { p: Vector3; yaw: number }[], private zone: number, private away: Vector3) {
    this.base = bones.take(BONES)
    this.birds = homes.slice(0, MOST).map((h, i) => ({ home: h.p.clone(), yaw: h.yaw + (i % 2 ? 0.5 : -0.4), at: h.p.clone(), v: new Vector3(), state: 'sit', t: i * 0.7, flap: 0, seed: i * 1.7 }))
    const sink = new Sink(), p = new Pen(sink)
    const on = (bone: number, draw: () => void): void => { const from = sink.count; p.free(0, 0, 0); draw(); for (let i = from; i < sink.count; i++) sink.q[i * 3] = this.base + bone }
    this.birds.forEach((_, i) => {
      on(i * 3, () => {
        p.ink('cloth'); p.group(() => { p.move(0, 0.14, 0); p.rx(-0.25); p.scale(0.8, 0.8, 1.35); p.ball(0, 0, 0, 0.13, { seg: 10, rings: 7 }) }); p.ball(0, 0.29, 0.13, 0.085, { seg: 9, rings: 7 })
        p.ink('steel'); p.box(-0.05, 0.12, -0.32, 0.05, 0.16, -0.12, { tx: 0.02 })
        p.ink('mustard'); p.group(() => { p.move(0, 0.28, 0.2); p.rx(Math.PI / 2 + 0.15); p.lathe([[0.03, 0], [0.024, 0.06], [0, 0.11]], 6) }); for (const q of [-1, 1]) p.tube([[q * 0.04, 0.05, 0], [q * 0.04, 0, 0.01], [q * 0.05, 0, 0.05]], 0.012, 4)
        p.ink('ink', PAT.ink); for (const q of [-1, 1]) p.group(() => { p.move(0, 0.31, 0.13); p.ry(q * 0.85); p.poly(arc(0, 0, 0.014, 0, TAU, 7), 0.086) })
      })
      for (const q of [-1, 1]) on(i * 3 + (q < 0 ? 1 : 2), () => { p.both = true; p.ink('steel'); p.quad([0, 0, 0.11], [q * 0.3, 0.02, 0.13], [q * 0.32, 0.02, -0.06], [0, 0, -0.13]); p.ink('hair'); p.quad([q * 0.3, 0.02, 0.13], [q * 0.56, 0, 0.0], [q * 0.5, 0, -0.08], [q * 0.32, 0.02, -0.06]); p.both = false })
    })
    this.mesh = new Mesh(sink.build(), mat); this.mesh.frustumCulled = false
  }
  /** Off they go. */
  scare(from: Vector3, near = 3.2): boolean {
    let any = false
    for (const b of this.birds) if (b.state === 'sit' && b.at.distanceTo(from) < near) { b.state = 'up'; b.t = -0.05 * b.seed; b.v.copy(b.at).sub(from).setY(0).normalize().multiplyScalar(2.2).addScaledVector(this.away, 1.6); b.v.y = 4.4 + (b.seed % 1.3); any = true }
    return any
  }
  update(dt: number, from: Vector3): boolean {
    this.clock += dt; const scared = this.scare(from)
    this.birds.forEach((b, i) => {
      b.t += dt
      let open = 0, yaw = b.yaw + 0.5 * Math.sign(Math.sin(this.clock * 0.7 + b.seed * 2)) * Math.min(1, Math.abs(Math.sin(this.clock * 0.7 + b.seed * 2)) * 6), pitch = 0
      if (b.state === 'up') { b.at.addScaledVector(b.v, dt); b.v.y += (1.4 - b.v.y) * dt * 0.8; b.v.x += Math.cos(this.clock * 0.6 + b.seed) * dt * 3; b.v.z += Math.sin(this.clock * 0.6 + b.seed) * dt * 3; open = 1; yaw = Math.atan2(b.v.x, b.v.z); pitch = -0.35; if (b.t > 7 + b.seed) { b.state = 'back'; b.t = 0 } }
      else if (b.state === 'back') { V.copy(b.home).sub(b.at); const d = V.length(); if (V.y < 0) V.y *= 0.8; b.v.lerp(V.multiplyScalar(Math.min(6, 1.5 + d) / (d || 1)), Math.min(1, dt * 2)); b.at.addScaledVector(b.v, dt); open = 1; yaw = Math.atan2(b.v.x, b.v.z); if (d < 0.25) { b.state = 'sit'; b.at.copy(b.home) } }
      b.flap += dt * (b.state === 'up' && b.t < 1.4 ? 21 : 11)
      const lift = open ? Math.sin(b.flap) * 0.75 : 0
      M.makeRotationY(yaw).multiply(R.makeRotationX(pitch * open)).setPosition(b.at); this.bones.set(this.base + i * 3, M, this.zone)
      for (const q of [-1, 1]) { W.makeTranslation(q * 0.08, 0.2, 0).multiply(R.makeRotationZ(q * (open ? lift : -1.25))).multiply(R.makeRotationY(open ? 0 : q * 1.0)).multiply(R.makeScale(open || 0.55, 1, open ? 1 : 1.1)); this.bones.set(this.base + i * 3 + (q < 0 ? 1 : 2), W.premultiply(M), this.zone) }
    })
    return scared
  }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.removeFromParent(); this.bones.give(this.base) }
}
