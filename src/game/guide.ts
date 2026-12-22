/**
 * Where to go next. Always the same sign and always from somebody who needs you: whoever has no light yet stands in front of the dark
 * house, strikes a match and moves a lantern slowly up and down (world/handlamp.ts). It can be seen from far away, nobody has to read it,
 * and nobody has to follow it: the town stays open in every direction.
 *
 * Whoever goes the other way, or stands still, is called a second time after five seconds, and then left in peace.
 */
import { Vector3 } from 'three'
import { noise } from '../audio/noise'
import { HandLamp } from '../world/handlamp'
import type { Folk } from '../world/people'
import { yawAt } from '../world/strip'
import type { Game } from './game'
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
const LIFT = 1.1, SHOUT = 1.35, KEY = 2.1
const LOST = 5

export class Guide {
  readonly talk: Talk
  private who: Folk | null = null
  private i = -1
  private lamp: HandLamp | null = null
  private call: Call | null = null
  /** seconds since the match, and since they last began to wave */
  private t = 0; private waved = 0
  private said = false
  /** the nearest we have been, how long ago that was, and whether they have called again since */
  private best = 0; private from = 0; private idle = 0; private twice = false
  /** the farthest we have been since we last came closer, and whether we know by now which key brings us there */
  private back = 0; private knows = false
  private hand = new Vector3()

  constructor(private g: Game) { this.talk = new Talk(g); g.each(dt => this.step(dt)) }
  /** the place somebody is calling from, or -1 */
  get at(): number { return this.who ? this.i : -1 }

  /** Whoever lives at this place strikes a match and calls. */
  start(i: number, call: Call): void {
    const w = this.g.world; w.raiseLot(i); const who = w.places[i]?.owner; if (!who) return
    if (this.who !== who) { this.stop(); this.who = who; this.i = i; this.lamp = new HandLamp(w, i) }
    w.led.add(who); this.call = call; this.t = 0; this.waved = 0; this.said = false; this.twice = false; this.idle = 0; this.knows = !call.key
    this.best = this.from = this.back = Math.abs(who.along - w.body.x)
  }
  /** Nobody calls any more. */
  stop(): void {
    const w = this.g.world; if (!this.who) return
    w.led.delete(this.who); if (this.talk.on === this.who) this.talk.hide(); this.lamp?.gone()
    this.who = this.lamp = this.call = null; this.i = -1; w.also = null; this.g.hints.hide('way')
  }

  private step(dt: number): void {
    const { g, who, lamp, call } = this, w = g.world; if (!who || !lamp || !call) return
    if (!w.folk.includes(who) || w.level(this.i) > 4) { this.stop(); return } // another island, or there is light enough here now
    this.t += dt
    const b = w.body, far = Math.abs(who.along - b.x), way = Math.sign(who.along - b.x)
    if (!lamp.on && this.t > 0.02) { lamp.strike(); noise('kindle', { at: who.at }) }
    // near enough to talk without a lantern: they do what an owner does at the door, and the lantern stands beside them
    const inside = g.busy || (far < 3 && this.t > LIFT)
    if (inside) w.led.delete(who); else w.led.add(who)
    const waving = this.t > LIFT && this.t - this.waved < LIFT + WAVES
    if (!inside) { who.pose = waving ? 'signal' : 'idle'; who.look = w.kid.light; who.yaw = yawAt(who.along) - way * 0.35 }
    this.hold(who, inside); lamp.update(dt, this.hand, who.along, inside)
    if (g.busy || g.scene) { w.also = null; g.hints.hide('way'); return }

    if (!this.said && this.t > SHOUT) { this.said = true; this.talk.show(who, call.say) }
    // coming closer, or not?
    if (far < this.best - 0.25) { this.best = far; this.idle = 0; if (this.from - far > 4) { this.from = far; this.twice = false } } else this.idle += dt
    if (this.idle > LOST && !this.twice && !inside && this.t > LIFT + WAVES * 0.7) {
      this.twice = true; this.idle = 0; this.waved = this.t; this.best = this.from = this.back = far; this.knows = !call.key; this.talk.show(who, call.again)
    }
    if (far > this.back) this.back = far; else if (this.back - far > 1.5) { this.knows = true; this.back = far }
    const calling = this.t - this.waved < 6
    w.also = far > 4 && far < 40 && (calling || this.idle < 1.5) ? { s: who.along, y: who.at.y } : null
    if (!this.knows && this.t > KEY && !inside) g.hints.show('way', () => { const p = w.kid.group.position; return [p.x, p.y + 2.2, p.z] }, [way > 0 ? '→' : '←'], '', true); else g.hints.hide('way')
  }
  /** Where the lantern hangs: from their hand, or it stands on the ground beside them. */
  private hold(who: Folk, down: boolean): void {
    if (!down) { this.hand.copy(who.grip); return }
    const yaw = yawAt(who.along), side = -0.55, out = 0.12
    this.hand.set(who.at.x + Math.cos(yaw) * side + Math.sin(yaw) * out, who.at.y, who.at.z - Math.sin(yaw) * side + Math.cos(yaw) * out)
  }
}
