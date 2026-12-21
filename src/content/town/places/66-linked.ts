import type { Place } from '../../town'

/** One lamp. It hangs on the wall in every step of this building. */
const LAMP = `class Lamp:
    def __init__(self, name):
        self.name = name
        self.next = None

`

/** The string, with the walk of the third floor in it: what the roof starts from. */
const WALKING = `${LAMP}class Lights:
    def __init__(self):
        self.head = None

    def __iter__(self):
        here = self.head
        while here is not None:
            yield here.name
            here = here.next

`

const ADDING = `${LAMP}class Lights:
    def __init__(self):
        self.head = None

`

const FINDING = `${ADDING}    def add(self, name):
        lamp = Lamp(name)
        lamp.next = self.head
        self.head = lamp

`

// What the town does with your code. A string that bites its own tail stops being read after nine lamps.
const HANG_THREE = `def hang(one, two, three):
    here = tie(Lamp(one), Lamp(two), Lamp(three))
    seen = []
    while here is not None and len(seen) < 9:
        seen.append(here.name)
        here = here.next
    return seen`

const HANG = `def hang(names):
    string = Lights()
    for name in names:
        string.add(name)
    seen = []
    here = string.head
    while here is not None and len(seen) < 9:
        seen.append(here.name)
        here = here.next
    return seen`

const HANG_AND_ASK = `def hang(names, wanted):
    string = Lights()
    for name in names:
        string.add(name)
    seen = []
    for name in string:
        if len(seen) == 9:
            break
        seen.append(name)
    return seen + [wanted in string]`

const HANG_BEHIND = `def hang(names, new):
    string = Lights()
    for name in names:
        string.append(name)
    seen = [string.append(new)]
    for name in string:
        if len(seen) == 10:
            break
        seen.append(name)
    return seen`

/** For the visitors: a chain of plain nodes made from a list. */
const LINE = `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def line(values):
    head = None
    for x in values[::-1]:
        node = Node(x)
        node.next = head
        head = node
    return head`

const COATS = `${LINE}

def coats(person):
    seen = []
    while person is not None and len(seen) < 9:
        seen.append(person.data)
        person = person.next
    return seen`

export const place: Place = {
  id: '66-linked',
  name: 'The Lantern String',
  kind: 'lamp shop with a string across the street',
  features: ['a string of paper lamps from window to window', 'a hook by the door, polished by use', 'a ladder that is always in the way'],
  alive: 'the lamps come on one after another, each lit by the one before',
  gift: 'swing',
  owner: { name: 'Beppe', look: { build: 'round', head: 'cap', extra: 'apron' }, habit: 'counts everything by pointing at it' },
  idea: 'Build a chain out of real things',
  pays: { code: 'def tune():\n    yield 1\n    yield 5\nhum = list(tune())', says: 'It hands the notes out one by one. Add another `yield`.' },
  arrive: 'One, two, three... stand still, please. You are four.',
  lit: 'Look up. Everybody is holding somebody. That is all.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: `${LAMP}def tie(a, b, c):\n    pass`,
        checks: [
          { setup: HANG_THREE, call: 'hang("Ada", "Omar", "Rosa")', want: ['Rosa', 'Ada', 'Omar'] },
          { setup: HANG_THREE, call: 'hang("Ada", "Omar", "Bea")', want: ['Bea', 'Ada', 'Omar'] },
          { setup: HANG_THREE, call: 'hang("Rosa", "Rosa", "Ada")', want: ['Ada', 'Rosa', 'Rosa'] },
          { setup: HANG_THREE, call: 'hang("Bea", "Ida", "Omar")', want: ['Omar', 'Bea', 'Ida'] },
        ],
        answers: [
          `${LAMP}def tie(a, b, c):\n    c.next = a\n    a.next = b\n    return c`,
          `${LAMP}def tie(a, b, c):\n    first = c\n    first.next = a\n    first.next.next = b\n    return first`,
        ],
        wrong: [
          { code: `${LAMP}def tie(a, b, c):\n    a.next = b\n    b.next = c\n    return a`, slip: 'ties them in the order they came in, not the order asked for' },
          { code: `${LAMP}def tie(a, b, c):\n    c.next = a\n    a.next = b\n    return b`, slip: 'hands back the far end, and nobody hangs behind that one' },
          { code: `${LAMP}def tie(a, b, c):\n    c.next = a.name\n    a.next = b.name\n    return c`, slip: 'gives it a written name to hold, not a lamp' },
          { code: `${LAMP}def tie(a, b, c):\n    c.next = a\n    c.next = b\n    return c`, slip: 'uses one hand twice, so the first lamp in it falls' },
        ],
      },
      ask: 'No string left. The lamps will have to hold hands.',
      job: 'Lamp `c` goes by the door. Finish `tie(a, b, c)`. With `next`, let `c` hold `a`, and `a` hold `b`. Return the lamp by the door. `hang` names three lamps, ties them and reads the string.',
      given: { a: 'the lamp in the middle', b: 'the lamp at the far end', c: 'the lamp by the door', name: 'who a lamp is for' },
      opener: {
        kind: 'carry',
        code: 'class Dancer:\n    def __init__(self, hat):\n        self.hat = hat\n        self.next = None\nana = Dancer("cap")\nben = Dancer("crown")\nana.next = ben\nben.hat = "pot"\nprint(ana.next.hat)\nprint(ben.next)',
        stops: [
          { line: 9, pick: 'value', wrong: ['crown', 'cap'] },
          { line: 10, pick: 'value', wrong: ['cap', 'pot'] },
        ],
      },
      tell: ['Ana holds Ben. Not a copy of Ben. Ben.', '`next` goes one way. Ben does not know who is holding him.'],
      scrap: {
        code: 'class Step:\n    def __init__(self, word):\n        self.word = word\n        self.next = None\n\nmix = Step("MIX")\nbake = Step("BAKE")\nmix.next = bake\n\nstep = mix\nprint(step.word)\nstep = step.next\nprint(step.word, step.next)',
        notes: ['Every new lamp comes with one free hand. It is called `next`, and it holds `None`.', 'Say out loud who holds whom. Then one line for each hand. A hand holds a lamp, not a name.', '___.next = ___\n___.next = ___\nreturn ___'],
      },
      deep: 'On the ferry a list said what comes after what. Here every lamp says it itself: `a.next` is the lamp that `a` holds. Not its name, the whole lamp. So `here = here.next` puts my tag on the next one. People call one such thing in a chain a node.',
      done: 'This one has that one, who has that one.',
    },
    {
      task: {
        mode: 'function',
        starter: `${ADDING}    def add(self, name):\n        pass`,
        checks: [
          { setup: HANG, call: 'hang(["Ada", "Omar", "Rosa"])', want: ['Rosa', 'Omar', 'Ada'] },
          { setup: HANG, call: 'hang(["Ada"])', want: ['Ada'] },
          { setup: HANG, call: 'hang(["Bea", "Rosa", "Ada", "Omar"])', want: ['Omar', 'Ada', 'Rosa', 'Bea'] },
          { setup: HANG, call: 'hang(["Ada", "Ada", "Bea"])', want: ['Bea', 'Ada', 'Ada'] },
          { setup: HANG, call: 'hang([])', want: [] },
        ],
        answers: [
          `${ADDING}    def add(self, name):\n        lamp = Lamp(name)\n        lamp.next = self.head\n        self.head = lamp`,
          `${ADDING}    def add(self, name):\n        old = self.head\n        self.head = Lamp(name)\n        self.head.next = old`,
        ],
        wrong: [
          { code: `${ADDING}    def add(self, name):\n        self.head = Lamp(name)`, slip: 'lets go of the old first lamp, and all the others fall' },
          { code: `${ADDING}    def add(self, name):\n        lamp = Lamp(name)\n        self.head = lamp\n        lamp.next = self.head`, slip: 'moves `head` too early, so the new lamp holds its own hand' },
          { code: `${ADDING}    def add(self, name):\n        lamp = Lamp(name)\n        if self.head is None:\n            self.head = lamp\n        else:\n            self.head.next = lamp`, slip: 'hangs it behind the first one, and whoever was there falls' },
        ],
      },
      ask: 'New neighbours hang by the door. The others move along.',
      job: '`self.head` is the lamp by the door, or `None`. Finish `add(name)`: make a new `Lamp` and hang it in front of all the others. `hang` adds every name, then reads from the door.',
      given: { name: 'who the new lamp is for' },
      opener: {
        kind: 'toy',
        code: 'class Dancer:\n    def __init__(self, name):\n        self.name = name\na, b, c = Dancer("ANA"), Dancer("BEN"), Dancer("CY")\na.next = {{b|None,b,c}}\nb.next = {{c|None,a,c}}\nc.next = {{None|None,a,b}}\nfirst = {{a|a,b,c}}\nprint(first.name, first.next.name)\nprint(first.next.next.name, first.next.next.next)',
        goal: 'CY ANA\nBEN None',
        ask: 'Cy joins in front. Ben, at the end, holds nobody.',
      },
      tell: ['Turn who holds whom. If somebody holds nobody too early, I stop there.', 'Cy takes hold of Ana. Then Cy is called first.'],
      scrap: {
        code: 'class Cup:\n    def __init__(self, tea):\n        self.tea = tea\n        self.under = None\n\npile = None\nfor tea in ["mint", "rose"]:\n    cup = Cup(tea)\n    cup.under = pile\n    pile = cup\nprint(pile.tea, "on", pile.under.tea)',
        notes: ['The string itself holds one lamp, the first. The rest hang on that one.', 'Take hold, then move the name. I did it the other way round once, and dropped forty lamps.', 'lamp = Lamp(___)\nlamp.next = ___\nself.head = ___'],
      },
      deep: '`self.head` is the only lamp the string knows. All the others hang on that one. So the new lamp first takes hold of the old first one, and after that `self.head` can move. The other way round, nobody holds the rest and I can never find them again. With no lamps yet, the new one takes hold of `None`.',
      done: 'Rosa, by the door. One, two, three. Nobody fell.',
    },
    {
      task: {
        mode: 'function',
        starter: `${FINDING}    def __iter__(self):\n        pass`,
        checks: [
          { setup: HANG_AND_ASK, call: 'hang(["Rosa", "Omar"], "Rosa")', want: ['Omar', 'Rosa', true] },
          { setup: HANG_AND_ASK, call: 'hang(["Bea", "Omar"], "Rosa")', want: ['Omar', 'Bea', false] },
          { setup: HANG_AND_ASK, call: 'hang(["Omar", "Bea", "Rosa"], "Rosa")', want: ['Rosa', 'Bea', 'Omar', true] },
          { setup: HANG_AND_ASK, call: 'hang([], "Rosa")', want: [false] },
          { setup: HANG_AND_ASK, call: 'hang(["Ada", "Bea", "Ada", "Omar"], "Ada")', want: ['Omar', 'Ada', 'Bea', 'Ada', true] },
        ],
        answers: [
          `${FINDING}    def __iter__(self):\n        here = self.head\n        while here is not None:\n            yield here.name\n            here = here.next`,
          `${FINDING}    def __iter__(self):\n        lamp = self.head\n        while lamp:\n            name = lamp.name\n            lamp = lamp.next\n            yield name`,
        ],
        wrong: [
          { code: `${FINDING}    def __iter__(self):\n        while self.head is not None:\n            yield self.head.name\n            self.head = self.head.next`, slip: 'walks with `self.head`, so after one reading the string is gone' },
          { code: `${FINDING}    def __iter__(self):\n        here = self.head\n        while here is not None:\n            return here.name`, slip: 'says `return`, which leaves for good. `yield` comes back' },
          { code: `${FINDING}    def __iter__(self):\n        here = self.head\n        while here is not None:\n            here = here.next\n            yield here.name`, slip: 'steps on before it reads, so the first lamp is skipped' },
          { code: `${FINDING}    def __iter__(self):\n        here = self.head\n        while here is not None:\n            yield here\n            here = here.next`, slip: 'hands out the whole lamp, and nobody is called that' },
        ],
      },
      ask: 'Read them out, I will point. Is Rosa there? Say yes.',
      job: 'Finish `__iter__`: `yield` every `name`, from the door on. Both `for` and `in` ask `__iter__` for the names. `hang` adds the names, reads them with `for`, then asks if one is `in` the string.',
      opener: {
        kind: 'carry',
        code: 'def count():\n    n = 2\n    while n > 0:\n        yield n\n        n = n - 1\nfor left in count():\n    print(left)\nprint("GO")',
        stops: [
          { line: 4, pick: 'road' },
          { line: 6, visit: 2, pick: 'road' },
        ],
      },
      tell: ['`yield` hands one thing out. Then I leave `count` waiting, right there.', 'The loop asked again. I went on below the `yield`. `n` was still 2.'],
      scrap: {
        code: 'class Recipe:\n    def __init__(self):\n        self.steps = ["MIX", "WAIT", "BAKE"]\n\n    def __iter__(self):\n        for step in self.steps:\n            yield step\n\nbread = Recipe()\nfor step in bread:\n    print(step)\nprint("BURN" in bread)',
        notes: ['One walk, written down once. After that, anybody can read the string. I should have done more like that.', 'Walk with a name of your own. Never move `self.head` to read. I read a whole street away like that.', 'here = self.___\nwhile ___ is not None:\n    yield ___\n    here = ___'],
      },
      deep: '`for` can walk along a list because a list knows how. Your string learns it from `__iter__`. Each `yield` hands one name to the loop, and I wait there until the loop wants another. When my walk runs out, the loop is over. `in` takes the same walk, and stops as soon as a name fits.',
      done: 'Second from the door. That one. Evening, Rosa.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: `${WALKING}    def append(self, name):\n        pass`,
      checks: [
        { setup: HANG_BEHIND, call: 'hang(["Omar"], "Lamplighter")', want: [true, 'Omar', 'Lamplighter'] },
        { setup: HANG_BEHIND, call: 'hang(["Rosa", "Omar"], "Omar")', want: [false, 'Rosa', 'Omar'] },
        { setup: HANG_BEHIND, call: 'hang([], "Lamplighter")', want: [true, 'Lamplighter'] },
        { setup: HANG_BEHIND, call: 'hang(["Ada", "Omar", "Ada", "Rosa"], "Bea")', want: [true, 'Ada', 'Omar', 'Rosa', 'Bea'] },
        { setup: HANG_BEHIND, call: 'hang(["Ada", "Bea"], "Ada")', want: [false, 'Ada', 'Bea'] },
      ],
      answers: [
        `${WALKING}    def append(self, name):\n        if self.head is None:\n            self.head = Lamp(name)\n            return True\n        here = self.head\n        while True:\n            if here.name == name:\n                return False\n            if here.next is None:\n                here.next = Lamp(name)\n                return True\n            here = here.next`,
        `${WALKING}    def append(self, name):\n        if name in self:\n            return False\n        lamp = Lamp(name)\n        if self.head is None:\n            self.head = lamp\n            return True\n        here = self.head\n        while here.next is not None:\n            here = here.next\n        here.next = lamp\n        return True`,
      ],
      wrong: [
        { code: `${WALKING}    def append(self, name):\n        if name in self:\n            return False\n        here = self.head\n        while here.next is not None:\n            here = here.next\n        here.next = Lamp(name)\n        return True`, slip: 'looks for a last lamp when nothing hangs there yet' },
        { code: `${WALKING}    def append(self, name):\n        if name in self:\n            return False\n        lamp = Lamp(name)\n        lamp.next = self.head\n        self.head = lamp\n        return True`, slip: 'hangs it by the door, not at the far end' },
        { code: `${WALKING}    def append(self, name):\n        if self.head is None:\n            self.head = Lamp(name)\n            return True\n        here = self.head\n        while here.next is not None:\n            if here.name == name:\n                return False\n            here = here.next\n        here.next = Lamp(name)\n        return True`, slip: 'never asks the last lamp for its name' },
      ],
    },
    ask: 'One more, at the dark end. The old lamplighter never had one.',
    job: 'Finish `append(name)`. Hang a new lamp at the far end, return `True`. If that name hangs there already, change nothing, return `False`. `hang` appends every name, then shows the last answer and the string.',
    given: { name: 'who the new lamp is for' },
    done: 'We owed them that much. And some money.',
  },
  returns: [
    {
      who: 'A ribbon dyer',
      task: {
        mode: 'function',
        starter: 'class Ribbon:\n    def __init__(self, head):\n        self.head = head\n\n    def changes(self):\n        pass',
        checks: [
          { setup: LINE, call: 'Ribbon(line(["red", "red", "tan", "blue"])).changes()', want: 2 },
          { setup: LINE, call: 'Ribbon(line(["red", "red", "red"])).changes()', want: 0 },
          { setup: LINE, call: 'Ribbon(line(["red", "tan", "red"])).changes()', want: 2 },
          { setup: LINE, call: 'Ribbon(line([])).changes()', want: 0 },
          { setup: LINE, call: 'Ribbon(line(["blue"])).changes()', want: 0 },
          { setup: LINE, call: 'Ribbon(line(["tan", "tan", "red", "red"])).changes()', want: 1 },
        ],
        answers: [
          'class Ribbon:\n    def __init__(self, head):\n        self.head = head\n\n    def changes(self):\n        here = self.head\n        count = 0\n        while here is not None and here.next is not None:\n            if here.data != here.next.data:\n                count += 1\n            here = here.next\n        return count',
          'class Ribbon:\n    def __init__(self, head):\n        self.head = head\n\n    def changes(self):\n        colours = []\n        here = self.head\n        while here is not None:\n            colours.append(here.data)\n            here = here.next\n        count = 0\n        for i in range(1, len(colours)):\n            if colours[i] != colours[i - 1]:\n                count += 1\n        return count',
        ],
        wrong: [
          { code: 'class Ribbon:\n    def __init__(self, head):\n        self.head = head\n\n    def changes(self):\n        here = self.head\n        count = 0\n        last = None\n        while here is not None:\n            if here.data != last:\n                count += 1\n            last = here.data\n            here = here.next\n        return count', slip: 'counts the first colour as a change' },
          { code: 'class Ribbon:\n    def __init__(self, head):\n        self.head = head\n\n    def changes(self):\n        here = self.head\n        count = 0\n        while here.next is not None:\n            if here.data != here.next.data:\n                count += 1\n            here = here.next\n        return count', slip: 'asks an empty ribbon what comes next' },
          { code: 'class Ribbon:\n    def __init__(self, head):\n        self.head = head\n\n    def changes(self):\n        here = self.head\n        colours = set()\n        while here is not None:\n            colours.add(here.data)\n            here = here.next\n        return len(colours)', slip: 'counts the colours, not the places where they change' },
        ],
      },
      ask: 'Every new colour, I scrub the pot. How many scrubs tonight?',
      job: 'Each `Node` has a colour in `data` and a `next`. Finish `changes()`. Walk from `self.head` and return how often a colour differs from the one right before it. An empty ribbon gives 0.',
      given: { head: 'the first piece of ribbon, or `None`' },
      done: 'Only two. I will sleep tonight. My hands stay blue.',
    },
    {
      who: 'Two brothers in line',
      task: {
        mode: 'function',
        starter: 'def trade(head):\n    pass',
        checks: [
          { setup: COATS, call: 'coats(trade(line(["wool", "silk", "fur"])))', want: ['fur', 'silk', 'wool'] },
          { setup: COATS, call: 'coats(trade(line(["wool"])))', want: ['wool'] },
          { setup: COATS, call: 'coats(trade(line(["silk", "wool"])))', want: ['wool', 'silk'] },
          { setup: COATS, call: 'coats(trade(line([])))', want: [] },
          { setup: COATS, call: 'coats(trade(line(["fur", "wool", "wool", "silk"])))', want: ['silk', 'wool', 'wool', 'fur'] },
          { setup: `${COATS}\n\nbrother = line(["wool", "silk", "fur"])`, call: 'trade(brother) is brother', want: true },
        ],
        answers: [
          'def trade(head):\n    if head is None:\n        return None\n    last = head\n    while last.next is not None:\n        last = last.next\n    head.data, last.data = last.data, head.data\n    return head',
          'def trade(head):\n    if head is None:\n        return head\n    last = head\n    while last.next is not None:\n        last = last.next\n    coat = head.data\n    head.data = last.data\n    last.data = coat\n    return head',
        ],
        wrong: [
          { code: 'def trade(head):\n    if head is None:\n        return None\n    last = head\n    while last.next is not None:\n        last = last.next\n    head.data = last.data\n    last.data = head.data\n    return head', slip: 'covers the first coat before anybody has saved it' },
          { code: 'def trade(head):\n    last = head\n    while last.next is not None:\n        last = last.next\n    head.data, last.data = last.data, head.data\n    return head', slip: 'looks for a last person when nobody is there' },
          { code: 'def trade(head):\n    if head is None:\n        return None\n    last = head\n    while last.next is not None:\n        last = last.next\n    head, last = last, head\n    return head', slip: 'swaps the two tags. The coats never move' },
          { code: 'def trade(head):\n    found = []\n    while head is not None:\n        found.append(head.data)\n        head = head.next\n    if found:\n        found[0], found[-1] = found[-1], found[0]\n    for coat in found[::-1]:\n        person = Node(coat)\n        person.next = head\n        head = person\n    return head', slip: 'sends everybody home and brings in new people' },
        ],
      },
      ask: 'He is first, I am last, and he has my coat on.',
      job: 'Each `Node` is a person with a coat in `data`, holding the `next`. Write `trade(head)`. The first and the last swap coats, everybody stays put. Return `head`. `coats` then reads the line.',
      given: { head: 'the first person, or `None`' },
      done: 'My coat. My sandwich was in it. Was.',
    },
    {
      who: 'A marbles champion',
      task: {
        mode: 'function',
        starter: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        pass',
        checks: [
          { setup: LINE, call: 'list(Sheet(line([3, 2, -4])))', want: [3, 5, 1] },
          { setup: LINE, call: 'list(Sheet(line([3, 0, 2])))', want: [3, 3, 5] },
          { setup: LINE, call: 'list(Sheet(line([])))', want: [] },
          { setup: LINE, call: 'list(Sheet(line([-1, -2])))', want: [-1, -3] },
          { setup: LINE, call: 'list(Sheet(line([0, 6, 1, 1])))', want: [0, 6, 7, 8] },
        ],
        answers: [
          'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        here = self.head\n        while here is not None:\n            total += here.data\n            yield total\n            here = here.next',
          'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        node = self.head\n        while node:\n            total = total + node.data\n            node = node.next\n            yield total',
        ],
        wrong: [
          { code: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        here = self.head\n        while here is not None:\n            yield here.data\n            here = here.next', slip: 'gives the points of each game, not the total so far' },
          { code: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        here = self.head\n        while here is not None:\n            yield total\n            total += here.data\n            here = here.next', slip: 'says the total before the new points are in it' },
          { code: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        here = self.head\n        while here is not None:\n            total += here.data\n            here = here.next\n        yield total', slip: 'waits for the end and says one number' },
        ],
      },
      ask: 'I was winning at some point. I want to see when.',
      job: 'Each `Node` has the points of one game in `data` and a `next`. Finish `__iter__`, so a loop over the sheet gets the total so far after every game, beginning from 0. `list(...)` collects them.',
      given: { head: 'the first game, or `None`' },
      done: 'After game two! Frame that. Ignore the rest.',
    },
  ],
}
