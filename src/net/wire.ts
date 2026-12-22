/**
 * What travels between two laptops, and the customs office for everything arriving.
 *
 * Every message is one JSON array in a string, its kind first. Whatever the other
 * side sends is treated as if a stranger had written it: too long, too deep, the
 * wrong shape or not text at all, and it is dropped here, before any other part of
 * the game can see it.
 *
 * What comes out is plain data, which is not the same as safe markup. Names and
 * looks are cleaned to letters and digits. Everything else (code, above all) is raw
 * text: put it on the page with textContent or in the editor, never with innerHTML.
 */

/** Goes up when an older game could no longer follow the conversation. */
export const WIRE = 1

export type Look = Readonly<Record<string, string>>

/** How a page introduces itself, first thing on every line. */
export interface Card {
  /** WIRE of the sender */
  v: number
  /** this open game: stays the same when the page is reloaded */
  id: string
  /** this very page load, and later loads have larger numbers */
  boot: number
  /** the person, when their save has given them an id; the same in every visit */
  player: string
  name: string
  look: Look
}

/** Why somebody said goodbye. */
export const LEFT = 0
/** The page went away, which also happens on a reload, so they may be right back. */
export const CLOSED = 1
export const FULL = 2

export type Frame =
  /** hello */
  | ['h', Card]
  /** heartbeat: my clock, how far I have read you (run and number), who else I am with */
  | ['p', number, number, number, string[]]
  /** its answer: your clock back, my clock, how far I have read you */
  | ['q', number, number, number, number]
  /** delivered once and in order: run, number, type, data */
  | ['m', number, number, string, unknown]
  /** only the newest counts, may get lost: number, type, data */
  | ['f', number, string, unknown]
  /** goodbye, and why */
  | ['b', number]

/** Longest message, in characters. A program of a thousand lines is about 40,000. */
export const MOST = 128 * 1024
/** Longest message on the fast path, which is for things like where somebody stands. */
export const MOST_FAST = 4 * 1024

/**
 * The first character of a type says how it is delivered:
 *   'wave'   once, in order, even across a dropped connection
 *   '=code'  the newest value always gets there, older ones may be skipped, and
 *            whoever arrives later is given it too
 *   '~pos'   as fast as possible, may be lost, an old one never lands after a newer one
 */
export const isType = (type: unknown): type is string => typeof type === 'string' && /^[~=]?[a-z][a-z0-9.-]{0,30}$/i.test(type)
export const isFast = (type: string): boolean => type[0] === '~'
export const isLatest = (type: string): boolean => type[0] === '='

/** A message as it was meant, or null when it is anything but. */
export function read(text: unknown): Frame | null {
  if (typeof text !== 'string' || text.length > MOST || text[0] !== '[') return null
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (!Array.isArray(raw)) return null
  const [kind, a, b, c, d] = raw as unknown[]
  switch (kind) {
    case 'h': {
      const card = readCard(a)
      return card && ['h', card]
    }
    case 'p':
      return isTime(a) && isCount(b) && isCount(c) && Array.isArray(d) ? ['p', a, b, c, d.slice(0, 8).filter(isId)] : null
    case 'q':
      return isTime(a) && isTime(b) && isCount(c) && isCount(d) ? ['q', a, b, c, d] : null
    case 'm':
      return isCount(a) && isCount(b) && isType(c) && !isFast(c) && tame(d) ? ['m', a, b, c, d] : null
    case 'f':
      return text.length <= MOST_FAST && isCount(a) && isType(b) && isFast(b) && tame(c) ? ['f', a, b, c] : null
    case 'b':
      return isCount(a) ? ['b', a] : null
    default:
      return null
  }
}

export const write = (frame: Frame): string => JSON.stringify(frame)

const isCount = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0
/** A clock reading in milliseconds since 1970, give or take a very wrong clock. */
const isTime = (n: unknown): n is number => typeof n === 'number' && n >= 0 && n < 1e14
export const isId = (id: unknown): id is string => typeof id === 'string' && /^[a-z0-9-]{4,64}$/i.test(id)

function readCard(raw: unknown): Card | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { v, id, boot, player, name, look } = raw as Record<string, unknown>
  if (!isCount(v) || !isId(id) || !isCount(boot)) return null
  return { v, id, boot, player: isId(player) ? player : '', name: cleanName(name), look: cleanLook(look) }
}

/** What somebody without a readable name is called. */
export const NO_NAME = 'friend'

/**
 * A name that cannot do anything but be read. Letters and digits of any alphabet
 * stay; angle brackets, quotes, control characters and the marks that turn text
 * around or pile up over a line go.
 */
export function cleanName(raw: unknown): string {
  if (typeof raw !== 'string') return NO_NAME
  const name = raw.slice(0, 200).normalize('NFC')
    .replace(/['‘]/g, '’')
    .replace(/[^\p{L}\p{M}\p{N} ’._-]/gu, '')
    .replace(/(\p{M}{2})\p{M}+/gu, '$1')
    .replace(/ +/g, ' ')
  return Array.from(name).slice(0, 16).join('').trim() || NO_NAME
}

/** Coat, hat, colours: short words by short names, and nothing else gets through. */
export function cleanLook(raw: unknown): Look {
  const look: Record<string, string> = {}
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return look
  for (const [key, value] of Object.entries(raw).slice(0, 32)) {
    if (/^[a-z][a-z0-9-]{0,23}$/i.test(key) && !BAD_KEYS.has(key) && typeof value === 'string' && /^[a-z0-9 #.,%/_-]{0,40}$/i.test(value)) look[key] = value
  }
  return look
}

/** Keys that mean something to JavaScript itself, so a careless merge could be steered by them. */
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype'])
const DEEPEST = 24
const BIGGEST = 20_000

/**
 * True when a parsed value is ordinary data of a sensible size. JSON can already
 * hold no functions and no NaN, but it can hold Infinity (1e999), a thousand nested
 * lists and a key called __proto__. The last is taken out, the others are refused.
 */
export function tame(value: unknown): boolean {
  let left = BIGGEST
  const walk = (v: unknown, depth: number): boolean => {
    if (--left < 0 || depth > DEEPEST) return false
    if (typeof v === 'number') return Number.isFinite(v)
    if (typeof v !== 'object' || v === null) return true
    if (Array.isArray(v)) return v.every(item => walk(item, depth + 1))
    for (const key of Object.keys(v)) {
      if (BAD_KEYS.has(key)) delete (v as Record<string, unknown>)[key]
      else if (!walk((v as Record<string, unknown>)[key], depth + 1)) return false
    }
    return true
  }
  return walk(value, 0)
}
