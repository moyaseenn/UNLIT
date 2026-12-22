/** Two people in one picture, however far apart (src/world/both.ts), looked at the way the street's camera looks. */
import { describe, expect, it } from 'vitest'
import { both, Soft } from '../src/world/both'

const DIST = 21, AIM = 4.5, SEE = Math.tan((17.5 * Math.PI) / 180)
/** where somebody is in the picture, from -1 to 1 across and from -1 to 1 up. x: metres from her. y: metres above the street */
function see(x: number, y: number, far: number, high: number, feet: number, aspect: number): { x: number; y: number } {
  const lift = Math.max(0, feet - 0.6) * 0.96, slim = Math.max(1, 1.45 / Math.max(0.6, aspect)), q = both(far, high, feet, lift, DIST * slim, AIM, aspect), d = DIST * slim + q.back
  return { x: (x - q.side) / (SEE * aspect * d), y: (y - (AIM + lift + q.up)) / (SEE * d) }
}
const SCREENS = [['1366x768', 1366 / 768], ['1093x520', 1093 / 520], ['1024x768', 4 / 3], ['half a window', 0.8]] as const

describe('both of them in one picture', () => {
  for (const [name, aspect] of SCREENS) {
    // from the roof to the next house: from 6 metres away to 30, on the far side of a gate. Down is about the ten metres she stands above the street
    for (const far of [6.4, 12.1, 16.7, 24, 28.6, -17]) it(`${name}: she on the roof with her key, the next one ${far} m away in the street with a lamp`, () => {
      const her = see(0, 10.8, far, -10.4, 10.8, aspect), key = see(0, 10.8 + 3, far, -10.4, 10.8, aspect), them = see(far, 0.4, far, -10.4, 10.8, aspect), feet = see(far, -0.2, far, -10.4, 10.8, aspect)
      if (aspect > 1.2) for (const p of [her, key, them, feet]) { expect(Math.abs(p.x)).toBeLessThan(0.97); expect(Math.abs(p.y)).toBeLessThan(1) } else expect(Math.abs(her.x)).toBeLessThan(0.97)
    })
    it(`${name}: both in the street, and it stays at the bottom of the picture`, () => {
      for (const far of [8, 15, 24]) { const her = see(0, 0, far, 0, 0, aspect), them = see(far, 0, far, 0, 0, aspect); expect(Math.abs(her.x)).toBeLessThan(0.97); if (aspect > 1.2) expect(Math.abs(them.x)).toBeLessThan(0.97); expect(her.y).toBeLessThan(aspect > 1.2 ? -0.4 : -0.3); expect(her.y).toBeGreaterThan(-0.85) }
    })
  }
  it('sets off softly, arrives softly and never swings past', () => {
    const s = new Soft(3.4); let last = 0, fast = 0, before = 0
    for (let i = 0; i < 240; i++) { s.to(12, 1 / 60); const v = (s.v - last) * 60; fast = Math.max(fast, Math.abs(v - before)); before = v; last = s.v; expect(s.v).toBeLessThan(12.001) }
    expect(s.v).toBeGreaterThan(11.9); expect(fast).toBeLessThan(2.4) // no picture is more than that much faster than the one before it, in metres a second
  })
})
