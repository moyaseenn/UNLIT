/** Where the other one of us stands when both want to write at the same board (src/game/spare.ts). */
import { describe, expect, it } from 'vitest'
import { spare, type Taken } from '../src/game/spare'
import type { Ledge } from '../src/move/body'
import { HIGH, LOW, PERCH, ROOF, spanOf, type Climb } from '../src/world/lot'
import { spots } from '../src/world/shot'

const street: Ledge = { id: 'street', x0: -20, x1: 20, y: 0, lit: true, stone: true }
/** everything of a house that is a floor when all its lights burn */
const floors = (flip: number): Ledge[] => [street, ...[LOW, HIGH, ROOF, PERCH].map((s, n) => { const q = spanOf(s, flip); return { id: `t${n}`, x0: q.x0, x1: q.x1, y: q.y, lit: true } })]
const holds = (all: Ledge[], x: number, y: number): boolean => all.some(l => Math.abs(l.y - y) < 0.01 && x > l.x0 && x < l.x1)

describe('a place for the second one', () => {
  for (const flip of [1, -1]) for (const climb of [0, 1, 2, 3] as Climb[]) it(`is there on floor ${climb} of a house that's turned ${flip > 0 ? 'to the right' : 'to the left'}, wherever they come from`, () => {
    const { owner: [o, y], you: [me] } = spots(climb, flip), all = floors(flip), l = all.find(l => holds([l], me, y))!, talk: Taken = { from: Math.min(o, me) - 0.85, to: Math.max(o, me) + 0.85, who: [o, me] }
    for (const now of [Math.max(l.x0, -9), me, Math.min(l.x1, 9)]) for (const face of [1, -1]) {
      const s = spare(me, y, now, face, all, [talk])!
      expect(s, `from ${now}`).not.toBeNull(); expect(holds(all, s.x, y), `${s.x} holds`).toBe(true)
      for (const w of [o, me]) { expect(Math.abs(s.x - w)).toBeGreaterThan(0.84); const lamp = s.x + (s.turn ? -face : face); expect(Math.abs(lamp - w), `the lantern at ${lamp}`).toBeGreaterThan(0.44) }
    }
  })
  it('is right where they are when nobody else is there', () => { expect(spare(2.9, 3.6, 2.9, 1, floors(1), [])).toEqual({ x: 2.9, turn: false }) })
  it('is on their own side as long as there is room, and never past somebody who only stands there', () => {
    const me: Taken = { from: -0.8, to: 0.8, who: [0] }
    expect(spare(0.3, 0, -3, 1, floors(1), [me])!.x).toBeLessThan(0); expect(spare(-0.3, 0, 3, 1, floors(1), [me])!.x).toBeGreaterThan(0)
    const end: Taken = { from: 3.4, to: 5.8, who: [4.2] }; expect(spare(4.9, 3.6, 4.9, 1, floors(1), [end], false)).toBeNull(); expect(spare(4.9, 3.6, 4.9, 1, floors(1), [end])!.x).toBeLessThan(3.5)
  })
})
