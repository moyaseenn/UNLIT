/**
 * Random saves for the tests, from a seed, so a failure can be repeated.
 *
 * randomSave() makes any save that could be read from a disk. It draws from very
 * few ids, dates and values on purpose: ties, collisions and two different values
 * with the same date are where a merge goes wrong, and they come up all the time.
 *
 * randomPlay() makes a save the way a person does, by calling the real rules.
 */
import { stamp } from '../../src/play/join'
import {
  addPlayer, beatGate, catchMoth, changePlayer, countTry, EMPTY_SAVE, FLOORS, HELPS, HOWS, keepPiece, lightLamp, LIGHTS, newPlayer, noteHelp, noteOpener,
  openStep, pickEmber, playFor, readSave, reachIsland, rename, seeBeat, seeMoth, setGone, setSetting, throwAwayPiece, typeDraft, VANES, win,
  type At, type Player, type Save, type Step,
} from '../../src/play/progress'
import { CITY } from '../../src/play/streets'

export type Rng = () => number

/** mulberry32 */
export function rngFrom(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const upTo = (rng: Rng, n: number): number => Math.floor(rng() * n)
export const pick = <T>(rng: Rng, xs: readonly T[]): T => xs[upTo(rng, xs.length)]!
export const shuffle = <T>(rng: Rng, xs: readonly T[]): T[] => {
  const out = [...xs]
  for (let i = out.length - 1; i > 0; i--) {
    const j = upTo(rng, i + 1)
    const x = out[i]!
    out[i] = out[j]!
    out[j] = x
  }
  return out
}

/** Freeze everything inside, so a function that changes its input throws. */
export function freeze<T>(x: T): T {
  if (typeof x === 'object' && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x)
    Object.values(x).forEach(freeze)
  }
  return x
}

/** The same text for the same content, whatever order the keys are in. Written apart from order() in join.ts, so it can check it. */
export function canon(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(canon).join()}]`
  if (typeof x === 'object' && x !== null) {
    const keys = Object.keys(x).filter(k => (x as Record<string, unknown>)[k] !== undefined).sort()
    return `{${keys.map(k => `${JSON.stringify(k)}:${canon((x as Record<string, unknown>)[k])}`).join()}}`
  }
  return JSON.stringify(x) ?? 'undefined'
}

type Maker = () => unknown

export function randomSave(rng: Rng): Save {
  const maybe = (chance: number, make: Maker) => (rng() < chance ? make() : undefined)
  const map = (keys: readonly (string | number)[], chance: number, make: Maker) =>
    Object.fromEntries(keys.flatMap(k => (rng() < chance ? [[k, make()]] : [])))
  const date = () => upTo(rng, 4)
  const count = () => upTo(rng, 4)
  const word = () => pick(rng, ['a', 'b', 'c'])
  const code = () => pick(rng, ['', 'x = 1', 'x = 2', 'print("é")'])
  const stamped = (make: Maker) => () => ({ v: make(), t: date() })
  const mark = () => ({ n: count(), at: date() })
  const tally = () => map(['d1.0', 'd1.1', 'd2.0'], 0.5, count)
  const anything: Maker = () => pick<Maker>(rng, [() => null, () => rng() < 0.5, count, word, () => [count(), word()], () => ({ [word()]: anything() }), () => ({ [word()]: count(), [word()]: word() })])()
  const best = () => ({ lines: maybe(0.7, mark), work: maybe(0.7, mark) })
  const building = () => ({
    lights: map(LIGHTS, 0.5, () => ({ at: date(), how: pick(rng, [...HOWS, 'flown']) })),
    desk: map(LIGHTS, 0.3, () => ({ on: maybe(0.7, stamped(word)), opener: maybe(0.3, stamped(word)), help: map(HELPS, 0.3, date) })),
    work: map(['0', 'beacon', 'b1'], 0.5, () => ({
      draft: maybe(0.7, stamped(() => (rng() < 0.3 ? { code: code(), files: map(['a.py', 'b.py'], 0.5, code) } : { code: code() }))),
      tries: tally(), shown: maybe(0.3, date), best: map(['python 3.14', 'java 25'], 0.4, best),
    })),
    missed: maybe(0.3, date),
    ...(rng() < 0.2 ? { polished: anything() } : {}),
  })
  const ids = ['k1', 'k2', 'k3', 'k4']
  const player = (id: string) => ({
    id,
    ids: rng() < 0.15 ? { [id]: 1, [pick(rng, ids)]: 1 } : {},
    made: maybe(0.8, date), name: stamped(word)(), gone: maybe(0.2, stamped(() => rng() < 0.5)),
    look: map(['cloak', 'pet'], 0.5, stamped(word)), settings: map(['text', 'music'], 0.4, stamped(anything)),
    buildings: map(['65-strings', '65-loops', 'git-start'], 0.5, building),
    paid: map(['65-strings/0', 'gate/saltwick/0', 'lamp/saltwick/0/3'], 0.4, count),
    found: map(['saltwick/0', 'saltwick/1'], 0.5, () => pick(rng, ['', '1', '8', 'f', '03', '70c'])),
    bought: map(['pet-cat', 'kite-long'], 0.4, mark),
    moths: map(['name', 'indent'], 0.5, () => ({
      seen: maybe(0.8, date), caught: maybe(0.5, date), count: tally(), hatch: maybe(0.5, () => ({ line: code(), building: word(), at: date() })),
    })),
    gates: map(['saltwick/0', 'saltwick/1'], 0.3, date), lamps: map(['saltwick/0'], 0.5, () => pick(rng, ['1', '2', '01'])),
    islands: map(['saltwick', 'deepwick'], 0.4, date), beats: map(['dock', 'first-light'], 0.4, date),
    pieces: map(['lamp', 'roof/1'], 0.4, stamped(() => (rng() < 0.3 ? null : { name: word(), code: code() }))),
    last: date(), time: tally(),
    ...(rng() < 0.2 ? { medals: anything() } : {}),
  })
  const raw = {
    v: 1,
    players: map(ids, 0.45, () => null),
    met: map(['m1', 'm2'], 0.3, stamped(anything)),
    ...(rng() < 0.2 ? { tide: anything() } : {}),
  }
  for (const id of Object.keys(raw.players)) (raw.players as Record<string, unknown>)[id] = player(id)
  return freeze(readSave(JSON.parse(JSON.stringify(raw)))!)
}

/** One thing a person might do, done with the real rules. */
export function randomPlay(rng: Rng, p: Player, at: At): Player {
  const near = CITY.slice(0, 2).flatMap(isle => isle.districts.slice(0, 2).flat())
  const step: Step = { building: pick(rng, near), light: pick(rng, LIGHTS) }
  const street = pick(rng, ['saltwick/0', 'saltwick/1', 'deepwick/0'])
  const actions: (() => Player)[] = [
    () => openStep(p, step, [String(step.light), 'b0', 'b1'], at),
    () => typeDraft(p, step, { code: `x = ${upTo(rng, 1000)}` }, at),
    () => countTry(p, step, at),
    () => noteHelp(p, step, pick(rng, HELPS), at),
    () => noteOpener(p, step, pick(rng, ['got', 'missed']), at),
    () => win(p, step, { by: 'python 3.14', lines: 1 + upTo(rng, 9), work: 1 + upTo(rng, 99) }, at).player,
    () => win(p, { building: step.building, light: pick(rng, FLOORS) }, null, at).player,
    () => win(p, { building: step.building, light: 'beacon' }, null, at).player,
    () => VANES.reduce((q, light) => win(q, { building: step.building, light }, null, at).player, p),
    () => (rng() < 0.2 ? beatGate(p, CITY, street, at, rng() < 0.5 ? undefined : [step.building]).player : p),
    () => seeMoth(p, pick(rng, ['name', 'indent', 'quote']), at),
    () => catchMoth(p, pick(rng, ['name', 'indent', 'quote']), `pritn(${upTo(rng, 9)})`, step.building, at),
    () => pickEmber(p, street, upTo(rng, 40)),
    () => lightLamp(p, street, upTo(rng, 12)),
    () => reachIsland(p, pick(rng, CITY).id, at),
    () => seeBeat(p, pick(rng, ['dock', 'first-light', 'gate']), at),
    () => keepPiece(p, pick(rng, ['lamp', 'roof/1']), { name: 'waves', code: `light(${upTo(rng, 99)})` }, at),
    () => throwAwayPiece(p, 'roof/1', at),
    () => rename(p, pick(rng, ['Mia', 'Yusuf', 'Noor']), at),
    () => setSetting(p, 'music', upTo(rng, 11) / 10, at),
    () => playFor(p, upTo(rng, 60), at),
    () => ({ ...p, look: { ...p.look, pet: stamp(p.look.pet, pick(rng, ['cat', 'hedgehog']), at.now) } }),
  ]
  return pick(rng, actions)()
}

/** A save with some players in it who have all done `steps` things. */
export function playedSave(rng: Rng, players: number, steps: number, start: number, who = 'd1.0'): Save {
  let save = EMPTY_SAVE
  let now = start
  for (let i = 0; i < players; i++) save = addPlayer(save, newPlayer(`p${i}`, `Player ${i}`, { cloak: 'plain' }, { now, who }))
  for (let i = 0; i < steps; i++) {
    now += upTo(rng, 3_600_000)
    save = changePlayer(save, `p${upTo(rng, players)}`, p => randomPlay(rng, p, { now, who }))
    if (rng() < 0.01) save = setGone(save, `p${upTo(rng, players)}`, rng() < 0.5, { now, who })
  }
  return save
}
