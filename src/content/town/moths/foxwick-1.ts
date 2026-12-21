import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Cheat',
  epithet: 'who knows your next move',
  hello: 'Pick a ledge. Any ledge. Not that one. I knew it.',
  bye: 'I did not see that coming. Is it always this nice?',
  pattern: 'playing-card diamonds in rows, and one extra card half out of a sleeve',
  eyes: [
    {
      lesson: 'ai-agent',
      read: 'perch = 3\nfor sees in ["GAP", "WALL", "GAP"]:\n    if sees == "GAP":\n        perch = perch - 1\n    else:\n        perch = perch + 3\n    dark(perch)',
      hit: {
        kind: 'throw',
        code: 'if people > 2:\n    print("WAVE")\nelif people > 6:\n    print("HIDE")\nelse:\n    print("WAIT")',
        claim: 'I hide when I see more than six people.',
        truth: 'if people > 6:\n    print("HIDE")\nelif people > 2:\n    print("WAVE")\nelse:\n    print("WAIT")',
        values: ['2', '6', '9'],
      },
    },
    {
      lesson: 'ai-plan',
      read: 'here = {3}\nfor hop in range(2):\n    after = set()\n    for pad in here:\n        after.add(pad - 1)\n        after.add(pad + 1)\n    here = after\nfor pad in here:\n    dark(pad)',
      hit: {
        kind: 'mend',
        code: 'here, hops = {1}, 0\nwhile 6 not in here:\n    for pad in list(here):\n        here.add(pad + 1)\n        here.add(pad * 2)\n        hops = hops + 1\nprint(hops)',
        line: 6,
        right: '    hops = hops + 1',
        should: 'Count one hop each time all of them have hopped, not one for every pad.',
      },
    },
    {
      lesson: 'ai-climb',
      read: 'high = [1, 4, 6, 5, 2, 8, 3]\nfor i in [0, 4]:\n    while high[i + 1] > high[i]:\n        i = i + 1\n        dark(i)',
      hit: {
        kind: 'throw',
        code: 'i = 0\nwhile i + 1 < len(row) and row[i + 1] > row[i]:\n    i = i + 1\nprint(row[i])',
        claim: 'I climb, so I always find the highest place.',
        truth: 'print(max(row))',
        values: ['[2, 5, 9]', '[4, 6, 5, 7]', '[8, 3, 1]'],
      },
    },
    {
      lesson: 'ai-minimax',
      read: 'moves = [[6, 1], [5, 3], [0, 4]]\nsure = []\nfor after in moves:\n    sure.append(min(after))\nfor n in sure:\n    dark(n)\ndark(max(sure) + 2)',
      hit: {
        kind: 'mend',
        code: 'def worth(game, mine):\n    if isinstance(game, int):\n        return game\n    ends = [worth(after, mine) for after in game]\n    if mine:\n        return max(ends)\n    return min(ends)\nprint(worth([[2, 7], [5, 4]], True))',
        line: 4,
        right: '    ends = [worth(after, not mine) for after in game]',
        should: 'Take turns. After my move it is yours, and after yours it is mine.',
      },
    },
    {
      lesson: 'ai-slots',
      read: 'taken = []\nfor card in [[3, 5], [3, 1], [5, 3, 6]]:\n    for perch in card:\n        if perch not in taken:\n            taken.append(perch)\n            dark(perch)\n            break',
      hit: {
        kind: 'throw',
        code: 'first = cards[0][0]\nfree = [animal for animal in cards[1] if animal != first]\nprint(len(free) > 0)',
        claim: 'I say True whenever two riders can both ride.',
        truth: 'ways = 0\nfor x in cards[0]:\n    for y in cards[1]:\n        if x != y:\n            ways = ways + 1\nprint(ways > 0)',
        values: ['[["FOX"], ["FOX"]]', '[["FOX", "OWL"], ["FOX"]]', '[["FOX", "OWL"], ["BEAR"]]'],
      },
    },
  ],
}
