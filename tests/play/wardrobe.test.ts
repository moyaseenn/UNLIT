/** The catalogue is whole and says what it should, and buying and wearing keep their promises. The prices are played through in economy.test.ts. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { beatGate, EMPTY_SAVE, merge, newPlayer, pay, purse, reachIsland, settleUp, spent, win, type Player } from '../../src/play/progress'
import { allBuildings, CITY, streetsOf } from '../../src/play/streets'
import { buy, COLOURS, dye, isOnShelf, lookOf, owns, readLook, SLOTS, takeOff, waitsFor, WARES, wareOf, wear, type Need } from '../../src/play/wardrobe'

const at = (now: number, who = 'd1.0') => ({ now, who })
const mia = newPlayer('p0', 'Mia', { colour: 'rose', head: 'head-braid' }, at(1))
const rich = pay(mia, 'gift', 500)
const ware = (id: string) => wareOf(id)!
const saved = (p: Player) => ({ ...EMPTY_SAVE, players: { [p.id]: p } })

describe('the catalogue', () => {
  it('has names of its own for everything, and a slot in each', () => {
    expect(new Set(WARES.map(w => w.id)).size).toBe(WARES.length)
    expect(new Set(WARES.map(w => w.name)).size).toBe(WARES.length)
    expect(new Set(WARES.map(w => w.says)).size).toBe(WARES.length)
    for (const w of WARES) expect(w.id).toMatch(new RegExp(`^${w.slot}-[a-z]+$`))
    expect(WARES.filter(w => w.price > 0).length).toBeGreaterThanOrEqual(60)
    // Enough to be somebody on the first evening without paying for it.
    expect(WARES.filter(w => w.slot === 'head' && w.price === 0).length).toBeGreaterThanOrEqual(8)
    for (const slot of SLOTS) {
      const prices = WARES.filter(w => w.slot === slot).map(w => w.price)
      expect(prices, `${slot} goes from cheap to dear`).toEqual([...prices].sort((a, b) => a - b))
    }
  })

  it('talks the way the town does', () => {
    const lines = [...WARES.flatMap(w => [w.name, w.says]), ...WARES.flatMap(w => (w.needs ? [waitsFor(w.needs)] : []))]
    for (const line of lines) {
      expect(line).not.toMatch(/[!;—–…]|\p{Extended_Pictographic}/u)
      expect(line).not.toMatch(/\b(simply|just|easy|oops|great job|let's|lesson|task|check|exercise|correct|incorrect|course|student|kids|display|python|java|relay)\b/i)
    }
    for (const w of WARES) {
      expect(w.name.split(' ').length, w.name).toBeLessThanOrEqual(4)
      expect(w.says.split(' ').length, w.says).toBeLessThanOrEqual(14)
      expect(w.says).toMatch(/^[A-Z].*\.$/)
    }
  })

  it('asks only for things that exist', () => {
    const streets = CITY.flatMap(isle => streetsOf(CITY, isle.id))
    for (const { id, needs } of WARES) {
      if (!needs) continue
      if ('gate' in needs) expect(streets, id).toContain(needs.gate)
      if ('island' in needs) expect(CITY.map(isle => isle.id), id).toContain(needs.island)
      if ('lighthouse' in needs) expect(CITY.map(isle => isle.id), id).toContain(needs.lighthouse)
      if ('beacons' in needs) expect(needs.beacons, id).toBeLessThan(allBuildings(CITY).length)
    }
  })

  it('sells nothing that a line in the lamp gives for free', () => {
    const guide = readFileSync(new URL('../../docs/LAMP.md', import.meta.url), 'utf8')
    const words = (after: string) => guide.split(after)[1]!.split('|')[0]!.trim().split(', ')
    expect(words('colour of your lamp: ')).toEqual([...COLOURS])
    const hats = words('a word: ')
    expect(hats.length).toBeGreaterThan(5)
    for (const hat of hats) expect(wareOf(`head-${hat}`)).toBeUndefined()
  })
})

describe('buying', () => {
  it('takes the price once and puts the thing on', () => {
    const { player, how } = buy(rich, CITY, ware('pet-cat'), at(5))
    expect(how).toBe('bought')
    expect(purse(player)).toBe(500 - ware('pet-cat').price)
    expect(lookOf(player).pet).toBe('pet-cat')
    expect(buy(player, CITY, ware('pet-cat'), at(6))).toEqual({ player, how: 'have' })
  })

  it('changes nothing without enough embers, or before the thing is there', () => {
    expect(buy(mia, CITY, ware('head-straw'), at(5))).toEqual({ player: mia, how: 'dear' })
    expect(buy(rich, CITY, ware('cloak-dots'), at(5))).toEqual({ player: rich, how: 'waits' })
    const beaten = beatGate(rich, CITY, 'saltwick/1', at(6)).player
    expect(buy(beaten, CITY, ware('cloak-dots'), at(7)).how).toBe('bought')
  })

  it('in two tabs at once pays once', () => {
    const [one, two] = [buy(rich, CITY, ware('pet-cat'), at(5, 'd1.0')).player, buy(rich, CITY, ware('pet-cat'), at(9, 'd1.1')).player]
    const both = merge(saved(one), saved(two)).players.p0!
    expect(spent(both)).toBe(ware('pet-cat').price)
    expect(settleUp(both)).toBe(both)
  })

  it('of two different things with the same embers keeps both and owes nothing', () => {
    const some = pay(mia, 'gift', 130)
    const [one, two] = [buy(some, CITY, ware('pet-cat'), at(5, 'd1.0')).player, buy(some, CITY, ware('pet-hedgehog'), at(9, 'd1.1')).player]
    const both = settleUp(merge(saved(one), saved(two)).players.p0!)
    expect([owns(both, ware('pet-cat')), owns(both, ware('pet-hedgehog')), purse(both)]).toEqual([true, true, 0])
    expect(lookOf(both).pet).toBe('pet-hedgehog')
  })

  it('opens the shelf by what was done, for every kind of need', () => {
    let p = rich
    const opens = (needs: Need, act: () => void) => {
      const thing = { ...ware('pet-cat'), needs }
      expect(isOnShelf(p, CITY, thing), JSON.stringify(needs)).toBe(false)
      act()
      expect(isOnShelf(p, CITY, thing), JSON.stringify(needs)).toBe(true)
    }
    opens({ island: 'deepwick' }, () => (p = reachIsland(p, 'deepwick', at(2))))
    opens({ beacons: 2 }, () => ['65-strings', '65-names'].forEach(building => (p = win(p, { building, light: 'beacon' }, null, at(3)).player)))
    opens({ gate: 'saltwick/1' }, () => (p = beatGate(p, CITY, 'saltwick/1', at(4)).player))
    opens({ species: 1 }, () => (p = { ...p, moths: { indent: { count: { d: 1 }, caught: 5 } } }))
    opens({ lighthouse: 'foxwick' }, () => streetsOf(CITY, 'foxwick').forEach(street => (p = beatGate(p, CITY, street, at(6)).player)))
    const day = 86_400_000
    opens({ golds: 1 }, () => (['copper', 'silver', 'gold'] as const).forEach((light, i) => (p = win(p, { building: '65-names', light }, null, at((i + 1) * 13 * day)).player)))
  })

  it('says where a thing waits', () => {
    expect(waitsFor({ gate: 'saltwick/1' })).toBe('Left behind at the gate of Lamp Street.')
    expect(waitsFor({ gate: 'deepwick/0' })).toBe('Left behind at the gate of The Lip.')
    expect(waitsFor({ island: 'cogwick' })).toBe('Sold on Cogwick.')
    expect(waitsFor({ lighthouse: 'saltwick' })).toBe('Comes when the lighthouse of Saltwick is on.')
    expect(waitsFor({ beacons: 90 })).toBe('Comes when 90 beacons are on.')
  })
})

describe('what somebody wears', () => {
  it('starts plain, with what they chose for themselves', () => {
    expect(lookOf(mia)).toEqual({ colour: 'rose', cloak: 'cloak-plain', head: 'head-braid', lantern: 'lantern-tin', glow: 'glow-plain', trail: '', pet: '', kite: '', boat: '' })
  })

  it('is only ever theirs', () => {
    expect(wear(mia, ware('pet-dragon'), at(5))).toBe(mia)
    expect(lookOf(wear(mia, ware('head-turban'), at(5))).head).toBe('head-turban')
  })

  it('can be taken off, and dyed', () => {
    const { player } = buy(rich, CITY, ware('pet-cat'), at(5))
    const alone = takeOff(player, 'pet', at(6))
    expect(lookOf(alone).pet).toBe('')
    expect(takeOff(alone, 'pet', at(7))).toBe(alone)
    expect(lookOf(wear(alone, ware('pet-cat'), at(8))).pet).toBe('pet-cat')
    expect(lookOf(takeOff(alone, 'head', at(8))).head).toBe('head-hood')
    expect(lookOf(dye(alone, 'jade', at(8))).colour).toBe('jade')
    expect(dye(mia, 'rose', at(8))).toBe(mia)
  })

  it('from another laptop is read with care', () => {
    const plain = readLook(null)
    for (const junk of [undefined, 7, 'cat', [], { pet: 7 }, { pet: 'head-straw' }, { pet: 'pet-unicorn' }, JSON.parse('{"__proto__": {"pet": "pet-cat"}}')]) expect(readLook(junk)).toEqual(plain)
    expect(readLook({ pet: 'pet-cat', colour: 'jade', wings: 'yes' })).toEqual({ ...plain, pet: 'pet-cat', colour: 'jade' })
  })
})
