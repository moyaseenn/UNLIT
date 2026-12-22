/** Finds the command a line means, runs it, and says what happened. */

import { repoHere, type Computer, type Fact } from '../computer'
import { Refusal } from '../refusal'
import { meant, nearest, slips } from '../spelling'
import { expand, type Command, type Word } from '../words'
import { branch, checkout, switchTo } from './branches'
import { add, commit, init, reset, restore, rm } from './files'
import { diff, log, lsFiles, revParse, show, status } from './look'
import { merge, type Stopped } from './merge'
import { clone, config, fetch, pull, push, remote } from './share'
import { cat, cd, echo, edit, ls, pwd, review } from './shell'
import type { Here, Turn } from './turn'

interface Outcome {
  /** what the terminal shows, without a refusal */
  out: string
  facts: Fact[]
  refusal?: Refusal
  /** the command worked as far as it could and left something to settle */
  stopped: boolean
}

type Answer = void | Stopped | Promise<void | Stopped>

/** These need a repository around them. */
const INSIDE: Record<string, (here: Here) => Answer> = {
  add,
  stage: add,
  branch,
  checkout,
  commit,
  diff,
  fetch,
  log,
  'ls-files': lsFiles,
  merge,
  pull,
  push,
  remote,
  reset,
  restore,
  'rev-parse': revParse,
  rm,
  show,
  status,
  switch: switchTo,
}
const ANYWHERE: Record<string, (turn: Turn) => Answer> = { init, clone, config, help, version }

const COMMANDS = [...Object.keys(INSIDE), ...Object.keys(ANYWHERE)]

/** Real Git commands with no job here, so that none of them is ever called unknown. */
const OTHERS = new Set(
  (
    'am annotate apply archive bisect blame bundle cat-file check-attr check-ignore check-mailmap check-ref-format ' +
    'checkout-index cherry cherry-pick citool clean column commit-graph commit-tree count-objects credential describe ' +
    'diagnose diff-files diff-index diff-tree difftool fast-export fast-import filter-branch for-each-ref for-each-repo ' +
    'format-patch fsck gc grep gui hash-object history instaweb interpret-trailers last-modified ls-remote ls-tree ' +
    'maintenance merge-base merge-file merge-tree mergetool mv name-rev notes pack-objects prune range-diff read-tree ' +
    'rebase reflog refs repack replace replay repo request-pull rerere rev-list revert send-email shortlog show-branch ' +
    'show-ref sparse-checkout stash submodule symbolic-ref tag update-index update-ref var verify-commit verify-tag ' +
    'whatchanged worktree write-tree'
  ).split(' '),
)

const VERSION = 'git version 2.55.0'

function version(turn: Turn): void {
  turn.out.push(VERSION)
}

function help(turn: Turn): void {
  turn.out.push(
    [
      'usage: git <command> [<args>]',
      '',
      'start a repository    clone, init',
      'choose changes        add, restore, reset, rm',
      'look around           diff, log, show, status',
      'save and combine      branch, commit, merge, switch',
      'work with others      fetch, pull, push, remote',
    ].join('\n'),
  )
}

const SHELL: Record<string, (turn: Turn, into: Command['into']) => Answer> = {
  ls,
  cat,
  cd,
  pwd,
  echo,
  edit,
  review,
  clear: () => {},
}

const refuse = (said: string, sentence: string, word: Word, near?: string): never => {
  throw new Refusal(said, sentence, { reason: 'unknown-command', word, name: word.text, near })
}

function unknownGit(word: Word): never {
  const name = word.text
  const lower = name.toLowerCase()
  if (COMMANDS.includes(lower)) refuse(`git: '${name}' is not a git command. See 'git --help'.`, 'Git commands are written in small letters.', word, lower)
  if (OTHERS.has(name)) refuse(`git ${name} is not used here`, 'Git has that command, but no job here needs it. Leave it out.', word)
  const near = meant(name, COMMANDS)
  // Git prints its own guess, but only when the two words look alike.
  const alike = near && slips(lower, near) <= Math.max(1, Math.floor(near.length / 3))
  return refuse(
    `git: '${name}' is not a git command. See 'git --help'.${alike ? `\n\nThe most similar command is\n\t${near}` : ''}`,
    near ? `The command for that is git ${near}.` : 'Type git help to see the commands.',
    word,
    near,
  )
}

function unknownShell(word: Word, more: readonly Word[]): never {
  const name = word.text
  const said = `${name}: command not found`
  const lower = name.toLowerCase()
  if (lower === 'git') refuse(said, 'Write git in small letters.', word, 'git')
  if (COMMANDS.includes(lower) || OTHERS.has(lower)) refuse(said, 'Start the line with the word git, then a space.', word, 'git ' + lower)
  const glued = lower.startsWith('git') ? lower.slice(3).replace(/^-/, '') : ''
  if (COMMANDS.includes(glued)) refuse(said, 'Put a space after the word git.', word, 'git ' + glued)
  // `gti status`: two slips in three letters are fine when a Git command follows.
  const close = nearest(name, ['git', ...Object.keys(SHELL)])
  if (close === 'git' || (more[0] && COMMANDS.includes(more[0].text) && slips(lower, 'git') <= 2)) refuse(said, 'The first word is spelled git.', word, 'git')
  if (['approve', 'changes'].includes(lower)) refuse(said, 'Start the line with the word review.', word, 'review')
  return refuse(said, close ? `The closest command is ${close}.` : 'Lines here start with git. ls and cat work too.', word, close)
}

async function find(turn: Turn, words: readonly Word[], into: Command['into']): Promise<void | Stopped> {
  const [first, ...rest] = words as [Word, ...Word[]]
  if (into && first.text !== 'echo') {
    throw new Refusal(`${first.text}: output cannot go to a file here`, 'Only echo can write into a file. Leave out the > and the name after it.', { reason: 'shell', word: into.file })
  }
  if (first.text !== 'git') {
    return Object.hasOwn(SHELL, first.text) ? SHELL[first.text]!({ ...turn, words: rest }, into) : unknownShell(first, rest)
  }
  // Settings for one command, such as --no-pager, stand before its name.
  while (rest[0] && ['--no-pager', '-P'].includes(rest[0].text)) rest.shift()
  const [name, ...args] = rest
  if (!name || ['--help', '-h'].includes(name.text)) return help(turn)
  if (['--version', '-v'].includes(name.text)) return version(turn)
  if (name.text.startsWith('-')) throw new Refusal(`unknown option: ${name.text}`, 'Write the command right after the word git, and its options after that.', { reason: 'unknown-option', word: name, name: name.text })
  if (Object.hasOwn(ANYWHERE, name.text)) return ANYWHERE[name.text]!({ ...turn, words: args })
  const run = Object.hasOwn(INSIDE, name.text) ? INSIDE[name.text]! : unknownGit(name)
  const repo = repoHere(turn.computer)
  if (!repo) {
    const { files, cwd } = turn.computer
    const copies = files.list(cwd).filter(folder => files.exists(`${cwd}/${folder}/.git/HEAD`))
    const servers = files.list(cwd).some(folder => files.exists(`${cwd}/${folder}/HEAD`))
    throw new Refusal(
      'fatal: not a git repository (or any of the parent directories): .git',
      copies.length
        ? `Go into the project folder first. It is called ${copies[0]}.`
        : servers
          ? 'There is no project here yet. Copy one first.'
          : 'Git is not watching this folder yet. Start a repository first.',
      { reason: 'no-repository' },
    )
  }
  return run({ ...turn, words: args, repo, state: await repo.state() })
}

export async function perform(computer: Computer, command: Command): Promise<Outcome> {
  const out: string[] = []
  const facts: Fact[] = []
  computer.note = undefined
  const words = expand(command.words, computer.files.list(computer.cwd))
  try {
    const stopped = (await find({ computer, words: [], out, facts }, words, command.into)) === true
    return { out: join(out), facts, stopped }
  } catch (error) {
    if (!(error instanceof Refusal)) throw error
    return { out: join(out), facts, refusal: error, stopped: false }
  }
}

/** Pieces of a reply, one under another. An empty piece adds nothing. */
const join = (out: readonly string[]): string =>
  out
    .filter(Boolean)
    .map(piece => piece + '\n')
    .join('')
