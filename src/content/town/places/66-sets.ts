import type { Place } from '../../town'

export const place: Place = {
  id: '66-sets',
  name: 'The Echo Catcher',
  kind: 'echo house',
  features: ['shelf upon shelf of corked glass jars, each with one sound in it', 'a brass horn as wide as a door, pointing down the well', 'thick curtains over every window'],
  alive: 'the jars hum, one note each, and together they make a chord',
  gift: 'music',
  owner: { name: 'Silvan', look: { build: 'tall', head: 'hood', extra: 'shawl' }, habit: 'never uses a word twice in a sentence' },
  idea: 'Keep one of each and spot newcomers',
  pays: { code: 'if near in {"The Bucket Chain", "The Toll Stairs"}:\n    glow = "jade"', says: 'Two doors in one jar. At either of them you turn jade.' },
  arrive: 'Hush. Every sound gets one jar here. Yours was a sniff.',
  lit: 'All my jars, singing. I said goodnight back, in case.',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'echoes(["clink", "drip", "clink", "clink", "clink"])', want: 3 },
          { call: 'echoes(["drip", "drip", "boom", "boom"])', want: 2 },
          { call: 'echoes(["hum", "tap", "hum", "tap"])', want: 2 },
          { call: 'echoes(["boom", "hiss", "creak"])', want: 0 },
          { call: 'echoes([])', want: 0 },
        ],
        frame: 'def echoes(heard):\n    return len(«     ») - len(«          »)',
        answers: [
          'def echoes(heard):\n    return len(heard) - len(set(heard))',
          'def echoes(heard):\n    jar = set()\n    count = 0\n    for sound in heard:\n        if sound in jar:\n            count += 1\n        jar.add(sound)\n    return count',
        ],
        wrong: [
          { code: 'def echoes(heard):\n    return len(set(heard))', slip: 'counts the real ones, not the echoes' },
          { code: 'def echoes(heard):\n    return len(heard) - 1', slip: 'thinks there was only one real sound' },
          { code: 'def echoes(heard):\n    return len(heard) - set(heard)', slip: 'takes a whole jar away from a number' },
        ],
      },
      ask: 'Forty jars, and all I dropped was one spoon.',
      job: 'The first of each sound is real. Every time it comes again, that is an echo. Write `echoes(heard)`. It returns how many of the sounds in `heard` were echoes.',
      given: { heard: 'every sound, in the order it came' },
      opener: {
        kind: 'carry',
        code: 'coins = [5, 2, 5, 5]\nbowl = set(coins)\nprint(len(coins))\nprint(len(bowl))',
        stops: [
          { line: 2, pick: 'value' },
          { line: 4, pick: 'value' },
        ],
      },
      tell: ['A set has room for one of each. No more.', 'Throw in another 5. I look inside, and nothing changes.'],
      scrap: {
        code: 'stamps = ["star", "moon", "star", "sun"]\nbook = set(stamps)\nprint(len(stamps))\nprint(len(book))\nprint("moon" in book)',
        notes: [
          'Count everything that came in. Then count again without the doubles.',
          '`set` takes a list and keeps one of each. `len` works on both.',
          'return len(___) - len(___(___))',
        ],
      },
      deep: 'A set is like a list that will not take doubles. Give it the same thing a hundred times and there is still one in there. It pays for that by forgetting the order, so it has no place 0. What it does very fast is tell you whether something is inside.',
      done: 'That spoon answered itself three times. I was almost jealous.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'trusted(["drip", "creak", "boom"], ["boom", "hiss"], ["creak", "hum"])', want: ['boom', 'creak'] },
          { call: 'trusted(["drip", "drip", "tap"], ["tap"], ["hum"])', want: ['tap'] },
          { call: 'trusted(["hum"], ["hum", "pop"], ["pop", "hum"])', want: ['hum', 'pop'] },
          { call: 'trusted([], ["tap", "boom"], ["tap"])', want: ['tap'] },
          { call: 'trusted(["pop", "pop"], ["boom"], [])', want: [] },
          { call: 'trusted(["tap", "pop", "hum", "drip"], ["hiss", "drip", "tap", "hum"], ["pop", "hiss"])', want: ['drip', 'hiss', 'hum', 'pop', 'tap'] },
        ],
        answers: [
          'def trusted(left, right, door):\n    a = set(left)\n    b = set(right)\n    c = set(door)\n    return sorted((a & b) | (a & c) | (b & c))',
          'def trusted(left, right, door):\n    counts = {}\n    for listener in [left, right, door]:\n        for sound in set(listener):\n            counts[sound] = counts.get(sound, 0) + 1\n    out = []\n    for sound in counts:\n        if counts[sound] >= 2:\n            out.append(sound)\n    return sorted(out)',
        ],
        wrong: [
          { code: 'def trusted(left, right, door):\n    return sorted(set(left) & set(right) & set(door))', slip: 'wants all three to agree, when two are enough' },
          { code: 'def trusted(left, right, door):\n    counts = {}\n    for sound in left + right + door:\n        counts[sound] = counts.get(sound, 0) + 1\n    out = []\n    for sound in counts:\n        if counts[sound] >= 2:\n            out.append(sound)\n    return sorted(out)', slip: 'believes one listener who heard it twice' },
          { code: 'def trusted(left, right, door):\n    a = set(left)\n    return sorted((a & set(right)) | (a & set(door)))', slip: 'forgets that the other two can agree without the left one' },
          { code: 'def trusted(left, right, door):\n    return sorted((left & right) | (left & door) | (right & door))', slip: 'asks lists to do what only sets can do' },
        ],
      },
      ask: 'One of my three listeners sneezes. I trust what two report.',
      job: 'Write `trusted(left, right, door)`. It returns a list of the sounds that at least two listeners heard, each once, A to Z. One listener hearing it twice is still one. No such sound gives `[]`.',
      given: { left: 'heard at the left wall', right: 'heard at the right wall', door: 'heard at the door' },
      opener: {
        kind: 'toy',
        code: 'ana = {"fig", "kiwi", "plum"}\nben = {"nut", {{"fig"|"fig","lime","plum"}}, {{"kiwi"|"kiwi","fig","lime"}}}\nprint(sorted(ana & ben))\nprint(sorted(ana | ben))',
        goal: "['plum']\n['fig', 'kiwi', 'lime', 'nut', 'plum']",
        ask: 'Leave them one fruit in common, and five in all.',
      },
      tell: ['`&` keeps what is in both. `|` pours the two together.', 'Curly brackets make a set. It has no order. `sorted` makes a list.'],
      scrap: {
        code: 'mon = set(["tea", "bun", "tea"])\ntue = {"jam", "tea"}\nwed = {"bun"}\nprint(sorted(mon & tue))\nprint(sorted((mon & tue) | wed))',
        notes: [
          'What comes in are three lists. Lists do not know `&`. Sets do, and they swallow the doubles.',
          'Which two agree? There are three ways to pick two people. I forgot the third for a year.',
          'a = set(left)\nb = ___(___)\nc = ___(___)\nreturn sorted((a & b) | (___ & ___) | (___ & ___))',
        ],
      },
      deep: 'Lay two sets on top of each other. `&` keeps what is in both, and `|` keeps everything from either. What comes out is a set again, so you can go on with it. Parentheses say which two meet first. A sound that comes out of two pairs is still in there once, because a set has no room for doubles.',
      done: 'So the drip was somebody\'s nose. I suspected as much.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'fresh([["drip", "boom"], ["boom", "drip"], ["drip", "creak", "hum"]])', want: [2, 0, 2] },
          { call: 'fresh([["drip", "drip", "boom"], ["hum"]])', want: [2, 1] },
          { call: 'fresh([["hum"], ["tap"], ["hum", "pop", "tap"]])', want: [1, 1, 1] },
          { call: 'fresh([[], ["hiss", "hiss"]])', want: [0, 1] },
          { call: 'fresh([])', want: [] },
        ],
        answers: [
          'def fresh(nights):\n    jars = set()\n    counts = []\n    for night in nights:\n        new = 0\n        for sound in night:\n            if sound not in jars:\n                jars.add(sound)\n                new += 1\n        counts.append(new)\n    return counts',
          'def fresh(nights):\n    jars = set()\n    counts = []\n    for night in nights:\n        before = len(jars)\n        for sound in night:\n            jars.add(sound)\n        counts.append(len(jars) - before)\n    return counts',
        ],
        wrong: [
          { code: 'def fresh(nights):\n    counts = []\n    for night in nights:\n        jars = set()\n        new = 0\n        for sound in night:\n            if sound not in jars:\n                jars.add(sound)\n                new += 1\n        counts.append(new)\n    return counts', slip: 'empties the jars every night, so old sounds are new again' },
          { code: 'def fresh(nights):\n    jars = set()\n    counts = []\n    for night in nights:\n        new = 0\n        for sound in night:\n            jars.add(sound)\n            if sound not in jars:\n                new += 1\n        counts.append(new)\n    return counts', slip: 'puts the sound in first, so nothing is ever new' },
          { code: 'def fresh(nights):\n    jars = set()\n    counts = []\n    new = 0\n    for night in nights:\n        for sound in night:\n            if sound not in jars:\n                jars.add(sound)\n                new += 1\n        counts.append(new)\n    return counts', slip: 'never sets the count back to 0 for a new night' },
        ],
      },
      ask: 'Some nights bring nothing new. Should I have stayed in bed?',
      job: 'Write `fresh(nights)`. It returns a list with one number for each night: how many of its sounds were never heard before. A new sound that comes twice in one night counts once.',
      given: { nights: 'a list of sounds for each night' },
      opener: {
        kind: 'leap',
        code: 'seen = set()\nfor n in [5, 8, 5]:\n    seen.add(n)\n    if n in seen:\n        print(n, "AGAIN")',
        planks: ['5 AGAIN', '5 AGAIN\n8 AGAIN\n5 AGAIN', '5 AGAIN\n8 AGAIN'],
        right: 1,
        why: 'It went in one line earlier. So I always find it there.',
      },
      tell: ['`set()` is an empty one. `add` puts one thing in.', 'Ask first, then add. The other way, I always say yes.'],
      scrap: {
        code: 'met = set()\nfor name in ["Jo", "Al", "Jo"]:\n    if name not in met:\n        print("Hello", name)\n        met.add(name)\nprint(len(met))',
        notes: [
          'The jars stay full from night to night. The count begins again. I had it the wrong way round.',
          'Three things to hang up: the set and the list above both loops, the count inside the first.',
          'jars = set()\n...\nfor night in nights:\n    new = ___\n    for sound in night:\n        if sound not in ___:\n            ...\n    counts.append(___)',
        ],
      },
      deep: 'The set is my memory. It hangs above both loops, so it is never emptied. For each sound I ask if it is in there. If not, it is new, so I count it and put it in at once. Then a second one the same night finds it there. `{}` would make an empty dictionary, so write `set()`.',
      done: 'Nothing on the second night. Good, I was asleep.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'strangers(["Hello", "Clap", "Boom"], ["hello", "BOOM", "goodnight", "clap", "Goodnight"])', want: ['goodnight'] },
        { call: 'strangers(["Hum"], ["tap", "hum", "Cough", "HUM"])', want: ['cough', 'tap'] },
        { call: 'strangers(["BOOM", "cLaP"], ["boom", "clap", "Tap"])', want: ['tap'] },
        { call: 'strangers(["Boom", "hiss"], ["boom", "Boom", "HISS"])', want: [] },
        { call: 'strangers(["Hello"], [])', want: [] },
        { call: 'strangers([], ["Pop", "drip", "Tap", "hum", "pop", "Creak"])', want: ['creak', 'drip', 'hum', 'pop', 'tap'] },
      ],
      answers: [
        'def strangers(sent, heard):\n    mine = set()\n    for sound in sent:\n        mine.add(sound.lower())\n    others = set()\n    for sound in heard:\n        if sound.lower() not in mine:\n            others.add(sound.lower())\n    return sorted(others)',
        'def strangers(sent, heard):\n    known = set()\n    out = []\n    for sound in sent:\n        known.add(sound.lower())\n    for sound in heard:\n        small = sound.lower()\n        if small not in known:\n            known.add(small)\n            out.append(small)\n    return sorted(out)',
      ],
      wrong: [
        { code: 'def strangers(sent, heard):\n    out = set()\n    for sound in heard:\n        if sound not in sent:\n            out.add(sound.lower())\n    return sorted(out)', slip: 'compares before the capitals are gone, so its own hello is a stranger' },
        { code: 'def strangers(sent, heard):\n    mine = set()\n    for sound in sent:\n        mine.add(sound.lower())\n    out = []\n    for sound in heard:\n        if sound.lower() not in mine:\n            out.append(sound.lower())\n    return sorted(out)', slip: 'keeps a stranger as often as it called' },
        { code: 'def strangers(sent, heard):\n    out = set()\n    for sound in heard:\n        small = sound.lower()\n        if small not in sent and small.upper() not in sent and small.title() not in sent:\n            out.add(small)\n    return sorted(out)', slip: 'tries three ways to write it, and somebody always finds a fourth' },
        { code: 'def strangers(sent, heard):\n    mine = set()\n    for sound in sent:\n        mine.add(sound.lower())\n    out = set()\n    for sound in heard:\n        if sound.lower() in mine:\n            out.add(sound.lower())\n    return sorted(out)', slip: 'keeps its own echoes and drops the stranger' },
      ],
    },
    ask: 'I sent down three sounds. Something came back that wasn\'t mine.',
    job: 'Write `strangers(sent, heard)`. It returns a list of the sounds in `heard` that nobody sent, each once, A to Z, in small letters. `Boom` and `boom` are the same sound.',
    given: { sent: 'what was called down the well', heard: 'what came back up' },
    done: 'Goodnight. Nobody up here said that.',
  },
  returns: [
    {
      who: 'A boy with an album',
      task: '66-sets/b2',
      ask: 'I need one of each. I keep getting the cat.',
      job: 'There is one sticker in each pack. Write `collect(packs, kinds)`. It returns how many packs must be opened until there are `kinds` different stickers. If the packs run out first, it returns -1.',
      given: { packs: 'the stickers, in the order they come', kinds: 'how many different ones there are' },
      done: 'Does anybody want a cat? I have one too many.',
    },
    {
      who: 'Two birdwatchers',
      task: {
        mode: 'function',
        checks: [
          { call: 'every_day([["owl", "jay", "wren"], ["jay", "owl"], ["kite", "owl", "jay"]])', want: ['jay', 'owl'] },
          { call: 'every_day([["owl", "owl", "jay"], ["jay", "wren"]])', want: ['jay'] },
          { call: 'every_day([["wren", "wren", "jay"]])', want: ['jay', 'wren'] },
          { call: 'every_day([["wren", "jay"], ["jay"], ["jay", "wren"]])', want: ['jay'] },
          { call: 'every_day([["owl", "jay"], [], ["owl"]])', want: [] },
        ],
        answers: [
          'def every_day(days):\n    always = set(days[0])\n    for day in days:\n        always = always & set(day)\n    return sorted(always)',
          'def every_day(days):\n    out = []\n    for bird in set(days[0]):\n        missed = False\n        for day in days:\n            if bird not in day:\n                missed = True\n        if not missed:\n            out.append(bird)\n    return sorted(out)',
        ],
        wrong: [
          { code: 'def every_day(days):\n    return sorted(set(days[0]) & set(days[-1]))', slip: 'looks at the first day and the last, and sleeps in between' },
          { code: 'def every_day(days):\n    seen = {}\n    for day in days:\n        for bird in day:\n            seen[bird] = seen.get(bird, 0) + 1\n    out = []\n    for bird in seen:\n        if seen[bird] == len(days):\n            out.append(bird)\n    return sorted(out)', slip: 'takes two owls on one day for an owl on two days' },
          { code: 'def every_day(days):\n    always = set()\n    for day in days:\n        always = always & set(day)\n    return sorted(always)', slip: 'starts with an empty set, and nothing is in both' },
        ],
      },
      ask: 'An owl once is luck. An owl every day is a neighbour.',
      job: 'Write `every_day(days)`. It returns a list of the birds that were seen on every single day, each name once, A to Z. There is always at least one day, but a day can be empty.',
      given: { days: 'a list of birds for each day' },
      done: 'We should bake them something. The jay looks thin.',
    },
    {
      who: 'An aunt with a voucher',
      task: '66-sets/b7',
      ask: 'Two gifts, nothing left over. They notice when it is uneven.',
      job: 'Write `two_prices(prices, goal)`. It returns `True` when two different things together cost exactly `goal`, and `False` when not. Two things may have the same price, but one thing cannot be bought twice.',
      given: { prices: 'what each thing in the shop costs', goal: 'what the voucher is worth' },
      done: 'A kite and a drum. Their mother will be thrilled.',
    },
  ],
}
