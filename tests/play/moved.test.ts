/** A house that has another name today, a street that went in between, and values a newer game wrote: nothing of it may get lost. */
import { describe, expect, it, vi } from 'vitest'

// The list in the game is short or empty, so the tests bring their own. Every reader of a save sees this one.
vi.mock('../../src/play/moved', async real => {
  const it = await real<typeof import('../../src/play/moved')>()
  const HOUSES = { '65-old': '65-older', '65-older': '65-new', '65-gone': null, '65-a': '65-b', '65-b': '65-a' }
  const STREETS = { saltwick: [0, 1, 6, 2, 3, 4, 5] }
  return { ...it, HOUSES, STREETS, today: (name: string) => it.today(name, HOUSES), streetInSave: (isle: string, n: number) => it.streetInSave(isle, n, STREETS) }
})

import { today } from '../../src/play/moved'
import { allRows, pack, packLines, rowOf, unpack, unpackLines } from '../../src/play/pack'
import { beatGate, buildingOf, draftOf, earned, learned, merge, readSave, signOf, streetGlow, typeDraft, win, type Player, type Save } from '../../src/play/progress'
import { CITY, streetId, streetsOf } from '../../src/play/streets'
import { canon } from './random'

const at = (now: number) => ({ now, who: 'd1.0' })
const only = (save: Save): Player => Object.values(save.players)[0]!
const again = (save: Save): Save => (unpackLines(packLines(save)) as { save: Save }).save
const mia = { id: 'p', name: { v: 'Mia', t: 1 } }
const sign = { v: { kind: 'text', rows: [[{ text: 'LIGHT' }]] }, t: 7 }

describe('a house with another name', () => {
  const raw = {
    v: 1,
    players: {
      p: {
        ...mia,
        buildings: { '65-old': { lights: { 0: { at: 5, how: 'alone' }, beacon: { at: 9, how: 'alone' } }, work: { 1: { draft: { v: { code: 'print("half' }, t: 8 } } }, signs: { 0: sign } } },
        paid: { '65-old/0': 10, '65-old/beacon': 30, 'gate/saltwick/0': 5 },
        beats: { opening: 1, '65-old/said': 2 },
        pieces: { '65-old/mine': { v: { name: '', code: 'x = 1' }, t: 3 } },
        stand: { v: { island: 'saltwick', lot: '65-old', x: 1, y: 2 }, t: 4 },
      },
    },
  }

  it('takes everything along, also over two new names', () => {
    const p = only(readSave(raw)!)
    expect(Object.keys(p.buildings)).toEqual(['65-new'])
    expect(buildingOf(p, '65-new').lights).toMatchObject({ 0: { at: 5 }, beacon: { at: 9 } })
    expect(draftOf(p, { building: '65-new', light: 1 })?.code).toBe('print("half')
    expect(signOf(p, { building: '65-new', light: 0 })).toEqual(sign.v)
    expect(p.stand?.v.lot).toBe('65-new')
    expect(Object.keys(p.beats).sort()).toEqual(['65-new/said', 'opening'])
    expect(Object.keys(p.pieces)).toEqual(['65-new/mine'])
    // counted once, and paid once
    expect(learned(p)).toEqual(['65-new'])
    expect(earned(p)).toBe(45)
    expect(win(p, { building: '65-new', light: 0 }, null, at(20)).embers).toBe(0)
  })

  it('joins what was done under both names, in whatever order they are read', () => {
    const later = { v: 1, players: { p: { ...mia, buildings: { '65-new': { lights: { 1: { at: 12, how: 'alone' } } }, '65-older': { lights: { 2: { at: 11, how: 'alone' } } } } } } }
    const [a, b] = [readSave(raw)!, readSave(later)!]
    for (const both of [merge(a, b), merge(b, a)]) expect(Object.keys(buildingOf(only(both), '65-new').lights)).toEqual(['0', '1', '2', 'beacon'])
    expect(canon(merge(a, b))).toBe(canon(merge(b, a)))
    // and reading it once more changes nothing
    expect(canon(again(merge(a, b)))).toBe(canon(merge(a, b)))
  })

  it('is found by the old name of its row too, so a damaged one is written over with what is known', () => {
    const save = readSave(raw)!
    expect(pack(rowOf(save, 'p/65-old')!)).toBe(pack(rowOf(save, 'p/65-new')!))
    expect([...allRows(save).keys()].filter(key => key !== '/')).toEqual(['p', 'p/65-new'])
  })

  it('stays in the save when it is gone on purpose, and a circle in the list hangs nothing up', () => {
    const p = only(again(readSave({ v: 1, players: { p: { ...mia, buildings: { '65-gone': { lights: { beacon: { at: 5, how: 'alone' } } } } } } })!))
    expect(buildingOf(p, '65-gone').lights.beacon?.at).toBe(5)
    expect(['65-a', '65-b']).toContain(today('65-a'))
    expect(today('65-strings/1')).toBe('65-strings/1')
    expect(today('65-older/1')).toBe('65-new/1')
  })
})

describe('a street between two others', () => {
  it('leaves every gate with the street it belonged to', () => {
    expect(streetsOf(CITY, 'saltwick')).toEqual(['saltwick/0', 'saltwick/1', 'saltwick/6', 'saltwick/2', 'saltwick/3', 'saltwick/4'])
    expect(streetId('deepwick', 1)).toBe('deepwick/1')
    // the third gate of the old town is the fourth one now
    const p = only(readSave({ v: 1, players: { p: { ...mia, gates: { 'saltwick/2': 5 } } } })!)
    expect([0, 1, 2, 3].map(n => streetGlow(p, CITY, streetId('saltwick', n)).gatesOpen)).toEqual([0, 0, 0, 1])
    expect(beatGate(p, CITY, streetId('saltwick', 2), at(9), []).player.gates).toEqual({ 'saltwick/2': 5, 'saltwick/6': 9 })
  })
})

describe('an older game that opens what a newer one wrote', () => {
  const newer = {
    v: 1, moon: 4,
    players: {
      p: {
        ...mia, name: { v: 'Mia', t: 1, by: 'd2' }, badge: { a: 1 },
        buildings: {
          '65-loops': {
            lights: { 0: { at: 5, how: 'alone', with: 'q' }, 3: { at: 6, how: 'alone' } },
            work: { 0: { draft: { v: { code: 'x', font: 'big' }, t: 8, from: 'd2' }, best: { py: { lines: { n: 4, at: 5, note: 'neat' } } } } },
            signs: { 0: { v: { kind: 'wheel', turns: 3, spokes: [1, 2] }, t: 9 }, 1: { v: { kind: 'text', glow: 2, rows: [[{ text: 'A', tilt: 5 }]] }, t: 9 } },
          },
        },
        pieces: { lamp: { v: { name: 'Lamp', code: 'x', colour: 'red' }, t: 3 } },
        stand: { v: { island: 'saltwick', lot: '65-loops', x: 1, y: 2, facing: -1 }, t: 4 },
        moths: { hawk: { hatch: { line: 'x = 1', building: '65-old', at: 5, wind: 2 } } },
      },
    },
  }

  it('hands every bit of it on, also after writing the row itself', () => {
    const p = only(again(readSave(newer)!))
    expect(p).toMatchObject({
      name: { by: 'd2' }, badge: { a: 1 }, pieces: { lamp: { v: { colour: 'red' } } }, stand: { v: { facing: -1 } }, moths: { hawk: { hatch: { wind: 2, building: '65-new' } } },
      buildings: { '65-loops': { lights: { 0: { with: 'q' }, 3: { at: 6 } }, work: { 0: { draft: { v: { font: 'big' }, from: 'd2' }, best: { py: { lines: { note: 'neat' } } } } }, signs: newer.players.p.buildings['65-loops'].signs } },
    })
    expect(readSave(newer)).toMatchObject({ moon: 4 })
    // played on in the older game: the row is written again, and only what was changed is new
    const on = win(typeDraft(p, { building: '65-loops', light: 1 }, { code: 'y' }, at(20)), { building: '65-loops', light: 1 }, null, at(21)).player
    const back = only((unpack(pack({ v: 1, players: { p: on }, met: {} })) as { save: Save }).save)
    expect(back.buildings['65-loops']).toMatchObject({ work: { 0: { draft: { v: { font: 'big' } } } }, signs: { 0: { v: { kind: 'wheel', turns: 3 } } } })
  })

  it('shows no answer of a kind it has no walls for', () => {
    const p = only(readSave(newer)!)
    expect(signOf(p, { building: '65-loops', light: 0 })).toBeNull()
    expect(signOf(p, { building: '65-loops', light: 1 })?.rows).toEqual([[{ text: 'A', tilt: 5 }]])
  })
})
