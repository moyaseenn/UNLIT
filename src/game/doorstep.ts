/**
 * The whole way from one door to the next, and why anybody would walk it: somebody lives there.
 *
 * You come close, they look up and say hello (`arrive`). Enter helps them. When their last light is on, the picture steps back until the
 * whole house is in it, whatever sleeps in it wakes up (`alive`, world/deeds). Then it comes back to the two of you, they say what it means
 * to them (`lit`), and somebody in the next dark house strikes a lamp (guide.ts). One after the other, never two at once. What they say is in content/town/places, what they call is in calls.ts.
 */
import { Vector3 } from 'three'
import { places } from '../content/town/all'
import { readingTime } from '../stage/say'
import type { Folk } from '../world/people'
import { yawAt } from '../world/strip'
import type { Climb } from '../world/lot'
import { spots } from '../world/shot'
import type { Pose, World } from '../world/world'
import { goUp } from './carried'
import { AGAIN, CALLS } from './calls'
import { across } from './cold-open'
import type { Game } from './game'
import type { Call } from './guide'

/** What a house does once it's alight, where somebody has built it already (world/deeds) */
interface Deed { start(): void }

/** how near you have to come before they say hello */
const NEAR = 5.2

export class Doorstep {
  /** whoever has said hello since the game was opened */
  private greeted = new Set<string>()
  /** how close the picture comes while a scene runs, 0 to 1 */
  near = 0
  /** somebody says thank you right now */
  private two = false
  /** whoever has just got their last light. Nobody sends them anywhere until you've gone */
  private happy: Folk | null = null

  constructor(private g: Game) { g.each(dt => this.step(dt)); g.world.climbs = (i, climb) => this.goes(i, climb); g.world.waits = i => this.wait(i) }
  /** Each of us writes every program, so whoever lives there waits for us at the light we haven't written yet, however far the other one is. */
  private wait(i: number): Climb { const n = this.g.book.mine(this.g.world.island.lots[i]!.id); return n < 4 ? (n as Climb) : 0 }
  /** The other player has lit something here: whoever lives there walks and climbs to the next floor for us too. */
  private goes(i: number, climb: Climb): boolean {
    const { g } = this, w = g.world, o = w.places[i]!.owner!, l = w.lot(i), [x, y] = spots(climb, w.island.lots[i]!.flip).owner, end = { x: l.s + x, y: l.y + y }
    const c = goUp(g, o, i, end, 0.4); if (!c) return false
    w.led.add(o)
    const off = g.each(dt => {
      const mine = g.guide.at !== i && w.folk.includes(o) && this.happy !== o, opens = w.shot.k === 'stage' && w.shot.lot === i
      if (mine && !opens && !c.update(dt)) return
      off(); if (opens || (!mine && !g.guide.climbs)) c.leave(); if (mine) { o.pace = 0; w.led.delete(o) } // (nobody stays up in the air when something else comes in between)
    })
    return true
  }
  private house(i: number): boolean { const l = this.g.world.island.lots[i]; return l?.kind === 'house' && places.has(l.id) }
  private dark(i: number): boolean { return this.house(i) && this.g.book.mine(this.g.world.island.lots[i]!.id) < 5 }
  /**
   * At the end of a street something wants a whole program of its own (content/builds), and whoever looks after it calls like everybody else: once the houses before it are lit, as long as nobody has
   * begun it. Whoever walks on past it doesn't want to right now. Then nobody calls them back, and the key hangs there whenever they come by.
   */
  private waits(i: number): boolean {
    const { book, world: { island: { lots } } } = this.g, q = lots[i]!
    return q.kind === 'site' && q.id in CALLS && !this.past.has(q.id) && !book.mine(q.id) && !book.draft(q.id) && !lots.some((h, k) => k < i && h.part === q.part && this.dark(k))
  }
  private past = new Set<string>()
  /** Whoever has been at the desk of a big program and got up again knows where it is. */
  leave(id: string): void { this.past.add(id) }

  /** Who needs light next: a house you've begun, or the one right here, or the next dark one along this street, or the first dark one of all. -1: nobody here. */
  next(): number {
    const w = this.g.world, { lots } = w.island, here = w.island.strip.lotAt(w.body.x).i, open = lots.map((_, i) => i).filter(i => this.dark(i))
    const begun = open.filter(i => this.g.book.mine(lots[i]!.id) > 0).sort((a, b) => Math.abs(a - here) - Math.abs(b - here))[0]
    const on = lots.findIndex((q, i) => i >= here && q.part === lots[here]!.part && (this.dark(i) || this.waits(i)))
    return begun ?? (on >= 0 ? on : open[0] ?? -1)
  }
  /** what the key at a door is for */
  label(i: number, climb: number): string { return climb === 0 ? `Help ${this.g.world.places[i]?.owner ? places.get(this.g.world.island.lots[i]!.id)!.owner.name : 'them'}` : climb < 3 ? 'Light this floor' : 'Light the big lamp' }
  /** The next one strikes a lamp and calls. */
  call(i = this.next()): void {
    const w = this.g.world; if (i < 0 || this.g.guide.at === i) return
    // in front of their house already, with a light or two on: they wait up there, and nobody is called to where they are
    const n = this.wait(i); if (n && w.island.strip.lotAt(w.body.x).i === i) { this.g.guide.start(i, this.above(i, n)); return }
    const shout = CALLS[w.island.lots[i]!.id] ?? { say: 'Over here, lamplighter.' }
    this.g.guide.start(i, { say: shout.say, again: shout.again ?? AGAIN })
  }
  /** One more light is on. Whoever lives here goes up to where the next one belongs. */
  up(i: number, level: number): void { this.g.guide.lead(i, level, this.above(i, level)) }
  /** what they call from up there */
  private above(i: number, level: number): Call {
    const first = this.g.world.island.lots[i]!.id === '65-strings', over = first ? ' Over.' : '', step = this.g.world.rides(i).length ? 'Jump on the number. It lifts you up.' : 'Jump on the letters. Then up here.' // (a hoist brings her up by itself)
    return level === 1 && first ? { say: 'What is lit will hold you. Up here. Over.', again: 'Jump on the letters. Then up here. Over.' }
      : level === 3 ? { say: `One more. Up here, on the roof.${over}`, again: `The roof. One more.${over}` } : { say: `Up here.${over}`, again: step + over }
  }
  /** Somebody comes back to a game they know, or out of a program they haven't finished. after: seconds until the picture stands still. Whoever has opened a door by then needs no call. */
  async back(after = 1.2): Promise<void> { await this.g.wait(after); if (!this.g.scene && !this.g.busy && this.g.guide.at < 0) this.call() }

  /** Somebody has closed the map, here or where the boat has brought them: they looked away, so whoever needs light next calls once more. */
  again(): void { if (this.g.guide.at < 0) void this.back(); else this.g.guide.again() }

  /** who is saying hello right now, and for how long you've been standing near somebody new */
  private hello: Folk | null = null; private hi = { id: '', text: '' }; private beside = 0
  /** Whoever you come near looks up and says hello, once. Not to somebody who only falls or runs past, or still stands in front of their face, and nobody talks on behind your back. */
  private step(dt: number): void {
    const { g } = this, w = g.world; if (!g.busy) w.closer = g.scene ? this.near : this.two ? 1 : g.guide.climbs ? 0.8 : g.hints.box('door') ? 1 : 0 // two who talk are worth a closer look. While somebody writes it stays as it was, so the way back out ends where it's needed
    if (g.busy || g.scene || !w.island) return
    const b = w.body, { hello } = this, { at } = g.guide, q = at < 0 ? null : w.island.lots[at]!
    if (q?.kind === 'site' && b.x > w.lot(at).s + 8) { this.past.add(q.id); g.guide.stop(); void this.back(0.4) }
    if (hello && g.guide.talk.on !== hello) {
      this.hello = null; if (!g.guide.talk.told(this.hi.text)) { this.greeted.delete(this.hi.id); this.beside = -0.6 } // it was gone before anybody could read it, so it still has to be said
    } else if (hello && (Math.abs(hello.along - b.x) > NEAR + 2.5 || Math.abs(hello.at.y - b.y) > 3)) g.guide.talk.hide()
    const i = w.island.strip.lotAt(w.body.x).i, o = w.places[i]?.owner; if (!o || !this.dark(i)) { this.beside = 0; return }
    const id = w.island.lots[i]!.id, gap = Math.abs(o.along - b.x), near = !!b.on && gap < NEAR && gap > 0.6 && Math.abs(o.at.y - b.y) < 2.5; this.beside = near ? this.beside + dt : Math.min(0, this.beside)
    if (this.greeted.has(id) || this.beside < 0.3 || (g.guide.talk.on && g.guide.talk.on !== o)) return
    this.greeted.add(id); if (g.book.mine(id) > 0) return // they know you by now
    // the other one of us was here already: nobody complains about the dark in front of a bright house
    this.hello = o; this.hi = { id, text: g.book.level(id) > 0 ? `${g.together.friendName || 'Your friend'} was here. Hang yours next to it.` : places.get(id)!.arrive }; g.guide.says(o, this.hi.text)
  }

  /** The last light of a house is on. Nobody's hands are tied: whoever runs off takes the picture along. */
  async thanks(i: number): Promise<void> {
    const { g } = this, w = g.world, l = w.lot(i), b = w.body, plan = w.island.lots[i]!, o = w.places[i]?.owner, place = places.get(plan.id)!
    const to = this.next(), close = to >= 0 && Math.abs(w.lot(to).s - l.s) < 27
    g.guide.stop(); g.scene = true; g.push = {}; g.input.let(); this.greeted.add(plan.id)
    const off = o ? this.glad(o, i) : () => undefined
    let x = 0, y = 0, run: Promise<void> = Promise.resolve(); const away = (): boolean => Math.abs(b.x - x) > 0.9 || Math.abs(b.y - y) > 1.2
    try {
      await Promise.race([g.until(() => w.level(i) >= 5), g.wait(3)])
      // first the whole house, while the light goes down over it and everything begins to move
      w.go({ k: 'pose', pose: whole(w, i, close ? to : -1) }, 1.6)
      ;(w as World & { deed?(i: number): Deed | undefined }).deed?.(i)?.start()
      await g.wait(1.3); if (place.far) w.fleet?.say(place.far); await g.wait(0.3); g.push = null; g.input.let(); x = b.x; y = b.y; run = g.until(away); g.postcards.look(); await Promise.race([g.wait(place.far ? 3.6 : 1.9), run]) // (a light that answers wants to be watched)
    } finally { w.go(place.far && o && !away() ? { k: 'pose', pose: answered(w, i) } : { k: 'walk' }, 1.5); g.push = null; g.scene = false }
    // then whoever lives here, close enough to see them say it
    if (o && !away()) { this.two = true; await Promise.race([g.wait(place.far ? 1.6 : 1.1), run]); g.guide.says(o, place.lit, 1.7); await Promise.race([g.wait(readingTime(place.lit) / 1000 + 1.2), run]); this.two = false; if (!away()) { g.guide.talk.hide(); await g.wait(0.35) } }
    if (place.far) { w.fleet?.say(null); w.go({ k: 'walk' }, 1.3) }
    await g.postcards.send(plan.id, !away())
    this.call(to)
    // they stay up there until you've gone, and are back at their door when nobody is looking
    await g.until(() => Math.abs(b.x - l.s) > 24 || !o || !w.folk.includes(o)); off()
  }
  /** Whoever lives here is glad, looks at you while they talk, and then over to the one who is next. */
  private glad(o: Folk, i: number): () => void {
    const { g } = this, w = g.world, l = w.lot(i); let t = 0, shows = 0; w.led.add(o); this.happy = o; o.pace = 0
    const off = g.each(dt => {
      if (!w.folk.includes(o)) return
      const talks = g.guide.talk.on === o, n = g.guide.at, there = n >= 0 && n !== i ? Math.sign(w.lot(n).s - l.s) : 0, d = w.body.x - o.along, near = Math.abs(d) < 6
      t += dt; if (there) shows += dt
      // (nobody points across somebody else's face)
      const over = there && shows < 9, free = there !== Math.sign(d) || Math.abs(d) > 1.5
      o.pose = talks ? 'talk' : t < 3.4 ? 'cheer' : over && free ? 'point' : 'idle'; o.look = over ? w.places[n]!.owner!.at : near ? w.kid.light : null
      const yaw = yawAt(o.along) + (over ? there * 0.6 : near ? Math.max(-0.7, Math.min(0.7, d * 0.8)) : 0); o.yaw += Math.atan2(Math.sin(yaw - o.yaw), Math.cos(yaw - o.yaw)) * Math.min(1, dt * 6)
    })
    return () => { off(); w.led.delete(o); o.pose = 'idle'; if (this.happy === o) this.happy = null }
  }
}

/** One whole house from the street to the lamp on its roof, and the next dark one beside it if it stands close enough. */
function whole(w: World, i: number, to: number): Pose {
  const l = w.lot(i), mid = to < 0 ? l.s : (l.s + w.lot(to).s) / 2, wide = to < 0 ? 13 : Math.abs(w.lot(to).s - l.s) + 12
  const back = Math.max(20.5, wide / Math.max(0.6, w.camera.aspect)) / 0.63
  const p = across(w, mid, back, l.y + 10, l.y + 8.4)
  return { eye: p.eye.clone(), look: p.look.clone(), fov: p.fov }
}
/** The two of them on the roof from the side, and right beside them the water with the light that answers. */
function answered(w: World, i: number): Pose {
  const l = w.lot(i), f = w.island.lots[i]!.flip, at = (x: number, y: number, z: number): Vector3 => new Vector3(...w.out(l, x * f, y, z)); return { eye: at(8.2, 13.5, 14.5), look: at(3, 12.9, 0), fov: 35 }
}
