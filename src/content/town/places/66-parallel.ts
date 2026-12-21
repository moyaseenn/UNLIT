import type { Place } from '../../town'

export const place: Place = {
  id: '66-parallel',
  name: 'The Deep Bakery',
  kind: 'underground bakery',
  features: ['six round oven doors in two rows across the whole front', 'two chimneys that lean away from each other', 'one apron on the line with strings for two'],
  alive: 'the ovens glow one after another and two chimneys puff, never at the same moment',
  gift: 'lift',
  owner: { name: 'Ada and Ona', look: { build: 'round', head: 'bun', extra: 'apron' }, habit: 'twins who speak at the same time and disagree' },
  idea: 'Find the slow one everybody waits for',
  pays: { code: 'ghosts = 5\nsize = 0.7', says: 'Six of you now, each a bit smaller. You still arrive once.' },
  arrive: 'Come in. Mind the step. There is no step. There is.',
  lit: 'Bread. Bread. Did we agree? No. No.',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'saved([[4, 1], [6, 3], [2]])', want: 7 },
          { call: 'saved([[4, 1], [], [2]])', want: 2 },
          { call: 'saved([])', want: 0 },
          { call: 'saved([[3, 1], [2, 2]])', want: 4 },
          { call: 'saved([[1], [1], [1], [5, 1]])', want: 3 },
          { call: 'saved([[], []])', want: 0 },
          { call: 'saved([[8, 1]])', want: 0 },
        ],
        answers: [
          'def saved(lanes):\n    together = 0\n    longest = 0\n    for lane in lanes:\n        minutes = sum(lane)\n        together += minutes\n        longest = max(longest, minutes)\n    return together - longest',
          'def saved(lanes):\n    totals = [sum(lane) for lane in lanes]\n    return sum(totals) - max(totals, default=0)',
        ],
        wrong: [
          { code: 'def saved(lanes):\n    longest = 0\n    for lane in lanes:\n        longest = max(longest, sum(lane))\n    return longest', slip: 'says when the last oven is done, not how much sooner that is' },
          { code: 'def saved(lanes):\n    together = 0\n    longest = 0\n    for lane in lanes:\n        for tray in lane:\n            together += tray\n            longest = max(longest, tray)\n    return together - longest', slip: 'waits for the slowest tray, though the oven has more trays' },
          { code: 'def saved(lanes):\n    together = 0\n    for lane in lanes:\n        together += sum(lane)\n    return together - sum(lanes[0])', slip: 'waits for the first oven, whichever one is slowest' },
        ],
      },
      ask: 'One oven is plenty. Many are quicker. How much quicker, then?',
      job: 'Each list in `lanes` is one oven\'s trays, baked one after another. All ovens start together. Write `saved(lanes)`. Return how many minutes sooner they finish than one oven baking every tray. No ovens: `0`.',
      given: { lanes: 'for each oven, the minutes per tray' },
      opener: {
        kind: 'toy',
        code: 'mia = {{4|1..9}}\nteo = {{6|1..9}} + {{3|1..9}}\nlou = 5\nprint("everybody out at minute", max(mia, teo, lou))',
        goal: 'everybody out at minute 5',
        ask: 'Three people get dressed. Get everybody out at minute 5.',
      },
      tell: ['They all start at once. Teo has two things to put on.', 'Nobody cares how quick Mia is. The door waits for the last one.'],
      scrap: {
        code: 'bags = [[3, 2], [], [1, 7]]\nfor bag in bags:\n    print(sum(bag))\n\ntallest = 0\nfor height in [4, 9, 6]:\n    tallest = max(tallest, height)\nprint(tallest)',
        notes: [
          'Trays in one oven wait for each other, so add those. Ovens wait for nobody. I envied them.',
          'Every oven has one total. All of them together is one number. The biggest of them is the other.',
          'together = 0\nlongest = 0\nfor lane in ___:\n    minutes = sum(___)\n    together += ___\n    longest = max(___, ___)\nreturn ___ - ___',
        ],
      },
      deep: 'Inside one oven there is a line. A tray waits for the tray before it, so those minutes add up. Two ovens side by side do not wait for each other. Both bake at once, so you only wait for the last one. With a single oven, every tray would stand in the same line, and all the minutes would add up.',
      done: 'Seven. I said seven. You said eight. I meant seven.',
    },
    {
      task: {
        mode: 'function',
        list: true,
        checks: [
          { call: 'share([4, 2, 3, 1], 2)', want: [0, 1, 1, 0] },
          { call: 'share([4, 2, 3, 1], 3)', want: [0, 1, 2, 1] },
          { call: 'share([5, 1, 1, 1, 1, 1, 2], 2)', want: [0, 1, 1, 1, 1, 1, 0] },
          { call: 'share([2, 2, 5, 1], 2)', want: [0, 1, 0, 1] },
          { call: 'share([8, 3, 2], 1)', want: [0, 0, 0] },
          { call: 'share([1, 3], 4)', want: [0, 1] },
        ],
        answers: [
          'def share(trays, count):\n    loads = [0] * count\n    places = []\n    for tray in trays:\n        spot = loads.index(min(loads))\n        loads[spot] += tray\n        places.append(spot)\n    return places',
        ],
        wrong: [
          { code: 'def share(trays, count):\n    places = []\n    for i in range(len(trays)):\n        places.append(i % count)\n    return places', slip: 'goes round the ovens in turn, however full they are' },
          { code: 'def share(trays, count):\n    loads = [0] * count\n    places = []\n    for tray in trays:\n        places.append(loads.index(min(loads)))\n    return places', slip: 'never adds the tray, so the first oven always looks empty' },
          { code: 'def share(trays, count):\n    loads = [0] * count\n    places = []\n    for tray in trays:\n        spot = 0\n        for i in range(count):\n            if loads[i] <= loads[spot]:\n                spot = i\n        loads[spot] += tray\n        places.append(spot)\n    return places', slip: 'takes the last oven on a tie, not the first' },
        ],
      },
      ask: 'Next tray. Take the left oven. Take the empty one.',
      job: 'All ovens start empty. Each tray, in order, goes to the oven with the fewest minutes so far. On a tie, the first of them. Write `share(trays, count)`. Return each tray\'s oven, counting from 0.',
      given: { trays: 'the minutes each tray needs', count: 'how many ovens, at least one' },
      opener: {
        kind: 'carry',
        code: 'tills = [5, 2, 4]\nfor bags in [3, 6]:\n    least = min(tills)\n    spot = tills.index(least)\n    tills[spot] += bags\nprint(tills)',
        stops: [
          { line: 4, visit: 1, pick: 'value', wrong: ['2', '0'] },
          { line: 4, visit: 2, pick: 'value', wrong: ['1', '4'] },
          { line: 6, pick: 'value', wrong: ['[5, 11, 4]', '[11, 5, 4]'] },
        ],
      },
      tell: ['Three tills. Everybody who comes picks the shortest line.', 'The second time another line was the shortest. So I look every time.'],
      scrap: {
        code: 'boats = [0] * 3\nboats[1] += 4\nboats[0] += 2\nprint(boats)\nprint(min(boats))\nprint(boats.index(min(boats)))',
        notes: [
          'Every oven starts at nothing. Then one tray at a time, and look again each time.',
          'You need its number, not its minutes. `index` gives the first one it finds, so ties look after themselves.',
          'loads = [0] * ___\nplaces = []\nfor tray in ___:\n    spot = loads.index(___)\n    loads[___] += ___\n    places.append(___)\nreturn ___',
        ],
      },
      deep: '`min` says how many minutes the least busy oven has. It does not say which oven that is. `index` goes along the list and says where that number first turns up, so on a tie the lower oven gets the tray. The tray has to be added before I look for the next one, or every tray lands in the same place.',
      done: 'No oven is jealous. One oven is a little jealous.',
    },
    {
      task: {
        mode: 'function',
        list: true,
        starter: 'def delays(loads):\n    minutes = 0\n    waiting = 0\n\n    return [minutes, waiting]',
        checks: [
          { call: 'delays([[1, 4], [5, 2]])', want: [9, 6] },
          { call: 'delays([[1, 4], []])', want: [4, 3] },
          { call: 'delays([[2, 2, 2], [0, 3, 1]])', want: [5, 5] },
          { call: 'delays([])', want: [0, 0] },
          { call: 'delays([[8], [1]])', want: [9, 0] },
          { call: 'delays([[], [3, 1, 1], [2, 6]])', want: [9, 8] },
        ],
        answers: [
          'def delays(loads):\n    minutes = 0\n    waiting = 0\n    for load in loads:\n        slowest = max(load, default=0)\n        minutes += slowest\n        for tray in load:\n            waiting += slowest - tray\n    return [minutes, waiting]',
          'def delays(loads):\n    minutes = 0\n    waiting = 0\n    for load in loads:\n        if load:\n            minutes += max(load)\n            waiting += max(load) * len(load) - sum(load)\n    return [minutes, waiting]',
        ],
        wrong: [
          { code: 'def delays(loads):\n    minutes = 0\n    waiting = 0\n    for load in loads:\n        minutes += max(load)\n        for tray in load:\n            waiting += max(load) - tray\n    return [minutes, waiting]', slip: 'asks for the slowest tray in a load with no trays' },
          { code: 'def delays(loads):\n    minutes = 0\n    waiting = 0\n    for load in loads:\n        minutes = max(minutes, sum(load))\n        for tray in load:\n            waiting += max(load) - tray\n    return [minutes, waiting]', slip: 'adds up the trays of one load, though they bake together' },
          { code: 'def delays(loads):\n    minutes = 0\n    waiting = 0\n    for load in loads:\n        slowest = max(load, default=0)\n        minutes += slowest\n        for tray in load:\n            waiting = slowest - tray\n    return [minutes, waiting]', slip: 'keeps only the last tray\'s waiting and forgets the others' },
        ],
      },
      ask: 'Rolls wait for loaves and go cold. They rest. They go cold.',
      job: 'Trays in a load wait for the slowest one. Then the next load starts. An empty load takes `0`. Finish `delays(loads)`. `minutes` is the time for all loads. `waiting` is every tray\'s waiting added up.',
      given: { loads: 'for each load, the minutes per tray' },
      opener: {
        kind: 'leap',
        code: 'pages = [[2, 5], [], [6, 1]]\nclock = 0\nfor page in pages:\n    clock += max(page, default=0)\nprint(clock)',
        planks: ['8', '11', '14'],
        right: 1,
        why: 'Every page waits for its slower reader. The empty one waits for nobody.',
      },
      tell: ['Two people read one book. A page turns when both are done.', 'One read for 8 minutes, one for 6. Together it took 11.'],
      scrap: {
        code: 'cups = [2, 5, 3]\nfull = max(cups, default=0)\nfor cup in cups:\n    print(full - cup)\nprint(max([], default=0))',
        notes: [
          'One load at a time. Find the slowest tray in it and forget the other loads for a moment.',
          'A tray waits the slowest minus its own minutes. The slowest waits nothing. `default=0` is for an empty load.',
          'for load in ___:\n    slowest = max(load, default=___)\n    minutes += ___\n    for tray in load:\n        waiting += ___ - ___\nreturn [minutes, waiting]',
        ],
      },
      deep: 'If the ovens never had to meet, the longest single oven would decide. But here they meet after every load. So each load costs as much as its slowest tray, and that can be a different oven every time. Add up the slowest ones and you have the minutes. Add up all the gaps below them and you have the waiting.',
      done: 'Wasted minutes. Cooling. Wasted. It is called cooling.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'ovens([5, 3, 4, 2], 7)', want: 2 },
        { call: 'ovens([4, 4, 4], 6)', want: 3 },
        { call: 'ovens([3, 9], 8)', want: -1 },
        { call: 'ovens([], 5)', want: 0 },
        { call: 'ovens([2, 2, 4], 4)', want: 3 },
        { call: 'ovens([1, 2, 3], 10)', want: 1 },
      ],
      answers: [
        'def ovens(trays, limit):\n    if not trays:\n        return 0\n    for count in range(1, len(trays) + 1):\n        loads = [0] * count\n        for tray in trays:\n            loads[loads.index(min(loads))] += tray\n        if max(loads) <= limit:\n            return count\n    return -1',
        'def last(trays, count):\n    loads = [0] * count\n    for tray in trays:\n        spot = loads.index(min(loads))\n        loads[spot] += tray\n    return max(loads)\n\ndef ovens(trays, limit):\n    if trays == []:\n        return 0\n    if max(trays) > limit:\n        return -1\n    count = 1\n    while last(trays, count) > limit:\n        count += 1\n    return count',
      ],
      wrong: [
        { code: 'def ovens(trays, limit):\n    if not trays:\n        return 0\n    if max(trays) > limit:\n        return -1\n    return (sum(trays) + limit - 1) // limit', slip: 'shares out the minutes as if a tray could be cut in two' },
        { code: 'def ovens(trays, limit):\n    if not trays:\n        return 0\n    for count in range(1, len(trays) + 1):\n        loads = [0] * count\n        for tray in trays:\n            loads[loads.index(min(loads))] += tray\n        if max(loads) < limit:\n            return count\n    return -1', slip: 'calls it late when the last oven finishes right on the limit' },
        { code: 'def ovens(trays, limit):\n    if not trays:\n        return 0\n    for count in range(1, len(trays) + 1):\n        loads = [0] * count\n        for tray in sorted(trays)[::-1]:\n            loads[loads.index(min(loads))] += tray\n        if max(loads) <= limit:\n            return count\n    return -1', slip: 'puts the big trays in first instead of taking them in order' },
      ],
    },
    ask: 'Bread by the bell. Light every oven. And who carries the coal?',
    job: 'Each tray, in order, goes to the oven with the fewest minutes so far. Write `ovens(trays, limit)`. Return the fewest ovens that finish within `limit` minutes. If no number is enough: `-1`. No trays: `0`.',
    given: { trays: 'the minutes each tray needs, in order', limit: 'minutes until the bell' },
    done: 'The cat has taken the ovens we did not light.',
  },
  returns: [
    {
      who: 'A little sister',
      task: {
        mode: 'function',
        checks: [
          { call: 'all_done([["Bo", 3], ["Ana", 6], ["Bo", 4]])', want: 7 },
          { call: 'all_done([["Bo", 3], ["Ana", 8], ["Bo", 4]])', want: 8 },
          { call: 'all_done([["Cy", 1], ["Cy", 1], ["Cy", 1]])', want: 3 },
          { call: 'all_done([])', want: 0 },
          { call: 'all_done([["Al", 2], ["Di", 6], ["Al", 5], ["Ed", 1], ["Di", 3]])', want: 9 },
        ],
        answers: [
          'def all_done(chores):\n    minutes = {}\n    for name, time in chores:\n        minutes[name] = minutes.get(name, 0) + time\n    longest = 0\n    for name in minutes:\n        longest = max(longest, minutes[name])\n    return longest',
        ],
        wrong: [
          { code: 'def all_done(chores):\n    minutes = {}\n    for name, time in chores:\n        minutes[name] = time\n    return max(minutes.values(), default=0)', slip: 'keeps only the last chore of each person' },
          { code: 'def all_done(chores):\n    longest = 0\n    for name, time in chores:\n        longest = max(longest, time)\n    return longest', slip: 'waits for the longest chore, not for the person with the most' },
          { code: 'def all_done(chores):\n    total = 0\n    for name, time in chores:\n        total += time\n    return total', slip: 'adds everybody up, as if they took turns' },
        ],
      },
      ask: 'We play when everybody has done their jobs. When is that?',
      job: 'Each entry in `chores` is `[name, minutes]`. Everyone starts together and does their own chores one after another. Write `all_done(chores)`. It returns the minutes until the last person is done. No chores: `0`.',
      given: { chores: 'who does what, and for how long' },
      done: 'My brother is always last. So I went and helped.',
    },
    {
      who: 'A walking club',
      task: '66-parallel/b3',
      ask: 'At every bench we wait for each other. How long is that?',
      job: 'Each list in `hikers` is one walker\'s minutes, stretch by stretch. After each stretch all wait for the last one, then go on. Write `trail_time(hikers)`. Return the minutes for the whole trail. No walkers: `0`.',
      given: { hikers: 'one list for each walker, equally long' },
      done: 'Long. Nobody walked alone, though.',
    },
    {
      who: 'A house painter',
      task: {
        mode: 'function',
        list: true,
        checks: [
          { call: 'ready([3, 5, 2], [[], [], [0, 1]])', want: [3, 5, 7] },
          { call: 'ready([3, 5, 2], [[], [0], [0, 1]])', want: [3, 8, 10] },
          { call: 'ready([6, 1, 2], [[], [], [0, 1]])', want: [6, 1, 8] },
          { call: 'ready([4, 1, 1, 6], [[], [], [1], [2, 0]])', want: [4, 1, 2, 10] },
          { call: 'ready([2, 2, 2], [[], [], []])', want: [2, 2, 2] },
          { call: 'ready([1, 1, 1, 1], [[], [0], [1], [2]])', want: [1, 2, 3, 4] },
        ],
        answers: [
          'def ready(minutes, needs):\n    done = []\n    for i in range(len(minutes)):\n        start = 0\n        for job in needs[i]:\n            start = max(start, done[job])\n        done.append(start + minutes[i])\n    return done',
        ],
        wrong: [
          { code: 'def ready(minutes, needs):\n    done = []\n    for i in range(len(minutes)):\n        start = 0\n        for job in needs[i]:\n            start += done[job]\n        done.append(start + minutes[i])\n    return done', slip: 'adds up the jobs it waits for, though they ran side by side' },
          { code: 'def ready(minutes, needs):\n    done = []\n    for i in range(len(minutes)):\n        start = 0\n        for job in needs[i]:\n            start = max(start, minutes[job])\n        done.append(start + minutes[i])\n    return done', slip: 'forgets that those jobs had to wait too' },
          { code: 'def ready(minutes, needs):\n    done = []\n    for i in range(len(minutes)):\n        start = 0\n        for job in needs[i]:\n            start = done[job]\n        done.append(start + minutes[i])\n    return done', slip: 'waits only for the last job in the row' },
        ],
      },
      ask: 'I wait for the wall. The wall waits for the bricks.',
      job: 'Job `i` takes `minutes[i]`. It starts the moment every job in `needs[i]` is done, and those have lower numbers. Many jobs can run side by side. Write `ready(minutes, needs)`. Return when each job is done.',
      given: { minutes: 'how long each job takes', needs: 'for each job, what it waits for' },
      done: 'Dry, I said, and leaned on it. Blue elbow.',
    },
  ],
}
