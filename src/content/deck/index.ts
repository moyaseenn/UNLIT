/**
 * The lesson deck: 165 skills with their programs, checks and answers.
 *
 * Every JSON file here is written by tools/deck/extract.mjs. To change a word
 * or an answer, change tools/deck/fixes.mjs or tools/deck/answers/ and run that
 * again, never the JSON itself.
 *
 * A step is an engine Task with words around it. `Engine.run(taskOf(step), sub)`
 * judges a try. A worked example or a prediction runs through `Engine.demo` in
 * the step's own mode, and its text is everything on the screen followed, when
 * there is a call, by the value that call gives, written as Python writes it.
 *
 * The tracks are read one at a time, the first time something asks for them,
 * so the game starts without parsing five megabytes of text.
 */
import type { Mode, Submission, Task } from '../../engine/types'
import outlineRows from './outline.json'

/** CS 065, Git, CS 066, CS 067, then the three AI and maths tracks. */
export const tracks = ['py1', 'git', 'py2', 'java', 'ai', 'math', 'ml'] as const
export type Track = (typeof tracks)[number]

/** Steps 0 to 2 teach, 3 comes back days later, 4 is done alone, the rest are fresh versions of 0 to 4. */
export type Role = 'guided' | 'recall' | 'solo' | 'encore'

export interface Term {
  word: string
  meaning: string
}

/**
 * What happens on one line of the worked example, by line number from 0. A line
 * that can go more than one way says so for each way: the block is entered
 * (`in`), skipped (`past`) or finished (`done`), a function is called (`call`)
 * or comes back with its value (`back`).
 */
export type Note = string | { in?: string; past?: string; done?: string; call?: string; back?: string }

export interface Prediction {
  /** the question, where it is not simply "What will this code show on the screen?" */
  ask?: string
  code: string
  setup?: string
  call?: string
  /** how to run it, where that differs from the step */
  mode?: Mode
  /** three answers in a fixed order, so shuffle them before showing them */
  options: string[]
  right: number
  why: string
}

/**
 * Where a program with a planted fault first goes wrong, on its first check:
 * line `line` of `file` is about to run, `name` is `value`, and that is already
 * the wrong value. `when` names other values in the same call, for a line that
 * runs many times. Values are written the way Python writes them.
 */
export interface Watch {
  file: string
  line: number
  name: string
  value: string
  when: Record<string, string>
}

/** What a step and a practice problem have in common. */
interface Problem extends Task {
  name: string
  prompt: string
  hint?: string
  starter: string
  /** what is wrong with the starter, for repair tasks. It gives the task away. */
  fault?: string
  watch?: Watch
  /** complete programs that pass every check, the one to learn from first */
  answers: string[]
  /** beside `answers`: the project files each one changes */
  answerFiles?: Record<string, string>[]
}

export interface Step extends Problem {
  role: Role
  teach?: string
  example?: string
  exampleSetup?: string
  exampleCall?: string
  /** what the example shows */
  result?: string
  /** the error the example ends with, where that is the point of it */
  raises?: string
  /** the pieces of the example worth knowing by name */
  parts?: { code: string; says: string }[]
  /** one for each line of the example */
  notes?: Note[]
  predict?: Prediction
}

export interface Practice extends Problem {
  /** what the old course kept it for: extra help, a return visit, a placement or a closing problem */
  use: 'help' | 'recall' | 'place' | 'exit'
  /** believable mistakes, each of which fails at least one check */
  wrong: { slip: string; code: string; files?: Record<string, string> }[]
}

export interface Skill {
  id: string
  track: Track
  title: string
  terms: Term[]
  /** a question the skill answers */
  why: string
  /** how to think while solving it */
  reasoning: string
  steps: Step[]
  /** nine fresh problems, or none in the ai, math and ml tracks */
  practice: Practice[]
}

/** The deck at a glance, without loading any of it. */
export interface SkillOutline {
  id: string
  track: Track
  title: string
  steps: number
  practice: number
}

/** In the order the old course taught it, where the ten Git skills come in the middle of CS 065. */
export const outline = outlineRows as SkillOutline[]

const readers: Record<Track, () => Promise<{ default: string }>> = {
  py1: () => import('./py1.json?raw'),
  git: () => import('./git.json?raw'),
  py2: () => import('./py2.json?raw'),
  java: () => import('./java.json?raw'),
  ai: () => import('./ai.json?raw'),
  math: () => import('./math.json?raw'),
  ml: () => import('./ml.json?raw'),
}

const loaded = new Map<Track, Promise<Skill[]>>()

/** Every skill of one track, in teaching order. */
export function loadTrack(track: Track): Promise<Skill[]> {
  let skills = loaded.get(track)
  if (!skills) {
    // Text that is parsed on demand is several times quicker to start with
    // than the same data written out as JavaScript.
    skills = readers[track]().then(file => JSON.parse(file.default) as Skill[])
    loaded.set(track, skills)
  }
  return skills
}

/** One skill by its id, such as '65-loops'. */
export async function loadSkill(id: string): Promise<Skill> {
  const row = outline.find(skill => skill.id === id)
  const skill = row && (await loadTrack(row.track)).find(one => one.id === id)
  if (!skill) throw new Error(`There is no skill called ${id}.`)
  return skill
}

/** Everything, in the order of `outline`. */
export async function loadDeck(): Promise<Skill[]> {
  const skills = new Map((await Promise.all(tracks.map(loadTrack))).flat().map(skill => [skill.id, skill]))
  return outline.flatMap(row => skills.get(row.id) ?? [])
}

/** Only what an engine needs, which is also all that should be sent to a worker. */
export function taskOf(problem: Task): Task {
  const { id, mode, checks, starter, files, list, recursive, method, form, memberRule, exercise } = problem
  return { id, mode, checks, starter, files, list, recursive, method, form, memberRule, exercise }
}

/** A right answer in the shape an engine takes. The first one is the one to show. */
export function answerOf(problem: Step | Practice, which = 0): Submission {
  const code = problem.answers[which]
  if (code === undefined) throw new Error(`${problem.id} has no answer number ${which}.`)
  return { code, files: problem.answerFiles?.[which] }
}
