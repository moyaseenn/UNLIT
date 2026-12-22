// The cut through the harbor under the sign of The Crane: what it shows is what the program says, it stops exactly at its number, and there's room for it on every screen.
import { Vector3 } from 'three'
import { describe, expect, test } from 'vitest'
import { places } from '../../src/content/town/all'
import { Hoist, Surface } from '../../src/physics/hoist'
import { needOf } from '../../src/stage/openers'
import { plan } from '../../src/stage/plan'
import { specOf } from '../../src/stage/spec'
import { Harbor, type Worth } from '../../src/world/harbor'
import { FLOOR, LOW, PILE, SHAPE, TOP } from '../../src/world/harborwood'
import type { Face } from '../../src/world/signwood'
import type { World } from '../../src/world/world'

const crane = places.get('65-variables')!, floor = crane.floors[0], cut = floor.ride!.cut!

describe('the harbor under the sign', () => {
  test('every night shows what the right program says', () => {
    const task = floor.task; if (typeof task === 'string') throw new Error('the first floor has its own job')
    expect(cut.length).toBe(task.checks.length)
    task.checks.forEach((c, i) => {
      const { crates, pile, hook } = cut[i]!; expect(c.setup).toBe(`crates = ${crates}`); expect([pile, hook]).toEqual([crates * 2, crates * 2 - 3]); expect(floor.ride!.ends[i]).toEqual({ hook })
      expect(hook).toBe(FLOOR + crates * PILE.high) // the hook hangs right on top of the pile
      expect(hook).toBeLessThanOrEqual(8)
    })
  })
  test('the hook stops exactly at its number, soon, and hardly goes past it', () => {
    const h = new Hoist(8.2, { fast: 12, pull: 30, wheel: TOP + 1.2 })
    for (const { hook } of cut) {
      h.to = hook; let t = 0, past = 0; const from = h.y
      do { h.step(1 / 60, h.y < 0); t += 1 / 60; past = Math.max(past, (h.y - hook) * Math.sign(hook - from)); expect(Math.abs(h.angle)).toBeLessThanOrEqual(0.06) } while (!h.still && t < 5)
      expect(h.y).toBe(hook); expect(t).toBeLessThan(2.4); expect(past).toBeLessThan(0.01)
    }
  })
  test('water swings and comes to rest', () => {
    const s = new Surface(0, 11, 76); s.hit(4, 6, -0.06); let most = 0, t = 0
    while (t < 12 && !(t > 0.2 && s.calm)) { s.step(1 / 60); t += 1 / 60; most = Math.max(most, ...s.high.map(Math.abs)) }
    expect(most).toBeGreaterThan(0.1); expect(most).toBeLessThan(0.8); expect(t).toBeLessThan(8)
  })
  test('one thing happens after the other, nothing jumps, and it ends where the program says', async () => {
    const glyph = { x0: 0, x1: 1, y0: 0, y1: 1, u0: 0, u1: 1, v0: 0, v1: 1, adv: 0.6 }, w = { ink: { glyphs: { get: () => glyph }, follow: (m: unknown) => m, shared: {} }, paint: { solid: null, marks: null } } as unknown as World
    const face: Face = { wide: 680, high: 200, top: 30, rows: 2, row: 60, left: 60, letter: 22, size: 36, over: 180, right: 380, reach: 340, values: true, says: 0, deep: 200, tell: 10, most: 20, view: { x: 20, wide: 266 * SHAPE, high: 266 } }
    const h = new Harbor(w, face), eye = new Vector3(0, 0, 22); await h.drawn; h.group.updateMatrixWorld(true)
    // what somebody sees of it: where the hook, the brass frame and every crate is, in units
    const own = h as unknown as { U: number; hook: { position: Vector3 }; ring: { position: Vector3 }; crates: { visible: boolean; position: Vector3 }[] }
    const look = (): { hook: number; ring: number; crates: number[] } => ({ hook: own.hook.position.y / own.U, ring: own.ring.position.y / own.U, crates: own.crates.map(c => (c.visible ? c.position.y / own.U : NaN)) })
    let last = look()
    /** what moved, in this order */
    const run = async (now: Worth, pace = 1): Promise<{ order: string; t: number }> => {
      let done = false, t = 0; const moved: string[] = []; void h.show(now, pace).then(() => (done = true))
      while (!done && t < 6) {
        h.step(1 / 60, eye); t += 1 / 60; await Promise.resolve(); const l = look()
        const went = { hook: Math.abs(l.hook - last.hook), ring: Math.abs(l.ring - last.ring), crates: Math.max(0, ...l.crates.map((y, i) => (Number.isNaN(y) || Number.isNaN(last.crates[i]!) ? 0 : Math.abs(y - last.crates[i]!)))) }
        l.crates.forEach((y, i) => { const o = last.crates[i]!; if (Number.isNaN(y) !== Number.isNaN(o)) expect(Number.isNaN(y) ? o : y, 'a crate comes and goes behind the sign').toBeGreaterThan(TOP - 0.2) })
        for (const [n, d] of Object.entries(went)) { expect(d, `${n} in one picture`).toBeLessThan(1.1); if (d > 0.05 && moved.at(-1) !== n) moved.push(n) }
        last = l
      }
      expect(done, 'it comes back').toBe(true); return { order: moved.join(' '), t }
    }
    const night = await run({ crates: 5, pile: null, hook: null }); expect(night.order).toBe('crates')
    const pile = await run({ crates: 5, pile: 10, hook: null }); expect(pile.order).toBe('ring'); expect(last.ring).toBeCloseTo(7, 1)
    const hook = await run({ crates: 5, pile: 10, hook: 7 }); expect(hook.order).toBe('hook'); expect(last.hook).toBeCloseTo(7, 1)
    for (const s of [night, pile, hook]) expect(s.t).toBeLessThan(2.5)
    // with + 2 instead of * 2 the hook hangs in the middle of the crates
    await run({ crates: 5, pile: null, hook: null }); expect((await run({ crates: 5, pile: 7, hook: 4 })).order).toBe('ring hook'); expect(last.crates.filter(y => y < 4 && y + PILE.high > 4)).toHaveLength(1)
    // the nights that go by: first the crates, then what the program makes of them
    for (const c of cut.slice(1)) { const a = await run({ crates: c.crates }, 2.2), b = await run({ ...c, together: true }, 2); expect(a.order).toBe('crates'); expect(a.t + b.t).toBeLessThan(2.4); expect(last.crates.filter(y => !Number.isNaN(y))).toHaveLength(c.crates); expect(last.hook).toBeCloseTo(c.hook, 1); expect(last.ring).toBeCloseTo(FLOOR + c.pile, 1) }
    // somebody who writes a very wrong number still sees everything
    await run({ crates: 5, pile: 99, hook: 99 }); expect(last.ring).toBeLessThan(TOP - 1); expect(last.hook).toBeLessThan(TOP - 2)
    // another window size while something hangs on the rope: it goes on right there
    void h.show({ crates: 1, pile: null, hook: null }); for (let i = 0; i < 60; i++) h.step(1 / 60, eye)
    const wide = new Harbor(w, { ...face, view: { x: 30, wide: 400 * SHAPE, high: 400 } }, h), there = look().hook; await wide.drawn; h.dispose()
    wide.step(1 / 60, eye); expect((wide as unknown as { hook: { position: Vector3 }; U: number }).hook.position.y / (wide as unknown as { U: number }).U).toBeCloseTo(there, 0); wide.dispose()
  }, 120_000)
  test.each([[1366, 768], [1093, 520], [1920, 1080], [1280, 720], [1536, 730]])('there is room for it at %i x %i', async (w, h) => {
    const p = plan(w, h, needOf(await specOf(crane, 'floor0'))), v = p.view!
    expect(v.x1 / v.y1).toBeGreaterThan(0); expect(v.y0).toBeGreaterThanOrEqual(p.sign.y1); expect(v.y1).toBeLessThan(p.keys.y0); expect(v.x1).toBeLessThanOrEqual(w); expect(v.x0).toBeGreaterThan(p.sign.x0 + p.u * 24)
    expect(p.under.x1).toBeLessThan(v.x0); expect((v.x1 - v.x0) / (v.y1 - v.y0)).toBeCloseTo(SHAPE, 3)
    expect((v.y1 - v.y0) / (TOP - LOW), 'dots for one number').toBeGreaterThan(11.4)
  })
  test('no other house gets less room', async () => {
    const p = plan(1366, 768, needOf(await specOf(crane, 'floor1'))); expect(p.view).toBeNull(); expect(p.under.x1).toBe(p.sign.x1)
  })
})
