/**
 * Turns one seed into puzzles and proves each of them by running it: the right
 * answer is whatever the program really prints, holes have to matter, the
 * shuffled lines have to fail, the planted mistake has to fail and its fix has
 * to pass. Anything that does not hold up comes back as a problem in words.
 */
import { seeded, type Level, type MothKind, type PackedCheck, type PackedRow, type PackedStem, MOTHS } from '../../src/play/puzzles.ts'
import type { Check, Mode } from '../../src/engine/types.ts'
import type { Seed, Spot } from './seed.ts'
import { answerTrouble, codeTrouble, LIMITS, wordTrouble } from './words.ts'

export interface Ran {
  out: string
  err: { kind: string; message: string; line: number | null } | null
  value?: Check['want']
}
export interface Step {
  line: number
  names: Record<string, string>
}
/** What the factory needs from a language, whatever runs it. */
export interface Runner {
  run(mode: Mode, code: string, check: Check, more: Seed['more']): Promise<Ran>
  passes(mode: Mode, code: string, checks: Check[], more: Seed['more']): Promise<boolean>
  orders(mode: Mode, lines: string[], checks: Check[], more: Seed['more']): Promise<{ ways: number; tried: number; good: number[][] }>
  /** what every name holds each time a line finishes; null where that cannot be told */
  steps(mode: Mode, code: string, check: Check): Promise<Step[] | null>
}

export interface Made {
  seed: Seed
  stem: PackedStem
  problems: string[]
}

/** The program a guess shows: a function needs a line that uses it. */
export function shownCode(mode: Mode, code: string, call: string | undefined): string {
  return mode === 'function' && call ? `${code}\nprint(${call})` : code
}
export function shownMode(mode: Mode): Mode {
  return mode === 'function' ? 'stdout' : mode
}

const trimmed = (s: string) => s.replace(/\s+$/, '')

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

const clamp = (n: number, lo: number, hi: number) => Math.round(Math.min(hi, Math.max(lo, n)))
const levelFor = (n: number, two: number, three: number): Level => (n < two ? 1 : n < three ? 2 : 3)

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

export async function make(seed: Seed, index: number, mode: Mode, runner: Runner): Promise<Made> {
  const problems: string[] = []
  const say = (what: string) => problems.push(`${seed.at} ${seed.lesson}/${index} ${what}`)
  const { code } = seed
  const lines = code.split('\n')
  const rows: PackedRow[] = []
  const rng = seeded(`${seed.lesson}/${index}`)
  const turn = index + seed.lesson.length

  // Checks: the reference program says what is wanted.
  const asked = Array.from({ length: Math.max(seed.calls.length, seed.given.length, 1) }, (_, i): Check => {
    const setup = seed.given[i] ?? seed.given[0] ?? ''
    const call = seed.calls[i] ?? seed.calls[0]
    if (call === undefined) return { setup }
    return { setup, call: mode === 'members' && !/[;}]$/.test(call) ? `System.out.println(${call});` : call }
  })
  const checks: Check[] = []
  for (const c of asked) {
    const r = await runner.run(mode, code, c, seed.more)
    if (r.err) say(`the program itself stops: ${r.err.kind} ${r.err.message} with ${c.setup ?? ''} ${c.call ?? ''}`)
    const want = mode === 'function' ? r.value : trimmed(r.out)
    if (want === undefined || want === '') say(`says nothing with ${c.setup ?? ''} ${c.call ?? ''}`)
    checks.push({ ...(c.setup ? { setup: c.setup } : {}), ...(c.call ? { call: c.call } : {}), want: want ?? null })
  }
  // What a player types is shown in a place of its own, so it takes no room beside the program.
  const typed = mode === 'java-file' || /^#/.test(checks[0]?.setup ?? '')
  const around = [typed ? '' : checks[0]?.setup, mode === 'members' ? checks[0]?.call : ''].filter(t => t).join('\n')
  for (const t of codeTrouble(code, around)) say(t)

  // Guess. The distractors are what the program would say if a line meant what
  // people think it means, so they are run too unless they are written out.
  const shown = shownCode(mode, code, checks[0]?.call)
  const first = { ...checks[0] }
  const guessCheck = mode === 'function' ? { setup: first.setup } : first
  const actual = await runner.run(shownMode(mode), shown, guessCheck, seed.more)
  const steps = await runner.steps(shownMode(mode), shown, guessCheck)
  const effort = steps?.length || lines.length
  if (seed.why) {
    const wrong: [string, string][] = seed.wrong.map(w => [w.text, w.why])
    for (const t of seed.tricks) {
      if (!t.why) continue
      const other = lines.map((l, i) => (i === t.line - 1 ? t.text : l)).join('\n')
      const r = await runner.run(shownMode(mode), shownCode(mode, other, checks[0]?.call), guessCheck, seed.more)
      if (r.err) say(`trick on line ${t.line} stops with ${r.err.kind}: ${r.err.message}`)
      else wrong.push([trimmed(r.out), t.why])
    }
    if (wrong.length !== 2) say(`${wrong.length} wrong answers, need 2`)
    else {
      const { options, at } = deal([trimmed(actual.out), seed.why], wrong, turn, rng)
      for (const t of answerTrouble(options.map(o => o[0]), at)) say(`guess: ${t}: ${JSON.stringify(options.map(o => o[0]))}`)
      for (const [, why] of options) for (const t of wordTrouble(why, LIMITS.whyWords)) say(`guess: ${t}: ${why}`)
      if (shown.split('\n').length > LIMITS.lines) say('guess: too many lines')
      const level = seed.level ?? levelFor(lines.length + effort * 0.5, 7, 15)
      rows.push(['g', level, clamp(9 + 1.5 * lines.length + 0.8 * effort, 10, 45), at, ...options])
    }
  }

  // Step. Nothing to write by hand: the trace knows what each name held when.
  if (steps?.length && !seed.no.has('step')) {
    const row = stepRow(steps, seed, turn, rng)
    if (row) rows.push(row)
  }

  if (seed.mends.length || seed.tricks.some(t => t.slip) || !seed.no.has('order')) {
    if (seed.job) for (const t of wordTrouble(seed.job, LIMITS.jobWords)) say(`job: ${t}`)
  }

  // Mend. Every fill in `near` has to fail, or the hole does not matter.
  for (const spots of seed.mends) {
    const holes = spots.map(s => ({ line: s.line, col: place(lines[s.line - 1] ?? '', s), fit: fitOf(s), near: s.near }))
    if (!seed.job) say('mend without a job')
    if (holes.some(h => h.col < 0)) {
      say(`hole not found: ${spots.map(s => `${s.line} ${s.fit}`).join(', ')}`)
      continue
    }
    const right = holes.map(h => h.fit)
    let failing = 0
    for (const [i, h] of holes.entries()) {
      const good: string[] = []
      for (const near of new Set(h.near)) {
        const fills = right.with(i, near)
        if (near === h.fit || await runner.passes(mode, fill(code, holes, fills), checks, seed.more)) say(`mend: "${near}" passes in line ${h.line}`)
        else good.push(near)
      }
      failing += good.length
    }
    if (await runner.passes(mode, fill(code, holes, right.map(() => '')), checks, seed.more)) say('mend: works with the holes left open')
    if (failing < 3) say(`mend: only ${failing} wrong fills fail`)
    const size = lines.length + 4 * (holes.length - 1) + right.join('').length / 6
    rows.push(['m', seed.level ?? levelFor(size, 5, 9), clamp(9 + 1.2 * lines.length + 8 * holes.length, 12, 55),
      ...holes.map((h): [number, number, string, ...string[]] => [h.line, h.col, h.fit, ...h.near])])
  }

  // Order.
  if (lines.length >= 4 && lines.length <= 9 && !seed.no.has('order') && seed.job) {
    const { ways, tried, good } = await runner.orders(mode, lines, checks, seed.more).catch((e: Error) => {
      say(`order: ${e.message.slice(0, 80)}`)
      return { ways: 0, tried: 0, good: [] }
    })
    if (!ways) say('order: no order passes')
    if (seed.extra !== undefined) {
      for (let at = 0; at <= lines.length; at++) {
        if (await runner.passes(mode, lines.toSpliced(at, 0, seed.extra).join('\n'), checks, seed.more)) say(`order: the extra line does no harm at ${at + 1}`)
      }
      for (const t of codeTrouble(seed.extra)) say(`order: ${t}`)
    }
    if (ways > 8 && ways > tried / 12) say(`order: ${ways} of ${tried} orders pass, too loose`)
    const all = seed.extra === undefined ? lines : [...lines, seed.extra]
    const wins = new Set(good.map(g => g.map(i => lines[i]).join('\n')))
    let start: number[] | null = null
    for (let i = 0; i < 400 && !start; i++) {
      const placed = shuffled(all.map((_, k) => k), rng)
      const own = placed.filter(k => k < lines.length)
      const moved = own.filter((k, at) => lines[k] !== lines[at]).length
      if (moved < lines.length * 0.6 || lines[own[0]!] === lines[0]) continue
      if (wins.has(own.map(k => lines[k]).join('\n'))) continue
      const text = (ks: number[]) => ks.map(k => all[k]!).join('\n')
      if (await runner.passes(mode, text(own), checks, seed.more) || await runner.passes(mode, text(placed), checks, seed.more)) continue
      start = placed
    }
    if (!start) say('order: no shuffle that fails')
    else {
      const n = lines.length + (seed.extra === undefined ? 0 : 1)
      const row: PackedRow = ['o', seed.level ?? levelFor(n, 5, 7), clamp(8 + 5 * n, 15, 60), ways, start.map(k => k.toString(16)).join('')]
      if (seed.extra !== undefined) row.push(seed.extra)
      rows.push(row)
    }
  }

  // Hunt.
  for (const t of seed.tricks) {
    if (!t.slip) continue
    if (!seed.job) say('hunt without a job')
    if (!(t.moth! in MOTHS)) say(`hunt: no such moth ${t.moth}`)
    if (await runner.passes(mode, lines.map((l, i) => (i === t.line - 1 ? t.text : l)).join('\n'), checks, seed.more)) say(`hunt: line ${t.line} "${t.text.trim()}" passes`)
    for (const w of wordTrouble(t.slip, LIMITS.slipWords)) say(`hunt: ${w}: ${t.slip}`)
    for (const w of codeTrouble(t.text)) say(`hunt: ${w}`)
    rows.push(['h', seed.level ?? levelFor(lines.length, 4, 7), clamp(13 + 3 * lines.length, 15, 60), t.line, t.text, t.moth as MothKind, t.slip])
  }

  const packed = checks.map(({ setup, call, want }): PackedCheck => [setup ?? '', call ?? '', want!])
  const { more } = seed
  return {
    seed, problems,
    stem: { lesson: seed.lesson, mode, ...(seed.job ? { job: seed.job } : {}), code, checks: packed, ...(Object.keys(more).length ? { more } : {}), rows },
  }
}

/**
 * "Line 3 has finished for the second time. What does total hold?" The wrong
 * answers are what the same name held a moment earlier or later, or what a
 * neighbour holds, which is what people mix up when they lose their place.
 */
function stepRow(steps: Step[], seed: Seed, turn: number, rng: () => number): PackedRow | null {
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
      if (wrong.length < 2) continue
      const total = steps.filter(t => t.line === s.line).length
      // Best in the middle of a loop, on a name that keeps changing.
      const score = changes.length * 2 + (nth > 1 ? 3 : 0) + (nth < total ? 2 : 0) + (was !== undefined ? 2 : 0) - (nth > 4 ? 4 : 0)
      picks.push({ line: s.line, nth, name, right: now, wrong: wrong.slice(0, 2), score })
    }
  })
  if (!picks.length) return null
  const best = picks.reduce((a, b) => (b.score > a.score ? b : a))
  if (best.score < 4) return null
  const why = best.nth === 1 ? `Line ${best.line} put it there.` : `Line ${best.line} has run ${best.nth} times by now, and this is what it left.`
  const { options, at } = deal([best.right, why], best.wrong, turn + 1, rng)
  const level: Level = seed.level ?? (best.nth === 1 ? 1 : best.nth === 2 ? 2 : 3)
  return ['s', level, clamp(12 + 6 * best.nth, 12, 40), at, best.line, best.nth, best.name, ...options]
}
