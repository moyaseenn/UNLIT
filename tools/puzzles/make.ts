/**
 * Turns one seed into puzzles and proves each of them by running it: the right
 * answer is whatever the program really prints, holes have to matter, the
 * shuffled lines have to fail, the planted mistake has to fail and its fix has
 * to pass. Anything that does not hold up comes back as a problem in words.
 * How a puzzle reads is not looked at here, that is for rules.ts.
 */
import { seeded, shown, times, type Level, type MothKind, type PackedCheck, type PackedRow, type PackedStem } from '../../src/play/puzzles.ts'
import type { Check, Mode } from '../../src/engine/types.ts'
import { mentions, within } from './reply.ts'
import type { Seed, Spot, Trick } from './seed.ts'
import { answerTrouble } from './words.ts'

export interface Ran {
  /** for Git, only the reply to the last line */
  out: string
  err: { kind: string; message: string; line: number | null } | null
  value?: Check['want']
}
export interface Passed {
  ok: boolean
  /** the checks that failed; Git has only one, so it does not say */
  caught?: number[]
  /** it was still running long after it should have been done */
  endless?: boolean
}
export interface Step {
  line: number
  names: Record<string, string>
}
/** What the factory needs from a language, whatever runs it. */
export interface Runner {
  run(mode: Mode, code: string, check: Check, more: Seed['more']): Promise<Ran>
  passes(mode: Mode, code: string, checks: Check[], more: Seed['more']): Promise<Passed>
  orders(mode: Mode, lines: string[], checks: Check[], more: Seed['more']): Promise<{ ways: number; tried: number; good: number[][] }>
  /** what every name holds each time a line finishes; null where that cannot be told */
  steps(mode: Mode, code: string, check: Check, more: Seed['more']): Promise<Step[] | null>
}

export interface Made {
  seed: Seed
  stem: PackedStem
  /** how much each puzzle asks for: what there is to read and to hold in the head */
  effort: Map<PackedRow, number>
  problems: string[]
}

/** Everything the makers of the five kinds share while they work on one seed. */
interface Bench {
  seed: Seed
  mode: Mode
  runner: Runner
  lines: string[]
  checks: Check[]
  /** differs from seed to seed, so the right answer moves around */
  turn: number
  rng: () => number
  effort: Made['effort']
  say(problem: string): void
  attempt(lines: readonly string[]): Promise<Passed>
  /** the same for something every player will see, which had better come to an end */
  play(lines: readonly string[]): Promise<Passed>
}

const trimmed = (s: string) => s.replace(/\s+$/, '')
const clamp = (n: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, n)))
/** Stands in a row until grade() knows the rest of its lesson. */
const UNGRADED: Level = 1

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

/** Three choices in a fixed but arbitrary order. */
function deal(right: [string, string], wrong: [string, string][], turn: number, rng: () => number): { options: [string, string][]; at: number } {
  const at = turn % 3
  const options = shuffled(wrong, rng)
  options.splice(at, 0, right)
  return { options, at }
}

/**
 * Gives the puzzles of one lesson their levels. A level compares a puzzle with
 * the others of its lesson and kind, so any level can be dealt anywhere on the
 * road, from the first word on a sign to the last forest.
 */
export function grade(lesson: readonly Made[]): void {
  const all = lesson.flatMap(m => [...m.effort])
  for (const kind of new Set(all.map(([row]) => row[0]))) {
    const own = all.filter(([row]) => row[0] === kind).sort((a, b) => a[1] - b[1])
    own.forEach(([row], i) => { row[1] = (1 + Math.floor((3 * (i + 0.5)) / own.length)) as Level })
  }
}

export async function make(seed: Seed, index: number, mode: Mode, runner: Runner): Promise<Made> {
  const problems: string[] = []
  const bench: Bench = {
    seed, mode, runner, lines: seed.code.split('\n'), checks: [], effort: new Map(),
    turn: index + seed.lesson.length, rng: seeded(`${seed.lesson}/${index}`),
    say: what => problems.push(`${seed.at} ${seed.lesson}/${index} ${what}`),
    attempt: lines => runner.passes(mode, lines.join('\n'), bench.checks, seed.more),
    async play(lines) {
      const played = await bench.attempt(lines)
      if (lines.some(l => /\bRandom\(\)/.test(l))) bench.say('leaves it to luck, and luck may be right')
      if (played.endless) bench.say(`runs on and on: ${lines.filter(l => !bench.lines.includes(l)).join(' / ')}`)
      return played
    },
  }
  bench.checks = await (mode === 'git' ? goalsOf(bench) : checksOf(bench))

  const rows = [...await guessAndStep(bench), ...await mends(bench), ...await order(bench), ...await hunts(bench)]
  const checks = bench.checks.map(({ setup, call, want }): PackedCheck =>
    want === undefined ? [setup ?? ''] : [setup ?? '', call ?? '', want])
  return {
    seed, problems, effort: bench.effort,
    stem: { lesson: seed.lesson, mode, ...(seed.job ? { job: seed.job } : {}), code: seed.code, checks, ...(Object.keys(seed.more).length ? { more: seed.more } : {}), rows },
  }
}

/** The program itself says what is wanted. */
async function checksOf({ seed, mode, runner, say }: Bench): Promise<Check[]> {
  const asked = Array.from({ length: Math.max(seed.calls.length, seed.given.length, 1) }, (_, i): Check => {
    const setup = seed.given[i] ?? seed.given[0] ?? ''
    const call = seed.calls[i] ?? seed.calls[0]
    if (call === undefined) return { setup }
    return { setup, call: mode === 'members' && !/[;}]$/.test(call) ? `System.out.println(${call});` : call }
  })
  const checks: Check[] = []
  for (const c of asked) {
    const with_ = `with ${c.setup ?? ''} ${c.call ?? ''}`
    const r = await runner.run(mode, seed.code, c, seed.more)
    if (r.err) say(`the program itself stops: ${r.err.kind} ${r.err.message} ${with_}`)
    const want = mode === 'function' ? r.value : trimmed(r.out)
    if (want === undefined || want === '') say(`says nothing ${with_}`)
    checks.push({ ...(c.setup ? { setup: c.setup } : {}), ...(c.call ? { call: c.call } : {}), want: want ?? null })
  }
  return checks
}

/** Git's goals belong to its exercise. All a puzzle adds is a sentence about how the folder starts. */
async function goalsOf({ seed, attempt, say }: Bench): Promise<Check[]> {
  const checks: Check[] = [{ setup: seed.given[0] ?? '' }]
  if (seed.job && !(await attempt([seed.code])).ok) say('the commands do not reach the goals')
  return checks
}

/**
 * Guess: the wrong answers are what the program would say if a line meant what
 * people think it means, so they are run too unless they are written out.
 */
async function guessAndStep(bench: Bench): Promise<PackedRow[]> {
  const { seed, mode, runner, lines, checks, turn, rng, effort, say } = bench
  const rows: PackedRow[] = []
  const show = (code: string) => shown(mode, code, checks[0]!, seed.more.exercise)
  const run = (code: string) => {
    const s = show(code)
    return runner.run(s.mode, s.code, s.check, seed.more)
  }
  const { code, check, mode: as } = show(seed.code)
  const steps = await runner.steps(as, code, check, seed.more)
  const moments = steps?.length || lines.length
  if (seed.why) {
    const actual = await run(seed.code)
    const wrong: [string, string][] = seed.wrong.map(w => [w.text, w.why])
    for (const t of seed.tricks) {
      if (!t.why) continue
      const r = await run(swapped(lines, t).join('\n'))
      if (r.err) say(`trick on line ${t.line} stops with ${r.err.kind}: ${r.err.message}`)
      else wrong.push([trimmed(r.out), t.why])
    }
    const right = mode === 'git' ? partOf(actual, bench) : trimmed(actual.out)
    if (wrong.length !== 2) say(`${wrong.length} wrong answers, need 2`)
    else {
      const { options, at } = deal([right, seed.why], wrong, turn, rng)
      const row: PackedRow = ['g', UNGRADED, clamp(9 + 1.5 * lines.length + 0.8 * moments, 10, 45), at, ...options]
      effort.set(row, lines.length + moments * 0.5)
      rows.push(row)
    }
  }
  // Step. Nothing to write by hand: the trace knows what each name held when.
  if (steps?.length && !seed.no.has('step')) {
    const row = stepRow(bench, steps)
    if (row) rows.push(row)
  }
  return rows
}

/** Git talks a lot, so an answer is a piece of its last reply. It has to be in there, and the wrong ones may not. */
function partOf({ out, err }: Ran, { seed, lines, say }: Bench): string {
  if (err && err.line !== lines.length) say(`guess: line ${err.line} already stops: ${err.message}`)
  if (!within(out, seed.says)) say(`guess: ${JSON.stringify(seed.says)} is not in the reply ${JSON.stringify(out)}`)
  for (const { text } of seed.wrong) if (mentions(out, text)) say(`guess: ${JSON.stringify(text)} is in the reply too`)
  return seed.says
}

const swapped = (lines: readonly string[], { line, text }: Trick) => lines.with(line - 1, text)

function place(line: string, spot: Spot): number {
  // "w#2" is the second w on the line.
  const [, fit, n] = /^(.*?)(?:#(\d))?$/.exec(spot.fit) ?? []
  let at = -1
  for (let i = 0; i < Number(n ?? 1); i++) at = line.indexOf(fit!, at + 1)
  return at
}
const fitOf = (spot: Spot) => spot.fit.replace(/#\d$/, '')

export function fill(code: string, spots: { line: number; col: number; fit: string }[], fills: string[]): string {
  const lines = code.split('\n')
  // From the right, so that earlier columns stay where they are.
  for (let i = spots.length - 1; i >= 0; i--) {
    const { line, col, fit } = spots[i]!
    const l = lines[line - 1]!
    lines[line - 1] = l.slice(0, col) + fills[i]! + l.slice(col + fit.length)
  }
  return lines.join('\n')
}

/** The holes as written, and two of them at once where enough of the program is left to read. */
function holed({ seed, lines }: Bench): Spot[][] {
  const single = seed.mends.filter(spots => spots.length === 1).map(spots => spots[0]!)
  const first = single[0]
  const other = single.find(spot => spot.line !== first?.line)
  if (!first || !other || lines.length < 5 || single.length < seed.mends.length) return seed.mends
  return [...seed.mends, [first, other].sort((a, b) => a.line - b.line)]
}

/** Mend. Every fill in `near` has to fail, or the hole does not matter. */
async function mends(bench: Bench): Promise<PackedRow[]> {
  const { seed, lines, attempt, play, effort, say } = bench
  const rows: PackedRow[] = []
  for (const spots of holed(bench)) {
    const holes = spots.map(s => ({ line: s.line, col: place(lines[s.line - 1] ?? '', s), fit: fitOf(s), near: s.near }))
    if (holes.some(h => h.col < 0)) {
      say(`hole not found: ${spots.map(s => `${s.line} ${s.fit}`).join(', ')}`)
      continue
    }
    const right = holes.map(h => h.fit)
    const works = async (fills: string[]) => (await play([fill(seed.code, holes, fills)])).ok
    for (const [i, h] of holes.entries()) {
      for (const near of h.near) if (await works(right.with(i, near))) say(`mend: "${near}" passes in line ${h.line}`)
    }
    if ((await attempt([fill(seed.code, holes, right.map(() => ''))])).ok) say('mend: works with the holes left open')
    const row: PackedRow = ['m', UNGRADED, clamp(9 + 1.2 * lines.length + 8 * holes.length, 12, 55),
      ...holes.map((h): [number, number, string, ...string[]] => [h.line, h.col, h.fit, ...h.near])]
    effort.set(row, lines.length + 4 * (holes.length - 1) + right.join('').length / 6)
    rows.push(row)
  }
  return rows
}

/**
 * Order. Git's answers are short, so there three lines are enough as long as a
 * fourth one hangs between them that does not belong.
 */
async function order({ seed, mode, runner, lines, checks, rng, effort, attempt, say }: Bench): Promise<PackedRow[]> {
  const { extra } = seed
  const fewest = mode === 'git' && extra !== undefined ? 3 : 4
  if (seed.no.has('order') || !seed.job || lines.length < fewest || lines.length > 9) return []
  const { ways, tried, good } = await runner.orders(mode, lines, checks, seed.more).catch((e: Error) => {
    say(`order: ${e.message.slice(0, 80)}`)
    return { ways: 0, tried: 0, good: [] }
  })
  if (!ways) say('order: no order passes')
  if (extra !== undefined) {
    for (let at = 0; at <= lines.length; at++) {
      if ((await attempt(lines.toSpliced(at, 0, extra))).ok) say(`order: the extra line does no harm at ${at + 1}`)
    }
  }
  if (ways > 8 && ways > tried / 12) say(`order: ${ways} of ${tried} orders pass, too loose`)
  const all = extra === undefined ? lines : [...lines, extra]
  const wins = new Set(good.map(g => g.map(i => lines[i]).join('\n')))
  let start: number[] | null = null
  for (let i = 0; i < 400 && !start; i++) {
    const placed = shuffled(all.map((_, k) => k), rng)
    const own = placed.filter(k => k < lines.length)
    const moved = own.filter((k, at) => lines[k] !== lines[at]).length
    if (moved < lines.length * 0.6 || lines[own[0]!] === lines[0]) continue
    const as = (ks: number[]) => ks.map(k => all[k]!)
    if (wins.has(as(own).join('\n')) || (await attempt(as(own))).ok) continue
    // Somebody will run it as it hangs, and then something has to happen.
    const { ok, endless } = await attempt(as(placed))
    if (!ok && !endless) start = placed
  }
  if (!start) {
    say('order: no shuffle that fails')
    return []
  }
  const secs = clamp(8 + 5 * all.length, 15, 60)
  const hung = start.map(k => k.toString(16)).join('')
  const row: PackedRow = extra === undefined ? ['o', UNGRADED, secs, ways, hung] : ['o', UNGRADED, secs, ways, hung, extra]
  // Every further way to do it is one more way to be right.
  effort.set(row, all.length - Math.min(ways, 8) / 10)
  return [row]
}

/** Mistakes that catch the eye, and mistakes that only show when somebody follows the values. */
const LOUD = new Set(['quote', 'name', 'space', 'case', 'form', 'type'])
const QUIET = new Set(['edge', 'lost', 'start', 'logic', 'early', 'nest'])

async function hunts({ seed, lines, checks, play, effort, say }: Bench): Promise<PackedRow[]> {
  const rows: PackedRow[] = []
  for (const t of seed.tricks) {
    if (!t.slip) continue
    const { ok, caught = [] } = await play(swapped(lines, t))
    if (ok) say(`hunt: line ${t.line} "${t.text.trim()}" passes`)
    const some = caught.length && caught.length < checks.length ? [caught.join('')] as const : [] as const
    const row: PackedRow = ['h', UNGRADED, clamp(13 + 3 * lines.length, 15, 60), t.line, t.text, t.moth as MothKind, t.slip, ...some]
    effort.set(row, lines.length + (QUIET.has(t.moth!) ? 1 : LOUD.has(t.moth!) ? -1 : 0))
    rows.push(row)
  }
  return rows
}

/**
 * "Line 3 has finished for the second time. What does total hold?" The wrong
 * answers are what the same name held a moment earlier or later, or what a
 * neighbour holds, which is what people mix up when they lose their place.
 */
function stepRow({ lines, turn, rng, effort }: Bench, steps: Step[]): PackedRow | null {
  interface Pick { line: number; nth: number; name: string; right: string; wrong: [string, string][]; score: number }
  const picks: Pick[] = []
  const names = new Set(steps.flatMap(s => Object.keys(s.names)))
  const nths = new Map<number, number>()
  steps.forEach((s, i) => {
    const nth = (nths.get(s.line) ?? 0) + 1
    nths.set(s.line, nth)
    for (const name of names) {
      const was = steps[i - 1]?.names[name]
      const now = s.names[name]
      if (now === undefined || was === now || now.length > 24) continue
      const told = `\`${name}\``
      const changes = steps.map(t => t.names[name]).filter((v, k, all) => v !== undefined && v !== all[k - 1]) as string[]
      const later = steps.slice(i + 1).map(t => t.names[name]).find(v => v !== undefined && v !== now)
      const other = Object.entries(s.names).find(([k, v]) => k !== name && v !== now && v !== was && v !== later && v.length <= 24)
      const wrong: [string, string][] = []
      const add = (text: string | undefined, why: string) => {
        if (text !== undefined && text !== now && text.length <= 24 && !wrong.some(w => w[0] === text)) wrong.push([text, why])
      }
      add(was, `That is what ${told} held before this line ran.`)
      add(later, `That comes later. ${told} is not there yet.`)
      if (other) add(other[1], `That is \`${other[0]}\`, not ${told}.`)
      add(changes[0], `That is where ${told} started.`)
      add(changes.at(-1), `That is ${told} at the very end.`)
      // Often there is a better moment, where the right answer does not stick out.
      if (wrong.length < 2 || answerTrouble([now, wrong[0]![0], wrong[1]![0]], 0, 'stdout').length) continue
      const total = steps.filter(t => t.line === s.line).length
      // Best in the middle of a loop, on a name that keeps changing.
      const score = changes.length * 2 + (nth > 1 ? 3 : 0) + (nth < total ? 2 : 0) + (was !== undefined ? 2 : 0) - (nth > 4 ? 4 : 0)
      picks.push({ line: s.line, nth, name, right: now, wrong: wrong.slice(0, 2), score })
    }
  })
  if (!picks.length) return null
  const best = picks.reduce((a, b) => (b.score > a.score ? b : a))
  if (best.score < 4) return null
  const why = best.nth === 1 ? `Line ${best.line} put it there.` : `Line ${best.line} has run ${times(best.nth)} by now, and this is what it left.`
  const { options, at } = deal([best.right, why], best.wrong, turn + 1, rng)
  const row: PackedRow = ['s', UNGRADED, clamp(12 + 6 * best.nth, 12, 40), at, best.line, best.nth, best.name, ...options]
  effort.set(row, lines.length + 2 * (best.nth - 1))
  return row
}
