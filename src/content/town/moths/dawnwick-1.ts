import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Peeker',
  epithet: 'who saw the answers first',
  hello: 'I know how this ends. I always look at the last page.',
  bye: 'Light? Already? I did not see that coming. How lovely.',
  pattern: 'peacock eyes on every wing, all of them half shut and looking sideways',
  eyes: [
    {
      lesson: 'ml-features',
      read: 'stick = [4, 1, 6]\nknown = stick[:2]\nminutes = stick[2]\nfor n in known:\n    dark(n)\ndark(minutes - 1)',
      hit: {
        kind: 'mend',
        code: 'clues = row[:3]\nanswer = row[2]\nprint(clues)',
        line: 1,
        right: 'clues = row[:2]',
        should: 'A row is two clues, then the answer. Show the clues, never the answer.',
      },
    },
    {
      lesson: 'ml-split',
      read: 'rows = [2, 5, 0, 6, 3]\ncut = len(rows) - 2\nfor n in rows[:cut]:\n    dark(n)\ndark(rows[cut] - 2)',
      hit: {
        kind: 'throw',
        code: 'rows = [5, 8, 3, 6]\nprint(rows[:-n])',
        claim: 'I hide the last n and learn from the rest.',
        truth: 'rows = [5, 8, 3, 6]\nprint(rows[:len(rows) - n])',
        values: ['1', '0', '4'],
      },
    },
    {
      lesson: 'ml-nearest',
      read: 'me = 4\ndoors = [0, 3, 9, 5, 6]\nnear = sorted(doors, key=lambda d: abs(d - me))\nfor door in near[:3]:\n    dark(door)\ndark(near[-1] - 8)',
      hit: {
        kind: 'throw',
        code: 'best = 2\nfor door in [2, 6, 9]:\n    if door - me < best - me:\n        best = door\nprint(best)',
        claim: 'Of doors 2, 6 and 9, I name your closest.',
        truth: 'best = 2\nfor door in [2, 6, 9]:\n    if abs(door - me) < abs(best - me):\n        best = door\nprint(best)',
        values: ['1', '4', '7'],
      },
    },
    {
      lesson: 'ml-error',
      read: 'said = [4, 9, 2]\ncame = [1, 5, 8]\nworst = 0\nfor s, c in zip(said, came):\n    gap = abs(c - s)\n    dark(gap)\n    worst = max(worst, gap)\ndark(worst - 1)',
      hit: {
        kind: 'mend',
        code: 'total = 0\nfor said, came in trams:\n    total += came - said\nprint(total / len(trams))',
        line: 3,
        right: '    total += abs(came - said)',
        should: 'Say how far off a tram is on average. Early must not hide late.',
      },
    },
    {
      lesson: 'ml-alert',
      read: 'line = 4\nfor fire, grey in [[1, 4], [0, 6], [1, 2], [0, 3], [1, 5]]:\n    rang = grey >= line\n    if rang and not fire:\n        dark(grey)\n    elif fire and not rang:\n        dark(grey)\n        dark(grey - 1)',
      hit: {
        kind: 'throw',
        code: 'caught = nights.count(["fire", "rang"])\nrings = [n for n in nights if n[1] == "rang"]\nprint(caught / len(rings))',
        claim: 'I say what share of the fires I rang for.',
        truth: 'caught = nights.count(["fire", "rang"])\nfires = [n for n in nights if n[0] == "fire"]\nprint(caught / len(fires))',
        values: ['[["fire", "rang"], ["calm", "quiet"]]', '[["fire", "rang"], ["fire", "quiet"]]', '[["fire", "rang"], ["fire", "quiet"], ["calm", "rang"]]'],
      },
    },
  ],
}
