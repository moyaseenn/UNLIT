/**
 * Room codes: how two people find each other.
 *
 * A code is two words and two digits, "amber-otter-47". It is the only thing the
 * two laptops share, so it is also the password: whoever knows it can walk in,
 * and nobody else can, because everything that leaves the laptop is named and
 * locked with a key made from it (see roomKey).
 *
 * A fresh code for every meeting is the intended use. About 17 million codes is
 * plenty against a stranger guessing at the door, and far too few for a secret
 * that has to last for years.
 */
import { WORDS } from './words'

const known = new Set(WORDS)

/**
 * 13 to 19 and the round tens are left out: across a room, fifteen and fifty are
 * the same number.
 */
export const NUMBERS: readonly number[] = Array.from({ length: 90 }, (_, i) => i + 10)
  .filter(n => (n < 13 || n > 19) && (n % 10 !== 0 || n === 10 || n === 20))

/** Below this and not including it, every value equally likely. */
function anyOf(count: number): number {
  const fair = Math.floor(2 ** 32 / count) * count
  const box = new Uint32Array(1)
  do crypto.getRandomValues(box); while (box[0]! >= fair)
  return box[0]! % count
}

/** A new code to read out loud. */
export function makeCode(): string {
  const first = anyOf(WORDS.length)
  // Never the same word twice: "otter otter" sounds like someone repeating themselves.
  const second = (first + 1 + anyOf(WORDS.length - 1)) % WORDS.length
  return `${WORDS[first]}-${WORDS[second]}-${NUMBERS[anyOf(NUMBERS.length)]}`
}

/**
 * What somebody typed, as the code they meant, or null when it cannot be one.
 * Forgives capitals, any separators or none at all, and one slip per word.
 */
export function readCode(typed: string): string | null {
  const text = typed.slice(0, 80).toLowerCase()
  const digits = text.match(/\d+/g)
  // No code has a 13 or a 30 in it. Better to say so than to let somebody wait in a room nobody will ever enter.
  if (digits?.length !== 1 || digits[0]!.length !== 2 || !NUMBERS.includes(Number(digits[0]))) return null
  const letters = text.match(/[a-z]+/g) ?? []
  const words = letters.length === 2 ? letters.map(nearest) : split(letters.join(''))
  if (!words || !words[0] || !words[1]) return null
  return `${words[0]}-${words[1]}-${digits[0]}`
}

/** Why readCode() can't make anything of it: no number (or one that no code has), not two words, or a word nobody knows. */
export function misread(typed: string): { part: 'number' | 'words' | 'word'; said: string } {
  const text = typed.slice(0, 80).toLowerCase(), digits = text.match(/\d+/g) ?? [], letters = text.match(/[a-z]+/g) ?? []
  if (digits.length !== 1 || digits[0]!.length !== 2 || !NUMBERS.includes(Number(digits[0]))) return { part: 'number', said: digits.join(' ') }
  const strange = letters.length === 2 ? letters.find(w => !nearest(w)) : undefined
  return strange ? { part: 'word', said: strange } : { part: 'words', said: letters.join(' ') }
}

/** The word itself, or the only word one slip away from it. */
function nearest(word: string): string | null {
  if (known.has(word)) return word
  if (word.length < 3) return null
  const near = WORDS.filter(w => oneSlip(w, word))
  return near.length === 1 ? near[0]! : null
}

/** Two words typed without a space between them, when there is only one way to cut them. */
function split(run: string): [string, string] | null {
  const cuts: [string, string][] = []
  for (let i = 4; i <= run.length - 4; i++) {
    const cut: [string, string] = [run.slice(0, i), run.slice(i)]
    if (known.has(cut[0]) && known.has(cut[1])) cuts.push(cut)
  }
  return cuts.length === 1 ? cuts[0]! : null
}

/** One letter wrong, missing, extra, or two neighbours swapped. */
function oneSlip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let start = 0
  while (start < a.length && a[start] === b[start]) start++
  let end = 0
  while (end < Math.min(a.length, b.length) - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const left = a.slice(start, a.length - end)
  const right = b.slice(start, b.length - end)
  if (left.length <= 1 && right.length <= 1) return true
  return left.length === 2 && right.length === 2 && left[0] === right[1] && left[1] === right[0]
}

/** Only ours, so the same words typed into some other program lead somewhere else. */
const SALT = 'unlit/room/1/9f3c1be07a52'
const ROUNDS = 600_000

/**
 * The name the matchmakers get to see instead of the code. Working one out takes a
 * noticeable moment on purpose: a matchmaker that wanted to know the code would have
 * to spend that moment on every one of the 17 million it could be, for each meeting.
 */
export async function roomKey(code: string): Promise<string> {
  const text = new TextEncoder()
  const base = await crypto.subtle.importKey('raw', text.encode(code), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(SALT), iterations: ROUNDS }, base, 256)
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('')
}

/** The host script (tools/host.mjs) listens here unless it is told otherwise. */
const HUB_PORT = 4180

export interface Place {
  code: string
  /** 'host:port' of a laptop on the same Wi-Fi that passes the messages along */
  hub?: string
}

/**
 * A code, or an address on the same Wi-Fi with a code behind it:
 * "192.168.1.23/amber-otter-47". Only addresses inside a home network count, so
 * nobody can be talked into typing one that sends their name across the internet.
 */
export function readPlace(typed: string): Place | null {
  const text = typed.slice(0, 160).trim().toLowerCase()
  const at = /^(?:https?:\/\/|wss?:\/\/)?((?:\d{1,3}\.){3}\d{1,3}|localhost|[a-z0-9-]+\.local)(?::(\d{2,5}))?(?=[\s/]|$)(?:\/meet\b)?[\s/#]*(.*)$/.exec(text)
  const code = readCode(at ? at[3]! : text)
  if (!code) return null
  if (!at) return { code }
  return isHome(at[1]!) ? { code, hub: `${at[1]}:${at[2] ?? HUB_PORT}` } : null
}

/** Whether an address can only be this laptop or one on the same network. */
export function isHome(host: string): boolean {
  if (host === 'localhost' || host.endsWith('.local')) return true
  const part = host.split('.').map(Number)
  if (part.length !== 4 || part.some(n => !(n >= 0 && n <= 255))) return false
  const [a, b] = part as [number, number, number, number]
  return a === 10 || a === 127 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254)
}
