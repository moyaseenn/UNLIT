import type { Place } from '../../town'

export const place: Place = {
  id: 'math-dot',
  name: 'The Shadow Clock',
  kind: 'shadow clock tower',
  features: ['a great round face with iron hands pointing every way at once', 'no numbers on it, only scratches where shadows have been', 'a bench underneath, worn at one end by people waiting'],
  alive: 'one long shadow swings round the face and stops on the hour',
  gift: 'fan',
  owner: { name: 'Clementine', look: { build: 'small', head: 'bun', extra: 'glasses' }, habit: 'tells you the time very precisely and then doubts it' },
  idea: 'Measure how much two arrows agree',
  pays: { code: 'tune = [1, 2, 3]\nhum = [a * b for a, b in zip(tune, [5, 3, 1])]', says: 'Two rows, multiplied pair by pair. Change one and listen.' },
  arrive: 'You are late. Or early. The clock has stopped, so who knows?',
  lit: 'It is ten past two. What are you doing up?',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'def agree(moon, hand):\n    pass',
        checks: [
          { call: 'agree([1, 3], [2, 4])', want: 14 },
          { call: 'agree([1, 3], [-2, -4])', want: -14 },
          { call: 'agree([4, -2], [1, 2])', want: 0 },
          { call: 'agree([1, -2, 3], [-1, 1, 2])', want: 3 },
          { call: 'agree([5, 0], [0, 7])', want: 0 },
          { call: 'agree([2, 2], [2, 2])', want: 8 },
        ],
        answers: [
          'def agree(moon, hand):\n    total = 0\n    for m, h in zip(moon, hand):\n        total += m * h\n    return total',
          'def agree(moon, hand):\n    return sum([m * h for m, h in zip(moon, hand)])',
        ],
        wrong: [
          { code: 'def agree(moon, hand):\n    return [m * h for m, h in zip(moon, hand)]', slip: 'multiplies the pairs but never adds them up' },
          { code: 'def agree(moon, hand):\n    return sum(moon) * sum(hand)', slip: 'adds first, so across gets mixed up with up' },
          { code: 'def agree(moon, hand):\n    return sum([m + h for m, h in zip(moon, hand)])', slip: 'adds the pairs instead of multiplying them' },
        ],
      },
      ask: 'The moon points one way, my hand another. Are they friends?',
      job: '`moon` and `hand` are arrows. Write `agree(moon, hand)`. Multiply first with first, second with second, and so on. Return the total. Above 0 they point much the same way, below 0 against each other.',
      given: { moon: 'across, up, sometimes a third number', hand: 'an arrow with as many numbers' },
      opener: {
        kind: 'carry',
        code: 'cups = [2, 0, 3]\nprices = [4, 9, 1]\nfor c, p in zip(cups, prices):\n    print(c * p)',
        stops: [
          { line: 4, pick: 'value', wrong: ['6', '18'] },
          { line: 4, visit: 2, pick: 'value', wrong: ['9', '8'] },
        ],
      },
      tell: ['Two lists, side by side. I work pair by pair.', 'Three pairs, three answers. Nobody asked me for a total.'],
      scrap: {
        code: 'hours = [3, 1]\npay = [2, 5]\nprint([h * p for h, p in zip(hours, pay)])',
        notes: ['Two arrows going the same way make a big number. Going opposite ways, a minus. It still delights me.', '`zip` brings the pairs. Keep one total beside them, and let every pair add its bit.', 'total = 0\nfor m, h in zip(___, ___):\n    total += ___\nreturn total'],
      },
      deep: 'Why does this measure agreeing? If both arrows go right, their first numbers multiply to a plus. One right and one left make a minus. The same for up and down. Then it is all added together. A big plus means the same way, a minus means against each other, 0 means neither. People call it the dot product.',
      done: 'Old friends. Look at them, pointing at the same roof.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def length(arrow):\n    pass',
        checks: [
          { call: 'length([3, 4])', want: 5 },
          { call: 'length([-3, 4])', want: 5 },
          { call: 'length([1, 2, 2])', want: 3 },
          { call: 'length([0, 0])', want: 0 },
          { call: 'length([1, 1])', want: 1.4142135623730951 },
          { call: 'length([5, -12])', want: 13 },
        ],
        answers: [
          'def length(arrow):\n    return sum([n * n for n in arrow]) ** 0.5',
          'def length(arrow):\n    total = 0\n    for n in arrow:\n        total += n ** 2\n    return total ** 0.5',
        ],
        wrong: [
          { code: 'def length(arrow):\n    return sum(arrow)', slip: 'walks round the corner, not straight across' },
          { code: 'def length(arrow):\n    return sum([n * n for n in arrow])', slip: 'stops before the `** 0.5`, so it comes out far too long' },
          { code: 'def length(arrow):\n    return round(sum([n * n for n in arrow]) ** 0.5)', slip: 'rounds, and most shadows stop between two marks' },
        ],
      },
      ask: 'A long shadow, a short ruler. I measured across, then up.',
      job: 'Write `length(arrow)`. Return how long `arrow` is, straight from end to end. That length times itself is the same as every number in `arrow` times itself, all added up. Do not round.',
      given: { arrow: 'across, up, sometimes a third number' },
      opener: {
        kind: 'leap',
        code: 'print(9 ** 0.5)\nprint(9 + 16)\nprint((9 + 16) ** 0.5)',
        planks: ['3.0\n25\n7.0', '3.0\n25\n5.0', '4.5\n25\n12.5'],
        right: 1,
        why: 'Which number times itself is 25? Five. I add before I ask.',
      },
      tell: ['Three lines. Most people fall in at the third.', '`** 0.5` finds the number that was multiplied by itself.'],
      scrap: {
        code: 'field = [-5, 12]\nsquares = [n * n for n in field]\nprint(squares)\nprint(sum(squares))',
        notes: ['Straight across a field is shorter than round the edge. Ask any goat.', 'A number times itself is never minus, so left and right count the same. The last step I kept back.', 'total = sum([___ * ___ for n in arrow])\nreturn total ** ___'],
      },
      deep: 'Draw it. 3 across, then 4 up, then the straight line back to the start. That line is 5. The squares on the two short sides, 9 and 16, make the square on the long one, 25. It works with three numbers too. And look: that 25 is the arrow agreeing with itself.',
      done: 'I had seven. I must have walked round the corner.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def hour(moon, hands):\n    pass',
        checks: [
          { call: 'hour([2, -2], [[1, 0], [1, 1], [0, 1]])', want: 2 },
          { call: 'hour([0, 3], [[1, 0], [1, 1], [0, 1]])', want: 1 },
          { call: 'hour([1, 2], [[1, 0], [1, 1], [0, 1]])', want: 0 },
          { call: 'hour([0, 0], [[1, 0], [1, 1], [0, 1]])', want: 0 },
          { call: 'hour([4, 2], [[2, 1], [1, -2], [-1, 2]])', want: 2 },
          { call: 'hour([3, 1], [[-1, 2], [-1, 1], [1, 1], [-2, 6]])', want: 4 },
        ],
        answers: [
          'def hour(moon, hands):\n    if moon == [0, 0]:\n        return 0\n    for i in range(len(hands)):\n        total = sum([m * h for m, h in zip(moon, hands[i])])\n        if total == 0:\n            return i + 1\n    return 0',
          'def hour(moon, hands):\n    if moon == [0, 0]:\n        return 0\n    number = 1\n    for hand in hands:\n        if moon[0] * hand[0] + moon[1] * hand[1] == 0:\n            return number\n        number += 1\n    return 0',
        ],
        wrong: [
          { code: 'def hour(moon, hands):\n    for i in range(len(hands)):\n        if moon[0] * hands[i][0] + moon[1] * hands[i][1] == 0:\n            return i + 1\n    return 0', slip: 'reads an hour off the clock on a night with no moon' },
          { code: 'def hour(moon, hands):\n    if moon == [0, 0]:\n        return 0\n    for i in range(len(hands)):\n        if moon[0] * hands[i][0] + moon[1] * hands[i][1] <= 0:\n            return i + 1\n    return 0', slip: 'also stops at a hand that points against the moon' },
          { code: 'def hour(moon, hands):\n    if moon == [0, 0]:\n        return 0\n    for i in range(len(hands)):\n        if moon[0] * hands[i][0] + moon[1] * hands[i][1] == 0:\n            return i\n    return 0', slip: 'counts the hands from 0, so it is always an hour slow' },
        ],
      },
      ask: 'One hand and the moonlight make a square corner. That\'s the hour.',
      job: 'Multiply a hand with `moon` pair by pair and add. Write `hour(moon, hands)`. Return the number, from 1, of the first hand that gives 0. No such hand, or `moon` is `[0, 0]`: return 0.',
      given: { moon: 'the moonlight, `[0, 0]` means no moon', hands: 'one arrow for each hour' },
      opener: {
        kind: 'toy',
        code: 'door = [2, 3]\nwind = [{{1|1..4}}, {{2|-4..4}}]\npush = 0\nfor d, w in zip(door, wind):\n    push += d * w\nprint(push)',
        goal: '0',
        ask: 'Turn the wind until it does nothing to the door.',
      },
      tell: ['With the door is a plus. Against the door is a minus.', 'The push is 0. They meet like the corner of a book.'],
      scrap: {
        code: 'flag = [4, -2]\npoles = [[1, 1], [0, 2], [2, 4]]\nfor pole in poles:\n    both = sum([a * b for a, b in zip(flag, pole)])\n    print(pole, both)',
        notes: ['Zero is neither with nor against. A square corner. I hung every door in this street that way.', 'No moon gives zero with everybody. Deal with that night first, before you look at any hand.', 'if moon == ___:\n    return ___\nfor i in range(len(hands)):\n    ...\n    if ___ == 0:\n        return ___\nreturn ___'],
      },
      deep: 'Two arrows at a right angle always give 0. Whatever across adds, up takes away again. So you can find a square corner with nothing but sums. But an arrow of zeros gives 0 with everybody, and it points nowhere. That is why the moonless night has to be asked about before you trust a zero.',
      done: 'Two o\'clock. So I was not late. For what, though?',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def reach(moon, hand):\n    pass',
      checks: [
        { call: 'reach([3, 4], [1, 0])', want: 3 },
        { call: 'reach([3, 4], [10, 0])', want: 3 },
        { call: 'reach([3, 4], [3, 4])', want: 5 },
        { call: 'reach([1, 3], [7, 24])', want: 3.16 },
        { call: 'reach([-6, 1], [2, 0])', want: -6 },
        { call: 'reach([3, 0, 3], [1, 2, 2])', want: 3 },
      ],
      answers: [
        'def reach(moon, hand):\n    both = sum([m * h for m, h in zip(moon, hand)])\n    long = sum([h * h for h in hand]) ** 0.5\n    return both / long',
        'def reach(moon, hand):\n    both = 0\n    squares = 0\n    for m, h in zip(moon, hand):\n        both += m * h\n        squares += h * h\n    return both / squares ** 0.5',
      ],
      wrong: [
        { code: 'def reach(moon, hand):\n    return sum([m * h for m, h in zip(moon, hand)])', slip: 'never divides, so a longer hand gets more light' },
        { code: 'def reach(moon, hand):\n    return sum([m * h for m, h in zip(moon, hand)]) / sum([h * h for h in hand])', slip: 'divides by the squares and forgets the `** 0.5`' },
        { code: 'def reach(moon, hand):\n    return sum([m * h for m, h in zip(moon, hand)]) / len(hand)', slip: 'divides by how many numbers there are, not how long it is' },
      ],
    },
    ask: 'Short hand, long hand. The moonlight reaches equally far along both.',
    job: 'Write `reach(moon, hand)`. Multiply the arrows pair by pair and add. Divide that by how long `hand` is, straight from end to end. Return it, not rounded. `hand` is never all zeros.',
    given: { moon: 'the way the light goes', hand: 'an arrow with as many numbers' },
    done: 'Both the same. So the long one was showing off.',
  },
  returns: [
    {
      who: 'Somebody with new pen friends',
      task: {
        mode: 'function',
        starter: 'def closest(mine, others):\n    pass',
        checks: [
          { call: 'closest([1, -1, 1], {"Ada": [1, 1, 1], "Bo": [1, -1, 0]})', want: 'Bo' },
          { call: 'closest([1, 1, 1], {"Ada": [1, 1, 1], "Bo": [1, -1, 0]})', want: 'Ada' },
          { call: 'closest([1, 1], {"Ida": [1, -1], "Jo": [0, 0]})', want: 'Ida' },
          { call: 'closest([1, 1], {"Kit": [-1, -1], "Lu": [-1, 0]})', want: 'Lu' },
          { call: 'closest([0, 0, 1], {"Ned": [0, 0, -1], "Oz": [1, 1, 1]})', want: 'Oz' },
          { call: 'closest([1], {"Max": [-1]})', want: 'Max' },
        ],
        answers: [
          'def closest(mine, others):\n    best = None\n    top = 0\n    for name in others:\n        points = sum([a * b for a, b in zip(mine, others[name])])\n        if best == None or points > top:\n            best = name\n            top = points\n    return best',
        ],
        wrong: [
          { code: 'def closest(mine, others):\n    best = None\n    top = 0\n    for name in others:\n        points = sum([a * b for a, b in zip(mine, others[name])])\n        if points > top:\n            best = name\n            top = points\n    return best', slip: 'starts the best at 0, so with no friends about it says nobody' },
          { code: 'def closest(mine, others):\n    best = None\n    top = 0\n    for name in others:\n        points = 0\n        for a, b in zip(mine, others[name]):\n            if a == b:\n                points += 1\n        if best == None or points > top:\n            best = name\n            top = points\n    return best', slip: 'counts what is the same and lets the quarrels go free' },
        ],
      },
      ask: 'They all wrote back. Which one is most like me?',
      job: '1 is yes, -1 is no. The same answer earns 1 point, opposite answers cost 1. A 0 is no idea and counts nothing. Write `closest(mine, others)`. Return the best name, first on a tie.',
      given: { mine: 'my answers, in order', others: 'a dictionary, each name with their answers' },
      done: 'Bo hates raisins too. I am writing back tonight.',
    },
    {
      who: 'A dog walker',
      task: {
        mode: 'function',
        starter: 'def nearest(here, trees):\n    pass',
        checks: [
          { call: 'nearest([0, 0], [[0, 5], [3, 3]])', want: [3, 3] },
          { call: 'nearest([0, 4], [[0, 5], [3, 3]])', want: [0, 5] },
          { call: 'nearest([0, 0], [[-2, 0], [2, 0]])', want: [-2, 0] },
          { call: 'nearest([1, 1], [[9, 9]])', want: [9, 9] },
          { call: 'nearest([5, 5], [[1, 1], [6, 7], [5, 9]])', want: [6, 7] },
        ],
        answers: [
          'def nearest(here, trees):\n    best = trees[0]\n    way = None\n    for tree in trees:\n        far = sum([(b - a) ** 2 for a, b in zip(here, tree)]) ** 0.5\n        if way == None or far < way:\n            best = tree\n            way = far\n    return best',
          'def nearest(here, trees):\n    def far(tree):\n        return (tree[0] - here[0]) ** 2 + (tree[1] - here[1]) ** 2\n    return min(trees, key=far)',
        ],
        wrong: [
          { code: 'def nearest(here, trees):\n    def far(tree):\n        return abs(tree[0] - here[0]) + abs(tree[1] - here[1])\n    return min(trees, key=far)', slip: 'counts the steps round the corner, not the straight way' },
          { code: 'def nearest(here, trees):\n    def far(tree):\n        return tree[0] ** 2 + tree[1] ** 2\n    return min(trees, key=far)', slip: 'measures from the corner of the map, not from `here`' },
        ],
      },
      ask: 'He has to go. Now. Which tree is the nearest?',
      job: 'Places are `[across, up]`. Write `nearest(here, trees)`. Return the tree with the shortest straight way from `here`, the first one on a tie. There is always at least one tree.',
      given: { here: 'where the dog is standing', trees: 'a list of places' },
      done: 'That one. Good boy. We will say no more.',
    },
    {
      who: 'A seesaw painter',
      task: {
        mode: 'function',
        starter: 'def tips(weights, places):\n    pass',
        checks: [
          { call: 'tips([30, 20], [-1, 2])', want: 'RIGHT' },
          { call: 'tips([30, 20], [-2, 2])', want: 'LEFT' },
          { call: 'tips([30, 20, 10], [-2, 2, 2])', want: 'LEVEL' },
          { call: 'tips([30, 20, 10, 15], [-2, 2, 1, 1])', want: 'RIGHT' },
          { call: 'tips([5, 90], [-3, 0])', want: 'LEFT' },
          { call: 'tips([], [])', want: 'LEVEL' },
        ],
        answers: [
          'def tips(weights, places):\n    pull = sum([w * p for w, p in zip(weights, places)])\n    if pull < 0:\n        return "LEFT"\n    if pull > 0:\n        return "RIGHT"\n    return "LEVEL"',
        ],
        wrong: [
          { code: 'def tips(weights, places):\n    pull = 0\n    for w, p in zip(weights, places):\n        if p < 0:\n            pull -= w\n        elif p > 0:\n            pull += w\n    if pull < 0:\n        return "LEFT"\n    if pull > 0:\n        return "RIGHT"\n    return "LEVEL"', slip: 'weighs both sides but forgets how far out they sit' },
          { code: 'def tips(weights, places):\n    pull = sum(places)\n    if pull < 0:\n        return "LEFT"\n    if pull > 0:\n        return "RIGHT"\n    return "LEVEL"', slip: 'measures the places and forgets who is sitting there' },
        ],
      },
      ask: 'The big one is on the left. So why is it moving?',
      job: 'Everybody pulls their side down by weight times distance. Write `tips(weights, places)`. Return the side that goes down, `LEFT` or `RIGHT`, or `LEVEL` when it balances.',
      given: { weights: 'how heavy each one is', places: 'distance from the middle, minus is left' },
      done: 'The small one, right at the end. It always is.',
    },
  ],
}
