import { beforeAll, expect, it, vi } from 'vitest'
import { carryOver, dueTonight, hangSign, learned, newPlayer, win, type At, type Step } from '../src/play/progress'
import { CITY } from '../src/play/streets'
import type { Player } from '../src/play/player'
import { Scratch, type Book } from '../src/game/book'
import type { Shape } from '../src/world/shape'

/** What only the other one of the two has lit stays dark here until this player lights it too (Mo, 31). */
const at: At = { now: Date.UTC(2026, 11, 24, 20), who: 'desk0000' }
const says = (text: string): Shape => ({ kind: 'text', rows: [[...text].map(t => ({ text: t }))] })
const step = (light: Step['light']): Step => ({ building: '65-conditions', light })
let Kept: typeof import('../src/game/kept').Kept
beforeAll(async () => { vi.stubGlobal('location', { search: '' }); ({ Kept } = await import('../src/game/kept')) })
const sits = (p: Player): { book: Book; me: () => Player } => {
  let me = p; const keeper = { player: () => me, change: (f: (p: Player, a: At) => Player | { player: Player }) => { const r = f(me, at); me = 'player' in r ? r.player : r; return r } }
  return { book: new Kept(keeper as never), me: () => me }
}
const nobody = (): Player => newPlayer('mia00000', 'Mia', {}, at)

it('a light of the other one lights nothing here and writes nothing down', () => {
  const { book, me } = sits(nobody()), was = me()
  for (const c of [0, 1, 2, 3]) book.share('65-conditions', c, says('MO'))
  expect(book.level('65-conditions')).toBe(0); expect(book.answers('65-conditions').filter(Boolean)).toEqual([]); expect(me()).toEqual(was)
})
it('lights of the other one that an older game wrote down are dark, and our own stay on', () => {
  let p = win(nobody(), step(0), null, at).player
  for (const light of [0, 1, 2, 'beacon'] as const) p = carryOver(hangSign(p, step(light), says('MO'), at), { lights: [step(light)], gates: [] }, at).player
  const { book } = sits(p); expect(book.level('65-conditions')).toBe(1); expect(book.mine('65-conditions')).toBe(1)
  book.win('65-conditions', 1, says('MIA'), ''); expect(book.level('65-conditions')).toBe(2)
})
it('where both have lit it, the words of both can hang', () => {
  for (const book of [sits(nobody()).book, new Scratch()]) {
    book.win('65-conditions', 0, says('MIA'), ''); book.share('65-conditions', 0, says('MIA MO')); book.share('65-conditions', 1, says('MO'))
    expect(book.level('65-conditions')).toBe(1); expect(book.answers('65-conditions')[0]).toEqual(says('MIA MO')); expect(book.answers('65-conditions')[1] ?? null).toBeNull()
  }
})
it('and it counts nowhere: not on the postcard, and it takes no evening visitor away from a house of ours', () => {
  const days = (n: number): At => ({ ...at, now: at.now - n * 86_400_000 }), whole = (building: string): Step[] => ([0, 1, 2, 'beacon'] as const).map(light => ({ building, light })); let p = nobody()
  for (const building of ['65-first', '65-names', '65-strings', '65-variables', '65-booleans']) p = carryOver(p, { lights: whole(building), gates: [] }, days(15)).player
  for (const s of whole('65-conditions')) p = win(p, s, null, days(10)).player
  expect(learned(p)).toEqual(['65-conditions']); expect(dueTonight(p, CITY, at.now).map(d => d.building)).toEqual(['65-conditions'])
})
