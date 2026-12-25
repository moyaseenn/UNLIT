import { expect, it } from 'vitest'
import { Below, under } from '../src/game/below'
import { Body, type Ledge } from '../src/move/body'
import { Glide } from '../src/net/glide'

/** Whoever climbs letters that are dark on this side stands on what's really there, and never in the air (Mo, 31: "Fix it"). */
const letters = (y: number, lit: boolean): Ledge => ({ id: `l${y}`, x0: 0, x1: 4, y, lit }) as Ledge
const DT = 1 / 60
/** up from one floor to the next in 0.67 s, over the top of it, and then they stand there */
const jump = (from: number, to: number, stand = 1): [number, number][] => [...Array.from({ length: 40 }, (_, i): [number, number] => { const u = (i + 1) / 40; return [from + (to - from) * u + 4 * 1.1 * u * (1 - u), i === 39 ? 0 : 1] }), ...Array.from({ length: Math.round(stand / DT) }, (): [number, number] => [to, 0])]
const plays = (ledges: Ledge[], path: [number, number][], b = new Below()): [number, number][] => path.map(([y, by], i) => b.step(DT, y, by, h => under(ledges, 2, h, 0), i === 0))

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
  const lit = [letters(3.6, true)], up: number[] = []; for (let i = 0; i < 30; i++) up.push(b.step(DT, 3.6, 0, h => under(lit, 2, h, 0), false)[0])
  expect(up.at(-1)).toBe(3.6); expect(up.every((y, i) => !i || y >= up[i - 1]!)).toBe(true)
})
it('somebody who has only just come is there at once', () => { expect(plays([letters(3.6, false)], [[3.6, 0]])[0]).toEqual([0, 0]) })

/** The real body jumps over there, and here only what the other laptop tells ten times a second is known. Gives how long nothing here carried them, how long that was higher up than any jump gets, and in how many pictures they're drawn somewhere else than over there */
const real = (there: Ledge[], here: Ledge[], hold: number, gap: number, late: number, seconds = 8) => {
  const street = { id: 's', x0: -99, x1: 99, y: 0, lit: true, stone: true } as Ledge, ground = { ledges: () => [street, ...there], ropes: () => [], lines: () => [], min: -99, max: 99 } as unknown as Parameters<Body['move']>[2]
  const body = new Body(), glide = new Glide(), below = new Below(); body.x = 2
  let sent = late, last = '', fresh = true, was = false, air = 0, longest = 0, high = 0, ghost = 0, differ = 0, sunk = 0
  for (let i = 1; i <= seconds * 60; i++) {
    const t = i * DT, jump = t > 0.5 && (t - 0.5) % (hold + gap) < hold; body.move(DT, { left: false, right: false, up: false, down: false, jump, anew: jump && !was } as Parameters<Body['move']>[1], ground); was = jump; sent += DT
    const told = [Math.round(body.x * 100) / 100, Math.round(body.drawn().y * 100) / 100, 1, body.on ? 0 : 1], how = String(told); if (sent > 0.09 && (how !== last || sent > 1)) { glide.add(t * 1000, told); sent = 0; last = how }
    const at = glide.at(t * 1000); if (!at) continue
    const carries = (h: number) => under(here, 2, h, 0), [y] = below.step(DT, at[1]!, at[3]!, carries, fresh), off = y - carries(y); fresh = false
    if (Math.abs(y - at[1]!) > 1e-9) differ++
    air = off > 0.05 ? air + DT : 0; longest = Math.max(longest, air); high = off > 3 ? high + DT : 0; ghost = Math.max(ghost, high); sunk = Math.min(sunk, y)
  }
  return { longest, ghost, differ, sunk }
}
const stairs = (lit: boolean) => [1.2, 2.4, 3.6, 4.8, 6, 7.2].map(y => letters(y, lit)), cloth = (lit: boolean): Ledge[] => [{ ...letters(2.4, lit), bounce: 4 } as Ledge]
const RHYTHMS = [0.08, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4].flatMap(hold => [0.05, 0.1, 0.15, 0.25, 0.5].flatMap(gap => [0, 0.03, 0.06].map(late => [hold, gap, late] as const)))
it('however fast they jump, on dark letters or on a dark awning, nobody stays up in the air', () => {
  for (const [hold, gap, late] of RHYTHMS) for (const [name, there, here] of [['letters', stairs(true), stairs(false)], ['awning', cloth(true), cloth(false)]] as const) {
    const r = real(there, here, hold, gap, late), how = `${name}, key ${hold} down and ${gap} up`
    expect(r.ghost, how).toBeLessThan(0.7); expect(r.longest, how).toBeLessThan(2.2); expect(r.sunk, how).toBeGreaterThan(-0.05)
  }
})
it('and where the same letters or the same awning are alight here, not one picture is different', () => {
  for (const [hold, gap, late] of RHYTHMS) { expect(real(stairs(true), stairs(true), hold, gap, late).differ).toBe(0); expect(real(cloth(true), cloth(true), hold, gap, late).differ).toBe(0) }
})
