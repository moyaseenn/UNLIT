/**
 * The first half minute: who she is and what she came for, without anybody taking her hands off the keys.
 *
 * The street ends at the town gate, and in front of the gate stands the lift, so whoever runs along ends up on it. The old man beside it knows
 * her: "Evening, lamplighter." He says what is left to do and points up there, he pulls his lever, and the lift goes because he pulled it.
 * Under the roof, right over her head, hangs the last lamp of the town that isn't alight. Lighting it is her job and her first key. Then come
 * the moths (cold-open.ts). Why it's told like this, with links: docs/research/real/first-minutes.md.
 */
import { Vector3 } from 'three'
import { sound } from '../audio'
import { HandLamp } from '../world/handlamp'
import { KEEPER, KNOB, LAST, works } from '../world/islands/pier'
import { yawAt } from '../world/strip'
import type { Folk } from '../world/people'
import type { Game } from './game'

/** what he says: to one lamplighter, or to two of them */
const EVENING = ['Evening, lamplighter.', 'Evening, lamplighters.'] as const, JOB = ["You're one of the last two. One lamp is still dark, up there.", "You're the last two. One lamp is still dark, up there."] as const
/** how near she has to come before he says hello, how long he talks before he pulls, how long the pull takes, and after how many seconds the lamp is lit without a key */
const HELLO = 9, TALKS = 2.3, PULL = 0.55, WAITS = 7
/** where he stands while he pulls */
const AT = KEEPER + 0.2

const soft = (u: number): number => u * u * (3 - 2 * u)

/** The lamp under the roof of the lift. It belongs to the town: alight when everything is, out when everything is out. */
export class LastLamp {
  private lamp: HandLamp | null = null; private i = -1
  /** the opening decides when it burns */
  held = false
  constructor(private g: Game) { g.each(dt => this.step(dt)) }
  /** where its flame is */
  get flame(): Vector3 { return this.lamp?.flame ?? new Vector3() }
  strike(): void { this.lamp?.strike(0.9) }
  douse(): void { this.lamp?.douse() }
  private step(dt: number): void {
    const w = this.g.world, i = w.island?.lots.findIndex(l => l.id === 'pier-5') ?? -1, home = i >= 0 ? w.places[i] : null
    if (!home) { if (this.lamp) { this.lamp.gone(); this.lamp = null } this.i = -1; return }
    const l = w.lot(i); if (this.i !== i) { this.lamp?.gone(); this.lamp = new HandLamp(w, i, 2.1); this.i = i }
    const lamp = this.lamp!, near = Math.abs(w.body.x - l.s) < 60; if (!near) { lamp.group.visible = false; return }
    if (!this.held) { const on = w.level(i) > 0; if (on !== lamp.on) { if (on) lamp.strike(9); else lamp.douse() } }
    lamp.update(dt, HOOK.set(...w.out(l, LAST.x, LAST.y, LAST.z)), l.s + LAST.x)
  }
}
const HOOK = new Vector3()

/** The evening it all begins: the town gate is shut, and one lamp is still dark. */
export function evening(g: Game): void { works.gate = works.lever = 0; g.last.held = true; g.last.douse() }

/** Up with the lift, and the last lamp. Resolves when it burns and she has seen it burn. */
export async function lastLamp(g: Game, end: number): Promise<void> {
  const w = g.world, l = w.lot(end), home = w.places[end]!, lift = home.lift!, b = w.body, man = home.extras[0]![0], two = (): 0 | 1 => (g.together.friendName ? 1 : 0)
  const here = (): boolean => b.on === lift.ledge && !g.together.holds, left = (): boolean => (!!b.on && b.on !== lift.ledge) || b.y < lift.ledge.y - 1.2
  w.led.add(man)
  // what he does with himself: he waves her over, talks, walks to his lever and pulls it, and then he looks after her
  let does: 'waves' | 'talks' | 'pulls' | 'looks' = 'waves', at = KEEPER
  const off = g.each(dt => {
    const goal = does === 'pulls' ? AT : KEEPER, left = goal - at, step = Math.sign(left) * Math.min(Math.abs(left), dt * 0.9); at += step
    const d = b.x - man.along, near = Math.abs(d) < HELLO, turn = does === 'pulls' ? 1.1 : near ? Math.max(-0.9, Math.min(0.9, d * 0.4)) : -0.4, yaw = yawAt(man.along) + turn
    w.stand(man, l, at, 0, 0.7); man.pace = dt > 0 ? step / dt : 0; man.yaw += Math.atan2(Math.sin(yaw - man.yaw), Math.cos(yaw - man.yaw)) * Math.min(1, dt * 7); man.handle.set(...w.out(l, ...KNOB()))
    man.pose = Math.abs(man.pace) > 0.1 ? 'walk' : does === 'pulls' ? 'crank' : does === 'talks' ? (g.guide.talk.on === man ? 'talk' : 'point') : does === 'looks' ? 'wave' : near ? 'wave' : 'beckon'
    man.look = does === 'pulls' ? man.handle : near ? w.kid.light : null
  })
  try {
    await g.until(() => Math.abs(b.x - man.along) < HELLO); g.guide.says(man, EVENING[two()], 2.5)
    let told = false
    for (;;) {
      const stay = g.each(() => { if (!g.together.holds) lift.order = 'stay' }) // it waits for his lever, and for both of us
      await g.until(here); g.doorstep.near = 1
      if (!told) { told = true; does = 'talks'; g.guide.says(man, JOB[two()], 2); await g.wait(TALKS) } else await g.wait(0.5)
      does = 'pulls'; await g.wait(0.45); sound.play('lift'); await g.glide(PULL, u => (works.lever = soft(u))); stay(); lift.order = 'up'
      // it goes as long as he holds on to it, like every lift that somebody works by hand. He lets go, and a spring takes it back
      await g.until(() => lift.high > 0.985 || left()); does = 'looks'; if (g.guide.talk.on === man) g.guide.talk.hide(); void g.glide(0.4, u => (works.lever = 1 - soft(u)))
      if (!left()) break
      lift.order = 'down'; does = 'waves'; g.doorstep.near = 0; await g.until(() => lift.high < 0.02) // she jumped off: it comes back for her
    }
    lift.order = 'stay'
    // her job, so her key. Whoever only looks around up there sees it done after a while
    let lit = false; const light = (): void => { if (lit) return; lit = true; g.hints.hide('last'); w.kindle(g.last.flame.toArray(), () => { g.last.strike(); sound.play('gold') }) }
    g.onEnter = light; g.hints.show('last', () => { const p = w.kid.group.position; return [p.x, p.y, p.z] }, ['Enter'], 'Light it', true)
    await Promise.race([g.until(() => lit), g.wait(WAITS)]); light(); g.onEnter = null
    await g.wait(2.1)
  } finally { off(); w.led.delete(man); man.pace = 0; g.doorstep.near = 0 }
}

/** What only holds while there is light lets go: the gate's leaf swings open and knocks against the wall. */
export async function gateOpens(g: Game): Promise<void> {
  sound.play('creak')
  const long = 1.15, back = 0.42 // it gets faster until it hits the wall, comes back a little, and leans on it
  await g.glide(long + back, u => { const t = u * (long + back); works.gate = t < long ? (t / long) ** 2 : 1 - 0.06 * Math.sin((Math.PI * (t - long)) / back) })
}

/** Somebody who works here (for the film and for tests) */
export const keeperOf = (g: Game, end: number): Folk => g.world.places[end]!.extras[0]![0]
