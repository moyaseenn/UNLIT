import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Repeater',
  epithet: 'who does everything twice',
  hello: 'Good evening. Good evening. Shall we start? Shall we start?',
  bye: 'Nobody ever answered. So I said it again. So I said it.',
  pattern: 'rings inside rings, like a stone dropped in a well',
  eyes: [
    {
      lesson: '66-indices',
      read: 'row = [5, 2, 4]\nfor i, n in enumerate(row):\n    dark(i)\n    dark(n)',
      hit: {
        kind: 'throw',
        code: 'for i in range(len(row)):\n    if row[i] == max(row):\n        spot = i\nprint(spot)',
        claim: 'I say the first place where the biggest one sits.',
        truth: 'print(row.index(max(row)))',
        values: ['[3, 9, 1]', '[4, 5, 6]', '[8, 2, 8]'],
      },
    },
    {
      lesson: '66-sets',
      read: 'seen = set()\nfor n in [3, 1, 3, 5, 1]:\n    if n in seen:\n        dark(n + 1)\n    seen.add(n)\ndark(len(seen))',
      hit: {
        kind: 'throw',
        code: 'twice = False\nfor i in range(1, len(row)):\n    if row[i] == row[i - 1]:\n        twice = True\nprint(twice)',
        claim: 'I say True when anything in your row comes twice.',
        truth: 'print(len(set(row)) < len(row))',
        values: ['[4, 4, 1]', '[4, 1, 4]', '[2, 3, 5]'],
      },
    },
    {
      lesson: '66-cost',
      read: 'count = 0\nfor i in range(3):\n    for j in range(i + 1, 3):\n        count += 1\n        dark(count)\ndark(count * 2)',
      hit: {
        kind: 'mend',
        code: 'folds = 0\nwhile pages > 1:\n    pages = pages - 2\n    folds += 1\nprint(folds)',
        line: 3,
        right: '    pages = pages // 2',
        should: 'Halve the pages each time, and count how often until one is left.',
      },
    },
    {
      lesson: '66-functional',
      read: 'def up(n):\n    return n + 1\ndef twice(how, n):\n    return how(how(n))\ndark(up(0))\nfor n in [0, 2, 4]:\n    dark(twice(up, n))',
      hit: {
        kind: 'throw',
        code: 'print([n * 2 for n in row if n > 5])',
        claim: 'I double each one, then keep those over 5.',
        truth: 'print([n * 2 for n in row if n * 2 > 5])',
        values: ['[1, 2]', '[7, 9]', '[3, 8]'],
      },
    },
    {
      lesson: '66-json',
      read: 'import json\nbox = json.loads(\'{"a": [1, 4], "b": {"a": 2}, "c": null}\')\nfor n in box["a"]:\n    dark(n)\ndark(box["b"]["a"] * 3)\nif box["c"] is None:\n    dark(0)',
      hit: {
        kind: 'mend',
        code: 'import json\nbox = json.loads(text)\nif box["coins"] == "null":\n    print("ASK")\nelse:\n    print(box["coins"])',
        line: 3,
        right: 'if box["coins"] is None:',
        should: 'Say ASK when the coins are `null`. Otherwise say the coins.',
      },
    },
  ],
}
