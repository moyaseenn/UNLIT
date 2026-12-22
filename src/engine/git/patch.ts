/**
 * Differences between versions of files, written the way Git writes them.
 *
 * Everything here is pure text work. A version of a file is named by its blob
 * id, so two versions are the same exactly when their ids are.
 */

import { diffLines, structuredPatch } from 'diff'
import { textOf, type State } from './repo'

/**
 * One changed file. A missing side means the file is not there on that side.
 * With both sides missing it is a file in conflict, which no single patch can show.
 */
export interface Change {
  path: string
  before?: string
  after?: string
}

type Tree = ReadonlyMap<string, string>

const none: Tree = new Map()

export function changes(before: Tree, after: Tree): Change[] {
  const out: Change[] = []
  for (const path of [...new Set([...before.keys(), ...after.keys()])].sort()) {
    const change = { path, before: before.get(path), after: after.get(path) }
    if (change.before !== change.after) out.push(change)
  }
  return out
}

export const treeOf = (state: State, id: string | null): Tree => (id && state.history.get(id)?.tree) || none

/** What the next commit would save. */
export const staged = (state: State): Change[] =>
  changes(treeOf(state, state.head), state.index).filter(change => !state.unmerged.has(change.path))

/** Edits to files Git knows that are not staged. */
export const waiting = (state: State): Change[] =>
  [...state.index]
    .map(([path, before]) => ({ path, before, after: state.work.get(path) }))
    .filter(change => change.before !== change.after)

/** Files Git has never been told about. */
export const untracked = (state: State): string[] =>
  [...state.work.keys()].filter(path => !state.index.has(path) && !state.unmerged.has(path))

const short = (id: string | undefined): string => (id ?? '').slice(0, 7).padEnd(7, '0')
const lines = (text: string): string[] => text.split('\n').slice(0, text.endsWith('\n') ? -1 : undefined)

/** Git prints the nearest line above that looks like a heading, such as a `def`. */
function heading(text: string, start: number): string {
  const above = lines(text).slice(0, Math.max(0, start - 1))
  const found = above.reverse().find(line => /^[A-Za-z_$]/.test(line))
  return found ? ' ' + found.slice(0, 80).trimEnd() : ''
}

function hunks(change: Change) {
  const [before, after] = [change.before, change.after].map(id => (id ? textOf(id) : ''))
  return { before: before!, hunks: structuredPatch('', '', before!, after!, '', '', { context: 3 }).hunks }
}

const torn = (change: Change): boolean => !change.before && !change.after

/** 'A', 'M' and 'D' as `git status` uses them, and 'U' for a file in conflict. */
export const mark = (change: Change): string => (torn(change) ? 'U' : !change.before ? 'A' : change.after ? 'M' : 'D')

export function patch(change: Change): string {
  const { path, before, after } = change
  if (torn(change)) return `* Unmerged path ${path}`
  const out = [`diff --git a/${path} b/${path}`]
  if (!before) out.push('new file mode 100644')
  if (!after) out.push('deleted file mode 100644')
  out.push(`index ${short(before)}..${short(after)}${before && after ? ' 100644' : ''}`)
  const found = hunks(change)
  if (found.hunks.length) out.push(before ? `--- a/${path}` : '--- /dev/null', after ? `+++ b/${path}` : '+++ /dev/null')
  // A range of no lines is numbered from the line before it.
  const range = (start: number, count: number): string => `${count ? start : start - 1}${count === 1 ? '' : ',' + count}`
  for (const hunk of found.hunks) {
    out.push(
      `@@ -${range(hunk.oldStart, hunk.oldLines)} +${range(hunk.newStart, hunk.newLines)} @@${heading(found.before, hunk.oldStart)}`,
      ...hunk.lines,
    )
  }
  return out.join('\n')
}

/** The table `--stat` prints, which also closes a commit or a merge. */
export function stat(list: readonly Change[]): string {
  const rows = list.map(change => {
    const marks = torn(change) ? [] : hunks(change).hunks.flatMap(hunk => hunk.lines)
    return {
      path: change.path,
      torn: torn(change),
      plus: marks.filter(line => line.startsWith('+')).length,
      minus: marks.filter(line => line.startsWith('-')).length,
    }
  })
  const wide = Math.max(...rows.map(row => row.path.length))
  const digits = Math.max(...rows.map(row => String(row.plus + row.minus).length))
  const table = rows.map(({ path, torn, plus, minus }) =>
    ` ${path.padEnd(wide)} | ${torn ? 'Unmerged' : `${String(plus + minus).padStart(digits)} ${'+'.repeat(plus)}${'-'.repeat(minus)}`}`.trimEnd(),
  )
  return [...table, total(rows.filter(row => !row.torn))].join('\n')
}

function total(rows: { plus: number; minus: number }[]): string {
  if (!rows.length) return ' 0 files changed'
  const plus = rows.reduce((sum, row) => sum + row.plus, 0)
  const minus = rows.reduce((sum, row) => sum + row.minus, 0)
  const say = (count: number, what: string, sign: string): string => `, ${count} ${what}${count === 1 ? '' : 's'}(${sign})`
  return (
    ` ${rows.length} file${rows.length === 1 ? '' : 's'} changed` +
    (plus || !minus ? say(plus, 'insertion', '+') : '') +
    (minus || !plus ? say(minus, 'deletion', '-') : '')
  )
}

/** The closing lines of `git commit`: the sum, then each file that came or went. */
export function summary(list: readonly Change[]): string {
  return [stat(list).split('\n').pop()!, ...arrivals(list)].join('\n')
}

export const arrivals = (list: readonly Change[]): string[] =>
  list
    .filter(change => !change.before || !change.after)
    .map(change => ` ${change.before ? 'delete' : 'create'} mode 100644 ${change.path}`)

/** How many unchanged lines stand around a change. */
const AROUND = 3

/** A line that is gone from the result, and which of the two sides had it: 1, 2, or 3 for both. */
interface Gone {
  text: string
  sides: number
}

/** Adds the lines the second side lost to those the first side lost at the same place. Lines both had become one. */
function gather(first: readonly Gone[], second: readonly string[], bit: number): Gone[] {
  const best = Array.from({ length: first.length + 1 }, () => new Array<number>(second.length + 1).fill(0))
  first.forEach(({ text }, i) =>
    second.forEach((other, j) => (best[i + 1]![j + 1] = text === other ? best[i]![j]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!))),
  )
  const out: Gone[] = []
  for (let i = first.length, j = second.length; i || j; ) {
    if (i && j && first[i - 1]!.text === second[j - 1]) out.push({ text: second[--j]!, sides: first[--i]!.sides | bit })
    else if (j && (!i || best[i]![j - 1]! >= best[i - 1]![j]!)) out.push({ text: second[--j]!, sides: bit })
    else out.push(first[--i]!)
  }
  return out.reverse()
}

/**
 * The two-column patch Git shows for a file in conflict, and for a merge that
 * was settled by hand: one column of marks for each side. Which lines are worth
 * showing follows Git's own steps in combine-diff.c.
 */
export function combined(path: string, sides: readonly [string | undefined, string | undefined], result: string, id = ''): string {
  const kept = lines(result)
  const end = kept.length
  // One place for each line of the result and one after the last: which sides lack the line, and what stood before it.
  const added = new Array<number>(end + 1).fill(0)
  let lost: Gone[][] = added.map(() => [])
  const numbers = sides.map((side, n) => {
    const gone: string[][] = added.map(() => [])
    let at = 0
    for (const part of diffLines(side ? textOf(side) : '', result)) {
      const texts = lines(part.value)
      if (part.removed) gone[at]!.push(...texts)
      else {
        if (part.added) texts.forEach((_, i) => (added[at + i]! |= n + 1))
        at += texts.length
      }
    }
    lost = lost.map((list, i) => gather(list, gone[i]!, n + 1))
    // The line number on this side, in front of each place.
    const found = [1]
    lost.forEach((list, i) => found.push(found[i]! + list.filter(line => line.sides & (n + 1)).length + (i < end && !(added[i]! & (n + 1)) ? 1 : 0)))
    return found
  })

  const shown = added.map((mask, i) => mask > 0 || lost[i]!.length > 0)
  const next = (from: number, wanted: boolean): number => {
    let i = from
    while (i <= end && shown[i] !== wanted) i++
    return i
  }
  // A stretch that ends in lines which are gone has the line after them for free.
  const tail = (first: number, i: number): number => (first < i && !added[i - 1] ? i - 1 : i)

  // A stretch that simply follows one side holds no news.
  for (let i = next(0, true); i <= end; ) {
    let stop = i + 1
    for (; stop <= end; stop++) {
      if (shown[stop]) continue
      const reach = Math.min(tail(i, stop) + AROUND, end + 1)
      const more = shown.lastIndexOf(true, reach - 1)
      if (more < stop) break
      stop = more
    }
    const kinds = new Set([...added.slice(i, stop), ...lost.slice(i, stop).flatMap(list => list.map(line => line.sides))].filter(Boolean))
    if (kinds.size === 1 && !kinds.has(3)) shown.fill(false, i, stop)
    i = next(stop, true)
  }

  // Then a few lines around each stretch, which also joins those that are close.
  const context = new Set<number>()
  for (let i = next(0, true); i <= end; ) {
    for (let j = Math.max(0, i - AROUND); j < i; j++) {
      if (!shown[j]) context.add(j)
      shown[j] = true
    }
    for (;;) {
      const gap = next(i, false)
      const after = next(gap, true)
      const from = tail(i, gap)
      i = after
      if (gap > end) break
      const near = after < from + AROUND
      shown.fill(true, from, near ? after : Math.min(from + AROUND, end + 1))
      if (!near) break
    }
  }

  const marks = (mask: number, sign: string): string => (mask & 1 ? sign : ' ') + (mask & 2 ? sign : ' ')
  const out: string[] = []
  let last = 0
  for (let at = next(0, true); at <= end; ) {
    const stop = next(at, false)
    const above = kept.slice(last, at).findLast(line => /^[A-Za-z_$]/.test(line))
    const range = numbers.map(found => `-${found[at]},${found[stop]! - found[at]!}`)
    // Git leaves the last letter off this heading.
    const heading = above ? ' ' + above.slice(0, 40).trimEnd().slice(0, -1) : ''
    out.push(`@@@ ${range.join(' ')} +${at + 1},${Math.min(stop, end) - at} @@@${heading}`)
    for (; at < stop; at++) {
      if (!context.has(at)) out.push(...lost[at]!.map(line => marks(line.sides, '-') + line.text))
      if (at < end) out.push(marks(added[at]!, '+') + kept[at])
    }
    last = stop
    at = next(stop, true)
  }
  return out.length ? [`diff --cc ${path}`, `index ${sides.map(short).join(',')}..${short(id)}`, `--- a/${path}`, `+++ b/${path}`, ...out].join('\n') : ''
}
