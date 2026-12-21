import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Queue Jumper',
  epithet: 'who was here first, honestly',
  hello: 'I was here before you. Ask anybody. Ask the one behind me.',
  bye: 'So this is the end of the line. It is quieter here.',
  pattern: 'stripes that push in front of each other',
  eyes: [
    {
      lesson: '66-containers',
      read: 'line = []\nfor n in [0, 2, 5, 6]:\n    line.append(n)\n    if len(line) > 3:\n        line.pop(0)\nfor n in line:\n    dark(n)',
      hit: { kind: 'throw', code: 'print(line.count("Ana") == 1)', claim: 'I say whether Ana is in the line.', truth: 'print("Ana" in line)', values: ['["Bo", "Ana"]', '["Ana", "Bo", "Ana"]', '["Bo", "Cy"]'] },
    },
    {
      lesson: '66-stacks',
      read: 'pile = [1, 2]\nfor n in [5, 0, 3]:\n    if n == 0:\n        dark(pile.pop())\n    else:\n        pile.append(n)\ndark(pile[-1])\ndark(pile[0])',
      hit: {
        kind: 'mend',
        code: 'pile = ["cup", "plate"]\npile.append(new)\nprint(pile.pop(0))',
        line: 3,
        right: 'print(pile.pop())',
        should: 'Take the newest thing off the pile and show it.',
      },
    },
    {
      lesson: '66-queues',
      read: 'from collections import deque\nline = deque([2, 5, 0])\nfor turn in range(4):\n    n = line.popleft()\n    dark(n)\n    if n > 1:\n        line.append(n - 1)',
      hit: { kind: 'throw', code: 'print(line[-1])', claim: 'I serve whoever has waited longest.', truth: 'print(line[0])', values: ['["Bo"]', '["Cy", "Ana", "Cy"]', '["Ana", "Bo"]'] },
    },
    {
      lesson: '66-debug',
      read: 'row = [1, 2]\nrows = [row] * 2\nrows[0].append(5)\nfor n in rows[1]:\n    dark(n)\ndark(len(row))',
      hit: {
        kind: 'throw',
        code: 'best = 0\nfor n in nums:\n    if n > best:\n        best = n\nprint(best)',
        claim: 'I say the highest number.',
        truth: 'print(max(nums))',
        values: ['[3, 9, 4]', '[0, -1]', '[-5, -2]'],
      },
    },
    {
      lesson: '66-workshop',
      read: 'def two(n):\n    return n[:2]\ncalls = [6, 1, 4, 3]\nfor n in sorted(two(calls)):\n    dark(n)\nfor n in two(sorted(calls)):\n    dark(n)',
      hit: {
        kind: 'mend',
        code: 'calls.sort()\nroute = [n for n in calls[:2] if n > here]\nprint(route)',
        line: 2,
        right: 'route = [n for n in calls if n > here][:2]',
        should: 'Show the two smallest numbers above `here`, when there are two.',
      },
    },
  ],
}
