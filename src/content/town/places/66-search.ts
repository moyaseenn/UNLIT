import type { Place } from '../../town'

export const place: Place = {
  id: '66-search',
  name: 'The Drawer Wall',
  kind: 'archive wall',
  features: ['ten thousand small brass drawers from floor to ceiling', 'a ladder on wheels that runs the whole width', 'a chalk mark for every drawer opened tonight'],
  alive: 'the ladder rolls along and drawers slide out one by one',
  gift: 'rope',
  owner: { name: 'Thandiwe', look: { build: 'tall', head: 'turban', extra: 'glasses' }, habit: 'never opens a drawer she does not have to' },
  idea: 'Close in on where something begins',
  pays: { code: 'jump = (jump + 18) // 2', says: 'Halfway between your jump and the highest jump there is.' },
  arrive: 'Ten thousand drawers. I open fourteen. On a bad day.',
  lit: 'Empty. Empty. And one very short pencil.',
  floors: [
    {
      task: {
        mode: 'function',
        frame: 'def slot(labels, ticket):\n    lo, hi = 0, «           »\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < ticket:\n            lo = «       »\n        else:\n            hi = «   »\n    return lo',
        checks: [
          { call: 'slot([2, 5, 5, 9], 5)', want: 1 },
          { call: 'slot([2, 5, 5, 9], 12)', want: 4 },
          { call: 'slot([2, 5, 5, 9], 6)', want: 3 },
          { call: 'slot([3, 7], 7)', want: 1 },
          { call: 'slot([7, 7, 7, 7, 7], 7)', want: 0 },
          { call: 'slot([], 2)', want: 0 },
          { call: 'slot(range(0, 2000000000, 2), 1200000001)', want: 600000001, label: 'A billion drawers, even numbers only' },
        ],
        answers: [
          'def slot(labels, ticket):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < ticket:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
          'def slot(labels, ticket):\n    lo = 0\n    hi = len(labels) - 1\n    best = len(labels)\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if labels[mid] >= ticket:\n            best = mid\n            hi = mid - 1\n        else:\n            lo = mid + 1\n    return best',
        ],
        wrong: [
          {
            code: 'def slot(labels, ticket):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] == ticket:\n            return mid\n        if labels[mid] < ticket:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
            slip: 'stops at the first match it touches, not the leftmost one',
          },
          {
            code: 'def slot(labels, ticket):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < ticket:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return lo',
            slip: 'moves `hi` one too far, past a drawer that could be the one',
          },
          {
            code: 'def slot(labels, ticket):\n    lo, hi = 0, len(labels) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < ticket:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
            slip: 'starts `hi` on the last drawer, so past the end never comes out',
          },
          {
            code: 'def slot(labels, ticket):\n    for i in range(len(labels)):\n        if labels[i] >= ticket:\n            return i\n    return len(labels)',
            slip: 'walks along the wall, and a billion drawers take until spring',
          },
        ],
        fills: [
          [['len(labels) - 1', '', ''], 'starts `hi` on the last drawer, so past the end never comes out'],
          [['labels', '', ''], 'puts the whole wall where the number of drawers belongs'],
          [['ticket', '', ''], 'searches as far as the number on the ticket, not the whole wall'],
          [['', 'mid', ''], 'keeps a drawer that is too small, and asks about it for ever'],
          [['', 'lo + 1', ''], 'only rules out one drawer at a time, and there are a billion'],
          [['', '', 'mid - 1'], 'moves `hi` one too far, past a drawer that could be the one'],
          [['', '', 'hi - 1'], 'only rules out one drawer at a time, and there are a billion'],
          [['', '', 'lo'], 'closes the search at once, though a drawer before it may fit too'],
        ],
      },
      ask: 'A new ticket. In front of which drawer does it go?',
      job: '`slot` returns the position of the first number in `labels` that is `ticket` or more. If there is none, `len(labels)`. The wall can have a billion drawers, so halve it.',
      given: { labels: 'the number on each drawer, rising', ticket: 'the number that wants a place' },
      opener: {
        kind: 'carry',
        code: 'lo, hi = 0, 8\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    print("open", mid)\n    hi = mid\nprint("nothing left")',
        stops: [
          { line: 3, visit: 2, pick: 'value' },
          { line: 2, visit: 4, pick: 'out' },
          { line: 2, visit: 5, pick: 'out' },
        ],
      },
      tell: ['`hi` is one past the end. I never open what it points at.', 'The middle has been opened, so `hi` can stand on it. No minus one.'],
      scrap: {
        code: 'ripe = [False, False, False, True, True]\nlo, hi = 0, len(ripe)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if ripe[mid]:\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)',
        notes: [
          'Two cases, not three. Big enough, or not yet. I kept writing the third one for years.',
          'Big enough could be the one, so put `hi` on it. Too small is out, so step `lo` past it.',
          'lo, hi = 0, len(___)\n...\n    lo = mid ___\nelse:\n    hi = ___',
        ],
      },
      deep: 'Think of the wall as two parts: too small on the left, big enough on the right. You want the line between them. A drawer that is too small pushes `lo` past it. A drawer that is big enough pulls `hi` onto it. When they meet they stand on the line, even if that is one past the last drawer.',
      picture: { as: 'row', of: 'labels', ends: true, marks: ['*'] },
      openPicture: { as: 'row', of: '0..7', ends: true, marks: ['mid'] },
      done: 'In front of the fives. I never opened the nine.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def start(labels):\n    ',
        checks: [
          { call: 'start([9, 12, 3, 5, 7])', want: 2 },
          { call: 'start([4, 6, 8])', want: 0 },
          { call: 'start([2, 3, 4, 5, 1])', want: 4 },
          { call: 'start([8, 1, 3, 5, 6, 7])', want: 1 },
          { call: 'start([3])', want: 0 },
          { setup: 'class Wall:\n    def __len__(self):\n        return 1000000000\n\n    def __getitem__(self, i):\n        return (range(1000000000)[i] + 400000000) % 1000000000', call: 'start(Wall())', want: 600000000, label: 'A billion drawers' },
        ],
        answers: [
          'def start(labels):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] > labels[-1]:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
          'def start(labels):\n    lo, hi = 0, len(labels) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] > labels[hi]:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
        ],
        wrong: [
          {
            code: 'def start(labels):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] >= labels[0]:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
            slip: 'compares with the first drawer, so a wall nobody moved comes out wrong',
          },
          {
            code: 'def start(labels):\n    lo, hi = 0, len(labels) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] > labels[-1]:\n            lo = mid + 1\n        else:\n            hi = mid - 1\n    return lo',
            slip: 'steps over a drawer that could be the lowest',
          },
          {
            code: 'def start(labels):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] > labels[-1]:\n            lo = mid + 1\n        else:\n            hi = mid\n    return labels[lo]',
            slip: 'gives the number on the drawer, not where the drawer is',
          },
          {
            code: 'def start(labels):\n    low = 0\n    for i in range(len(labels)):\n        if labels[i] < labels[low]:\n            low = i\n    return low',
            slip: 'opens every drawer to find the lowest, all billion of them',
          },
        ],
      },
      ask: 'After the flood they put the wall back. Wrong end first.',
      job: '`labels` rose from low to high, no two the same. Then a piece from the front went to the back, or nothing moved. Return the position of the lowest number. There can be a billion.',
      given: { labels: 'the numbers now, at least one' },
      opener: {
        kind: 'leap',
        code: 'hours = [9, 10, 11, 12, 1, 2, 3]\nfor place in [2, 5]:\n    print(hours[place] > hours[-1])',
        planks: ['True\nTrue', 'True\nFalse', 'False\nTrue'],
        right: 1,
        why: 'Up to the 12, every hour beats the last one. After it, none does.',
      },
      tell: ['The hours of one evening. I hold two of them against the last.', 'Ask all seven and you get yes, yes, yes, yes, no, no, no.'],
      scrap: {
        code: 'week = ["Thu", "Fri", "Sat", "Mon", "Tue"]\nlate = ["Thu", "Fri", "Sat"]\nlo, hi = 0, len(week)\nmid = (lo + hi) // 2\nif week[mid] in late:\n    lo = mid + 1\nelse:\n    hi = mid\nprint("Monday is in", week[lo:hi])',
        notes: [
          'Two rising pieces, one behind the other. You want the first drawer of the second piece.',
          'Which piece is the middle in? The last drawer knows. I asked the first one, and it lied to me.',
          'lo, hi = 0, ___\nwhile lo < hi:\n    mid = ___\n    if labels[mid] > labels[___]:\n        lo = ___\n    else:\n        hi = ___\nreturn ___',
        ],
      },
      deep: 'Every number in the first piece is higher than the last drawer of all. No number in the second piece is. So one comparison tells you which piece you are standing in, and which half can go. If nothing was moved, there is only the second piece, and it begins at 0. The first drawer cannot tell you that.',
      picture: { as: 'row', of: 'labels', ends: true, marks: ['*'] },
      openPicture: { as: 'row', of: 'hours', marks: ['place'] },
      done: 'So the wall begins behind the broom. Of all places.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def basket(stacks, most):\n    \n\ndef trips(stacks, size):\n    count = 0\n    for stack in stacks:\n        count += stack // size\n        if stack % size > 0:\n            count += 1\n    return count',
        checks: [
          { call: 'basket([3, 6, 7, 11], 8)', want: 4 },
          { call: 'basket([3, 6, 7, 11], 4)', want: 11 },
          { call: 'basket([5], 5)', want: 1 },
          { call: 'basket([4, 4, 4], 6)', want: 2 },
          { call: 'basket([30, 11, 23, 4, 20], 6)', want: 23 },
          { call: 'basket([1000000000, 3], 3)', want: 500000000, label: 'A stack with a billion papers' },
        ],
        answers: [
          'def basket(stacks, most):\n    lo, hi = 1, max(stacks)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if trips(stacks, mid) <= most:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo\n\ndef trips(stacks, size):\n    count = 0\n    for stack in stacks:\n        count += stack // size\n        if stack % size > 0:\n            count += 1\n    return count',
          'def trips(stacks, size):\n    count = 0\n    for stack in stacks:\n        count += stack // size\n        if stack % size > 0:\n            count += 1\n    return count\n\ndef basket(stacks, most):\n    lo, hi = 0, max(stacks)\n    while hi - lo > 1:\n        mid = (lo + hi) // 2\n        if trips(stacks, mid) > most:\n            lo = mid\n        else:\n            hi = mid\n    return hi',
        ],
        wrong: [
          {
            code: 'def basket(stacks, most):\n    lo, hi = 1, max(stacks)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if trips(stacks, mid) < most:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo\n\ndef trips(stacks, size):\n    count = 0\n    for stack in stacks:\n        count += stack // size\n        if stack % size > 0:\n            count += 1\n    return count',
            slip: 'says no to a basket that needs exactly `most` trips',
          },
          {
            code: 'def basket(stacks, most):\n    lo, hi = 1, max(stacks)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if trips(stacks, mid) <= most:\n            hi = mid\n        else:\n            lo = mid + 1\n    return mid\n\ndef trips(stacks, size):\n    count = 0\n    for stack in stacks:\n        count += stack // size\n        if stack % size > 0:\n            count += 1\n    return count',
            slip: 'returns the last size it tried, not where the two ends met',
          },
          {
            code: 'def basket(stacks, most):\n    size = 1\n    while trips(stacks, size) > most:\n        size += 1\n    return size\n\ndef trips(stacks, size):\n    count = 0\n    for stack in stacks:\n        count += stack // size\n        if stack % size > 0:\n            count += 1\n    return count',
            slip: 'tries every size from 1, and there are a billion sizes',
          },
        ],
      },
      ask: 'The wall is still damp. Everything moves tonight. How big a basket?',
      job: '`trips(stacks, size)`, already written, counts the trips for one basket size. Each trip takes from one stack only. Return the smallest size that needs `most` trips or fewer. A stack can have a billion papers.',
      given: { stacks: 'papers in each stack', most: 'the most trips, never fewer than stacks' },
      opener: {
        kind: 'toy',
        code: 'boats = 4\npeople = 30\nseats = {{3|1..12}}\nprint(seats * boats >= people)\nprint((seats - 1) * boats >= people)',
        goal: 'True\nFalse',
        ask: 'Make the first line True and the second one False.',
      },
      tell: ['Four boats, 30 people. Line two tries a boat one seat smaller.', 'Too small, too small, then enough. After that it stays enough.'],
      scrap: {
        code: 'lo, hi = 1, 30\nwhile lo < hi:\n    side = (lo + hi) // 2\n    if side * side >= 30:\n        hi = side\n    else:\n        lo = side + 1\nprint(lo, "tiles along each side")',
        notes: [
          'There is no row to look in this time. The sizes are the row.',
          'The tallest stack is a size that always works. Start `hi` there. Then ask the middle size: few enough trips?',
          'lo, hi = 1, max(___)\nwhile ___:\n    mid = ___\n    if trips(stacks, ___) <= ___:\n        ___\n    else:\n        ___\nreturn ___',
        ],
      },
      deep: 'Every size from 1 up is a drawer you could open. Opening it means asking `trips`. Small baskets need too many. From one size on it is few enough, and it stays so. You want that first one. Nobody needs a basket bigger than the tallest stack, so stop there. A billion sizes take about thirty questions.',
      picture: { as: 'row', of: 'stacks' },
      done: 'My sister keeps bread in one that size. Not tonight.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def rented(labels, renter):\n    ',
      checks: [
        { call: 'rented([3, 5, 5, 5, 9], 5)', want: [1, 3] },
        { call: 'rented([3, 5, 5, 5, 9], 6)', want: [] },
        { call: 'rented([4, 4], 9)', want: [] },
        { call: 'rented([], 8)', want: [] },
        { call: 'rented([7], 7)', want: [0, 0] },
        { call: 'rented([1, 6, 6], 6)', want: [1, 2] },
        { call: 'rented([2, 2, 2, 8], 2)', want: [0, 2] },
        { setup: 'class Wall:\n    def __len__(self):\n        return 1000000000\n\n    def __getitem__(self, i):\n        return range(1000000000)[i] // 400000000', call: 'rented(Wall(), 1)', want: [400000000, 799999999], label: 'One renter with 400 million drawers' },
      ],
      answers: [
        'def first(labels, number):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < number:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo\n\ndef rented(labels, renter):\n    begin = first(labels, renter)\n    after = first(labels, renter + 1)\n    if begin == after:\n        return []\n    return [begin, after - 1]',
        'def rented(labels, renter):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < renter:\n            lo = mid + 1\n        else:\n            hi = mid\n    if lo == len(labels) or labels[lo] != renter:\n        return []\n    begin = lo\n    hi = len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] <= renter:\n            lo = mid + 1\n        else:\n            hi = mid\n    return [begin, lo - 1]',
      ],
      wrong: [
        {
          code: 'def rented(labels, renter):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < renter:\n            lo = mid + 1\n        else:\n            hi = mid\n    if lo == len(labels) or labels[lo] != renter:\n        return []\n    begin = lo\n    while lo < len(labels) and labels[lo] == renter:\n        lo += 1\n    return [begin, lo - 1]',
          slip: 'halves to the first one, then walks to the last',
        },
        {
          code: 'def first(labels, number):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < number:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo\n\ndef rented(labels, renter):\n    begin = first(labels, renter)\n    after = first(labels, renter + 1)\n    if begin == after:\n        return []\n    return [begin, after]',
          slip: 'gives the drawer after the last one, which is somebody else',
        },
        {
          code: 'def first(labels, number):\n    lo, hi = 0, len(labels)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if labels[mid] < number:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo\n\ndef rented(labels, renter):\n    begin = first(labels, renter)\n    if labels[begin] != renter:\n        return []\n    return [begin, first(labels, renter + 1) - 1]',
          slip: 'opens a drawer past the end when the renter is higher than all',
        },
      ],
      list: true,
    },
    ask: 'The old lamplighter rented some. Paid every month. Which ones, please?',
    job: '`labels` goes from low to high. A renter can have many drawers. Return `[first, last]`, the positions of the first and last drawer of `renter`, or `[]` if there are none. There can be a billion.',
    given: { labels: 'whose drawer it is, by number', renter: 'the number of one renter' },
    picture: { as: 'row', of: 'labels', ends: true, marks: ['*'] },
    done: 'Three drawers, paid up for fifty years. Open the first.',
  },
  returns: [
    {
      who: 'A badge maker',
      task: {
        mode: 'function',
        starter: 'def missing(badges):\n    ',
        checks: [
          { call: 'missing([0, 1, 3, 4])', want: 2 },
          { call: 'missing([0, 1, 2])', want: 3 },
          { call: 'missing([1])', want: 0 },
          { call: 'missing([0, 1, 2, 3, 5])', want: 4 },
          { setup: 'class Belt:\n    def __len__(self):\n        return 1000000000\n\n    def __getitem__(self, i):\n        return range(1000000000)[i] + (i >= 819143319)', call: 'missing(Belt())', want: 819143319, label: 'A billion badges' },
        ],
        answers: [
          'def missing(badges):\n    lo, hi = 0, len(badges)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if badges[mid] == mid:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
        ],
        wrong: [
          {
            code: 'def missing(badges):\n    for i in range(len(badges)):\n        if badges[i] != i:\n            return i\n    return len(badges)',
            slip: 'looks at every badge, and there are a billion',
          },
          {
            code: 'def missing(badges):\n    lo, hi = 0, len(badges) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if badges[mid] == mid:\n            lo = mid + 1\n        else:\n            hi = mid\n    return lo',
            slip: 'starts `hi` on the last badge, so it never says the next one',
          },
        ],
      },
      ask: 'One number fell off the belt. I stamped a billion.',
      job: 'The badges count up from 0, in order, and one is missing. Return its number. If there is no gap, it is the one after the last. `badges` can hold a billion.',
      given: { badges: 'the badges that are left' },
      picture: { as: 'row', of: 'badges', ends: true, marks: ['*'] },
      done: 'Found it. I am wearing it.',
    },
    {
      who: 'A late traveler',
      task: {
        mode: 'function',
        starter: 'def nearest(times, goal):\n    ',
        checks: [
          { call: 'nearest([3, 8, 11, 16, 19], 10)', want: 11 },
          { call: 'nearest([3, 7], 5)', want: 3 },
          { call: 'nearest([9], 10)', want: 9 },
          { call: 'nearest([4, 4, 9], 1)', want: 4 },
          { call: 'nearest([2, 7, 11, 18], 8)', want: 7 },
          { setup: 'class Table:\n    def __len__(self):\n        return 1000000000\n\n    def __getitem__(self, i):\n        return 3 * range(1000000000)[i] + 1', call: 'nearest(Table(), 2000000000)', want: 1999999999, label: 'A billion buses' },
        ],
        answers: [
          'def nearest(times, goal):\n    lo, hi = 0, len(times)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if times[mid] < goal:\n            lo = mid + 1\n        else:\n            hi = mid\n    if lo == 0:\n        return times[0]\n    if lo == len(times) or goal - times[lo - 1] <= times[lo] - goal:\n        return times[lo - 1]\n    return times[lo]',
        ],
        wrong: [
          {
            code: 'def nearest(times, goal):\n    lo, hi = 0, len(times) - 1\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if times[mid] < goal:\n            lo = mid + 1\n        else:\n            hi = mid\n    return times[lo]',
            slip: 'takes the first bus from then on, and forgets the one before',
          },
          {
            code: 'def nearest(times, goal):\n    best = times[0]\n    for minute in times:\n        if abs(minute - goal) < abs(best - goal):\n            best = minute\n    return best',
            slip: 'reads the whole table, and there are a billion buses',
          },
        ],
      },
      ask: 'I do not mind early or late. I do mind waiting.',
      job: '`times` goes from early to late. Return the minute closest to `goal`. If two are equally close, return the earlier one. There can be a billion buses.',
      given: { times: 'one minute per bus, never empty', goal: 'when I want to go' },
      picture: { as: 'row', of: 'times', ends: true, marks: ['*'] },
      done: 'One minute. I brought a whole book for one minute.',
    },
    {
      who: 'A wedding cook',
      task: '66-search/b1',
      ask: 'Every oven is slow in its own way. When do we eat?',
      job: 'Oven `i` needs `ovens[i]` minutes for a tray. All bake together. Return the fewest whole minutes until `trays` whole trays are done. One oven alone would do, only slower. `trays` can be a billion.',
      given: { ovens: 'minutes per tray, oven by oven', trays: 'how many trays we need' },
      picture: { as: 'row', of: 'ovens' },
      done: 'Then they can stop looking at me and dance.',
    },
  ],
}
