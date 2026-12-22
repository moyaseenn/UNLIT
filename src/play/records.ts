/**
 * Records, and what another laptop may see of a player.
 *
 * A Summary is the only thing about a player that travels to another laptop by
 * itself. It holds the name, the clothes, which lights are on and the records.
 * It never holds code, settings, help used or how many tries something took:
 * that is between a player and Glim.
 */
import type { Json, Lang } from '../engine/types'
import { isKey, isObject, order, readCount, readDate, stamp, type Dict } from './join'
import {
  cleanName, findPlayer, isLit, LIGHTS, speciesCaught, type At, type BuildingId, type LightId, type Player, type PlayerId, type Save, type StreetId,
} from './progress'

// ---- Counting lines ---------------------------------------------------------

const isLetter = (c: string | undefined): boolean => c !== undefined && /[\p{L}\p{N}_]/u.test(c)

/** The program with comments blanked out and the words inside texts turned into s, so what is left is only its bones. Every line keeps its length. */
function bones(code: string, lang: Lang): string {
  const out: string[] = []
  const cover = (from: number, to: number, by: string) => {
    for (let i = from; i < Math.min(to, code.length); i++) out.push(code[i]!.trim() === '' ? code[i]! : by)
    return to
  }
  const until = (what: string, from: number) => {
    const at = code.indexOf(what, from)
    return at < 0 ? code.length : at
  }
  let i = 0
  while (i < code.length) {
    const c = code[i]!
    const three = code.slice(i, i + 3)
    if (c === '"' || c === "'") {
      const long = lang === 'git' ? false : three === '"""' || (three === "'''" && lang === 'python')
      const quote = long ? three : c
      let end = i + quote.length
      while (end < code.length && !code.startsWith(quote, end) && (long || code[end] !== '\n')) end += code[end] === '\\' && lang !== 'git' ? 2 : 1
      // A text that was never closed ends with its line, so the next line is counted for what it is.
      cover(i, i + quote.length, '"')
      cover(i + quote.length, end, 's')
      i = code.startsWith(quote, end) ? cover(end, end + quote.length, '"') : end
    } else if (lang === 'java' ? three.startsWith('//') : c === '#') i = cover(i, until('\n', i), ' ')
    else if (lang === 'java' && three.startsWith('/*')) i = cover(i, until('*/', i + 2) + 2, ' ')
    else {
      out.push(c)
      i++
    }
  }
  return out.join('')
}

const OPENS_A_BLOCK = /^\s*(async\s+)?(if|elif|else|for|while|with|try|except|finally|def|class|match|case)\b/

/**
 * How many statements one line holds beyond the first. `depth` is how many
 * brackets are still open from the lines before.
 */
function squeezed(line: string, lang: Lang, depth: number): { extra: number; depth: number } {
  let last = line.length - 1
  while (last >= 0 && !isLetter(line[last])) last--
  let extra = 0
  let before = ''
  let colon = lang === 'python' && depth === 0 && OPENS_A_BLOCK.test(line)
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!
    if (c === '(' || c === '[' || (c === '{' && lang === 'python')) depth++
    else if (c === ')' || c === ']' || (c === '}' && lang === 'python')) depth = Math.max(0, depth - 1)
    else if (i < last && depth === 0) {
      if (c === ';' || (lang === 'git' && (c === '&' || c === '|') && before !== c)) extra++
      else if (colon && c === ':' && line[i + 1] !== '=') {
        // `if x: y` is two lines written as one.
        extra++
        colon = false
      } else if (lang === 'java' && c === '{' && !'=],({'.includes(before)) {
        // So is `if (x) { y }`, but `{1, 2, 3}` is only a list.
        extra++
      }
    }
    if (c.trim() !== '') before = c
  }
  return { extra, depth }
}

/**
 * The lines of a program, for the "fewest lines" record. Empty lines, comments
 * and lines with only brackets on them are free, so nobody is punished for
 * tidy code. Two statements on one line still count as two, so nobody wins by
 * writing it so that it cannot be read.
 */
export function countLines(code: string, lang: Lang): number {
  let lines = 0
  let depth = 0
  for (const line of bones(code, lang).split('\n')) {
    const found = squeezed(line, lang, depth)
    depth = found.depth
    if (/[\p{L}\p{N}_]/u.test(line)) lines += 1 + found.extra
  }
  return lines
}

// ---- One player's records ---------------------------------------------------

export interface BuildingRecord {
  /** which version of the beacon's program. Only the same version is ever compared */
  readonly version: string
  /** the runtime that counted, 'python 3.14' */
  readonly by: string
  readonly lines: number | null
  readonly work: number | null
}

export const recordsOf = (p: Player, building: BuildingId): BuildingRecord[] =>
  Object.entries(p.buildings[building]?.work ?? {}).flatMap(([version, w]) =>
    Object.entries(w.best).map(([by, best]) => ({ version, by, lines: best.lines?.n ?? null, work: best.work?.n ?? null })),
  )

// ---- What another laptop may see --------------------------------------------

export interface Summary {
  readonly id: PlayerId
  readonly name: string
  readonly look: Dict<string>
  /** which lights are on in each building, as a sum of 2 ** (its place in LIGHTS): 1, 2 and 4 for the floors, 8 for the beacon, 16, 32 and 64 for the vane */
  readonly lit: Dict<number>
  readonly best: Dict<readonly BuildingRecord[]>
  readonly gates: readonly StreetId[]
  /** how many species are in the Mothbook */
  readonly moths: number
  /** when they last played */
  readonly at: number
}

export function summaryOf(p: Player): Summary {
  const lit: Record<BuildingId, number> = {}
  const best: Record<BuildingId, BuildingRecord[]> = {}
  for (const id of Object.keys(p.buildings)) {
    const sum = LIGHTS.reduce<number>((n, light, i) => (isLit(p, id, light) ? n + 2 ** i : n), 0)
    if (sum > 0) lit[id] = sum
    const records = recordsOf(p, id)
    if (records.length > 0) best[id] = records
  }
  const look = Object.fromEntries(Object.entries(p.look).map(([slot, item]) => [slot, item.v]))
  return { id: p.id, name: p.name.v, look, lit, best, gates: Object.keys(p.gates), moths: speciesCaught(p).length, at: p.last }
}

/** Whether a light is on in somebody else's city. */
export const isLitIn = (s: Summary, building: BuildingId, light: LightId): boolean =>
  ((s.lit[building] ?? 0) & (2 ** LIGHTS.indexOf(light))) !== 0

const MOST_ENTRIES = 1000

const entriesOf = (raw: unknown): [string, unknown][] => (isObject(raw) ? Object.entries(raw).filter(([k]) => isKey(k)).slice(0, MOST_ENTRIES) : [])
const word = (raw: unknown): string | null => (typeof raw === 'string' && isKey(raw) ? raw : null)

const readRecord = (raw: unknown): BuildingRecord[] => {
  if (!isObject(raw)) return []
  const version = word(raw.version)
  const by = word(raw.by)
  return version && by ? [{ version, by, lines: readCount(raw.lines) ?? null, work: readCount(raw.work) ?? null }] : []
}

/** A summary that came from another laptop, cleaned. Null when it is not one. */
export function readSummary(raw: unknown): Summary | null {
  if (!isObject(raw)) return null
  const id = word(raw.id)
  if (!id || typeof raw.name !== 'string') return null
  return {
    id,
    name: cleanName(raw.name),
    look: Object.fromEntries(entriesOf(raw.look).flatMap(([slot, item]) => (word(item) ? [[slot, word(item)!]] : []))),
    lit: Object.fromEntries(entriesOf(raw.lit).flatMap(([b, n]) => (typeof n === 'number' && Number.isInteger(n) && n > 0 && n < 2 ** LIGHTS.length ? [[b, n]] : []))),
    best: Object.fromEntries(entriesOf(raw.best).flatMap(([b, rs]) => (Array.isArray(rs) ? [[b, rs.slice(0, 20).flatMap(readRecord)]] : []))),
    gates: (Array.isArray(raw.gates) ? raw.gates.slice(0, MOST_ENTRIES) : []).flatMap(g => word(g) ?? []),
    moths: readCount(raw.moths) ?? 0,
    at: readDate(raw.at) ?? 0,
  }
}

/** Remember somebody from another laptop, so their lanterns still hang on their doors when they are not there. */
export function meet(save: Save, them: Summary, at: At): Save {
  const was = save.met[them.id]
  if (was && order(was.v, them) === 0) return save
  return { ...save, met: { ...save.met, [them.id]: stamp(was, them as unknown as Json, at.now) } }
}

/** Everybody met on other laptops, the one who played last first. Players of this laptop are left out. */
export const peopleMet = (save: Save): Summary[] =>
  Object.values(save.met)
    .flatMap(s => readSummary(s.v) ?? [])
    .filter(s => !findPlayer(save, s.id))
    .sort((a, b) => b.at - a.at || order(a.id, b.id))

// ---- Side by side -----------------------------------------------------------

export interface Match {
  readonly mine: number
  readonly theirs: number
  readonly ahead: 'mine' | 'theirs' | 'even'
}

const match = (mine: number, theirs: number, fewerWins: boolean): Match => ({
  mine,
  theirs,
  ahead: mine === theirs ? 'even' : mine < theirs === fewerWins ? 'mine' : 'theirs',
})

export interface BuildingMatch {
  readonly building: BuildingId
  readonly lines: Match | null
  /** null when two different runtimes did the counting, because they count differently */
  readonly work: Match | null
}

export interface Comparison {
  /** only buildings where both have a record on the same program */
  readonly buildings: readonly BuildingMatch[]
  readonly beacons: Match
  readonly golds: Match
  readonly gates: Match
  readonly moths: Match
}

const least = (xs: readonly (number | null)[]): number | null => xs.reduce((a, b) => (a === null ? b : b === null ? a : Math.min(a, b)), null)

function matchBuilding(building: BuildingId, mine: readonly BuildingRecord[], theirs: readonly BuildingRecord[]): BuildingMatch | null {
  const versions = mine.map(r => r.version).filter(v => theirs.some(r => r.version === v))
  // The main program comes before the practice bank ('b0', 'b1'), whichever of them was solved first.
  const version = versions.find(v => !/^b\d/.test(v)) ?? versions[0]
  if (version === undefined) return null
  const [a, b] = [mine, theirs].map(rs => rs.filter(r => r.version === version)) as [BuildingRecord[], BuildingRecord[]]
  const lines = [least(a.map(r => r.lines)), least(b.map(r => r.lines))] as const
  const by = a.map(r => r.by).find(name => b.some(r => r.by === name))
  const work = [least(a.filter(r => r.by === by).map(r => r.work)), least(b.filter(r => r.by === by).map(r => r.work))] as const
  return {
    building,
    lines: lines[0] === null || lines[1] === null ? null : match(lines[0], lines[1], true),
    work: work[0] === null || work[1] === null ? null : match(work[0], work[1], true),
  }
}

export function compare(mine: Summary, theirs: Summary): Comparison {
  const lights = (s: Summary, light: 'beacon' | 'gold') => Object.keys(s.lit).filter(b => isLitIn(s, b, light)).length
  return {
    buildings: Object.entries(mine.best).flatMap(([b, records]) => matchBuilding(b, records, theirs.best[b] ?? []) ?? []),
    beacons: match(lights(mine, 'beacon'), lights(theirs, 'beacon'), false),
    golds: match(lights(mine, 'gold'), lights(theirs, 'gold'), false),
    gates: match(mine.gates.length, theirs.gates.length, false),
    moths: match(mine.moths, theirs.moths, false),
  }
}
