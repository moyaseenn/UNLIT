import re
D='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
def patch(name, reps):
    s=open(D+name).read()
    for a,b in reps:
        assert s.count(a)==1,(name,s.count(a),a[:90])
        s=s.replace(a,b)
    open(D+name,'w').write(s)
def block(name, start, end, new):
    """replace from start (inclusive) up to end (exclusive)"""
    s=open(D+name).read()
    assert s.count(start)==1,(name,start,s.count(start))
    i=s.index(start); j=s.index(end,i)
    open(D+name,'w').write(s[:i]+new+s[j:])

patch('math-rows.ts',[
 ("'A row is a whole scale, written flat. Two teas, one bun, twelve coins.'","'One row, one scale. Two teas and a bun against twelve coins.'"),
 ("{ call: 'one_red([2, 4, 6])', want: [1, 2, 3] }","{ call: 'one_red([2, 4, 16])', want: [1, 2, 8] }"),
 ("If two reds and four blues weigh 6 kilos, then half of all that is one red and two blues, and it weighs 3.","If two reds and four blues weigh 16 kilos, then half of all that is one red and two blues, and it weighs 8."),
 ("""          { call: 'no_red([1, 2, 5], [3, 7, 16])', want: [0, 1, 1] },
          { call: 'no_red([1, 2, 5], [2, 7, 16])', want: [0, 3, 6] },
          { call: 'no_red([1, 2, 5], [0, 4, 12])', want: [0, 4, 12] },
          { call: 'no_red([1, 0, 4], [2, 3, 14])', want: [0, 3, 6] },
""","""          { call: 'no_red([1, 2, 8], [3, 8, 30])', want: [0, 2, 6] },
          { call: 'no_red([1, 2, 8], [2, 8, 30])', want: [0, 4, 14] },
          { call: 'no_red([1, 2, 8], [1.5, 4, 15])', want: [0, 1, 3] },
          { call: 'no_red([1, 2, 8], [0, 4, 12])', want: [0, 4, 12] },
          { call: 'no_red([1, 0, 4], [2, 3, 14])', want: [0, 3, 6] },
"""),
 ("""          'def no_red(top, low):\\n    while low[0] > 0:\\n        low = [b - a for a, b in zip(top, low)]\\n    return low',
""","""          'def no_red(top, low):\\n    k = low[0]\\n    return [low[0] - k * top[0], low[1] - k * top[1], low[2] - k * top[2]]',
"""),
 ("""          { code: 'def no_red(top, low):\\n    k = low[0]\\n    return [0,""","""          { code: 'def no_red(top, low):\\n    while low[0] > 0:\\n        low = [b - a for a, b in zip(top, low)]\\n    return low', slip: 'takes off whole scales only, and half a red needs half a scale' },
          { code: 'def no_red(top, low):\\n    k = low[0]\\n    return [0,"""),
 ("'`top` has one red tin. Write `no_red(top, low)`. Take everything in `top` off `low`, tins and kilos, as many times as it takes to be rid of the reds. Return what `low` has become.'","'`top` has one red tin. Write `no_red(top, low)`. Take everything in `top` off `low`, tins and kilos, as often as it takes to leave no reds. Half a time counts. Return what `low` has become.'"),
 ("low: 'a level scale, any number of reds'","low: 'a level scale with reds in the way'"),
 ("From the low one, take the top one so many times.'","From the low one, take the top one that many times.'"),
 ("'If you take 5 kilos off one side and one red and two blues off the other, and those weigh the same,","'If you take 8 kilos off one side and one red and two blues off the other, and those weigh the same,"),
 ("'That is one kilo of blue. My hands said two.'","'Six kilos, and nothing but blue. My hands said four.'"),
 ("{ call: 'blue_tin([2, 1, 9], [4, 5, 27])', want: 3 }","{ call: 'blue_tin([2, 1, 7], [4, 5, 23])', want: 3 }"),
 ("{ call: 'blue_tin([2, 1, 9], [4, 5, 33])', want: 5 }","{ call: 'blue_tin([2, 1, 7], [4, 5, 29])', want: 5 }"),
 ("'Both scales are crowded. What does one blue tin weigh? One.'","'Both scales are crowded now. What does a single blue tin weigh?'"),
 ("It returns the number they first thought of.'","It returns the number they started with. It may be a half.'"),
 ("def prices(bill, other):\\n    pass","def prices(stay, other):\\n    pass"),
 ("Write `prices(bill, other)`. It returns `[night, fee]`, the price of each. The two stays are never equally long.'","Write `prices(stay, other)`. It returns `[night, fee]`, the price of each. The two stays are never equally long.'"),
 ("given: { bill: 'nights, then coins', other: 'another stay, same hotel' }","given: { stay: 'nights, then coins paid', other: 'a second stay, nights, then coins' }"),
])
s=open(D+'math-rows.ts').read()
s=s.replace("def prices(bill, other)","def prices(stay, other)").replace("bill[","stay[")
open(D+'math-rows.ts','w').write(s)
block('math-rows.ts',"    {\n      who: 'A tea room inspector'","    {\n      who: 'A boy doing magic'","""    {
      who: 'A cook halving things',
      task: {
        mode: 'function',
        starter: 'def whole(recipe):\\n    pass',
        checks: [
          { call: 'whole([0.5, 2, 1])', want: [1, 4, 2] },
          { call: 'whole([0.5, 2, 0.25])', want: [2, 8, 1] },
          { call: 'whole([0.75, 1.5])', want: [3, 6] },
          { call: 'whole([2, 4, 6])', want: [2, 4, 6] },
          { call: 'whole([1, 0.125])', want: [8, 1] },
        ],
        answers: [
          'def whole(recipe):\\n    times = 1\\n    while True:\\n        out = [n * times for n in recipe]\\n        if out == [int(n) for n in out]:\\n            return out\\n        times += 1',
          'def whole(recipe):\\n    for times in range(1, 1000):\\n        broken = 0\\n        for n in recipe:\\n            if n * times % 1 != 0:\\n                broken += 1\\n        if broken == 0:\\n            return [n * times for n in recipe]',
        ],
        wrong: [
          { code: 'def whole(recipe):\\n    return [n * 2 for n in recipe]', slip: 'doubles once, and a quarter is only half as broken' },
          { code: 'def whole(recipe):\\n    small = min(recipe)\\n    return [n / small for n in recipe]', slip: 'makes the smallest amount 1, even when it was whole' },
          { code: 'def whole(recipe):\\n    return [round(n) for n in recipe]', slip: 'rounds, and that is a different cake' },
          { code: 'def whole(recipe):\\n    out = []\\n    for n in recipe:\\n        while n % 1 != 0:\\n            n = n * 2\\n        out.append(n)\\n    return out', slip: 'mends each amount alone, so they no longer belong together' },
        ],
        list: true,
      },
      ask: 'Half an egg, it says. You try buying half an egg.',
      job: 'Every amount in `recipe` must come out whole. Multiply all of them by the same whole number, as small as possible. Write `whole(recipe)`. It returns the new amounts. If they are whole already, nothing changes.',
      given: { recipe: 'how much of each thing' },
      done: 'One egg, and cake for sixteen. We are three.',
    },
""")

patch('math-systems.ts',[
 ("'He is there. Or there. My brother. In a balloon.'","'My brother is up there in a balloon. There. Or there.'"),
 ("'One beam lies flat, so I have his height. Half of him.'","'The flat beam tells me how high. Now how far across?'"),
 ("'A beam `[a, b, c]` shines on every place where `a * across + b * up == c`. `low` always starts with 0. Write `meet(top, low)`. It returns `[across, up]`, the one place on both beams.'","'A beam is a row `[a, b, c]`, like a bill for tea and buns. It lights every place where `a * across + b * up == c`. `low` starts with 0. Write `meet(top, low)`. It returns `[across, up]`, the one place on both.'"),
 ("'for end in [0, 5]:\\n    fits = 0\\n    for x in range(10):\\n        if 0 * x == end:\\n            fits += 1\\n    print(fits)'","'for left in [[0, 0, 0], [0, 0, 5]]:\\n    fits = 0\\n    for up in range(10):\\n        if left[1] * up == left[2]:\\n            fits += 1\\n    print(fits)'"),
 ("planks: ['1\\n0', '10\\n0', '0\\n0'],","planks: ['1\\n1', '10\\n0', '1\\n0'],"),
 ("'Nothing times any number is 0. Every x fits, or none does.'","'0 times any height is 0. So every height fits, or none does.'"),
 ("['I try ten numbers for `x` and count the ones that fit.', '0 = 0 is always true. 0 = 5 never is.']","['One beam taken off another until no across is left. Two such rows.', '0 = 0 is always true. 0 = 5 never is.']"),
 ("'Both on one beam tonight. He could be anywhere along it.'","'Both on one beam tonight. Every place on it could be him.'"),
 ("'On this beam `a * across + b * up == c`, and `a` is never 0. Write `along(beam, heights)`. For each height in the list, work out how far across the beam is there. Return those in a list.'","'`a` is never 0. Write `along(beam, heights)`. At each height, work out how far across the beam is. Return those places, each `[across, up]`. Leave out any with across below 0 or above 9.'"),
 ("given: { beam: '`[a, b, c]`', heights: 'how far up she looks' }","given: { beam: '`[a, b, c]`, where `a * across + b * up == c`', heights: 'a list of heights to look at' }"),
 ("'coins = 20\\nfor buns in [0, 1, 2]:\\n    teas = (coins - 4 * buns) / 2\\n    print(teas, buns)'","'coins = 10\\nfor buns in [0, 1, 2, 3]:\\n    teas = (coins - 4 * buns) / 2\\n    if teas >= 0:\\n        print([teas, buns])'"),
 ("'Height known, only across is missing. Take the up part off `c`, then share what is left.'","'Height known, only across is missing. Take the up part off `c`, then share. Off the map, off the list.'"),
 ("'a, b, c = beam\\nreturn [(c - ___ * up) / ___ for up in ___]'","'a, b, c = beam\\nout = []\\nfor up in heights:\\n    across = (c - ___ * up) / ___\\n    if ___:\\n        out.append([___, up])\\nreturn out'"),
 ("'All my boats are out, and every seat was taken. Which boats?'","'All my boats are out, every seat taken. How many of each?'"),
 ("'Small boats hold 4 and big ones hold 6. Every seat is taken. Write `fleet(boats, people)`. It returns `[small, big]`, how many of each went out. If no whole boats fit, it returns `[]`.'","'Small boats hold 4, big ones 6. Every boat is full. Write `fleet(boats, people)`. It returns `[small, big]`, how many of each went out. If no whole numbers from 0 up fit, it returns `[]`.'"),
 ("'He is `ahead` metres in front, never behind. Write `catch(ahead, his, hers)`. It returns the minutes until she reaches him, `0` if she already has, and `-1` if she never will.'","'He is `ahead` metres in front of her, or level with her. Write `catch(ahead, his, hers)`. It returns the minutes until she reaches him, parts too. `0` if they are level, `-1` if she never will.'"),
 ("'Only twos and fives. How can I get rid of them?'","'Twos and fives, nothing else. What are all my ways to pay?'"),
])
s=open(D+'math-systems.ts').read()
a=s.index("        checks: [\n          { call: 'along("); b=s.index("        list: true,",a)
s=s[:a]+"""        checks: [
          { call: 'along([1, 2, 8], [0, 1, 3])', want: [[8, 0], [6, 1], [2, 3]] },
          { call: 'along([1, 2, 8], [1, 3, 5])', want: [[6, 1], [2, 3]] },
          { call: 'along([2, 2, 8], [0, 1, 4])', want: [[4, 0], [3, 1], [0, 4]] },
          { call: 'along([2, -1, 6], [0, 4, 12, 14])', want: [[3, 0], [5, 4], [9, 12]] },
          { call: 'along([3, 0, 9], [0, 5, 7])', want: [[3, 0], [3, 5], [3, 7]] },
          { call: 'along([1, 0, 12], [1, 2])', want: [] },
        ],
        answers: [
          'def along(beam, heights):\\n    a, b, c = beam\\n    out = []\\n    for up in heights:\\n        across = (c - b * up) / a\\n        if 0 <= across <= 9:\\n            out.append([across, up])\\n    return out',
          'def along(beam, heights):\\n    a, b, c = beam\\n    places = [[(c - b * up) / a, up] for up in heights]\\n    return [p for p in places if p[0] >= 0 and p[0] <= 9]',
        ],
        wrong: [
          { code: 'def along(beam, heights):\\n    a, b, c = beam\\n    return [[(c - b * up) / a, up] for up in heights]', slip: 'marks places that are not on her map' },
          { code: 'def along(beam, heights):\\n    a, b, c = beam\\n    out = []\\n    for up in heights:\\n        across = c - b * up\\n        if 0 <= across <= 9:\\n            out.append([across, up])\\n    return out', slip: 'forgets to share by `a`' },
          { code: 'def along(beam, heights):\\n    a, b, c = beam\\n    out = []\\n    for up in heights:\\n        across = (c + b * up) / a\\n        if 0 <= across <= 9:\\n            out.append([across, up])\\n    return out', slip: 'moves the up part over and keeps its sign' },
          { code: 'def along(beam, heights):\\n    a, b, c = beam\\n    out = []\\n    for up in heights:\\n        across = (c - b * up) / a\\n        if 0 < across < 9:\\n            out.append([across, up])\\n    return out', slip: 'cuts the two edges off the map' },
        ],
"""+s[b:]
open(D+'math-systems.ts','w').write(s)
block('math-systems.ts',"  beacon: {","  returns: [","""  beacon: {
    task: {
      mode: 'function',
      starter: 'def find(beams):\\n    pass',
      checks: [
        { call: 'find([[1, 2, 8], [2, 1, 7], [1, 1, 5]])', want: [2, 3] },
        { call: 'find([[1, 2, 8], [2, 1, 7], [1, 1, 6]])', want: [] },
        { call: 'find([[2, 1, 4], [4, -1, 5]])', want: [1.5, 1] },
        { call: 'find([[1, -1, 0], [1, 1, -4], [0, 1, -2], [3, 0, -6]])', want: [-2, -2] },
        { call: 'find([[1, 2, 8], [2, 1, 7], [0, 1, 3], [1, 0, 3]])', want: [] },
        { call: 'find([[2, 1, 6], [0, 1, 0], [1, 0, 4], [1, 5, 3]])', want: [] },
      ],
      answers: [
        'def find(beams):\\n    top, low = beams[0], beams[1]\\n    k = low[0] / top[0]\\n    b = low[1] - k * top[1]\\n    c = low[2] - k * top[2]\\n    up = c / b\\n    across = (top[2] - top[1] * up) / top[0]\\n    for beam in beams:\\n        if beam[0] * across + beam[1] * up != beam[2]:\\n            return []\\n    return [across, up]',
        'def find(beams):\\n    a, b, c = beams[0]\\n    d, e, f = beams[1]\\n    across = (c * e - b * f) / (a * e - b * d)\\n    up = (a * f - c * d) / (a * e - b * d)\\n    fits = [beam for beam in beams if beam[0] * across + beam[1] * up == beam[2]]\\n    if len(fits) == len(beams):\\n        return [across, up]\\n    return []',
      ],
      wrong: [
        { code: 'def find(beams):\\n    top, low = beams[0], beams[1]\\n    k = low[0] / top[0]\\n    up = (low[2] - k * top[2]) / (low[1] - k * top[1])\\n    return [(top[2] - top[1] * up) / top[0], up]', slip: 'never asks the third tower' },
        { code: 'def find(beams):\\n    top, low = beams[0], beams[1]\\n    k = low[0] / top[0]\\n    up = (low[2] - k * top[2]) / (low[1] - k * top[1])\\n    across = (top[2] - top[1] * up) / top[0]\\n    for beam in beams:\\n        if beam[0] * across + beam[1] * up == beam[2]:\\n            return [across, up]\\n    return []', slip: 'is happy as soon as one beam agrees' },
        { code: 'def find(beams):\\n    top, low = beams[0], beams[1]\\n    up = (low[2] - low[0] * top[2]) / (low[1] - low[0] * top[1])\\n    across = (top[2] - top[1] * up) / top[0]\\n    for beam in beams:\\n        if beam[0] * across + beam[1] * up != beam[2]:\\n            return []\\n    return [across, up]', slip: 'forgets that the first beam may start with more than 1' },
      ],
      list: true,
    },
    ask: 'Every tower has turned its light on him. Where do they meet?',
    job: 'Write `find(beams)`. The first two beams always cross at one place, and the first never starts with 0. Return that place, `[across, up]`, if every other beam goes through it too. Otherwise return `[]`.',
    given: { beams: '`[a, b, c]` each, `a * across + b * up == c`' },
    done: 'There he is. There. He is eating my sandwich.',
  },
""")
