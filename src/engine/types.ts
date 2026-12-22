/**
 * The contract every language engine fulfils.
 *
 * All three engines (Python, Java, Git) run inside the browser, so the game is
 * the same on any laptop. The stage never knows which language is running: it
 * hands over a Task and a Submission, and gets back a RunReport plus a stream of
 * TraceEvents that Glim acts out on the player's own lines.
 */

export type Lang = 'python' | 'java' | 'git'
export type Mode = 'stdout' | 'function' | 'body' | 'members' | 'java-file' | 'git'
export type Json = null | boolean | number | string | Json[] | { [k: string]: Json }

/** One try at the player's program with one set of values. One lamp on the building. */
export interface Check {
  /** python: code run before the player's. java: code placed before `call`, or stdin for 'java-file'. git: a sentence. */
  setup?: string
  /** the expression (python) or statements (java) that use the player's code */
  call?: string
  /** stdout modes: the exact text. function mode: the value. git: unused */
  want?: Json
  label?: string
}

export interface Task {
  /** '65-loops/0', '65-loops/b3' for the practice bank */
  id: string
  mode: Mode
  checks: Check[]
  starter?: string
  /** multi-file Python projects; the player's main file is 'flight.py' and is not in here */
  files?: Record<string, string>
  /** a tuple is refused where the task asks for a list */
  list?: boolean
  /** the player's function has to call itself */
  recursive?: boolean
  /** a named technique the structure lessons require (see engine/python) */
  method?: string
  /** 'java-file' shape rule, and 'members' shape rule */
  form?: string
  memberRule?: string
  /** git scenario id */
  exercise?: string
}

export interface Submission {
  code: string
  files?: Record<string, string>
}

/** A value small enough to draw as a lantern. */
export interface Val {
  t: 'int' | 'float' | 'str' | 'bool' | 'none' | 'list' | 'tuple' | 'dict' | 'set' | 'obj' | 'fn' | 'other'
  /** how the language writes it, clipped to 120 characters */
  r: string
  /** same number = same object, so two names on one list can be shown sharing it */
  id?: number
  /** first 16 items of a list, tuple or set */
  xs?: Val[]
  /** first 12 pairs of a dict, or the fields of an object */
  kv?: [string, Val][]
  /** full length when there are more items than sent */
  n?: number
  /** class name of an object */
  cls?: string
  /** a small function that a night brings along: what stands behind its `return` */
  does?: string
}

/**
 * What happened, in order. The stage plays these one at a time.
 * `l` is a 1-based line in the player's code. `d` is call depth, 0 at the top.
 */
export type TraceEvent =
  | { k: 'line'; l: number; d: number; file?: string }
  | { k: 'set'; n: string; v: Val; d: number }
  | { k: 'del'; n: string; d: number }
  /** a name was looked up: which lantern Glim read. c0..c1 is where the name stands in the line */
  | { k: 'read'; n: string; v: Val; l: number; c0: number; c1: number; d: number }
  /** part of a line was worked out: characters c0..c1 became v. Inner parts come first */
  | { k: 'calc'; l: number; c0: number; c1: number; v: Val; d: number }
  | { k: 'out'; s: string }
  | { k: 'ask'; s: string; reply: string }
  | { k: 'call'; fn: string; l: number; d: number; args: [string, Val][]; file?: string }
  | { k: 'ret'; fn: string; v: Val; d: number }
  | { k: 'test'; l: number; yes: boolean; d: number }
  | { k: 'err'; l?: number; kind: string; msg: string; file?: string }
  | { k: 'repo'; repo: RepoView }

export interface RunError {
  /**
   * 'NameError', 'SyntaxError', 'IndentationError', 'TimeLimit', 'MemoryLimit', 'OutputLimit', 'Compile', …
   * Three are never the player's: 'Engine' (we broke), 'Busy' (the laptop had no time for us), 'Stopped' (somebody pressed a key).
   */
  kind: string
  /** the runtime's own words, first line only, no paths */
  message: string
  line?: number
  col?: number
  endCol?: number
  file?: string
  /** machine-readable extras for the explainer, e.g. { name: 'totl', near: 'total' } */
  detail?: Record<string, string>
}

export interface CheckResult {
  index: number
  ok: boolean
  /** stdout modes: the text. function mode: the value as JSON when it has one */
  got?: Json
  /** how to show it to a person */
  gotText: string
  wantText: string
  /** what a function task printed on the side */
  printed?: string
  error?: RunError
}

export interface RunReport {
  ok: boolean
  checks: CheckResult[]
  /** the code never ran at all: syntax, compile, wrong shape, engine trouble */
  error?: RunError
  /** every value is right but a required technique is missing; plain words */
  rule?: { message: string; line?: number }
  /** events for the check worth watching: the first one that failed, else the first */
  trace: TraceEvent[]
  traceIndex: number
  /** the trace was cut because the program ran for very long */
  truncated?: boolean
  /** lines executed over all checks, for the "lightest code" record */
  work: number
  ms: number
}

export interface DemoReport {
  out: string
  error?: RunError
  trace: TraceEvent[]
  truncated?: boolean
}

export interface Engine {
  readonly lang: Lang
  /** load the runtime; safe to call many times */
  warm(): Promise<void>
  /** run a task's checks */
  run(task: Task, sub: Submission, opts?: { trace?: boolean }): Promise<RunReport>
  /** run code with no checks: worked examples, predictions, the free-play roof */
  demo(mode: Mode, code: string, check?: Check, files?: Record<string, string>): Promise<DemoReport>
  /** kill whatever is running and get ready for the next run */
  stop(): void
}

/** What a repository looks like after a command, for the git lessons. */
export interface RepoView {
  branch: string | null
  /** oldest first */
  commits: { id: string; parents: string[]; msg: string; who: 'you' | 'mate' }[]
  /** branch name -> commit id, 'origin/main' included */
  refs: Record<string, string>
  files: { name: string; state: 'clean' | 'changed' | 'staged' | 'both' | 'new' | 'conflict' | 'gone' }[]
  merging?: boolean
  note?: string
}
