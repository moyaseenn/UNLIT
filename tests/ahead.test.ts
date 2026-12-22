/** The way up that whoever lives in a house shows us, and the keys we get for it (src/game/ahead.ts). */
import { describe, expect, it } from 'vitest'
import { away, way, type Ride } from '../src/game/ahead'
import type { Ledge } from '../src/move/body'

const street: Ledge = { id: 'street', x0: -20, x1: 20, y: 0, lit: true, stone: true }
const roof: Ledge = { id: 't1', x0: -9, x1: -2, y: 3.6, lit: true }
const lift = (y: number): Ledge => ({ id: 'a1.0', x0: -1.2, x1: 1.2, y, lit: true })

describe('the way over a hoist', () => {
  for (const y of [0.9, 2.2, 3.6]) it(`starts at the bottom, wherever it hangs right now (${y} m up)`, () => {
    const ledge = lift(y), ride: Ride = { ledge, y0: 0.9, y1: 3.6 }, hops = way([street, roof, ledge], { x: 6, y: 0 }, { x: -4, y: 3.6 }, [ride])!
    expect(hops.map(h => h.b.id)).toEqual(['a1.0', 't1'])
    expect(hops[0]!.to.y).toBeCloseTo(0.9); expect(hops[1]!.from.y).toBeCloseTo(3.6); expect(away(hops[0])).toBe(y > 1)
  })
  it('has nothing to wait for once you stand on it', () => {
    const ledge = lift(2), hops = way([street, roof, ledge], { x: 0, y: 2 }, { x: -4, y: 3.6 }, [{ ledge, y0: 0.9, y1: 3.6 }])!
    expect(hops).toHaveLength(1); expect(hops[0]!.on).toBe(ledge); expect(away(hops[0])).toBe(false)
  })
})
