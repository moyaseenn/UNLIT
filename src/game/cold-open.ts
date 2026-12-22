/**
 * The first minutes. A lit town, a run, somebody who knows you, a ride up and
 * the last lamp (lift.ts). Then the moths come, everything that ran on words goes
 * out, and the lift that stood on light a second ago falls with you. That is the rule of the game, learned
 * by losing it. The first word you write is the first thing that holds again.
 */
import { Vector3 } from 'three'
import { sound } from '../audio'
import { H } from '../world/lot'
import { at } from '../world/strip'
import type { Pose, World } from '../world/world'
import type { Game } from './game'
import { evening, gateOpens, lastLamp } from './lift'

/** Out over the water, looking back at the town. */
export function across(w: World, s: number, back: number, up: number, look: number, fov = 35): Pose {
  const k = w.island.strip.side, e = at(s, k * back, up), t = at(s, 0, look)
  return { eye: new Vector3(e.x, e.y, e.z), look: new Vector3(t.x, t.y, t.z), fov }
}
/** The whole quay, with the sign over its roofs in the middle: the first picture of the game. */
export const quay = (w: World): Pose => across(w, w.title?.s ?? w.lot(2).s, 82, 14.5, 16.5, 40)
/** and where the moon stands in it, in degrees from its middle: beside the letters, never behind them */
export const ASIDE = -26
const spot = (s: number, r: number, y: number): Vector3 => { const p = at(s, r, y); return new Vector3(p.x, p.y, p.z) }

export async function coldOpen(g: Game): Promise<void> {
  const w = g.world, n = w.island.lots.length, body = w.body
  g.scene = true; evening(g)
  for (let i = 0; i < n; i++) w.light(i, 5, false)
  sound.music('street', { island: w.island.id, lit: 1, voices: 40 })

  // Already running when the picture comes up; the first key takes over. She stops where there's room, in front of the boat that somebody is building.
  // Two of us run one behind the other and stop side by side there, two steps apart: nobody stands in front of either, and no lantern hangs before a face
  const stop = w.lot(Math.max(0, w.island.lots.findIndex(l => l.id === 'pier-3'))).s - 2.2 + (g.together.second ? 2.4 : 0)
  g.push = { right: true }
  await Promise.race([g.until(() => g.input.moved || body.x > stop - 0.3), g.wait(8)])
  g.push = g.input.moved ? null : {}
  if (!g.input.moved) g.hints.show('run', () => { const p = w.kid.group.position; return [p.x, p.y, p.z] }, ['←', '→', 'space'], '', true)
  await g.until(() => g.input.moved); g.push = null
  g.hints.hide('run'); g.together.burns = false // what was lit before our own first step belongs to somebody else's evening

  const end = w.island.lots.findIndex(l => l.id === 'pier-5'), tower = w.island.lots.findIndex(l => l.kind === 'house')
  await g.until(() => !!w.places[end]?.lift)
  await lastLamp(g, end)
  await moths(g, end)

  // dark. Wind, and one lamp
  await g.until(() => !!body.on)
  g.input.let(); g.push = {}
  sound.play('land', { ground: 'plank', force: 1 })
  // on the other side of the dark somebody else has a lamp too
  await g.wait(0.35)
  g.guide.start(tower, { say: 'You there, with the lamp. Over here. Over.', again: 'This way. Come to my light. Over.', key: true })
  await g.wait(0.25)
  g.push = null; g.scene = false
}

/** The first word anybody writes is the first thing that holds. From up there, or after a while, the name of the game. */
export async function firstName(g: Game): Promise<void> {
  const w = g.world, body = w.body, tower = w.island.lots.findIndex(l => l.kind === 'house'), id = w.island.lots[tower]!.id, l = w.lot(tower)
  await g.until(() => !g.busy && !g.scene && g.book.level(id) > 0 && !!body.on && !body.on.stone && Math.abs(body.x - l.s) < 6 && body.y > l.y + H - 0.4)
  g.scene = true; g.hints.clear(); g.guide.talk.hide() // (the key of the light up here has just come up, and it would do nothing until the picture is back)
  await name(g)
  g.scene = false
}

/** They come over the roofs for the words, and take the light with them. */
async function moths(g: Game, end: number): Promise<void> {
  const w = g.world, l = w.lot(end), lift = w.places[end]!.lift!, s = l.s
  sound.play('wing', { far: 0.9 })
  lift.order = 'stay'
  g.push = {}
  // the whole harbour, for the last time
  const wide = across(w, s + 3, 80, 27, 14, 46) // so far to the left that the whole name of the game goes dark with the town
  w.go({ k: 'pose', pose: wide }, 3)
  void g.glide(2.6, u => (w.moon.size = 1 + 0.55 * u * u * (3 - 2 * u)))
  g.hints.clear()
  await g.wait(1.9)
  // out of the moon, one arm to each end of the town, and back along the roofs to the lift
  for (const [k, way] of [[0, 1], [1, -1]] as const) w.swarms[k]!.fly([w.moonFrom(wide, 330), w.moonFrom(wide, 170), spot(s + 26 * way, 30, 38), spot(s + 92 * way, 6, 22), spot(s + 58 * way, -3, 15), spot(s + 24 * way, -5, 13), spot(s + 2 * way, -9, 14), spot(s - 26 * way, -44, 22), spot(s - 50 * way, -96, 34)], 8.2, wide)
  sound.play('wing', { far: 0.4 }); sound.play('roar', { far: 0.7 })
  await g.wait(3.4) // one, then ten, then all of them, and only then the first lights
  // from the far end towards the lift, the light and the letters go
  const order = w.island.lots.map((_, i) => i).filter(i => i !== end).sort((a, b) => Math.abs(w.lot(b).s - s) - Math.abs(w.lot(a).s - s))
  const slow = order.filter(i => Math.abs(i - end) > 9), close = order.filter(i => Math.abs(i - end) <= 9)
  // and the letters over the roofs go out with the houses under them
  const sign = w.title, burn = new Set(sign ? [0, 1, 2, 3, 4] : []), gone = (d: number): void => { for (const k of burn) if (Math.abs(sign!.at[k]! - s) > d - 7) { burn.delete(k); void g.glide(0.5, u => sign!.light(k, (1 - u) ** 2)) } }
  for (const i of slow) w.snuff(i, 0.5)
  for (const [k, i] of close.entries()) {
    w.alarm(i, 2.2)
    await g.wait(Math.max(0.09, 0.36 - k * 0.016))
    w.snuff(i, 0.55); gone(Math.abs(w.lot(i).s - s)); sound.play('ember', { n: k % 7, gain: 0.8, pan: i > end ? 0.4 : -0.4 })
    sound.music('street', { lit: 1 - (k + 1) / close.length, voices: Math.max(0, Math.round(40 * (1 - (k + 1.5) / close.length))) })
  }
  w.alarm(end, 3)
  await g.wait(1.15)
  // and then the last one, the one that holds you up
  w.snuff(end, 0.32); gone(0); sign?.lantern(false); sound.play('fade'); await g.wait(0.16); g.last.douse()
  await g.until(() => w.level(end) === 0); g.last.held = false; lift.order = null
  // it was light that held the lift: it slips, the picture comes to her, and then it falls with her on it (world.ts, Lift)
  sound.play('creak'); w.go({ k: 'walk' }, 1.15); void g.glide(0.9, u => (w.moon.size = 1.55 - 0.55 * u * u * (3 - 2 * u)))
  await g.until(() => lift.brace > 0.8 || lift.high < 0.01); void gateOpens(g)
  await g.until(() => !lift.falls)
  g.push = null
}

/** UNLIT, over the roofs: all five letters come back, as in the first picture. Then the first two go out. */
export async function name(g: Game): Promise<void> {
  const w = g.world, sign = w.title; if (!sign) return
  g.push = {}; g.input.let()
  // the same picture as the first one of the game, and the moon stands beside the letters there too
  const moon = w.moon.az, aside = (to: number, long: number): void => { const from = w.moon.az; void g.glide(long, u => (w.moon.az = from + (to - from) * u * u * (3 - 2 * u))) }
  w.go({ k: 'pose', pose: quay(w) }, 2.2); aside(ASIDE, 2)
  await g.wait(1.7); sign.lantern(true)
  for (let i = 0; i < 5; i++) { void g.glide(0.6, u => sign.light(i, u)); sound.play('letter', { n: i }); await g.wait(0.2) }
  await g.wait(1.7)
  for (const [i, gap] of [[0, 0.1], [1, 0.16]] as const) {
    for (const on of [0, 0.7, 0, 1, 0]) { sign.light(i, on); await g.wait(gap * (on ? 0.8 : 0.5)) }
    sound.play('fade', { gain: 0.6 })
  }
  await g.wait(2.1)
  w.go({ k: 'walk' }, 1.7); aside(moon, 1.5)
  await g.wait(1.1)
  g.push = null
}
