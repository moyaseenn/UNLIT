// The captain's table (src/world/chart*.ts): what nobody would notice before a player does.
import { describe, expect, it } from 'vitest'
import { road } from '../src/content/path'
import type { IslandId } from '../src/content/town'
import { PAINT_FRAG, PAINT_VERT } from '../src/render/paint/shaders'
import { course, NAMES, water } from '../src/world/chart'
import { dock, NUMBER, PLACES, SHOWN } from '../src/world/chart-isles'
import { FRAG_SWAPS, VERT_SWAPS } from '../src/world/chart-light'
import { ISLANDS } from '../src/world/islands'

describe('the captain\'s table', () => {
  it('finds every line of the town\'s light that it exchanges for the light of the cabin', () => {
    for (const [line] of VERT_SWAPS) expect(PAINT_VERT, line).toContain(line)
    for (const [line] of FRAG_SWAPS) expect(PAINT_FRAG, line).toContain(line)
  })
  it('has every island, and a little house with a light of its own for every lesson', () => {
    expect(Object.keys(PLACES).sort()).toEqual([...ISLANDS].sort()); expect(NAMES.map(n => n[0])).toEqual([...ISLANDS])
    const all = road.flatMap(r => r.lessons); expect(all.every(l => NUMBER.has(l))).toBe(true)
    expect(new Set(NUMBER.values()).size).toBe(NUMBER.size); expect(Math.max(...NUMBER.values())).toBeLessThan(SHOWN); expect(Math.min(...NUMBER.values())).toBeGreaterThan(0)
  })
  it('sails from every island to every other one and never through anything', () => {
    const half = 0.19 // half as wide as the boat
    for (const a of ISLANDS as readonly IslandId[]) for (const b of ISLANDS as readonly IslandId[]) if (a !== b) {
      const way = course({ dock: dock(a) }, { dock: dock(b) }), [x, , z] = dock(b), end = way.at(-1)!
      expect(Math.min(...way.map(p => water(p.x, p.z))), `${a} to ${b}`).toBeGreaterThan(half)
      expect(Math.max(...way.slice(1).map((p, i) => p.distanceTo(way[i]!))), `${a} to ${b}`).toBeLessThan(0.45)
      expect(Math.hypot(end.x - x, end.z - z)).toBeLessThan(1e-6)
    }
  })
})
