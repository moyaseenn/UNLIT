/**
 * The commands that talk to another repository. The library only does this over
 * the internet, so here one repository in memory copies objects from another,
 * and the rules for moving branches are written out.
 */

import { repoHere, setting, SETTINGS, whole } from '../computer'
import { abbreviate } from '../history'
import { parse } from '../options'
import { Refusal } from '../refusal'
import { readConfig, Repo, type State } from '../repo'
import { ancestors, apart, remotesOf, resolve, upstreamOf } from '../revs'
import { nearest } from '../spelling'
import type { Word } from '../words'
import { LEAVE, track } from './branches'
import { join, type Stopped } from './merge'
import { matches, noBranch, type Here, type Turn } from './turn'

/** The repository a path or address names. */
function repositoryAt(turn: Turn, path: string): Repo | null {
  const dir = whole(turn.computer, path)
  const gitdir = [dir, dir + '/.git'].find(at => turn.computer.files.exists(at + '/HEAD'))
  return gitdir ? new Repo(turn.computer.files, gitdir) : null
}

interface Remote {
  name: string
  url: string
  repo: Repo
  state: State
}

/** Messages leave the ending off an address, as Git does. */
const bare = (url: string): string => url.replace(/\.git\/*$/, '')

async function remoteOf(here: Here, name: string, word?: Word): Promise<Remote> {
  const { state } = here
  const url = state.config.get(`remote.${name}.url`)
  const repo = url === undefined ? null : repositoryAt(here, url)
  if (repo) return { name, url: url!, repo, state: await repo.state() }
  const names = remotesOf(state)
  const near = nearest(name, names)
  const [first, second] = name.split('/')
  throw new Refusal(
    `fatal: '${url ?? name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`,
    url !== undefined
      ? `The address saved for ${name} leads nowhere. Type git remote -v to see it.`
      : !names.length
        ? 'This repository has no remote yet, so there is nowhere to send to or get from.'
        : second && names.includes(first!)
          ? 'The remote and the branch are two words here, with a space between them.'
          : state.branches.has(name)
            ? `${name} is a branch. The name of the remote comes first, and then the branch.`
            : near
              ? `There is no remote called ${name} here. The closest name is ${near}.`
              : `There is no remote called ${name} here. Type git remote to see the names.`,
    { reason: 'no-remote', word, name, near },
  )
}

/** The remote a command means when none is named. */
const usual = (state: State): string | undefined => {
  const names = remotesOf(state)
  return upstreamOf(state, state.branch)?.remote ?? (names.includes('origin') ? 'origin' : names[0])
}

/** What follows each word that can stand after `git remote`. Nothing, for the ones no job here needs. */
const SHAPES = new Map([
  ['add', '<name> <URL>'],
  ['remove', '<name>'],
  ['rm', '<name>'],
  ['rename', '<old> <new>'],
  ['get-url', '<name>'],
  ['set-url', '<name> <newurl>'],
  ['show', ''],
  ['update', ''],
  ['prune', ''],
  ['set-head', ''],
  ['set-branches', ''],
])

export async function remote(here: Here): Promise<void> {
  const [verb, ...others] = here.words
  const { state, repo, out } = here
  if (!verb || verb.text.startsWith('-')) {
    const args = parse({ command: 'remote', options: ['v verbose'] }, here.words)
    for (const name of remotesOf(state)) {
      const url = state.config.get(`remote.${name}.url`)!
      if (args.has('verbose')) out.push(`${name}\t${url} (fetch)`, `${name}\t${url} (push)`)
      else out.push(name)
    }
    return
  }
  const shape = SHAPES.get(verb.text)
  if (shape === '') {
    throw new Refusal(`git remote ${verb.text} is not used here`, 'Git has that command, but no job here needs it. Leave it out.', { reason: 'outside', word: verb, name: verb.text })
  }
  if (!shape) {
    const near = nearest(verb.text, SHAPES.keys())
    throw new Refusal(
      `error: unknown subcommand: \`${verb.text}'`,
      near ? `The closest word is ${near}.` : 'After git remote comes a word such as add or remove, or -v to see the addresses.',
      { reason: 'unknown-command', word: verb, name: verb.text, near },
    )
  }
  const words = parse({ command: 'remote ' + verb.text, options: [], outside: ['f fetch', 't track =', 'm master =', 'push', 'all'] }, others).rest
  if (words.length !== shape.split('> ').length) {
    throw new Refusal(`usage: git remote ${verb.text} ${shape}`, words.length ? 'This line needs exactly the parts shown there.' : 'Fill in the parts shown there.', { reason: 'missing-value', word: verb })
  }
  const [first, second] = words as [Word, Word]
  const url = state.config.get(`remote.${first.text}.url`)
  const fetches = (name: string): string => `+refs/heads/*:refs/remotes/${name}/*`
  if (verb.text === 'add') {
    if (url !== undefined) {
      throw new Refusal(`error: remote ${first.text} already exists.`, `${first.text} is linked already. Leave this line out.`, { reason: 'remote-exists', word: first, name: first.text })
    }
    await repo.set(`remote.${first.text}.url`, second.text)
    await repo.set(`remote.${first.text}.fetch`, fetches(first.text))
    return
  }
  if (url === undefined) {
    const near = nearest(first.text, remotesOf(state))
    throw new Refusal(
      `error: No such remote${/^r/.test(verb.text) ? ':' : ''} '${first.text}'`,
      near ? `The closest name is ${near}.` : 'Type git remote to see the names.',
      { reason: 'no-remote', word: first, name: first.text, near },
    )
  }
  if (verb.text === 'get-url') out.push(url)
  else if (verb.text === 'set-url') await repo.set(`remote.${first.text}.url`, second.text)
  else {
    // Removing and renaming both clear the old name from every place it stands.
    const next = verb.text === 'rename' ? second.text : undefined
    for (const [key, value] of state.config) {
      if (/^branch\..+\.remote$/.test(key) && value === first.text) {
        await repo.set(key, next)
        if (!next) await repo.set(key.replace(/remote$/, 'merge'), undefined)
      }
    }
    for (const [name, id] of state.tracking) {
      if (!name.startsWith(first.text + '/')) continue
      repo.drop('refs/remotes/' + name)
      if (next) await repo.point(`refs/remotes/${next}${name.slice(first.text.length)}`, id)
    }
    await repo.set(`remote.${first.text}.url`, undefined)
    await repo.set(`remote.${first.text}.fetch`, undefined)
    if (next) {
      await repo.set(`remote.${next}.url`, url)
      await repo.set(`remote.${next}.fetch`, fetches(next))
    }
  }
}

export async function clone(turn: Turn): Promise<void> {
  const args = parse(
    {
      command: 'clone',
      options: ['q quiet', 'b branch ='],
      outside: ['depth =', 'bare', 'mirror', 'o origin =', 'single-branch', 'recurse-submodules', 'n no-checkout', 'l local', 'c config ='],
    },
    turn.words,
  )
  const { computer } = turn
  const [from, to, extra] = args.rest
  if (!from) throw new Refusal('fatal: You must specify a repository to clone.', 'Name the repository to copy at the end of the line.', { reason: 'missing-value' })
  if (extra) throw new Refusal('fatal: Too many arguments.', 'After the repository, only a name for the new folder can follow.', { reason: 'extra-word', word: extra })
  const source = repositoryAt(turn, from.text)
  if (!source) {
    const names = computer.files.list(computer.cwd).filter(name => repositoryAt(turn, name))
    const near = nearest(from.text, names)
    throw new Refusal(
      `fatal: repository '${from.text}' does not exist`,
      near ? `There is no repository called ${from.text} here. The closest name is ${near}.` : `There is no repository called ${from.text} here. Type ls to see the names.`,
      { reason: 'no-repository', word: from, name: from.text, near },
    )
  }
  const folder = to?.text ?? bare(from.text).split('/').findLast(Boolean)!
  const dir = whole(computer, folder)
  if (computer.files.exists(dir) && (!computer.files.isFolder(dir) || computer.files.list(dir).length)) {
    throw new Refusal(`fatal: destination path '${folder}' already exists and is not an empty directory.`, `A copy called ${folder} is here already, so this line can go.`, {
      reason: 'folder-exists',
      word: to ?? from,
      name: folder,
    })
  }
  const there = await source.state()
  const main = args.get('branch')?.value ?? there.branch ?? 'main'
  if (args.has('branch') && !there.branches.has(main)) throw noBranch(`fatal: Remote branch ${main} not found in upstream origin`, args.get('branch')!.word, main, there)
  if (!args.has('quiet')) turn.out.push(`Cloning into '${folder}'...`)
  const inside = repoHere(computer) !== null
  const repo = await Repo.create(computer.files, dir, main)
  await repo.set('remote.origin.url', source.gitdir.replace(/\/\.git$/, ''))
  await repo.set('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*')
  for (const [name, id] of there.branches) {
    repo.receive(source, id, there.history)
    await repo.point('refs/remotes/origin/' + name, id)
  }
  const id = there.branches.get(main)
  await repo.set(`branch.${main}.remote`, 'origin')
  await repo.set(`branch.${main}.merge`, 'refs/heads/' + main)
  if (id) {
    await repo.point('refs/heads/' + main, id)
    await repo.restore(there.history.get(id)!.tree)
  }
  if (!args.has('quiet')) turn.out.push(...(id ? [] : ['warning: You appear to have cloned an empty repository.']), 'done.')
  if (inside) return
  // A terminal would stay outside. Opening the copy saves a step nobody is learning yet.
  computer.cwd = dir
  computer.note = `The new folder ${folder} is open now.`
  if (!computer.crew) return
  await repo.set('user.name', computer.crew.name)
  await repo.set('user.email', computer.crew.email)
  computer.note += ' A made-up name and email were saved inside it. A copy of your own starts without them.'
}

const pad = (mark: string, what: string): string => ` ${mark} ${what.padEnd(17)} `

/** Copies what is new on a remote, and says what moved. */
async function bring(here: Here, from: Remote, only?: readonly Word[]): Promise<string[]> {
  const { state, repo } = here
  const rows: [start: string, name: string, end: string][] = []
  const link = upstreamOf(state, state.branch)
  const notes: string[] = []
  const names = only?.length ? only.map(word => word.text.replace(/^refs\/heads\//, '')) : [...from.state.branches.keys()]
  names.forEach((name, i) => {
    if (from.state.branches.has(name)) return
    const near = nearest(name, from.state.branches.keys())
    throw new Refusal(
      `fatal: couldn't find remote ref ${name}`,
      near ? `${from.name} has no branch called ${name}. The closest name is ${near}.` : `${from.name} has no branch called ${name}.`,
      { reason: 'no-branch', word: only?.[i], name, near },
    )
  })
  for (const name of names) {
    const id = from.state.branches.get(name)!
    const mine = `${from.name}/${name}`
    const old = state.tracking.get(mine)
    repo.receive(from.repo, id, from.state.history)
    const chosen = only?.length ? true : link?.name === mine
    notes[chosen ? 'unshift' : 'push'](`${id}\t${chosen ? '' : 'not-for-merge'}\tbranch '${name}' of ${bare(from.url)}`)
    if (only?.length) rows.push([pad('*', 'branch'), name, 'FETCH_HEAD'])
    if (old === id) continue
    await repo.point('refs/remotes/' + mine, id)
    if (!old) rows.push([pad('*', '[new branch]'), name, mine])
    else if (ancestors(from.state, id).has(old)) rows.push([pad(' ', `${abbreviate(old)}..${abbreviate(id)}`), name, mine])
    else rows.push([pad('+', `${abbreviate(old)}...${abbreviate(id)}`), name, `${mine}  (forced update)`])
  }
  repo.fetchNotes(notes)
  const wide = Math.max(10, ...rows.map(([, name]) => name.length))
  return rows.length ? [`From ${bare(from.url)}`, ...rows.map(([start, name, end]) => `${start}${name.padEnd(wide)} -> ${end}`)] : []
}

const noRemote = (said: string): Refusal =>
  new Refusal(said, 'This repository is not linked to another one yet. Add a remote first.', { reason: 'no-remote' })

export async function fetch(here: Here): Promise<void> {
  const args = parse(
    // Nothing is ever deleted on these remotes, so --prune has nothing to clear away.
    { command: 'fetch', options: ['q quiet', 'all', 'p prune'], outside: ['t tags', 'n no-tags', 'v verbose', 'depth =', 'f force', 'dry-run', 'unshallow', 'a append', 'j jobs ='] },
    here.words,
  )
  const [word, ...branches] = args.rest
  const names = args.has('all') ? remotesOf(here.state) : [word?.text ?? usual(here.state)]
  if (!names[0]) throw noRemote('fatal: No remote repository specified.  Please, specify either a URL or a\nremote name from which new revisions should be fetched.')
  for (const name of names) {
    const lines = await bring(here, await remoteOf(here, name!, word), branches)
    if (!args.has('quiet')) here.out.push(...lines)
  }
  here.facts.push({ k: 'fetch' })
}

export async function pull(here: Here): Promise<Stopped> {
  const args = parse(
    {
      command: 'pull',
      options: ['ff', 'ff-only', 'no-ff', 'no-rebase', 'no-edit', 'q quiet', 'stat', 'no-stat', 'n'],
      outside: ['r rebase ?', 'squash', 'commit', 'no-commit', 'autostash', 'all', 'p prune', 't tags', 'f force', 'v verbose', 'e edit', 's strategy =', 'X strategy-option =', 'allow-unrelated-histories', 'depth ='],
    },
    here.words,
  )
  const { state, repo, out } = here
  if (state.unmerged.size || state.merging) {
    const [name] = state.unmerged.keys()
    throw new Refusal(
      name
        ? 'error: Pulling is not possible because you have unmerged files.\nfatal: Exiting because of an unresolved conflict.'
        : 'error: You have not concluded your merge (MERGE_HEAD exists).\nfatal: Exiting because of unfinished merge.',
      state.merging ? LEAVE : `${name} still holds both versions. Settle it and commit first.`,
      { reason: 'merging', name },
    )
  }
  const [word, ...branches] = args.rest
  const link = upstreamOf(state, state.branch)
  const name = word?.text ?? usual(state)
  const lost = `${state.branch === null ? 'You are not currently on a branch.' : 'There is no tracking information for the current branch.'}\nPlease specify which branch you want to merge with.`
  if (!name) throw noRemote(lost)
  if (branches.length > 1) throw new Refusal('fatal: Cannot fast-forward to multiple branches.', 'Name one branch to bring in.', { reason: 'extra-word', word: branches[1] })
  const from = await remoteOf(here, name, word)
  const quiet = args.has('quiet')
  const lines = await bring(here, from, branches)
  if (!quiet) out.push(...lines)
  const branch = branches[0]?.text ?? (link?.remote === name ? link.branch : undefined)
  if (!branch) {
    throw new Refusal(
      word && state.branch !== null
        ? `You asked to pull from the remote '${name}', but did not specify\na branch. Because this is not the default configured remote\nfor your current branch, you must specify a branch on the command line.`
        : lost,
      `${state.branch ?? 'This place'} is not linked to a branch on ${name} yet. Name the remote and the branch on this line.`,
      { reason: 'no-upstream', name: state.branch ?? undefined },
    )
  }
  const now: Here = { ...here, state: await repo.state() }
  const id = from.state.branches.get(branch)
  if (!id) throw new Refusal(`fatal: couldn't find remote ref ${branch}`, `${name} has no branch called ${branch}.`, { reason: 'no-branch', name: branch })
  const way = args.get('ff', 'ff-only', 'no-ff')?.name
  if (state.head && !way && !args.has('no-rebase') && apart(now.state, state.head, id).every(Boolean)) {
    throw new Refusal('fatal: Need to specify how to reconcile divergent branches.', 'Each side has a commit the other lacks. Add --no-rebase to join them with a merge commit.', { reason: 'diverged' })
  }
  return join(now, 'pull', {
    id,
    name: id,
    message: `Merge branch '${branch}' of ${bare(from.url)}`,
    ff: way === 'ff-only' ? 'only' : way === 'no-ff' ? 'no' : 'yes',
    quiet,
    noStat: args.has('no-stat', 'n'),
  })
}

export async function push(here: Here): Promise<void> {
  const args = parse(
    {
      command: 'push',
      options: ['u set-upstream', 'q quiet', 'all'],
      // Each of these can erase work on a remote, or sends something other than a branch.
      outside: ['f force', 'force-with-lease ?', 'd delete', 'mirror', 'prune', 'tags', 'follow-tags', 'n dry-run', 'v verbose', 'no-verify', 'atomic', 'porcelain', 'o push-option ='],
    },
    here.words,
  )
  const { state, repo, out } = here
  const [word, ...specs] = args.rest
  const name = word?.text ?? usual(state)
  if (!name) throw noRemote('fatal: No configured push destination.')
  const to = await remoteOf(here, name, word)
  const sends: { from: string; to: string; id: string }[] = []
  if (args.has('all')) for (const [branch, id] of state.branches) sends.push({ from: branch, to: branch, id })
  else if (!specs.length) sends.push(currentBranch(state, name))
  else for (const spec of specs) sends.push(read(here, to, spec))

  const moved: string[] = []
  const refused: string[] = []
  let why = ''
  for (const { from, to: branch, id } of sends) {
    const old = to.state.branches.get(branch)
    if (old && old !== id && !ancestors(state, id).has(old)) {
      why = state.history.has(old) ? 'non-fast-forward' : 'fetch first'
      refused.push(`${pad('!', '[rejected]')}${from} -> ${branch} (${why})`)
      continue
    }
    if (old !== id) {
      to.repo.receive(repo, id, state.history)
      await to.repo.point('refs/heads/' + branch, id)
      moved.push(`${old ? pad(' ', `${abbreviate(old)}..${abbreviate(id)}`) : pad('*', '[new branch]')}${from} -> ${branch}`)
    }
    await repo.point(`refs/remotes/${name}/${branch}`, id)
  }
  const said = [...moved, ...refused]
  if (refused.length) {
    throw new Refusal(
      [`To ${to.url}`, ...said, `error: failed to push some refs to '${to.url}'`].join('\n'),
      why === 'fetch first'
        ? `${name} has a commit that is not here yet. Bring it in first, and then push again.`
        : `${name} is ahead of the branch you sent, so sending it would throw a commit away.`,
      { reason: 'rejected', key: refused[0]!.trim().replace(/\s+/g, ' ') },
    )
  }
  const quiet = args.has('quiet')
  if (said.length && !quiet) out.push(`To ${to.url}`, ...said)
  if (args.has('set-upstream')) {
    const before = out.length
    for (const { from, to: branch } of sends) {
      const mine = from === 'HEAD' ? state.branch : from
      if (mine && state.branches.has(mine)) await track(here, mine, `${name}/${branch}`)
    }
    if (quiet) out.length = before
  }
  if (!said.length && !quiet) out.push('Everything up-to-date')
}

/** `git push` alone sends the current branch, but only along a link that was saved before. */
function currentBranch(state: State, remote: string): { from: string; to: string; id: string } {
  const { branch, head } = state
  if (branch === null) {
    throw new Refusal('fatal: You are not currently on a branch.', 'Move onto a branch first. A push sends a branch.', { reason: 'detached' })
  }
  const link = upstreamOf(state, branch)
  if (!link || link.remote !== remote) {
    throw new Refusal(`fatal: The current branch ${branch} has no upstream branch.`, `Git does not know yet where ${branch} belongs. Name the remote and the branch on this line.`, {
      reason: 'no-upstream',
      name: branch,
    })
  }
  if (link.branch !== branch) {
    throw new Refusal('fatal: The upstream branch of your current branch does not match\nthe name of your current branch.', `${branch} is linked to ${link.name}. Name the remote and the branch on this line.`, {
      reason: 'no-upstream',
      name: branch,
    })
  }
  return { from: branch, to: branch, id: head! }
}

/** `main`, `HEAD` or `main:main`: what to send, and what it is called there. */
function read(here: Here, to: Remote, spec: Word): { from: string; to: string; id: string } {
  const { state } = here
  const plain = (name: string): string => name.replace(/^refs\/heads\//, '')
  const [first, ...more] = spec.text.split(':')
  if (spec.text.startsWith('+') || !first) {
    throw new Refusal(
      `${spec.text} is not used here`,
      first ? 'The + can erase commits on the other side. Leave it out.' : 'With nothing before the colon, Git deletes that branch on the other side. Put a branch there.',
      { reason: 'outside', word: spec },
    )
  }
  const from = plain(first)
  const id = state.branches.get(from) ?? (from === 'HEAD' || more.length ? resolve(state, from, here.computer.previous) : null)
  const target = plain(more[0] ?? (from === 'HEAD' ? (state.branch ?? '') : from))
  if (id && target) return { from, to: target, id }
  if (more[0] === '') throw new Refusal(`fatal: invalid refspec '${spec.text}'`, 'Leave out the colon, or put the name of a branch after it.', { reason: 'missing-value', word: spec })
  if (id) {
    const homeless = `error: The destination you provided is not a full refname (i.e.,\nstarting with "refs/").\nerror: failed to push some refs to '${to.url}'`
    throw new Refusal(homeless, 'Move onto a branch first. A push sends a branch.', { reason: 'detached', word: spec })
  }
  const said = `error: src refspec ${first} does not match any\nerror: failed to push some refs to '${to.url}'`
  if (!state.head) throw new Refusal(said, 'There is no commit yet, so there is nothing to send. Save one first.', { reason: 'no-commit', word: spec, name: first })
  if (matches(spec, state.work.keys()).length) {
    throw new Refusal(said, `${first} is a file. A push sends the commits of a branch, so name a branch.`, { reason: 'no-branch', word: spec, name: first })
  }
  throw noBranch(said, spec, first, state)
}

export async function config(turn: Turn): Promise<void> {
  const args = parse(
    {
      command: 'config',
      options: ['local', 'global', 'get', 'l list', 'unset', 'add'],
      outside: ['system', 'f file =', 'e edit', 'get-all', 'get-regexp', 'show-origin', 'show-scope', 'replace-all', 'type =', 'worktree', 'bool', 'int'],
    },
    turn.words,
  )
  const { computer, out } = turn
  const repo = repoHere(computer)
  const state = repo && (await repo.state())
  if (args.has('local') && !repo) {
    throw new Refusal('fatal: --local can only be used inside a git repository', 'You are outside a project here. Open or copy one first.', { reason: 'no-repository' })
  }
  // The newer spelling puts the verb first: git config get user.name.
  const verb = ['get', 'set', 'list', 'unset'].find(name => name === args.rest[0]?.text)
  const words = verb ? args.rest.slice(1) : args.rest
  const person = readConfig(computer.files.read(SETTINGS + '/config') ?? '')
  const show = (key: string, value: string, named: boolean): void => {
    out.push(named ? `${key}=${value}` : value)
    turn.facts.push({ k: 'config', key, value })
  }
  if (verb === 'list' || args.has('list')) {
    if (!args.has('local')) for (const [key, value] of person) show(key, value, true)
    if (!args.has('global') && state) for (const [key, value] of state.config) show(key, value, true)
    return
  }
  const [name, value, extra] = words
  if (!name) throw new Refusal('error: no action specified', 'Name a setting after git config, such as user.name.', { reason: 'missing-value' })
  if (extra) {
    throw new Refusal('error: wrong number of arguments, should be from 1 to 2', 'Put quotes around a value that is more than one word.', { reason: 'quote', word: extra })
  }
  const key = name.text.replace(/^[^.]+|[^.]+$/g, part => part.toLowerCase())
  if (!key.includes('.')) {
    throw new Refusal(`error: key does not contain a section: ${name.text}`, 'A setting has two parts with a dot between them, such as user.name.', { reason: 'no-setting', word: name, name: name.text })
  }
  if (value || verb === 'unset' || args.has('unset')) {
    if (args.has('global')) await new Repo(computer.files, SETTINGS).set(key, value?.text)
    else if (repo) await repo.set(key, value?.text)
    else throw new Refusal('fatal: not in a git directory', 'You are outside a project here. Open or copy one first.', { reason: 'no-repository' })
    return
  }
  const found = args.has('local') ? state?.config.get(key) : args.has('global') ? person.get(key) : setting(computer, state, key)
  if (found !== undefined) return show(key, found, false)
  const near = nearest(key, [...person.keys(), ...(state?.config.keys() ?? [])])
  // Git answers a missing setting with silence, which helps nobody here.
  throw new Refusal('', near && near !== key ? `There is no setting called ${name.text} here. The closest name is ${near}.` : `There is no setting called ${name.text} here.`, {
    reason: 'no-setting',
    word: name,
    name: name.text,
    near,
    key: `no setting called ${name.text}`,
  })
}
