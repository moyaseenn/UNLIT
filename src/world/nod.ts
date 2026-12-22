/**
 * What the great lamp on a roof does when the flame lands in it. Nothing squeezes: iron, brass and glass keep their shape and move as one piece.
 * The Radio Tower's bulb stands on a coil spring, so it nods away from where the flame came from, swings back past the middle and comes to rest.
 * Every other lamp stands on three iron legs and only shivers. (docs/research/real/big-lamp.md)
 * The houses are one piece each, so the shaders turn what stands on that foot (NOD in render/shaders.ts), and this says how far it leans right now.
 */
import type { Ink } from '../render/ink'
import type { V3 } from './pen'

/** spring: metres of it under the lamp. beat: how often a second it swings. rubs: how fast that dies away. lean: how far it goes the first time, in radians, dip: how much shorter the spring gets, in parts of its length */
interface Foot { spring: number; beat: number; rubs: number; lean: number; dip: number }
const LEGS: Foot = { spring: 0.05, beat: 6.2, rubs: 0.13, lean: 0.017, dip: 0 }
/** 2.3 metres of glass and brass on .96 metres of spring */
const COIL: Foot = { spring: 0.96, beat: 1.45, rubs: 0.085, lean: 0.2, dip: 0.3 }

/** Where the great lamp of a house stands, in its own metres. */
export const footOf = (id: string): { y: number; z: number; sprung: boolean } => (id === '65-strings' ? { y: 14.44, z: -0.62, sprung: true } : { y: 14.42, z: -0.72, sprung: false })

/** An oscillator that was pushed once: it starts at rest in the middle with some speed, and that is all it ever gets. */
const swing = (t: number, beat: number, rubs: number): number => { const w = Math.PI * 2 * beat; return Math.exp(-rubs * w * t) * Math.sin(w * Math.sqrt(1 - rubs * rubs) * t) }

export class Nod {
  private at = -1; private foot = LEGS; private way = 1; private x = 1; private z = 0
  constructor(private ink: Ink) {}
  /** at: the foot of the lamp in the world. way: 1 the flame flew along the street, -1 against it. x, z: which way the street runs */
  hit(at: V3, way: number, x: number, z: number, sprung: boolean): void {
    this.at = 0; this.foot = sprung ? COIL : LEGS; this.way = way; this.x = x; this.z = z
    this.ink.shared.uNod!.value.set(...at, this.foot.spring)
  }
  update(dt: number): void {
    if (this.at < 0) return
    this.at += dt; const f = this.foot, t = this.at, u = this.ink.shared
    if (t * f.rubs * f.beat * Math.PI * 2 > 6) { this.at = -1; u.uLean!.value.set(0, 0, 0); u.uNod!.value.w = 0; return }
    // along the street, a little across it at another pace (no spring is equally stiff to all sides), and up and down
    const a = f.lean * this.way * swing(t, f.beat, f.rubs), b = f.lean * 0.3 * swing(t, f.beat * 1.13, f.rubs)
    u.uLean!.value.set(this.x * a - this.z * b, f.dip * swing(t, f.beat * 2.3, f.rubs * 1.2), this.z * a + this.x * b)
  }
}
