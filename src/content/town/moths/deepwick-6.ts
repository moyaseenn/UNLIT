import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Wanderer',
  epithet: 'who has been here before',
  hello: 'Have we met? You look like a corner I know.',
  bye: 'Oh. This way. It was this way the whole time.',
  pattern: 'a maze on each wing, with one thread running through it that stops too soon',
  eyes: [
    {
      lesson: '66-graphs',
      read: 'doors = [[2], [], [0, 4], [], [2]]\nfor i, row in enumerate(doors):\n    if row == []:\n        dark(i)\nfor door in doors[2]:\n    dark(door)',
      hit: {
        kind: 'throw',
        code: 'print(1 in caves[0])',
        claim: 'I say True when 0 and 1 lead both ways.',
        truth: 'print(1 in caves[0] and 0 in caves[1])',
        values: ['[[1], [0]]', '[[1], []]', '[[], [0]]'],
      },
    },
    {
      lesson: '66-parallel',
      read: 'ovens = [[2, 1], [5], [1, 1]]\nlast = 0\nfor trays in ovens:\n    dark(sum(trays))\n    last = max(last, sum(trays))\ndark(last - 1)',
      hit: {
        kind: 'mend',
        code: 'last = 0\nfor trays in ovens:\n    last += sum(trays)\nprint(last)',
        line: 3,
        right: '    last = max(last, sum(trays))',
        should: 'All ovens start together. Say the minute when the last one is done.',
      },
    },
    {
      lesson: '66-bfs',
      read: 'from collections import deque\ntunnels = {0: [3, 1], 3: [5], 1: [6]}\nline = deque([0])\nfor turn in range(3):\n    cave = line.popleft()\n    dark(cave)\n    for other in tunnels[cave]:\n        line.append(other)',
      hit: {
        kind: 'mend',
        code: 'from collections import deque\nline = deque([0])\nwhile line:\n    cave = line.pop()\n    print(cave)\n    for other in tunnels[cave]:\n        line.append(other)',
        line: 4,
        right: '    cave = line.popleft()',
        should: 'Say the caves in rings, everything near before anything far.',
      },
    },
    {
      lesson: '66-dfs',
      read: 'caves = [[4, 1], [6], [3], [], [2], [], []]\ndef go(cave, deep):\n    if deep > 1:\n        dark(cave)\n    for other in caves[cave]:\n        go(other, deep + 1)\ngo(0, 0)',
      hit: {
        kind: 'mend',
        code: 'way = []\ndef go(cave):\n    way.append(cave)\n    print(way)\n    for other in caves[cave]:\n        go(other)\n    way.pop(0)\ngo(0)',
        line: 7,
        right: '    way.pop()',
        should: 'Show the way from the start to each cave, dead ends taken off again.',
      },
    },
    {
      lesson: '66-dijkstra',
      read: 'import heapq\nnotes = [(4, 1), (2, 5), (6, 0), (3, 1)]\nheapq.heapify(notes)\nfor turn in range(3):\n    minutes, door = heapq.heappop(notes)\n    dark(door)\ndark(notes[0][0])',
      hit: {
        kind: 'throw',
        code: 'best = ways[0]\nfor way in ways:\n    if len(way) < len(best):\n        best = way\nprint(sum(best))',
        claim: 'I say the minutes of the quickest way.',
        truth: 'print(min([sum(way) for way in ways]))',
        values: ['[[4], [5, 1]]', '[[9], [2, 3]]', '[[3, 1], [6]]'],
      },
    },
  ],
}
