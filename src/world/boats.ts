/**
 * The small boats in the harbour, their ropes, the buoys and the posts. All of it lies on the real waves (src/physics/sea.ts, src/physics/boat.ts).
 *
 * They are the painted fishing boats of the Mediterranean, pointed at both ends: a hull that climbs towards the bow, a tall post in front,
 * bands that follow the rim, a yellow moustache with an eye that looks out for the fishermen, and one thick rope from the post straight down
 * into the water. All of them look the same way, because the wind turns every boat that hangs on one rope. Photos and numbers: docs/research/real/water.md.
 *
 * A boat's own metres: x towards the bow, y up from the water, z to its right side.
 */
import { Group, Mesh, type BufferAttribute, Frustum, Matrix4, Sphere } from 'three'
import { noise } from '../audio/noise'
import { Afloat, type Tie } from '../physics/boat'
import { sea, type Floating } from '../physics/sea'
import { gust } from '../physics/wind'
import { ZONES } from '../render/shaders'
import { haloMesh } from './extras'
import { Kit, Notes, type Lamp } from './kit'
import { PAT } from './palette'
import { Pen, Sink, wedges, type V3 } from './pen'
import type { World } from './world'

const LIT = ZONES - 1
export interface Boat {
  kind: 'boat'; s: number; /** metres in front of the quay wall */ out: number
  long: number; wide: number; high: number; /** seconds it takes to roll over and back */ beat: number
  hull: string; band: string; lip: string; post: string; inside: string; color: [number, number, number]
  /** pointed at both ends with a moustache, or a plain dinghy with a flat stern */ plain?: boolean
  tent?: string; lamp?: boolean; oars?: boolean; nets?: boolean
}
interface Buoy { kind: 'buoy'; s: number; out: number; r: number; mat: string; color: [number, number, number] }
interface Post { kind: 'post'; s: number; out: number; high: number; lean: number }

/** What lies in front of the quay of an island. */
const HARBOUR: Record<string, (Boat | Buoy | Post)[]> = {
  saltwick: [
    { kind: 'boat', s: 15.6, out: 5.2, long: 5.4, wide: 1.9, high: 0.56, beat: 2.9, hull: 'teal', band: 'brick', lip: 'mustard', post: 'mint', inside: 'wood', color: [0.13, 0.36, 0.42], tent: 'bone', nets: true },
    { kind: 'boat', s: 24.2, out: 8.2, long: 3.7, wide: 1.45, high: 0.42, beat: 2.1, hull: 'bone', band: 'bone', lip: 'brick', post: 'wood', inside: 'teal', color: [0.52, 0.47, 0.48], plain: true, oars: true },
    { kind: 'boat', s: 69, out: 6, long: 6.1, wide: 2.1, high: 0.62, beat: 3.4, hull: 'coral', band: 'teal', lip: 'mustard', post: 'mint', inside: 'wood', color: [0.46, 0.20, 0.18], lamp: true, nets: true },
    { kind: 'boat', s: 77.5, out: 4.4, long: 4.0, wide: 1.5, high: 0.44, beat: 2.4, hull: 'mint', band: 'bone', lip: 'coral', post: 'wood', inside: 'brick', color: [0.36, 0.50, 0.44], plain: true, oars: true },
    { kind: 'buoy', s: 20.2, out: 11.5, r: 0.3, mat: 'coral', color: [0.55, 0.24, 0.16] },
    { kind: 'buoy', s: 74, out: 10.5, r: 0.26, mat: 'mustard', color: [0.60, 0.42, 0.16] },
    { kind: 'post', s: 27.6, out: 3.6, high: 1.5, lean: 0.05 }, { kind: 'post', s: 28.5, out: 4.1, high: 1.15, lean: -0.07 },
    { kind: 'post', s: 63.4, out: 8.4, high: 1.35, lean: 0.06 },
  ],
}

/** The hull is one bent surface: u runs from the stern (-1) to the bow (1), y is the height over the water. */
function shape(o: Boat) {
  const L = o.long / 2, W = o.wide / 2, tail = o.plain ? 0.62 : 0
  const rim = (u: number): number => o.high * (1 + (u > 0 ? 0.62 : o.plain ? 0.12 : 0.34) * u * u + (u > 0.6 ? 0.9 * (u - 0.6) ** 2 : 0))
  const keel = (u: number): number => -0.34 + 0.24 * Math.abs(u) ** 5
  const half = (u: number): number => { const e = (1 - Math.abs(u) ** 2.5) ** 0.78; return W * (u < 0 ? tail + (1 - tail) * e : e) }
  /** a point of the outer skin; side 1 is the right one, in: metres inside of it */
  const at = (u: number, y: number, side: number, inside = 0): V3 => {
    const k = keel(u), v = Math.min(1.05, Math.max(0, (y - k) / (rim(u) - k))), rake = u > 0 ? 0.80 + 0.20 * v ** 0.8 : o.plain ? 0.95 + 0.05 * v : 0.84 + 0.16 * v ** 0.8
    return [L * u * rake, y, side * Math.max(0, half(u) * Math.sin(v ** 0.62 * (Math.PI / 2)) ** 0.9 * (0.93 + 0.07 * v) - inside)]
  }
  return { L, W, rim, keel, half, at }
}
const steps = (a: number, b: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const soft = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** One boat in its own metres. Also for boats that lie on land. */
export function drawBoat(k: Kit, o: Boat): void {
  const p = k.p, h = shape(o), U = steps(-1, 1, 14), H = o.high
  /** a band of planks round both sides, between two heights that change along the boat */
  const band = (mat: string, low: (u: number) => number, up: (u: number) => number, pat: number = PAT.plankH) => { for (const side of [1, -1]) { p.ink(mat, pat); const a = U.map(u => h.at(u, low(u), side)), b = U.map(u => h.at(u, up(u), side)); if (side < 0) { a.reverse(); b.reverse() } p.plank(a, b) } }
  const line = (mat: string, y: (u: number) => number, r: number, push = 0.008) => { for (const side of [1, -1]) { p.ink(mat); p.tube(U.map((u): V3 => { const q = h.at(u, y(u), side); return [q[0], q[1], q[2] + side * push] }), r, 6) } }
  const b1 = (u: number): number => h.rim(u) - 0.17 * H, b2 = (u: number): number => b1(u) - (o.plain ? 0.1 : 0.30) * H, b3 = (u: number): number => Math.max(0.1, b2(u) - (o.plain ? 0.02 : 0.06 + 0.62 * soft(0.05, 0.95, u) + 0.16 * soft(-0.5, -1, u)) * H), foot = (): number => 0.075
  band('brick', h.keel, foot); band(o.hull, foot, b3); if (!o.plain) band(o.lip, b3, b2); else band(o.hull, b3, b2); band(o.band, b2, b1); band(o.plain ? o.hull : 'teal', b1, h.rim)
  if (!o.plain) line('bone', b3, 0.02)
  line(o.plain ? 'mustard' : 'wood', b1, o.plain ? 0.05 : 0.028, o.plain ? 0.03 : 0.01) // the dinghy has an old rope round it, so it doesn't scratch
  // the inside: the skin from behind, a floor over the bilge, benches
  for (const side of [1, -1]) { p.ink(o.inside, PAT.plankH); const V = U.map(u => u * 0.965), a = V.map(u => h.at(u, 0.1, side, 0.05)), b = V.map(u => h.at(u, h.rim(u) - 0.01, side, 0.05)); if (side > 0) { a.reverse(); b.reverse() } p.plank(a, b) }
  const F = steps(-0.93, 0.93, 10); p.ink('wood', PAT.plankH); p.plank(F.map(u => h.at(u, 0.12, 1, 0.03)), F.map(u => h.at(u, 0.12, -1, 0.03)))
  line('bone', u => h.rim(u) + 0.012, 0.038, -0.02) // the rim
  for (const u of o.plain ? [-0.42, 0.18] : [-0.5, -0.02, 0.45]) { const y = h.rim(u) * 0.74, z = h.at(u, y, 1, 0.04)[2], x = h.at(u, y, 1)[0]; p.ink('wood', PAT.plankV); p.box(x - 0.13, y - 0.045, -z, x + 0.13, y, z) }
  if (o.plain) { // a flat stern
    const y = [h.keel(-1), 0.1, 0.24, h.rim(-1)], r = y.map(v => h.at(-1, v, 1)), l = y.map(v => h.at(-1, v, -1)); p.ink(o.hull, PAT.plankV); p.quad(l[1]!, r[1]!, r[3]!, l[3]!); p.quad(r[1]!, l[1]!, l[3]!, r[3]!); p.ink('brick'); p.quad(l[0]!, r[0]!, r[1]!, l[1]!)
  }
  // the posts at the ends, and the coil of rope round the front one
  const bow = h.at(1, h.rim(1), 1)[0], top = h.rim(1) + (o.plain ? 0.1 : 0.42)
  p.ink(o.post); p.tube([h.at(1, h.keel(1), 1), [h.at(1, 0.2, 1)[0] + 0.02, 0.2, 0], [bow + 0.02, h.rim(1) - 0.05, 0], [bow + 0.05, top, 0]], t => 0.055 + 0.015 * t, 7)
  if (!o.plain) { const s = h.at(-1, h.rim(-1), 1)[0]; p.ink(o.post); p.tube([h.at(-1, h.keel(-1), 1), [s - 0.02, h.rim(-1) - 0.05, 0], [s - 0.04, h.rim(-1) + 0.24, 0]], 0.055, 7) }
  p.ink('mustard'); for (const [y, r] of [[0.03, 0.085], [0.085, 0.09], [0.14, 0.083]] as const) p.group(() => { p.move(bow + 0.03, h.rim(1) + y, 0); p.rz(0.12); p.ring(r, 0.027, 10, 5) })
  if (!o.plain) { // frames along the washboard, and the eye
    for (const u of steps(-0.78, 0.7, 7)) for (const side of [1, -1]) { const a = h.at(u, b1(u), side), b = h.at(u, h.rim(u), side); p.ink('mustard'); p.tube([[a[0], a[1], a[2] + side * 0.012], [b[0], b[1], b[2] + side * 0.012]], 0.026, 5) }
    for (const side of [1, -1]) { const u = 0.80, y = (b2(u) + b3(u)) / 2 + 0.02, q = h.at(u, y, side), n = h.at(u + 0.05, y, side), a = Math.atan2(-(n[2] - q[2]), n[0] - q[0]); p.group(() => { p.move(q[0], q[1], q[2]); p.ry(a); p.rz(0.35); p.ink('bone'); p.ball(0, 0, side * 0.006, 0.085, { seg: 10, rings: 5, sy: 0.62, sz: 0.3 }); p.ink('ink'); p.ball(0.018, 0, side * 0.026, 0.036, { seg: 8, rings: 4, sz: 0.4 }); p.tube([[-0.105, 0.015, side * 0.02], [-0.03, 0.075, side * 0.028], [0.06, 0.07, side * 0.028], [0.11, 0.025, side * 0.02]], t => 0.007 + 0.013 * Math.sin(Math.PI * t), 5) }) }
  }
  if (o.tent) { // an old sail over the stern, so it doesn't rain in
    const V = steps(-0.93, -0.02, 5), ridge = V.map((u): V3 => [h.at(u, h.rim(u), 1)[0], h.rim(-0.93) + 0.2 + ((u + 0.93) / 0.91) * 0.34, 0])
    for (const side of [1, -1]) { p.ink(o.tent).like('cloth'); const a = V.map(u => { const q = h.at(u, h.rim(u), side); return [q[0], q[1] + 0.02, q[2] + side * 0.05] as V3 }), b = ridge.slice(); if (side < 0) { a.reverse(); b.reverse() } p.both = true; p.plank(a, b); p.both = false }
    const e = ridge[ridge.length - 1]!; p.ink('wood'); p.tube([[e[0], 0.12, 0], [e[0], e[1] + 0.06, 0]], 0.03, 6); p.tube([[ridge[0]![0] - 0.12, ridge[0]![1] - 0.035, 0], [e[0] + 0.2, e[1] - 0.02, 0]], 0.026, 6)
  }
  if (o.nets) { // a rope in its coils, and the box for the fish
    const x = o.long * 0.12; for (let i = 0; i < 5; i++) { p.ink('mustard'); p.group(() => { p.move(x + 0.02 * Math.sin(i * 2.1), 0.15 + i * 0.052, 0.16 + 0.02 * Math.cos(i * 1.7)); p.rx(0.05 * Math.sin(i * 3)); p.ring(0.24 - i * 0.012, 0.03, 16, 5) }) }
    k.crate(x + o.long * 0.17, -0.05, 0.36, 0.14, 0.2)
  }
  if (o.oars) for (const side of [1, -1]) { p.ink('wood'); const a: V3 = [-o.long * 0.34, H * 0.86, side * 0.26], b: V3 = [o.long * 0.34, H * 0.98, side * 0.16]; p.tube([a, b], 0.022, 6); p.ink('coral'); p.group(() => { p.move(a[0], a[1], a[2]); p.box(-0.42, -0.012, -0.055, 0.02, 0.012, 0.055) }) }
  if (o.lamp) { // they fish at night with a lamp at the stern, because the fish come to it
    const x = -o.long * 0.36, y = 1.72; p.ink('wood'); p.tube([[x, 0.1, 0], [x - 0.04, y + 0.34, 0]], 0.04, 7); p.ink('iron'); p.tube([[x - 0.04, y + 0.3, 0], [x - 0.26, y + 0.38, 0], [x - 0.42, y + 0.28, 0]], 0.02, 5); k.lantern(x - 0.42, y - 0.12, 0, 0.62, 5, { from: y + 0.28 })
  }
}

/** A rope between two places. It hangs in a curve as long as there is more of it than it needs. */
class Rope {
  readonly mesh: Mesh
  private base: Float32Array
  constructor(w: World, readonly long: number, r: number) {
    const s = new Sink(!!w.paint), p = new Pen(s); if (w.paint) { p.paint = s; p.repaint = true } p.free(0, 0, 0); p.zone = LIT; p.ink('mustard'); p.tube(steps(0, 1, 12).map((t): V3 => [t, 0, 0]), r, 6)
    this.mesh = new Mesh(wedges(s, 1)[0]!, w.paint?.solid ?? w.solid); this.mesh.frustumCulled = false; this.base = (this.mesh.geometry.getAttribute('position') as BufferAttribute).array.slice() as Float32Array
  }
  set(a: V3, b: V3): void {
    const at = this.mesh.geometry.getAttribute('position') as BufferAttribute, to = at.array as Float32Array, q = this.base, d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l
    const sag = Math.sqrt(Math.max(0, 0.375 * d * (this.long - d)))
    for (let i = 0; i < q.length; i += 3) { const t = q[i]!; to[i] = a[0] + (b[0] - a[0]) * t + nx * q[i + 2]!; to[i + 1] = a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t) + q[i + 1]!; to[i + 2] = a[2] + (b[2] - a[2]) * t + nz * q[i + 2]! }
    at.needsUpdate = true
  }
}

interface Swimmer { o: Boat | Buoy; body: Afloat; rests: boolean; /** what one heard of it last: seconds since its rope creaked, how hard that pulled a picture ago, how far it leaned, which way it rolls and where it turned round */ ear: { still: number; pull: number; roll: number; way: number; turned: number }; group: Group; float: Floating; rope?: Rope; lamps: { from: V3; to: V3; lamp?: Lamp }[]; lot: number }

export class Boats {
  readonly group = new Group()
  private all: Swimmer[] = []
  private posts: Floating[] = []
  private halo: Mesh | null = null
  private halos: { from: V3; to: V3; of: Swimmer }[] = []

  constructor(private w: World) {
    const list = HARBOUR[w.island.id], wall = w.island.shore; if (!list) return
    const strip = w.island.strip, edge = strip.side < 0 ? strip.radiusAt(0) - wall[0] : wall[1] - strip.radiusAt(0)
    const spot = (s: number, out: number): { x: number; z: number; tx: number; tz: number } => { const f = strip.frame(s), r = -edge - out; return { x: f.x + f.tz * r, z: f.z - f.tx * r, tx: f.tx, tz: f.tz } }
    const wood = { solid: new Sink(), paint: w.paint ? new Sink(true) : null, marks: w.paint ? new Sink(true) : null }
    let seed = 900
    for (const o of list) {
      const at = spot(o.s, o.out)
      if (o.kind === 'post') { // an old oak trunk in the mud, everybody ties up at it
        const p = new Pen(wood.solid); if (wood.paint) { p.paint = wood.paint; p.marks = wood.marks!; p.repaint = true } p.free(at.x, 0, at.z, Math.atan2(at.tz, at.tx)); p.zone = LIT; p.casts = true; p.group(() => { p.rz(o.lean); p.ink('wood', PAT.ribs, 'wood'); p.lathe([[0.15, -2.2], [0.145, 0], [0.13, o.high], [0.09, o.high + 0.05], [0.001, o.high + 0.06]], 10); p.ink('mustard'); for (const y of [0.24, 0.3, 0.36]) p.group(() => { p.move(0, o.high - y, 0); p.rx(0.1); p.ring(0.155, 0.026, 12, 5) }) })
        const f: Floating = { x: at.x, z: at.z, yaw: 0, long: 0.15, wide: 0.15, high: o.high, stir: 0.4, color: [0.16, 0.10, 0.11] }; this.posts.push(f); sea.floats.add(f); continue
      }
      const yaw = Math.atan2(at.tz, -at.tx), fx = -at.tx, fz = -at.tz, long = o.kind === 'boat' ? o.long : o.r * 2, wide = o.kind === 'boat' ? o.wide : o.r * 2
      const notes = new Notes(), group = new Group(), sink = new Sink(), p = new Pen(sink), k = new Kit(p, notes, seed++), paint = w.paint ? (p.paint = new Sink(true)) : null, marks = w.paint ? (p.marks = new Sink(true)) : null; p.repaint = !!w.paint
      p.free(0, 0, 0); p.zone = LIT
      // made fast at the bottom, a little ahead of the bow: that is where the rope goes into the water
      let ties: Tie[], rope: Rope | undefined
      if (o.kind === 'boat') { drawBoat(k, o); const h = shape(o), on: V3 = [h.at(1, h.rim(1), 1)[0] + 0.06, 0, h.rim(1) + 0.02], far = long / 2 + 1.7, hang = Math.hypot(far - on[0], 3.2 + on[2]) + 0.25; ties = [{ on, to: [at.x + fx * far, -3.2, at.z + fz * far], long: hang }]; rope = new Rope(w, hang, 0.034); this.group.add(rope.mesh) }
      else { p.ink(o.mat); p.ball(0, 0.06, 0, o.r, { seg: 16, rings: 9, sy: 0.92 }); p.ink('bone'); p.lathe([[o.r * 1.0, 0.0], [o.r * 1.015, 0.05], [o.r * 0.985, 0.1]], 16); p.ink('iron'); p.tube([[0, o.r * 0.9, 0], [0, o.r + 0.1, 0]], 0.035, 6); p.group(() => { p.move(0, o.r + 0.16, 0); p.rx(Math.PI / 2); p.ring(0.075, 0.02, 12, 5) }); ties = [{ on: [0, 0, -0.1], to: [at.x + fx * 0.5, -3.2, at.z + fz * 0.5], long: 3.22 }] }
      for (const [s, mat, order] of [[sink, w.solid, 0], [paint, w.paint?.solid, 0], [marks, w.paint?.marks, 3]] as const) { const g = s?.count && mat ? wedges(s, 1, !order)[0] : undefined; if (!g || !mat) continue; const m = new Mesh(g, mat); m.renderOrder = order; group.add(m) }
      this.group.add(group)
      const float: Floating = { x: at.x, z: at.z, yaw, long: o.kind === 'boat' ? long * 0.46 : o.r * 0.95, wide: wide * (o.kind === 'boat' ? 0.40 : 0.475), high: o.kind === 'boat' ? o.high : o.r + 0.05, stir: 0, color: o.color, open: o.kind === 'boat' }; sea.floats.add(float)
      const q: Swimmer = { o, rests: false, ear: { still: 9, pull: 0, roll: 0, way: 0, turned: 0 }, body: new Afloat(at.x, at.z, yaw, Math.max(1, long), Math.max(0.6, wide), o.kind === 'boat' ? o.beat : 1.15, ties), group, float, rope, lamps: notes.lamps.map(l => ({ from: [...l.p] as V3, to: l.p, lamp: l })), lot: strip.lotAt(o.s).i }; this.all.push(q)
      for (const l of notes.halos) this.halos.push({ from: [...l.p] as V3, to: l.p, of: q })
      if (notes.halos.length) { this.halo = haloMesh(notes.halos, w.ink.halo); this.halo.renderOrder = 5; this.group.add(this.halo) }
    }
    for (const [s, mat, order] of [[wood.solid, w.solid, 0], [wood.paint, w.paint?.solid, 0], [wood.marks, w.paint?.marks, 3]] as const) { const g = s?.count && mat ? wedges(s, 1, !order)[0] : undefined; if (g && mat) { const m = new Mesh(g, mat); m.renderOrder = order; this.group.add(m) } }
    w.scene.add(this.group); for (let i = 0; i < 240; i++) this.move(1 / 30, true) // eight seconds of sea before anybody looks, so nothing jerks
  }

  update(dt: number): void { if (!this.all.length) return; const c = this.w.camera; VIEW.setFromProjectionMatrix(MAT.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); this.move(dt) }
  /** Is it in the picture, with its rope and its mast? In the street you never see the harbour, so there nothing here costs anything. */
  sees(q: Swimmer): boolean { BALL.center.set(q.body.x, 1, q.body.z); BALL.radius = q.body.long / 2 + 3; return VIEW.intersectsSphere(BALL) }
  private move(dt: number, all = false): void {
    const strip = this.w.island.strip
    for (const q of this.all) {
      if (!all && !this.sees(q)) { q.rests = true; continue }
      if (q.rests) { q.body.settle(); q.rests = false }
      const b = q.body, f = strip.frame(q.o.s), g = gust(q.o.s, sea.time), push = 0.05 * g * g; b.step(dt, f.tx * push, f.tz * push); if (!all && q.o.kind === 'boat') this.heard(q, q.o, dt)
      q.group.position.set(b.x, b.y, b.z); q.group.rotation.set(0, b.yaw, 0); q.group.rotateZ(b.pitch); q.group.rotateX(b.roll); q.group.updateMatrixWorld(true)
      q.float.x = b.x; q.float.z = b.z; q.float.yaw = b.yaw; q.float.stir = 0.12 + 0.88 * b.stir
      const e = q.group.matrixWorld.elements, world = (v: V3, out: V3): V3 => { for (let i = 0; i < 3; i++) out[i] = e[i]! * v[0] + e[4 + i]! * v[1] + e[8 + i]! * v[2] + e[12 + i]!; return out }
      if (q.rope) { const t = b.ties[0]!; q.rope.set(world([t.on[0], t.on[2], -t.on[1]], P), t.to) }
      for (const l of q.lamps) { world(l.from, l.to); const n = this.w.places[q.lot]?.notes.lamps; if (l.lamp && n && !n.includes(l.lamp)) n.push(l.lamp) }
      for (const h of this.halos) if (h.of === q) world(h.from, h.to)
    }
    if (this.halo) { const c = this.halo.geometry.getAttribute('aC') as BufferAttribute; this.halos.forEach((h, i) => { for (let q = 0; q < 4; q++) c.setXYZW(i * 4 + q, h.to[0], h.to[1], h.to[2], LIT) }); c.needsUpdate = true }
  }
  /** Its rope creaks when it gets tight, and the water slaps under it where it stops rolling over and comes back. */
  private heard(q: Swimmer, o: Boat, dt: number): void {
    const e = q.ear, b = q.body, at: V3 = [b.x, b.y + 0.3, b.z], pull = b.pull[0]!, tug = dt > 0 ? (pull - e.pull) / dt : 0, way = Math.sign(b.roll - e.roll); e.still += dt
    if (pull > 0.12 && e.pull <= 0.12 && tug > 0.8 && e.still > 5) { e.still = 0; noise('creak', { at, size: o.long / 12, force: Math.min(1, 0.2 + tug / 10) }) }
    if (way && way !== e.way) { const wide = Math.abs(b.roll - e.turned); if (e.way && wide > 0.06) noise('slap', { at, force: Math.min(0.6, wide * 4), gain: 0.6 }); e.way = way; e.turned = b.roll }
    e.pull = pull; e.roll = b.roll
  }
  gone(): void { this.group.removeFromParent(); for (const q of this.all) sea.floats.delete(q.float); for (const f of this.posts) sea.floats.delete(f); this.group.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() }) }
}
const P: V3 = [0, 0, 0], VIEW = new Frustum(), MAT = new Matrix4(), BALL = new Sphere()
