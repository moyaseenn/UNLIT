/** The worker that Git lives in. index.ts starts it and throws it away. */

import type { DemoReport, RunReport, Submission, Task } from '../types'
import { demo, lampsOf, run } from './core'
import type { Lamp } from './goals'

export type Question =
  | { run: [task: Task, sub: Submission, trace: boolean] }
  | { demo: [exercise: string | undefined, code: string] }
  | { lamps: [exercise: string] }

export type Ask = { id: number; question: Question }
export type Tell = { id: number } & ({ done: RunReport | DemoReport | Lamp[] } | { broken: string })

// isomorphic-git packs its objects through a Blob when it finds this class. On a
// page opened from the disk, Safari lets no worker read a Blob, so the library
// has to use the packer it brings along.
Object.assign(globalThis, { CompressionStream: undefined })

const answer = async (question: Question) =>
  'run' in question ? run(...question.run) : 'demo' in question ? demo(...question.demo) : lampsOf(...question.lamps)

onmessage = async ({ data: { id, question } }: MessageEvent<Ask>) => {
  const tell = (what: Tell): void => postMessage(what)
  try {
    tell({ id, done: await answer(question) })
  } catch (error) {
    tell({ id, broken: String(error) })
  }
}
