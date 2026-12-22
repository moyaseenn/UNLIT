/** The keeper where there is nothing to keep things in. What it does with real stores is tested in real browsers: node tests/play/browsers.ts */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { beatGate, isLit, learned, pay, playFor, setGone, typeDraft, win } from '../../src/play/progress'
import { openKeeper, WORDS, type Keeper, type Trouble } from '../../src/play/save'
import { CITY } from '../../src/play/streets'

const open = () => openKeeper({ now: () => 1.8e12, calm: 0 })

// Windows of one browser tell each other everything over this, also in here. These keepers stand on different laptops, so they mustn't hear each other.
beforeAll(() => { vi.stubGlobal('BroadcastChannel', undefined) })
afterAll(() => { vi.unstubAllGlobals() })

describe('a keeper with no storage at all', () => {
  it('plays on, and says so once', async () => {
    const keeper = await open()
    const heard: Trouble[] = []
    keeper.onTrouble(trouble => heard.push(trouble))
    const { lit, embers } = keeper.change((p, at) => win(p, { building: '65-strings', light: 'beacon' }, null, at))
    expect(lit).toHaveLength(4)
    expect(embers).toBe(12)
    await keeper.flush()
    await keeper.flush()
    expect(heard).toEqual(['nowhere'])
    expect(learned(keeper.player())).toEqual(['65-strings'])
    expect(keeper.health()).toEqual({ places: 0, savedAt: null, tied: false })
    expect(await keeper.copies()).toEqual([])
    expect(await keeper.restore(1)).toBe(false)
    expect(await keeper.askToKeep()).toBe(false)
    // Somebody who starts listening later still hears about it.
    const later: Trouble[] = []
    keeper.onTrouble(trouble => later.push(trouble))
    expect(later).toEqual(['nowhere'])
    await keeper.close()
  })

  it('still gives and takes files', async () => {
    const mia = await open()
    mia.begin('Mia', { colour: 'rose' })
    mia.change((p, at) => win(p, { building: '65-strings', light: 'beacon' }, null, at))
    const { blob, name } = await mia.writeFile()
    expect(name).toMatch(/^UNLIT Mia \d{4}-\d\d-\d\d\.unlit$/)

    const other = await open()
    other.begin('Yusuf')
    other.change(p => pay(p, 'gift', 7))
    const found = await other.readFile(blob)
    if (!('save' in found)) throw new Error('the file could not be read')
    expect(found.who).toMatchObject([{ name: 'Mia', beacons: 1, are: 'new' }])
    await other.bringIn(found.save)
    // Two people, and the one who was playing still is.
    expect(other.players().map(p => p.name.v).sort()).toEqual(['Mia', 'Yusuf'])
    expect(other.player().name.v).toBe('Yusuf')
    // Only Mia goes back on the stick.
    const back = await other.readFile((await other.writeFile([mia.player().id])).blob)
    expect('who' in back && back.who.map(one => one.name)).toEqual(['Mia'])
    await Promise.all([mia.close(), other.close()])
  })

  it('knows somebody who began again on a new laptop before bringing their file', async () => {
    const old = await open()
    old.begin('Mia')
    old.change((p, at) => win(p, { building: '65-strings', light: 'beacon' }, null, at))
    const { blob } = await old.writeFile()

    // Nameless so far, and only one person in the file: no question needed.
    const quick = await open()
    quick.change((p, at) => win(p, { building: '65-names', light: 0 }, null, at))
    const found = await quick.readFile(blob)
    if (!('save' in found)) throw new Error('the file could not be read')
    await quick.bringIn(found.save)
    expect(quick.players()).toHaveLength(1)
    expect(quick.player().name.v).toBe('Mia')
    expect([isLit(quick.player(), '65-strings', 'beacon'), isLit(quick.player(), '65-names', 0)]).toEqual([true, true])

    // Under a name of their own they are asked, and the answer comes in as `me`.
    const named = await open()
    named.begin('Mia')
    named.change((p, at) => win(p, { building: '65-names', light: 0 }, null, at))
    await named.bringIn(found.save, found.who[0]!.id)
    expect(named.players()).toHaveLength(1)
    expect([isLit(named.player(), '65-strings', 'beacon'), isLit(named.player(), '65-names', 0)]).toEqual([true, true])
    await Promise.all([old.close(), quick.close(), named.close()])
  })

  it('never takes anybody off the list, and puts back whoever is in it', async () => {
    const yusuf = await open()
    yusuf.begin('Yusuf')
    const { blob } = await yusuf.writeFile()
    const take = async (keeper: Keeper, blob: Blob) => {
      const found = await keeper.readFile(blob)
      if (!('save' in found)) throw new Error('the file could not be read')
      await keeper.bringIn(found.save)
      return found.who.map(one => one.name)
    }

    // Yusuf played on Mia's laptop too, until she took him off her list.
    const mia = await openKeeper({ now: () => 1.9e12, calm: 0 })
    mia.begin('Mia')
    expect(await take(mia, blob)).toEqual(['Yusuf'])
    mia.changeSave((save, at) => setGone(save, yusuf.player().id, true, at))
    expect(mia.players().map(p => p.name.v)).toEqual(['Mia'])

    // Her file must not take him off his own.
    expect(await take(yusuf, (await mia.writeFile()).blob)).toEqual(['Mia'])
    expect(yusuf.players().map(p => p.name.v).sort()).toEqual(['Mia', 'Yusuf'])
    expect(yusuf.player().name.v).toBe('Yusuf')

    // Bringing somebody's file in is a way to say that they are back, and so is sitting down.
    await take(mia, blob)
    expect(mia.players().map(p => p.name.v)).toEqual(['Mia', 'Yusuf'])
    mia.changeSave((save, at) => setGone(save, yusuf.player().id, true, at))
    mia.choose(yusuf.player().id)
    expect(mia.players().map(p => p.name.v).sort()).toEqual(['Mia', 'Yusuf'])

    // A file made for one person shows that person, on the list or not. A file of everybody does not name who is not.
    mia.changeSave((save, at) => setGone(save, yusuf.player().id, true, at))
    expect((await mia.writeFile()).name).toMatch(/^UNLIT Mia \d/)
    const other = await open()
    expect(await take(other, (await mia.writeFile([yusuf.player().id])).blob)).toEqual(['Yusuf'])
    expect(other.player().name.v).toBe('Yusuf')
    await Promise.all([yusuf.close(), mia.close(), other.close()])
  })

  it('leaves the laptop to whoever sits at it, however late somebody in the file played', async () => {
    let now = 1.8e12
    const [here, there] = [await openKeeper({ now: () => now, calm: 0 }), await openKeeper({ now: () => now, calm: 0 })]
    here.begin('Mia')
    now += 3_600_000
    there.begin('Yusuf')
    now += 3_600_000
    const found = await here.readFile((await there.writeFile()).blob)
    if (!('save' in found)) throw new Error('the file could not be read')
    await here.bringIn(found.save)
    // The first on the list is who the game opens for next time.
    expect(here.players().map(p => p.name.v)).toEqual(['Mia', 'Yusuf'])
    await Promise.all([here.close(), there.close()])
  })
})

describe('a keeper', () => {
  it('has nobody on the list until somebody does something', async () => {
    const keeper = await open()
    expect(keeper.players()).toEqual([])
    expect(keeper.player().name.v).toBe('')
    keeper.change(p => p)
    expect(keeper.players()).toEqual([])
    keeper.change((p, at) => typeDraft(p, { building: '65-strings', light: 0 }, { code: 'x' }, at))
    expect(keeper.players()).toHaveLength(1)
    await keeper.close()
  })

  it('says when something changed, and only then', async () => {
    const keeper = await open()
    const heard: string[] = []
    const stop = keeper.onChange(why => heard.push(why))
    keeper.change((p, at) => playFor(p, 60, at))
    keeper.change(p => p)
    expect(heard).toEqual(['here'])
    stop()
    keeper.change((p, at) => playFor(p, 60, at))
    expect(heard).toEqual(['here'])
    await keeper.close()
  })

  it('lets six people take turns', async () => {
    const keeper = await open()
    const names = ['Mia', 'Yusuf', 'Noor', 'Ada', 'Tam', 'Pia']
    const ids = names.map(name => keeper.begin(name).id)
    expect(keeper.players()).toHaveLength(6)
    keeper.choose(ids[1]!)
    keeper.change((p, at) => beatGate(p, CITY, 'saltwick/0', at))
    expect(keeper.player().name.v).toBe('Yusuf')
    keeper.choose(ids[0]!)
    expect(keeper.player().gates).toEqual({})
    expect(keeper.choose('nobody').name.v).toBe('Mia')
    // There is no room for a seventh. Whoever played goes on playing until somebody is taken off the list.
    expect(keeper.begin('Seven').name.v).toBe('Mia')
    keeper.change((p, at) => playFor(p, 60, at))
    expect(keeper.players().map(p => p.name.v).sort()).toEqual([...names].sort())
    keeper.changeSave((save, at) => setGone(save, ids[5]!, true, at))
    expect(keeper.begin('Seven').name.v).toBe('Seven')
    expect(keeper.players()).toHaveLength(6)
    await keeper.close()
    // A game that goes on after letting go of its save does not fall over.
    keeper.change((p, at) => beatGate(p, CITY, 'saltwick/1', at))
    await keeper.flush()
  })

  it('has words for every trouble that the town would use', () => {
    for (const words of Object.values(WORDS)) {
      expect(words.split(' ').length).toBeLessThanOrEqual(24)
      expect(words).not.toMatch(/[!;—–]|\b(simply|just|easy|oops|error|storage|browser storage|IndexedDB)\b/i)
    }
  })
})
