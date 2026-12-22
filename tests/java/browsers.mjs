// How the Java engine behaves in a real browser, opened from disk: how big it is, how
// fast it is up, how fast it compiles and runs, and whether anything a player can type
// is able to hang it.
//
//   node tests/java/browsers.mjs [chromium] [firefox] [webkit]
//
// Prints its measurements, and leaves with an error when something does not hold.
import { execFileSync } from 'node:child_process'
import { loadavg } from 'node:os'
import { buildLab, openLab, serveLab } from './lab.mjs'

const names = process.argv.length > 2 ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit']

/** No program may keep the game waiting longer than this, on a busy laptop. */
const LONGEST = 40_000

/** Programs that never end, or want too much: [what it is, the lines, how it must end, on which line]. */
const hostile = [
  ['an endless loop', 'int n = 1;\nwhile (n > 0) {\n    n = 1;\n}', 'TimeLimit', 2],
  ['one on a single line', 'while (true);', 'TimeLimit', 1],
  ['one that catches everything', 'while (true) {\n    try {\n        int n = 1;\n    } catch (Throwable t) {\n    }\n}', 'TimeLimit', 1],
  ['a list built from the front', 'record Node(int v, Node next) {}\nNode head = null;\nwhile (true) {\n    head = new Node(1, head);\n}', 'TimeLimit', 3],
  ['a sum over far too much', 'System.out.println("go");\nSystem.out.println(java.util.stream.LongStream.range(0, 1000000000000L).sum());', 'TimeLimit', 2],
  ['sorting for ever', 'List<Integer> xs = new ArrayList<>();\nfor (int i = 0; i < 200000; i++) xs.add(i);\nfor (int i = 0; i < 1000; i++) {\n    Collections.shuffle(xs);\n    Collections.sort(xs);\n}', 'TimeLimit', undefined],
  ['a power nobody can work out', 'System.out.println("go");\nSystem.out.println(new java.math.BigInteger("7").pow(100000000).bitLength());', 'TimeLimit', 2],
  ['a pattern that never matches', 'System.out.println("go");\nSystem.out.println(("a".repeat(60) + "b").matches("(a+)+"));', 'TimeLimit', 2],
  ['endless printing', 'while (true) {\n    System.out.println("go");\n}', 'OutputLimit', 2],
  ['endless recursion', 'class Down {\n    int go(int n) { return go(n + 1); }\n}\nnew Down().go(1);', 'StackOverflowError', 2],
  ['recursion through a library', 'class Down {\n    void go(int n) { List.of(1, 2).forEach(x -> go(n + 1)); }\n}\nnew Down().go(1);', 'StackOverflowError', 2],
  ['two lists inside each other', 'List<Object> a = new ArrayList<>();\nList<Object> b = new ArrayList<>(List.of(a));\na.add(b);\nSystem.out.println(a);', 'StackOverflowError', 4],
  ['a text that doubles', 'String s = "abc";\nwhile (true) {\n    s = s + s;\n}', 'MemoryLimit', 3],
  ['a text of two billion letters', 'String s = "a".repeat(2000000000);', 'MemoryLimit', 1],
]

const typical = {
  task: { id: 'typical', mode: 'members', checks: [3, 10, 50].map(n => ({ call: `System.out.println(total(${n}));`, want: `${(n * (n + 1)) / 2}` })) },
  code: 'static int total(int n) {\n    int sum = 0;\n    for (int i = 1; i <= n; i++) {\n        sum += i;\n    }\n    return sum;\n}\n',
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

/** Starts Java and does the same small task again and again. A comment makes it a new program each time, or the engine would remember it. */
async function speed({ task, code }) {
  const time = async job => {
    const start = performance.now()
    const report = await job()
    return [performance.now() - start, report]
  }
  const many = async options => {
    const times = []
    for (let i = 0; i < 12; i++) times.push((await time(() => java.run(task, { code: `${code}// ${i} ${options?.trace}` }, options)))[0])
    return times.sort((a, b) => a - b)[6]
  }
  const [cold] = await time(() => java.warm())
  const [again] = await time(() => java.warm())
  const [first, report] = await time(() => java.run(task, { code }))
  const [known] = await time(() => java.run(task, { code }))
  const [mistake] = await time(() => java.run(task, { code: code.replace('sum += i;', 'sum += j;') }))
  const plain = await java.run(task, { code }, { trace: false })
  return { cold, again, first, known, mistake, usual: await many(), untold: await many({ trace: false }), report, plain }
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
  const report = await java.run({ id: 'hostile', mode: 'body', checks: [{ want: '' }] }, { code })
  const ms = performance.now() - start
  const next = await java.run({ id: 'harmless', mode: 'body', checks: [{ want: '1' }] }, { code: 'System.out.println(1);' })
  const after = performance.now() - start - ms
  clearInterval(watch)
  const { error, gotText } = report.checks[0] ?? {}
  return { ms, after, stuck, error, gotText, truncated: report.truncated, events: report.trace.length, end: report.trace.at(-1), nextOk: next.ok }
}

/** stop(), and several runs asked for at once. */
async function order({ task, code }) {
  const kinds = reports => reports.map(report => report.error?.kind ?? (report.ok ? 'ok' : 'wrong'))
  const run = text => java.run(task, { code: text })
  const together = kinds(await Promise.all([run(code), run('static int total(int n) { return 0; }'), run('static int'), run(code)]))
  const waiting = [run('static int total(int n) { while (true); }'), run(code), run(code)]
  await new Promise(resolve => setTimeout(resolve, 300))
  const start = performance.now()
  java.stop()
  const stopped = kinds(await Promise.all(waiting))
  const ms = performance.now() - start
  const after = await run(code)
  const back = performance.now() - start
  java.stop()
  java.stop()
  return { together, stopped, ms, back, after: kinds([after, await run(code)]) }
}

/** A page whose Java files are missing says so, and does not wait for ever. */
async function bare({ task, code }) {
  document.querySelectorAll('script[type="unlit/asset"]').forEach(tag => tag.remove())
  const warm = await java.warm().then(() => 'started', String)
  return { warm, kind: (await java.run(task, { code })).error?.kind }
}

// ---- One browser after the other ----

const say = (what, words) => console.log(`  ${what.padEnd(32)} ${words}`)
const ms = number => `${number.toFixed(number < 10 ? 1 : 0)} ms`

console.log('what it adds to the game')
const sizes = Object.entries(await buildLab())
const mega = bytes => `${(bytes / 1e6).toFixed(2)} MB`
for (const [part, [raw, small]] of sizes) say(part, `${mega(raw)}, ${mega(small)} gzipped`)
const files = sizes.slice(1)
say('all files of Java', `${mega(files.reduce((sum, [, [raw]]) => sum + raw, 0))}, ${mega(files.reduce((sum, [, [, small]]) => sum + small, 0))} gzipped`)

const server = await serveLab()
for (const name of names) {
  const { browser, open, problems } = await openLab(name)
  console.log(`\n${name} ${browser.version()}, on a laptop with a load of ${loadavg()[0].toFixed(0)}`)
  const tab = await open()
  const before = memory()
  const { cold, again, first, known, mistake, usual, untold, report, plain } = await tab.evaluate(speed, typical)
  say('start, from nothing', ms(cold))
  say('start, when it is up', ms(again))
  say('a small task, three checks', `${ms(first)} at first, then ${ms(usual)}, without its story ${ms(untold)}`)
  say('the same code once more', ms(known))
  say('a mistake javac finds', ms(mistake))
  if (name !== 'webkit') say('memory', `${(memory() - before).toFixed(0)} MB more for the whole browser`)
  expect(report.ok && report.trace.length > 10, `${name}: the small task fails: ${JSON.stringify(report).slice(0, 300)}`)
  expect(plain.ok && !plain.trace.length, `${name}: a run without a story is not the same`)
  expect(again < 50, `${name}: a second warm() takes ${ms(again)}`)

  const { together, stopped, ms: stopping, back, after } = await tab.evaluate(order, typical)
  say('stop()', `${ms(stopping)}, and the next answer ${ms(back)} after it`)
  expect(`${together}` === 'ok,wrong,Compile,ok', `${name}: four runs at once end as ${together}`)
  expect(`${stopped}` === 'Stopped,Stopped,Stopped' && stopping < 1000, `${name}: stopped runs end as ${stopped} after ${ms(stopping)}`)
  expect(`${after}` === 'ok,ok', `${name}: runs after stop() end as ${after}`)
  expect(!problems.length, `${name}: the page complained: ${problems}`)

  let stuck = 0
  for (const [what, code, kind, line] of hostile) {
    const result = await tab.evaluate(survive, code)
    const { error, end } = result
    stuck = Math.max(stuck, result.stuck)
    say(what, `${ms(result.ms).padStart(8)}  ${error?.kind} on line ${error?.line}: ${error?.message || 'no words'}, ${result.events} events, next answer after ${ms(result.after)}`)
    expect(error?.kind === kind && (line === undefined || error.line === line), `${name}: ${what} ends as ${JSON.stringify(error)}`)
    expect(end?.k === 'err' && end.kind === error?.kind && end.l === error?.line, `${name}: the story of ${what} ends with ${JSON.stringify(end)}`)
    expect(result.ms < LONGEST, `${name}: ${what} takes ${ms(result.ms)}`)
    expect(result.nextOk, `${name}: after ${what} the next run fails`)
  }
  say('the page itself was stuck', `never longer than ${ms(stuck)}`)
  expect(stuck < 1000, `${name}: the page was stuck for ${ms(stuck)}`)
  await browser.close()

  const empty = await openLab(name)
  const missing = await (await empty.open()).evaluate(bare, typical)
  expect(missing.kind === 'Engine' && missing.warm !== 'started', `${name}: without its files it says ${JSON.stringify(missing)}`)
  await empty.browser.close()

  const served = await openLab(name, server)
  const other = await served.open()
  await other.waitForFunction(() => 'java' in window)
  const { report: same, cold: slow } = await other.evaluate(speed, typical)
  say('start, from a dev server', ms(slow))
  expect(same.ok && !served.problems.length, `${name}: from a dev server: ${JSON.stringify(same.error)} ${served.problems}`)
  await served.browser.close()
}
await server.close()

console.log(failures.length ? `\n${failures.join('\n')}` : '\nall as it should be')
process.exit(failures.length ? 1 : 0)
