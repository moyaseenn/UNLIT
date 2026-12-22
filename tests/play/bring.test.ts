/** A postcard that comes back into a town (src/game/postcard.ts): it only ever adds, and nobody else's card comes over a town without the question first. */
import { beforeEach, describe, expect, it, vi } from 'vitest'
const said = vi.hoisted(() => { vi.stubGlobal('location', { search: '', href: 'file:///UNLIT.html', reload: () => undefined }); return { asked: [] as string[], answer: true } })
vi.mock('../../src/game/question', () => ({ question: async (_: unknown, q: { says: string }) => { said.asked.push(q.says); return said.answer }, ask: async () => 'Esc' }))
import type { Game } from '../../src/game/game'
import { Kept } from '../../src/game/kept'
import { Postcards } from '../../src/game/postcard'
import { writeFile } from '../../src/play/file'
import { toLetters, writeCard } from '../../src/play/postcard'
import { learned, rename, typeDraft, win } from '../../src/play/progress'
import { openKeeper, type Keeper } from '../../src/play/save'

const QUAY = ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions'], MORE = ['65-sequences', '65-loops', '65-functions', '65-types', '65-arithmetic', '65-history', '65-packing']

async function town(name: string, houses: readonly string[]) {
  const keeper = await openKeeper({ calm: 0 }), told: string[] = []
  if (name) keeper.change((p, at) => rename(p, name, at))
  for (const building of houses) {
    keeper.change((p, at) => typeDraft(p, { building, light: 0 }, { code: `print("${name} ${building}")` }, at))
    keeper.change((p, at) => win(p, { building, light: 'beacon' }, null, at))
  }
  const g = { book: new Kept(keeper), titling: false, world: { island: null }, together: { say: (t: string) => void told.push(t) }, catchUp: () => undefined } as unknown as Game
  return { keeper, told, cards: new Postcards(g) }
}
const card = async (keeper: Keeper): Promise<Blob> => {
  const save = toLetters(new Uint8Array(await (await writeFile(keeper.save(), Date.now())).blob.arrayBuffer())), none = 'data:image/webp;base64,AAAA'
  return new Blob([writeCard({ picture: none, button: none, press: 'Give my town its lights back', font: 'data:font/woff2;base64,AAAA', alt: 'The Quay', line: 'Mia', save })], { type: 'text/html' })
}
const lit = (keeper: Keeper): string[] => learned(keeper.player()).sort()
const programs = (keeper: Keeper): string => JSON.stringify(Object.entries(keeper.player().buildings).map(([id, b]) => [id, Object.values(b.work).map(w => w?.draft?.v)]).sort())

beforeEach(() => { said.asked.length = 0; said.answer = true; vi.stubGlobal('localStorage', undefined); vi.stubGlobal('sessionStorage', { getItem: () => null, setItem: () => undefined }) })

describe('a postcard that comes back', () => {
  it('from somebody else asks first, and a no changes nothing at all', async () => {
    const mia = await town('Mia', QUAY), leo = await town('Leo', MORE), before = [lit(leo.keeper), programs(leo.keeper), leo.keeper.player().id]
    said.answer = false
    await leo.cards.bring(await card(mia.keeper))
    await vi.waitFor(() => expect(said.asked).toHaveLength(1))
    expect(said.asked[0]).toContain('This postcard is from Mia’s town, with 6 houses lit. Is that you?')
    await new Promise(go => setTimeout(go, 50))
    expect([lit(leo.keeper), programs(leo.keeper), leo.keeper.player().id]).toEqual(before)
    expect(leo.told).toEqual([])
  })

  it('and after a yes both towns are there, every light and every line of both', async () => {
    const mia = await town('Mia', QUAY), leo = await town('Leo', MORE), own = programs(leo.keeper)
    await leo.cards.bring(await card(mia.keeper))
    await vi.waitFor(() => expect(leo.told).toHaveLength(1))
    expect(lit(leo.keeper)).toEqual([...QUAY, ...MORE].sort())
    for (const line of [...own.matchAll(/print\([^)]*\)/g)].map(m => m[0])) expect(programs(leo.keeper)).toContain(line)
    for (const id of QUAY) expect(programs(leo.keeper)).toContain(`Mia ${id}`)
  })

  it('to the one it belongs to isn’t asked about, and says so when everything is there', async () => {
    const mia = await town('Mia', QUAY), old = await card(mia.keeper)
    mia.keeper.change((p, at) => win(p, { building: '65-loops', light: 'beacon' }, null, at))
    await mia.cards.bring(old)
    expect(said.asked).toEqual([])
    expect(lit(mia.keeper)).toEqual([...QUAY, '65-loops'].sort())
    expect(mia.told).toEqual(['Everything on that postcard is here already.'])
  })

  it('onto a laptop where nobody has played yet brings everything without a question', async () => {
    const mia = await town('Mia', QUAY), empty = await town('', [])
    await empty.cards.bring(await card(mia.keeper))
    expect(said.asked).toEqual([])
    expect(lit(empty.keeper)).toEqual([...QUAY].sort())
    expect(empty.told[0]).toContain('Your 6 houses are lit again')
  })

  it('and somebody who has only told their name yet is asked, because it could be a brother', async () => {
    const mia = await town('Mia', QUAY), sam = await town('Sam', [])
    said.answer = false
    await sam.cards.bring(await card(mia.keeper))
    await vi.waitFor(() => expect(said.asked).toHaveLength(1))
    expect(lit(sam.keeper)).toEqual([])
  })
})
