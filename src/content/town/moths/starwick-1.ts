import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Veer',
  epithet: 'who is nearly heading the right way',
  hello: 'Follow me. It is this way. More or less this way.',
  bye: 'I was so close. I have always been so close.',
  pattern: 'arrows on both wings, all pointing up, one of them bent',
  eyes: [
    {
      lesson: 'math-vectors',
      read: 'spot = [1, 0]\nstep = [2, 1]\nfor n in range(2):\n    spot = [a + b for a, b in zip(spot, step)]\n    dark(spot[0])\ndark(spot[1])',
      hit: { kind: 'throw', code: 'print([2 * step[0], step[1]])', claim: 'I take your step twice.', truth: 'print([2 * step[0], 2 * step[1]])', values: ['[3, 0]', '[0, 0]', '[1, 4]'] },
    },
    {
      lesson: 'math-dot',
      read: 'wind = [2, 1]\nfor sail in [[0, 1], [3, 0], [1, 2], [2, -4]]:\n    dark(sum([w * s for w, s in zip(wind, sail)]))',
      hit: {
        kind: 'throw',
        code: 'mine = [2, 1]\nprint(mine[0] * v[0] == mine[1] * v[1])',
        claim: 'I say if our two arrows make a square corner.',
        truth: 'mine = [2, 1]\nprint(mine[0] * v[0] + mine[1] * v[1] == 0)',
        values: ['[3, 1]', '[0, 0]', '[1, -2]'],
      },
    },
    {
      lesson: 'math-matvec',
      read: 'keys = [1, 2]\nfor row in [[1, 1], [0, 2], [2, 2]]:\n    glow = 0\n    for wire, key in zip(row, keys):\n        glow += wire * key\n    dark(glow)',
      hit: {
        kind: 'mend',
        code: 'for row in wires:\n    glow = 0\n    for wire, key in zip(row, keys):\n        glow = wire * key\n    print(glow)',
        line: 4,
        right: '        glow += wire * key',
        should: 'One answer per row: every wire times its key, all added up.',
      },
    },
    {
      lesson: 'math-multiply',
      read: 'A = [[1, 2], [0, 1]]\nB = [[2, 0], [1, 3]]\nfor row in A:\n    for col in zip(*B):\n        dark(row[0] * col[0] + row[1] * col[1])',
      hit: {
        kind: 'throw',
        code: 'spot = [2 * star[0], star[1]]\nprint([spot[1], spot[0]])',
        claim: 'First I swap. Then I double the first number.',
        truth: 'spot = [star[1], star[0]]\nprint([2 * spot[0], spot[1]])',
        values: ['[0, 0]', '[0, 2]', '[3, 5]'],
      },
    },
    {
      lesson: 'math-octave',
      read: 'A = [[1, 2], [3, 0]]\nB = [[2, 0], [1, 5]]\nfor a, b in zip(A, B):\n    for x, y in zip(a, b):\n        dark(x * y)\nr, c = 2, 2\ndark(B[r - 1][c - 1])',
      hit: {
        kind: 'mend',
        code: 'for a, b in zip(A, B):\n    print(sum([x * y for x, y in zip(a, b)]))',
        line: 2,
        right: '    print([x * y for x, y in zip(a, b)])',
        should: 'The window says `A .* B`. Print the new grid, row by row.',
      },
    },
  ],
}
