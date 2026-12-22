import { describe, expect, it } from 'vitest'
import { APART, LEAST, seek, type Seat, type Wall } from '../src/world/life/moth/seats'

/** a flat piece of wall from x0 to x1 and y0 to y1, so far out */
const sheet = (x0: number, x1: number, y0: number, y1: number, z: number) => ({ p: [x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], i: [0, 1, 2, 0, 2, 3] })
const wall = (o: Partial<Wall>): Wall => ({ solid: [sheet(-3, 3, 0, 4, 0)], at: { x: 0, y: 0, z: 0 }, right: { x: 1, y: 0, z: 0 }, out: { x: 0, y: 0, z: 1 }, x0: -2, x1: 0.5, y0: 1.6, y1: 2.9, z0: -1, z1: 1, best: 0, free: () => true, ...o })
const all = (w: Wall, many = 3): Seat[] => { const g = seek(w, many, n => (Math.sin(n * 12.9898) * 43758.5453) % 1 - Math.floor((Math.sin(n * 12.9898) * 43758.5453) % 1)); for (;;) { const r = g.next(); if (r.done) return r.value } }
const apart = (s: Seat[]): number => Math.min(...s.flatMap((a, i) => s.slice(i + 1).map(b => Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y))))

describe('where the small moths sit', () => {
  it('three of them on a wall, each on a spot of its own', () => {
    const s = all(wall({})); expect(s).toHaveLength(3); expect(apart(s)).toBeGreaterThan(APART - 0.001)
    for (const q of s) { expect(q.p.x).toBeGreaterThan(-2); expect(q.p.x).toBeLessThan(0.5); expect(q.p.y).toBeGreaterThan(1.6); expect(q.p.z).toBeCloseTo(0) }
  })
  it('on what is nearest to us, so on the beam and not in it', () => {
    const s = all(wall({ solid: [sheet(-3, 3, 0, 4, 0), sheet(-1.4, -0.8, 0, 4, 0.3)], x0: -1.5, x1: -0.7 }), 1); expect(s[0]!.p.z).toBeCloseTo(0.3); expect(s[0]!.p.x).toBeGreaterThan(-1.35); expect(s[0]!.p.x).toBeLessThan(-0.85)
  })
  it('nobody sits in the air, on an edge or on a word', () => {
    expect(all(wall({ solid: [] }))).toHaveLength(0)
    expect(all(wall({ solid: [sheet(-3, 3, 0, 1.7, 0)] }))).toHaveLength(0)
    for (const q of all(wall({ free: x => x < -1 }))) expect(q.p.x).toBeLessThan(-1)
  })
  it('over what somebody says, as long as there is room', () => {
    for (const q of all(wall({ y0: 1.5, y1: 3.4, best: 2.2 }))) expect(q.p.y).toBeGreaterThan(2.2)
    expect(all(wall({ y0: 1.5, y1: 3.4, best: 2.2, solid: [sheet(-3, 3, 0, 2.1, 0)] })).length).toBe(3)
  })
  it('a slanted roof is no wall', () => { expect(all(wall({ solid: [{ p: [-3, 1, 0, 3, 1, 0, 3, 4, -3, -3, 4, -3], i: [0, 1, 2, 0, 2, 3] }] }))).toHaveLength(0) })
  it('fewer of them where the wall is small, but never close together', () => {
    const s = all(wall({ x0: -0.6, x1: 0, y0: 1.8, y1: 2.6 })); expect(s.length).toBeGreaterThan(0); if (s.length > 1) expect(apart(s)).toBeGreaterThan(LEAST - 0.001)
  })
  it('a street that turns: the same seats, turned with it', () => {
    const t = 0.7, c = Math.cos(t), n = Math.sin(t), P = sheet(-3, 3, 0, 4, 0.2).p, p: number[] = []; for (let i = 0; i < 12; i += 3) p.push(10 + P[i]! * c + P[i + 2]! * n, P[i + 1]!, 5 - P[i]! * n + P[i + 2]! * c)
    const s = all(wall({ solid: [{ p, i: [0, 1, 2, 0, 2, 3] }], at: { x: 10, y: 0, z: 5 }, right: { x: c, y: 0, z: -n }, out: { x: n, y: 0, z: c } })); expect(s).toHaveLength(3)
    for (const q of s) expect((q.p.x - 10) * n + (q.p.z - 5) * c).toBeCloseTo(0.2)
  })
})
