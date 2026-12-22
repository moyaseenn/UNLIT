// The Admiral, alive (docs/research/real/parrot.md): he holds still and then he moves at once, he looks with ONE eye, his pupil talks, and when the bar under him tips his wings go out first.
// One picture after the other is worked out from what happens to him; nothing here knows about lessons.
import { Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../../../render/ink'
import { Body } from '../../../render/paint/body'
import { chain, clamp, mix, put, turn, type Bone, type V3 } from '../flesh'
import { BLACK } from '../ink'
import { sheetOf } from '../paper'
import { AGAIN, EYE, parrotPaper, wingPaper } from './paper'
import { bonesOf, REST, type Pose } from './pose'
import { B, BONES, HEAD, parrotShape, TALL } from './shape'
import { SHUT, type Wing } from './wing'

const ease = (t: number): number => { const k = clamp(t); return k * k * (3 - 2 * k) }
/** a lone eye sits this far round from his beak: to look at you he turns his head away from you */
const EYE_SIDE = 58
export type Feels = 'calm' | 'pin' | 'wide' | 'bored' | 'blush'
export interface ParrotNow { dt: number; /** from his feet into the world: x is where he looks, y up, z his left */ place: Bone; /** how far his bar tips, degrees, and how fast */ tip: number; speed: number; /** what he watches when nothing else happens */ watch: V3 }

export class Parrot {
  readonly mesh; private body: Body
  /** 0 thin, 1 twenty biscuits */
  fat = 0; feels: Feels = 'calm'
  private clock = 0; private look: [number, number, number] = [0, 0, 0]; private from: [number, number, number] = [0, 0, 0]; private to: [number, number, number] = [0, 0, 0]; private since = 9; private holds = 0; private eye: 1 | -1 = 1
  private open = 0; private shaken = 9; private spread = 0; private wide = 0; private aim: V3 | null = null; private aimed = 0; private words: { at: number; beats: number[] } | null = null; private lean = 0; private low = 0; private blink = 2; private place: Bone = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; private head = new Vector3(); private round = new Vector3(); private belly = 0; private dice = 7
  constructor(ink: Ink, private zone: number) {
    this.body = new Body(ink, parrotShape(parrotPaper, wingPaper).geometry(), { bones: BONES, number: 184, sheet: sheetOf('parrot', [196, 142, 60]), again: AGAIN, black: BLACK, dial: 0.34, frontal: true }); this.mesh = this.body.mesh
  }
  private roll(): number { this.dice = (this.dice * 16807) % 2147483647; return this.dice / 2147483647 }
  /** he says something: his beak goes down once for every syllable */
  speak(text: string): void { const beats: number[] = []; let t = 0.05; for (const w of text.split(/\s+/)) { for (const s of w.match(/[^aeiouy]*[aeiouy]+|[0-9]|[^aeiouy]+$/gi) ?? [w]) { beats.push(t); t += 0.1 + Math.min(4, s.length) * 0.014 } t += /[.,!?]$/.test(w) ? 0.22 : 0.05 } this.words = { at: this.clock, beats }; this.wide = this.clock; this.holds = 0 }
  /** how many seconds the words he is at take him */
  get long(): number { return (this.words?.beats.at(-1) ?? 0) + 0.2 }
  hush(): void { this.words = null }
  get busy(): boolean { return !!this.words }
  /** look at something for so long */
  glance(at: V3, seconds: number): void { this.aim = at; this.aimed = this.clock + seconds; this.holds = Math.min(this.holds, 0.08) }
  /** look there until told otherwise */
  listenTo(at: V3 | null): void { this.aim = at; this.aimed = at ? 1e9 : 0; this.holds = 0 }
  /** His words hang in the air on his left, where the picture has room for them. As long as they do, he turns his beak that way and looks at everything with the other eye, so they never lie across his face */
  aside = false
  /** the middle of his head, in the world, and how far it is from there to his feathers */
  face(): { at: V3; r: number } { return { at: [this.round.x, this.round.y, this.round.z], r: 0.21 * TALL } }
  /** the end of his beak, in the world */
  mouth(): V3 { return [this.head.x, this.head.y, this.head.z] }
  /** which way his head has to turn so that one of his eyes looks at this point */
  private towards(p: V3): [number, number, number] {
    const m = this.place, d: V3 = [p[0] - m[3], p[1] - m[7], p[2] - m[11]], x = d[0] * m[0] + d[1] * m[4] + d[2] * m[8], y = d[0] * m[1] + d[1] * m[5] + d[2] * m[9] - HEAD[1] * TALL, z = d[0] * m[2] + d[1] * m[6] + d[2] * m[10]
    if (this.aside && this.words) return [44, 0, 0]
    const side = Math.atan2(z, x) * (180 / Math.PI), down = Math.atan2(y, Math.hypot(x, z)) * (180 / Math.PI), way = side - this.eye * EYE_SIDE // with his right eye he looks at what lies to his right, so his beak points left of it
    return [clamp(way, this.aside ? 16 : -128, 128), clamp(down * 0.45, -34, 20), clamp(-this.eye * down * 0.5, -26, 26)]
  }
  update(o: ParrotNow & { camera: PerspectiveCamera; clock: number }): void {
    const { dt } = o, t = (this.clock += Math.min(dt, 0.1)), seat = chain(o.place, turn('y', -90)); this.place = seat // he looks out of the cage, the street's z
    // where he looks: he jumps there in an eighth of a second, holds still, and now and then takes the other eye
    this.holds -= dt; this.since += dt; if (this.aim && t > this.aimed) { this.aim = null; this.holds = 0 }
    if (this.holds <= 0) { if (this.aside) this.eye = -1; else if (!this.words && this.roll() < 0.4) this.eye = this.eye > 0 ? -1 : 1; const a = this.towards(this.aim ?? o.watch), off = Math.hypot(a[0] - this.to[0], a[1] - this.to[1]); if (off > 7 || this.since > 3) { this.from = [...this.look]; this.to = [a[0] + (this.roll() - 0.5) * 6, a[1], a[2] + (this.roll() - 0.5) * 10]; this.since = 0 } this.holds = this.aim ? 0.35 : 1.4 + this.roll() * 3.2 }
    const far = Math.abs(this.to[0] - this.from[0]), k = ease(this.since / (0.1 + far * 0.0016)); this.look = [0, 1, 2].map(i => mix(this.from[i]!, this.to[i]!, k)) as [number, number, number]
    // his balance: when the bar drops or jumps, the wings shoot out, stay open while it moves, and fold again
    this.shaken = Math.abs(o.speed) > 17 ? 0 : this.shaken + dt; const need = this.shaken < 0.75 ? clamp(0.35 + Math.abs(o.speed) / 60) : 0; this.spread += (need - this.spread) * (1 - Math.exp(-dt * (need > this.spread ? 17 : 7))); if (this.spread < 0.012) this.spread = 0
    this.lean += (clamp(-o.speed * 0.22, -13, 13) - this.lean) * (1 - Math.exp(-dt * 9)); this.low += ((need ? 1 : 0) - this.low) * (1 - Math.exp(-dt * 10))
    const flap = this.spread > 0.3 ? Math.sin(t * 2 * Math.PI * 3.4) * 9 * this.spread : 0, wing = (s: 1 | -1): Wing => (this.spread ? { open: ease(this.spread * 1.25), up: 14 + flap + s * o.tip * 0.35, hand: -8 - flap * 0.8, sweep: 6, twist: 0, reach: -10, bend: 6 + flap * 0.4 } : SHUT)
    // his voice
    let beak = 0; if (this.words) { const now = t - this.words.at, last = this.words.beats[this.words.beats.length - 1] ?? 0; for (const b of this.words.beats) { const u = (now - b) / 0.13; if (u > 0 && u < 1) beak = Math.max(beak, Math.sin(u * Math.PI) * (0.55 + 0.35 * Math.sin(b * 31))) } if (now > last + 0.3) this.words.beats.length = 0 }
    this.open += (beak - this.open) * (1 - Math.exp(-dt * 40)); this.belly += (this.fat - this.belly) * (1 - Math.exp(-dt * 3))
    const glad = this.feels === 'blush', cross = this.feels === 'pin', breath = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.33), bob = glad && !this.words ? Math.max(0, Math.sin(t * 2 * Math.PI * 1.5)) * ease((Math.sin(t * 0.55) - 0.55) * 5) : 0
    const pose: Pose = { ...REST, bow: 5 + this.low * 9 + bob * 13 + this.open * 3, high: -0.05 * this.low - 0.035 * bob, roll: this.lean, fat: this.belly, puff: glad ? 0.55 : cross ? -0.25 : 0.1, breath, head: [0.02 + 0.05 * this.low + 0.05 * bob + this.open * 0.018, -0.03 * this.low - 0.09 * bob + 0.006 * breath, 0], look: [this.look[0], this.look[1] - this.open * 5, this.look[2]], neck: 0.25, beak: this.open, tail: -6 * this.low + this.lean * 0.4, wag: -this.lean * 0.8, loose: glad ? 0.25 : 0.05, wings: [wing(1), wing(-1)] }
    // the eye: it blinks with a pale skin every few seconds, and the pupil jumps small and big when something happens
    this.blink -= dt; if (this.blink < -0.11) this.blink = 3 + this.roll() * 4; const pulse = t - this.wide < 1.3 && !cross ? (Math.sin((t - this.wide) * 9) > 0 ? EYE.wide : EYE.pin) : -1
    this.body.pick(0, this.blink < 0 ? EYE.film : this.low > 0.4 ? EYE.wide : pulse >= 0 && this.feels !== 'bored' ? pulse : EYE[this.feels])
    const all = bonesOf(pose, o.tip).map(b => chain(seat, b)); this.body.pose(all); this.head.set(...put(all[B.jaw]!, [0.36 * TALL, 0.7 * TALL, 0])); this.round.set(...put(all[B.upper]!, [HEAD[0] * TALL, HEAD[1] * TALL, 0]))
    this.body.light({ at: MID.set(...put(seat, [0, 0.55, 0])), time: o.clock, zone: this.zone, camera: o.camera })
  }
  dispose(): void { this.body.dispose() }
}
const MID = new Vector3()
