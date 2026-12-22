/**
 * The short puzzles: guess, mend, order, hunt and step.
 *
 * Street moths, Great Moth fights, races and reviews all deal from here. The
 * puzzles are made and proved by tools/puzzles and stored one file per track in
 * src/content/puzzles. This module loads them, deals them without repeats and
 * judges answers. Anything typed or rearranged is judged by running it through
 * the game's own engine, so every right answer counts, not only ours.
 *
 * Everything random goes through a seeded Rng, so two laptops holding the same
 * seed and the same `seen` list deal the same puzzle.
 */
import type { Check, Engine, Lang, Mode, RunReport, Task, TraceEvent } from '../engine/types'

export type PuzzleKind = 'guess' | 'mend' | 'order' | 'hunt' | 'step'
export type Level = 1 | 2 | 3
/** the deck's own names for its tracks */
export type Track = 'py1' | 'git' | 'py2' | 'java' | 'ai' | 'math' | 'ml'

export const KINDS: readonly PuzzleKind[] = ['guess', 'mend', 'order', 'hunt', 'step']
export const TRACKS: readonly Track[] = ['py1', 'git', 'py2', 'java', 'ai', 'math', 'ml']

/** One lantern to pick, and why it is right or wrong. */
export interface Choice {
  text: string
  why: string
}

interface Common {
  /** '65-loops/2g' */
  id: string
  /** lesson id in the deck */
  lesson: string
  lang: Lang
  /** among the puzzles of this kind in its lesson: 1 the easier ones, 3 the harder ones */
  level: Level
  /** how long it usually takes, in seconds */
  secs: number
  /** puzzles cut from the same program share a stem, so a deal can keep them apart */
  stem: string
  /**
   * What is already there before the program runs, as Check.setup: hang it above
   * the code as lanterns. A hunt gives values with which its mistake shows. For
   * Git it is a sentence about how the folder starts.
   */
  given: string
}

/** What will it say? Play the answer with engine.demo(mode, code, check). */
export interface GuessPuzzle extends Common {
  kind: 'guess'
  /** the question, in words */
  ask: string
  mode: Mode
  code: string
  /** given, and for Java members the statements under the program that use them. For Git, which folder to start in */
  check: Check
  options: [Choice, Choice, Choice]
  right: number
}

/** Walk the flame to a moment and read one lantern. momentOf() says where in the story that is. */
export interface StepPuzzle extends Common {
  kind: 'step'
  /** the question, in words */
  ask: string
  mode: Mode
  code: string
  check: Check
  /** stop when this line (from 1) has finished for the nth time */
  line: number
  nth: number
  /** the lantern that is covered up */
  name: string
  options: [Choice, Choice, Choice]
  right: number
}

export interface Hole {
  /** one text that fits, for the "show me" step */
  fit: string
  /** texts that look right and fail, for playing with the mouse alone */
  near: string[]
}

/** Moths ate holes in the program. Type what is missing. */
export interface MendPuzzle extends Common {
  kind: 'mend'
  job: string
  /** the program around the holes, always one piece more than there are holes */
  parts: string[]
  holes: Hole[]
  task: Task
}

/** The lines blew off the wire. Put them back. */
export interface OrderPuzzle extends Common {
  kind: 'order'
  job: string
  /** as they lie on the ground at the start, indentation kept */
  lines: string[]
  /** one right order, as indexes into lines */
  answer: number[]
  /** index of the line that belongs to some other program, or null */
  extra: number | null
  /** how many different orders pass */
  ways: number
  task: Task
}

/** One line is wrong. Find it and fix it. */
export interface HuntPuzzle extends Common {
  kind: 'hunt'
  job: string
  code: string
  /** the bad line, from 1 */
  line: number
  /** the line as it should be */
  fix: string
  /** what kind of mistake it is, see MOTHS */
  moth: MothKind
  /** what went wrong, in one sentence, for after the catch */
  slip: string
  /**
   * The checks that give the mistake away, as indexes into task.checks. With the
   * values of the others it looks fine. `given` belongs to the first one here.
   */
  caught: number[]
  task: Task
}

export type Puzzle = GuessPuzzle | StepPuzzle | MendPuzzle | OrderPuzzle | HuntPuzzle

/** The kinds of mistake a hunt can hide. streetMoth() in src/engine/explain says which moth each of them brings. */
export const MOTHS = {
  quote: 'text and names mixed up',
  name: 'a name that nobody knows',
  sign: 'a sum that works out something else: a wrong sign, or a part of it missing',
  edge: 'wrong right at the limit',
  count: 'one too many or one too few',
  swap: 'two things the wrong way round',
  nest: 'inside when it should be outside, or the other way',
  start: 'forgets what was there, or starts with the wrong thing',
  lost: 'a result that nobody keeps',
  type: 'one kind of value where another belongs',
  space: 'a missing or extra space, comma or line end',
  case: 'capital and small letters',
  early: 'leaves too soon, or not soon enough',
  logic: 'a question that lets the wrong ones through',
  pick: 'takes the wrong name, number, item or place',
  form: 'a small piece missing',
} as const
export type MothKind = keyof typeof MOTHS

/**
 * Good for a street moth, who is beaten by throwing it a value: there are three
 * values or more, and with some of them the lying program says the same as the
 * true one. The true program is codeOf(p, { line: p.line, text: p.fix }).
 */
export const canThrow = (p: Puzzle): p is HuntPuzzle =>
  p.kind === 'hunt' && p.task.checks.length > 2 && p.caught.length < p.task.checks.length

// ---------------------------------------------------------------------------
// Storage. Puzzles cut from one program share its text and checks, so a file
// holds stems and, under each, short rows. This keeps thousands of puzzles
// small enough to live inside one HTML file.

/** [setup, call, want] with trailing blanks dropped */
export type PackedCheck = [string, string?, (Task['checks'][number]['want'])?]
export type PackedRow =
  | ['g', Level, number, number, ...[string, string][]]
  | ['s', Level, number, number, number, number, string, ...[string, string][]]
  | ['m', Level, number, ...[line: number, col: number, fit: string, ...near: string[]][]]
  | ['o', Level, number, number, string, string?]
  | ['h', Level, number, number, string, MothKind, string, string?]

export interface PackedStem {
  lesson: string
  mode: Mode
  job?: string
  code: string
  checks: PackedCheck[]
  /** extra Task fields: for Git, the exercise */
  more?: Partial<Task>
  rows: PackedRow[]
}

export interface PackedTrack {
  track: Track
  lang: Lang
  stems: PackedStem[]
}

export function checkOf([setup, call, want]: PackedCheck): Check {
  return { ...(setup ? { setup } : {}), ...(call ? { call } : {}), ...(want === undefined ? {} : { want }) }
}

/** Cut holes out of a program. Positions are 1-based lines and 0-based columns. */
export function cut(code: string, holes: readonly { line: number; col: number; fit: string }[]): string[] {
  const starts = [0]
  for (const line of code.split('\n')) starts.push(starts.at(-1)! + line.length + 1)
  const parts: string[] = []
  let from = 0
  for (const h of holes) {
    const at = starts[h.line - 1]! + h.col
    if (code.slice(at, at + h.fit.length) !== h.fit || at < from) throw new Error(`hole does not match: ${h.fit}`)
    parts.push(code.slice(from, at))
    from = at + h.fit.length
  }
  parts.push(code.slice(from))
  return parts
}

function triple(options: [string, string][]): [Choice, Choice, Choice] {
  const [a, b, c] = options.map(([text, why]) => ({ text, why }))
  return [a!, b!, c!]
}

/** How a program is shown and run when nobody has to write anything, as Engine.demo wants it. */
export function shown(mode: Mode, code: string, { setup, call }: Check, exercise?: string): { mode: Mode; code: string; check: Check } {
  if (mode === 'git') return { mode, code, check: { call: exercise } }
  const check = setup ? { setup } : {}
  // A function says nothing until some line uses it.
  if (mode === 'function') return { mode: 'stdout', code: `${code}\nprint(${call})`, check }
  return { mode, code, check: call ? { ...check, call } : check }
}

const askOf = (mode: Mode) => (mode === 'git' ? "What will be in Git's last reply?" : 'What will it say?')
/** once, twice, 3 times */
export const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)
const askAt = (line: number, nth: number, name: string) => `Line ${line} has run ${times(nth)}. What is in \`${name}\` now?`

export function unpack(packed: PackedTrack): Puzzle[] {
  const out: Puzzle[] = []
  const counts = new Map<string, number>()
  for (const s of packed.stems) {
    const n = (counts.get(s.lesson) ?? 0) + 1
    counts.set(s.lesson, n)
    const stem = `${s.lesson}/${n}`
    const checks = s.checks.map(checkOf)
    const first = checks[0] ?? {}
    const task = (id: string): Task => ({ id, mode: s.mode, checks, ...s.more })
    const show = shown(s.mode, s.code, first, s.more?.exercise)
    const used = new Map<string, number>()
    for (const row of s.rows) {
      const nth = (used.get(row[0]) ?? 0) + 1
      used.set(row[0], nth)
      const id = `${stem}${row[0]}${nth > 1 ? nth : ''}`
      const base = { id, lesson: s.lesson, lang: packed.lang, stem, given: first.setup ?? '' }
      switch (row[0]) {
        case 'g': {
          const [, level, secs, right, ...options] = row
          out.push({ ...base, ...show, kind: 'guess', ask: askOf(s.mode), level, secs, options: triple(options), right })
          break
        }
        case 's': {
          const [, level, secs, right, line, turn, name, ...options] = row
          out.push({ ...base, ...show, kind: 'step', ask: askAt(line, turn, name), level, secs, line, nth: turn, name, options: triple(options), right })
          break
        }
        case 'm': {
          const [, level, secs, ...holes] = row
          const spots = holes.map(([line, col, fit, ...near]) => ({ line, col, fit, near }))
          out.push({
            ...base, kind: 'mend', level, secs, job: s.job ?? '', parts: cut(s.code, spots),
            holes: spots.map(({ fit, near }) => ({ fit, near })), task: task(id),
          })
          break
        }
        case 'o': {
          const [, level, secs, ways, start, extra] = row
          const own = s.code.split('\n')
          const all = extra === undefined ? own : [...own, extra]
          // `start` lists which line hangs in each place, one base-16 digit each.
          const placed = [...start].map(d => parseInt(d, 16))
          const at = extra === undefined ? null : placed.indexOf(own.length)
          out.push({
            ...base, kind: 'order', level, secs, job: s.job ?? '', lines: placed.map(i => all[i]!),
            answer: own.map((_, i) => placed.indexOf(i)), extra: at, ways, task: task(id),
          })
          break
        }
        case 'h': {
          const [, level, secs, line, bad, moth, slip, some] = row
          const lines = s.code.split('\n')
          const fix = lines[line - 1]!
          lines[line - 1] = bad
          const caught = some ? [...some].map(Number) : checks.map((_, i) => i)
          const given = checks[caught[0]!]?.setup ?? ''
          out.push({ ...base, given, kind: 'hunt', level, secs, job: s.job ?? '', code: lines.join('\n'), line, fix, moth, slip, caught, task: task(id) })
          break
        }
      }
    }
  }
  return out
}

// ---------------------------------------------------------------------------
// Loading. The files are imported as text, so nothing is parsed before a track
// is needed.

const files: Record<Track, () => Promise<{ default: string }>> = {
  py1: () => import('../content/puzzles/py1.json?raw'),
  git: () => import('../content/puzzles/git.json?raw'),
  py2: () => import('../content/puzzles/py2.json?raw'),
  java: () => import('../content/puzzles/java.json?raw'),
  ai: () => import('../content/puzzles/ai.json?raw'),
  math: () => import('../content/puzzles/math.json?raw'),
  ml: () => import('../content/puzzles/ml.json?raw'),
}

const loaded = new Map<Track, Promise<readonly Puzzle[]>>()

const prefixes: Record<string, Track> = { 65: 'py1', git: 'git', 66: 'py2', 67: 'java', ai: 'ai', math: 'math', ml: 'ml' }

/** '65-loops' is on 'py1'. */
export function trackOf(lesson: string): Track {
  const track = prefixes[lesson.split('-')[0]!]
  if (!track) throw new Error(`no such lesson: ${lesson}`)
  return track
}

/** All puzzles of one track, in walking order. Loaded once. */
export function loadTrack(track: Track): Promise<readonly Puzzle[]> {
  let wait = loaded.get(track)
  if (!wait) {
    wait = files[track]().then(m => unpack(JSON.parse(m.default) as PackedTrack))
    loaded.set(track, wait)
    wait.catch(() => loaded.delete(track))
  }
  return wait
}

/** All puzzles for these lessons, whatever tracks they are on. */
export async function loadFor(lessons: readonly string[]): Promise<readonly Puzzle[]> {
  const want = new Set(lessons)
  const tracks = TRACKS.filter(t => lessons.some(l => trackOf(l) === t))
  const all = await Promise.all(tracks.map(loadTrack))
  return all.flat().filter(p => want.has(p.lesson))
}

// ---------------------------------------------------------------------------
// Chance

/** The next number in [0, 1). */
export type Rng = () => number

/** Same seed, same numbers, on every laptop. */
export function seeded(seed: string | number): Rng {
  let a = 2166136261
  for (const ch of String(seed)) a = Math.imul(a ^ ch.codePointAt(0)!, 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------------------------------------------------------------------------
// Dealing

export interface Deal {
  /** one kind, some kinds, or 'any' */
  kind?: PuzzleKind | 'any' | readonly PuzzleKind[]
  /** only these lessons; leave out for the whole pool */
  lessons?: readonly string[]
  /** aim for this difficulty; the nearest one is used when it runs out */
  level?: Level | 'any'
  /** ids already played, oldest first. A repeat may appear more than once. */
  seen?: readonly string[]
  rng: Rng
}

/** How far back "just now" reaches when neighbours are kept different. */
const NEAR = 6

/**
 * Deal one puzzle. Nothing comes back until every puzzle that fits has been
 * played, and then the one played longest ago is first. Among the fresh ones,
 * a program seen a moment ago is held back and lessons and kinds take turns,
 * because mixed practice sticks better than ten of the same in a row.
 */
export function pick(pool: readonly Puzzle[], deal: Deal): Puzzle | null {
  const { kind = 'any', lessons, level = 'any', seen = [], rng } = deal
  const kinds = kind === 'any' ? KINDS : typeof kind === 'string' ? [kind] : kind
  const where = lessons && new Set(lessons)
  const fits = pool.filter(p => kinds.includes(p.kind) && (!where || where.has(p.lesson)))
  if (!fits.length) return null

  const last = new Map<string, number>()
  seen.forEach((id, i) => last.set(id, i))
  const fresh = fits.filter(p => !last.has(p.id))
  if (!fresh.length) return fits.reduce((a, b) => (last.get(b.id)! < last.get(a.id)! ? b : a))

  const off = (p: Puzzle) => (level === 'any' ? 0 : Math.abs(p.level - level))
  const closest = Math.min(...fresh.map(off))
  const right = fresh.filter(p => off(p) === closest)

  const byId = new Map(pool.map(p => [p.id, p]))
  const recent = seen.slice(-NEAR).map(id => byId.get(id)).filter(p => p !== undefined)
  const newest = recent.at(-1)
  const stems = new Set(recent.map(p => p.stem))
  const apart = right.filter(p => !stems.has(p.stem))
  const from = apart.length ? apart : right

  // Take turns: a lesson or kind weighs less for every time it was just played.
  const weight = (p: Puzzle) => {
    const sameLesson = recent.filter(r => r.lesson === p.lesson).length
    const sameKind = recent.filter(r => r.kind === p.kind).length
    const again = (newest?.lesson === p.lesson ? 0.25 : 1) * (newest?.kind === p.kind ? 0.25 : 1)
    return again / ((1 + 2 * sameLesson) * (1 + sameKind) * crowd.get(p.lesson + p.kind)!)
  }
  // Without this, a lesson with many puzzles of one kind would be dealt more often.
  const crowd = new Map<string, number>()
  for (const p of from) crowd.set(p.lesson + p.kind, (crowd.get(p.lesson + p.kind) ?? 0) + 1)

  const weights = from.map(weight)
  let left = rng() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < from.length; i++) {
    left -= weights[i]!
    if (left < 0) return from[i]!
  }
  return from.at(-1)!
}

/** A list of puzzles for a whole fight or race, each dealt knowing the ones before it. */
export function pickSome(pool: readonly Puzzle[], count: number, deal: Deal): Puzzle[] {
  const out: Puzzle[] = []
  let seen = deal.seen ?? []
  while (out.length < count) {
    const p = pick(pool, { ...deal, seen })
    if (!p) break
    out.push(p)
    seen = remember(seen, p.id)
  }
  return out
}

/** Add a played puzzle to the list to save. Keeps the newest place of each id. */
export function remember(seen: readonly string[], id: string): string[] {
  return [...seen.filter(s => s !== id), id]
}

// ---------------------------------------------------------------------------
// Judging

export type Answer =
  /** guess and step: which lantern */
  | { choice: number }
  /** mend: a text for every hole, in order */
  | { fills: readonly string[] }
  /** order: indexes into lines from top to bottom; a line left out is left out */
  | { order: readonly number[] }
  /** hunt: the line that was changed (from 1) and its new text */
  | { line: number; text: string }
  /** hunt: the whole program, when it was edited freely */
  | { code: string }

export interface Verdict {
  ok: boolean
  /** the program that was run, for mend, order and hunt */
  code?: string
  /** the engine's report, to play it back on the stage */
  report?: RunReport
  /** guess and step: the reason that belongs to the picked lantern */
  why?: string
}

/** The program an answer makes. */
export function codeOf(puzzle: MendPuzzle | OrderPuzzle | HuntPuzzle, answer: Answer): string {
  if (puzzle.kind === 'mend' && 'fills' in answer) {
    return puzzle.parts.map((part, i) => part + (i < puzzle.holes.length ? (answer.fills[i] ?? '') : '')).join('')
  }
  if (puzzle.kind === 'order' && 'order' in answer) {
    return answer.order.map(i => puzzle.lines[i] ?? '').join('\n')
  }
  if (puzzle.kind === 'hunt') {
    if ('code' in answer) return answer.code
    if ('line' in answer) return puzzle.code.split('\n').map((l, i) => (i === answer.line - 1 ? answer.text : l)).join('\n')
  }
  throw new Error(`that is no answer to ${puzzle.id}`)
}

/**
 * Where a step puzzle stops the story: play trace.slice(0, momentOf(trace, puzzle))
 * and the covered lantern holds the right answer. A line has finished when the
 * next one starts, so what it changed has happened by then.
 */
export function momentOf(trace: readonly TraceEvent[], { line, nth }: Pick<StepPuzzle, 'line' | 'nth'>): number {
  let running = 0
  let done = 0
  for (const [i, event] of trace.entries()) {
    if (event.k !== 'line' || event.d !== 0) continue
    if (running === line && ++done === nth) return i
    running = event.l
  }
  return trace.length
}

/** Judge an answer. Guess and step were proved when they were made; the rest is run now. */
export async function judge(puzzle: Puzzle, answer: Answer, engine: Pick<Engine, 'run'>): Promise<Verdict> {
  if (puzzle.kind === 'guess' || puzzle.kind === 'step') {
    if (!('choice' in answer)) throw new Error(`that is no answer to ${puzzle.id}`)
    return { ok: answer.choice === puzzle.right, why: puzzle.options[answer.choice]?.why }
  }
  const code = codeOf(puzzle, answer)
  const report = await engine.run(puzzle.task, { code }, { trace: true })
  return { ok: report.ok, code, report }
}
