/**
 * Where to go next. Always the same sign and always from somebody who needs you: whoever has no light yet stands in front of the dark
 * house, strikes a match and moves a lantern slowly up and down (world/handlamp.ts). It can be seen from far away, nobody has to read it,
 * and nobody has to follow it: the town stays open in every direction.
 *
 * Whoever goes the other way, or stands still, is called a second time after five seconds, and then left in peace.
 *
 * Inside a house it's the same lamp: after every light its owner goes up in front of you, over your own letters, and swings it there.
 */
import { Vector3 } from 'three'
import { noise } from '../audio/noise'
import { topAt } from '../move/body'
import { HANDLE, HandLamp } from '../world/handlamp'
import type { Folk } from '../world/people'
import type { World } from '../world/world'
import { yawAt } from '../world/strip'
import type { Climb } from '../world/lot'
import { spots } from '../world/shot'
import type { Ledge } from '../move/body'
import { away, press, way, whole, type Climber, type Hop, type Told } from './ahead'
import { goUp, type Carried } from './carried'
import type { Game } from './game'
import { OVER } from './hint'
import { Talk } from './talk'

export interface Call {
  /** what they call out, at most eight words */
  say: string
  /** and if nobody comes */
  again: string
  /** show the arrow key to somebody who has never walked anywhere */
  key?: boolean
}
/** up and down three times: a real one takes two and a half to three seconds for once */
const WAVES = 7.5
/** seconds after the match until the lantern goes up, until they call, and until the key shows */
const LIFT = 1.1, SHOUT = 1.35, KEY = 2.1, PUTS = 0.45, FROM = new Vector3()
/** whoever stands still for so long after that sees the arrow */
const STILL = 3
const LOST = 5
/** and whoever stops again somewhere on the way gets it back this soon, without anybody calling */
const RESTS = 3
/** whoever has got up once this evening finds the way alone. After so many seconds without coming closer the keys come back, and stay until they're up */
const STUCK = 4

/** How somebody has their lamp: in their hand, or on the ground beside them. It takes a hand and a moment to get it down there, and up again. */
class Holds {
  /** 0 in their hand, 1 on the ground */
  down = 0
  /** where it hangs, or stands */
  readonly at = new Vector3()
  /** its place on the ground, and where the hand was before, from their feet */
  private spot = new Vector3(); private hand = new Vector3(-0.25, 0.6, 0.2)
  constructor(private w: World, private who: Folk) {}
  /** They need both hands for something else, and the lamp goes along. */
  climbs(): void { this.down = 0; this.who.puts = null; this.at.copy(this.who.grip) }
  /** One moment later. true: it stands on the ground */
  move(down: boolean, dt: number): boolean {
    const { at, spot, hand, who } = this, was = this.down; if (!was && !down) { who.puts = null; at.copy(who.grip); return false }
    if (!was) {
      // beside their right foot, and on a ledge that ends there right in front of it
      const x = who.along, on = this.w.ground.ledges(x, 1).find(l => x > l.x0 && x < l.x1 && Math.abs(topAt(l, x) - who.at.y) < 0.4), side = Math.max(-0.55, (on && !on.stone ? on.x0 : -1e9) + 0.24 - x), out = side > -0.42 ? 0.36 : 0.12, yaw = yawAt(x)
      hand.copy(who.grip).sub(who.at); spot.set(who.at.x + Math.cos(yaw) * side + Math.sin(yaw) * out, who.at.y, who.at.z - Math.sin(yaw) * side + Math.cos(yaw) * out)
    }
    // whoever makes a step of room leaves it standing there. Only if they go further it comes along
    const k = (this.down = Math.max(0, Math.min(1, was + (down && this.near ? dt : -dt) / PUTS)))
    if (k === 1) { who.puts = null; at.copy(spot); return true }
    if (!k) { who.puts = null; at.copy(who.grip); return false }
    const u = k * k * (3 - 2 * k); at.copy(spot); at.y += HANDLE; at.lerp(FROM.copy(who.at).add(hand), 1 - u); who.puts = { at: [at.x, at.y, at.z], k: u }; return false
  }
  /** they can still reach it */
  get near(): boolean { const { spot, who } = this; return !this.down || Math.hypot(spot.x - who.at.x, spot.z - who.at.z) < 1.1 && Math.abs(spot.y - who.at.y) < 0.5 }
}
/** A lamp nobody calls with any more. waits: it burns on until the big light of its house is there */
interface Old { lamp: HandLamp; holds: Holds; who: Folk; i: number; s: number; waits: boolean }

export class Guide {
  readonly talk: Talk
  private who: Folk | null = null
  private i = -1
  private lamp: HandLamp | null = null; private holds: Holds | null = null
  /** They get put down and burn down there, and none of them is gone while somebody sees it */
  private old: Old[] = []
  private call: Call | null = null
  /** seconds since the match, and since they last began to wave */
  private t = 0; private waved = 0
  private said = false
  /** the hoist is up there with the other one of us, so there's nothing to call for: we have to wait */
  private taken = false
  /** how long it's been calm since a call of theirs that nobody could read */
  private lost = 0
  /** the nearest we have been, how long ago that was, and whether they have called again since */
  private best = 0; private from = 0; private idle = 0; private twice = false
  /** the farthest we have been since we last came closer, and whether we know by now which key brings us there */
  private back = 0; private knows = false
  /** how long we've been standing still, and whether and where the arrow has come back because of that. It comes without anybody calling again, and goes when we'd rather look around */
  private rest = 0; private asks = false; private rested = 0
  /** they've got up somewhere since the game was opened. Whoever comes back tomorrow sees the keys once more */
  private knew = false
  /** they've climbed before, and this time they don't get on */
  private stuck = false
  /** where we stood when they called. Whoever stands still goes on looking over there */
  private stood = { x: 0, y: 0 }
  /** on the way up, before they call */
  private going: Climber | Carried | null = null
  /** they've gone up in front of us, so we've seen where to. Otherwise the lamp comes first, then the call, then the key */
  private ahead = false
  /** where they will stand and call from */
  private goal = { x: 0, y: 0 }

  constructor(private g: Game) { this.talk = new Talk(g); g.each(dt => this.step(dt)) }
  /** the place somebody is calling from, or -1 */
  get at(): number { return this.who ? this.i : -1 }

  /** where we come down with the key that's shown right now, so its own board never hangs in front of that (hint.ts) */
  get lands(): { x: number; y: number } | null { return this.told.hop?.to ?? null }
  /** somebody is on the way up in front of us */
  get climbs(): boolean { return !!this.going }

  /** What we hear is a call from over there. It's over once we're there, or on the way up: whoever has jumped onto the first letters has understood it, and on the next jump their paper would lie over our head. How high we were when we heard it */
  private loud = false; private heard = 0
  private shout(who: Folk, text: string): void { this.loud = true; this.heard = this.g.world.body.y; this.talk.show(who, text) }
  /** Somebody beside us says something. */
  says(who: Folk, text: string, more?: number): void { this.loud = false; this.talk.show(who, text, more) }

  /** Whoever lives at this place strikes a match and calls. */
  start(i: number, call: Call): void {
    const w = this.g.world; w.raiseLot(i); const who = w.places[i]?.owner; if (!who) return
    const { thing } = w.places[i]!
    if (who.along < -900 && thing) thing.keeper(who, { near: false, writing: false, level: 0 })
    else if (who.along < -900) { const [x, y, z] = spots(w.waits?.(i) ?? 0, w.island.lots[i]!.flip).owner; w.stand(who, w.lot(i), x, y, z) } // their house was only just put there, far away, and nobody has stood in front of it yet
    if (this.who !== who) {
      this.stop(); this.who = who; this.i = i
      // the lamp they called with before still stands beside them, so they take it again
      const n = this.old.findIndex(o => o.who === who), had = n < 0 ? null : this.old.splice(n, 1)[0]!; if (had?.holds.near) { this.lamp = had.lamp; this.holds = had.holds; if (had.lamp.on) had.lamp.strike() } else { had?.lamp.gone(); this.lamp = new HandLamp(w, i); this.holds = new Holds(w, who) }
    }
    w.led.add(who); this.call = call; this.t = 0; this.waved = 0; this.said = false; this.twice = false; this.idle = 0; this.knows = this.stuck = this.asks = false; this.ahead = false; this.rest = 0; this.stood = { x: w.body.x, y: w.body.y }
    this.best = this.from = this.back = this.off(who); this.goal = { x: who.along, y: who.at.y }; this.asked.at = -9
  }
  /** We have looked at the map for a while and come back: whoever called calls once more, a second and a half later. (Whoever hasn't called yet does it now anyway) */
  again(): void { if (this.who && !this.going && this.said) { this.twice = false; this.idle = LOST - 1.5; this.t = Math.max(this.t, LIFT + WAVES * 0.7) } }
  /** After a light: they go up to the next floor in front of us, and call from there. to: how many lights are on now */
  lead(i: number, to: number, call: Call): void {
    const w = this.g.world, who = w.places[i]?.owner, plan = w.island.lots[i]!, l = w.lot(i); if (!who) return
    const [x, y, z] = spots(Math.min(3, to) as Climb, plan.flip).owner, end = { x: l.s + x, y: l.y + y }, here = { x: who.along, y: who.at.y }
    this.talk.hide(); this.start(i, call); this.lamp!.strike(9); this.goal = end; if (Math.hypot(end.x - here.x, end.y - here.y) < 0.3) return
    this.ahead = true; this.going = goUp(this.g, who, i, end, 0.4); if (!this.going) w.stand(who, l, x, y, z)
  }
  /** How far away somebody is, on foot or above our heads. */
  private off(who: Folk): number { const b = this.g.world.body; return Math.hypot(who.along - b.x, who.at.y - b.y) }
  /** Nobody calls any more. waits: the last program of their house is right, so the lamp burns on until its big light is there */
  stop(waits = false): void {
    const w = this.g.world, { who, lamp, holds, i } = this; if (!who) return
    if (this.talk.on === who) this.talk.hide(); if (this.going) { this.going.leave(); who.pace = 0; w.rider = null }
    if (lamp?.on && holds && w.folk.includes(who)) { this.old.push({ lamp, holds, who, i, s: who.along, waits }); if (holds.down < 1) { who.pose = 'idle'; who.pace = 0 } else w.led.delete(who) } else { lamp?.gone(); who.puts = null; who.lamp = false; w.led.delete(who) }
    this.who = this.lamp = this.holds = this.call = this.going = null; this.i = -1; w.also = null; this.g.hints.hide('way')
  }
  /** The lamps nobody calls with any more: down on the ground first, and then the flame gets smaller and smaller. */
  private burnDown(dt: number): void {
    const { g } = this, w = g.world
    this.old = this.old.filter(o => {
      const { lamp, holds, who } = o, here = w.folk.includes(who), stood = holds.down === 1
      if (!here || (lamp.spent && stood && Math.abs(o.s - w.body.x) > 30)) { lamp.gone(); return false }
      if (!stood) { o.s = who.along; who.lamp = !holds.move(true, dt); if (!who.lamp) w.led.delete(who) } else if (!o.waits || !g.busy || w.level(o.i) > 4) lamp.dims()
      if (!stood || !lamp.spent) lamp.update(dt, holds.at, o.s, holds.down === 1, true); return true
    })
  }

  private step(dt: number): void {
    this.burnDown(dt); const { g, who, lamp, holds, call } = this, w = g.world; if (!who || !lamp || !holds || !call) return
    if (!w.folk.includes(who) || g.book.mine(w.island.lots[this.i]!.id) > 4) { this.stop(true); return } // another island, or we've lit all of this one
    if (g.busy && w.island.strip.lotAt(w.body.x).i !== this.i) { this.stop(); return } // somebody else is being helped
    if (who.mesh.visible && !who.there) return // right after the start their paint is still on its way, and no lamp hangs in the air by itself
    if (this.going) {
      if (this.going.update(dt)) { this.going = null; this.t = LIFT - 0.3; this.waved = 0; this.best = this.from = this.back = this.off(who) } else {
        // first watch them do it, then the key: never two things at once. Where they'll be is in the picture before they are
        if (who.grab) holds.climbs(); else who.lamp = !holds.move(false, dt)
        lamp.update(dt, holds.at, who.along, false, true); w.also = Math.abs(this.goal.x - w.body.x) > 3 ? { s: this.goal.x, y: this.goal.y } : null; if (this.going.done) this.keys(); return
      }
    }
    this.t += dt
    const b = w.body, side = Math.abs(who.along - b.x), high = who.at.y - b.y, far = this.off(who), turn = side > 0.8 ? Math.sign(who.along - b.x) : 0
    if (!lamp.on && this.t > 0.02) { lamp.strike(); noise('kindle', { at: who.at }) }
    // near enough to talk without a lantern: it stands on the ground beside them, and they make room when you land where they are
    const inside = g.busy || (far < 2.9 && Math.abs(high) < 2 && this.t > LIFT)
    if (g.busy) { if (holds.down === 1) w.led.delete(who) } else {
      w.led.add(who); const waving = this.t > LIFT && this.t - this.waved < LIFT + WAVES, goes = this.aside(who, dt)
      who.pose = goes ? 'walk' : this.talk.on === who && inside ? 'talk' : inside ? 'idle' : waving ? 'signal' : 'idle'; who.look = w.kid.light
      const yaw = yawAt(who.along) + (goes ? Math.sign(who.pace) * 1.1 : inside ? Math.max(-0.7, Math.min(0.7, (b.x - who.along) * 0.4)) : turn * -0.35); who.yaw += Math.atan2(Math.sin(yaw - who.yaw), Math.cos(yaw - who.yaw)) * Math.min(1, dt * 8)
    }
    const rests = holds.move(inside, dt); who.lamp = !rests; lamp.update(dt, holds.at, who.along, rests, holds.down > 0)
    if (g.busy || g.scene) { w.also = null; g.hints.hide('way'); return }

    // somebody else is talking to us, or we stand at a door already: then nobody shouts from over there, and no second key hangs over us
    const on = w.island.lots[w.island.strip.lotAt(b.x).i]!, door = !!g.hints.box(on.kind === 'site' ? `spot ${on.id}` : 'door')?.width, other = !!this.talk.on && this.talk.on !== who
    if (b.on && b.y > this.heard + 0.9 && this.loud && this.talk.on === who) this.talk.hide()
    if (!this.said && this.t > SHOUT && !other && !door) { this.said = true; this.lost = 0; if (call.say) this.shout(who, call.say) }
    // their paper was gone before anybody could read it (the picture ran away under it): as soon as it's calm they call once more
    this.lost = this.said && !this.twice && call.say && !this.talk.on && !inside && !door && b.on && b.y < this.heard + 0.9 && !this.talk.told(call.say) ? this.lost + dt : 0
    if (this.lost > 1.2) { this.lost = 0; this.shout(who, call.say) }
    // coming closer, or not?
    if (far < this.best - 0.25) { this.best = far; this.idle = 0; if (this.from - far > 4) { this.from = far; this.twice = false } } else this.idle += dt
    const { taken } = this; this.taken = false
    if (this.idle > LOST && !this.twice && !inside && !door && !other && !taken && this.t > LIFT + WAVES * 0.7) {
      this.twice = true; this.idle = 0; this.waved = this.t; this.best = this.from = this.back = far; this.knows = false; this.stood = { x: b.x, y: b.y }; if (call.again) this.shout(who, call.again)
    }
    if (far > this.back) this.back = far; else if (this.back - far > 1.5) { this.knows = true; this.asks = false; this.back = far }
    this.rest = b.on && Math.abs(b.vx) < 0.3 ? this.rest + dt : 0; if (this.rest > RESTS && !this.asks) { this.asks = true; this.rested = b.x; this.knows = false; this.back = far } else if (this.asks && Math.abs(b.x - this.rested) > 3) this.asks = false
    const wave = this.t - this.waved, still = Math.abs(b.x - this.stood.x) < 0.6 && Math.abs(b.y - this.stood.y) < 1
    // as long as their paper hangs there they stay in the picture, or the camera would leave them in the middle of a sentence
    w.also = (side > 4 || Math.abs(high) > 6) && side < 40 && !door && (wave < 6 || this.idle < 1.5 || (still && wave < 16) || (side < 16 && this.talk.on === who)) ? { s: who.along, y: who.at.y } : null
    // they wait on a floor of the house we stand in front of: the keys say how to get up there, however near it is already. Anywhere else it's only which way
    const up = this.goal.y - w.lot(this.i).y > 1 && w.island.strip.lotAt(b.x).i === this.i
    if (door) g.hints.hide('way'); else if (up) { if (this.ahead || this.t > KEY) this.keys(); else g.hints.hide('way') } else if (!this.knows && !inside && (this.asks || (call.key ? this.t > KEY : this.idle > STILL && wave < 14))) this.key([turn > 0 ? '→' : '←']); else g.hints.hide('way')
  }
  /** One key, big, right over us, and what it does beside it. */
  private key(keys: string[], label = '', stays = false): void { const p = this.g.world.kid.group.position; this.g.hints.show('way', () => [p.x, p.y + OVER, p.z], keys, label, true, true, 0, stays ? 0 : undefined) }
  /** what the board of the climb says right now, and when she last stood on something */
  private told: Told = { keys: [], hop: null }; private stoodAt = 0
  private asked: { on: Ledge | null; at: number; hops: Hop[] | null } = { on: null, at: -1, hops: null }
  /** The first time this evening: always the one key that comes next, up to where they wait. After that they know, and see it only when they don't get on. */
  private keys(): void {
    const { g } = this, w = g.world, b = w.body; if (this.idle > STUCK) this.stuck = true
    // (whoever knows the way still has to hear why a hoist doesn't come down)
    const knows = this.knew && !this.stuck; if ((knows && !w.rides(this.i).some(r => g.together.isOn(r.ledge))) || g.busy || g.scene) { g.hints.hide('way'); return }
    // in the air it's hauled up, and when she lands the next one comes down
    if (b.on) this.stoodAt = w.clock; else { if (w.clock - this.stoodAt > 0.12) g.hints.hide('way'); return }
    // looking for the way takes a moment, so it's asked again when she stands on something else, and else five times a second
    if (this.asked.on !== b.on || g.world.clock - this.asked.at > 0.2) this.asked = { on: b.on, at: g.world.clock, hops: way(w.ground.ledges(b.x, 9), { x: b.x, y: b.y, on: b.on }, this.goal, w.rides(this.i)) }
    const { hops } = this.asked
    if (hops && !hops.length) { this.knew = true; g.hints.hide('way'); return }
    // from anywhere she can stand there is a way. If there ever isn't, she goes towards them, and wherever she comes down there is one again
    const keys = hops ? press(hops[0], b) : [this.goal.x > b.x ? '→' : '←']
    // the hoist stays up there as long as the other one of us stands on it, and nothing else would say why
    const on = !keys.length && away(hops?.[0]) && g.together.isOn(hops![0]!.waits!.ledge)
    this.taken = on
    // The board stays while she walks, so she doesn't run past the place where she has to jump, and one board is enough for a whole jump: it says from the start where to and jump
    this.told = hops && !on ? whole(hops, b, keys, this.told) : { keys, hop: hops?.[0] ?? null }
    if (keys.length && !knows) this.key(this.told.keys, '', true); else if (on) this.key([], `Wait for ${g.together.friendName || 'your friend'}`); else g.hints.hide('way')
  }
  /** Somebody who lands on your feet gets a step of room. true while they walk */
  private aside(who: Folk, dt: number): boolean {
    const w = this.g.world, l = w.lot(this.i), to = w.room(this.goal.x, this.goal.y)
    const left = to - who.along; if (Math.abs(left) < (who.pace ? 0.03 : 0.25)) { who.pace = 0; return false }
    who.pace = Math.sign(left) * Math.min(1.7, Math.abs(left) / Math.max(dt, 1e-3)); w.stand(who, l, who.along + who.pace * dt - l.s, who.at.y - l.y, who.out); return true
  }
}
