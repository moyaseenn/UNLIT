/**
 * What a save is made of.
 *
 * A Save holds the players of one laptop. Every field is a Kind from join.ts, so
 * reading a damaged save, joining two tabs, joining two laptops and bringing back
 * an older copy are all the same operation: take what is readable, then join.
 *
 * Rules for whoever changes this file:
 * - Add fields freely. An older game carries a field it does not know along
 *   untouched, so a new field needs no migration and no new SCHEMA.
 * - The small values made with oneOf() and stamped() (a Mark, a Hatch, a Draft, a
 *   Piece) are kept or replaced whole. What a newer game has put inside them goes
 *   along through rest(), until somebody changes the value itself.
 * - Never give a field another kind of value, and never use a name again that
 *   once meant something else. A new thing gets a new name beside the old one.
 * - A house that is called something else now needs one line in moved.ts.
 * - Never store something that can be worked out from the rest. Totals, due dates
 *   and unlocked things are computed in progress.ts, so they cannot disagree.
 */
import type { IslandId } from '../content/town'
import type { Json } from '../engine/types'
import type { Cell, Shape } from '../world/shape'
import {
  anything, bits, earliest, isKey, isObject, latest, mapOf, most, oneOf, ranked, readCount, readDate, readText, rest, shape, stamped, tally,
  type Dict, type Keyed, type Kind, type Stamped, type Tally,
} from './join'
import { today } from './moved'

/**
 * Goes up only when an older game could no longer make sense of the save. pack.ts
 * then needs a step that turns the older form into the new one. It has never gone
 * up and should not: a forgotten older file of the game, opened over such a save,
 * then keeps nothing at all of what somebody does in it.
 */
export const SCHEMA = 1

export type PlayerId = string
/** '65-loops' */
export type BuildingId = string
/** 'saltwick/0', a district of an island. Its Great Moth's gate has the same name. */
export type StreetId = string

export const FLOORS = [0, 1, 2] as const
/** The weathervane on the roof changes colour each time a visitor finds the building still remembered. */
export const VANES = ['copper', 'silver', 'gold'] as const
export type VaneId = (typeof VANES)[number]
export const LIGHTS = [...FLOORS, 'beacon', ...VANES] as const
export type LightId = (typeof LIGHTS)[number]

/**
 * How a light was won, best first. The first three mean its own program was
 * written. 'beacon' and 'moth' are floors that came on with the beacon or with
 * the Great Moth, and 'code' is a light carried over by a short text code.
 */
export const HOWS = ['alone', 'nudged', 'shown', 'beacon', 'moth', 'code'] as const
export type How = (typeof HOWS)[number]

/**
 * The help ladder, lowest rung first: setting another night by hand, the old
 * scrap beside the code, an answer in shuffled pieces, and a whole answer shown,
 * be it a sister problem's or the program's own.
 */
export const HELPS = ['night', 'scrap', 'pieces', 'answer'] as const
export type Help = (typeof HELPS)[number]

export interface Light {
  /** when it first came on */
  readonly at: number
  readonly how: How
}

export interface Draft {
  readonly code: string
  /** the other files of a program that has several */
  readonly files?: Dict<string>
}

/** A number and when it was reached: a record, or the price something was bought for. */
export interface Mark {
  readonly n: number
  readonly at: number
}

export interface Best {
  readonly lines?: Mark
  readonly work?: Mark
}

/** One version of a program: the main one ('0', 'beacon') or one from the practice bank ('b3'). */
export interface Work {
  readonly draft?: Stamped<Draft>
  readonly tries: Tally
  /** when its full answer was last shown */
  readonly shown?: number
  /** records by the language runtime that counted them, because two runtimes count work differently */
  readonly best: Dict<Best>
}

/** What lies on the desk behind one light. */
export interface Desk {
  /** which version of the program is being written */
  readonly on?: Stamped<string>
  /** how the small game before it went, in the stage's own word, so nobody has to play it again after closing the game */
  readonly opener?: Stamped<string>
  /** when each rung of help was last used */
  readonly help: Keyed<Help, number>
}

export interface Building {
  readonly lights: Keyed<LightId, Light>
  readonly desk: Keyed<LightId, Desk>
  readonly work: Dict<Work>
  /** what each program said, as it stands on the wall in light. It can be the player's own words, so it cannot be worked out again */
  readonly signs?: Keyed<LightId, Stamped<Shape>>
  /** when a visitor last left with an answer that had to be shown */
  readonly missed?: number
}

/** Where somebody stopped, which is where they start again. */
export interface Stand {
  readonly island: IslandId
  /** a place in the street, by its name, and the spot in its own metres: along the street from its middle, and up from the pavement */
  readonly lot: string
  readonly x: number
  readonly y: number
}

/** The line of code that let the first moth of a species out. */
export interface Hatch {
  readonly line: string
  readonly building: BuildingId
  readonly at: number
}

/** A page of the Mothbook. */
export interface MothPage {
  readonly seen?: number
  readonly caught?: number
  readonly count: Tally
  readonly hatch?: Hatch
}

/** A program that is the player's own: the file in their lamp, a course for the roof, a show for the Big Sign. */
export interface Piece {
  readonly name: string
  readonly code: string
}

export interface Player {
  /** made once and never changed, so a new name is still the same person */
  readonly id: PlayerId
  /** every id this person has had, once two players turned out to be one. Empty for everybody else. */
  readonly ids: Dict<number>
  readonly made?: number
  readonly name: Stamped<string>
  /** taken off the list, and still kept */
  readonly gone?: Stamped<boolean>
  readonly look: Dict<Stamped<string>>
  readonly settings: Dict<Stamped<Json>>
  readonly buildings: Dict<Building>
  /** embers earned: what each reward paid, under a name that can only be used once */
  readonly paid: Dict<number>
  /** embers picked up in each street, as bits */
  readonly found: Dict<string>
  /** things bought, and for how much */
  readonly bought: Dict<Mark>
  readonly moths: Dict<MothPage>
  /** Great Moths beaten, by gate */
  readonly gates: Dict<number>
  /** street lamps lit in each street, as bits */
  readonly lamps: Dict<string>
  readonly islands: Keyed<IslandId, number>
  /** story beats seen */
  readonly beats: Dict<number>
  /** the player's own programs, by names like 'lamp' and 'roof/2'. null was thrown away */
  readonly pieces: Dict<Stamped<Piece | null>>
  readonly stand?: Stamped<Stand>
  readonly last: number
  /** seconds played */
  readonly time: Tally
}

export interface Save {
  readonly v: number
  readonly players: Dict<Player>
  /** the public side of players on other laptops, as last seen (see records.ts) */
  readonly met: Dict<Stamped<Json>>
}

const LONGEST_NAME = 16

/**
 * A name as it will be shown: one line, at most 16 letters of any alphabet, no
 * invisible direction marks and no towers of accents. '' when there is nothing
 * to see. Names are cleaned when they are read as well, because a file can come
 * from anywhere.
 */
export function cleanName(text: string): string {
  const plain = text
    .slice(0, 1000)
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cs}\u200b\u202a-\u202e\u2066-\u2069]/gu, ' ')
    .replace(/(\p{M}{3})\p{M}+/gu, '$1')
    .replace(/\s+/gu, ' ')
    .trim()
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(plain)) return ''
  const letters = typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter().segment(plain), s => s.segment) : Array.from(plain)
  return letters.slice(0, LONGEST_NAME).join('').trim()
}

const readName = (raw: unknown): string | undefined => (typeof raw === 'string' ? cleanName(raw) : undefined)

/** Longer than any program in the game. A huge paste must not be able to fill the laptop's storage. */
export const LONGEST_CODE = 100_000

const readCode = readText(LONGEST_CODE)
const readWord = (raw: unknown): string | undefined => (typeof raw === 'string' && isKey(raw) ? raw : undefined)

export const lightKind = shape<Light>({ at: earliest, how: ranked(HOWS) }, {}, ['at', 'how'])

/** The smaller number is the record, and the first to reach it holds it. */
const record = oneOf<Mark>(readMark, (a, b) => b.n - a.n || b.at - a.at)
/** A thing is bought once. When two tabs both bought it, the first one counts. */
const purchase = oneOf<Mark>(readMark, (a, b) => b.at - a.at)

function readMark(raw: unknown): Mark | undefined {
  if (!isObject(raw)) return undefined
  const n = readCount(raw.n)
  const at = readDate(raw.at)
  return n === undefined || at === undefined ? undefined : { ...rest(raw, 'n', 'at'), n, at }
}

function readDraft(raw: unknown): Draft | undefined {
  if (!isObject(raw)) return undefined
  const code = readCode(raw.code)
  if (code === undefined) return undefined
  const more = rest(raw, 'code', 'files')
  if (!isObject(raw.files)) return { ...more, code }
  const files: Record<string, string> = {}
  for (const [name, text] of Object.entries(raw.files)) {
    const clean = isKey(name) ? readCode(text) : undefined
    if (clean !== undefined) files[name] = clean
  }
  return { ...more, code, files }
}

export const bestKind = shape<Best>({ lines: record, work: record }, {})

const work = shape<Work>({ draft: stamped(readDraft), tries: tally, shown: latest, best: mapOf(bestKind) }, { tries: {}, best: {} })

const desk = shape<Desk>({ on: stamped(readWord), opener: stamped(readWord), help: mapOf<number, Keyed<Help, number>>(latest) }, { help: {} })

/** Taller or wider than any answer the walls have room for. */
const MOST_ROWS = 40
const MOST_CELLS = 120
const KINDS: readonly Shape['kind'][] = ['text', 'number', 'bool', 'posts', 'steps', 'grid', 'pairs', 'empty']

/** Whether the walls of this version know how to show such an answer. */
export const isSign = (sign: Shape): boolean => KINDS.includes(sign.kind)

/** An answer out of a save, or from the other laptop, goes straight onto a wall, so it is taken apart and put together again here. */
export function readSign(raw: unknown): Shape | undefined {
  if (!isObject(raw) || !Array.isArray(raw.rows)) return undefined
  const kind = KINDS.find(k => k === raw.kind)
  return kind && { ...rest(raw, 'kind', 'rows'), kind, rows: raw.rows.slice(0, MOST_ROWS).map(row => (Array.isArray(row) ? row.slice(0, MOST_CELLS).flatMap(readCell) : [])) }
}

/** A newer game may have answers of a kind that this one has no walls for. Those stay in the save as they are, and signOf() in progress.ts leaves them out. */
const keptSign = (raw: unknown): Shape | undefined =>
  readSign(raw) ?? (isObject(raw) && readWord(raw.kind) !== undefined && !KINDS.some(k => k === raw.kind) ? (anything.read(raw) as unknown as Shape) : undefined)

function readCell(raw: unknown): Cell[] {
  if (!isObject(raw) || typeof raw.text !== 'string') return []
  const { text, lift, off, tag, coat } = raw
  return [{
    ...rest(raw, 'text', 'lift', 'off', 'tag', 'coat'),
    text: text.slice(0, 200),
    ...(typeof lift === 'number' && Number.isFinite(lift) && { lift }),
    ...(typeof off === 'boolean' && { off }),
    ...(typeof tag === 'string' && { tag: tag.slice(0, 200) }),
    ...((coat === 'red' || coat === 'blue') && { coat }),
  }]
}

const building = shape<Building>(
  {
    lights: mapOf<Light, Keyed<LightId, Light>>(lightKind),
    desk: mapOf<Desk, Keyed<LightId, Desk>>(desk),
    work: mapOf(work),
    signs: mapOf<Stamped<Shape>, Keyed<LightId, Stamped<Shape>>>(stamped(keptSign)),
    missed: latest,
  },
  { lights: {}, desk: {}, work: {} },
)

/** A map whose keys are houses, or things that belong to one. What was written under an old name is read under today's. */
const byHouse = <T>(kind: Kind<Dict<T>>): Kind<Dict<T>> => ({
  read(raw) {
    const all = kind.read(raw)
    if (!all) return undefined
    let out = all
    for (const [was, value] of Object.entries(all)) {
      const now = today(was)
      if (now === was) continue
      const { [was]: _, ...others } = out
      out = kind.join(others, { [now]: value })
    }
    return out
  },
  join: kind.join,
})

const metres = (raw: unknown): number => (typeof raw === 'number' && Math.abs(raw) < 1000 ? raw : 0)

function readStand(raw: unknown): Stand | undefined {
  if (!isObject(raw)) return undefined
  const lot = readWord(raw.lot)
  const island = readWord(raw.island)
  if (lot === undefined || island === undefined) return undefined
  return { ...rest(raw, 'island', 'lot', 'x', 'y'), island: island as IslandId, lot: today(lot), x: metres(raw.x), y: metres(raw.y) }
}

const hatch = oneOf<Hatch>(
  raw => {
    if (!isObject(raw)) return undefined
    const line = readText(300)(raw.line)
    const from = readWord(raw.building)
    const at = readDate(raw.at)
    return line === undefined || from === undefined || at === undefined ? undefined : { ...rest(raw, 'line', 'building', 'at'), line, building: today(from), at }
  },
  (a, b) => b.at - a.at,
)

const piece = stamped<Piece | null>(raw => {
  if (raw === null) return null
  if (!isObject(raw)) return undefined
  const name = readName(raw.name)
  const code = readCode(raw.code)
  return name === undefined || code === undefined ? undefined : { ...rest(raw, 'name', 'code'), name, code }
})

const NOTHING: Omit<Player, 'id'> = {
  ids: {}, name: { v: '', t: 0 }, look: {}, settings: {}, buildings: {}, paid: {}, found: {}, bought: {},
  moths: {}, gates: {}, lamps: {}, islands: {}, beats: {}, pieces: {}, last: 0, time: {},
}

/** A player with nothing yet. */
export const blankPlayer = (id: PlayerId): Player => ({ ...NOTHING, id })

const player = shape<Player>(
  {
    // When two players become one, the smaller id stays, so both laptops keep the same one.
    id: oneOf(readWord, (a, b) => (a < b ? 1 : -1)),
    ids: mapOf(most),
    made: earliest,
    name: stamped(readName),
    gone: stamped(raw => (typeof raw === 'boolean' ? raw : undefined)),
    look: mapOf(stamped(readWord)),
    settings: mapOf(stamped(anything.read)),
    buildings: byHouse(mapOf(building)),
    paid: byHouse(mapOf(most)),
    found: mapOf(bits),
    bought: mapOf(purchase),
    moths: mapOf(shape<MothPage>({ seen: earliest, caught: earliest, count: tally, hatch }, { count: {} })),
    gates: mapOf(earliest),
    lamps: mapOf(bits),
    islands: mapOf<number, Keyed<IslandId, number>>(earliest),
    beats: byHouse(mapOf(earliest)),
    pieces: byHouse(mapOf(piece)),
    stand: stamped(readStand),
    last: latest,
    time: tally,
  },
  NOTHING,
  ['id'],
)

/** Everything this person is called in any save: their id first, and then the ones they had before two players turned out to be one. */
export const idsOf = (p: Player): PlayerId[] => [p.id, ...Object.keys(p.ids).filter(id => id !== p.id)]

function onePerson(a: Player, b: Player): Player {
  const joined = player.join(a, b)
  if (a.id === b.id || (joined.ids[a.id] && joined.ids[b.id])) return joined
  return { ...joined, ids: { ...joined.ids, [a.id]: 1, [b.id]: 1 } }
}

/** Put a player among the others, together with everybody they share an id with. */
function seat(all: Dict<Player>, p: Player): Dict<Player> {
  const ids = idsOf(p)
  const same = Object.values(all).filter(q => idsOf(q).some(id => ids.includes(id)))
  const [first, ...rest] = same
  const joined = first ? rest.reduce(onePerson, onePerson(first, p)) : p
  if (joined === first) return all
  const others = Object.entries(all).filter(([, q]) => !same.includes(q))
  return Object.fromEntries([...others, [joined.id, joined]])
}

const players: Kind<Dict<Player>> = {
  read(raw) {
    if (!isObject(raw)) return undefined
    return Object.values(raw).reduce<Dict<Player>>((all, one) => {
      const clean = player.read(one)
      return clean ? seat(all, clean) : all
    }, {})
  },
  join: (a, b) => Object.values(b).reduce(seat, a),
}

const save = shape<Save>({ v: most, players, met: mapOf(stamped(anything.read)) }, { players: {}, met: {} }, ['v'])

export const EMPTY_SAVE: Save = { v: SCHEMA, players: {}, met: {} }

/** The usable part of anything that claims to be a save. Undefined when it is not one at all. */
export const readSave = (raw: unknown): Save | undefined => save.read(raw)

/** Join two saves. Nothing either of them knew is lost, whichever is older. Returns `a` itself when `b` adds nothing. */
export const merge = (a: Save, b: Save): Save => (a === b ? a : save.join(a, b))

export const findPlayer = (all: Save, id: PlayerId): Player | undefined =>
  all.players[id] ?? Object.values(all.players).find(p => p.ids[id] !== undefined)
