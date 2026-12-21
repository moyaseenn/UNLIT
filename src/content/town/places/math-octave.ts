import type { Place } from '../../town'

/** The player's own program from the ground floor, on the wall for the next one. */
const DOTTED = `def dotted(A, B):
    out = []
    for a, b in zip(A, B):
        out.append([x * y for x, y in zip(a, b)])
    return out`

export const place: Place = {
  id: 'math-octave',
  name: 'The Notation Desk',
  kind: 'reading room',
  features: ['one enormous window with pencil writing all over the glass', 'a desk so long that it sticks out through the wall', 'a brass magnifier on a chain'],
  alive: 'the writing on the window glows, line after line',
  gift: 'rope',
  owner: { name: 'Professor Ebele', look: { build: 'old', head: 'hat', extra: 'book' }, habit: 'reads her own punctuation out loud' },
  idea: 'Read the old marks for the same sums',
  pays: { code: 'speed, jump = [a * b for a, b in zip([6, 9], [2, 1])]', says: 'Place by place. Turn the 2 and the 1 round.' },
  arrive: 'Come in, comma, whoever you are, question mark.',
  lit: 'Come in. Sit down. What would you like to know?',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'def dotted(A, B):\n    pass',
        checks: [
          { call: 'dotted([[5, 3], [2, 4]], [[1, 0], [0, 1]])', want: [[5, 0], [0, 4]] },
          { call: 'dotted([[5, 3], [2, 4]], [[0, 2], [1, 3]])', want: [[0, 6], [2, 12]] },
          { call: 'dotted([[1, 2, 3]], [[2, 2, 0]])', want: [[2, 4, 0]] },
          { call: 'dotted([[3], [1], [6]], [[2], [4], [1]])', want: [[6], [4], [6]] },
          { call: 'dotted([[7]], [[0]])', want: [[0]] },
        ],
        answers: [
          'def dotted(A, B):\n    out = []\n    for a, b in zip(A, B):\n        out.append([x * y for x, y in zip(a, b)])\n    return out',
          'def dotted(A, B):\n    out = []\n    for r in range(len(A)):\n        new = []\n        for c in range(len(A[r])):\n            new.append(A[r][c] * B[r][c])\n        out.append(new)\n    return out',
        ],
        wrong: [
          { code: 'def dotted(A, B):\n    return [[sum([x * y for x, y in zip(row, col)]) for col in zip(*B)] for row in A]', slip: 'sends rows to meet columns, but the dot says stay home' },
          { code: 'def dotted(A, B):\n    out = []\n    for a, b in zip(A, B):\n        for x, y in zip(a, b):\n            out.append(x * y)\n    return out', slip: 'puts everything in one long row' },
          { code: 'def dotted(A, B):\n    return [sum([x * y for x, y in zip(a, b)]) for a, b in zip(A, B)]', slip: 'adds each row up, and nobody asked for that' },
        ],
      },
      ask: 'Dot, star. The dot is not dirt. I have licked it.',
      job: 'The window says `A .* B`. Each number is multiplied by the one in the same place, and nothing is added up. Write `dotted(A, B)`. Return the new grid.',
      given: { A: 'a grid of numbers', B: 'another grid, the same shape' },
      opener: {
        kind: 'toy',
        code: 'glass = [["S", "T"], ["A", "R"]]\nholes = [[{{1|0..2}}, {{0|0..2}}], [{{0|0..2}}, {{1|0..2}}]]\nword = ""\nfor a, b in zip(glass, holes):\n    for letter, hole in zip(a, b):\n        word += letter * hole\nprint(word)',
        goal: 'TAR',
        ask: 'Make it say TAR.',
      },
      tell: ['Two grids, one over the other. Each letter has its own hole.', 'Zero keeps nothing. Nobody met anybody but their own hole.'],
      scrap: {
        code: 'jars = [[2, 3], [1, 4]]\nweights = [[5, 2], [6, 1]]\nfor row, kilos in zip(jars, weights):\n    print([n * k for n, k in zip(row, kilos)])',
        notes: ['That dot is mine. It means: stay where you are.', 'Lay one grid on top of the other. A row with its row, then a number with its number.', 'for a, b in zip(___, ___):\n    out.append([___ for x, y in zip(___, ___)])'],
      },
      deep: 'Think of two sheets of paper on top of each other. Push a pin through one square and it hits exactly one square below. Those two are multiplied, and the answer stays in that place. Nothing is added, so the new grid is as big as the old ones. The mark for this is a dot and a star.',
      done: 'A mask. I did think it tasted of something.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def meant(A, B, C):\n    pass\n\n' + DOTTED,
        checks: [
          { call: 'meant([[1, 2], [3, 4]], [[0, 2], [1, 3]], [[2, 8], [4, 18]])', want: 'STAR' },
          { call: 'meant([[1, 2], [3, 4]], [[0, 2], [1, 3]], [[0, 4], [3, 12]])', want: 'DOT' },
          { call: 'meant([[1, 2], [3, 4]], [[0, 2], [1, 3]], [[6, 8], [10, 14]])', want: 'NEITHER' },
          { call: 'meant([[2, 0], [0, 3]], [[5, 0], [0, 1]], [[10, 0], [0, 3]])', want: 'BOTH' },
          { call: 'meant([[1, 0, 2], [0, 1, 0], [1, 1, 0]], [[1, 1, 0], [0, 2, 1], [3, 0, 1]], [[7, 1, 2], [0, 2, 1], [1, 3, 1]])', want: 'STAR' },
        ],
        answers: [
          'def meant(A, B, C):\n    star = []\n    for row in A:\n        star.append([sum([x * y for x, y in zip(row, col)]) for col in zip(*B)])\n    dot = dotted(A, B)\n    if dot == C and star == C:\n        return "BOTH"\n    if dot == C:\n        return "DOT"\n    if star == C:\n        return "STAR"\n    return "NEITHER"\n\n' + DOTTED,
        ],
        wrong: [
          { code: 'def meant(A, B, C):\n    star = [[sum([x * y for x, y in zip(row, col)]) for col in zip(*B)] for row in A]\n    if dotted(A, B) == C:\n        return "DOT"\n    if star == C:\n        return "STAR"\n    return "NEITHER"\n\n' + DOTTED, slip: 'goes home with the first one that fits, so it never says both' },
          { code: 'def meant(A, B, C):\n    star = [[sum([x * y for x, y in zip(row, other)]) for other in B] for row in A]\n    dot = dotted(A, B)\n    if dot == C and star == C:\n        return "BOTH"\n    if dot == C:\n        return "DOT"\n    if star == C:\n        return "STAR"\n    return "NEITHER"\n\n' + DOTTED, slip: 'lets rows meet rows, not columns' },
          { code: 'def meant(A, B, C):\n    star = [[sum([x * y for x, y in zip(row, col)]) for col in zip(*A)] for row in B]\n    dot = dotted(A, B)\n    if dot == C and star == C:\n        return "BOTH"\n    if dot == C:\n        return "DOT"\n    if star == C:\n        return "STAR"\n    return "NEITHER"\n\n' + DOTTED, slip: 'takes the rows from the grid on the right' },
          { code: 'def meant(A, B, C):\n    if dotted(A, B) == C:\n        return "DOT"\n    return "STAR"\n\n' + DOTTED, slip: 'never works out the star, and only guesses it' },
        ],
      },
      ask: 'Here is a star with no dot. Forgotten, question mark. Or meant?',
      job: 'Write `meant(A, B, C)`. Return which way of multiplying `A` and `B` gives `C`: `DOT` is place by place, `STAR` is rows of `A` times columns of `B`, added up. Otherwise `BOTH` or `NEITHER`.',
      given: { A: 'the grid on the left, square', B: 'the grid on the right, same size', C: 'the answer somebody wrote down' },
      opener: {
        kind: 'leap',
        code: 'A = [[1, 2], [3, 4]]\nB = [[0, 1], [1, 0]]\nfor row in A:\n    print([sum([x * y for x, y in zip(row, col)])\n           for col in zip(*B)])',
        planks: ['[0, 2]\n[3, 0]', '[3, 4]\n[1, 2]', '[2, 1]\n[4, 3]'],
        right: 2,
        why: 'Every row met every column of `B`. That turned each row round.',
      },
      tell: ['The window says `A * B`. No dot. This is what it means.', 'With the dot, everybody stays home. Without it, rows go visiting columns.'],
      scrap: {
        code: 'row = [1, 2]\ncol = [5, 3]\ndot = [x * y for x, y in zip(row, col)]\nstar = sum([x * y for x, y in zip(row, col)])\nprint(dot, dot == [5, 6])\nprint(star, star == 13)',
        notes: ['Never trust a smudge. Work it out both ways, and hold each one against the answer.', 'Next door the last glass gave the rows. Here it is written on the left. Same sum, other order.', 'star = []\nfor row in ___:\n    star.append([sum([___]) for col in zip(*___)])\ndot = dotted(___, ___)\nif ___ and ___:\n    return ___\n...'],
      },
      deep: 'One small dot, two different sums. `.*` pairs up places and adds nothing. `*` pairs a whole row with a whole column and adds up, once for each new number. For square grids both answers have the same shape, so the shape will not warn you. Now and then even the numbers agree. Then nobody can tell.',
      done: 'Meant. The old lamplighter forgot birthdays, comma, never dots.',
    },
    {
      task: {
        mode: 'function',
        list: true,
        starter: 'def read(A, note):\n    pass',
        checks: [
          { call: 'read([[7, 8, 9], [1, 2, 3]], "A(2,:)")', want: [1, 2, 3] },
          { call: 'read([[7, 8, 9], [1, 2, 3]], "A(:,2)")', want: [8, 2] },
          { call: 'read([[7, 8, 9], [1, 2, 3]], "A(1,3)")', want: [9] },
          { call: 'read([[4, 1, 6, 2, 8, 3, 5, 9, 7, 2, 10, 1]], "A(1,11)")', want: [10] },
          { call: 'read([[3], [5], [2]], "A(:,1)")', want: [3, 5, 2] },
        ],
        answers: [
          'def read(A, note):\n    r, c = note[2:-1].split(",")\n    if r == ":":\n        return [row[int(c) - 1] for row in A]\n    if c == ":":\n        return A[int(r) - 1]\n    return [A[int(r) - 1][int(c) - 1]]',
          'def read(A, note):\n    r, c = note[2:-1].split(",")\n    rows = A\n    if r != ":":\n        rows = [A[int(r) - 1]]\n    out = []\n    for row in rows:\n        if c == ":":\n            out += row\n        else:\n            out.append(row[int(c) - 1])\n    return out',
        ],
        wrong: [
          { code: 'def read(A, note):\n    r, c = note[2:-1].split(",")\n    if r == ":":\n        return [row[int(c)] for row in A]\n    if c == ":":\n        return A[int(r)]\n    return [A[int(r)][int(c)]]', slip: 'counts from 0, but the writing counts from 1' },
          { code: 'def read(A, note):\n    c, r = note[2:-1].split(",")\n    if r == ":":\n        return [row[int(c) - 1] for row in A]\n    if c == ":":\n        return A[int(r) - 1]\n    return [A[int(r) - 1][int(c) - 1]]', slip: 'reads the column first, but the row comes first' },
          { code: 'def read(A, note):\n    r = note[2]\n    c = note[4]\n    if r == ":":\n        return [row[int(c) - 1] for row in A]\n    if c == ":":\n        return A[int(r) - 1]\n    return [A[int(r) - 1][int(c) - 1]]', slip: 'takes one letter for each number, so 11 becomes 1' },
        ],
      },
      ask: 'Open bracket, two, comma, colon, close bracket. Two of what?',
      job: 'A note says `A(row,column)`, counting from 1. A `:` means all of them. Write `read(A, note)`. Return a list of the numbers the note points at, in order. One square is a list of one.',
      given: { A: 'a grid of numbers', note: 'like `A(2,:)` or `A(1,11)`, never two colons' },
      opener: {
        kind: 'carry',
        code: 'days = ["MON", "TUE", "WED", "THU"]\nnote = "D(3,early)"\ninside = note[2:-1]\nday, when = inside.split(",")\nprint(days[int(day) - 1], when)',
        stops: [
          { line: 3, pick: 'value', wrong: ["'(3,early'", "'3,early)'"] },
          { line: 5, pick: 'value', wrong: ['THU early', 'TUE early'] },
        ],
      },
      tell: ['Everything in the note is writing. Even the 3.', 'The note counts from 1. I count from 0. So one comes off.'],
      scrap: {
        code: 'seats = [["Ana", "Ben"], ["Cy", "Dee"]]\nwhere = ":"\nif where == ":":\n    print([row[1] for row in seats])\nelse:\n    print([seats[int(where) - 1][1]])',
        notes: ['Take the brackets off, cut at the comma. Row on the left, column on the right.', 'Ask about the colon before you make a number of it. Three roads: all rows, all columns, one square.', 'r, c = note[___].split(___)\nif r == ":":\n    return ___\nif c == ":":\n    return ___\nreturn [___]'],
      },
      deep: 'The part before the comma says which rows, the part after it says which columns. A number picks one, counting from 1. A colon picks all of them. So `A(2,:)` is row two, the whole way along, and `A(:,2)` is the second of every row. People still write like this. They call it Octave.',
      done: 'Row two. Forty years I have been reading it sideways.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def message(glass, notes):\n    pass',
      checks: [
        { call: 'message([["L", "A"], ["O", "T"], ["O", "K"]], ["(:,1)", "(3,end)"])', want: 'LOOK' },
        { call: 'message([["A", "S", "K"], [" ", "H", "E"], ["R", "O", "N"]], ["(1,:)", "(2,:)", "(end,1)"])', want: 'ASK HER' },
        { call: 'message([["U", "N"], ["P", "S"]], ["(2,2)", "(1,1)", "(:,end)"])', want: 'SUNS' },
        { call: 'message([["N", "O", "T"], ["Y", "E", "T"]], ["(end,:)"])', want: 'YET' },
        { call: 'message([["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"]], ["(1,12)", "(1,1)"])', want: 'LA' },
        { call: 'message([["A", "B"]], [])', want: '' },
      ],
      answers: [
        'def message(glass, notes):\n    text = ""\n    for note in notes:\n        r, c = note[1:-1].split(",")\n        if r == "end":\n            r = len(glass)\n        if c == "end":\n            c = len(glass[0])\n        if r == ":":\n            text += "".join([row[int(c) - 1] for row in glass])\n        elif c == ":":\n            text += "".join(glass[int(r) - 1])\n        else:\n            text += glass[int(r) - 1][int(c) - 1]\n    return text',
        'def places(part, size):\n    if part == ":":\n        return range(size)\n    if part == "end":\n        return [size - 1]\n    return [int(part) - 1]\n\ndef message(glass, notes):\n    text = ""\n    for note in notes:\n        r, c = note[1:-1].split(",")\n        for i in places(r, len(glass)):\n            for j in places(c, len(glass[0])):\n                text += glass[i][j]\n    return text',
      ],
      wrong: [
        { code: 'def message(glass, notes):\n    text = ""\n    for note in notes:\n        r, c = note[1:-1].split(",")\n        if r == "end":\n            r = len(glass[0])\n        if c == "end":\n            c = len(glass)\n        if r == ":":\n            text += "".join([row[int(c) - 1] for row in glass])\n        elif c == ":":\n            text += "".join(glass[int(r) - 1])\n        else:\n            text += glass[int(r) - 1][int(c) - 1]\n    return text', slip: 'looks for the last row along the side with the columns' },
        { code: 'def message(glass, notes):\n    text = []\n    for note in notes:\n        r, c = note[1:-1].split(",")\n        if r == "end":\n            r = len(glass)\n        if c == "end":\n            c = len(glass[0])\n        if r == ":":\n            text.append("".join([row[int(c) - 1] for row in glass]))\n        elif c == ":":\n            text.append("".join(glass[int(r) - 1]))\n        else:\n            text.append(glass[int(r) - 1][int(c) - 1])\n    return " ".join(text)', slip: 'puts a space after every note' },
        { code: 'def message(glass, notes):\n    text = ""\n    for note in notes:\n        r, c = note[1:-1].split(",")\n        if r == "end":\n            r = len(glass)\n        if c == "end":\n            c = len(glass[0])\n        if r == ":":\n            text += "".join([row[int(c) - 1] for row in glass])\n        elif c == ":":\n            text += "".join(glass[int(r) - 1])\n        else:\n            text += glass[int(r) - 1][int(c) - 1]\n        return text', slip: 'goes home after the first note' },
      ],
    },
    ask: 'Up here, letters. I never dared read them, dot, dot, dot.',
    job: 'Each note points at letters in `glass`: row, then column, counting from 1. `:` means all, `end` means the last one. Write `message(glass, notes)`. Return the letters as one text, note after note.',
    given: { glass: 'rows of letters, all equally long', notes: 'like `(2,3)`, `(1,:)`, `(:,end)`, never two colons' },
    done: 'Ask her, it says. Nobody ever did.',
  },
  returns: [
    {
      who: 'A bridge sweeper',
      task: {
        mode: 'function',
        starter: 'def deepest(snow, bridges):\n    pass',
        checks: [
          { call: 'deepest([[2, 9], [5, 1]], [[1, 0], [1, 1]])', want: 5 },
          { call: 'deepest([[2, 9], [5, 1]], [[1, 1], [0, 0]])', want: 9 },
          { call: 'deepest([[4, 7]], [[0, 0]])', want: 0 },
          { call: 'deepest([[3], [7], [6]], [[1], [0], [1]])', want: 6 },
          { call: 'deepest([[1, 2, 8], [3, 4, 5]], [[1, 1, 0], [0, 1, 0]])', want: 4 },
          { call: 'deepest([[8, 1], [2, 3]], [[1, 0], [1, 1]])', want: 8 },
        ],
        answers: [
          'def deepest(snow, bridges):\n    most = 0\n    for depths, marks in zip(snow, bridges):\n        for depth, mark in zip(depths, marks):\n            most = max(most, depth * mark)\n    return most',
          'def deepest(snow, bridges):\n    most = 0\n    for r in range(len(snow)):\n        for c in range(len(snow[r])):\n            if bridges[r][c] == 1 and snow[r][c] > most:\n                most = snow[r][c]\n    return most',
        ],
        wrong: [
          { code: 'def deepest(snow, bridges):\n    return max([max(row) for row in snow])', slip: 'measures the snow that fell past the bridges too' },
          { code: 'def deepest(snow, bridges):\n    most = 0\n    for depths, marks in zip(snow, bridges):\n        most = max([depth * mark for depth, mark in zip(depths, marks)])\n    return most', slip: 'forgets the rows before, so only the last one counts' },
          { code: 'def deepest(snow, bridges):\n    most = 0\n    for depths, marks in zip(snow, bridges):\n        most = max(most, sum([depth * mark for depth, mark in zip(depths, marks)]))\n    return most', slip: 'heaps a whole row of snow onto one bridge' },
        ],
      },
      ask: 'Whatever misses the bridges lands on Saltwick. Not my snow.',
      job: '`snow` is how much fell on each square. `bridges` has a 1 for each square with a bridge and 0 for the rest. Write `deepest(snow, bridges)`. Return the most snow on any bridge, or `0`.',
      given: { snow: 'rows of squares, how deep on each', bridges: 'the same squares, 1 or 0' },
      done: 'Small broom, long night. I will start with that one.',
    },
    {
      who: 'A window cleaner',
      task: {
        mode: 'function',
        starter: 'def clean(rows, cols, row, col):\n    pass',
        checks: [
          { call: 'clean(2, 3, 2, ":")', want: [[0, 0, 0], [1, 1, 1]] },
          { call: 'clean(2, 3, ":", 3)', want: [[0, 0, 1], [0, 0, 1]] },
          { call: 'clean(3, 2, 1, 2)', want: [[0, 1], [0, 0], [0, 0]] },
          { call: 'clean(2, 2, ":", ":")', want: [[1, 1], [1, 1]] },
          { call: 'clean(1, 1, 1, 1)', want: [[1]] },
        ],
        answers: [
          'def clean(rows, cols, row, col):\n    front = []\n    for r in range(1, rows + 1):\n        new = []\n        for c in range(1, cols + 1):\n            if row in [r, ":"] and col in [c, ":"]:\n                new.append(1)\n            else:\n                new.append(0)\n        front.append(new)\n    return front',
        ],
        wrong: [
          { code: 'def clean(rows, cols, row, col):\n    front = []\n    for r in range(rows):\n        new = []\n        for c in range(cols):\n            if row in [r, ":"] and col in [c, ":"]:\n                new.append(1)\n            else:\n                new.append(0)\n        front.append(new)\n    return front', slip: 'counts from 0, so he cleans one row too high' },
          { code: 'def clean(rows, cols, row, col):\n    front = []\n    for r in range(1, rows + 1):\n        new = []\n        for c in range(1, cols + 1):\n            if row in [r, ":"] or col in [c, ":"]:\n                new.append(1)\n            else:\n                new.append(0)\n        front.append(new)\n    return front', slip: 'cleans when either fits, when both have to' },
          { code: 'def clean(rows, cols, row, col):\n    front = [[0] * cols] * rows\n    for r in range(rows):\n        for c in range(cols):\n            if row in [r + 1, ":"] and col in [c + 1, ":"]:\n                front[r][c] = 1\n    return front', slip: 'hangs up the same row again and again, so all rows change' },
        ],
      },
      ask: 'Second row, all of it, said the boss. Then he went fishing.',
      job: 'A wall has `rows` rows of `cols` windows. Write `clean(rows, cols, row, col)`. `row` and `col` count from 1. Either or both can be `":"`, for all. Return the wall: 1 where I clean, 0 elsewhere.',
      given: { rows: 'how many rows', cols: 'how many windows in a row', row: 'which row, or `":"`', col: 'which column, or `":"`' },
      done: 'All shining. He has come back without a single fish.',
    },
    {
      who: 'A carpet weaver',
      task: {
        mode: 'function',
        list: true,
        starter: 'def faults(plan, carpet):\n    pass',
        checks: [
          { call: 'faults([["R", "B", "R"], ["B", "R", "B"]], [["R", "B", "B"], ["B", "R", "B"]])', want: ['(1,3)'] },
          { call: 'faults([["R", "B", "R"], ["B", "R", "B"]], [["R", "R", "R"], ["R", "R", "B"]])', want: ['(1,2)', '(2,1)'] },
          { call: 'faults([["R"], ["B"]], [["R"], ["B"]])', want: [] },
          { call: 'faults([["G", "G"], ["G", "R"], ["R", "G"]], [["G", "G"], ["G", "G"], ["G", "G"]])', want: ['(2,2)', '(3,1)'] },
          { call: 'faults([["R", "B", "R"], ["G", "G", "G"]], [["B", "B", "B"], ["G", "G", "R"]])', want: ['(1,1)', '(1,3)', '(2,3)'] },
        ],
        answers: ['def faults(plan, carpet):\n    out = []\n    for r in range(len(plan)):\n        for c in range(len(plan[r])):\n            if plan[r][c] != carpet[r][c]:\n                out.append(f"({r + 1},{c + 1})")\n    return out'],
        wrong: [
          { code: 'def faults(plan, carpet):\n    out = []\n    for r in range(len(plan)):\n        for c in range(len(plan[r])):\n            if plan[r][c] != carpet[r][c]:\n                out.append(f"({r},{c})")\n    return out', slip: 'counts from 0, so she pulls out the wrong knot' },
          { code: 'def faults(plan, carpet):\n    out = []\n    for r in range(len(plan)):\n        for c in range(len(plan[r])):\n            if plan[r][c] != carpet[r][c]:\n                out.append(f"({c + 1},{r + 1})")\n    return out', slip: 'says the column first, but the row comes first' },
          { code: 'def faults(plan, carpet):\n    out = []\n    for r in range(len(plan)):\n        for c in range(len(plan[r])):\n            if plan[r][c] != carpet[r][c]:\n                out.append(f"({r + 1},{c + 1})")\n                break\n    return out', slip: 'leaves a row after its first fault, and misses the second' },
        ],
      },
      ask: 'Something is off. My mother would see it from the door.',
      job: '`plan` and `carpet` are grids of the same shape. Write `faults(plan, carpet)`. Return every place where they differ, as text like `(2,3)`: row, comma, column, counting from 1. Go row by row.',
      given: { plan: 'the colours it should have', carpet: 'the colours it has' },
      done: 'One knot. Tell my mother I found it myself.',
    },
  ],
}
