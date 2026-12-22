/** The worker that Python lives in. index.ts starts it, watches it and throws it away when it hangs. */
import './classic'
import { boot, type Runtime } from './boot'
import { runDemo, runStory, runTask, type Progress } from './session'
import type { Check, DemoReport, RunError, RunReport, Submission, Task } from '../types'

export type Ask =
  | { start: Runtime }
  | { run: [task: Task, sub: Submission, trace: boolean] }
  | { demo: [code: string, check: Check | undefined, files: Record<string, string> | undefined] }
  | { story: [task: Task, sub: Submission, index: number] }

export type Tell =
  /** Python is up. The compiled runtime goes back to the page, so that the next worker starts faster. */
  | { ready: WebAssembly.Module }
  /** Without news it only says that the job is still in hand. */
  | { progress?: Progress }
  /** One TraceEvent as JSON, from a run that may never end. */
  | { event: string }
  | { done: RunReport | DemoReport | RunError | undefined; heap: number }
  | { broken: string }

const tell = (message: Tell) => postMessage(message)
let python: Awaited<ReturnType<typeof boot>>

async function answer(ask: Ask): Promise<Tell> {
  if ('start' in ask) {
    python = await boot(ask.start)
    return { ready: python.module }
  }
  const { driver, heap } = python
  const done =
    'run' in ask ? runTask(driver, ...ask.run, progress => tell({ progress }))
    : 'demo' in ask ? runDemo(driver, ...ask.demo, () => tell({ progress: undefined }))
    : runStory(driver, ...ask.story, event => tell({ event }), () => tell({ progress: undefined }))
  return { done, heap: heap() }
}

onmessage = async ({ data }: MessageEvent<Ask>) => {
  try {
    tell(await answer(data))
  } catch (error) {
    tell({ broken: String(error) })
  }
}
