/**
 * Is what somebody typed the same as what the machine says? Quotes may be left
 * off, 2 is as good as 2.0, and a space more or less doesn't matter. The brackets round a list may be missing too: whoever knows what's in it
 * knows the answer, and the paper shows how it is written (openers/ask.ts).
 */
import type { Json } from '../engine/types'
import { literal } from './given'

const plainly = (s: string): string =>
  s
    .trim()
    .replace(/^(['"])([\s\S]*)\1$/, '$2')
    .replace(/'/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/\s*([,:[\](){}])\s*/g, '$1')
    .replace(/^(true|false|none)$/i, w => w.toLowerCase())

/** Held against the way the machine writes it: `'tea'`, `[3, 7]`, `12`. */
export function alike(typed: string, truth: string): boolean {
  const [a, b] = [plainly(typed), plainly(truth)]
  return a === b || (a !== '' && b !== '' && Number(a) === Number(b)) || (/^[[{(]./.test(b) && bare(a) === bare(b))
}
/** What is in a list, without its brackets and quotes. */
const bare = (s: string): string => s.replace(/^[[{(](.*?),?[\]})]$/, '$1').replace(/"/g, '')

/** Text on a sign: spaces at the ends of the lines don't matter. */
export const sameLines = (a: string, b: string): boolean => trimmed(a) === trimmed(b)
const trimmed = (s: string): string => s.split('\n').map(l => l.trimEnd()).join('\n').trim()

/** A plain value as JSON, from the way Python writes it. */
export function plain(r: string): Json {
  try {
    return JSON.parse(r.replace(/'/g, '"').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null').replace(/\(/g, '[').replace(/,?\)/g, ']')) as Json
  } catch {
    return r
  }
}

/** Held against a value from the content. */
export function sameValue(typed: string, want: Json): boolean {
  const v = literal(typed.trim())
  if (v) return JSON.stringify(plain(v.r)) === JSON.stringify(want)
  return typeof want === 'string' && typed.trim() === want
}
