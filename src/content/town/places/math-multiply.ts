import type { Place } from '../../town'

/** The player's own two-in-one from the second floor, on the wall for the third. */
const BOTH = `def both(first, second):
    glass = []
    for row in second:
        new = []
        for column in zip(*first):
            new.append(sum([a * b for a, b in zip(row, column)]))
        glass.append(new)
    return glass`

export const place: Place = {
  id: 'math-multiply',
  name: 'The Lens Stack',
  kind: 'lens grinder\'s tower',
  features: ['round lenses as big as doors, stacked up the front with gaps between', 'a rack of a hundred small glasses by the door', 'a chair bolted down facing the sky'],
  alive: 'one beam climbs through the lenses and turns a little at each of them',
  gift: 'telescope',
  owner: { name: 'Ulrika', look: { build: 'tall', head: 'goggles', extra: 'apron' }, habit: 'swaps a glass in front of your eye and asks if it is better' },
  idea: 'Turn two steps into one step',
  pays: { code: 'speed = speed + 2\nspeed = speed * 2', says: 'Turn the two lines round. You are somebody slower.' },
  arrive: 'Hold still. Better like this? Or like this?',
  lit: 'Better like this? Yes. Oh, yes. Like this.',
  floors: [
    {
      task: {
        mode: 'function',
        list: true,
        starter: 'def look(first, second, star):\n    pass',
        checks: [
          { call: 'look([[0, 1], [1, 0]], [[2, 0], [0, 1]], [3, 5])', want: [10, 3] },
          { call: 'look([[2, 0], [0, 1]], [[0, 1], [1, 0]], [3, 5])', want: [5, 6] },
          { call: 'look([[1, 1], [0, 1]], [[2, 0], [0, 2]], [1, 4])', want: [10, 8] },
          { call: 'look([[1, 0], [0, 1], [1, 1]], [[1, 0, 1]], [2, 3])', want: [7] },
          { call: 'look([[1, 0], [0, 1]], [[1, 0], [0, 1]], [6, 2])', want: [6, 2] },
        ],
        answers: [
          'def look(first, second, star):\n    light = star\n    for glass in [first, second]:\n        light = [sum([a * b for a, b in zip(row, light)]) for row in glass]\n    return light',
          'def look(first, second, star):\n    middle = []\n    for row in first:\n        middle.append(sum([a * b for a, b in zip(row, star)]))\n    end = []\n    for row in second:\n        end.append(sum([a * b for a, b in zip(row, middle)]))\n    return end',
        ],
        wrong: [
          { code: 'def look(first, second, star):\n    light = star\n    for glass in [second, first]:\n        light = [sum([a * b for a, b in zip(row, light)]) for row in glass]\n    return light', slip: 'goes through the second glass first' },
          { code: 'def look(first, second, star):\n    middle = [sum([a * b for a, b in zip(row, star)]) for row in first]\n    end = [sum([a * b for a, b in zip(row, star)]) for row in second]\n    return end', slip: 'sends the star itself into the second glass, so the first does nothing' },
        ],
      },
      ask: 'Two glasses, one star. Where does it land? In this order.',
      job: 'Light from `star` goes through `first`, then `second`. A glass gives one number per row: the row times what comes in, added up. Write `look(first, second, star)`. Return where the light lands.',
      given: { first: 'the glass nearest the star', second: 'the glass nearest your eye', star: 'across, then up' },
      opener: {
        kind: 'leap',
        code: 'def swap(p):\n    return [p[1], p[0]]\n\ndef wide(p):\n    return [p[0] * 2, p[1]]\n\nprint(wide(swap([3, 4])))',
        planks: ['[4, 6]', '[6, 4]', '[8, 3]'],
        right: 2,
        why: 'The inside one goes first. It is nearest the star.',
      },
      tell: ['Two glasses in front of one star, `[3, 4]`.', 'From the star outwards. Not from left to right.'],
      scrap: {
        code: 'glass = [[1, 1], [0, 3]]\nlight = [2, 5]\nlight = [sum([a * b for a, b in zip(row, light)]) for row in glass]\nprint(light)',
        notes: ['One glass is one set of organ wires. Same sum. Here the light goes through two.', 'What comes out of the first goes into the second. The star itself is used once.', 'light = [___ for row in first]\nlight = [___ for row in ___]\nreturn ___'],
      },
      deep: 'A glass is a grid that takes a place and hands back another place, one number per row. When the light has gone through the first glass, forget the star. All the second glass ever sees is what the first one let out. That is why the order matters. Swap then stretch is not stretch then swap.',
      done: 'So far out? I have been waving at nothing.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def both(first, second):\n    pass',
        checks: [
          { call: 'both([[0, 1], [1, 0]], [[2, 0], [0, 1]])', want: [[0, 2], [1, 0]] },
          { call: 'both([[2, 0], [0, 1]], [[0, 1], [1, 0]])', want: [[0, 1], [2, 0]] },
          { call: 'both([[1, 2], [0, 1]], [[3, 1], [2, 4]])', want: [[3, 7], [2, 8]] },
          { call: 'both([[1, 0, 2], [0, 1, 1]], [[2, 3]])', want: [[2, 3, 7]] },
          { call: 'both([[1], [2]], [[1, 1], [0, 3], [2, 0]])', want: [[3], [6], [2]] },
        ],
        answers: [
          'def both(first, second):\n    glass = []\n    for row in second:\n        new = []\n        for column in zip(*first):\n            new.append(sum([a * b for a, b in zip(row, column)]))\n        glass.append(new)\n    return glass',
          'def both(first, second):\n    return [[sum([a * b for a, b in zip(row, column)]) for column in zip(*first)] for row in second]',
        ],
        wrong: [
          { code: 'def both(first, second):\n    glass = []\n    for row in first:\n        new = []\n        for column in zip(*second):\n            new.append(sum([a * b for a, b in zip(row, column)]))\n        glass.append(new)\n    return glass', slip: 'puts the two glasses in the wrong order' },
          { code: 'def both(first, second):\n    glass = []\n    for a, b in zip(first, second):\n        glass.append([x * y for x, y in zip(a, b)])\n    return glass', slip: 'multiplies place by place, so no row meets a column' },
          { code: 'def both(first, second):\n    glass = []\n    for column in zip(*first):\n        new = []\n        for row in second:\n            new.append(sum([a * b for a, b in zip(row, column)]))\n        glass.append(new)\n    return glass', slip: 'hands back the glass lying on its side' },
        ],
      },
      ask: 'My arms ache. One glass, please, that does what two do.',
      job: 'Light meets `first`, then `second`. Write `both(first, second)`. Return the one glass that does the same. Where a row and a column cross, put that row of `second` times that column of `first`, added up.',
      given: { first: 'the glass nearest the star', second: 'the glass nearest your eye' },
      opener: {
        kind: 'carry',
        code: 'letters = [["H", "B"],\n           ["O", "E"]]\nfor row in [[1, 2], [2, 1]]:\n    for col in zip(*letters):\n        print(row[0] * col[0] + row[1] * col[1])',
        stops: [
          { line: 5, visit: 1, pick: 'value', wrong: ['HBB', 'HO'] },
          { line: 4, visit: 2, pick: 'out' },
          { line: 5, visit: 3, pick: 'value', wrong: ['HHB', 'HOO'] },
        ],
      },
      tell: ['A row from one grid. A column from the other, read downwards.', 'Every row met every column. Two rows, two columns, four words.'],
      scrap: {
        code: 'grid = []\nfor a in [1, 2, 3]:\n    new = []\n    for b in [4, 5]:\n        new.append(a * b)\n    grid.append(new)\nprint(grid)',
        notes: ['Send the star `[1, 0]` through both glasses. Where it lands is the first column of the glass you want.', 'Rows of the last glass, columns of the first. I wrote that on my sleeve for a year.', 'for row in ___:\n    new = []\n    for column in zip(*___):\n        new.append(___)\n    glass.append(new)'],
      },
      deep: 'Send the light `[1, 0]` through the first glass, and what comes out is its first column. Send that through the second glass, and you have the first column of the new one. So every column of the first glass goes through the second. One row and one column make one number. The number is their match, added up.',
      done: 'And now I have a hand free for tea.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def stack(glasses):\n    pass\n\n' + BOTH,
        checks: [
          { call: 'stack([[[0, 1], [1, 0]], [[2, 0], [0, 1]], [[1, 1], [0, 1]]])', want: [[1, 2], [1, 0]] },
          { call: 'stack([[[0, 1], [1, 0]], [[2, 0, 1], [0, 1, 1]], [[1, 1], [0, 1]]])', want: [] },
          { call: 'stack([[[4, 2]]])', want: [[4, 2]] },
          { call: 'stack([[[1, 0, 2], [0, 1, 1]], [[2, 3]], [[1], [5]]])', want: [[2, 3, 7], [10, 15, 35]] },
          { call: 'stack([[[1, 2]], [[3]], [[1, 1]]])', want: [] },
        ],
        answers: [
          'def stack(glasses):\n    one = glasses[0]\n    for glass in glasses[1:]:\n        if len(glass[0]) != len(one):\n            return []\n        one = both(one, glass)\n    return one\n\n' + BOTH,
        ],
        wrong: [
          { code: 'def stack(glasses):\n    one = glasses[0]\n    for glass in glasses[1:]:\n        if len(glass[0]) != len(one):\n            return []\n        one = both(glass, one)\n    return one\n\n' + BOTH, slip: 'puts each new glass on the star side instead of the eye side' },
          { code: 'def stack(glasses):\n    one = glasses[0]\n    for glass in glasses[1:]:\n        one = both(one, glass)\n    return one\n\n' + BOTH, slip: 'never measures, so a glass that does not fit goes in anyway' },
          { code: 'def stack(glasses):\n    one = glasses[0]\n    for glass in glasses[1:]:\n        if len(glass) != len(one[0]):\n            return []\n        one = both(one, glass)\n    return one\n\n' + BOTH, slip: 'measures the outer sides, not the two sides that touch' },
        ],
      },
      ask: 'All of these. From the shelf. Into one. If they fit.',
      job: 'Write `stack(glasses)`. Return the one glass that does what they all do. A glass fits when its rows have one number for each row of the glass before. If one does not fit, return `[]`.',
      given: { glasses: 'at least one, nearest the star first' },
      opener: {
        kind: 'toy',
        code: 'glasses = [(3, 2), ({{3|1..4}}, {{2|1..4}}), (4, 1)]\nnow = 3\nfor takes, gives in glasses:\n    if takes == now:\n        now = gives\n    else:\n        now = 0\nprint("in 3, out", now)',
        goal: 'in 3, out 1',
        ask: 'Change the middle glass. Make it say `in 3, out 1`.',
      },
      tell: ['Each glass takes so many numbers and gives so many back.', 'A grid takes one number per column and gives one per row.'],
      scrap: {
        code: 'parts = ["LA", "MP", "S"]\nword = parts[0]\nfor part in parts[1:]:\n    word = word + part\nprint(word)',
        notes: ['Start with the first glass in your hand. Then add one at a time, and keep what you get.', 'Your own `both` is still on the wall. What you hold is the first, the new one is the second.', 'one = glasses[0]\nfor glass in ___:\n    if len(glass[0]) != len(___):\n        return ___\n    one = both(___, ___)\nreturn one'],
      },
      deep: 'A grid takes as many numbers as its rows are long, and gives one per row. So two glasses fit when the later one\'s rows are as long as the earlier one has rows. Only the sides that touch have to agree. The new glass takes what the first one took, and gives what the last one gives.',
      done: 'Nine glasses gone. The shelf looks so embarrassed.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def thick(glass, n):\n    pass',
      checks: [
        { call: 'thick([[1, 1], [0, 1]], 3)', want: [[1, 3], [0, 1]] },
        { call: 'thick([[0, -1], [1, 0]], 4)', want: [[1, 0], [0, 1]] },
        { call: 'thick([[5, 2], [1, 0]], 1)', want: [[5, 2], [1, 0]] },
        { call: 'thick([[1, 2], [3, 4]], 2)', want: [[7, 10], [15, 22]] },
        { call: 'thick([[0, 1, 0], [0, 0, 1], [1, 0, 0]], 2)', want: [[0, 0, 1], [1, 0, 0], [0, 1, 0]] },
        { call: 'thick([[2]], 3)', want: [[8]] },
      ],
      answers: [
        'def thick(glass, n):\n    one = glass\n    for i in range(n - 1):\n        new = []\n        for row in glass:\n            new.append([sum([a * b for a, b in zip(row, col)]) for col in zip(*one)])\n        one = new\n    return one',
        'def both(first, second):\n    out = []\n    for row in second:\n        new = []\n        for col in zip(*first):\n            new.append(sum([a * b for a, b in zip(row, col)]))\n        out.append(new)\n    return out\n\ndef thick(glass, n):\n    if n == 1:\n        return glass\n    return both(glass, thick(glass, n - 1))',
      ],
      wrong: [
        { code: 'def thick(glass, n):\n    return [[x ** n for x in row] for row in glass]', slip: 'raises every number by itself, so no row meets a column' },
        { code: 'def thick(glass, n):\n    one = glass\n    for i in range(n):\n        one = [[sum([a * b for a, b in zip(row, col)]) for col in zip(*one)] for row in glass]\n    return one', slip: 'starts with one glass and still adds all of them, so one too many' },
        { code: 'def thick(glass, n):\n    return [[x * n for x in row] for row in glass]', slip: 'makes every number bigger, which is not looking through again' },
      ],
    },
    ask: 'Lazlo wants one thick glass. Thicker, he says. Thicker.',
    job: 'Write `thick(glass, n)`. Return the one glass that does the same as `n` of this `glass`, one behind the other. `n` is at least 1. Nothing from downstairs is on the wall up here.',
    given: { glass: 'a square grid', n: 'how many, one behind the other' },
    done: 'Four quarter turns. So I have ground a window.',
  },
  returns: [
    {
      who: 'A pastry cook',
      task: {
        mode: 'function',
        starter: 'def needs(boxes, cakes):\n    pass',
        checks: [
          { call: 'needs([[2, 1], [0, 3]], [[1, 2], [3, 0]])', want: [[5, 4], [9, 0]] },
          { call: 'needs([[2, 1], [1, 1]], [[1, 2], [3, 0]])', want: [[5, 4], [4, 2]] },
          { call: 'needs([[1, 2, 1]], [[1, 1], [2, 0], [0, 3]])', want: [[5, 4]] },
          { call: 'needs([[1], [2], [4]], [[3, 1]])', want: [[3, 1], [6, 2], [12, 4]] },
          { call: 'needs([[1, 0]], [[2, 3], [9, 9]])', want: [[2, 3]] },
        ],
        answers: ['def needs(boxes, cakes):\n    out = []\n    for box in boxes:\n        new = []\n        for column in zip(*cakes):\n            new.append(sum([n * much for n, much in zip(box, column)]))\n        out.append(new)\n    return out'],
        wrong: [
          { code: 'def needs(boxes, cakes):\n    out = []\n    for box in boxes:\n        new = []\n        for cake in cakes:\n            new.append(sum([n * much for n, much in zip(box, cake)]))\n        out.append(new)\n    return out', slip: 'reads one cake across, instead of one ingredient down' },
          { code: 'def needs(boxes, cakes):\n    return [[n * much for n, much in zip(box, cake)] for box, cake in zip(boxes, cakes)]', slip: 'gives each box one cake and forgets the others' },
        ],
      },
      ask: 'I know my boxes. I know my cakes. I have no eggs.',
      job: '`boxes` has a row per box: how many of each cake. `cakes` has a row per cake: its flour, then its eggs. Write `needs(boxes, cakes)`. Return a row per box: its flour, then its eggs.',
      given: { boxes: 'boxes down, cakes across', cakes: 'cakes down, flour and eggs across' },
      done: 'That many? I must have a word with the hens.',
    },
    {
      who: 'A pigeon post clerk',
      task: {
        mode: 'function',
        starter: 'def ways(direct, a, b):\n    pass',
        checks: [
          { call: 'ways([[0, 2, 1], [0, 0, 3], [1, 0, 0]], 0, 2)', want: 6 },
          { call: 'ways([[0, 2, 1], [0, 0, 3], [1, 0, 0]], 0, 1)', want: 0 },
          { call: 'ways([[0, 2, 1], [0, 0, 3], [1, 0, 0]], 2, 2)', want: 1 },
          { call: 'ways([[0, 3], [2, 0]], 0, 1)', want: 0 },
          { call: 'ways([[0, 1, 1, 1], [0, 0, 0, 2], [0, 0, 0, 1], [0, 0, 0, 0]], 0, 3)', want: 3 },
        ],
        answers: [
          'def ways(direct, a, b):\n    total = 0\n    for stop in range(len(direct)):\n        total += direct[a][stop] * direct[stop][b]\n    return total',
          'def ways(direct, a, b):\n    column = [row[b] for row in direct]\n    return sum([x * y for x, y in zip(direct[a], column)])',
        ],
        wrong: [
          { code: 'def ways(direct, a, b):\n    total = direct[a][b]\n    for stop in range(len(direct)):\n        total += direct[a][stop] * direct[stop][b]\n    return total', slip: 'counts the birds that fly straight there as well' },
          { code: 'def ways(direct, a, b):\n    total = 0\n    for stop in range(len(direct)):\n        if direct[a][stop] and direct[stop][b]:\n            total += 1\n    return total', slip: 'counts the stops, not the ways through each stop' },
          { code: 'def ways(direct, a, b):\n    return sum([x * y for x, y in zip(direct[a], direct[b])])', slip: 'uses the flights that leave the end, not the ones that reach it' },
        ],
      },
      ask: 'It has to land once on the way. Birds get peckish.',
      job: 'Row `a`, column `b` of `direct` is how many routes fly from `a` straight to `b`. Write `ways(direct, a, b)`. Return how many ways there are with exactly two flights. Roofs count from 0.',
      given: { direct: 'a row and a column per roof', a: 'the roof it leaves from', b: 'the roof it has to reach' },
      done: 'Six ways. And they will all pick the rainy one.',
    },
    {
      who: 'A dance teacher',
      task: {
        mode: 'function',
        starter: 'def same(one, two):\n    pass',
        checks: [
          { call: 'same([[0, 1], [1, 0]], [[2, 0], [0, 1]])', want: false },
          { call: 'same([[0, 1], [1, 0]], [[2, 0], [0, 2]])', want: true },
          { call: 'same([[1, 1], [0, 1]], [[1, 5], [0, 1]])', want: true },
          { call: 'same([[1, 1], [0, 1]], [[1, 0], [1, 1]])', want: false },
          { call: 'same([[1, 0, 0], [0, 1, 0], [0, 0, 2]], [[1, 0, 1], [0, 1, 0], [0, 0, 1]])', want: false },
          { call: 'same([[0, 1, 0], [0, 1, 0], [0, 1, 0]], [[1, 1, 0], [1, 0, 1], [1, 1, 0]])', want: false },
        ],
        answers: ['def both(first, second):\n    return [[sum([a * b for a, b in zip(row, col)]) for col in zip(*first)] for row in second]\n\ndef same(one, two):\n    return both(one, two) == both(two, one)'],
        wrong: [
          { code: 'def same(one, two):\n    return one == two', slip: 'asks if the steps are alike, not if their order matters' },
          { code: 'def same(one, two):\n    def both(first, second):\n        return [[a * b for a, b in zip(x, y)] for x, y in zip(first, second)]\n    return both(one, two) == both(two, one)', slip: 'multiplies place by place, where order never matters' },
          { code: 'def same(one, two):\n    def land(step, spot):\n        return [sum([a * b for a, b in zip(row, spot)]) for row in step]\n    spot = [1] * len(one)\n    return land(two, land(one, spot)) == land(one, land(two, spot))', slip: 'watches one dancer, who happens to land well both ways' },
        ],
      },
      ask: 'Turn, then stretch. Or stretch, then turn. My partner says it matters.',
      job: 'A step is a square grid. Each row times where a dancer stands, added up, is where they land. Write `same(one, two)`. Return `True` if the order of the two never changes where a dancer lands.',
      given: { one: 'one step', two: 'another step, the same size' },
      done: 'It does matter. Oh dear. I owe him an apology.',
    },
  ],
}
