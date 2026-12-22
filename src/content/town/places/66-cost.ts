import type { Place } from '../../town'

export const place: Place = {
  id: '66-cost',
  name: 'The Toll Stairs',
  kind: 'toll house on a staircase',
  features: ['a stair that zigzags down the whole front, with a door on every landing', 'a brass counter over the entrance with worn number wheels', 'a coin bowl let down from the top window on a string'],
  alive: 'the counter clicks and each stair lights under a foot that is not there',
  gift: 'rope',
  owner: { name: 'Perpetua', look: { build: 'old', head: 'bun', extra: 'cane' }, habit: 'charges for wasted steps' },
  idea: 'Count the work and find the shorter way',
  pays: { code: 'n = steps\nwhile n > 1:\n    n = n // 2\n    ghosts = ghosts + 1', says: 'Walk twice as far and you get one more echo. Only one.' },
  arrive: 'Three knocks? I heard the first. That is three coins, please.',
  lit: 'Light on every stair. Tonight you may waste a few.',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'knocks(["Ana", "Bo", "Cy", "Dee", "Eve"], "Dee")', want: 4 },
          { call: 'knocks(["Ana", "Bo", "Cy", "Dee", "Eve"], "Zoe")', want: 5 },
          { call: 'knocks(["Bo", "Cy", "Bo"], "Bo")', want: 1 },
          { call: 'knocks([], "Ana")', want: 0 },
          { call: 'knocks(["Dee", "Cy", "Cy"], "Cy")', want: 2 },
        ],
        frame: 'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        count += « »\n        if «            »:\n            «     »\n    return count',
        answers: [
          'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        count += 1\n        if door == name:\n            break\n    return count',
          'def knocks(doors, name):\n    for i, door in enumerate(doors):\n        if door == name:\n            return i + 1\n    return len(doors)',
        ],
        wrong: [
          { code: 'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        if door == name:\n            break\n        count += 1\n    return count', slip: 'counts after looking, so the last knock is free' },
          { code: 'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        count += 1\n    return count', slip: 'finds the door and goes on knocking' },
          { code: 'def knocks(doors, name):\n    if name not in doors:\n        return 0\n    count = 0\n    for door in doors:\n        count += 1\n        if door == name:\n            return count', slip: 'charges nothing when nobody was found, after all that knocking' },
        ],
      },
      ask: 'The baker\'s boy knocked until he found Dee. I heard everything.',
      job: 'Somebody knocks on the `doors` in order and stops at `name`. Write `knocks(doors, name)`. It returns how many knocks that takes, the last one included. If `name` is not there, every door gets one.',
      given: { doors: 'who lives behind each, in order', name: 'who they are looking for' },
      opener: {
        kind: 'carry',
        code: 'looks = 0\nfor sock in ["red", "blue", "red"]:\n    looks += 1\n    if sock == "blue":\n        print("FOUND", looks)\nprint(looks)',
        stops: [
          { line: 5, pick: 'value' },
          { line: 6, pick: 'value' },
        ],
      },
      tell: ['Looking is work too. I count every look.', 'I had it after two, and I went on. Nobody said stop.'],
      scrap: {
        code: 'looks = 0\nfor coat in ["grey", "red", "green"]:\n    looks += 1\n    if coat == "red":\n        break\nprint(looks)',
        notes: [
          'The knock that finds them is a knock too. She always charged me for that one.',
          'Count first, then see who opened. When it is the right one, stop.',
          'count = 0\nfor ___ in ___:\n    count += ___\n    if ___ == ___:\n        ___\nreturn count',
        ],
      },
      deep: 'To say what something costs, choose one thing and count it. Here it is knocks. Each door costs one, before I know who lives there. In the same row, Ana costs one and Eve costs five. Worst of all is somebody who does not live here. Then I pay for every door.',
      done: 'Dee was not even at home. He still owes four.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'coins(4)', want: 6 },
          { call: 'coins(8)', want: 28 },
          { call: 'coins(2)', want: 1 },
          { call: 'coins(1)', want: 0 },
          { call: 'coins(0)', want: 0 },
          { call: 'coins(20)', want: 190 },
        ],
        answers: [
          'def coins(n):\n    total = 0\n    while n > 0:\n        n -= 1\n        total += n\n    return total',
          'def coins(n):\n    total = 0\n    for left in range(n):\n        total += left\n    return total',
          'def coins(n):\n    return n * (n - 1) // 2',
        ],
        wrong: [
          { code: 'def coins(n):\n    total = 0\n    while n > 0:\n        total += n\n        n -= 1\n    return total', slip: 'charges the one who has left as well' },
          { code: 'def coins(n):\n    return n - 1', slip: 'counts the first move and forgets there are more' },
          { code: 'def coins(n):\n    return n * (n - 1)', slip: 'charges as if the queue never got any shorter' },
        ],
      },
      ask: 'Twice the queue. I expected twice the coins. Look at this.',
      job: '`n` people queue on the stairs. The front one leaves without paying. Everybody behind moves down and pays one coin. Repeat until nobody is left. Write `coins(n)`. It returns all the coins together.',
      given: { n: 'how many are queueing at the start' },
      opener: {
        kind: 'leap',
        code: 'for rows in [3, 6]:\n    cups = 0\n    for row in range(1, rows + 1):\n        for spot in range(row):\n            cups += 1\n    print(cups)',
        planks: ['6\n12', '6\n21', '9\n36'],
        right: 1,
        why: 'Each new row is wider. Twice the rows, more than three times the cups.',
      },
      tell: ['A tower of cups. Row one has one, row two has two.', 'I touch every cup. The wide rows keep me busy.'],
      scrap: {
        code: 'logs = 0\nfor row in range(3, 0, -1):\n    print("row of", row)\n    logs += row\nprint(logs)',
        notes: [
          'Try it with four people and your fingers. Three move down. Then how many? Then how many?',
          'The one who leaves does not pay. So take one off the queue first, then add what is left.',
          'total = 0\nwhile ___ > 0:\n    n = n - ___\n    total += ___\nreturn total',
        ],
      },
      deep: 'With four people, three move, then two, then one, then nobody. That is six. With eight it is twenty-eight, not twelve. A longer queue moves more often, and more people move each time. Both grow, so the coins grow much faster than the queue. Ten times the people is about a hundred times the coins.',
      done: 'Twenty-eight? I said twelve. I need a deeper bowl.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'ways(9)', want: [9, 4] },
          { call: 'ways(1000)', want: [1000, 10] },
          { call: 'ways(8)', want: [8, 4] },
          { call: 'ways(7)', want: [7, 3] },
          { call: 'ways(1)', want: [1, 1] },
          { call: 'ways(0)', want: [0, 0] },
        ],
        answers: [
          'def ways(doors):\n    left = doors\n    count = 0\n    while left > 0:\n        count += 1\n        left = left // 2\n    return [doors, count]',
          'def ways(doors):\n    out = [doors, 0]\n    while doors > 0:\n        out[1] += 1\n        doors //= 2\n    return out',
        ],
        wrong: [
          { code: 'def ways(doors):\n    count = 0\n    while doors > 0:\n        count += 1\n        doors = doors // 2\n    return [doors, count]', slip: 'halves the number it still needs, so the first one ends at 0' },
          { code: 'def ways(doors):\n    left = doors\n    count = 0\n    while left > 1:\n        count += 1\n        left = left // 2\n    return [doors, count]', slip: 'never knocks on the last door left' },
          { code: 'def ways(doors):\n    left = doors\n    count = 0\n    while left > 0:\n        count += 1\n        left = left / 2\n    return [doors, count]', slip: 'halves without rounding, so there is always a bit of door left' },
        ],
      },
      ask: 'These doors go A to Z, so my sister starts halfway down.',
      job: 'Write `ways(doors)`. It returns two numbers in a list: one knock for each door, then the sister\'s way. She knocks once and keeps half the doors, rounded down, again and again, until none are left.',
      given: { doors: 'how many doors there are' },
      opener: {
        kind: 'toy',
        code: 'rope = {{100|100..1600|100}}\ncuts = 0\nwhile rope > 10:\n    rope = rope // 2\n    cuts += 1\nprint(cuts)',
        goal: '7',
        ask: 'Find a rope that takes seven cuts.',
      },
      tell: ['I halve it until ten or less is left.', 'Twice the rope is one more cut. One.'],
      scrap: {
        code: 'cake = 20\nleft = cake\nbites = 0\nwhile left > 1:\n    left = left // 2\n    bites += 1\nprint(cake, bites)',
        notes: [
          'You need the number of doors again at the end. So do not halve the only one you have.',
          'Three doors become one, and one becomes none. That last door gets a knock too.',
          'left = doors\ncount = 0\nwhile left > ___:\n    count += ___\n    left = left // ___\nreturn [___, ___]',
        ],
      },
      deep: 'The names go A to Z, so one knock in the middle tells her further up or further down. Half the doors are out of it. A thousand become five hundred, then two hundred and fifty. Twice as many doors costs one more knock. If the names were in a muddle, she would have to try them all.',
      done: 'Ten, for a thousand. Oh. That poor lamplighter\'s knees.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'owed(["Ana", "Bo", "Cy", "Dee", "Eve"], ["Eve", "Bo", "Dee"])', want: 6 },
        { call: 'owed(["Ana", "Bo", "Cy", "Dee", "Eve"], ["Ana", "Cy", "Bo"])', want: 0 },
        { call: 'owed(["Ana", "Bo", "Cy", "Dee"], ["Cy", "Cy", "Dee"])', want: 5 },
        { call: 'owed(["Ana", "Bo"], [])', want: 0 },
        { call: 'owed(["Ana"], ["Ana", "Ana"])', want: 0 },
        { call: 'owed(["Gus", "Hal", "Ida", "Jun", "Kit", "Lea"], ["Lea", "Gus", "Lea", "Jun"])', want: 11 },
      ],
      answers: [
        'def owed(doors, visits):\n    total = 0\n    for name in visits:\n        for i, door in enumerate(doors):\n            if door == name:\n                top = i + 1\n                bottom = len(doors) - i\n                if bottom < top:\n                    total += top - bottom\n    return total',
        'def knocks(doors, name):\n    count = 0\n    for door in doors:\n        count += 1\n        if door == name:\n            break\n    return count\n\ndef owed(doors, visits):\n    total = 0\n    for name in visits:\n        top = knocks(doors, name)\n        bottom = knocks(doors[::-1], name)\n        total += max(0, top - bottom)\n    return total',
      ],
      wrong: [
        { code: 'def owed(doors, visits):\n    total = 0\n    for name in visits:\n        top = doors.index(name) + 1\n        bottom = len(doors) - doors.index(name)\n        total += top - bottom\n    return total', slip: 'takes coins back for every night the top was shorter' },
        { code: 'def owed(doors, visits):\n    total = 0\n    for name in visits:\n        top = doors.index(name) + 1\n        bottom = len(doors) - doors.index(name) - 1\n        if bottom < top:\n            total += top - bottom\n    return total', slip: 'lets the bottom door be reached without a knock' },
        { code: 'def owed(doors, visits):\n    total = 0\n    for name in doors:\n        top = doors.index(name) + 1\n        bottom = len(doors) - doors.index(name)\n        if name in visits and bottom < top:\n            total += top - bottom\n    return total', slip: 'counts each door once, however often it was visited' },
      ],
    },
    ask: 'Count again, from the bottom. I charged the old lamplighter too much.',
    job: 'The lamplighter knocked from the top for each name in `visits`. If knocking from the bottom takes fewer, the difference goes back. Write `owed(doors, visits)`. It returns all the coins that go back, one per knock.',
    given: { doors: 'names from the top, all different', visits: 'who was looked for, night by night' },
    done: 'All of it is in an envelope. It says sorry.',
  },
  returns: [
    {
      who: 'An arm-wrestling referee',
      task: {
        mode: 'function',
        checks: [
          { call: 'rounds(8)', want: 3 },
          { call: 'rounds(5)', want: 3 },
          { call: 'rounds(1)', want: 0 },
          { call: 'rounds(3)', want: 2 },
          { call: 'rounds(100)', want: 7 },
          { call: 'rounds(9)', want: 4 },
        ],
        answers: [
          'def rounds(wrestlers):\n    count = 0\n    while wrestlers > 1:\n        wrestlers = (wrestlers + 1) // 2\n        count += 1\n    return count',
          'def rounds(wrestlers):\n    count = 0\n    while wrestlers > 1:\n        pairs = wrestlers // 2\n        wrestlers -= pairs\n        count += 1\n    return count',
        ],
        wrong: [
          { code: 'def rounds(wrestlers):\n    count = 0\n    while wrestlers > 1:\n        wrestlers = wrestlers // 2\n        count += 1\n    return count', slip: 'sends the one with nobody to meet home' },
          { code: 'def rounds(wrestlers):\n    return wrestlers - 1', slip: 'counts the matches, not the rounds' },
          { code: 'def rounds(wrestlers):\n    count = 0\n    while wrestlers > 0:\n        wrestlers = wrestlers // 2\n        count += 1\n    return count', slip: 'makes the winner wrestle once more, against nobody' },
        ],
      },
      ask: 'Winners go on, losers get soup. How long until somebody wins?',
      job: 'Write `rounds(wrestlers)`. In each round they meet in pairs, and the winners go on. Anybody with nobody to meet goes on too. It returns how many rounds it takes until one is left.',
      given: { wrestlers: 'how many begin, at least 1' },
      done: 'Seven bowls of soup, and one very tired arm.',
    },
    {
      who: 'A caretaker on his knees',
      task: '66-cost/b5',
      ask: "The key is on this floor. I can't see past a wall.",
      job: 'Write `sweep(rows)`. Check each row from the left. A wall is 1: count it, then go to the next row. The key is 2: count it, then stop. It returns how many squares were checked.',
      given: { rows: 'rows of squares, 0 is floor' },
      done: 'It was under my other knee the whole time.',
    },
    {
      who: 'A diary writer',
      task: {
        mode: 'function',
        checks: [
          { call: 'copies(5)', want: 7 },
          { call: 'copies(4)', want: 3 },
          { call: 'copies(1)', want: 0 },
          { call: 'copies(0)', want: 0 },
          { call: 'copies(8)', want: 7 },
          { call: 'copies(17)', want: 31 },
        ],
        answers: [
          'def copies(pages):\n    room = 1\n    copied = 0\n    while room < pages:\n        copied += room\n        room *= 2\n    return copied',
          'def copies(pages):\n    room = 1\n    copied = 0\n    for used in range(pages):\n        if used == room:\n            copied += used\n            room *= 2\n    return copied',
        ],
        wrong: [
          { code: 'def copies(pages):\n    room = 1\n    copied = 0\n    while room <= pages:\n        copied += room\n        room *= 2\n    return copied', slip: 'buys a new book although the last page still fits' },
          { code: 'def copies(pages):\n    room = 1\n    books = 0\n    while room < pages:\n        books += 1\n        room *= 2\n    return books', slip: 'counts the new books, not the copied pages' },
          { code: 'def copies(pages):\n    room = 1\n    copied = 0\n    while room < pages:\n        room *= 2\n        copied += room\n    return copied', slip: 'copies the empty pages of the new book too' },
        ],
      },
      ask: 'My diary is full. New book, and I copy everything. Again.',
      job: 'The first book holds one page. If the next page does not fit, she buys one twice as big and copies the old pages. Write `copies(pages)`. It returns how many pages she copied altogether.',
      given: { pages: 'how many pages she writes' },
      done: 'Five pages, and I copied seven. Nothing even happened Tuesday.',
    },
  ],
}
