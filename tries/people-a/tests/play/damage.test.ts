/** Whatever a disk, a mail program or a curious sibling does to a save, reading it never throws and never makes something up. */
import { describe, expect, it, vi } from 'vitest'
import { SESSIONS, DAYS, isWorthACopy, toDrop, type CopyInfo } from '../../src/play/copies'
import { dayOf } from '../../src/play/days'
import { arrivals, readFile, writeFile } from '../../src/play/file'
import { allRows, isIntact, joinAll, pack, packLines, rowOf, sumIn, sumOf, unpack, unpackLines, upgrade, type Steps } from '../../src/play/pack'
import { addPlayer, earned, EMPTY_SAVE, findPlayer, LONGEST_CODE, merge, newPlayer, readSave, SCHEMA, type Save } from '../../src/play/progress'
import { canon, pick, playedSave, randomSave, rngFrom, shuffle, upTo, type Rng } from './random'

vi.setConfig({ testTimeout: 60_000 })

const at = (now: number) => ({ now, who: 'd1.0' })
const sealed = (body: string) => `UNLIT ${sumOf(body)} ${body}`
const played = playedSave(rngFrom(11), 3, 500, 1.79e12)

/** Break a text the way disks and people do. */
function spoil(rng: Rng, text: string): string {
  const i = upTo(rng, text.length)
  const j = i + upTo(rng, 40)
  return pick<() => string>(rng, [
    () => text.slice(0, i),
    () => text.slice(i),
    () => text.slice(0, i) + String.fromCharCode(text.charCodeAt(i) ^ (1 << upTo(rng, 7))) + text.slice(i + 1),
    () => text.slice(0, i) + text.slice(j),
    () => text.slice(0, i) + '\u0000'.repeat(j - i) + text.slice(j),
    () => text.slice(0, j) + text.slice(i),
    () => text.slice(0, i) + pick(rng, ['"', '{', '}', '-1', 'null', 'é', '1e999']) + text.slice(i),
  ])()
}

describe('a damaged save', () => {
  it('is noticed whatever happened to it, and what is left of it is only ever part of the truth', () => {
    const rng = rngFrom(12)
    const rows = [...allRows(played).values()].map(pack)
    let salvaged = 0
    for (let i = 0; i < 6000; i++) {
      const text = pick(rng, rows)
      const bad = spoil(rng, text)
      const found = unpack(bad)
      if (found.kind === 'save') {
        // Only the space between the checksum and the rest can be hit without it mattering.
        expect(bad.trim().slice(18)).toBe(text.slice(18))
        continue
      }
      expect(isIntact(bad)).toBe(false)
      if (found.kind === 'damaged' && found.save) {
        salvaged++
        // It can be joined and written again like any other, even when the bit that was hit made it look like version 9.
        const again = unpack(pack(merge(played, found.save)))
        expect(again.kind).toBe('save')
      }
    }
    expect(salvaged).toBeGreaterThan(100)
  })

  it('costs the rows that were hit and no others', () => {
    const rng = rngFrom(13)
    const lines = packLines(played).split('\n')
    for (let round = 0; round < 60; round++) {
      const hit = new Set(Array.from({ length: 1 + upTo(rng, 5) }, () => upTo(rng, lines.length)))
      const found = unpackLines(lines.map((line, i) => (hit.has(i) ? spoil(rng, line).replaceAll('\n', '') : line)).join('\n'))
      if (found.kind === 'save') continue
      expect(found.kind).toBe('damaged')
      const rest = joinAll(lines.filter((_, i) => !hit.has(i)).map(line => (unpack(line) as { save: Save }).save))
      const save = (found as { save: Save }).save
      expect(merge(save, rest), 'everything that was not hit is there').toBe(save)
    }
  })

  it('of the wrong shape gives back what makes sense and nothing else', () => {
    const cases: [string, (save: Save) => void][] = [
      ['{"v":1}', save => expect(save.players).toEqual({})],
      ['{"v":1,"players":[1,2]}', save => expect(save.players).toEqual({})],
      ['{"v":1,"players":{"p":null,"q":7,"r":{}}}', save => expect(save.players).toEqual({})],
      ['{"v":1,"players":{"p":{"id":"p","name":7,"paid":{"a":-5,"b":"9","c":3,"d":1e13},"buildings":[]}}}', save => {
        expect(earned(save.players.p!)).toBe(3)
        expect(save.players.p!.name).toEqual({ v: '', t: 0 })
      }],
      // Lights with dates nobody could have.
      ['{"v":1,"players":{"p":{"id":"p","buildings":{"65-loops":{"lights":{"0":{"at":1e300,"how":"alone"},"1":{"at":"x","how":"alone"},"2":{"at":5,"how":"alone"},"beacon":7}}}}}}', save =>
        expect(Object.keys(save.players.p!.buildings['65-loops']!.lights)).toEqual(['2'])],
      ['{"v":1,"__proto__":{"players":{"evil":{"id":"evil"}}},"players":{"__proto__":{"id":"__proto__"},"constructor":{"id":"constructor"},"p":{"id":"p","paid":{"__proto__":9,"toString":9,"a":1}}}}', save => {
        expect(Object.keys(save.players)).toEqual(['p'])
        expect(earned(save.players.p!)).toBe(1)
      }],
    ]
    for (const [body, look] of cases) {
      const found = unpack(sealed(body))
      expect(found.kind, body).toBe('save')
      look((found as { save: Save }).save)
    }
    expect(({} as Record<string, unknown>).players).toBeUndefined()
    for (const body of ['', 'null', '7', '"x"', '[]', '{}', '{"v":"1"}', '{"players":{}}']) expect(unpack(sealed(body)).kind, body).toBe('damaged')
    for (const text of ['', ' ', 'hello', '{"v":1}', 'unlit 123 {}', '<!doctype html>']) expect(unpack(text).kind, text).toBe('foreign')
  })

  it('can be as deep, as long or as strange as it likes', () => {
    const deep = '['.repeat(50_000) + ']'.repeat(50_000)
    const start = performance.now()
    for (const body of [
      `{"v":1,"players":{"p":{"id":"p","settings":{"x":{"v":${deep},"t":1}}}}}`,
      `{"v":1,"new":${deep}}`,
      `{"v":1,"players":{"p":{"id":"p","buildings":{"b":{"work":{"0":{"draft":{"v":{"code":${JSON.stringify('x'.repeat(3_000_000))}},"t":1}}}}}}}}`,
      `{"v":1,"players":{${Array.from({ length: 300 }, (_, i) => `"p${i}":{"id":"p${i}","ids":{"p${i}":1,"p${i + 1}":1}}`).join()}}}`,
    ]) {
      const found = unpack(sealed(body))
      expect(['save', 'damaged']).toContain(found.kind)
      if (found.kind === 'save') expect(() => pack(merge(played, found.save))).not.toThrow()
    }
    const long = unpack(sealed(`{"v":1,"players":{"p":{"id":"p","buildings":{"b":{"work":{"0":{"draft":{"v":{"code":${JSON.stringify('x'.repeat(200_000))}},"t":1}}}}}}}}`))
    expect(long.kind === 'save' && long.save.players.p!.buildings.b!.work['0']!.draft!.v.code.length).toBe(LONGEST_CODE)
    expect(performance.now() - start).toBeLessThan(10_000)
  })
})

describe('versions', () => {
  it('leaves a save from a newer game alone', () => {
    expect(unpack(sealed('{"v":2,"players":{}}'))).toEqual({ kind: 'newer' })
    expect(unpackLines([packLines(played), sealed('{"v":2,"players":{}}')].join('\n'))).toEqual({ kind: 'newer' })
    // Damage can look like a newer version, so only a text that is whole is believed.
    expect(unpack(sealed('{"v":2,"players":{}}').replace('"v":2', '"v":3')).kind).toBe('damaged')
  })

  it('brings an older one up to date step by step, and gives up rather than guess', () => {
    const steps: Steps = {
      1: old => ({ ...old, players: old.people, people: undefined }),
      2: old => ({ ...old, lamps: 'moved' }),
    }
    expect(upgrade({ v: 1, people: { p: 1 } }, steps, 3)).toEqual({ v: 3, players: { p: 1 }, people: undefined, lamps: 'moved' })
    expect(upgrade({ v: 2, players: {} }, steps, 3)).toEqual({ v: 3, players: {}, lamps: 'moved' })
    expect(upgrade({ v: 3, players: {} }, steps, 3)).toEqual({ v: 3, players: {} })
    expect(upgrade({ v: 0 }, steps, 3)).toBeNull()
    expect(upgrade({ v: 1 }, { 1: () => { throw new Error('no') } }, 2)).toBeNull()
    expect(SCHEMA).toBe(1)
  })

  it('carries along what it does not know yet', () => {
    const later = readSave({ v: 1, tide: 3, players: { p: { id: 'p', medals: { a: 1 }, buildings: { '65-loops': { polished: true, lights: { 0: { at: 5, how: 'flown' } } } } } } })!
    const p = findPlayer((unpack(pack(merge(played, later))) as { save: Save }).save, 'p')!
    expect(p).toMatchObject({ medals: { a: 1 }, buildings: { '65-loops': { polished: true, lights: { 0: { how: 'flown' } } } } })
  })
})

describe('rows', () => {
  it('are found again by their name', () => {
    const rows = allRows(played)
    expect(rows.size).toBeGreaterThan(30)
    for (const [key, piece] of rows) expect(pack(rowOf(played, key)!)).toBe(pack(piece))
    for (const nobody of ['p9', 'p9/65-loops', 'p0/65-nowhere']) expect(rowOf(played, nobody)).toBeNull()
    expect(pack(rowOf(played, '/')!)).toBe(pack({ ...played, players: {} }))
    const text = pack(rowOf(played, 'p0')!)
    expect(sumIn(text)).toBe(sumOf(text.slice(18)))
  })
})

describe('a save file', () => {
  it('gives everything back, with a name somebody can find again', async () => {
    const rng = rngFrom(14)
    for (let i = 0; i < 20; i++) {
      const save = randomSave(rng)
      const { blob } = await writeFile(save, 1.8e12)
      const found = await readFile(blob)
      if (Object.keys(save.players).length + Object.keys(save.met).length === 0) continue
      expect(found.kind).toBe('save')
      expect(canon((found as { save: Save }).save)).toBe(canon(save))
    }
    const save = addPlayer(addPlayer(EMPTY_SAVE, newPlayer('a', 'Mia/..\\?*', {}, at(1))), newPlayer('b', 'يوسف', {}, at(2)))
    expect((await writeFile(save, new Date(2026, 11, 31, 23, 59).getTime())).name).toBe('UNLIT Mia يوسف 2026-12-31.unlit')
  })

  it('survives a mail program, and gives back the start when the end is gone', async () => {
    const text = `\ufeff${packLines(played).replaceAll('\n', '\r\n')}\r\n\r\n`
    expect(canon((await readFile(new Blob([text])) as { save: Save }).save)).toBe(canon(played))
    const { blob } = await writeFile(played, 1.8e12)
    let before = 0
    for (const part of [0.2, 0.5, 0.8, 0.99]) {
      const found = await readFile(blob.slice(0, Math.floor(blob.size * part)))
      expect(found.kind).toBe('damaged')
      const { save } = found as { save: Save | null }
      const buildings = Object.values(save?.players ?? {}).reduce((n, p) => n + Object.keys(p.buildings).length, 0)
      expect(buildings).toBeGreaterThanOrEqual(before)
      if (save) expect(merge(played, save)).toBe(played)
      before = buildings
    }
    expect(before).toBeGreaterThan(20)
  })

  it('with names nobody should have to look at has them cleaned', async () => {
    const strange = { v: 1, players: { p: { id: 'p', name: { v: `Mia\u202e\n${'e\u0301\u0302\u0303\u0304\u0305\u0306\u0307'}${'x'.repeat(500)}`, t: 1 }, pieces: { lamp: { v: { name: '\ud83d\u0000', code: 'x' }, t: 1 } } } } }
    const { save } = (await readFile(new Blob([sealed(JSON.stringify(strange))]))) as { save: Save }
    expect(save.players.p!.name.v).toBe(`Mia ${'e\u0301\u0302\u0303'.normalize('NFC')}\u0304${'x'.repeat(11)}`)
    expect(save.players.p!.pieces.lamp!.v).toEqual({ name: '', code: 'x' })
  })

  it('can say it is small and unpress into gigabytes', async () => {
    const zeros = new Blob(Array.from({ length: 120 }, () => new Uint8Array(1_000_000)))
    const bomb = await new Response(zeros.stream().pipeThrough(new CompressionStream('gzip'))).blob()
    expect(bomb.size).toBeLessThan(1_000_000)
    expect((await readFile(bomb)).kind).toBe('foreign')
  })

  it('that is something else changes nothing and does not throw', async () => {
    const rng = rngFrom(15)
    const noise = Uint8Array.from({ length: 5000 }, () => upTo(rng, 256))
    for (const bytes of [new Uint8Array(), noise, Uint8Array.of(0x1f, 0x8b), Uint8Array.of(0x1f, 0x8b, 8, 0, ...noise), new TextEncoder().encode('PK\u0003\u0004')]) {
      expect((await readFile(new Blob([bytes]))).kind).toBe('foreign')
    }
  })

  it('says who is in it, and who that might be here', () => {
    const here = addPlayer(addPlayer(EMPTY_SAVE, newPlayer('a', 'Mia', {}, at(1))), newPlayer('b', 'Yusuf', {}, at(2)))
    const file = [newPlayer('a', 'Mia', {}, at(9)), newPlayer('c', 'yusuf', {}, at(8)), newPlayer('d', 'Noor', {}, at(7))].reduce(addPlayer, EMPTY_SAVE)
    expect(arrivals(file, here).map(one => [one.id, one.are])).toEqual([['a', 'known'], ['c', 'namesake'], ['d', 'new']])
  })
})

describe('older copies', () => {
  const day = 86_400_000
  const noon = new Date(2026, 9, 12, 12).getTime()
  const copy = (id: number, when: number, sum = String(id)): CopyInfo => ({ id, at: when, why: 'session', sum, who: [] })

  it('are the last ten, and the last one of each of the last fourteen days played', () => {
    let kept: CopyInfo[] = []
    let id = 0
    for (let d = 0; d < 60; d++) {
      // Nobody plays every day. Some evenings the game is opened many times.
      if (d % 5 === 3) continue
      for (let i = 0; i < (d % 7 === 0 ? 15 : 2); i++) {
        kept.push(copy(++id, noon + d * day + i * 60_000))
        const gone = new Set(toDrop(kept))
        kept = kept.filter(c => !gone.has(c.id))
        expect(kept.length).toBeLessThanOrEqual(SESSIONS + DAYS)
        expect(kept.some(c => c.id === id), 'never the one just made').toBe(true)
      }
    }
    expect(new Set(kept.map(c => dayOf(c.at))).size).toBe(DAYS)
    for (let i = 0; i < SESSIONS; i++) expect(kept.some(c => c.id === id - i)).toBe(true)
  })

  it('are not mixed up by a clock that jumps', () => {
    const all = [copy(1, noon), copy(2, noon + 400 * day), copy(3, noon + day), copy(4, 0)]
    expect(toDrop(all)).toEqual([])
    const many = shuffle(rngFrom(16), Array.from({ length: 40 }, (_, i) => copy(i, noon + (i % 3) * 1000 * day)))
    const gone = toDrop(many)
    expect(gone).toHaveLength(30)
    expect(Math.max(...gone)).toBe(29)
  })

  it('are made when something changed, and not twice in one sitting', () => {
    expect(isWorthACopy([], 'a', noon)).toBe(true)
    expect(isWorthACopy([copy(1, noon, 'a')], 'a', noon + 9 * day)).toBe(false)
    expect(isWorthACopy([copy(1, noon, 'a')], 'b', noon + 60_000)).toBe(false)
    expect(isWorthACopy([copy(1, noon, 'a')], 'b', noon + 3_600_000)).toBe(true)
    // A clock that jumped back does not stop them for a year.
    expect(isWorthACopy([copy(1, noon + 400 * day, 'a')], 'b', noon)).toBe(true)
  })
})
