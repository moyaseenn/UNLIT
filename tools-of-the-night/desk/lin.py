import re,sys
p='/Users/yaseenmo/Developer/unlit/src/content/town/places/ml-linear.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# floor 2 is replaced whole
a=s.index("    {\n      task: {\n        mode: 'function',\n        list: true,\n        starter: 'def ready(")
b=s.index("  ],\n  beacon: {")
H=r"def hours(lantern, worth):\n    total = 0\n    for thing in lantern:\n        total += lantern[thing] * worth.get(thing, 0)\n    return total\n\n"
F2=r"""    {
      task: {
        mode: 'function',
        list: true,
        starter: '@Hdef tonight(book, shelf, worth):\n    ',
        checks: [
          { call: 'tonight([[{"oil": 2, "wind": 1}, 5], [{"oil": 3}, 12]], [{"oil": 1}, {"oil": 2, "wind": 2}], {"oil": 3, "wind": -2})', want: [5, 4] },
          { call: 'tonight([[{"oil": 2, "wind": 1}, 5], [{"oil": 3}, 6]], [{"oil": 1}, {"oil": 2, "wind": 2}], {"oil": 3, "wind": -2})', want: [2, 1] },
          { call: 'tonight([[{"oil": 1}, 6]], [{"oil": 1}, {}, {"oil": 2}], {"oil": 2})', want: [6, 4, 8] },
          { call: 'tonight([[{"oil": 1}, 3], [{"oil": 2}, 4], [{"wind": 1}, 1], [{"oil": 1}, 2]], [{"oil": 4}, {"wind": 2}], {"oil": 2, "wind": -1})', want: [8.75, -1.25] },
          { call: 'tonight([[{"oil": 1}, 4]], [], {"oil": 3})', want: [] },
        ],
        answers: [
          '@Hdef tonight(book, shelf, worth):\n    late = []\n    for lantern, burned in book:\n        late.append(burned - hours(lantern, worth))\n    start = sum(late) / len(late)\n    return [hours(lantern, worth) + start for lantern in shelf]',
          '@Hdef tonight(book, shelf, worth):\n    extra = 0\n    for lantern, burned in book:\n        extra += burned - hours(lantern, worth)\n    out = []\n    for lantern in shelf:\n        out.append(hours(lantern, worth) + extra / len(book))\n    return out',
        ],
        wrong: [
          { code: '@Hdef tonight(book, shelf, worth):\n    late = []\n    for lantern, burned in book:\n        late.append(burned - hours(lantern, worth))\n    return [hours(lantern, worth) + sum(late) for lantern in shelf]', slip: 'adds every miss at once instead of their average' },
          { code: '@Hdef tonight(book, shelf, worth):\n    late = []\n    for lantern, burned in book:\n        late.append(hours(lantern, worth) - burned)\n    start = sum(late) / len(late)\n    return [hours(lantern, worth) + start for lantern in shelf]', slip: 'takes the miss the wrong way round, so it gets twice as wrong' },
          { code: '@Hdef tonight(book, shelf, worth):\n    for lantern, burned in book:\n        start = burned - hours(lantern, worth)\n    return [hours(lantern, worth) + start for lantern in shelf]', slip: 'believes only the last lantern in the book' },
        ],
      },
      ask: 'Every one of them burned longer than I said. What did I miss?',
      job: '`book` holds `[lantern, burned]` for old lanterns. On average, how much longer did they burn than `hours` says? Shorter is a minus. Write `tonight(book, shelf, worth)`. Return `hours` plus that average for each `lantern` in `shelf`.',
      given: { book: 'old lanterns, and how long each burned', shelf: 'the lanterns for tonight', worth: 'hours that one of each adds' },
      opener: {
        kind: 'toy',
        code: 'start = {{1|0..6}}\neach = {{1|1..6}}\nfor stops in [2, 5]:\n    print(start + each * stops)',
        goal: '10\n22',
        ask: 'Make the two rides cost 10 and 22.',
      },
      tell: ['Two tram rides. One is 2 stops, one is 5.', '`start` lifts both rides the same. `each` lifts the long one more.'],
      scrap: {
        code: 'def loaves(people):\n    return people * 2\n\nfairs = [[3, 7], [5, 11]]\nfor people, eaten in fairs:\n    print(eaten - loaves(people))',
        notes: ['Wrong the same way every time? That is good news. I took it personally.', 'Two walks. One through `book`, to see how far off it was. Then one along `shelf`.', 'late = []\nfor lantern, burned in book:\n    late.append(___)\nstart = ___ / ___\nreturn [___ for lantern in shelf]'],
      },
      deep: 'What a lantern gets before anything is on the tray is called the bias. The scales cannot feel it, because there is nothing there to weigh. You find it by being wrong and asking by how much. It moves every guess by the same amount. Even an empty lantern gets it.',
      done: 'The glass stays warm. Nobody ever told the scales.',
    },
"""
s=s[:a]+F2.replace('@H',H)+s[b:]
# beacon, with hours on the wall
a=s.index("  beacon: {"); b=s.index("  returns: [")
BE=r"""  beacon: {
    task: {
      mode: 'function',
      starter: '@Hdef missing(lantern, worth, start, night):\n    ',
      checks: [
        { call: 'missing({"oil": 2, "wind": 3}, {"oil": 3, "wind": -2}, 2, 11)', want: 3 },
        { call: 'missing({"oil": 2, "wind": 3}, {"oil": 3, "wind": -2}, 2, 12)', want: 4 },
        { call: 'missing({"oil": 5, "wind": 1}, {"oil": 3, "wind": -2}, 1, 6)', want: 0 },
        { call: 'missing({"oil": 2, "wind": 1}, {"oil": 4, "wind": -1}, 3, 10)', want: 0 },
        { call: 'missing({"oil": 0, "wind": 1, "glass": 2}, {"oil": 2, "wind": -3, "glass": 1}, 0, 5)', want: 3 },
        { call: 'missing({"oil": 1}, {"oil": 5}, 0, 6)', want: 1 },
      ],
      answers: [
        '@Hdef missing(lantern, worth, start, night):\n    burns = start + hours(lantern, worth)\n    cups = 0\n    while burns < night:\n        burns += worth["oil"]\n        cups += 1\n    return cups',
        'import math\n\n@Hdef missing(lantern, worth, start, night):\n    short = night - start - hours(lantern, worth)\n    if short <= 0:\n        return 0\n    return math.ceil(short / worth["oil"])',
      ],
      wrong: [
        { code: '@Hdef missing(lantern, worth, start, night):\n    short = night - start - hours(lantern, worth)\n    if short <= 0:\n        return 0\n    return short // worth["oil"]', slip: 'rounds down, so the light goes out on the last stairs' },
        { code: '@Hdef missing(lantern, worth, start, night):\n    short = night - start - hours(lantern, worth)\n    return max(0, short)', slip: 'says how many hours are missing, not how many cups' },
        { code: '@Hdef missing(lantern, worth, start, night):\n    burns = start + hours(lantern, worth)\n    cups = 0\n    while burns <= night:\n        burns += worth["oil"]\n        cups += 1\n    return cups', slip: 'pours one more when it was already enough' },
        { code: '@Hdef missing(lantern, worth, start, night):\n    burns = hours(lantern, worth)\n    cups = 0\n    while burns < night:\n        burns += worth["oil"]\n        cups += 1\n    return cups', slip: 'forgets the hours the warm glass gives for nothing' },
      ],
    },
    ask: 'This was the old lamplighter\'s. I weighed it. I said nothing.',
    job: 'A lantern burns `start` hours whatever is in it, plus what `hours` says. Write `missing(lantern, worth, start, night)`. Return how many more whole cups of `oil` it needed to last `night` hours. If it had enough, return `0`.',
    given: { lantern: 'how much of each thing it had', worth: 'hours that one of each adds', start: 'hours every lantern gets anyway', night: 'how long it had to burn' },
    done: 'Three cups. They were behind me the whole time.',
  },
"""
s=s[:a]+BE.replace('@H',H)+s[b:]
# one name for what a thing is worth
s=s.replace('counts','worth')
r("idea: 'Guess from what each thing worth for'","idea: 'Guess from what each thing is worth'") if "each thing worth for" in s else r("idea: 'Guess from what each thing counts for'","idea: 'Guess from what each thing is worth'")
r("Speed worth for you, height worth against you. Change what each is worth.","Speed helps your jump, height spoils it. Change what each is worth.")
r("Multiply each amount in `lantern` by what that thing worth for in `worth`, and add it all up.","Multiply each amount in `lantern` by what one of that thing is worth, and add it all up.")
r("given: { lantern: 'how much of each thing it has', worth: 'hours that one of each is worth' }","given: { lantern: 'how much of each thing it has', worth: 'hours that one of each adds' }")
r("adds what it worth for instead of multiplying","adds what it is worth instead of multiplying")
r("so only the last one worth","so only the last one is left")
r(r"""        code: 'joy = {"puddle": 4, "dog": -5}\ntotal = 0\nfor thing in ["puddle", "dog", "puddle", "cloud"]:\n    total += joy.get(thing, 0)\n    print(total)',
        stops: [
          { line: 5, visit: 2, pick: 'value', wrong: ['9', '-5'] },
          { line: 5, visit: 4, pick: 'value', wrong: ['0', 'None'] },
        ],""",r"""        code: 'joy = {"puddle": 4, "dog": -5}\nwalk = {"puddle": 3, "dog": 2}\nfor thing in walk:\n    print(walk[thing] * joy[thing])',
        stops: [
          { line: 4, visit: 1, pick: 'value', wrong: ['7', '3'] },
          { line: 4, visit: 2, pick: 'value', wrong: ['10', '-3'] },
        ],""")
r("tell: ['A small boy goes for a walk. A puddle worth 4. A dog, -5.', 'A minus pulls the total down. A cloud worth for nothing.']","tell: ['On a walk, a puddle gives 4 joy. A dog takes away 5.', 'Three puddles at 4 give 12. Two dogs at -5 take 10.']")
r(r"""code: 'coins = {"fig": 3, "plum": 2}\nbag = {"fig": 2, "nut": 5}\nfor fruit in bag:\n    print(fruit, bag[fruit] * coins.get(fruit, 0))'""",r"""code: 'coins = {"fig": 3, "plum": 2}\nfor fruit in ["plum", "nut"]:\n    print(fruit, coins.get(fruit, 0))'""")
r("'Walk through what the lantern has, not what the list knows. `.get(name, 0)` is polite to strangers.'","'Walk through what the lantern has. Some of it is new to `worth`. `.get` is polite to strangers.'")
r("What one of a thing worth for is called its weight. A big weight worth a lot.","What one of a thing is worth is called its weight. A big weight counts a lot.")
r("done: 'Six. The top is five away. No stopping for views.'","done: 'Five to the top, six in the lantern. No sightseeing.'")
# floor 1
r("A thing pushes by its amount times what it worth for. Return a `[name, push]` for each thing in `lantern`, the biggest push first, up or down. On a tie, keep their order.","A thing\\'s push is its amount times what one is worth. Return a `[name, push]` for each thing in `lantern`, the biggest push first, up or down. On a tie, keep their order.")
r("worth: 'what one of each thing worth for'","worth: 'hours one adds, nothing missing this time'")
r(r"""        code: 'heard = {"drum": 5, "flute": 2}\nworth = {"drum": -3, "flute": 4}\npush = {}\nfor thing in heard:\n    push[thing] = heard[thing] * worth[thing]\nprint(max(push, key=lambda t: abs(push[t])))',
        planks: ['flute', '15', 'drum'],
        right: 2,
        why: 'Five drums at -3 push harder than two flutes at 4.',""",r"""        code: 'heard = {"flute": 6, "bell": 1, "drum": 3}\nlikes = {"flute": 1, "bell": 8, "drum": -4}\npush = {}\nfor sound in heard:\n    push[sound] = heard[sound] * likes[sound]\nprint(max(push, key=lambda s: abs(push[s])))',
        planks: ['flute', 'bell', 'drum'],
        right: 2,
        why: 'Three drums at -4 push 12 down. The bell pushes only 8 up.',""")
r("tell: ['Five drums, two flutes. I look for whatever pushed the hardest.', '`abs` drops the minus. Down is as strong as up.']","tell: ['A cat likes flutes and bells, not drums. What changed its mood most?', '`abs` drops the minus. Down is as strong as up.']")
# returns
r("The bill is `start` coins for coming, plus amount times price for each thing. One price is smudged and says `None`. Write `smudge(total, start, amounts, prices)`. Return what that price must be.","The bill is `start` coins for coming, plus amount times price for each thing. One price is smudged and says `None`. Write `smudge(total, start, amounts, prices)`. Return that price. Half coins exist.")
r("{ call: 'smudge(10, 6, [3, 4], [4, None])', want: -2 }","{ call: 'smudge(30, 6, [3, 4], [4, None])', want: 3 }")
r("done: 'Eight for a spoon of glue. I prefer the floor.'","done: 'Eight a spoon? For glue? Then we stand to eat.'")
r("""          { call: 'tweak({"rope": 9""","""          { call: 'tweak({"sail": 3, "stones": 1}, {"sail": 2, "stones": -5})', want: ['stones', 0] },
          { call: 'tweak({"rope": 9""")
r("Speed is amount times count, added up. Change one thing by 1 so it goes fastest. Nothing goes below `0`. Write `tweak(boat, worth)`. Return its name and new amount, `[name, amount]`. On a tie, the first.","Speed is every amount times its `worth`, added up. Change one thing by 1, never below `0`, to go fastest. Some change always helps. Write `tweak(boat, worth)`. Return `[name, new amount]`. On a tie, the first.")
a=s.index("      who: 'A complaints clerk'")
s=s[:a]+s[a:].replace('worth','loud')
r("Each word is loud its number in `loud`, or `0` if it is not there. A letter\\'s noise is all its words added up.","`loud` gives some words a number. Any other word is `0`. A letter\\'s noise is all its words added up.")
r("loud: 'how loud each word is'","loud: 'how loud some words are'")
r("slip: 'loud a word once, however often they wrote it'","slip: 'counts a word once, however often they wrote it'")
open(p,'w').write(s)
