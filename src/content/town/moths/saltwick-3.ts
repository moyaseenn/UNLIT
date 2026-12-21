import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Haggler',
  epithet: 'who keeps the change',
  hello: 'You had seventeen lamps. I count sixteen. We can argue about it.',
  bye: 'Here. All of it. Count it, if you like.',
  pattern: 'gold coins down both wings, each with a bite out of it',
  eyes: [
    {
      lesson: '65-conversion',
      read: 'a = "1"\nb = "3"\ndark(int(b))\ndark(int(a) + int(b))\ndark(int(a + b) - 8)',
      hit: { kind: 'mend', code: 'label = "12"\nprint(label + label)', line: 2, right: 'print(int(label) + int(label))', should: 'Show the price of two, as a number.' },
    },
    {
      lesson: '65-packing',
      read: 'coins = 17\ndark(coins // 4)\ndark(coins % 4)\ndark(coins % 5)\ndark(coins // 5 - 3)',
      hit: { kind: 'throw', code: 'print(coins // 5 + 1)', claim: 'I say how many purses of 5 you need.', truth: 'print((coins + 4) // 5)', values: ['12', '15', '16'] },
    },
    {
      lesson: '65-params',
      read: 'def bite(n, more=2):\n    dark(n)\n    dark(n + more)\n\nbite(0)\nbite(more=1, n=4)',
      hit: {
        kind: 'mend',
        code: 'def split(coins, pockets=2):\n    return coins // pockets\n\nprint(split(3, 12))',
        line: 4,
        right: 'print(split(12, pockets=3))',
        should: 'Split 12 coins over 3 pockets, and show what one pocket gets.',
      },
    },
    {
      lesson: '65-while',
      read: 'n = 6\nwhile n > 1:\n    n = n - 2\n    dark(n)\ndark(n + 6)',
      hit: { kind: 'throw', code: 'left = coins\nwhile left > 3:\n    left = left - 3\nprint(left)', claim: 'I take 3 coins while you have 3 or more.', truth: 'left = coins\nwhile left >= 3:\n    left = left - 3\nprint(left)', values: ['7', '9', '2'] },
    },
    {
      lesson: '65-loopctl',
      read: 'n = -1\nwhile True:\n    n = n + 1\n    if n == 2:\n        continue\n    if n == 5:\n        break\n    dark(n)',
      hit: {
        kind: 'mend',
        code: 'total = 0\nfor coin in [4, 0, 3, -1, 9]:\n    if coin == 0:\n        break\n    if coin < 0:\n        break\n    total = total + coin\nprint(total)',
        line: 4,
        right: '        continue',
        should: 'Skip a 0. Stop at the first coin below 0.',
      },
    },
  ],
}
