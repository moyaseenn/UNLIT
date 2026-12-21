import type { Place } from '../../town'

export const place: Place = {
  id: '66-bfs',
  name: 'The Drum House',
  kind: 'drum house',
  features: ['a drum on every balcony, the lowest one as wide as the door', 'rings painted round the big window, one outside the other', 'a stool beside a listening pipe that goes down into the dark'],
  alive: 'rings of light run out over the wall, one after another, to a slow double beat',
  gift: 'music',
  owner: { name: 'Jabari', look: { build: 'tall', head: 'turban' }, habit: 'taps on everything, twice' },
  idea: 'Reach everybody, the nearest ones first',
  pays: { code: 'rings = ["red", "rose", "gold", "white"]\nglow = rings[min(steps // 10, 3)]', says: 'Ten steps to a ring. The further out you are, the paler you get.' },
  arrive: 'Tap tap. Who is it? No. That was me.',
  lit: 'Tap tap. That one was not me.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'from collections import deque\n\ndef spread(hears, start):\n    line = deque([start])\n    heard = {start}\n    order = []\n\n    return order',
        checks: [
          { call: 'spread([[2, 1], [3], [], [4], []], 0)', want: [0, 2, 1, 3, 4] },
          { call: 'spread([[2, 1], [3], [3, 0], [4], []], 2)', want: [2, 3, 0, 4, 1] },
          { call: 'spread([[1, 3], [2], [], [4], [0]], 3)', want: [3, 4, 0, 1, 2] },
          { call: 'spread([[1], [], [1]], 2)', want: [2, 1] },
          { call: 'spread([[3, 2, 1], [4], [4], [4], [0, 1]], 0)', want: [0, 3, 2, 1, 4] },
          { call: 'spread([[]], 0)', want: [0] },
        ],
        answers: [
          'from collections import deque\n\ndef spread(hears, start):\n    line = deque([start])\n    heard = {start}\n    order = []\n    while line:\n        house = line.popleft()\n        order.append(house)\n        for other in hears[house]:\n            if other not in heard:\n                heard.add(other)\n                line.append(other)\n    return order',
          'def spread(hears, start):\n    order = [start]\n    for house in order:\n        for other in hears[house]:\n            if other not in order:\n                order.append(other)\n    return order',
        ],
        wrong: [
          { code: 'from collections import deque\n\ndef spread(hears, start):\n    line = deque([start])\n    heard = {start}\n    order = []\n    while line:\n        house = line.pop()\n        order.append(house)\n        for other in hears[house]:\n            if other not in heard:\n                heard.add(other)\n                line.append(other)\n    return order', slip: 'lets the newest house drum first, so far ones go before near ones' },
          { code: 'from collections import deque\n\ndef spread(hears, start):\n    line = deque([start])\n    heard = {start}\n    order = []\n    while line:\n        house = line.popleft()\n        order.append(house)\n        heard.add(house)\n        for other in hears[house]:\n            if other not in heard:\n                line.append(other)\n    return order', slip: 'marks a house when it drums, so it can stand in the line twice' },
          { code: 'from collections import deque\n\ndef spread(hears, start):\n    line = deque([start])\n    order = []\n    while line:\n        house = line.popleft()\n        order.append(house)\n        for other in hears[house]:\n            line.append(other)\n    return order', slip: 'marks nobody, so two houses can drum at each other all night' },
        ],
      },
      ask: 'I tap twice. After that it is out of my hands.',
      job: 'When house `i` drums, the houses in `hears[i]` hear it. Every house drums once, in the order they heard. Finish `spread(hears, start)`. It returns that order, `start` first. Leave out houses that never hear.',
      given: { hears: 'who hears house `i`, quickest first', start: 'the house that drums first' },
      opener: {
        kind: 'carry',
        code: 'from collections import deque\ntells = [[1, 2], [3], [3], []]\nline = deque([0])\nwhile line:\n    who = line.popleft()\n    print(who)\n    for friend in tells[who]:\n        line.append(friend)',
        stops: [
          { line: 6, visit: 2, pick: 'value', wrong: ['2', '3'] },
          { line: 6, visit: 3, pick: 'value', wrong: ['3', '1'] },
          { line: 4, visit: 5, pick: 'out' },
        ],
      },
      tell: ['0 has news. Whoever hears it queues up to tell it on.', 'Near before far. And 3 spoke twice, because nobody marked who had heard.'],
      scrap: {
        code: 'from collections import deque\ntells = [[1, 2], [2], []]\nline = deque([0])\nheard = {0}\nwho = line.popleft()\nfor friend in tells[who]:\n    if friend not in heard:\n        heard.add(friend)\n        line.append(friend)\nprint(who, list(line))',
        notes: [
          'This is one turn, by hand. Yours goes on for as long as somebody is in the line.',
          'I used to mark a house when it drummed. Too late. It was in the line twice by then.',
          'while ___:\n    house = line.___()\n    order.append(___)\n    for other in hears[___]:\n        if other not in ___:\n            heard.add(___)\n            line.___(other)',
        ],
      },
      deep: 'New ones join at the back. I always take the next drummer from the front. So all the houses one beat away drum before any house two beats away, like rings in water. A house can hear many drums. I put it in `heard` the first time, the moment it joins the line. After that I walk past it.',
      done: 'House 4 is last again. It takes that personally.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'beats([[2, 1], [3], [3, 0], [4], []], 0, 4)', want: 3 },
          { call: 'beats([[2, 1, 3], [3], [3, 0], [4], []], 0, 4)', want: 2 },
          { call: 'beats([[1], [], [1]], 1, 2)', want: -1 },
          { call: 'beats([[1, 2], [0], []], 1, 1)', want: 0 },
          { call: 'beats([[], [0], [1], [2]], 3, 0)', want: 3 },
          { call: 'beats([[4, 1], [2], [3], [], [3]], 0, 3)', want: 2 },
          { call: 'beats([[1], [2], [3], [4], [5], []], 0, 5)', want: 5 },
        ],
        answers: [
          'from collections import deque\n\ndef beats(hears, start, goal):\n    when = [-1] * len(hears)\n    when[start] = 0\n    line = deque([start])\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if when[other] == -1:\n                when[other] = when[house] + 1\n                line.append(other)\n    return when[goal]',
          'def beats(hears, start, goal):\n    ring = {start}\n    heard = {start}\n    count = 0\n    while ring:\n        if goal in ring:\n            return count\n        ring = {b for a in ring for b in hears[a]} - heard\n        heard = heard | ring\n        count += 1\n    return -1',
        ],
        wrong: [
          { code: 'from collections import deque\n\ndef beats(hears, start, goal):\n    line = deque([start])\n    heard = {start}\n    count = 0\n    while line:\n        house = line.popleft()\n        if house == goal:\n            return count\n        count += 1\n        for other in hears[house]:\n            if other not in heard:\n                heard.add(other)\n                line.append(other)\n    return -1', slip: 'counts houses, not beats, though two can drum on the same beat' },
          { code: 'from collections import deque\n\ndef beats(hears, start, goal):\n    when = [-1] * len(hears)\n    when[start] = 0\n    line = deque([start])\n    while line:\n        house = line.pop()\n        for other in hears[house]:\n            if when[other] == -1:\n                when[other] = when[house] + 1\n                line.append(other)\n    return when[goal]', slip: 'follows the newest drum first, so the sound comes the long way round' },
          { code: 'from collections import deque\n\ndef beats(hears, start, goal):\n    when = [-1] * len(hears)\n    line = deque([start])\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if when[other] == -1:\n                when[other] = when[house] + 1\n                line.append(other)\n    return when[goal]', slip: 'never says the first house is at 0, so every beat is one short' },
        ],
      },
      ask: 'My sister lives at the bottom. How long until she hears?',
      job: '`start` drums on beat 0. Every house passes it on, so the sound travels one house a beat. Write `beats(hears, start, goal)`. It returns the beat when it reaches `goal`, or `-1` for never.',
      given: { hears: 'row `i` lists who hears house `i`', start: 'the house that drums first', goal: 'the house at the bottom' },
      opener: {
        kind: 'leap',
        code: 'when = [0, -1, -1, -1, -1]\nfor a, b in [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]]:\n    if when[b] == -1:\n        when[b] = when[a] + 1\nprint(when)',
        planks: ['[0, 1, 2, 3, 4]', '[0, 1, 1, 2, 3]', '[0, 1, 1, 3, 4]'],
        right: 1,
        why: 'One more than whoever told them. Only the first time counts.',
      },
      tell: ['0 knows. -1 means not yet. Each pair is one telling another.', '1 and 2 heard on the same beat. So I write the same number.'],
      scrap: {
        code: 'when = [-1] * 4\nwhen[2] = 0\nfor friend in [0, 3]:\n    if when[friend] == -1:\n        when[friend] = when[2] + 1\nprint(when)',
        notes: [
          'Do not count houses. Two of them can hear on the same beat. I waited up with him once.',
          'Write down a number where you used to put a mark. A -1 already says who has not heard.',
          'when = [-1] * len(hears)\nwhen[___] = ___\n...\nwhile line:\n    house = line.popleft()\n    for other in hears[house]:\n        if when[other] == ___:\n            when[other] = when[___] + ___\n            line.append(___)\nreturn when[___]',
        ],
      },
      deep: 'It is the same line as downstairs. This time every house gets a number when it first hears: one more than the house it heard it from. Near houses drum first, so the first number a house gets is also the smallest it could get. That is why I never have to go back and change one.',
      done: 'That quick? I always imagined it took all night.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'whose([[1], [2], [3], [], [3], []], [0, 4])', want: [0, 0, 0, 4, 4, -1] },
          { call: 'whose([[1], [2], [3], [], [3], []], [0, 4, 2])', want: [0, 0, 2, 4, 4, -1] },
          { call: 'whose([[], [0], [1], [2]], [3])', want: [3, 3, 3, 3] },
          { call: 'whose([[1], [2], [0]], [1, 2])', want: [2, 1, 2] },
          { call: 'whose([[1, 2], [3], [4], [4], [5], []], [3, 0])', want: [0, 0, 0, 3, 3, 3] },
          { call: 'whose([[1], [0]], [])', want: [-1, -1] },
        ],
        answers: [
          'from collections import deque\n\ndef whose(hears, drums):\n    first = [-1] * len(hears)\n    line = deque()\n    for house in drums:\n        first[house] = house\n        line.append(house)\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if first[other] == -1:\n                first[other] = first[house]\n                line.append(other)\n    return first',
          'def whose(hears, drums):\n    first = [-1] * len(hears)\n    line = list(drums)\n    for house in drums:\n        first[house] = house\n    for house in line:\n        for other in hears[house]:\n            if first[other] == -1:\n                first[other] = first[house]\n                line.append(other)\n    return first',
        ],
        wrong: [
          { code: 'from collections import deque\n\ndef whose(hears, drums):\n    first = [-1] * len(hears)\n    for start in drums:\n        first[start] = start\n        line = deque([start])\n        while line:\n            house = line.popleft()\n            for other in hears[house]:\n                if first[other] == -1:\n                    first[other] = start\n                    line.append(other)\n    return first', slip: 'lets one drum finish before the next begins, so the first gets everywhere' },
          { code: 'from collections import deque\n\ndef whose(hears, drums):\n    first = [-1] * len(hears)\n    line = deque()\n    for house in drums:\n        first[house] = house\n        line.append(house)\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if first[other] == -1:\n                first[other] = house\n                line.append(other)\n    return first', slip: 'writes down who passed it on, not who began it' },
          { code: 'from collections import deque\n\ndef whose(hears, drums):\n    first = [-1] * len(hears)\n    line = deque(drums)\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if first[other] == -1:\n                first[other] = first[house]\n                line.append(other)\n    return first', slip: 'puts the drummers in line without saying whose drum they hear' },
        ],
      },
      ask: 'My cousins brought drums. Whose will she hear first?',
      job: 'All of `drums` start together. Sound travels one house a beat. `whose(hears, drums)` returns a list: whose drum reaches each house first, `-1` for none. On a tie, the one earlier in `drums`.',
      given: { hears: 'row `i` lists who hears house `i`', drums: 'who starts. They hear their own drum' },
      opener: {
        kind: 'toy',
        code: 'a = {{0|0..9}}\nb = {{9|0..9}}\nlast = 0\nfor house in range(10):\n    from_a = max(a - house, house - a)\n    from_b = max(b - house, house - b)\n    last = max(last, min(from_a, from_b))\nprint("LAST ONE WAITS", last)',
        goal: 'LAST ONE WAITS 2',
        ask: 'Ten houses, two drums. Nobody waits longer than 2.',
      },
      tell: ['Ten houses in a row, 0 to 9. The dials move two drums.', 'Each house only cares about the drum that reaches it first.'],
      scrap: {
        code: 'from collections import deque\nfirst = [-1] * 4\nline = deque()\nfor house in [2, 0]:\n    first[house] = house\n    line.append(house)\nprint(list(line), first)',
        notes: [
          'The beginning is new. So is what you write down. The rest of it you have already.',
          'Count nothing. Each drummer starts with their own number, and it is handed on from house to house.',
          'line = deque()\nfor house in ___:\n    first[house] = ___\n    line.append(___)\nwhile line:\n    ...\n        if first[other] == ___:\n            first[other] = first[___]\n            ...\nreturn ___',
        ],
      },
      deep: 'You could run one drum, then the next, and compare who was quicker. But the line does not mind how many are in it at the start. If all the drummers are in there first, their waves grow together, one ring each. When I come to a house that has a number already, a quicker drum has been.',
      done: 'The last house never hears. He sleeps under two pillows.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'answer([[1], [2], [0, 3], [4], [1]], 0, 3)', want: 7 },
        { call: 'answer([[1, 2], [0], [1]], 0, 2)', want: 3 },
        { call: 'answer([[1], [2], []], 0, 2)', want: -1 },
        { call: 'answer([[], [0], [1]], 0, 2)', want: -1 },
        { call: 'answer([[1], [0]], 1, 0)', want: 2 },
        { call: 'answer([[3], [0], [1], [4, 2], [2]], 0, 2)', want: 4 },
      ],
      answers: [
        'def answer(hears, me, sister):\n    total = 0\n    for start, goal in [(me, sister), (sister, me)]:\n        when = {start: 0}\n        line = [start]\n        for house in line:\n            for other in hears[house]:\n                if other not in when:\n                    when[other] = when[house] + 1\n                    line.append(other)\n        if goal not in when:\n            return -1\n        total += when[goal]\n    return total',
        'from collections import deque\n\ndef beats(hears, start, goal):\n    when = [-1] * len(hears)\n    when[start] = 0\n    line = deque([start])\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if when[other] == -1:\n                when[other] = when[house] + 1\n                line.append(other)\n    return when[goal]\n\ndef answer(hears, me, sister):\n    there = beats(hears, me, sister)\n    back = beats(hears, sister, me)\n    if there == -1 or back == -1:\n        return -1\n    return there + back',
      ],
      wrong: [
        { code: 'from collections import deque\n\ndef beats(hears, start, goal):\n    when = [-1] * len(hears)\n    when[start] = 0\n    line = deque([start])\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if when[other] == -1:\n                when[other] = when[house] + 1\n                line.append(other)\n    return when[goal]\n\ndef answer(hears, me, sister):\n    return beats(hears, me, sister) * 2', slip: 'thinks the way back is as long as the way there' },
        { code: 'from collections import deque\n\ndef beats(hears, start, goal):\n    when = [-1] * len(hears)\n    when[start] = 0\n    line = deque([start])\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if when[other] == -1:\n                when[other] = when[house] + 1\n                line.append(other)\n    return when[goal]\n\ndef answer(hears, me, sister):\n    return beats(hears, me, sister) + beats(hears, sister, me)', slip: 'adds a never to a number and gets a beat that is not true' },
        { code: 'from collections import deque\n\ndef answer(hears, me, sister):\n    when = [-1] * len(hears)\n    when[me] = 0\n    line = deque([me])\n    while line:\n        house = line.popleft()\n        for other in hears[house]:\n            if when[other] == -1:\n                when[other] = when[house] + 1\n                line.append(other)\n    return when[sister]', slip: 'stops listening the moment she hears it' },
      ],
    },
    ask: 'Down to her. Back up to me. How long do I listen?',
    job: '`me` drums on beat 0. Sound travels one house a beat. On the beat it reaches `sister`, she starts a new drum. Write `answer(hears, me, sister)`. It returns the beat when hers reaches `me`, `-1` for never.',
    given: { hears: 'row `i` lists who hears house `i`', me: 'his house', sister: 'her house' },
    done: 'Seven. Sit with me. One. Two. Three.',
  },
  returns: [
    {
      who: 'A man with a secret',
      task: {
        mode: 'function',
        checks: [
          { call: 'nights([[3, 1], [2], [], [4], []], 0)', want: [[0], [1, 3], [2, 4]] },
          { call: 'nights([[1, 2], [2], []], 0)', want: [[0], [1, 2]] },
          { call: 'nights([[1], [2], [0]], 1)', want: [[1], [2], [0]] },
          { call: 'nights([[1], [], [0, 1]], 2)', want: [[2], [0, 1]] },
          { call: 'nights([[2, 1], [4], [3], [], []], 0)', want: [[0], [1, 2], [3, 4]] },
          { call: 'nights([[], [0]], 0)', want: [[0]] },
        ],
        answers: [
          'from collections import deque\n\ndef nights(tells, start):\n    when = [-1] * len(tells)\n    when[start] = 0\n    line = deque([start])\n    out = []\n    while line:\n        who = line.popleft()\n        if when[who] == len(out):\n            out.append([])\n        out[when[who]].append(who)\n        for other in tells[who]:\n            if when[other] == -1:\n                when[other] = when[who] + 1\n                line.append(other)\n    return [sorted(row) for row in out]',
          'def nights(tells, start):\n    out = []\n    heard = {start}\n    tonight = [start]\n    while tonight:\n        out.append(sorted(tonight))\n        new = []\n        for who in tonight:\n            for other in tells[who]:\n                if other not in heard:\n                    heard.add(other)\n                    new.append(other)\n        tonight = new\n    return out',
        ],
        wrong: [
          { code: 'def nights(tells, start):\n    out = []\n    heard = {start}\n    tonight = [start]\n    while tonight:\n        out.append(tonight)\n        new = []\n        for who in tonight:\n            for other in tells[who]:\n                if other not in heard:\n                    heard.add(other)\n                    new.append(other)\n        tonight = new\n    return out', slip: 'leaves each night in the order of telling, not lowest first' },
          { code: 'def nights(tells, start):\n    out = [[start]]\n    heard = {start}\n    line = [start]\n    for who in line:\n        new = []\n        for other in tells[who]:\n            if other not in heard:\n                heard.add(other)\n                line.append(other)\n                new.append(other)\n        if new:\n            out.append(sorted(new))\n    return out', slip: 'writes a new list for every person, not for every night' },
        ],
      },
      ask: 'I told one person. One. Now the cat looks at me.',
      job: '`tells[i]` lists who person `i` tells, the night after `i` first hears. Write `nights(tells, start)`. It returns one list per night: who heard for the first time, lowest number first. The first list is `[start]`.',
      given: { tells: 'row `i` is who person `i` tells', start: 'the one person he told' },
      done: 'Third night, my mother. She heard it from the plumber.',
    },
    {
      who: 'A boy in socks',
      task: {
        mode: 'function',
        checks: [
          { call: 'cross(["..#", "..."])', want: 3 },
          { call: 'cross([".#...", ".#.#.", "...#."])', want: 10 },
          { call: 'cross(["...", "##.", "..."])', want: 4 },
          { call: 'cross(["..", ".#"])', want: -1 },
          { call: 'cross(["#.", ".."])', want: -1 },
          { call: 'cross([".#", "#."])', want: -1 },
          { call: 'cross(["."])', want: 0 },
        ],
        answers: [
          'from collections import deque\n\ndef cross(floor):\n    high, wide = len(floor), len(floor[0])\n    if floor[0][0] == "#":\n        return -1\n    steps = {(0, 0): 0}\n    line = deque([(0, 0)])\n    while line:\n        row, col = line.popleft()\n        for r, c in [(row + 1, col), (row - 1, col), (row, col + 1), (row, col - 1)]:\n            if 0 <= r < high and 0 <= c < wide:\n                if floor[r][c] == "." and (r, c) not in steps:\n                    steps[(r, c)] = steps[(row, col)] + 1\n                    line.append((r, c))\n    return steps.get((high - 1, wide - 1), -1)',
        ],
        wrong: [
          { code: 'from collections import deque\n\ndef cross(floor):\n    high, wide = len(floor), len(floor[0])\n    if floor[0][0] == "#":\n        return -1\n    steps = {(0, 0): 0}\n    line = deque([(0, 0)])\n    while line:\n        row, col = line.popleft()\n        for r, c in [(row + 1, col), (row, col + 1)]:\n            if r < high and c < wide:\n                if floor[r][c] == "." and (r, c) not in steps:\n                    steps[(r, c)] = steps[(row, col)] + 1\n                    line.append((r, c))\n    return steps.get((high - 1, wide - 1), -1)', slip: 'only ever goes down or right, and the dry way goes back up' },
          { code: 'from collections import deque\n\ndef cross(floor):\n    high, wide = len(floor), len(floor[0])\n    if floor[0][0] == "#":\n        return -1\n    steps = {(0, 0): 0}\n    line = deque([(0, 0)])\n    while line:\n        row, col = line.popleft()\n        for r, c in [(row + 1, col), (row - 1, col), (row, col + 1), (row, col - 1)]:\n            if r < high and c < wide:\n                if floor[r][c] == "." and (r, c) not in steps:\n                    steps[(r, c)] = steps[(row, col)] + 1\n                    line.append((r, c))\n    return steps.get((high - 1, wide - 1), -1)', slip: 'steps off the edge, and row -1 is the bottom row again' },
        ],
      },
      ask: 'Half the floor is wet. I live on the other side.',
      job: '`.` is dry, `#` is wet. `cross(floor)` returns the fewest steps from top left to bottom right: up, down, left or right, never off the floor. `-1` if there is no dry way.',
      given: { floor: 'one piece of writing per row' },
      done: 'Dry. Well, one of them is dry.',
    },
    {
      who: 'A lift attendant',
      task: '66-bfs/b4',
      ask: 'My lift has three buttons. Whoever built it liked sums.',
      job: 'One button adds 1 to the floor number, one doubles it, one triples it. `presses(start, goal)` returns the fewest presses from `start` to `goal`: `0` when they are the same, `-1` when `goal` is smaller.',
      given: { start: 'the floor you are on', goal: 'the floor you want' },
      done: 'And down? There is no button for down. I walk.',
    },
  ],
}
