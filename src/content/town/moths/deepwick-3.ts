import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Loose Link',
  epithet: 'who lets go',
  hello: 'I was holding something. It was important. Where is it?',
  bye: 'You caught me. Usually I am the one who does the dropping.',
  pattern: 'a chain across both wings, open in the middle, one link falling',
  eyes: [
    {
      lesson: '66-links',
      read: 'after = [2, 4, 5, None, 0, 3]\nspot = 4\nwhile spot is not None:\n    dark(spot)\n    spot = after[spot]',
      hit: {
        kind: 'mend',
        code: 'after = [2, None, 3, None]\nspot = 0\nwhile after[spot] is not None:\n    spot = spot + 1\nprint(spot)',
        line: 4,
        right: '    spot = after[spot]',
        should: 'Follow the chain from link 0 and say which link is the last.',
      },
    },
    {
      lesson: '66-nodes',
      read: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\na = Node(1, Node(4, Node(6, Node(2, None))))\na.next = a.next.next\ndark(a.next.data)\ndark(a.next.next.data)',
      hit: {
        kind: 'mend',
        code: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\ncar = Node("mail", Node("milk", None))\nnew = Node("coal", None)\ncar.next = new\nwhile car is not None:\n    print(car.data)\n    car = car.next',
        line: 6,
        right: 'new = Node("coal", car.next)',
        should: 'Couple a coal car behind the mail car. The milk stays on the train.',
      },
    },
    {
      lesson: '66-search',
      read: 'lo, hi = 0, 7\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    dark(mid)\n    if mid < 6:\n        lo = mid + 1\n    else:\n        hi = mid\ndark(hi - lo)',
      hit: {
        kind: 'throw',
        code: 'row = [2, 5, 8, 11]\nlo, hi = 0, 3\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if row[mid] < n:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(row[lo] == n)',
        claim: 'I say if your number is in my row.',
        truth: 'row = [2, 5, 8, 11]\nlo, hi = 0, 3\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if row[mid] < n:\n        lo = mid + 1\n    else:\n        hi = mid\nprint(row[lo] == n)',
        values: ['2', '5', '11'],
      },
    },
    {
      lesson: '66-chains',
      read: 'hooks = [[], [], []]\nfor n in [4, 0, 6, 1]:\n    hooks[n % 3].append(n)\nfor n in hooks[1]:\n    dark(n)\ndark(len(hooks[0]))',
      hit: {
        kind: 'throw',
        code: 'hooks = [[4, 2], [1, 7]]\nhook = hooks[n % 2]\nprint(hook[0] == n)',
        claim: 'I say if your coat hangs here.',
        truth: 'hooks = [[4, 2], [1, 7]]\nhook = hooks[n % 2]\nprint(n in hook)',
        values: ['1', '2', '3'],
      },
    },
    {
      lesson: '66-hashing',
      read: 'row = [0, 1, None, 3, 4]\nspot = 8 % 5\nrow[0] = None\nwhile row[spot] is not None:\n    dark(spot)\n    spot = (spot + 1) % 5\ndark(spot)\ndark(8 // 5)',
      hit: {
        kind: 'throw',
        code: 'row = [8, "X", 5, None]\nspot = n % 4\nwhile row[spot] not in [n, "X", None]:\n    spot = (spot + 1) % 4\nprint(row[spot] == n)',
        claim: 'I say if your letter is here.',
        truth: 'row = [8, "X", 5, None]\nspot = n % 4\nwhile row[spot] not in [n, None]:\n    spot = (spot + 1) % 4\nprint(row[spot] == n)',
        values: ['8', '9', '5'],
      },
    },
  ],
}
