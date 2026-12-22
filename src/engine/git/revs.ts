/** Turns a name such as `main`, `HEAD~1` or `origin/main` into a commit. */

import type { State } from './repo'

interface Upstream {
  remote: string
  branch: string
  /** 'origin/main' */
  name: string
}

/** The remote branch a local branch is linked to. */
export function upstreamOf(state: State, branch: string | null): Upstream | undefined {
  const remote = state.config.get(`branch.${branch}.remote`)
  const target = state.config.get(`branch.${branch}.merge`)?.replace('refs/heads/', '')
  return remote && target ? { remote, branch: target, name: `${remote}/${target}` } : undefined
}

export const remotesOf = (state: State): string[] =>
  [...state.config.keys()].flatMap(key => /^remote\.(.+)\.url$/.exec(key)?.[1] ?? [])

/** `previous`: what @{-1} stands for, see Computer. */
export function resolve(state: State, text: string, previous?: string): string | null {
  const parts = /^(.+?)((?:\^\d*|~\d*)*)$/.exec(text)
  if (!parts) return null
  let id = named(state, parts[1]!, previous)
  for (const [, sign, count] of parts[2]!.matchAll(/([\^~])(\d*)/g)) {
    const n = count ? Number(count) : 1
    if (sign === '^') id = n === 0 ? id : parent(state, id, n)
    else for (let i = 0; i < n && id; i++) id = parent(state, id, 1)
  }
  return id
}

const parent = (state: State, id: string | null, n: number): string | null =>
  (id && state.history.get(id)!.parents[n - 1]) || null

function named(state: State, name: string, previous?: string): string | null {
  if (name === 'HEAD' || name === '@') return state.head
  if (name === 'MERGE_HEAD') return state.merging
  if (name === 'FETCH_HEAD') return state.fetched
  if (name === '@{-1}') return previous ? named(state, previous) : null
  const link = /^(.*)@\{u(?:pstream)?\}$/.exec(name)
  if (link) return state.tracking.get(upstreamOf(state, link[1] || state.branch)?.name ?? '') ?? null
  const plain = name.replace(/^refs\//, '')
  const found =
    state.branches.get(plain.replace(/^heads\//, '')) ??
    state.tracking.get(plain.replace(/^remotes\//, '')) ??
    // The name of a remote alone stands for its main branch.
    (remotesOf(state).includes(name) ? state.tracking.get(name + '/main') : undefined)
  if (found) return found
  if (!/^[0-9a-f]{4,40}$/.test(name)) return null
  const ids = [...state.history.keys()].filter(id => id.startsWith(name))
  return ids.length === 1 ? ids[0]! : null
}

/** A commit and everything before it. */
export function ancestors(state: State, id: string | null): Set<string> {
  const seen = new Set<string>()
  for (const todo = id ? [id] : []; todo.length; ) {
    const next = todo.pop()!
    if (!seen.has(next)) {
      seen.add(next)
      todo.push(...state.history.get(next)!.parents)
    }
  }
  return seen
}

/** Where two lines of work split. */
export function splitOf(state: State, a: string, b: string): string | null {
  const second = ancestors(state, b)
  const shared = [...ancestors(state, a)].filter(id => second.has(id))
  return shared.find(id => !shared.some(other => other !== id && ancestors(state, other).has(id))) ?? null
}

/** How many commits each side has that the other lacks. */
export function apart(state: State, a: string, b: string): [ahead: number, behind: number] {
  const [ours, theirs] = [ancestors(state, a), ancestors(state, b)]
  return [[...ours].filter(id => !theirs.has(id)).length, [...theirs].filter(id => !ours.has(id)).length]
}

/** Git's own rules for branch names, the ones a player can run into. */
export const validName = (name: string): boolean =>
  !!name && !/[\s~^:?*[\\]|\.\.|@\{|^[-./]|[./]$|\/\/|\.lock$|^@$|^HEAD$/.test(name)
