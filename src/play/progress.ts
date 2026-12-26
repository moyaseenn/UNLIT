/**
 * The rules of progress: what lights what, what it pays, when a building comes
 * back, and where the thread of light leads.
 *
 * Everything here is a small function that takes a player and gives a new one
 * back, or the very same object when nothing changed. Nothing reads the clock,
 * the screen or the storage: the caller passes the moment in (save.ts hands it
 * out), so every rule can be tested on any date.
 *
 * Two rules hold everywhere. Nothing is ever locked, so no function here says
 * no to going somewhere. And nothing counts what a player has not done: there is
 * no total of visitors waiting, no missed days and no lost lights.
 */
import type { IslandId } from '../content/town'
import type { Json } from '../engine/types'
import type { Shape } from '../world/shape'
import { countBits, hasBit, raise, stamp, total, withBit, type Dict, type Stamped } from './join'
import { dayOf, pastDay } from './days'
import {
  bestKind, blankPlayer, cleanName, EMPTY_SAVE, findPlayer, FLOORS, HELPS, isSign, LIGHTS, lightKind, LONGEST_CODE, merge, VANES,
  type Best, type Building, type BuildingId, type Desk, type Draft, type Help, type How, type LightId, type MothPage, type Piece, type Player,
  type PlayerId, type Save, type Stand, type StreetId, type VaneId, type Work,
} from './player'
import { allBuildings, buildingsIn, spotOf, streetsOf, type City } from './streets'

export * from './player'

/** When something happens, and in which tab of which laptop. */
export interface At {
  readonly now: number
  readonly who: string
}

/** One light of one building, which is also one program to write. */
export interface Step {
  readonly building: BuildingId
  readonly light: LightId
}

// ---- The people on this laptop ----------------------------------------------

export const MOST_PLAYERS = 6

/** Somebody new. The name can be '' and come later: until then any name this person ever had wins over none. */
export const newPlayer = (id: PlayerId, name: string, look: Dict<string>, at: At): Player => {
  const blank = blankPlayer(id)
  const clean = cleanName(name)
  return {
    ...blank,
    made: at.now,
    last: at.now,
    name: clean === '' ? blank.name : stamp(undefined, clean, at.now),
    look: Object.fromEntries(Object.entries(look).map(([slot, item]) => [slot, stamp(undefined, item, at.now)])),
  }
}

export const rename = (p: Player, name: string, at: At): Player => {
  const clean = cleanName(name)
  return clean === '' || clean === p.name.v ? p : { ...p, name: stamp(p.name, clean, at.now) }
}

/** The players to show, the one who played last first. */
export const roster = (save: Save): Player[] =>
  Object.values(save.players)
    .filter(p => !p.gone?.v)
    .sort((a, b) => b.last - a.last || (a.id < b.id ? -1 : 1))

export const takenDown = (save: Save): Player[] => Object.values(save.players).filter(p => p.gone?.v)
export const hasRoom = (save: Save): boolean => roster(save).length < MOST_PLAYERS

/** Change one player. Unknown ids change nothing. */
export function changePlayer(save: Save, id: PlayerId, change: (p: Player) => Player): Save {
  const p = findPlayer(save, id)
  const next = p && change(p)
  return !next || next === p ? save : { ...save, players: { ...save.players, [next.id]: next } }
}

/** Six fit on one laptop. A save that arrives in a file is always let in, whatever this says. */
export const addPlayer = (save: Save, p: Player): Save =>
  hasRoom(save) || findPlayer(save, p.id) ? merge(save, { ...EMPTY_SAVE, players: { [p.id]: p } }) : save

/** Take a player off the list, or put them back. Their city is kept either way. */
export const setGone = (save: Save, id: PlayerId, gone: boolean, at: At): Save =>
  changePlayer(save, id, p => ((p.gone?.v ?? false) === gone ? p : { ...p, gone: stamp(p.gone, gone, at.now) }))

/**
 * Two players are one person, for when somebody started afresh on a new laptop
 * before bringing their save over. Everything both did is kept, and copies under
 * either name join the same person from now on.
 */
export function samePerson(save: Save, one: PlayerId, other: PlayerId, at: At): Save {
  const link: Player = { ...blankPlayer(one), ids: { [one]: 1, [other]: 1 } }
  return setGone(merge(save, { ...EMPTY_SAVE, players: { [one]: link } }), one, false, at)
}

/** The choices on the settings page. Volumes go from 0 to 1, and text 1 is the normal size. */
export interface Settings {
  text: number
  motion: 'system' | 'full' | 'calm'
  music: number
  sounds: number
  quality: 'auto' | 'low' | 'high'
}

export const FIRST_SETTINGS: Settings = { text: 1, motion: 'system', music: 0.7, sounds: 0.8, quality: 'auto' }

const between = (low: number, high: number) => (v: unknown) => typeof v === 'number' && v >= low && v <= high
const among = (...words: string[]) => (v: unknown) => typeof v === 'string' && words.includes(v)
const FITS: Record<keyof Settings, (v: unknown) => boolean> = {
  text: between(0.5, 3),
  motion: among('system', 'full', 'calm'),
  music: between(0, 1),
  sounds: between(0, 1),
  quality: among('auto', 'low', 'high'),
}

/** What the player chose. Anything missing or impossible is as it was at the start. */
export const settingsOf = (p: Player): Settings => {
  const chosen = Object.entries(FITS).flatMap(([key, fits]) => {
    const v = p.settings[key]?.v
    return fits(v) ? [[key, v]] : []
  })
  return { ...FIRST_SETTINGS, ...Object.fromEntries(chosen) }
}

export const setSetting = <K extends keyof Settings>(p: Player, key: K, value: Settings[K], at: At): Player =>
  p.settings[key]?.v === value ? p : { ...p, settings: { ...p.settings, [key]: stamp(p.settings[key], value as Json, at.now) } }

// ---- Embers -----------------------------------------------------------------

/**
 * What things pay. A program pays once, whoever helped with it: help is never
 * punished. tests/play/economy.test.ts plays these numbers against the prices in
 * wardrobe.ts, so change them together.
 */
export const PAY = {
  floor: 4,
  beacon: 12,
  copper: 8,
  silver: 10,
  gold: 12,
  lamp: 3,
  /** the first moth of each species */
  species: 5,
  gate: 40,
} as const

/** Pay a reward. Every reward has a name of its own and is only ever paid once, in whatever tab or laptop. */
export const pay = (p: Player, reward: string, embers: number): Player =>
  p.paid[reward] === undefined ? { ...p, paid: { ...p.paid, [reward]: embers } } : p

const sum = (xs: Iterable<number>): number => {
  let all = 0
  for (const x of xs) all += x
  return all
}

/** All embers ever earned, the ones picked up in the streets included. */
export const earned = (p: Player): number => sum(Object.values(p.paid)) + sum(Object.values(p.found).map(countBits))
export const spent = (p: Player): number => sum(Object.values(p.bought).map(b => b.n))

/** What is left to spend. */
export const purse = (p: Player): number => Math.max(0, earned(p) - spent(p))

/**
 * The same embers can be spent in two places at once: the cat on one laptop, the
 * kite on the other. After the saves are joined both are kept, and what is
 * missing is forgiven once, so nobody works off a debt they cannot see.
 */
export function settleUp(p: Player): Player {
  const missing = spent(p) - earned(p)
  return missing > 0 ? pay(p, `forgiven/${spent(p)}`, missing) : p
}

/** Ember number `n` hanging in a street. It can be picked up once. */
export const pickEmber = (p: Player, street: StreetId, n: number): Player => {
  const row = p.found[street] ?? ''
  const next = withBit(row, n)
  return next === row ? p : { ...p, found: { ...p.found, [street]: next } }
}

export const isPicked = (p: Player, street: StreetId, n: number): boolean => hasBit(p.found[street] ?? '', n)

// ---- The street -------------------------------------------------------------

export function lightLamp(p: Player, street: StreetId, n: number): Player {
  const row = p.lamps[street] ?? ''
  const next = withBit(row, n)
  return next === row ? p : pay({ ...p, lamps: { ...p.lamps, [street]: next } }, `lamp/${street}/${n}`, PAY.lamp)
}

export const isLampLit = (p: Player, street: StreetId, n: number): boolean => hasBit(p.lamps[street] ?? '', n)

/** Note the first time of something: an island reached, a story beat seen. */
const firstTime = <M extends object>(all: M, key: string, now: number): M => (Object.hasOwn(all, key) ? all : { ...all, [key]: now })

export const reachIsland = (p: Player, island: IslandId, at: At): Player => {
  const islands = firstTime(p.islands, island, at.now)
  return islands === p.islands ? p : { ...p, islands }
}

export const seeBeat = (p: Player, beat: string, at: At): Player => {
  const beats = firstTime(p.beats, beat, at.now)
  return beats === p.beats ? p : { ...p, beats }
}

export const hasSeen = (p: Player, beat: string): boolean => p.beats[beat] !== undefined

/** Count time spent playing, and remember when it was. Call it every minute or so, and when the game is left. */
export const playFor = (p: Player, seconds: number, at: At): Player => ({
  ...p,
  last: Math.max(p.last, at.now),
  time: seconds > 0 ? raise(p.time, at.who, Math.round(seconds)) : p.time,
})

// ---- The Mothbook -----------------------------------------------------------

const BLANK_PAGE: MothPage = { count: {} }

export const pageOf = (p: Player, species: string): MothPage => p.moths[species] ?? BLANK_PAGE

/** A moth came out. Its page in the book opens, with only its shadow on it. */
export const seeMoth = (p: Player, species: string, at: At): Player => {
  const page = pageOf(p, species)
  return page.seen === undefined ? { ...p, moths: { ...p.moths, [species]: { ...page, seen: at.now } } } : p
}

/** A moth was caught by fixing `line` in `building`. The first catch keeps the line that hatched it. */
export function catchMoth(p: Player, species: string, line: string, building: BuildingId, at: At): Player {
  const page = pageOf(p, species)
  const caught: MothPage = {
    ...page,
    seen: page.seen ?? at.now,
    caught: page.caught ?? at.now,
    count: raise(page.count, at.who),
    hatch: page.hatch ?? { line: line.trimEnd().slice(0, 300), building, at: at.now },
  }
  return pay({ ...p, moths: { ...p.moths, [species]: caught } }, `moth/${species}`, PAY.species)
}

export const caughtCount = (p: Player, species: string): number => total(pageOf(p, species).count)
export const speciesCaught = (p: Player): string[] => Object.keys(p.moths).filter(s => p.moths[s]?.caught !== undefined)

// ---- The player's own programs ----------------------------------------------

/**
 * Keep a program that is the player's own. The first word of the id says what it
 * is for: 'lamp' is the file in their lamp, 'roof/2' a course, 'sign/1' a show.
 */
export function keepPiece(p: Player, id: string, piece: Piece, at: At): Player {
  const next: Piece = { name: cleanName(piece.name), code: piece.code.slice(0, LONGEST_CODE) }
  const was = p.pieces[id]
  return was?.v?.name === next.name && was.v.code === next.code ? p : { ...p, pieces: { ...p.pieces, [id]: stamp(was, next, at.now) } }
}

export const throwAwayPiece = (p: Player, id: string, at: At): Player =>
  p.pieces[id]?.v ? { ...p, pieces: { ...p.pieces, [id]: stamp(p.pieces[id], null, at.now) } } : p

export const pieceOf = (p: Player, id: string): Piece | undefined => p.pieces[id]?.v ?? undefined

/** All pieces of one kind ('roof'), the one changed last first. */
export const piecesOf = (p: Player, kind: string): { id: string; name: string; code: string; at: number }[] =>
  Object.entries(p.pieces)
    .flatMap(([id, s]) => (s.v && id.split('/')[0] === kind ? [{ id, name: s.v.name, code: s.v.code, at: s.t }] : []))
    .sort((a, b) => b.at - a.at)

// ---- Inside a building ------------------------------------------------------

const DARK: Building = { lights: {}, desk: {}, work: {} }
const CLEAR: Desk = { help: {} }
const UNTRIED: Work = { tries: {}, best: {} }

export const buildingOf = (p: Player, id: BuildingId): Building => p.buildings[id] ?? DARK
export const isLit = (p: Player, id: BuildingId, light: LightId): boolean => p.buildings[id]?.lights[light] !== undefined

const deskOf = (p: Player, step: Step): Desk => buildingOf(p, step.building).desk[step.light] ?? CLEAR

const edit = (p: Player, id: BuildingId, change: Partial<Building>): Player => ({
  ...p,
  buildings: { ...p.buildings, [id]: { ...buildingOf(p, id), ...change } },
})

const editDesk = (p: Player, step: Step, desk: Desk): Player =>
  edit(p, step.building, { desk: { ...buildingOf(p, step.building).desk, [step.light]: desk } })

/**
 * Which version of a program is on the desk: a key like '0', 'beacon' or, after
 * an answer was shown, one from the practice bank like 'b3'.
 */
export const versionOf = (p: Player, step: Step): string => deskOf(p, step).on?.v ?? String(step.light)

export const workOf = (p: Player, step: Step): Work => buildingOf(p, step.building).work[versionOf(p, step)] ?? UNTRIED

const editWork = (p: Player, step: Step, change: Partial<Work>): Player =>
  edit(p, step.building, {
    work: { ...buildingOf(p, step.building).work, [versionOf(p, step)]: { ...workOf(p, step), ...change } },
  })

/** The highest rung of help used on the version that is on the desk now. */
export function helpUsed(p: Player, step: Step): Help | null {
  const { on, help } = deskOf(p, step)
  const since = on?.t ?? 0
  return HELPS.findLast(h => (help[h] ?? -1) >= since) ?? null
}

/**
 * Sit down at a step. `versions` are the keys of its programs, the main one
 * first. The one on the desk stays there until its answer has been shown. Then a
 * version nobody has given away is laid out, or, when all of them have been, the
 * one shown longest ago. So there is always something to write.
 *
 * Coming back to a beacon that is lit is about the record, and records are only
 * compared on the main program, so that one is laid out again.
 */
export function openStep(p: Player, step: Step, versions: readonly string[], at: At): Player {
  const desk = deskOf(p, step)
  const again = step.light === 'beacon' && isLit(p, step.building, 'beacon') ? versions[0] : undefined
  if (desk.on && versions.includes(desk.on.v) && desk.on.v === (again ?? desk.on.v) && helpUsed(p, step) !== 'answer') return p
  const { work } = buildingOf(p, step.building)
  const shown = (v: string) => work[v]?.shown ?? 0
  const next = again ?? [...versions].sort((a, b) => shown(a) - shown(b))[0]
  if (next === undefined) return p
  // Later than any help already used, so that help belongs to the version before.
  const after = Math.max(desk.on?.t ?? 0, ...Object.values(desk.help))
  return editDesk(p, step, { ...desk, on: stamp({ v: null, t: after }, next, at.now) })
}

/** Note how the small game that opens a floor went, in whatever word the stage uses for it. */
export const noteOpener = (p: Player, step: Step, how: string, at: At): Player => {
  const desk = deskOf(p, step)
  return desk.opener?.v === how ? p : editDesk(p, step, { ...desk, opener: stamp(desk.opener, how, at.now) })
}

/** How the opener of a floor went, null when it was not played yet. */
export const openerOf = (p: Player, step: Step): string | null => deskOf(p, step).opener?.v ?? null

/** The player used a rung of the help ladder. A visitor's job whose answer had to be shown is a miss: nothing is lost, and they come again soon. */
export function noteHelp(p: Player, step: Step, help: Help, at: At): Player {
  const desk = deskOf(p, step)
  const now = Math.max(at.now, desk.on?.t ?? 0)
  const noted = editDesk(p, step, { ...desk, help: { ...desk.help, [help]: Math.max(desk.help[help] ?? 0, now) } })
  if (help !== 'answer') return noted
  const shown = editWork(noted, step, { shown: Math.max(workOf(noted, step).shown ?? 0, now) })
  const { missed = 0 } = buildingOf(p, step.building)
  return visitorAt(p, step.building, at.now) === step.light ? edit(shown, step.building, { missed: Math.max(missed, at.now) }) : shown
}

export const draftOf = (p: Player, step: Step): Draft | undefined => workOf(p, step).draft?.v

export function typeDraft(p: Player, step: Step, draft: Draft, at: At): Player {
  const clip = (code: string) => code.slice(0, LONGEST_CODE)
  const { draft: was } = workOf(p, step)
  const next: Draft = {
    code: clip(draft.code),
    ...(draft.files && { files: Object.fromEntries(Object.entries(draft.files).map(([name, text]) => [name, clip(text)])) }),
  }
  return was && JSON.stringify(was.v) === JSON.stringify(next) ? p : editWork(p, step, { draft: stamp(was, next, at.now) })
}

export const countTry = (p: Player, step: Step, at: At): Player => editWork(p, step, { tries: raise(workOf(p, step).tries, at.who) })

/** What a program said goes up on the wall, and stays there. */
export function hangSign(p: Player, step: Step, sign: Shape, at: At): Player {
  const signs = buildingOf(p, step.building).signs ?? {}
  const was = signs[step.light]
  return was && JSON.stringify(was.v) === JSON.stringify(sign) ? p : edit(p, step.building, { signs: { ...signs, [step.light]: stamp(was, sign, at.now) } })
}

export function signOf(p: Player, step: Step): Shape | null {
  const sign = buildingOf(p, step.building).signs?.[step.light]?.v
  return sign && isSign(sign) ? sign : null
}

/** Remember where somebody stands. */
export const standAt = (p: Player, stand: Stand, at: At): Player =>
  p.stand && JSON.stringify(p.stand.v) === JSON.stringify(stand) ? p : { ...p, stand: stamp(p.stand, stand, at.now) }

/** How often the version on the desk was run. */
export const triesOf = (p: Player, step: Step): number => total(workOf(p, step).tries)

/** What a right run measured, for the records. `by` names the runtime, 'python 3.14'. */
export interface Run {
  readonly by: string
  readonly lines: number
  readonly work: number
}

export interface Lit {
  readonly player: Player
  /** the lights that came on just now, in walking order */
  readonly lit: readonly Step[]
  /** embers paid just now */
  readonly embers: number
}

export interface Won extends Lit {
  /** False when the program was right and its light still does not count. `because` says why. */
  readonly counts: boolean
  readonly because?: HeldBack
  /** records broken just now, not counting the first run that sets one */
  readonly broke: readonly (keyof Best)[]
}

const turnOn = (p: Player, id: BuildingId, light: LightId, how: How, at: At): Player => {
  const { lights } = buildingOf(p, id)
  const was = lights[light]
  const now = { at: at.now, how }
  const next = was ? lightKind.join(was, now) : now
  return next === was ? p : edit(p, id, { lights: { ...lights, [light]: next } })
}

const outcome = (before: Player, after: Player, buildings: readonly BuildingId[]): Lit => ({
  player: after,
  lit: buildings.flatMap(building =>
    LIGHTS.filter(light => isLit(after, building, light) && !isLit(before, building, light)).map(light => ({ building, light })),
  ),
  embers: earned(after) - earned(before),
})

/** Whether the answer of the version on the desk was shown since it was laid out, or earlier today. */
function sawAnswer(p: Player, step: Step, now: number): boolean {
  const { shown } = workOf(p, step)
  return helpUsed(p, step) === 'answer' || (shown !== undefined && pastDay(shown, now) === dayOf(now))
}

/** Only the beacon's program has records, and not on the day its answer was shown. */
function setRecord(p: Player, step: Step, run: Run | null, at: At): { player: Player; broke: (keyof Best)[] } {
  if (!run || step.light !== 'beacon' || sawAnswer(p, step, at.now)) return { player: p, broke: [] }
  const { best } = workOf(p, step)
  const was = best[run.by]
  const now: Best = { lines: { n: run.lines, at: at.now }, work: { n: run.work, at: at.now } }
  const next = was ? bestKind.join(was, now) : now
  if (next === was) return { player: p, broke: [] }
  const broke = (['lines', 'work'] as const).filter(k => was?.[k] && next[k] !== was[k])
  return { player: editWork(p, step, { best: { ...best, [run.by]: next } }), broke }
}

const isVane = (light: LightId): light is VaneId => (VANES as readonly LightId[]).includes(light)

/**
 * 'answer': the answer of this version was shown since it was laid out, or
 * earlier today. openStep() lays out a fresh version. When every version was
 * shown today there is none, and the light can be won from tomorrow on.
 * 'early': no visitor is here for this vane.
 */
export type HeldBack = 'answer' | 'early'

/** Why the program on the desk cannot light a beacon or turn a vane now, null when it can. Ask before somebody starts to write. Floors always count. */
export function heldBack(p: Player, step: Step, now: number): HeldBack | null {
  const { building, light } = step
  if (light !== 'beacon' && !isVane(light)) return null
  if (sawAnswer(p, step, now)) return 'answer'
  return isVane(light) && !isLit(p, building, light) && visitorAt(p, building, now) !== light ? 'early' : null
}

/**
 * The program on the desk passed every check. Call it for floors, beacons and
 * vanes alike, and again when somebody comes back to beat their own record: what
 * was already lit and paid stays as it is.
 *
 * - A beacon counts only if no answer was shown for it, and it brings the floors
 *   on with it.
 * - A vane turns only for the visitor who is there now, without a shown answer.
 */
export function win(p: Player, step: Step, run: Run | null, at: At): Won {
  const { building, light } = step
  const { lights } = buildingOf(p, building)
  const own: How = helpUsed(p, step) === null ? 'alone' : 'nudged'
  const record = setRecord(p, step, run, at)

  const because = heldBack(p, step, at.now)
  if (because) return { ...outcome(p, record.player, [building]), counts: false, because, broke: record.broke }

  let next = record.player
  if (light === 'beacon') for (const floor of FLOORS) next = lights[floor] ? next : turnOn(next, building, floor, 'beacon', at)
  // An answer shown for any version of a floor is part of how that floor was won.
  const how = typeof light === 'number' && deskOf(p, step).help.answer !== undefined ? 'shown' : own
  next = pay(turnOn(next, building, light, how, at), `${building}/${light}`, typeof light === 'number' ? PAY.floor : PAY[light])
  return { ...outcome(p, next, [building]), counts: true, broke: record.broke }
}

/**
 * A Great Moth is beaten: the gate opens, and the floors of the buildings whose
 * eyes went out come on, or those of the whole district when `eyes` is left out.
 * The beacons are still there to be won.
 */
export function beatGate(p: Player, city: City, street: StreetId, at: At, eyes: readonly BuildingId[] = buildingsIn(city, street)): Lit {
  let next: Player = p.gates[street] === undefined ? { ...p, gates: { ...p.gates, [street]: at.now } } : p
  for (const id of eyes) for (const floor of FLOORS) next = isLit(next, id, floor) ? next : turnOn(next, id, floor, 'moth', at)
  return outcome(p, pay(next, `gate/${street}`, PAY.gate), eyes)
}

/** Turn on what a short code says (code.ts). It pays like any other light, under the same names, so a file that follows later pays nothing twice. */
export function carryOver(p: Player, carried: { readonly lights: readonly Step[]; readonly gates: readonly StreetId[] }, at: At): Lit {
  let next = p
  for (const { building, light } of carried.lights) {
    next = turnOn(next, building, light, 'code', at)
    next = pay(next, `${building}/${light}`, typeof light === 'number' ? PAY.floor : PAY[light])
  }
  for (const street of carried.gates) if (next.gates[street] === undefined) next = pay({ ...next, gates: { ...next.gates, [street]: at.now } }, `gate/${street}`, PAY.gate)
  return outcome(p, next, [...new Set(carried.lights.map(step => step.building))])
}

// ---- Visitors ---------------------------------------------------------------

/**
 * Days until a visitor brings a job to a building: after its beacon, then after
 * the vane turned copper, then after it turned silver. The gaps grow because a
 * memory that was hard to reach and still reached lasts longer. Once the vane is
 * gold the building is left alone for good.
 */
const GAPS: Record<VaneId, number> = { copper: 2, silver: 5, gold: 12 }
const AFTER_A_MISS = 2
const MOST_DUE = 3
const NEW_BETWEEN = 3

/** The next visitor of a building and the day they come, as it stood at the end of the day `until`. Null when nobody will. */
function nextVisit(b: Building, now: number, until = Infinity): { vane: VaneId; due: number } | null {
  const dayOn = (light: LightId): number => {
    const l = b.lights[light]
    const day = l ? pastDay(l.at, now) : Infinity
    return day <= until ? day : Infinity
  }
  let since = dayOn('beacon')
  if (since === Infinity) return null
  for (const vane of VANES) {
    const day = dayOn(vane)
    if (day !== Infinity) {
      since = Math.max(since, day)
      continue
    }
    const missed = b.missed === undefined ? -Infinity : pastDay(b.missed, now)
    return { vane, due: Math.max(since + GAPS[vane], missed <= until ? missed + AFTER_A_MISS : -Infinity) }
  }
  return null
}

/** The vane the visitor standing at this building now would turn, or null when nobody is there. Days are counted by the calendar on the wall. */
export function visitorAt(p: Player, id: BuildingId, now: number): VaneId | null {
  const visit = nextVisit(buildingOf(p, id), now)
  return visit && visit.due <= dayOf(now) ? visit.vane : null
}

/** The colour of the weathervane, null while it is still black. */
export const vaneOf = (p: Player, id: BuildingId): VaneId | null => VANES.findLast(vane => isLit(p, id, vane)) ?? null

/** A visitor at a building, and the vane their job would turn. */
export interface Due {
  readonly building: BuildingId
  readonly light: VaneId
}

/**
 * The visitors to send tonight, at most three. The ones on the island the player
 * is on come first, and among those the one who has waited longest. The three are
 * picked once a day: when they are done the evening is done, however long
 * somebody was away. Nothing says how many are left, because that number would
 * only ever be a debt.
 */
export function dueTonight(p: Player, city: City, now: number, island?: IslandId): Due[] {
  const today = dayOf(now)
  return allBuildings(city)
    .flatMap((building, at) => {
      const b = buildingOf(p, building)
      const visit = theirs(b) ? null : nextVisit(b, now, today - 1)
      if (!visit || visit.due > today) return []
      const done = b.lights[visit.vane] !== undefined || (b.missed !== undefined && pastDay(b.missed, now) === today)
      return [{ building, light: visit.vane, due: visit.due, at, done, far: spotOf(city, building)?.island === island ? 0 : 1 }]
    })
    .sort((x, y) => x.far - y.far || x.due - y.due || GAPS[x.light] - GAPS[y.light] || x.at - y.at)
    .slice(0, MOST_DUE)
    .filter(x => !x.done)
    .map(({ building, light }) => ({ building, light }))
}

/** Beacons lit since the last visitor. */
function newSinceVisit(p: Player): number {
  const all = Object.values(p.buildings)
  const last = Math.max(0, ...all.flatMap(b => [b.missed ?? 0, ...VANES.map(vane => b.lights[vane]?.at ?? 0)]))
  return all.filter(b => (b.lights.beacon?.at ?? 0) > last).length
}

// ---- The thread of light ----------------------------------------------------

/** Where the thread leads. It is only ever a suggestion. */
export type Stop =
  | { readonly kind: 'building'; readonly building: BuildingId; readonly light: LightId }
  /** a visitor is waiting at this building */
  | { readonly kind: 'visitor'; readonly building: BuildingId; readonly light: VaneId }
  | { readonly kind: 'gate'; readonly street: StreetId }
  | { readonly kind: 'sail'; readonly island: IslandId }

const nextLight = (p: Player, building: BuildingId): Stop => ({
  kind: 'building',
  building,
  light: FLOORS.find(f => !isLit(p, building, f)) ?? 'beacon',
})

/** When the player last worked on a building with their own hands, 0 when they never did. Floors that came on by themselves do not count. */
const touched = (b: Building): number =>
  Math.max(
    0,
    ...Object.values(b.work).map(w => w.draft?.t ?? 0),
    ...FLOORS.map(f => b.lights[f]).map(l => (l && l.how !== 'beacon' && l.how !== 'moth' ? l.at : 0)),
  )

/** The next thing on this island's own path to its lighthouse, or null when every gate is open and nothing was left half done. */
function ahead(p: Player, city: City, island: IslandId): Stop | null {
  const streets = streetsOf(city, island)
  const closed = streets.filter(s => p.gates[s] === undefined)
  const walk = streets.flatMap(s => buildingsIn(city, s))
  const newest = <T>(xs: readonly T[], when: (x: T) => number): T | undefined =>
    xs.reduce<T | undefined>((a, b) => (when(b) > (a === undefined ? 0 : when(a)) ? b : a), undefined)
  const beaconAt = (id: BuildingId | undefined) => (id === undefined ? 0 : (p.buildings[id]?.lights.beacon?.at ?? 0))
  const gateAt = (s: StreetId | undefined) => (s === undefined ? 0 : (p.gates[s] ?? 0))
  const finished = newest(walk, beaconAt)
  const opened = newest(streets, gateAt)

  // Something begun after everything finished is what the player is in the middle of.
  const begun = newest(walk.filter(id => !isLit(p, id, 'beacon')), id => touched(buildingOf(p, id)))
  if (begun !== undefined && touched(buildingOf(p, begun)) > Math.max(beaconAt(finished), gateAt(opened))) return nextLight(p, begun)

  // Carry on from the last building finished, or from the street behind the last gate opened.
  const fromGate = gateAt(opened) > beaconAt(finished)
  const here = fromGate ? opened : finished === undefined ? undefined : spotOf(city, finished)?.street
  const start = here === undefined ? 0 : streets.indexOf(here)
  const street = closed.find(s => streets.indexOf(s) >= start) ?? closed[0]
  if (street === undefined) return null
  const dark = buildingsIn(city, street).filter(id => !isLit(p, id, 'beacon'))
  const past = finished === undefined ? -1 : (spotOf(city, finished)?.at ?? -1)
  // Forward first. Whatever was walked past waits until just before the gate.
  const next = dark.find(id => (spotOf(city, id)?.at ?? 0) > past) ?? dark[0]
  return next === undefined ? { kind: 'gate', street } : nextLight(p, next)
}

/**
 * The next stop for somebody standing on `island`. After every three new
 * buildings the thread leads past a visitor, if there is one on this island. Walk
 * by and it does not insist: three new ones come first again. Null means every
 * lamp in the world is lit and nobody is waiting.
 */
export function nextStop(p: Player, city: City, now: number, island: IslandId): Stop | null {
  const due = dueTonight(p, city, now, island)
  const near = due.find(d => spotOf(city, d.building)?.island === island)
  const fresh = newSinceVisit(p)
  if (near && fresh > 0 && fresh % NEW_BETWEEN === 0) return { kind: 'visitor', ...near }

  const here = ahead(p, city, island)
  if (here) return here
  if (near) return { kind: 'visitor', ...near }

  const at = city.findIndex(isle => isle.id === island)
  const onward = [...city.slice(at + 1), ...city.slice(0, Math.max(at, 0))].map(isle => isle.id)
  const unopened = onward.find(id => ahead(p, city, id) !== null)
  if (unopened) return { kind: 'sail', island: unopened }

  // Every lighthouse is on. What is left is whatever beacon was walked past.
  const darkOn = (id: IslandId) => streetsOf(city, id).flatMap(s => buildingsIn(city, s)).find(b => !isLit(p, b, 'beacon'))
  const dark = darkOn(island)
  if (dark !== undefined) return nextLight(p, dark)
  const far = onward.find(id => darkOn(id) !== undefined)
  if (far) return { kind: 'sail', island: far }
  return due[0] ? { kind: 'visitor', ...due[0] } : null
}

// ---- How far the light has climbed ------------------------------------------

export interface Glow {
  readonly buildings: number
  readonly beacons: number
  readonly golds: number
  readonly gates: number
  readonly gatesOpen: number
  /** from 0 to 1, how much of it is lit, floors included */
  readonly light: number
}

const glowOver = (p: Player, city: City, streets: readonly StreetId[]): Glow => {
  const ids = streets.flatMap(s => buildingsIn(city, s))
  const count = (light: LightId) => ids.filter(id => isLit(p, id, light)).length
  const beacons = count('beacon')
  return {
    buildings: ids.length,
    beacons,
    golds: count('gold'),
    gates: streets.length,
    gatesOpen: streets.filter(s => p.gates[s] !== undefined).length,
    light: ids.length === 0 ? 0 : (sum(FLOORS.map(count)) + beacons) / (ids.length * 4),
  }
}

export const streetGlow = (p: Player, city: City, street: StreetId): Glow => glowOver(p, city, [street])
export const islandGlow = (p: Player, city: City, island: IslandId): Glow => glowOver(p, city, streetsOf(city, island))
export const worldGlow = (p: Player, city: City): Glow => glowOver(p, city, city.flatMap(isle => streetsOf(city, isle.id)))

/** The lighthouse turns on when the last gate of its island opens. */
export const isLighthouseOn = (p: Player, city: City, island: IslandId): boolean => {
  const { gates, gatesOpen } = islandGlow(p, city, island)
  return gates > 0 && gates === gatesOpen
}

/** Lit by the other laptop, in a save from before the evening of December 24, 2026. Those houses are dark here (Mo, 31), so they count nowhere and get no visitors. */
const theirs = (b: Building): boolean => b.lights.beacon?.how === 'code'

/** The buildings whose skill the player has shown, in no particular order. This is the number of lit houses on the postcard and wherever a town is named. */
export const learned = (p: Player): BuildingId[] => Object.keys(p.buildings).filter(id => isLit(p, id, 'beacon') && !theirs(p.buildings[id]!))

/** How many lights they won themselves. What came from the other laptop doesn't count, so somebody new next to somebody with a whole town still has none. */
export const ownLights = (p: Player): number =>
  Object.values(p.buildings).reduce((n, b) => n + Object.values(b.lights).filter(light => light && light.how !== 'code').length, 0)

// ---- Bringing an older copy back --------------------------------------------

/**
 * Put an older copy of the save back. What was won since then stays won. What a
 * player chooses (names, clothes, settings, the text of all their programs)
 * goes back to how it was in the copy, by choosing it again now.
 */
export function bringBack(current: Save, old: Save, at: At): Save {
  const again = <T>(mine: Stamped<T> | undefined, was: Stamped<T>): Stamped<T> => stamp(mine && mine.t > was.t ? mine : was, was.v, at.now)
  const all = <T>(mine: Dict<Stamped<T>>, was: Dict<Stamped<T>>): Dict<Stamped<T>> =>
    Object.fromEntries(Object.entries(was).map(([key, value]) => [key, again(mine[key], value)]))

  const players = Object.values(old.players).map((was): Player => {
    const mine = findPlayer(current, was.id) ?? blankPlayer(was.id)
    const buildings = Object.entries(was.buildings).map(([id, b]): [string, Building] => {
      const work = Object.entries(b.work).map(([version, w]): [string, Work] => {
        const now = mine.buildings[id]?.work[version]?.draft
        return [version, w.draft ? { ...w, draft: again(now, w.draft) } : w]
      })
      return [id, { ...b, work: Object.fromEntries(work) }]
    })
    return {
      ...was,
      name: again(mine.name, was.name),
      ...((mine.gone ?? was.gone) && { gone: again(mine.gone, was.gone ?? { v: false, t: 0 }) }),
      look: all(mine.look, was.look),
      settings: all(mine.settings, was.settings),
      pieces: all(mine.pieces, was.pieces),
      buildings: Object.fromEntries(buildings),
    }
  })
  return merge(current, { ...old, players: Object.fromEntries(players.map(p => [p.id, p])) })
}
