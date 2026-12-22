/** Everything these tests type, in one list, and what the engine says to it in Node. */
import { demo, lampsOf, run } from '../../src/engine/git/core'
import type { DemoReport, RunReport, Submission, Task } from '../../src/engine/types'
import { taskOf } from '../../src/content/deck'
import { cases } from './cases'
import { problems, steps } from './play'
import { right, wrong } from './tries'

interface Try {
  kind: 'answer' | 'start' | 'mistake' | 'other spelling' | 'wrong try'
  task: Task
  sub: Submission
  passes: boolean
}

const taskFor = (exercise: string): Task => ({ id: exercise, mode: 'git', checks: [], exercise })

export const tries: Try[] = [
  ...problems.flatMap((problem): Try[] => {
    const task = taskOf(problem)
    return [
      ...problem.answers.map((code): Try => ({ kind: 'answer', task, sub: { code }, passes: true })),
      { kind: 'start', task, sub: { code: problem.starter }, passes: false },
      ...('wrong' in problem ? problem.wrong : []).map(({ code }): Try => ({ kind: 'mistake', task, sub: { code }, passes: false })),
    ]
  }),
  ...right.map(([exercise, code]): Try => ({ kind: 'other spelling', task: taskFor(exercise), sub: { code }, passes: true })),
  ...wrong.map(([exercise, code]): Try => ({ kind: 'wrong try', task: taskFor(exercise), sub: { code }, passes: false })),
]

/** Lines that only show something: the worked examples, the questions, and the lines the real Git was asked. */
export const shows: [exercise: string, code: string][] = [
  ...steps.flatMap(step => (step.example ? [[step.exercise!, step.example] as [string, string], [step.exercise!, step.predict!.code] as [string, string]] : [])),
  ...cases.map(([exercise, before, line]): [string, string] => [exercise, before ? `${before}\n${line}` : line]),
]

export const exercises = problems.map(problem => problem.exercise!)

/** The same questions a page asks, answered without one. */
export async function inNode(): Promise<{ runs: RunReport[]; demos: DemoReport[]; lamps: ReturnType<typeof lampsOf>[] }> {
  const runs: RunReport[] = []
  const demos: DemoReport[] = []
  for (const { task, sub } of tries) runs.push(await run(task, sub))
  for (const [exercise, code] of shows) demos.push(await demo(exercise, code))
  return { runs, demos, lamps: exercises.map(lampsOf) }
}
