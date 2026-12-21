import type { Place } from '../../town'

export const place: Place = {
  id: '66-indices',
  name: 'The Bucket Chain',
  kind: 'bucket house',
  features: ['a column of windows with one pair of hands in each', 'wet buckets hanging down the whole front', 'a chalk number beside every window, and a big 0 at the bottom'],
  alive: 'the hands pass the buckets up full and send them down empty',
  gift: 'lift',
  owner: { name: 'Hob', look: { build: 'broad', head: 'hood', extra: 'toolbelt' }, habit: 'numbers people as they pass' },
  idea: 'Keep track of a thing and its place',
  pays: { code: 'hum = [1, 2, 3, 4, 5, 6, 7, 8][::2]', says: 'Eight notes in there. Your steps play every second one.' },
  arrive: 'Softly. It echoes. You are Nineteen. Eighteen is the tall one.',
  lit: 'Water at the top. You first. What is your name?',
  floors: [
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'pulling(["Ana", "Bo", "Cy", "Dee", "Eve"], 0)', want: ['Ana', 'Cy', 'Eve'] },
          { call: 'pulling(["Ana", "Bo", "Cy", "Dee", "Eve"], 1)', want: ['Bo', 'Dee'] },
          { call: 'pulling(["Bo", "Bo", "Cy", "Bo"], 0)', want: ['Bo', 'Cy'] },
          { call: 'pulling(["Ana"], 1)', want: [] },
          { call: 'pulling([], 0)', want: [] },
          { call: 'pulling(["Gus", "Ana", "Hal", "Bo", "Ida", "Cy", "Jun"], 1)', want: ['Ana', 'Bo', 'Cy'] },
        ],
        answers: [
          'def pulling(line, shift):\n    return line[shift::2]',
          'def pulling(line, shift):\n    out = []\n    for i in range(len(line)):\n        if i % 2 == shift:\n            out.append(line[i])\n    return out',
        ],
        wrong: [
          { code: 'def pulling(line, shift):\n    return line[::2]', slip: 'never looks at the shift, so the same people pull all night' },
          { code: 'def pulling(line, shift):\n    return line[shift:2]', slip: 'leaves out a colon, so the 2 says where to stop' },
          { code: 'def pulling(line, shift):\n    return line[::shift]', slip: 'takes steps of 0, and that goes nowhere' },
        ],
      },
      ask: 'Half of you pull, half of you rest. Then we swap.',
      job: 'Write `pulling(line, shift)`. It returns the list of people who pull. On `shift` 0 that is places 0, 2, 4 and so on. On `shift` 1 it is places 1, 3, 5 and so on.',
      given: { line: 'who stands where, from the bottom up', shift: 'always 0 or 1' },
      opener: {
        kind: 'carry',
        code: 'beat = ["BOOM", "tick", "tap", "BOOM", "tick", "tap"]\nprint(beat[0::3])\nprint(beat[1::3])',
        stops: [
          { line: 2, pick: 'value', wrong: ["['BOOM', 'tick', 'tap']", "['tap', 'tap']"] },
          { line: 3, pick: 'value', wrong: ["['tick', 'tap']", "['BOOM', 'BOOM']"] },
        ],
      },
      tell: ['The first number is where I start. The last is how far I step.', 'The middle says where to stop. Nothing there, so I go to the end.'],
      scrap: {
        code: 'week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]\nprint(week[2::3])\nprint(week[::-1])',
        notes: [
          'I pulled here every winter. They called me Six. Look who starts, then how far to the next.',
          'Start, stop, step. An empty stop means on to the end. A tag may stand where a number stands.',
          'return line[___::___]',
        ],
      },
      deep: '`line[start:stop:step]` has three parts. Start is where I take the first one. Stop is where I give up, and if it is empty I go to the end. Step is how far I walk before I take another. A step of 1 takes everybody. A step of -1 walks back from the end.',
      done: 'Zero, Two, Four, pull. One, Three, blow on your hands.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'places(["Bo", "Ana", "Bo", "Bo", "Cy"], "Bo")', want: [0, 2, 3] },
          { call: 'places(["Bo", "Ana", "Bo", "Bo", "Cy"], "Cy")', want: [4] },
          { call: 'places(["Ana", "Bob", "Bo"], "Bo")', want: [2] },
          { call: 'places(["Cy", "Dee"], "Bo")', want: [] },
          { call: 'places([], "Bo")', want: [] },
        ],
        answers: [
          'def places(line, name):\n    out = []\n    for i, who in enumerate(line):\n        if who == name:\n            out.append(i)\n    return out',
          'def places(line, name):\n    out = []\n    for i in range(len(line)):\n        if line[i] == name:\n            out.append(i)\n    return out',
        ],
        wrong: [
          { code: 'def places(line, name):\n    out = []\n    for who in line:\n        if who == name:\n            out.append(line.index(who))\n    return out', slip: 'asks the list where Bo is, and it always points at the first' },
          { code: 'def places(line, name):\n    out = []\n    for i, who in enumerate(line):\n        if who == name:\n            out.append(who)\n    return out', slip: 'writes down who it was and not where' },
          { code: 'def places(line, name):\n    out = []\n    for i, who in enumerate(line):\n        if who == name:\n            out.append(i)\n            return out', slip: 'goes home after the first one' },
        ],
      },
      ask: 'Somebody shouted for Bo. Three people let go. Where?',
      job: 'Write `places(line, name)`. It returns a list of every place where `name` stands, counted from 0. If nobody has that name, it returns `[]`.',
      given: { line: 'who stands where, from the bottom up', name: 'who was shouted for' },
      opener: {
        kind: 'leap',
        code: 'coats = ["red", "blue", "red"]\nfor hook, coat in enumerate(coats):\n    print(hook, coat)',
        planks: ['1 red\n2 blue\n3 red', '0 red\n1 blue\n0 red', '0 red\n1 blue\n2 red'],
        right: 2,
        why: 'Two red coats, two hooks. Same thing, different place.',
      },
      tell: ['`enumerate` hands me two things each time round.', 'First the place, counted from 0. Then what is there.'],
      scrap: {
        code: 'race = ["Kit", "Rex", "Sox"]\nfor i, dog in enumerate(race):\n    if dog == "Rex":\n        print("Rex is at", i)',
        notes: [
          'One name can stand in four places. I used to stop at the first and call it done.',
          'Two names after `for`: the place, then who is there. Compare one. Keep the other.',
          'out = []\nfor ___, ___ in enumerate(line):\n    if ___ == name:\n        out.append(___)\nreturn out',
        ],
      },
      deep: '`for who in line` tells me who, and never where. `enumerate(line)` ties the two together, and I untie them into two names after `for`. If you only have the name, you can ask the list where it is, but it will always point at the first one. The others are lost.',
      done: 'So that is why. From now on I shout numbers.',
    },
    {
      task: {
        mode: 'function',
        checks: [
          { call: 'after(["Ana", "Bo", "Cy", "Dee"], 1)', want: ['Bo', 'Cy', 'Dee', 'Ana'] },
          { call: 'after(["Ana", "Bo", "Cy"], 5)', want: ['Cy', 'Ana', 'Bo'] },
          { call: 'after(["Ana", "Bo", "Cy", "Dee"], 4)', want: ['Ana', 'Bo', 'Cy', 'Dee'] },
          { call: 'after(["Eve", "Bo"], 0)', want: ['Eve', 'Bo'] },
          { call: 'after([], 3)', want: [] },
          { call: 'after(["Ana"], 9)', want: ['Ana'] },
        ],
        answers: [
          'def after(line, bells):\n    if len(line) == 0:\n        return []\n    cut = bells % len(line)\n    return line[cut:] + line[:cut]',
          'def after(line, bells):\n    for bell in range(bells):\n        line = line[1:] + line[:1]\n    return line',
        ],
        wrong: [
          { code: 'def after(line, bells):\n    return line[bells:] + line[:bells]', slip: 'cuts past the end when there are more bells than people' },
          { code: 'def after(line, bells):\n    cut = bells % len(line)\n    return line[cut:] + line[:cut]', slip: 'shares the bells among nobody when the line is empty' },
          { code: 'def after(line, bells):\n    if len(line) == 0:\n        return []\n    cut = bells % len(line)\n    return line[-cut:] + line[:-cut]', slip: 'walks the last one to the front, which is the other way' },
        ],
      },
      ask: 'The bottom is the heavy end. Nobody stays there all night.',
      job: 'At every bell, the person at place 0 walks round to the back of the `line`. Write `after(line, bells)`. It returns the line after that many `bells`. An empty line stays empty.',
      given: { line: 'who stands where, from the bottom up', bells: 'how often the bell rang' },
      opener: {
        kind: 'toy',
        code: 'vane = ["N", "E", "S", "W"]\ngusts = {{2|2..5}}\npushes = gusts * {{2|1..3}}\ncut = pushes % 4\nprint(cut)\nprint(vane[cut:] + vane[:cut])',
        goal: "3\n['W', 'N', 'E', 'S']",
        ask: 'Turn the weathervane until W comes first.',
      },
      tell: ['One list, cut in two and glued the other way round.', '`%` throws the full turns away. Only what is left over moves the list.'],
      scrap: {
        code: 'cups = ["red", "tan", "blue", "gold"]\nprint(cups[1:] + cups[:1])\nprint(4 % 4, 5 % 4, 9 % 4)',
        notes: [
          'Four people, four bells, and everybody is back where they began. I stood there three winters before I saw that.',
          'Cut where the new first one stands. The back piece goes in front. Ask about the empty line first.',
          'if len(line) == 0:\n    return ___\ncut = ___ % ___\nreturn line[___:] + line[:___]',
        ],
      },
      deep: 'Ring as many bells as there are people and nothing has changed. So only the bells left over count, and `bells % len(line)` is how many those are. `line[cut:]` is everybody from there on, `line[:cut]` is everybody before. With nobody there, `len` is 0. I cannot divide by 0, so ask about that first.',
      done: 'One is Zero now. Zero is Three. They will manage.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      checks: [
        { call: 'silent(["Ana", "Bo", "Cy", "Dee"], ["Ana", "Bo", "Dee"])', want: 2 },
        { call: 'silent(["Ana", "Bo", "Cy", "Dee"], ["Ana", "Bo", "Cy", "Dee"])', want: -1 },
        { call: 'silent(["Ana", "Bo", "Cy", "Bo", "Dee"], ["Ana", "Bo", "Cy", "Dee"])', want: 3 },
        { call: 'silent(["Ana", "Bo", "Cy", "Dee", "Eve"], ["Ana", "Bo", "Cy", "Dee"])', want: 4 },
        { call: 'silent(["Bo", "Ana", "Bo"], ["Ana", "Bo"])', want: 0 },
        { call: 'silent(["Cy"], [])', want: 0 },
      ],
      answers: [
        'def silent(line, calls):\n    for i, name in enumerate(line):\n        if i == len(calls) or calls[i] != name:\n            return i\n    return -1',
        'def silent(line, calls):\n    if len(calls) == len(line):\n        return -1\n    for i, name in enumerate(calls):\n        if line[i] != name:\n            return i\n    return len(calls)',
      ],
      wrong: [
        { code: 'def silent(line, calls):\n    for i, name in enumerate(line):\n        if name not in calls:\n            return i\n    return -1', slip: 'hears one Bo and thinks that was both of them' },
        { code: 'def silent(line, calls):\n    for i, name in enumerate(line):\n        if calls[i] != name:\n            return i\n    return -1', slip: 'listens for one call too many when the last one is silent' },
        { code: 'def silent(line, calls):\n    for i, name in enumerate(calls):\n        if line[i] != name:\n            return i\n    return -1', slip: 'says all is well when only the last one is silent' },
      ],
    },
    ask: 'Lamp out. Call your names. That was one too few.',
    job: 'Everybody on the `line` calls their name, in order, but one may stay silent. Two people may share a name. Write `silent(line, calls)`. It returns the place of the silent one, or -1 when all called.',
    given: { line: 'who stands where, from the bottom up', calls: 'names as heard, maybe one too few' },
    done: 'It is Cy. Asleep on his feet, and still holding.',
  },
  returns: [
    {
      who: 'A whistling judge',
      task: {
        mode: 'function',
        checks: [
          { call: 'top_spot([4, 9, 2, 9, 5])', want: 3 },
          { call: 'top_spot([9, 4, 2])', want: 0 },
          { call: 'top_spot([-3, -1, -2])', want: 1 },
          { call: 'top_spot([6, 6, 6])', want: 2 },
          { call: 'top_spot([-4])', want: 0 },
          { call: 'top_spot([2, 3, 8])', want: 2 },
        ],
        answers: [
          'def top_spot(scores):\n    best = 0\n    for i, score in enumerate(scores):\n        if score >= scores[best]:\n            best = i\n    return best',
          'def top_spot(scores):\n    top = max(scores)\n    for i, score in enumerate(scores):\n        if score == top:\n            spot = i\n    return spot',
        ],
        wrong: [
          { code: 'def top_spot(scores):\n    return scores.index(max(scores))', slip: 'stops at the first of the two who share it' },
          { code: 'def top_spot(scores):\n    best = 0\n    spot = 0\n    for i, score in enumerate(scores):\n        if score >= best:\n            best = score\n            spot = i\n    return spot', slip: 'starts at 0 points, and tonight nobody got that far' },
          { code: 'def top_spot(scores):\n    return max(scores)', slip: 'says how high the score was and not where' },
        ],
      },
      ask: 'A tie goes to the later one. She was nervous for longer.',
      job: 'Write `top_spot(scores)`. It returns the place of the highest score, counted from 0. If several share it, the last of them wins. There is always at least one score.',
      given: { scores: 'points in order, maybe below 0' },
      done: 'She thought she had lost. Now she keeps bowing.',
    },
    {
      who: 'A grandfather with cards',
      task: '66-indices/b4',
      ask: 'One for you, one for you. They watch my hands, you know.',
      job: 'Write `deal(deck, n)`. Cards go out one by one, to player 0, player 1 and round again. It returns a list of `n` hands, one for each player. A hand may be empty.',
      given: { deck: 'the cards, first one first', n: 'how many are playing' },
      done: 'Count them yourself, I told her. She is still counting.',
    },
    {
      who: 'A storyteller',
      task: '66-indices/b3',
      ask: 'Everybody adds one line. Tonight somebody else begins.',
      job: 'Write `start_at(circle, name)`. It returns the circle turned so that `name` comes first and the rest follow in order. If `name` is there twice, use the earlier one. If not at all, change nothing.',
      given: { circle: 'the names, in the order they sit', name: 'who begins tonight' },
      done: 'Cam began with a dragon. Now Dan must feed it.',
    },
  ],
}
