/** The worker that Java lives in. index.ts starts it, watches it and throws it away when it hangs. */
import { Compiler, type Files } from './compiler.ts'
import { Session, type Progress } from './session.ts'
import type { Check, DemoReport, Mode, RunError, RunReport, Submission, Task, TraceEvent } from '../types.ts'

export type Ask =
  | { start: Files }
  | { run: [task: Task, sub: Submission, trace: boolean] }
  | { demo: [mode: Mode, code: string, check: Check | undefined] }
  | { tale: [task: Task, sub: Submission, index: number] }

export type Tell =
  /** Java is up. The compiled compiler goes back to the page, so that the next worker starts faster. */
  | { ready: WebAssembly.Module }
  | { news: Progress | 'building' | 'running' }
  /** Steps of a program that may never end. */
  | { events: TraceEvent[] }
  | { done: RunReport | DemoReport | RunError | undefined }
  | { broken: string }

const tell = (message: Tell) => postMessage(message)
const news = (what: Progress | 'building' | 'running') => tell({ news: what })
let session: Session

/** The browser prepares the compiler's code as it is used. This uses the common parts once, before the player has to wait for it. */
const WARM_UP = `List<Integer> xs = new ArrayList<>(List.of(3, 1, 2));
Map<String, Integer> seen = new HashMap<>();
for (int x : xs) seen.put("n" + x, seen.getOrDefault("n" + x, 0) + 1);
System.out.println(xs + " " + seen);`

async function start(files: Files): Promise<void> {
  const compiler = await Compiler.start(files)
  session = new Session(compiler)
  tell({ ready: compiler.module })
  await session.demo('body', WARM_UP)
}

async function answer(ask: Exclude<Ask, { start: Files }>): Promise<Tell> {
  if ('run' in ask) return { done: await session.run(...ask.run, news) }
  if ('demo' in ask) return { done: await session.demo(...ask.demo, news) }
  return { done: await session.tale(...ask.tale, events => tell({ events }), news) }
}

/** One at a time, in the order they came: the warm-up may still be going when the first job arrives. */
let turn = Promise.resolve()
onmessage = ({ data }: MessageEvent<Ask>) => {
  turn = turn.then(async () => {
    try {
      if ('start' in data) await start(data.start)
      else tell(await answer(data))
    } catch (error) {
      tell({ broken: String(error) })
    }
  })
}
