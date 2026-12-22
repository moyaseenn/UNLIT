/**
 * What an exercise asks for, and whether a run got there.
 *
 * Real Git decides what every command does. Only the result counts here: the
 * repository at the end, what was on the screen, and in a few places which of
 * two things came first. Any way of getting there is fine.
 */

import type { Fact, Scene } from './computer'
import { changesOf } from './history'
import { changes, staged, treeOf, waiting, type Change } from './patch'
import { textOf, type State } from './repo'
import { ancestors, splitOf, upstreamOf } from './revs'
import type { Seed } from './scenarios'

/** One command, and everything before and after it. */
export interface Step {
  facts: readonly Fact[]
  before: Scene
  after: Scene
}

/** What an exercise is about: enough to say what it wants. */
interface Plan {
  seed: Seed
  goals: readonly Goal[]
}

interface Run extends Plan {
  start: Scene
  steps: readonly Step[]
  end: Scene
}

interface Rule {
  /** a name of a few words */
  label: string
  /** a sentence that is true once the goal is met */
  want: string | ((plan: Plan) => string)
  /** nothing when it is met, or a sentence that says how things stand instead */
  miss: (run: Run) => string | undefined
}

export type Goal =
  | 'init' | 'status' | 'topic' | 'branch' | 'short' | 'diff' | 'focused' | 'stagedDiff' | 'stagedFile'
  | 'staged' | 'version' | 'finalDiff' | 'finalWaiting' | 'finalStatus' | 'finalShort' | 'finalLong' | 'trackedStatus'
  | 'commit' | 'files' | 'log' | 'preview' | 'pushed' | 'upstream' | 'created' | 'visited' | 'preserved' | 'main'
  | 'compared' | 'reviewed' | 'merged' | 'fast' | 'parents' | 'cloned' | 'author' | 'email' | 'fetched'
  | 'comparedRemote' | 'pulled' | 'kept' | 'undone' | 'conflict' | 'resolved'
  | 'initialBranch' | 'initialFiles' | 'initialShort'

// --- what happened when ----------------------------------------------------------

const names = (paths: Iterable<string>): string => [...paths].sort().join(', ')
const pathsOf = (list: readonly Change[]): string[] => list.map(change => change.path)
const same = (a: Iterable<string>, b: Iterable<string>): boolean => names(a) === names(b)
const key = (change: Change): string => `${change.path} ${change.before} ${change.after}`
const alike = (a: readonly Change[], b: readonly Change[]): boolean => same(a.map(key), b.map(key))

/** The first step from `from` on, before `to`, that a test holds for. -1 without one. */
function first(run: Run, test: (step: Step) => boolean, from = 0, to = run.steps.length): number {
  const at = run.steps.slice(0, to).findIndex((step, i) => i >= from && test(step))
  return at
}

const diffs = (step: Step): (readonly Change[])[] => step.facts.flatMap(fact => (fact.k === 'diff' ? [fact.changes] : []))
const lists = (step: Step) => step.facts.flatMap(fact => (fact.k === 'status' ? [fact] : []))

/**
 * The step by which all of these changes had been on the screen, in one look
 * or in several. A look that shows anything else as well does not count,
 * because then the player still has to guess what belongs to it.
 */
function seen(run: Run, wanted: readonly Change[], from = 0, to = run.steps.length): number {
  const all = new Set(wanted.map(key))
  const left = new Set(all)
  for (let i = from; i < to; i++) {
    for (const shown of diffs(run.steps[i]!)) {
      if (!shown.every(change => all.has(key(change)))) continue
      shown.forEach(change => left.delete(key(change)))
      if (!left.size) return i
    }
  }
  return -1
}

/** Everything a later command could change. A new branch somewhere else is no news. */
const signature = ({ state, server }: Scene): string =>
  !state
    ? ''
    : JSON.stringify([
        state.branch,
        state.head,
        [...state.index],
        [...state.unmerged.keys()],
        [...state.work],
        state.merging,
        upstreamOf(state, state.branch)?.name,
        [...state.tracking],
        [...server],
      ])

/** The step after which nothing changed any more. */
const settled = (run: Run): number => run.steps.findLastIndex(step => signature(step.after) !== signature(run.end)) + 1

// --- the parts of the repository a goal is about ------------------------------------

const stateAtStart = (run: Run): State | null => run.start.state
const firstBranch = ({ seed }: Plan): string => seed.startName ?? seed.openedOn ?? 'main'
const target = ({ seed }: Plan): string => (seed.sendTopic ? seed.topic! : 'main')
const mainAtStart = (run: Run): string | null => stateAtStart(run)?.branches.get('main') ?? null
const mainNow = (run: Run): string | null => run.end.state?.branches.get('main') ?? null
/** The teammate's commit. */
const proposal = (run: Run): string => stateAtStart(run)!.branches.get(run.seed.topic!)!
/** The newest commit on the server. */
const news = (run: Run): string => run.start.server.get('main')!

/** Commits on a branch that were not there at the start. */
function fresh(run: Run, branch: string | null | undefined): string[] {
  const now = run.end.state
  const tip = branch && now?.branches.get(branch)
  const old = stateAtStart(run)?.history
  return tip ? [...ancestors(now!, tip)].filter(id => !old?.has(id)) : []
}

/** Where the new commit belongs. */
const home = (run: Run): string | null | undefined =>
  run.goals.includes('created') ? run.seed.topic : run.seed.conflict ? 'main' : (stateAtStart(run)?.branch ?? run.end.state?.branch)

const reaches = (state: State | null, branch: string, id: string): boolean =>
  !!state && ancestors(state, state.branches.get(branch) ?? null).has(id)

const joinStep = (run: Run): number =>
  first(run, ({ after }) => after.state?.merging === proposal(run) || reaches(after.state, 'main', proposal(run)))
const pushStep = (run: Run): number => {
  const sent = run.end.server.get(target(run))
  return sent === run.start.server.get(target(run)) ? -1 : first(run, step => step.after.server.get(target(run)) === sent)
}
const before = (run: Run, step: number): number => (step < 0 ? run.steps.length : step)

// --- order --------------------------------------------------------------------------

/** For goals that others have to wait for: the step that met them. */
const WHEN: Partial<Record<Goal, (run: Run) => number>> = {
  status: run => first(run, step => lists(step).length > 0, 0, before(run, pushStep(run))),
  short: run => first(run, step => lists(step).some(list => list.short), 0, before(run, pushStep(run))),
  stagedDiff: run => seen(run, staged(stateAtStart(run)!), after(run, 'status', 'short'), before(run, pushStep(run))),
  stagedFile: run =>
    first(
      run,
      step => {
        const entry = step.after.state && staged(step.after.state).filter(change => change.path === run.seed.readyFocus)
        return !!entry?.length && diffs(step).some(shown => alike(shown, entry))
      },
      after(run, 'status', 'short'),
      before(run, pushStep(run)),
    ),
}

/** The first step after all of these, as far as the exercise asks for them and they were met. */
const after = (run: Run, ...goals: Goal[]): number =>
  Math.max(0, ...goals.filter(goal => run.goals.includes(goal)).map(goal => WHEN[goal]!(run) + 1))

const AHEAD: Partial<Record<Goal, string>> = {
  status: 'the list of files',
  short: 'the short list of files',
  stagedDiff: 'the staged lines',
  stagedFile: 'the staged lines',
}

/** Says why a look did not count: too early, only in part, or never. */
function why(run: Run, wanted: readonly Change[], waits: Goal[], what: string): string {
  const push = pushStep(run)
  if (seen(run, wanted) >= 0) {
    if (push >= 0 && seen(run, wanted, 0, push) < 0) return `${what} were shown after the push.`
    const goal = waits.findLast(one => run.goals.includes(one) && AHEAD[one])
    if (goal) return `${what} were shown before ${AHEAD[goal]}.`
  }
  const part = wanted.filter(change => seen(run, [change]) >= 0)
  if (part.length) return `Only ${names(pathsOf(part))} was shown. There is more.`
  const mixed = run.steps.some(step => diffs(step).some(shown => shown.some(change => pathsOf(wanted).includes(change.path))))
  return mixed ? `What was shown is something else: ${other(run, wanted)}` : `${what} were not shown.`
}

/** What a look showed when it was not the one that was asked for. */
function other(run: Run, wanted: readonly Change[]): string {
  const state = stateAtStart(run) ?? run.end.state!
  const shown = run.steps.flatMap(diffs).find(list => list.some(change => pathsOf(wanted).includes(change.path)))!
  if (shown.every(change => staged(state).some(one => key(one) === key(change)))) return 'the staged lines.'
  if (shown.every(change => waiting(state).some(one => key(one) === key(change)))) return 'the lines that are not staged.'
  return 'other changes were mixed in.'
}

// --- the goals ------------------------------------------------------------------------

/** A look at the end, after the last change. */
function closing(run: Run, wanted: (state: State) => Change[], what: string): string | undefined {
  const state = run.end.state
  if (!state) return `${what} were not shown.`
  if (seen(run, wanted(state), settled(run)) >= 0) return
  const early = run.steps.some(step => step.after.state && seen({ ...run, steps: [step] }, wanted(step.after.state)) >= 0)
  return early ? `Something changed after ${what.toLowerCase()} were shown.` : `${what} were not shown at the end.`
}

type ListFact = Extract<Fact, { k: 'status' }>

function closingList(run: Run, fits: (list: ListFact) => boolean, instead: string): string | undefined {
  const last = run.steps.slice(settled(run)).flatMap(lists)
  if (last.some(fits)) return
  if (last.length) return instead
  return run.steps.some(step => lists(step).length) ? 'Something changed after the files were listed.' : 'The files were not listed.'
}

/** The branch names a step put on the screen. */
const shownNames = (step: Step): (string | null | undefined)[] =>
  step.facts.flatMap(fact => (fact.k === 'branch' ? [fact.name] : fact.k === 'status' && fact.branch ? [step.after.state?.branch] : []))

const onBranch = (run: Run): string => {
  const state = run.end.state
  if (!state) return 'There is no repository here yet.'
  return state.branch === null ? 'No branch is current.' : `The current branch is ${state.branch}.`
}

/** The author's name or email of the copy itself, not the one for the whole computer. */
function identity(run: Run, name: string, what: string): string | undefined {
  const own = run.end.state?.config.get(name)
  const shown = run.steps.flatMap(step => step.facts.flatMap(fact => (fact.k === 'config' && fact.key === name ? [fact.value] : [])))
  if (own && shown.includes(own)) return
  return shown.length ? `The ${what} that was shown is the one for the whole computer.` : `The ${what} saved in the copy was not shown.`
}

/** Whether main ended where it should. A fetch alone never moves it. */
function mainMoved(run: Run): string | undefined {
  const pulled = run.goals.includes('pulled')
  if (mainNow(run) === (pulled ? news(run) : mainAtStart(run))) return
  return pulled ? 'main does not have the new commit from origin.' : 'main moved to another commit.'
}

const RULES: Record<Goal, Rule> = {
  init: {
    label: 'A repository',
    want: 'This folder has a Git repository.',
    miss: run => {
      if (run.end.state) return
      const inside = [...run.end.folder.keys()].find(name => name.endsWith('/'))
      return inside ? `The repository is in a new folder called ${inside.slice(0, -1)}, and not in this one.` : 'This folder has no repository yet.'
    },
  },
  topic: {
    label: 'On the right branch',
    want: plan => `The current branch is ${plan.seed.topic}.`,
    miss: run => (run.end.state?.branch === run.seed.topic ? undefined : onBranch(run)),
  },
  main: {
    label: 'On main',
    want: 'The current branch is main.',
    miss: run => (run.end.state?.branch === 'main' ? undefined : onBranch(run)),
  },
  branch: {
    label: 'Branch name shown',
    want: 'The name of the branch you end on was shown.',
    miss: run => {
      const moved = run.steps.findLastIndex(step => step.before.state?.branch !== step.after.state?.branch)
      if (run.steps.some((step, i) => i > moved && shownNames(step).includes(run.end.state?.branch))) return
      return run.steps.some(step => shownNames(step).length) ? 'A branch name was shown, but the branch changed after that.' : 'No branch name was shown.'
    },
  },
  initialBranch: {
    label: 'First name shown',
    want: plan => `The name ${firstBranch(plan)} was shown before it changed.`,
    miss: run =>
      run.steps.some(step => step.before.state?.branch === firstBranch(run) && shownNames(step).includes(firstBranch(run)))
        ? undefined
        : `The name ${firstBranch(run)} was never shown.`,
  },
  initialFiles: {
    label: 'Files listed first',
    want: plan => `The files were listed while the branch was still called ${firstBranch(plan)}.`,
    miss: run =>
      run.steps.some(step => step.before.state?.branch === firstBranch(run) && lists(step).length)
        ? undefined
        : `The files were not listed while the branch was called ${firstBranch(run)}.`,
  },
  initialShort: {
    label: 'Short list first',
    want: plan => `The short list of files was shown while the branch was still called ${firstBranch(plan)}.`,
    miss: run =>
      run.steps.some(step => step.before.state?.branch === firstBranch(run) && lists(step).some(list => list.short))
        ? undefined
        : `The short list was not shown while the branch was called ${firstBranch(run)}.`,
  },
  created: {
    label: 'A new branch',
    want: plan => `There is a new branch called ${plan.seed.topic}.`,
    miss: run => {
      const now = run.end.state!.branches
      if (now.has(run.seed.topic!)) return
      const made = [...now.keys()].filter(name => !stateAtStart(run)!.branches.has(name))
      return made.length ? `The new branch is called ${names(made)}.` : 'No branch was made.'
    },
  },
  visited: {
    label: 'Moved over',
    want: plan => `You moved onto ${plan.seed.topic}.`,
    miss: run => (run.steps.some(step => step.after.state?.branch === run.seed.topic) ? undefined : `You never moved onto ${run.seed.topic}.`),
  },
  preserved: {
    label: 'main left alone',
    want: 'main still ends at the commit it had.',
    miss: run => (mainNow(run) === mainAtStart(run) ? undefined : 'main has a new commit.'),
  },
  status: {
    label: 'Files listed',
    want: 'The list of changed files was shown.',
    miss: run => (WHEN.status!(run) >= 0 ? undefined : run.steps.some(step => lists(step).length) ? 'The files were listed after the push.' : 'The files were not listed.'),
  },
  short: {
    label: 'Short list shown',
    want: 'The short list of changed files was shown.',
    miss: run => {
      if (WHEN.short!(run) >= 0) return
      if (run.steps.some(step => lists(step).some(list => list.short))) return 'The short list came after the push.'
      return run.steps.some(step => lists(step).length) ? 'The files were listed in the long form.' : 'The files were not listed.'
    },
  },
  diff: {
    label: 'Waiting lines shown',
    want: 'The changed lines that are not staged were shown.',
    miss: run => {
      const wanted = waiting(stateAtStart(run)!)
      const waits: Goal[] = ['status', 'short', 'stagedDiff', 'stagedFile']
      return seen(run, wanted, after(run, ...waits)) >= 0 ? undefined : why(run, wanted, waits, 'The changed lines')
    },
  },
  focused: {
    label: 'One file shown',
    want: plan => {
      const files = [plan.seed.focus!].flat()
      return `The waiting change in ${files.join(' and in ')} was shown by itself.`
    },
    miss: run => {
      const waits: Goal[] = ['status', 'short', 'stagedDiff', 'stagedFile']
      const from = after(run, ...waits)
      const all = waiting(stateAtStart(run)!)
      for (const path of [run.seed.focus!].flat()) {
        const wanted = all.filter(change => change.path === path)
        if (first(run, step => diffs(step).some(shown => alike(shown, wanted)), from) >= 0) continue
        if (run.steps.some(step => diffs(step).some(shown => shown.length > 1 && shown.some(change => key(change) === key(wanted[0]!)))))
          return `${path} was shown together with other files.`
        return why(run, wanted, waits, `The changed lines of ${path}`)
      }
      return undefined
    },
  },
  stagedDiff: {
    label: 'Staged lines shown',
    want: 'The staged lines were shown.',
    miss: run => (WHEN.stagedDiff!(run) >= 0 ? undefined : why(run, staged(stateAtStart(run)!), ['status', 'short'], 'The staged lines')),
  },
  stagedFile: {
    label: 'One staged file shown',
    want: plan => `The staged lines of ${plan.seed.readyFocus} were shown by themselves.`,
    miss: run => {
      if (WHEN.stagedFile!(run) >= 0) return
      const path = run.seed.readyFocus!
      const entry = (state: State | null): Change[] => (state ? staged(state).filter(change => change.path === path) : [])
      if (run.steps.some(step => diffs(step).some(shown => shown.length > 1 && entry(step.after.state).some(one => shown.some(change => key(change) === key(one))))))
        return `${path} was shown together with other files.`
      const wanted = entry(stateAtStart(run)).length ? entry(stateAtStart(run)) : entry(run.end.state)
      return wanted.length ? why(run, wanted, ['status', 'short'], `The staged lines of ${path}`) : `${path} is not staged.`
    },
  },
  staged: {
    label: 'Right files staged',
    want: 'The staging area holds the files that were asked for, and no others.',
    miss: run => {
      const now = run.end.state ? pathsOf(staged(run.end.state)) : []
      return same(now, run.seed.selected!) ? undefined : now.length ? `Staged now: ${names(now)}.` : 'Nothing is staged.'
    },
  },
  version: {
    label: 'Right edit',
    want: ({ seed, goals }) =>
      `The ${goals.includes('commit') ? 'commit' : 'staging area'} holds the ${seed.version === 'staged' ? 'first edit' : 'newest edit'} of ${seed.later}.`,
    miss: run => {
      const { seed, end } = run
      const start = stateAtStart(run)!
      const [id] = fresh(run, home(run))
      const now = run.goals.includes('commit') ? (id ? end.state!.history.get(id)!.tree : undefined) : end.state!.index
      const [early, late] = [start.index.get(seed.later!), start.work.get(seed.later!)]
      const found = now?.get(seed.later!)
      if (found === (seed.version === 'staged' ? early : late)) return
      return found === early ? `It holds the first edit of ${seed.later}.` : found === late ? `It holds the newest edit of ${seed.later}.` : `It holds no edit of ${seed.later}.`
    },
  },
  finalDiff: {
    label: 'Last look at staged lines',
    want: 'The staged lines were shown after the last change.',
    miss: run => closing(run, staged, 'The staged lines'),
  },
  finalWaiting: {
    label: 'Last look at waiting lines',
    want: 'The lines that are not staged were shown after the last change.',
    miss: run => closing(run, waiting, 'The lines that are not staged'),
  },
  finalStatus: {
    label: 'Last file list',
    want: plan => `The ${plan.seed.sync ? 'short list of files' : 'list of files'} was shown after the last change.`,
    miss: run => closingList(run, list => !run.seed.sync || list.short, 'The files were listed in the long form.'),
  },
  finalShort: {
    label: 'Last file list',
    want: 'The short list of files was shown after the last change.',
    miss: run => closingList(run, list => list.short, 'The files were listed in the long form.'),
  },
  finalLong: {
    label: 'Last report',
    want: 'The long report was shown after the last change.',
    miss: run => closingList(run, list => !list.short, 'The files were listed in the short form.'),
  },
  trackedStatus: {
    label: 'List with branch line',
    want: 'The short list, with the line about the branch on top, was shown after the last change.',
    miss: run => closingList(run, list => list.short && list.branch, 'The last list had no line about the branch, or it was the long report.'),
  },
  commit: {
    label: 'One commit saved',
    want: plan => (plan.goals.includes('created') ? `One new commit was saved on ${plan.seed.topic}.` : 'One new commit was saved.'),
    miss: run => {
      const made = fresh(run, home(run))
      if (made.length === 1) return
      if (made.length) return `${made.length} new commits were saved.`
      const elsewhere = [...(run.end.state?.branches.keys() ?? [])].find(name => fresh(run, name).length)
      return elsewhere ? `The new commit is on ${elsewhere}.` : run.end.state?.merging ? 'The merge is not saved yet.' : 'No commit was saved.'
    },
  },
  files: {
    label: 'Right files saved',
    want: 'The commit holds the files that were asked for, and no others.',
    miss: run => {
      const [id] = fresh(run, home(run))
      if (!id) return 'There is no new commit to look at.'
      const now = pathsOf(changesOf(run.end.state!, run.end.state!.history.get(id)!))
      return same(now, run.seed.selected!) ? undefined : now.length ? `The commit holds ${names(now)}.` : 'The commit holds no change.'
    },
  },
  preview: {
    label: 'Looked before saving',
    want: 'All the staged lines were shown right before the commit.',
    miss: run => {
      const [id] = fresh(run, home(run))
      const at = id ? first(run, step => step.after.state?.history.has(id) ?? false) : -1
      if (at < 0) return 'There is no new commit yet.'
      const wanted = changesOf(run.end.state!, run.end.state!.history.get(id!)!)
      const chosen = run.steps.slice(0, at).findLastIndex(step => !step.after.state || !alike(staged(step.after.state), wanted))
      if (seen(run, wanted, chosen + 1, at) >= 0) return
      return run.steps.slice(0, at).some(step => step.after.state && diffs(step).some(shown => shown.length && alike(shown, staged(step.after.state!))))
        ? 'The staging area changed after the staged lines were shown.'
        : 'The staged lines were not shown before the commit.'
    },
  },
  log: {
    label: 'Short history shown',
    want: 'The history was shown with one line for each commit, the newest one too.',
    miss: run => {
      const shown = run.steps.flatMap(step => step.facts.flatMap(fact => (fact.k === 'log' ? [fact.ids] : [])))
      if (run.end.state?.head && shown.some(ids => ids.includes(run.end.state!.head!))) return
      return shown.length ? 'The history was shown before the newest commit was there.' : 'The short history was not shown.'
    },
  },
  pushed: {
    label: 'Sent to origin',
    want: plan => `origin has everything that ${target(plan)} has.`,
    miss: run => {
      const name = target(run)
      const [there, here] = [run.end.server.get(name), run.end.state!.branches.get(name)]
      const had = stateAtStart(run)!.branches.get(name)
      if (there && there === here && (!had || ancestors(run.end.state!, there).has(had))) return
      return there ? `origin still has the older commits of ${name}.` : `origin has no branch called ${name}.`
    },
  },
  upstream: {
    label: 'Link remembered',
    want: plan => `${target(plan)} remembers that it belongs to origin/${target(plan)}.`,
    miss: run => (upstreamOf(run.end.state!, target(run))?.name === 'origin/' + target(run) ? undefined : `${target(run)} is not linked to a branch on origin.`),
  },
  compared: {
    label: 'Proposal read',
    want: 'The whole proposal was shown, before anything was joined.',
    miss: run => {
      const start = stateAtStart(run)!
      const [ours, theirs] = [mainAtStart(run)!, proposal(run)]
      const wanted = changes(treeOf(start, splitOf(start, ours, theirs)), treeOf(start, theirs))
      const join = joinStep(run)
      if (seen(run, wanted, 0, before(run, join)) >= 0) return
      if (seen(run, wanted) >= 0) return 'The proposal was shown after the branches were joined.'
      const turned = wanted.map(({ path, before: was, after: now }) => ({ path, before: now, after: was }))
      if (seen(run, turned) >= 0) return 'The proposal was shown the wrong way round, from the new lines to the old ones.'
      const part = wanted.filter(change => seen(run, [change]) >= 0)
      if (part.length) return `Only ${names(pathsOf(part))} was shown. The proposal changes more files.`
      if (run.steps.some(step => diffs(step).some(shown => shown.some(change => wanted.some(one => key(one) === key(change))))))
        return 'The proposal was shown, with newer work from main mixed in.'
      return 'The proposal was not shown.'
    },
  },
  reviewed: {
    label: 'Decision made',
    want: 'There is one decision, made after reading, and the changed lines support it.',
    miss: run => {
      const given = run.steps.flatMap((step, i) => step.facts.flatMap(fact => (fact.k === 'review' ? [{ i, verdict: fact.verdict }] : [])))
      const [only] = given
      if (!only) return 'No decision was made.'
      if (given.length > 1) return `${given.length} decisions were made.`
      if (!run.steps.slice(0, only.i).some(step => diffs(step).length)) return 'The decision was made before the proposal was shown.'
      if (only.i > before(run, joinStep(run))) return 'The decision came after the branches were joined.'
      return only.verdict === run.seed.verdict ? undefined : 'The changed lines do not support that decision.'
    },
  },
  merged: {
    label: 'Branches joined',
    want: plan => `main has the work from ${plan.seed.topic}.`,
    miss: run => {
      const { topic } = run.seed
      const now = run.end.state!
      if (reaches(now, 'main', proposal(run))) return
      if (now.merging) return 'The merge has begun, but it is not saved yet.'
      if (mainAtStart(run) !== proposal(run) && reaches(now, topic!, mainAtStart(run)!) && now.branches.get(topic!) !== proposal(run)) return `main was brought into ${topic}, and not the other way.`
      return now.head && treeOf(now, mainNow(run)).size && same(treeOf(now, mainNow(run)).values(), treeOf(now, proposal(run)).values())
        ? 'main has the lines, but its history does not know where they came from.'
        : `main does not have the work from ${topic} yet.`
    },
  },
  fast: {
    label: 'Straight ahead',
    want: plan => `main moved straight to ${plan.seed.topic}, and the command allowed nothing else.`,
    miss: run => {
      if (mainNow(run) !== proposal(run)) return reaches(run.end.state, 'main', proposal(run)) ? 'An extra merge commit was made.' : 'main has not moved yet.'
      const step = run.steps[joinStep(run)]!
      return step.facts.some(fact => fact.k === 'merge' && fact.only) ? undefined : 'main moved straight ahead, but the command would have allowed a merge commit too.'
    },
  },
  parents: {
    label: 'Both histories kept',
    want: 'One merge commit joins both lines of work.',
    miss: run => {
      const now = run.end.state!
      const found = [...ancestors(now, mainNow(run))].some(id => {
        const [ours, theirs] = now.history.get(id)!.parents
        return ours === mainAtStart(run) && theirs === proposal(run)
      })
      return found ? undefined : 'No commit joins them yet.'
    },
  },
  cloned: {
    label: 'A copy made',
    want: 'There is a copy of the project, taken from the server.',
    miss: run => (run.end.state && run.end.state.head === news(run) && upstreamOf(run.end.state, run.end.state.branch) ? undefined : 'There is no copy yet.'),
  },
  author: {
    label: 'Name read',
    want: 'The name saved in the copy was shown.',
    miss: run => identity(run, 'user.name', 'name'),
  },
  email: {
    label: 'Email read',
    want: 'The email saved in the copy was shown.',
    miss: run => identity(run, 'user.email', 'email'),
  },
  fetched: {
    label: 'News fetched',
    want: 'origin/main was brought up to date by a fetch.',
    miss: run => {
      if (run.end.state!.tracking.get('origin/main') !== news(run)) return 'origin/main is still the old one.'
      return run.steps.some(step => step.facts.some(fact => fact.k === 'fetch')) ? undefined : 'The news came with a pull, and there was no fetch before it.'
    },
  },
  comparedRemote: {
    label: 'News read',
    want: 'The new lines from origin were shown before main took them in.',
    miss: run => {
      const now = run.end.state!
      if (!now.history.has(news(run))) return 'The news from origin is not here yet.'
      const wanted = changes(treeOf(now, mainAtStart(run)), treeOf(now, news(run)))
      const turned = wanted.map(({ path, before: was, after: next }) => ({ path, before: next, after: was }))
      const moved = first(run, step => step.after.state!.branches.get('main') === news(run))
      const shown = (to?: number): boolean => seen(run, wanted, 0, to) >= 0 || seen(run, turned, 0, to) >= 0
      if (shown(before(run, moved))) return
      return shown() ? 'The new lines were shown after main had them already.' : 'The new lines from origin were not shown.'
    },
  },
  pulled: {
    label: 'main brought up to date',
    want: 'main moved straight to the newest commit from origin, and the command allowed nothing else.',
    miss: run => {
      if (mainNow(run) !== news(run)) return 'main does not have the new commit from origin.'
      const step = run.steps[first(run, one => one.after.state!.branches.get('main') === news(run))]!
      if (step.facts.some(fact => (fact.k === 'pull' || fact.k === 'merge') && fact.only)) return
      return 'main has the new commit, but the command would have allowed a merge commit too.'
    },
  },
  kept: {
    label: 'Your edit kept',
    want: 'Your staged edit is still staged, and main is where it belongs.',
    miss: run => {
      const [start, now] = [stateAtStart(run)!, run.end.state!]
      if (!alike(staged(now), staged(start))) return staged(now).length ? `Staged now: ${names(pathsOf(staged(now)))}.` : 'Your edit is not staged any more.'
      return alike(waiting(now), waiting(start)) ? mainMoved(run) : 'The files in the folder are not as you left them.'
    },
  },
  undone: {
    label: 'Edit taken back out',
    want: 'Nothing is staged, and your edit is still in the folder.',
    miss: run => {
      const [start, now] = [stateAtStart(run)!, run.end.state!]
      if (staged(now).length) return `Still staged: ${names(pathsOf(staged(now)))}.`
      const lost = run.seed.ready!.find(path => now.work.get(path) !== start.work.get(path))
      return lost ? `Your edit in ${lost} is gone.` : mainMoved(run)
    },
  },
  conflict: {
    label: 'Conflict met',
    want: plan => `Joining ${plan.seed.topic} into main stopped at ${plan.seed.conflict!.file}.`,
    miss: run => {
      const stops = run.steps.filter(step => step.after.state!.unmerged.size)
      if (stops.some(step => step.after.state!.branch === 'main')) return
      return stops.length ? `The merge ran on ${run.seed.topic}, and it belongs on main.` : 'No merge has stopped at a conflict yet.'
    },
  },
  resolved: {
    label: 'Conflict settled',
    want: plan => `${plan.seed.conflict!.file} has one line, with the change from each side in it.`,
    miss: run => {
      const { file, current, incoming, result } = run.seed.conflict!
      const now = run.end.state!
      const saved = reaches(now, 'main', proposal(run))
      const id = saved ? treeOf(now, mainNow(run)).get(file) : now.work.get(file)
      const text = id ? textOf(id).trim() : ''
      if (text === result) return
      if (/^(<{7}|={7}|>{7})/m.test(text)) return `${file} still holds both versions and the marks around them.`
      if (saved && textOf(now.work.get(file) ?? id!).trim() === result) return `The new line is in the folder, but the commit has an older one.`
      if (text === current) return `${file} has only the line from main.`
      if (text === incoming) return `${file} has only the line from ${run.seed.topic}.`
      return `${file} now says: ${text.split('\n')[0]}`
    },
  },
}

// --- nothing else ------------------------------------------------------------------------

const SILENT = 'The message of the commit does not say what changed.'

/** Something that happened and that nobody asked for, or a message that says nothing. */
function extra(run: Run): string | undefined {
  const { seed, goals, start, end } = run
  const now = end.state!
  const was = stateAtStart(run)
  const asked = (...some: Goal[]): boolean => some.some(goal => goals.includes(goal))
  const oldTree = treeOf(was ?? now, was?.head ?? null)
  const newTree = treeOf(now, now.head)

  for (const [path, blob] of start.folder) {
    if (path === seed.conflict?.file) continue
    const here = end.folder.get(path)
    const mine = oldTree.get(path) !== blob
    if (here === blob || (!mine && here === newTree.get(path))) continue
    const kept = [...now.history.values()].some(commit => commit.tree.get(path) === blob)
    if (!mine || !kept) return here ? `${path} is not as you left it.` : `${path} is gone from the folder.`
  }
  for (const path of end.folder.keys()) {
    if (!start.folder.has(path) && !newTree.has(path)) return `Something new is in the folder: ${path.replace(/\/$/, '')}.`
  }

  if (!asked('staged', 'kept', 'undone')) {
    const before = was ? staged(was).map(change => change.path) : []
    const odd = staged(now).find(change => !before.includes(change.path))
    if (odd) return `${odd.path} is staged too.`
    const gone = !asked('commit') && before.find(path => !staged(now).some(change => change.path === path))
    if (gone) return `${gone} is not staged any more.`
  }

  const grows = asked('commit') ? home(run) : asked('merged', 'pulled') ? 'main' : null
  const made = [...now.history.values()].filter(commit => !was?.history.has(commit.id) && commit.id !== start.server.get('main'))
  if (made.length > (asked('commit', 'merged') ? 1 : 0)) return 'A commit was saved that nobody asked for.'
  // The first line stands for the commit in every list.
  if (made.some(commit => !/[\p{L}\p{N}]/u.test(commit.message.split('\n')[0]!))) return SILENT
  for (const [name, id] of was?.branches ?? []) {
    if (name !== grows && now.branches.has(name) && now.branches.get(name) !== id) return `${name} moved to another commit.`
  }

  for (const [name, id] of end.server) {
    if (start.server.get(name) !== id && !(asked('pushed') && name === target(run))) return `${name} was sent to origin too.`
  }
  return undefined
}

// --- the verdict ----------------------------------------------------------------------------

const wish = (goal: Goal, plan: Plan): string => {
  const { want } = RULES[goal]
  return typeof want === 'string' ? want : want(plan)
}

/** One lamp before anything ran: a short name, and the sentence that is true once it is lit. */
export interface Lamp {
  label: string
  want: string
}

export const lamps = (plan: Plan): Lamp[] => plan.goals.map(goal => ({ label: RULES[goal].label, want: wish(goal, plan) }))

interface Verdict {
  ok: boolean
  got: string
  want: string
}

export function judge(run: Run): Verdict[] {
  const list = run.goals.map((goal): Verdict => {
    const want = wish(goal, run)
    // Before there is a repository, only its absence can be reported.
    const miss = run.end.state || goal === 'init' || goal === 'cloned' ? RULES[goal].miss(run) : 'There is no repository here yet.'
    return { ok: !miss, got: miss ?? want, want }
  })
  const last = list.at(-1)!
  if (list.every(one => one.ok)) {
    const more = extra(run)
    if (more) {
      const also = more === SILENT ? 'The message says what changed.' : 'Everything else stays as it was.'
      list[list.length - 1] = { ok: false, got: more, want: `${last.want} ${also}` }
    }
  }
  return list
}
