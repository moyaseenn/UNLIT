/**
 * The rules every puzzle has to keep before anyone runs it: how much code fits
 * on the stage, how the words sound (docs/WRITING.md) and that no answer gives
 * itself away by its size.
 */
import type { Mode } from '../../src/engine/types.ts'

export const LIMITS = {
  lines: 12,
  columns: 46,
  jobWords: 18,
  whyWords: 20,
  slipWords: 18,
  givenWords: 26,
  answerLines: 7,
  answerColumns: 34,
  /** Git's own sentences are long, and there are no lanterns beside them */
  replyColumns: 48,
}

const banned = new RegExp(`\\b(${[
  "great|awesome|nice|perfect|amazing|oops|don't worry|simply|just|easy|easily|obviously|let's|remember",
  'display|displays|displayed|utilize|iterates?|initialize|parameters?|arguments?',
  // The game never says that it teaches.
  'lesson|task|exercise|correct|incorrect|course|students?|kids|homework|quiz|relay|python|java',
  // Not in this town.
  'beer|wine|guns?|kills?|church|mosque|temple|casino|bets?|jackpot',
].join('|')})\\b`, 'i')

/** Everything outside `backticks`, where prose rules apply. */
function prose(text: string): string {
  return text.replace(/`[^`]*`/g, '`')
}

function wordCount(text: string): number {
  return text.replace(/`[^`]*`/g, 'code').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length
}

export function wordTrouble(text: string, limit: number): string[] {
  const out: string[] = []
  const outside = prose(text)
  if ((text.match(/`/g) ?? []).length % 2) out.push('odd number of backticks')
  if (/[!]/.test(outside)) out.push('exclamation mark')
  if (/[;]/.test(outside)) out.push('semicolon')
  if (/[—–…]/.test(text)) out.push('long dash or ellipsis')
  if (/\p{Extended_Pictographic}/u.test(text)) out.push('emoji')
  if (/["“”]/.test(outside)) out.push('double quotes outside code')
  if (/ {2}/.test(outside)) out.push('double space')
  const bad = banned.exec(outside)
  if (bad) out.push(`word "${bad[0]}"`)
  if (!/^(?:[\p{Lu}\p{N}`]|-\p{N})/u.test(text)) out.push('starts with a small letter')
  if (!/[.`?]$/.test(text)) out.push('no full stop')
  if (/[^.?]$/.test(text)) out.push('no full stop')
  const n = wordCount(text)
  if (n > limit) out.push(`${n} words, limit ${limit}`)
  return [...new Set(out)]
}

export function codeTrouble(code: string, given = ''): string[] {
  const out: string[] = []
  const lines = code.split('\n')
  const shown = [...(given ? given.split('\n') : []), ...lines]
  if (lines.length > LIMITS.lines) out.push(`${lines.length} lines of code`)
  if (shown.length > LIMITS.lines + 2) out.push(`${shown.length} lines with what is given`)
  for (const l of shown) {
    if (l.length > LIMITS.columns) out.push(`${l.length} columns: ${l.trim()}`)
    if (/\s$/.test(l)) out.push(`space at the end of: ${l}`)
    if (/[^\x20-\x7e]/.test(l)) out.push(`odd character in: ${l}`)
  }
  return out
}

/** A hole takes whole words, so what is left around it still reads as code. */
export function holeTrouble(before: string, fit: string, after: string): string[] {
  const torn = /\w$/.test(before) && /^\w/.test(fit) || /\w$/.test(fit) && /^\w/.test(after)
  return torn ? [`a hole inside a word: ${before.split('\n').at(-1)}[${fit}]${after.split('\n')[0]}`] : []
}

/** How big an answer looks on a lantern. */
export function bulk(text: string): number {
  return text.split('\n').reduce((n, l) => n + l.length + 4, 0)
}

/** The right one must not stand out from the others by its size alone. */
function sizeTrouble(right: string, others: readonly string[]): string[] {
  const size = bulk(right)
  const sizes = others.map(bulk)
  if (size > 1.9 * Math.max(...sizes)) return [`the right one is much longer: ${right}`]
  if (size * 1.9 < Math.min(...sizes)) return [`the right one is much shorter: ${right}`]
  return []
}

/** The fills of one hole hang there as tiles for whoever plays with the mouse alone. */
export function tileTrouble(fit: string, near: readonly string[]): string[] {
  const out: string[] = []
  const tiles = [fit, ...near]
  if (near.length < 3) out.push(`only ${near.length} wrong fills for ${fit}`)
  if (tiles.some(t => !t.trim())) out.push(`an empty fill beside ${fit}`)
  if (new Set(tiles.map(t => t.trim().replace(/\s+/g, ' '))).size < tiles.length) out.push(`the same fill twice beside ${fit}`)
  return [...out, ...sizeTrouble(fit, near)]
}

export function answerTrouble(texts: readonly string[], right: number, mode: Mode): string[] {
  const out: string[] = []
  const widest = mode === 'git' ? LIMITS.replyColumns : LIMITS.answerColumns
  const norm = texts.map(t => t.replace(/[ \t]+$/gm, ''))
  if (new Set(norm).size !== norm.length) out.push('two answers look the same')
  for (const t of texts) {
    const rows = t.split('\n')
    if (rows.length > LIMITS.answerLines) out.push(`answer with ${rows.length} lines`)
    if (rows.some(r => r.length > widest)) out.push(`answer too wide: ${t}`)
    if (rows.some(r => /\s$/.test(r))) out.push('answer ends with a space nobody can see')
    if (!t.trim()) out.push('empty answer')
  }
  return [...out, ...sizeTrouble(texts[right]!, texts.filter((_, i) => i !== right))]
}
