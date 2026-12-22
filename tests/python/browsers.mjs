// How the Python engine behaves in a real browser, opened from disk: how fast it is
// up, how fast it runs, how much memory it takes, and whether anything a player can
// type is able to hang it.
//
//   node tests/python/browsers.mjs [chromium] [firefox] [webkit]
//
// Prints its measurements, and leaves with an error when something does not hold.
import { execFileSync } from 'node:child_process'
import { buildLab, openLab, serveLab } from './lab.mjs'

const names = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit']

/** No program may keep the game waiting longer than this, on a busy laptop. */
const LONGEST = 15_000

/** Programs that never end, or want too much: [what it is, the code, how it must end, on which line]. */
const hostile = [
  ['an endless loop', 'n = 1\nwhile n > 0:\n    n += 1\n', 'TimeLimit', 2],
  ['one on a single line', 'while True: pass', 'TimeLimit', 1],
  ['one that catches everything', 'while True:\n    try:\n        n = 1\n    except:\n        pass\n', 'TimeLimit', 1],
  ['a list that chases its own tail', 'class Node:\n    def __init__(self, v):\n        self.v, self.next = v, None\n\nnode = Node(1)\nwhile node:\n    node.next = Node(2)\n    node = node.next\n', 'TimeLimit', 6],
  ['a list built from the front', 'class Node:\n    def __init__(self, next):\n        self.next = next\n\nhead = None\nwhile True:\n    head = Node(head)\n', 'TimeLimit', 6],
  ['a sum over far too much', 'print(sum(n for n in range(10 ** 9)))\n', 'TimeLimit', 1],
  ['sorting for ever', 'row = list(range(10 ** 6))\nfor i in range(1000):\n    row.sort(key=lambda n: -n)\n', 'TimeLimit', undefined],
  ['a power nobody can work out', 'print("go")\nx = 10 ** 10 ** 10\n', 'TimeLimit', 2],
  ['a pattern that never matches', 'import re\nprint(re.match("(a+)+$", "a" * 40 + "b"))\n', 'TimeLimit', 2],
  ['a long sum inside Python', 'print(sum(range(10 ** 11)))\n', 'TimeLimit', 1],
  ['endless printing', 'while True:\n    print("go")\n', 'OutputLimit', 2],
  ['endless recursion', 'def f(n):\n    return f(n + 1)\n\nf(0)\n', 'RecursionError', 2],
  ['recursion through a library', 'def f(n):\n    return sorted([n], key=f)\n\nf(0)\n', 'RecursionError', 2],
  ['recursion through repr', 'class A:\n    def __repr__(self):\n        return repr(self)\n\nprint(A())\n', 'RecursionError', 3],
  ['a list that doubles', 'row = [0]\nwhile True:\n    row = row + row\n', 'MemoryLimit', 3],
  ['a text of ten billion letters', 'x = "a" * 10 ** 10\n', 'MemoryLimit', 1],
]

const typical = {
  task: { id: 'typical', mode: 'function', checks: [3, 10, 50].map(n => ({ call: `total(list(range(${n})))`, want: n * (n - 1) / 2 })) },
  code: 'def total(row):\n    so_far = 0\n    for n in row:\n        so_far += n\n    return so_far\n',
}

const failures = []
const expect = (holds, words) => {
  if (!holds) failures.push(words)
}

/**
 * Megabytes that the browsers of this script use. WebKit's processes belong to the system, so it has no number.
 * What a crowded machine has moved out of memory is not counted, so take it as a hint.
 */
function memory() {
  const rows = execFileSync('ps', ['-axo', 'pid=,ppid=,rss='], { encoding: 'utf8' }).trim().split('\n').map(row => row.trim().split(/\s+/).map(Number))
  const family = new Set([process.pid])
  for (let size = 0; size < family.size;) {
    size = family.size
    for (const [pid, parent] of rows) if (family.has(parent)) family.add(pid)
  }
  return rows.reduce((sum, [pid, , size]) => sum + (family.has(pid) && pid !== process.pid ? size : 0), 0) / 1024
}

// ---- What runs in the page ----

/** Starts Python and does the same small task again and again. */
async function speed({ task, code }) {
  const time = async job => {
    const start = performance.now()
    const report = await job()
    return [performance.now() - start, report]
  }
  const many = async options => {
    const times = []
    for (let i = 0; i < 40; i++) times.push((await time(() => python.run(task, { code }, options)))[0])
    return times.sort((a, b) => a - b)[20]
  }
  // The size of Python's own memory travels with every answer.
  window.Worker = class extends Worker {
    constructor(...how) {
      super(...how)
      this.addEventListener('message', ({ data }) => { window.heap = data.heap ?? window.heap })
    }
  }
  const [cold] = await time(() => python.warm())
  const [again] = await time(() => python.warm())
  const [first, report] = await time(() => python.run(task, { code }))
  const plain = await python.run(task, { code }, { trace: false })
  return { cold, again, first, usual: await many(), untold: await many({ trace: false }), report, plain, heap: window.heap / 2 ** 20 }
}

/** Runs one hostile program, then a harmless one, and watches how long the page itself was ever stuck. */
async function survive(code) {
  let last = performance.now()
  let stuck = 0
  const watch = setInterval(() => {
    const now = performance.now()
    stuck = Math.max(stuck, now - last)
    last = now
  }, 10)
  const start = performance.now()
  const report = await python.run({ id: 'hostile', mode: 'stdout', checks: [{ want: '' }] }, { code })
  const ms = performance.now() - start
  const next = await python.run({ id: 'harmless', mode: 'function', checks: [{ call: 'f()', want: 1 }] }, { code: 'def f():\n    return 1\n' })
  clearInterval(watch)
  return { ms, stuck, error: report.checks[0]?.error, end: report.trace.at(-1), nextOk: next.ok }
}

/** stop(), and several runs asked for at once. */
async function order({ task, code }) {
  const kinds = reports => reports.map(report => report.error?.kind ?? (report.ok ? 'ok' : 'wrong'))
  const run = text => python.run(task, { code: text })
  const together = kinds(await Promise.all([run(code), run('def total(row):\n    return 0\n'), run('def'), run(code)]))
  const waiting = [run('while True: pass'), run(code), run(code)]
  await new Promise(resolve => setTimeout(resolve, 300))
  const start = performance.now()
  python.stop()
  const stopped = kinds(await Promise.all(waiting))
  const ms = performance.now() - start
  const after = await run(code)
  python.stop()
  python.stop()
  return { together, stopped, ms, after: kinds([after, await run(code)]) }
}

/** A page whose Python files are missing says so, and does not wait for ever. */
async function bare({ task, code }) {
  document.querySelectorAll('script[type="unlit/asset"]').forEach(tag => tag.remove())
  const warm = await python.warm().then(() => 'started', String)
  return { warm, kind: (await python.run(task, { code })).error?.kind }
}

// ---- One browser after the other ----

await buildLab()
const server = await serveLab()
for (const name of names) {
  const say = (what, words) => console.log(`  ${what.padEnd(32)} ${words}`)
  const ms = number => `${number.toFixed(number < 10 ? 1 : 0)} ms`
  console.log(`\n${name}`)

  const { browser, tab, problems } = await openLab(name)
  const before = memory()
  const { cold, again, first, usual, untold, report, plain, heap } = await tab.evaluate(speed, typical)
  say('start, from nothing', ms(cold))
  say('start, when it is up', ms(again))
  say('a small task', `${ms(first)} at first, then ${ms(usual)}, without its story ${ms(untold)}`)
  say('memory', `${heap.toFixed(0)} MB for Python${name === 'webkit' ? '' : `, ${(memory() - before).toFixed(0)} MB more for the whole browser`}`)
  expect(report.ok && report.trace.length > 20, `${name}: the small task fails: ${JSON.stringify(report).slice(0, 300)}`)
  expect(plain.ok && !plain.trace.length, `${name}: a run without a story is not the same`)
  expect(again < 50, `${name}: a second warm() takes ${ms(again)}`)

  const { together, stopped, ms: stopping, after } = await tab.evaluate(order, typical)
  say('stop()', ms(stopping))
  expect(`${together}` === 'ok,wrong,SyntaxError,ok', `${name}: four runs at once end as ${together}`)
  expect(`${stopped}` === 'Stopped,Stopped,Stopped' && stopping < 1000, `${name}: stopped runs end as ${stopped} after ${ms(stopping)}`)
  expect(`${after}` === 'ok,ok', `${name}: runs after stop() end as ${after}`)
  expect(!problems.length, `${name}: the page complained: ${problems}`)

  let stuck = 0
  for (const [what, code, kind, line] of hostile) {
    const result = await tab.evaluate(survive, code)
    const { error, end } = result
    stuck = Math.max(stuck, result.stuck)
    say(what, `${ms(result.ms).padStart(8)}  ${error?.kind} on line ${error?.line}`)
    expect(error?.kind === kind && (line === undefined || error.line === line), `${name}: ${what} ends as ${JSON.stringify(error)}`)
    expect(end?.k === 'err' && end.kind === error?.kind && end.l === error?.line, `${name}: the story of ${what} ends with ${JSON.stringify(end)}`)
    expect(result.ms < LONGEST, `${name}: ${what} takes ${ms(result.ms)}`)
    expect(result.nextOk, `${name}: after ${what} the next run fails`)
  }
  say('the page itself was stuck', `never longer than ${ms(stuck)}`)
  expect(stuck < 1000, `${name}: the page was stuck for ${ms(stuck)}`)
  await browser.close()

  const empty = await openLab(name)
  const missing = await empty.tab.evaluate(bare, typical)
  expect(missing.kind === 'Engine' && missing.warm !== 'started', `${name}: without its files it says ${JSON.stringify(missing)}`)
  await empty.browser.close()

  const served = await openLab(name, server.url)
  await served.tab.waitForFunction(() => 'python' in window)
  const { report: other, cold: slow } = await served.tab.evaluate(speed, typical)
  say('start, from a dev server', ms(slow))
  expect(other.ok && !served.problems.length, `${name}: from a dev server: ${JSON.stringify(other.error)} ${served.problems}`)
  await served.browser.close()
}
await server.close()

console.log(failures.length ? `\n${failures.join('\n')}` : '\nall as it should be')
process.exit(failures.length ? 1 : 0)
