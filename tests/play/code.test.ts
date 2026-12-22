/** The short code: what goes in comes out, it stays short, and a mistyped one is refused. */
import { describe, expect, it, vi } from 'vitest'
import { codeOf, readCode } from '../../src/play/code'
import {
  beatGate, carryOver, earned, EMPTY_SAVE, FLOORS, isLit, LIGHTS, merge, newPlayer, nextStop, VANES, win, type Player, type Step,
} from '../../src/play/progress'
import { allBuildings, buildingsIn, CITY, spotOf, streetsOf } from '../../src/play/streets'
import { pick, rngFrom, shuffle, upTo, type Rng } from './random'

vi.setConfig({ testTimeout: 60_000 })

const DAY = 86_400_000
const NOON = new Date(2027, 0, 1, 12).getTime()
const at = (now: number) => ({ now, who: 'd1.0' })
const nobody = newPlayer('p', 'Mia', {}, at(NOON))
const streets = CITY.flatMap(isle => streetsOf(CITY, isle.id))
const road = allBuildings(CITY)

/** Everything a code can carry, to compare two players by. */
const lit = (p: Player) => [
  ...streets.filter(s => p.gates[s] !== undefined),
  ...road.flatMap(building => LIGHTS.filter(light => isLit(p, building, light)).map(light => `${building}/${light}`)),
]

const winAll = (p: Player, steps: readonly Step[], now: number) => steps.reduce((q, step) => win(q, step, null, at(now)).player, p)

/** Somebody who follows the thread of light, four buildings an evening, visitors included. */
function walk(buildings: number, evenings = Infinity): Player {
  let p = nobody
  let island = CITY[0]!.id
  let done = 0
  for (let day = 0; day < Math.min(evenings, 400) && done < buildings; day++) {
    for (let tonight = 0; tonight < 4 && done < buildings; ) {
      const now = NOON + day * DAY
      const stop = nextStop(p, CITY, now, island)
      if (!stop) return p
      if (stop.kind === 'sail') island = stop.island
      else if (stop.kind === 'gate') p = beatGate(p, CITY, stop.street, at(now)).player
      else p = win(p, stop, null, at(now)).player
      if (stop.kind === 'building' && stop.light === 'beacon') {
        done++
        tonight++
      }
    }
  }
  return p
}

/** Any lights at all, in any building. */
function anywhere(rng: Rng, chance: number): Player {
  let p = nobody
  for (const street of streets) if (rng() < chance / 3) p = beatGate(p, CITY, street, at(NOON), buildingsIn(CITY, street).filter(() => rng() < 0.7)).player
  for (const building of road) {
    if (rng() > chance) continue
    if (rng() < 0.5) p = winAll(p, FLOORS.filter(() => rng() < 0.5).map(light => ({ building, light })), NOON)
    else {
      p = win(p, { building, light: 'beacon' }, null, at(NOON)).player
      for (const [i, light] of VANES.slice(0, upTo(rng, 4)).entries()) p = win(p, { building, light }, null, at(NOON + (i + 1) * 13 * DAY)).player
    }
  }
  return p
}

const carried = (code: string) => carryOver(nobody, readCode(code, CITY)!, at(NOON)).player

describe('a short code', () => {
  it('carries every light and every gate, whoever played', () => {
    const rng = rngFrom(21)
    const players = [nobody, walk(1), walk(45), ...Array.from({ length: 300 }, () => anywhere(rng, rng()))]
    for (const p of players) expect(lit(carried(codeOf(p, CITY)))).toEqual(lit(p))
  })

  it('is short enough to read out loud, and stays that way', () => {
    const size = (p: Player) => codeOf(p, CITY).replaceAll('-', '').length
    let gold = beatGate(walk(road.length), CITY, streets.at(-1)!, at(NOON + 400 * DAY)).player
    for (let i = 1; i < 4; i++) gold = winAll(gold, road.map(building => ({ building, light: VANES[i - 1]! })), NOON + (400 + i * 20) * DAY)
    const jumping = shuffle(rngFrom(22), road).slice(0, 45).reduce((p, building) => win(p, { building, light: 'beacon' }, null, at(NOON)).player, nobody)
    const sizes = { firstEvening: size(walk(3)), fortyFive: size(walk(45)), ninety: size(walk(90)), finished: size(walk(road.length)), allGold: size(gold), jumping: size(jumping) }
    console.log(sizes, codeOf(walk(45), CITY))
    expect(lit(gold)).toHaveLength(streets.length + road.length * LIGHTS.length)
    expect(sizes.firstEvening).toBeLessThanOrEqual(12)
    for (const n of [sizes.fortyFive, sizes.ninety, sizes.finished, sizes.allGold]) expect(n).toBeLessThanOrEqual(24)
    expect(sizes.jumping).toBeLessThanOrEqual(40)
  })

  it('can be typed the way people type', () => {
    const code = codeOf(walk(45), CITY)
    for (const typed of [code.toLowerCase(), code.replaceAll('-', ' '), code.replaceAll('-', ''), `  ${code}.`, code.replaceAll('0', 'o').replaceAll('1', 'l')]) {
      expect(readCode(typed, CITY)).toEqual(readCode(code, CITY))
    }
  })

  it('is refused when a letter is wrong, missing, or in the wrong place', () => {
    const rng = rngFrom(23)
    const code = codeOf(walk(45), CITY).replaceAll('-', '')
    const letters = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
    let tried = 0
    let missed = 0
    const refuse = (typed: string) => {
      if (typed === code) return
      tried++
      if (readCode(typed, CITY)) missed++
    }
    for (let i = 0; i < code.length; i++) {
      for (const letter of letters) refuse(code.slice(0, i) + letter + code.slice(i + 1))
      refuse(code.slice(0, i) + code.slice(i + 1))
      if (i > 0) refuse(code.slice(0, i - 1) + code[i]! + code[i - 1]! + code.slice(i + 1))
    }
    for (let i = 0; i < 2000; i++) refuse(Array.from({ length: upTo(rng, 30) }, () => pick(rng, [...letters])).join(''))
    expect(tried).toBeGreaterThan(2000)
    expect(missed).toBe(0)
    for (const junk of ['', '-', 'U', 'hello world', 'Ä', code + 'U', 'A'.repeat(100_000)]) expect(readCode(junk, CITY)).toBeNull()
  })

  it('from a game with another road is refused', () => {
    const [first, ...rest] = CITY
    const other = [{ ...first!, districts: [[...first!.districts[0]!].reverse(), ...first!.districts.slice(1)] }, ...rest]
    expect(readCode(codeOf(walk(10), other), CITY)).toBeNull()
  })
})

describe('typing a code', () => {
  it('pays for the lights once, even when the save file follows', () => {
    const mia = walk(20)
    const { player, embers, lit: came } = carryOver(nobody, readCode(codeOf(mia, CITY), CITY)!, at(NOON + 90 * DAY))
    expect(embers).toBe(earned(player))
    expect(came).toHaveLength(lit(mia).length - Object.keys(mia.gates).length)
    expect(carryOver(player, readCode(codeOf(mia, CITY), CITY)!, at(NOON + 91 * DAY))).toEqual({ player, embers: 0, lit: [] })
    const both = merge({ ...EMPTY_SAVE, players: { p: player } }, { ...EMPTY_SAVE, players: { p: mia } }).players.p!
    expect(earned(both)).toBe(earned(mia))
    // What is known about how the lights were won comes with the file.
    expect(both.buildings[road[0]!]!.lights.beacon).toEqual(mia.buildings[road[0]!]!.lights.beacon)
  })

  it('leads on from where the other laptop was', () => {
    for (let n = 1; n < road.length; n++) {
      const last = spotOf(CITY, road[n - 1]!)!
      const next = spotOf(CITY, road[n]!)!
      // The walk stops at the door, so the last gate of a finished district is still closed.
      const stop = next.street === last.street ? { kind: 'building', building: road[n], light: 0 } : { kind: 'gate', street: last.street }
      expect(nextStop(carried(codeOf(walk(n), CITY)), CITY, NOON, last.island), road[n]).toEqual(stop)
    }
  })
})
