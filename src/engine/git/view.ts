/** One moment of the practice computer, the way the stage draws it. */

import type { RepoView } from '../types'
import { TEAMMATE, type Scene } from './computer'
import { abbreviate } from './history'
import { staged, treeOf, waiting } from './patch'
import type { State } from './repo'

type FileState = RepoView['files'][number]['state']

function filesOf(state: State): RepoView['files'] {
  const ready = new Map(staged(state).map(change => [change.path, change]))
  const edits = new Map(waiting(state).map(change => [change.path, change]))
  const names = new Set([...state.index.keys(), ...state.unmerged.keys(), ...state.work.keys(), ...treeOf(state, state.head).keys()])
  const stateOf = (name: string): FileState => {
    if (state.unmerged.has(name)) return 'conflict'
    if (!state.work.has(name)) return 'gone'
    const [a, b] = [ready.get(name), edits.get(name)]
    if (!state.index.has(name)) return 'new'
    return a && b ? 'both' : a ? 'staged' : b ? 'changed' : 'clean'
  }
  return [...names].sort().map(name => ({ name, state: stateOf(name) }))
}

export function viewOf({ state, folder, note }: Scene): RepoView {
  const more = note === undefined ? {} : { note }
  if (!state) {
    return { branch: null, commits: [], refs: {}, files: [...folder.keys()].map(name => ({ name, state: 'new' })), ...more }
  }
  const refs = Object.fromEntries([...state.branches, ...state.tracking].map(([name, id]) => [name, abbreviate(id)]))
  // With no current branch, HEAD itself is the only mark on the commit.
  if (state.branch === null && state.head) refs.HEAD = abbreviate(state.head)
  return {
    branch: state.branch,
    commits: [...state.history.values()]
      .sort((a, b) => a.time - b.time)
      .map(commit => ({
        id: abbreviate(commit.id),
        parents: commit.parents.map(abbreviate),
        msg: commit.message.split('\n')[0]!,
        who: commit.author.email === TEAMMATE.email ? 'mate' : 'you',
      })),
    refs,
    files: filesOf(state),
    ...(state.merging ? { merging: true } : {}),
    ...more,
  }
}
