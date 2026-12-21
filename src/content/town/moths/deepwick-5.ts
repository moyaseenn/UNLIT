import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Pruner',
  epithet: 'who cuts the wrong branch',
  hello: 'Hold still. One branch has to go. This one, I think.',
  bye: 'It was the other one. It is always the other one.',
  pattern: 'bare twigs on both wings, one on each cut far too short',
  eyes: [
    {
      lesson: '66-trees',
      read: 'tree = [4, [1, [], [3, [], []]], [6, [], []]]\nwhile tree:\n    key, left, right = tree\n    dark(key)\n    if key > 2:\n        tree = left\n    else:\n        tree = right',
      hit: {
        kind: 'throw',
        code: 'low = tree[0]\nif tree[1] != []:\n    low = tree[1][0]\nprint(low)',
        claim: 'I say the lowest number in any search tree.',
        truth: 'low = tree\nwhile low[1] != []:\n    low = low[1]\nprint(low[0])',
        values: ['[5, [3, [], []], []]', '[4, [], [6, [], []]]', '[7, [3, [1, [], []], []], []]'],
      },
    },
    {
      lesson: '66-bst',
      read: 'def tall(tree):\n    if tree == []:\n        return -1\n    return 1 + max(tall(tree[1]), tall(tree[2]))\ntwig = [6, [], []]\ndark(tall(twig))\ndark(tall([3, [2, twig, []], twig]))\ndark(tall([5, [], twig]) + 4)',
      hit: {
        kind: 'mend',
        code: 'key, left, right = tree\nif left == []:\n    tree = []\nelse:\n    tree = left\nprint(tree)',
        line: 3,
        right: '    tree = right',
        should: 'Cut the top off. The only branch under it takes its place.',
      },
    },
    {
      lesson: '66-heap',
      read: 'heap = [0, 3, 1, 5, 6, 2]\ni = 4\ndark(i)\nwhile i > 0:\n    i = (i - 1) // 2\n    dark(heap[i])',
      hit: { kind: 'throw', code: 'print(heap[1])', claim: 'I say who is next after the top.', truth: 'print(min(heap[1:3]))', values: ['[1, 2, 5]', '[2, 4, 4]', '[1, 6, 3]'] },
    },
    {
      lesson: '66-priority',
      read: 'import heapq\nline = [(2, 5), (1, 6), (2, 0)]\nheapq.heapify(line)\nfor n in range(2):\n    first, spot = heapq.heappop(line)\n    dark(spot)\ndark(first + 1)',
      hit: {
        kind: 'mend',
        code: 'import heapq\nfor visit in range(3):\n    number, what = heapq.heappop(beds)\n    print(what)\n    heapq.heappush(beds, (number, what))',
        line: 5,
        right: '    heapq.heappush(beds, (number + 1, what))',
        should: 'Each visit goes to the lowest number and makes it 1 higher.',
      },
    },
  ],
}
