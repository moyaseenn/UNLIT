/**
 * What every explanation keeps to, whatever it is about: a known moth, short and
 * plain words, a line that is there, marks that fit what they are laid on.
 */
import { MOTHS, type Compare, type Explanation } from '../../src/engine/explain/index.ts'

const KNOWN = new Set(MOTHS.map(m => m.id))
const wordsIn = (text: string) => text.trim().split(/\s+/).length
/** What docs/WRITING.md keeps away from players and out of Glim's mouth. What stands in backticks is code, and may say anything. */
const BANNED = /\b(lesson|task|check|exercise|correct|incorrect|course|student|kids|display|holds|reconcile|relay|great|awesome|nice|oops|don't worry|simply|just|easy)\b|_next\b|[!?;—–]|\p{Extended_Pictographic}/iu
const CONTRACTED = /n't\b|\b(it|that|there|what|who|he|she|you|we|they|i|let)'(s|re|ve|ll|d|m)\b/i
/** the sentence without its code */
export const bare = (text: string) => text.replace(/`[^`]*`/g, '`x`')

export function badWords(where: string, text: string, most: number): string[] {
  const plain = bare(text), out: string[] = []
  if (wordsIn(text) > most) out.push(`${where} has ${wordsIn(text)} words`)
  if (BANNED.test(plain) || CONTRACTED.test(plain)) out.push(`${where} says ${BANNED.exec(plain)?.[0] ?? CONTRACTED.exec(plain)?.[0]}`)
  const pieces = text.split('`')
  if (/undefined|null|NaN|\[object|  /.test(plain) || pieces.length % 2 === 0 || pieces.some((piece, i) => i % 2 && !piece.trim())) out.push(`${where} has a hole in it`)
  if (!/[.:)`]$/.test(text.trim())) out.push(`${where} has no end`)
  return out
}

/**
 * Marks go from left to right on both sides, and in a text no letter is left without one.
 * Only in a dictionary may they cross, because there a key finds its key wherever it stands.
 */
export function badMarks({ kind, got, want, marks }: Compare): string[] {
  const out: string[] = [], here = { got: 0, want: 0 }, crossing = kind === 'value' && got.includes('{')
  for (const m of marks) {
    const [a, b] = [got.slice(...m.got), want.slice(...m.want)], whole = kind === 'text'
    for (const side of ['got', 'want'] as const) {
      if (m[side][1] < m[side][0] || (whole ? m[side][0] !== here[side] : m[side][0] < here[side] && !crossing)) out.push(`a mark on ${side} at ${m[side].join('-')} comes after ${here[side]}`)
      here[side] = m[side][1]
    }
    const fits = m.how === 'same' ? (whole ? a === b : a !== '' && b !== '') : m.how === 'missing' ? !a && b : m.how === 'extra' ? a && !b : a && b && a !== b
    if (!fits) out.push(`${m.how} is wrong for ${JSON.stringify(a)} and ${JSON.stringify(b)}`)
  }
  if (kind === 'text' ? here.got !== got.length || here.want !== want.length : marks.some(m => m.got[1] > got.length || m.want[1] > want.length)) out.push('the marks do not end where the texts end')
  return out
}

/** Everything that is wrong with an explanation. `code` is the program its line is in. */
export function faults(e: Explanation, code: string): string[] {
  const row = e.line ? code.split('\n')[e.line - 1] : undefined
  return [
    ...(KNOWN.has(e.species) ? [] : [`no moth is called ${e.species}`]),
    ...badWords('say', e.say, 24), ...(e.more === undefined ? [] : badWords('more', e.more, 30)),
    ...(e.fix && !e.more ? ['an example without words'] : []),
    ...(e.line && !e.file && row === undefined ? [`there is no line ${e.line}`] : []),
    ...(e.span && !e.file && (e.span[0] < 1 || e.span[1] <= e.span[0] || e.span[1] > (row?.length ?? 0) + 1) ? [`the span ${e.span.join('-')} is not on the line`] : []),
    ...(e.compare ? badMarks(e.compare) : []),
  ]
}
