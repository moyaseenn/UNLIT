/**
 * The story of a run, event by event, for one small program of every kind.
 *
 * On the left hand the program, on the right what the stage is told, in words
 * (see retell() in start.ts). Dots in front are the depth of a call.
 */
import { beforeAll, describe, expect, test } from 'vitest'
import type { Check, Val } from '../../src/engine/types'
import { retell, start } from './start'

let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => {
  python = await start()
})

/** Takes away the indentation that is only there to keep this file tidy. */
const plain = (text: string) => text.replace(/^\n/, '').replace(/\n *$/, '').split('\n').map(row => row.slice(4)).join('\n')

type More = Check & { files?: Record<string, string>; details?: boolean }

function tells(name: string, code: string, story: string, { files, details, ...check }: More = {}): void {
  test(name, () => {
    const program = plain(code)
    const { trace, truncated } = python.demo(program, check, files)
    expect(retell(trace, program, details)).toEqual(plain(story).split('\n'))
    expect(truncated).toBeUndefined()
  })
}

describe('the story', () => {
  tells('a loop comes back to its line before every round', `
    total = 0
    for crate in [3, 4]:
        total += crate
    print(total)
  `, `
    line 1
    total = 0
    line 2
    crate = 3
    line 3
    total = 3
    line 2
    crate = 4
    line 3
    total = 7
    line 2
    line 4
    prints "7\\n"
  `)

  tells('a loop in a loop', `
    for row in range(2):
        for seat in "ab":
            print(row, seat)
  `, `
    line 1
    row = 0
    line 2
    seat = 'a'
    line 3
    prints "0 a\\n"
    line 2
    seat = 'b'
    line 3
    prints "0 b\\n"
    line 2
    line 1
    row = 1
    line 2
    seat = 'a'
    line 3
    prints "1 a\\n"
    line 2
    seat = 'b'
    line 3
    prints "1 b\\n"
    line 2
    line 1
  `)

  tells('while, break, and else only without a break', `
    n = 3
    while n:
        n -= 1
        if n == 1:
            break
    else:
        print("never")
    while n < 3:
        n += 1
    else:
        print("done")
  `, `
    line 1
    n = 3
    line 2
    test: yes
    line 3
    n = 2
    line 4
    test: no
    line 2
    test: yes
    line 3
    n = 1
    line 4
    test: yes
    line 5
    line 8
    test: yes
    line 9
    n = 2
    line 8
    test: yes
    line 9
    n = 3
    line 8
    test: no
    line 11
    prints "done\\n"
  `)

  tells('elif asks only when the tests before it said no', `
    for age in 4, 15, 40:
        if age < 12:
            price = 5
        elif age < 18:
            price = 8
        else:
            price = 12
  `, `
    line 1
    age = 4
    line 2
    test: yes
    line 3
    price = 5
    line 1
    age = 15
    line 2
    test: no
    line 4
    test: yes
    line 5
    price = 8
    line 1
    age = 40
    line 2
    test: no
    line 4
    test: no
    line 7
    price = 12
    line 1
  `)

  tells('tests and bodies on one line', `
    n = 5
    if n > 3: n = 2; print("cut")
    if n > 3: n = 0
    while n: n -= 1
  `, `
    line 1
    n = 5
    line 2
    test: yes
    n = 2
    prints "cut\\n"
    line 3
    test: no
    line 4
    test: yes
    n = 1
    line 4
    test: yes
    n = 0
    line 4
    test: no
  `)

  tells('calls inside calls', `
    def double(n):
        return n * 2

    def both(a, b=1):
        first = double(a)
        return first + double(b)

    print(both(2))
  `, `
    line 1
    double = <function double>
    line 4
    both = <function both>
    line 8
    . calls both(a=2, b=1) at line 4
    . line 5
    . . calls double(n=2) at line 1
    . . line 2
    . . double gives 4
    . first = 4
    . line 6
    . . calls double(n=1) at line 1
    . . line 2
    . . double gives 2
    . both gives 6
    prints "6\\n"
  `)

  tells('recursion, called by the check', `
    def total(row):
        if not row:
            return 0
        return row[0] + total(row[1:])
  `, `
    line 1
    total = <function total>
    . calls total(row=[5, 7]) at line 1
    . line 2
    . test: no
    . line 4
    . . calls total(row=[7]) at line 1
    . . line 2
    . . test: no
    . . line 4
    . . . calls total(row=[]) at line 1
    . . . line 2
    . . . test: yes
    . . . line 3
    . . . total gives 0
    . . total gives 7
    . total gives 12
    prints "12\\n"
  `, { call: 'total([5, 7])' })

  tells('two names on one list change together, a copy does not', `
    a = [1]
    b = a
    c = a[:]
    b.append(2)
    c.append(3)
  `, `
    line 1
    a = [1]
    line 2
    b = [1]
    line 3
    c = [1]
    line 4
    a = [1, 2]
    b = [1, 2]
    line 5
    c = [1, 3]
  `)

  tells('a list inside a list', `
    row = [0]
    grid = [row, row]
    row[0] = 5
    grid[1][0] += 1
  `, `
    line 1
    row = [0]
    line 2
    grid = [[0], [0]]
    line 3
    row = [5]
    grid = [[5], [5]]
    line 4
    row = [6]
    grid = [[6], [6]]
  `)

  tells('a function that changes its list changes it for the caller too', `
    def add(items, thing):
        items.append(thing)
        return len(items)

    basket = ["egg"]
    size = add(basket, "jam")
  `, `
    line 1
    add = <function add>
    line 5
    basket = ['egg']
    line 6
    . calls add(items=['egg'], thing='jam') at line 1
    . line 2
    . items = ['egg', 'jam']
    basket = ['egg', 'jam']
    . line 3
    . add gives 2
    size = 2
  `)

  tells('an error that is caught', `
    def ratio(a, b):
        share = a / b
        return share

    try:
        print("try")
        ratio(1, 0)
        print("no")
    except ZeroDivisionError as error:
        print("oops")
    else:
        print("no")
    finally:
        print("end")
  `, `
    line 1
    ratio = <function ratio>
    line 5
    line 6
    prints "try\\n"
    line 7
    . calls ratio(a=1, b=0) at line 1
    . line 2
    line 9
    error = ZeroDivisionError('division by zero')
    line 10
    prints "oops\\n"
    del error
    line 14
    prints "end\\n"
  `)

  tells('an error that nobody catches', `
    def second(row):
        return row[1]

    def pick(row):
        found = second(row)
        return found

    pick([1])
  `, `
    line 1
    second = <function second>
    line 4
    pick = <function pick>
    line 8
    . calls pick(row=[1]) at line 4
    . line 5
    . . calls second(row=[1]) at line 1
    . . line 2
    IndexError at line 2: list index out of range
  `)

  tells('a comprehension is one step, and its variable is its own', `
    row = [1, 2, 3]
    odd = [n * n for n in row if n % 2]
    names = {n: str(n) for n in odd}
    print(sum(n for n in odd))
  `, `
    line 1
    row = [1, 2, 3]
    line 2
    odd = [1, 9]
    line 3
    names = {1: '1', 9: '9'}
    line 4
    prints "10\\n"
  `)

  tells('a class and its methods', `
    class Lamp:
        lit = False

        def __init__(self, name):
            self.name = name

        def light(self):
            self.lit = True
            return self.name

    lamp = Lamp("east")
    print(lamp.light())
  `, `
    line 1
    line 2
    line 4
    line 7
    Lamp = <class 'Lamp'>
    line 11
    . calls Lamp.__init__(self=<Lamp object>, name='east') at line 4
    . line 5
    . self = <Lamp object>
    . Lamp.__init__ gives None
    lamp = <Lamp object>
    line 12
    . calls Lamp.light(self=<Lamp object>) at line 7
    . line 8
    . self = <Lamp object>
    lamp = <Lamp object>
    . line 9
    . Lamp.light gives 'east'
    prints "east\\n"
  `)

  tells('finally still runs after return', `
    def look(row):
        try:
            return row[0]
        finally:
            print("bye")

    print(look([7]))
  `, `
    line 1
    look = <function look>
    line 7
    . calls look(row=[7]) at line 1
    . line 2
    . line 3
    . line 5
    prints "bye\\n"
    . look gives 7
    prints "7\\n"
  `)

  tells('questions and replies', `
    name = input("Name? ")
    print("Hi", name)
    count = int(input())
    print(count + 1)
  `, `
    line 1
    asks "Name? " and gets "Ann"
    name = 'Ann'
    line 2
    prints "Hi Ann\\n"
    line 3
    asks "" and gets "4"
    count = 4
    line 4
    prints "5\\n"
  `, { setup: '# Scripted input\n# Prompt "Name? "\n"Ann"\n"4"' })

  tells('files', `
    with open("log.txt", "w") as log:
        log.write("one")
    for row in open("log.txt"):
        print(row)
  `, `
    line 1
    log = <_io.TextIOWrapper name='log.txt' mode='w' encoding='UTF-8'>
    line 2
    line 3
    row = 'one'
    line 4
    prints "one\\n"
    line 3
  `)

  tells('a generator is a call each time it runs on', `
    def down(n):
        while n:
            yield n
            n -= 1

    for step in down(2):
        print(step)
  `, `
    line 1
    down = <function down>
    line 6
    . calls down(n=2) at line 1
    . line 2
    . test: yes
    . line 3
    . down gives 2
    step = 2
    line 7
    prints "2\\n"
    line 6
    . calls down(n=2) at line 1
    . line 4
    . n = 1
    . line 2
    . test: yes
    . line 3
    . down gives 1
    step = 1
    line 7
    prints "1\\n"
    line 6
    . calls down(n=1) at line 1
    . line 4
    . n = 0
    . line 2
    . test: no
    . down gives None
  `)

  tells('an inner function shows the variables it carries', `
    def counter():
        count = 0
        def step():
            nonlocal count
            count += 1
            return count
        return step

    tick = counter()
    tick()
    tick()
  `, `
    line 1
    counter = <function counter>
    line 9
    . calls counter() at line 1
    . line 2
    . count = 0
    . line 3
    . step = <function step>
    . line 7
    . counter gives <function step>
    tick = <function step>
    line 10
    . calls step() at line 3
    . count = 0
    . line 5
    . count = 1
    . line 6
    . step gives 1
    line 11
    . calls step() at line 3
    . count = 1
    . line 5
    . count = 2
    . line 6
    . step gives 2
  `)

  tells('global names stay at the top', `
    total = 0
    def add(n):
        global total
        total += n

    add(3)
  `, `
    line 1
    total = 0
    line 2
    add = <function add>
    line 6
    . calls add(n=3) at line 2
    . line 4
    total = 3
    . add gives None
  `)

  tells('del', `
    a = 1
    b = [a]
    del a
    del b[0]
  `, `
    line 1
    a = 1
    line 2
    b = [1]
    line 3
    del a
    line 4
    b = []
  `)

  tells('a project of two files', `
    from price import cost
    print(cost(2))
  `, `
    line 1
    line 1 of price.py
    line 3 of price.py
    cost = <function cost>
    line 2
    . calls cost(n=2) at line 3 of price.py
    . RATE = 3
    . line 4 of price.py
    . cost gives 6
    prints "6\\n"
  `, { files: { 'price.py': 'RATE = 3\n\ndef cost(n):\n    return n * RATE' } })

  tells('a file of the project that the setup has already imported', `
    print(cost(2))
  `, `
    cost = <function cost>
    line 1
    . calls cost(n=2) at line 3 of price.py
    . RATE = 3
    . line 4 of price.py
    . test: yes
    . cost gives 6
    prints "6\\n"
  `, { setup: 'from price import cost', files: { 'price.py': 'RATE = 3\n\ndef cost(n):\n    if n: return n * RATE' } })

  tells('what the setup made is there first, and its functions are not told', `
    total = 0
    for w in crates:
        total = add(total, w)
  `, `
    crates = [2, 5]
    add = <function add>
    line 1
    total = 0
    line 2
    w = 2
    line 3
    total = 2
    line 2
    w = 5
    line 3
    total = 7
    line 2
  `, { setup: 'crates = [2, 5]\nunused = print\ndef add(a, b):\n    c = a + b\n    return c' })

  tells('a lambda is part of its line', `
    words = ["ccc", "a"]
    words.sort(key=lambda word: len(word))
    twice = lambda n: n * 2
    print(twice(4))
  `, `
    line 1
    words = ['ccc', 'a']
    line 2
    words = ['a', 'ccc']
    line 3
    twice = <function <lambda>>
    line 4
    prints "8\\n"
  `)

  tells('match', `
    for move in ("up", 2), "stop":
        match move:
            case (way, n) if n > 5:
                print("far")
            case (way, n):
                print(way)
            case _:
                print("rest")
  `, `
    line 1
    move = ('up', 2)
    line 2
    line 3
    way = 'up'
    n = 2
    line 5
    way = 'up'
    n = 2
    line 6
    prints "up\\n"
    line 1
    move = 'stop'
    line 2
    line 3
    line 5
    line 7
    line 8
    prints "rest\\n"
    line 1
  `)

  tells('a decorator', `
    def loud(f):
        def inner(x):
            return f(x) + "!"
        return inner

    @loud
    def greet(name):
        return "Hi " + name

    print(greet("Bo"))
  `, `
    line 1
    loud = <function loud>
    line 6
    . calls loud(f=<function greet>) at line 1
    . line 2
    . inner = <function inner>
    . line 4
    . loud gives <function inner>
    greet = <function inner>
    line 10
    . calls inner(x='Bo') at line 2
    . line 3
    . . calls greet(name='Bo') at line 7
    . . line 8
    . . greet gives 'Hi Bo'
    . inner gives 'Hi Bo!'
    prints "Hi Bo!\\n"
  `)

  tells('a statement over several lines is one line', `
    total = sum([
        1,
        2,
    ])
    print(
        total,
        "in all",
    )
  `, `
    line 1
    total = 3
    line 5
    prints "3 in all\\n"
  `)

  tells('what is read and worked out, inner parts first', `
    row = [3, 4]
    x = -row[0] + 2 * (row[1] - 1)
    if x > 0 and len(row) == 2:
        print(f"{x} of {len(row)}")
  `, `
    line 1
    row = [3, 4]
    line 2
    reads row: [3, 4]
    works out row[0]: 3
    works out -row[0]: -3
    reads row: [3, 4]
    works out row[1]: 4
    works out row[1] - 1: 3
    works out 2 * (row[1] - 1): 6
    works out -row[0] + 2 * (row[1] - 1): 3
    x = 3
    line 3
    reads x: 3
    works out x > 0: True
    reads row: [3, 4]
    works out len(row): 2
    works out len(row) == 2: True
    works out x > 0 and len(row) == 2: True
    test: yes
    line 4
    reads x: 3
    reads row: [3, 4]
    works out len(row): 2
    works out f"{x} of {len(row)}": '3 of 2'
    prints "3 of 2\\n"
  `, { details: true })

  tells('the same around calls, a comprehension and an emoji', `
    def area(w, h):
        return w * h
    total = area(2, 3) + 4
    row = [n + total for n in range(2)]
    total += row[1]
    name = "é😀" + str(total)
  `, `
    line 1
    area = <function area>
    line 3
    . calls area(w=2, h=3) at line 1
    . line 2
    . reads w: 2
    . reads h: 3
    . works out w * h: 6
    . area gives 6
    works out area(2, 3): 6
    works out area(2, 3) + 4: 10
    total = 10
    line 4
    works out range(2): range(0, 2)
    works out [n + total for n in range(2)]: [10, 11]
    row = [10, 11]
    line 5
    reads total: 10
    reads row: [10, 11]
    works out row[1]: 11
    total = 21
    line 6
    reads total: 21
    works out str(total): '21'
    works out "é😀" + str(total): 'é😀21'
    name = 'é😀21'
  `, { details: true })
})

describe('the picture of a value', () => {
  /** What `x` was last shown as. */
  function shown(code: string): Val {
    const last = python.demo(code).trace.findLast(event => event.k === 'set' && event.n === 'x')
    if (last?.k !== 'set') throw new Error('x is never set')
    return last.v
  }

  test('small things', () => {
    expect(['7', '2.5', '"hi"', 'True', 'None'].map(code => shown(`x = ${code}`))).toEqual([
      { t: 'int', r: '7' }, { t: 'float', r: '2.5' }, { t: 'str', r: "'hi'" }, { t: 'bool', r: 'True' }, { t: 'none', r: 'None' },
    ])
  })

  test('a long list sends its first 16 items and its length, a long dict its first 12 pairs', () => {
    const list = shown('x = list(range(20))')
    expect([list.t, list.xs?.length, list.n, list.xs?.[15]]).toEqual(['list', 16, 20, { t: 'int', r: '15' }])
    const dict = shown('x = {str(n): n for n in range(13)}')
    expect([dict.t, dict.kv?.length, dict.n, dict.kv?.[1]]).toEqual(['dict', 12, 13, ["'1'", { t: 'int', r: '1' }]])
    expect(shown('x = (1, 2)')).toMatchObject({ t: 'tuple', r: '(1, 2)', xs: [{ r: '1' }, { r: '2' }] })
    expect(shown('x = {3}')).toMatchObject({ t: 'set', r: '{3}', xs: [{ r: '3' }] })
  })

  test('the same number means the same object', () => {
    const { xs = [] } = shown('a = [1]\nx = [a, a, [1]]')
    expect(xs[0]?.id).toBe(xs[1]?.id)
    expect(xs[0]?.id).not.toBe(xs[2]?.id)
    const ids = python.demo('a = [1]\nb = a\na = a + [2]\nb.append(3)').trace.flatMap(event => event.k === 'set' ? [[event.n, event.v.id]] : [])
    expect(ids).toEqual([['a', 1], ['b', 1], ['a', 2], ['b', 1]])
  })

  test('a list that holds itself has an end', () => {
    const list = shown('x = [1]\nx.append(x)')
    expect(list).toMatchObject({ r: '[1, [...]]', xs: [{ r: '1' }, { r: '[...]', id: list.id }] })
    expect(list.xs?.[1]?.xs).toBeUndefined()
  })

  test('an object shows its fields and its class', () => {
    const lamp = 'class Lamp:\n    def __init__(self):\n        self.on = True\n        self.name = "east"\n'
    expect(shown(`${lamp}x = Lamp()`)).toEqual({
      t: 'obj', r: '<Lamp object>', cls: 'Lamp', id: expect.any(Number),
      kv: [['on', { t: 'bool', r: 'True' }], ['name', { t: 'str', r: "'east'" }]],
    })
    expect(shown(`${lamp}    def __repr__(self):\n        return f"Lamp {self.name}"\nx = Lamp()`).r).toBe('Lamp east')
  })

  test('long texts and huge numbers are clipped', () => {
    const { r } = shown('x = "a" * 500')
    expect([r.length, r.at(-1)]).toEqual([120, '…'])
    expect(shown('x = 7 ** 5000').r).toBe('<a number with about 4226 digits>')
  })

  test('looking runs nothing of the program that could change it, print or fail', () => {
    const code = `
class Odd:
    count = 0
    def __repr__(self):
        Odd.count += 1
        print("looked")
        return "Odd"
    def __len__(self): return 1 / 0
    def __eq__(self, other): return 1 / 0
    def __bool__(self): return 1 / 0
    def __getattribute__(self, name): return 1 / 0
    __hash__ = None
x = Odd()
y = [x, x]
print(Odd.count)
`
    const { out, trace, truncated } = python.demo(code)
    expect(out).toBe('0\n')
    expect(retell(trace).slice(-5)).toEqual(['x = <Odd object>', 'line 14', 'y = [<Odd object>, <Odd object>]', 'line 15', 'prints "0\\n"'])
    expect(truncated).toBeUndefined()
    expect(shown('class Bad:\n    def __repr__(self):\n        return str(1 / 0)\nx = Bad()').r).toBe('<Bad object>')
    expect(shown('class Endless:\n    def __repr__(self):\n        return repr(self)\nx = Endless()').r).toBe('<Endless object>')
  })
})
