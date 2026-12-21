import type { Place } from '../../town'

export const place: Place = {
  id: '66-graphs',
  name: 'The Map Room',
  kind: 'map room',
  features: ['round windows with threads strung from one to the next, some with a paper arrow on them', 'maps on the walls, on the shutters and on the doormat', 'one white shirt on a line, covered in ink'],
  alive: 'light runs along the threads from window to window, only ever the way the arrows point',
  gift: 'rope',
  owner: { name: 'Cyril', look: { build: 'small', head: 'short', extra: 'glasses' }, habit: 'draws maps on anything, sleeves first' },
  idea: 'Write down which place leads to which',
  pays: { code: 'doors = [[1, 2], [], [0]]\nghosts = len(doors[steps % 3])', says: 'Three rooms. One echo for every way out of the one you stand in.' },
  arrive: 'What a good sleeve. There is room for a whole map.',
  lit: 'If anybody asks for me, I am out.',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { setup: 'tunnels = [[1, 2], [3], [0], []]', call: 'walkable(tunnels, [2, 0, 1, 3])', want: true },
          { setup: 'tunnels = [[1, 2], [3], [0], []]', call: 'walkable(tunnels, [3, 1, 0, 2])', want: false },
          { setup: 'tunnels = [[1, 2], [3], [0], []]', call: 'walkable(tunnels, [0, 1, 2])', want: false },
          { setup: 'tunnels = [[1, 2], [3], [0], []]', call: 'walkable(tunnels, [0, 2, 0, 1])', want: true },
          { setup: 'tunnels = [[1, 2], [3], [0], []]', call: 'walkable(tunnels, [3])', want: true },
          { setup: 'tunnels = [[1, 2], [3], [0], []]', call: 'walkable(tunnels, [1, 0, 2])', want: false },
        ],
        answers: [
          'def walkable(tunnels, route):\n    for i in range(len(route) - 1):\n        if route[i + 1] not in tunnels[route[i]]:\n            return False\n    return True',
          'def walkable(tunnels, route):\n    here = route[0]\n    for room in route[1:]:\n        if room not in tunnels[here]:\n            return False\n        here = room\n    return True',
        ],
        wrong: [
          { code: 'def walkable(tunnels, route):\n    for i in range(len(route) - 1):\n        if route[i] not in tunnels[route[i + 1]]:\n            return False\n    return True', slip: 'looks in the row of the next room, so it walks every step backwards' },
          { code: 'def walkable(tunnels, route):\n    for i in range(len(route) - 1):\n        if route[i + 1] in tunnels[route[i]]:\n            return True\n        else:\n            return False\n    return True', slip: 'takes one step and decides about the whole walk' },
          { code: 'def walkable(tunnels, route):\n    for i in range(len(route)):\n        if route[i + 1] not in tunnels[route[i]]:\n            return False\n    return True', slip: 'looks for a room after the last one, and I stop' },
        ],
      },
      ask: 'The postman drew me this walk. Can anybody really walk it?',
      job: '`tunnels[i]` lists the rooms you can walk to from room `i`. Write `walkable(tunnels, route)`. It returns `True` when every step of `route` has a tunnel going that way. A route of one room is `True`.',
      given: { tunnels: 'row `i` says where room `i` leads', route: 'room numbers, in walking order' },
      opener: {
        kind: 'carry',
        code: 'hops = [[2], [0, 2], []]\npond = 1\nprint(hops[pond])\npond = hops[pond][0]\nprint(hops[pond])',
        stops: [
          { line: 3, pick: 'value', wrong: ['[2]', '[]'] },
          { line: 4, pick: 'value', wrong: ['2', '1'] },
          { line: 5, pick: 'value', wrong: ['[0, 2]', '[0]'] },
        ],
      },
      tell: ['Ponds 0, 1 and 2. Row 1 is every jump out of pond 1.', 'The row is where it sits. The numbers in it are where next.'],
      scrap: {
        code: 'ferries = [[1, 2], [2], []]\nprint(ferries[0])\nprint(2 in ferries[1])\nprint(1 in ferries[2])',
        notes: [
          'This is a map, even if it does not look like one. Put your finger on the first room.',
          'One step at a time. Open the row of the room you are in. Is the next room there?',
          'for i in range(len(route) - 1):\n    if route[___] not in tunnels[route[___]]:\n        return ___\nreturn ___',
        ],
      },
      deep: 'Row 0 belongs to room 0, row 1 to room 1. So `tunnels[2]` is everywhere you can walk from room 2. It does not say you can walk back. If 2 leads to 0, only row 2 knows about it. How long the tunnel is, or how it bends, is not in here at all. Only what leads to what.',
      done: 'And with parcels. I have never walked any of them.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'draw(3, [[0, 1, False], [1, 2, False]])', want: [[1], [2], []] },
          { call: 'draw(3, [[0, 1, True], [1, 2, False]])', want: [[1], [0, 2], []] },
          { call: 'draw(4, [[2, 3, True], [2, 0, False], [0, 3, True]])', want: [[3], [], [3, 0], [2, 0]] },
          { call: 'draw(4, [[3, 1, True], [0, 1, True], [2, 1, False]])', want: [[1], [3, 0], [1], [1]] },
          { call: 'draw(2, [])', want: [[], []] },
          { call: 'draw(5, [[4, 0, False]])', want: [[], [], [], [], [0]] },
        ],
        answers: [
          'def draw(n, slips):\n    rows = [[] for _ in range(n)]\n    for a, b, both in slips:\n        rows[a].append(b)\n        if both:\n            rows[b].append(a)\n    return rows',
          'def draw(n, slips):\n    rows = []\n    for i in range(n):\n        row = []\n        for a, b, both in slips:\n            if a == i:\n                row.append(b)\n            elif b == i and both:\n                row.append(a)\n        rows.append(row)\n    return rows',
        ],
        wrong: [
          { code: 'def draw(n, slips):\n    rows = [[] for _ in range(n)]\n    for a, b, both in slips:\n        rows[a].append(b)\n    return rows', slip: 'writes every tunnel down once, so nobody can walk back' },
          { code: 'def draw(n, slips):\n    rows = [[]] * n\n    for a, b, both in slips:\n        rows[a].append(b)\n        if both:\n            rows[b].append(a)\n    return rows', slip: 'makes one row and hangs it up everywhere' },
          { code: 'def draw(n, slips):\n    rows = [[] for _ in range(n)]\n    for a, b, both in slips:\n        rows[a].append(b)\n        rows[b].append(a)\n    return rows', slip: 'lets you walk back up tunnels that only go down' },
        ],
      },
      ask: 'People hand me slips. One tunnel on each. Make me a map.',
      job: 'A slip `[a, b, both]` is a tunnel from `a` to `b`. If `both` is `True`, it leads back as well. Write `draw(n, slips)`. It returns `n` rows. Row `i` lists where room `i` leads, in slip order.',
      given: { n: 'how many rooms, counted from 0', slips: 'one tunnel each' },
      opener: {
        kind: 'leap',
        code: 'hooks = [[] for _ in range(3)]\nhooks[2].append("coat")\nhooks[0].append("rope")\nhooks[2].append("hat")\nprint(hooks)',
        planks: ["[['rope'], [], ['coat', 'hat']]", "[['rope'], ['coat', 'hat']]", "[['rope'], [], ['hat']]"],
        right: 0,
        why: 'Hook 2 holds both. Nothing went to hook 1, and it keeps its place.',
      },
      tell: ['Three hooks, all empty. Then things arrive.', 'An empty row is a room with no way out. It still counts.'],
      scrap: {
        code: 'rows = [[] for _ in range(3)]\nrows[0].append(2)\nrows[2].append(0)\nrows[1].append(2)\nprint(rows)',
        notes: [
          'Hang up all the empty rows first. One for each room, even the dull ones.',
          'My second and third lines are one tunnel, written in two rows. That is how you walk back.',
          'rows = [[] for _ in range(___)]\nfor a, b, both in slips:\n    rows[___].append(___)\n    if both:\n        rows[___].append(___)\nreturn rows',
        ],
      },
      deep: 'Make every row before you read a single slip. Then a slip only has to find its row. A tunnel you can walk both ways is really two tunnels, so it is written in two rows. Mind how you make the rows. `[[]] * n` is one row with `n` names, and whatever you write in it turns up everywhere.',
      done: 'That is this cuff full. May I have the other?',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'arrivals([[1, 2], [2], [1]])', want: [[], [0, 2], [0, 1]] },
          { call: 'arrivals([[2], [2, 3], [1], []])', want: [[], [2], [0, 1], [1]] },
          { call: 'arrivals([[3], [3, 0], [], [0]])', want: [[1, 3], [], [], [0, 1]] },
          { call: 'arrivals([[1], [2], [0]])', want: [[2], [0], [1]] },
          { call: 'arrivals([[], []])', want: [[], []] },
          { call: 'arrivals([])', want: [] },
        ],
        answers: [
          'def arrivals(tunnels):\n    into = [[] for _ in tunnels]\n    for a, row in enumerate(tunnels):\n        for b in row:\n            into[b].append(a)\n    return into',
          'def arrivals(tunnels):\n    into = []\n    for b in range(len(tunnels)):\n        into.append([a for a in range(len(tunnels)) if b in tunnels[a]])\n    return into',
        ],
        wrong: [
          { code: 'def arrivals(tunnels):\n    into = [[] for _ in tunnels]\n    for a, row in enumerate(tunnels):\n        for b in row:\n            into[a].append(b)\n    return into', slip: 'copies the map out again, the same way round' },
          { code: 'def arrivals(tunnels):\n    into = []\n    for b in range(len(tunnels)):\n        row = [a for a in range(len(tunnels)) if b in tunnels[a]]\n        if row:\n            into.append(row)\n    return into', slip: 'leaves out the empty rows, so every room after them gets a wrong number' },
          { code: 'def arrivals(tunnels):\n    into = [0 for _ in tunnels]\n    for row in tunnels:\n        for b in row:\n            into[b] += 1\n    return into', slip: 'counts the visitors and forgets where they came from' },
        ],
      },
      ask: 'This is room 0. Nine years, and nobody drops in. Why?',
      job: 'Row `i` says where room `i` leads. Turn it round. Write `arrivals(tunnels)`. Row `i` of the new map lists every room that leads into room `i`, smallest first. If none do, the row is empty.',
      given: { tunnels: 'row `i` says where room `i` leads' },
      opener: {
        kind: 'toy',
        code: 'chutes = [{{1|0..2}}, {{0|0..2}}, {{0|0..2}}]\nlanded = [0, 0, 0]\nfor basket in chutes:\n    landed[basket] += 1\nprint(landed)',
        goal: '[1, 0, 2]',
        ask: 'Three laundry chutes. Make it say `[1, 0, 2]`.',
      },
      tell: ['Each dial says which basket one chute drops into.', 'I count at the end where things land. Not where they start.'],
      scrap: {
        code: 'likes = [[1, 2], [2], []]\nfor who, row in enumerate(likes):\n    if 2 in row:\n        print(who, "likes 2")',
        notes: [
          'Cyril asked me this once and I was busy. It is all in there, written from the other end.',
          'Mine asks about one name. You want a new row for each, and `who` is what goes in it.',
          'into = [[] for _ in tunnels]\nfor a, row in enumerate(tunnels):\n    for b in row:\n        into[___].append(___)\nreturn into',
        ],
      },
      deep: 'Row 2 says where you can go from 2. Who can come to 2? It has no idea. For that I have to look through everybody else. When row 5 has a 2 in it, a 5 goes into the new row 2. What was the row is now the thing written down, and the other way about.',
      done: 'Nothing leads here. Nobody could. I thought nobody wanted to.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { setup: 'tunnels = [[1, 3, 4], [0, 2], [1], [2], [0, 3]]', call: 'outings(tunnels, 0)', want: [1, 4] },
        { setup: 'tunnels = [[1, 3, 4], [0, 2], [1], [2], [0, 3]]', call: 'outings(tunnels, 1)', want: [0, 2] },
        { setup: 'tunnels = [[1, 3, 4], [0, 2], [1], [2], [0, 3]]', call: 'outings(tunnels, 3)', want: [] },
        { setup: 'tunnels = [[], [3, 2, 0], [1], [2, 1]]', call: 'outings(tunnels, 1)', want: [2, 3] },
        { setup: 'tunnels = [[], [3, 2, 0], [1], [2, 1]]', call: 'outings(tunnels, 0)', want: [] },
      ],
      answers: [
        'def outings(tunnels, home):\n    out = []\n    for room in tunnels[home]:\n        if home in tunnels[room]:\n            out.append(room)\n    return sorted(out)',
        'def outings(tunnels, home):\n    return [room for room in range(len(tunnels)) if room in tunnels[home] and home in tunnels[room]]',
      ],
      wrong: [
        { code: 'def outings(tunnels, home):\n    return sorted(tunnels[home])', slip: 'gets him out and never asks about the way back' },
        { code: 'def outings(tunnels, home):\n    out = []\n    for room, row in enumerate(tunnels):\n        if home in row:\n            out.append(room)\n    return out', slip: 'finds who can come to him, even from rooms he cannot walk to' },
        { code: 'def outings(tunnels, home):\n    out = []\n    for room in tunnels[home]:\n        if home in tunnels[room]:\n            out.append(room)\n    return out', slip: 'leaves the rooms in the order of the tunnels, not smallest first' },
      ],
    },
    ask: 'They dug me a way in. An outing, then. There and back.',
    job: 'Write `outings(tunnels, home)`. It returns the rooms that have a tunnel from `home` and another one straight back to it. Smallest number first. If there are none, return `[]`.',
    given: { tunnels: 'row `i` says where room `i` leads', home: 'the room he starts from' },
    done: 'Two rooms. I have packed for nine.',
  },
  returns: [
    {
      who: 'A dance teacher',
      task: {
        mode: 'function',
        checks: [
          { call: 'star(3, [[0, 2], [1, 2], [0, 1]])', want: 2 },
          { call: 'star(4, [[0, 1], [2, 0], [3, 1]])', want: -1 },
          { call: 'star(4, [[0, 1], [2, 1], [3, 1], [0, 3]])', want: 1 },
          { call: 'star(4, [[0, 1], [2, 1], [3, 1], [1, 3]])', want: -1 },
          { call: 'star(2, [[1, 0]])', want: 0 },
          { call: 'star(2, [])', want: -1 },
        ],
        answers: [
          'def star(n, follows):\n    copies = [0] * n\n    copied = [0] * n\n    for a, b in follows:\n        copies[a] += 1\n        copied[b] += 1\n    for who in range(n):\n        if copies[who] == 0 and copied[who] == n - 1:\n            return who\n    return -1',
          'def star(n, follows):\n    for b in range(n):\n        if all([a, b] in follows for a in range(n) if a != b):\n            if all(pair[0] != b for pair in follows):\n                return b\n    return -1',
        ],
        wrong: [
          { code: 'def star(n, follows):\n    busy = [a for a, b in follows]\n    free = [who for who in range(n) if who not in busy]\n    if len(free) == 1:\n        return free[0]\n    return -1', slip: 'finds the one who copies nobody and never asks who copies her' },
          { code: 'def star(n, follows):\n    copied = [0] * n\n    for a, b in follows:\n        copied[b] += 1\n    for who in range(n):\n        if copied[who] == n - 1:\n            return who\n    return -1', slip: 'finds the one they all copy, even when she copies somebody too' },
        ],
      },
      ask: 'They are all copying somebody. I would like to know who.',
      job: 'There are `n` dancers, numbered from 0. `[a, b]` in `follows` means `a` copies `b`. Write `star(n, follows)`. It returns the one all the others copy, who copies nobody. If there is none, it returns `-1`.',
      given: { n: 'how many dancers', follows: 'who copies whom' },
      done: 'Her? She came to mend the piano.',
    },
    {
      who: 'A rope maker',
      task: {
        mode: 'function',
        checks: [
          { call: 'chart([[1], [2], []])', want: [[0, 1, 0], [0, 0, 1], [0, 0, 0]] },
          { call: 'chart([[1], [0, 2], []])', want: [[0, 1, 0], [1, 0, 1], [0, 0, 0]] },
          { call: 'chart([[1, 1], [0]])', want: [[0, 1], [1, 0]] },
          { call: 'chart([[1, 2, 3], [], [], [0]])', want: [[0, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0]] },
          { call: 'chart([[]])', want: [[0]] },
          { call: 'chart([])', want: [] },
        ],
        answers: [
          'def chart(ropes):\n    n = len(ropes)\n    grid = [[0] * n for _ in range(n)]\n    for a, row in enumerate(ropes):\n        for b in row:\n            grid[a][b] = 1\n    return grid',
          'def chart(ropes):\n    grid = []\n    for row in ropes:\n        line = []\n        for b in range(len(ropes)):\n            line.append(1 if b in row else 0)\n        grid.append(line)\n    return grid',
        ],
        wrong: [
          { code: 'def chart(ropes):\n    return [[row.count(b) for b in range(len(ropes))] for row in ropes]', slip: 'counts the ropes, so two to the same place make a 2' },
          { code: 'def chart(ropes):\n    n = len(ropes)\n    grid = [[0] * n for _ in range(n)]\n    for a, row in enumerate(ropes):\n        for b in row:\n            grid[a][b] = 1\n            grid[b][a] = 1\n    return grid', slip: 'ties a knot at both ends, though nobody can slide back up' },
          { code: 'def chart(ropes):\n    n = len(ropes)\n    grid = [[0] * n] * n\n    for a, row in enumerate(ropes):\n        for b in row:\n            grid[a][b] = 1\n    return grid', slip: 'makes one row and hangs it up everywhere' },
        ],
      },
      ask: 'My father cannot see a map. He can feel knots, though.',
      job: 'Row `i` of `ropes` lists where the ropes from platform `i` go. Write `chart(ropes)`. It returns a square grid: `1` in row `a`, column `b` when any rope goes from `a` to `b`, otherwise `0`.',
      given: { ropes: 'one row for each platform' },
      done: 'He has found the bakery already. With one thumb.',
    },
    {
      who: 'A sign painter',
      task: {
        mode: 'function',
        checks: [
          { call: 'close([[1, 2], [2], [0, 1]], 1)', want: [[1], [0]] },
          { call: 'close([[2, 2, 0, 1], [], [1, 2]], 1)', want: [[1, 1, 0], [1]] },
          { call: 'close([[], [2], [1]], 0)', want: [[1], [0]] },
          { call: 'close([[1], [0, 1, 1]], 0)', want: [[0, 0]] },
          { call: 'close([[1, 0], [0]], 1)', want: [[0]] },
          { call: 'close([[3], [3, 0], [], [1]], 2)', want: [[2], [2, 0], [1]] },
        ],
        answers: [
          'def close(routes, gone):\n    rows = []\n    for stop, row in enumerate(routes):\n        if stop != gone:\n            new = []\n            for to in row:\n                if to < gone:\n                    new.append(to)\n                elif to > gone:\n                    new.append(to - 1)\n            rows.append(new)\n    return rows',
        ],
        wrong: [
          { code: 'def close(routes, gone):\n    rows = []\n    for stop, row in enumerate(routes):\n        if stop != gone:\n            rows.append([to for to in row if to != gone])\n    return rows', slip: 'takes the stop away and leaves the old numbers up' },
          { code: 'def close(routes, gone):\n    rows = []\n    for stop, row in enumerate(routes):\n        if stop != gone:\n            rows.append([to - 1 for to in row if to != gone])\n    return rows', slip: 'takes one off every number, even the ones before the gap' },
        ],
      },
      ask: 'One stop closes. I must repaint every number after it.',
      job: 'Row `i` of `routes` lists where stop `i` leads. Write `close(routes, gone)`. Take out row `gone` and every link to it. Every bigger stop number goes down by one. Keep the order and the repeats.',
      given: { routes: 'where each stop leads', gone: 'the stop that closes' },
      done: 'The old stop 5 will not answer to 4.',
    },
  ],
}
