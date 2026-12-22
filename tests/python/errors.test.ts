/**
 * What the game knows about a mistake: Python's own words, the piece of the line
 * that is wrong, and the facts an explanation is made of.
 */
import { beforeAll, describe, expect, test } from 'vitest'
import type { RunError } from '../../src/engine/types'
import { start } from './start'

let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => {
  python = await start()
})

/** The error, and the text it points at. */
function mistake(code: string, call?: string, setup?: string): { error: RunError; marked?: string } {
  const report = python.run(code, { mode: call ? 'function' : 'stdout', checks: [{ setup, call, want: '?' }] })
  const error = report.error ?? report.checks[0]?.error
  if (!error) throw new Error('nothing went wrong')
  const { line, col, endCol } = error
  return { error, marked: line && col && endCol ? code.split('\n')[line - 1]?.slice(col - 1, endCol - 1) : undefined }
}

type Row = [code: string, says: string, line: number, marked: string, detail?: Record<string, string>]

const before: Row[] = [
  ['x = 1\nif x == 1\n    x = 2', "SyntaxError: expected ':'", 2, ''],
  ['if x = 1:\n    x = 2', "SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?", 1, 'x = 1', { hint: "Maybe you meant '==' or ':=' instead of '='?" }],
  ['print("hi)', 'SyntaxError: unterminated string literal (detected at line 1)', 1, '"'],
  ['print("hi"\nx = 1', "SyntaxError: '(' was never closed", 1, '('],
  ['s = "é😀" + (1', "SyntaxError: '(' was never closed", 1, '('],
  ['print "hi"', "SyntaxError: Missing parentheses in call to 'print'. Did you mean print(...)?", 1, 'print "hi"', { hint: 'Did you mean print(...)?' }],
  ['whlie True:\n    pass', "SyntaxError: invalid syntax. Did you mean 'while'?", 1, 'whlie', { name: 'whlie', near: 'while', hint: "Did you mean 'while'?" }],
  ['x = [1 2]', 'SyntaxError: invalid syntax. Perhaps you forgot a comma?', 1, '1 2', { hint: 'Perhaps you forgot a comma?' }],
  ['return 5', "SyntaxError: 'return' outside function", 1, 'return 5'],
  ['x = 5\nif x is 5:\n    x = 6', 'SyntaxError: "is" with \'int\' literal. Did you mean "=="?', 2, 'x is 5', { hint: 'Did you mean "=="?' }],
  ['for i in range(3):\nprint(i)', "IndentationError: expected an indented block after 'for' statement on line 1", 2, 'print', { after: 'for', opener: '1', indent: '0', expected: '4' }],
  ['def f():\n    x = 1\n  return x', 'IndentationError: unindent does not match any outer indentation level', 3, '  ', { indent: '2', expected: '0 or 4' }],
  ['x = 1\n  y = 2', 'IndentationError: unexpected indent', 2, '  ', { indent: '2', expected: '0' }],
  ['if True:\n\tx = 1\n        y = 2', 'TabError: inconsistent use of tabs and spaces in indentation', 3, '        '],
]

const during: Row[] = [
  ['total = 3\nprint(totl)', "NameError: name 'totl' is not defined", 2, 'totl', { name: 'totl', near: 'total' }],
  ['x = math.pi', "NameError: name 'math' is not defined", 1, 'math', { name: 'math', import: 'yes' }],
  ['class A:\n    def __init__(self):\n        self.size = 1\n        print(size)\nA()', "NameError: name 'size' is not defined", 4, 'size', { name: 'size', near: 'self.size' }],
  ['n = 0\ndef f():\n    n += 1\nf()', "UnboundLocalError: cannot access local variable 'n' where it is not associated with a value", 3, 'n', { name: 'n', outside: 'yes' }],
  ['print("a" + 1)', 'TypeError: can only concatenate str (not "int") to str', 1, '"a" + 1', { op: '+', left: 'str', right: 'int' }],
  ['print(2, 1 - "a")', "TypeError: unsupported operand type(s) for -: 'int' and 'str'", 1, '1 - "a"', { op: '-', left: 'int', right: 'str' }],
  ['x = "é😀" + 1', 'TypeError: can only concatenate str (not "int") to str', 1, '"é😀" + 1', { op: '+', left: 'str', right: 'int' }],
  ['if "a" < 3: pass', "TypeError: '<' not supported between instances of 'str' and 'int'", 1, '"a" < 3', { op: '<', left: 'str', right: 'int' }],
  ['def f(a, b):\n    return a\nf(1)', "TypeError: f() missing 1 required positional argument: 'b'", 3, 'f(1)', { fn: 'f', missing: 'b' }],
  ['def f(a):\n    return a\nf(1, 2)', 'TypeError: f() takes 1 positional argument but 2 were given', 3, 'f(1, 2)', { fn: 'f', wants: '1', given: '2' }],
  ['x = 5\nx()', "TypeError: 'int' object is not callable", 2, 'x()', { type: 'int' }],
  ['x = [1]\nx["a"]', 'TypeError: list indices must be integers or slices, not str', 2, 'x["a"]', { type: 'list', wants: 'int', given: 'str' }],
  ['x = [1]\ni = 5\nprint(x[i - 1])', 'IndexError: list index out of range', 3, 'x[i - 1]', { type: 'list', index: '4', length: '1' }],
  ['[].pop()', 'IndexError: pop from empty list', 1, '[].pop()', { type: 'list', length: '0' }],
  ['d = {"apple": 1}\nprint(d["aple"])', "KeyError: 'aple'", 2, 'd["aple"]', { key: "'aple'", near: "'apple'" }],
  ['x = "a"\nx.uper()', "AttributeError: 'str' object has no attribute 'uper'", 2, 'x.uper', { type: 'str', attr: 'uper', near: 'upper' }],
  ['x = None\nx.append(2)', "AttributeError: 'NoneType' object has no attribute 'append'", 2, 'x.append', { type: 'NoneType', attr: 'append' }],
  ['int("a1")', "ValueError: invalid literal for int() with base 10: 'a1'", 1, 'int("a1")', { fn: 'int', value: "'a1'" }],
  ['a, b = [1, 2, 3]', 'ValueError: too many values to unpack (expected 2, got 3)', 1, 'a, b', { wants: '2', given: '3' }],
  ['import maths', "ModuleNotFoundError: No module named 'maths'", 1, 'import maths', { name: 'maths', near: 'math' }],
  ['from random import randit', "ImportError: cannot import name 'randit' from 'random'", 1, 'from random import randit', { name: 'randit', near: 'randint' }],
  ['open("nope.txt")', "FileNotFoundError: [Errno 2] No such file or directory: 'nope.txt'", 1, 'open("nope.txt")', { name: 'nope.txt' }],
  ['x = 1 / 0', 'ZeroDivisionError: division by zero', 1, '1 / 0'],
  ['class Full(Exception): pass\nraise Full("no room")', 'Full: no room', 2, 'raise Full("no room")'],
  ['x = "a" * 10 ** 10', 'MemoryLimit: out of memory', 1, '"a" * 10 ** 10'],
  ['def f(n):\n    return f(n + 1)\nf(0)', 'RecursionError: maximum recursion depth exceeded', 2, 'f', { fn: 'f' }],
]

describe.each([['before it runs', before], ['while it runs', during]])('a mistake found %s', (_, rows) => {
  test.each(rows)('%j', (code, says, line, marked, detail) => {
    const found = mistake(code)
    expect(`${found.error.kind}: ${found.error.message}`).toBe(says)
    expect([found.error.line, found.marked]).toEqual([line, marked])
    expect(found.error.detail).toEqual(detail)
  })
})

test('a program that never runs has no checks, only the error', () => {
  const report = python.run('x = ', { checks: [{ want: '' }] })
  expect(report).toMatchObject({ ok: false, checks: [], error: { kind: 'SyntaxError', line: 1 }, trace: [{ k: 'err', l: 1, kind: 'SyntaxError' }] })
})

test('a call that does not fit points at the function it was meant for', () => {
  expect(mistake('x = 1\ndef f(n):\n    return n\n', 'f()').error).toMatchObject({ kind: 'TypeError', line: 2, detail: { fn: 'f', missing: 'n' } })
  expect(mistake('def f(n):\n    return n\n', 'g(1)').error).toEqual({ kind: 'NameError', message: "name 'g' is not defined", detail: { name: 'g' } })
})

test('a mistake inside a library is shown on the line that led there', () => {
  expect(mistake('import random\nx = random.sample([1], 5)').error).toMatchObject({ kind: 'ValueError', line: 2 })
})

test('a mistake in another file of a project names that file', () => {
  const files = { 'price.py': 'def cost(n):\n    return n + "a"' }
  const task = { checks: [{ want: '' }], files }
  expect(python.run('from price import cost\ncost(2)', task).checks[0]?.error).toMatchObject({ kind: 'TypeError', line: 2, file: 'price.py' })
  expect(python.run('import price', task, { 'price.py': 'def cost(n)\n    return n' }).error).toMatchObject({ kind: 'SyntaxError', line: 1, file: 'price.py' })
})

test('a reply that runs out is an EOFError, as at a real keyboard', () => {
  expect(mistake('input()\ninput("More? ")', undefined, '# Scripted input\n"a"').error).toMatchObject({ kind: 'EOFError', message: 'EOF when reading a line', line: 2 })
})
