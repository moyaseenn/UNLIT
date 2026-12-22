/**
 * The ferry that lies at the left end of every street. Everything of it is in its own metres, like
 * a building's: x along the street, y up from the deck, z from the building line towards the reader.
 *
 * It floats on the same waves you see (src/physics/sea.ts), so it is never quite still. A boat this wide
 * (4.6 m) rolls over and back in about four seconds: T = 2·C·B/√GM with C near .39 and GM near .9 m, the
 * rule ships are measured by. The deck under your feet goes up and down with it, a little less than the
 * real thing would, because somebody has to run on it.
 */
import { Group, Mesh } from 'three'
import type { Ledge } from '../move/body'
import { sea, type Floating } from '../physics/sea'
import { ZONES } from '../render/shaders'
import { nameMesh } from './letters'
import { haloMesh } from './extras'
import { Kit, Notes } from './kit'
import { PAT } from './palette'
import { Pen, Sink, wedges, type V2, type V3 } from './pen'
import type { Folk } from './people'
import { smokeMesh } from './smoke'
import { yawAt } from './strip'
import type { World } from './world'

const LIT = ZONES - 1
/** middle of the boat, metres left of where the street begins */
export const BERTH = -5.6
/** the deck you can walk on, from the bow to the plank */
const FROM = -4.1, FRONT = 3.35, BACK = -1.25
/** seconds it takes to roll over and back, and how much of the real sea it gets */
const ROLL = 4, CALM = 0.4
/** the middle of the hull, across the street */
const MID = (FRONT + BACK) / 2

/** the line of the bulwark: high at the bow, low in the middle, a little up again at the stern */
const rim = (x: number): number => 0.16 + 0.95 * Math.max(0, (-x - 0.6) / 4.4) ** 2 + 0.22 * Math.max(0, (x - 1.6) / 3.2) ** 2

export class Ferry {
  readonly group = new Group()
  private lamps: { from: V3; to: V3 }[] = []
  private halo: Mesh | null = null
  private halos: { from: V3; to: V3 }[] = []
  private mate: Folk
  private ledge: Ledge
  private up = 0; private roll = 0; private spin = 0
  /** Deepwick winds down inside a well, so one turn further down a house stands right under the boat, and the boat's hull hangs right in front of that house. These are the houses. Only one of the two is ever drawn, the one you are near */
  private under: number[] = []
  private float: Floating = { x: 0, z: 0, yaw: 0, long: 4.75, wide: 2.25, high: 3.2, stir: 0.3, color: [0.36, 0.15, 0.15] }

  constructor(private w: World) {
    const l = w.lot(0), sink = new Sink(), notes = new Notes(), p = new Pen(sink), k = new Kit(p, notes, 77)
    p.free(0, 0, 0); p.zone = LIT
    const paint = w.paint ? (p.paint = new Sink(true)) : null, marks = w.paint ? (p.marks = new Sink(true)) : null
    p.repaint = !!w.paint
    draw(k, l.y)
    for (const [s, mat, order] of [[sink, w.solid, 0], [paint, w.paint?.solid, 0], [marks, w.paint?.marks, 3]] as const) {
      const g = s?.count && mat ? wedges(s, 1, !order)[0] : undefined; if (!g || !mat) continue
      const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; this.group.add(m)
    }
    const names = nameMesh(notes.words, w.ink.glyphs, w.sheet); if (names) this.group.add(names)
    if (notes.smoke.length) this.group.add(smokeMesh(notes.smoke, w.ink))
    if (notes.halos.length) { this.halo = haloMesh(notes.halos, w.ink.halo); this.halo.renderOrder = 5; w.scene.add(this.halo); this.halos = notes.halos.map(h => ({ from: [...h.p] as V3, to: h.p })) }
    // its lamps shine along with those of the first house
    this.lamps = notes.lamps.map(q => ({ from: [...q.p] as V3, to: q.p }))
    w.places[0]?.notes.lamps.push(...notes.lamps)
    this.mate = w.person({ build: 'broad', head: 'cap', extra: 'beard' }, 41, undefined, undefined); this.mate.zone = LIT; this.mate.pose = 'wave'
    this.ledge = { id: 'ferry', x0: l.s0 + BERTH + FROM, x1: l.s0 + 0.2, y: l.y, stone: true, lit: true }
    w.carry(0, this.ledge); w.ground.min = this.ledge.x0 + 0.5
    const o = w.out(l, l.s0 + BERTH - l.s, 0, MID); if (l.y > 12) w.island.lots.forEach((_, i) => { const q = w.lot(i); if (q.s0 > 60 && Math.hypot(q.x - o[0], q.z - o[2]) < 11) this.under.push(i) })
    w.scene.add(this.group); this.update(0)
  }

  update(dt: number): void {
    const w = this.w, l = w.lot(0), x = l.s0 + BERTH - l.s, yaw = yawAt(l.s0 + BERTH), c = Math.cos(yaw), s = Math.sin(yaw), o = w.out(l, x, 0, MID)
    // the water at ten places under the hull. What is shorter than the boat cancels itself out, the boat never feels it.
    let mean = 0, lean = 0; for (const f of [-4, -2, 0, 2, 4]) for (const q of [-1.9, 1.9]) { const h = sea.height(o[0] + c * f + s * q, o[2] - s * f + c * q); mean += h / 10; lean += (h * q) / 36.1 }
    const w0 = (Math.PI * 2) / ROLL; dt = Math.min(dt, 0.05); this.up += (CALM * mean - this.up) * (1 - Math.exp(-dt * 4))
    this.spin += dt * (-w0 * w0 * (this.roll - CALM * lean) - 2 * 0.17 * w0 * this.spin); this.roll += dt * this.spin
    if (this.under.length) this.meet(w.body.x > l.s0 + 60)
    const up = this.up; Object.assign(this.float, { x: o[0], z: o[2], yaw }); sea.floats.add(this.float)
    this.group.position.set(...w.out(l, x, up, 0)); this.group.rotation.set(0, yaw, 0)
    this.group.rotateX(-this.roll); this.group.updateMatrixWorld(true)
    this.ledge.y = l.y + up
    const e = this.group.matrixWorld.elements
    const world = (v: V3, out: V3): void => { for (let i = 0; i < 3; i++) out[i] = e[i]! * v[0] + e[4 + i]! * v[1] + e[8 + i]! * v[2] + e[12 + i]! }
    for (const q of [...this.lamps, ...this.halos]) world(q.from, q.to)
    if (this.halo) { const c = this.halo.geometry.getAttribute('aC'); this.halos.forEach((h, i) => { for (let q = 0; q < 4; q++) c.setXYZW(i * 4 + q, h.to[0], h.to[1], h.to[2], LIT) }); c.needsUpdate = true }
    world([-3.75, 0, 0.7], P); this.mate.at.set(...P); this.mate.yaw = yawAt(l.s0 + BERTH) + 0.5
    const near = Math.abs(w.body.x - (l.s0 + BERTH - 3.7)) < 9
    this.mate.pose = near ? 'wave' : 'lean'; this.mate.look = near ? w.kid.light : null
  }
  /** away: the player is a long way down the street. Then the boat isn't drawn, and the houses under it are */
  private meet(away: boolean): void {
    this.group.visible = !away; if (this.halo) this.halo.visible = !away
    for (const i of this.under) this.w.places[i]?.group.traverse(m => { if (away) m.layers.enable(0); else m.layers.disable(0) })
  }
  /** over the ferryman's cap, where the key hangs */
  sign(): V3 { const l = this.w.lot(0); return this.w.out(l, l.s0 + BERTH - l.s - 3.75, 2.25, 0.7) }
  aboard(): boolean { return this.w.body.x < this.w.lot(0).s0 - 0.9 }
  gone(): void { if (this.under.length) this.meet(true); sea.floats.delete(this.float); this.group.removeFromParent(); this.halo?.removeFromParent(); this.w.ground.min = 0.4 }
}
const P: V3 = [0, 0, 0]

/** high: metres from the deck down to the sea */
function draw(k: Kit, high: number): void {
  const p = k.p, low = -high - 0.5
  // the hull: planks from bow to stern, a white line under the rim
  const side = (top: (x: number) => number, bottom: (x: number) => number): V2[] => { const a: V2[] = [], b: V2[] = []; for (let i = 0; i <= 20; i++) { const x = -5 + (i / 20) * 9.7; a.push([x, top(x)]); b.unshift([x, bottom(x)]) } return [...a, ...b].reverse() }
  const keel = (x: number): number => (x < -3.4 ? low + ((-3.4 - x) / 1.6) ** 1.6 * (-low - 0.4) : low)
  p.ink('coral', PAT.plankH, 'brick'); p.slab(side(() => -0.1, keel), BACK, FRONT)
  for (const z of [BACK, FRONT - 0.1]) { p.ink('coral', PAT.plankH, 'brick'); p.slab(side(rim, () => -0.12), z, z + 0.1) }
  for (const z of [BACK - 0.02, FRONT + 0.02]) {
    p.ink('bone'); p.tube(Array.from({ length: 21 }, (_, i): V3 => { const x = -5 + (i / 20) * 9.7; return [x, rim(x) - 0.32, z] }), 0.05, 6)
    p.ink('wood'); p.tube(Array.from({ length: 21 }, (_, i): V3 => { const x = -5 + (i / 20) * 9.7; return [x, rim(x) + 0.02, z] }), 0.085, 7)
  }
  p.ink('wood', PAT.plankH, 'mustard'); p.box(-4.9, -0.1, BACK + 0.1, 4.7, 0, FRONT - 0.1)
  // fenders of rope between the hull and the wall
  for (const x of [3.2, 1.2, -1.2]) { p.ink('mustard', PAT.ribs, 'wood'); p.group(() => { p.move(x, -0.95, FRONT + 0.16); p.lathe([[0.05, 0], [0.15, 0.08], [0.17, 0.3], [0.15, 0.52], [0.05, 0.6]], 9) }); p.ink('iron'); p.tube([[x, -0.35, FRONT + 0.14], [x, 0.14, FRONT + 0.05]], 0.02, 5) }
  // the plank to the street
  p.ink('wood', PAT.plankV, 'mustard'); p.box(4.5, 0.0, 1.0, 5.85, 0.07, 2.5)
  // the cabin, with the wheelhouse on top of it
  p.ink('teal', PAT.plankV, 'mint'); p.box(0.7, 0, -1.05, 4.0, 2.4, 0.55)
  p.ink('bone'); p.box(0.62, 0, -1.1, 4.08, 0.16, 0.62)
  for (const x of [1.55, 3.15]) k.window(x, 1.0, 0.95, 0.95, { z: 0.56, kind: 'flat', bars: 'cross' })
  p.ink('mustard'); p.box(0.4, 2.4, -1.25, 4.3, 2.56, 0.95)
  p.ink('coral', PAT.plankV, 'rose'); p.box(0.95, 2.56, -0.95, 2.55, 4.05, 0.35)
  k.window(1.75, 3.05, 0.95, 0.75, { z: 0.36, kind: 'flat', bars: 'cross' })
  p.ink('teal'); p.box(0.75, 4.05, -1.1, 2.75, 4.2, 0.6)
  // the funnel, and what comes out of it
  p.group(() => { p.move(3.45, 2.56, -0.35); p.ink('redDark'); p.lathe([[0.4, 0], [0.36, 1.3]], 14); p.ink('bone'); p.lathe([[0.37, 1.3], [0.36, 1.75]], 14); p.ink('ink', PAT.flat); p.lathe([[0.4, 1.75], [0.4, 2.1], [0.3, 2.1]], 14) })
  k.n.smoke.push({ p: [3.45, 4.5, -0.35], zone: LIT, size: 0.8 })
  // a ring to throw to anybody who falls in
  p.group(() => { p.move(2.35, 1.42, 0.62); for (let i = 0; i < 4; i++) { p.ink(i % 2 ? 'bone' : 'coral'); const a = (i / 4) * Math.PI * 2; p.tube(Array.from({ length: 7 }, (_, j): V3 => { const b = a + (j / 6) * (Math.PI / 2); return [Math.cos(b) * 0.3, Math.sin(b) * 0.3, 0] }), 0.085, 7) } })
  // the mast, and lamps on a rope from it to the wheelhouse
  p.ink('wood'); p.tube([[-3.3, 0, 0.2], [-3.3, 5.1, 0.2]], 0.085, 8); k.finial(-3.3, 5.1, 0.2, 0.7)
  const line = k.rope(k.tie([-3.3, 4.9, 0.2]), k.tie([0.95, 4.25, 0.2]), 0.55)
  for (const t of [0.24, 0.5, 0.76]) { const [x, y, z] = line(t); k.lantern(x, y - 0.42, z, 0.62, 4.4, { from: y }) }
  k.board(-1.6, 1.85, -0.95, 'Ferry', 0.95, { w: 2.5, frame: 'mustard', back: 'board', mat: 'cream', legs: 1.2 })
  k.barrel(0.15, -0.5, 0.8); k.crate(-2.5, -0.6, 0.62, 0, 0.2)
  // tied up at the bow and the stern
  p.ink('mustard'); p.tube([[4.4, 0.3, FRONT], [5.1, -0.05, FRONT + 0.1], [6.0, 0.12, FRONT + 0.3]], 0.03, 6)
}
