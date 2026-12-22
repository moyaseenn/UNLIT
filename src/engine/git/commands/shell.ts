/**
 * The few commands that are not Git: looking around, writing a line into a
 * file, and giving a verdict on a teammate's work.
 */

import { repoHere, whole } from '../computer'
import { date } from '../history'
import { treeOf } from '../patch'
import { Refusal } from '../refusal'
import type { State } from '../repo'
import { nearest } from '../spelling'
import type { Command, Word } from '../words'
import { noFile, type Turn } from './turn'

/** Splits off the letters after a dash, and refuses any the command does not know. */
function letters(command: string, words: readonly Word[], known: string): { flags: string; rest: Word[] } {
  let flags = ''
  const rest: Word[] = []
  for (const word of words) {
    if (!/^-\w/.test(word.text)) {
      rest.push(word)
      continue
    }
    const odd = [...word.text.slice(1)].find(letter => !known.includes(letter))
    if (odd) throw new Refusal(`${command}: invalid option -- '${odd}'`, 'Leave that option out.', { reason: 'unknown-option', word, name: '-' + odd })
    flags += word.text.slice(1)
  }
  return { flags, rest }
}

const folderNames = ({ computer }: Turn): string[] => computer.files.list(computer.cwd)

const lost = (turn: Turn, command: string, word: Word): Refusal =>
  noFile(`${command}: ${word.text}: No such file or directory`, word, folderNames(turn))

export function ls(turn: Turn): void {
  const { files, cwd, time } = turn.computer
  const { flags, rest } = letters('ls', turn.words, 'aAl1hF')
  const line = (path: string, name: string): string => {
    const size = String(files.bytes(path)?.length ?? 0).padStart(5)
    const [, month, day, clock] = date(time).split(' ')
    return `${files.isFolder(path) ? 'drwxr-xr-x' : '-rw-r--r--'}  you  ${size}  ${month} ${day} ${clock!.slice(0, 5)}  ${name}`
  }
  const show = (names: string[], at: string): void => {
    if (flags.includes('l')) turn.out.push(...names.map(name => line(`${at}/${name}`, name)))
    else if (names.length) turn.out.push(names.join(flags.includes('1') ? '\n' : '  '))
  }
  const inside = (at: string): string[] => files.list(at).filter(name => /[aA]/.test(flags) || !name.startsWith('.'))
  if (!rest.length) return show(inside(cwd), cwd)
  for (const word of rest) {
    const path = whole(turn.computer, word.text)
    if (!files.exists(path)) throw lost(turn, 'ls', word)
    if (files.isFolder(path)) show(inside(path), path)
    else show([word.text], cwd)
  }
}

export function cat(turn: Turn): void {
  const { rest } = letters('cat', turn.words, 'n')
  if (!rest.length) throw new Refusal('cat: no file named', 'Name a file after cat. Type ls to see the names.', { reason: 'missing-value' })
  for (const word of rest) {
    const path = whole(turn.computer, word.text)
    if (turn.computer.files.isFolder(path)) {
      throw new Refusal(`cat: ${word.text}: Is a directory`, `${word.text} is a folder. ls shows what is in it.`, { reason: 'no-file', word, name: word.text })
    }
    const text = turn.computer.files.read(path)
    if (text === null) throw lost(turn, 'cat', word)
    turn.out.push(text.replace(/\n$/, ''))
  }
}

export function cd(turn: Turn): void {
  const { computer } = turn
  const [word, extra] = turn.words
  if (extra) throw new Refusal('cd: too many arguments', 'Name one folder.', { reason: 'extra-word', word: extra })
  const to = whole(computer, word?.text ?? '~')
  if (computer.files.isFolder(to)) computer.cwd = to
  // A copy opens by itself, so the line that opens it by hand is already done.
  else if (!word || computer.cwd !== whole({ ...computer, cwd: computer.cwd.replace(/\/[^/]+$/, '') }, word.text)) {
    if (computer.files.exists(to)) throw new Refusal(`cd: ${word!.text}: Not a directory`, `${word!.text} is a file. cat shows what is in it.`, { reason: 'no-file', word, name: word!.text })
    throw lost(turn, 'cd', word!)
  }
}

export const pwd = (turn: Turn): void => void turn.out.push(turn.computer.cwd)

export function echo(turn: Turn, into: Command['into']): void {
  const text = turn.words.map(word => word.text).join(' ')
  if (!into) {
    turn.out.push(text)
    return
  }
  const { files } = turn.computer
  const path = whole(turn.computer, into.file.text)
  if (files.isFolder(path) || !files.isFolder(path.replace(/\/[^/]+$/, '') || '/')) throw lost(turn, 'echo', into.file)
  files.write(path, (into.add ? (files.read(path) ?? '') : '') + text + '\n')
}

/** The file a merge stopped on. It is still known after it was staged, because the merge message lists it. */
const fought = (state: State, message: string): string[] =>
  state.unmerged.size ? [...state.unmerged.keys()] : [...message.matchAll(/^#\t(.+)$/gm)].map(([, path]) => path!)

/** `edit guide.md "the new line"`: stands in for an editor while a conflict is settled. */
export async function edit(turn: Turn): Promise<void> {
  const repo = repoHere(turn.computer)
  const state = repo && (await repo.state())
  const files = state?.merging ? fought(state, repo!.mergeMessage) : []
  if (!repo || !state || !files.length) {
    const done = state?.head && state.history.get(state.head)!.parents.length > 1
    throw new Refusal(
      'edit: no file is in conflict',
      done ? 'The merge is saved already, so this edit comes too late. Put it before the commit.' : 'Start the merge first. Git then marks the lines where the two versions differ.',
      { reason: 'not-merging' },
    )
  }
  const [target, text, ...extra] = turn.words
  const file = !target || target.text === 'file' ? files[0]! : target.text.replace(/^\.\//, '')
  if (!files.includes(file)) {
    const said = `edit: ${file}: no conflict there`
    if (target!.quoted || !treeOf(state, state.head).has(file)) {
      throw new Refusal(said, `Write edit file, and then the new line in quotes. The file in conflict is ${files[0]}.`, { reason: 'no-file', word: target, name: file, near: files[0] })
    }
    throw new Refusal(said, `Both versions are settled in ${file}. The file in conflict is ${files[0]}.`, { reason: 'no-file', word: target, name: file, near: files[0] })
  }
  if (!text) throw new Refusal('edit: no new line given', `Write the whole new line of ${file} in quotes at the end.`, { reason: 'missing-value' })
  if (extra.length) throw new Refusal('edit: too many words', 'Put one pair of quotes around the whole new line.', { reason: 'quote', word: extra[0] })
  if (/<{7}|={7}|>{7}/.test(text.text)) {
    throw new Refusal('edit: that still has a conflict marker', 'Leave the markers out. Write only the line you want to keep.', { reason: 'markers', word: text })
  }
  repo.put(file, text.text + '\n')
  turn.out.push(`${file} now has one line:`, text.text)
}

/** `review approve`, or `review changes FILE` with the file that needs another look. */
export function review(turn: Turn): void {
  const { proposal } = turn.computer
  if (!proposal) throw new Refusal('review: no proposal is open', 'Nobody has sent a proposal here, so leave this line out.', { reason: 'no-proposal' })
  const [verdict, file, extra] = turn.words
  const how = 'After review comes approve, or changes and the name of one file.'
  if (!verdict) throw new Refusal('review: no decision given', how, { reason: 'missing-value' })
  if (extra) throw new Refusal('review: too many words', 'Name one file, the one with the line that is wrong.', { reason: 'extra-word', word: extra })
  if (verdict.text === 'approve') {
    if (file && file.text !== proposal.branch) throw new Refusal(`review: ${file.text}: not needed here`, 'An approval covers the whole proposal, so no file follows it.', { reason: 'extra-word', word: file })
    turn.facts.push({ k: 'review', verdict: 'approve' })
    turn.out.push('You approved these changes.')
    return
  }
  if (verdict.text !== 'changes') {
    const near = nearest(verdict.text, ['approve', 'changes'])
    throw new Refusal(`review: unknown decision '${verdict.text}'`, near ? `The closest word is ${near}. ${how}` : how, { reason: 'unknown-command', word: verdict, name: verdict.text, near })
  }
  if (!file) throw new Refusal('review: no file named', 'Name the file with the line that is wrong.', { reason: 'missing-value', word: verdict })
  const name = file.text.replace(/^\.\//, '')
  if (!proposal.files.includes(name)) {
    const near = nearest(name, proposal.files)
    throw new Refusal(
      `review: ${name}: not in this proposal`,
      near ? `The closest name in this proposal is ${near}.` : `This proposal changes ${proposal.files.join(', ')}. Name one of these.`,
      { reason: 'no-file', word: file, name, near },
    )
  }
  turn.facts.push({ k: 'review', verdict: name })
  turn.out.push(`You asked for changes in ${name}.`)
}
