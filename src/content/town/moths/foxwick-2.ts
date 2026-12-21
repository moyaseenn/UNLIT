import type { GreatMoth } from '../../town'

export const moth: GreatMoth = {
  name: 'The Sure Thing',
  epithet: 'who has never been wrong, it says',
  hello: 'I am never wrong. I asked myself, and I was sure.',
  bye: 'So I was wrong. Oh. It weighs nothing at all.',
  pattern: 'gold stars with an open eye in each, one eye looking away',
  eyes: [
    {
      lesson: 'ai-odds',
      read: 'days = [["rain", 3], ["dry", 1], ["rain", 5], ["dry", 4]]\nwet = 0\nfor sky, ledge in days:\n    if sky == "rain":\n        wet += 1\n        dark(ledge)\ndark(wet)\ndark(len(days))',
      hit: {
        kind: 'throw',
        code: 'print(sum(hits) / 4)',
        claim: 'I say what share of my guesses came true.',
        truth: 'print(sum(hits) / len(hits))',
        values: ['[1, 0, 1, 1]', '[0, 0, 0, 0]', '[1, 0]'],
      },
    },
    {
      lesson: 'ai-payoff',
      read: 'plans = [[0.5, 8], [0.25, 4], [1, 2]]\nbest = 0\nfor chance, coins in plans:\n    worth = int(chance * coins)\n    dark(worth)\n    best = max(best, worth)\ndark(best + 2)',
      hit: {
        kind: 'throw',
        code: 'best = plans[0]\nfor plan in plans:\n    if plan[1] > best[1]:\n        best = plan\nprint(best)',
        claim: 'From chances and prizes, I pick the plan worth most.',
        truth: 'best = plans[0]\nfor plan in plans:\n    if plan[0] * plan[1] > best[0] * best[1]:\n        best = plan\nprint(best)',
        values: ['[[0.5, 2], [0.5, 8]]', '[[1, 3], [0.1, 20]]', '[[0.5, 4], [1, 9]]'],
      },
    },
    {
      lesson: 'ai-audit',
      read: 'rows = [["front", 5, 1], ["back", 2, 2], ["side", 5, 0]]\ntotal = 0\nfor name, came, missed in rows:\n    dark(came - missed)\n    if missed == came:\n        dark(6)\n    total += missed\ndark(total)',
      hit: {
        kind: 'mend',
        code: 'share = 0\nif came > 0:\n    share = missed / came\nprint(share)',
        line: 1,
        right: 'share = None',
        should: 'Say what share was missed. When nobody came, say `None`, not that all went well.',
      },
    },
    {
      lesson: 'ai-future',
      read: 'glow = [1, 0, 8]\nfor i in [1, 0]:\n    glow[i] += glow[i + 1] // 2\n    dark(glow[i])\ndark(glow[2] - glow[0])\ndark(glow[1] + 2)',
      hit: {
        kind: 'mend',
        code: 'total = 0\nweight = 1\nfor coin in coins:\n    total += weight * coin\n    weight = fade\nprint(total)',
        line: 5,
        right: '    weight *= fade',
        should: 'Tonight counts in full. Every night after that fades once more.',
      },
    },
    {
      lesson: 'ai-q',
      read: 'score = [4, 2]\nfor door, cheese in [[0, 0], [1, 6], [0, 8]]:\n    score[door] += (cheese - score[door]) // 2\n    dark(score[door])\ndark(score.index(max(score)))',
      hit: {
        kind: 'throw',
        code: 'guess = 8\nif seen > guess:\n    guess += 0.5 * (seen - guess)\nprint(guess)',
        claim: 'I move halfway to whatever I see. Always.',
        truth: 'guess = 8\nguess += 0.5 * (seen - guess)\nprint(guess)',
        values: ['12', '2', '20'],
      },
    },
  ],
}
