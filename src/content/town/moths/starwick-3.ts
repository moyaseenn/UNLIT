import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Turncoat',
  epithet: 'who swaps left and right',
  hello: 'I am on your side. No, the other one. That is me.',
  bye: 'So that was my face. I only ever saw it backwards.',
  pattern: 'half a face on the left wing and its mirror on the right, not quite the same face',
  eyes: [
    {
      lesson: 'math-determinant',
      read: 'for a, b, c, d in [(2, 1, 0, 3), (1, 2, 3, 4), (3, 1, 2, 1)]:\n    area = a * d - b * c\n    dark(abs(area))',
      hit: {
        kind: 'throw',
        code: 'top = glass[0]\nlow = glass[1]\nprint(top[0] * low[1] - top[1] * low[0])',
        claim: 'I say how much wall one small square covers.',
        truth: 'top = glass[0]\nlow = glass[1]\nprint(abs(top[0] * low[1] - top[1] * low[0]))',
        values: ['[[2, 0], [0, 3]]', '[[0, 1], [1, 0]]', '[[1, 2], [2, 4]]'],
      },
    },
    {
      lesson: 'math-maps',
      read: 'across, up = [1, 3], [2, 0]\nfor x, y in [(1, 0), (0, 1), (1, 1)]:\n    for a, b in zip(across, up):\n        dark(a * x + b * y)',
      hit: {
        kind: 'mend',
        code: 'across, up = [2, 5], [0, 1]\nglass = [across, up]\nfor row in glass:\n    print(row)',
        line: 2,
        right: 'glass = [[a, b] for a, b in zip(across, up)]',
        should: 'Where a push across lands is the first column. Where up lands is the second.',
      },
    },
    {
      lesson: 'math-eigenspace',
      read: 'a, b, c, d = 4, 1, 2, 3\nfor note in range(7):\n    if (a - note) * (d - note) == b * c:\n        dark(note)',
      hit: {
        kind: 'throw',
        code: 'out = [3 * push[0] + push[1], push[0] + 3 * push[1]]\nprint(out == [4 * p for p in push])',
        claim: 'I say True when a real push hums at 4.',
        truth: 'out = [3 * push[0] + push[1], push[0] + 3 * push[1]]\nprint(any(push) and out == [4 * p for p in push])',
        values: ['[1, 1]', '[1, -1]', '[0, 0]'],
      },
    },
    {
      lesson: 'math-diagonal',
      read: 'mid, gap = 3, 1\nfor door in range(2):\n    dark(mid + gap)\n    dark(mid - gap)\n    gap = gap * -2',
      hit: {
        kind: 'mend',
        code: 'mid = (left + right) / 2\ngap = (left - mid) * 0.5 * n\nprint([mid + gap, mid - gap])',
        line: 2,
        right: 'gap = (left - mid) * 0.5 ** n',
        should: 'Every door halves how far they are from the middle. There are n doors.',
      },
    },
    {
      lesson: 'math-markov',
      read: 'clear, cloud = 8, 0\nfor night in range(3):\n    go = clear // 2\n    clear, cloud = clear - go + cloud, go\n    dark(cloud)\n    dark(clear)',
      hit: {
        kind: 'throw',
        code: 'whole = True\nfor row in wheel:\n    if sum(row) != 1:\n        whole = False\nprint(whole)',
        claim: 'I say True when every column adds up to 1.',
        truth: 'whole = True\nfor col in zip(*wheel):\n    if sum(col) != 1:\n        whole = False\nprint(whole)',
        values: ['[[0, 1], [1, 0]]', '[[0.5, 0.5], [0.5, 0.5]]', '[[0.75, 0.25], [0.5, 0.5]]'],
      },
    },
  ],
}
