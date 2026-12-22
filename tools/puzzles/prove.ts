/**
 * Proves one stored puzzle the way a player meets it: through judge() and an
 * engine. The same proof runs in node, with the runners that made the set, and
 * in a browser, with the engines of the game.
 */
import { judge, momentOf, type Answer, type GuessPuzzle, type Puzzle } from '../../src/play/puzzles.ts'
import type { Engine, RunReport } from '../../src/engine/types.ts'
import { mentions, within } from './reply.ts'

export type Judging = Pick<Engine, 'run' | 'demo'>

/** Programs that only end because the engine has had enough of them. Nobody wants to watch that. */
const ENDLESS = new Set(['TimeLimit', 'MemoryLimit', 'OutputLimit'])

const trimmed = (s: string) => s.replace(/\s+$/, '')

/** What a program says. For Git that is the reply to the last line only. */
async function lastWords({ mode, code, check }: GuessPuzzle, engine: Judging): Promise<{ out: string; error?: string }> {
  const { out, error } = await engine.demo(mode, code, check)
  if (mode !== 'git') return { out: trimmed(out), error: error && `${error.kind} ${error.message}` }
  const lines = code.split('\n')
  const before = lines.length > 1 ? (await engine.demo(mode, lines.slice(0, -1).join('\n'), check)).out : ''
  // Git may refuse the last line, which is an answer too. An earlier refusal would end the talk.
  return { out: out.slice(before.length), error: error && error.line !== lines.length ? `line ${error.line} already stops` : undefined }
}

/** What does not hold, in words. Nothing when the puzzle is good. */
export async function prove(p: Puzzle, engine: Judging): Promise<string[]> {
  const bad: string[] = []
  /** `what` is something every player will see run. Without it, the answer is one of many, and may run on and on. */
  const report = async (answer: Answer, what?: string): Promise<RunReport> => {
    const { report } = await judge(p, answer, engine) as { report: RunReport }
    for (const end of [report.error, ...report.checks.map(c => c.error)]) {
      if (end && (end.kind === 'Engine' || (what && ENDLESS.has(end.kind)))) bad.push(`${what ?? 'some answer'} ends with ${end.kind}: ${end.message}`)
    }
    return report
  }
  const passes = async (answer: Answer, what?: string): Promise<boolean> => (await report(answer, what)).ok

  switch (p.kind) {
    case 'guess': {
      const { out, error } = await lastWords(p, engine)
      if (error) bad.push(`stops: ${error}`)
      const git = p.mode === 'git'
      for (const [i, { text }] of p.options.entries()) {
        if (i === p.right) {
          if (!(git ? within(out, text) : out === text)) bad.push(`${JSON.stringify(text)} is not what comes: ${JSON.stringify(out)}`)
        } else if (git ? mentions(out, text) : out === text) bad.push(`${JSON.stringify(text)} is right too`)
      }
      break
    }
    case 'step': {
      const { trace, error } = await engine.demo(p.mode, p.code, p.check)
      if (error) bad.push(`stops: ${error.kind}`)
      const held = trace.slice(0, momentOf(trace, p)).findLast(e => e.k === 'set' && e.d === 0 && e.n === p.name)
      const value = held?.k === 'set' ? held.v.r : 'nothing'
      if (value !== p.options[p.right]!.text) bad.push(`${p.name} holds ${value} then, not ${p.options[p.right]!.text}`)
      break
    }
    case 'mend': {
      const fits = p.holes.map(h => h.fit)
      if (!(await passes({ fills: fits }, 'the answer'))) bad.push('the answer fails')
      if (await passes({ fills: [] })) bad.push('passes with its holes open')
      for (const [i, { near }] of p.holes.entries()) {
        for (const text of near) if (await passes({ fills: fits.with(i, text) }, JSON.stringify(text))) bad.push(`${JSON.stringify(text)} passes too`)
      }
      break
    }
    case 'order': {
      if (!(await passes({ order: p.answer }, 'the answer'))) bad.push('the answer fails')
      const hung = p.lines.map((_, i) => i)
      if (await passes({ order: hung }, 'the start')) bad.push('passes as it hangs at the start')
      const { extra } = p
      if (extra === null) break
      if (await passes({ order: hung.filter(i => i !== extra) })) bad.push('passes as soon as the extra line is gone')
      for (let at = 0; at <= p.answer.length; at++) {
        if (await passes({ order: p.answer.toSpliced(at, 0, extra) })) bad.push(`the extra line does no harm at ${at + 1}`)
      }
      break
    }
    case 'hunt': {
      const { ok, error, checks } = await report({ code: p.code }, 'the mistake')
      if (ok) bad.push('passes with its mistake')
      // A program that never ran at all is caught by whatever comes in. Git's goals are not values, so nothing is told about them.
      const caught = error || p.lang === 'git' ? p.task.checks.map((_, i) => i) : checks.filter(c => !c.ok).map(c => c.index)
      if (String(caught) !== String(p.caught)) bad.push(`caught by the checks ${caught}, not by ${p.caught}`)
      if (!(await passes({ line: p.line, text: p.fix }, 'the fix'))) bad.push('fails with its fix')
    }
  }
  return bad
}
