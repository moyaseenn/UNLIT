import { expect, it } from 'vitest'
import { Below, under } from '../src/game/below'
import { Body, type Ledge } from '../src/move/body'
import { Glide, Telling } from '../src/net/glide'

/** Whoever climbs letters that are dark on this side stands on what's really there, and never in the air (Mo, 31: "Fix it"). */
const letters = (y: number, lit: boolean): Ledge => ({ id: `l${y}`, x0: 0, x1: 4, y, lit }) as Ledge
const DT = 1 / 60
/** up from one floor to the next in 0.67 s, over the top of it, and then they stand there */
const jump = (from: number, to: number, stand = 1): [number, number][] => [...Array.from({ length: 40 }, (_, i): [number, number] => { const u = (i + 1) / 40; return [from + (to - from) * u + 4 * 1.1 * u * (1 - u), i === 39 ? 0 : 1] }), ...Array.from({ length: Math.round(stand / DT) }, (): [number, number] => [to, 0])]
const plays = (ledges: Ledge[], path: [number, number][], b = new Below()): [number, number][] => path.map(([y, by], i) => b.step(DT, 2, y, by, null, (x, h) => under(ledges, x, h, 0), i === 0))

it('changes nothing as long as the same letters are alight here', () => {
  const path = [[0, 0] as [number, number], ...jump(0, 1.8), ...jump(1.8, 3.6), ...jump(3.6, 0)]
  expect(plays([letters(1.8, true), letters(3.6, true)], path)).toEqual(path)
})
it('and not even when it is only told ten times a second, so that they still stand and are up already', () => {
  const path = [[0, 0] as [number, number], ...jump(0, 1.8, 0.4), ...jump(1.8, 3.6, 0.4), ...jump(3.6, 0, 0.4)]
  for (const every of [6, 9]) for (let from = 0; from < every; from++) {
    const told = path.map((_, i): [number, number] => { const a = Math.floor((i - from) / every) * every + from, p = path[Math.max(0, a)]!, q = path[Math.min(path.length - 1, a + every)]!, u = Math.max(0, (i - a) / every); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u] })
    expect(plays([letters(1.8, true), letters(3.6, true)], told)).toEqual(told)
  }
})
it('nobody stands in the air: on dark letters they come down and hop on the street', () => {
  const here = plays([letters(1.8, false), letters(3.6, false)], [[0, 0], ...jump(0, 1.8), ...jump(1.8, 3.6), ...jump(3.6, 0)])
  let air = 0, longest = 0, stands = 0, most = 0
  for (const [y, by] of here) { expect(y).toBeGreaterThanOrEqual(-1e-9); air = y > 0.03 ? air + DT : 0; longest = Math.max(longest, air); stands = by === 0 && y > 0.03 ? stands + DT : 0; most = Math.max(most, stands) }
  expect(longest).toBeLessThan(1.3); expect(most).toBeLessThan(0.2); expect(Math.max(...here.map(([y]) => y))).toBeGreaterThan(1.5); expect(here.at(-1)).toEqual([0, 0])
})
it('the floor that is alight here holds them, and only the one over it does not', () => {
  const here = plays([letters(1.8, true), letters(3.6, false)], [[0, 0], ...jump(0, 1.8), ...jump(1.8, 3.6)])
  expect(here.at(-1)![0]).toBeCloseTo(1.8); expect(here.at(-1)![1]).toBe(0)
})
it('back on something that is here they are as high as over there, within half a second', () => {
  const b = new Below(), dark = [letters(3.6, false)]; plays(dark, [[3.6, 0], [3.6, 0]], b); expect(b.drop).toBeCloseTo(3.6)
  const lit = [letters(3.6, true)], up: number[] = []; for (let i = 0; i < 30; i++) up.push(b.step(DT, 2, 3.6, 0, null, (x, h) => under(lit, x, h, 0), false)[0])
  expect(up.at(-1)).toBe(3.6); expect(up.every((y, i) => !i || y >= up[i - 1]!)).toBe(true)
})
it('somebody who has only just come is there at once', () => { expect(plays([letters(3.6, false)], [[3.6, 0]])[0]).toEqual([0, 0]) })

/**
 * The real body jumps over there, and here only what the other laptop tells ten times a second is known. late: they walk while they jump, so something changes all the time, and the news comes this much later in the rhythm.
 * lost: so much of the news never gets here. fps: how many pictures a second. Gives for how long in one go they were higher up than any jump gets, how deep they sank, in how many pictures they're drawn somewhere else than over there, how far apart in the last one,
 * how far they were drawn under every place they've really been at in the last moment, and by how much they jerked up in one picture, more than they jumped over there and more than somebody gets who is on the way back up
 */
const real = (there: Ledge[], here: Ledge[], hold: number, gap: number, late: number, { lost = 0, fps = 60, before = false, seconds = 8 } = {}) => {
  const street = { id: 's', x0: -99, x1: 99, y: 0, lit: true, stone: true } as Ledge, ground = { ledges: () => [street, ...there], ropes: () => [], lines: () => [], min: -99, max: 99 } as unknown as Parameters<Body['move']>[2]
  const body = new Body(), glide = new Glide(), feet = new Glide(), below = new Below(), telling = new Telling(), lately: number[] = [], dt = 1 / fps; body.x = 2; telling.due(late, '')
  let fresh = true, was = false, off3 = 0, ghost = 0, differ = 0, sunk = 0, apart = 0, through = 0, news = 0, sent = 0, last = '', drawn = 0, was1 = 0, jerk = 0
  for (let i = 1; i <= seconds * fps; i++) {
    const t = i * dt, now = t * 1000, jump = t > 0.5 && (t - 0.5) % (hold + gap) < hold; body.move(dt, { left: false, right: false, up: false, down: false, jump, anew: jump && !was } as Parameters<Body['move']>[1], ground); was = jump; sent += dt
    const told = [body.x, body.drawn().y, 1, body.on ? 0 : 1].map(v => Math.round(v * 100) / 100), how = late ? `${told} ${i}` : String(told)
    // (before: how it was told until December 24, 9 PM)
    if (before ? sent > 0.09 && (how !== last || sent > 1) : telling.due(dt, how)) { sent = 0; last = how; if ((++news * 7919) % 100 >= lost * 100) { glide.add(now, told); if (!before) feet.add(now, body.foot.on ? [body.foot.x, body.foot.y, 1] : [0, 0, 0]) } }
    const at = glide.at(now); lately.push(body.drawn().y); if (lately.length > 0.42 * fps) lately.shift(); if (!at) continue
    through = Math.max(through, Math.min(...lately) - at[1]!)
    const [y] = below.step(dt, at[0]!, at[1]!, at[3]!, feet.told(now), (x, h) => under(here, x, h, 0), fresh), off = y - under(here, 2, y, 0); if (!fresh) jerk = Math.max(jerk, y - drawn - 9 * dt - Math.max(0, at[1]! - was1)); fresh = false; drawn = y; was1 = at[1]!
    apart = Math.abs(y - at[1]!); if (apart > 1e-9) differ++
    off3 = off > 3 ? off3 + dt : 0; ghost = Math.max(ghost, off3); sunk = Math.min(sunk, y)
  }
  return { ghost, differ, sunk, apart, through, jerk }
}
const stairs = (lit: boolean) => [1.2, 2.4, 3.6, 4.8, 6, 7.2].map(y => letters(y, lit)), shelves = (lit: boolean) => [2.4, 4.8].map(y => letters(y, lit)), cloth = (lit: boolean): Ledge[] => [{ ...letters(1.6, lit), bounce: 5.2 } as Ledge]
const RHYTHMS = [0.08, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4].flatMap(hold => [0.05, 0.1, 0.15, 0.25, 0.5].flatMap(gap => [0, 0.03, 0.06].map(late => [hold, gap, late] as const)))
const KINDS = [['letters', stairs], ['shelves', shelves], ['awning', cloth]] as const, HARD: { lost?: number; fps?: number }[] = [{}, { lost: 0.3 }, { fps: 25 }, { lost: 0.3, fps: 25 }]
it('however fast they jump, on dark letters or on a dark awning, nobody stays up in the air', () => {
  for (const o of HARD) for (const [hold, gap, late] of RHYTHMS) for (const [name, all] of KINDS) {
    const r = real(all(true), all(false), hold, gap, late, o), how = `${name}, key ${hold} down and ${gap} up, ${JSON.stringify(o)}`; expect(r.ghost, how).toBeLessThan(o.lost ? 1 : 0.7); if (!o.lost) expect(r.sunk, how).toBeGreaterThan(-0.05) // (without news they go on for a moment the way they were going)
  }
})
it('and where the same things are alight here, not one picture is different, also when news gets lost on a slow laptop', () => {
  for (const o of HARD) for (const [hold, gap, late] of RHYTHMS) for (const [name, all] of KINDS) expect(real(all(true), all(true), hold, gap, late, o).differ, `${name}, key ${hold} down and ${gap} up, ${JSON.stringify(o)}`).toBe(0)
})
it('who jumps on from dark letters to some that are alight here is soon exactly where they are over there', () => {
  const here = stairs(false).map(l => (l.y > 4 ? { ...l, lit: true } : l)); for (const [hold, gap, late] of RHYTHMS) expect(real(stairs(true), here, hold, gap, late).apart, `key ${hold} down and ${gap} up`).toBe(0)
})
it('whoever lands over there and stands still is not drawn through the floor here', () => {
  for (const [hold, gap, late] of RHYTHMS) for (const [name, all] of KINDS) expect(real(all(true), all(true), hold, gap, late).through, `${name}, key ${hold} down and ${gap} up`).toBeLessThan(0.05)
})
it('what is alight here catches them on the way down and never on the way up, so nobody jerks', () => {
  for (const o of HARD) for (const [hold, gap, late] of RHYTHMS) for (const y of [2, 3.6, 5]) { const r = real(stairs(true), [...stairs(false), letters(y, true)], hold, gap, late, o); expect(r.jerk, `one shelf at ${y}, key ${hold} down and ${gap} up, ${JSON.stringify(o)}`).toBeLessThan(0.05) }
})
