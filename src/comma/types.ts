/**
 * What somebody writes down so that Comma can be taught one idea, and what a
 * program tells when it runs. Only shapes, no code.
 *
 * To write a new idea, start from ideas/at-least.ts, which explains every part.
 * `node tools`-free check: tests/comma/ideas.test.ts says what is still missing.
 */

/** One thing to run: a call like `fare(10)`, or names set first, like `crates = [3, 7]`. */
export type Run = string

/**
 * Phrases, separated by commas, small or big letters. `{more}` stands for every
 * phrase of that name in words/groups.ts. Endings do not matter: `pay` finds
 * `pays` and `paid`. Never write "not" in front of a phrase, that is worked out.
 */
export type Phrases = string

/** A wrong program he may write, because somebody could think so. */
export type Slip = {
  code: string
  /** What is wrong with it, in plain words. */
  slip: string
  /** How many of ten people have it, by feeling. He starts with the likeliest. */
  likely: number
  /** A run that gives it away. */
  shows: Run
}

/** The start of a sentence that the player ends. Ends are short, so they have their own words. */
export type Start = {
  says: string
  /** Ends that make it true, and ends that make it false. */
  yes: Phrases
  no: Phrases
}

export type Job = {
  /** What somebody needs from him, at most two short sentences. */
  wish: string
  right: string
  /** In the job he is taught with: up to twelve. In a fresh one: only the slip this idea is about. */
  slips: Slip[]
  /** Runs of every kind, 6 to 12. The wall judges with them. */
  runs: Run[]
  rule: Start
  why: Start
}

/** What a right explanation says. There are always two of them: what is so, and why. */
export type Claim = {
  /** The open question that gets it. */
  asks: string
  /** Does the question ask about his program as he wrote it, or about how it should be? */
  about: 'mine' | 'right'
  /** He asks which one, so naming the right one is the answer. */
  which?: boolean
  /** What is true of the right program, and what is true of his. */
  right: Phrases
  mine: Phrases
  /** What is true of both, and what is true of neither. */
  always?: Phrases
  never?: Phrases
  /** True, but not enough. The question gets the rest. */
  half?: { says: Phrases; asks: string }[]
}

export type Idea = {
  /** The skill it is about, as in src/content/skills. */
  id: string
  /** What he wants to be able to do, in his words. */
  wants: string
  /** The job he is taught with. Its likeliest slip is what this idea is about. */
  job: Job
  /** Two or more jobs with the same idea in other clothes. At the end he does two of them alone. */
  fresh: Job[]
  rule: Claim
  why: Claim
  /** Whom or what it is about. "He", "it" and saying nobody at all count as well. */
  who: Phrases
  /** Whom it is not about. What is said of them is set aside, and "only" them means: not him. */
  others: Phrases
  /** Words that say which program somebody is talking about: the right one, or his. */
  ways: { right: Phrases; mine: Phrases }
  /** Words that only say what to type. He can copy that, but it tells him nothing. */
  fix: Phrases
  /** What he says when he has it. */
  got: string
}

/** One step of a program, to walk through it: a name got a value, a line asked yes or no, a function gave something back. */
export type Step = { line: number; kind: 'holds' | 'asks' | 'gives'; name?: string; is: string }

/** What came out of a run: what you would see, or the kind of error that stopped it ('TimeLimit' if it never ends). */
export type Ran = { out: string; error?: string; steps: Step[] }

/** Whatever can run Python. The game hands in its real engine (engine.ts). */
export type Runner = { run(code: string, run: Run): Promise<Ran> }
