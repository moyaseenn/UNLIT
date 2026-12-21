import type { Place } from '../../town'

export const place: Place = {
  id: 'math-inverse',
  name: 'The Undo Glass',
  kind: 'reading room with one round glass',
  features: ['two round windows that face each other', 'steps that go up to the door and straight back down', 'bookshelves with every book turned the wrong way round'],
  alive: 'a page turns over in the window, then turns back',
  gift: 'swing',
  owner: { name: 'Nabil', look: { build: 'round', head: 'short', extra: 'glasses' }, habit: 'says a thing, then takes it back' },
  idea: 'Find the way back, if there is one',
  pays: { code: 'size = 1.5\nif in_air:\n    size = 1 / size', says: 'Big on the ground. The other way round in the air.' },
  arrive: 'We are closed. I take that back. We are open.',
  lit: 'Good night. I take that back. Stay a while.',
  floors: [
    {
      task: 'math-inverse/0',
      ask: 'Some things can be taken back. Which of these glasses can?',
      job: 'Write `invertible(A)`. Return `True` if no two people going into the glass `A` can come out at the same spot, so there is always a way back. Otherwise return `False`.',
      given: { A: 'the glass, as two rows' },
      opener: {
        kind: 'carry',
        code: 'top, low = [1, 2], [2, 4]\nfor x, y in [[2, 0], [0, 1]]:\n    print([top[0] * x + top[1] * y, low[0] * x + low[1] * y])',
        stops: [
          { line: 3, visit: 1, pick: 'value', wrong: ['[2, 0]', '[2, 8]'] },
          { line: 3, visit: 2, pick: 'value', wrong: ['[0, 4]', '[1, 2]'] },
        ],
      },
      tell: ['Two people go in from different places. Watch where they come out.', 'Same spot, both of them. This glass is flat. Its determinant is 0.'],
      scrap: {
        code: 'a, b = [2, 6]\nc, d = [1, 3]\nprint(a * d - b * c)',
        notes: ['A glass that squashes things flat has forgotten something. That is the whole question.', 'A flat picture covers no wall. The painter across the way has a number for that.', 'a, b = ___\nc, d = ___\nreturn ___ != ___'],
      },
      deep: 'If two people come out at the same spot, the way back would have to lead to both of them. It can\'t. So a flat glass, with determinant 0, has no undo. Any other glass keeps everybody apart, even if it stretches or flips them. Then there is one way back for each.',
      done: 'Two I can take back. The other two stay said.',
    },
    {
      task: 'math-inverse/1',
      ask: 'Now I want the glass that takes this one back.',
      job: 'Write `inverse(A)`. Return the undo glass as two rows. Swap top left and bottom right, put a minus on the other two, then divide all four by the determinant. When that is 0, return `[]`.',
      given: { A: 'the glass to undo, two rows' },
      opener: {
        kind: 'toy',
        code: 'glass = [[3, 1], [1, 1]]\nundo = [[{{3|1..3}}, -1], [-1, {{1|1..3}}]]\nshare = {{1|1..4}}\nfor x, y in zip(*glass):\n    print([(a * x + b * y) / share for a, b in undo])',
        goal: '[1.0, 0.0]\n[0.0, 1.0]',
        ask: 'Send them back to `[1, 0]` and `[0, 1]`.',
      },
      tell: ['Two people came out at `[3, 1]` and `[1, 1]`.', 'Two swapped, two turned minus, all halved. The determinant is 2.'],
      scrap: {
        code: 'row = [6, -2]\nt = 4\nprint([n / t for n in row])\nprint(-row[0] / t)\nprint(11 / t, round(11 / t))',
        notes: ['Look for the 0 first. I divided by it once and sat in the dark till supper.', 'Work out the determinant, keep it under a name, and share all four numbers by it.', 't = ___\nif t == ___:\n    return ___\nreturn [[d / ___, ___ / t], [___ / t, ___ / t]]'],
      },
      deep: 'To undo four times, you take a quarter. A glass is the same thought with four numbers. Swapping top left with bottom right, and turning the other two minus, sends everybody back, but too far, as many times too far as the determinant. So divide by it. The proper name for the undo glass is the inverse.',
      done: 'I look through both and nothing happens. It is wonderful.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def coordinates(u, v, point):\n    pass',
        checks: [
          { call: 'coordinates([2, 0], [0, 3], [4, 9])', want: [2, 3] },
          { call: 'coordinates([2, 0], [1, 1], [3, -1])', want: [2, -1] },
          { call: 'coordinates([2, 0], [0, 2], [1, 1])', want: [0.5, 0.5] },
          { call: 'coordinates([0, 1], [1, 0], [-1, 4])', want: [4, -1] },
          { call: 'coordinates([1, 1], [1, -1], [3, 1])', want: [2, 1] },
          { call: 'coordinates([3, 1], [1, 2], [0, 0])', want: [0, 0] },
        ],
        answers: [
          'def coordinates(u, v, point):\n    a, b = u[0], v[0]\n    c, d = u[1], v[1]\n    t = a * d - b * c\n    undo = [[d / t, -b / t], [-c / t, a / t]]\n    return [row[0] * point[0] + row[1] * point[1] for row in undo]',
          'def coordinates(u, v, point):\n    t = u[0] * v[1] - v[0] * u[1]\n    first = (v[1] * point[0] - v[0] * point[1]) / t\n    second = (u[0] * point[1] - u[1] * point[0]) / t\n    return [first, second]',
        ],
        wrong: [
          { code: 'def coordinates(u, v, point):\n    a, b = u\n    c, d = v\n    t = a * d - b * c\n    undo = [[d / t, -b / t], [-c / t, a / t]]\n    return [row[0] * point[0] + row[1] * point[1] for row in undo]', slip: 'lays the two steps down as rows, when they should stand up' },
          { code: 'def coordinates(u, v, point):\n    return [u[0] * point[0] + v[0] * point[1], u[1] * point[0] + v[1] * point[1]]', slip: 'takes the place for the counts and walks on from there' },
          { code: 'def coordinates(u, v, point):\n    for n in range(-20, 21):\n        for m in range(-20, 21):\n            if [n * u[0] + m * v[0], n * u[1] + m * v[1]] == point:\n                return [n, m]', slip: 'tries whole steps only, so half a step is never found' },
        ],
      },
      ask: 'Footprints stop here. Two sorts of step. How many of each?',
      job: 'Every step is a `u` or a `v`, starting from the middle. Write `coordinates(u, v, point)`. Return how many of each reach `point`, as a list, `u` first. Halves count, and below zero means backwards.',
      given: { u: 'one sort of step, `[across, up]`', v: 'the other sort, never along `u`', point: 'where the footprints stop' },
      opener: {
        kind: 'leap',
        code: 'long, short = [2, 1], [0, 1]\nfor n in range(6):\n    for m in range(6):\n        across = n * long[0] + m * short[0]\n        up = n * long[1] + m * short[1]\n        if [across, up] == [4, 5]:\n            print(n, m)',
        planks: ['4 5', '2 3', '2 5'],
        right: 1,
        why: 'Two long steps make 4 across and 2 up. Three short ones finish.',
      },
      tell: ['How many long steps and short steps end at `[4, 5]`? I try them all.', 'I tried 36 walks for one answer. An undo glass needs none.'],
      scrap: {
        code: 'undo = [[2, -3], [-1, 2]]\nseen = [7, 4]\nprint([row[0] * seen[0] + row[1] * seen[1] for row in undo])',
        notes: ['Two steps are two columns. Stand them side by side and you have a glass.', 'That glass turns counts into a place. You have the place. So look through it backwards.', 'a, b = u[0], ___\nc, d = u[1], ___\nt = ___\nundo = [[___, ___], [___, ___]]\nreturn [___ for row in undo]'],
      },
      deep: 'Two of `u` and three of `v` is an address, written in somebody\'s own steps. The glass with `u` and `v` as its columns turns that address into a spot on the floor. Its undo turns the spot back into the address. Same spot, two ways to say where it is.',
      done: 'Two, then three. Then they sat down. Somebody old.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def read(A, marks, letters):\n    pass',
      checks: [
        { call: 'read([[1, 1], [1, 2]], [[1, 1], [5, 8]], "ALMP")', want: 'LAMP' },
        { call: 'read([[1, 1], [1, 2]], [[3, 3], [3, 5]], "ALMP")', want: 'PALM' },
        { call: 'read([[2, 1], [0, 1]], [[2, 0]], "PU")', want: 'UP' },
        { call: 'read([[0, 1], [1, 0]], [], "AB")', want: '' },
        { call: 'read([[1, 3], [2, 1]], [[8, 11], [22, 14], [22, 19], [10, 10], [12, 4], [3, 6]], "EHMNOSW ")', want: 'SHOW SOMEONE' },
      ],
      answers: [
        'def read(A, marks, letters):\n    a, b = A[0]\n    c, d = A[1]\n    t = a * d - b * c\n    undo = [[d / t, -b / t], [-c / t, a / t]]\n    word = ""\n    for x, y in marks:\n        for row in undo:\n            word += letters[round(row[0] * x + row[1] * y)]\n    return word',
      ],
      wrong: [
        { code: 'def read(A, marks, letters):\n    a, b = A[0]\n    c, d = A[1]\n    t = a * d - b * c\n    word = ""\n    for x, y in marks:\n        for row in [[d, -b], [-c, a]]:\n            word += letters[round(row[0] * x + row[1] * y) % len(letters)]\n    return word', slip: 'forgets to divide, so every mark goes back too far' },
        { code: 'def read(A, marks, letters):\n    word = ""\n    for x, y in marks:\n        for row in A:\n            word += letters[round(row[0] * x + row[1] * y) % len(letters)]\n    return word', slip: 'sends the marks through the same glass a second time' },
        { code: 'def read(A, marks, letters):\n    a, b = A[0]\n    c, d = A[1]\n    t = a * d - b * c\n    word = ""\n    for x, y in marks:\n        for row in [[a / t, -b / t], [-c / t, d / t]]:\n            word += letters[round(row[0] * x + row[1] * y) % len(letters)]\n    return word', slip: 'leaves the two corners where they were' },
      ],
    },
    ask: 'Handwriting, bent by the glass. I think I know that hand.',
    job: 'Two letters at a time, their places in `letters`, counted from 0, went into `A`. Each pair came out as a mark. Write `read(A, marks, letters)`. Undo every mark, `round` its numbers, and return the text.',
    given: { marks: 'what came out, two numbers each', letters: 'the letters that were used' },
    done: 'SHOW SOMEONE. And then crossed out. I know that feeling.',
  },
  returns: [
    {
      who: 'A waiter',
      task: {
        mode: 'function',
        starter: 'def third(first, second, order):\n    pass',
        checks: [
          { call: 'third([2, 1, 7], [1, 3, 11], [1, 1])', want: 5 },
          { call: 'third([2, 1, 7], [4, 2, 14], [1, 1])', want: null },
          { call: 'third([1, 1, 5], [2, 3, 12], [4, 0])', want: 12 },
          { call: 'third([0, 2, 5], [1, 0, 4], [2, 2])', want: 13 },
          { call: 'third([1, 4, 9], [3, 2, 7], [0, 3])', want: 6 },
        ],
        answers: [
          'def third(first, second, order):\n    a, b, p = first\n    c, d, q = second\n    t = a * d - b * c\n    if t == 0:\n        return None\n    tea = (d * p - b * q) / t\n    cake = (a * q - c * p) / t\n    return order[0] * tea + order[1] * cake',
        ],
        wrong: [
          { code: 'def third(first, second, order):\n    a, b, p = first\n    c, d, q = second\n    t = a * d - b * c\n    tea = (d * p - b * q) / t\n    cake = (a * q - c * p) / t\n    return order[0] * tea + order[1] * cake', slip: 'stops when the second bill says nothing new' },
          { code: 'def third(first, second, order):\n    a, b, p = first\n    c, d, q = second\n    t = a * d - b * c\n    if t == 0:\n        return None\n    tea = (a * p - b * q) / t\n    cake = (d * q - c * p) / t\n    return order[0] * tea + order[1] * cake', slip: 'forgets to swap two of the numbers on the way back' },
          { code: 'def third(first, second, order):\n    each = (first[2] + second[2]) / (first[0] + first[1] + second[0] + second[1])\n    return each * (order[0] + order[1])', slip: 'charges the same for a tea as for a cake' },
        ],
      },
      ask: 'Two tables have paid. The third is waiting. The menu got wet.',
      job: 'A bill is `[teas, cakes, coins]`. Write `third(first, second, order)`. Return what the third table pays. When the second bill is the first one with every number multiplied by the same amount, return `None`.',
      given: { first: 'the first table\'s bill', second: 'the second table\'s bill', order: '`[teas, cakes]` for the third table' },
      done: 'Tea is two? I have been charging nine all evening.',
    },
    {
      who: 'An usher with a torch',
      task: {
        mode: 'function',
        starter: 'def back(moved):\n    pass',
        checks: [
          { call: 'back([2, 0, 1])', want: [1, 2, 0] },
          { call: 'back([2, 0, 2])', want: [] },
          { call: 'back([3, 0, 1, 2])', want: [1, 2, 3, 0] },
          { call: 'back([1, 0])', want: [1, 0] },
          { call: 'back([0, 3, 1, 4, 2])', want: [0, 2, 4, 1, 3] },
        ],
        answers: [
          'def back(moved):\n    if len(set(moved)) < len(moved):\n        return []\n    guests = [0] * len(moved)\n    for guest, seat in enumerate(moved):\n        guests[seat] = guest\n    return guests',
          'def back(moved):\n    guests = []\n    for seat in range(len(moved)):\n        if moved.count(seat) != 1:\n            return []\n        guests.append(moved.index(seat))\n    return guests',
        ],
        wrong: [
          { code: 'def back(moved):\n    if len(set(moved)) < len(moved):\n        return []\n    return [moved[seat] for seat in moved]', slip: 'moves everybody a second time instead of sending them home' },
          { code: 'def back(moved):\n    guests = [0] * len(moved)\n    for guest, seat in enumerate(moved):\n        guests[seat] = guest\n    return guests', slip: 'loses a guest when two of them share a seat' },
        ],
      },
      ask: 'They all changed seats in the dark. I want them back.',
      job: 'Guest 0 went to seat `moved[0]`, guest 1 to seat `moved[1]`, and so on. Write `back(moved)`. Return the guest in seat 0, in seat 1, and so on. If two share a seat, return `[]`.',
      given: { moved: 'one seat for each guest' },
      done: 'All but one. He says he always sat there.',
    },
    {
      who: 'A man in the fog',
      task: {
        mode: 'function',
        starter: 'def home(steps):\n    pass',
        checks: [
          { call: 'home([3, "LEFT", 2])', want: [2, 'RIGHT', 3] },
          { call: 'home([3, "LEFT", 2, "LEFT"])', want: ['RIGHT', 2, 'RIGHT', 3] },
          { call: 'home([4, "RIGHT", 1, "LEFT", 6])', want: [6, 'RIGHT', 1, 'LEFT', 4] },
          { call: 'home(["RIGHT"])', want: ['LEFT'] },
          { call: 'home([5, 5])', want: [5, 5] },
          { call: 'home([])', want: [] },
        ],
        answers: [
          'def home(steps):\n    out = []\n    for s in reversed(steps):\n        if s == "LEFT":\n            out.append("RIGHT")\n        elif s == "RIGHT":\n            out.append("LEFT")\n        else:\n            out.append(s)\n    return out',
          'def home(steps):\n    undo = {"LEFT": "RIGHT", "RIGHT": "LEFT"}\n    out = []\n    for s in steps[::-1]:\n        if s in undo:\n            s = undo[s]\n        out.append(s)\n    return out',
        ],
        wrong: [
          { code: 'def home(steps):\n    undo = {"LEFT": "RIGHT", "RIGHT": "LEFT"}\n    out = []\n    for s in steps:\n        if s in undo:\n            s = undo[s]\n        out.append(s)\n    return out', slip: 'undoes the first turn first, and walks into the harbour' },
          { code: 'def home(steps):\n    return steps[::-1]', slip: 'reads the list backwards and still turns the old way' },
        ],
      },
      ask: 'I wrote down every step from my door. Now what?',
      job: 'A number is that many steps forward. `"LEFT"` and `"RIGHT"` are turns on the spot. He has turned round and looks back the way he came. Write `home(steps)`. Return the list that takes him home.',
      given: { steps: 'what he did, in order' },
      done: 'My own door. I very nearly kissed it.',
    },
  ],
}
