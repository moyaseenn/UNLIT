import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Unraveller',
  epithet: 'who pulls one thread',
  hello: 'One thread. I only ever pull the one.',
  bye: 'Somebody should have tied a knot in me. Years ago.',
  pattern: 'running stitches that come loose toward the edge, one thread trailing off each wing',
  eyes: [
    {
      lesson: '65-text',
      read: 'thread = " red "\ndark(len(thread))\ndark(len(thread.strip()))\nif thread[0] == "r":\n    dark(0)\nelse:\n    dark(6)',
      hit: { kind: 'throw', code: 'print(word[0] + word[2])', claim: 'I say the first letter and the last.', truth: 'print(word[0] + word[-1])', values: ['"hem"', '"stitch"', '"sew"'] },
    },
    {
      lesson: '65-lists',
      read: 'kept = []\nfor n in [5, 2, 6, 1, 0]:\n    if n < 4:\n        kept.append(n)\ndark(len(kept))\nfor n in kept:\n    dark(n)',
      hit: { kind: 'mend', code: 'kept = []\nfor bead in ["red", "blue", "red"]:\n    kept = [bead]\nprint(kept)', line: 3, right: '    kept.append(bead)', should: 'Keep every bead, in order, then show them all once.' },
    },
    {
      lesson: '65-listmethods',
      read: 'row = [5, 1]\nsame = row\nother = row.copy()\nsame.append(6)\nother.append(2)\nfor n in row:\n    dark(n)\ndark(len(other))',
      hit: { kind: 'throw', code: 'row.sort()\nprint(row.index(min(row)))', claim: 'I say where the smallest one sits.', truth: 'print(row.index(min(row)))', values: ['[1, 5, 3]', '[4, 2, 9]', '[2, 2, 8]'] },
    },
    {
      lesson: '65-tuples',
      read: 'pair = (2, 5)\na, b = pair\na, b = b, a\ndark(a)\ndark(a - 1)\nfor x, y in [(0, 3), (6, 1)]:\n    dark(y)',
      hit: {
        kind: 'mend',
        code: 'for size, name in [("Ana", 38), ("Bo", 42)]:\n    if size > 40:\n        print(name)',
        line: 1,
        right: 'for name, size in [("Ana", 38), ("Bo", 42)]:',
        should: 'Say the name on every box with a size over 40.',
      },
    },
    {
      lesson: '65-maps',
      read: 'rooms = {"Ana": 3, "Bo": 1}\nrooms["Ana"] = 6\ndark(rooms["Ana"])\ndark(rooms.get("Cy", 2))\nfor name in rooms:\n    if rooms[name] < 5:\n        dark(rooms[name] + 3)',
      hit: {
        kind: 'throw',
        code: 'tally = {}\nfor colour in threads:\n    tally[colour] = 1\nprint(tally)',
        claim: 'I count the threads of each colour.',
        truth: 'tally = {}\nfor colour in threads:\n    tally[colour] = tally.get(colour, 0) + 1\nprint(tally)',
        values: ['["red"]', '["red", "blue", "red"]', '["blue", "green"]'],
      },
    },
  ],
}
