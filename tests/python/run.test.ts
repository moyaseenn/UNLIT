/** Runs and their verdicts: what is compared, what each check gets for itself, and what stops a program. */
import { beforeAll, describe, expect, onTestFinished, test } from 'vitest'
import type { Task } from '../../src/engine/types'
import { runTask, type Progress } from '../../src/engine/python/session'
import { retell, start } from './start'

let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => {
  python = await start()
})

const DOUBLE = 'def double(n):\n    return n * 2\n'
const twice = { checks: [{ call: 'double(2)', want: 4 }, { call: 'double("ab")', want: 'abab' }] }

describe('verdicts', () => {
  test('a function that is right', () => {
    const report = python.run(DOUBLE, twice)
    expect(report).toMatchObject({ ok: true, traceIndex: 0, work: 4 })
    expect(report.checks).toEqual([
      { index: 0, ok: true, got: 4, gotText: '4', wantText: '4' },
      { index: 1, ok: true, got: 'abab', gotText: "'abab'", wantText: "'abab'" },
    ])
  })

  test('the story is that of the first check that fails', () => {
    const report = python.run('def double(n):\n    print(n)\n    return n + 2\n', twice)
    expect(report).toMatchObject({ ok: false, traceIndex: 1 })
    expect(report.checks).toMatchObject([
      { ok: true, printed: '2\n' },
      { ok: false, gotText: '', printed: 'ab\n', error: { kind: 'TypeError', line: 3 } },
    ])
    expect(retell(report.trace).slice(2)).toEqual([
      ". calls double(n='ab') at line 1", '. line 2', 'prints "ab\\n"', '. line 3', 'TypeError at line 3: can only concatenate str (not "int") to str',
    ])
  })

  test('a program is judged by its screen', () => {
    const task = { checks: [{ want: '1\n2' }] }
    expect(python.run('print(1)\nprint(2)', task).checks).toEqual([{ index: 0, ok: true, got: '1\n2', gotText: '1\n2', wantText: '1\n2' }])
    expect(python.run('print(1, 2)', task).checks).toMatchObject([{ ok: false, gotText: '1 2' }])
    expect(python.run('print(1)\nprint(2)\nprint(x)', task).checks).toMatchObject([{ ok: false, gotText: '1\n2', error: { kind: 'NameError' } }])
  })

  test('values without a JSON form never match, but are shown', () => {
    const one = (code: string, want: Task['checks'][0]['want']) => python.run(`def f():\n    return ${code}`, { checks: [{ call: 'f()', want }] })
    expect(one('{1, 2}', [1, 2])).toMatchObject({ ok: false, checks: [{ gotText: '{1, 2}', wantText: '[1, 2]' }] })
    expect(one('float("nan")', 0).ok).toBe(false)
    expect(one('{1: "a"}', { 1: 'a' })).toMatchObject({ ok: true, checks: [{ gotText: "{1: 'a'}", wantText: "{1: 'a'}" }] })
    expect(one('None', null).ok).toBe(true)
  })

  test('a tuple is refused only where the task asks for a list', () => {
    const pair = 'def pair():\n    return 1, (2, 3)\n'
    const checks = [{ call: 'pair()', want: [1, [2, 3]] }]
    expect(python.run(pair, { checks }).ok).toBe(true)
    expect(python.run(pair, { checks, list: true })).toMatchObject({ ok: false, rule: { message: expect.stringMatching('The result is a tuple') } })
    expect(python.run('def pair():\n    return [1, (2, 3)]\n', { checks, list: true })).toMatchObject({ ok: false, rule: { message: expect.stringMatching('has a tuple inside') } })
    expect(python.run('def pair():\n    return [1, [2, 3]]\n', { checks, list: true })).toMatchObject({ ok: true })
  })

  test('a step about recursion wants a function that calls itself', () => {
    const task = { recursive: true, checks: [{ call: 'total([1, 2])', want: 3 }] }
    expect(python.run('def total(row):\n    return sum(row)\n', task)).toMatchObject({ ok: false, checks: [{ ok: true }], rule: { line: 1, message: expect.stringMatching('asks for recursion') } })
    expect(python.run('def total(row):\n    return row[0] + total(row[1:]) if row else 0\n', task).ok).toBe(true)
    expect(python.run('def total(row):\n    def go(i):\n        return row[i] + go(i + 1) if i < len(row) else 0\n    return go(0)\n', task).ok).toBe(true)
  })

  test('a task about a method watches how the value was found', () => {
    const task = { method: 'lower', checks: [{ call: `find(${JSON.stringify([...Array(64).keys()])}, 40)`, want: 40 }] }
    const halving = 'def find(row, x):\n    low, high = 0, len(row)\n    while low < high:\n        mid = (low + high) // 2\n        if row[mid] < x:\n            low = mid + 1\n        else:\n            high = mid\n    return low\n'
    expect(python.run(halving, task).ok).toBe(true)
    expect(python.run('def find(row, x):\n    return row.index(x)\n', task)).toMatchObject({ ok: false, checks: [{ ok: true }], rule: { line: 1, message: expect.stringMatching('A binary search reads only a few') } })
  })
})

describe('replies and files', () => {
  test('a question has to be on the screen before its reply is read', () => {
    const setup = '# Scripted input\n# Prompt "Name? "\n"Ann"'
    const task = { checks: [{ setup, want: 'Name? Hi Ann' }] }
    expect(python.run('name = input("Name? ")\nprint("Hi", name)', task).ok).toBe(true)
    expect(python.run('name = input()\nprint("Name? Hi", name)', task)).toMatchObject({ ok: false, checks: [{ ok: true }], rule: { message: expect.stringMatching('Show each question') } })
  })

  test('a file is supplied, and the one saved has to be read back', () => {
    const setup = '# Memory file in.txt\n"b\\na\\n"\n# Save out.txt'
    const task = { checks: [{ setup, want: 'a\nb' }] }
    const sort = 'rows = sorted(open("in.txt").read().split())\nwith open("out.txt", "w") as out:\n    out.write("\\n".join(rows))\n'
    expect(python.run(`${sort}print(open("out.txt").read())`, task).ok).toBe(true)
    expect(python.run(`${sort}print("\\n".join(rows))`, task)).toMatchObject({ ok: false, rule: { message: expect.stringMatching('Open out.txt again') } })
  })
})

describe('every check starts from nothing', () => {
  const both = (code: string, call: string, want: Task['checks'][0]['want'], setup?: string) =>
    python.run(code, { checks: [{ setup, call, want }, { setup, call, want }] }).ok

  test('its own names, lists, files and libraries', () => {
    expect(both('seen = []\ndef add():\n    seen.append(1)\n    return len(seen)\n', 'add()', 1)).toBe(true)
    expect(both('def f(row=[]):\n    row.append(1)\n    return len(row)\n', 'f()', 1)).toBe(true)
    expect(both('import os\ndef f():\n    open("a.txt", "w").close()\n    return len(os.listdir())\n', 'f()', 1)).toBe(true)
    expect(both('import math\ndef f():\n    was = math.pi > 3.1\n    math.pi = 3\n    return was\n', 'f()', true)).toBe(true)
    expect(both('import builtins\nwas = len([1])\nbuiltins.len = None\n', 'was', 1)).toBe(true)
  })

  test('a program that takes Python apart harms only itself', () => {
    const fine = { checks: [{ want: '3.14 1' }] }
    for (const code of [
      'import sys\nsys.modules.clear()', 'globals().clear()', 'import builtins\nvars(builtins).clear()', 'import sys\nsys.stdout = None',
      'import math\ndel math.pi', 'import random\nrandom.random = 3', 'import sys\nsys.setrecursionlimit(60)', 'import os\nos.chdir("/")',
    ]) {
      python.run(code, { checks: [{ want: '' }] })
      expect(python.run('import math, random\nprint(round(math.pi, 2), len([random.random()]))', fine), code).toMatchObject({ ok: true })
    }
  })

  test('setup and program share one set of names', () => {
    expect(both('total = sum(row)\nrow.append(9)\n', 'total + len(row)', 6, 'row = [1, 2]')).toBe(true)
  })

  test('a random number is the same in the run and in its story', () => {
    for (let i = 0; i < 5; i++) {
      const { checks, trace } = python.run('import random\nprint(random.random())', { checks: [{ want: '' }] })
      expect(trace.at(-1)).toEqual({ k: 'out', s: `${checks[0]?.gotText}\n` })
    }
    const seeded = { checks: [{ setup: 'import random\nrandom.seed(4)', call: 'random.randint(1, 100)', want: 31 }] }
    expect(python.run('', seeded).ok).toBe(true)
  })

  test('an edited file of a project counts, and the main file is always the code', () => {
    const files = { 'price.py': 'RATE = 3\n' }
    const task = { files, checks: [{ want: '6' }] }
    const code = 'import price\nprint(price.RATE * 2)'
    expect(python.run(code, task).ok).toBe(true)
    expect(python.run(code, task, { 'price.py': 'RATE = 4\n' }).checks[0]?.gotText).toBe('8')
    expect(python.run(code, task, { 'flight.py': 'print("not me")' }).ok).toBe(true)
  })
})

describe('limits', () => {
  /** The error that ends a program which would go on for ever. */
  function ending(code: string) {
    const report = python.run(code, { checks: [{ want: '' }] })
    const error = report.checks[0]?.error
    expect(report.trace.at(-1)).toEqual({ k: 'err', l: error?.line, kind: error?.kind, msg: error?.message })
    expect(report.trace.length).toBeLessThanOrEqual(8001)
    return [error?.kind, error?.line, error?.detail?.loop, report.truncated]
  }

  test.each<[string, string, unknown[]]>([
    ['a loop that never ends', 'n = 1\nwhile n > 0:\n    n += 1\n', ['TimeLimit', 2, 'while', true]],
    ['on one line', 'while True: pass', ['TimeLimit', 1, 'while', true]],
    ['that catches everything', 'while True:\n    try:\n        n = 1\n    except:\n        pass\n', ['TimeLimit', 1, 'while', true]],
    ['inside other loops and functions', 'def spin(n):\n    for i in range(9):\n        while n:\n            n += 1\n\nfor i in range(3):\n    spin(1)\n', ['TimeLimit', 3, 'while', true]],
    ['that keeps feeding its own list', 'row = [1]\nfor n in row:\n    row.append(n)\n', ['TimeLimit', 2, 'for', true]],
    ['inside one expression', 'import itertools\nprint(sum(1 for n in itertools.count()))\n', ['TimeLimit', 2, 'for', true]],
    ['of nothing but lambdas', 'import itertools\nprint(any(map(lambda n: n < 0, itertools.count())))\n', ['TimeLimit', 2, undefined, true]],
    ['that builds a chain of objects', 'class Node:\n    def __init__(self, next):\n        self.next = next\n\nhead = None\nwhile True:\n    head = Node(head)\n', ['TimeLimit', 6, 'while', true]],
    ['that builds one and drops what it has passed', 'class Node:\n    def __init__(self):\n        self.next = None\n\nnode = Node()\nwhile node:\n    node.next = Node()\n    node = node.next\n', ['TimeLimit', 6, 'while', true]],
    ['of printing', 'while True:\n    print("go")\n', ['OutputLimit', 2, undefined, true]],
    ['of printing, whatever happens', 'while True:\n    try:\n        print("go")\n    except BaseException:\n        pass\n', ['OutputLimit', 3, undefined, true]],
  ])('%s is stopped, and the loop is named', (_, code, end) => {
    expect(ending(code)).toEqual(end)
  })

  test('a function that calls itself for ever ends politely, and the story gets there too', () => {
    // How far the story gets is the question here, not how much of this computer is free at the moment.
    python.machine.runPython('import unlit.story as story\nstory.MOST_SECONDS = 60')
    onTestFinished(() => void python.machine.runPython('story.MOST_SECONDS = 1.5'))
    const report = python.run('def f(n):\n    return f(n + 1)\n', { checks: [{ call: 'f(0)', want: 0 }] })
    expect(report.checks[0]?.error).toMatchObject({ kind: 'RecursionError', line: 2 })
    expect(report.trace.filter(event => event.k === 'call').length).toBeGreaterThan(900)
  })

  test('recursion may go about as deep as on a laptop', () => {
    const task = { checks: [{ call: 'f(950)', want: 950 }] }
    expect(python.run('def f(n):\n    return n and 1 + f(n - 1)\n', task).ok).toBe(true)
  })

  test('one endless check does not make the others wait as long', () => {
    const checks = [1, 2, 3, 4].map(want => ({ call: 'f()', want }))
    const report = python.run('def f():\n    while True:\n        pass\n', { checks })
    expect(report.checks.map(check => check.error?.kind)).toEqual(Array(4).fill('TimeLimit'))
    expect(report.work).toBeLessThan(2_800_000)
  })

  test('a long story is cut, but the verdict and the text are whole', () => {
    const report = python.run('for i in range(3000):\n    print(i % 10, end="")', { checks: [{ want: '0123456789'.repeat(300) }] })
    expect(report).toMatchObject({ ok: true, truncated: true })
    expect(report.trace.length).toBeLessThanOrEqual(8000)
  })

  test('waiting takes no time, and leaving early is allowed', () => {
    const report = python.run('import time\ntime.sleep(500)\nprint("up")\nexit()\nprint("no")', { checks: [{ want: 'up' }] })
    expect(report.ok).toBe(true)
  })
})

test('the work counts lines, those of lambdas and one-line loops included', () => {
  const work = (code: string) => python.run(code, { checks: [{ want: '' }] }).work
  expect(work('a = 1\nb = 2\n')).toBe(2)
  expect(work('for i in range(3):\n    a = i\n')).toBe(1 + 3 * 2)
  expect(work('x = sorted([3, 1, 2], key=lambda n: -n)\n')).toBe(1 + 3)
  expect(work('x = [n for n in range(5)]\n')).toBe(1 + 5)
})

test('before each check, and once more before the story, it tells how far it is', () => {
  const told: Progress[] = []
  const report = runTask(python.driver, { id: 'test', mode: 'function', ...twice }, { code: DOUBLE }, true, news => news && told.push(news))
  expect(told.map(({ judged, report }) => [judged, report.checks.map(check => check.ok), report.traceIndex])).toEqual([
    [false, [false], 0], [false, [true, false], 1], [true, [true, true], 0],
  ])
  expect(told.at(-1)?.report.checks).toEqual(report.checks)
})

test('any line ending will do, and half an emoji', () => {
  expect(python.run('a = 1\r\nprint(a)\r\nprint("\ud83d")', { checks: [{ want: '1\n�' }] }).ok).toBe(true)
})
