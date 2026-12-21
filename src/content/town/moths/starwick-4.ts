import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Overshoot',
  epithet: 'who cannot stop in time',
  hello: 'There you are. No, wait. I went past you. Coming back.',
  bye: 'I stopped. Look. I stopped exactly where I wanted to be.',
  pattern: 'orbits drawn in silver, each one swinging wide of its star',
  eyes: [
    {
      lesson: 'math-projection',
      read: 'road = [1, 1]\nfor a, b in [[3, 1], [0, 2], [5, 3]]:\n    steps = (a * road[0] + b * road[1]) // 2\n    dark(steps)\ndark(6)',
      hit: {
        kind: 'throw',
        code: 'u = [2, 0]\nprint((v[0] * u[0] + v[1] * u[1]) / 2)',
        claim: 'The shadow of `v` is this many `u` long.',
        truth: 'u = [2, 0]\nprint((v[0] * u[0] + v[1] * u[1]) / 4)',
        values: ['[0, 3]', '[6, 1]', '[0, 0]'],
      },
    },
    {
      lesson: 'math-fit',
      read: 'xs = [1, 2, 3]\nys = [2, 6, 5]\nfor x, y in zip(xs, ys):\n    miss = y - 2 * x\n    dark(miss * miss)\n    dark(x + 2)',
      hit: {
        kind: 'mend',
        code: 'total = 0\nfor x, y in dots:\n    miss = y - m * x\n    total += miss\nprint(total)',
        line: 4,
        right: '    total += miss ** 2',
        should: 'Add up the squared misses, so a high one and a low one cannot cancel.',
      },
    },
    {
      lesson: 'math-pca',
      read: 'lamp = [3, 1]\nwall = [0, 1]\nfor spot in [[6, 2], [0, 5], [4, 1]]:\n    across = spot[0] - lamp[0]\n    up = spot[1] - lamp[1]\n    dark(across * wall[0] + up * wall[1])\ndark(lamp[0])',
      hit: {
        kind: 'throw',
        code: 'if max([s[0] for s in spots]) > max([s[1] for s in spots]):\n    print("ACROSS")\nelse:\n    print("UP")',
        claim: 'I say which way the crowd spreads most.',
        truth: 'if sum([s[0] ** 2 for s in spots]) > sum([s[1] ** 2 for s in spots]):\n    print("ACROSS")\nelse:\n    print("UP")',
        values: ['[[4, 1], [-4, -1]]', '[[2, 3], [-2, -3]]', '[[3, 4], [3, -4], [-6, 0]]'],
      },
    },
    {
      lesson: 'math-rates-of-change',
      read: 'h = [1, 1, 3, 9, 9, 9]\nfor i in range(1, 5):\n    dark((h[i + 1] - h[i - 1]) // 2)\ndark(h[0] + 5)',
      hit: {
        kind: 'mend',
        code: 'before = high(x - h)\nafter = high(x + h)\nprint((after - before) / h)',
        line: 3,
        right: 'print((after - before) / (2 * h))',
        should: 'Say how steep it is at `x`, from `h` before to `h` after.',
      },
    },
    {
      lesson: 'math-descent',
      read: 'x = 6\nlow = 2\ndark(x)\nfor rate in [0.75, 1, 0.5]:\n    slope = 2 * (x - low)\n    x = int(x - rate * slope)\n    dark(x)\ndark(low - 1)',
      hit: {
        kind: 'throw',
        code: 'x = 4\nx = x - rate * 2 * x\nprint("LOWER")',
        claim: 'I go downhill, so I always land lower.',
        truth: 'x = 4\nland = x - rate * 2 * x\nif land ** 2 < x ** 2:\n    print("LOWER")\nelse:\n    print("NOT LOWER")',
        values: ['0.25', '0.75', '1.5'],
      },
    },
  ],
}
