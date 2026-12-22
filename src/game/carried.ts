/**
 * What is lit will hold you. Whoever is too old or too stout to climb over letters doesn't have to: the big paper lantern (world/balloon.ts) comes down out of the
 * night, they turn round and sit down on its swing, it carries them up in front of the house, past everything that hangs there, and sets them down beside their lamp.
 * They get up the way people their age do, nose over the knees first, and it goes back to where it came from. Young ones climb by themselves (ahead.ts).
 * From the first step until they stand up there it takes less than four seconds, and it never flies in front of a letter.
 */
import { Vector3 } from 'three'
import type { V3 } from '../world/pen'
import type { Folk } from '../world/people'
import type { Grip } from '../world/life/town/somebody'
import { Balloon } from '../world/balloon'
import { H, HIGH, LOW, ROOF, spanOf } from '../world/lot'
import { yawAt, type Lot } from '../world/strip'
import type { World } from '../world/world'
import { Climber, way } from './ahead'

/** the game, as far as this is concerned */
interface Clock { world: World; each(job: (dt: number) => void): () => void }
/** How far out from the wall it is: in front of all terraces and of what hangs on them, down in the street, and where somebody gets on and off up on a terrace */
const FRONT = 2.1, STREET = 1.65, DECK = 1.1
/** seconds: until it's down, to sit down, to get up, and for everything together */
const COME = 1.05, SIT = 0.32, RISE = 0.32, ALL = 3.95
/** how hard it pulls up and sideways at most (metres per second, per second), and by how much their feet clear the edge */
const PULL = [9.5, 12] as const, CLEAR = 0.16
/** somebody stands so far in front of the seat before they sit down. And so long after they got up it's higher than their head */
const AHEAD = 0.27, OVER = 0.45
const ease = (u: number): number => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t) }, mix = (a: number, b: number, u: number): number => a + (b - a) * u
/** the other way round: when is it that far? */
const when = (part: number): number => 0.5 - Math.sin(Math.asin(1 - 2 * Math.max(0, Math.min(1, part))) / 3)

export class Carried {
  private static now = new WeakMap<Folk, Carried>()
  /** the ride somebody is on right now */
  static of(who: Folk): Carried | undefined { return Carried.now.get(who) }
  private state: 'come' | 'sit' | 'ride' | 'rise' | 'walk' | 'there' = 'come'; private t = 0
  private b: Balloon; private l: Lot; private x: number; private y: number; private z: number; private pace = 0
  /** the middle of the seat: where they sit down, and where they get up again. dir: which way it carries them. high: the seat over the ground */
  private from: V3; private to: V3; private dir: 1 | -1; private high: number
  /** the ride: seconds until it's up, until it starts to go sideways, for that part, and for all of it */
  private up: number; private later: number; private across: number; private long: number; private above: number; private come: number
  /** where their feet stand while they sit down or get up */
  private feet: [V3, V3] | null = null
  private paper = new Vector3(); private off: () => void; private gone: number | null = null; private last: V3
  /** end: the place beside their lamp */
  constructor(private g: Clock, readonly who: Folk, i: number, readonly end: { x: number; y: number }) {
    Carried.now.get(who)?.leave(); Carried.now.set(who, this) // two players, one lantern
    const w = g.world, l = (this.l = w.lot(i)), flip = w.island.lots[i]!.flip, deck = spanOf([LOW, HIGH, ROOF][Math.max(1, Math.min(3, Math.round((end.y - l.y) / H))) - 1]!, flip), f = who.shape
    this.x = who.along - l.s; this.y = who.at.y - l.y; this.z = who.out; this.high = f.leg * 0.62
    const street = this.y < 1, m = Math.round(this.y / H), word = w.ground.ledges(l.s, 9).filter(q => q.id.startsWith(`a${i}.${m}.`)), reach = (high: number): number => Math.max(0, ...word.filter(q => q.y - l.y > high).map(q => Math.max((q.x0 - l.s) * flip, (q.x1 - l.s) * flip)))
    // In the street it comes down between the letters and the lamp that has just been lit. Its paper hangs higher than most letters and is a metre wide, whoever sits under it is half as wide.
    // If that's too far to walk it's the corner of the house. Up on a terrace it comes to where they are, there's nothing above them
    const lamp = Math.min(9, ...(w.places[i]?.notes.lamps ?? []).filter(q => q.p[1] > l.y + 1 && q.p[1] < l.y + 3).map(q => (q.s - l.s) * flip).filter(x => x > 1 && x < 3.4)), least = Math.max(reach(1.5) + 0.58, reach(0) + 0.28, 0.9), beside = Math.max(least, Math.min(lamp - 0.72, least + 0.25)) * flip
    const corner = Math.abs(deck.x0) > Math.abs(deck.x1) ? deck.x0 - 0.5 : deck.x1 + 0.5, xs = !street ? this.x : Math.abs(this.x - beside) < 2 ? beside : corner, walk = Math.hypot(xs - this.x, (street ? STREET : DECK) + 0.24 - this.z) / 2.2 + 0.3; this.come = Math.max(COME, walk)
    const e = end.x - l.s; this.dir = e > xs ? 1 : -1
    this.from = [xs, this.y + this.high, street ? STREET : DECK]; this.to = [Math.max(deck.x0 + 0.4, Math.min(deck.x1 - 0.4, e - this.dir * 0.4)), end.y - l.y + this.high, DECK]
    // first up, until their feet are higher than what they'd have climbed over, and only then across. A little earlier, as long as there's nothing beside them yet
    const rise = this.to[1] - this.from[1] + CLEAR, far = Math.abs(this.to[0] - this.from[0]), clear = street ? this.to[1] - this.high : Math.max(this.y + 0.6, ...word.map(q => q.y - l.y)) + 0.22, near = street ? deck.x0 : Math.max(...word.map(q => q.x1 - l.s)), near2 = street ? deck.x1 : Math.min(...word.map(q => q.x0 - l.s))
    // and if one of you stands on their way, their boots go over your hat and not past your nose
    const under = [w.body, w.guest].flatMap(b => (b && Math.abs(b.y - l.y - this.y) < 2 ? [(b.x - l.s - xs) * this.dir] : [])).filter(x => x > -0.4 && x < far + 0.4), over = under.length ? Math.max(clear, this.y + 1.5) : clear
    const room = Math.max(0.05, Math.min(word.length || street ? Math.min(Math.abs(near - xs), Math.abs(near2 - xs)) : 1, ...under) - 0.5)
    this.up = Math.sqrt((6 * rise) / PULL[0]); this.across = Math.max(0.9, Math.sqrt((6 * far) / PULL[1])); this.later = Math.max(0, this.up * when((over - this.y) / rise) - this.across * when(room / Math.max(far, room))); this.long = Math.max(this.up + 0.25, this.later + this.across)
    const k = Math.min(1, (ALL - this.come - SIT - RISE) / this.long); this.up *= k; this.later *= k; this.across *= k; this.long *= k
    // it comes from above the picture, wherever that ends right now
    this.above = 5; while (this.above < 16 && this.paper.set(...w.out(l, xs, this.from[1] + this.above - 0.1, this.from[2])).project(w.camera).y < 1.04) this.above += 0.5
    this.last = [this.from[0], this.from[1] + this.above, this.from[2]]; this.b = new Balloon(w, l, i, Math.max(0.25, f.waist * 0.5 + 0.1), this.last, this.dir * 0.5)
    this.off = g.each(dt => this.fly(dt))
  }
  /** 1 as soon as they've left the ground: then it's your turn */
  get done(): number { return this.state === 'come' || this.state === 'sit' ? 0 : 1 }
  /** The lantern goes by itself, also after it has brought them. */
  private fly(dt: number): void {
    const { b, from, to, t } = this
    if (this.gone !== null) { // back into the night: straight up behind them, and once it's over their head away from the house
      const g = (this.gone += dt), l = this.last, u = Math.max(0, g - OVER); b.update(dt, [l[0] - this.dir * 0.8 * u * u, l[1] + 5.2 * Math.min(g, 0.3) ** 2 + 3.1 * Math.max(0, g - 0.3) + 1.6 * Math.max(0, g - 0.3) ** 2, mix(l[2], FRONT + 0.4, ease(u / 0.7))]); if (g > 2) { this.off(); b.gone() } return
    }
    if (this.state === 'come') { const u = 1 - Math.min(1, t / this.come); this.last = [from[0], from[1] + this.above * u ** 1.8, from[2]] } else if (this.state === 'ride') {
      const end = this.long, back = Math.min(0.8, end * 0.35)
      this.last = [mix(from[0], to[0], ease((t - this.later) / this.across)), mix(from[1], to[1] + CLEAR, ease(t / this.up)) - CLEAR * ease((t - end + 0.3) / 0.3), mix(mix(from[2], FRONT, ease(t / (this.up * 0.45))), to[2], ease((t - end + back) / back))]
    }
    b.update(dt, this.last)
  }
  /** true when they have arrived */
  update(dt: number): boolean {
    const { who, b } = this, w = this.g.world; this.t += dt
    if (this.state === 'come') {
      const stand = this.spot(AHEAD), here = Math.hypot(stand[0] - this.x, stand[1] - this.z), way = Math.sign(stand[0] - this.x || 1); let yaw = b.turn
      this.paper.set(...b.spot(0, 1.9, 0)); who.look = this.t < this.come * 0.8 ? this.paper : w.kid.light
      if (this.t > 0.12 && here > 0.03) { const v = Math.min(2.2, 6 * this.t, Math.sqrt(2 * 6 * here) + 0.05), k = Math.min(1, (v * dt) / here); this.x += (stand[0] - this.x) * k; this.z += (stand[1] - this.z) * k; this.pace = v * way; who.pose = 'walk'; if (here > 0.25) yaw = Math.atan2(stand[0] - this.x, stand[1] - this.z) } else { this.pace = 0; who.pose = 'idle' }
      this.face(yawAt(who.along) + yaw, dt, 11); who.pace = this.pace; w.stand(who, this.l, this.x, this.y, this.z)
      if (here <= 0.03 && this.t >= this.come && Math.abs(Math.sin((yawAt(who.along) + b.turn - who.yaw) / 2)) < 0.1) { this.go('sit'); b.sits(); this.plant(this.y) }
      return false
    }
    if (this.state === 'sit') { this.hold(ease(this.t / SIT), 24); if (this.t >= SIT) this.go('ride'); return false }
    if (this.state === 'ride') { const ends = this.t >= this.long; if (ends) { this.y = this.to[1] - this.high; this.plant(this.y) } this.hold(1, 0); if (ends) this.go('rise'); return false }
    if (this.state === 'rise') {
      this.hold(1 - ease(this.t / RISE), 38); if (this.t < RISE) return false
      const [x, z] = this.spot(AHEAD); this.x = x; this.z = z; who.grab = who.hook = null; this.gone = 0; b.sits(-0.6); this.go('walk')
    }
    const left = this.end.x - this.l.s - this.x
    if (this.state === 'walk') { // a breath until the seat is out of the way, and then the last steps to the lamp
      if (this.t > OVER && Math.abs(left) > 0.03) { const v = Math.min(1.5, Math.sqrt(2 * 4 * Math.abs(left)) + 0.05), way = Math.sign(left); this.x += way * Math.min(Math.abs(left), v * dt); who.pose = 'walk'; who.pace = way * v; this.lane(dt); this.face(yawAt(who.along) + way * 1.2, dt, 9) } else { who.pose = 'idle'; who.pace = 0; w.stand(who, this.l, this.x, this.y, this.z) }
      if (Math.abs(left) > 0.03) return false
      this.go('there')
    }
    who.pose = 'idle'; who.pace = 0; this.lane(dt); if (Carried.now.get(who) === this) Carried.now.delete(who); return true
  }
  /** Something else happens: whoever is still on the way is simply there, and the lantern goes. */
  leave(): void {
    const { who } = this; if (this.state !== 'there') { who.grab = who.hook = null; who.pose = 'idle'; who.pace = 0; this.g.world.stand(who, this.l, this.end.x - this.l.s, this.end.y - this.l.y, 0.72) }
    this.state = 'there'; this.gone ??= 0; if (Carried.now.get(who) === this) Carried.now.delete(who)
  }
  private lane(dt: number): void { this.z += (0.72 - this.z) * Math.min(1, dt * 4); this.g.world.stand(this.who, this.l, this.x, this.y, this.z) }
  /** so far in front of the seat, along the house and out from it */
  private spot(ahead: number): [number, number] { const { b } = this; return [b.at[0] + Math.sin(b.turn) * ahead, b.at[2] + Math.cos(b.turn) * ahead] }
  /** Both feet stay here, whatever the swing does. y: the ground, over the building's own */
  private plant(y: number): void { const wide = Math.min(0.1, this.who.shape.hip * 0.8), one = (k: 1 | -1): V3 => { const p = this.b.spot(k * wide, 0, AHEAD); return [p[0], this.l.y + y, p[2]] }; this.feet = [one(1), one(-1)] }
  /** On the swing. s: 0 they stand in front of it, 1 they sit. bow: how far they bend over on the way */
  private hold(s: number, bow: number): void {
    const { who, b, l } = this, w = this.g.world, f = who.shape, ground = l.y + this.y, ride = this.state === 'ride', seat = b.spot(0, 0, mix(AHEAD, 0, ease(s * 1.25)))
    who.at.set(seat[0], mix(ground, seat[1] - f.leg + 0.05, ease(s * 1.1 - 0.1)), seat[2]); who.along = l.s + b.at[0]; who.out = b.at[2]; this.face(yawAt(who.along) + b.turn, 1, 1) // first back, then down
    // shins hang from the edge of the seat and swing a little, each in its own time. As long as the ground is higher they stand on it
    const wide = Math.min(0.1, f.hip * 0.8), low = f.leg * 0.5, t = this.t, foot = (k: 0 | 1): V3 => {
      const a = 0.1 + 0.2 * Math.sin(t * 2.7 + (k ? -0.9 : 0.9)) * Math.min(1, t), p = b.spot((k ? -1 : 1) * wide, -low * Math.cos(a) - 0.05, 0.24 + low * Math.sin(a) * 0.9), q = this.feet![k], lifts = ride ? ease((p[1] - q[1]) / 0.12) : 0
      return [mix(q[0], p[0], lifts), ride ? Math.max(p[1], q[1]) : q[1], mix(q[2], p[2], lifts)] }
    if (ride && t > 0.6 && t < this.long) this.feet = [foot(0), foot(1)].map(p => [p[0], ground - 9, p[2]]) as [V3, V3] // the ground is far below them now
    const at = f.torso * 0.92, rope = (k: 1 | -1): Grip => { const p = b.spot(k * b.wide, at, 0), q = b.spot(k * b.wide, at + 0.2, 0); return { at: p, along: [q[0] - p[0], q[1] - p[1], q[2] - p[2]], r: 0.0125, hold: { closed: 0.95, r: 0.0125 }, firm: true } }, holds = s > 0.3
    who.pose = 'climb'; who.grab = { hands: [holds ? rope(1) : null, holds ? rope(-1) : null], feet: [foot(0), foot(1)], lean: bow * Math.sin(Math.PI * s) - 4 * s, tips: Math.max(-28, Math.min(28, b.leans)) * s }
    who.hook = holds ? b.spot(b.wide + 0.03, at - 0.03, 0.11) : null // the same fist has the rope and the lamp's handle
    who.look = ride && t < 0.8 ? w.kid.light : null
  }
  private face(yaw: number, dt: number, k: number): void { const { who } = this; who.yaw += Math.atan2(Math.sin(yaw - who.yaw), Math.cos(yaw - who.yaw)) * Math.min(1, dt * k) }
  private go(s: Carried['state']): void { this.state = s; this.t = 0 }
}

/** Somebody goes up to the place beside their next lamp: by themselves over the letters, or carried. null: there is no way, or you're up there already. */
export function goUp(g: Clock, who: Folk, i: number, end: { x: number; y: number }, rest: number): Climber | Carried | null {
  const w = g.world, l = w.lot(i), on = Carried.of(who); if (on && Math.hypot(on.end.x - end.x, on.end.y - end.y) < 0.1) return on
  if (w.body.y > end.y - 0.6 && Math.abs(w.body.x - end.x) < 6) return null
  if (who.slow && end.y > who.at.y + 1) return new Carried(g, who, i, end)
  const hops = way(w.ground.ledges(l.s, 9), { x: who.along, y: who.at.y }, end, w.rides(i)); return hops ? new Climber(w, who, l, hops, end, rest) : null
}
