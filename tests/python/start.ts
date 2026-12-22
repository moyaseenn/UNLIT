/** The real driver.py in the real Pyodide, without a browser around it, for tests that look at details. */
import { fileURLToPath } from 'node:url'
import { loadPyodide } from 'pyodide'
import { vi } from 'vitest'
import { install } from '../../src/engine/python/boot'
import { runDemo, runTask } from '../../src/engine/python/session'
import type { Check, Task, TraceEvent } from '../../src/engine/types'

// Python takes a moment to start, and some tests let a program run into its limits. A busy machine needs far longer.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 400_000 })

export async function start() {
  const machine = await loadPyodide({
    stdLibURL: fileURLToPath(new URL('../../public/assets/pyodide/python_stdlib.zip', import.meta.url)),
    env: { PYTHONHASHSEED: '0' },
    stdout: () => {},
    stderr: () => {},
  })
  const driver = install(machine)
  return {
    driver,
    /** Python itself, for tests that change something in it */
    machine,
    /** Runs a task. The text of a program is the first thing one wants to read, so it comes first. */
    run: (code: string, task: Partial<Task> & { checks: Check[] }, files?: Record<string, string>) =>
      runTask(driver, { id: 'test', mode: task.checks.some(check => check.call) ? 'function' : 'stdout', ...task }, { code, files }, true),
    demo: (code: string, check?: Check, files?: Record<string, string>) => runDemo(driver, code, check, files),
  }
}

const quote = (text: string) => JSON.stringify(text)

/** An event in a few words. How deep it is shows as dots in front. `code` is there to show what a `calc` worked out. */
function inWords(event: TraceEvent, code: string): string {
  const part = 'c0' in event ? code.split('\n')[event.l - 1]?.slice(event.c0, event.c1) : ''
  const file = 'file' in event && event.file ? ` of ${event.file}` : ''
  switch (event.k) {
    case 'line': return `line ${event.l}${file}`
    case 'set': return `${event.n} = ${event.v.r}`
    case 'del': return `del ${event.n}`
    case 'read': return `reads ${part}: ${event.v.r}`
    case 'calc': return `works out ${part}: ${event.v.r}`
    case 'out': return `prints ${quote(event.s)}`
    case 'ask': return `asks ${quote(event.s)} and gets ${quote(event.reply)}`
    case 'call': return `calls ${event.fn}(${event.args.map(([name, val]) => `${name}=${val.r}`).join(', ')}) at line ${event.l}${file}`
    case 'ret': return `${event.fn} gives ${event.v.r}`
    case 'test': return `test: ${event.yes ? 'yes' : 'no'}`
    case 'err': return `${event.kind} at line ${event.l}${file}: ${event.msg}`
    case 'repo': return 'a repository'
  }
}

/** A story as rows of text. Without `details` it leaves out what was read and worked out inside the lines. */
export function retell(trace: TraceEvent[], code = '', details = false): string[] {
  return trace
    .filter(event => details || (event.k !== 'read' && event.k !== 'calc'))
    .map(event => '. '.repeat('d' in event ? event.d : 0) + inWords(event, code))
}
