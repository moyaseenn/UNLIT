import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Flattener',
  epithet: 'who loses a direction',
  hello: 'You take up so much room, dear. I can help.',
  bye: 'Oh. There is an up. I had folded it away.',
  pattern: 'a woven grid on each wing with one row crushed to a line',
  eyes: [
    {
      lesson: 'math-rows',
      read: 'top = [1, 3, 5]\nlow = [2, 7, 14]\nlow = [b - 2 * a for a, b in zip(top, low)]\nfor n in low:\n    dark(n)\ndark(top[2])',
      hit: {
        kind: 'mend',
        code: 'k = low[0] * top[0]\nprint([b - k * a for a, b in zip(top, low)])',
        line: 1,
        right: 'k = low[0] / top[0]',
        should: 'Take away enough of top that low starts with 0.',
      },
    },
    {
      lesson: 'math-systems',
      read: 'rows = [[1, 2, 3], [0, 0, 5], [0, 0, 0]]\nfor i, row in enumerate(rows):\n    if any(row[:-1]):\n        dark(i)\n    elif row[-1] != 0:\n        dark(row[-1])\n    else:\n        dark(i + 2)',
      hit: {
        kind: 'throw',
        code: 'print(row[-1] != 0)',
        claim: 'I say True when nothing can fit the rule.',
        truth: 'print(row[-1] != 0 and not any(row[:-1]))',
        values: ['[0, 0, 5]', '[1, 2, 5]', '[0, 0, 0]'],
      },
    },
    {
      lesson: 'math-rank',
      read: 'rows = [[1, 2, 0, 3], [0, 0, 1, 4], [0, 0, 0, 0]]\nrank = sum([any(row) for row in rows])\ndark(rank)\nfor j in range(rank, 4):\n    dark(j + 2)',
      hit: {
        kind: 'throw',
        code: 'print(sum([row[0] != 0 for row in rows]))',
        claim: 'I count the rows that still say something.',
        truth: 'print(sum([any(row) for row in rows]))',
        values: ['[[1, 2], [0, 0]]', '[[1, 2], [0, 3]]', '[[0, 0], [0, 0]]'],
      },
    },
    {
      lesson: 'math-nullspace',
      read: 'bell = [1, 2, -1]\nfor pulls in [[1, 0, 1], [2, -1, 0], [1, 1, 1]]:\n    move = sum([b * p for b, p in zip(bell, pulls)])\n    dark(move)\n    dark(pulls[0] + 3)',
      hit: {
        kind: 'throw',
        code: 'print(sum([row[0] - row[1] for row in bells]) == 0)',
        claim: 'One down, one up. True means every bell is still.',
        truth: 'print(not any([row[0] - row[1] for row in bells]))',
        values: ['[[2, 2], [1, 1]]', '[[1, 0], [2, 2]]', '[[3, 1], [1, 3]]'],
      },
    },
    {
      lesson: 'math-eliminate',
      read: 'rows = [[1, 3, 0, 4], [0, 0, 1, 5]]\nleads = [row.index(1) for row in rows]\nfor j in range(4):\n    if j not in leads:\n        dark(j)\nfor row in rows:\n    dark(row[3])',
      hit: {
        kind: 'mend',
        code: 'for k in range(len(rows)):\n    if k > i:\n        m = rows[k][j]\n        rows[k] = [a - m * b for a, b in zip(rows[k], rows[i])]\nprint(rows)',
        line: 2,
        right: '    if k != i:',
        should: 'Row i has its 1. Make column j 0 in every other row.',
      },
    },
  ],
}
