/** Every rule of progress, one at a time and then all together in random order. */
import { describe, expect, it, vi } from 'vitest'
import {
  addPlayer, beatGate, bringBack, buildingOf, catchMoth, caughtCount, changePlayer, cleanName, countTry, draftOf, dueTonight, earned, EMPTY_SAVE, findPlayer,
  FLOORS, hasRoom, hasSeen, heldBack, helpUsed, isLampLit, isLighthouseOn, isLit, isPicked, islandGlow, keepPiece, learned, lightLamp, LONGEST_CODE, MOST_PLAYERS,
  newPlayer, nextStop, noteHelp, noteOpener, openerOf, openStep, pageOf, PAY, pay, pickEmber, pieceOf, piecesOf, playFor, purse, reachIsland, rename, roster,
  seeBeat, seeMoth, setGone, setSetting, settingsOf, speciesCaught, streetGlow, takenDown, throwAwayPiece, triesOf, typeDraft, vaneOf, versionOf, visitorAt,
  win, workOf, worldGlow,
  type LightId, type Player, type Run, type Step, type Stop, type VaneId, type Won,
} from '../../src/play/progress'
import { road, walk } from '../../src/content/path'
import { allBuildings, buildingsIn, CITY, spotOf, streetsOf } from '../../src/play/streets'
import { freeze, pick, randomPlay, rngFrom } from './random'

vi.setConfig({ testTimeout: 60_000 })

const HOUR = 3_600_000
const noon = (day: number, hours = 0) => new Date(2026, 11, day, 12 + hours).getTime()
const at = (now: number, who = 'd1.0') => ({ now, who })
const mia = () => freeze(newPlayer('p0', 'Mia', { cloak: 'plain' }, at(noon(1))))
const step = (building: string, light: LightId): Step => ({ building, light })
const run: Run = { by: 'python 3.14', lines: 5, work: 20 }
const versions = (s: Step) => [`main-${s.light}`, 'b0', 'b1']

/** Sit down and get it right, the way the game does it. */
const solve = (p: Player, s: Step, now: number, r: Run | null = run): Won => win(countTry(openStep(p, s, versions(s), at(now)), s, at(now)), s, r, at(now))
const finish = (p: Player, building: string, now: number): Player =>
  ([0, 1, 2, 'beacon'] as const).reduce((q, light, i) => solve(q, step(building, light), now + i * 1000).player, p)

describe('the four lights', () => {
  it('come on one by one, and each pays once', () => {
    let p = mia()
    const first = solve(p, step('65-strings', 0), noon(1))
    expect(first).toMatchObject({ counts: true, embers: PAY.floor, lit: [step('65-strings', 0)], broke: [] })
    p = first.player
    expect(solve(p, step('65-strings', 0), noon(1, 1))).toMatchObject({ counts: true, embers: 0, lit: [] })
    p = finish(p, '65-strings', noon(1, 2))
    expect(earned(p)).toBe(3 * PAY.floor + PAY.beacon)
    expect(buildingOf(p, '65-strings').lights).toMatchObject({ 0: { how: 'alone' }, 1: { how: 'alone' }, 2: { how: 'alone' }, beacon: { how: 'alone' } })
    expect(vaneOf(p, '65-strings')).toBeNull()
  })

  it('a beacon lit directly brings its floors on, and writing them later still pays', () => {
    const won = solve(mia(), step('65-loops', 'beacon'), noon(1))
    expect(won.lit).toEqual([0, 1, 2, 'beacon'].map(l => step('65-loops', l as LightId)))
    expect(won.embers).toBe(PAY.beacon)
    expect(buildingOf(won.player, '65-loops').lights[1]?.how).toBe('beacon')
    const floor = solve(won.player, step('65-loops', 1), noon(3))
    expect(floor).toMatchObject({ embers: PAY.floor, lit: [] })
    // It was already on, so the date stays. Only how it was won gets better.
    expect(buildingOf(floor.player, '65-loops').lights[1]).toEqual({ at: noon(1), how: 'alone' })
  })

  it('beating a Great Moth lights every floor in its district and nothing else', () => {
    const p = solve(mia(), step('65-loops', 0), noon(1)).player
    const won = beatGate(p, CITY, 'saltwick/1', at(noon(2)))
    const street = buildingsIn(CITY, 'saltwick/1')
    expect(won.embers).toBe(PAY.gate)
    expect(won.lit).toHaveLength(street.length * 3 - 1)
    for (const id of allBuildings(CITY)) {
      for (const f of [0, 1, 2] as const) expect(isLit(won.player, id, f)).toBe(street.includes(id))
      expect(isLit(won.player, id, 'beacon')).toBe(false)
    }
    expect(buildingOf(won.player, '65-loops').lights[0]?.how).toBe('alone')
    expect(buildingOf(won.player, '65-types').lights[0]?.how).toBe('moth')
    expect(beatGate(won.player, CITY, 'saltwick/1', at(noon(3)))).toMatchObject({ embers: 0, lit: [] })
    expect(streetGlow(won.player, CITY, 'saltwick/1')).toMatchObject({ gates: 1, gatesOpen: 1, beacons: 0, light: 0.75 })
  })

  it('a Great Moth can light only the buildings whose eyes went out', () => {
    const [one, two, three] = buildingsIn(CITY, 'saltwick/1')
    const won = beatGate(mia(), CITY, 'saltwick/1', at(noon(2)), [one!, three!])
    expect(won.lit.map(s => s.building)).toEqual([one, one, one, three, three, three])
    expect(isLit(won.player, two!, 0)).toBe(false)
    expect(won.player.gates['saltwick/1']).toBe(noon(2))
    // The gate stays open. The same moth beaten again with another eye lights what is new and pays nothing.
    expect(beatGate(won.player, CITY, 'saltwick/1', at(noon(3)), [two!])).toMatchObject({ embers: 0, lit: FLOORS.map(f => step(two!, f)) })
  })

  it('remembers how each was won', () => {
    let p = openStep(mia(), step('65-first', 0), versions(step('65-first', 0)), at(noon(1)))
    p = noteHelp(p, step('65-first', 0), 'night', at(noon(1)))
    p = noteHelp(p, step('65-first', 0), 'scrap', at(noon(1)))
    expect(helpUsed(p, step('65-first', 0))).toBe('scrap')
    p = win(p, step('65-first', 0), run, at(noon(1))).player
    expect(buildingOf(p, '65-first').lights[0]?.how).toBe('nudged')
    // Help never costs anything.
    expect(earned(p)).toBe(PAY.floor)
    p = noteHelp(openStep(p, step('65-first', 1), versions(step('65-first', 1)), at(noon(1))), step('65-first', 1), 'answer', at(noon(1)))
    p = solve(p, step('65-first', 1), noon(1, 1)).player
    expect(buildingOf(p, '65-first').lights[1]?.how).toBe('shown')
    expect(earned(p)).toBe(2 * PAY.floor)
  })
})

describe('a beacon counts only when its answer was not shown', () => {
  const beacon = step('65-loops', 'beacon')
  const shown = () => noteHelp(openStep(mia(), beacon, versions(beacon), at(noon(1))), beacon, 'answer', at(noon(1)))

  it('refuses the shown version and lays out a fresh one', () => {
    const p = shown()
    const typed = win(p, beacon, run, at(noon(1)))
    expect(typed).toMatchObject({ counts: false, because: 'answer', embers: 0, lit: [] })
    const fresh = openStep(typed.player, beacon, versions(beacon), at(noon(1)))
    expect(versionOf(fresh, beacon)).toBe('b0')
    expect(helpUsed(fresh, beacon)).toBeNull()
    expect(win(fresh, beacon, run, at(noon(1)))).toMatchObject({ counts: true, embers: PAY.beacon })
  })

  it('still knows after the save was closed and opened, and after two tabs met', () => {
    const p = JSON.parse(JSON.stringify(shown())) as Player
    expect(win(p, beacon, run, at(noon(1))).counts).toBe(false)
  })

  it('never runs out of versions, but one that was shown today waits until tomorrow', () => {
    let p = mia()
    const seen: string[] = []
    for (let i = 0; i < 7; i++) {
      p = openStep(p, beacon, versions(beacon), at(noon(1)))
      seen.push(versionOf(p, beacon))
      expect(heldBack(p, beacon, noon(1))).toBe(i < 3 ? null : 'answer')
      p = noteHelp(p, beacon, 'answer', at(noon(1)))
      expect(win(p, beacon, run, at(noon(1))).counts).toBe(false)
    }
    expect(seen).toEqual(['main-beacon', 'b0', 'b1', 'main-beacon', 'b0', 'b1', 'main-beacon'])
    p = openStep(p, beacon, versions(beacon), at(noon(1)))
    expect(win(p, beacon, run, at(noon(1)))).toMatchObject({ counts: false, because: 'answer', embers: 0, lit: [] })
    expect(win(p, beacon, run, at(noon(2)))).toMatchObject({ counts: true, embers: PAY.beacon })
  })

  it('cannot be fooled by leaving and coming back when there is only one version', () => {
    let p = noteHelp(openStep(mia(), beacon, ['main-beacon'], at(noon(1))), beacon, 'answer', at(noon(1)))
    p = openStep(p, beacon, ['main-beacon'], at(noon(1, 1)))
    expect(heldBack(p, beacon, noon(1, 1))).toBe('answer')
    expect(isLit(win(p, beacon, run, at(noon(1, 1))).player, '65-loops', 'beacon')).toBe(false)
    p = openStep(p, beacon, ['main-beacon'], at(noon(2)))
    expect(heldBack(p, beacon, noon(2))).toBeNull()
    expect(win(p, beacon, run, at(noon(2))).lit).toHaveLength(4)
    // The floors are practice, so an answer never holds them back.
    const floor = step('65-loops', 1)
    expect(heldBack(noteHelp(mia(), floor, 'answer', at(noon(1))), floor, noon(1))).toBeNull()
  })

  it('keeps the version on the desk until then, with what was typed in it', () => {
    let p = openStep(mia(), beacon, versions(beacon), at(noon(1)))
    p = typeDraft(p, beacon, { code: 'for x in' }, at(noon(1)))
    expect(openStep(p, beacon, versions(beacon), at(noon(2)))).toBe(p)
    expect(draftOf(p, beacon)).toEqual({ code: 'for x in' })
    p = openStep(noteHelp(p, beacon, 'answer', at(noon(2))), beacon, versions(beacon), at(noon(2)))
    expect(draftOf(p, beacon)).toBeUndefined()
    expect(workOf(p, beacon).tries).toEqual({})
    // The words written on the first version are still there.
    expect(buildingOf(p, '65-loops').work['main-beacon']?.draft?.v.code).toBe('for x in')
  })

  it('works when the clock jumps back an hour in between', () => {
    const p = shown()
    const earlier = openStep(p, beacon, versions(beacon), at(noon(1, -1)))
    expect(versionOf(earlier, beacon)).toBe('b0')
    expect(win(earlier, beacon, run, at(noon(1, -1))).counts).toBe(true)
  })
})

describe('visitors', () => {
  const lit = finish(mia(), '65-types', noon(1))
  const vane = (light: VaneId) => step('65-types', light)
  /** the days from `from` to `to` on which somebody is waiting there */
  const daysDue = (p: Player, from: number, to: number) => {
    const days = []
    for (let d = from; d <= to; d++) if (dueTonight(p, CITY, noon(d)).length > 0) days.push(d)
    return days
  }

  it('come 2, 5 and 12 days after the time before, turn the vane, and then leave the building alone for good', () => {
    let p = lit
    const came: [number, VaneId][] = []
    let embers = 0
    for (let d = 1; d < 400; d++) {
      const [due] = dueTonight(p, CITY, noon(d))
      expect(due?.light ?? null).toBe(visitorAt(p, '65-types', noon(d)))
      if (!due) continue
      came.push([d, due.light])
      const won = solve(p, step(due.building, due.light), noon(d))
      expect(won).toMatchObject({ counts: true, lit: [vane(due.light)] })
      embers += won.embers
      p = won.player
      expect(vaneOf(p, '65-types')).toBe(due.light)
      expect(dueTonight(p, CITY, noon(d, 1))).toEqual([])
    }
    expect(came).toEqual([[3, 'copper'], [8, 'silver'], [20, 'gold']])
    expect(embers).toBe(PAY.copper + PAY.silver + PAY.gold)
  })

  it('wait as long as the player does, without growing', () => {
    expect(daysDue(lit, 1, 40)).toEqual(Array.from({ length: 38 }, (_, i) => i + 3))
    expect(dueTonight(lit, CITY, noon(300))).toEqual([{ building: '65-types', light: 'copper' }])
    // Coming late moves the next one along, so nobody has to catch up.
    const late = solve(lit, vane('copper'), noon(300)).player
    expect(daysDue(late, 300, 306)).toEqual([305, 306])
  })

  it('cannot be hurried', () => {
    expect(solve(lit, vane('copper'), noon(2))).toMatchObject({ counts: false, because: 'early', embers: 0, lit: [] })
    expect(solve(lit, vane('gold'), noon(3))).toMatchObject({ counts: false, because: 'early' })
    expect(solve(mia(), vane('copper'), noon(3))).toMatchObject({ counts: false, because: 'early' })
    const copper = solve(lit, vane('copper'), noon(3)).player
    expect(solve(copper, vane('silver'), noon(3, 1))).toMatchObject({ counts: false, because: 'early' })
    // Doing one again that is done is fine, and pays nothing.
    expect(solve(copper, vane('copper'), noon(3, 1))).toMatchObject({ counts: true, embers: 0, lit: [] })
  })

  it('leave with a shown answer, take nothing away, and come again in two days with another job', () => {
    let p = solve(lit, vane('copper'), noon(3)).player
    p = noteHelp(openStep(p, vane('silver'), versions(vane('silver')), at(noon(9))), vane('silver'), 'answer', at(noon(9)))
    expect(vaneOf(p, '65-types')).toBe('copper')
    expect(win(p, vane('silver'), run, at(noon(9)))).toMatchObject({ counts: false, because: 'answer', embers: 0 })
    expect(daysDue(p, 9, 12)).toEqual([11, 12])
    p = openStep(p, vane('silver'), versions(vane('silver')), at(noon(11)))
    expect(versionOf(p, vane('silver'))).toBe('b0')
    const won = win(p, vane('silver'), run, at(noon(11)))
    expect(won).toMatchObject({ counts: true, embers: PAY.silver })
    expect(buildingOf(won.player, '65-types').lights.silver?.how).toBe('alone')
    expect(daysDue(won.player, 11, 24)).toEqual([23, 24])
  })

  it('do not mind a nudge', () => {
    const p = noteHelp(openStep(lit, vane('copper'), versions(vane('copper')), at(noon(3))), vane('copper'), 'pieces', at(noon(3)))
    const won = win(p, vane('copper'), run, at(noon(3)))
    expect(won).toMatchObject({ counts: true, embers: PAY.copper })
    expect(buildingOf(won.player, '65-types').lights.copper?.how).toBe('nudged')
    expect(daysDue(won.player, 4, 8)).toEqual([8])
  })

  it('are at most three a night, picked once, the longest wait first', () => {
    let p = mia()
    const street = [...buildingsIn(CITY, 'saltwick/0'), ...buildingsIn(CITY, 'saltwick/1')]
    street.forEach((id, i) => {
      p = finish(p, id, noon(1 + Math.floor(i / 5)))
    })
    expect(dueTonight(p, CITY, noon(3)).map(d => d.building)).toEqual(street.slice(0, 3))
    // On day 4 the second five have come too. The ones from day 3 still go first.
    const tonight = dueTonight(p, CITY, noon(4))
    expect(tonight).toEqual(street.slice(0, 3).map(building => ({ building, light: 'copper' })))
    // Doing one does not bring in a fourth, so three is really three.
    p = solve(p, step(street[1]!, 'copper'), noon(4)).player
    expect(dueTonight(p, CITY, noon(4, 1)).map(d => d.building)).toEqual([street[0], street[2]])
    p = solve(p, step(street[0]!, 'copper'), noon(4, 2)).player
    p = noteHelp(openStep(p, step(street[2]!, 'copper'), ['copper', 'b0'], at(noon(4, 2))), step(street[2]!, 'copper'), 'answer', at(noon(4, 2)))
    expect(dueTonight(p, CITY, noon(4, 3))).toEqual([])
    expect(dueTonight(p, CITY, noon(5)).map(d => d.building)).toEqual(street.slice(3, 6))
    // After a very long break it is still three.
    expect(dueTonight(p, CITY, noon(500))).toHaveLength(3)
  })

  it('come to the island the player is on first', () => {
    let p = mia()
    for (const id of buildingsIn(CITY, 'saltwick/0')) p = finish(p, id, noon(1))
    const far = buildingsIn(CITY, 'deepwick/0').slice(0, 3)
    for (const id of far) p = finish(p, id, noon(5))
    expect(dueTonight(p, CITY, noon(9), 'deepwick').map(d => d.building)).toEqual(far)
    expect(dueTonight(p, CITY, noon(9), 'saltwick').every(d => d.building.startsWith('65-'))).toBe(true)
    expect(dueTonight(p, CITY, noon(9), 'foxwick')).toHaveLength(3)
  })
})

describe('the thread of light', () => {
  const go = (p: Player, now: number, island: Parameters<typeof nextStop>[3] = 'saltwick') => nextStop(p, CITY, now, island)
  const [quay, lampStreet, market] = [0, 1, 2].map(i => buildingsIn(CITY, `saltwick/${i}`)) as [readonly string[], readonly string[], readonly string[]]

  it('starts at the first door and follows the lights inside', () => {
    let p = mia()
    expect(go(p, noon(1))).toEqual({ kind: 'building', building: quay[0], light: 0 })
    p = solve(p, step(quay[0]!, 0), noon(1)).player
    expect(go(p, noon(1, 1))).toEqual({ kind: 'building', building: quay[0], light: 1 })
    p = finish(p, quay[0]!, noon(1, 1))
    expect(go(p, noon(1, 2))).toEqual({ kind: 'building', building: quay[1], light: 0 })
  })

  it('leads past a visitor after every three new buildings, and does not insist', () => {
    let p = mia()
    const street = [...quay, ...lampStreet]
    for (let i = 0; i < 6; i++) p = finish(p, street[i]!, noon(1) + i * HOUR / 2)
    p = beatGate(p, CITY, 'saltwick/0', at(noon(1, 5))).player
    expect(go(p, noon(2))).toMatchObject({ kind: 'building' })
    // Two days later there have been six new ones since anybody came by.
    expect(go(p, noon(3))).toEqual({ kind: 'visitor', building: street[0], light: 'copper' })
    // Walked past: three more new ones come first.
    const kinds: string[] = []
    for (let i = 6; i < 9; i++) {
      p = finish(p, street[i]!, noon(3) + i * HOUR / 4)
      kinds.push(go(p, noon(3, 3))!.kind)
    }
    expect(kinds).toEqual(['building', 'building', 'visitor'])
    p = solve(p, step(street[0]!, 'copper'), noon(3, 4)).player
    expect(go(p, noon(3, 5))).toMatchObject({ kind: 'building', building: street[9] })
  })

  it('goes back to what was begun last, but not to what was left behind for something else', () => {
    let p = finish(mia(), lampStreet[0]!, noon(1))
    p = typeDraft(p, step(lampStreet[2]!, 0), { code: 'x' }, at(noon(1, 1)))
    expect(go(p, noon(1, 2))).toMatchObject({ building: lampStreet[2] })
    p = finish(p, lampStreet[3]!, noon(1, 3))
    expect(go(p, noon(1, 4))).toMatchObject({ building: lampStreet[4] })
    p = finish(finish(p, lampStreet[4]!, noon(1, 5)), lampStreet[5]!, noon(1, 6))
    // Everything walked past waits until just before the gate.
    expect(go(p, noon(1, 7))).toMatchObject({ building: lampStreet[1] })
  })

  it('leads to the gate, through it, and on past a district whose moth was beaten first', () => {
    let p = mia()
    for (const id of quay) p = finish(p, id, noon(1))
    expect(go(p, noon(1, 1))).toEqual({ kind: 'gate', street: 'saltwick/0' })
    p = beatGate(p, CITY, 'saltwick/0', at(noon(1, 2))).player
    expect(go(p, noon(1, 3))).toMatchObject({ building: lampStreet[0] })
    p = beatGate(p, CITY, 'saltwick/1', at(noon(1, 4))).player
    expect(go(p, noon(1, 5))).toMatchObject({ building: market[0] })
  })

  it('leads out to sea when the lighthouse is on, and to dark beacons only at the very end', () => {
    let p = mia()
    let now = noon(1)
    for (const isle of CITY) {
      for (const street of streetsOf(CITY, isle.id)) p = beatGate(p, CITY, street, at((now += 1000))).player
      expect(isLighthouseOn(p, CITY, isle.id)).toBe(true)
      const next = CITY[CITY.indexOf(isle) + 1]
      if (next) expect(go(p, now + 1, isle.id)).toEqual({ kind: 'sail', island: next.id })
    }
    expect(go(p, now + 1, 'dawnwick')).toEqual({ kind: 'building', building: 'ml-features', light: 'beacon' })
    for (const id of allBuildings(CITY).filter(b => b.startsWith('ml-'))) p = finish(p, id, (now += 10_000))
    expect(go(p, now + 1, 'dawnwick')).toEqual({ kind: 'sail', island: 'saltwick' })
  })

  it('takes somebody who just follows it through every building and gate, with visitors along the way', () => {
    let p = mia()
    let island: Parameters<typeof nextStop>[3] = 'saltwick'
    let now = noon(1)
    const visited: string[] = []
    let visitors = 0
    let fresh = 0
    for (let guard = 0; guard < 5000; guard++) {
      const stop: Stop | null = go(p, now, island)
      if (stop === null || worldGlow(p, CITY).gatesOpen + worldGlow(p, CITY).beacons === road.length + walk.length) break
      const near = dueTonight(p, CITY, now, island).some(d => spotOf(CITY, d.building)?.island === island)
      if (fresh > 0 && fresh % 3 === 0 && near) expect(stop.kind).toBe('visitor')
      now += 5 * 60_000
      // An hour a day.
      if (new Date(now).getHours() !== 12) now = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), new Date(now).getDate() + 1, 12).getTime()
      if (stop.kind === 'sail') island = stop.island
      else if (stop.kind === 'gate') p = beatGate(p, CITY, stop.street, at(now)).player
      else {
        const won = solve(p, step(stop.building, stop.light), now)
        expect(won.counts).toBe(true)
        p = won.player
        if (stop.kind === 'visitor') {
          visitors++
          fresh = 0
        } else if (stop.light === 'beacon') {
          visited.push(stop.building)
          fresh++
        }
      }
    }
    expect(visited).toEqual(walk)
    expect(worldGlow(p, CITY)).toMatchObject({ buildings: walk.length, beacons: walk.length, gates: road.length, gatesOpen: road.length, light: 1 })
    // Three new ones, one visitor, minus the first evenings on each island.
    expect(visitors).toBeGreaterThan(walk.length / 5)
  })

  it('always has somewhere to go for anybody, whatever they did', () => {
    const rng = rngFrom(11)
    for (let i = 0; i < 300; i++) {
      let p = mia()
      let now = noon(1)
      for (let k = 0; k < 60; k++) p = randomPlay(rng, p, at((now += rng() * 5 * HOUR)))
      const stop = go(p, now, pick(rng, CITY).id)
      expect(stop).not.toBeNull()
      if (stop?.kind === 'building') expect(isLit(p, stop.building, stop.light)).toBe(false)
      if (stop?.kind === 'gate') expect(p.gates[stop.street]).toBeUndefined()
      if (stop?.kind === 'visitor') expect(visitorAt(p, stop.building, now)).toBe(stop.light)
    }
  })
})

describe('embers', () => {
  it('are never paid twice for the same thing', () => {
    let p = pay(mia(), 'race/7', 10)
    expect(pay(p, 'race/7', 10)).toBe(p)
    p = lightLamp(p, 'saltwick/0', 3)
    expect(lightLamp(p, 'saltwick/0', 3)).toBe(p)
    expect(isLampLit(p, 'saltwick/0', 3)).toBe(true)
    expect(isLampLit(p, 'saltwick/1', 3)).toBe(false)
    p = pickEmber(pickEmber(p, 'saltwick/0', 9), 'saltwick/0', 200)
    expect(pickEmber(p, 'saltwick/0', 9)).toBe(p)
    expect(isPicked(p, 'saltwick/0', 9) && !isPicked(p, 'saltwick/0', 10)).toBe(true)
    p = catchMoth(catchMoth(p, 'name', 'pritn("hi")', '65-strings', at(noon(1))), 'name', 'totl', '65-loops', at(noon(2)))
    expect(purse(p)).toBe(10 + PAY.lamp + 2 + PAY.species)
  })
})

describe('the Mothbook', () => {
  it('keeps the first line and counts the rest', () => {
    let p = seeMoth(mia(), 'name', at(noon(1)))
    expect(seeMoth(p, 'name', at(noon(2)))).toBe(p)
    expect(speciesCaught(p)).toEqual([])
    p = catchMoth(p, 'name', '  pritn("hi")  ', '65-strings', at(noon(2)))
    p = catchMoth(p, 'name', 'totl = 1', '65-loops', at(noon(3)))
    expect(pageOf(p, 'name')).toMatchObject({ seen: noon(1), caught: noon(2), hatch: { line: '  pritn("hi")', building: '65-strings', at: noon(2) } })
    expect(caughtCount(p, 'name')).toBe(2)
    expect(speciesCaught(p)).toEqual(['name'])
    // One that was never seen first gets both dates at once.
    expect(pageOf(catchMoth(p, 'quote', 'print("', '65-strings', at(noon(4))), 'quote')).toMatchObject({ seen: noon(4), caught: noon(4) })
  })
})

describe('records', () => {
  const beacon = step('65-loops', 'beacon')
  it('are kept for the beacon, by runtime, and only broken by something better', () => {
    let won = solve(mia(), beacon, noon(1), { by: 'python 3.14', lines: 6, work: 40 })
    expect(won.broke).toEqual([])
    won = solve(won.player, beacon, noon(2), { by: 'python 3.14', lines: 4, work: 50 })
    expect(won.broke).toEqual(['lines'])
    won = solve(won.player, beacon, noon(3), { by: 'python 3.14', lines: 4, work: 40 })
    expect(won.broke).toEqual([])
    expect(workOf(won.player, beacon).best).toEqual({ 'python 3.14': { lines: { n: 4, at: noon(2) }, work: { n: 40, at: noon(1) } } })
    const other = solve(won.player, beacon, noon(4), { by: 'python 3.15', lines: 9, work: 9 })
    expect(Object.keys(workOf(other.player, beacon).best)).toHaveLength(2)
    expect(workOf(solve(mia(), step('65-loops', 0), noon(1)).player, step('65-loops', 0)).best).toEqual({})
  })

  it('are not set on the day the answer was shown, and can be from the next day', () => {
    let p = noteHelp(openStep(mia(), beacon, versions(beacon), at(noon(1))), beacon, 'answer', at(noon(1)))
    p = solve(p, beacon, noon(1, 1)).player
    expect(isLit(p, '65-loops', 'beacon')).toBe(true)
    expect(versionOf(p, beacon)).toBe('b0')
    // The beacon is lit, so sitting down again is about the record on the main program.
    p = openStep(p, beacon, versions(beacon), at(noon(1, 2)))
    expect(versionOf(p, beacon)).toBe('main-beacon')
    expect(workOf(win(p, beacon, run, at(noon(1, 2))).player, beacon).best).toEqual({})
    expect(workOf(win(p, beacon, run, at(noon(2))).player, beacon).best).toHaveProperty('python 3.14')
  })
})

describe('the rest of a player', () => {
  it('has a name that fits, in any alphabet', () => {
    expect(cleanName('  Mia   Rose ')).toBe('Mia Rose')
    expect(cleanName('مُحَمَّد')).toBe('مُحَمَّد')
    expect(cleanName('Jose\u0301')).toBe('José')
    expect(cleanName('👩‍👩‍👧‍👦'.repeat(20))).toBe('👩‍👩‍👧‍👦'.repeat(16))
    expect(cleanName('a\u202eb\nc\u0000d')).toBe('a b c d')
    expect(cleanName('abcdefghijklmno pqrst')).toBe('abcdefghijklmno')
    for (const nothing of ['', '   ', '\u200b\u200b', '\u200d', '\u2066\u2069', '\n']) expect(cleanName(nothing)).toBe('')
    expect(rename(mia(), '   ', at(noon(2))).name.v).toBe('Mia')
    expect(rename(mia(), 'Noor', at(noon(2))).name.v).toBe('Noor')
  })

  it('has settings that make sense even when the saved ones do not', () => {
    expect(settingsOf(mia())).toEqual({ text: 1, motion: 'system', music: 0.7, sounds: 0.8, quality: 'auto' })
    let p = setSetting(setSetting(mia(), 'text', 1.5, at(noon(1))), 'motion', 'calm', at(noon(1)))
    expect(settingsOf(p)).toMatchObject({ text: 1.5, motion: 'calm' })
    expect(setSetting(p, 'text', 1.5, at(noon(2)))).toBe(p)
    p = { ...p, settings: { text: { v: 900, t: 1 }, motion: { v: 'wild', t: 1 }, music: { v: '1', t: 1 }, sounds: { v: 0, t: 1 } } }
    expect(settingsOf(p)).toEqual({ text: 1, motion: 'system', music: 0.7, sounds: 0, quality: 'auto' })
  })

  it('remembers islands, story beats and time', () => {
    let p = reachIsland(mia(), 'deepwick', at(noon(2)))
    expect(reachIsland(p, 'deepwick', at(noon(3)))).toBe(p)
    expect(p.islands).toEqual({ deepwick: noon(2) })
    p = seeBeat(p, 'dock', at(noon(2)))
    expect(seeBeat(p, 'dock', at(noon(3)))).toBe(p)
    expect(hasSeen(p, 'dock') && !hasSeen(p, 'gate')).toBe(true)
    p = playFor(playFor(p, 59.6, at(noon(4))), 30, at(noon(5), 'd1.1'))
    expect(p).toMatchObject({ last: noon(5), time: { 'd1.0': 60, 'd1.1': 30 } })
    expect(learned(finish(p, '65-strings', noon(5)))).toEqual(['65-strings'])
  })

  it('keeps the programs a player writes for themselves', () => {
    let p = keepPiece(mia(), 'lamp', { name: '', code: 'jump = 12' }, at(noon(2)))
    p = keepPiece(keepPiece(p, 'roof/1', { name: 'stairs', code: 'roof = [1, 2]' }, at(noon(2))), 'roof/2', { name: 'waves', code: 'roof = [2, 1]' }, at(noon(3)))
    expect(pieceOf(p, 'lamp')?.code).toBe('jump = 12')
    expect(piecesOf(p, 'roof').map(s => s.name)).toEqual(['waves', 'stairs'])
    expect(keepPiece(p, 'roof/2', { name: 'waves', code: 'roof = [2, 1]' }, at(noon(9)))).toBe(p)
    p = throwAwayPiece(p, 'roof/2', at(noon(4)))
    expect(throwAwayPiece(p, 'roof/2', at(noon(5)))).toBe(p)
    expect(piecesOf(p, 'roof').map(s => s.id)).toEqual(['roof/1'])
    expect(pieceOf(p, 'roof/2')).toBeUndefined()
    expect(piecesOf(p, 'lamp')).toHaveLength(1)
  })

  it('remembers how an opener went, so closing the game does not mean playing it again', () => {
    const s = step('65-loops', 1)
    const p = noteOpener(mia(), s, 'missed', at(noon(1)))
    expect([openerOf(p, s), openerOf(p, step('65-loops', 2))]).toEqual(['missed', null])
    expect(noteOpener(p, s, 'missed', at(noon(2)))).toBe(p)
  })

  it('keeps a huge paste from filling the laptop', () => {
    const p = typeDraft(mia(), step('65-strings', 0), { code: 'x'.repeat(5_000_000), files: { 'a.py': 'y'.repeat(5_000_000) } }, at(noon(1)))
    expect(draftOf(p, step('65-strings', 0))?.code).toHaveLength(LONGEST_CODE)
    expect(draftOf(p, step('65-strings', 0))?.files?.['a.py']).toHaveLength(LONGEST_CODE)
    expect(typeDraft(p, step('65-strings', 0), { code: 'x'.repeat(5_000_000), files: { 'a.py': 'y'.repeat(5_000_000) } }, at(noon(2)))).toBe(p)
  })

  it('counts runs of a program', () => {
    let p = countTry(countTry(mia(), step('65-strings', 0), at(noon(1))), step('65-strings', 0), at(noon(1), 'd1.1'))
    expect(triesOf(p, step('65-strings', 0))).toBe(2)
    p = countTry(p, step('65-strings', 1), at(noon(1)))
    expect(triesOf(p, step('65-strings', 0))).toBe(2)
  })
})

describe('the people on one laptop', () => {
  it('are at most six, and taking one down keeps their city', () => {
    let save = EMPTY_SAVE
    for (let i = 0; i < 8; i++) save = addPlayer(save, newPlayer(`p${i}`, `P${i}`, {}, at(noon(1, i))))
    expect(roster(save).map(p => p.id)).toEqual(['p5', 'p4', 'p3', 'p2', 'p1', 'p0'])
    expect(hasRoom(save)).toBe(false)
    expect(MOST_PLAYERS).toBe(6)
    save = changePlayer(save, 'p2', p => finish(p, '65-strings', noon(2)))
    save = setGone(save, 'p2', true, at(noon(3)))
    expect(hasRoom(save)).toBe(true)
    expect(takenDown(save).map(p => p.id)).toEqual(['p2'])
    expect(setGone(save, 'p2', true, at(noon(4)))).toBe(save)
    save = setGone(save, 'p2', false, at(noon(4)))
    expect(isLit(findPlayer(save, 'p2')!, '65-strings', 'beacon')).toBe(true)
    expect(changePlayer(save, 'nobody', p => rename(p, 'x', at(1)))).toBe(save)
  })

  it('can bring an older copy back without losing what was won since', () => {
    const s = step('65-strings', 0)
    const old = addPlayer(EMPTY_SAVE, typeDraft(solve(mia(), s, noon(1)).player, s, { code: 'print("good")' }, at(noon(1))))
    let now = changePlayer(old, 'p0', p => rename(typeDraft(finish(p, '65-variables', noon(2)), s, { code: '' }, at(noon(2))), 'Oops', at(noon(2))))
    now = setGone(now, 'p0', true, at(noon(2)))
    const back = findPlayer(bringBack(now, old, at(noon(3))), 'p0')!
    expect(back.name.v).toBe('Mia')
    expect(back.gone?.v).toBe(false)
    expect(draftOf(back, s)?.code).toBe('print("good")')
    expect(isLit(back, '65-variables', 'beacon')).toBe(true)
    expect(earned(back)).toBe(4 * PAY.floor + PAY.beacon)
    // Even when the laptop's clock has fallen back to before all of it.
    expect(findPlayer(bringBack(now, old, at(5)), 'p0')!.name.v).toBe('Mia')
  })
})

describe('the city', () => {
  it('is the road of src/content/path.ts, whole and in order', () => {
    expect(allBuildings(CITY)).toEqual(walk)
    expect(new Set(walk).size).toBe(walk.length)
    expect(CITY.flatMap(isle => streetsOf(CITY, isle.id))).toHaveLength(road.length)
    expect(buildingsIn(CITY, 'deepwick/0')).toEqual(road.find(s => s.island === 'deepwick')?.lessons)
    expect(spotOf(CITY, 'nowhere')).toBeUndefined()
    expect(buildingsIn(CITY, 'nowhere/9')).toEqual([])
    expect(islandGlow(mia(), CITY, 'foxwick')).toEqual({ buildings: 12, beacons: 0, golds: 0, gates: 2, gatesOpen: 0, light: 0 })
  })
})
