import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Stubborn',
  epithet: 'who has made up its mind',
  hello: 'No. Whatever you were going to say to me. No.',
  bye: 'Perhaps. Oh. What a strange, soft word. Perhaps.',
  pattern: 'thorns growing inwards from every edge, one bud in the middle',
  eyes: [
    {
      lesson: 'ml-tree',
      read: 'left = []\nfor wind, ledge in [[4, 1], [9, 0], [6, 5]]:\n    if wind <= 6:\n        left.append(ledge)\n        dark(ledge)\n    else:\n        dark(ledge + 2)\ndark(len(left) + 1)',
      hit: {
        kind: 'throw',
        code: 'if wind > 5:\n    print("STAY")\nelif wind > 9:\n    print("HIDE")\nelse:\n    print("GO")',
        claim: 'Over 9, hide. Over 5, stay. Otherwise, go.',
        truth: 'if wind > 9:\n    print("HIDE")\nelif wind > 5:\n    print("STAY")\nelse:\n    print("GO")',
        values: ['9', '12', '4'],
      },
    },
    {
      lesson: 'ml-forest',
      read: 'votes = [1, 0, 1, 1, 0]\nyes = votes.count(1)\nno = votes.count(0)\ndark(yes)\nif yes > no:\n    dark(yes + no)\nelse:\n    dark(no)\ndark(yes - no)',
      hit: {
        kind: 'throw',
        code: 'print(votes[0])',
        claim: 'I listen to all of you. The most votes win.',
        truth: 'if votes.count(1) > votes.count(0):\n    print(1)\nelse:\n    print(0)',
        values: ['[1, 0, 1]', '[0, 0, 1]', '[0, 1, 1]'],
      },
    },
    {
      lesson: 'ml-cluster',
      read: 'homes = [1, 6]\nfor stop in [0, 3, 4]:\n    gaps = [abs(stop - h) for h in homes]\n    near = gaps.index(min(gaps))\n    dark(homes[near])\n    dark(min(gaps))',
      hit: {
        kind: 'mend',
        code: 'if len(group) > 0:\n    home = group[0]\nprint(home)',
        line: 2,
        right: '    home = sum(group) / len(group)',
        should: 'Move the home to the average of its group. No group, no move.',
      },
    },
    {
      lesson: 'ml-linear',
      read: 'worth = {"oil": 2, "wind": -1}\nfor oil, wind in [[1, 0], [2, 1], [3, 1]]:\n    up = oil * worth["oil"]\n    down = wind * worth["wind"]\n    dark(1 + up + down)\n    dark(-down)',
      hit: {
        kind: 'throw',
        code: 'worth = [5, 2]\nbest = 0\nfor i in range(2):\n    if worth[i] > worth[best]:\n        best = i\nprint(best)',
        claim: 'I say which one pushes hardest, 0 or 1.',
        truth: 'worth = [5, 2]\nbest = 0\nfor i in range(2):\n    if amounts[i] * worth[i] > amounts[best] * worth[best]:\n        best = i\nprint(best)',
        values: ['[2, 4]', '[3, 1]', '[1, 3]'],
      },
    },
    {
      lesson: 'ml-perceptron',
      read: 'w = 0\nfor x, person in [[3, False], [1, True], [4, True], [2, False]]:\n    opened = w * x >= 0\n    if opened and not person:\n        w -= x\n    if person and not opened:\n        w += x\n    dark(abs(w))',
      hit: {
        kind: 'mend',
        code: 'guess = -1\nif w * x >= 0:\n    guess = 1\nif guess == truth:\n    w += truth * x\nprint(w)',
        line: 4,
        right: 'if guess != truth:',
        should: 'Right? Do not move. Wrong? Move `w` by `truth` times `x`.',
      },
    },
  ],
}
