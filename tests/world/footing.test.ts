import { describe, expect, it } from 'vitest'
import type { Platform } from '../../src/world/kit'
import { footing } from '../../src/world/footing'
import { Strip, useStrip } from '../../src/world/strip'

/** A street with one long stretch, and boxes standing on it: along from s0 to s1, up to y, and so deep in the picture */
const strip = new Strip({ side: -1, from: 100, to: 140, y: 3, turn: 0, pieces: [{ len: 60, gap: 0, step: 0 }] })
function boxes(list: [s0: number, s1: number, y: number, r0: number, r1: number][]): { p: number[]; at: number[] } {
  useStrip(strip); const p: number[] = [], at: number[] = []
  for (const [s0, s1, y, r0, r1] of list) {
    const n = p.length / 3; for (const [s, r] of [[s0, r0], [s1, r0], [s1, r1], [s0, r1]] as const) { const f = strip.frame(s); p.push(f.x + f.tz * r, y, f.z - f.tx * r) }
    at.push(n, n + 1, n + 2, n, n + 2, n + 3)
    // its front, straight down: nobody stands on that
    const m = p.length / 3; for (const [s, h] of [[s0, y - 1], [s1, y - 1], [s1, y], [s0, y]] as const) { const f = strip.frame(s); p.push(f.x + f.tz * r0, h, f.z - f.tx * r0) }
    at.push(m, m + 1, m + 2, m, m + 2, m + 3)
  }
  return { p, at }
}
const says = (s0: number, s1: number, y: number, kind: Platform['kind'] = 'roof'): Platform => ({ s0, s1, y, r: 1.6, kind })
const look = (list: Parameters<typeof boxes>[0], q: Platform): Platform | undefined => { const { p, at } = boxes(list); return footing(strip, p, at, [q])[0] }

describe('whatever holds her is drawn under her boots', () => {
  it('stays where she always walks when the thing is there', () => { const q = look([[10, 14, 8, 1.2, 2.5]], says(10, 14, 8))!; expect(q.r).toBe(1.6); expect(q.s0).toBeCloseTo(10, 1); expect(q.s1).toBeCloseTo(14, 1) })
  it('goes back to a ledge that lies deeper, so far that all of her boots are on it', () => expect(look([[10, 14, 8, 1.9, 2.5]], says(10, 14, 8))!.r).toBeCloseTo(2, 1))
  it('puts the second player where a thin one carries as well', () => { const q = look([[10, 14, 8, 1.5, 1.75]], says(10, 14, 8))!; expect(q.r).toBe(1.6); expect(Math.abs(q.beside ?? 0.3)).toBeLessThan(0.15) })
  it('takes the height that is drawn', () => expect(look([[10, 14, 8.12, 1.2, 2.5]], says(10, 14, 8))!.y).toBeCloseTo(8.12, 3))
  it('ends where the drawing ends', () => { const q = look([[11, 13.2, 8, 1.2, 2.5]], says(10, 14, 8))!; expect(q.s0).toBeGreaterThan(10.8); expect(q.s1).toBeLessThan(13.4) })
  it('finds the ledge of a floor that hangs out over the street, and of a tower that stands back', () => { expect(look([[10, 14, 8, 0.7, 0.95]], says(10, 14, 8))!.r).toBeCloseTo(0.9, 1); expect(look([[10, 14, 8, 2.5, 2.9]], says(10, 14, 8))!.r).toBeCloseTo(2.6, 1) })
  it('does not hold when nothing is drawn within her reach', () => { expect(look([[10, 14, 8, 3.2, 3.9]], says(10, 14, 8))).toBeUndefined(); expect(look([[10, 14, 7, 1.2, 2.5]], says(10, 14, 8))).toBeUndefined() })
  it('leaves cloth alone, it throws her up again', () => expect(look([], says(10, 14, 8, 'awning'))).toEqual(says(10, 14, 8, 'awning')))
})
