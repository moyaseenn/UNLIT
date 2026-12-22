import type { Place } from '../../town'

export const place: Place = {
  id: '66-hashing',
  name: 'The Pigeonholes',
  kind: 'letter room',
  features: ['a round wall of small square holes, one letter in each', 'a stool on wheels worn to one side', 'a bench where one old man is always sitting'],
  alive: 'letters flick from hole to hole and a pigeon looks out of an empty one',
  gift: 'fan',
  owner: { name: 'Yevgenia', look: { build: 'small', head: 'bun', extra: 'glasses' }, habit: 'says taken before you have asked' },
  idea: 'Move along when the place is taken',
  pays: { code: 'spot = lit % 4\nwhile spot in [1, 2]:\n    spot += 1\nghosts = spot', says: 'One and two are taken. So no echoes, or three.' },
  arrive: 'Taken. That is habit. Taken. What did you want?',
  lit: 'He read it twice. He says it smells of oranges.',
  floors: [
    {
      task: {
        mode: 'function',
        frame: 'def post(holes, letter):\n    spot = «                   »\n    for step in range(len(holes)):\n        if «                   »:\n            holes[spot] = letter\n            break\n        spot = «                       »\n    return holes',
        checks: [
          { call: 'post([None, 1, 2, None, None], 6)', want: [null, 1, 2, 6, null] },
          { call: 'post([None, 1, None, None, 4], 9)', want: [9, 1, null, null, 4] },
          { call: 'post([None, None, None], 7)', want: [null, 7, null] },
          { call: 'post([4, 1, 2], 7)', want: [4, 1, 2], label: 'Every hole is taken' },
          { call: 'post([0, None], 2)', want: [0, 2], label: 'Letter number 0 is a letter too' },
          { call: 'post([3, 1, None, 7], 11)', want: [3, 1, 11, 7] },
        ],
        answers: [
          'def post(holes, letter):\n    spot = letter % len(holes)\n    for step in range(len(holes)):\n        if holes[spot] is None:\n            holes[spot] = letter\n            break\n        spot = (spot + 1) % len(holes)\n    return holes',
          'def post(holes, letter):\n    n = len(holes)\n    for step in range(n):\n        i = (letter + step) % n\n        if holes[i] is None:\n            holes[i] = letter\n            return holes\n    return holes',
        ],
        wrong: [
          { code: 'def post(holes, letter):\n    holes[letter % len(holes)] = letter\n    return holes', slip: 'pushes the letter in on top of the one that lives there' },
          { code: 'def post(holes, letter):\n    for i in range(letter % len(holes), len(holes)):\n        if holes[i] is None:\n            holes[i] = letter\n            break\n    return holes', slip: 'stops at the last hole and never goes round to 0' },
          { code: 'def post(holes, letter):\n    n = len(holes)\n    for step in range(n):\n        i = (letter + step) % n\n        if holes[i] is None:\n            holes[i] = letter\n    return holes', slip: 'forgets to stop, so one letter fills every empty hole' },
          { code: 'def post(holes, letter):\n    n = len(holes)\n    for step in range(n):\n        i = (letter + step) % n\n        if not holes[i]:\n            holes[i] = letter\n            break\n    return holes', slip: 'takes letter number 0 for an empty hole' },
        ],
        list: true,
      },
      ask: 'Taken. Taken. There is a hole somewhere, and I want it.',
      job: '`post` puts `letter` in hole `letter % len(holes)`. If that is taken, it tries the next one along, and hole 0 after the last. If all are taken, it changes nothing. It returns `holes`.',
      given: { holes: 'a letter number in each, or None', letter: 'the number of the new letter' },
      opener: {
        kind: 'carry',
        code: 'seats = ["Ana", None, None, "Bo"]\nspot = 7 % 4\nwhile seats[spot] is not None:\n    spot = (spot + 1) % 4\nprint("Cy sits at", spot)',
        stops: [
          { line: 2, pick: 'value' },
          { line: 4, pick: 'value' },
          { line: 3, visit: 3, pick: 'out' },
        ],
      },
      tell: ['Cy has number 7. I know where Cy should sit.', 'Taken, so one along. After the last seat comes the first.'],
      scrap: {
        code: 'cups = ["full", "", "full", "full"]\nspot = 2\nfor step in range(4):\n    if cups[spot] == "":\n        cups[spot] = "tea"\n        break\n    spot = (spot + 1) % 4\nprint(cups)',
        notes: [
          'Three things to say. Where it begins, when a hole is free, and where the next hole is.',
          'If it is `None`, fill it and stop. If not, go one along, with `%` for the corner.',
          'spot = letter % ___\n...\n    if holes[___] is ___:\n        ...\n    spot = (___ + 1) % ___',
        ],
      },
      deep: 'One hole holds one letter. The remainder says where a letter would like to live. If somebody is there, it moves in with the next empty hole along. The last hole has a neighbor too: `(spot + 1) % len(holes)` turns one past the end into 0. After one full round you have seen them all, so stop.',
      picture: { as: 'row', of: 'holes', flat: true, marks: ['*'] },
      openPicture: { as: 'row', of: 'seats', flat: true, marks: ['spot'] },
      done: 'Not taken. I have to sit down for a moment.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def tried(holes, letter):\n    ',
        checks: [
          { call: 'tried([None, 6, 11, 3, None], 11)', want: [1, 2] },
          { call: 'tried([None, 6, 11, None, 16], 16)', want: [1, 2, 3] },
          { call: 'tried([5, 1, 2, None, 4], 9)', want: [4, 0, 1, 2, 3] },
          { call: 'tried([3, 1, 2], 4)', want: [1, 2, 0], label: 'A full wall, and it is not there' },
          { call: 'tried([None], 8)', want: [0] },
          { call: 'tried([None, 7, None], 7)', want: [1] },
        ],
        answers: [
          'def tried(holes, letter):\n    n = len(holes)\n    out = []\n    for step in range(n):\n        i = (letter + step) % n\n        out.append(i)\n        if holes[i] is None or holes[i] == letter:\n            break\n    return out',
          'def tried(holes, letter):\n    spot = letter % len(holes)\n    out = [spot]\n    while holes[spot] is not None and holes[spot] != letter and len(out) < len(holes):\n        spot = (spot + 1) % len(holes)\n        out.append(spot)\n    return out',
        ],
        wrong: [
          { code: 'def tried(holes, letter):\n    n = len(holes)\n    out = []\n    for step in range(n):\n        i = (letter + step) % n\n        out.append(i)\n        if holes[i] == letter:\n            break\n    return out', slip: 'walks on past an empty hole' },
          { code: 'def tried(holes, letter):\n    n = len(holes)\n    out = []\n    for step in range(n):\n        i = (letter + step) % n\n        if holes[i] is None:\n            break\n        out.append(i)\n        if holes[i] == letter:\n            break\n    return out', slip: 'leaves out the empty hole, though it did look in it' },
          { code: 'def tried(holes, letter):\n    out = []\n    for i in range(len(holes)):\n        out.append(i)\n        if holes[i] is None or holes[i] == letter:\n            break\n    return out', slip: 'starts at hole 0 every time, not where the letter belongs' },
        ],
        list: true,
      },
      ask: 'An old man asks for his letter every evening. I say no.',
      job: 'Look for `letter`. Start at hole `letter % len(holes)` and go along, 0 after the last. Stop when you find `letter` or `None`, or after one round. Return the holes you looked in, the last one too.',
      given: { holes: 'a letter number in each, or None', letter: 'the letter somebody asks for' },
      opener: {
        kind: 'leap',
        code: 'row = [None, 5, None, 9]\nspot = 9 % 4\nwhile row[spot] is not None and row[spot] != 9:\n    spot += 1\nprint(row[spot])',
        planks: ['9', '5', 'None'],
        right: 2,
        why: 'An empty hole ends the search. I never got as far as 9.',
      },
      tell: ['I am looking for 9. It is there. You can see it.', 'Empty says: nobody ever had to walk past me. So I stop.'],
      scrap: {
        code: 'bench = ["Lu", "Ana", "Kai", None]\nspot = 1\nseen = []\nwhile bench[spot] is not None and bench[spot] != "Bo":\n    seen.append(bench[spot])\n    spot = (spot + 1) % 4\nprint(seen, "then", bench[spot])',
        notes: [
          'It is the same walk as putting a letter in. Same start, same direction, same corner.',
          'Write the hole down first, then look. Two things end it early: the letter, or nothing.',
          'out = []\nfor step in range(___):\n    i = (letter + ___) % ___\n    out.append(___)\n    if holes[i] is ___ or holes[i] == ___:\n        break\nreturn out',
        ],
      },
      deep: 'A letter that found its hole taken went to the next empty one. So to find it, walk the way it walked. If you come to an empty hole, the letter would have moved in there. It did not, so it was never here. That is why you may stop early, and need not look through the whole wall.',
      picture: { as: 'row', of: 'holes', flat: true, marks: ['*'] },
      openPicture: { as: 'row', of: 'row', flat: true, marks: ['spot'] },
      done: 'Hole three was empty, so I stopped. I always stop.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def collect(holes, letters):\n    \n\ndef tried(holes, letter):\n    looked = []\n    for step in range(len(holes)):\n        spot = (letter + step) % len(holes)\n        looked.append(spot)\n        if holes[spot] is None or holes[spot] == letter:\n            break\n    return looked',
        checks: [
          { call: 'collect([None, 6, 11, 16, None], [11])', want: [null, 6, 'X', 16, null] },
          { call: 'collect([None, 6, 11, 16, None], [11, 16])', want: [null, 6, 'X', 'X', null] },
          { call: 'collect([None, 6, None, 16, None], [16])', want: [null, 6, null, 16, null], label: 'There is a gap in the way' },
          { call: 'collect([8, "X", 2, 7], [7, 8])', want: ['X', 'X', 2, 'X'] },
          { call: 'collect(["X", "X", 5], [3])', want: ['X', 'X', 5], label: 'No empty hole anywhere' },
          { call: 'collect([9, 14, None, None, 4], [4, 14, 9])', want: ['X', 'X', null, null, 'X'] },
        ],
        answers: [
          'def tried(holes, letter):\n    looked = []\n    for step in range(len(holes)):\n        spot = (letter + step) % len(holes)\n        looked.append(spot)\n        if holes[spot] is None or holes[spot] == letter:\n            break\n    return looked\n\ndef collect(holes, letters):\n    for letter in letters:\n        spot = tried(holes, letter)[-1]\n        if holes[spot] == letter:\n            holes[spot] = "X"\n    return holes',
          'def tried(holes, letter):\n    looked = []\n    for step in range(len(holes)):\n        spot = (letter + step) % len(holes)\n        looked.append(spot)\n        if holes[spot] is None or holes[spot] == letter:\n            break\n    return looked\n\ndef collect(holes, letters):\n    for letter in letters:\n        for spot in tried(holes, letter):\n            if holes[spot] == letter:\n                holes[spot] = "X"\n    return holes',
        ],
        wrong: [
          {
            code: 'def tried(holes, letter):\n    looked = []\n    for step in range(len(holes)):\n        spot = (letter + step) % len(holes)\n        looked.append(spot)\n        if holes[spot] is None or holes[spot] == letter:\n            break\n    return looked\n\ndef collect(holes, letters):\n    for letter in letters:\n        spot = tried(holes, letter)[-1]\n        if holes[spot] == letter:\n            holes[spot] = None\n    return holes',
            slip: 'leaves `None` behind, so the letters after it are lost',
          },
          {
            code: 'def tried(holes, letter):\n    looked = []\n    for step in range(len(holes)):\n        spot = (letter + step) % len(holes)\n        looked.append(spot)\n        if holes[spot] is None or holes[spot] == letter:\n            break\n    return looked\n\ndef collect(holes, letters):\n    for letter in letters:\n        spot = tried(holes, letter)[-1]\n        holes[spot] = "X"\n    return holes',
            slip: 'marks the last hole without looking whether the letter is in it',
          },
          {
            code: 'def tried(holes, letter):\n    looked = []\n    for step in range(len(holes)):\n        spot = (letter + step) % len(holes)\n        looked.append(spot)\n        if holes[spot] is None or holes[spot] == letter:\n            break\n    return looked\n\ndef collect(holes, letters):\n    for letter in letters:\n        spot = tried(holes, letter)[0]\n        if holes[spot] == letter:\n            holes[spot] = "X"\n    return holes',
            slip: 'looks only in the first hole, where the letter wanted to live',
          },
          {
            code: 'def tried(holes, letter):\n    looked = []\n    for step in range(len(holes)):\n        spot = (letter + step) % len(holes)\n        looked.append(spot)\n        if holes[spot] is None or holes[spot] == letter:\n            break\n    return looked\n\ndef collect(holes, letters):\n    for letter in letters:\n        if letter in holes:\n            holes[holes.index(letter)] = "X"\n    return holes',
            slip: 'looks through the whole wall, past the empty holes too',
          },
        ],
        list: true,
      },
      ask: 'I hand out one letter, and a different one goes missing.',
      job: '`tried(holes, letter)`, already there, gives the holes a search looks in. It walks past `"X"`. For each of `letters`, if the search ends on that letter, put `"X"` in its hole. Return `holes`.',
      given: { holes: 'letter numbers, None empty, "X" handed out', letters: 'the letters handed out, one by one' },
      opener: {
        kind: 'toy',
        code: 'row = ["Ana", {{""|"","X","Bo"}}, {{""|"","X","Cy"}}, "Di"]\nspot = 0\nwhile row[spot] != "" and row[spot] != "Di":\n    if row[spot] != "X":\n        print(row[spot])\n    spot += 1\nprint("stopped at", spot)',
        goal: 'Ana\nCy\nstopped at 3',
        ask: 'Bo has moved out. Get me past Cy to Di.',
      },
      tell: ['I call at each door until I come to Di or an empty one.', 'Empty stops me. An X says somebody was here, so I walk on.'],
      scrap: {
        code: 'doors = ["Ana", "X", "Bo", None, "Cy"]\nfor name in doors:\n    if name is None:\n        print("stop")\n        break\n    if name == "X":\n        print("moved out, walk on")\n    else:\n        print(name)',
        notes: [
          'For a year I emptied holes and wondered where the post went. I had cut the path.',
          '`tried` does the walking. You need the hole where it ended, and one look at what is in it.',
          'for letter in ___:\n    spot = tried(holes, letter)[___]\n    if holes[___] == ___:\n        holes[spot] = ___\nreturn holes',
        ],
      },
      deep: 'Say 6, 11 and 16 all wanted hole 1, so they sit in 1, 2 and 3. Hand out 11 and leave the hole empty. Now a search for 16 stops at hole 2 and says it never came. An `"X"` keeps the path open. It means empty today, but people walked past here once.',
      picture: { as: 'row', of: 'holes', flat: true, marks: ['*'] },
      openPicture: { as: 'row', of: 'row', flat: true, marks: ['spot'] },
      done: 'So all this time, the letters were behind the gaps.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def lost(rack):\n    ',
      checks: [
        { call: 'lost([None, 6, None, 16, 3])', want: [16] },
        { call: 'lost([None, 6, "X", 16, None])', want: [] },
        { call: 'lost([None, 6, "X", None, 16])', want: [16] },
        { call: 'lost([5, 10, None, 15, 20])', want: [15, 20] },
        { call: 'lost([None, 4, "X", 8, 1])', want: [4] },
        { call: 'lost([3, 7, 11])', want: [], label: 'A full wall' },
        { call: 'lost([None, None, 7, 5, 0])', want: [5, 0] },
        { call: 'lost([None, None, None])', want: [] },
      ],
      answers: [
        'def lost(rack):\n    n = len(rack)\n    missed = []\n    for i in range(n):\n        letter = rack[i]\n        if letter is None or letter == "X":\n            continue\n        spot = letter % n\n        while rack[spot] is not None and rack[spot] != letter:\n            spot = (spot + 1) % n\n        if rack[spot] is None:\n            missed.append(letter)\n    return missed',
        'def found(rack, letter):\n    for step in range(len(rack)):\n        spot = (letter + step) % len(rack)\n        if rack[spot] is None:\n            return False\n        if rack[spot] == letter:\n            return True\n    return False\n\ndef lost(rack):\n    return [b for b in rack if b is not None and b != "X" and not found(rack, b)]',
      ],
      wrong: [
        {
          code: 'def lost(rack):\n    missed = []\n    for i in range(len(rack)):\n        letter = rack[i]\n        if letter is None or letter == "X":\n            continue\n        if letter % len(rack) != i:\n            missed.append(letter)\n    return missed',
          slip: 'calls a letter lost when it only moved along',
        },
        {
          code: 'def lost(rack):\n    n = len(rack)\n    missed = []\n    for letter in rack:\n        if letter is None or letter == "X":\n            continue\n        spot = letter % n\n        while rack[spot] is not None and rack[spot] != "X" and rack[spot] != letter:\n            spot = (spot + 1) % n\n        if rack[spot] != letter:\n            missed.append(letter)\n    return missed',
          slip: 'stops at an `X`, though people walked past there',
        },
        {
          code: 'def lost(rack):\n    missed = []\n    for letter in rack:\n        if letter is None or letter == "X":\n            continue\n        for spot in range(letter % len(rack), len(rack)):\n            if rack[spot] is None:\n                missed.append(letter)\n                break\n            if rack[spot] == letter:\n                break\n    return missed',
          slip: 'stops at the last hole and never goes round to 0',
        },
      ],
      list: true,
    },
    ask: 'Every letter I said was not here. Find them for me.',
    job: 'A search for letter `b` starts at hole `b % len(rack)` and goes along, 0 after the last. It passes `"X"` and stops at `None`. Return the letters in `rack` that it cannot find, left to right.',
    given: { rack: 'letter numbers, None empty, "X" handed out' },
    picture: { as: 'row', of: 'rack', flat: true, marks: ['*'] },
    done: 'I told him no for a year. It was here.',
  },
  returns: [
    {
      who: 'A dinner host',
      task: {
        mode: 'function',
        starter: 'def clash(guests, chairs):\n    ',
        checks: [
          { call: 'clash([5, 2, 9, 6], 4)', want: [5, 9] },
          { call: 'clash([4, 4, 3, 5], 3)', want: [] },
          { call: 'clash([2, 3, 6, 5], 3)', want: [3, 6] },
          { call: 'clash([0, 0, 2], 2)', want: [0, 2] },
          { call: 'clash([4, 3], 1)', want: [4, 3] },
          { call: 'clash([], 3)', want: [] },
        ],
        answers: [
          'def clash(guests, chairs):\n    seated = {}\n    for guest in guests:\n        chair = guest % chairs\n        if chair in seated and seated[chair] != guest:\n            return [seated[chair], guest]\n        seated[chair] = guest\n    return []',
          'def clash(guests, chairs):\n    seated = [None] * chairs\n    for guest in guests:\n        chair = guest % chairs\n        if seated[chair] is None:\n            seated[chair] = guest\n        elif seated[chair] != guest:\n            return [seated[chair], guest]\n    return []',
        ],
        wrong: [
          {
            code: 'def clash(guests, chairs):\n    seated = {}\n    for guest in guests:\n        chair = guest % chairs\n        if chair in seated:\n            return [seated[chair], guest]\n        seated[chair] = guest\n    return []',
            slip: 'thinks a guest can be in their own way',
          },
          {
            code: 'def clash(guests, chairs):\n    for i in range(len(guests)):\n        for other in guests[i + 1:]:\n            if other != guests[i] and other % chairs == guests[i] % chairs:\n                return [guests[i], other]\n    return []',
            slip: 'goes guest by guest, so a later pair can come out first',
          },
        ],
        list: true,
      },
      ask: 'Two guests, one chair. I want to know before they do.',
      job: 'Guest `g` sits on chair `g % chairs`. Read `guests` in order. As soon as two different guests meet at one chair, return both, the earlier one first. If nobody meets, return `[]`.',
      given: { guests: 'guest numbers, as they arrive', chairs: 'how many chairs' },
      picture: { as: 'row', of: ['guests', '*'], flat: true },
      done: 'Those two? I will put the big cake between them.',
    },
    {
      who: 'A tulip grower',
      task: '66-hashing/b2',
      ask: 'Every packet has its drawer. Hardly any of them live there.',
      job: 'Packet `p` belongs in drawer `p % len(drawers)`. If that was taken it moved along drawer by drawer, 0 after the last. Return how far the packet that moved most had to go, `0` if none did.',
      given: { drawers: 'where each packet is, None is empty' },
      picture: { as: 'row', of: 'drawers', flat: true, marks: ['*'] },
      done: 'No wonder it never came up. Three drawers from home!',
    },
    {
      who: 'A harbor master',
      task: {
        mode: 'function',
        starter: 'def share(boats, piers):\n    ',
        checks: [
          { call: 'share([2, 5, 8, 4], 3)', want: [1, 1, 2] },
          { call: 'share([4, 0, 0], 2)', want: [2, 1] },
          { call: 'share([0, 0, 0, 1, 1], 3)', want: [2, 2, 1] },
          { call: 'share([7, 7, 7], 1)', want: [3] },
          { call: 'share([], 2)', want: [0, 0] },
          { call: 'share([3, 7, 11, 0], 4)', want: [1, 1, 0, 2] },
        ],
        answers: [
          'def share(boats, piers):\n    count = [0] * piers\n    for boat in boats:\n        home = boat % piers\n        other = (home + 1) % piers\n        if count[other] < count[home]:\n            count[other] += 1\n        else:\n            count[home] += 1\n    return count',
        ],
        wrong: [
          {
            code: 'def share(boats, piers):\n    count = [0] * piers\n    for boat in boats:\n        home = boat % piers\n        other = (home + 1) % piers\n        if count[other] <= count[home]:\n            count[other] += 1\n        else:\n            count[home] += 1\n    return count',
            slip: 'sends a boat on when both piers are equally full',
          },
          {
            code: 'def share(boats, piers):\n    count = [0] * piers\n    for boat in boats:\n        count[boat % piers] += 1\n    return count',
            slip: 'ties every boat up at its own pier, however full',
          },
          {
            code: 'def share(boats, piers):\n    count = [0] * piers\n    for boat in boats:\n        home = boat % piers\n        if home + 1 < piers and count[home + 1] < count[home]:\n            count[home + 1] += 1\n        else:\n            count[home] += 1\n    return count',
            slip: 'thinks nothing comes after the last pier',
          },
        ],
        list: true,
      },
      ask: 'They all want the same pier. The next one is right there.',
      job: 'Boat `b` belongs at pier `b % piers`. If the next pier, 0 after the last, has fewer boats, it goes there. Otherwise it stays at its own. Return how many boats lie at each pier.',
      given: { boats: 'boat numbers, in the order they come', piers: 'how many piers, all empty at first' },
      picture: { as: 'row', of: '*' },
      done: 'One, one and two. The two are not speaking.',
    },
  ],
}
