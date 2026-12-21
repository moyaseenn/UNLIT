import type { Place } from '../../town'

export const place: Place = {
  id: 'math-determinant',
  name: 'The Area Painter',
  kind: 'paint shop facing a huge wall',
  features: ['a tiny painting on an easel in front of an enormous blank wall', 'a pyramid of paint pots, each a different size', 'a painted dog on the shutter, facing the wrong way'],
  alive: 'the little painting grows across the wall and shrinks back again',
  gift: 'rope',
  owner: { name: 'Freya', look: { build: 'small', head: 'bun', extra: 'apron' }, habit: 'measures everything in pots of paint' },
  idea: 'Tell how much bigger a picture gets',
  pays: { code: 'wide, tall = 1.2, 1.5\nsize = wide * tall', says: 'Wider and taller multiply. Mind the door.' },
  arrive: 'Mind the wall, it is wet. So is the floor.',
  lit: 'Somebody far down there has just lit a lamp back.',
  floors: [
    {
      task: 'math-determinant/0',
      ask: 'Little picture here, big picture there. How much paint?',
      job: 'Write `det(A)`. `A` is a glass, two rows of two. Return its determinant, the number that says how many times bigger it makes a picture. Keep any minus sign.',
      given: { A: 'the glass, as two rows' },
      opener: {
        kind: 'carry',
        code: 'a, d = 2, 3\nfor b, c in [[0, 0], [5, 0], [1, 1]]:\n    print([a, b], [c, d])\n    print(a * d - b * c)',
        stops: [
          { line: 4, visit: 1, pick: 'value', wrong: ['5', '0'] },
          { line: 4, visit: 2, pick: 'value', wrong: ['1', '11'] },
          { line: 4, visit: 3, pick: 'value', wrong: ['6', '4'] },
        ],
      },
      tell: ['Twice as wide, three times as tall. Then the glass starts to lean.', 'Leaning one way changes nothing. Leaning both ways does. That number is the determinant.'],
      scrap: {
        code: 'A = [[4, 1], [2, 3]]\na, b = A[0]\nc, d = A[1]\nprint(a, d)\nprint(b, c)',
        notes: ['Give the four numbers names first. After that it is one line.', 'Top left goes with bottom right. The other two go together, and get taken away.', 'a, b = ___\nc, d = ___\nreturn ___ * ___ - ___ * ___'],
      },
      deep: 'Send in a square, one step wide and one step tall. Its two sides come out as the two columns of the glass. The determinant is the room between them. Lean one side and nothing is lost, like a pile of cards pushed sideways. Lean both and the room shrinks or grows. `b * c` is how much.',
      done: 'Five pots, and minus one. What is minus one pot?',
    },
    {
      task: 'math-determinant/1',
      ask: 'Nobody sells minus pots of paint. I asked twice.',
      job: 'Write `area(A, original)`. Return how much wall the new picture covers. A picture that comes out back to front still covers the wall, so never return a minus.',
      given: { A: 'the glass, as two rows', original: 'how much the small picture covers' },
      opener: {
        kind: 'leap',
        code: 'A = [[0, 3], [3, 0]]\na, b = A[0]\nc, d = A[1]\ntimes = a * d - b * c\nprint(times, abs(times) * 2)',
        planks: ['-9 18', '-6 12', '9 18'],
        right: 0,
        why: 'Three wide times three tall is nine. The minus is the flip.',
      },
      tell: ['This glass swaps across and up. Then it stretches both by three.', 'Below zero means it came out back to front, like a mirror.'],
      scrap: {
        code: 'for cold in [-7, 3]:\n    print(abs(cold))',
        notes: ['I ordered minus six pots once. The sum from downstairs, then rub out the minus.', '`abs` rubs out a minus and leaves everything else alone. Then count in the small picture.', 'a, b = A[0]\nc, d = A[1]\nreturn abs(___) * ___'],
      },
      deep: 'Below zero means the glass swapped two directions, the way a mirror swaps left and right. The picture still covers the same amount of wall, but writing on it reads backwards. Zero is worse. Zero means the whole picture was squashed onto a line, and a line has no room for paint.',
      done: 'The dog looks the other way now. I prefer him.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def enough(glasses, area, wall):\n    pass',
        checks: [
          { call: 'enough([[[0, 3], [2, 0]], [[1, 1], [0, 2]], [[2, 0], [0, 2]]], 1, 10)', want: 2 },
          { call: 'enough([[[0, 3], [2, 0]], [[1, 2], [2, 4]], [[2, 0], [0, 2]]], 1, 10)', want: null },
          { call: 'enough([[[2, 0], [0, 2]]], 12, 12)', want: 0 },
          { call: 'enough([[[3, 0], [0, 3]], [[0.5, 0], [0, 0.5]]], 2, 18)', want: 1 },
          { call: 'enough([[[1, 0], [0, 1]], [[1, 5], [0, 2]], [[0, 2], [1, 0]], [[2, 1], [1, 2]]], 3, 30)', want: 4 },
          { call: 'enough([], 4, 5)', want: null },
        ],
        answers: [
          'def enough(glasses, area, wall):\n    if area >= wall:\n        return 0\n    for i, A in enumerate(glasses):\n        a, b = A[0]\n        c, d = A[1]\n        area = area * abs(a * d - b * c)\n        if area >= wall:\n            return i + 1\n    return None',
          'def enough(glasses, area, wall):\n    used = 0\n    while area < wall:\n        if used == len(glasses):\n            return None\n        a, b = glasses[used][0]\n        c, d = glasses[used][1]\n        area = area * abs(a * d - b * c)\n        used += 1\n    return used',
        ],
        wrong: [
          { code: 'def enough(glasses, area, wall):\n    if area >= wall:\n        return 0\n    times = 0\n    for i, A in enumerate(glasses):\n        times += abs(A[0][0] * A[1][1] - A[0][1] * A[1][0])\n        if area * times >= wall:\n            return i + 1\n    return None', slip: 'adds the glasses up, when each one works on the one before' },
          { code: 'def enough(glasses, area, wall):\n    if area >= wall:\n        return 0\n    for i, A in enumerate(glasses):\n        if area * abs(A[0][0] * A[1][1] - A[0][1] * A[1][0]) >= wall:\n            return i + 1\n    return None', slip: 'goes back to the small picture before every glass' },
          { code: 'def enough(glasses, area, wall):\n    if area >= wall:\n        return 0\n    for i, A in enumerate(glasses):\n        area = area * (A[0][0] * A[1][1] - A[0][1] * A[1][0])\n        if area >= wall:\n            return i + 1\n    return None', slip: 'lets a flipped picture cover less than nothing' },
          { code: 'def enough(glasses, area, wall):\n    for i, A in enumerate(glasses):\n        area = area * abs(A[0][0] * A[1][1] - A[0][1] * A[1][0])\n        if area >= wall:\n            return i + 1\n    return None', slip: 'puts a glass in front of a picture that was big enough' },
        ],
      },
      ask: 'The far wall is huge. How many glasses until it is covered?',
      job: 'The light goes through `glasses`, one after another. Write `enough(glasses, area, wall)`. Return how many glasses it takes until the picture covers `wall` or more. Return 0 when `area` already does, `None` if it never does.',
      given: { glasses: 'each one is two rows', area: 'how much the small picture covers', wall: 'how big the far wall is' },
      opener: {
        kind: 'toy',
        code: 'paint = 2\nfor times in [{{1|-3..3}}, {{1|-3..3}}, {{1|-3..3}}]:\n    paint = paint * times\n    print(paint)',
        goal: '4\n-12\n0',
        ask: 'Grow it, then flip it, then lose it completely.',
      },
      tell: ['Three glasses in a row. Each works on what the last one made.', 'After a 0 nothing grows again. A glass like that is called flat.'],
      scrap: {
        code: 'pairs = [[2, 3], [5, 1]]\ntotal = 1\nfor a, b in pairs:\n    total = total * (a + b)\nprint(total)',
        notes: ['Carry one number through the glasses. Start with what is on the easel, and look at that first.', 'Each glass multiplies what the last one made. Ask after every glass. I asked at the end, and overshot.', 'if ___ >= ___:\n    return 0\nfor i, A in enumerate(___):\n    ___ = ___ * abs(___)\n    if ___ >= ___:\n        return i + ___\nreturn ___'],
      },
      deep: 'Each glass multiplies what the one before it made. Twice and then three times is six times, not five. Two flips cancel out, like two mirrors facing each other. But a zero ends it. Once a picture is squashed onto a line, the next glass only gets a line, and no glass can guess the rest.',
      done: 'Two will do. Ulrika can have the third one back.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def pick(glasses, pots):\n    pass',
      checks: [
        { call: 'pick([[[2, 0], [0, 2]], [[0, 3], [3, 0]], [[3, 1], [0, 2]]], 10)', want: 2 },
        { call: 'pick([[[2, 0], [0, 2]], [[0, 3], [3, 0]], [[3, 1], [0, 2]]], 5)', want: 0 },
        { call: 'pick([[[1, 2], [2, 4]], [[0, 1], [1, 0]]], 9)', want: null },
        { call: 'pick([[[1, 0], [0, 1]], [[2, 1], [1, 2]]], 3)', want: 1 },
        { call: 'pick([[[1, 0], [0, 2]], [[2, 5], [0, 1]]], 4)', want: 0 },
        { call: 'pick([[[3, 0], [0, 3]]], 8)', want: null },
      ],
      answers: [
        'def pick(glasses, pots):\n    best = None\n    most = 0\n    for i, A in enumerate(glasses):\n        times = A[0][0] * A[1][1] - A[0][1] * A[1][0]\n        if times > most and times <= pots:\n            most = times\n            best = i\n    return best',
      ],
      wrong: [
        { code: 'def pick(glasses, pots):\n    best = None\n    most = 0\n    for i, A in enumerate(glasses):\n        times = abs(A[0][0] * A[1][1] - A[0][1] * A[1][0])\n        if times > most and times <= pots:\n            most = times\n            best = i\n    return best', slip: 'rubs out the minus, so EMOH EMOC goes on the wall' },
        { code: 'def pick(glasses, pots):\n    best = None\n    most = 0\n    for i, A in enumerate(glasses):\n        times = A[0][0] * A[1][1] - A[0][1] * A[1][0]\n        if times > most and times < pots:\n            most = times\n            best = i\n    return best', slip: 'refuses the glass that would use up the very last pot' },
        { code: 'def pick(glasses, pots):\n    for i, A in enumerate(glasses):\n        times = A[0][0] * A[1][1] - A[0][1] * A[1][0]\n        if 0 < times <= pots:\n            return i\n    return None', slip: 'takes the first glass that will do, not the biggest' },
      ],
    },
    ask: 'It says COME HOME. It has to read the right way.',
    job: 'Twice as big takes two pots. Write `pick(glasses, pots)`. Return the position of the glass that makes her picture biggest with `pots` or fewer. Never flipped, never flat. In a tie, the first. If none, `None`.',
    given: { glasses: 'each one is two rows', pots: 'pots she has, one paints the original' },
    done: 'COME HOME. You can read it from the harbour.',
  },
  returns: [
    {
      who: 'A sail maker',
      task: {
        mode: 'function',
        starter: 'def sail(p, q, r):\n    pass',
        checks: [
          { call: 'sail([0, 0], [4, 0], [0, 3])', want: 6 },
          { call: 'sail([1, 2], [5, 2], [1, 5])', want: 6 },
          { call: 'sail([0, 0], [0, 3], [4, 0])', want: 6 },
          { call: 'sail([1, 1], [4, 2], [2, 5])', want: 5.5 },
          { call: 'sail([0, 1], [1, 2], [3, 4])', want: 0 },
        ],
        answers: [
          'def sail(p, q, r):\n    u = [q[0] - p[0], q[1] - p[1]]\n    v = [r[0] - p[0], r[1] - p[1]]\n    return abs(u[0] * v[1] - u[1] * v[0]) / 2',
        ],
        wrong: [
          { code: 'def sail(p, q, r):\n    return abs(q[0] * r[1] - q[1] * r[0]) / 2', slip: 'measures from the corner of the table, not from the first pin' },
          { code: 'def sail(p, q, r):\n    u = [q[0] - p[0], q[1] - p[1]]\n    v = [r[0] - p[0], r[1] - p[1]]\n    return u[0] * v[1] - u[1] * v[0]', slip: 'cuts the whole four-sided piece, and sometimes less than nothing' },
        ],
      },
      ask: 'Three pins in the cloth. How much am I cutting?',
      job: 'The pins `p`, `q` and `r` are the corners of a sail, each `[across, up]`. Write `sail(p, q, r)`. Return how much cloth is inside. Two sails like this one, edge to edge, make a leaning four-sided piece.',
      done: 'Six. Small sail, small boat, small brother. It fits.',
    },
    {
      who: 'A tram driver',
      task: {
        mode: 'function',
        starter: 'def turn(now, after):\n    pass',
        checks: [
          { call: 'turn([1, 0], [0, 1])', want: 'LEFT' },
          { call: 'turn([0, 1], [1, 0])', want: 'RIGHT' },
          { call: 'turn([2, 1], [4, 2])', want: 'AHEAD' },
          { call: 'turn([-1, 0], [0, -1])', want: 'LEFT' },
          { call: 'turn([1, 3], [3, 1])', want: 'RIGHT' },
          { call: 'turn([3, 1], [1, 3])', want: 'LEFT' },
        ],
        answers: [
          'def turn(now, after):\n    side = now[0] * after[1] - now[1] * after[0]\n    if side > 0:\n        return "LEFT"\n    if side < 0:\n        return "RIGHT"\n    return "AHEAD"',
        ],
        wrong: [
          { code: 'def turn(now, after):\n    if after[1] > now[1]:\n        return "LEFT"\n    if after[1] < now[1]:\n        return "RIGHT"\n    return "AHEAD"', slip: 'thinks north is always left, whichever way the tram is facing' },
          { code: 'def turn(now, after):\n    side = now[0] * after[1] - now[1] * after[0]\n    if side >= 0:\n        return "LEFT"\n    return "RIGHT"', slip: 'leans left on a perfectly straight piece of track' },
        ],
      },
      ask: 'Somebody took the signs. Which way does it bend next?',
      job: 'The tram runs along `now`, then along `after`, each `[east, north]`. Write `turn(now, after)`. Return `LEFT`, `RIGHT` or `AHEAD`. It never goes backwards.',
      done: 'Left. For once nobody ended up in somebody else\'s lap.',
    },
    {
      who: 'A dealer in old glass',
      task: {
        mode: 'function',
        starter: 'def missing(a, b, c, times):\n    pass',
        checks: [
          { call: 'missing(2, 1, 4, 6)', want: 5 },
          { call: 'missing(2, 1, 4, -6)', want: -1 },
          { call: 'missing(0, 3, 2, -6)', want: null },
          { call: 'missing(4, 2, 1, 0)', want: 0.5 },
          { call: 'missing(1, 0, 9, 7)', want: 7 },
        ],
        answers: [
          'def missing(a, b, c, times):\n    if a == 0:\n        return None\n    return (times + b * c) / a',
        ],
        wrong: [
          { code: 'def missing(a, b, c, times):\n    if a == 0:\n        return None\n    return times / a', slip: 'forgets what the other two corners take away' },
          { code: 'def missing(a, b, c, times):\n    if a == 0:\n        return None\n    return (times - b * c) / a', slip: 'takes the other two corners off twice instead of giving them back' },
        ],
      },
      ask: 'One number is scratched off. I know how big the picture gets.',
      job: 'A glass has the rows `[a, b]` and `[c, d]`, and `d` is scratched off. Its determinant is `times`. Write `missing(a, b, c, times)`. Return `d`. When `a` is 0 nobody can tell, so return `None`.',
      given: { b: 'top right', c: 'bottom left', times: 'how many times bigger, minus sign included' },
      done: 'I will paint it back on. Nobody ever looks closely.',
    },
  ],
}
