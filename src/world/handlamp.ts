/**
 * The lamp that calls. Somebody in the dark who wants you to come strikes a match, lights a ship's lantern and moves it slowly up and down.
 * It is a real signal and the only one in this game: a railwayman raises and lowers his lantern for "come ahead", and the coastguard shows a
 * light moving up and down for "here you can land" (docs/research/real/first-minutes.md, "The lamp that calls").
 *
 * It hangs from a hand the way anything hangs: its weight pulls it under the hand, so it stays behind when the hand sets off, swings through
 * when it stops, and the wind has it a little. Nobody animates that.
 */
import { Group, Mesh, Vector2, Vector3, Vector4 } from 'three'
import { BREEZE, gust } from '../physics/wind'
import { haloMesh, type HaloMesh } from './extras'
import { cord } from './fronts/tower/forms'
import { lathe } from './fronts/tower/build'
import type { Lamp } from './kit'
import { Ring } from './life/flame-ring'
import type { Shape } from './fronts/tower/shape'
import { Make } from './make'
import { Pen, Sink, wedges, type V3 } from './pen'
import type { Piece, Rule } from './pieces'
import { yawAt } from './strip'
import type { World } from './world'
import { ZONES } from '../render/shaders'

/** A ship's anchor lantern stands 28 to 56 cm high. This one is 46 with its handle up. */
const TALL = 0.46
/** from the hand down to the middle of its weight, and down to the flame */
const HEAVY = 0.31, FLAME = 0.285
/** where the handle is hinged */
const HINGE = 0.2
/** how far it shines, in metres. Ours reaches 4.1 */
const REACH = 4.2, GLOW = 2.1

const RULES: Record<string, Rule> = {
  tin: ['brass metal', { wear: 0.4, lines: 0.4, ink: 1.5 }], wire: ['iron metal', { ink: 0.6 }],
  lit: ['glass skin', { lines: 0, ink: 0.8 }], cold: ['#2b3150 skin', { lines: 0.3, ink: 0.8 }],
}
const GLASS: [number, number][] = [[0.046, 0.1], [0.066, 0.124], [0.077, 0.158], [0.074, 0.198], [0.054, 0.236], [0.045, 0.248]]

/** how high its handle is when it stands on the ground */
export const HANDLE = TALL
export class HandLamp {
  readonly group = new Group()
  private lit = new Group(); private cold = new Group(); private handle = new Group()
  private halo: HaloMesh
  /** the light it throws. It stands among the lamps of the house it belongs to while it burns */
  private lamp: Lamp
  private burning = false
  /** seconds since the match, or null while it's out */
  private since: number | null = null
  /** its flame is being turned down, and for how many seconds already. Up again goes twice as fast */
  private sinks = false; private low = 0
  private last: Vector3 | null = null
  private v = new Vector3(); private a = new Vector3()
  /** how far it hangs to the side and out to us, and how fast that changes */
  private side = 0; private out = 0; private vs = 0; private vo = 0
  /** where the flame is, in the world */
  readonly flame = new Vector3()
  /** What we last told the painter about a second lantern in the dark. When two play it belongs to the other lamplighter, and this one only glows. */
  private told = new Vector4(0, -999, 0, 0.01); private together = false; private ring = new Ring()

  /** i: the place it belongs to */
  constructor(private w: World, readonly i: number) {
    const up = (y: number): number => y - TALL
    prop(w, this.group, 41, RULES, put => {
      put('tank', 'tin', lathe([[0.08, up(0)], [0.1, up(0.012)], [0.104, up(0.04)], [0.093, up(0.062)], [0.05, up(0.072)], [0.032, up(0.076)]], 14, 0, 0, 0, { capBottom: true }))
      put('cup', 'tin', lathe([[0.05, up(0.074)], [0.057, up(0.088)], [0.067, up(0.094)], [0.066, up(0.102)], [0.04, up(0.102)]], 12))
      put('cap', 'tin', lathe([[0.052, up(0.244)], [0.058, up(0.25)], [0.05, up(0.262)], [0.046, up(0.286)], [0.06, up(0.292)], [0.064, up(0.306)], [0.04, up(0.328)], [0.002, up(0.334)]], 12))
      for (const x of [-1, 1]) {
        put('pipe' + x, 'tin', cord([[x * 0.086, up(0.045), 0], [x * 0.11, up(0.075), 0], [x * 0.116, up(0.14), 0], [x * 0.113, up(0.21), 0], [x * 0.092, up(0.268), 0], [x * 0.048, up(0.3), 0]], 0.0125, { sides: 7 }))
        put('guard' + x, 'wire', cord([[x * -0.07, up(0.11), 0.03], [x * -0.04, up(0.14), 0.072], [0, up(0.175), 0.086], [x * 0.04, up(0.21), 0.068], [x * 0.06, up(0.24), 0.03]], 0.0035, { sides: 5 }))
      }
    })
    prop(w, this.lit, 43, RULES, put => put('glass', 'lit', lathe(GLASS.map(([r, y]) => [r, up(y)]), 14)))
    prop(w, this.cold, 43, RULES, put => put('glass', 'cold', lathe(GLASS.map(([r, y]) => [r, up(y)]), 14)))
    this.handle.position.y = up(HINGE)
    prop(w, this.handle, 47, RULES, put => put('handle', 'wire', cord(([[-0.118, 0], [-0.121, 0.08], [-0.092, 0.18], [-0.034, 0.25], [0, 0.26], [0.034, 0.25], [0.092, 0.18], [0.121, 0.08], [0.118, 0]] as const).map(([x, y]): V3 => [x, y, 0]), 0.0065, { sides: 6 })))
    this.group.add(this.lit, this.cold, this.handle); this.lit.visible = false; this.group.visible = false; w.scene.add(this.group)
    this.halo = haloMesh([{ p: [0, 0, 0], zone: 99, size: GLOW, power: 1.5, tint: 0 }], w.ink.halo); this.halo.renderOrder = 5; this.halo.visible = false; w.scene.add(this.halo)
    this.lamp = { p: [0, 0, 0], r: 0, zone: LIT, s: w.lot(i).s }
  }
  get on(): boolean { return this.since !== null }

  /** A match, and then the wick. later: it has been burning for a while already. */
  strike(later = 0): void { this.sinks = false; if (this.since === null) { this.since = later; this.low = 0 } }
  /** Blown out. */
  douse(): void { this.since = null; this.shine(0) }

  /**
   * How bright it is, seconds after the match was struck. The match flares up and burns until the wick has caught, so it only ever gets brighter.
   * (Between the two a real one is nearly out for a moment. From far away that looked like a lamp that flickers.)
   */
  private bright(t: number): number { return Math.max(0.7 * soft(t / 0.3), soft((t - 0.6) / 1.1)) }
  /** Nobody needs it any more: its flame is turned down, slowly. */
  dims(): void { this.sinks = true }
  /** it has burned down */
  get spent(): boolean { return this.low >= DIMS }
  private shine(k: number): void {
    const list = this.w.places[this.i]?.notes.lamps, on = k > 0.01
    if (list && on !== this.burning) { this.burning = on; if (on) list.push(this.lamp); else { const n = list.indexOf(this.lamp); if (n >= 0) list.splice(n, 1) } }
    this.lit.visible = k > 0.2; this.cold.visible = !this.lit.visible; this.halo.visible = on
    this.lamp.r = REACH * Math.sqrt(k); this.carry(on ? this.lamp.r : 0)
    const h = this.halo.geometry.getAttribute('aH'); for (let q = 0; q < 4; q++) h.setXY(q, GLOW * Math.sqrt(k), 1.5 * Math.min(1, k)); h.needsUpdate = true
  }

  /** A street that is dark shows only what a carried lantern falls on. There is room for two of them: ours, and one more. While two play and stand together, both of theirs light the same stones, so this one gets the place. */
  private carry(reach: number): void {
    const o = this.w.ink.shared.uOther!.value as Vector4, own = this.w.ink.shared.uLantern!.value as Vector4
    if (o.w > 0.02 && !o.equals(this.told)) { this.together = Math.hypot(o.x - own.x, o.y - own.y, o.z - own.z) < (this.together ? 5 : 3); if (!this.together || reach < 0.05) return }
    if (reach > 0.05) this.w.ink.carry(this.flame, reach, this.ring.at, 1); else o.set(0, -999, 0, 0.01)
    this.told.copy(o)
  }

  /** Hangs from this hand. rests: it stands on the ground there instead, with its handle folded down. s: metres along the street. tight: a fist that holds on to something, or a belt, has its handle, so it swings only a little. */
  update(dt: number, hand: Vector3, s: number, rests = false, tight = false): void {
    this.group.visible = true
    const f = this.w.island.strip.frame(s), g = this.group
    if (rests) { this.last = null; this.side = this.out = this.vs = this.vo = 0; g.position.set(hand.x, hand.y + TALL, hand.z) } else {
      this.hang(dt, hand, f, s, tight); g.position.copy(hand)
    }
    this.handle.rotation.x += ((rests ? 1.95 : 0) - this.handle.rotation.x) * Math.min(1, dt * (rests ? 9 : 30)) // let go of, it tips over
    g.rotation.set(-this.out, yawAt(s), this.side, 'YXZ'); g.updateMatrixWorld(true)
    this.flame.set(0, -FLAME, 0).applyMatrix4(g.matrixWorld); this.ring.step(dt, this.flame, HERE.set(f.x, hand.y, f.z)) // (it swings on its hand, where its light ends doesn't)
    this.low = Math.max(0, Math.min(DIMS, this.low + (this.sinks ? dt : -2 * dt)))
    if (this.since !== null) { this.since += dt; this.shine(this.bright(this.since) * (1 - soft(this.low / DIMS))); if (this.spent) this.since = null; else if (this.burning) (this.w.ink.shared.uBurns!.value as Vector2).y = 1 + 0.03 * Math.sin(this.since * 2.9 + 0.7 * Math.sin(this.since * 1.13)) } // (a reach that wobbles makes the border of the light jump, so only the brightness breathes)
    const p = this.flame; this.lamp.p[0] = p.x; this.lamp.p[1] = p.y; this.lamp.p[2] = p.z; this.lamp.s = s
    // the glow is flat. Seen from us it hangs behind whoever holds the lamp, or one half of them would stand in it like in fog and the other half wouldn't
    behind(HERE.copy(p), this.w.camera.position); const c = this.halo.geometry.getAttribute('aC'); for (let q = 0; q < 4; q++) c.setXYZW(q, HERE.x, HERE.y, HERE.z, 99); c.needsUpdate = true
  }
  /** A weight on a wire whose upper end is carried around. In the hand's own world gravity points where the hand doesn't go. */
  private hang(dt: number, hand: Vector3, f: { tx: number; tz: number }, s: number, tight: boolean): void {
    if (!this.last || this.last.distanceToSquared(hand) > 1) { this.last = hand.clone(); this.v.set(0, 0, 0); this.a.set(0, 0, 0); return }
    if (dt <= 0) return
    NOW.copy(hand).sub(this.last).divideScalar(dt); this.last.copy(hand)
    PULL.copy(NOW).sub(this.v).divideScalar(dt).clampLength(0, 30); this.v.copy(NOW); this.a.lerp(PULL, Math.min(1, dt * 24))
    const blow = BREEZE * gust(s, this.w.clock), wind = 0.032 * blow * blow // half the air's weight times its speed squared, on a lantern 20 by 36 cm that weighs a kilo and a half
    const pull = tight ? 0.3 : 1, slows = tight ? 5 : 0.9, along = -(this.a.x * f.tx + this.a.z * f.tz) * pull + wind, outward = (this.a.x * f.tz - this.a.z * f.tx) * pull, down = 9.81 + this.a.y * pull
    const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n
    for (let k = 0; k < n; k++) {
      this.vs += ((along * Math.cos(this.side) - down * Math.sin(this.side)) / HEAVY - slows * this.vs) * h; this.side += this.vs * h
      this.vo += ((outward * Math.cos(this.out) - down * Math.sin(this.out)) / HEAVY - slows * this.vo) * h; this.out += this.vo * h
    }
    this.side = Math.max(-1.2, Math.min(1.2, this.side)); this.out = Math.max(-0.8, Math.min(0.8, this.out))
  }
  gone(): void { if (this.burning) this.shine(0); clear(this.group); this.group.removeFromParent(); this.halo.geometry.dispose(); this.halo.removeFromParent() }
}
const NOW = new Vector3(), PULL = new Vector3(), HERE = new Vector3()
/** how long it takes to burn down, in seconds */
const DIMS = 1.8
/** from 0 to 1 without a jump at either end */
const soft = (x: number): number => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u) }
/** Moves a place half a metre straight away from the eye: what's flat hangs behind a body then, and still in the same spot of the picture. */
export function behind(p: Vector3, eye: Vector3): Vector3 { const far = Math.max(0.1, p.distanceTo(eye)); return p.sub(eye).multiplyScalar((far + 0.5) / far).add(eye) }

// Painted pieces in a group of their own, for which it is never dark. The coding screen brings the same few lines in world/prop.ts; as soon as that is here, these go
const LIT = ZONES - 1
function prop(w: World, into: Group, seed: number, rules: Record<string, Rule>, draw: (put: (name: string, of: string, S: Shape) => void) => void): void {
  const list: Piece[] = []; if (!w.paint) return
  draw((name, of, S) => { list.push({ name, of, S }) })
  const p = new Pen(new Sink()).free(0, 0, 0); p.zone = LIT; p.paint = new Sink(true); p.marks = new Sink(true); p.repaint = true
  new Make(p, seed).pieces(list, rules)
  for (const [sink, mat, order] of [[p.paint, w.paint.solid, 0], [p.marks, w.paint.marks, 3]] as const) {
    const g = sink.count ? wedges(sink, 1, !order)[0] : undefined; if (!g) continue
    const m = new Mesh(g, mat); m.renderOrder = order; m.frustumCulled = false; into.add(m)
  }
}
function clear(g: Group): void { g.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() }); g.clear() }
