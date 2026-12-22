/** Commits as `git log` and `git show` print them, with or without the drawn lines. */

import { changes, combined, mark, patch, stat, treeOf, type Change } from './patch'
import { textOf, type Commit, type State } from './repo'
import { ancestors } from './revs'

export type Detail = 'patch' | 'stat' | 'name-only' | 'name-status'

export interface Look {
  /** 'oneline', 'short', 'medium', or a pattern such as '%h %s' */
  format: string
  fullIds?: boolean
  decorate?: boolean
  graph?: boolean
  detail?: Detail
  /** `git show` prints the patch of a merge that was settled by hand; `git log` never does */
  joins?: boolean
  pick?: (path: string) => boolean
}

export const abbreviate = (id: string): string => id.slice(0, 7)

/** '323378e Open station' */
export const titled = (state: State, id: string): string => `${abbreviate(id)} ${state.history.get(id)!.message.split('\n')[0]}`

/** Commits from some starting points, newest first. */
export function walk(state: State, tips: readonly string[], hidden: ReadonlySet<string>): Commit[] {
  const ids = new Set(tips.flatMap(tip => [...ancestors(state, tip)]))
  return [...ids]
    .filter(id => !hidden.has(id))
    .map(id => state.history.get(id)!)
    .sort((a, b) => b.time - a.time)
}

/**
 * The commits that changed some files, the way Git picks them. Where one side
 * of a merge had the final version already, the other side is left out. Each
 * commit then points at the ones before it that are still on the list.
 */
export function touching(state: State, list: readonly Commit[], tips: readonly string[], pick: (path: string) => boolean): Commit[] {
  const inside = new Map(list.map(commit => [commit.id, commit]))
  const touched = (commit: Commit, parent: string | null): boolean => changes(treeOf(state, parent), commit.tree).some(change => pick(change.path))
  /** The one parent that already had the same files, when there is one. */
  const twin = (commit: Commit): string | undefined => commit.parents.find(id => !touched(commit, id))
  const seen = new Set<string>()
  for (const todo = [...tips]; todo.length; ) {
    const commit = inside.get(todo.pop()!)
    if (!commit || seen.has(commit.id)) continue
    seen.add(commit.id)
    const same = twin(commit)
    todo.push(...(same ? [same] : commit.parents))
  }
  const listed = (commit: Commit): boolean => seen.has(commit.id) && (commit.parents.length ? !twin(commit) : touched(commit, null))
  const landing = (id: string | undefined): string[] => {
    const commit = id && inside.get(id)
    return !commit ? [] : listed(commit) ? [commit.id] : landing(twin(commit))
  }
  return list.filter(listed).map(commit => ({ ...commit, parents: [...new Set(commit.parents.flatMap(landing))] }))
}

/** The order the drawn form needs: one line of work at a time, the merged-in one first. */
export function byLine(list: readonly Commit[]): Commit[] {
  const inside = new Map(list.map(commit => [commit.id, commit]))
  const waiting = new Map(list.map(commit => [commit.id, 0]))
  const parents = (commit: Commit): string[] => commit.parents.filter(id => inside.has(id))
  for (const commit of list) for (const id of parents(commit)) waiting.set(id, waiting.get(id)! + 1)
  const stack = list.filter(commit => !waiting.get(commit.id)).reverse()
  const out: Commit[] = []
  while (stack.length) {
    const next = stack.pop()!
    out.push(next)
    for (const id of parents(next)) {
      waiting.set(id, waiting.get(id)! - 1)
      if (!waiting.get(id)) stack.push(inside.get(id)!)
    }
  }
  return out
}

/** 'Tue Sep 1 18:01:00 2026 +0000' */
export function date(seconds: number): string {
  const [day, dayOfMonth, month, year, time] = new Date(seconds * 1000).toUTCString().replace(',', '').split(' ')
  return `${day} ${month} ${Number(dayOfMonth)} ${time} ${year} +0000`
}

function labels(state: State, id: string): string[] {
  const local = [...state.branches].filter(([name, at]) => at === id && name !== state.branch).map(([name]) => name)
  const remote = [...state.tracking].filter(([, at]) => at === id).map(([name]) => name)
  const head = state.head === id ? [state.branch === null ? 'HEAD' : `HEAD -> ${state.branch}`] : []
  return [...head, ...remote.sort(), ...local.sort().reverse()]
}

function words(state: State, commit: Commit, look: Look): string[] {
  const id = look.fullIds ? commit.id : abbreviate(commit.id)
  const names = labels(state, commit.id)
  const tag = look.decorate && names.length ? ` (${names.join(', ')})` : ''
  const title = commit.message.split('\n')[0]!
  const body = commit.message.split('\n').slice(2).join('\n')
  if (look.format === 'oneline') return [`${id}${tag} ${title}`]
  if (look.format === 'short' || look.format === 'medium') {
    const { name, email, time } = commit.author
    return [
      `commit ${id}${tag}`,
      ...(commit.parents.length > 1 ? [`Merge: ${commit.parents.map(abbreviate).join(' ')}`] : []),
      `Author: ${name} <${email}>`,
      ...(look.format === 'medium' ? [`Date:   ${date(time)}`] : []),
      '',
      ...(look.format === 'medium' ? commit.message.split('\n') : [title]).map(line => ('    ' + line).trimEnd()),
    ]
  }
  const known: Record<string, string> = {
    H: commit.id,
    h: abbreviate(commit.id),
    P: commit.parents.join(' '),
    p: commit.parents.map(abbreviate).join(' '),
    an: commit.author.name,
    ae: commit.author.email,
    ad: date(commit.author.time),
    s: title,
    b: body,
    B: commit.message,
    d: names.length ? ` (${names.join(', ')})` : '',
    D: names.join(', '),
    n: '\n',
    '%': '%',
  }
  return look.format.replace(/%(a[ned]|[HhPpsbBdDn%])/g, (_, key: string) => known[key]!).split('\n')
}

/** What one commit changed, against the commit before it. */
export const changesOf = (state: State, commit: Commit): Change[] =>
  changes(treeOf(state, commit.parents[0] ?? null), commit.tree)

export function details(list: readonly Change[], how: Detail): string {
  if (!list.length) return ''
  if (how === 'patch') return list.map(patch).join('\n')
  if (how === 'stat') return stat(list)
  return list.map(change => (how === 'name-only' ? '' : mark(change) + '\t') + change.path).join('\n')
}

function under(state: State, commit: Commit, look: Look): string {
  if (!look.detail) return ''
  const pick = look.pick ?? (() => true)
  if (commit.parents.length < 2) return details(changesOf(state, commit).filter(change => pick(change.path)), look.detail)
  if (!look.joins) return ''
  // The table compares with the first side. Everything else shows a merge only where the result matches neither side.
  if (look.detail === 'stat') return details(changesOf(state, commit).filter(change => pick(change.path)), 'stat')
  const [ours, theirs] = commit.parents.map(id => treeOf(state, id))
  const settled = [...commit.tree].filter(
    ([path, id]) => pick(path) && ours!.has(path) && theirs!.has(path) && id !== ours!.get(path) && id !== theirs!.get(path),
  )
  if (look.detail !== 'patch') return settled.map(([path]) => (look.detail === 'name-only' ? '' : 'MM\t') + path).join('\n')
  return settled
    .map(([path, id]) => combined(path, [ours!.get(path), theirs!.get(path)], textOf(id), id))
    .filter(Boolean)
    .join('\n')
}

export function render(state: State, list: readonly Commit[], look: Look): string {
  const airy = look.format === 'medium' || look.format === 'short'
  const blocks = list.map((commit, i) => {
    const more = under(state, commit, look)
    return [
      ...words(state, commit, look),
      ...(more ? [...(airy || commit.parents.length > 1 ? [''] : []), ...more.split('\n')] : []),
      ...(airy && i < list.length - 1 ? [''] : []),
    ]
  })
  const drawn = look.graph ? draw(list, blocks) : blocks.flat()
  return drawn.join('\n')
}

/**
 * The drawn lines of `--graph`. Every column waits for one commit. A merge
 * opens a column for the branch it brought in, and two columns that wait for
 * the same commit join.
 */
function draw(list: readonly Commit[], blocks: readonly string[][]): string[] {
  const out: string[] = []
  let columns: string[] = []
  list.forEach((commit, n) => {
    if (!columns.includes(commit.id)) columns.push(commit.id)
    const at = columns.indexOf(commit.id)
    const [first, second] = commit.parents.filter(id => list.some(other => other.id === id))
    const opened = [...columns.slice(0, at), ...(first ? [first] : []), ...(second ? [second] : []), ...columns.slice(at + 1)]
    const wide = Math.max(columns.length, opened.length) * 2
    const rows = [columns.map((_, i) => (i === at ? '* ' : '| ')).join('').padEnd(wide)]
    if (second) rows.push(columns.map((_, i) => (i < at ? '| ' : i === at ? '|\\ ' : '\\ ')).join('').padEnd(wide))
    // Joining: the later of two equal columns slides left until it meets the first.
    for (let twin = later(opened); twin; twin = later(opened)) {
      const [left, right] = twin
      for (let k = right; k > left; k--) {
        rows.push(opened.map((_, i) => (i === k - 1 && i < right ? '|/' : i === k ? '' : i > right ? ' /' : '| ')).join('').padEnd(wide))
      }
      opened.splice(right, 1)
    }
    columns = opened
    const rest = columns.map(() => '| ').join('').padEnd(wide)
    const block = blocks[n]!
    for (let i = 0; i < Math.max(rows.length, block.length); i++) {
      out.push(((rows[i] ?? rest) + (block[i] ?? '')).trimEnd())
    }
  })
  return out
}

function later(columns: readonly string[]): [number, number] | undefined {
  const right = columns.findIndex((id, i) => columns.indexOf(id) < i)
  return right < 0 ? undefined : [columns.indexOf(columns[right]!), right]
}
