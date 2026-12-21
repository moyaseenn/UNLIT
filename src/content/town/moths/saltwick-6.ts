import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Wrecker',
  epithet: 'who waits for one bad line',
  hello: 'No hurry. One of you will slip. I brought a blanket.',
  bye: 'So much good wood. I only wanted somebody to come and look.',
  pattern: 'broken masts leaning inwards, a torn sail at each wing tip',
  eyes: [
    {
      lesson: '65-errors',
      read: 'for word in ["1", "x", "4"]:\n    try:\n        dark(int(word))\n    except ValueError:\n        dark(6)',
      hit: {
        kind: 'mend',
        code: 'total = 0\nfor word in words:\n    try:\n        total += int(word)\n    except ValueError:\n        break\nprint(total)',
        line: 6,
        right: '        continue',
        should: 'Skip every word that is not a number, and add up all the others.',
      },
    },
    {
      lesson: '65-prompts',
      read: 'tries = 0\nfor reply in ["no", "", "yes", "no"]:\n    tries += 1\n    if reply == "yes":\n        break\n    dark(tries)\ndark(tries + 2)',
      hit: {
        kind: 'throw',
        code: 'for n in replies:\n    if n > 0:\n        break\nprint(n)',
        claim: 'I take the first reply from 1 to 6.',
        truth: 'for n in replies:\n    if n > 0 and n < 7:\n        break\nprint(n)',
        values: ['[0, 3, 5]', '[9, 2, 4]', '[6, 8, 1]'],
      },
    },
    {
      lesson: '65-workshop',
      read: 'def up(n):\n    return n + 1\ndef twice(n):\n    return up(n) * 2\ndark(twice(1))\ndark(up(twice(0)))\ndark(6)',
      hit: { kind: 'throw', code: 'half = n // 2\nprint(half * 2)', claim: 'I halve it, then double it. Nothing gets lost.', truth: 'print(n)', values: ['4', '7', '10'] },
    },
    {
      lesson: '65-objects',
      read: 'class Mast:\n    def __init__(self, spot):\n        self.spot = spot\na = Mast(1)\nb = Mast(4)\na.spot += 2\ndark(a.spot)\ndark(b.spot)',
      hit: {
        kind: 'mend',
        code: 'class Boat:\n    def __init__(self, crates):\n        crates = crates\notter = Boat(5)\nprint(otter.crates)',
        line: 3,
        right: '        self.crates = crates',
        should: 'Each boat remembers its own crates.',
      },
    },
    {
      lesson: '65-objects2',
      read: 'class Wreck:\n    def __init__(self, n):\n        self.n = n\n    def __str__(self):\n        return "5"\nfor w in [Wreck(1), Wreck(2)]:\n    dark(w.n)\n    dark(int(str(w)))',
      hit: {
        kind: 'mend',
        code: 'class Boat:\n    def __init__(self, name):\n        self.name = name\n    def __str__(self):\n        print(self.name)\nprint(Boat("Otter"))',
        line: 5,
        right: '        return self.name',
        should: 'Asked for text, a boat hands back its name.',
      },
    },
  ],
}
