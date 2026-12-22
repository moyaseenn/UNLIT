/**
 * Prices against pay. A simulated player follows the thread of light with the
 * real rules, forty minutes an evening, and this prints when each thing in the
 * wardrobe comes within reach:
 *
 *   npx vitest run tests/play/economy.test.ts --silent=false
 *
 * The minutes below are a guess at somebody who has never coded, and the street
 * has to hold about as many embers and lamps as it says here. When real people
 * have played, put in what they really took.
 */
import { describe, expect, it, vi } from 'vitest'
import {
  beatGate, catchMoth, earned, lightLamp, newPlayer, nextStop, PAY, pickEmber, purse, reachIsland, speciesCaught, win, type At, type Player,
} from '../../src/play/progress'
import { allBuildings, buildingsIn, CITY, spotOf, streetsOf } from '../../src/play/streets'
import { buy, isOnShelf, owns, WARES, type Ware } from '../../src/play/wardrobe'

vi.setConfig({ testTimeout: 60_000 })

const MINUTES = { floor: 2.6, beacon: 4, visitor: 4, gate: 7, walk: 1.5 }
/** Each building takes this much longer than the one before, as the ideas get bigger. */
const HARDER = 0.01
const EVENING = 40
/** What hangs in the street between one door and the next. */
const EMBERS = 6
const LAMPS = 1
/** Somebody who makes ordinary mistakes meets a new kind of moth at every second building, until there are no more new ones. */
const KINDS = 24

interface Moment {
  readonly day: number
  /** minutes played so far */
  readonly minute: number
  /** buildings finished */
  readonly buildings: number
  readonly player: Player
}

/** Play until `enough`. `spend` may buy something after every step, and nothing else is ever done differently. */
function play(enough: (now: Moment) => boolean, spend: (p: Player, at: At) => Player = p => p): Moment[] {
  let now: Moment = { day: 0, minute: 0, buildings: 0, player: newPlayer('p', 'Mia', {}, { now: 0, who: 'd.0' }) }
  let island = CITY[0]!.id
  const moments: Moment[] = []
  for (let day = 0; !enough(now) && day < 1000; day++) {
    const evening = new Date(2027, 0, 1 + day, 19).getTime()
    let left = EVENING
    while (left > 0 && !enough(now)) {
      const at = { now: evening + (EVENING - left) * 60_000, who: 'd.0' }
      let { player: p, buildings } = now
      const stop = nextStop(p, CITY, at.now, island)
      if (!stop) break
      if (stop.kind === 'sail') {
        island = stop.island
        now = { ...now, player: reachIsland(p, island, at) }
        continue
      }
      let took: number
      if (stop.kind === 'gate') {
        p = beatGate(p, CITY, stop.street, at).player
        took = MINUTES.gate
      } else {
        const { building, light } = stop
        took = stop.kind === 'visitor' ? MINUTES.visitor : light === 'beacon' ? MINUTES.beacon : MINUTES.floor
        if (light === 0) {
          const { street } = spotOf(CITY, building)!
          const door = buildingsIn(CITY, street).indexOf(building)
          for (let i = 0; i < EMBERS; i++) p = pickEmber(p, street, door * EMBERS + i)
          for (let i = 0; i < LAMPS; i++) p = lightLamp(p, street, door * LAMPS + i)
          took += MINUTES.walk
        }
        const kinds = speciesCaught(p).length
        if (light === 1 && buildings % 2 === 0 && kinds < KINDS) p = catchMoth(p, `kind-${kinds}`, 'x = 1', building, at)
        p = win(p, { building, light }, null, at).player
        if (light === 'beacon') buildings++
      }
      took *= 1 + buildings * HARDER
      left -= took
      now = { day, minute: now.minute + took, buildings, player: spend(p, at) }
      moments.push(now)
    }
  }
  return moments
}

const forSale = WARES.filter(ware => ware.price > 0).sort((a, b) => a.price - b.price)

/** Buys the cheapest thing on the shelf the moment there is enough for it. */
const buyer = (p: Player, at: At): Player => {
  const next = forSale.find(ware => !owns(p, ware) && isOnShelf(p, CITY, ware))
  return next ? buy(p, CITY, next, at).player : p
}

interface Purchase {
  readonly ware: Ware
  readonly when: Moment
  /** minutes since the one before */
  readonly gap: number
}

const purchases = (moments: readonly Moment[]): Purchase[] => {
  const all: Purchase[] = []
  for (const when of moments) {
    for (const ware of forSale) {
      if (owns(when.player, ware) && !all.some(one => one.ware === ware)) all.push({ ware, when, gap: when.minute - (all.at(-1)?.when.minute ?? 0) })
    }
  }
  return all
}

const clock = (minutes: number) => `${Math.floor(minutes / 60)}:${String(Math.floor(minutes % 60)).padStart(2, '0')}`
const line = (ware: Ware, says: string) => `${String(ware.price).padStart(5)}  ${ware.name.padEnd(22)} ${says}`
const whenever = ({ day, minute, buildings }: Moment) => `evening ${String(day + 1).padStart(2)}, ${clock(minute).padStart(5)} played, ${String(buildings).padStart(2)} buildings`

describe('the price of things, over the first 45 buildings', () => {
  const first45 = (now: Moment) => now.buildings >= 45
  const saver = play(first45)

  it('keeps the best things for weeks later', () => {
    const last = saver.at(-1)!
    const reach = new Map(forSale.map(ware => [ware, saver.find(m => isOnShelf(m.player, CITY, ware) && earned(m.player) >= ware.price)]))
    console.log(`${whenever(last)}, ${earned(last.player)} embers\n\nWithout ever buying, within reach on\n${
      forSale.map(ware => line(ware, reach.get(ware) ? whenever(reach.get(ware)!) : 'later')).join('\n')}`)
    for (const ware of forSale.filter(one => one.price >= 250)) expect(reach.get(ware)?.day ?? Infinity, ware.name).toBeGreaterThanOrEqual(14)
  })

  it('has something new about every quarter of an hour at first, and never makes anybody wait long', () => {
    const bought = purchases(play(first45, buyer))
    console.log(`Buying the cheapest thing whenever there is enough\n${bought.map(({ ware, when, gap }) => line(ware, `${whenever(when)}, ${gap.toFixed(0)} min later`)).join('\n')}`)
    const early = bought.filter(one => one.when.minute <= 180)
    const mean = early.reduce((n, one) => n + one.gap, 0) / early.length
    expect(mean).toBeGreaterThan(9)
    expect(mean).toBeLessThan(18)
    for (const { gap, ware } of early) expect(gap, ware.name).toBeLessThan(25)
    for (const { gap, ware } of bought) expect(gap, ware.name).toBeLessThan(75)
  })
})

describe('the price of everything', () => {
  it('is well under what there is to earn', () => {
    const everything = forSale.reduce((n, ware) => n + ware.price, 0)
    const gates = CITY.flatMap(isle => streetsOf(CITY, isle.id)).length
    const door = 3 * PAY.floor + PAY.beacon + PAY.copper + PAY.silver + PAY.gold + EMBERS + LAMPS * PAY.lamp
    const all = allBuildings(CITY).length * door + gates * PAY.gate + KINDS * PAY.species
    console.log(`${forSale.length} things for ${everything} embers. There are ${all} to earn.`)
    expect(everything / all).toBeLessThan(0.8)
  })

  it('can be paid by somebody who walks the whole road, and nothing stays off the shelf', () => {
    const moments = play(now => forSale.every(ware => owns(now.player, ware)), buyer)
    const road = moments.find(m => m.buildings === allBuildings(CITY).length)!
    const last = moments.at(-1)!
    const had = forSale.filter(ware => owns(road.player, ware)).length
    console.log(`The road ends on ${whenever(road)} with ${had} of ${forSale.length} things bought. The last one is bought on ${whenever(last)}.`)
    expect(forSale.filter(ware => !owns(last.player, ware))).toEqual([])
    expect(had / forSale.length).toBeGreaterThan(0.8)
    expect(purse(last.player)).toBeGreaterThanOrEqual(0)
  })
})
