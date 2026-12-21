import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Bottomless',
  epithet: 'who never says stop',
  hello: 'Inside me is a moth. Inside her is a moth. Inside her...',
  bye: 'So this is what a floor feels like. I could sit down.',
  pattern: 'a moth on each wing, with a smaller moth on its wings, and a smaller one on those',
  eyes: [
    {
      lesson: '66-recursion',
      read: 'def down(n):\n    if n > 6:\n        return\n    dark(n)\n    down(n * 2)\ndown(1)',
      hit: {
        kind: 'mend',
        code: 'def jumps(n):\n    if n == 0:\n        return 0\n    return 1 + jumps(n - 2)\nprint(jumps(7))',
        line: 2,
        right: '    if n <= 0:',
        should: 'Go down two steps at a time and stop at the bottom, from any step.',
      },
    },
    {
      lesson: '66-memo',
      read: 'kept = {3: 1}\nfor n in [2, 3, 5]:\n    if n not in kept:\n        kept[n] = n + 1\n    dark(kept[n])',
      hit: {
        kind: 'throw',
        code: 'kept = {2: 0, 4: 9}\nif kept.get(n):\n    print("kept")\nelse:\n    print("new")',
        claim: 'I say kept for every number I have kept.',
        truth: 'kept = {2: 0, 4: 9}\nif n in kept:\n    print("kept")\nelse:\n    print("new")',
        values: ['4', '2', '7'],
      },
    },
    {
      lesson: '66-sort',
      read: 'row = [5, 2, 6, 0]\nfor i in range(3):\n    if row[i] > row[i + 1]:\n        row[i], row[i + 1] = row[i + 1], row[i]\n        dark(i)\ndark(row[3])',
      hit: {
        kind: 'throw',
        code: 'for i in range(len(row) - 1):\n    if row[i] > row[i + 1]:\n        row[i], row[i + 1] = row[i + 1], row[i]\nprint(row)',
        claim: 'I go along once and it is in order.',
        truth: 'print(sorted(row))',
        values: ['[3, 1, 2]', '[1, 3, 2]', '[2, 3, 1]'],
      },
    },
    {
      lesson: '66-sorts',
      read: 'def cut(row):\n    if len(row) < 2:\n        return\n    mid = len(row) // 2\n    dark(row[mid])\n    cut(row[:mid])\n    cut(row[mid:])\ncut([5, 0, 3, 6])',
      hit: {
        kind: 'mend',
        code: 'a, b = [2, 8, 9], [3, 5]\nout = []\nwhile a and b:\n    if a[0] <= b[0]:\n        out.append(a.pop(0))\n    else:\n        out.append(b.pop(0))\nprint(out)',
        line: 8,
        right: 'print(out + a + b)',
        should: 'Join two rows that are in order into one. Nobody is left behind.',
      },
    },
    {
      lesson: '66-quick',
      read: 'def split(row):\n    if row == []:\n        return\n    pick = row[0]\n    dark(pick)\n    split([n for n in row if n < pick])\nsplit([4, 6, 1, 3, 0])',
      hit: {
        kind: 'mend',
        code: 'def order(row):\n    if len(row) < 2:\n        return row\n    low = [n for n in row if n <= row[0]]\n    high = [n for n in row if n > row[0]]\n    return order(low) + [row[0]] + order(high)\nprint(order([5, 2, 5, 9]))',
        line: 4,
        right: '    low = [n for n in row[1:] if n <= row[0]]',
        should: 'Put the whole row in order, lose nobody, and come to an end.',
      },
    },
  ],
}
