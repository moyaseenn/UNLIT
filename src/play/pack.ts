/**
 * How a save is written down.
 *
 * Everywhere the save is kept (the main store, the mirror, the older copies, a
 * file on a stick) it is the same kind of text: lines that each start with the
 * word UNLIT and a checksum, followed by a piece of a Save as JSON. A piece is a
 * Save too, only with less in it, so any pile of pieces, in any order, from any
 * place, is put back together by joining.
 *
 * That is why a save is cut into rows: one for each building and one for the
 * rest of each player. Typing changes one building, so it writes a few hundred
 * bytes a second and not the whole save, and one damaged row costs one row.
 */
import { isObject, type Dict } from './join'
import { today } from './moved'
import { blankPlayer, EMPTY_SAVE, findPlayer, merge, readSave, SCHEMA, type Building, type Player, type Save } from './player'

const WORD = 'UNLIT '
const SUM = 11

/** A 53-bit checksum (cyrb53). It is there to notice damage, not to keep anybody out. */
export function sumOf(text: string): string {
  let a = 0xdeadbeef
  let b = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(SUM, '0')
}

/** Maps with nothing in them are left out. Reading puts them back. */
const filled = (x: object): object => Object.fromEntries(Object.entries(x).filter(([, v]) => !isObject(v) || Object.keys(v).length > 0))
const each = (all: object, f: (x: object) => object): object => Object.fromEntries(Object.entries(all).map(([k, x]) => [k, f(x as object)]))
const slimBuilding = (b: object): object => filled({ ...b, desk: each((b as Building).desk, filled), work: each((b as Building).work, filled) })
const slimPlayer = (p: object): object => filled({ ...p, buildings: each((p as Player).buildings, slimBuilding) })

export function pack(save: Save): string {
  const body = JSON.stringify(filled({ ...save, players: each(save.players, slimPlayer) }))
  return `${WORD}${sumOf(body)} ${body}`
}

/** The checksum written in a packed text, enough to tell whether two texts are the same. */
export const sumIn = (text: string): string => text.slice(WORD.length, WORD.length + SUM)

/** Whether a packed text is still exactly as it was written. */
export const isIntact = (text: string): boolean => text.startsWith(WORD) && sumOf(text.slice(WORD.length + SUM + 1)) === sumIn(text)

export type Unpacked =
  | { readonly kind: 'save'; readonly save: Save }
  /** not whole. `save` is what can still be read, for when there is nothing better */
  | { readonly kind: 'damaged'; readonly save: Save | null }
  /** written by a newer version of the game, so this one keeps its hands off */
  | { readonly kind: 'newer' }
  | { readonly kind: 'foreign' }

type Raw = Record<string, unknown>
export type Steps = Dict<(old: Raw) => Raw>

/** How to turn a save of version n into version n + 1, by n. Empty while there has only been one version. */
const STEPS: Steps = {}

/** Bring an older save up to `goal`, one version at a time. Null when a step is missing or fails. */
export function upgrade(raw: Raw, steps: Steps = STEPS, goal = SCHEMA): Raw | null {
  let now = raw
  for (let v = Number(raw.v); v < goal; v++) {
    const step = steps[v]
    if (!step) return null
    try {
      now = { ...step(now), v: v + 1 }
    } catch {
      return null
    }
  }
  return now
}

export function unpack(text: string): Unpacked {
  const plain = text.trim()
  if (!plain.startsWith(WORD)) return { kind: 'foreign' }
  const body = plain.slice(WORD.length + SUM + 1)
  let raw: unknown
  try {
    raw = JSON.parse(body)
  } catch {
    return { kind: 'damaged', save: null }
  }
  if (!isObject(raw) || typeof raw.v !== 'number') return { kind: 'damaged', save: null }
  const whole = sumOf(body) === sumIn(plain)
  if (whole && raw.v > SCHEMA) return { kind: 'newer' }
  const read = readSave(upgrade(raw))
  // One bit can turn version 1 into version 9. Joined with the rest, that would lock everybody out of their own save.
  const save = read ? { ...read, v: SCHEMA } : null
  return whole && save ? { kind: 'save', save } : { kind: 'damaged', save }
}

/** The name of a row: 'k3v9' for a player, 'k3v9/65-loops' for one of their buildings, '/' for what belongs to nobody. */
export type RowKey = string

const piece = (p: Player): Save => ({ ...EMPTY_SAVE, players: { [p.id]: p } })

/** Whether anything but the part called `apart` is different. A field this version does not know counts like any other. */
const differs = (was: object | undefined, now: object, apart: string): boolean =>
  !was || Object.entries(now).some(([k, v]) => k !== apart && v !== (was as Raw)[k])

/** What belongs in a row as the save is now. Null when there is nothing for it any more. */
export function rowOf(save: Save, key: RowKey): Save | null {
  if (key === '/') return { ...save, players: {} }
  const [id = '', building] = key.split('/')
  const p = findPlayer(save, id)
  if (!p) return null
  if (building === undefined) return piece({ ...p, buildings: {} })
  // A row can still lie there under the name a house had before. What belongs in it is that house, whatever it's called today.
  const now = today(building)
  const b = p.buildings[now]
  return b ? piece({ ...blankPlayer(p.id), buildings: { [now]: b } }) : null
}

/** The rows in which `to` differs from `from`. Saves are never changed in place, so parts that are the same object are the same. */
export function changedRows(from: Save, to: Save): Map<RowKey, Save> {
  const rows = new Map<RowKey, Save>()
  for (const p of Object.values(to.players)) {
    const was = from.players[p.id]
    if (was === p) continue
    if (differs(was, p, 'buildings')) rows.set(p.id, piece({ ...p, buildings: {} }))
    for (const [id, building] of Object.entries(p.buildings)) {
      if (was?.buildings[id] !== building) rows.set(`${p.id}/${id}`, piece({ ...blankPlayer(p.id), buildings: { [id]: building } }))
    }
  }
  if (differs(from, to, 'players')) rows.set('/', { ...to, players: {} })
  return rows
}

export const allRows = (save: Save): Map<RowKey, Save> => changedRows(EMPTY_SAVE, save)

/** Put a pile of pieces back together. */
export const joinAll = (pieces: Iterable<Save>): Save => {
  let all = EMPTY_SAVE
  for (const one of pieces) all = merge(all, one)
  return all
}

/** The whole save as lines of text, for an older copy or a file. */
export const packLines = (save: Save): string => Array.from(allRows(save).values(), pack).join('\n')

/** Read lines of packed pieces, whatever a mail program has done to the line ends. */
export function unpackLines(text: string): Unpacked {
  const all = text
    .replace(/^\ufeff/, '')
    .split(/\r?\n/)
    .filter(line => line.trim() !== '')
    .map(unpack)
  if (all.some(one => one.kind === 'newer')) return { kind: 'newer' }
  if (all.every(one => one.kind === 'foreign')) return { kind: 'foreign' }
  const pieces = all.flatMap(one => (one.kind === 'save' || (one.kind === 'damaged' && one.save) ? [one.save as Save] : []))
  if (all.every(one => one.kind === 'save')) return { kind: 'save', save: joinAll(pieces) }
  return { kind: 'damaged', save: pieces.length > 0 ? joinAll(pieces) : null }
}
