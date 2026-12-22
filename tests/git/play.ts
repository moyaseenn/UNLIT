/** What the Git tests share: the deck, a run without a page, and the reply a player would read. */
import { loadTrack } from '../../src/content/deck'
import { demo, run } from '../../src/engine/git/core'
import type { RunReport } from '../../src/engine/types'

export const deck = await loadTrack('git')
export const steps = deck.flatMap(skill => skill.steps)
export const problems = deck.flatMap(skill => [...skill.steps, ...skill.practice])

export const judge = (exercise: string, code: string): Promise<RunReport> =>
  run({ id: exercise, mode: 'git', checks: [], exercise }, { code })

/** Everything that is said about a try that did not pass. */
export function replyTo(report: RunReport): string {
  const missed = report.checks.find(check => !check.ok)
  const error = report.error ?? missed?.error
  return [missed?.gotText, error?.message, error?.detail?.help].filter(Boolean).join('\n')
}

/** What the terminal shows for the last line that ran, in Git's words alone. */
export async function lastReply(exercise: string | undefined, code: string): Promise<string> {
  const before = code.split('\n').slice(0, -1).join('\n')
  const [all, start] = [await demo(exercise, code), await demo(exercise, before)]
  return all.out.slice(start.out.length).trimEnd()
}
