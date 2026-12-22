/**
 * What each line did to the practice computer, read from the trace of a Git run.
 */
import type { RepoView, TraceEvent } from '../types'
import { rowsOf, tick } from './say'

/** What a line put on the screen. `waiting` lines are changed and not staged, `between` compares two branches. */
type Look = 'files' | 'staged' | 'waiting' | 'between' | 'history' | 'name'

/** One command that ran, with the repository before and after it. */
export interface Step {
  /** the line it stands on, from 1 */
  line: number
  text: string
  words: string[]
  before: RepoView
  after: RepoView
  look?: Look
  /** the files whose lines it showed */
  shown: string[]
}

const NOTHING: RepoView = { branch: null, commits: [], refs: {}, files: [] }
// `git add a.py && git status` is two commands. A sign inside quotes parts nothing.
const COMMAND = /(?:"[^"]*"|'[^']*'|[^"'&;#])+/g
const WORD = /(?:"[^"]*"|'[^']*'|[^\s"'])+/g

function lookOf([git, name, ...rest]: string[], refs: RepoView['refs']): Look | undefined {
  if (git !== 'git') return undefined
  if (name === 'status') return 'files'
  if (name === 'log') return 'history'
  if (name === 'branch') return rest.every(w => w === '--show-current') ? 'name' : undefined
  if (name !== 'diff') return undefined
  if (rest.some(w => w === '--staged' || w === '--cached')) return 'staged'
  return rest.some(w => w.includes('..') || w in refs) ? 'between' : 'waiting'
}

export function stepsOf(code: string, trace: readonly TraceEvent[]): Step[] {
  const rows = rowsOf(code), steps: Step[] = []
  let now = NOTHING
  for (const e of trace) {
    const step = steps.at(-1)
    if (e.k === 'line') {
      const text = rows[e.l - 1]?.match(COMMAND)?.filter(t => t.trim())[steps.filter(s => s.line === e.l).length]?.trim() ?? ''
      const words = text.match(WORD) ?? []
      steps.push({ line: e.l, text, words, before: now, after: now, look: lookOf(words, now.refs), shown: [] })
    } else if (e.k === 'out' && step) step.shown = [...e.s.matchAll(/^diff --git a\/(\S+) b\//gm)].map(m => m[1]!)
    else if (e.k === 'repo') {
      now = e.repo
      if (step) step.after = now
    }
  }
  return steps
}

/** Did this line change anything? Writing into a file in conflict cannot be seen from the outside. */
export const changes = (s: Step): boolean => s.words[0] === 'edit' || JSON.stringify(s.before) !== JSON.stringify(s.after)
export const isCommand = (s: Step, name: string): boolean => s.words[0] === 'git' && s.words[1] === name
/** Files that stand in one of these states. */
export const filesIn = (v: RepoView, ...states: RepoView['files'][number]['state'][]): string[] => v.files.filter(f => states.includes(f.state)).map(f => f.name)

/** `a.py`, `b.py` and `c.py` */
export function namesOf(list: readonly string[], most = 4): string {
  const shown = list.length > most ? [...list.slice(0, most - 1).map(tick), `${list.length - most + 1} more`] : list.map(tick)
  return shown.length < 2 ? shown.join('') : `${shown.slice(0, -1).join(', ')} and ${shown.at(-1)}`
}
