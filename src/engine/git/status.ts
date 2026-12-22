/** Everything `git status` can say. */

import { staged, untracked, waiting, type Change } from './patch'
import type { State, Unmerged } from './repo'
import { apart, upstreamOf } from './revs'

const COUNT = (n: number): string => `${n} commit${n === 1 ? '' : 's'}`

/** How the branch stands to the one it is linked to, as `git status` and `git switch` say it. */
export function standing(state: State): string[] {
  const link = upstreamOf(state, state.branch)
  if (!link || !state.head) return []
  const other = state.tracking.get(link.name)
  if (!other) return [`Your branch is based on '${link.name}', but the upstream is gone.`]
  const [ahead, behind] = apart(state, state.head, other)
  if (ahead && behind)
    return [
      `Your branch and '${link.name}' have diverged,`,
      `and have ${ahead} and ${behind} different commits each, respectively.`,
    ]
  if (ahead) return [`Your branch is ahead of '${link.name}' by ${COUNT(ahead)}.`]
  if (behind) return [`Your branch is behind '${link.name}' by ${COUNT(behind)}, and can be fast-forwarded.`]
  return [`Your branch is up to date with '${link.name}'.`]
}

const clash = (versions: Unmerged): { words: string; code: string } =>
  !versions.ours
    ? { words: 'deleted by us:   ', code: 'DU' }
    : !versions.theirs
      ? { words: 'deleted by them: ', code: 'UD' }
      : versions.base
        ? { words: 'both modified:   ', code: 'UU' }
        : { words: 'both added:      ', code: 'AA' }

const label = (change: Change): string => (!change.before ? 'new file:   ' : change.after ? 'modified:   ' : 'deleted:    ')
const letter = (change: Change | undefined): string => (!change ? ' ' : !change.before ? 'A' : change.after ? 'M' : 'D')

type Pick = (path: string) => boolean
const all: Pick = () => true

export function long(state: State, pick: Pick = all, committing = false): string {
  const out = [state.branch === null ? `HEAD detached at ${state.head!.slice(0, 7)}` : `On branch ${state.branch}`]
  const link = standing(state)
  if (link.length) out.push(...link, '')
  const fights = [...state.unmerged].filter(([path]) => pick(path)).sort(([a], [b]) => (a < b ? -1 : 1))
  if (state.merging) out.push(fights.length ? 'You have unmerged paths.' : 'All conflicts fixed but you are still merging.', '')
  if (!state.head) out.push('', committing ? 'Initial commit' : 'No commits yet', '')
  const ready = staged(state).filter(change => pick(change.path))
  const edits = waiting(state).filter(change => pick(change.path))
  const fresh = untracked(state).filter(pick)
  const part = (title: string, rows: string[]): void => {
    if (rows.length) out.push(title, ...rows.map(row => '\t' + row), '')
  }
  part('Changes to be committed:', ready.map(change => label(change) + change.path))
  part('Unmerged paths:', fights.map(([path, versions]) => clash(versions).words + path))
  part('Changes not staged for commit:', edits.map(change => label(change) + change.path))
  part('Untracked files:', fresh)
  // A settled merge can be saved even when it changes nothing.
  if (!ready.length && !(state.merging && !fights.length)) {
    out.push(
      fights.length || edits.length
        ? 'no changes added to commit'
        : fresh.length
          ? 'nothing added to commit but untracked files present'
          : state.head
            ? 'nothing to commit, working tree clean'
            : 'nothing to commit',
    )
  }
  return out.join('\n').trimEnd()
}

export function short(state: State, branch: boolean, pick: Pick = all): string {
  const ready = new Map(staged(state).map(change => [change.path, change]))
  const edits = new Map(waiting(state).map(change => [change.path, change]))
  const known = [...new Set([...ready.keys(), ...edits.keys(), ...state.unmerged.keys()])].filter(pick).sort()
  const rows = known.map(path => {
    const versions = state.unmerged.get(path)
    return `${versions ? clash(versions).code : letter(ready.get(path)) + letter(edits.get(path))} ${path}`
  })
  return [...(branch ? ['## ' + heading(state)] : []), ...rows, ...untracked(state).filter(pick).map(path => '?? ' + path)].join('\n')
}

function heading(state: State): string {
  if (state.branch === null) return 'HEAD (no branch)'
  if (!state.head) return 'No commits yet on ' + state.branch
  const link = upstreamOf(state, state.branch)
  if (!link) return state.branch
  return `${state.branch}...${link.name}${bracket(state, state.head, link.name)}`
}

/** ' [ahead 1, behind 2]', or nothing when both are at the same commit. */
export function bracket(state: State, id: string, name: string): string {
  const other = state.tracking.get(name)
  if (!other) return ' [gone]'
  const [ahead, behind] = apart(state, id, other)
  const said = [ahead && `ahead ${ahead}`, behind && `behind ${behind}`].filter(Boolean).join(', ')
  return said && ` [${said}]`
}
