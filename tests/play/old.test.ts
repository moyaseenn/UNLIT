/**
 * Every version of the game so far has left saves in tests/play/old, written by
 * that version itself, together with what it said was in them. This version has
 * to open all of them with everything still there.
 *
 * When this is red, somebody's lights would go out with the next version. The
 * message says what to do. What never helps is to change or delete a file in
 * tests/play/old: the same save lies on a real laptop, and there nobody can.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { road, walk } from '../../src/content/path'
import { isObject } from '../../src/play/join'
import { HOUSES, STREETS, today } from '../../src/play/moved'
import { joinAll, packLines, unpack, unpackLines } from '../../src/play/pack'
import { findPlayer, type Save } from '../../src/play/progress'
import { streetId } from '../../src/play/streets'
import type { Keeper } from '../../src/play/save'
import type { Shape } from '../../src/world/shape'
import { canon, playedSave, rngFrom } from './random'

vi.stubGlobal('location', { search: '' })
const { Kept } = await import('../../src/game/kept')

/** One save as an older version left it, and what that version said about it. */
interface Old {
  /** the version, and when it was made */
  from: string
  when: string
  what: string
  road: { island: string; name: string; lessons: string[]; street?: string }[]
  must: {
    id: string
    name: string
    houses: Record<string, number>
    mine: Record<string, number>
    answers: Record<string, (Shape | null)[]>
    drafts: Record<string, string>
    gates: string[]
    seen: string[]
    stand: { island: string; lot: string; x: number; y: number } | null
  }
  rows: Record<string, string>
}

const here = new URL('./old/', import.meta.url)
const files = readdirSync(here).filter(f => f.endsWith('.json')).sort()
const read = (file: string): Old => JSON.parse(readFileSync(new URL(file, here), 'utf8')) as Old
const open = (old: Old): Save => joinAll(Object.entries(old.rows).map(([key, row]) => {
  const found = unpack(row)
  expect(found.kind, `the row ${key}`).toBe('save')
  return (found as { save: Save }).save
}))
/** The save through the same eyes as the game. */
const bookOf = (save: Save, id: string) => new Kept({ player: () => findPlayer(save, id)! } as unknown as Keeper)

/** What was in there and isn't any more, or is different now. What carries a date may only have been replaced by something later. */
function lost(was: unknown, now: unknown, path = ''): string[] {
  if (Array.isArray(was)) return Array.isArray(now) && now.length >= was.length ? was.flatMap((x, i) => lost(x, now[i], `${path}[${i}]`)) : [path]
  // a house's name can also be the value: where somebody stands, or where a moth came from
  if (!isObject(was)) return was === now || (typeof was === 'string' && today(was) === now) || (path.endsWith('/last') && Number(now) >= Number(was)) ? [] : [`${path}: ${JSON.stringify(was)} is ${JSON.stringify(now)} now`]
  if (!isObject(now)) return [path]
  return 'v' in was && Number(now.t) > Number(was.t) ? [] : Object.entries(was).flatMap(([key, x]) => lost(x, now[today(key)], `${path}/${key}`))
}
const body = (row: string): unknown => JSON.parse(row.slice(row.indexOf('{')))

it('there are saves of more than one version', () => {
  expect(files.length).toBeGreaterThan(5)
})

describe.each(files)('%s', file => {
  const old = read(file), { must } = old, save = open(old), book = bookOf(save, must.id)

  it('has every house on the road, or a line in src/play/moved.ts that says where it went', () => {
    for (const id of new Set([...Object.keys(must.houses), ...old.road.flatMap(r => r.lessons)])) {
      if (HOUSES[id] === null) continue
      expect(
        walk.includes(today(id)),
        `\n\n${id} isn't on the road any more, and everybody who has lit it would see it dark.\n`
          + `If it has another name now, src/play/moved.ts needs one line:   '${id}': '<its name today>',\n`
          + `If it's gone on purpose:                                       '${id}': null,\n`,
      ).toBe(true)
    }
  })

  it('has every gate at the same street', () => {
    for (const isle of new Set(old.road.map(r => r.island))) {
      const then = old.road.filter(r => r.island === isle), now = road.filter(r => r.island === isle)
      then.forEach((street, i) => {
        const name = street.street ?? `${isle}/${i}`, still = street.lessons.filter(id => HOUSES[id] !== null).map(id => today(id))
        const shared = now.map(r => r.lessons.filter(id => still.includes(id)).length), most = Math.max(...shared), at = shared.indexOf(most)
        // a street that was split or emptied goes on where most of its houses are
        if (most === 0) return
        expect(
          now.map((_, n) => streetId(isle as never, n))[at],
          `\n\nSaves call "${street.name}" ${name}. Most of its houses stand in street ${at + 1} of ${isle} today ("${now[at]!.name}"), and its gate would close.\n`
            + `src/play/moved.ts needs the whole island in STREETS, with ${name.split('/')[1]} at place ${at + 1}. A new street gets the next number nobody has had.\n`,
        ).toBe(name)
        if (must.gates.includes(`${isle}-${i + 1}`)) expect(book.beaten(`${isle}-${at + 1}`), `the gate of ${street.name}`).toBe(true)
      })
    }
  })

  it('has every light, every answer on the walls and every program', () => {
    for (const [id, level] of Object.entries(must.houses)) if (HOUSES[id] !== null) expect(book.level(today(id)), `the lights of ${id}`).toBeGreaterThanOrEqual(level)
    for (const [id, level] of Object.entries(must.mine)) if (HOUSES[id] !== null) expect(book.mine(today(id)), `the player's own lights of ${id}`).toBeGreaterThanOrEqual(level)
    for (const [id, answers] of Object.entries(must.answers)) if (HOUSES[id] !== null) expect(book.answers(today(id)), `what stands on the walls of ${id}`).toEqual(answers)
    for (const [id, code] of Object.entries(must.drafts)) if (HOUSES[id.split('/')[0]!] !== null) expect(book.draft(today(id)), `the program ${id}`).toBe(code)
    for (const what of must.seen) expect(book.seen(today(what)), what).toBe(true)
  })

  it('knows who it was and where they stopped', () => {
    const p = findPlayer(save, must.id)!
    expect(p.name.v).toBe(must.name)
    if (!must.stand) return
    expect(book.stand()).toEqual({ ...must.stand, lot: today(must.stand.lot) })
    expect(road.map(r => r.island), `the island ${must.stand.island}, where they stand`).toContain(must.stand.island)
  })

  it('goes back into a save with not one thing missing', () => {
    const again = (unpackLines(packLines(save)) as { save: Save }).save
    expect(canon(again)).toBe(canon(save))
    for (const [key, row] of Object.entries(old.rows)) expect(lost(body(row), save), `in the row ${key}`).toEqual([])
  })
})

/**
 * And the other way round. Somebody can always open an older file by accident: it lies in the same Downloads folder. These are the
 * saving parts of older versions, exactly as they were (node tools/watch/old-reader.mjs makes one). They read what this version writes,
 * write it down again, and this version has to find everything in it.
 */
describe.each(readdirSync(here).filter(f => f.endsWith('.mjs')).sort())('the older game %s', file => {
  it('hands everything on that this version writes', async () => {
    const older = (await import(/* @vite-ignore */ new URL(file, here).href)) as { unpackLines: typeof unpackLines; packLines: typeof packLines }
    const played = playedSave(rngFrom(7), 3, 900, Date.UTC(2026, 11, 23))
    for (const save of [played, ...files.filter(f => f.includes('ten houses') || f.includes('every house')).map(f => open(read(f)))]) {
      const there = older.unpackLines(packLines(save))
      expect(there.kind).toBe('save')
      const back = (unpackLines(older.packLines((there as { save: Save }).save)) as { save: Save }).save
      expect(lost(JSON.parse(JSON.stringify(save)), back), 'an older game drops this. A new thing belongs in a field of its own beside the old ones, not inside a value that is kept as a whole (see player.ts)').toEqual([])
    }
  })
})

it('has no line for a house that is still on the road, because an id is never used twice', () => {
  for (const id of Object.keys(HOUSES)) expect(walk, `${id} is in src/play/moved.ts, so nothing else may ever have that name`).not.toContain(id)
  for (const [isle, numbers] of Object.entries(STREETS)) {
    expect(new Set(numbers).size, `two streets of ${isle} have the same number in src/play/moved.ts`).toBe(numbers.length)
    expect(numbers.length, `src/play/moved.ts has to count every street of ${isle}`).toBe(road.filter(r => r.island === isle).length)
  }
})
