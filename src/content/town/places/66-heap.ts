import type { Place } from '../../town'

export const place: Place = {
  id: '66-heap',
  name: 'The Mushroom Heap',
  kind: 'mushroom shed',
  features: ['a great pile of mushrooms, one at the very top and more in every row below', 'a low door only a child fits through', 'a tiny ladder leaning on the pile'],
  alive: 'the mushroom caps glow one after another and puff when stepped on',
  gift: 'bounce',
  owner: { name: 'Pia', look: { build: 'child', head: 'hood', extra: 'bag' }, habit: 'whispers to the smallest one, and tells you what it said' },
  idea: 'Keep the smallest on top without sorting',
  pays: { code: 'size = 1.8 - height / 20', says: 'The higher you climb, the smaller you are. Like in the heap.' },
  arrive: 'Shh. I am telling the smallest one a secret.',
  lit: 'Even the big ones whisper back. They have deep voices.',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'squashed([2, 6, 3, 4, 8, 1])', want: [4, 1] },
          { call: 'squashed([2, 3, 6, 4, 8, 7])', want: [] },
          { call: 'squashed([9, 1, 1])', want: [1, 1] },
          { call: 'squashed([3, 3, 3, 5])', want: [] },
          { call: 'squashed([1, 2, 3, 4, 5, 6, 7, 3])', want: [3] },
          { call: 'squashed([5])', want: [] },
        ],
        answers: [
          'def squashed(heap):\n    out = []\n    for i in range(1, len(heap)):\n        if heap[i] < heap[(i - 1) // 2]:\n            out.append(heap[i])\n    return out',
          'def squashed(heap):\n    return [heap[i] for i in range(1, len(heap)) if heap[i] < heap[(i - 1) // 2]]',
        ],
        wrong: [
          { code: 'def squashed(heap):\n    out = []\n    for i in range(1, len(heap)):\n        if heap[i] < heap[i - 1]:\n            out.append(heap[i])\n    return out', slip: 'looks at the one next door, not the one above' },
          { code: 'def squashed(heap):\n    out = []\n    for i in range(1, len(heap)):\n        if heap[i] < heap[i // 2]:\n            out.append(heap[i])\n    return out', slip: 'forgets to take 1 away before halving, so it looks at the wrong one' },
          { code: 'def squashed(heap):\n    out = []\n    for i in range(1, len(heap)):\n        if heap[i] <= heap[(i - 1) // 2]:\n            out.append(heap[i])\n    return out', slip: 'calls it squashed when both are the same size' },
        ],
      },
      ask: 'Small ones sit on top. Shh. Somebody underneath is squeaking.',
      job: '`heap` is the pile read row by row, top first, two under each. Whoever is smaller than the one right above gets squashed. Write `squashed(heap)`. Return the squashed sizes in list order.',
      given: { heap: 'mushroom sizes, the top one first' },
      opener: {
        kind: 'carry',
        code: 'row = "TAECHN"\ni = 5\nword = row[i]\nwhile i > 0:\n    i = (i - 1) // 2\n    word += row[i]\nprint(word)',
        stops: [
          { line: 5, visit: 1, pick: 'value', wrong: ['4', '3'] },
          { line: 6, visit: 1, pick: 'value', wrong: ["'NH'", "'NA'"] },
          { line: 4, visit: 3, pick: 'out' },
        ],
      },
      tell: ['Six letters stacked: T, then A E, then C H N. I climb.', 'The one above place `i` is always at `(i - 1) // 2`.'],
      scrap: {
        code: 'team = ["Ana", "Ben", "Cy", "Dee"]\nfor i in range(1, len(team)):\n    up = (i - 1) // 2\n    print(team[i], "is under", team[up])',
        notes: ['The top one has nobody above it. Start at place 1.', 'Take one away, halve it, drop the rest. That is who sits on your head.', 'for i in range(1, ___):\n    if heap[___] < heap[(___) // 2]:\n        ___'],
      },
      deep: 'Draw it. Place 0 on top. Under it 1 and 2. Under 1 come 3 and 4, under 2 come 5 and 6. The list never says who is above whom, the place number does. A pile where nobody is smaller than the one above is called a heap. The rows need no order from left to right.',
      done: 'Four and One. One says thank you. Four is sulking.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'add([2, 5, 3, 8], 4)', want: [2, 4, 3, 8, 5] },
          { call: 'add([2, 5, 3, 8], 1)', want: [1, 2, 3, 8, 5] },
          { call: 'add([1, 4, 6], 9)', want: [1, 4, 6, 9] },
          { call: 'add([], 7)', want: [7] },
          { call: 'add([1, 3, 2, 7, 8, 9, 5], 2)', want: [1, 2, 2, 3, 8, 9, 5, 7] },
        ],
        answers: [
          'def add(heap, size):\n    heap.append(size)\n    i = len(heap) - 1\n    while i > 0 and heap[i] < heap[(i - 1) // 2]:\n        up = (i - 1) // 2\n        heap[i], heap[up] = heap[up], heap[i]\n        i = up\n    return heap',
        ],
        wrong: [
          { code: 'def add(heap, size):\n    heap.append(size)\n    i = len(heap) - 1\n    up = (i - 1) // 2\n    if i > 0 and heap[i] < heap[up]:\n        heap[i], heap[up] = heap[up], heap[i]\n    return heap', slip: 'climbs one step and stops, even when it could go on' },
          { code: 'def add(heap, size):\n    heap.append(size)\n    heap.sort()\n    return heap', slip: 'sorts the whole pile, so everybody moves' },
          { code: 'def add(heap, size):\n    heap.append(size)\n    i = len(heap) - 1\n    while i > 0 and heap[i] < heap[i - 1]:\n        heap[i], heap[i - 1] = heap[i - 1], heap[i]\n        i -= 1\n    return heap', slip: 'pushes along the row instead of climbing up the pile' },
        ],
      },
      ask: 'A new one came. How high up does it get to sit?',
      job: 'Write `add(heap, size)`. Put `size` at the end of `heap`. As long as it is smaller than the one right above it, those two swap places. Then return the heap.',
      given: { heap: 'the pile, nobody squashed', size: 'the new mushroom' },
      opener: {
        kind: 'toy',
        code: 'asleep = [{{5|1..5}}, 5, 7, 8]\ncat = {{9|0..9}}\nstair = len(asleep)\nwhile stair > 0 and cat < asleep[(stair - 1) // 2]:\n    stair = (stair - 1) // 2\nprint("cat of size", cat, "on stair", stair)',
        goal: 'cat of size 4 on stair 1',
        ask: 'Get a cat of size 4 onto stair 1.',
      },
      tell: ['The cat climbs past anybody bigger. Then it lies down.', 'It only ever meets the ones straight above. Nobody else wakes up.'],
      scrap: {
        code: 'row = [2, 7, 5, 8]\nrow.append(3)\ni = len(row) - 1\nup = (i - 1) // 2\nif row[i] < row[up]:\n    row[i], row[up] = row[up], row[i]\n    i = up\nprint(row, i)',
        notes: ['New ones start at the end. I used to sort the whole pile every time. For years.', 'My scrap climbs one step. Yours has to keep climbing, so `if` will not do.', 'heap.append(___)\ni = len(heap) - 1\nwhile i > 0 and heap[i] < ___:\n    ___\n    i = ___\nreturn heap'],
      },
      deep: 'The new one goes at the end, because that is the only free place in a list. Then it asks the one above: are you bigger than me? If yes, they swap, and it asks again one row up. In a pile of a thousand it asks about ten times. Everybody it does not meet stays where they are.',
      done: 'It waved from the second row. I am nearly sure.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'take([1, 3, 2, 7, 4, 6, 8])', want: [2, 3, 6, 7, 4, 8] },
          { call: 'take([1, 2, 3, 7, 4, 6, 8])', want: [2, 4, 3, 7, 8, 6] },
          { call: 'take([1, 5])', want: [5] },
          { call: 'take([1, 2, 5, 3, 9])', want: [2, 3, 5, 9] },
          { call: 'take([1, 3, 3, 9, 8])', want: [3, 8, 3, 9] },
          { call: 'take([1, 2, 5, 4, 3, 7, 6, 8, 9, 3])', want: [2, 3, 5, 4, 3, 7, 6, 8, 9] },
        ],
        answers: [
          'def take(heap):\n    heap[0] = heap.pop()\n    i = 0\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if down + 1 < len(heap) and heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n    return heap',
        ],
        wrong: [
          { code: 'def take(heap):\n    return heap[1:]', slip: 'closes the gap by shuffling along, so everybody lands under somebody new' },
          { code: 'def take(heap):\n    heap[0] = heap.pop()\n    i = 0\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n    return heap', slip: 'always swaps with the left one, even when the right one is smaller' },
          { code: 'def take(heap):\n    heap[0] = heap.pop()\n    i = 0\n    while 2 * i + 2 < len(heap):\n        down = 2 * i + 1\n        if heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n    return heap', slip: 'overlooks somebody who has only one underneath' },
        ],
      },
      ask: 'The top one got picked for soup. Now there is a hole.',
      job: 'Write `take(heap)`. The last one replaces the top one. While somebody right under it is smaller, it swaps with the smaller of those two, or the left one if they are equal. Return the heap.',
      given: { heap: 'at least two, nobody squashed' },
      opener: {
        kind: 'leap',
        code: 'hats = [9, 4, 2, 7, 6]\ni = 0\ndown = 2 * i + 1\nif down + 1 < len(hats) and hats[down + 1] < hats[down]:\n    down += 1\nhats[i], hats[down] = hats[down], hats[i]\nprint(hats)',
        planks: ['[4, 9, 2, 7, 6]', '[2, 4, 6, 7, 9]', '[2, 4, 9, 7, 6]'],
        right: 2,
        why: 'The nine trades with the smaller of two. The others stay put.',
      },
      tell: ['A nine is on top. That will not last.', 'Under place `i` sits `2 * i + 1`. The next one too, if it exists.'],
      scrap: {
        code: 'row = [7, 3, 2, 8]\nfor i in [0, 1]:\n    down = 2 * i + 1\n    if down + 1 < len(row) and row[down + 1] < row[down]:\n        down += 1\n    print(row[i], "looks at", row[down])',
        notes: ['Fill the hole with the last one. It is too big up there, so it sinks.', 'Somebody may have one underneath, or none. Ask how long the list is before you look.', 'heap[0] = heap.pop()\ni = 0\nwhile ___ < len(heap):\n    down = ___\n    ...\n    if heap[i] <= heap[down]:\n        break\n    ...\nreturn heap'],
      },
      deep: 'Why the smaller of the two? Because whoever comes up will sit over the other one. If the bigger came up, the smaller would be squashed at once. So: find the smaller one below, compare, swap, go down there, look again. Stop when nobody below is smaller, or when there is nobody below.',
      done: 'No more hole. There was a next smallest all along.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'gone([1, 5, 2, 8, 6, 3, 4], 2)', want: [1, 5, 3, 8, 6, 4] },
        { call: 'gone([1, 5, 2, 8, 6, 3, 4], 3)', want: [1, 4, 2, 5, 6, 3] },
        { call: 'gone([2, 3], 1)', want: [2] },
        { call: 'gone([7], 0)', want: [] },
        { call: 'gone([1, 9, 2, 12, 10, 3, 4, 13, 14, 11, 15, 5], 7)', want: [1, 5, 2, 9, 10, 3, 4, 12, 14, 11, 15] },
        { call: 'gone([2, 3, 3, 7, 8], 0)', want: [3, 7, 3, 8] },
      ],
      starter: 'def sink(heap, i):\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if down + 1 < len(heap) and heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n\ndef gone(heap, i):\n    ',
      answers: [
        'def sink(heap, i):\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if down + 1 < len(heap) and heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n\ndef gone(heap, i):\n    last = heap.pop()\n    if i < len(heap):\n        heap[i] = last\n        while i > 0 and heap[i] < heap[(i - 1) // 2]:\n            up = (i - 1) // 2\n            heap[i], heap[up] = heap[up], heap[i]\n            i = up\n        sink(heap, i)\n    return heap',
        'def sink(heap, i):\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if down + 1 < len(heap) and heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n\ndef gone(heap, i):\n    if i == len(heap) - 1:\n        heap.pop()\n        return heap\n    heap[i] = heap.pop()\n    while i > 0 and heap[i] < heap[(i - 1) // 2]:\n        up = (i - 1) // 2\n        heap[i], heap[up] = heap[up], heap[i]\n        i = up\n    sink(heap, i)\n    return heap',
      ],
      wrong: [
        { code: 'def sink(heap, i):\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if down + 1 < len(heap) and heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n\ndef gone(heap, i):\n    last = heap.pop()\n    if i < len(heap):\n        heap[i] = last\n        sink(heap, i)\n    return heap', slip: 'only lets it sink, but it can be too small for that place' },
        { code: 'def sink(heap, i):\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if down + 1 < len(heap) and heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n\ndef gone(heap, i):\n    heap[i] = heap.pop()\n    while i > 0 and heap[i] < heap[(i - 1) // 2]:\n        up = (i - 1) // 2\n        heap[i], heap[up] = heap[up], heap[i]\n        i = up\n    sink(heap, i)\n    return heap', slip: 'forgets that the eaten one can be the last one' },
        { code: 'def sink(heap, i):\n    while 2 * i + 1 < len(heap):\n        down = 2 * i + 1\n        if down + 1 < len(heap) and heap[down + 1] < heap[down]:\n            down += 1\n        if heap[i] <= heap[down]:\n            break\n        heap[i], heap[down] = heap[down], heap[i]\n        i = down\n\ndef gone(heap, i):\n    heap.pop(i)\n    return heap', slip: 'closes the gap by shuffling along, so everybody lands under somebody new' },
      ],
    },
    ask: 'A snail had one for supper. From the middle. Naturally.',
    job: 'Write `gone(heap, i)`. The one at place `i` is eaten and the last one takes its place. Swap it up or down until nobody is squashed. `sink(heap, i)` does the way down. Return the heap.',
    given: { heap: 'the pile, before the snail', i: 'place of the eaten one, maybe last' },
    done: 'No squeaking. The snail says sorry with its mouth full.',
  },
  returns: [
    {
      who: 'An office clerk',
      task: {
        mode: 'function',
        checks: [
          { call: 'meet(7, 4)', want: 1 },
          { call: 'meet(2, 13)', want: 2 },
          { call: 'meet(5, 6)', want: 2 },
          { call: 'meet(3, 14)', want: 0 },
          { call: 'meet(11, 12)', want: 5 },
          { call: 'meet(8, 0)', want: 0 },
        ],
        answers: [
          'def meet(a, b):\n    while a != b:\n        if a > b:\n            a = (a - 1) // 2\n        else:\n            b = (b - 1) // 2\n    return a',
          'def meet(a, b):\n    bosses = [a]\n    while a > 0:\n        a = (a - 1) // 2\n        bosses.append(a)\n    while b not in bosses:\n        b = (b - 1) // 2\n    return b',
        ],
        wrong: [
          { code: 'def meet(a, b):\n    while a != b:\n        a = (a - 1) // 2\n        b = (b - 1) // 2\n    return a', slip: 'sends both up at once, even when one starts lower down' },
          { code: 'def meet(a, b):\n    while a != b:\n        if a > b:\n            a = a // 2\n        else:\n            b = b // 2\n    return a', slip: 'forgets to take 1 away before halving' },
          { code: 'def meet(a, b):\n    a = (a - 1) // 2\n    b = (b - 1) // 2\n    while a != b:\n        if a > b:\n            a = (a - 1) // 2\n        else:\n            b = (b - 1) // 2\n    return a', slip: 'leaves both desks at once, though one may be the answer' },
        ],
      },
      ask: 'Nobu took my chair. I took his lamp. Who decides?',
      job: 'Desk 0 is the top. Every desk has two under it, numbered row by row. Write `meet(a, b)`. Return the nearest desk above both. If one is above the other, return that one.',
      given: { a: 'my desk', b: "Nobu's desk" },
      done: 'Our boss at desk one, who then kept both.',
    },
    {
      who: 'A pebble collector',
      task: {
        mode: 'function',
        checks: [
          { call: 'second([1, 4, 2, 6, 5])', want: 2 },
          { call: 'second([1, 3, 4, 6, 5])', want: 3 },
          { call: 'second([8])', want: null },
          { call: 'second([2, 7])', want: 7 },
          { call: 'second([])', want: null },
          { call: 'second([5, 5, 9])', want: 5 },
        ],
        answers: [
          'def second(row):\n    if len(row) < 2:\n        return None\n    return min(row[1:3])',
          'def second(row):\n    if len(row) < 2:\n        return None\n    if len(row) == 2 or row[1] < row[2]:\n        return row[1]\n    return row[2]',
        ],
        wrong: [
          { code: 'def second(row):\n    if len(row) < 2:\n        return None\n    return row[1]', slip: 'takes the left one without looking at the right one' },
          { code: 'def second(row):\n    return min(row[1], row[2])', slip: 'looks for pebbles that are not there' },
        ],
      },
      ask: 'You can have the top one. Which is mine after that?',
      job: '`row` is a heap, smallest on top. Write `second(row)`. Return the smallest that is left once the top one is taken, or `None` when nothing is left. Only two pebbles can be it.',
      given: { row: 'pebble sizes, place 0 on top' },
      done: 'Small, grey, a bit crooked. I wanted it all along.',
    },
    {
      who: 'A bell hanger',
      task: {
        mode: 'function',
        checks: [
          { call: 'too_small([9, 3, 5, 6])', want: [1] },
          { call: 'too_small([2, 7, 9])', want: [0] },
          { call: 'too_small([9, 5, 6, 4, 5, 7])', want: [2] },
          { call: 'too_small([5, 5, 3])', want: [] },
          { call: 'too_small([])', want: [] },
          { call: 'too_small([1, 3, 4, 1, 9, 8])', want: [0, 1, 2] },
        ],
        answers: [
          'def too_small(row):\n    out = []\n    for i in range(len(row)):\n        for under in row[2 * i + 1:2 * i + 3]:\n            if row[i] < under and i not in out:\n                out.append(i)\n    return out',
          'def too_small(row):\n    out = []\n    for i in range(len(row)):\n        under = row[2 * i + 1:2 * i + 3]\n        if under and row[i] < max(under):\n            out.append(i)\n    return out',
        ],
        wrong: [
          { code: 'def too_small(row):\n    out = []\n    for i in range(1, len(row)):\n        if row[i] > row[(i - 1) // 2]:\n            out.append((i - 1) // 2)\n    return out', slip: 'writes a place down twice when both under it are bigger' },
          { code: 'def too_small(row):\n    out = []\n    for i in range(len(row)):\n        under = row[2 * i + 1:2 * i + 3]\n        if under and row[i] <= max(under):\n            out.append(i)\n    return out', slip: 'counts a bell the same size as one under it' },
          { code: 'def too_small(row):\n    out = []\n    for i in range(len(row)):\n        under = row[2 * i + 1:2 * i + 3]\n        if under and row[i] < max(under):\n            out.append(row[i])\n    return out', slip: 'returns the size of the bell, not its place' },
        ],
      },
      ask: 'Big bells hang above small ones. Somebody was tired.',
      job: '`row` is a heap the other way up: biggest on top, two under each. Write `too_small(row)`. Return the place of every bell that is smaller than one right under it, lowest place first.',
      given: { row: 'bell sizes, place 0 on top' },
      done: 'Place one. Ah. That was my evening shift.',
    },
  ],
}
