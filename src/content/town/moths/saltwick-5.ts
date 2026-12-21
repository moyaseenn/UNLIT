import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Smudge',
  epithet: 'who was there before you read it',
  hello: 'There was a word here. I sat on it.',
  bye: 'Read me before I dry. Nobody ever has.',
  pattern: 'ink blots folded down the middle, each one nearly a word',
  eyes: [
    {
      lesson: '65-grids',
      read: 'ink = [[0, 3, 1], [5, 2]]\nfor row in ink:\n    dark(row[1])\ndark(ink[0][0])\ndark(ink[1][0])',
      hit: {
        kind: 'throw',
        code: 'n = 0\nfor tile in tiles[0]:\n    n += tile\nprint(n)',
        claim: 'I add up every number in every row.',
        truth: 'n = 0\nfor row in tiles:\n    for tile in row:\n        n += tile\nprint(n)',
        values: ['[[2, 1], [0, 0]]', '[[0, 3], [1, 0]]', '[[4, 4]]'],
      },
    },
    {
      lesson: '65-library',
      read: 'import math\nn = math.isqrt(17)\ndark(n)\ndark(math.ceil(n / 3))\nfor k in range(math.ceil(0.5)):\n    dark(k)',
      hit: {
        kind: 'mend',
        code: 'import math\nboats = people // 4\nprint(boats)',
        line: 2,
        right: 'boats = math.ceil(people / 4)',
        should: 'Say how many boats they need, four people to a boat, nobody left behind.',
      },
    },
    {
      lesson: '65-records',
      read: 'note = "5;1\\n\\n 2;6 "\nfor line in note.splitlines():\n    bits = line.strip().split(";")\n    if len(bits) == 2:\n        dark(int(bits[0]))\ndark(int(bits[1]))\ndark(len(note.splitlines()))',
      hit: {
        kind: 'throw',
        code: 'n = 0\nfor line in page.splitlines():\n    if line != "":\n        n += 1\nprint(n)',
        claim: 'I count the lines with a word on them.',
        truth: 'n = 0\nfor line in page.splitlines():\n    if line.strip() != "":\n        n += 1\nprint(n)',
        values: ['"tea\\n\\nbun"', '" tea\\nbun "', '"tea\\n  \\nbun"'],
      },
    },
    {
      lesson: '65-files',
      read: 'with open("page.txt", "w") as f:\n    f.write("1\\n4")\nwith open("page.txt", "w") as f:\n    f.write("6\\n2\\n0")\nwith open("page.txt") as f:\n    for line in f:\n        dark(int(line.strip()))',
      hit: {
        kind: 'mend',
        code: 'n = 0\nwith open("page.txt") as f:\n    for line in f:\n        if line == "INK":\n            n += 1\nprint(n)',
        line: 4,
        right: '        if line.strip() == "INK":',
        should: 'Count every line that says INK, also the ones with a line break.',
      },
    },
    {
      lesson: '65-csv',
      read: 'import csv\nwith open("blots.csv", "w") as f:\n    f.write(\'5,"3,6"\\n0,1,2\')\nwith open("blots.csv") as f:\n    for row in csv.reader(f):\n        dark(len(row))\n        dark(int(row[0]))\ndark(int(row[1]))',
      hit: {
        kind: 'throw',
        code: 'print(label.split(",")[0])',
        claim: 'I say the whole name on any label.',
        truth: 'import csv\nwith open("label.csv", "w") as f:\n    f.write(label)\nwith open("label.csv") as f:\n    for row in csv.reader(f):\n        print(row[0])',
        values: ["'salt,4'", "'green tea,4'", "'\"tea, green\",4'"],
      },
    },
  ],
}
