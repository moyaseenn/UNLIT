import type { Place } from '../../town'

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
        mode: 'stdout',
        frame: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = « »\n«      » = b\n\nhere = c\nwhile here is not None:\n    print(here.name)\n    here = «         »',
        checks: [
          { setup: 'one, two, three = "Ada", "Omar", "Rosa"', want: 'Rosa\nAda\nOmar' },
          { setup: 'one, two, three = "Ada", "Omar", "Bea"', want: 'Bea\nAda\nOmar' },
          { setup: 'one, two, three = "Rosa", "Rosa", "Ada"', want: 'Ada\nRosa\nRosa' },
          { setup: 'one, two, three = "Bea", "Ida", "Omar"', want: 'Omar\nBea\nIda' },
        ],
        answers: [
          'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = a\na.next = b\n\nhere = c\nwhile here is not None:\n    print(here.name)\n    here = here.next',
          'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = a\nc.next.next = b\n\nhere = c\nwhile here is not None:\n    print(here.name)\n    here = here.next',
        ],
        wrong: [
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = b\na.next = b\n\nhere = c\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'skips a lamp, and the skipped one falls',
          },
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = a\nc.next = b\n\nhere = c\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'uses one hand twice, so the first lamp in it falls',
          },
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = one\na.next = b\n\nhere = c\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'gives it a written name to hold, not a lamp',
          },
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = a\na.next = b\n\nhere = c\nwhile here is not None:\n    print(here.name)\n    here = c.next',
            slip: 'goes back to the same lamp every time, for ever',
          },
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\na, b, c = Lamp(one), Lamp(two), Lamp(three)\nc.next = a\na.next = b\n\nhere = b\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'begins at the far end, and nobody hangs behind that one',
          },
        ],
        fills: [
          [['a.next', '', ''], 'gives `c` what `a` is holding, and that is nobody yet'],
          [['a.name', '', ''], 'gives it a written name to hold, not a lamp'],
          [['', 'b.next', ''], 'lets `b` hold itself, and `a` holds nobody'],
          [['', 'a', ''], 'gives lamp `b` a second name, and nobody holds anybody new'],
          [['', '', 'a'], 'goes to the same lamp every time, for ever'],
          [['', '', 'next'], 'says `next` and not whose, so I do not know where to go'],
          [['', '', 'here.name'], 'goes to the name of a lamp, not to the next lamp'],
        ],
      },
      ask: 'No string left. The lamps will have to hold hands.',
      job: 'The names are in `one`, `two` and `three`. Lamp `c` hangs by the door. With `next`, let `c` hold `a`, and `a` hold `b`. Then walk from the door and print every name.',
      given: { one: 'the name on lamp a', two: 'the name on lamp b', three: 'the name on lamp c' },
      opener: {
        kind: 'carry',
        code: 'class Dancer:\n    def __init__(self, hat):\n        self.hat = hat\n        self.next = None\nana = Dancer("cap")\nben = Dancer("crown")\nana.next = ben\nben.hat = "pot"\nprint(ana.next.hat)\nprint(ben.next)',
        stops: [
          { line: 9, pick: 'value' },
          { line: 10, pick: 'value' },
        ],
      },
      tell: ['Ana holds Ben. Not a copy of Ben. Ben.', '`next` goes one way. Ben does not know who is holding him.'],
      scrap: {
        code: 'class Step:\n    def __init__(self, word):\n        self.word = word\n        self.next = None\n\nmix = Step("MIX")\nbake = Step("BAKE")\nmix.next = bake\n\nstep = mix\nprint(step.word)\nstep = step.next\nprint(step.word, step.next)',
        notes: [
          'Every new lamp comes with one free hand. It is called `next`, and it holds `None`.',
          'Say out loud who holds whom. Then one line for each hand. A hand holds a lamp, not a name.',
          'c.next = ___\n___.next = ___\n...\nhere = here.___',
        ],
      },
      deep: 'On the ferry a list said what comes after what. Here every lamp says it itself: `a.next` is the lamp that `a` holds. Not its name, the whole lamp. So `here = here.next` puts my tag on the next one. People call one such thing in a chain a node.',
      picture: { as: 'chain', of: ['c', 'a', 'b'] },
      openPicture: { as: 'chain', of: ['ana', 'ben'] },
      done: 'This one has that one, who has that one.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def add(self, name):\n        \n\nlights = Lights()\nfor name in names:\n    lights.add(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
        checks: [
          { setup: 'names = ["Ada", "Omar", "Rosa"]', want: 'Rosa\nOmar\nAda' },
          { setup: 'names = ["Bea", "Rosa"]', want: 'Rosa\nBea' },
          { setup: 'names = ["Ada"]', want: 'Ada' },
          { setup: 'names = ["Bea", "Rosa", "Ada", "Omar"]', want: 'Omar\nAda\nRosa\nBea' },
          { setup: 'names = ["Ada", "Ada", "Bea"]', want: 'Bea\nAda\nAda' },
        ],
        answers: [
          'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def add(self, name):\n        lamp = Lamp(name)\n        lamp.next = self.head\n        self.head = lamp\n\nlights = Lights()\nfor name in names:\n    lights.add(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
          'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def add(self, name):\n        old = self.head\n        self.head = Lamp(name)\n        self.head.next = old\n\nlights = Lights()\nfor name in names:\n    lights.add(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
        ],
        wrong: [
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def add(self, name):\n        self.head = Lamp(name)\n\nlights = Lights()\nfor name in names:\n    lights.add(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'lets go of the old first lamp, and all the others fall',
          },
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def add(self, name):\n        lamp = Lamp(name)\n        self.head = lamp\n        lamp.next = self.head\n\nlights = Lights()\nfor name in names:\n    lights.add(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'moves `head` too early, so the new lamp holds its own hand',
          },
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def add(self, name):\n        lamp = Lamp(name)\n        if self.head is None:\n            self.head = lamp\n        else:\n            self.head.next = lamp\n\nlights = Lights()\nfor name in names:\n    lights.add(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'hangs it behind the first one, and whoever was there falls',
          },
          {
            code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def add(self, name):\n        lamp = Lamp(name)\n        lamp.next = self.head\n\nlights = Lights()\nfor name in names:\n    lights.add(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
            slip: 'hangs it in front and tells nobody, so `head` is still the old one',
          },
        ],
      },
      ask: 'New neighbors hang by the door. The others move along.',
      job: '`self.head` is the lamp by the door, or `None`. Write `add(name)`: make a new `Lamp` and hang it in front of all the others. Every one of the `names` gets a lamp.',
      given: { names: 'new neighbors, in the order they come' },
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
      picture: { as: 'chain', of: ['self.head', 'lights.head'] },
      openPicture: { as: 'chain', of: ['first', 'c', 'a', 'b'] },
      done: 'Rosa, by the door. One, two, three. Nobody fell.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'class Lights:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        \n\nlights = Lights(head)\nfor name in lights:\n    print(name)\nprint(who in lights)',
        checks: [
          {
            setup: 'class Lamp:\n    def __init__(self, name, next):\n        self.name = name\n        self.next = next\nhead = Lamp("Omar", Lamp("Rosa", None))\nwho = "Rosa"',
            want: 'Omar\nRosa\nTrue',
          },
          {
            setup: 'class Lamp:\n    def __init__(self, name, next):\n        self.name = name\n        self.next = next\nhead = Lamp("Bea", Lamp("Omar", None))\nwho = "Rosa"',
            want: 'Bea\nOmar\nFalse',
          },
          {
            setup: 'class Lamp:\n    def __init__(self, name, next):\n        self.name = name\n        self.next = next\nhead = Lamp("Rosa", Lamp("Bea", Lamp("Omar", None)))\nwho = "Rosa"',
            want: 'Rosa\nBea\nOmar\nTrue',
          },
          { setup: 'class Lamp:\n    def __init__(self, name, next):\n        self.name = name\n        self.next = next\nhead = None\nwho = "Rosa"', want: 'False' },
          {
            setup: 'class Lamp:\n    def __init__(self, name, next):\n        self.name = name\n        self.next = next\nhead = Lamp("Omar", Lamp("Ada", Lamp("Bea", Lamp("Ada", None))))\nwho = "Ada"',
            want: 'Omar\nAda\nBea\nAda\nTrue',
          },
        ],
        answers: [
          'class Lights:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        here = self.head\n        while here is not None:\n            yield here.name\n            here = here.next\n\nlights = Lights(head)\nfor name in lights:\n    print(name)\nprint(who in lights)',
          'class Lights:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        lamp = self.head\n        while lamp:\n            name = lamp.name\n            lamp = lamp.next\n            yield name\n\nlights = Lights(head)\nfor name in lights:\n    print(name)\nprint(who in lights)',
        ],
        wrong: [
          {
            code: 'class Lights:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        while self.head is not None:\n            yield self.head.name\n            self.head = self.head.next\n\nlights = Lights(head)\nfor name in lights:\n    print(name)\nprint(who in lights)',
            slip: 'walks with `self.head`, so after one reading the string is gone',
          },
          {
            code: 'class Lights:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        here = self.head\n        while here is not None:\n            return here.name\n\nlights = Lights(head)\nfor name in lights:\n    print(name)\nprint(who in lights)',
            slip: 'says `return`, which leaves for good. `yield` comes back',
          },
          {
            code: 'class Lights:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        here = self.head\n        while here is not None:\n            here = here.next\n            yield here.name\n\nlights = Lights(head)\nfor name in lights:\n    print(name)\nprint(who in lights)',
            slip: 'steps on before it reads, so the first lamp is skipped',
          },
          {
            code: 'class Lights:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        here = self.head\n        while here is not None:\n            yield here\n            here = here.next\n\nlights = Lights(head)\nfor name in lights:\n    print(name)\nprint(who in lights)',
            slip: 'hands out the whole lamp, and nobody is called that',
          },
        ],
      },
      ask: 'Read them out, I will point. Is Rosa there? Say yes.',
      job: '`head` is the lamp by the door. Finish `__iter__`: walk from `self.head` and `yield` every name. `for` asks `__iter__` for the names, and so does `in`, when we look for `who`.',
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
      given: { head: 'the lamp by the door', who: 'the name we look for' },
      picture: { as: 'chain', of: ['self.head', 'head'] },
      done: 'Second from the door. That one. Evening, Rosa.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def append(self, name):\n        \n\nlights = Lights()\nfor name in names:\n    lights.append(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
      checks: [
        { setup: 'names = ["Omar", "Lamplighter"]', want: 'Omar\nLamplighter' },
        { setup: 'names = ["Ada", "Rosa", "Rosa"]', want: 'Ada\nRosa' },
        { setup: 'names = ["Rosa"]', want: 'Rosa' },
        { setup: 'names = ["Bea", "Omar", "Bea", "Ada"]', want: 'Bea\nOmar\nAda' },
        { setup: 'names = ["Ada", "Bea", "Omar", "Rosa", "Omar"]', want: 'Ada\nBea\nOmar\nRosa' },
      ],
      answers: [
        'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def append(self, name):\n        if self.head is None:\n            self.head = Lamp(name)\n            return\n        here = self.head\n        while here.next is not None and here.name != name:\n            here = here.next\n        if here.name != name:\n            here.next = Lamp(name)\n\nlights = Lights()\nfor name in names:\n    lights.append(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
        'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def append(self, name):\n        last = None\n        here = self.head\n        while here is not None:\n            if here.name == name:\n                return\n            last = here\n            here = here.next\n        if last is None:\n            self.head = Lamp(name)\n        else:\n            last.next = Lamp(name)\n\nlights = Lights()\nfor name in names:\n    lights.append(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
      ],
      wrong: [
        {
          code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def append(self, name):\n        here = self.head\n        while here.next is not None:\n            here = here.next\n        here.next = Lamp(name)\n\nlights = Lights()\nfor name in names:\n    lights.append(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
          slip: 'looks for a last lamp when nothing hangs there yet',
        },
        {
          code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def append(self, name):\n        here = self.head\n        while here is not None:\n            here = here.next\n        here = Lamp(name)\n\nlights = Lights()\nfor name in names:\n    lights.append(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
          slip: 'walks off the end and puts the lamp down where nobody holds it',
        },
        {
          code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def append(self, name):\n        lamp = Lamp(name)\n        lamp.next = self.head\n        self.head = lamp\n\nlights = Lights()\nfor name in names:\n    lights.append(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
          slip: 'hangs it by the door, not at the far end',
        },
        {
          code: 'class Lamp:\n    def __init__(self, name):\n        self.name = name\n        self.next = None\n\nclass Lights:\n    def __init__(self):\n        self.head = None\n    def append(self, name):\n        if self.head is None:\n            self.head = Lamp(name)\n            return\n        here = self.head\n        while here.next is not None:\n            if here.name == name:\n                return\n            here = here.next\n        here.next = Lamp(name)\n\nlights = Lights()\nfor name in names:\n    lights.append(name)\nhere = lights.head\nwhile here is not None:\n    print(here.name)\n    here = here.next',
          slip: 'never asks the last lamp for its name',
        },
      ],
    },
    ask: 'One more, at the dark end. The old lamplighter never had one.',
    job: 'Write `append(name)`: hang a new `Lamp` at the far end. If that name hangs there already, change nothing. All the `names` come in one by one, then the string is read from the door.',
    given: { names: 'names, in the order they come' },
    picture: { as: 'chain', of: ['self.head', 'lights.head'] },
    done: 'We owed them that much. And some money.',
  },
  returns: [
    {
      who: 'A ribbon dyer',
      task: {
        mode: 'function',
        starter: 'def changes(head):\n    ',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("red", Node("red", Node("blue", Node("red", None))))',
            call: 'changes(head)',
            want: 2,
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("tan", Node("tan", None))',
            call: 'changes(head)',
            want: 0,
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("red", Node("blue", Node("tan", Node("tan", Node("red", None)))))',
            call: 'changes(head)',
            want: 3,
          },
          { setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = None', call: 'changes(head)', want: 0 },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("blue", None)',
            call: 'changes(head)',
            want: 0,
          },
        ],
        answers: [
          'def changes(head):\n    count = 0\n    while head is not None and head.next is not None:\n        if head.data != head.next.data:\n            count += 1\n        head = head.next\n    return count',
          'def changes(head):\n    colors = []\n    while head is not None:\n        colors.append(head.data)\n        head = head.next\n    count = 0\n    for i in range(1, len(colors)):\n        if colors[i] != colors[i - 1]:\n            count += 1\n    return count',
        ],
        wrong: [
          {
            code: 'def changes(head):\n    last = None\n    count = 0\n    while head is not None:\n        if head.data != last:\n            count += 1\n        last = head.data\n        head = head.next\n    return count',
            slip: 'counts the first color as a change',
          },
          {
            code: 'def changes(head):\n    count = 0\n    while head.next is not None:\n        if head.data != head.next.data:\n            count += 1\n        head = head.next\n    return count',
            slip: 'asks an empty ribbon what comes next',
          },
          {
            code: 'def changes(head):\n    seen = set()\n    while head is not None:\n        seen.add(head.data)\n        head = head.next\n    return len(seen)',
            slip: 'counts the colors, not the places where they change',
          },
        ],
      },
      ask: 'Every new color, I scrub the pot. How many scrubs tonight?',
      job: 'Each piece of ribbon has a color in `data` and the piece after it in `next`. Write `changes(head)`. Return how often a color differs from the one right before it. No ribbon gives 0.',
      given: { head: 'the first piece of ribbon, or None' },
      picture: { as: 'chain', of: 'head' },
      done: 'Only two. I will sleep tonight. My hands stay blue.',
    },
    {
      who: 'Two brothers in line',
      task: {
        mode: 'stdout',
        starter: 'def trade(head):\n    \n\ntrade(head)\nwhile head is not None:\n    print(head.data)\n    head = head.next',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("red", Node("blue", Node("tan", None)))',
            want: 'tan\nblue\nred',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("gray", Node("pink", None))',
            want: 'pink\ngray',
          },
          { setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("red", None)', want: 'red' },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("tan", Node("red", Node("red", Node("blue", None))))',
            want: 'blue\nred\nred\ntan',
          },
        ],
        answers: [
          'def trade(head):\n    last = head\n    while last.next is not None:\n        last = last.next\n    head.data, last.data = last.data, head.data\n\ntrade(head)\nwhile head is not None:\n    print(head.data)\n    head = head.next',
          'def trade(head):\n    last = head\n    while last.next is not None:\n        last = last.next\n    coat = head.data\n    head.data = last.data\n    last.data = coat\n\ntrade(head)\nwhile head is not None:\n    print(head.data)\n    head = head.next',
        ],
        wrong: [
          {
            code: 'def trade(head):\n    last = head\n    while last.next is not None:\n        last = last.next\n    head.data = last.data\n    last.data = head.data\n\ntrade(head)\nwhile head is not None:\n    print(head.data)\n    head = head.next',
            slip: 'covers the first coat before anybody has saved it',
          },
          {
            code: 'def trade(head):\n    last = head\n    while last is not None:\n        last = last.next\n    head.data, last.data = last.data, head.data\n\ntrade(head)\nwhile head is not None:\n    print(head.data)\n    head = head.next',
            slip: 'walks past the last person, and nobody has no coat',
          },
          {
            code: 'def trade(head):\n    last = head\n    while last.next is not None:\n        last = last.next\n    head, last = last, head\n\ntrade(head)\nwhile head is not None:\n    print(head.data)\n    head = head.next',
            slip: 'swaps the two tags. The coats never move',
          },
        ],
      },
      ask: 'He is first, I am last, and he has my coat on.',
      job: '`head` is the first in line. Everybody has a coat in `data` and holds the `next` one. Write `trade(head)`: the first and the last swap coats, nobody changes places. Then the coats are read.',
      given: { head: 'the first person in line' },
      picture: { as: 'chain', of: 'head' },
      done: 'My coat. My sandwich was in it. Was.',
    },
    {
      who: 'A marbles champion',
      task: {
        mode: 'stdout',
        starter: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        \n\nfor total in Sheet(head):\n    print(total)',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(3, Node(5, Node(2, None)))',
            want: '3\n8\n10',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(4, Node(0, Node(-1, Node(6, None))))',
            want: '4\n4\n3\n9',
          },
          { setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(7, None)', want: '7' },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(0, Node(2, Node(2, None)))',
            want: '0\n2\n4',
          },
        ],
        answers: [
          'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        here = self.head\n        while here is not None:\n            total += here.data\n            yield total\n            here = here.next\n\nfor total in Sheet(head):\n    print(total)',
          'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        node = self.head\n        while node:\n            total = total + node.data\n            node = node.next\n            yield total\n\nfor total in Sheet(head):\n    print(total)',
        ],
        wrong: [
          {
            code: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        here = self.head\n        while here is not None:\n            yield here.data\n            here = here.next\n\nfor total in Sheet(head):\n    print(total)',
            slip: 'gives the points of each game, not the total so far',
          },
          {
            code: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        here = self.head\n        while here is not None:\n            yield total\n            total += here.data\n            here = here.next\n\nfor total in Sheet(head):\n    print(total)',
            slip: 'says the total before the new points are in it',
          },
          {
            code: 'class Sheet:\n    def __init__(self, head):\n        self.head = head\n\n    def __iter__(self):\n        total = 0\n        here = self.head\n        while here is not None:\n            total += here.data\n            here = here.next\n        yield total\n\nfor total in Sheet(head):\n    print(total)',
            slip: 'waits for the end and says one number',
          },
        ],
      },
      ask: 'I was winning at some point. I want to see when.',
      job: '`head` is the first game, with its points in `data` and the game after it in `next`. Finish `__iter__`. After every game, give the loop the total so far, beginning from 0.',
      given: { head: 'the first game' },
      picture: { as: 'chain', of: ['self.head', 'head'] },
      done: 'After game two! Frame that. Ignore the rest.',
    },
  ],
}
