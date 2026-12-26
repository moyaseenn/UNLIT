/** Words in quotes that miss a letter, have one too many, or came with other capitals. */
import { slips } from '../../git/spelling'
import { both, put, type Add } from './graft'
import type { Expr } from './tree'

export const wordsIn = (text: string): string[] => text.match(/\p{L}[\p{L}\p{N}_]*/gu) ?? []

/** One letter apart, or two in a long word, or only in the capitals. */
function near(a: string, b: string): boolean {
  if (a === b) return false
  if (a.toLowerCase() === b.toLowerCase()) return true
  return a.length > 1 && b.length > 1 && slips(a, b) <= (Math.min(a.length, b.length) > 4 ? 2 : 1)
}
/** The text with one of its words written the way it stands somewhere else. */
function mended(text: string, words: string[]): { was: string; now: string; text: string }[] {
  return [...new Set(wordsIn(text))].flatMap(was => words.filter(w => near(was, w)).map(now => ({ was, now, text: text.replace(was, () => now) })))
}

export function onWords(e: Expr, words: string[], add: Add): void {
  if (e.k === 'str') for (const { was, now, text } of mended(e.v, words)) add('word', 4.3, e, () => put(e, { k: 'str', v: text }), { was, now })
  if (e.k === 'format') e.parts.forEach((p, i) => { if (typeof p === 'string') for (const { was, now, text } of mended(p, words)) add('word', 4.3, e, () => { e.parts[i] = text; return both(() => { e.parts[i] = p }) }, { was, now }) })
}
