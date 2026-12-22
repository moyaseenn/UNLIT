/**
 * A laptop that is busy with something else never makes a program look endless, and an endless one is still caught.
 * (Two players once pressed Enter on four plain lines and heard of 2 million: docs/research/real/busy-laptop.md)
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { explain } from '../../src/engine/explain'
import { endedIn } from '../../src/engine/explain/say'
import type { RunReport, Task } from '../../src/engine/types'
import type { Ask, Tell } from '../../src/engine/python/python.worker'
import { start } from './start'

// ------------------------------------------------------------------ the page's side, with workers we play ourselves
const hands = vi.hoisted(() => ({ plans: [] as ((ask: unknown, say: (tell: unknown) => void) => void)[], made: 0 }))
vi.mock('../../src/platform/assets', () => ({ assetBytes: async () => new ArrayBuffer(8), forgetAsset: () => {} }))
vi.mock('../../src/engine/python/python.worker?worker&inline', () => ({
  default: class {
    onmessage: ((e: { data: unknown }) => void) | null = null
    onerror = null
    private gone = false
    private readonly plan = hands.plans[Math.min(hands.made++, hands.plans.length - 1)]!
    postMessage(ask: unknown): void {
      const say = (data: unknown): void => { if (!this.gone) this.onmessage?.({ data }) }
      if (ask && typeof ask === 'object' && 'start' in ask) say({ ready: {} })
      else this.plan(ask, say)
    }
    terminate(): void { this.gone = true }
  },
}))

const task: Task = { id: 'busy', mode: 'stdout', checks: [{ want: 'SAILS ON' }] }
const right: RunReport = { ok: true, checks: [{ index: 0, ok: true, gotText: 'SAILS ON', wantText: 'SAILS ON' }], trace: [], traceIndex: 0, work: 1, ms: 1 }
const begun: RunReport = { ...right, ok: false, checks: [{ index: 0, ok: false, gotText: '', wantText: 'SAILS ON' }] }
type Plan = (ask: Ask, say: (tell: Tell) => void) => void
const later = (ms: number, done: () => void): void => void setTimeout(done, ms)

describe('a worker that is silent', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('window', globalThis) })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })
  async function run(plans: Plan[], ms: number): Promise<{ report: RunReport | undefined; workers: number }> {
    vi.resetModules()
    hands.made = 0
    hands.plans = plans as typeof hands.plans
    const { python } = await import('../../src/engine/python')
    let report: RunReport | undefined
    void python.run(task, { code: 'print("SAILS ON")' }).then(r => { report = r })
    await vi.advanceTimersByTimeAsync(ms)
    return { report, workers: hands.made }
  }

  test('may take as long as it likes to read a program: it has not begun, so it cannot be endless', async () => {
    const report: RunReport = { ok: false, checks: [], error: { kind: 'SyntaxError', message: 'invalid syntax', line: 3 }, trace: [], traceIndex: 0, work: 0, ms: 0 }
    const { report: got, workers } = await run([(_, say) => later(15_000, () => say({ done: report, heap: 0 }))], 16_000)
    expect(got).toEqual(report)
    expect(workers).toBe(1)
    const second = await run([() => {}, (_, say) => later(40_000, () => say({ done: report, heap: 0 }))], 62_000)
    expect(second.report).toEqual(report)
  })

  test('gets a second worker, and nobody hears of it when that one comes back', async () => {
    const lost: Plan = (_, say) => say({ progress: { report: begun, judged: false } })
    const fine: Plan = (ask, say) => {
      if ('story' in ask) { say({ event: JSON.stringify({ k: 'line', l: 1, d: 0 }) }); later(300, () => say({ done: undefined, heap: 0 })) } else later(300, () => say({ done: right, heap: 0 }))
    }
    const { report, workers } = await run([lost, fine], 7000)
    expect(report).toEqual(right)
    expect(workers).toBe(2)
  })

  test('is told of only when the second one hangs on the same line, with the line and the true time', async () => {
    const lost: Plan = (_, say) => say({ progress: { report: begun, judged: false } })
    const hangs: Plan = (ask, say) => { if ('story' in ask) for (const l of [1, 2]) say({ event: JSON.stringify({ k: 'line', l, d: 0 }) }) }
    const { report } = await run([lost, hangs], 14_000)
    expect(report?.checks[0]?.error).toMatchObject({ kind: 'TimeLimit', line: 2, detail: { step: '8' } })
    const { say } = explain({ task, code: 'print("go")\nx = 10 ** 10 ** 10', report: report!, lang: 'python' })
    expect(say).toBe('I was at line 2 for 8 seconds, and it was still not done. So I stopped.')
  })

  test('that never says a word is a busy laptop, and not her code', async () => {
    const { report } = await run([() => {}], 120_000)
    expect(report?.error?.kind).toBe('Busy')
    expect(explain({ task, code: 'print("SAILS ON")', report: report!, lang: 'python' }).say).toMatch(/It was not your code/)
  })

  test('is not given up while it gives signs of life', async () => {
    const slow: Plan = (_, say) => {
      say({ progress: { report: begun, judged: false } })
      for (let t = 500; t < 30_000; t += 500) later(t, () => say({ progress: undefined }))
      later(30_000, () => say({ done: right, heap: 0 }))
    }
    const { report, workers } = await run([slow], 31_000)
    expect(report).toEqual(right)
    expect(workers).toBe(1)
  })
})

// ------------------------------------------------------------------ the clock inside of Python
describe('the clock', () => {
  let python: Awaited<ReturnType<typeof start>>
  beforeAll(async () => { python = await start() })
  /** From now on the laptop is away for so many seconds at every second look at the clock, until it has been away for `all` of them. */
  const away = (seconds: number, all: number): void => void python.machine.runPython(`
import unlit.limits as limits
from time import perf_counter as real
class Busy:
    lost = looks = 0
    def __call__(self):
        self.looks += 1
        if self.looks % 2 == 0 and self.lost < ${all}:
            self.lost += ${seconds}
        return real() + self.lost
limits.perf_counter = Busy()`)
  afterEach(() => void python.machine.runPython('import unlit.limits as limits\nfrom time import perf_counter\nlimits.perf_counter = perf_counter'))
  const LOOP = 'total = 0\nfor n in range(30000):\n    total += n\nprint(total)'

  test('does not count what the laptop does with somebody else', () => {
    away(0.9, 12)
    expect(python.run(LOOP, { checks: [{ want: '449985000' }] })).toMatchObject({ ok: true })
  })

  test('still ends a loop that never ends, and says how many lines really ran', () => {
    away(0.9, 12)
    const error = python.run('while True: pass', { checks: [{ want: '' }] }).checks[0]!.error!
    expect(error).toMatchObject({ kind: 'TimeLimit', line: 1 })
    expect(endedIn(error)).toMatch(/^was still going after [\d.,]+( million)? lines$/)
    away(0.9, 1e9) // nothing but interruptions: the wall ends it
    const report = python.run('while True: pass', { checks: [{ want: '' }] }), told = report.checks[0]!.error!
    const lines = Number(/after ([\d,]+) lines/.exec(told.message)?.[1]?.replaceAll(',', '') ?? 0)
    expect(lines).toBeLessThanOrEqual(report.work)
    expect(endedIn(told)).not.toMatch(/2 million/)
  })
})

test('what is said about an endless program is what the engine counted', () => {
  const said = (message: string): string => endedIn({ kind: 'TimeLimit', message })
  expect(said('still running after 2,000,000 lines')).toBe('was still going after 2 million lines')
  expect(said('still running after 1,234,567 lines')).toBe('was still going after 1.2 million lines')
  expect(said('still running after 312,345 lines')).toBe('was still going after 312,345 lines')
  expect(said('still running after 16 seconds')).toBe('was still going after 16 seconds')
  expect(said('anything else')).toBe('went on and on')
})
