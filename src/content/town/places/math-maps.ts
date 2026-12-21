import type { Place } from '../../town'

export const place: Place = {
  id: 'math-maps',
  name: 'Hall of Mirrors',
  kind: 'hall of bent mirrors',
  features: ['a row of tall mirrors that all lean a different way', 'a door that is only the reflection of a door', 'a ladder standing in the glass and nowhere else'],
  alive: 'the reflections in every glass bow, one after the other',
  gift: 'bounce',
  owner: { name: 'Lazlo', look: { build: 'tall', head: 'hat', extra: 'cane' }, habit: 'bows to his reflections and waits for them to go first' },
  idea: 'Know a whole mirror from two steps',
  pays: { code: 'wide, tall = 2, 1.5\nspeed = speed * wide\njump = jump * tall', says: 'A glass of your own. One number for across, one for up.' },
  arrive: 'After you, I say to the mirror. He never goes first.',
  lit: 'Good evening. Good evening. Look, this time he went first.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'def reflect(right, up, x, y):\n    pass',
        checks: [
          { call: 'reflect([2, 1], [0, 3], 2, 1)', want: [4, 5] },
          { call: 'reflect([2, 1], [0, 3], 2, 2)', want: [4, 8] },
          { call: 'reflect([-1, 0], [0, 1], 3, 2)', want: [-3, 2] },
          { call: 'reflect([2, 1], [-1, 4], 0, 0)', want: [0, 0] },
          { call: 'reflect([1, 1], [3, -2], -2, 1)', want: [1, -4] },
        ],
        answers: [
          'def reflect(right, up, x, y):\n    return [x * right[0] + y * up[0], x * right[1] + y * up[1]]',
          'def reflect(right, up, x, y):\n    return [x * a + y * b for a, b in zip(right, up)]',
        ],
        wrong: [
          { code: 'def reflect(right, up, x, y):\n    return [x * right[0] + y * right[1], x * up[0] + y * up[1]]', slip: 'spends both counts on one push, then both on the other' },
          { code: 'def reflect(right, up, x, y):\n    return [x * right[0], y * up[1]]', slip: 'forgets that a step right can also move him up' },
          { code: 'def reflect(right, up, x, y):\n    return [x + right[0] + up[0], y + right[1] + up[1]]', slip: 'adds each push once, however many steps he takes' },
        ],
      },
      ask: 'I step, he steps. But he steps his own way.',
      job: 'From the middle, one step right puts the reflection at `right`, one step up puts it at `up`. Write `reflect(right, up, x, y)`. Return where it is after `x` steps right and `y` up.',
      given: { x: 'steps right, below zero is left', y: 'steps up, below zero is down' },
      opener: {
        kind: 'carry',
        code: 'here = [0, 0]\nfor step in ["right", "right", "up"]:\n    if step == "right":\n        here = [here[0] + 3, here[1] + 1]\n    else:\n        here = [here[0] - 1, here[1] + 2]\nprint(here)',
        stops: [
          { line: 4, visit: 1, pick: 'value', wrong: ['[1, 0]', '[3, 0]'] },
          { line: 4, visit: 2, pick: 'value', wrong: ['[3, 1]', '[6, 1]'] },
          { line: 6, pick: 'value', wrong: ['[-1, 2]', '[6, 4]'] },
        ],
      },
      tell: ['He takes three steps. The reflection gets three pushes.', 'Every step right is the same push. Every step up is another.'],
      scrap: {
        code: 'loaf = [2, 5]\nbun = [1, 3]\nflour = 4 * loaf[0] + 2 * bun[0]\nprint(flour)',
        notes: ['Two pushes. That is the whole glass. Count how many of each he uses.', 'First numbers go with first numbers, second with second. A step left is a push backwards.', 'return [___ * ___ + ___ * ___, ___ * ___ + ___ * ___]'],
      },
      deep: 'Every step right moves the reflection by the same push. Every step up moves it by the same other push. So two pushes are enough for the whole hall. Three right and two up is three of the first and two of the second, added together. No other spot ever has to be measured.',
      done: 'Twice as far as me, and terribly pleased with himself.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def matrix(right, up):\n    pass',
        checks: [
          { call: 'matrix([0, -1], [1, 0])', want: [[0, 1], [-1, 0]] },
          { call: 'matrix([1, 2, 3], [0, -1, 2])', want: [[1, 0], [2, -1], [3, 2]] },
          { call: 'matrix([2, 0], [0, 3])', want: [[2, 0], [0, 3]] },
          { call: 'matrix([4, 5], [6, 7])', want: [[4, 6], [5, 7]] },
          { call: 'matrix([1, 0, 0, 5], [0, 1, 0, 6])', want: [[1, 0], [0, 1], [0, 0], [5, 6]] },
        ],
        answers: [
          'def matrix(right, up):\n    return [[a, b] for a, b in zip(right, up)]',
          'def matrix(right, up):\n    rows = []\n    for i in range(len(right)):\n        rows.append([right[i], up[i]])\n    return rows',
        ],
        wrong: [
          { code: 'def matrix(right, up):\n    return [right, up]', slip: 'lays the two places down as rows instead of columns' },
          { code: 'def matrix(right, up):\n    return [[right[0], up[0]], [right[1], up[1]]]', slip: 'stops after two rows, even when a place has three numbers' },
        ],
      },
      ask: 'The numbers fell off the frames. Which glass does what?',
      job: 'Write `matrix(right, up)`. Return the matrix of this glass, as a list of rows. Its first column is `right`, its second column is `up`. A place has two numbers or more.',
      given: { right: 'where one step right lands', up: 'where one step up lands' },
      opener: {
        kind: 'leap',
        code: 'A = [[2, 0], [5, 1]]\nx = [1, 0]\nprint([row[0] * x[0] + row[1] * x[1] for row in A])',
        planks: ['[2, 0]', '[2, 6]', '[2, 5]'],
        right: 2,
        why: 'One step right keeps the first number of every row. That is a column.',
      },
      tell: ['One step right goes through this glass. Where does it land?', 'So the first column is where one step right lands.'],
      scrap: {
        code: 'names = ["Ada", "Bo"]\ncoats = ["red", "blue"]\ntable = []\nfor name, coat in zip(names, coats):\n    table.append([name, coat])\nprint(table)',
        notes: ['I say `right` lying down. On the frame it has to stand up.', 'The top row takes the first number of each. `zip` hands them over in pairs.', 'return [[___, ___] for ___, ___ in zip(___, ___)]'],
      },
      deep: 'A matrix looks like loose numbers until you know this. The first column is where one step right lands. The second is where one step up lands. That is all it says. So you can read a glass by its columns, and you can build one by choosing where two steps should go.',
      done: 'This one lays me on my side. Poor hat.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def steady(still, right, up):\n    pass',
        checks: [
          { call: 'steady([0, 0], [2, 1], [0, 3])', want: [[2, 0], [1, 3]] },
          { call: 'steady([4, 1], [6, 2], [4, 4])', want: [[2, 0], [1, 3]] },
          { call: 'steady([-2, 3], [-3, 3], [-2, 4])', want: [[-1, 0], [0, 1]] },
          { call: 'steady([5, 0], [5, 1], [6, 0])', want: [[0, 1], [1, 0]] },
          { call: 'steady([1, 1], [1, 1], [1, 1])', want: [[0, 0], [0, 0]] },
        ],
        answers: [
          'def steady(still, right, up):\n    a = [right[0] - still[0], right[1] - still[1]]\n    b = [up[0] - still[0], up[1] - still[1]]\n    return [[a[0], b[0]], [a[1], b[1]]]',
          'def steady(still, right, up):\n    rows = []\n    for i in range(len(still)):\n        rows.append([right[i] - still[i], up[i] - still[i]])\n    return rows',
        ],
        wrong: [
          { code: 'def steady(still, right, up):\n    return [[right[0], up[0]], [right[1], up[1]]]', slip: 'writes the bump into the matrix as if the glass did it' },
          { code: 'def steady(still, right, up):\n    return [[right[0] - still[0], up[0]], [right[1] - still[1], up[1]]]', slip: 'takes the bump off one push and leaves it on the other' },
          { code: 'def steady(still, right, up):\n    a = [right[0] - still[0], right[1] - still[1]]\n    b = [up[0] - still[0], up[1] - still[1]]\n    return [a, b]', slip: 'lays the two pushes down as rows instead of columns' },
        ],
      },
      ask: 'Somebody came through with a ladder and bumped every single glass.',
      job: 'The bump moved every reflection by the same amount. Now the middle lands at `still`, one step right at `right`, one step up at `up`. Write `steady(still, right, up)`. Return the matrix, without the bump.',
      given: { still: 'where standing in the middle lands', right: 'one step right, bump and all', up: 'one step up, bump and all' },
      opener: {
        kind: 'toy',
        code: 'bump = {{0|0..4}}\nwide = {{1|1..4}}\nfor x in [0, 1, 2]:\n    print(wide * x + bump)',
        goal: '3\n5\n7',
        ask: 'Put the three reflections at 3, 5 and 7.',
      },
      tell: ['One dial moves them all along. One spreads them out.', 'The one who stands at 0 shows the bump and nothing else.'],
      scrap: {
        code: 'jar = [2, 1]\nfull = [7, 4]\nprint([full[0] - jar[0], full[1] - jar[1]])',
        notes: ['Stand in the middle and do nothing. Whatever moves you now is the bump.', 'Take it off both pushes, then write the matrix. I took it off one. The ladder was mine.', 'a = [___ - ___, ___ - ___]\nb = [___ - ___, ___ - ___]\nreturn [[a[0], ___], [___, ___]]'],
      },
      deep: 'A matrix always leaves the middle where it is, because 0 steps means 0 pushes. So if standing still moves you, that is the frame and not the glass. Something that only uses the two pushes, and never bumps you along, is called a linear map. It is a grand name for a very honest mirror.',
      done: 'All eleven of me are straight again. I said sorry.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def stranger(right, up, spots, seen):\n    pass',
      checks: [
        { call: 'stranger([0, 1], [2, 0], [[1, 1], [3, 0], [0, 2]], [[0, 3], [2, 1], [1, 4], [4, 0]])', want: [1, 4] },
        { call: 'stranger([0, 1], [2, 0], [[1, 1], [3, 0], [0, 2]], [[0, 3], [2, 1], [4, 0]])', want: null },
        { call: 'stranger([1, 1], [1, 1], [[1, 0], [0, 1]], [[1, 1], [0, 1]])', want: [0, 1] },
        { call: 'stranger([2, 0], [1, 1], [], [[3, 1]])', want: [3, 1] },
        { call: 'stranger([-1, 0], [0, 1], [[2, 1], [-3, 0]], [[3, 0], [2, 1], [-2, 1]])', want: [2, 1] },
      ],
      answers: [
        'def stranger(right, up, spots, seen):\n    ours = []\n    for x, y in spots:\n        ours.append([x * right[0] + y * up[0], x * right[1] + y * up[1]])\n    for place in seen:\n        if place not in ours:\n            return place\n    return None',
      ],
      wrong: [
        { code: 'def stranger(right, up, spots, seen):\n    for place in seen:\n        if place not in spots:\n            return place\n    return None', slip: 'looks for the people in the glass, not for their reflections' },
        { code: 'def stranger(right, up, spots, seen):\n    ours = []\n    for x, y in spots:\n        ours.append([x * right[0] + y * right[1], x * up[0] + y * up[1]])\n    for place in seen:\n        if place not in ours:\n            return place\n    return None', slip: 'reads the two pushes as rows, so everybody lands somewhere else' },
      ],
    },
    ask: 'Three of us in the hall tonight. Four reflections.',
    job: 'People stand at `spots`, each `[x, y]` steps from the middle. `seen` holds the reflections in any order. Write `stranger(right, up, spots, seen)`. Return the reflection that belongs to nobody, or `None`.',
    given: { right: 'where one step right lands', up: 'where one step up lands' },
    done: 'An old one, with a ladder. Still looking up.',
  },
  returns: [
    {
      who: 'A letter cutter',
      task: {
        mode: 'function',
        starter: 'def slant(points, lean):\n    pass',
        checks: [
          { call: 'slant([[0, 0], [0, 2], [1, 2]], 0.5)', want: [[0, 0], [1, 2], [2, 2]] },
          { call: 'slant([[0, 0], [0, 2], [1, 2]], 1)', want: [[0, 0], [2, 2], [3, 2]] },
          { call: 'slant([[3, 0]], 2)', want: [[3, 0]] },
          { call: 'slant([[1, 1], [2, -1]], -1)', want: [[0, 1], [3, -1]] },
          { call: 'slant([], 1)', want: [] },
        ],
        answers: [
          'def slant(points, lean):\n    return [[x + lean * y, y] for x, y in points]',
          'def slant(points, lean):\n    out = []\n    for p in points:\n        out.append([p[0] + lean * p[1], p[1]])\n    return out',
        ],
        wrong: [
          { code: 'def slant(points, lean):\n    return [[x + lean, y] for x, y in points]', slip: 'moves the whole letter along and it stands as straight as before' },
          { code: 'def slant(points, lean):\n    return [[x, y + lean * x] for x, y in points]', slip: 'tips the feet and not the head, so the word runs uphill' },
          { code: 'def slant(points, lean):\n    return [[x + lean * y, y + lean * x] for x, y in points]', slip: 'leans both ways at once and the letter gets fat' },
        ],
      },
      ask: 'Leaning letters look fast. I have only straight ones.',
      job: 'A letter is a list of points, `[across, up]`. One step across stays as it is. One step up lands at `[lean, 1]`. Write `slant(points, lean)`. Return where every point lands, in order.',
      given: { points: 'the corners of one letter', lean: 'how far one step up tips over' },
      done: 'It says BREAD, and it looks like it is late.',
    },
    {
      who: 'A puppet mender',
      task: {
        mode: 'function',
        starter: 'def hand(left, right, x, y):\n    pass',
        checks: [
          { call: 'hand([2, 4, 6], [4, 0, 12], 3, 2)', want: [6, 15] },
          { call: 'hand([2, 4, 6], [4, 0, 12], 3, 0)', want: [6, 9] },
          { call: 'hand([4, 2, 0], [2, 0, 2], 2, 1)', want: [1, 1] },
          { call: 'hand([1, 1, 1], [3, 3, -3], 0, 0)', want: [0, 0] },
          { call: 'hand([5, 10, -5], [2, 2, 8], 1, 4)', want: [6, 15] },
        ],
        answers: [
          'def hand(left, right, x, y):\n    a = x / left[0]\n    b = y / right[0]\n    return [a * left[1] + b * right[1], a * left[2] + b * right[2]]',
          'def hand(left, right, x, y):\n    one_left = [n / left[0] for n in left]\n    one_right = [n / right[0] for n in right]\n    return [x * p + y * q for p, q in zip(one_left, one_right)][1:]',
        ],
        wrong: [
          { code: 'def hand(left, right, x, y):\n    return [x * left[1] + y * right[1], x * left[2] + y * right[2]]', slip: 'takes each old pull for a pull of one, when it was more' },
          { code: 'def hand(left, right, x, y):\n    return [left[1] + right[1], left[2] + right[2]]', slip: 'pulls both strings as before, whatever is asked now' },
        ],
      },
      ask: 'Two strings, one hand. I want it to wave.',
      job: '`left` is what one string did: `[pull, across, up]`. `right` is the same for the other. Half the pull, half the move. Write `hand(left, right, x, y)`. Return the hand\'s move for pulls `x` and `y` together, `[across, up]`.',
      given: { left: 'one pull on the left string', right: 'one pull on the right string', x: 'pull on the left string now', y: 'pull on the right string now' },
      done: 'It waved. I was not holding the strings.',
    },
    {
      who: 'An actor playing a mirror',
      task: {
        mode: 'function',
        starter: 'def follow(right, up, steps):\n    pass',
        checks: [
          { call: 'follow("up", "left", ["right", "up"])', want: ['up', 'left'] },
          { call: 'follow("up", "left", ["left", "down", "right"])', want: ['down', 'right', 'up'] },
          { call: 'follow("left", "up", ["right", "left", "up"])', want: ['left', 'right', 'up'] },
          { call: 'follow("right", "down", ["down"])', want: ['up'] },
          { call: 'follow("up", "left", [])', want: [] },
        ],
        answers: [
          'def follow(right, up, steps):\n    other = {"right": "left", "left": "right", "up": "down", "down": "up"}\n    does = {"right": right, "up": up, "left": other[right], "down": other[up]}\n    return [does[s] for s in steps]',
          'def follow(right, up, steps):\n    other = {"right": "left", "left": "right", "up": "down", "down": "up"}\n    out = []\n    for s in steps:\n        if s == "right":\n            out.append(right)\n        elif s == "left":\n            out.append(other[right])\n        elif s == "up":\n            out.append(up)\n        else:\n            out.append(other[up])\n    return out',
        ],
        wrong: [
          { code: 'def follow(right, up, steps):\n    out = []\n    for s in steps:\n        if s == "right":\n            out.append(right)\n        elif s == "up":\n            out.append(up)\n        else:\n            out.append(s)\n    return out', slip: 'has no answer for left and down, and copies them' },
          { code: 'def follow(right, up, steps):\n    other = {"right": "left", "left": "right", "up": "down", "down": "up"}\n    return [other[s] for s in steps]', slip: 'does the opposite of everything, which is another mirror' },
          { code: 'def follow(right, up, steps):\n    out = []\n    for s in steps:\n        if s == "right" or s == "left":\n            out.append(right)\n        else:\n            out.append(up)\n    return out', slip: 'steps the same way for left as for right' },
        ],
      },
      ask: 'I play the mirror tonight. He only showed me two steps.',
      job: 'When the man steps `"right"`, the mirror steps `right`. When he steps `"up"`, it steps `up`. Opposite step, opposite answer. Write `follow(right, up, steps)`. Return the mirror\'s steps, in order.',
      given: { right: 'a word, like `"down"`', up: 'another word, like `"left"`', steps: 'his steps, all four words can come' },
      done: 'Not one toe. And I have very large feet.',
    },
  ],
}
