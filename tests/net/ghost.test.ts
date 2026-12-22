import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Glide } from '../../src/net/glide'
import { Recorder, ghost, isTape } from '../../src/net/ghost'
import { hall } from '../../src/net/loopback'
import { matches } from '../../src/net/match'

beforeEach(() => { vi.useFakeTimers({ now: 1_800_000_000_000 }) })
afterEach(() => { vi.useRealTimers() })
const run = (ms: number) => vi.advanceTimersByTimeAsync(ms)
const sam = { name: 'Sam', look: { coat: 'amber' } }

/** A run of three seconds across a roof: a position every 100 ms, and the finish at the end. */
async function makeTape() {
  const link = hall().join('roof', { name: 'Mia', look: { coat: 'green' } })
  const table = matches(link)
  const match = table.start('roof', { course: 7 }, { lead: 1000 })
  const tape = new Recorder(link, match)
  await run(1000)
  for (let i = 0; i < 30; i++) {
    tape.note('~pos', { t: link.clock(), v: [i, 0, 0] })
    await run(100)
  }
  match.act('finish', { falls: 2 })
  const done = tape.finish()
  table.close()
  link.leave()
  await run(1000)
  return done
}

describe('a ghost', () => {
  it('does what was done, when it was done, as a second person in the room', async () => {
    const tape = await makeTape()
    expect(tape).toMatchObject({ name: 'Mia', look: { coat: 'green' }, game: 'roof', setup: { course: 7 }, acts: [{ at: 3000, kind: 'finish', data: { falls: 2 } }] })
    expect(tape.notes).toHaveLength(30)
    vi.setSystemTime(Date.now() + 86_400_000)

    const link = ghost(tape, sam)
    await run(500)
    expect(link.peers()).toMatchObject([{ name: 'Mia', look: { coat: 'green' } }])
    const seen: { late: number; x: number }[] = []
    let start = Infinity
    link.on('~pos', ({ t, v }: { t: number; v: number[] }, from) => seen.push({ late: Math.round(t - link.offset(from) - start - v[0]! * 100), x: v[0]! }))
    const match = matches(link).start(tape.game, tape.setup, { seed: tape.seed })
    start = link.clock() + 3000
    await run(5000)
    match.act('finish', { falls: 0 })
    await run(3000)
    expect(seen.map(one => one.x)).toEqual(Array.from({ length: 30 }, (_, i) => i))
    expect(seen.every(one => Math.abs(one.late) <= 2)).toBe(true)
    // We were there after two seconds, the ghost after three.
    expect(match.acts('finish').map(act => [act.at, act.data])).toEqual([[2000, { falls: 0 }], [3000, { falls: 2 }]])
    expect(match.first('finish')!.by).toBe(link.me)
  })

  it('leaves when the living one does', async () => {
    const link = ghost(await makeTape(), sam)
    await run(500)
    link.leave()
    await run(5000)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('can come from the other laptop, once it has been looked at', async () => {
    const tape = await makeTape()
    expect(isTape(JSON.parse(JSON.stringify(tape)))).toEqual(tape)
    expect(isTape({ ...tape, name: '<b>Mia</b>' })!.name).toBe('bMiab')
    for (const bad of [null, {}, { ...tape, acts: 'x' }, { ...tape, notes: [{ at: 'now', kind: 'x', data: 1 }] }]) expect(isTape(bad)).toBeUndefined()
  })
})

describe('gliding', () => {
  it('fills in between ten positions a second', () => {
    const glide = new Glide([], 100)
    expect(glide.at(0)).toBeNull()
    for (let t = 0; t <= 1000; t += 100) glide.add(t, [t / 100, 0])
    for (let now = 100; now < 1100; now += 7) expect(glide.at(now)![0]).toBeCloseTo((now - 100) / 100, 6)
  })

  it('walks on for a moment without news, and then stands', () => {
    const glide = new Glide([], 0)
    glide.add(0, [0])
    glide.add(100, [1])
    expect(glide.at(150)![0]).toBeCloseTo(1.5)
    expect(glide.at(5000)![0]).toBeCloseTo(2.2)
  })

  it('does not jump when somebody sets off after standing still', () => {
    const glide = new Glide([], 180)
    glide.add(0, [0])
    glide.add(5000, [0.5])
    let last = glide.at(5000)![0]!
    for (let now = 5000; now < 5200; now += 16) {
      const next = glide.at(now)![0]!
      expect(next - last).toBeLessThan(0.1)
      last = next
    }
    expect(last).toBeGreaterThan(0.45)
  })

  it('turns the short way round', () => {
    const glide = new Glide([0], 0)
    glide.add(0, [3])
    glide.add(100, [-3])
    expect(glide.at(50)![0]).toBeCloseTo(Math.PI, 1)
  })

  it('ignores what comes too late', () => {
    const glide = new Glide([], 0)
    glide.add(100, [1])
    glide.add(50, [9])
    expect(glide.at(100)).toEqual([1])
  })

  it('does not freeze for an hour when a clock is set back by one', () => {
    const glide = new Glide([], 0)
    glide.add(3_600_000, [1])
    glide.add(0, [2])
    glide.add(100, [3])
    expect(glide.at(100)).toEqual([3])
  })
})
