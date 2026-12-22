/**
 * Lines that Git refused. The practice computer already names the kind of trouble
 * and says in one sentence what to do, so this table only adds what Glim saw on
 * the line, and which moth sits there.
 */
import { nearest } from '../git/spelling'
import type { RunError, TraceEvent } from '../types'
import { rowsOf, tall, tick, type Finding, type Ways } from './say'

/** What is known about the refused line. Names are in backticks. */
interface Line {
  no: string
  /** the command itself, such as `git add` */
  command: string
  /** the whole line as it was typed */
  text: string
  bare: string
  name: string
  near: string
  /** the closest real name differs only in capitals, or only in a few letters */
  tall: boolean
  spelled: boolean
  message: string
  /** the branch you were on, and whether anything was saved by then */
  on: string
  saved: boolean
  /** an earlier line made a copy of a project, so the player stands inside it */
  copied: boolean
}

/** `more` is given only where the sentence of the practice computer would point the wrong way. */
type Told = [species: string, say: Ways, fix?: string, more?: string]

const SAVE = 'git commit -m "Paint the door"', PICK = 'git add lamp.py', SEND = 'git push origin garden'

const LETTERS = 'Put the two side by side and go letter by letter.'
const nearly = (k: Line, kind: string): Told | undefined =>
  k.tall ? ['tall-letter', `There is no ${kind} ${k.name} here. There is one called ${k.near}, and capitals count.`, undefined, LETTERS]
  : k.near ? ['nearly', `There is no ${kind} ${k.name} here. The closest name is ${k.near}.`, undefined, LETTERS] : undefined

const sending = (k: Line): string | undefined => (k.text.startsWith('git push') ? SEND : undefined)

/** `git branch -m new old`: the old name comes first. */
const turned = (k: Line): Told | undefined => {
  const [, first, second] = /\s-[mM]\s+(\S+)\s+(\S+)/.exec(k.text) ?? []
  return first === k.bare && second === k.on ? ['mirror-wing', `${tick(second)} is the old name and ${tick(first!)} the new one. Line ${k.no} has them the other way round.`, 'git branch -m shed garden', 'With two names after `-m`, the old one comes first. With one name, it is the new name of the branch you are on.'] : undefined
}

/** `git switch -c re route`: a second name is the place to start from. */
const spaced = (k: Line): Told | undefined =>
  new RegExp('^git (?:branch|switch -c|checkout -b) \\S+ ' + k.bare.replace(/\W/g, '\\$&') + '$').test(k.text)
    ? ['mumbled-order', `Line ${k.no} has two names, so I read ${k.name} as the place to start from. There is no branch called that.`, 'git switch -c red-door', 'A space ends a name. In the name of a branch, a dash can stand in its place.'] : undefined

const REASONS: Record<string, (k: Line) => Told> = {
  empty: () => ['missing-rung', 'Nothing is typed yet, so nothing ran.'],
  'unknown-command': k =>
    k.near.startsWith('`git ') ? (
      /^git/i.test(k.bare) ? ['wide-gap', `${k.name} is one word to me. The command is two words, ${k.near}.`]
      : ['mumbled-order', `Line ${k.no} starts with ${k.name}. A command for Git starts with the word \`git\`.`]
    ) : k.tall ? ['tall-letter', `I know no command ${k.name}. I know ${k.near}, in small letters.`]
    : k.spelled ? ['nearly', `${k.command === '`review`' ? 'After `review` I know no word' : 'I know no command'} ${k.name}. The closest one is ${k.near}.`, undefined, LETTERS]
    : k.near ? ['wrong-handle', `I know no command ${k.name}. The one that does this is ${k.near}.`, undefined, 'Git has its own word for each job. The line `git help` lists them.']
    : ['wrong-handle', `Line ${k.no} starts something I cannot do. ${k.name} is not a command here.`],
  'unknown-option': k => k.text.startsWith('git -')
    ? ['mumbled-order', `${k.name} starts with a dash, so I read it as an option. The command itself comes first, without a dash.`]
    : k.near ? ['nearly', [`${k.command} has no option ${k.name}. The closest one is ${k.near}.`]]
    : ['wrong-handle', [`${k.command} has no option ${k.name} here.`, `There is no option ${k.name} here.`]],
  'no-repository': k => k.bare
    ? k.copied ? ['missing-rung', `The copy is there already, and you are inside it. From in here, line ${k.no} finds no ${k.name}.`, undefined, 'One copy is enough. The lines after it work inside that copy.']
    : nearly(k, 'repository') ?? ['wrong-hook', `There is no repository called ${k.name} here to copy.`]
    : ['missing-rung', `Line ${k.no} needs a repository, and there is none in this folder.`],
  'no-file': k =>
    /,$/.test(k.bare) ? ['nearly', `I read the comma as part of the name, so I looked for a file called ${k.name}.`, 'git add lamp.py door.py']
    : k.command === '`git commit`' && !/\s-m/.test(k.text) ? ['mumbled-order', `I took ${k.name} for the name of a file. The words of a message come after \`-m\`.`, SAVE]
    : /\s/.test(k.bare) ? ['wrong-hook', `The quotes make ${k.name} one single name, and no file is called that.`, 'git add lamp.py door.py']
    : nearly(k, 'file') ?? ['wrong-hook', `Line ${k.no} names ${k.name}, and there is no such file here.`],
  untracked: k => ['hasty-packer', `Git is not keeping track of ${k.name} yet, because no line ever added it.`, PICK],
  'no-commit': k => turned(k) ?? (k.saved ? ['wrong-hook', `${k.name} points further back than this history goes.`] : ['missing-rung', [k.bare && `Nothing has been saved here yet, so ${k.name} stands for nothing.`, `Line ${k.no} needs a commit, and nothing has been saved here yet.`]]),
  'no-branch': k => turned(k) ?? spaced(k) ?? nearly(k, /\.\w+`$/.test(k.near) ? 'file' : 'branch')
    ?? (/\.\w+$/.test(k.bare) ? ['wrong-hook', `${k.name} is a file. Line ${k.no} needs the name of a branch there.`] : ['missing-rung', [k.bare && `There is no branch ${k.name}, and no line before this one makes it.`, `Line ${k.no} names a branch that is not there.`]]),
  'no-remote': k => nearly(k, 'remote')
    ?? (k.bare ? ['mumbled-order', `${k.name} stands where the name of the remote belongs, and no remote is called that.`, sending(k)] : ['missing-rung', `This repository is not linked to another one, so line ${k.no} has nowhere to go.`]),
  'missing-value': k => k.bare
    ? ['mumbled-order', `${k.name} needs something after it, and line ${k.no} ends there.`, k.bare === '-m' ? SAVE : undefined]
    : ['mumbled-order', `Line ${k.no} stops too soon. ${k.command} needs one more word to know what you mean.`],
  'no-message': k => ['mumbled-order', `A commit needs a message, and line ${k.no} gives none.`, SAVE],
  'extra-word': k => ['extra-guest', `Line ${k.no} has a word more than ${k.command} can use.`],
  quote: k => /never|one piece|one pair/.test(k.message) || k.bare
    ? ['half-quote', `The words are not all inside one pair of quotes, so I read them as separate names.`, SAVE]
    : ['half-quote', `A quote opens on line ${k.no} and never closes, so I cannot tell where the text ends.`, SAVE],
  prompt: () => ['wrong-hook', 'The `$` at the start is not part of the command. Guides print it to say: type what follows.'],
  shell: k => ['wrong-handle', `Line ${k.no} has a sign that only a full terminal understands. Here I take plain commands.`],
  'too-long': () => ['plain-moth', 'That is more than I can carry in one run. A few short lines are enough here.'],
  'chain-stopped': k => ['tangled-thread', `The command before \`&&\` stopped halfway, so the rest of line ${k.no} never ran.`],
  'remote-exists': k => ['wrong-hook', `There is a remote called ${k.name} here already, and a name is given only once.`],
  'branch-exists': k => ['wrong-hook', `There is a branch called ${k.name} already, and a name is given only once.`],
  'folder-exists': k => ['wrong-hook', `Something here has the name ${k.name || 'of that folder'} already, so the copy has no place to go.`],
  outside: k => ['wrong-handle', `Git can do what line ${k.no} asks. It is left out here, because nothing needs it.`],
  merging: k => ['tangled-thread', `A merge is still open. Until it is settled and saved, line ${k.no} has to wait.`],
  unmerged: k => ['tangled-thread', [k.bare && `${k.name} is still in conflict, so nothing can be saved yet.`, 'A file is still in conflict, so nothing can be saved yet.']],
  markers: () => ['tangled-thread', 'The rows of `<`, `=` and `>` are the marks Git put around the two versions. They are not part of the line.'],
  'not-merging': k => ['missing-rung', `No merge is waiting to be settled, so line ${k.no} has nothing to work on.`],
  'no-upstream': k => ['mumbled-order', [k.bare && `${k.name} is not linked to a branch on the remote, so ${k.command} alone does not know where to go.`, `Line ${k.no} does not say where to go, and nothing was written down before.`], sending(k)],
  diverged: () => ['tangled-thread', 'Both sides have a commit that the other one lacks, so neither can move straight forward.'],
  rejected: () => ['tangled-thread', '`origin` turned the push away. It has a commit that this side has not seen yet.'],
  unrelated: () => ['tangled-thread', 'These two histories have no commit in common, so Git has no place to start from.'],
  'not-merged': k => ['tangled-thread', `${k.name} has commits that no other branch has. Without it they would be lost, so Git kept it.`, undefined, 'Merge it first. After that its commits are safe, and the name can go.'],
  overwrite: k => ['tangled-thread', [k.bare && `Your change in ${k.name} is not saved, and line ${k.no} would write over it. So Git did not move.`, `Line ${k.no} would write over a change that is not saved. So Git did not move.`]],
  detached: k => ['wrong-perch', `You are on a single commit and on no branch, so line ${k.no} has no branch to work with.`],
  'current-branch': k => ['wrong-perch', `You are on ${k.name} right now, and Git does not remove the branch you are on.`],
  'no-setting': k => nearly(k, 'setting') ?? ['wrong-hook', `There is no setting called ${k.name} here.`],
  'bad-name': k => ['wrong-hook', `${k.name} cannot be the name of a branch. A name is one word without special signs.`, 'git switch -c red-door'],
  'nothing-staged': k => /clean/.test(k.message)
    ? ['missing-rung', `Nothing has changed since the last commit, so line ${k.no} has nothing to save.`]
    : ['hasty-packer', `Nothing is staged, so line ${k.no} has nothing to save.`, PICK],
  'no-proposal': k => ['missing-rung', `Nobody has sent a proposal here, so line ${k.no} has nothing to decide.`],
}

export function gitError(error: RunError, code: string, trace: readonly TraceEvent[]): Finding {
  const { reason = '', near = '', help } = error.detail ?? {}, no = error.line ?? 0, row = rowsOf(code)[no - 1] ?? ''
  // Git spells `-short` as five options of one letter and names the first bad one. The player typed one word.
  const name = (reason === 'unknown-option' && error.col && row.slice(error.col - 1, (error.endCol ?? 0) - 1)) || (error.detail?.name ?? '')
  const text = row.trim(), words = text.split(/\s+/), command = words[0] === 'git' ? words.slice(0, 2).join(' ') : words[0] ?? ''
  const now = trace.findLast(e => e.k === 'repo')?.repo
  const same = !!near && near.toLowerCase() === name.toLowerCase()
  const told = REASONS[reason]?.({
    no: String(no), command: tick(command), text, bare: name, name: name && tick(name), near: near && tick(near), message: error.message, on: now?.branch ?? '', saved: !!now?.commits.length,
    copied: rowsOf(code).slice(0, no - 1).some(r => /^\s*git clone\s/.test(r)),
    tall: same, spelled: !!near && nearest(name, [near]) === near,
  }) ?? ['plain-moth', `Git refused line ${no}. Its own words were: ${tall(error.message)}`]
  const [species, say, fix, more = help] = told
  return {
    species, say: [...[say].flat(), `Git refused line ${no}, and nothing after it ran.`], more, line: error.line, fix,
    ...(error.col && error.endCol && { span: [error.col, error.endCol] as [number, number] }),
  }
}
