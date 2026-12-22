from lib import F
f=F('66-queues')
fl="    {\n      task: {\n        mode: 'function',\n"
f.cut(fl+"        starter: 'from collections import deque\\n\\ndef sent_away", "  returns: [\n", r"""    {
      task: {
        mode: 'function',
        starter: 'from collections import deque\n\ndef minutes(arrivals):\n    waiting = deque()\n    pass',
        checks: [
          { call: 'minutes([["Ana", "Ben"], ["Cleo"], []])', want: ['Ana', 'Ben', 'Cleo'] },
          { call: 'minutes([["Ana"], [], ["Ben", "Dov"]])', want: ['Ana', null, 'Ben'] },
          { call: 'minutes([[], ["Mia", "Ana"], [], []])', want: [null, 'Mia', 'Ana', null] },
          { call: 'minutes([["Eli", "Dov", "Ana"]])', want: ['Eli'] },
          { call: 'minutes([["Ana", "Ben", "Cleo"], ["Dov"], [], ["Eli"]])', want: ['Ana', 'Ben', 'Cleo', 'Dov'] },
          { call: 'minutes([])', want: [] },
        ],
        answers: [
          'from collections import deque\n\ndef minutes(arrivals):\n    waiting = deque()\n    served = []\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n        if waiting:\n            served.append(waiting.popleft())\n        else:\n            served.append(None)\n    return served',
          'def minutes(arrivals):\n    waiting = []\n    served = []\n    for group in arrivals:\n        waiting = waiting + group\n        if len(waiting) == 0:\n            served.append(None)\n        else:\n            served.append(waiting.pop(0))\n    return served',
        ],
        wrong: [
          { code: 'from collections import deque\n\ndef minutes(arrivals):\n    waiting = deque()\n    served = []\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n        if waiting:\n            served.append(waiting.popleft())\n    return served', slip: 'says nothing about an empty minute, so the list comes out too short' },
          { code: 'from collections import deque\n\ndef minutes(arrivals):\n    waiting = deque()\n    served = []\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n        served.append(waiting.popleft())\n    return served', slip: 'calls somebody forward when nobody is there' },
          { code: 'from collections import deque\n\ndef minutes(arrivals):\n    waiting = deque()\n    served = []\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n            served.append(waiting.popleft())\n    return served', slip: 'serves everybody the moment they come in' },
          { code: 'from collections import deque\n\ndef minutes(arrivals):\n    served = []\n    for group in arrivals:\n        if group:\n            served.append(group[0])\n        else:\n            served.append(None)\n    return served', slip: 'serves the first of each minute and forgets who is still waiting' },
        ],
      },
      ask: 'One jug a minute. The pump will not be hurried.',
      job: 'Write `minutes(arrivals)`. Every minute, the new people join the back of the line. Then the front person gets water. Return one name for each minute, or `None` for a minute with nobody there.',
      given: { arrivals: 'who comes, one list for each minute' },
      opener: {
        kind: 'toy',
        code: 'from collections import deque\nline = deque()\nfor minute in range({{3|1..6}}):\n    for person in range({{1|1..3}}):\n        line.append(minute)\n    line.popleft()\nprint(list(line))',
        goal: '[2, 2, 3, 3]',
        ask: 'Leave these four waiting: 2, 2, 3, 3.',
      },
      tell: ['Everybody wears the minute they came. One leaves every minute.', '`list(line)` makes a plain list of the line, front first.'],
      scrap: {
        code: 'from collections import deque\nshelf = deque(["fig"])\nfor box in [["nut", "pear"], []]:\n    print("a box with", len(box), "in it")\n    for thing in box:\n        shelf.append(thing)\nprint(list(shelf))',
        notes: [
          'A minute has two halves. First they come in. Then somebody drinks.',
          'An empty minute is still a minute. I left those out once, and by my book the night was over at ten.',
          'for group in arrivals:\n    for name in ___:\n        waiting.append(___)\n    if ___:\n        ___\n    else:\n        ___',
        ],
      },
      deep: 'The pump goes by the clock, not by the crowd. So the outer loop goes round once for every minute, however many people come. The inner loop lets in everybody from that minute. Whoever is not served stays in the line and is still there next time round. You do not have to remember them. The line does that.',
      done: 'There was one minute with nobody. I said next anyway.',
    },
    {
      task: {
        mode: 'function',
        starter: 'from collections import deque\n\ndef filled(line):\n    waiting = deque(line)\n    pass',
        checks: [
          { call: 'filled([["Dov", 6], ["Mia", 1], ["Ana", 2]])', want: ['Dov', 'Mia', 'Ana', 'Dov', 'Ana', 'Dov', 'Dov', 'Dov', 'Dov'] },
          { call: 'filled([["Ana", 2], ["Ben", 2], ["Cleo", 1]])', want: ['Ana', 'Ben', 'Cleo', 'Ana', 'Ben'] },
          { call: 'filled([["Eli", 3]])', want: ['Eli', 'Eli', 'Eli'] },
          { call: 'filled([["Ana", 3], ["Ben", 1], ["Cleo", 2], ["Dov", 1]])', want: ['Ana', 'Ben', 'Cleo', 'Dov', 'Ana', 'Cleo', 'Ana'] },
          { call: 'filled([["Mia", 1], ["Dov", 1]])', want: ['Mia', 'Dov'] },
          { call: 'filled([])', want: [] },
        ],
        answers: [
          'from collections import deque\n\ndef filled(line):\n    waiting = deque(line)\n    turns = []\n    while waiting:\n        name, jugs = waiting.popleft()\n        turns.append(name)\n        if jugs > 1:\n            waiting.append([name, jugs - 1])\n    return turns',
          'def filled(line):\n    turns = []\n    while line:\n        name, jugs = line.pop(0)\n        turns.append(name)\n        jugs -= 1\n        if jugs > 0:\n            line.append([name, jugs])\n    return turns',
        ],
        wrong: [
          { code: 'from collections import deque\n\ndef filled(line):\n    waiting = deque(line)\n    turns = []\n    while waiting:\n        name, jugs = waiting.popleft()\n        turns.append(name)\n        if jugs > 1:\n            waiting.appendleft([name, jugs - 1])\n    return turns', slip: 'puts them back in front, so the man with six jugs never moves' },
          { code: 'from collections import deque\n\ndef filled(line):\n    waiting = deque(line)\n    turns = []\n    while waiting:\n        name, jugs = waiting.popleft()\n        turns.append(name)\n        if jugs > 0:\n            waiting.append([name, jugs - 1])\n    return turns', slip: 'sends them to the back once more, with no jug left to fill' },
          { code: 'from collections import deque\n\ndef filled(line):\n    waiting = deque(line)\n    turns = []\n    while waiting:\n        name, jugs = waiting.popleft()\n        turns.append(name)\n    return turns', slip: 'sends everybody home after one jug' },
        ],
      },
      ask: 'One man, six jugs. Behind him, a girl with a cup.',
      job: 'Write `filled(line)`. Each turn, the front person fills one jug. Anybody with more to fill goes to the back. The others go home. Return who filled a jug at each turn, in order.',
      given: { line: 'a name and jugs, one or more' },
      opener: {
        kind: 'leap',
        code: 'from collections import deque\nswing = deque([["Raj", 3], ["Tess", 1]])\nname, turns = swing.popleft()\nswing.append([name, turns - 1])\nname, turns = swing.popleft()\nprint(name)\nprint(list(swing))',
        planks: ["Raj\n[['Tess', 1]]", "Tess\n[['Raj', 2]]", "Tess\n[['Raj', 3]]"],
        right: 1,
        why: 'Raj went to the back, with one turn less than before.',
      },
      tell: ['Two children, one swing. Raj wants three turns.', 'I put him back with one less. Less, or it never ends.'],
      scrap: {
        code: 'from collections import deque\ncats = deque([["Sox", 3], ["Pip", 1]])\nwhile cats:\n    name, bites = cats.popleft()\n    print(name, "eats", bites, "in one go")',
        notes: [
          'Take the front one. Fill one jug. Then decide, back of the line or home.',
          'They go back with one less to fill. I forgot the one less, and never got to bed.',
          'while ___:\n    name, jugs = ___\n    turns.append(___)\n    if jugs > ___:\n        waiting.append([___, ___])\nreturn ___',
        ],
      },
      deep: 'Nobody gets everything at once. Everybody gets a little, again and again, until they are done. That way a small job never has to wait for a huge one to finish. It is also how one machine can seem to do a hundred things together. It takes the front one, gives it a moment, and sends it to the back.',
      done: 'She had drunk it before she reached the door.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'from collections import deque\n\ndef still_here(arrivals):\n    pass',
      checks: [
        { call: 'still_here([["Ana", "Ben", "Cleo"], ["Dov"], [], []])', want: ['Ben', 'Cleo', 'Dov'] },
        { call: 'still_here([["Ana"], ["Ben", "Cleo"], []])', want: ['Cleo', 'Ben'] },
        { call: 'still_here([["Dov"], [], [], []])', want: [] },
        { call: 'still_here([["Ana", "Ben", "Cleo"]])', want: ['Ben', 'Cleo', 'Ana'] },
        { call: 'still_here([[], ["Eli"], [], ["Mia"], ["Ben"]])', want: ['Ben', 'Mia'] },
        { call: 'still_here([])', want: [] },
      ],
      answers: [
        'from collections import deque\n\ndef still_here(arrivals):\n    waiting = deque()\n    once = set()\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n        if waiting:\n            name = waiting.popleft()\n            if name not in once:\n                once.add(name)\n                waiting.append(name)\n    return list(waiting)',
        'from collections import deque\n\ndef still_here(arrivals):\n    waiting = deque()\n    for group in arrivals:\n        for name in group:\n            waiting.append([name, 2])\n        if waiting:\n            name, jugs = waiting.popleft()\n            if jugs > 1:\n                waiting.append([name, jugs - 1])\n    return [name for name, jugs in waiting]',
      ],
      wrong: [
        { code: 'from collections import deque\n\ndef still_here(arrivals):\n    waiting = deque()\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n        if waiting:\n            waiting.popleft()\n    return list(waiting)', slip: 'sends them home after one jug' },
        { code: 'from collections import deque\n\ndef still_here(arrivals):\n    waiting = deque()\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n        if waiting:\n            waiting.append(waiting.popleft())\n    return list(waiting)', slip: 'sends them to the back for ever, however many jugs they have' },
        { code: 'from collections import deque\n\ndef still_here(arrivals):\n    waiting = deque()\n    once = set()\n    for group in arrivals:\n        for name in group:\n            waiting.append(name)\n        name = waiting.popleft()\n        if name not in once:\n            once.add(name)\n            waiting.append(name)\n    return list(waiting)', slip: 'calls somebody forward when nobody is there' },
      ],
    },
    ask: 'Two jugs each, one at a time. Who is still here?',
    job: 'Write `still_here(arrivals)`. Every minute, new people join the back, then the front person fills one jug. After the first jug they go to the back. After the second they leave. Return the line, front first.',
    given: { arrivals: 'who comes each minute, every name once' },
    done: 'Ben, Cleo, Dov. And after them, I suppose. Well. Me.',
  },
""")
f.r("Return one list for every `BUS`, with the names it took. It leaves even with nobody.","Return one list for every `BUS`, with the names it took. A bus leaves even if nobody gets on.")
i=f.t.index("    {\n      who: 'A cheese seller'")
f.t=f.t[:i]+r"""    {
      who: 'A bridge keeper',
      task: {
        mode: 'function',
        starter: 'def cross(left, right):\n    pass',
        checks: [
          { call: 'cross(["cart", "tram"], ["goat"])', want: ['cart', 'goat', 'tram'] },
          { call: 'cross(["cart"], ["goat", "bike", "drum"])', want: ['cart', 'goat', 'bike', 'drum'] },
          { call: 'cross(["cart", "bike", "cart"], ["tram", "goat", "goat"])', want: ['cart', 'tram', 'bike', 'goat', 'cart', 'goat'] },
          { call: 'cross([], ["goat", "goat"])', want: ['goat', 'goat'] },
          { call: 'cross(["cart", "tram", "bike"], [])', want: ['cart', 'tram', 'bike'] },
          { call: 'cross([], [])', want: [] },
        ],
        answers: [
          'from collections import deque\n\ndef cross(left, right):\n    a = deque(left)\n    b = deque(right)\n    over = []\n    while a or b:\n        if a:\n            over.append(a.popleft())\n        if b:\n            over.append(b.popleft())\n    return over',
          'def cross(left, right):\n    over = []\n    while left and right:\n        over.append(left.pop(0))\n        over.append(right.pop(0))\n    return over + left + right',
        ],
        wrong: [
          { code: 'def cross(left, right):\n    over = []\n    while left and right:\n        over.append(left.pop(0))\n        over.append(right.pop(0))\n    return over', slip: 'goes home as soon as one side is empty' },
          { code: 'def cross(left, right):\n    over = []\n    while left or right:\n        over.append(left.pop(0))\n        over.append(right.pop(0))\n    return over', slip: 'waves somebody over from a side where nobody is left' },
          { code: 'def cross(left, right):\n    return left + right', slip: 'lets one whole side over before the other gets a turn' },
        ],
      },
      ask: 'One narrow bridge. Both sides are honking. One is a goat.',
      job: 'Write `cross(left, right)`. The front of `left` goes over first, then the front of `right`, and so on in turns. When one side is empty, the other keeps going. Return everybody in the order they cross.',
      given: { left: 'waiting on the left, front first', right: 'waiting on the right, front first' },
      done: 'The goat went second and has written to the mayor.',
    },
    {
      who: 'A grandmother',
      task: {
        mode: 'function',
        starter: 'def news(first, calls):\n    pass',
        checks: [
          { call: 'news("Ana", {"Ana": ["Ben", "Cleo"], "Ben": ["Dov"]})', want: ['Ana', 'Ben', 'Cleo', 'Dov'] },
          { call: 'news("Ana", {"Ana": ["Ben", "Cleo"], "Ben": ["Cleo", "Ana"], "Cleo": ["Dov"]})', want: ['Ana', 'Ben', 'Cleo', 'Dov'] },
          { call: 'news("Ana", {"Ana": ["Cleo", "Ben"], "Ben": ["Eli"], "Cleo": ["Dov"]})', want: ['Ana', 'Cleo', 'Ben', 'Dov', 'Eli'] },
          { call: 'news("Ana", {"Ana": ["Ben", "Cleo"], "Ben": ["Dov"], "Cleo": ["Dov"], "Dov": ["Ana"]})', want: ['Ana', 'Ben', 'Cleo', 'Dov'] },
          { call: 'news("Mia", {"Ana": ["Ben"]})', want: ['Mia'] },
          { call: 'news("Ana", {})', want: ['Ana'] },
        ],
        answers: [
          'from collections import deque\n\ndef news(first, calls):\n    line = deque([first])\n    heard = [first]\n    while line:\n        caller = line.popleft()\n        for name in calls.get(caller, []):\n            if name not in heard:\n                heard.append(name)\n                line.append(name)\n    return heard',
          'def news(first, calls):\n    heard = [first]\n    turn = 0\n    while turn < len(heard):\n        caller = heard[turn]\n        if caller in calls:\n            for name in calls[caller]:\n                if name not in heard:\n                    heard.append(name)\n        turn += 1\n    return heard',
        ],
        wrong: [
          { code: 'from collections import deque\n\ndef news(first, calls):\n    line = deque([first])\n    heard = []\n    while line:\n        caller = line.popleft()\n        heard.append(caller)\n        for name in calls.get(caller, []):\n            if name not in heard:\n                line.append(name)\n    return heard', slip: 'forgets who has heard it but has not called yet, so somebody is there twice' },
          { code: 'from collections import deque\n\ndef news(first, calls):\n    line = deque([first])\n    heard = [first]\n    while line:\n        caller = line.pop()\n        for name in calls.get(caller, []):\n            if name not in heard:\n                heard.append(name)\n                line.append(name)\n    return heard', slip: 'lets whoever heard it last call first' },
          { code: 'from collections import deque\n\ndef news(first, calls):\n    line = deque([first])\n    heard = [first]\n    while line:\n        caller = line.popleft()\n        for name in calls[caller]:\n            if name not in heard:\n                heard.append(name)\n                line.append(name)\n    return heard', slip: 'looks for a list that somebody does not have' },
        ],
      },
      ask: 'I tell two, they each tell two. Who hears it last?',
      job: 'Write `news(first, calls)`. People make their calls in the order they heard, each going down their own list, if they have one. Hearing it again changes nothing. Return everybody who hears it, in order.',
      given: { first: 'who knows it first', calls: 'for each caller, a list of names' },
      done: 'And she says she knew already. She always knew already.',
    },
  ],
}
"""
f.w()
