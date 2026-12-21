import type { Place } from '../../town'

export const place: Place = {
  id: 'math-fit',
  name: 'The Ruler Shop',
  kind: 'ruler shop',
  features: ['a front made of wooden rulers, no two quite the same length', 'a door frame covered in pencil marks, names and ages up one side', 'half a green coat in the window, the sleeves still missing'],
  alive: 'every ruler on the front lines up, and the shop bell says something polite',
  gift: 'swing',
  owner: { name: 'Ingvar', look: { build: 'broad', head: 'cap', extra: 'glasses' }, habit: 'says sorry to everybody, and to the furniture' },
  idea: 'Draw the line that misses by least',
  pays: { code: 'jump = 0.2 * height + 9', says: 'The higher you stand, the higher you jump. The 9 is where it starts.' },
  arrive: 'Sorry, the door sticks. Sorry, door. What are we measuring?',
  lit: 'She ducked under the door. Sorry, door. The coat fits.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'def upset(sizes, hours, rate):\n    pass',
        checks: [
          { call: 'upset([1, 2], [2, 6], 2)', want: 4 },
          { call: 'upset([1, 2], [2, 6], 3)', want: 1 },
          { call: 'upset([1, 2, 3], [3, 3, 9], 3)', want: 9 },
          { call: 'upset([1, 2], [1, 5], 2)', want: 2 },
          { call: 'upset([4], [2], 0.5)', want: 0 },
          { call: 'upset([2, 4], [7, 7], 2.5)', want: 13 },
        ],
        answers: [
          'def upset(sizes, hours, rate):\n    misses = [h - rate * s for s, h in zip(sizes, hours)]\n    return sum([m * m for m in misses])',
          'def upset(sizes, hours, rate):\n    total = 0\n    for s, h in zip(sizes, hours):\n        total = total + (rate * s - h) ** 2\n    return total',
        ],
        wrong: [
          { code: 'def upset(sizes, hours, rate):\n    return sum([h - rate * s for s, h in zip(sizes, hours)])', slip: 'lets one candle that burned long make up for one that did not' },
          { code: 'def upset(sizes, hours, rate):\n    return sum([abs(h - rate * s) for s, h in zip(sizes, hours)])', slip: 'drops the minus and forgets to square' },
          { code: 'def upset(sizes, hours, rate):\n    return sum([h - rate * s for s, h in zip(sizes, hours)]) ** 2', slip: 'squares once at the end, when the misses have already cancelled out' },
        ],
      },
      ask: 'I sell a candle ruler. People come back angry. How angry, altogether?',
      job: 'The ruler promises `rate * size` hours. A miss is how far that is from the real hours. Write `upset(sizes, hours, rate)`. Square the miss for each candle and return the total.',
      given: { sizes: 'how tall each candle was', hours: 'how long each one really burned', rate: 'hours for a candle of size 1' },
      opener: {
        kind: 'leap',
        code: 'four = [1, 1, 1, 1]\none = [4]\nfor misses in [four, one]:\n    print(sum([m * m for m in misses]))',
        planks: ['4\n4', '4\n16', '4\n8'],
        right: 1,
        why: 'I square each miss before I add. Four times four is sixteen.',
      },
      tell: ['Four people, a little angry each. Then one person, very angry.', 'One big miss weighs more than a row of small ones.'],
      scrap: {
        code: 'crates = [2, 3]\nminutes = [9, 11]\nguess = 4\nmisses = [m - guess * c for c, m in zip(crates, minutes)]\nprint(misses)\nprint([m * m for m in misses])',
        notes: [
          'What does the ruler say for this candle? Then, how far is that from what really happened?',
          'Square first, add after. Otherwise too long and too short forgive each other, which I never could.',
          'misses = [___ - rate * ___ for s, h in zip(sizes, hours)]\nreturn sum([___ for m in misses])',
        ],
      },
      deep: 'A ruler makes a promise for every candle, and each promise can miss. Too long or too short is bad either way, so the misses are squared, which also takes the minus off. Being 4 wrong counts 16, not 4. So the total stays small only when nobody is badly let down.',
      done: 'Four, and all of it Bruno. Sorry, Bruno.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def fair(sizes, hours):\n    pass',
        checks: [
          { call: 'fair([1, 2], [2, 6])', want: 2.8 },
          { call: 'fair([1, 2], [7, 6])', want: 3.8 },
          { call: 'fair([0, 0], [2, 1])', want: null },
          { call: 'fair([4], [2])', want: 0.5 },
          { call: 'fair([1, 1, 2], [1, 3, 6])', want: 16 / 6 },
          { call: 'fair([0, 1, 2], [3, 3, 6])', want: 3 },
        ],
        answers: [
          'def fair(sizes, hours):\n    bottom = sum([s * s for s in sizes])\n    if bottom == 0:\n        return None\n    return sum([s * h for s, h in zip(sizes, hours)]) / bottom',
          'def fair(sizes, hours):\n    top = 0\n    bottom = 0\n    for s, h in zip(sizes, hours):\n        top = top + s * h\n        bottom = bottom + s * s\n    if bottom == 0:\n        return None\n    return top / bottom',
        ],
        wrong: [
          { code: 'def fair(sizes, hours):\n    rates = [h / s for s, h in zip(sizes, hours) if s != 0]\n    if not rates:\n        return None\n    return sum(rates) / len(rates)', slip: 'averages the rates, so a stub counts as much as a tall candle' },
          { code: 'def fair(sizes, hours):\n    if sum(sizes) == 0:\n        return None\n    return sum(hours) / sum(sizes)', slip: 'divides all the hours by all the wax, and somebody is still too angry' },
          { code: 'def fair(sizes, hours):\n    if sum(sizes) == 0:\n        return None\n    def total(tenths):\n        return sum([(h - tenths / 10 * s) ** 2 for s, h in zip(sizes, hours)])\n    return min(range(1000), key=total) / 10', slip: 'tries every tenth, and this rate lies between two of them' },
          { code: 'def fair(sizes, hours):\n    top = sum([s * h for s, h in zip(sizes, hours)])\n    return top / sum([s * s for s in sizes])', slip: 'divides by 0 when nobody brought a real candle' },
        ],
      },
      ask: 'Which ruler makes them least angry? Rashid says, ask the bridge.',
      job: 'The ruler promises `rate * size` hours. Write `fair(sizes, hours)`. It returns the `rate` with the smallest total of squared misses, not rounded. If every size is 0, it returns `None`.',
      given: { sizes: 'how tall each candle was', hours: 'how long each one really burned' },
      opener: {
        kind: 'toy',
        code: 'price = {{1|1..9}}\napples = [1, 2]\ncoins = [6, 7]\nmisses = [c - price * a for a, c in zip(apples, coins)]\nprint(sum([m * m for m in misses]))\nprint(sum([m * a for m, a in zip(misses, apples)]))',
        goal: '5\n0',
        ask: 'Make the top number as small as it goes.',
      },
      tell: ['One price per apple, two old receipts. No price pleases both.', 'Price 4. The number below is 0 there. I saw that on the bridge.'],
      scrap: {
        code: 'crates = [1, 3]\nminutes = [5, 5]\ntop = sum([c * m for c, m in zip(crates, minutes)])\nbottom = sum([c * c for c in crates])\nprint(top / bottom)',
        notes: [
          'I tried rulers all night. Then I saw it was the bridge, and the nearest spot. One sum.',
          'The hours are the lamp. The sizes are the stride. How many strides, please?',
          'bottom = sum([___ for s in sizes])\nif bottom == 0:\n    return ___\nreturn sum([___ * ___ for s, h in zip(sizes, hours)]) / bottom',
        ],
      },
      deep: 'Write the hours as one arrow and the sizes as another. You want the number that stretches the sizes until they come nearest the hours. That is the bridge again: pair by pair, add, then divide by the sizes times themselves. No trying out needed. A tall candle pulls harder on the answer, because a wrong rate shows up more there.',
      done: 'Now everybody is only a little angry. How lovely.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def grow(ages, heights):\n    pass',
        checks: [
          { call: 'grow([1, 2, 3], [66, 75, 87])', want: [10.5, 55] },
          { call: 'grow([1, 2, 3], [61, 70, 82])', want: [10.5, 50] },
          { call: 'grow([5, 5], [104, 110])', want: [] },
          { call: 'grow([4], [101])', want: [] },
          { call: 'grow([3, 1, 2], [82, 62, 72])', want: [10, 52] },
          { call: 'grow([1, 2, 3, 4], [60, 73, 76, 91])', want: [9.6, 51] },
        ],
        answers: [
          'def grow(ages, heights):\n    if max(ages) == min(ages):\n        return []\n    ma = sum(ages) / len(ages)\n    mh = sum(heights) / len(heights)\n    a = [x - ma for x in ages]\n    h = [y - mh for y in heights]\n    m = sum([x * y for x, y in zip(a, h)]) / sum([x * x for x in a])\n    return [m, mh - m * ma]',
          'def grow(ages, heights):\n    ma = sum(ages) / len(ages)\n    mh = sum(heights) / len(heights)\n    top = 0\n    bottom = 0\n    for x, y in zip(ages, heights):\n        top = top + (x - ma) * (y - mh)\n        bottom = bottom + (x - ma) ** 2\n    if bottom == 0:\n        return []\n    m = top / bottom\n    return [m, mh - m * ma]',
        ],
        wrong: [
          { code: 'def grow(ages, heights):\n    if max(ages) == min(ages):\n        return []\n    m = sum([x * y for x, y in zip(ages, heights)]) / sum([x * x for x in ages])\n    return [m, 0]', slip: 'uses the candle ruler, and says a new baby is 0 tall' },
          { code: 'def grow(ages, heights):\n    if max(ages) == min(ages):\n        return []\n    m = (heights[-1] - heights[0]) / (ages[-1] - ages[0])\n    return [m, heights[0] - m * ages[0]]', slip: 'joins the first mark to the last and ignores the others' },
          { code: 'def grow(ages, heights):\n    if max(ages) == min(ages):\n        return []\n    ma = sum(ages) / len(ages)\n    mh = sum(heights) / len(heights)\n    a = [x - ma for x in ages]\n    h = [y - mh for y in heights]\n    m = sum([x * y for x, y in zip(a, h)]) / sum([x * x for x in a])\n    return [m, mh]', slip: 'starts everybody at the average height and never walks back to age 0' },
        ],
        list: true,
      },
      ask: 'A candle ruler starts at 0. A new baby does not.',
      job: 'A line says `m * age + b`. A miss is how far that is from the mark. Write `grow(ages, heights)`. It returns the `[m, b]` with the smallest total of squared misses, or `[]` when all ages are the same.',
      given: { ages: 'one age for each mark', heights: 'how high the mark is' },
      opener: {
        kind: 'carry',
        code: 'spoons, weight = [1, 2, 3], [5, 8, 8]\nms, mw = 2, 7\ns = [a - ms for a in spoons]\nw = [b - mw for b in weight]\nprint(s, w)\nm = 1.5\nprint(mw - m * ms)',
        stops: [
          { line: 3, pick: 'value', wrong: ['[1, 2, 3]', '[3, 4, 5]'] },
          { line: 4, pick: 'value', wrong: ['[-7, -7, -7]', '[3, 6, 6]'] },
          { line: 7, pick: 'value', wrong: ['5.5', '10.0'] },
        ],
      },
      tell: ['One spoon weighs 1.5. The best line goes through both averages, 2 and 7.', 'An empty jar weighs 4. Nobody ever weighed it empty.'],
      scrap: {
        code: 'rides, coins = [1, 3], [7, 11]\nmr, mc = sum(rides) / 2, sum(coins) / 2\nr = [a - mr for a in rides]\nc = [b - mc for b in coins]\nprint(sum([a * b for a, b in zip(r, c)]) / sum([a * a for a in r]))',
        notes: [
          'Stand in the middle, at the average age and the average height. Count everything from there.',
          'From the middle, the sum from downstairs works again. I was so pleased I forgot to walk back to 0.',
          'ma, mh = ___, ___\na = [x - ___ for x in ages]\nh = [y - ___ for y in heights]\nm = ___\nreturn [m, mh - ___ * ___]',
        ],
      },
      deep: 'The best line always passes through the average age and the average height. So count both from there, and the start drops out. What is left is the candle sum, and it gives `m`, the growth in a year. Then go back from the average age to 0, losing `m` for every year. Where you arrive is `b`.',
      done: 'Up my door frame in one line. Well, nearly. Sorry.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def tall(ages, heights, now):\n    pass',
      checks: [
        { call: 'tall([5, 6, 7, 8], [108, 115, 120, 129], 14)', want: 169 },
        { call: 'tall([5, 6, 7, 8], [108, 115, 120, 129], 20)', want: 182.6 },
        { call: 'tall([4, 6], [100, 100], 9)', want: 100 },
        { call: 'tall([8, 6, 7], [127, 115, 118], 12)', want: 150 },
        { call: 'tall([1, 3], [62, 82], 0)', want: 52 },
        { call: 'tall([2, 2, 5], [84, 88, 104], 16)', want: 170 },
      ],
      answers: [
        'def tall(ages, heights, now):\n    ma = sum(ages) / len(ages)\n    mh = sum(heights) / len(heights)\n    a = [x - ma for x in ages]\n    h = [y - mh for y in heights]\n    m = sum([x * y for x, y in zip(a, h)]) / sum([x * x for x in a])\n    return mh + m * (min(now, 16) - ma)',
        'def tall(ages, heights, now):\n    ma = sum(ages) / len(ages)\n    mh = sum(heights) / len(heights)\n    top = sum([(x - ma) * (y - mh) for x, y in zip(ages, heights)])\n    m = top / sum([(x - ma) ** 2 for x in ages])\n    b = mh - m * ma\n    if now > 16:\n        now = 16\n    return m * now + b',
      ],
      wrong: [
        { code: 'def tall(ages, heights, now):\n    m = sum([x * y for x, y in zip(ages, heights)]) / sum([x * x for x in ages])\n    return m * now', slip: 'measures a child with the candle ruler' },
        { code: 'def tall(ages, heights, now):\n    m = (heights[-1] - heights[0]) / (ages[-1] - ages[0])\n    return heights[-1] + m * (now - ages[-1])', slip: 'trusts only the first mark and the last' },
        { code: 'def tall(ages, heights, now):\n    ma = sum(ages) / len(ages)\n    mh = sum(heights) / len(heights)\n    a = [x - ma for x in ages]\n    h = [y - mh for y in heights]\n    m = sum([x * y for x, y in zip(a, h)]) / sum([x * x for x in a])\n    return mh + m * now', slip: 'adds all her years on top of the average, not the start' },
        { code: 'def tall(ages, heights, now):\n    ma = sum(ages) / len(ages)\n    mh = sum(heights) / len(heights)\n    a = [x - ma for x in ages]\n    h = [y - mh for y in heights]\n    m = sum([x * y for x, y in zip(a, h)]) / sum([x * x for x in a])\n    return mh + m * (now - ma)', slip: 'lets her grow for ever' },
      ],
    },
    ask: "Siv's marks stop at eight. How tall is she now?",
    job: 'Take the line `m * age + b` with the smallest total of squared misses. Write `tall(ages, heights, now)`. It returns the height on that line at age `now`. Nobody grows after 16, so an older `now` counts as 16.',
    given: { ages: 'at least two different ages', heights: 'how high the mark is', now: 'how old she is tonight' },
    done: 'If she grew like that. I will cut it long.',
  },
  returns: [
    {
      who: 'A potter with a rival',
      task: {
        mode: 'function',
        starter: 'def better(sizes, minutes, rules):\n    pass',
        checks: [
          { call: 'better([1, 2, 3], [5, 7, 9], {"Milo": [3, 1], "Ivo": [2, 3]})', want: 'Ivo' },
          { call: 'better([1, 2, 3], [4, 7, 11], {"Milo": [3, 1], "Ivo": [2, 3]})', want: 'Milo' },
          { call: 'better([1, 2, 3, 4], [7, 7, 7, 4], {"Milo": [0, 7], "Ivo": [0, 6]})', want: 'Ivo' },
          { call: 'better([1, 2], [3, 5], {"Ana": [2, 1], "Ivo": [2, 1]})', want: 'Ana' },
          { call: 'better([2], [9], {"Milo": [1, 1], "Ivo": [5, 2], "Ana": [4, 0]})', want: 'Ana' },
        ],
        answers: [
          'def better(sizes, minutes, rules):\n    best = None\n    least = None\n    for name, rule in rules.items():\n        m, b = rule\n        total = sum([(t - (m * s + b)) ** 2 for s, t in zip(sizes, minutes)])\n        if least is None or total < least:\n            best = name\n            least = total\n    return best',
        ],
        wrong: [
          { code: 'def better(sizes, minutes, rules):\n    def total(name):\n        m, b = rules[name]\n        return sum([abs(t - (m * s + b)) for s, t in zip(sizes, minutes)])\n    return min(rules, key=total)', slip: 'forgets to square, so one cracked pot hardly counts' },
          { code: 'def better(sizes, minutes, rules):\n    def total(name):\n        m, b = rules[name]\n        return abs(sum([t - (m * s + b) for s, t in zip(sizes, minutes)]))\n    return min(rules, key=total)', slip: 'lets a burnt pot make up for a raw one' },
        ],
      },
      ask: 'He has a rule for the kiln. I have a better one.',
      job: 'A rule `[m, b]` says a pot needs `m * size + b` minutes. Write `better(sizes, minutes, rules)`. Square every miss and add them up for each rule. Return the name with the smallest total, the first on a tie.',
      given: { sizes: 'how big each pot was', minutes: 'how long it really needed', rules: 'look up a name, get `[m, b]`' },
      done: 'His. Please write down that mine is easier to remember.',
    },
    {
      who: 'A keeper of water levels',
      task: {
        mode: 'function',
        starter: 'def odd(days, levels):\n    pass',
        checks: [
          { call: 'odd([1, 2, 3, 4], [10, 12, 20, 16])', want: 2 },
          { call: 'odd([1, 2, 3, 4], [10, 4, 14, 16])', want: 1 },
          { call: 'odd([1, 2, 3, 4, 5], [30, 28, 26, 14, 22])', want: 3 },
          { call: 'odd([1, 2, 3, 4, 5], [5, 9, 7, 8, 9])', want: 1 },
          { call: 'odd([1, 2, 3, 4, 5, 6], [2, 4, 6, 13, 10, 12])', want: 3 },
        ],
        answers: [
          'def odd(days, levels):\n    md = sum(days) / len(days)\n    ml = sum(levels) / len(levels)\n    top = sum([(d - md) * (l - ml) for d, l in zip(days, levels)])\n    m = top / sum([(d - md) ** 2 for d in days])\n    b = ml - m * md\n    misses = [abs(l - (m * d + b)) for d, l in zip(days, levels)]\n    return misses.index(max(misses))',
        ],
        wrong: [
          { code: 'def odd(days, levels):\n    ml = sum(levels) / len(levels)\n    misses = [abs(l - ml) for l in levels]\n    return misses.index(max(misses))', slip: 'expects the same level every day, and the water is rising' },
          { code: 'def odd(days, levels):\n    md = sum(days) / len(days)\n    ml = sum(levels) / len(levels)\n    top = sum([(d - md) * (l - ml) for d, l in zip(days, levels)])\n    m = top / sum([(d - md) ** 2 for d in days])\n    b = ml - m * md\n    misses = [l - (m * d + b) for d, l in zip(days, levels)]\n    return misses.index(max(misses))', slip: 'only looks for a number too high, and never for one too low' },
        ],
      },
      ask: 'One of these numbers was written down by my cousin. Which?',
      job: 'Take the line `m * day + b` with the smallest total of squared misses. Write `odd(days, levels)`. It returns the index of the reading furthest from that line, above or below. One is always the furthest.',
      given: { days: 'at least two different days', levels: 'how high the water stood' },
      done: 'That Tuesday. He told me it was the wind.',
    },
    {
      who: 'A skating teacher',
      task: {
        mode: 'function',
        starter: 'def line(days, ice):\n    md = sum(days) / len(days)\n    mi = sum(ice) / len(ice)\n    d = [x - md for x in days]\n    i = [y - mi for y in ice]\n    m = sum([x * y for x, y in zip(d, i)]) / sum([x * x for x in d])\n    return [m, mi - m * md]\n\ndef ready(days, ice, need):\n    pass',
        checks: [
          { call: 'ready([0, 1, 2], [1, 4, 4], 6)', want: 3 },
          { call: 'ready([0, 1, 2], [1, 4, 4], 9)', want: 5 },
          { call: 'ready([1, 2, 3], [7, 5, 3], 11)', want: null },
          { call: 'ready([2, 4], [6, 6], 9)', want: null },
          { call: 'ready([2, 4], [6, 7], 9)', want: 8 },
          { call: 'ready([1, 2, 3, 4], [2, 5, 4, 7], 7)', want: 30 / 7 },
        ],
        answers: [
          'def line(days, ice):\n    md = sum(days) / len(days)\n    mi = sum(ice) / len(ice)\n    d = [x - md for x in days]\n    i = [y - mi for y in ice]\n    m = sum([x * y for x, y in zip(d, i)]) / sum([x * x for x in d])\n    return [m, mi - m * md]\n\ndef ready(days, ice, need):\n    m, b = line(days, ice)\n    if m <= 0:\n        return None\n    return (need - b) / m',
        ],
        wrong: [
          { code: 'def line(days, ice):\n    md = sum(days) / len(days)\n    mi = sum(ice) / len(ice)\n    d = [x - md for x in days]\n    i = [y - mi for y in ice]\n    m = sum([x * y for x, y in zip(d, i)]) / sum([x * x for x in d])\n    return [m, mi - m * md]\n\ndef ready(days, ice, need):\n    m, b = line(days, ice)\n    if m <= 0:\n        return None\n    return m * need + b', slip: 'puts the thickness in where the day belongs' },
          { code: 'def line(days, ice):\n    md = sum(days) / len(days)\n    mi = sum(ice) / len(ice)\n    d = [x - md for x in days]\n    i = [y - mi for y in ice]\n    m = sum([x * y for x, y in zip(d, i)]) / sum([x * x for x in d])\n    return [m, mi - m * md]\n\ndef ready(days, ice, need):\n    m, b = line(days, ice)\n    if m <= 0:\n        return None\n    return need / m', slip: 'forgets that there was ice before she began to count' },
          { code: 'def line(days, ice):\n    md = sum(days) / len(days)\n    mi = sum(ice) / len(ice)\n    d = [x - md for x in days]\n    i = [y - mi for y in ice]\n    m = sum([x * y for x, y in zip(d, i)]) / sum([x * x for x in d])\n    return [m, mi - m * md]\n\ndef ready(days, ice, need):\n    m, b = line(days, ice)\n    if m == 0:\n        return None\n    return (need - b) / m', slip: 'finds a day in the past, when the ice is melting' },
        ],
      },
      ask: 'When may they skate? They ask me every minute.',
      job: '`line(days, ice)` is there already. It returns `[m, b]` for the best line `m * day + b`. Write `ready(days, ice, need)`. It returns the day, not rounded, when that line reaches `need`, or `None` when `m` is 0 or less.',
      given: { days: 'the days she measured', ice: 'how thick it was', need: 'how thick it has to be' },
      done: 'Thursday. I have told them Friday.',
    },
  ],
}
