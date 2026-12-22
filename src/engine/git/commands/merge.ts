/** `git merge`, and the joining half of `git pull`. */

import { signature } from '../computer'
import { abbreviate } from '../history'
import { parse } from '../options'
import { arrivals, changes, staged, stat, treeOf, type Change } from '../patch'
import { Refusal } from '../refusal'
import { ancestors, remotesOf, resolve, splitOf, upstreamOf } from '../revs'
import { LEAVE, nowhere, travel } from './branches'
import { commit } from './files'
import { matches, noBranch, tracked, type Here } from './turn'

interface Join {
  id: string
  /** what the markers in a file call the other side */
  name: string
  message: string
  /** the message was typed, and not made up by Git */
  typed?: boolean
  ff: 'yes' | 'only' | 'no'
  quiet?: boolean
  noStat?: boolean
  squash?: boolean
  noCommit?: boolean
}

const FORWARD: Record<string, Join['ff']> = { ff: 'yes', 'no-ff': 'no', 'ff-only': 'only' }

/** Whether the command stopped with work left to do. Git then reports failure without refusing. */
export type Stopped = boolean

export async function merge(here: Here): Promise<Stopped> {
  const args = parse(
    {
      command: 'merge',
      options: ['ff', 'no-ff', 'ff-only', 'no-edit', 'm message =', 'q quiet', 'squash', 'commit', 'no-commit', 'stat', 'no-stat', 'n', 'abort', 'continue', 'quit'],
      outside: ['e edit', 'X strategy-option =', 's strategy =', 'S gpg-sign ?', 'signoff', 'allow-unrelated-histories', 'F file =', 'log ?', 'autostash', 'v verbose'],
    },
    here.words,
  )
  const { state } = here
  if (args.has('abort', 'continue', 'quit')) return resume(here, args.get('abort', 'continue', 'quit')!.name)
  if (state.unmerged.size) {
    const [name] = state.unmerged.keys()
    throw new Refusal(
      'error: Merging is not possible because you have unmerged files.\nfatal: Exiting because of an unresolved conflict.',
      `${name} is still in conflict from the last merge. ${state.merging ? LEAVE : 'Settle it and commit first.'}`,
      { reason: 'merging', name },
    )
  }
  if (state.merging) {
    throw new Refusal('fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.', LEAVE, { reason: 'merging' })
  }
  if (args.rest.length > 1) {
    throw new Refusal('usage: git merge [<options>] <branch>', 'A merge here brings in one branch. Leave one name on the line.', { reason: 'extra-word', word: args.rest[1] })
  }
  const [word] = args.rest
  const upstream = upstreamOf(state, state.branch)
  // Git has names of its own for a branch that was left out, and for the sign -.
  const name = !word ? upstream && 'refs/remotes/' + upstream.name : word.text === '-' ? '@{-1}' : word.text
  if (!name) throw new Refusal(state.branch === null ? 'fatal: No current branch.' : 'fatal: No remote for the current branch.', 'Name the branch to bring in at the end of the line.', { reason: 'missing-value' })
  const id = resolve(state, name, here.computer.previous)
  if (!id) {
    if (name === '@{-1}') throw nowhere(here, 'merge: @{-1} - not something we can merge', word!)
    const said = `merge: ${name} - not something we can merge`
    if (word && matches(word, state.work.keys()).length) {
      throw new Refusal(said, `${name} is a file. A merge takes the name of a branch.`, { reason: 'no-branch', word, name })
    }
    throw word ? noBranch(said, word, name, state) : new Refusal(said, 'That branch is not on the remote.', { reason: 'no-branch', name })
  }
  const other = name === '@{-1}' ? here.computer.previous! : name
  const kind = state.branches.has(other.replace(/^refs\/heads\//, ''))
    ? 'branch'
    : state.tracking.has(other.replace(/^refs\/remotes\//, '')) || remotesOf(state).includes(other)
      ? 'remote-tracking branch'
      : 'commit'
  const into = state.branch === 'main' || state.branch === 'master' ? '' : ` into ${state.branch ?? 'HEAD'}`
  const messages = args.all('message').map(given => given.value!)
  return join(here, 'merge', {
    id,
    name,
    message: messages.length ? messages.join('\n\n') : `Merge ${kind} '${other}'${into}`,
    typed: messages.length > 0,
    // Git goes by whichever of these comes last on the line.
    ff: FORWARD[args.get('ff', 'no-ff', 'ff-only')?.name ?? 'ff']!,
    quiet: args.has('quiet'),
    noStat: args.has('no-stat', 'n'),
    squash: args.has('squash'),
    noCommit: args.get('commit', 'no-commit')?.name === 'no-commit',
  })
}

async function resume(here: Here, how: string): Promise<Stopped> {
  const { state, repo } = here
  if (!state.merging && how !== 'quit') {
    const what = how === 'abort' ? 'merge to abort' : 'merge in progress'
    throw new Refusal(`fatal: There is no ${what} (MERGE_HEAD missing).`, 'No merge is waiting here. Leave this line out.', { reason: 'not-merging' })
  }
  if (how === 'continue') {
    // Git opens the message in an editor here, and drops the lines it had marked as notes.
    const message = repo.mergeMessage.replace(/^#.*\n?/gm, '')
    await commit({ ...here, words: ['-m', message].map(text => ({ text, at: 0, end: 0, quoted: true })) })
  } else {
    if (how === 'abort') {
      const old = treeOf(state, state.head)
      const touched = [...state.unmerged.keys(), ...staged(state).map(change => change.path)]
      await repo.restore(touched.map(path => [path, old.get(path)]))
    }
    repo.mergeNotes(null)
  }
  return false
}

/** Brings `plan.id` in. Whoever calls this has made sure that no other merge is waiting. */
export async function join(here: Here, by: 'merge' | 'pull', plan: Join): Promise<Stopped> {
  const { state, repo, computer, out } = here
  const { id } = plan
  const head = state.head
  const say = (...lines: string[]): void => {
    if (!plan.quiet) out.push(...lines)
  }
  const table = (list: readonly Change[]): void => {
    if (!plan.noStat && list.length) say(stat(list), ...arrivals(list))
  }
  if (head && ancestors(state, head).has(id)) {
    say(plan.squash ? 'Already up to date. (nothing to squash)' : 'Already up to date.')
    return false
  }
  const target = treeOf(state, id)
  const slides = !head || ancestors(state, id).has(head)
  if (slides && plan.ff !== 'no') {
    if (head) say(`Updating ${abbreviate(head)}..${abbreviate(id)}`)
    await travel(here, target, 'merge')
    say(plan.typed ? 'Fast-forward (no commit created; -m option ignored)' : 'Fast-forward')
    if (plan.squash) say('Squash commit -- not updating HEAD')
    else await repo.move(state, id)
    table(changes(treeOf(state, head), target))
    here.facts.push({ k: by, only: plan.ff === 'only' })
    return false
  }
  const split = splitOf(state, head!, id)
  // A pull compares the two tips first. A merge first looks for a commit that both share.
  if (plan.ff === 'only' && (split || by === 'pull')) {
    throw new Refusal('fatal: Not possible to fast-forward, aborting.', 'Each side has a commit the other lacks. Only a merge commit can keep both, so leave out --ff-only.', { reason: 'diverged' })
  }
  if (!split) {
    throw new Refusal('fatal: refusing to merge unrelated histories', 'These two histories share no commit, so there is nothing to join them at.', { reason: 'unrelated' })
  }

  const before = treeOf(state, head)
  const base = treeOf(state, split)
  // Only these files can change in the folder: what the other side did since the split.
  const incoming = changes(base, target).filter(change => before.get(change.path) !== change.after)
  guard(here, incoming)
  const both = incoming.filter(change => before.get(change.path) !== change.before && before.has(change.path) && change.after)
  say(...both.map(change => `Auto-merging ${change.path}`))
  const kept = [...state.work].filter(([path, blob]) => state.index.get(path) !== blob)
  const made = await repo.join(head!, id, plan.name, plan.message, signature(computer, state))
  if (made) {
    const now = await repo.reached(made)
    const news = changes(before, now)
    await repo.restore(news.map(change => [change.path, change.after]))
    here.facts.push({ k: by, only: false })
    if (plan.squash || plan.noCommit) {
      if (!plan.squash) repo.mergeNotes(id, plan.message)
      say(...(plan.squash ? ['Squash commit -- not updating HEAD'] : []), 'Automatic merge went well; stopped before committing as requested')
    } else {
      await repo.move(state, made)
      say("Merge made by the 'ort' strategy.")
      table(news)
    }
    return false
  }

  // Someone has to choose. The files only the other side changed are settled already.
  const after = await repo.state()
  await repo.restore(incoming.filter(change => !after.unmerged.has(change.path) && before.get(change.path) === change.before).map(change => [change.path, change.after]))
  repo.putAll(kept)
  const fights = [...after.unmerged.keys()].sort()
  if (!plan.squash) repo.mergeNotes(id, `${plan.message}\n\n# Conflicts:\n${fights.map(path => '#\t' + path).join('\n')}`)
  for (const path of fights) {
    const { ours, theirs } = after.unmerged.get(path)!
    const [gone, left] = ours ? [plan.name, 'HEAD'] : ['HEAD', plan.name]
    out.push(
      ours && theirs
        ? `CONFLICT (content): Merge conflict in ${path}`
        : `CONFLICT (modify/delete): ${path} deleted in ${gone} and modified in ${left}.  Version ${left} of ${path} left in tree.`,
    )
  }
  if (plan.squash) out.push('Squash commit -- not updating HEAD')
  out.push('Automatic merge failed; fix conflicts and then commit the result.')
  return true
}

/** A real merge needs a clean staging area, and no unsaved edit in a file it will write. */
function guard(here: Here, incoming: readonly Change[]): void {
  const { state } = here
  const help = (name: string): string => `${name} has a change here that is not saved yet. Commit it before you merge.`
  const failed = '\nMerge with strategy ort failed.'
  const ready = staged(state).map(change => change.path)
  if (ready.length) {
    throw new Refusal(`error: Your local changes to the following files would be overwritten by merge:\n  ${ready.join(' ')}${failed}`, help(ready[0]!), {
      reason: 'overwrite',
      name: ready[0],
    })
  }
  const known = tracked(state)
  const edits = incoming.map(change => change.path).filter(path => known.has(path) && state.work.has(path) && state.work.get(path) !== state.index.get(path))
  const fresh = incoming.map(change => change.path).filter(path => !known.has(path) && state.work.has(path))
  const [first] = [...edits, ...fresh]
  if (!first) return
  const names = (edits.length ? edits : fresh).map(path => '\t' + path).join('\n')
  throw new Refusal(
    (edits.length
      ? `error: Your local changes to the following files would be overwritten by merge:\n${names}\nPlease commit your changes or stash them before you merge.\nAborting`
      : `error: The following untracked working tree files would be overwritten by merge:\n${names}\nPlease move or remove them before you merge.\nAborting`) + failed,
    help(first),
    { reason: 'overwrite', name: first },
  )
}
