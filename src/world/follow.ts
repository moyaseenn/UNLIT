/**
 * The camera that follows her, as plain numbers. One rule for everything she does in the street: every part of it has a goal, and between goal and
 * camera are two springs that don't swing over, so its place, its speed and the change of its speed never jump. It goes in the same small steps as
 * her body, so it's the same camera at 30, 60 and 144 pictures a second.
 *
 * Where the numbers come from (Celeste, Super Mario World, Journey, ABZÛ), and why there's no shake and no zoom: docs/research/real/camera.md
 */
import type { Body, Ground } from '../move/body'
import { both } from './both'

/** metres she's shown ahead of where she is, the way she's going */
const AHEAD = 2
/** and that only turns once she has gone this far the other way. A few steps back and forth never move it */
const TURN = 1.6
/** How quick each part is. A part is 4 / w seconds late. */
const LEAD = 4.5, ALONG = 12, UP = 10, WIDE = 6, NEAR = 5
/** Along the street we make up for this much of being late. All of it, and the world would start as hard as she does. */
const PART = 0.35
/** in the air the camera waits on the floor she left, unless she gets higher above it than this */
const OVER = 3.2
/** anything lower than this is still the street */
const LOW = 0.6
/** Whatever happens, she never gets further than this from the middle of the picture along the street, and never lower than this under the line she usually stands on. */
const EDGE = 8.5, SINK = 1.9

const between = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)
/** v, but never further from 0 than most. It gets there softly, from FREE of the way on, so whatever is held back like this never lets go with a jerk */
const FREE = 0.7, within = (v: number, most: number): number => { const a = Math.abs(v), k = most * FREE, w = most - k; return a <= k ? v : Math.sign(v) * (k + w * (1 - Math.exp((k - a) / w))) }

/** Two springs in a row, worked out exactly for every step. It gets to its goal and never past it, and starts and stops without a kink. */
export class Soft {
  private x1: number; private v1 = 0; private v2 = 0
  constructor(public x = 0) { this.x1 = x }
  put(x: number): void { this.x = this.x1 = x; this.v1 = this.v2 = 0 }
  to(goal: number, w: number, dt: number): number {
    const e = Math.exp(-w * dt), was = this.x1, a = was - goal, j = this.v1 + a * w
    this.x1 = goal + e * (a + j * dt); this.v1 = e * (this.v1 - j * w * dt)
    const mid = (was + this.x1) / 2, b = this.x - mid, k = this.v2 + b * w
    this.x = mid + e * (b + k * dt); this.v2 = e * (this.v2 - k * w * dt)
    return this.x
  }
}

/** seconds she has stood before a new wish counts (a sign needs a moment to come back after a jump), and seconds in the air after which it's no jump any more */
const SURE = 0.25, LONG = 1.1

/** Where the street's camera is: along the street, above its even climb, so many metres further back than usual, and 0 to 1 how much closer. */
export interface Spot { s: number; lift: number; back: number; near: number }
const spot = (): Spot => ({ s: 0, lift: 0, back: 0, near: 0 })

export class Follow {
  /** Somebody else who belongs in the picture: metres along the street and above the sea. The camera leans over, and steps back if it has to, until both are in it. */
  also: { s: number; y: number } | null = null
  /** 0 to 1: closer, because two of them have something to do with each other */
  closer = 0
  /** the computer asks for less motion: it never looks ahead */
  calm = false

  private along = new Soft(); private lead = new Soft(); private up = new Soft(); private down = new Soft(); private back = new Soft(); private near = new Soft()
  /** the way she's really going, and how far she got that way */
  private way = 1; private far = 0
  /** how high above the street's even climb the last floor under her was */
  private floor = 0
  private next = 0; private wait = 0
  /** what counts of also and closer: a jump hides the sign at a door for a moment, and that's no reason to step back. So both stay as they were until she stands again */
  private who: Follow['also'] = null; private close = 0; private stood = 1; private air = 0
  private was = spot(); private is = spot()

  /** how far away the camera stands, how high above her floor it looks, and how much wider than high the picture is */
  dist = 21; aim = 4.5; aspect = 16 / 9
  /** @param base how high the street climbs evenly, for every metre of it */
  constructor(private base: (s: number) => number) {}

  /** Stands at once where it wants to be when she stands here. */
  put(b: Body): void {
    this.way = b.face; this.far = b.x * this.way; this.floor = b.y - this.base(b.x)
    const ahead = this.calm ? 0 : this.way * AHEAD
    this.lead.put(ahead); this.along.put(b.x + ahead); this.up.put(this.high(this.floor)); this.down.put(0); this.back.put(0); this.near.put(0)
    this.who = this.also; this.close = this.closer; this.stood = 1; this.air = 0
    this.note(b.x, this.floor); Object.assign(this.was, this.is)
  }
  /** where it is right now */
  get spot(): Readonly<Spot> { return this.is }
  /** Where it will come to rest when she goes on like this for half a second and then stands still: for whatever is hung up now and should be in the picture then as well. */
  later(b: Body, ground: Ground, seconds = 1.6): Spot {
    const f = Object.assign(Object.create(Follow.prototype) as Follow, this), copy = (q: Soft): Soft => Object.assign(new Soft(), q), dt = 1 / 30
    f.along = copy(this.along); f.lead = copy(this.lead); f.up = copy(this.up); f.down = copy(this.down); f.back = copy(this.back); f.near = copy(this.near); f.was = { ...this.was }; f.is = { ...this.is }
    const her = Object.assign(Object.create(Object.getPrototypeOf(b) as object) as Body, b, { vy: 0 }), stands = b.on ?? b.rope ?? b.line
    for (let t = 0; t < seconds; t += dt) { her.vx = t < 0.5 ? b.vx * (1 - t) : 0; her.x += her.vx * dt; if (!stands) break; f.tick(dt, her, ground) }
    return f.is
  }
  /** how high the camera goes for a floor this high */
  private high(h: number): number { return Math.max(0, h - LOW) * 0.96 }

  /** One of her steps. */
  tick(dt: number, b: Body, ground: Ground): void {
    Object.assign(this.was, this.is)
    if (b.on || b.rope || b.line) { this.stood += dt; this.air = 0 } else { this.stood = 0; this.air += dt }
    if (this.stood > SURE || this.air > LONG) { this.who = this.also; this.close = this.closer } else if (this.who && this.also) this.who = this.also
    const base = this.base(b.x), o = this.who, near = this.near.to(o ? 0 : this.close, NEAR, dt)

    const gone = b.x * this.way
    if (gone > this.far) this.far = gone
    if (this.far - gone > TURN) { this.way = -this.way; this.far = b.x * this.way }
    // somebody else belongs in the picture: it looks between the two of them, and steps back until both fit
    const two = o && both(o.s - b.x, o.y - base - this.floor, this.floor, this.up.x, this.dist, this.aim, this.aspect)
    const lead = this.lead.to(two ? two.side : this.calm ? 0 : this.way * AHEAD * (1 - 0.5 * near), LEAD, dt)
    this.along.to(b.x + lead + (b.vx * PART * 4) / ALONG, ALONG, dt)

    this.up.to(this.high(this.soon(b, ground, base)), UP, dt)

    this.down.to(two ? two.up : 0, WIDE, dt)
    this.back.to(two ? two.back : 0, two ? WIDE : LEAD, dt) // as quick as it comes back to her side, so she stays where she is in the picture
    this.note(b.x, b.y - base)
  }

  /** How high above the street the floor under her will be when the camera gets there. */
  private soon(b: Body, ground: Ground, base: number): number {
    const late = 4 / UP
    if (b.on || b.rope || b.line) { this.floor = b.y - base; this.wait = 0; return this.floor + (b.on ? b.carried : b.vy * PART) * late } // on a lift it goes along
    // Falling is plain arithmetic, so we know where she'll be: on the next floor, or still in the air. In a long fall both cancel out and she stays where she was in the picture.
    if (this.wait-- > 0) return this.next // every fourth step is often enough
    const q = b.soon(late, ground), h = q.y - this.base(q.x); this.wait = 3
    return (this.next = q.on || (q.vy < 0 && h < this.floor) ? h : Math.max(this.floor, h - OVER))
  }

  private note(x: number, h: number): void {
    const n = this.is, small = 1 - 0.34 * this.near.x // so much closer, so much less is in the picture
    n.back = this.back.x; n.near = this.near.x
    const edge = EDGE * small * (1 + n.back / this.dist) // and so much further back, so much more
    n.s = x + within(this.along.x - x, edge)
    n.lift = Math.min(this.up.x + this.down.x, this.high(h) + SINK * small + n.back * 0.3)
  }

  /** Where it is in this picture, between two of her steps like herself. */
  at(t: number, out: Spot): Spot {
    const a = this.was, b = this.is
    out.s = a.s + (b.s - a.s) * t; out.lift = a.lift + (b.lift - a.lift) * t; out.back = a.back + (b.back - a.back) * t; out.near = a.near + (b.near - a.near) * t
    return out
  }
}

/** A whole view as seven numbers: where the eye is, what it looks at, how wide it sees. */
export type View = Float64Array
export const view = (): View => new Float64Array(7)

/**
 * From one view to the next. The camera sits on its new goal at once, plus a rest that runs out: a curve of the fifth degree that starts with the old
 * place, the old speed and the old change of speed, and ends with none of them. So a new goal can come at any moment, also in the middle of a move.
 */
export class Glide {
  private c = new Float64Array(7 * 6)
  private t = 1; private all = 0
  /** still on its way */
  get on(): boolean { return this.t < this.all }
  /**
   * @param rest how far away the new goal is, in this picture and in the two before it (what's left is measured against where the goal was then)
   * @param dt how long the last picture and the one before it took
   */
  start(rest: readonly [View, View, View], dt: readonly [number, number], seconds: number): void {
    this.t = 0; this.all = seconds
    if (seconds < 0.02) return
    for (let i = 0; i < 7; i++) {
      const p = rest[0][i]!, f = dt[0] > 0 ? (p - rest[1][i]!) / dt[0] : 0, g = dt[1] > 0 ? (rest[1][i]! - rest[2][i]!) / dt[1] : f
      const a = between(dt[0] + dt[1] > 0 ? (2 * (f - g)) / (dt[0] + dt[1]) : 0, -90, 90), v = between(f + (a * dt[0]) / 2, -30, 30), T = seconds, V = v * T, A = a * T * T, c = this.c, k = i * 6
      c[k] = p; c[k + 1] = V; c[k + 2] = A / 2; c[k + 3] = (-20 * p - 12 * V - 3 * A) / 2; c[k + 4] = (30 * p + 16 * V + 3 * A) / 2; c[k + 5] = (-12 * p - 6 * V - A) / 2
    }
  }
  /** so much later: what's left is added to the goal */
  add(dt: number, to: View): void {
    this.t += dt
    if (this.all < 0.02 || this.t >= this.all) return
    const u = this.t / this.all, c = this.c
    for (let i = 0; i < 7; i++) { const k = i * 6; to[i] = to[i]! + c[k]! + u * (c[k + 1]! + u * (c[k + 2]! + u * (c[k + 3]! + u * (c[k + 4]! + u * c[k + 5]!)))) }
  }
}
