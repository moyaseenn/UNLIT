/** The commands that carry work from the folder into a commit, and back out. */

import { signature } from '../computer'
import { abbreviate, date, titled } from '../history'
import { parse } from '../options'
import { changes, summary, treeOf, waiting } from '../patch'
import { Refusal } from '../refusal'
import { Repo, textOf, type State } from '../repo'
import { resolve, validName } from '../revs'
import { long } from '../status'
import type { Word } from '../words'
import { listed, matches, newFile, noBranch, noFile, tracked, unknown, type Here, type Turn } from './turn'

export async function init(turn: Turn): Promise<void> {
  const args = parse(
    { command: 'init', options: ['q quiet', 'b initial-branch ='], outside: ['bare', 'template =', 'shared ?', 'separate-git-dir ='] },
    turn.words,
  )
  const { computer } = turn
  const name = args.get('initial-branch')
  const branch = name?.value ?? 'main'
  if (!validName(branch)) {
    throw new Refusal(`fatal: invalid initial branch name: '${branch}'`, 'A branch name is one word, with no spaces and no signs such as ~ or :.', {
      reason: 'bad-name',
      word: name!.word,
      name: branch,
    })
  }
  if (args.rest.length > 1) {
    throw new Refusal('usage: git init [-b <branch-name>] [<directory>]', 'Only a folder name can follow git init. A name for the branch goes after -b.', {
      reason: 'extra-word',
      word: args.rest[1],
    })
  }
  const folder = args.rest[0]?.text.replace(/\/+$/, '') ?? '.'
  const dir = folder === '.' ? computer.cwd : `${computer.cwd}/${folder}`
  const again = computer.files.exists(dir + '/.git/HEAD')
  if (again && name) turn.out.push(`warning: re-init: ignored --initial-branch=${branch}`)
  if (!again) await Repo.create(computer.files, dir, branch)
  if (!args.has('quiet')) {
    turn.out.push(again ? `Reinitialized existing Git repository in ${dir}/.git/` : `Initialized empty Git repository in ${dir}/.git/`)
  }
}

export async function add(here: Here): Promise<void> {
  const args = parse(
    {
      command: 'add',
      options: ['A all', 'u update', 'v verbose', 'n dry-run', 'f force'],
      outside: ['p patch', 'i interactive', 'e edit', 'N intent-to-add', 'refresh', 'chmod =', 'renormalize'],
    },
    here.words,
  )
  const { state, repo } = here
  const known = tracked(state)
  const names = [...new Set([...known, ...state.work.keys()])].filter(name => !name.endsWith('/')).sort()
  if (!args.rest.length && !args.has('all', 'update')) {
    here.out.push('Nothing specified, nothing added.')
    return
  }
  for (const word of args.rest) {
    if (!matches(word, names).length && names.length) {
      throw noFile(`fatal: pathspec '${word.text}' did not match any files`, word, names, state.branches.keys())
    }
  }
  const chosen = (args.rest.length ? [...listed(args.rest, names)] : names).filter(name => !args.has('update') || known.has(name))
  const news = chosen.filter(name => state.index.get(name) !== state.work.get(name))
  if (args.has('verbose', 'dry-run')) here.out.push(...news.map(name => `${state.work.has(name) ? 'add' : 'remove'} '${name}'`))
  if (!args.has('dry-run')) await repo.stage(news)
}

/** Git takes a file out only when what is lost can be found again: in the last commit or, with --cached, in the folder. */
function protect(state: State, chosen: readonly string[], cached: boolean): void {
  const saved = treeOf(state, state.head)
  const [only, ready, edited]: string[][] = [[], [], []]
  for (const path of chosen) {
    const [index, work] = [state.index.get(path), state.work.get(path)]
    if (index === undefined || work === undefined) continue
    if (index !== saved.get(path) && index !== work) only!.push(path)
    else if (cached) continue
    else if (index !== saved.get(path)) ready!.push(path)
    else if (index !== work) edited!.push(path)
  }
  const tell = (names: string[], what: string): string[] =>
    names.length ? [`error: the following ${names.length > 1 ? 'files have' : 'file has'} ${what}:\n${names.map(name => '    ' + name).join('\n')}`] : []
  const said = [...tell(only!, 'staged content different from both the\nfile and the HEAD'), ...tell(ready!, 'changes staged in the index'), ...tell(edited!, 'local modifications')]
  const [first] = [...only!, ...ready!, ...edited!]
  if (!first) return
  const help = only!.length ? `The staged edit of ${first} is saved nowhere else, so it would be lost. Commit it first.` : 'Deleting it would lose that work. Leave the file here, or save its change first.'
  throw new Refusal(said.join('\n'), help, { reason: 'overwrite', name: first })
}

export async function rm(here: Here): Promise<void> {
  const args = parse({ command: 'rm', options: ['cached', 'f force', 'q quiet', 'r', 'n dry-run'] }, here.words)
  const { state, repo } = here
  const known = tracked(state)
  if (!args.rest.length) {
    throw new Refusal('fatal: No pathspec was given. Which files should I remove?', 'Name the file after git rm.', { reason: 'missing-value' })
  }
  for (const word of args.rest) {
    if (matches(word, known).length) continue
    const said = `fatal: pathspec '${word.text}' did not match any files`
    throw newFile(said, word, state, ', so there is nothing to take out.') ?? noFile(said, word, known, state.branches.keys())
  }
  const chosen = [...listed(args.rest, known)]
  if (!args.has('force')) protect(state, chosen, args.has('cached'))
  if (!args.has('quiet')) here.out.push(...chosen.map(name => `rm '${name}'`))
  if (args.has('dry-run')) return
  if (args.has('cached')) await repo.untrack(chosen)
  else await repo.restore(chosen.map(name => [name, undefined]))
}

const COMMITLESS = 'There is no commit yet, so there is nothing to go back to.'

export async function restore(here: Here): Promise<void> {
  const args = parse(
    {
      command: 'restore',
      options: ['S staged', 'W worktree', 's source =', 'q quiet'],
      outside: ['p patch', 'ours', 'theirs', 'm merge', 'conflict =', 'overlay'],
    },
    here.words,
  )
  const { state } = here
  if (!args.rest.length) {
    throw new Refusal('fatal: you must specify path(s) to restore', 'Name the file at the end of the line.', { reason: 'missing-value' })
  }
  const toIndex = args.has('staged')
  const given = args.get('source')
  const source = given ? resolve(state, given.value!, here.computer.previous) : toIndex ? state.head : null
  if (given && !source) throw noBranch(`fatal: could not resolve '${given.value}'`, given.word, given.value!, state)
  if (toIndex && !source) throw new Refusal("fatal: could not resolve 'HEAD'", COMMITLESS, { reason: 'no-commit' })
  await putBack(here, args.rest, source, toIndex, args.has('worktree') || !toIndex)
}

const missed = (words: readonly Word[]): string => words.map(word => `error: pathspec '${word.text}' did not match any file(s) known to git`).join('\n')

/** Copies files out of a commit, or out of the staging area when no commit is given. */
export async function putBack(here: Here, words: readonly Word[], source: string | null, toIndex: boolean, toWork: boolean): Promise<string[]> {
  const { state, repo } = here
  const from = source ? treeOf(state, source) : state.index
  const known = new Set([...tracked(state), ...from.keys()])
  const lost = words.filter(word => !matches(word, known).length)
  const [word] = lost
  if (word) {
    const said = missed(lost)
    throw newFile(said, word, state, ', so there is nothing to put back.') ?? noFile(said, word, known, state.branches.keys())
  }
  const paths = [...listed(words, known)].sort()
  const fight = source ? undefined : paths.find(path => state.unmerged.has(path))
  if (fight) {
    throw new Refusal(`error: path '${fight}' is unmerged`, `${fight} still holds both versions. Edit it to the line you want instead.`, {
      reason: 'unmerged',
      name: fight,
    })
  }
  if (toWork) {
    for (const path of paths) {
      const blob = from.get(path)
      if (blob) repo.put(path, textOf(blob))
      else here.computer.files.remove(`${repo.dir}/${path}`)
    }
  }
  if (toIndex) await repo.unstage(paths, source)
  return paths
}

export async function reset(here: Here): Promise<void> {
  const args = parse(
    { command: 'reset', options: ['soft', 'mixed', 'hard', 'q quiet'], outside: ['p patch', 'N intent-to-add', 'keep', 'merge'] },
    here.words,
  )
  const { state, repo } = here
  const mode = args.get('soft', 'mixed', 'hard')?.name ?? 'mixed'
  const names = [...new Set([...tracked(state), ...treeOf(state, state.head).keys(), ...state.work.keys()])]
  let words = args.rest
  let target = state.head
  const first = args.cut === 0 ? undefined : words[0]
  if (first) {
    const id = resolve(state, first.text, here.computer.previous)
    if (id) {
      target = id
      words = words.slice(1)
    }
  }
  for (const word of words) {
    if (matches(word, names).length) continue
    if (/^(HEAD|@)|[~^]/.test(word.text)) throw unknown(state, word, names)
    throw noFile(`fatal: ambiguous argument '${word.text}': unknown revision or path not in the working tree.`, word, names)
  }
  if (words.length) {
    if (mode !== 'mixed') {
      throw new Refusal(`fatal: Cannot do ${mode} reset with paths.`, `Leave out --${mode} to take only that file out of staging.`, {
        reason: 'unknown-option',
        word: args.get(mode)!.word,
      })
    }
    await repo.unstage([...listed(words, names)].filter(path => state.index.has(path) || state.unmerged.has(path) || treeOf(state, target).has(path)), target)
  } else {
    if (mode === 'soft' && state.merging) {
      throw new Refusal('fatal: Cannot do a soft reset in the middle of a merge.', 'Finish the merge first, or leave it with git merge --abort.', { reason: 'merging' })
    }
    const tree = treeOf(state, target)
    const all = [...new Set([...tracked(state), ...tree.keys()])]
    if (mode === 'hard') await repo.restore(all.map(path => [path, tree.get(path)]))
    else if (mode === 'mixed') await repo.unstage(all, target)
    if (target && target !== state.head) await repo.move(state, target)
    if (mode !== 'soft') repo.mergeNotes(null)
  }
  if (args.has('quiet')) return
  const now = await repo.state()
  if (mode === 'hard') {
    if (target) here.out.push('HEAD is now at ' + titled(state, target))
  } else if (mode === 'mixed') {
    const left = [...now.unmerged.keys()].map(path => ({ path, mark: 'U' })).concat(waiting(now).map(({ path, after }) => ({ path, mark: after ? 'M' : 'D' })))
    left.sort((a, b) => (a.path < b.path ? -1 : 1))
    if (left.length) here.out.push('Unstaged changes after reset:', ...left.map(({ path, mark }) => `${mark}\t${path}`))
  }
}

/** Blank lines at the ends go, and blank lines in a row become one. */
const tidy = (message: string): string =>
  message
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

export async function commit(here: Here): Promise<void> {
  const args = parse(
    {
      command: 'commit',
      options: ['m message =', 'a all', 'q quiet', 'amend', 'no-edit', 'allow-empty', 'allow-empty-message'],
      outside: ['F file =', 'p patch', 'e edit', 'v verbose', 's signoff', 'S gpg-sign ?', 'author =', 'date =', 'C reuse-message =', 'c reedit-message =', 'fixup =', 'squash =', 'n no-verify', 'dry-run', 'o only', 'i include', 'reset-author', 'z null'],
    },
    here.words,
  )
  const { state, repo, computer } = here
  const old = treeOf(state, state.head)
  const words = args.rest
  if (words.length && args.has('all')) {
    throw new Refusal(`fatal: paths '${words[0]!.text} ...' with -a does not make sense`, 'Use -a for every edited file, or name the files. Not both.', {
      reason: 'extra-word',
      word: words[0],
    })
  }
  const known = new Set([...tracked(state), ...old.keys()])
  const amend = args.has('amend')
  if (state.merging && amend) {
    throw new Refusal('fatal: You are in the middle of a merge -- cannot amend.', 'Leave out --amend. The merge gets a commit of its own.', { reason: 'merging', word: args.get('amend')!.word })
  }
  if (state.merging && words.length) {
    throw new Refusal('fatal: cannot do a partial commit during a merge.', 'Leave the file names off this line. A merge is always saved whole.', {
      reason: 'merging',
      word: words[0],
    })
  }
  const lost = words.filter(word => !matches(word, known).length)
  if (lost.length) throw stray(state, lost, known, args.has('message'))
  if (state.unmerged.size && !args.has('all')) {
    const names = [...state.unmerged.keys()].sort()
    const said = 'error: Committing is not possible because you have unmerged files.'
    throw new Refusal(
      [...names.map(name => 'U\t' + name), said, 'fatal: Exiting because of an unresolved conflict.'].join('\n'),
      `${names[0]} is still in conflict. Edit it to the line you want and stage it. Then commit.`,
      { reason: 'unmerged', name: names[0], key: said },
    )
  }

  // What the commit will hold is worked out first, so a refusal changes nothing.
  const next = new Map(words.length ? old : state.index)
  const picked = words.length ? listed(words, known) : args.has('all') ? tracked(state) : new Set<string>()
  for (const path of picked) {
    const now = state.work.get(path)
    if (now) next.set(path, now)
    else next.delete(path)
  }
  if (amend && !state.head) {
    throw new Refusal('fatal: You have nothing to amend.', 'There is no commit yet. Leave out --amend.', { reason: 'no-commit', word: args.get('amend')!.word })
  }
  const before = amend ? treeOf(state, state.history.get(state.head!)!.parents[0] ?? null) : old
  const list = changes(before, next)
  if (!list.length && !state.merging && !args.has('allow-empty') && !amend) throw nothing({ ...state, index: next }, words[0])

  const messages = args.all('message').map(given => given.value!)
  const reused = args.has('no-edit') || amend ? (state.merging ? repo.mergeMessage : amend ? state.history.get(state.head!)!.message : '') : ''
  if (!messages.length && !args.has('no-edit')) {
    throw new Refusal('Please supply the message using either -m or -F option.', state.merging
      ? 'Add -m and a short message in quotes, or --no-edit to keep the one Git wrote for this merge.'
      : 'Add -m and a short message in quotes. There is no window here for typing a longer one.', { reason: 'no-message' })
  }
  const message = tidy(messages.length ? messages.join('\n\n') : reused)
  if (!message && !args.has('allow-empty-message')) {
    const given = args.get('message')
    throw new Refusal('Aborting commit due to empty commit message.', given ? 'Write a few words inside the quotes that say what changed.' : 'Add -m and a few words in quotes that say what changed.', {
      reason: 'no-message',
      word: given?.word,
    })
  }

  // With file names, only those files are saved. Whatever else was staged stays staged.
  const aside = words.length ? changes(old, state.index).filter(change => !picked.has(change.path)) : []
  await repo.unstage(aside.map(change => change.path), state.head)
  await repo.stage(picked)
  const who = signature(computer, state)
  const last = amend ? state.history.get(state.head!)! : undefined
  const parents = last?.parents ?? [state.head, state.merging].filter(id => id !== null)
  const author = last?.author ?? who
  const id = await repo.commit(message, parents, author, who)
  for (const change of aside) {
    if (change.after) await repo.stageAs(change.path, change.after)
    else await repo.untrack([change.path])
  }
  repo.mergeNotes(null)
  if (args.has('quiet')) return
  const place = `${state.branch ?? 'detached HEAD'}${state.head ? '' : ' (root-commit)'}`
  here.out.push(`[${place} ${abbreviate(id)}] ${message.split('\n')[0]}`)
  // An amended commit still belongs to whoever wrote it first.
  if (author.name !== who.name || author.email !== who.email) here.out.push(` Author: ${author.name} <${author.email}>`)
  if (last) here.out.push(` Date: ${date(author.time)}`)
  if (parents.length < 2 && list.length) here.out.push(summary(list))
}

/** Words left over on a commit line: usually a message without quotes. */
function stray(state: State, words: readonly Word[], known: ReadonlySet<string>, hasMessage: boolean): Refusal {
  const said = missed(words)
  const word = words[0]!
  const fresh = newFile(said, word, state, '. Stage first, and then commit.')
  if (fresh) return fresh
  if (hasMessage && !/\.\w+$/.test(word.text)) {
    return new Refusal(said, 'Put quotes around the whole message, so Git reads it as one piece.', { reason: 'quote', word, name: word.text })
  }
  return noFile(said, word, known, state.branches.keys())
}

/** `state` holds what the commit would have saved. `named` when only some files were asked for. */
function nothing(state: State, named?: Word): Refusal {
  const said = long(state, undefined, true)
  const edits = waiting(state).length > 0 || state.work.size > state.index.size
  const help = named
    ? `${named.text} has not changed since the last commit, so there is nothing to save from it.`
    : edits
      ? 'Nothing is staged yet. Choose files with git add before you commit.'
      : 'There is nothing new here to save.'
  return new Refusal(said, help, { reason: 'nothing-staged', word: named, key: said.split('\n').pop() })
}
