import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hall, type Hall } from '../../src/net/loopback'
import { makeDice, matches, type Match, type Matches } from '../../src/net/match'
import type { Hello, Link } from '../../src/net/room'
import type { TalkOptions } from '../../src/net/talk'

const CODE = 'amber-otter-47'

beforeEach(() => { vi.useFakeTimers({ now: 1_800_000_000_000 }) })
afterEach(() => { vi.useRealTimers() })
const run = (ms: number) => vi.advanceTimersByTimeAsync(ms)

interface Seat { link: Link; table: Matches; dealt: Match[] }

function sit(room: Hall, id: string, options: TalkOptions = {}, hello: Partial<Hello> = {}): Seat {
  const link = room.join(CODE, { name: id, look: {}, ...hello }, { id: `person-${id}`, ...options })
  const table = matches(link)
  const dealt: Match[] = []
  table.onMatch(match => dealt.push(match))
  return { link, table, dealt }
}
const story = (match: Match) => match.acts().map(act => `${act.at} ${act.by.slice(7)} ${act.kind}`)

describe('a match', () => {
  it('starts at the same moment with the same deal on two laptops whose clocks disagree by an hour', async () => {
    const room = hall({ delay: 30 })
    const a = sit(room, 'a')
    const b = sit(room, 'b', { clock: () => Date.now() - 3_600_000 })
    await run(1000)
    const mine = a.table.start('race', { street: 'saltwick/0' })
    await run(100)
    const theirs = b.table.current!
    expect(theirs).toMatchObject({ id: mine.id, game: 'race', seed: mine.seed, setup: { street: 'saltwick/0' } })
    expect(theirs.players).toEqual([{ id: 'person-a', player: '', name: 'a' }, { id: 'person-b', player: '', name: 'b' }])
    expect(mine.now()).toBe(-2900)
    expect(theirs.now()).toBe(-2900)
    const deal = (match: Match) => [match.dice('problems').shuffle(Array.from({ length: 65 }, (_, i) => i)), match.dice('roof').next(), match.turnOf(0), match.turnOf(1), match.turnOf(2)]
    expect(deal(theirs)).toEqual(deal(mine))
    expect(mine.turnOf(0)).not.toBe(mine.turnOf(1))
    expect([a.dealt.length, b.dealt.length]).toEqual([1, 1])
  })

  it('has one story, in one order, with one winner', async () => {
    const room = hall({ delay: 40 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    const mine = a.table.start('race')
    await run(4000)
    const theirs = b.table.current!
    theirs.act('solved', 1)
    await run(5)
    mine.act('solved', 1)
    // Each side has only seen its own so far, and neither may call a winner yet.
    expect(mine.acts('solved')).toHaveLength(1)
    expect([mine.first('solved'), theirs.first('solved')]).toEqual([null, null])
    await run(400)
    expect(story(mine)).toEqual(story(theirs))
    expect(mine.first('solved')!.by).toBe('person-b')
    expect(theirs.first('solved')!.by).toBe('person-b')
  })

  it('is the same story on both sides however uneven the line is', async () => {
    const room = hall({ delay: 10, jitter: 150 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    const c = sit(room, 'c')
    await run(2000)
    const mine = a.table.start('boss', null, { lead: 0 })
    await run(500)
    const all = [mine, b.table.current!, c.table.current!]
    const settled: string[] = []
    let seed = 7
    for (let i = 0; i < 300; i++) {
      seed = (seed * 48271) % 2147483647
      all[seed % 3]!.act('hit', i)
      await run(seed % 40)
      // What was settled once stays exactly where it was.
      const sure = mine.acts().filter(act => act.at < mine.settled()).map(act => `${act.at} ${act.by} ${act.n}`)
      expect(sure.slice(0, settled.length)).toEqual(settled)
      settled.push(...sure.slice(settled.length))
    }
    await run(1000)
    expect(mine.acts('hit')).toHaveLength(300)
    for (const other of all) expect(story(other)).toEqual(story(mine))
    expect(settled.length).toBeGreaterThan(200)
  })

  it('never puts an answer before what it answers', async () => {
    const room = hall({ delay: 5 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    const mine = a.table.start('boss', null, { lead: 0 })
    await run(500)
    const theirs = b.table.current!
    let answered = false
    theirs.onChange(() => {
      if (answered || !theirs.acts('hit').length) return
      answered = true
      theirs.act('dodge')
    })
    // The clocks are only compared to within a few milliseconds, so this one seems to come from the future.
    mine.act('hit', null, mine.now() + 30)
    await run(200)
    expect(mine.acts().map(act => act.kind)).toEqual(['hit', 'dodge'])
    expect(story(theirs)).toEqual(story(mine))
  })

  it('throws a coin for two things in the same millisecond: the same one here and there, and a fair one', async () => {
    const wins = { 'person-a': 0, 'person-b': 0 }
    const room = hall({ delay: 10 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    for (let i = 0; i < 60; i++) {
      const mine = a.table.start('race', null, { lead: 0 })
      await run(50)
      const theirs = b.table.current!
      mine.act('solved')
      theirs.act('solved')
      await run(100)
      expect(mine.acts('solved').map(act => act.at)).toEqual([50, 50])
      expect(theirs.first('solved')).toEqual(mine.first('solved'))
      wins[mine.first('solved')!.by as keyof typeof wins]++
    }
    expect(Math.min(wins['person-a'], wins['person-b'])).toBeGreaterThan(15)
  })

  it('settles in one trip there and back', async () => {
    const room = hall({ delay: 50 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    const mine = a.table.start('race', null, { lead: 0 })
    await run(300)
    mine.act('solved')
    let took = 0
    while (!mine.first('solved') && took < 2000) {
      await run(1)
      took++
    }
    expect(took).toBeLessThanOrEqual(102)
    expect(b.table.current!.first('solved')!.by).toBe('person-a')
  })

  it('settles "time is up" even when nobody does anything', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    sit(room, 'b')
    await run(1000)
    const mine = a.table.start('race', null, { lead: 0 })
    await run(10_000)
    expect(mine.settled()).toBeGreaterThan(8900)
  })

  it('started by both at once is one match', async () => {
    for (let i = 0; i < 10; i++) {
      const room = hall({ delay: 60 })
      const a = sit(room, 'a')
      const b = sit(room, 'b')
      await run(1000)
      a.table.start('race')
      b.table.start('duel')
      await run(500)
      expect(a.table.current!.id).toBe(b.table.current!.id)
      expect(a.table.current!.over).toBe(false)
      a.table.current!.act('ready')
      await run(200)
      expect(b.table.current!.acts('ready')).toHaveLength(1)
      a.link.leave()
      b.link.leave()
    }
  })

  it('can be played one after the other, and ended by either', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    const first = a.table.start('race')
    await run(100)
    b.table.current!.end()
    await run(100)
    expect(first.over).toBe(true)
    first.act('solved')
    expect(first.acts('solved')).toEqual([])
    const second = b.table.start('duel')
    await run(100)
    expect(a.table.current).toMatchObject({ id: second.id, game: 'duel', over: false })
  })

  it('works alone just the same', async () => {
    const room = hall()
    const a = sit(room, 'a')
    await run(500)
    const mine = a.table.start('race', null, { lead: 0 })
    await run(1234)
    mine.act('solved')
    expect(mine.first('solved')).toMatchObject({ by: 'person-a', at: 1234 })
  })
})

describe('coming back into a match', () => {
  it('after a drop: both sides end up with one story, whatever happened meanwhile', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    const mine = a.table.start('race', null, { lead: 0 })
    await run(500)
    const theirs = b.table.current!
    mine.act('floor', 1)
    await run(100)
    room.cut()
    await run(1000)
    mine.act('floor', 2)
    await run(1000)
    theirs.act('floor', 1)
    await run(1000)
    mine.act('floor', 3)
    expect(mine.settled()).toBeLessThan(2000)
    room.mend()
    await run(1000)
    expect(story(mine)).toEqual(story(theirs))
    expect(story(mine).map(line => line.split(' ').slice(1).join(' '))).toEqual(['a floor', 'a floor', 'b floor', 'a floor'])
  })

  it('after more than a minute apart', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    const mine = a.table.start('race', null, { lead: 0 })
    await run(500)
    room.cut()
    mine.act('floor', 1)
    b.table.current!.act('floor', 1)
    await run(90_000)
    b.table.current!.act('floor', 2)
    room.mend()
    await run(1000)
    expect(mine.acts()).toHaveLength(3)
    expect(story(b.table.current!)).toEqual(story(mine))
  })

  it('after a reload: the page finds the match, the clock and its own acts, and goes on from there', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b', { clock: () => Date.now() + 5000 })
    await run(1000)
    const mine = a.table.start('race', { street: 'x' }, { lead: 0 })
    await run(1000)
    b.table.current!.act('floor', 1)
    await run(500)
    b.link.leave()
    b.table.close()
    await run(500)
    const again = sit(room, 'b', { clock: () => Date.now() + 5000 })
    await run(500)
    const theirs = again.table.current!
    expect(again.dealt).toHaveLength(1)
    expect(theirs).toMatchObject({ id: mine.id, setup: { street: 'x' }, me: 'person-b' })
    expect(Math.abs(theirs.now() - mine.now())).toBeLessThanOrEqual(1)
    theirs.act('floor', 2)
    await run(100)
    expect(mine.acts('floor').map(act => [act.by, act.n, act.data])).toEqual([['person-b', 1, 1], ['person-b', 2, 2]])
  })

  it('when the one who dealt reloads at once: the start stays where it was', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b', { clock: () => Date.now() - 3_600_000 })
    await run(1000)
    a.table.start('race')
    await run(200)
    a.link.leave()
    a.table.close()
    const again = sit(room, 'a')
    const seen: number[] = []
    for (let i = 0; i < 30; i++) {
      await run(20)
      seen.push(b.table.current!.now())
    }
    expect(seen).toEqual(Array.from({ length: 30 }, (_, i) => -2800 + (i + 1) * 20))
    expect(again.table.current!.now()).toBe(seen.at(-1))
  })

  it('in a new window after the old one was closed: the same player gets the same place', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b', {}, { player: 'mia-save' })
    await run(1000)
    const mine = a.table.start('race', null, { lead: 0 })
    await run(1000)
    b.table.current!.act('floor', 1)
    await run(100)
    b.link.leave()
    b.table.close()
    await run(1000)
    const again = sit(room, 'b2', {}, { player: 'mia-save' })
    await run(500)
    expect(again.table.current!.me).toBe('person-b')
    again.table.current!.act('floor', 2)
    await run(200)
    expect(mine.acts('floor').map(act => [act.by, act.data])).toEqual([['person-b', 1], ['person-b', 2]])
    expect(mine.settled()).toBeGreaterThan(mine.acts('floor')[1]!.at)
  })

  it('and somebody who walks in may watch but not play', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    await run(500)
    const mine = a.table.start('race', null, { lead: 0 })
    mine.act('floor', 1)
    const c = sit(room, 'c')
    await run(500)
    expect(c.table.current!.me).toBeNull()
    expect(c.table.current!.acts('floor')).toHaveLength(1)
    c.table.current!.act('floor', 9)
    await run(100)
    expect(mine.acts('floor')).toHaveLength(1)
  })

  it('with a very long story, in parts, and an act made before all of it arrived still counts', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    const mine = a.table.start('race', null, { lead: 0 })
    await run(100)
    for (let i = 0; i < 300; i++) {
      mine.act('hit', 'x'.repeat(500))
      b.table.current!.act('hit', 'y'.repeat(500))
      await run(10)
    }
    await run(500)
    b.link.leave()
    b.table.close()
    await run(500)
    const again = sit(room, 'b')
    again.table.onMatch(match => match.act('back'))
    await run(1000)
    expect(mine.acts('hit')).toHaveLength(600)
    expect(mine.acts('back')).toMatchObject([{ by: 'person-b', n: 301 }])
    expect(story(again.table.current!)).toEqual(story(mine))
  })

  it('does not let a finished match push away the one that is running', async () => {
    const room = hall({ delay: 20 })
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(1000)
    for (let i = 0; i < 5; i++) {
      a.table.start('race')
      await run(50)
      a.table.current!.end()
      await run(50)
    }
    b.link.leave()
    b.table.close()
    await run(500)
    const again = sit(room, 'b')
    const fresh = again.table.start('duel')
    await run(500)
    expect(a.table.current!.id).toBe(a.table.current!.over ? again.table.current!.id : a.table.current!.id)
    expect(again.table.current!.id).toBe(fresh.id)
    expect(again.dealt.filter(match => match.over && match !== fresh)).toEqual([])
  })
})

describe('nonsense', () => {
  it('in a deal or in news changes nothing', async () => {
    const room = hall()
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(500)
    for (const bad of [null, {}, { id: 'x' }, [], 7, { id: 1, turn: -1 }, { id: 'x', turn: 1, game: 'g', seed: 1, players: [{ id: 'p', player: '', name: 'n' }], zero: 'now' }]) {
      b.link.send('match.deal', bad)
      b.link.send('match.news', bad)
    }
    await run(500)
    expect(a.table.current).toBeNull()
    const mine = a.table.start('race')
    await run(100)
    b.link.send('match.news', { id: mine.id, acts: [{ by: 'person-x', n: 1, at: 0, kind: 'hit', data: 1 }, { by: 'person-b', n: 7, at: 0, kind: 'hit', data: 1 }], promise: 0 })
    await run(100)
    expect(mine.acts()).toEqual([])
  })

  it('in a name is cleaned, wherever it comes from', async () => {
    const room = hall()
    const a = sit(room, 'a')
    const b = sit(room, 'b')
    await run(500)
    b.link.send('match.deal', { id: 'zz', turn: 9, game: 'g', seed: 1, players: [{ id: 'person-b', player: '', name: '<img src=x>' }], setup: null, zero: Date.now(), over: false, total: 0, acts: [] })
    await run(100)
    expect(a.table.current!.players[0]!.name).toBe('img srcx')
  })
})

describe('dice', () => {
  it('roll the same everywhere, for good', () => {
    const dice = makeDice(47)
    // Written down: two laptops with different builds of the game must deal the same.
    expect([dice.below(1000), dice.below(1000), dice.below(1000), dice.shuffle([1, 2, 3, 4, 5, 6])]).toMatchInlineSnapshot(`
      [
        629,
        96,
        471,
        [
          1,
          2,
          6,
          5,
          3,
          4,
        ],
      ]
    `)
  })
  it('are fair', () => {
    const dice = makeDice(1)
    const counts = [0, 0, 0, 0, 0, 0]
    for (let i = 0; i < 60_000; i++) counts[dice.below(6)]!++
    for (const count of counts) expect(Math.abs(count - 10_000)).toBeLessThan(400)
  })
})
