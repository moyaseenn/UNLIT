import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Miscount',
  epithet: 'who is always one short',
  hello: 'Seven ledges. I make it six. Are you the other one?',
  bye: 'Five, six, seven. Oh. So nobody was ever missing.',
  pattern: 'neat rows of small round dots, with one dot missing from every row',
  eyes: [
    {
      lesson: '65-sequences',
      read: 'lamps = [2, 4, 5]\ndark(lamps[0])\ndark(lamps[-1])\ndark(len(lamps))',
      hit: { kind: 'throw', code: 'print(row[2])', claim: 'I say the last one in your row.', truth: 'print(row[-1])', values: ['[4, 7, 9]', '[4, 7, 9, 1]', '[8, 6, 5, 5]'] },
    },
    {
      lesson: '65-loops',
      read: 'for n in range(4):\n    if n != 2:\n        dark(n)\ndark(6)',
      hit: {
        kind: 'throw',
        code: 'count = 0\nfor n in row:\n    if n > 3:\n        count += 1\nprint(count)',
        claim: 'I count every number from 3 up.',
        truth: 'count = 0\nfor n in row:\n    if n >= 3:\n        count += 1\nprint(count)',
        values: ['[4, 5, 1]', '[2, 8, 2]', '[3, 9, 1]'],
      },
    },
    {
      lesson: '65-functions',
      read: 'def after(n):\n    return n + 1\n\nspot = after(2)\ndark(spot)\ndark(after(spot))\ndark(0)',
      hit: {
        kind: 'mend',
        code: 'def free(seats, sold):\n    return seats - sold - 1\n\nprint(free(10, 4))',
        line: 2,
        right: '    return seats - sold',
        should: 'Give back how many seats are not sold yet.',
      },
    },
    {
      lesson: '65-types',
      read: 'row = [1, "2", 3, "5", 6]\nfor thing in row:\n    if type(thing) == int:\n        dark(thing)',
      hit: {
        kind: 'mend',
        code: 'count = 0\nfor thing in [4, "4", 9]:\n    if type(thing) == str:\n        count += 1\nprint(count)',
        line: 3,
        right: '    if type(thing) == int:',
        should: 'Count the whole numbers in the row. Writing does not count.',
      },
    },
    {
      lesson: '65-arithmetic',
      read: 'n = 2\ndark(n ** 2)\ndark(1 + n * 2)\ndark((1 + n) * 2)\ndark(10 - 3 ** n)',
      hit: { kind: 'throw', code: 'print(n * 2)', claim: 'I say your number times itself.', truth: 'print(n ** 2)', values: ['0', '2', '3'] },
    },
  ],
}
