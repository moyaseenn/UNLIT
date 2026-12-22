// The lamplighter, three townspeople and the small moths.
import { BufferAttribute, BufferGeometry, Group, Mesh, Vector3, type RawShaderMaterial } from 'three'
import { arc, bez, join, Pen, rng, Sink, type V2, type V3 } from './pen'
import { MAT, PAT } from './palette'
import { TAU } from './strip'

type Draw = (p: Pen) => void
/** One rigid piece of a figure. */
function piece(mat: RawShaderMaterial, draw: Draw): Mesh {
  const s = new Sink(), p = new Pen(s)
  p.free(0, 0, 0)
  draw(p)
  const m = new Mesh(s.build(), mat); m.frustumCulled = false
  return m
}
const at = (g: Group, x: number, y: number, z: number, ...kids: (Mesh | Group)[]) => { g.position.set(x, y, z); g.add(...kids); return g }

/** The living flame, the same somebody who stands on the code: a drop of fire with a curl for a hood. */
const FLAME: V2[] = join(bez([0, 0], [-0.092, 0], [-0.142, 0.058], [-0.137, 0.135], 7), bez([-0.137, 0.135], [-0.13, 0.21], [-0.066, 0.24], [-0.040, 0.30], 7), bez([-0.040, 0.30], [-0.018, 0.345], [0.012, 0.40], [0.095, 0.392], 7), bez([0.095, 0.392], [0.062, 0.372], [0.052, 0.335], [0.066, 0.295], 5), bez([0.066, 0.295], [0.086, 0.245], [0.142, 0.205], [0.142, 0.13], 7), bez([0.142, 0.13], [0.142, 0.052], [0.09, 0], [0, 0], 7))
export function flamePiece(mat: RawShaderMaterial) {
  return piece(mat, (p) => {
    p.ink('flame', PAT.flat); p.id = 201; p.poly(FLAME, 0)
    p.ink('flameIn', PAT.flat); p.poly(FLAME.map(([x, y]) => [x * 0.70 - 0.004, y * (y > 0.24 ? 0.60 : 0.72) + 0.018 + (y > 0.24 ? 0.029 : 0)] as V2), 0.004)
    p.ink('ink', PAT.ink); for (const x of [-0.043, 0.047]) p.poly(arc(x, 0.118, 0.0165, 0, TAU, 10, 0.034), 0.008)
  })
}

/** Where the light sits, measured from the hook. */
export const LIGHT = new Vector3(0, -0.41, 0)

export class Lamplighter {
  group = new Group()
  private body = new Group(); private head = new Group(); private arm = new Group(); private arm2 = new Group()
  private legs: { hip: Group; knee: Group }[] = []
  private pole = new Group(); private hang = new Group(); private cage = new Group(); private flame: Mesh
  private cape: { mesh: Mesh; seg: number; rings: number; pos: Float32Array; nor: Int8Array }
  private scarf: { mesh: Mesh; pos: Float32Array; nor: Int8Array; pts: Vector3[] }
  phase = 0
  private swing = 0; private swingV = 0; private lean = 0; private puff = 0; private lastV = 0; private squash = 0; private squashV = 0; private yaw = 0.55; private raise = 0
  /** where the light is, in the world */
  light = new Vector3()

  constructor(public mat: RawShaderMaterial) {
    const M = mat
    // legs: thin, with big boots
    for (const s of [-1, 1]) {
      const thigh = piece(M, (p) => { p.ink('pants'); p.lathe([[0.062, 0.03], [0.058, -0.19], [0, -0.2]], 9) })
      const shin = piece(M, (p) => {
        p.ink('pants'); p.lathe([[0.055, 0.02], [0.05, -0.1]], 9); p.ink('navy'); p.lathe([[0.07, -0.085], [0.074, -0.12], [0.07, -0.24], [0, -0.245]], 10)
        p.group(() => { p.move(0.045, -0.212, 0); p.scale(1.35, 0.62, 0.92); p.ball(0, 0, 0, 0.074, { seg: 10, rings: 6 }) })
      })
      const knee = at(new Group(), 0, -0.19, 0, shin), hip = at(new Group(), 0, 0.44, s * 0.075, thigh, knee)
      this.legs.push({ hip, knee }); this.group.add(hip)
    }
    // head in its hood
    this.head.add(piece(M, (p) => {
      p.ink('skin'); p.ball(0, 0.15, 0.0, 0.158, { seg: 18, rings: 12, sy: 0.96 })
      p.ink('skin'); p.ball(0.02, 0.128, 0.158, 0.021, { seg: 8, rings: 5 })
      p.ink('ink', PAT.ink); for (const s of [-1, 1]) p.group(() => { p.ry(s * 0.40 + 0.08); p.move(0, 0.155, 0.158); p.poly(arc(0, 0, 0.0165, 0, TAU, 10, 0.029), 0.003) })
      for (const s of [-1, 1]) p.group(() => { p.ry(s * 0.42 + 0.08); p.rx(-0.28); p.move(0, 0.152, 0.158); p.stroke(arc(0, 0.052, 0.036, 0.5, Math.PI - 0.5, 6), 0.011, 0.005) })
      p.group(() => { p.ry(0.08); p.rx(0.2); p.move(0, 0.115, 0.156); p.stroke(arc(0, 0.018, 0.028, Math.PI * 1.15, Math.PI * 1.85, 8), 0.0095, 0.004) })
      p.ink('blush'); for (const s of [-1, 1]) p.group(() => { p.ry(s * 0.68 + 0.08); p.rx(0.12); p.move(0, 0.13, 0.156); p.poly(arc(0, 0, 0.02, 0, TAU, 9, 0.014), 0.002) })
      // a few curls under the hood
      p.ink('navy'); for (const [a, y, r] of [[-0.72, 0.245, 0.044], [-0.38, 0.272, 0.05], [0.02, 0.28, 0.05], [0.42, 0.272, 0.05], [0.78, 0.245, 0.044]] as V3[]) p.group(() => { p.ry(a); p.ball(0, y, 0.128, r, { seg: 8, rings: 6 }) })
      // the hood: an open shell with a soft point that falls back
      p.ink('red')
      const seg = 22, rows = 9
      const lip: V3[] = []
      let prev: number[] = []
      for (let j = 0; j <= rows; j++) {
        const t = j / rows, ring: number[] = []
        for (let i = 0; i <= seg; i++) {
          const a = (i / seg) * TAU
          // rings run from the face opening back to the tip
          const open = 0.166 + 0.012 * Math.cos(a * 2), wide = open + 0.045 * Math.sin(Math.PI * Math.min(1, t * 1.6))
          const k = t < 0.62 ? 1 : 1 - Math.pow((t - 0.62) / 0.38, 1.5) * 0.985
          const cx = 0, cy = 0.145 + (t > 0.5 ? (t - 0.5) * 0.52 - Math.max(0, t - 0.82) * 0.55 : 0), cz = 0.112 - t * 0.30 - Math.max(0, t - 0.6) * 0.42
          const x = cx + Math.sin(a) * wide * k, y = cy + Math.cos(a) * wide * k * 1.08, z = cz + (Math.cos(a) > 0 ? 0.03 : -0.02) * (1 - t)
          ring.push(p.vert(x, y, z, Math.sin(a), Math.cos(a), t > 0.5 ? -0.6 : 0.05, i, j))
          if (!j) lip.push([x, y, z])
        }
        if (j) for (let i = 0; i < seg; i++) p.face(prev[i]!, prev[i + 1]!, ring[i + 1]!, ring[i]!)
        prev = ring
      }
      p.ink('cloth'); p.tube(lip, 0.017, 6)
    }))
    // collar
    this.body.add(piece(M, (p) => { p.ink('cloth'); p.group(() => { p.move(0, 0.89, 0); p.lathe([[0.11, -0.045], [0.155, -0.03], [0.165, 0.02], [0.125, 0.055], [0.09, 0.05]], 16, { soft: 0 }) }); p.ink('navy'); p.lathe([[0.12, 0.36], [0.15, 0.6], [0.12, 0.88]], 12) }))
    this.cape = this.sheet(20, 9, 'red')
    this.scarf = this.ribbon()
    // hands and sleeves
    const armPiece = () => piece(M, (p) => { p.ink('red'); p.group(() => { p.rx(Math.PI / 2); p.lathe([[0.045, -0.02], [0.062, 0.12], [0.07, 0.24], [0.05, 0.245]], 9) }); p.ink('skin'); p.ball(0, 0, 0.275, 0.046, { seg: 9, rings: 6 }) })
    this.arm.add(armPiece()); this.arm2.add(armPiece())
    this.arm.position.set(0.05, 0.79, 0.1); this.arm2.position.set(0.05, 0.79, -0.11)
    // pole, hook, lantern, flame
    this.pole.add(piece(M, (p) => {
      p.ink('wood'); p.lathe([[0.019, -0.72], [0.021, 0], [0.017, 1.42]], 7)
      p.ink('iron'); p.tube(bez([0, 1.4], [0.0, 1.78], [0.34, 1.76], [0.33, 1.5], 14).map(([x, y]) => [x, y, 0] as V3), (t) => 0.021 - 0.006 * t, 6)
      p.lathe([[0.03, 1.3], [0.034, 1.42], [0.02, 1.44]], 8)
    }))
    this.flame = flamePiece(M)
    this.flame.position.set(0, -0.605, 0.02)
    this.walls = (['glow', 'navy'] as const).map(ink => piece(M, p => { p.ink(ink, PAT.flat); p.lathe([[0.166, -0.625], [0.196, -0.40], [0.182, -0.19]], 10, { a0: Math.PI * 0.5, a1: Math.PI * 1.5 }) })); this.glass(1)
    // the lantern is nearly all light: a pale back wall, a thin cage, a cap like a little roof
    this.cage.add(piece(M, (p) => {
      p.ink('iron'); p.tube([[0, 0, 0], [0, -0.08, 0]], 0.013, 5)
      p.lathe([[0.02, -0.05], [0.07, -0.075], [0.245, -0.165], [0.245, -0.195], [0.19, -0.195]], 8)
      p.lathe([[0.185, -0.615], [0.205, -0.615], [0.205, -0.655], [0.08, -0.70], [0, -0.715]], 8)
      p.ink('iron'); for (const s of [-1, 1]) p.tube([[s * 0.183, -0.19, 0.02], [s * 0.199, -0.40, 0.02], [s * 0.168, -0.625, 0.02]], 0.0095, 4)
    }), this.flame, ...this.walls)
    this.hang.add(this.cage)
    this.hang.position.set(0.33, 1.5, 0)
    this.pole.add(this.hang)
    this.body.add(this.cape.mesh, this.scarf.mesh, this.arm, this.arm2, this.pole)
    this.head.position.set(0.015, 0.905, 0.015)
    this.body.add(this.head)
    this.group.add(this.body)
  }

  private sheet(seg: number, rings: number, mat: string) {
    const n = (seg + 1) * (rings + 1), g = new BufferGeometry()
    const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), aA = new Uint8Array(n * 4), aB = new Uint8Array(n * 4), uv = new Float32Array(n * 2), st = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { aA.set([MAT[mat]!, 0, 210, 0], i * 4); aB.set([MAT[mat]!, 0, 0, 0], i * 4) }
    const idx: number[] = []
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i; idx.push(a, a + 1, a + seg + 2, a, a + seg + 2, a + seg + 1) }
    g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('normal', new BufferAttribute(nor, 4, true)); g.setAttribute('aA', new BufferAttribute(aA, 4)); g.setAttribute('aB', new BufferAttribute(aB, 4)); g.setAttribute('aUV', new BufferAttribute(uv, 2)); g.setAttribute('aS', new BufferAttribute(st, 3)); g.setIndex(idx)
    const mesh = new Mesh(g, this.mat); mesh.frustumCulled = false
    return { mesh, seg, rings, pos, nor }
  }
  private ribbon() {
    const s = this.sheet(1, 9, 'cloth')
    const c = s.mesh.geometry.getAttribute('aA') as BufferAttribute; for (let i = 0; i < c.count; i++) c.setZ(i, 214)
    return { mesh: s.mesh, pos: s.pos, nor: s.nor, pts: Array.from({ length: 10 }, () => new Vector3()) }
  }

  private walls: Mesh[] = []
  /** How bright the back of the lantern is: 0 when nobody is in it. own: somebody else paints the flame (life/flame-glim.ts). */
  glass(k: number, own = false): void { this.walls.forEach((w, i) => { w.visible = i === (k > 0.5 ? 0 : 1) }); if (own) this.flame.visible = false }
  /** Where the wick is, in the world, and which way is up along the lantern. */
  lamp(wick: Vector3, up: Vector3): void { wick.set(0, -0.6, 0.02).applyMatrix4(this.hang.matrixWorld); up.set(0, 1, 0).transformDirection(this.hang.matrixWorld) }

  /** v is metres a second along the street, vy is up. dir is which way they face. */
  update(dt: number, t: number, o: { v: number; vy: number; air: boolean; dir: number; raise?: number }) {
    const sp = Math.min(1, Math.abs(o.v) / 4.6), G = this.group
    this.phase += dt * (3.2 + Math.abs(o.v) * 2.15) * (sp > 0.05 ? 1 : 0)
    if (sp <= 0.05) this.phase *= 0.8 ** (dt * 60)
    const ph = this.phase
    // squash on landing, stretch on the way up
    const hit = this.lastV - o.vy; this.lastV = o.vy
    if (!o.air && hit < -3) this.squashV -= Math.min(5, -hit * 0.45)
    if (o.air && hit < -5) this.squashV += 2.2
    this.squashV += (-this.squash * 190 - this.squashV * 15) * dt; this.squash += this.squashV * dt
    const sq = Math.max(-0.28, Math.min(0.2, this.squash))
    this.lean += ((o.air ? 0.10 : 0.21 * sp) - this.lean) * Math.min(1, dt * 9)
    this.puff += ((o.air ? Math.max(0, Math.min(1, -o.vy / 7)) : 0) - this.puff) * Math.min(1, dt * 8)
    const want = o.dir > 0 ? 0.52 : Math.PI - 0.52
    this.yaw += (want - this.yaw) * Math.min(1, dt * 12)
    G.rotation.y = 0
    this.body.rotation.set(0, 0, 0)
    const bob = o.air ? 0 : Math.abs(Math.sin(ph)) * 0.045 * sp + Math.sin(t * 2.1) * 0.006 * (1 - sp)
    G.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5)
    // figure is drawn facing +x, then turned a little towards us
    G.rotation.y = -this.yaw
    this.body.position.y = bob
    this.body.rotation.z = -this.lean
    this.head.rotation.set(0, 1.05 + 0.12 * Math.sin(t * 0.6) * (1 - sp), this.lean * 0.55 + 0.05 * Math.sin(ph * 2) * sp)
    // legs
    this.legs.forEach((l, i) => {
      const a = ph + (i ? Math.PI : 0)
      if (o.air) { l.hip.rotation.z = i ? 0.95 : -0.35; l.knee.rotation.z = i ? -1.25 : -0.85 }
      else { l.hip.rotation.z = Math.sin(a) * 0.92 * sp; l.knee.rotation.z = -(Math.max(0, Math.sin(a - 1.9)) * 1.35 + 0.12) * sp }
      l.hip.position.y = 0.44 + bob * 0.5
    })
    // the pole rides forward, the lantern swings behind the motion
    const acc = o.air ? o.vy * 0.05 : -sp * 0.35
    this.swingV += (-(this.swing - acc * 0.8) * 42 - this.swingV * 3.4) * dt; this.swing += this.swingV * dt
    const tilt = -0.30 - 0.30 * sp + 0.06 * Math.sin(ph * 2) * sp + 0.02 * Math.sin(t * 1.4) - (o.air ? 0.1 : 0)
    this.raise += ((o.raise ?? 0) - this.raise) * Math.min(1, dt * 10); const up = this.raise
    this.pole.position.set(0.2 + 0.05 * up, 0.70 + 0.42 * up, 0.15 - 0.05 * up); this.pole.rotation.set(0.1 - 0.42 * up, 0, tilt + 0.16 * up)
    this.hang.rotation.z = -tilt - 0.16 * up + this.lean + this.swing + 0.07 * Math.sin(t * 1.9)
    this.hang.rotation.x = 0.08 * Math.sin(t * 1.5) + 0.36 * up
    // arms: +z of the arm piece points at the hand
    this.arm.rotation.set(0.35 - 1.05 * up, 0.72, 0); this.arm2.rotation.set(0.42 - 1.15 * up + Math.sin(ph) * 0.7 * sp, 1.35 + (o.air ? 0.5 : 0), 0)
    if (o.air) this.arm2.rotation.x = -0.7
    const w = 1 + 0.10 * Math.sin(t * 9.1) + 0.06 * Math.sin(t * 15.7)
    this.flame.scale.set(1.0 / Math.sqrt(w), 0.98 * w, 1); this.flame.rotation.set(0, 0, this.hang.rotation.z * -0.5 + 0.07 * Math.sin(t * 5.3))
    this.cage.rotation.y = this.yaw // the open side always faces the reader
    this.drape(t, sp, o)
    G.updateMatrixWorld(true)
    this.light.copy(LIGHT).applyMatrix4(this.hang.matrixWorld)
  }

  private drape(t: number, sp: number, o: { vy: number; air: boolean }) {
    const { seg, rings, pos, nor } = this.cape, W = seg + 1
    const lift = this.puff
    const P: Vector3[] = []
    for (let j = 0; j <= rings; j++) {
      const u = j / rings, uu = Math.pow(u, 1.25)
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * TAU + Math.PI, c = Math.cos(a), s = Math.sin(a) // c along the run, front is +x
        const fold = 1 + 0.10 * u * Math.cos(a * 7 + 0.6) + 0.05 * u * Math.sin(a * 3 + t * 1.2)
        const R = (0.115 + 0.215 * uu + 0.17 * lift * uu) * fold
        const back = Math.max(0, -c), front = Math.max(0, c)
        const flap = Math.sin(t * 11 - u * 4.2 + a) * 0.05 * u * (sp + lift) + Math.sin(t * 1.6 + a * 2) * 0.012 * u
        let x = c * R - sp * uu * (0.30 * back + 0.05) + flap - 0.02, z = s * R * 0.92 + flap * 0.4
        let y = 0.90 - 0.60 * u + sp * uu * 0.20 * back + sp * uu * 0.05 * front + lift * uu * (0.20 + 0.10 * Math.sin(a * 3)) + Math.abs(flap) * 0.4
        y += 0.02 * u * Math.cos(a * 7 + 0.6)
        if (o.air && o.vy > 0) { y -= 0.05 * uu; x *= 1 - 0.12 * uu; z *= 1 - 0.12 * uu }
        P.push(new Vector3(x, y, z))
        pos.set([x, y, z], (j * W + i) * 3)
      }
    }
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) {
      const l = P[j * W + ((i + seg - 1) % seg)]!, r = P[j * W + ((i + 1) % seg)]!, d = P[Math.min(rings, j + 1) * W + i]!, q = P[Math.max(0, j - 1) * W + i]!
      const ex = r.x - l.x, ey = r.y - l.y, ez = r.z - l.z, fx = d.x - q.x, fy = d.y - q.y, fz = d.z - q.z
      let nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx
      const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m
      const pt = P[j * W + i]!; if (nx * pt.x + nz * pt.z < 0) { nx = -nx; ny = -ny; nz = -nz }
      nor.set([nx * 127, ny * 127, nz * 127, 0], (j * W + i) * 4)
    }
    const g = this.cape.mesh.geometry; g.getAttribute('position').needsUpdate = true; g.getAttribute('normal').needsUpdate = true
    // scarf: streams behind
    const f = this.scarf
    for (let j = 0; j < 10; j++) {
      const u = j / 9, run = sp + lift * 0.8
      const x = -0.12 - u * (0.10 + 0.50 * run), y = 0.90 - u * 0.44 * (1 - run * 0.85) + Math.sin(t * 10 - u * 6) * 0.055 * u * run + lift * u * 0.2, z = 0.09 + Math.sin(t * 7 - u * 5) * 0.05 * u * run + 0.02
      const h = 0.05 + 0.02 * u
      for (const e of [0, 1]) { f.pos.set([x, y + (e ? h : -h), z + (e ? 0.012 : 0)], (j * 2 + e) * 3); f.nor.set([0, 0, 127, 0], (j * 2 + e) * 4) }
    }
    const h = f.mesh.geometry; h.getAttribute('position').needsUpdate = true; h.getAttribute('normal').needsUpdate = true
  }
}

/** The spot of dark under anyone who stands on the ground. */
export const shade = (mat: RawShaderMaterial, r: number) => piece(mat, (p) => { p.ink('shade', PAT.flat); p.group(() => { p.move(0.06, 0.03, 0.02); p.rx(-Math.PI / 2); p.poly(arc(0, 0, r, 0, TAU, 22, r * 0.42)) }) })

// ---------------------------------------------------------------- people of the town
export type Who = 'operator' | 'baker' | 'clerk'
export class Person {
  group = new Group(); head = new Group(); arm = new Group(); body = new Group()
  constructor(mat: RawShaderMaterial, public who: Who) {
    const face = (p: Pen, R: number, skin: string, y = 0) => {
      p.ink(skin); p.ball(0, y, 0, R, { seg: 16, rings: 11 }); p.ball(0, y - R * 0.05, R * 1.02, R * 0.2, { seg: 8, rings: 5, sy: 1.25 })
      p.ink('ink', PAT.ink); for (const s of [-1, 1]) p.group(() => { p.ry(s * 0.36); p.move(0, y + R * 0.14, R); p.poly(arc(0, 0, R * 0.085, 0, TAU, 9, R * 0.13), 0.004) })
    }
    if (who === 'operator') { // tall, thin, headphones, a long coat
      this.body.add(piece(mat, (p) => {
        p.ink('navy'); for (const s of [-1, 1]) { p.group(() => { p.move(s * 0.09, 0, 0); p.lathe([[0.075, 0], [0.05, 0.4]], 8); p.move(0, 0.05, 0.05); p.scale(0.8, 0.5, 1.5); p.ball(0, 0, 0, 0.09, { seg: 8, rings: 5 }) }) }
        p.ink('mint'); p.lathe([[0.30, 0.26], [0.27, 0.5], [0.185, 0.95], [0.21, 1.22], [0.14, 1.36], [0.06, 1.38]], 16, { soft: 0.3 })
        p.ink('cloth'); p.box(-0.035, 0.3, 0.2, 0.035, 1.3, 0.262, { tz: 0.06 }); p.ink('mustard'); p.lathe([[0.075, 1.35], [0.12, 1.37], [0.12, 1.44], [0.07, 1.46]], 12)
      }))
      this.head.add(piece(mat, (p) => {
        face(p, 0.145, 'skinDark', 0.12)
        p.ink('cloth'); p.group(() => { p.move(0, 0.15, -0.035); p.ball(0, 0.03, 0, 0.158, { seg: 14, rings: 9 }) }); p.ball(0, 0.36, -0.06, 0.085, { seg: 10, rings: 7 })
        p.ink('coral'); p.tube(arc(0, 0.13, 0.185, 0, Math.PI, 14).map(([x, y]) => [x, y, 0] as V3), 0.02, 5); for (const s of [-1, 1]) p.group(() => { p.move(s * 0.165, 0.12, 0); p.rz(Math.PI / 2); p.lathe([[0.0, -0.035], [0.072, -0.035], [0.072, 0.035], [0, 0.035]], 12) })
      })); this.head.position.y = 1.43
      this.arm.add(piece(mat, (p) => { // the near arm, bent at the elbow, with one finger out
        p.ink('mint'); p.lathe([[0.052, 0.03], [0.066, -0.26], [0.055, -0.30]], 9); p.group(() => { p.move(0, -0.27, 0); p.rz(0.32); p.lathe([[0.055, 0.03], [0.068, -0.2], [0.075, -0.27], [0.04, -0.27]], 9); p.ink('skinDark'); p.ball(0, -0.32, 0, 0.056, { seg: 9, rings: 6 }); p.tube([[0.01, -0.33, 0], [0.012, -0.47, 0]], 0.02, 6) })
      })); this.arm.position.set(0.2, 1.23, 0.03)
      this.body.add(piece(mat, (p) => { // the far hand rests on her hip
        p.ink('mint'); p.group(() => { p.move(-0.2, 1.24, 0.02); p.rz(-0.72); p.lathe([[0.052, 0.03], [0.064, -0.28], [0.055, -0.32]], 9); p.move(0, -0.30, 0); p.rz(1.75); p.lathe([[0.055, 0.03], [0.062, -0.2], [0.04, -0.26]], 9); p.ink('skinDark'); p.ball(0, -0.28, 0.02, 0.052, { seg: 8, rings: 6 }) })
        p.ink('wood'); p.box(-0.1, 0.62, 0.235, 0.1, 0.86, 0.27); p.ink('cloth'); p.box(-0.08, 0.64, 0.262, 0.08, 0.83, 0.276) // a clipboard hung round her neck
      }))
    } else if (who === 'baker') { // round as a loaf
      this.body.add(piece(mat, (p) => {
        p.ink('navy'); for (const s of [-1, 1]) p.group(() => { p.move(s * 0.14, 0, 0); p.lathe([[0.1, 0], [0.09, 0.3]], 8); p.move(0, 0.05, 0.06); p.scale(0.9, 0.5, 1.4); p.ball(0, 0, 0, 0.11, { seg: 8, rings: 5 }) })
        const R = (y: number) => (y < 0.5 ? 0.26 + (0.14 * (y - 0.24)) / 0.26 : y < 0.78 ? 0.40 - (0.015 * (y - 0.5)) / 0.28 : y < 1.06 ? 0.385 - (0.135 * (y - 0.78)) / 0.28 : 0.25 - (0.17 * (y - 1.06)) / 0.08)
        const n = 11, id = p.part().id; for (let i = 0; i < n; i++) { const a = 0.24 + (0.9 * i) / n, b = 0.24 + (0.9 * (i + 1)) / n; p.ink(i % 2 ? 'cloth' : 'stripeB'); p.id = id; p.lathe([[R(a), a], [R(b), b]], 18) }
        p.ink('cloth'); p.lathe([[0.275, 0.20], [0.415, 0.5], [0.402, 0.76]], 12, { a0: -1.0, a1: 1.0, soft: 0.2 }); p.lathe([[0.402, 0.76], [0.29, 1.02]], 8, { a0: -0.5, a1: 0.5 }); p.ink('redDark'); p.lathe([[0.408, 0.735], [0.41, 0.785]], 20)
      }))
      this.head.add(piece(mat, (p) => { face(p, 0.155, 'skin', 0.12); p.ink('wood'); p.group(() => { p.move(0, 0.06, 0.14); p.scale(1.5, 0.6, 0.6); p.ball(0, 0, 0, 0.06, { seg: 8, rings: 6 }) }); p.ink('cloth'); p.lathe([[0.15, 0.2], [0.15, 0.3]], 12); for (const [x, y, z, r] of [[-0.09, 0.36, 0, 0.11], [0.09, 0.37, 0.02, 0.115], [0, 0.4, -0.05, 0.12]] as [number, number, number, number][]) p.ball(x, y, z, r, { seg: 10, rings: 7 }) })); this.head.position.y = 1.12
      this.arm.add(piece(mat, (p) => { p.ink('stripeB'); p.lathe([[0.065, 0.02], [0.078, -0.2], [0.06, -0.3]], 8); p.ink('skin'); p.lathe([[0.05, -0.28], [0.045, -0.4]], 8); p.ball(0, -0.44, 0, 0.058, { seg: 8, rings: 6 }) })); this.arm.position.set(-0.33, 0.94, 0.05)
      this.body.add(piece(mat, (p) => { p.ink('stripeB'); p.group(() => { p.move(0.33, 0.94, 0.05); p.rz(0.35); p.rx(-0.7); p.lathe([[0.065, 0.02], [0.078, -0.2], [0.06, -0.34]], 8); p.ink('skin'); p.ball(0, -0.42, 0, 0.058, { seg: 8, rings: 6 }) }); p.ink('mustard'); p.group(() => { p.move(0.42, 0.66, 0.36); p.rz(0.5); p.scale(2.1, 0.85, 0.85); p.ball(0, 0, 0, 0.1, { seg: 10, rings: 7 }) }) }))
    } else { // the ferry clerk: small, bent, a peaked cap and an umbrella
      this.body.add(piece(mat, (p) => {
        p.ink('navy'); for (const s of [-1, 1]) p.group(() => { p.move(s * 0.1, 0, 0); p.lathe([[0.08, 0], [0.065, 0.42]], 8); p.move(0, 0.05, 0.05); p.scale(0.8, 0.5, 1.5); p.ball(0, 0, 0, 0.09, { seg: 8, rings: 5 }) })
        p.ink('teal'); p.lathe([[0.27, 0.34], [0.26, 0.6], [0.24, 0.95], [0.17, 1.13], [0.06, 1.18]], 16, { soft: 0.3 }); p.ink('mustard'); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) p.ball(s * 0.07, 0.55 + i * 0.13, 0.245, 0.02, { seg: 6, rings: 4 })
      }))
      this.head.add(piece(mat, (p) => { face(p, 0.14, 'skin', 0.1); p.ink('cloth'); p.group(() => { p.move(0, 0.03, 0.11); p.scale(1.35, 1, 0.7); p.ball(0, 0, 0, 0.085, { seg: 10, rings: 7 }) }); p.ink('teal'); p.lathe([[0.15, 0.17], [0.155, 0.23], [0.2, 0.29], [0.18, 0.33], [0, 0.34]], 16); p.ink('ink'); p.group(() => { p.move(0, 0.18, 0.12); p.rx(0.25); p.scale(1, 0.2, 0.8); p.ball(0, 0, 0, 0.12, { seg: 10, rings: 6 }) }) })); this.head.position.y = 1.17
      this.arm.add(piece(mat, (p) => { p.ink('teal'); p.lathe([[0.05, 0.02], [0.06, -0.3], [0.05, -0.36]], 8); p.ink('skin'); p.ball(0, -0.41, 0, 0.05, { seg: 8, rings: 6 }) })); this.arm.position.set(-0.24, 1.0, 0.03)
      this.body.add(piece(mat, (p) => { p.group(() => { p.move(0.3, 0.62, 0.12); p.ink('coral'); p.lathe([[0, -0.56], [0.055, -0.1], [0.02, 0.05]], 8); p.ink('wood'); p.tube([[0, 0.0, 0], [0, 0.18, 0], [0.05, 0.24, 0], [0.1, 0.18, 0]], 0.014, 5) }); p.ink('teal'); p.group(() => { p.move(0.24, 1.0, 0.03); p.rz(0.2); p.lathe([[0.05, 0.02], [0.055, -0.24]], 8) }) }))
    }
    this.body.add(this.head, this.arm); this.group.add(this.body, shade(mat, who === 'baker' ? 0.5 : 0.4))
  }
  /** wave: 0 to 1. point: 0 to 1, for someone with something to show you. */
  update(t: number, wave = 0, k = 0, point = 0) {
    const b = Math.sin(t * 1.9 + k)
    this.body.scale.set(1 - b * 0.006, 1 + b * 0.012, 1)
    this.head.rotation.set(0.04 * Math.sin(t * 0.8 + k), 0.18 * Math.sin(t * 0.5 + k * 2), 0.05 * Math.sin(t * 0.7 + k))
    this.arm.rotation.z = this.who === 'operator' ? 0.14 + point * (1.95 + 0.07 * Math.sin(t * 2.3)) + wave * (2.35 + 0.30 * Math.sin(t * 8.5)) + 0.04 * b : -0.14 + (wave ? -2.45 * wave + 0.32 * Math.sin(t * 8) * wave : 0.04 * b)
  }
}

// ---------------------------------------------------------------- small moths
export interface Flyer { home: Vector3; R: number; seed: number; size: number; speed: number }
/** All the small moths are one mesh, rewritten every frame. Two paper wings and a body each. */
export class Flock {
  mesh: Mesh; list: Flyer[] = []
  private pos: Float32Array; private nor: Int8Array; private max: number
  constructor(mat: RawShaderMaterial, max = 48) {
    this.max = max
    const V = 22, n = max * V, g = new BufferGeometry()
    this.pos = new Float32Array(n * 3); this.nor = new Int8Array(n * 4)
    const aA = new Uint8Array(n * 4), aB = new Uint8Array(n * 4), st = new Float32Array(n * 3).fill(-999)
    const idx: number[] = []
    for (let m = 0; m < max; m++) {
      const o = m * V
      for (let i = 0; i < V; i++) { aA.set([MAT[i < 16 ? 'moth' : 'ink']!, 0, 60 + (m % 60) * 2 + (i < 8 ? 0 : i < 16 ? 1 : 0), i < 16 ? 0 : PAT.ink], (o + i) * 4); aB.set([MAT.moth!, 0, 0, 0], (o + i) * 4) }
      for (const w of [0, 8]) for (let i = 1; i + 1 < 8; i++) idx.push(o + w, o + w + i, o + w + i + 1)
      for (let i = 17; i + 1 < V; i++) idx.push(o + 16, o + i, o + i + 1)
    }
    g.setAttribute('position', new BufferAttribute(this.pos, 3)); g.setAttribute('normal', new BufferAttribute(this.nor, 4, true)); g.setAttribute('aA', new BufferAttribute(aA, 4)); g.setAttribute('aB', new BufferAttribute(aB, 4)); g.setAttribute('aUV', new BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('aS', new BufferAttribute(st, 3)); g.setIndex(idx)
    this.mesh = new Mesh(g, mat); this.mesh.frustumCulled = false
  }
  add(f: Flyer) { if (this.list.length < this.max) this.list.push(f) }
  /** `clear` is the lamplighter's head: moths fly round it, so they never look like ears. */
  update(t: number, right: Vector3, up: Vector3, out: Vector3, clear?: Vector3) {
    const wing: V2[] = [[0.02, 0.04], [0.34, 0.44], [0.62, 0.42], [0.60, 0.18], [0.44, 0.02], [0.44, -0.22], [0.22, -0.36], [0.02, -0.12]]
    const q = new Vector3(), c = new Vector3()
    for (let m = 0; m < this.max; m++) {
      const f = this.list[m], o = m * 22
      for (let i = 0; i < 22; i++) {
        if (!f) { this.pos.set([0, -900, 0], (o + i) * 3); continue }
        const s = f.seed, a = t * f.speed + s * 6.28
        c.copy(f.home).addScaledVector(right, Math.cos(a) * f.R + Math.sin(a * 2.7 + s) * f.R * 0.25).addScaledVector(up, Math.sin(a * 1.3 + s * 3) * f.R * 0.5 + Math.sin(a * 5.1) * f.R * 0.08).addScaledVector(out, Math.sin(a) * f.R * 0.5)
        if (clear) { const x = q.copy(c).sub(clear).dot(right), y = q.dot(up), d = Math.hypot(x, y) || 1, R = 0.78; if (d < R) c.addScaledVector(right, (x / d) * (R - d)).addScaledVector(up, (y / d) * (R - d)) }
        const flap = Math.abs(Math.sin(t * (9 + 3 * s) + s * 9)), tilt = 0.5 * Math.sin(a * 1.9 + s)
        let x = 0, y = 0
        if (i < 16) { const w = wing[i % 8]!; x = (i < 8 ? 1 : -1) * w[0] * (0.25 + 0.75 * flap); y = w[1] + (1 - flap) * w[0] * 0.55 }
        else { const b: V2[] = [[0, 0.22], [0.045, 0.12], [0.04, -0.2], [0, -0.32], [-0.04, -0.2], [-0.045, 0.12]]; const w = b[i - 16]!; x = w[0]; y = w[1] }
        const cx = x * Math.cos(tilt) - y * Math.sin(tilt), cy = x * Math.sin(tilt) + y * Math.cos(tilt)
        q.copy(c).addScaledVector(right, cx * f.size).addScaledVector(up, cy * f.size).addScaledVector(out, i >= 16 ? 0.02 : 0)
        this.pos.set([q.x, q.y, q.z], (o + i) * 3); this.nor.set([out.x * 127, out.y * 127, out.z * 127, 0], (o + i) * 4)
      }
    }
    const g = this.mesh.geometry; g.getAttribute('position').needsUpdate = true; g.getAttribute('normal').needsUpdate = true
  }
}
export { rng }
