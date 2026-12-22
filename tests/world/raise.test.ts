/**
 * A helper beside the game builds the houses (src/world/raise.worker.ts). What it brings has to be exactly what
 * the game would have built itself: the same corners in the same places, and the same paint on every one of
 * them, although paints get their numbers over there in another order.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Answer } from '../../src/world/raise.worker'

type Rows = [string, ArrayLike<number>, number, boolean][]
const row = (r: Rows, name: string) => r.find(q => q[0] === name)![1]
let ask: (island: 'saltwick' | 'deepwick', i: number) => Answer, ours: typeof import('../../src/world/ready') & typeof import('../../src/world/island') & typeof import('../../src/world/islands') & typeof import('../../src/render/paint/colours') & typeof import('../../src/render/paint/own')

beforeAll(async () => {
  let last: Answer | undefined; const there = { postMessage: (m: Answer) => { last = m } } as unknown as { onmessage(e: unknown): void }
  vi.stubGlobal('self', there); await import('../../src/world/raise.worker'); ask = (island, i) => { there.onmessage({ data: { id: 1, island, i, painted: true } }); return last! }
  vi.resetModules() // from here on everything is loaded a second time, like on the page: its paints get their own numbers
  const all = await Promise.all([import('../../src/world/ready'), import('../../src/world/island'), import('../../src/world/islands'), import('../../src/render/paint/colours'), import('../../src/render/paint/own')]); ours = Object.assign({}, ...all)
  for (const c of ['#123456', '#654321', '#3a5a7a']) ours.paint(c) // and somebody on the page asked for other paints first
}, 170_000)

describe('the helper beside the game', () => {
  for (const [island, i] of [['saltwick', 5], ['saltwick', 6], ['saltwick', 9], ['saltwick', 2], ['deepwick', 5]] as const) it(`builds place ${i} of ${island} like the game does`, () => {
    const a = ask(island, i); if ('error' in a) throw new Error(a.error)
    const mine = ours.ready(ours.build(ours.islands[island](), i, true)), paints: number[] = [], owners: number[] = [], theirs = structuredClone(a.built)
    for (const [name, n] of a.paints) paints[n] = ours.paintOf(name); for (const [name, n] of a.owners) owners[n] = ours.ownNumber(name)
    ours.renumber(theirs, paints, owners); expect(theirs.notes).toEqual({ ...mine.notes })
    for (const part of ['town', 'paint', 'marks'] as const) {
      const x = theirs[part], y = mine[part]; expect(!!x, part).toBe(!!y); if (!x || !y) continue
      expect(x.faces.length).toBe(y.faces.length); expect(x.ball).toEqual(y.ball); expect(x.box).toEqual(y.box); expect(x.cuts).toEqual(y.cuts)
      for (const name of ['position', 'aUV', 'aS']) expect(row(x.rows, name), `${part} ${name}`).toEqual(row(y.rows, name))
      // aA is paint, place, piece, pattern. The number of a piece only says where one ends and the next begins, so it may be another one
      const p = row(x.rows, 'aA'), q = row(y.rows, 'aA'); for (let k = 0; k < p.length; k++) if (k % 4 !== 2 && p[k] !== q[k]) throw new Error(`${part}: corner ${k >> 2} has ${p[k]} where the game has ${q[k]} (${['paint', 'place', 'piece', 'pattern'][k % 4]})`)
    }
  }, 170_000)
})
