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

/** What happened between a program and whoever talks to it, in its order: a line it said, or what somebody typed into it. */
export type Turn = string | { typed: string }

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

/** Null when it holds. `at` is the slice being written, 0 the first: an old wish has to leave room for what came after it. */
export type Test = (run: Run, code: string, at: number) => Promise<Broken | null>

export interface Wish {
  /** a word or two for the small board beside the page, at most 12 letters */
  name: string
  /** in the owner's own words, at most 16 */
  says: string
  /** plain enough to build from: what, in which order, what happens at the edges. At most 40 words */
  job: string
  test: Test
}

/** Before anything is written: one night worked out by hand, and the player types what will come out. */
export interface Guess {
  /** the values that hang there while they think */
  night: Record<string, Json>
  /** and what somebody types into it on that night */
  typed?: string[]
  /** the owner asks, at most 18 words */
  asks: string
  /** what counts as right, letter for letter apart from capitals and spaces */
  want: string[]
  /** the same sum done aloud, for whoever got it wrong. At most 22 words */
  walk: string
  /** what really came, read off their own program once it runs on that night */
  came(ran: Ran): Json | undefined
}

/** One piece of the program, about a quarter of an hour. */
export interface Slice {
  /** the owner, when this piece comes up. At most 14 words */
  ask: string
  guess: Guess
  /** the light of an earlier house where the same idea was written, by its draft: '65-conditions/floor2'. Their own program from there is a better hint than anything we could say */
  from: {
    step: string
    /** what in it helps now, as a sentence of its own. It stands under the program */
    idea: string
    /** that idea is in a program when this is. Somebody may have found another way back then, and pointing at what isn't there only confuses */
    has: RegExp
    /** the lines of that house that show it, for whoever has it differently */
    code: string
  }
  wishes: Wish[]
  /** wishes from before, by their number from 1, that the owner no longer wants kept */
  drops?: number[]
  /** first a question about an evening they can work out by hand, then the steps by name, then the smallest piece that already does something. At most 30 words each */
  help: [string, string, string]
  /** a few lines about something else entirely, shown with the second help: for a shape no house before has shown, for instance one `if` under another */
  bit?: string
  /** whole programs that do everything up to here. The first is the plain one, the second goes another way */
  answers: [string, string, ...string[]]
  /** programs people really write. `wish` is the number, from 1, of the one it breaks */
  wrong: { code: string; wish: number; slip: string; /** the line that stands in the wrong place, when that's all it is: he has to find it by himself and say that it never got its turn, or too often (src/stage/turn.ts) */ turn?: number }[]
  /** the owner, when it runs. At most 12 words */
  done: string
  /** other evenings that go by once it holds, so it can be seen doing what was written */
  show?: Record<string, Json>[]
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
  /** the values hanging there: what each one is, what it is tonight, and where it can be turned to, from the least to the most */
  given: Record<string, { is: string; tonight: Json; turns: Json[] }>
  arrive: string
  slices: Slice[]
  /** once it works, the owner wants something different */
  change: Slice
  /**
   * Somebody talks to this program while it runs. They listen: what they type next depends on what it has said so far.
   * `lines` is everything it has printed, `said` what they've typed before, `piece` the newest one it can do, from 0. null when they've had enough and go.
   */
  talks?: { is: string; next(lines: string[], said: string[], piece: number): string | null }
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
