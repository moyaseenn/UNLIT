/**
 * The rules every puzzle has to keep before anyone runs it: how much code fits
 * on the stage, how the words sound (docs/WRITING.md) and that no answer gives
 * itself away by its size.
 */

export const LIMITS = {
  lines: 12,
  columns: 46,
  jobWords: 18,
  whyWords: 20,
  slipWords: 18,
  answerLines: 7,
  answerColumns: 34,
}

const banned = /\b(great|awesome|nice|oops|don't worry|simply|just|easy|easily|obviously|display|displays|displayed|relay|let's|remember)\b/i

/** Everything outside `backticks`, where prose rules apply. */
function prose(text: string): string {
  return text.replace(/`[^`]*`/g, '`')
}

export function wordCount(text: string): number {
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

/** How big an answer looks on a lantern. */
export function bulk(text: string): number {
  return text.split('\n').reduce((n, l) => n + l.length + 4, 0)
}

export function answerTrouble(texts: readonly string[], right: number): string[] {
  const out: string[] = []
  const norm = texts.map(t => t.replace(/[ \t]+$/gm, ''))
  if (new Set(norm).size !== norm.length) out.push('two answers look the same')
  for (const t of texts) {
    const rows = t.split('\n')
    if (rows.length > LIMITS.answerLines) out.push(`answer with ${rows.length} lines`)
    if (rows.some(r => r.length > LIMITS.answerColumns)) out.push(`answer too wide: ${t}`)
    if (rows.some(r => /\s$/.test(r))) out.push('answer ends with a space nobody can see')
    if (!t.trim()) out.push('empty answer')
  }
  const sizes = texts.map(bulk)
  const others = sizes.filter((_, i) => i !== right)
  if (sizes[right]! > 1.9 * Math.max(...others)) out.push('the right answer is much longer')
  if (sizes[right]! * 1.9 < Math.min(...others)) out.push('the right answer is much shorter')
  return out
}
