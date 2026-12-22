/** What every command gets to work with, and the few things most of them need. */

import type { Computer, Fact } from '../computer'
import { Refusal } from '../refusal'
import type { Repo, State } from '../repo'
import { resolve } from '../revs'
import { nearest } from '../spelling'
import { fits, type Word } from '../words'

export interface Turn {
  computer: Computer
  /** the words after the command's name */
  words: readonly Word[]
  /** what the terminal shows */
  out: string[]
  facts: Fact[]
}

/** A command that runs inside a repository. */
export interface Here extends Turn {
  repo: Repo
  state: State
}

const plain = (text: string): string => text.replace(/^(\.\/)+/, '').replace(/^\.$/, '').replace(/\/+$/, '')

/** The names one word on the line stands for: a file, a folder, a pattern, or `.` for all. */
export function matches(word: Word, names: Iterable<string>): string[] {
  const text = plain(word.text)
  return [...names].filter(
    name => !name.endsWith('/') && (text === '' || name === text || name.startsWith(text + '/') || (/[*?]/.test(text) && fits(name, text))),
  )
}

export const listed = (words: readonly Word[], names: Iterable<string>): Set<string> => {
  const all = [...names]
  return new Set(words.flatMap(word => matches(word, all)))
}

/** Says why a file name found nothing. `said` is Git's sentence for it. */
export function noFile(said: string, word: Word, names: Iterable<string>, branches: Iterable<string> = []): Refusal {
  const name = word.text
  const bare = name.replace(/,+$/, '')
  const near = nearest(plain(name), names)
  const help =
    bare !== name
      ? 'Leave out the comma. Spaces alone keep the names on a line apart.'
      : /\s/.test(name)
        ? 'The quotes make this one long name. Type each name by itself, with a space between.'
        : [...branches].includes(name)
          ? `${name} is a branch, and this command takes the name of a file.`
          : near
            ? `There is no file called ${name} here. The closest name is ${near}.`
            : `There is no file called ${name} here. Type ls to see the names.`
  return new Refusal(said, help, { reason: 'no-file', word, name, near })
}

/** For files that are in the folder and new to Git, if the word means such files. `so` says what follows from that. */
export function newFile(said: string, word: Word, state: State, so: string): Refusal | undefined {
  if (!matches(word, state.work.keys()).length) return undefined
  const name = state.work.has(plain(word.text)) ? word.text : 'those files'
  return new Refusal(said, `Git is not keeping track of ${name} yet${so}`, { reason: 'untracked', word, name: word.text })
}

/** Every file Git keeps track of here, a file in conflict included. */
export const tracked = (state: State): Set<string> => new Set([...state.index.keys(), ...state.unmerged.keys()].sort())

/** `HEAD~9` in a short history: the name before the sign is fine, and nothing stands that far back. */
const tooFar = (state: State, name: string): boolean => /[~^]/.test(name) && resolve(state, name.replace(/[~^].*$/, '')) !== null

const FAR = 'The history does not go back that far.'

/** Says why a name is no branch and no commit. */
export function noBranch(said: string, word: Word, name: string, state: State): Refusal {
  // The current branch has a name before the first commit, but nothing to find under it.
  if (!state.head) return new Refusal(said, `There is no commit yet, so ${name} stands for nothing. Save one first.`, { reason: 'no-commit', word, name })
  if (tooFar(state, name)) return new Refusal(said, FAR, { reason: 'no-commit', word, name })
  const near = nearest(name, [...state.branches.keys(), ...state.tracking.keys()].filter(known => known !== name))
  return new Refusal(
    said,
    near
      ? `There is no branch called ${name} here. The closest name is ${near}.`
      : `There is no branch called ${name} here. Look at the spelling, or make it first.`,
    { reason: 'no-branch', word, name, near },
  )
}

/**
 * Says why a word is no commit and no file, for commands that take either.
 * `sure` when a -- on the line leaves no doubt that it means a commit.
 */
export function unknown(state: State, word: Word, files: readonly string[], sure = false): Refusal {
  const text = word.text
  const said = sure ? `fatal: bad revision '${text}'` : `fatal: ambiguous argument '${text}': unknown revision or path not in the working tree.`
  if (!state.head && /^(HEAD|@)/.test(text)) {
    return new Refusal(said, 'There is no commit yet, so HEAD stands for nothing.', { reason: 'no-commit', word, name: text })
  }
  // With dots in it, only the half that names nothing is at fault.
  const name = text.split(/\.{2,3}/).find(half => half && !resolve(state, half)) ?? text
  if (tooFar(state, name)) return new Refusal(said, FAR, { reason: 'no-commit', word, name })
  const names = [...state.branches.keys(), ...state.tracking.keys()]
  const file = name === text && !sure
  const near = nearest(name, file ? [...names, ...files] : names)
  const kind = file ? 'branch or file' : 'branch'
  return new Refusal(
    said,
    near ? `There is no ${kind} called ${name} here. The closest name is ${near}.` : `There is no ${kind} called ${name} here. Look at the spelling.`,
    { reason: 'no-branch', word, name, near },
  )
}
