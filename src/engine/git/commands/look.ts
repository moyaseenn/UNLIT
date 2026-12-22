/** The commands that only show things: status, diff, log, show, ls-files, rev-parse. */

import { byLine, changesOf, details, render, touching, walk, type Detail, type Look } from '../history'
import { parse, type Args } from '../options'
import { changes, combined, staged, treeOf, waiting, type Change } from '../patch'
import { Refusal } from '../refusal'
import { textOf, type Commit, type State } from '../repo'
import { ancestors, resolve, splitOf } from '../revs'
import { nearest } from '../spelling'
import { long, short } from '../status'
import type { Word } from '../words'
import { listed, noBranch, noFile, unknown, type Here } from './turn'

export function status(here: Here): void {
  const args = parse(
    {
      command: 'status',
      options: ['s short', 'b branch', 'porcelain ?', 'long'],
      outside: ['u untracked-files ?', 'v verbose', 'z', 'ignored ?', 'show-stash'],
    },
    here.words,
  )
  const state = here.state
  const compact = args.has('short', 'porcelain') && !args.has('long')
  const names = [...state.index.keys(), ...state.unmerged.keys(), ...state.work.keys()]
  const only = listed(args.rest, names)
  const pick = args.rest.length ? (path: string) => only.has(path) : undefined
  here.out.push(compact ? short(state, args.has('branch'), pick) : long(state, pick))
  // A list cut down to some files is not a look at the whole folder.
  if (!args.rest.length) here.facts.push({ k: 'status', short: compact, branch: !compact || args.has('branch') })
}

/** One word that names history: a commit, or two of them with dots between. */
interface Revision {
  word: Word
  id: string
  /** a..b or a...b: `id` is b, and this is a */
  from?: string
  dots?: 2 | 3
  /** ^main: leave out what main has */
  not?: boolean
}

function revision(state: State, word: Word, previous?: string): Revision | null {
  const pair = /^(.*?)(\.{2,3})(.*)$/.exec(word.text)
  if (!pair) {
    const not = word.text.startsWith('^')
    const id = resolve(state, not ? word.text.slice(1) : word.text, previous)
    return id ? { word, id, not } : null
  }
  const [from, id] = [resolve(state, pair[1] || 'HEAD'), resolve(state, pair[3] || 'HEAD')]
  return from && id ? { word, id, from, dots: pair[2]!.length as 2 | 3 } : null
}

/** Sorts the words after the options into commits and files, the way Git guesses. */
function sort(here: Here, args: Args): { revisions: Revision[]; paths: Word[] } {
  const { state } = here
  const files = [...new Set([...state.index.keys(), ...state.unmerged.keys(), ...state.work.keys()])]
  const revisions: Revision[] = []
  const paths: Word[] = []
  args.rest.forEach((word, i) => {
    if (args.cut >= 0 && i >= args.cut) return paths.push(word)
    const found = paths.length ? null : revision(state, word, here.computer.previous)
    if (found) return revisions.push(found)
    if (listed([word], files).size) return paths.push(word)
    throw paths.length ? noFile(`fatal: ${word.text}: no such path in the working tree.`, word, files) : unknown(state, word, files, args.cut >= 0)
  })
  return { revisions, paths }
}

const DETAIL = ['p patch', 'u', 'stat', 'name-only', 'name-status']
const PLAIN = ['no-color', 'color ?']

function detail(args: Args): Detail | undefined {
  const last = args.get('patch', 'u', 'stat', 'name-only', 'name-status')?.name
  return last === 'u' ? 'patch' : (last as Detail | undefined)
}

export function diff(here: Here): void {
  const args = parse(
    {
      command: 'diff',
      old: 'diff',
      options: ['staged', 'cached', ...DETAIL, ...PLAIN],
      outside: ['z', 'w ignore-all-space', 'b ignore-space-change', 'U unified =', 'word-diff ?', 'shortstat', 'numstat', 'summary', 'exit-code', 'quiet', 'R', 'merge-base'],
    },
    here.words,
  )
  const { state } = here
  const { revisions, paths } = sort(here, args)
  const how = detail(args) ?? 'patch'
  const [one, two] = revisions
  const ready = args.has('staged', 'cached')
  tooMany(revisions, ready)
  let list: Change[]
  /** files in conflict that get a patch with two columns */
  let fights: string[] = []
  if (ready) list = [...(one ? changes(treeOf(state, one.id), state.index) : staged(state)), ...conflicts(state)]
  else if (!one) {
    list = waiting(state)
    if (how === 'patch') fights = [...state.unmerged.keys()].sort()
    // Shorter forms name the conflict, and then compare with this side's version.
    else list.push(...conflicts(state), ...[...state.unmerged].map(([path, { ours }]) => ({ path, before: ours, after: state.work.get(path) })))
  } else if (one.from) {
    const start = one.dots === 3 ? splitOf(state, one.from, one.id) : one.from
    if (!start) throw noMergeBase(one.word)
    list = changes(treeOf(state, start), treeOf(state, one.id))
  } else if (two) list = changes(treeOf(state, one.id), treeOf(state, two.id))
  else {
    const known = [...state.index.keys(), ...state.unmerged.keys()].filter(path => state.work.has(path))
    list = changes(treeOf(state, one.id), new Map(known.map(path => [path, state.work.get(path)!])))
  }
  if (paths.length) {
    const keep = listed(paths, [...list.map(change => change.path), ...fights])
    list = list.filter(change => keep.has(change.path))
    fights = fights.filter(path => keep.has(path))
  }
  here.out.push(...fights.map(path => fight(state, path)))
  here.out.push(details(list.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)), how))
  if (how === 'patch') here.facts.push({ k: 'diff', changes: list })
}

/** Two names with dots between them say it all, and the staging area is compared with one commit at most. */
function tooMany(revisions: readonly Revision[], stagedOnly: boolean): void {
  const dotted = revisions.find(one => one.from)
  const help =
    dotted && revisions.length > 1
      ? 'Leave out the spaces around the dots, so both names and the dots are one word.'
      : stagedOnly && (dotted || revisions.length > 1)
        ? 'The staging area is compared with one commit. Leave out the other name.'
        : revisions.length > 2
          ? 'A comparison is between two versions. Leave two names on the line.'
          : ''
  if (help) throw new Refusal('usage: git diff [<options>] [<commit>] [--] [<path>...]', help, { reason: 'extra-word', word: (dotted ?? revisions.at(-1)!).word })
}

/** Three dots compare with the commit where two branches split, and these two never were one. */
function noMergeBase(word: Word): Refusal {
  const names = word.text.split('...').map(name => name || 'HEAD')
  return new Refusal(`fatal: ${names.join('...')}: no merge base`, 'These two share no commit. Write a space between the names, without the dots, to compare them as they are.', { reason: 'unrelated', word })
}

const conflicts = (state: State): Change[] => [...state.unmerged.keys()].map(path => ({ path }))

/** A file in conflict: both sides against what stands in the folder now. */
function fight(state: State, path: string): string {
  const { ours, theirs } = state.unmerged.get(path)!
  const now = state.work.get(path)
  return combined(path, [ours, theirs], now ? textOf(now) : '')
}

const HISTORY = {
  options: ['oneline', 'n max-count =', 'graph', 'decorate ?', 'no-decorate', 'all', 'pretty ?', 'format =', 'reverse', 'abbrev-commit', ...DETAIL, ...PLAIN],
  outside: ['z', 'author =', 'since =', 'after =', 'until =', 'before =', 'grep =', 'S =', 'G =', 'L =', 'follow', 'first-parent', 'merges', 'no-merges', 'branches', 'remotes', 'tags', 'cherry-pick', 'date ='],
}

function look(args: Args): Look {
  const style = args.get('oneline', 'pretty', 'format')
  let format = 'medium'
  if (style?.name === 'oneline') format = 'oneline'
  else if (style?.value) {
    format = style.value.replace(/^t?format:/, '')
    if (!['oneline', 'short', 'medium'].includes(format) && !format.includes('%')) {
      throw new Refusal(`fatal: invalid --pretty format: ${format}`, 'Use oneline, or leave the option out.', { reason: 'unknown-option', word: style.word, name: format, near: nearest(format, ['oneline', 'short', 'medium']) })
    }
  }
  return {
    format,
    fullIds: style?.name !== 'oneline' && !args.has('abbrev-commit'),
    decorate: args.get('decorate', 'no-decorate')?.name === 'decorate',
    graph: args.has('graph'),
    detail: detail(args),
  }
}

function count(args: Args): number {
  const given = args.get('max-count')
  if (!given) return Infinity
  if (/^\d+$/.test(given.value!)) return Number(given.value)
  throw new Refusal(`fatal: '${given.value}': not an integer`, 'Write a whole number after -n.', { reason: 'missing-value', word: given.word, name: given.value })
}

const emptyHistory = (state: State): Refusal =>
  new Refusal(
    `fatal: your current branch '${state.branch}' does not have any commits yet`,
    'The history starts with the first commit. Save one before you ask for it.',
    { reason: 'no-commit' },
  )

export function log(here: Here): void {
  const args = parse({ command: 'log', old: 'log', ...HISTORY }, here.words)
  const { state } = here
  const { revisions, paths } = sort(here, args)
  if (!state.head && !revisions.length && !args.has('all')) throw emptyHistory(state)
  const shown = revisions.filter(one => !one.not)
  const tips = shown.flatMap(one => (one.dots === 3 ? [one.id, one.from!] : [one.id]))
  if (args.has('all')) tips.push(...state.branches.values(), ...state.tracking.values())
  if (state.head && (!tips.length || args.has('all'))) tips.push(state.head)
  const hidden = new Set(
    revisions.flatMap(one => {
      if (one.not) return [...ancestors(state, one.id)]
      if (one.dots === 2) return [...ancestors(state, one.from!)]
      return one.dots === 3 ? [...ancestors(state, splitOf(state, one.id, one.from!))] : []
    }),
  )
  let list = walk(state, tips, hidden)
  const names = new Set([...state.history.values()].flatMap(commit => [...commit.tree.keys()]))
  const only = listed(paths, names)
  const pick = paths.length ? (path: string) => only.has(path) : undefined
  if (pick) list = touching(state, list, tips, pick)
  if (args.has('graph')) list = byLine(list)
  list = list.slice(0, count(args))
  if (args.has('reverse')) list.reverse()
  print(here, list, { ...look(args), pick })
}

function print(here: Here, list: readonly Commit[], how: Look): void {
  here.out.push(render(here.state, list, how))
  if (how.format === 'oneline' || (/%s/.test(how.format) && !/%[nbB]/.test(how.format))) {
    here.facts.push({ k: 'log', ids: list.map(commit => commit.id) })
  }
  if (how.detail === 'patch') {
    for (const commit of list) {
      if (commit.parents.length < 2) here.facts.push({ k: 'diff', changes: changesOf(here.state, commit).filter(change => how.pick?.(change.path) ?? true) })
    }
  }
}

export function show(here: Here): void {
  const args = parse({ command: 'show', old: 'log', options: [...HISTORY.options, 's no-patch'], outside: HISTORY.outside }, here.words)
  const { state } = here
  const files = args.rest.filter(word => /^[^:]+:./.test(word.text))
  for (const word of files) here.out.push(fileAt(state, word))
  if (files.length) return
  const { revisions, paths } = sort(here, args)
  if (!state.head && !revisions.length) throw emptyHistory(state)
  const list = revisions.length
    ? revisions.flatMap(one => (one.from ? walk(state, [one.id], ancestors(state, one.from)) : [state.history.get(one.id)!]))
    : [state.history.get(state.head!)!]
  const names = new Set(list.flatMap(commit => [...commit.tree.keys(), ...changesOf(state, commit).map(change => change.path)]))
  const only = listed(paths, names)
  print(here, list, {
    ...look(args),
    detail: args.has('no-patch') ? undefined : (detail(args) ?? 'patch'),
    joins: true,
    pick: paths.length ? path => only.has(path) : undefined,
  })
}

/** `git show main:guide.md`: one file as a commit has it. */
function fileAt(state: State, word: Word): string {
  const [name, path] = [word.text.slice(0, word.text.indexOf(':')), word.text.slice(word.text.indexOf(':') + 1).replace(/^\.\//, '')]
  const id = resolve(state, name)
  if (!id) {
    throw noBranch(`fatal: invalid object name '${name}'.`, word, name, state)
  }
  const tree = treeOf(state, id)
  const blob = tree.get(path)
  if (!blob) throw noFile(`fatal: path '${path}' does not exist in '${name}'`, { ...word, text: path }, tree.keys())
  return textOf(blob).trimEnd()
}

export function lsFiles(here: Here): void {
  const args = parse({ command: 'ls-files', options: ['c cached'], outside: ['s stage', 'u unmerged', 'o others', 'm modified', 'd deleted'] }, here.words)
  // A file in conflict is there once for each version.
  const fights = [...here.state.unmerged].flatMap(([path, versions]) => Object.keys(versions).map(() => path))
  const known = [...here.state.index.keys(), ...fights].sort()
  const only = listed(args.rest, known)
  here.out.push(known.filter(path => !args.rest.length || only.has(path)).join('\n'))
}

export function revParse(here: Here): void {
  const args = parse({ command: 'rev-parse', options: ['abbrev-ref', 'short', 'verify', 'show-toplevel'] }, here.words)
  const { state } = here
  if (args.has('show-toplevel')) here.out.push(here.repo.dir)
  for (const word of args.rest) {
    const id = resolve(state, word.text, here.computer.previous)
    if (!id) {
      here.out.push(word.text)
      throw unknown(state, word, [])
    }
    if (!args.has('abbrev-ref')) here.out.push(args.has('short') ? id.slice(0, 7) : id)
    else {
      const name = word.text === 'HEAD' || word.text === '@' ? (state.branch ?? 'HEAD') : word.text
      here.out.push(name)
      if (name === state.branch) here.facts.push({ k: 'branch', name })
    }
  }
}
