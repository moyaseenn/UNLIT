/** What can be said against a puzzle without running it: its words, its size, and whether its parts fit together. */
import { MOTHS, type Puzzle } from '../../src/play/puzzles.ts'
import { answerTrouble, codeTrouble, holeTrouble, LIMITS, tileTrouble, wordTrouble } from './words.ts'

/** What hangs around the program on the stage: the given lanterns above it and what uses a Java member below. */
function around(p: Puzzle): string {
  const { mode, checks } = 'task' in p ? p.task : { mode: p.mode, checks: [p.check] }
  const hung = checks[p.kind === 'hunt' ? p.caught[0]! : 0]
  // Typed input and Git's sentence have a place of their own.
  const given = mode === 'java-file' || mode === 'git' || p.given.startsWith('#') ? '' : p.given
  return [given, mode === 'members' ? hung?.call : ''].filter(t => t).join('\n')
}

export function trouble(p: Puzzle): string[] {
  const out: string[] = []
  const words = (text: string, limit: number) => out.push(...wordTrouble(text, limit).map(t => `${t}: ${text}`))
  if (![1, 2, 3].includes(p.level)) out.push(`level ${p.level}`)
  if (p.secs < 10 || p.secs > 60) out.push(`${p.secs} seconds`)
  if (p.lang === 'git') words(p.given, LIMITS.givenWords)

  if (p.kind === 'guess' || p.kind === 'step') {
    words(p.ask, LIMITS.whyWords)
    out.push(...codeTrouble(p.code, around(p)), ...answerTrouble(p.options.map(o => o.text), p.right, p.mode))
    for (const { why } of p.options) words(why, LIMITS.whyWords)
    if (p.kind === 'step' && !p.code.split('\n')[p.line - 1]?.trim()) out.push(`there is no line ${p.line}`)
    return out
  }

  words(p.job, LIMITS.jobWords)
  if (!p.task.checks.length) out.push('no checks')
  if (p.kind === 'mend') {
    out.push(...codeTrouble(p.parts.map((part, i) => part + (p.holes[i]?.fit ?? '')).join(''), around(p)))
    if (p.parts.length !== p.holes.length + 1) out.push('pieces and holes do not add up')
    for (const [i, { fit, near }] of p.holes.entries()) out.push(...holeTrouble(p.parts[i]!, fit, p.parts[i + 1]!), ...tileTrouble(fit, near))
    if (p.holes.length < 1 || p.holes.length > 3) out.push(`${p.holes.length} holes`)
  }
  if (p.kind === 'order') {
    // Git's answers are short, so three lines are enough there when a fourth one hangs among them.
    const fewest = p.lang === 'git' && p.extra !== null ? 3 : 4
    out.push(...codeTrouble(p.lines.join('\n'), around(p)))
    if (p.answer.length < fewest || p.answer.length > 9) out.push(`${p.answer.length} lines`)
    const used = [...p.answer, ...(p.extra === null ? [] : [p.extra])].sort((a, b) => a - b)
    if (used.join() !== p.lines.map((_, i) => i).join()) out.push('the answer does not use every line once')
  }
  if (p.kind === 'hunt') {
    out.push(...codeTrouble(p.code, around(p)))
    const bad = p.code.split('\n')[p.line - 1]
    if (!bad?.trim() || bad === p.fix) out.push(`nothing is wrong with line ${p.line}`)
    if (!(p.moth in MOTHS)) out.push(`no such moth: ${p.moth}`)
    words(p.slip, LIMITS.slipWords)
  }
  return out
}
