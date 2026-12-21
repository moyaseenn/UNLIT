import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The First Moth',
  epithet: 'who only wanted to read',
  hello: 'I ate the first word. I wanted to know what it said.',
  bye: 'So that is how it goes. Come. We will carry the morning.',
  pattern: 'a whole page of small handwriting, one word bitten out of the first line',
  eyes: [
    {
      lesson: 'ml-fit',
      read: 'w = 0\nfor turn in range(3):\n    miss = 6 - w\n    w += miss // 2\n    dark(w)\ndark(miss)',
      hit: {
        kind: 'mend',
        code: 'miss = w * x - y\nw = w + rate * miss * x\nprint(w)',
        line: 2,
        right: 'w = w - rate * miss * x',
        should: 'Turn `w` a little, so that `w * x` misses `y` by less.',
      },
    },
    {
      lesson: 'ml-hidden',
      read: 'for x in [1, 2, 3]:\n    left = max(0, 4 - 2 * x)\n    right = max(0, 3 * x - 5)\n    dark(left)\n    dark(left + right)',
      hit: {
        kind: 'throw',
        code: 'score = 2 * x - 4\nprint(abs(score))',
        claim: 'Below 0 I stay dark. Above it I shine.',
        truth: 'score = 2 * x - 4\nprint(max(0, score))',
        values: ['5', '2', '1'],
      },
    },
    {
      lesson: 'ml-filter',
      read: 'row = [0, 1, 1, 0, 1]\nfor i in range(len(row) - 1):\n    if row[i] != row[i + 1]:\n        dark(i)\ndark(len(row))',
      hit: {
        kind: 'throw',
        code: 'best = 0\nfor i in range(len(row) - 1):\n    best = max(best, row[i] + row[i + 1])\nprint(best)',
        claim: 'I slide along and say the biggest pair.',
        truth: 'best = row[0] + row[1]\nfor i in range(len(row) - 1):\n    best = max(best, row[i] + row[i + 1])\nprint(best)',
        values: ['[4, -1, 0]', '[-3, -1, -2]', '[0, 0, 5]'],
      },
    },
    {
      lesson: 'ml-sequence',
      read: 'held = 0\nfor sound in [6, 0, 4, 2]:\n    held = held // 2 + sound\n    dark(held)\ndark(held - 4)',
      hit: {
        kind: 'mend',
        code: 'held = 0\nfor sound in sounds:\n    held = keep * (held + sound)\nprint(held)',
        line: 3,
        right: '    held = keep * held + sound',
        should: 'What I carry fades at each door. The new sound arrives whole.',
      },
    },
    {
      lesson: 'ml-attention',
      read: 'question = 1\nbadges = [1, 0, 2]\nsaid = [5, 3, 1]\nweights = [2 ** (question * b) for b in badges]\nfor w in weights:\n    dark(w)\ndark(said[weights.index(max(weights))])\ndark(sum(weights) - 1)',
      hit: {
        kind: 'throw',
        code: 'said = [4, 4, 7]\nheard = said[:now + 2]\nprint(sum(heard) / len(heard))',
        claim: 'I hear everybody up to now, and nobody after.',
        truth: 'said = [4, 4, 7]\nheard = said[:now + 1]\nprint(sum(heard) / len(heard))',
        values: ['0', '1', '2'],
      },
    },
  ],
}
