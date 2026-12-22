/**
 * The laws a merge has to keep, on random saves. CASES=100000 npx vitest run
 * tests/play/merge.test.ts goes further than usual.
 */
import { describe, expect, it, vi } from 'vitest'
import { bits, countBits, hasBit, order, raise, total, withBit } from '../../src/play/join'
import { allRows, changedRows, joinAll, pack, unpack } from '../../src/play/pack'
import {
  addPlayer, changePlayer, earned, EMPTY_SAVE, findPlayer, merge, newPlayer, pay, purse, readSave, roster, samePerson, settleUp, spent,
  type Player, type Save,
} from '../../src/play/progress'
import { canon, freeze, pick, playedSave, randomPlay, randomSave, rngFrom, shuffle, upTo } from './random'

const CASES = Number(process.env.CASES ?? 5000)
vi.setConfig({ testTimeout: 600_000 })
const at = (now: number, who = 'd1.0') => ({ now, who })

/** Everything a player has won, written out without using the merge itself. */
function facts(p: Player): string[] {
  const out = [`id ${p.id}`, ...Object.keys(p.ids).map(id => `id ${id}`)]
  for (const [id, b] of Object.entries(p.buildings)) {
    for (const light of Object.keys(b.lights)) out.push(`light ${id} ${light}`)
    for (const v of Object.keys(b.work)) out.push(`work ${id} ${v}`)
  }
  for (const k of ['paid', 'bought', 'gates', 'islands', 'beats', 'moths', 'look', 'pieces', 'settings'] as const) for (const x of Object.keys(p[k])) out.push(`${k} ${x}`)
  for (const k of ['found', 'lamps'] as const) for (const [s, row] of Object.entries(p[k])) for (let i = 0; i < row.length * 4; i++) if (hasBit(row, i)) out.push(`${k} ${s} ${i}`)
  return out
}

describe('joining two saves', () => {
  it(`is commutative, associative and idempotent over ${CASES} random saves`, () => {
    const rng = rngFrom(1)
    for (let i = 0; i < CASES; i++) {
      const [a, b, c] = [randomSave(rng), randomSave(rng), randomSave(rng)]
      const ab = freeze(merge(a, b))
      const bc = freeze(merge(b, c))
      expect(canon(merge(b, a)), `case ${i}: order`).toBe(canon(ab))
      expect(canon(merge(ab, c)), `case ${i}: grouping`).toBe(canon(merge(a, bc)))
      expect(merge(a, a)).toBe(a)
      expect(merge(a, readSave(JSON.parse(JSON.stringify(a)))!), `case ${i}: a copy adds nothing`).toBe(a)
      // It covers both, so joining either in again changes nothing at all.
      expect(merge(ab, a), `case ${i}: covers a`).toBe(ab)
      expect(merge(ab, b), `case ${i}: covers b`).toBe(ab)
    }
  })

  it('keeps every fact both sides knew, checked without the merge', () => {
    const rng = rngFrom(2)
    for (let i = 0; i < 3000; i++) {
      const [a, b] = [randomSave(rng), randomSave(rng)]
      const joined = merge(a, b)
      for (const side of [a, b]) {
        for (const p of Object.values(side.players)) {
          const now = findPlayer(joined, p.id)
          expect(now).toBeDefined()
          const have = new Set(facts(now!))
          for (const fact of facts(p)) if (!fact.startsWith('id ')) expect(have.has(fact), `case ${i}: ${fact}`).toBe(true)
          expect(now!.last).toBeGreaterThanOrEqual(p.last)
        }
      }
    }
  })

  it('survives being written down and read back', () => {
    const rng = rngFrom(3)
    for (let i = 0; i < 3000; i++) {
      const a = randomSave(rng)
      const back = unpack(pack(a))
      expect(back.kind).toBe('save')
      expect(canon(back.kind === 'save' && back.save)).toBe(canon(a))
    }
  })

  it('is put back together from its rows in any order, with some of them twice', () => {
    const rng = rngFrom(4)
    for (let i = 0; i < 2000; i++) {
      const a = randomSave(rng)
      const rows = [...allRows(a).values()]
      const pile = shuffle(rng, [...rows, ...rows.filter(() => rng() < 0.3)])
      expect(canon(joinAll(pile))).toBe(canon(a))
    }
  })

  it('has nothing to undo: whatever a player does, the save before it adds nothing to the save after it', () => {
    const rng = rngFrom(10)
    for (let i = 0; i < 400; i++) {
      let p = newPlayer('p0', 'Mia', {}, at(1e12))
      let now = 1e12
      for (let k = 0; k < 40; k++) {
        // The clock goes forward, and now and then it jumps back.
        now += rng() < 0.1 ? -upTo(rng, 5 * 86_400_000) : upTo(rng, 86_400_000)
        const next = randomPlay(rng, p, at(now))
        const both = merge({ ...EMPTY_SAVE, players: { p0: next } }, { ...EMPTY_SAVE, players: { p0: p } })
        expect(both.players.p0, `case ${i}, step ${k}`).toBe(next)
        p = next
      }
    }
  })

  it('finds exactly the rows that changed', () => {
    const rng = rngFrom(5)
    for (let i = 0; i < 300; i++) {
      const a = playedSave(rng, 2, 30, 1e12)
      const b = changePlayer(a, 'p0', p => randomPlay(rng, p, at(2e12)))
      const rows = changedRows(a, b)
      // One thing done touches one building and the player, except a Great Moth, which lights a whole district.
      if (b.players.p0!.gates === a.players.p0!.gates) expect(rows.size).toBeLessThanOrEqual(2)
      expect(canon(joinAll([a, ...rows.values()]))).toBe(canon(b))
    }
  })
})

describe('several tabs and laptops playing at once', () => {
  it('end up the same whatever order they meet in, and no count is lost', () => {
    const rng = rngFrom(6)
    for (let round = 0; round < 150; round++) {
      const start = addPlayer(EMPTY_SAVE, newPlayer('p0', 'Mia', {}, at(1e12)))
      const desks = ['d1.0', 'd1.1', 'd2.0', 'd3.0'].map(who => ({ who, save: start, clock: 1e12 + upTo(rng, 5) * 3_600_000 }))
      let caught = 0
      let seconds = 0
      const won = new Set<string>()
      for (let i = 0; i < 160; i++) {
        const desk = pick(rng, desks)
        desk.clock += upTo(rng, 600_000)
        if (rng() < 0.15) {
          // Two of them meet: a message between tabs, or a file carried across.
          desk.save = merge(desk.save, pick(rng, desks).save)
          continue
        }
        const before = desk.save.players.p0!
        desk.save = changePlayer(desk.save, 'p0', p => randomPlay(rng, p, { now: desk.clock, who: desk.who }))
        const after = desk.save.players.p0!
        const count = (p: Player) => Object.values(p.moths).reduce((n, m) => n + total(m.count), 0)
        caught += count(after) - count(before)
        seconds += total(after.time) - total(before.time)
        facts(after).forEach(f => won.add(f))
      }
      const one = joinAll(desks.map(d => d.save))
      const other = joinAll(shuffle(rng, desks).map(d => d.save))
      expect(canon(one)).toBe(canon(other))
      const p = one.players.p0!
      const have = new Set(facts(p))
      for (const fact of won) expect(have.has(fact), fact).toBe(true)
      expect(Object.values(p.moths).reduce((n, m) => n + total(m.count), 0)).toBe(caught)
      expect(total(p.time)).toBe(seconds)
      // The same reward is in the ledger once, however many laptops paid it.
      expect(earned(p)).toBe(Object.values(p.paid).reduce((n, x) => n + x, 0) + Object.values(p.found).reduce((n, row) => n + countBits(row), 0))
    }
  })

  it('keeps both things when the same embers were spent in two places, and leaves no debt', () => {
    const rich = pay(newPlayer('p0', 'Mia', {}, at(1)), 'gift', 100)
    const cat = { ...rich, bought: { cat: { n: 90, at: 5 } } }
    const kite = { ...rich, bought: { kite: { n: 80, at: 6 } } }
    const save = (p: Player): Save => ({ ...EMPTY_SAVE, players: { p0: p } })
    const joined = merge(save(cat), save(kite)).players.p0!
    expect(Object.keys(joined.bought).sort()).toEqual(['cat', 'kite'])
    expect(purse(joined)).toBe(0)
    const even = settleUp(joined)
    expect(earned(even)).toBe(spent(even))
    expect(settleUp(even)).toBe(even)
    expect(purse(pay(even, 'next', 10))).toBe(10)
    // Both laptops settle by themselves, and meet again.
    expect(purse(merge(save(settleUp(joined)), save(even)).players.p0!)).toBe(0)
  })
})

describe('two players who are one person', () => {
  const laptopA = addPlayer(EMPTY_SAVE, pay(newPlayer('zz', 'Mia', {}, at(10)), '65-strings/0', 4))
  const laptopB = addPlayer(EMPTY_SAVE, pay(newPlayer('aa', 'Mia', {}, at(20)), '65-strings/beacon', 12))

  it('stay one, under whichever name a copy arrives', () => {
    const both = merge(laptopA, laptopB)
    expect(roster(both)).toHaveLength(2)
    const one = samePerson(both, 'aa', 'zz', at(30))
    expect(roster(one)).toHaveLength(1)
    expect(earned(findPlayer(one, 'zz')!)).toBe(16)
    expect(findPlayer(one, 'aa')).toBe(findPlayer(one, 'zz'))
    // The old laptop plays on under the old id and the file comes back.
    const later = changePlayer(laptopA, 'zz', p => pay(p, 'gate/saltwick/0', 40))
    const back = merge(one, later)
    expect(roster(back)).toHaveLength(1)
    expect(earned(findPlayer(back, 'aa')!)).toBe(56)
    // And the old laptop needs nobody to explain it either.
    expect(canon(merge(later, one))).toBe(canon(back))
  })

  it('brings a player back who had been taken down on one of them', () => {
    const down = changePlayer(laptopA, 'zz', p => ({ ...p, gone: { v: true, t: 99 } }))
    expect(roster(samePerson(merge(down, laptopB), 'aa', 'zz', at(100)))).toHaveLength(1)
  })
})

describe('the small parts', () => {
  it('has one order for every JSON value', () => {
    const rng = rngFrom(7)
    const value = (): unknown => pick<() => unknown>(rng, [() => null, () => true, () => false, () => upTo(rng, 3) - 1, () => pick(rng, ['', 'a', 'b', 'é']), () => [value()], () => ({ a: value() }), () => ({ b: value(), a: value() })])()
    for (let i = 0; i < 20_000; i++) {
      const [a, b, c] = [value(), value(), value()]
      expect(Math.sign(order(a, b))).toBe(-Math.sign(order(b, a)) + 0)
      expect(order(a, b) === 0).toBe(canon(a) === canon(b))
      if (order(a, b) <= 0 && order(b, c) <= 0) expect(order(a, c)).toBeLessThanOrEqual(0)
    }
  })

  it('keeps rows of bits', () => {
    let row = ''
    const rng = rngFrom(8)
    const set = new Set<number>()
    for (let i = 0; i < 300; i++) {
      const n = upTo(rng, 4096)
      row = withBit(row, n)
      set.add(n)
    }
    for (let n = 0; n < 4096; n++) expect(hasBit(row, n)).toBe(set.has(n))
    expect(countBits(row)).toBe(set.size)
    expect(bits.read(row)).toBe(row)
    for (const wrong of [-1, 4096, 1.5, NaN]) expect(withBit(row, wrong)).toBe(row)
  })

  it('counts what each writer counted', () => {
    expect(total(raise(raise(raise({}, 'a'), 'a'), 'b', 5))).toBe(7)
  })

  it('never says two different saves are the same', () => {
    const seen = new Map<string, string>()
    const rng = rngFrom(9)
    for (let i = 0; i < 5000; i++) {
      const text = pack(randomSave(rng))
      const sum = text.slice(6, 17)
      const before = seen.get(sum)
      if (before !== undefined) expect(before).toBe(text)
      seen.set(sum, text)
    }
  })
})
