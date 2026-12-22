/**
 * A paper lantern as big as a cart, with a little swing under it. In this town light holds you, so whoever is too old or too round to climb gets carried:
 * it comes down out of the night, they sit down, it takes them up along the front, and then it goes back to where it came from.
 *
 * Its place is the middle of the seat, in the building's own metres. Whoever flies it says where it is, and what hangs under it comes a little later, the way
 * a weight on a rope does: a swing this long needs 2.8 seconds to come back, whoever sits on it (docs/research/real/walk.md). Who sits on it, and where it goes: game/carried.ts.
 */
import { Group, Vector3 } from 'three'
import { haloMesh, type HaloMesh } from './extras'
import { cord, wood } from './fronts/tower/forms'
import { lathe } from './fronts/tower/build'
import { behind } from './handlamp'
import type { Lamp } from './kit'
import type { V2, V3 } from './pen'
import type { Rule } from './pieces'
import { clear, LIT, prop } from './prop'
import { yawAt, type Lot } from './strip'
import type { World } from './world'

const RULES: Record<string, Rule> = {
  paper: ['glass skin', { lines: 0, ink: 1.3 }], crown: ['#e39a3a skin', { lines: 0.2, ink: 1.3 }], rib: ['#8a4f24 planks', { wear: 0.2, lines: 0.2, ink: 0.7 }],
  rope: ['hemp rope', { ink: 1.1 }], seat: ['#a8622f planks', { wear: 0.6, lines: 0.6, ink: 1.5 }], tin: ['brass metal', { wear: 0.4, lines: 0.4, ink: 1.2 }],
}
/** the bar that keeps the ropes apart over their heads, the mouth of the paper, and its shape from there: how wide, how high over the seat */
const BAR = 1.14, MOUTH = 1.4, SHAPE: V2[] = [[0.15, MOUTH], [0.27, 1.49], [0.4, 1.63], [0.48, 1.8], [0.5, 1.96], [0.46, 2.13], [0.35, 2.28], [0.18, 2.38], [0.001, 2.41]], HIGH = 6
/** how far its light falls, how big its glow is, and how long the swing is that hangs from its middle */
const REACH = 3.6, GLOW = 3.4, LONG = 1.9

export class Balloon {
  readonly group = new Group(); private next = new Group()
  /** the middle of the seat: along the front, up, out from the wall. And how fast it moves */
  readonly at: V3; readonly v: V3 = [0, 0, 0]
  /** how it is turned, 0 = whoever sits on it looks at us, and how far it hangs to the side */
  turn: number; private tilt = 0; private tilts = 0; private nods = 0; private nodding = 0; private gives = 0; private giving = 0; private t = 0
  private halo: HaloMesh; private lamp: Lamp; private f = new Vector3(); private bright = 0
  /** wide: from the middle of the seat to each rope */
  constructor(private w: World, private lot: Lot, private i: number, readonly wide: number, at: V3, turn: number) {
    this.at = [...at]; this.turn = turn
    prop(w, this.group, 83, RULES, put => {
      const low = SHAPE.slice(0, HIGH), top = SHAPE.slice(HIGH - 1), n = 16
      put('paper', 'paper', lathe(low, n)); put('crown', 'crown', lathe(top, n))
      for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * Math.PI * 2; put('rib' + k, 'rib', cord(SHAPE.map(([r, y]): V3 => [Math.sin(a) * (r + 0.004), y, Math.cos(a) * (r + 0.004)]), 0.0075, { sides: 5 })) }
      put('ring', 'rib', cord(Array.from({ length: 17 }, (_, k): V3 => { const a = (k / 16) * Math.PI * 2; return [Math.sin(a) * 0.155, MOUTH, Math.cos(a) * 0.155] }), 0.014, { sides: 6 }))
      put('cup', 'tin', lathe([[0.02, MOUTH - 0.1], [0.06, MOUTH - 0.09], [0.066, MOUTH - 0.05], [0.05, MOUTH - 0.045]], 10, 0, 0, 0, { capBottom: true })); put('flame', 'paper', lathe([[0.03, MOUTH - 0.05], [0.042, MOUTH - 0.02], [0.03, MOUTH + 0.03], [0.001, MOUTH + 0.09]], 8))
      put('bar', 'rib', cord([[-wide - 0.05, BAR, 0], [0, BAR + 0.012, 0], [wide + 0.05, BAR, 0]], 0.02, { sides: 7 }))
      for (const s of [-1, 1]) {
        put('rope' + s, 'rope', cord([[s * wide, -0.05, 0], [s * wide, BAR * 0.5, 0], [s * wide, BAR + 0.02, 0]], 0.0125, { lump: 0.05, seed: 'r' + s })); put('knot' + s, 'rope', cord([[s * wide, -0.075, 0], [s * wide, -0.05, 0], [s * wide, -0.03, 0]], 0.024, { lump: 0.15, seed: 'k' + s }))
        put('up' + s, 'rope', cord([[s * wide, BAR, 0], [s * (wide * 0.5 + 0.075), (BAR + MOUTH) / 2, 0], [s * 0.15, MOUTH, 0]], 0.01, { lump: 0.05, seed: 'u' + s })); put('wire' + s, 'tin', cord([[s * 0.15, MOUTH, 0], [s * 0.06, MOUTH - 0.06, 0]], 0.005, { sides: 5 }))
      }
      put('seat', 'seat', wood([[-wide - 0.055, -0.018, 0], [0, -0.018, 0], [wide + 0.055, -0.018, 0]], 0.2, 0.036, [0, 1, 0], { seed: 'seat', n: 2, edge: 0.012, crooked: 0.004, chip: 0.012 }))
    }, LIT)
    w.scene.add(this.group)
    this.halo = haloMesh([{ p: [0, 0, 0], zone: 99, size: GLOW, power: 1, tint: 0 }], w.ink.halo); this.halo.renderOrder = 5; w.scene.add(this.halo)
    this.lamp = { p: [0, 0, 0], r: 0, zone: LIT, s: lot.s }; w.places[i]?.notes.lamps.push(this.lamp); this.update(0, this.at)
  }
  /** One moment later it is here. */
  update(dt: number, to: V3): void {
    this.t += dt; const was = this.v[0]; if (dt > 0) for (const k of [0, 1, 2] as const) { this.v[k] = (to[k] - this.at[k]) / dt; this.at[k] = to[k] }
    // what hangs under it comes a little later than the paper, and the seat gives when somebody sits down
    if (dt > 0) for (let n = 0; n < 2; n++) { const h = dt / 2, g = 9.81 / LONG; this.tilts += (-g * Math.sin(this.tilt) - ((this.v[0] - was) / dt / LONG) * 0.5 - 2.6 * this.tilts) * h; this.tilt += this.tilts * h; this.nodding += (-g * Math.sin(this.nods) - 2.2 * this.nodding) * h; this.nods += this.nodding * h; this.giving += (-90 * this.gives - 9 * this.giving) * h; this.gives += this.giving * h }
    // whoever sits on it gets drawn a tick after they were told where to be, so what we see of it waits that long too, or their hands would be beside the ropes
    const g = this.next, p = this.at, show = this.group, now = (): void => { show.position.copy(g.position); show.quaternion.copy(g.quaternion) }; if (dt > 0) now()
    g.position.set(...this.w.out(this.lot, p[0], p[1] + this.gives, p[2])); g.rotation.set(0, yawAt(this.lot.s + p[0]) + this.turn, 0, 'YXZ'); g.rotateOnWorldAxis(OUT.set(Math.sin(yawAt(this.lot.s + p[0])), 0, Math.cos(yawAt(this.lot.s + p[0]))), this.tilt); g.rotateX(this.nods)
    g.updateMatrixWorld(true); if (!dt) now(); show.updateMatrixWorld(true); this.bright = Math.min(1, this.bright + dt * 3); this.f.set(0, 1.7, 0).applyMatrix4(show.matrixWorld)
    const f = this.f, k = this.bright * (1 + 0.03 * Math.sin(this.t * 3.1 + Math.sin(this.t * 1.3))); this.lamp.p[0] = f.x; this.lamp.p[1] = f.y; this.lamp.p[2] = f.z; this.lamp.s = this.lot.s + p[0]; this.lamp.r = REACH * k
    const c = this.halo.geometry.getAttribute('aC'), h = this.halo.geometry.getAttribute('aH'); behind(BACK.copy(f), this.w.camera.position); for (let q = 0; q < 4; q++) { c.setXYZW(q, BACK.x, BACK.y, BACK.z, 99); h.setXY(q, GLOW, 0.75 * k) } c.needsUpdate = h.needsUpdate = true
  }
  /** Somebody lets themselves down on it, or gets up: it gives a little, and swings back under them. */
  sits(k = 1): void { this.giving -= 0.55 * k; this.nodding += 0.22 * k }
  /** how far it hangs to the side right now, in degrees */
  get leans(): number { return this.tilt * 57.3 }
  /** A place on it, in the world: to the right of whoever sits there, up from the seat, ahead of them. */
  spot(right: number, up: number, ahead: number): V3 { const q = this.f.set(-right, up, ahead).applyMatrix4(this.next.matrixWorld); return [q.x, q.y, q.z] }
  gone(): void {
    const list = this.w.places[this.i]?.notes.lamps, n = list?.indexOf(this.lamp) ?? -1; if (n >= 0) list!.splice(n, 1)
    clear(this.group); this.group.removeFromParent(); this.halo.geometry.dispose(); this.halo.removeFromParent()
  }
}
const OUT = new Vector3(), BACK = new Vector3()
