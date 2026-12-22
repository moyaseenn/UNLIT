/**
 * The practice computer: its files, its clock, and what one command did on it.
 */

import type { Files } from './files'
import type { Change } from './patch'
import { contents, Repo, readConfig, type Person, type State } from './repo'

export const HOME = '/home/you'

export interface Computer {
  files: Files
  /** the folder the player is in */
  cwd: string
  /** the clock, in seconds; every commit moves it on by a minute */
  time: number
  /** the branch before this one, or the id of a commit for a place that was no branch. `git switch -` goes there */
  previous?: string
  /** the repository standing in for the one on a server */
  server?: string
  /** a teammate's branch that is up for review */
  proposal?: { branch: string; files: readonly string[] }
  /** who a copy from the server belongs to: written into the copy when it is made */
  crew?: { name: string; email: string }
  /** something that happened by itself, said in one or two sentences */
  note?: string
}

export const copyOf = (computer: Computer): Computer => ({ ...computer, files: computer.files.copy() })

/** The author on this computer. A copy of a project can carry its own. */
export const OWNER = { name: 'Lamplighter', email: 'lamplighter@example.com' }
export const TEAMMATE = { name: 'Teammate', email: 'teammate@example.com' }

/** Git also reads its settings for a person from here, and isomorphic-git can write a file by this name. */
export const SETTINGS = HOME + '/.config/git'

/** A path the way it was typed, made whole. */
export function whole(computer: Computer, path: string): string {
  const from = path.startsWith('/') ? '' : /^~(?=\/|$)/.test(path) ? HOME : computer.cwd
  const out: string[] = []
  for (const part of (from + '/' + path.replace(/^~(?=\/|$)/, '')).split('/')) {
    if (part === '..') out.pop()
    else if (part && part !== '.') out.push(part)
  }
  return '/' + out.join('/')
}

/** The repository around the current folder. */
export function repoHere(computer: Computer): Repo | null {
  for (let at = computer.cwd; at; at = at.slice(0, at.lastIndexOf('/'))) {
    if (computer.files.exists(at + '/.git/HEAD')) return new Repo(computer.files, at + '/.git', at)
  }
  return null
}

/** A setting: this repository's own value first, then the person's. */
export const setting = (computer: Computer, state: State | null, key: string): string | undefined =>
  state?.config.get(key) ?? readConfig(computer.files.read(SETTINGS + '/config') ?? '').get(key)

/** The person who saves a commit now, with the clock moved on. */
export function signature(computer: Computer, state: State): Person {
  computer.time += 60
  return {
    name: setting(computer, state, 'user.name') ?? OWNER.name,
    email: setting(computer, state, 'user.email') ?? OWNER.email,
    time: computer.time,
  }
}

/** What a command showed or did that the final repository cannot tell. */
export type Fact =
  | { k: 'status'; short: boolean; branch: boolean }
  | { k: 'branch'; name: string }
  /** a full patch was on the screen */
  | { k: 'diff'; changes: readonly Change[] }
  /** a history of one line per commit was on the screen */
  | { k: 'log'; ids: readonly string[] }
  | { k: 'config'; key: string; value: string }
  | { k: 'review'; verdict: string }
  /** `only` when nothing but a fast-forward was allowed */
  | { k: 'merge' | 'pull'; only: boolean }
  | { k: 'fetch' }

/** Everything at one moment, for the drawing and for the checks. */
export interface Scene {
  state: State | null
  /** the files in the project folder, whether or not Git watches it */
  folder: ReadonlyMap<string, string>
  /** the branches the server has */
  server: ReadonlyMap<string, string>
  note?: string
}

export async function look(computer: Computer): Promise<Scene> {
  const { files, cwd, server, note } = computer
  const state = (await repoHere(computer)?.state()) ?? null
  return {
    state,
    // The home folder holds no project, so there is nothing in it to draw.
    folder: state?.work ?? (cwd === HOME ? new Map() : await contents(files, cwd)),
    server: server ? new Repo(files, server).branches() : new Map(),
    note,
  }
}
