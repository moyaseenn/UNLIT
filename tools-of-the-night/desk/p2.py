exec(open('/private/tmp/claude-501/s/257038339302/scratchpad/p1.py').read().split("patch('math-rows.ts'")[0])
F='math-spaces.ts'
patch(F,[
 ("          { call: 'touched([3, 0], [[6, 0], [0, 3]])', want: [[6, 0]] },\n","          { call: 'touched([3, 6], [[1, 2], [2, 5], [4, 8]])', want: [[1, 2], [4, 8]] },\n          { call: 'touched([3, 0], [[6, 0], [0, 3]])', want: [[6, 0]] },\n"),
 ("""          { code: 'def touched(arrow, pins):\\n    out = []\\n    for pin in pins:\\n        k = pin[0] / arrow[0]\\n        if k >= 0""","""          { code: 'def touched(arrow, pins):\\n    out = []\\n    for pin in pins:\\n        for n in range(-20, 21):\\n            k = n / 2\\n            if [k * arrow[0], k * arrow[1]] == pin:\\n                out.append(pin)\\n    return out', slip: 'tries halves only, and a third of a push counts too' },
          { code: 'def touched(arrow, pins):\\n    out = []\\n    for pin in pins:\\n        k = pin[0] / arrow[0]\\n        if k >= 0"""),
 ("'The glass starts at `[0, 0]`. The roller pushes it along `arrow`, forward or back, as far as you like. Write","'The glass starts at `[0, 0]`. The roller pushes it along `arrow` by any amount, forward or back. Write"),
 ("print([k * 2, k * 3])\\nprint(k * 3 == spot[1])","print([k * arrow[0], k * arrow[1]])\\nprint(k * arrow[1] == spot[1])"),
 ("'Go along an arrow as often as you like. Halves count. Backwards counts.'","'Go along an arrow as often as you like. Half counts. Backwards counts.'"),
])
s=open(D+F).read()
a=s.index("    {\n      task: {\n        mode: 'function',\n        starter: 'def sheet("); b=s.index("  returns: [",a)
s=s[:a]+"""    {
      task: {
        mode: 'function',
        starter: 'def spots(u, v):\\n    pass',
        checks: [
          { call: 'spots([2, 1], [1, 3])', want: 9 },
          { call: 'spots([2, 1], [4, 2])', want: 7 },
          { call: 'spots([1, 2], [1, 2])', want: 5 },
          { call: 'spots([1, 2], [-1, -2])', want: 5 },
          { call: 'spots([1, 0], [3, 0])', want: 9 },
          { call: 'spots([2, 5], [0, 0])', want: 3 },
        ],
        answers: [
          'def spots(u, v):\\n    seen = []\\n    for a in range(3):\\n        for b in range(3):\\n            spot = [a * u[0] + b * v[0], a * u[1] + b * v[1]]\\n            if spot not in seen:\\n                seen.append(spot)\\n    return len(seen)',
          'def spots(u, v):\\n    seen = set()\\n    for a in range(3):\\n        for b in range(3):\\n            seen.add((a * u[0] + b * v[0], a * u[1] + b * v[1]))\\n    return len(seen)',
        ],
        wrong: [
          { code: 'def spots(u, v):\\n    count = 0\\n    for a in range(3):\\n        for b in range(3):\\n            count += 1\\n    return count', slip: 'counts the ways to push, not the places' },
          { code: 'def spots(u, v):\\n    seen = []\\n    for a in range(2):\\n        for b in range(2):\\n            spot = [a * u[0] + b * v[0], a * u[1] + b * v[1]]\\n            if spot not in seen:\\n                seen.append(spot)\\n    return len(seen)', slip: 'stops at one push, and two are allowed' },
          { code: 'def spots(u, v):\\n    seen = []\\n    for n in range(3):\\n        for arrow in [u, v]:\\n            spot = [n * arrow[0], n * arrow[1]]\\n            if spot not in seen:\\n                seen.append(spot)\\n    return len(seen)', slip: 'uses one roller at a time, never both' },
        ],
      },
      ask: 'I bought a second roller. How many places do I get now?',
      job: 'The glass starts at `[0, 0]`. Each roller pushes 0, 1 or 2 whole times along its arrow. Both pushes add up. Write `spots(u, v)`. It returns how many different places the glass can end.',
      given: { u: 'the old roller, `[across, up]`', v: 'the new roller, `[across, up]`' },
      opener: {
        kind: 'toy',
        code: 'a = {{0|0..4}}\\nb = {{0|0..4}}\\nu = [2, 1]\\nv = [1, 3]\\nprint([a * u[0] + b * v[0], a * u[1] + b * v[1]])',
        goal: '[7, 11]',
        ask: 'Push the glass to `[7, 11]`.',
      },
      tell: ['Two arrows. I stretch each one as you say, and add them.', 'Two of `u`, three of `v`. No other two numbers end there.'],
      scrap: {
        code: 'sums = []\\nfor fives in range(3):\\n    for tens in range(3):\\n        coins = 5 * fives + 10 * tens\\n        if coins not in sums:\\n            sums.append(coins)\\nprint(sums)',
        notes: [
          'Try every pair of pushes. One loop for the old roller, and inside it one for the new.',
          'Nine pairs, but two of them may end in the same place. Keep a list of places already seen.',
          'seen = []\\nfor a in range(3):\\n    for b in range(3):\\n        spot = [a * ___ + b * ___, a * ___ + b * ___]\\n        if ___:\\n            ...\\nreturn ___',
        ],
      },
      deep: 'Each roller has three settings, so there are nine pairs. When the arrows point different ways, every pair here ends somewhere new. When one arrow is twice the other, two pushes of the short one do what one push of the long one does. The places land on top of each other, all on one line.',
      done: 'Nine. And my sister said it was wasted money.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def sheet(u, v):\\n    pass',
        checks: [
          { call: 'sheet([2, 1], [1, 3])', want: true },
          { call: 'sheet([2, 1], [6, 3])', want: false },
          { call: 'sheet([2, 1], [-4, -2])', want: false },
          { call: 'sheet([0, 3], [0, 5])', want: false },
          { call: 'sheet([0, 3], [2, 0])', want: true },
          { call: 'sheet([2, 1], [1, 2])', want: true },
        ],
        answers: [
          'def sheet(u, v):\\n    return u[0] * v[1] != u[1] * v[0]',
          'def sheet(u, v):\\n    if u[0] * v[1] - u[1] * v[0] == 0:\\n        return False\\n    return True',
        ],
        wrong: [
          { code: 'def sheet(u, v):\\n    return u != v', slip: 'thinks a longer copy is a new direction' },
          { code: 'def sheet(u, v):\\n    return v[0] / u[0] != v[1] / u[1]', slip: 'divides, and one of the arrows has a 0 in it' },
          { code: 'def sheet(u, v):\\n    return u[0] * v[0] != u[1] * v[1]', slip: 'multiplies straight down where it should go crosswise' },
        ],
      },
      ask: 'My sister bought two as well. Do hers cover the table?',
      job: 'Now each roller pushes any amount, forward or back. Write `sheet(u, v)`. It returns `True` when the two together can reach every place on the table, and `False` when they stay on one line.',
      given: { u: 'one roller, one number may be 0', v: 'the other roller, the same' },
      opener: {
        kind: 'leap',
        code: 'u = [2, 3]\\nv = [4, 6]\\nprint(v[0] / u[0], v[1] / u[1])\\nprint(v[0] * u[1], v[1] * u[0])',
        planks: ['2.0 2.0\\n8 18', '0.5 0.5\\n12 12', '2.0 2.0\\n12 12'],
        right: 2,
        why: '`v` is `u` twice, across and up. Then the crossed products match too.',
      },
      tell: ['How many `u` are in `v`? I ask the across, then the up.', 'The second line never divides. A 0 in an arrow cannot stop it.'],
      scrap: {
        code: 'u = [1, 2]\\nfor v in [[3, 6], [3, 5], [-2, -4]]:\\n    print(u[0] * v[1], u[1] * v[0])',
        notes: [
          'Two rollers that push the same way are one roller, bought twice. I did that.',
          'Same way means the same share across as up. Multiply crosswise, and the two answers come out the same.',
          'return u[___] * v[___] != u[___] * v[___]',
        ],
      },
      deep: 'If `v` is some number times `u`, then both numbers in it grew by the same share. So across of one times up of the other gives the same answer both ways round. If the answers differ, the arrows point different ways. Some of one and some of the other then gets you anywhere, like walking across and then up.',
      done: 'Hers too. I was rather hoping not.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def reach(rollers, corner):\\n    pass',
      checks: [
        { call: 'reach([[2, 1], [1, 3]], [7, 5])', want: true },
        { call: 'reach([[2, 1], [4, 2]], [7, 5])', want: false },
        { call: 'reach([[2, 1], [4, 2]], [-6, -3])', want: true },
        { call: 'reach([[2, 1], [4, 2], [6, 3], [1, 0]], [7, 5])', want: true },
        { call: 'reach([[0, 3]], [0, 5])', want: true },
        { call: 'reach([[2, 1], [-4, -2], [6, 3]], [1, 1])', want: false },
      ],
      answers: [
        'def reach(rollers, corner):\\n    first = rollers[0]\\n    for roller in rollers:\\n        if first[0] * roller[1] != first[1] * roller[0]:\\n            return True\\n    return first[0] * corner[1] == first[1] * corner[0]',
        'def sheet(u, v):\\n    return u[0] * v[1] != u[1] * v[0]\\n\\ndef reach(rollers, corner):\\n    for u in rollers:\\n        for v in rollers:\\n            if sheet(u, v):\\n                return True\\n    return not sheet(rollers[0], corner)',
      ],
      wrong: [
        { code: 'def reach(rollers, corner):\\n    first = rollers[0]\\n    for roller in rollers:\\n        if first[0] * roller[1] != first[1] * roller[0]:\\n            return True\\n    return False', slip: 'gives up on a single line, and the corner may be on it' },
        { code: 'def reach(rollers, corner):\\n    if len(rollers) >= 2:\\n        return True\\n    return rollers[0][0] * corner[1] == rollers[0][1] * corner[0]', slip: 'thinks two rollers always mean two directions' },
        { code: 'def reach(rollers, corner):\\n    for roller in rollers:\\n        if roller[0] * corner[1] == roller[1] * corner[0]:\\n            return True\\n    return False', slip: 'lets each roller try alone, never together' },
        { code: 'def reach(rollers, corner):\\n    first = rollers[0]\\n    second = rollers[-2]\\n    if first[0] * second[1] != first[1] * second[0]:\\n        return True\\n    return first[0] * corner[1] == first[1] * corner[0]', slip: 'does not look at every roller' },
      ],
    },
    ask: 'The top corner. The old lamplighter stopped just below it. Can we?',
    job: 'Write `reach(rollers, corner)`. It returns `True` when the rollers together, each pushing any amount, forward or back, can bring the glass from `[0, 0]` to `corner`. Otherwise `False`. No roller is `[0, 0]`.',
    given: { rollers: 'one or more, each `[across, up]`', corner: 'where the glass must get to' },
    done: 'It reaches. And there is writing on the frame. Pencil.',
  },
"""+s[b:]
s=s.replace("""        { code: 'def reach(rollers, corner):\\n    first = rollers[0]\\n    second = rollers[-2]\\n    if first[0] * second[1] != first[1] * second[0]:\\n        return True\\n    return first[0]""","""        { code: 'def reach(rollers, corner):\\n    first = rollers[0]\\n    second = rollers[-1]\\n    if first[0] * second[1] != first[1] * second[0]:\\n        return True\\n    return first[0]""") if False else s
# painter
a=s.index("    {\n      who: 'A house painter'"); b=s.index("    {\n      who: 'A bus driver'")
s=s[:a]+"""    {
      who: 'A shutter painter',
      task: {
        mode: 'function',
        starter: 'def greens(one, two, wanted):\\n    pass',
        checks: [
          { call: 'greens([3, 1], [1, 3], [[1, 1], [5, 1], [3, 1]])', want: [[1, 1], [3, 1]] },
          { call: 'greens([3, 1], [2, 2], [[1, 1], [5, 1], [1, 3]])', want: [[1, 1]] },
          { call: 'greens([0, 2], [1, 1], [[1, 4], [2, 1], [0, 9]])', want: [[1, 4], [0, 9]] },
          { call: 'greens([1, 2], [2, 4], [[3, 6], [1, 1]])', want: [[3, 6]] },
          { call: 'greens([2, 0], [3, 1], [[1, 1], [1, 3]])', want: [] },
        ],
        answers: [
          'def greens(one, two, wanted):\\n    a = one[0] / sum(one)\\n    b = two[0] / sum(two)\\n    return [pot for pot in wanted if min(a, b) <= pot[0] / sum(pot) <= max(a, b)]',
          'def greens(one, two, wanted):\\n    low = one[0] / (one[0] + one[1])\\n    high = two[0] / (two[0] + two[1])\\n    if low > high:\\n        low, high = high, low\\n    out = []\\n    for blue, yellow in wanted:\\n        share = blue / (blue + yellow)\\n        if share >= low and share <= high:\\n            out.append([blue, yellow])\\n    return out',
        ],
        wrong: [
          { code: 'def greens(one, two, wanted):\\n    if one[0] * two[1] != one[1] * two[0]:\\n        return wanted\\n    return [pot for pot in wanted if one[0] * pot[1] == one[1] * pot[0]]', slip: 'pours paint back out of the pot' },
          { code: 'def greens(one, two, wanted):\\n    a = one[0] / sum(one)\\n    b = two[0] / sum(two)\\n    return [pot for pot in wanted if a <= pot[0] / sum(pot) <= b]', slip: 'expects the bluer pot to come second' },
          { code: 'def greens(one, two, wanted):\\n    a = one[0] / sum(one)\\n    b = two[0] / sum(two)\\n    return [pot for pot in wanted if min(a, b) < pot[0] / sum(pot) < max(a, b)]', slip: 'forgets that one pot alone is a shade too' },
          { code: 'def greens(one, two, wanted):\\n    low, high = min(one[0], two[0]), max(one[0], two[0])\\n    return [pot for pot in wanted if low <= pot[0] <= high]', slip: 'counts scoops of blue and forgets the yellow' },
        ],
        list: true,
      },
      ask: 'Two greens. I can pour in, never out. Which can I mix?',
      job: 'Write `greens(one, two, wanted)`. It returns the pots in `wanted` whose shade can be mixed from `one` and `two`, any amount of each. One of them alone counts. How big a wanted pot is does not matter.',
      given: { one: '`[blue, yellow]` scoops, never empty', two: 'the other green, the same way', wanted: 'a list of shades, each `[blue, yellow]`' },
      done: 'The dark one, no. Nobody can pour yellow out.',
    },
"""+s[b:]
a=s.index("    {\n      who: 'A swap club secretary'"); 
s=s[:a]+"""    {
      who: 'A plasterer',
      task: {
        mode: 'function',
        starter: 'def survivors(rules):\\n    pass',
        checks: [
          { call: 'survivors([[1, -2, 0], [1, 1, 5]])', want: [[1, -2, 0]] },
          { call: 'survivors([[1, 1, 5], [1, 1, 10]])', want: [] },
          { call: 'survivors([[3, -1, 0], [0, 1, 0], [2, 0, 6]])', want: [[3, -1, 0], [0, 1, 0]] },
          { call: 'survivors([[1, -2, -4], [2, -3, 1]])', want: [] },
          { call: 'survivors([[1, 1, 0], [1, 1, 2]])', want: [[1, 1, 0]] },
        ],
        answers: [
          'def survivors(rules):\\n    return [rule for rule in rules if rule[2] == 0]',
          'def survivors(rules):\\n    out = []\\n    for p, q, total in rules:\\n        if total + total == total:\\n            out.append([p, q, total])\\n    return out',
        ],
        wrong: [
          { code: 'def survivors(rules):\\n    return [rule for rule in rules if rule[0] + rule[1] == rule[2]]', slip: 'tests a bucket of its own and never pours two' },
          { code: 'def survivors(rules):\\n    return [rule for rule in rules if rule[2] <= 0]', slip: 'lets a total below 0 through, and that doubles too' },
          { code: 'def survivors(rules):\\n    return [rule for rule in rules if rule[0] < 0 or rule[1] < 0]', slip: 'looks at the minus signs instead of the total' },
        ],
        list: true,
      },
      ask: 'Two good buckets poured together. Still good? Depends on the rule.',
      job: 'A rule is `[p, q, total]`. A bucket is good when `p * sand + q * lime == total`. Write `survivors(rules)`. It returns the rules where any two good buckets, poured into one, always make a good one.',
      given: { rules: 'a list, each `[p, q, total]`' },
      done: 'Only the ones that come to 0. I shall repaint the sign.',
    },
  ],
}
"""
open(D+F,'w').write(s)
patch(F,[
 ("          { call: 'stops_at([3, 0], [0, 4], [3, 12])', want: true },","          { call: 'stops_at([3, 0], [0, 4], [3, 200])', want: true },"),
 ("          { code: 'def stops_at(start, hop, house):\\n    for k in range(1, 100):","          { code: 'def stops_at(start, hop, house):\\n    for k in range(50):\\n        if [start[0] + k * hop[0], start[1] + k * hop[1]] == house:\\n            return True\\n    return False', slip: 'turns round one hop before the last house' },\n          { code: 'def stops_at(start, hop, house):\\n    for k in range(1, 100):"),
 ("'I start here, and every stop is the same hop further on.'","'Same hop every time. My mother asks if I ever stop there.'"),
 ("'The bus stands at `start`, then moves by `hop` again and again, never back. Write `stops_at(start, hop, house)`. It returns `True` if it ever stands at `house`. No house is over 50 hops away.'","'The bus stands at `start`, then moves by `hop` again and again, never back. Write `stops_at(start, hop, house)`. It returns `True` if it ever stands at `house`, otherwise `False`. No house is over 50 hops away.'"),
 ("'Third stop, her front door. I wave. She never does.'","'Third stop, her front door. Now I have no excuse.'"),
])

F='math-rank.ts'
s=open(D+F).read()
s=s.replace("'Each column of `table` is a pole. Each row is a push, and it keeps one pole busy, unless it is all zeros. Write `spare(table)`. It returns how many poles have nothing to do.'","'Each column of `table` is a pole. Cleaning turned every row that was a copy into zeros. Each other row keeps one pole busy. Write `spare(table)`. It returns how many poles have nothing to do.'")
s=s.replace("given: { table: 'at least one row, already cleaned' }","given: { table: 'a cleaned table, one row or more' }")
s=s.replace("'The second row looks like news. I take the first out of it.'","'The second row, less three firsts. Then `any` asks: is something not 0?'")
s=s.replace("'One. I thought so. Knock knock. Hear that? Nobody home.'","'One. I thought so. Hear that? Hollow as a drum.'")
a=s.index("    {\n      task: {\n        mode: 'function',\n        starter: 'def workers("); b=s.index("  beacon: {",a)
s=s[:a]+"""    {
      task: {
        mode: 'function',
        starter: 'def buy(table, clean):\\n    pass',
        checks: [
          { call: 'buy([[2, 4, 1], [1, 2, 0]], [[1, 2, 0], [0, 0, 1]])', want: [[2, 1], [1, 0]] },
          { call: 'buy([[2, 4, 6], [1, 2, 3]], [[1, 2, 3], [0, 0, 0]])', want: [[2, 1]] },
          { call: 'buy([[0, 3], [0, 6], [0, 1]], [[0, 1], [0, 0], [0, 0]])', want: [[3, 6, 1]] },
          { call: 'buy([[2, 4, 2], [2, 4, 5]], [[2, 4, 2], [0, 0, 3]])', want: [[2, 2], [2, 5]] },
          { call: 'buy([[-1, 1, 0], [1, -3, 1]], [[-1, 1, 0], [0, -2, 1]])', want: [[-1, 1], [1, -3]] },
        ],
        answers: [
          'def buy(table, clean):\\n    out = []\\n    for row in clean:\\n        for j in range(len(row)):\\n            if row[j] != 0:\\n                out.append([r[j] for r in table])\\n                break\\n    return out',
          'def buy(table, clean):\\n    working = []\\n    for row in clean:\\n        for j, n in enumerate(row):\\n            if n != 0:\\n                working.append(j)\\n                break\\n    columns = [list(c) for c in zip(*table)]\\n    return [columns[j] for j in working]',
        ],
        wrong: [
          { code: 'def buy(table, clean):\\n    out = []\\n    for row in clean:\\n        for j in range(len(row)):\\n            if row[j] != 0:\\n                out.append([r[j] for r in clean])\\n                break\\n    return out', slip: 'takes the poles from the clean table, and nobody ever built those' },
          { code: 'def buy(table, clean):\\n    out = []\\n    for row in clean:\\n        for j in range(len(row)):\\n            if row[j] != 0:\\n                out.append([r[j] for r in table])\\n    return out', slip: 'does not stop at the first, so everybody gets a job' },
          { code: 'def buy(table, clean):\\n    out = []\\n    for row in clean:\\n        if 1 in row:\\n            j = row.index(1)\\n            out.append([r[j] for r in table])\\n    return out', slip: 'looks for a 1, and a row may begin with 2 or -1' },
          { code: 'def buy(table, clean):\\n    out = []\\n    for i in range(len(clean)):\\n        if any(clean[i]):\\n            out.append(table[i])\\n    return out', slip: 'takes rows, and a pole is a column' },
        ],
        list: true,
      },
      ask: 'So which ones do the work? I will buy those new.',
      job: 'Columns are poles. In each row of `clean`, the first number that is not 0 marks a pole at work. Skip rows of zeros. Write `buy(table, clean)`. It returns those columns of `table`, each as a list.',
      given: { table: 'the real poles, as they stand', clean: 'the same table, cleaned' },
      opener: {
        kind: 'toy',
        code: 'row = [0, {{2|0..3}}, {{1|0..3}}, {{0|0..3}}]\\nfor j in range(4):\\n    if row[j] != 0:\\n        print(j)\\n        break',
        goal: '3',
        ask: 'Make it say 3.',
      },
      tell: ['I go along the row until something is not 0.', 'I stop at the first one. What comes after it I never see.'],
      scrap: {
        code: 'seats = [["Al", "Bo", "Cy"], ["Di", "Ed", "Flo"]]\\nfor j in [0, 2]:\\n    column = [row[j] for row in seats]\\n    print(column)',
        notes: [
          'The clean one tells you which. Then go back to the real one. I once ordered a pole of zeros.',
          'One loop for the rows, one inside for the places. At the first that is not 0, take the column and `break`.',
          'out = []\\nfor row in clean:\\n    for j in range(len(row)):\\n        if ___:\\n            out.append([r[___] for r in ___])\\n            break\\nreturn out',
        ],
      },
      deep: 'In a cleaned table each row begins further right than the one above. The pole where a row begins must hold that row alone. But cleaning mixes rows, so the numbers in a clean column were never a real pole. The clean table says which places matter. The real table says what stands there.',
      done: 'Knock knock. Oh. That is oak.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def stand_in(kept, clean, j):\\n    pass',
        checks: [
          { call: 'stand_in([[2, 1], [1, 3]], [[1, 2, 0, 3], [0, 0, 1, -1]], 3)', want: [5, 0] },
          { call: 'stand_in([[2, 1], [1, 3]], [[1, 2, 0, 3], [0, 0, 1, -1]], 1)', want: [4, 2] },
          { call: 'stand_in([[1, 0], [2, 1]], [[1, 0, 3], [0, 1, 1]], 2)', want: [5, 1] },
          { call: 'stand_in([[1, 0, 2], [0, 1, 1]], [[1, 0, 2], [0, 1, 2]], 2)', want: [2, 2, 6] },
          { call: 'stand_in([[2, 4]], [[1, 1.5]], 1)', want: [3, 6] },
          { call: 'stand_in([[1, 0, 0], [0, 2, 0], [1, 1, 1]], [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]], 3)', want: [4, 7, 3] },
        ],
        answers: [
          'def stand_in(kept, clean, j):\\n    pole = [0] * len(kept[0])\\n    for row, old in zip(clean, kept):\\n        pole = [p + row[j] * n for p, n in zip(pole, old)]\\n    return pole',
          'def stand_in(kept, clean, j):\\n    out = []\\n    for place in range(len(kept[0])):\\n        total = 0\\n        for i in range(len(kept)):\\n            total += clean[i][j] * kept[i][place]\\n        out.append(total)\\n    return out',
        ],
        wrong: [
          { code: 'def stand_in(kept, clean, j):\\n    pole = [0] * len(kept[0])\\n    for old in kept:\\n        pole = [p + n for p, n in zip(pole, old)]\\n    return pole', slip: 'takes one of each and never reads the clean table' },
          { code: 'def stand_in(kept, clean, j):\\n    return [row[j] for row in clean]', slip: 'gives back how much of each, but not the pole' },
          { code: 'def stand_in(kept, clean, j):\\n    pole = []\\n    for row, old in zip(clean, kept):\\n        pole = [row[j] * n for n in old]\\n    return pole', slip: 'starts over at every pole, so only the last one counts' },
          { code: 'def stand_in(kept, clean, j):\\n    a, b = clean[0][j], clean[1][j]\\n    return [a * kept[0][0] + b * kept[1][0], a * kept[0][1] + b * kept[1][1]]', slip: 'trusts that he always kept two poles, two numbers long' },
        ],
        list: true,
      },
      ask: 'The landlady wants a pole back. I sold it. Make me one.',
      job: 'Each row of `clean` goes with one pole in `kept`, in order. Column `j` says how much of it to take. Write `stand_in(kept, clean, j)`. It returns all those parts added up, as one pole.',
      given: { kept: 'the poles he bought, each a list', clean: 'the cleaned table, no zero rows', j: 'the pole she wants, counted from 0' },
      opener: { kind: 'set', ask: 'Which pole comes out on night 3?' },
      tell: ['Look down one column of `clean`. One number for each pole he kept.', 'Three of the first, one of the second, added place by place.'],
      scrap: {
        code: 'bag = [5, 0]\\nbox = [1, 4]\\nbag = [b + 2 * n for b, n in zip(bag, box)]\\nprint(bag)',
        notes: [
          'Nothing is lost when a spare pole goes. The clean table still knows how to make it.',
          'Start with a pole of zeros, as long as a kept one. Pour in the first, then the next.',
          'pole = [0] * len(kept[0])\\nfor row, old in zip(clean, kept):\\n    pole = [p + ___ * n for p, n in zip(pole, ___)]\\nreturn ___',
        ],
      },
      deep: 'A spare pole was spare because the others can make it. The clean table wrote down how. If its column holds 3 and -1, then three of the first kept pole, less one of the second, is that pole again. So a few real poles and one small table are the whole scaffold.',
      done: 'Same length, same ring. Nobody tells the landlady.',
    },
  ],
"""+s[b:]
s=s.replace("        { call: 'keep([])', want: [] },\n","        { call: 'keep([[0, 0], [2, 1], [6, 3], [2, 3], [1, 1]])', want: [[2, 1], [2, 3]] },\n")
s=s.replace("'Go through `poles` in order. Keep a pole only if the ones kept so far, stretched either way and added, cannot make it. `[0, 0]` is never kept. Write `keep(poles)`. It returns the list you kept.'","'Take `poles` in order. If the ones kept so far, stretched either way and added, can make this one, leave it out. If not, keep it. Never keep `[0, 0]`. Write `keep(poles)`. Return those kept.'")
s=s.replace("'Two. All this time, two. I need to sit down.'","'Two. It was never going to be more than two.'")
a=s.index("    {\n      who: 'A sound man'"); b=s.index("    {\n      who: 'A puzzle maker'")
s=s[:a]+"""    {
      who: 'A cloth seller',
      task: {
        mode: 'function',
        starter: 'def washed(prices):\\n    pass',
        checks: [
          { call: 'washed([[2, 4, 6], [3, 6, 0]])', want: 9 },
          { call: 'washed([[2, 4, 6], [0, 6, 9]])', want: 3 },
          { call: 'washed([[0, 3], [10, 5]])', want: 6 },
          { call: 'washed([[4, 6], [2, 0], [6, 9]])', want: 3 },
          { call: 'washed([[1, 2, 4], [3, 6, 12], [5, 0, 20]])', want: 10 },
        ],
        answers: [
          'def washed(prices):\\n    for i, row in enumerate(prices):\\n        if 0 in row:\\n            j = row.index(0)\\n            r = 0 if i != 0 else 1\\n            c = 0 if j != 0 else 1\\n            return prices[i][c] * prices[r][j] / prices[r][c]',
          'def washed(prices):\\n    for i in range(len(prices)):\\n        for j in range(len(prices[0])):\\n            if prices[i][j] == 0:\\n                other = prices[i - 1]\\n                times = prices[i][j - 1] / other[j - 1]\\n                return other[j] * times',
        ],
        wrong: [
          { code: 'def washed(prices):\\n    for i, row in enumerate(prices):\\n        if 0 in row:\\n            j = row.index(0)\\n            other = prices[i - 1]\\n            return other[j] + row[j - 1] - other[j - 1]', slip: 'adds the same to every price, and rows here multiply' },
          { code: 'def washed(prices):\\n    for row in prices:\\n        if 0 in row:\\n            j = row.index(0)\\n            return prices[0][j] * row[0] / prices[0][0]', slip: 'trusts the first price, and that may be the lost one' },
          { code: 'def washed(prices):\\n    for i, row in enumerate(prices):\\n        if 0 in row:\\n            j = row.index(0)\\n            return prices[i - 1][j]', slip: 'copies the price from the row above' },
        ],
      },
      ask: 'It rained on my price list. One price is gone.',
      job: 'In `prices`, every row was the top row times some number. Then one price washed out and now reads 0. No other price is 0. Write `washed(prices)`. It returns the price that is missing.',
      given: { prices: 'at least two rows and two columns' },
      done: 'Nine. I was about to say eight and be poor.',
    },
"""+s[b:]
s=s.replace("'A clue is apples, pears, coins. Write `nothing_new(a, b, c)`. It returns `True` when so many times `a` plus so many times `b` gives `c`, otherwise `False`. So many is a whole number from -5 to 5.'","'A clue is apples, pears, coins. Take `a` a number of times and `b` a number of times, from -5 to 5, and add. Write `nothing_new(a, b, c)`. It returns `True` if that can make `c`, otherwise `False`.'")
s=s.replace("c: 'the clue she is unsure about'","c: 'the clue that may be old news'")
s=s.replace("def choices(","def groups(").replace("call: 'choices(","call: 'groups(").replace("`choices(","`groups(")
s=s.replace("bunches","groups_").replace("bunch","group")
s=s.replace("forgets that each group is still one choice","forgets that each group is still one choice")
s=s.replace("'Five wheels, but turn one and some of the others follow.'","'Five wheels, some tied together. How many can I really choose?'")
s=s.replace("'Wheels are numbered from 0. A tie `[i, j]` makes two wheels turn together, with everything tied to them. Write `groups(wheels, ties)`. It returns how many groups_ there are. A wheel alone is a group too.'","'Wheels are numbered from 0. A tie `[i, j]` makes two wheels turn together, with everything tied to them. Write `groups(wheels, ties)`. It returns how many groups there are. A wheel alone is a group too.'")
open(D+F,'w').write(s)
