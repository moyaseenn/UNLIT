/**
 * The first half minute: who she is and what she came for, without anybody taking her hands off the keys.
 *
 * The street ends at the town gate, and in front of the gate stands the lift, so whoever runs along ends up on it. The old man beside it knows
 * her: "Evening, lamplighter." On the lift he says who she is and what is left to do, he pulls his lever, and it goes because he pulled it.
 * Under the roof, right over her head, hangs the last lamp of the town that isn't alight. Lighting it is her job and her first key. Then come
 * the moths (cold-open.ts). Why it's told like this, with links: docs/research/real/first-minutes.md.
 *
 * One thing after the other: he only talks while the picture stands still, his paper is gone before he touches the lever, and the picture comes
 * close to the lamp when the lift stands.
 *
 * Two of us: he waits until both stand on it (game/together.ts). It's one town with one last lamp, so whoever lights it lights it for both, and the
 * moths come for both, wherever the other one is.
 */
import { Vector3 } from 'three'
import { sound } from '../audio'
import { HandLamp } from '../world/handlamp'
import { KEEPER, KNOB, LAST, works } from '../world/islands/pier'
import { yawAt } from '../world/strip'
import type { Folk } from '../world/people'
import type { Game } from './game'

/** what he says, to one lamplighter or to two of them: two words while she's still running, the rest when she stands and can read */
const EVENING = ['Evening, lamplighter.', 'Evening, lamplighters.'] as const, JOB = ["You're one of the last two. One lamp is still dark, up there.", "You're the last two. One lamp is still dark, up there."] as const
/** how near she has to come before he says hello, how long the second paper hangs, how long the pull takes, and after how many seconds the lamp is lit without a key */
const HELLO = 9, TALKS = 4, PULL = 0.55, WAITS = 7
/** how much closer the picture comes (world/follow.ts): to the two of them, and up there to her and the lamp, so that both together fill it. How far away from the lift that begins, and how long it takes */
const BESIDE = 1, CLOSE = 1.5, FROM = 5.5, COMES = 0.35
/** how big the last lamp is: 1.4 m with its handle, as big as she is. It has to be the first thing one sees up there */
const BIG = 3.1

const soft = (u: number): number => u * u * (3 - 2 * u)

/** The lamp under the roof of the lift. It belongs to the town: alight when everything is, out when everything is out. */
export class LastLamp {
  private lamp: HandLamp | null = null; private i = -1
  /** the opening decides when it burns */
  held = false
  constructor(private g: Game) { g.each(dt => this.step(dt)) }
  /** where its flame is */
  get flame(): Vector3 { return this.lamp?.flame ?? new Vector3() }
  get on(): boolean { return !!this.lamp?.on }
  strike(): void { this.lamp?.strike(1.1) } // (the fire has flown there, so the wick has caught already)
  douse(): void { this.lamp?.douse() }
  private step(dt: number): void {
    const w = this.g.world, i = w.island?.lots.findIndex(l => l.id === 'pier-5') ?? -1, home = i >= 0 ? w.places[i] : null
    if (!home) { if (this.lamp) { this.lamp.gone(); this.lamp = null } this.i = -1; return }
    const l = w.lot(i); if (this.i !== i) { this.lamp?.gone(); this.lamp = new HandLamp(w, i, BIG); this.i = i }
    const lamp = this.lamp!, near = Math.abs(w.body.x - l.s) < 60; if (!near) { lamp.group.visible = false; return }
    if (!this.held) { const on = w.level(i) > 0; if (on !== lamp.on) { if (on) lamp.strike(9); else lamp.douse() } }
    lamp.update(dt, HOOK.set(...w.out(l, LAST.x, LAST.y, LAST.z)), l.s + LAST.x)
  }
}
const HOOK = new Vector3(), FIRE = new Vector3()
/** the other one of us has lit the lamp */
const THEIRS = Symbol('theirs')

/** The evening it all begins: the town gate is shut, and one lamp is still dark. */
export function evening(g: Game): void { works.gate = works.lever = 0; g.last.held = true; g.last.douse() }

/** Up with the lift, and the last lamp. Resolves when it burns and she has seen it burn. */
export async function lastLamp(g: Game, end: number): Promise<void> {
  const w = g.world, l = w.lot(end), home = w.places[end]!, lift = home.lift!, b = w.body, man = home.extras[0]![0], us = g.together, two = (): 0 | 1 => (us.friendName ? 1 : 0), who = (): string => (us.friendName === 'Your friend' ? 'your friend' : us.friendName)
  const here = (): boolean => b.on === lift.ledge && !us.holds, alone = (): boolean => b.on === lift.ledge && us.holds, left = (): boolean => (!!b.on && b.on !== lift.ledge) || b.y < lift.ledge.y - 1.2, mid = (lift.ledge.x0 + lift.ledge.x1) / 2
  w.led.add(man)
  // what he does with himself: he waves her over, talks, takes his lever in both hands and pulls it, and then he looks after her
  let does: 'waves' | 'talks' | 'pulls' | 'looks' = 'waves', burns = false, lit = false, calls = false
  // the other one of us may light the lamp at any moment, and then this scene ends too
  const till = async (when: () => boolean): Promise<void> => { const theirs = (): boolean => us.burns && !lit; await g.until(() => when() || theirs()); if (theirs()) throw THEIRS }
  const wait = async (seconds: number): Promise<void> => { const from = w.clock; await till(() => w.clock - from >= seconds) }
  const off = g.each(dt => {
    const d = b.x - man.along, near = Math.abs(d) < HELLO, turn = does === 'pulls' ? 1.1 - 0.5 * works.lever : near ? Math.max(-0.9, Math.min(0.9, d * 0.4)) : -0.4, yaw = yawAt(man.along) + turn
    w.stand(man, l, KEEPER.x, 0, KEEPER.z); man.pace = 0; man.yaw += Math.atan2(Math.sin(yaw - man.yaw), Math.cos(yaw - man.yaw)) * Math.min(1, dt * 7); man.handle.set(...w.out(l, ...KNOB()))
    man.pose = does === 'pulls' ? 'crank' : g.guide.talk.on === man ? 'talk' : does === 'looks' || near ? 'wave' : 'beckon'
    man.look = does === 'pulls' ? man.handle : near ? w.kid.light : null
    // the other one of us stands on it already and we still look around, far away or right beside it: he calls us too, as soon as there's room for his words
    if (us.waited && !g.guide.talk.on) { calls = true; g.guide.says(man, `Over here. ${us.friendName} is on the lift.`, 120) } else if (calls && !us.waited) { calls = false; g.guide.talk.hide() }
    // on the way up one sees how big the town is, and up there how big the lamp is. She looks at it and holds her lantern up to it
    const up = lift.high > 0.75 && !left()
    g.doorstep.near = up ? CLOSE : lift.high > 0.02 ? 0 : Math.abs(b.x - mid) < FROM ? BESIDE : 0
    w.shows = up || burns ? g.last.flame.toArray() : null; w.raise = up && !burns ? 0.5 : 0
  })
  try {
    await till(() => Math.abs(b.x - man.along) < HELLO); g.guide.says(man, EVENING[two()], 2.5)
    let told = false
    for (;;) {
      const stay = g.each(() => { if (!us.holds) lift.order = b.on === lift.ledge || lift.high < 0.02 ? 'stay' : 'down' }) // it waits for his lever, and for both of us
      try {
        for (;;) { // whoever is on it alone hears what he waits for
          await till(() => here() || alone()); await wait(COMES); if (here()) break
          if (alone()) { does = 'talks'; g.guide.says(man, `We’ll wait for ${who()}.`, 140); await till(() => !alone()); g.guide.talk.hide(); does = 'waves' }
        }
        if (!told) { told = true; does = 'talks'; g.guide.says(man, JOB[two()], 2); await wait(TALKS); g.guide.talk.hide(); await wait(0.15) }
        does = 'pulls'; await wait(0.3); sound.play('lift'); await g.glide(PULL, u => (works.lever = soft(u)))
      } finally { stay() }
      lift.order = 'up'
      // it goes as long as he holds on to it, like every lift that somebody works by hand. He lets go, and a spring takes it back
      await till(() => lift.high > 0.985 || left()); does = 'looks'; void g.glide(0.4, u => (works.lever = 1 - soft(u)))
      if (!left()) break
      lift.order = 'down'; does = 'waves'; await till(() => lift.high < 0.02) // she jumped off: it comes back for her
    }
    lift.order = 'stay'
    // her job, so her key. Whoever only looks around up there sees it done after a while
    const light = (): void => { if (lit || us.burns) return; lit = true; us.light(); g.hints.hide('last'); w.kindle(g.last.flame.toArray(), () => { g.last.strike(); sound.play('gold') }) }
    g.onEnter = light; g.hints.show('last', () => { const p = w.kid.group.position; return [p.x, p.y, p.z] }, ['Enter'], 'Light it', true)
    const from = w.clock; await till(() => lit || w.clock - from > WAITS); light(); await g.until(() => g.last.on); burns = true
    await g.wait(2.1)
  } catch (e) {
    if (e !== THEIRS) throw e
    // their fire jumps over, out of their lantern
    const pulled = works.lever; if (pulled > 0.02) void g.glide(0.4, u => (works.lever = pulled * (1 - soft(u))))
    g.guide.talk.hide(); does = 'looks'; g.hints.hide('last'); if (b.on === lift.ledge && lift.high > 0.05) { lift.order = 'up'; await g.until(() => lift.high > 0.985 || left()) }
    if (w.guest) await w.comets.throw(() => FIRE.set(...(w.guest?.lamp ?? g.last.flame.toArray())), g.last.flame.clone(), { high: 0.24, lift: 0.26, wait: 0.26 })
    g.last.strike(); sound.play('gold'); burns = true; await g.wait(2.1)
  } finally { g.onEnter = null; off(); w.led.delete(man); g.doorstep.near = 0; w.shows = null; w.raise = 0 }
}

/** What only holds while there is light lets go: the gate's leaf swings open and knocks against the wall. */
export async function gateOpens(g: Game): Promise<void> {
  sound.play('creak')
  const long = 1.15, back = 0.42 // it gets faster until it hits the wall, comes back a little, and leans on it
  await g.glide(long + back, u => { const t = u * (long + back); works.gate = t < long ? (t / long) ** 2 : 1 - 0.06 * Math.sin((Math.PI * (t - long)) / back) })
}

/** Somebody who works here (for the film and for tests) */
export const keeperOf = (g: Game, end: number): Folk => g.world.places[end]!.extras[0]![0]
