import { expect, it } from 'vitest'
import { Below, under } from '../src/game/below'
import type { Ledge } from '../src/move/body'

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
