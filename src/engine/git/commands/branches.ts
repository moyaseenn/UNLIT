/** The commands that make, move, list and enter branches. */

import { abbreviate, titled } from '../history'
import { parse } from '../options'
import { changes, treeOf } from '../patch'
import { Refusal } from '../refusal'
import type { State } from '../repo'
import { ancestors, remotesOf, resolve, upstreamOf, validName } from '../revs'
import { bracket, standing } from '../status'
import type { Word } from '../words'
import { putBack } from './files'
import { matches, noBranch, tracked, type Here } from './turn'

const NAME = 'A branch name is one word, with no spaces and no signs such as ~ or :.'

function checkName(word: Word): string {
  if (validName(word.text)) return word.text
  throw new Refusal(`fatal: '${word.text}' is not a valid branch name`, NAME, { reason: 'bad-name', word, name: word.text })
}

const taken = (word: Word): Refusal =>
  new Refusal(`fatal: a branch named '${word.text}' already exists`, `${word.text} is already there. Pick another name, or move onto it without making it.`, {
    reason: 'branch-exists',
    word,
    name: word.text,
  })

const extra = (said: string, word: Word | undefined): Refusal =>
  new Refusal(said, 'There is one word too many on this line.', { reason: 'extra-word', word })

const needsName = (help: string): Refusal => new Refusal('fatal: branch name required', help, { reason: 'missing-value' })

export async function branch(here: Here): Promise<void> {
  const args = parse(
    {
      command: 'branch',
      options: ['a all', 'r remotes', 'v verbose', 'l list', 'show-current', 'm move', 'M', 'd delete', 'D', 'c copy', 'C', 'u set-upstream-to =', 'unset-upstream', 'q quiet', 'f force'],
      outside: ['merged', 'no-merged', 'contains', 'no-contains', 'sort =', 't track', 'edit-description', 'points-at =', 'format =', 'column', 'i ignore-case'],
    },
    here.words,
  )
  const { state } = here
  const words = args.rest
  if (args.has('show-current')) {
    if (state.branch === null) return
    here.out.push(state.branch)
    here.facts.push({ k: 'branch', name: state.branch })
  } else if (args.has('move', 'M', 'copy', 'C')) await rename(here, words, args.has('copy', 'C'), args.has('M', 'C', 'force'))
  else if (args.has('delete', 'D')) {
    if (!words.length) throw needsName('Name the branch to delete.')
    for (const word of words) await remove(here, word, args.has('D', 'force'), args.has('quiet'))
  } else if (args.has('set-upstream-to')) await link(here, args.get('set-upstream-to')!.word, args.get('set-upstream-to')!.value!, words[0])
  else if (args.has('unset-upstream')) {
    const name = words[0]?.text ?? state.branch
    if (!upstreamOf(state, name)) {
      throw new Refusal(`fatal: branch '${name}' has no upstream information`, 'There is no link to remove.', { reason: 'no-upstream', name: name ?? '' })
    }
    await untie(here, name!)
  } else if (!words.length || args.has('list', 'all', 'remotes', 'verbose')) {
    list(here, words, args.has('remotes'), args.has('all'), args.all('verbose').length)
  } else await create(here, words, args.has('force'))
}

async function create(here: Here, words: readonly Word[], force: boolean): Promise<void> {
  const { state, repo } = here
  const [name, start] = words
  if (words.length > 2) throw extra('usage: git branch <branch-name> [<start-point>]', words[2])
  checkName(name!)
  if (state.branches.has(name!.text) && !force) throw taken(name!)
  const id = start ? resolve(state, start.text, here.computer.previous) : state.head
  if (!id) {
    const from = start?.text ?? state.branch ?? 'HEAD'
    const said = `fatal: not a valid object name: '${from}'`
    if (start) throw noBranch(said, start, from, state)
    throw new Refusal(said, 'A new branch starts from a commit, and there is none yet.', { reason: 'no-commit' })
  }
  await repo.point('refs/heads/' + name!.text, id)
  if (start && state.tracking.has(start.text)) await track(here, name!.text, start.text)
}

async function rename(here: Here, words: readonly Word[], copy: boolean, force: boolean): Promise<void> {
  const { state, repo } = here
  if (!words.length) throw needsName('Write the new name at the end of the line.')
  if (words.length > 2) throw extra(`fatal: too many arguments for a ${copy ? 'copy' : 'rename'} operation`, words[2])
  const to = words.at(-1)!
  const from = words.length === 2 ? words[0]!.text : state.branch
  const id = state.branches.get(from ?? '')
  if (from === null) {
    throw new Refusal(`fatal: cannot ${copy ? 'copy' : 'rename'} the current branch while not on any`, 'You are on no branch here. Write the old name first, and then the new one.', { reason: 'detached' })
  }
  const unborn = from === state.branch && !state.head
  if (!id && (!unborn || copy)) throw noBranch(`fatal: no branch named '${from}'`, words[0]!, from, state)
  checkName(to)
  if (to.text !== from && state.branches.has(to.text) && !force) throw taken(to)
  if (to.text === from) return
  if (id) await repo.point('refs/heads/' + to.text, id)
  for (const key of ['remote', 'merge']) {
    const value = state.config.get(`branch.${from}.${key}`)
    if (!value) continue
    await repo.set(`branch.${to.text}.${key}`, value)
    if (!copy) await repo.set(`branch.${from}.${key}`, undefined)
  }
  if (copy) return
  repo.drop('refs/heads/' + from)
  if (from === state.branch) await repo.enter(to.text)
}

async function remove(here: Here, word: Word, force: boolean, quiet: boolean): Promise<void> {
  const { state, repo } = here
  const name = word.text
  const id = state.branches.get(name)
  if (name === state.branch) {
    throw new Refusal(`error: cannot delete branch '${name}' used by worktree at '${repo.dir}'`, `You are on ${name}. Switch to another branch before deleting it.`, {
      reason: 'current-branch',
      word,
      name,
    })
  }
  if (!id) throw noBranch(`error: branch '${name}' not found`, word, name, state)
  const link = upstreamOf(state, name)
  const there = link && state.tracking.get(link.name)
  const inHead = ancestors(state, state.head).has(id)
  // With a branch on the remote, that one decides whether the commits are safe.
  const safe = there ? ancestors(state, there).has(id) : inHead
  if (!force && !safe) {
    const warning = inHead ? `warning: not deleting branch '${name}' that is not yet merged to\n         'refs/remotes/${link!.name}', even though it is merged to HEAD\n` : ''
    const said = `error: the branch '${name}' is not fully merged`
    throw new Refusal(
      warning + said,
      warning ? `${link!.name} does not have all of its commits yet. Push ${name} first.` : `Only ${name} holds some of its commits. Merge it first, or they are lost.`,
      { reason: 'not-merged', word, name, key: said },
    )
  }
  repo.drop('refs/heads/' + name)
  await untie(here, name)
  if (!force && !inHead) here.out.push(`warning: deleting branch '${name}' that has been merged to\n         'refs/remotes/${link!.name}', but not yet merged to HEAD`)
  if (!quiet) here.out.push(`Deleted branch ${name} (was ${abbreviate(id)}).`)
}

/** Remembers which remote branch a local one belongs to. */
export async function track(here: Here, name: string, upstream: string): Promise<void> {
  const at = upstream.indexOf('/')
  await here.repo.set(`branch.${name}.remote`, upstream.slice(0, at))
  await here.repo.set(`branch.${name}.merge`, 'refs/heads/' + upstream.slice(at + 1))
  here.out.push(`branch '${name}' set up to track '${upstream}'.`)
}

async function untie({ repo }: Here, name: string): Promise<void> {
  for (const key of ['remote', 'merge']) await repo.set(`branch.${name}.${key}`, undefined)
}

async function link(here: Here, option: Word, upstream: string, which?: Word): Promise<void> {
  const { state } = here
  const name = which?.text ?? state.branch
  if (!name || !state.branches.has(name)) {
    throw which ? noBranch(`fatal: branch '${name}' does not exist`, which, which.text, state) : new Refusal(`fatal: no commit on branch '${name}' yet`, 'Save a commit first.', { reason: 'no-commit' })
  }
  if (!state.tracking.has(upstream)) {
    throw new Refusal(
      `fatal: the requested upstream branch '${upstream}' does not exist`,
      'An upstream is written as one word, the remote, a slash and the branch. It has to be on the remote already.',
      { reason: 'no-branch', word: option, name: upstream },
    )
  }
  await track(here, name, upstream)
}

function list(here: Here, words: readonly Word[], remotes: boolean, all: boolean, verbose: number): void {
  const { state } = here
  const rows: { mark: string; name: string; id: string; local?: string }[] = []
  if (!remotes || all) {
    if (state.branch === null) rows.push({ mark: '* ', name: `(HEAD detached at ${abbreviate(state.head!)})`, id: state.head! })
    for (const [name, id] of [...state.branches].sort(([a], [b]) => (a < b ? -1 : 1))) {
      rows.push({ mark: name === state.branch ? '* ' : '  ', name, id, local: name })
    }
  }
  if (remotes || all) for (const [name, id] of [...state.tracking].sort()) rows.push({ mark: '  ', name: (all ? 'remotes/' : '') + name, id })
  const shown = rows.filter(row => !words.length || words.some(word => matches(word, [row.name]).length))
  const wide = Math.max(0, ...shown.map(row => row.name.length))
  for (const { mark, name, id, local } of shown) {
    if (local && local === state.branch) here.facts.push({ k: 'branch', name: local })
    if (!verbose) here.out.push(mark + name)
    else {
      const up = local ? upstreamOf(state, local) : undefined
      const gap = up ? bracket(state, id, up.name) : ''
      const tie = up && verbose > 1 ? ` [${up.name}${gap ? ': ' + gap.slice(2, -1) : ''}]` : gap
      here.out.push(`${mark}${name.padEnd(wide)} ${titled(state, id).replace(' ', tie + ' ')}`)
    }
  }
}

export const LEAVE = 'Finish this merge with a commit first, or leave it with git merge --abort.'

/**
 * Moves the folder and the staging area from the current commit to another
 * version. Edits to files that are the same in both come along. An edit that
 * would be overwritten stops the move before anything changes.
 */
export async function travel(here: Here, target: ReadonlyMap<string, string>, going: 'checkout' | 'merge'): Promise<void> {
  const { state, repo } = here
  if (state.unmerged.size) {
    const names = [...state.unmerged.keys()].sort()
    const said = 'error: you need to resolve your current index first'
    throw new Refusal(
      [...names.map(name => `${name}: needs merge`), said].join('\n'),
      state.merging ? LEAVE : `${names[0]} still holds both versions. Edit it to the line you want, stage it, and commit.`,
      { reason: 'merging', name: names[0], key: said },
    )
  }
  const now = treeOf(state, state.head)
  const edits: string[] = []
  const fresh: string[] = []
  const moves: [string, string | undefined][] = []
  for (const { path, before, after } of changes(now, target)) {
    const [ready, here] = [state.index.get(path), state.work.get(path)]
    if (ready === after) continue
    if (ready !== before) edits.push(path)
    else if (ready === undefined && here !== undefined && here !== after) fresh.push(path)
    else if (ready !== undefined && here !== undefined && here !== ready) edits.push(path)
    moves.push([path, after])
  }
  const [first] = [...edits, ...fresh]
  if (first) {
    const until = going === 'merge' ? 'merge' : 'switch branches'
    const names = (list: string[]): string => list.map(path => '\t' + path).join('\n')
    throw new Refusal(
      edits.length
        ? `error: Your local changes to the following files would be overwritten by ${going}:\n${names(edits)}\nPlease commit your changes or stash them before you ${until}.\nAborting`
        : `error: The following untracked working tree files would be overwritten by ${going}:\n${names(fresh)}\nPlease move or remove them before you ${until}.\nAborting`,
      `The other branch has its own version of ${first}, and yours is not saved yet. Commit your edit first.`,
      { reason: 'overwrite', name: first },
    )
  }
  await repo.restore(moves)
}

/** The edits that came along, one per line. */
function luggage(state: State, id: string): string[] {
  const files = new Map([...tracked(state)].flatMap(path => (state.work.has(path) ? [[path, state.work.get(path)!] as const] : [])))
  return changes(treeOf(state, id), files).map(change => `${!change.before ? 'A' : change.after ? 'M' : 'D'}\t${change.path}`)
}

/** What Git says when it leaves a place that was no branch. Commits that nothing else leads to are named. */
function farewell(state: State, to: string): string[] {
  const { head } = state
  if (state.branch !== null || !head || head === to) return []
  const kept = new Set([to, ...state.branches.values(), ...state.tracking.values()].flatMap(id => [...ancestors(state, id)]))
  const lost = [...ancestors(state, head)].filter(id => !kept.has(id))
  if (!lost.length) return ['Previous HEAD position was ' + titled(state, head)]
  const [commits, them] = lost.length === 1 ? ['1 commit', 'it'] : [lost.length + ' commits', 'them']
  return [
    `Warning: you are leaving ${commits} behind, not connected to\nany of your branches:\n`,
    ...lost.map(id => '  ' + titled(state, id)),
    `\nIf you want to keep ${them} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${abbreviate(head)}\n`,
  ]
}

/** The two commands that move. Only `git checkout` leaves a merge behind that is not saved yet. */
type By = 'switch' | 'checkout'

function mayLeave(state: State, by: By): void {
  if (by === 'switch' && state.merging) throw new Refusal('fatal: cannot switch branch while merging', LEAVE, { reason: 'merging' })
}

/** Enters a branch that exists. */
async function enter(here: Here, name: string, by: By, quiet: boolean): Promise<void> {
  const { state, repo, computer } = here
  mayLeave(state, by)
  const id = state.branches.get(name)!
  await travel(here, treeOf(state, id), 'checkout')
  await repo.enter(name)
  repo.mergeNotes(null)
  computer.previous = state.branch ?? state.head!
  if (quiet) return
  const now = await repo.state()
  here.out.push(...luggage(now, id), ...farewell(state, id), state.branch === name ? `Already on '${name}'` : `Switched to branch '${name}'`, ...standing(now))
}

/** What to make, and what to say when the starting point is nowhere to be found. */
interface Fresh {
  word: Word
  from?: Word
  force?: boolean
  missing?: (name: string) => string
}

/** Makes a branch and enters it. `force` moves one that exists. */
async function start(here: Here, { word, from, force, missing = String }: Fresh, by: By, quiet: boolean): Promise<void> {
  const { state, repo, computer } = here
  // Git looks for the starting point first, and only then at the new name.
  const source = from?.text === '-' ? '@{-1}' : from?.text
  const id = from ? resolve(state, source!, computer.previous) : state.head
  if (from && !id) {
    // `git switch` names the place before this one in full, `git checkout` repeats the sign.
    const said = missing(by === 'switch' ? source! : from.text)
    if (!state.head) throw new Refusal(said, `There is no commit yet, so there is nothing to start from. Leave out ${from.text}.`, { reason: 'no-commit', word: from, name: from.text })
    throw from.text === '-' ? nowhere(here, said, from) : noBranch(said, from, from.text, state)
  }
  const name = checkName(word)
  if (state.branches.has(name) && !force) throw taken(word)
  mayLeave(state, by)
  // With no starting point the files stay as they are, so Git does not look at them.
  if (id && from) {
    await travel(here, treeOf(state, id), 'checkout')
    if (!quiet) here.out.push(...luggage(await repo.state(), id), ...farewell(state, id))
  }
  if (id) await repo.point('refs/heads/' + name, id)
  await repo.enter(name)
  repo.mergeNotes(null)
  // A first branch with no commit was never really there to go back to.
  if (state.head) computer.previous = state.branch ?? state.head
  if (from && state.tracking.has(from.text)) await track(here, name, from.text)
  if (quiet) return
  here.out.push(
    name === state.branch && state.head ? `Reset branch '${name}'` : state.branches.has(name) ? `Switched to and reset branch '${name}'` : `Switched to a new branch '${name}'`,
  )
}

/** Stands on a commit without a branch. With no name that is the current one, and `git switch` then looks at no files. */
async function detach(here: Here, name: string | null, by: By, quiet: boolean): Promise<void> {
  const { state, repo, computer } = here
  const id = name ?? state.head
  if (!id) throw unborn()
  mayLeave(state, by)
  const moves = name !== null || by === 'checkout'
  if (moves) await travel(here, treeOf(state, id), 'checkout')
  computer.previous = state.branch ?? state.head!
  await repo.point('HEAD', id)
  repo.mergeNotes(null)
  if (!quiet) here.out.push(...(moves ? luggage(await repo.state(), id) : []), ...farewell(state, id), 'HEAD is now at ' + titled(state, id))
}

/** A name that only the remote has: Git makes the local branch for it. */
const onRemote = (state: State, name: string): string | undefined => {
  const found = [...state.tracking.keys()].filter(full => full.slice(full.indexOf('/') + 1) === name)
  return found.length === 1 ? found[0] : undefined
}

const unborn = (): Refusal =>
  new Refusal('fatal: You are on a branch yet to be born', 'There is no commit here yet. Save one first.', { reason: 'no-commit' })

/** For the sign - that means the place before this one, when there is none. */
export const nowhere = ({ computer }: Here, said: string, word: Word): Refusal =>
  new Refusal(
    said,
    computer.previous ? 'The branch before this one is gone. Name the one you want.' : 'You have not been on another branch yet, so there is none to go back to.',
    { reason: 'no-branch', word },
  )

/** The place before this one: a branch, or the id of a commit for a place that was no branch. */
const back = ({ state, computer }: Here): string | undefined => (resolve(state, '@{-1}', computer.previous) ? computer.previous : undefined)

export async function switchTo(here: Here): Promise<void> {
  const args = parse(
    {
      command: 'switch',
      options: ['c create =', 'C force-create =', 'd detach', 'q quiet', 'guess', 'no-guess', 'no-track'],
      outside: ['f force', 'discard-changes', 'm merge', 't track', 'orphan =', 'conflict ='],
    },
    here.words,
  )
  const { state } = here
  const quiet = args.has('quiet')
  const [word, other] = args.rest
  if (other) throw extra('fatal: only one reference expected', other)
  const make = args.get('create', 'force-create')
  if (make) {
    return start(here, { word: { ...make.word, text: make.value! }, from: word, force: make.name === 'force-create', missing: name => `fatal: invalid reference: ${name}` }, 'switch', quiet)
  }
  if (!word) {
    if (args.has('detach')) return detach(here, null, 'switch', quiet)
    throw new Refusal('fatal: missing branch or commit argument', 'Name the branch to move to.', { reason: 'missing-value' })
  }
  const name = word.text === '-' || word.text === '@{-1}' ? back(here) : word.text
  if (!name) throw nowhere(here, 'fatal: invalid reference: @{-1}', word)
  if (state.branches.has(name) && !args.has('detach')) return enter(here, name, 'switch', quiet)
  const id = resolve(state, name)
  if (args.has('detach') && id) return detach(here, id, 'switch', quiet)
  const remote = onRemote(state, name)
  if (remote && !args.has('no-guess')) return start(here, { word, from: { ...word, text: remote } }, 'switch', quiet)
  throw id ? notLocal(state, word, name) : missingBranch(state, `fatal: invalid reference: ${name}`, word)
}

/** A name for a commit that is no branch of this copy. */
function notLocal(state: State, word: Word, name: string): Refusal {
  const refuse = (got: string, help: string): Refusal => new Refusal(`fatal: a branch is expected, got ${got}`, help, { reason: 'no-branch', word, name })
  if (name === 'HEAD' || name === '@') return refuse(`'${state.branch === null ? 'HEAD' : 'refs/heads/' + state.branch}'`, 'HEAD stands for the place you are at already. Name another branch.')
  const remote = remotesOf(state).includes(name) ? name + '/main' : name
  if (state.tracking.has(remote)) {
    return refuse(`remote branch '${remote}'`, `Leave out ${remote.slice(0, remote.indexOf('/') + 1)} and Git moves you onto a branch of your own.`)
  }
  return refuse(`commit '${name}'`, 'This command moves between branches. Name a branch.')
}

/** A name that no branch has. Says so in the way that fits what the name looks like. */
function missingBranch(state: State, said: string, word: Word): Refusal {
  const name = word.text
  if (matches(word, state.work.keys()).length) {
    return new Refusal(said, `${name} is a file. This command takes the name of a branch.`, { reason: 'no-branch', word, name })
  }
  if (!state.head) return new Refusal(said, 'There is no commit yet, so there is no branch to move to.', { reason: 'no-commit', word, name })
  return noBranch(said, word, name, state)
}

export async function checkout(here: Here): Promise<void> {
  const args = parse(
    {
      command: 'checkout',
      options: ['b =', 'B =', 'q quiet', 'd detach', 'guess', 'no-guess', 'no-track'],
      outside: ['f force', 'm merge', 't track', 'orphan =', 'ours', 'theirs', 'p patch', 'conflict ='],
    },
    here.words,
  )
  const { state, repo } = here
  const quiet = args.has('quiet')
  const words = args.rest
  const [first, second] = words
  const make = args.get('b', 'B')
  if (make) {
    if (second) throw extra('fatal: only one reference expected', second)
    const missing = (name: string): string => `fatal: '${name}' is not a commit and a branch '${make.value}' cannot be created from it`
    return start(here, { word: { ...make.word, text: make.value! }, from: first, force: make.name === 'B', missing }, 'checkout', quiet)
  }
  if (args.cut > 1) throw extra(`fatal: only one reference expected, ${args.cut} given.`, second)
  const alone = words.length === 1 && args.cut !== 0
  const name = first?.text === '-' ? back(here) : first?.text === '@' ? 'HEAD' : first?.text
  const id = name && args.cut !== 0 ? resolve(state, name) : null
  if (!first && args.has('detach')) return detach(here, null, 'checkout', quiet)
  if (!first || (alone && id && name === 'HEAD' && !args.has('detach'))) {
    // Going nowhere still says which edits are open.
    if (!state.head) throw unborn()
    await travel(here, treeOf(state, state.head), 'checkout')
    repo.mergeNotes(null)
    if (!quiet) here.out.push(...luggage(state, state.head), ...standing(state))
    return
  }
  if (alone && id) return state.branches.has(name!) && !args.has('detach') ? enter(here, name!, 'checkout', quiet) : detach(here, id, 'checkout', quiet)
  const remote = alone && name ? onRemote(state, name) : undefined
  if (remote && !args.has('no-guess')) return start(here, { word: first, from: { ...first, text: remote } }, 'checkout', quiet)
  if (args.cut > 0 && !id) throw missingBranch(state, `fatal: invalid reference: ${first.text}`, first)

  // What is left names files: from the staging area, or from a commit when one comes first.
  if (alone && !matches(first, [...tracked(state), ...state.work.keys()]).length) {
    const said = `error: pathspec '${first.text}' did not match any file(s) known to git`
    throw name ? missingBranch(state, said, first) : nowhere(here, said, first)
  }
  const from = id ? treeOf(state, id) : state.index
  const done = await putBack(here, id ? words.slice(1) : words, id, id !== null, true)
  if (args.cut >= 0 || quiet) return
  const count = done.filter(path => state.work.get(path) !== from.get(path)).length
  here.out.push(`Updated ${count} path${count === 1 ? '' : 's'} from ${id ? abbreviate(state.history.get(id)!.trees[0]!) : 'the index'}`)
}
