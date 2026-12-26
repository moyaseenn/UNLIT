/** Two laptops with real saves, a line between them that needs no network, and a drawer that is only a Map. */
import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Link } from '../../src/net/room'
import { hall, type Hall } from '../../src/net/loopback'
import { Friends, type Drawer, type Town } from '../../src/play/friends'
import { Keepsake, type Offer } from '../../src/play/keepsake'
import { allRows, joinAll, pack, unpackLines, type RowKey } from '../../src/play/pack'
import { EMPTY_SAVE, merge, type Player, type Save } from '../../src/play/player'
import { carryOver, draftOf, hangSign, learned, ownLights, rename, seeBeat, typeDraft, win, type Step } from '../../src/play/progress'
import { openKeeper, type Keeper } from '../../src/play/save'
import { canon } from './random'

const WORDS = 'amber-otter-47'
const drawer = (): Drawer & { all: Map<string, { town: Town; rows: Map<RowKey, string> }> } => {
  const all = new Map<string, { town: Town; rows: Map<RowKey, string> }>()
  return {
    all,
    towns: async () => [...all.values()].map(x => x.town),
    rows: async (id, keys) => { const rows = all.get(id)?.rows ?? new Map<RowKey, string>(); return keys ? new Map([...keys].flatMap(k => (rows.has(k) ? [[k, rows.get(k)!]] : []))) : new Map(rows) },
    put: async (town, rows) => { all.set(town.id, { town, rows: new Map([...(all.get(town.id)?.rows ?? []), ...rows]) }) },
  }
}

interface Laptop { keeper: Keeper; drawer: ReturnType<typeof drawer>; link: Link; keepsake: Keepsake; asked: Offer[]; back: Offer[]; sent: string[]; says: boolean; thinks?: Promise<void> }
const wait = (ms: number) => new Promise(go => setTimeout(go, ms))
const until = async (test: () => boolean, ms = 4000) => { for (const end = Date.now() + ms; !test(); await wait(5)) if (Date.now() > end) throw new Error('it never happened') }

let room: Hall
const open: Laptop[] = []
beforeEach(() => {
  room = hall({ delay: 3 })
  // Two windows of one browser tell each other everything over this. These are two laptops, so it must not help here.
  vi.stubGlobal('BroadcastChannel', undefined)
  const kept = new Map<string, string>() // what this window remembers: "no, that's not me"
  vi.stubGlobal('localStorage', undefined) // the keeper itself has nothing to write on in here
  vi.stubGlobal('sessionStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) })
})
afterEach(async () => { for (const l of open.splice(0)) { l.link.leave(); await l.keeper.close() } vi.unstubAllGlobals() })

/** Ids are thrown like dice, and when two of them turn out to be one person the smaller one stays. So whatever has to do with that is tried in both orders. */
type Half = 'low' | 'high'
const ORDERS: [Half, Half][] = [['low', 'high'], ['high', 'low']]

/** Sit down at a laptop and walk into the room. `kept` is what lies in its drawer from before. */
async function sit(name: string, play?: (keeper: Keeper) => void, kept = drawer(), answer = true, half?: Half): Promise<Laptop> {
  let keeper = await openKeeper({ calm: 0 })
  while (half && (keeper.player().id < 'g') !== (half === 'low')) { await keeper.close(); keeper = await openKeeper({ calm: 0 }) }
  if (name) keeper.change((p, at) => rename(p, name, at))
  play?.(keeper)
  const laptop: Laptop = { keeper, drawer: kept, link: null!, keepsake: null!, asked: [], back: [], sent: [], says: answer }
  const real = room.join(WORDS, { name: name || 'friend', look: {}, player: keeper.player().id }, { id: `seat-${open.length}-${Math.random().toString(36).slice(2, 8)}` })
  laptop.link = real
  const host = {
    me: (): Player => keeper.player(),
    add: (rows: Save) => keeper.changeSave(save => merge(save, rows)),
    bring: (town: Save, id: string) => keeper.bringIn(town, id),
    isItYou: async (town: Offer) => { laptop.asked.push(town); await laptop.thinks; return laptop.says },
    back: (town: Offer) => void laptop.back.push(town),
  }
  const line = { on: real.on.bind(real), send: <T>(type: string, data: T, to?: string) => { laptop.sent.push(type); real.send(type, data, to) } }
  laptop.keepsake = new Keepsake(host, new Friends(kept), line)
  // The game notices somebody a moment later than the line does, and one of them sooner than the other.
  let met = ''
  real.onPeer(all => { const p = all.find(q => !q.away); if (!p || met === `${p.id} ${p.since}`) return; met = `${p.id} ${p.since}`; setTimeout(() => void laptop.keepsake.meet(p.id), Math.random() * 60) })
  open.push(laptop)
  return laptop
}
const lights = (...houses: string[]) => (keeper: Keeper) => {
  keeper.change((p, at) => seeBeat(p, 'opening', at))
  for (const building of houses) {
    const step: Step = { building, light: 0 }
    keeper.change((p, at) => typeDraft(p, step, { code: `print("${building}")` }, at))
    keeper.change((p, at) => hangSign(p, step, { kind: 'text', rows: [[{ text: 'A' }]] }, at))
    keeper.change((p, at) => win(p, { building, light: 'beacon' }, null, at))
  }
}
const town = (p: Player): Save => ({ ...EMPTY_SAVE, players: { [p.id]: p } })
const keptOf = (l: Laptop, id: string): Save => joinAll([...(l.drawer.all.get(id)?.rows.values() ?? [])].map(text => { const u = unpackLines(text); return 'save' in u && u.save ? u.save : EMPTY_SAVE }))
/** Everything of a player, in the same words whatever way it came. */
const whole = (save: Save) => canon(Object.values(save.players).map(p => ({ ...p, ids: {}, id: '' })))

describe('two who play together', () => {
  it('each keep the whole town of the other one', async () => {
    const mo = await sit('Mo', lights('65-strings', '65-names')), mia = await sit('Mia', lights('65-loops'))
    await until(() => mo.drawer.all.size === 1 && mia.drawer.all.size === 1)
    const [a, b] = [mo.keeper.player(), mia.keeper.player()]
    expect(whole(keptOf(mo, b.id))).toBe(whole(town(b)))
    expect(whole(keptOf(mia, a.id))).toBe(whole(town(a)))
    expect(mia.drawer.all.get(a.id)!.town).toMatchObject({ name: 'Mo', lit: 2 })
    // nobody was asked anything, and nobody got something that isn't theirs
    expect([mo.asked, mia.asked, mo.back, mia.back]).toEqual([[], [], [], []])
    expect(learned(b)).toEqual(['65-loops'])
  })

  it('hear about every new light, and only about what is new', async () => {
    const mo = await sit('Mo', lights('65-strings')), mia = await sit('Mia', lights('65-strings'))
    await until(() => mo.drawer.all.size === 1 && mia.drawer.all.size === 1)
    const before = mia.sent.length
    await mia.keepsake.share()
    expect(mia.sent.length).toBe(before)
    lights('65-names')(mia.keeper)
    await mia.keepsake.share()
    const id = mia.keeper.player().id
    await until(() => mo.drawer.all.get(id)!.town.lit === 2)
    expect(whole(keptOf(mo, id))).toBe(whole(town(mia.keeper.player())))
    expect(mia.sent.slice(before)).toEqual(['rows'])
  })

  it('have the rest after one of them was away and played alone', async () => {
    const mo = await sit('Mo', lights('65-strings')), mia = await sit('Mia', lights('65-strings'))
    await until(() => mo.drawer.all.size === 1)
    room.cut()
    lights('65-names', '65-loops')(mia.keeper)
    room.mend()
    await wait(50)
    await mia.keepsake.share()
    const id = mia.keeper.player().id
    await until(() => mo.drawer.all.get(id)!.town.lit === 3)
    expect(whole(keptOf(mo, id))).toBe(whole(town(mia.keeper.player())))
  })
})

describe('somebody comes with an empty town', () => {
  /** Mo's laptop after an evening with Mia. */
  async function evening(): Promise<{ kept: ReturnType<typeof drawer>; mia: Player }> {
    const mo = await sit('Mo', lights('65-strings')), mia = await sit('Mia', lights('65-strings', '65-names', '65-loops'))
    await until(() => mo.drawer.all.size === 1 && mia.drawer.all.size === 1)
    const out = { kept: mo.drawer, mia: mia.keeper.player() }
    for (const l of open.splice(0)) { l.link.leave(); await l.keeper.close() }
    return out
  }

  it('and gets it back without a question when the name is the same', async () => {
    const { kept, mia } = await evening()
    const mo = await sit('Mo', lights('65-strings'), kept), again = await sit('mia')
    expect(ownLights(again.keeper.player())).toBe(0)
    await until(() => again.back.length > 0)
    const now = again.keeper.player()
    expect(again.asked).toEqual([])
    expect(learned(now).sort()).toEqual(['65-loops', '65-names', '65-strings'])
    expect(ownLights(now)).toBe(ownLights(mia))
    expect(draftOf(now, { building: '65-loops', light: 0 })!.code).toBe('print("65-loops")')
    expect(now.beats.opening).toBe(mia.beats.opening)
    expect(again.back).toMatchObject([{ name: 'Mia', lit: 3 }])
    // and what they light from now on is kept for the same person again, whatever id they have now
    lights('65-first')(again.keeper)
    await again.keepsake.share()
    await until(() => [...mo.drawer.all.values()].some(x => x.town.lit === 4))
  })

  it('and keeps what they have lit in the meantime', async () => {
    const { kept } = await evening()
    await sit('Mo', undefined, kept)
    const again = await sit('Mia', lights('65-first'))
    await until(() => again.back.length > 0)
    // Not empty any more, so there was a question.
    expect(again.asked).toMatchObject([{ name: 'Mia', lit: 3 }])
    expect(learned(again.keeper.player()).sort()).toEqual(['65-first', '65-loops', '65-names', '65-strings'])
    expect(again.keeper.players()).toHaveLength(1)
  })

  it('and is asked when nobody knows the name, and not asked again after a no', async () => {
    const { kept } = await evening()
    await sit('Mo', undefined, kept)
    const brother = await sit('', undefined, drawer(), false)
    await until(() => brother.keepsake.settled === true)
    expect(brother.asked).toMatchObject([{ name: 'Mia', lit: 3 }])
    expect(learned(brother.keeper.player())).toEqual([])
    await brother.keepsake.hello()
    await wait(80)
    expect(brother.asked).toHaveLength(1)
  })

  it('and is asked only once, also when the line breaks while they think about it', async () => {
    const { kept, mia } = await evening()
    const mo = await sit('Mo', undefined, kept), again = await sit('Mimi')
    let decided: () => void = () => undefined
    again.thinks = new Promise(ok => { decided = ok })
    const once = async (): Promise<void> => { void mo.keepsake.meet(again.link.me); void again.keepsake.meet(mo.link.me); await wait(120) }
    await until(() => again.asked.length > 0)
    await once(); await once()
    decided()
    await until(() => learned(again.keeper.player()).length === 3)
    await once()
    expect(again.asked).toMatchObject([{ id: mia.id, name: 'Mia', lit: 3 }])
    expect(again.back).toHaveLength(1)
    expect(again.keepsake.settled).toBe(true)
  })

  it('and hears about the town with the most work in it first, and after a yes about no other one', async () => {
    const { kept, mia } = await evening()
    // Leo played along for a while: three houses are lit for him, but he hasn't done a single one of them
    const mo = await sit('Mo', undefined, kept), leo = await sit('Leo', keeper => { keeper.change((p, at) => carryOver(p, { lights: ['65-first', '65-booleans', '65-types'].map(building => ({ building, light: 'beacon' as const })), gates: [] }, at)) }, drawer(), false)
    await until(() => kept.all.size === 2 && leo.keepsake.settled === true)
    for (const l of open.splice(0)) { l.link.leave(); await l.keeper.close() }
    expect([...kept.all.values()].map(t => t.town.lit)).toEqual([3, 0]) // (what only the other one has lit is dark in his town, so nobody counts it)
    sessionStorage.setItem('unlit/not-me', '[]') // another window
    await sit('Mo', undefined, kept)
    const again = await sit('Mimi')
    await until(() => learned(again.keeper.player()).length >= 3 && again.keepsake.settled === true)
    await again.keepsake.hello()
    await wait(120)
    expect(again.asked).toMatchObject([{ id: mia.id, name: 'Mia' }])
    expect(again.asked).toHaveLength(1)
    expect(mo.asked).toEqual([])
  })

  it('and is asked as well when they have begun again under another name', async () => {
    const { kept } = await evening()
    await sit('Mo', undefined, kept)
    const again = await sit('Mimi', lights('65-first'))
    await until(() => again.back.length > 0)
    expect(again.asked).toMatchObject([{ name: 'Mia', lit: 3 }])
    expect(learned(again.keeper.player()).sort()).toEqual(['65-first', '65-loops', '65-names', '65-strings'])
    expect(again.keeper.player().name.v).toBe('Mimi')
  })

  it('and somebody else with a town of their own is left alone', async () => {
    const { kept } = await evening()
    await sit('Mo', undefined, kept)
    const yusuf = await sit('Yusuf', keeper => { lights('65-first')(keeper); for (const light of [0, 1, 2, 'beacon'] as const) keeper.change((p, at) => win(p, { building: '65-loops', light }, null, at)) })
    await until(() => yusuf.keepsake.settled === true)
    expect([yusuf.asked, yusuf.back]).toEqual([[], []])
    expect(learned(yusuf.keeper.player()).sort()).toEqual(['65-first', '65-loops'])
  })
})

describe('odd evenings', () => {
  it('somebody who lost a few houses gets exactly those back', async () => {
    const mo = await sit('Mo', lights('65-strings')), mia = await sit('Mia', lights('65-strings', '65-names', '65-loops'))
    await until(() => mo.drawer.all.size === 1 && mia.drawer.all.size === 1)
    const all = mia.keeper.player(), kept = mo.drawer
    for (const l of open.splice(0)) { l.link.leave(); await l.keeper.close() }
    await sit('Mo', undefined, kept)
    const { '65-names': _, ...others } = all.buildings
    const hurt = await sit('', keeper => keeper.changeSave(save => merge(save, town({ ...all, buildings: { ...others, '65-loops': { ...all.buildings['65-loops']!, lights: {} } } }))))
    // the same id as before, only with less in it
    await hurt.keeper.bringIn(EMPTY_SAVE, all.id)
    await hurt.keepsake.hello()
    await until(() => learned(hurt.keeper.player()).length === 3)
    expect(whole(town(hurt.keeper.player()))).toContain('65-names')
    expect(hurt.asked).toEqual([])
  })

  it.each(ORDERS)('one person on two laptops has everything on both (%s, %s)', async (one, other) => {
    const first = await sit('Mia', lights('65-strings'), drawer(), true, one)
    const { id } = first.keeper.player()
    const second = await sit('Mia', lights('65-names'), drawer(), true, other)
    await second.keeper.bringIn(town({ ...first.keeper.player(), buildings: {} }), id)
    await second.keepsake.hello()
    await until(() => learned(first.keeper.player()).length === 2 && learned(second.keeper.player()).length === 2)
    expect(first.asked).toEqual([])
    expect(first.keeper.player().id).toBe(second.keeper.player().id)
    expect([first, second].map(l => l.keeper.players().length)).toEqual([1, 1])
    // and what they light on one of them later is on the other one as well
    lights('65-loops')(first.keeper); await first.keepsake.share()
    await until(() => learned(second.keeper.player()).length === 3)
    lights('65-lists')(second.keeper); await second.keepsake.share()
    await until(() => learned(first.keeper.player()).length === 4)
  })

  it.each(ORDERS)('somebody whose town came back once is asked about one town the next time, and not about two (%s, %s)', async (one, other) => {
    const kept = drawer(), evening = async (half: Half, ...houses: string[]): Promise<Laptop[]> => {
      const mo = await sit('Mo', undefined, kept), mia = await sit('Mia', undefined, drawer(), true, half)
      await until(() => kept.all.size === 0 || mia.back.length > 0)
      lights(...houses)(mia.keeper); await mia.keepsake.share()
      const { id } = mia.keeper.player(), n = learned(mia.keeper.player()).length
      await until(() => kept.all.get(id)?.town.lit === n && whole(keptOf(mo, id)) === whole(town(mia.keeper.player())))
      return [mo, mia]
    }
    const home = async (): Promise<void> => { for (const l of open.splice(0)) { l.link.leave(); await l.keeper.close() } }
    await evening(one, '65-strings', '65-names'); await home()
    await evening(other, '65-loops'); await home() // the laptop was wiped in between, and this evening has another id
    await sit('Mo', undefined, kept)
    const third = await sit('Mimi')
    await until(() => third.back.length > 0); await wait(150)
    expect(third.asked).toMatchObject([{ name: 'Mia', lit: 3 }])
    expect(learned(third.keeper.player()).sort()).toEqual(['65-loops', '65-names', '65-strings'])
  })

  it('a whole city comes back in parts', async () => {
    const old = JSON.parse(readFileSync(new URL('old/2217 every house.json', import.meta.url), 'utf8')) as { rows: Record<string, string>; must: { id: string } }
    const city = joinAll(Object.values(old.rows).map(text => (unpackLines(text) as { save: Save }).save))
    const mia = city.players[old.must.id]!
    const kept = drawer()
    kept.all.set(mia.id, { town: { id: mia.id, name: mia.name.v, lit: learned(mia).length, at: 1 }, rows: new Map([...allRows(town(mia))].map(([k, s]) => [k, pack(s)])) })
    const mo = await sit('Mo', undefined, kept), again = await sit(mia.name.v)
    await until(() => again.back.length > 0, 15_000)
    expect(learned(again.keeper.player()).length).toBe(learned(mia).length)
    expect(ownLights(again.keeper.player())).toBe(ownLights(mia))
    expect(mo.sent.filter(type => type === 'rows').length).toBeGreaterThan(5)
  }, 20_000)

  it('an older game that never answers is left alone, and nonsense hurts nobody', async () => {
    const mia = await sit('Mia', lights('65-strings'))
    const old = room.join(WORDS, { name: 'Mo', look: {} }, { id: 'seat-old-one' })
    await until(() => mia.sent.includes('mine'))
    lights('65-names')(mia.keeper)
    await mia.keepsake.share()
    expect(mia.sent).toEqual(['mine'])
    old.send('mine', { ids: 'no', sums: [] })
    old.send('rows', { of: mia.keeper.player().id, name: 'x', lit: 1, rows: [['a', 'UNLIT nonsense {']], end: true })
    old.send('ask', { of: 'nobody', keys: ['x'] })
    old.send('offer', [{ id: 'zz', name: 'Mia', lit: 3 }])
    await until(() => mia.asked.length === 1) // the same name and lights of her own: a question, and then nothing ever comes
    await wait(50)
    expect(learned(mia.keeper.player()).sort()).toEqual(['65-names', '65-strings'])
    old.leave()
  })
})
