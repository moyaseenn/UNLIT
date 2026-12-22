/**
 * A build: a whole program from an empty page, for somebody who wants it. It
 * stands at the end of a street for several evenings and grows a piece at a time.
 *
 * Nobody says letter by letter what has to come out. The owner has wishes, and a
 * wish is something that has to hold on every night there could be. So what the
 * program says is up to whoever writes it, and whether it works is not.
 *
 * `tools/words/builds.mts` tries every build: each answer grants its wishes, each
 * wrong program breaks the one it says, and no slice is already done before it starts.
 */
import type { Json } from '../engine/types'
import type { OwnerLook, Uses } from './town'

/** What is different from one night to the next: values that hang there first, and what people type. */
export interface Night {
  values?: Record<string, Json>
  /** or the lines that hang them up, the way a job's own nights are written */
  setup?: string
  typed?: string[]
}

/** What the program did on one night. */
export interface Ran {
  out: string
  /** the lines it said, empty ones at the end left out */
  lines: string[]
  /** every value each name had, one after another, the one that hung there first included */
  names: Record<string, Json[]>
}

/** Runs the program once. A program that stops with an error ends the test, nobody has to look for that. */
export type Run = (night: Night) => Promise<Ran>

/** The night that shows a wish doesn't hold, and what he should have done there. */
export interface Broken {
  night: Night
  /** at most 18 words */
  says: string
  /** what to do about it, for those who ask why: what the sign or the lanterns need, never the finished line. At most 30 words */
  why?: string
}

/** Null when it holds. */
export type Test = (run: Run, code: string) => Promise<Broken | null>

export interface Wish {
  /** in the owner's own words, at most 16 */
  says: string
  /** plain enough to build from: what, in which order, what happens at the edges. At most 40 words */
  job: string
  test: Test
}

/** One piece of the program, about a quarter of an hour. */
export interface Slice {
  /** the owner, when this piece comes up. At most 14 words */
  ask: string
  wishes: Wish[]
  /** wishes from before, by their number from 1, that the owner no longer wants kept */
  drops?: number[]
  /** one night walked through by hand, then the steps by name, then the smallest piece that already does something. At most 30 words each */
  help: [string, string, string]
  /** whole programs that do everything up to here. The first is the plain one, the second goes another way */
  answers: [string, string, ...string[]]
  /** programs people really write. `wish` is the number, from 1, of the one it breaks */
  wrong: { code: string; wish: number; slip: string }[]
  /** the owner, when it runs. At most 12 words */
  done: string
}

export interface BuildPlan {
  id: string
  title: string
  /** what stands there, for whoever draws it */
  kind: string
  owner: { name: string; look: OwnerLook; habit: string }
  /** about how many lines the finished program has */
  lines: number
  uses: Uses
  /** the values hanging there: what each one is, and where it can be turned to. The first is tonight's */
  given: Record<string, { is: string; turns: Json[] }>
  arrive: string
  slices: Slice[]
  /** once it works, the owner wants something different */
  change: Slice
  /** what the other player can do with it on their own laptop */
  toy: string
  /** a smaller program of the same kind, the very last help */
  sister: { code: string; says: string }
  lit: string
}

/** Every slice, the change included, in the order they come. */
export const slicesOf = (b: BuildPlan): Slice[] => [...b.slices, b.change]

/** The wishes that count while slice `n` is being written, with their number from 1. */
export function wishesAt(b: BuildPlan, n: number): { no: number; wish: Wish; fresh: boolean }[] {
  const all: { no: number; wish: Wish; fresh: boolean }[] = []
  const gone = new Set<number>()
  slicesOf(b).slice(0, n + 1).forEach((s, i) => {
    s.drops?.forEach(d => gone.add(d))
    for (const wish of s.wishes) all.push({ no: all.length + 1, wish, fresh: i === n })
  })
  return all.filter(w => !gone.has(w.no))
}
