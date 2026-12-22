import type { Place } from '../../town'

export const place: Place = {
  id: '66-classes',
  name: 'The Ticket Vault',
  kind: 'ticket vault',
  features: ['rows of brass hooks going down into the dark, each with half a ticket', 'a tuba hung by the door because it fits nowhere else', 'a second stool, always empty'],
  alive: 'every half ticket swings on its hook and the tuba hums one low note',
  gift: 'rope',
  owner: { name: 'Orsolya', look: { build: 'round', head: 'braid', extra: 'book' }, habit: 'compares everybody to her brother' },
  idea: 'Teach things to answer `==` and `<`',
  pays: { code: 'class Moth:\n    def __repr__(self):\n        return "~"\ntrail = str([Moth(), Moth(), Moth()])', says: 'Three small moths in a row. They only say one thing.' },
  arrive: 'My brother would have knocked. No. He would not have.',
  lit: 'He would have whistled by now. Fine. I will whistle.',
  floors: [
    {
      task: {
        mode: 'stdout',
        frame: 'class Ticket:\n    def __init__(self, what, row, hook):\n        self.what = what\n        self.row = row\n        self.hook = hook\n\n    def «        »(self):\n        return «         » + " " + self.row + «              »\n\nvault = [Ticket(w, r, h) for w, r, h in things]\nprint(vault)',
        checks: [
          { setup: 'things = [["tuba", "B", 12], ["hat", "A", 7]]', want: '[tuba B12, hat A7]' },
          { setup: 'things = [["sled", "C", 30], ["hat", "A", 7]]', want: '[sled C30, hat A7]' },
          { setup: 'things = [["cello", "A", 1]]', want: '[cello A1]' },
          { setup: 'things = [["hat", "A", 7], ["hat", "A", 8], ["boot", "D", 2]]', want: '[hat A7, hat A8, boot D2]' },
        ],
        answers: [
          'class Ticket:\n    def __init__(self, what, row, hook):\n        self.what = what\n        self.row = row\n        self.hook = hook\n\n    def __repr__(self):\n        return self.what + " " + self.row + str(self.hook)\n\nvault = [Ticket(w, r, h) for w, r, h in things]\nprint(vault)',
          'class Ticket:\n    def __init__(self, what, row, hook):\n        self.what = what\n        self.row = row\n        self.hook = hook\n\n    def __repr__(self):\n        return f"{self.what} {self.row}{self.hook}"\n\nvault = [Ticket(w, r, h) for w, r, h in things]\nprint(vault)',
        ],
        wrong: [
          {
            code: 'class Ticket:\n    def __init__(self, what, row, hook):\n        self.what = what\n        self.row = row\n        self.hook = hook\n\n    def __str__(self):\n        return self.what + " " + self.row + str(self.hook)\n\nvault = [Ticket(w, r, h) for w, r, h in things]\nprint(vault)',
            slip: 'only speaks when it is alone, not inside the vault',
          },
          {
            code: 'class Ticket:\n    def __init__(self, what, row, hook):\n        self.what = what\n        self.row = row\n        self.hook = hook\n\n    def __repr__(self):\n        return self.what + " " + self.row + self.hook\n\nvault = [Ticket(w, r, h) for w, r, h in things]\nprint(vault)',
            slip: 'glues a number onto writing, and I stop',
          },
          {
            code: 'class Ticket:\n    def __init__(self, what, row, hook):\n        self.what = what\n        self.row = row\n        self.hook = hook\n\n    def __repr__(self):\n        return f"{self.what} {self.row} {self.hook}"\n\nvault = [Ticket(w, r, h) for w, r, h in things]\nprint(vault)',
            slip: 'puts a space between the row and the hook',
          },
          {
            code: 'class Ticket:\n    def __init__(self, what, row, hook):\n        self.what = what\n        self.row = row\n        self.hook = hook\n\n    def __repr__(self):\n        print(self.what, self.row, self.hook)\n\nvault = [Ticket(w, r, h) for w, r, h in things]\nprint(vault)',
            slip: 'says it out loud and hands nothing back',
          },
        ],
        fills: [
          [['repr', '', ''], 'calls it `repr`, and without the underscores nobody asks for it'],
          [['__init__', '', ''], 'makes a second `__init__`, and that throws the first one away'],
          [['', 'what', ''], 'asks for `what` alone, and a ticket only knows it as `self.what`'],
          [['', '"what"', ''], 'writes the word itself, not the thing that is hanging there'],
          [['', 'self', ''], 'glues the whole ticket onto writing, not what is on it'],
          [['', '', 'hook'], 'asks for `hook` alone, and a ticket only knows it as `self.hook`'],
          [['', '', 'str(hook)'], 'asks for `hook` alone, and a ticket only knows it as `self.hook`'],
          [['', '', 'int(self.hook)'], 'makes a number of a number, and only writing can be glued on'],
        ],
      },
      ask: 'Four hundred things down here, and not one says its name.',
      job: 'The last two lines hang up a `Ticket` for each of the `things` and show them all. Inside the list, each one says the thing, a space, then row and hook together, like `tuba B12`.',
      given: { things: 'what it is, its row, its hook' },
      opener: {
        kind: 'leap',
        code: 'class Cat:\n    def __str__(self):\n        return "meow"\n    def __repr__(self):\n        return "purr"\ntom = Cat()\nprint(tom)\nprint([tom])',
        planks: ['meow\n[meow]', 'purr\n[purr]', 'meow\n[purr]'],
        right: 2,
        why: 'Alone, I ask a thing for `__str__`. Inside a list, for `__repr__`.',
      },
      tell: ['This cat has two answers ready. Watch which one I ask for.', 'In a list, everybody gets asked for their `__repr__`.'],
      scrap: {
        code: 'class Boat:\n    def __init__(self, name, oars):\n        self.name = name\n        self.oars = oars\n\n    def __repr__(self):\n        return self.name + "/" + str(self.oars)\n\nprint([Boat("Otter", 6), Boat("Eel", 2)])',
        notes: [
          'Three gaps. The cat had two names for its answer. Inside a list, only one of them gets asked.',
          'What the thing is hangs on `self`. The hook is a number, and `str()` turns it into writing.',
          'def __repr__(self):\n    return self.___ + " " + self.row + str(self.___)',
        ],
      },
      deep: 'Why two? `__str__` is for whoever reads the sign. `__repr__` is for telling things apart when many stand together, so a list uses it. Write only `__repr__` and I use it everywhere. Write neither, and a ticket shows up as `<Ticket object>` and a long number. That is where I keep it, not what it is.',
      done: 'My brother used to kick it and listen. Tuba, B12.',
    },
    {
      task: {
        mode: 'function',
        starter:
          'class Half:\n    def __init__(self, row, hook, place):\n        self.row = row\n        self.hook = hook\n        self.place = place\n\n    def __eq__(self, other):\n        ',
        checks: [
          { call: 'Half("B", 12, "wall") == Half("B", 12, "pocket")', want: true },
          { call: 'Half("B", 12, "wall") == Half("B", 21, "pocket")', want: false },
          { call: 'Half("A", 5, "wall") == Half("C", 5, "pocket")', want: false },
          { call: 'Half("C", 9, "pocket") == Half("C", 9, "pocket")', want: true },
          { call: 'Half("D", 3, "wall") == Half("E", 4, "wall")', want: false },
          { call: 'Half("B", 12, "pocket") in [Half("A", 3, "wall"), Half("B", 12, "wall")]', want: true },
        ],
        answers: [
          'class Half:\n    def __init__(self, row, hook, place):\n        self.row = row\n        self.hook = hook\n        self.place = place\n\n    def __eq__(self, other):\n        return self.row == other.row and self.hook == other.hook',
          'class Half:\n    def __init__(self, row, hook, place):\n        self.row = row\n        self.hook = hook\n        self.place = place\n\n    def __eq__(self, other):\n        if self.row != other.row:\n            return False\n        return self.hook == other.hook',
        ],
        wrong: [
          {
            code: 'class Half:\n    def __init__(self, row, hook, place):\n        self.row = row\n        self.hook = hook\n        self.place = place\n\n    def __eq__(self, other):\n        return self.row == other.row and self.hook == other.hook and self.place == other.place',
            slip: 'also wants them kept in the same place, and halves never are',
          },
          {
            code: 'class Half:\n    def __init__(self, row, hook, place):\n        self.row = row\n        self.hook = hook\n        self.place = place\n\n    def __eq__(self, other):\n        return self.hook == other.hook',
            slip: 'forgets the row, so A5 walks off with C5',
          },
          {
            code: 'class Half:\n    def __init__(self, row, hook, place):\n        self.row = row\n        self.hook = hook\n        self.place = place\n\n    def __eq__(self, other):\n        return self is other',
            slip: 'asks if they are one piece, and they are always two',
          },
          {
            code: 'class Half:\n    def __init__(self, row, hook, place):\n        self.row = row\n        self.hook = hook\n        self.place = place\n\n    def __eq__(self, other):\n        return self == other',
            slip: 'answers the question with the same question, until I stop',
          },
        ],
      },
      ask: 'Half on the wall, half in your pocket. One ticket, or two?',
      job: '`__eq__` answers `==`. It returns `True` when `row` and `hook` are both the same as on the `other` half, and `False` when not. The `place` where a half was kept changes nothing.',
      given: { row: 'a letter', hook: 'a number', place: 'where this half was kept', other: 'the half it is compared with' },
      opener: {
        kind: 'carry',
        code: 'class Cup:\n    def __init__(self, tea):\n        self.tea = tea\nmine = Cup(3)\nyours = Cup(3)\nprint(mine == yours)\nyours = mine\nprint(mine == yours)',
        stops: [
          { line: 6, pick: 'value' },
          { line: 8, pick: 'value' },
        ],
      },
      tell: ['Two cups. The same tea in both.', '`==` asks if it is one cup. Write `__eq__`, and I ask your lines.'],
      scrap: {
        code: 'class Key:\n    def __init__(self, teeth, color):\n        self.teeth = teeth\n        self.color = color\n\n    def __eq__(self, other):\n        return self.teeth == other.teeth\n\nprint(Key("zigzag", "red") == Key("zigzag", "blue"))',
        notes: ['A red key and a blue key open the same door. Decide what counts and leave out the rest.', 'Mine is `self`. The one after `==` is `other`. Ask both for the same thing.', 'return self.___ == other.___ and self.___ == other.___'],
      },
      deep: 'In `a == b`, `a` becomes `self` and `b` becomes `other`. Then I run your lines and take what comes back. Without `__eq__` I only check whether both names hang on one lantern, and two things made one after the other never do. When I look for something with `in`, I ask `==` at every stop.',
      done: 'See the teeth? My brother tears them crooked on purpose.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'class Ticket:\n    def __init__(self, row, hook):\n        self.row = row\n        self.hook = hook\n\n    def __lt__(self, other):\n        \n\nfor t in sorted([Ticket(r, h) for r, h in slips]):\n    print(t.row, t.hook)',
        checks: [
          { setup: 'slips = [["B", 2], ["A", 9], ["B", 1]]', want: 'A 9\nB 1\nB 2' },
          { setup: 'slips = [["B", 2], ["A", 9], ["A", 1]]', want: 'A 1\nA 9\nB 2' },
          { setup: 'slips = [["B", 10], ["B", 9], ["B", 1]]', want: 'B 1\nB 9\nB 10' },
          { setup: 'slips = [["D", 4]]', want: 'D 4' },
          { setup: 'slips = [["C", 1], ["B", 2], ["A", 3], ["A", 3]]', want: 'A 3\nA 3\nB 2\nC 1' },
          { setup: 'slips = [["A", 30], ["C", 8], ["B", 12], ["A", 4], ["C", 7]]', want: 'A 4\nA 30\nB 12\nC 7\nC 8' },
        ],
        answers: [
          'class Ticket:\n    def __init__(self, row, hook):\n        self.row = row\n        self.hook = hook\n\n    def __lt__(self, other):\n        if self.row == other.row:\n            return self.hook < other.hook\n        return self.row < other.row\n\nfor t in sorted([Ticket(r, h) for r, h in slips]):\n    print(t.row, t.hook)',
          'class Ticket:\n    def __init__(self, row, hook):\n        self.row = row\n        self.hook = hook\n\n    def __lt__(self, other):\n        if self.row != other.row:\n            return self.row < other.row\n        return self.hook < other.hook\n\nfor t in sorted([Ticket(r, h) for r, h in slips]):\n    print(t.row, t.hook)',
        ],
        wrong: [
          {
            code: 'class Ticket:\n    def __init__(self, row, hook):\n        self.row = row\n        self.hook = hook\n\n    def __lt__(self, other):\n        return self.row < other.row\n\nfor t in sorted([Ticket(r, h) for r, h in slips]):\n    print(t.row, t.hook)',
            slip: 'gets the rows right and leaves the hooks as they came',
          },
          {
            code: 'class Ticket:\n    def __init__(self, row, hook):\n        self.row = row\n        self.hook = hook\n\n    def __lt__(self, other):\n        return self.row < other.row or self.hook < other.hook\n\nfor t in sorted([Ticket(r, h) for r, h in slips]):\n    print(t.row, t.hook)',
            slip: 'lets a small hook jump ahead of a whole row',
          },
          {
            code: 'class Ticket:\n    def __init__(self, row, hook):\n        self.row = row\n        self.hook = hook\n\n    def __lt__(self, other):\n        return self.row + str(self.hook) < other.row + str(other.hook)\n\nfor t in sorted([Ticket(r, h) for r, h in slips]):\n    print(t.row, t.hook)',
            slip: 'reads the hooks as writing, so 10 comes before 9',
          },
        ],
      },
      ask: 'I pass that tuba four times a night. Plan my walk.',
      job: '`__lt__` answers `<`. It returns `True` when this ticket comes before `other`: an earlier row, or the same row and a smaller hook. The lines below put the `slips` in order.',
      given: { slips: 'the tickets to fetch, row and hook' },
      opener: {
        kind: 'toy',
        code: 'class Box:\n    def __init__(self, what, kilos):\n        self.what = what\n        self.kilos = kilos\n    def __lt__(self, other):\n        return self.kilos < other.kilos\npile = sorted([Box("hat", 4), Box("cap", {{6|1..9}}), Box("boot", {{8|1..9}})])\nprint(pile[0].what, pile[1].what, pile[2].what)',
        goal: 'cap boot hat',
        ask: 'Get the boot between the cap and the hat.',
      },
      tell: ['`sorted` only ever asks one thing: is this one before that one?', 'It never looked at a hat. It asked `__lt__`, two boxes at a time.'],
      scrap: {
        code: 'class Cake:\n    def __init__(self, layers, candles):\n        self.layers = layers\n        self.candles = candles\n\n    def __lt__(self, other):\n        if self.layers == other.layers:\n            return self.candles < other.candles\n        return self.layers < other.layers\n\nprint(Cake(2, 9) < Cake(3, 1))',
        notes: ['Two tickets, one question. Do I meet this one before that one?', 'Look at the rows. Only when they are the same do the hooks get a say.', 'if self.___ == other.___:\n    return self.___ < other.___\nreturn self.___ < other.___'],
      },
      deep: 'The letters stand for less than. In `a < b` I run `__lt__` with `a` as `self` and `b` as `other`. `sorted` puts any two things in order by asking that, over and over. So you never sort the vault yourself. You explain what before means, for two tickets, and `sorted` does the walking.',
      openPicture: { as: 'row', of: 'pile', flat: true },
      done: 'Past the tuba once. He owes me a cake.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Parcel:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\nshelf = [Parcel(n, y) for n, y in parcels]\nprint(sorted(shelf))\nprint(Parcel("Orsolya", letter) in shelf)',
      checks: [
        { setup: 'parcels = [["Bo", 3], ["Orsolya", 11], ["Mina", 7]]\nletter = 11', want: '[Orsolya, Mina, Bo]\nTrue' },
        { setup: 'parcels = [["Mina", 7], ["Orsolya", 2], ["Bo", 7]]\nletter = 11', want: '[Bo, Mina, Orsolya]\nFalse' },
        { setup: 'parcels = [["Rui", 11], ["Tessa", 12]]\nletter = 11', want: '[Tessa, Rui]\nFalse' },
        { setup: 'parcels = [["Orsolya", 5], ["Orsolya", 11]]\nletter = 5', want: '[Orsolya, Orsolya]\nTrue' },
        { setup: 'parcels = []\nletter = 3', want: '[]\nFalse' },
        { setup: 'parcels = [["Zeno", 4], ["Amal", 4], ["Orsolya", 4]]\nletter = 4', want: '[Amal, Orsolya, Zeno]\nTrue' },
      ],
      answers: [
        'class Parcel:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\n    def __repr__(self):\n        return self.name\n\n    def __eq__(self, other):\n        return self.name == other.name and self.age == other.age\n\n    def __lt__(self, other):\n        if self.age == other.age:\n            return self.name < other.name\n        return self.age > other.age\n\nshelf = [Parcel(n, y) for n, y in parcels]\nprint(sorted(shelf))\nprint(Parcel("Orsolya", letter) in shelf)',
      ],
      wrong: [
        {
          code: 'class Parcel:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\n    def __repr__(self):\n        return self.name\n\n    def __eq__(self, other):\n        return self.name == other.name and self.age == other.age\n\n    def __lt__(self, other):\n        if self.age == other.age:\n            return self.name < other.name\n        return self.age < other.age\n\nshelf = [Parcel(n, y) for n, y in parcels]\nprint(sorted(shelf))\nprint(Parcel("Orsolya", letter) in shelf)',
          slip: 'puts the newest parcel first and leaves the oldest waiting',
        },
        {
          code: 'class Parcel:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\n    def __repr__(self):\n        return self.name\n\n    def __eq__(self, other):\n        return self.name == other.name\n\n    def __lt__(self, other):\n        if self.age == other.age:\n            return self.name < other.name\n        return self.age > other.age\n\nshelf = [Parcel(n, y) for n, y in parcels]\nprint(sorted(shelf))\nprint(Parcel("Orsolya", letter) in shelf)',
          slip: 'takes any parcel with her name, from any year',
        },
        {
          code: 'class Parcel:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\n    def __repr__(self):\n        return self.name\n\n    def __lt__(self, other):\n        if self.age == other.age:\n            return self.name < other.name\n        return self.age > other.age\n\nshelf = [Parcel(n, y) for n, y in parcels]\nprint(sorted(shelf))\nprint(Parcel("Orsolya", letter) in shelf)',
          slip: 'never says what equal means, so nothing is ever found',
        },
      ],
    },
    ask: 'My brother writes from up top. He swears he left me something.',
    job: 'Finish `Parcel`. In a list it shows its `name`. Two are equal when `name` and `age` both match. The oldest comes first, then the alphabet decides. The lines below use `parcels` and `letter`.',
    given: { parcels: 'a name, and its age in years', letter: 'the age his letter gives it' },
    done: 'It was here the whole time. Those are his knots.',
  },
  returns: [
    {
      who: 'A talent show host',
      task: {
        mode: 'stdout',
        starter:
          'class Sheet:\n    def __init__(self, marks):\n        self.marks = marks\n\nsheets = [Sheet(marks) for marks in acts]\nprint(sheets)',
        checks: [
          { setup: 'acts = [[3, 4], [2, 0, 6]]', want: '[7 pts, 8 pts]' },
          { setup: 'acts = [[5, -2], []]', want: '[5 pts, 0 pts]' },
          { setup: 'acts = [[-6], [4, 4]]', want: '[0 pts, 8 pts]' },
          { setup: 'acts = [[5, -3, -4, 1]]', want: '[6 pts]' },
          { setup: 'acts = [[-1, -2, 3], [0], [9, 9, -9]]', want: '[3 pts, 0 pts, 18 pts]' },
        ],
        answers: [
          'class Sheet:\n    def __init__(self, marks):\n        self.marks = marks\n\n    def __repr__(self):\n        total = 0\n        for mark in self.marks:\n            if mark > 0:\n                total += mark\n        return f"{total} pts"\n\nsheets = [Sheet(marks) for marks in acts]\nprint(sheets)',
          'class Sheet:\n    def __init__(self, marks):\n        self.marks = marks\n\n    def __repr__(self):\n        return str(sum([m for m in self.marks if m >= 0])) + " pts"\n\nsheets = [Sheet(marks) for marks in acts]\nprint(sheets)',
        ],
        wrong: [
          {
            code: 'class Sheet:\n    def __init__(self, marks):\n        self.marks = marks\n\n    def __repr__(self):\n        return f"{sum(self.marks)} pts"\n\nsheets = [Sheet(marks) for marks in acts]\nprint(sheets)',
            slip: 'lets the minus points count',
          },
          {
            code: 'class Sheet:\n    def __init__(self, marks):\n        self.marks = marks\n\n    def __str__(self):\n        return f"{sum([m for m in self.marks if m >= 0])} pts"\n\nsheets = [Sheet(marks) for marks in acts]\nprint(sheets)',
            slip: 'answers when it is alone, and here it is in a list',
          },
          {
            code: 'class Sheet:\n    def __init__(self, marks):\n        self.marks = marks\n\n    def __repr__(self):\n        return sum([m for m in self.marks if m >= 0])\n\nsheets = [Sheet(marks) for marks in acts]\nprint(sheets)',
            slip: 'hands me a number where I need words, and I stop',
          },
        ],
      },
      ask: 'Minus points? Not at my table. I have seen their faces.',
      job: '`acts` has the marks of every act. Each `Sheet` in the list shows its marks added up, a space and `pts`, like `7 pts`. Marks below 0 are left out. No marks gives `0 pts`.',
      given: { acts: 'one list of marks for each act' },
      done: 'Everybody got something. The part with the ladder never happened.',
    },
    {
      who: 'A tunnel digger',
      task: '66-classes/b2',
      ask: 'He digs from Well to Root. I dig from Root to Well.',
      job: 'An `Edge` is a tunnel between the two places in `pair`. Two tunnels are equal when they join the same two places, in either order. Names must match exactly. Both ends can be one place.',
      given: { pair: 'the names of the two places' },
      done: 'Then who is that knocking? Oh. It is probably him.',
    },
    {
      who: 'A coat seller',
      task: {
        mode: 'stdout',
        starter:
          'class Coat:\n    def __init__(self, size):\n        self.size = size\n\n    def __repr__(self):\n        return self.size\n\nprint(sorted([Coat(size) for size in rack]))',
        checks: [
          { setup: 'rack = ["L", "S", "M"]', want: '[S, M, L]' },
          { setup: 'rack = ["XL", "M", "L", "M"]', want: '[M, M, L, XL]' },
          { setup: 'rack = ["XL", "XL", "S", "L"]', want: '[S, L, XL, XL]' },
          { setup: 'rack = ["M"]', want: '[M]' },
          { setup: 'rack = []', want: '[]' },
          { setup: 'rack = ["M", "XL", "S", "L", "S"]', want: '[S, S, M, L, XL]' },
        ],
        answers: [
          'class Coat:\n    def __init__(self, size):\n        self.size = size\n\n    def __repr__(self):\n        return self.size\n\n    def __lt__(self, other):\n        sizes = ["S", "M", "L", "XL"]\n        return sizes.index(self.size) < sizes.index(other.size)\n\nprint(sorted([Coat(size) for size in rack]))',
          'class Coat:\n    def __init__(self, size):\n        self.size = size\n\n    def __repr__(self):\n        return self.size\n\n    def __lt__(self, other):\n        place = {"S": 1, "M": 2, "L": 3, "XL": 4}\n        return place[self.size] < place[other.size]\n\nprint(sorted([Coat(size) for size in rack]))',
        ],
        wrong: [
          {
            code: 'class Coat:\n    def __init__(self, size):\n        self.size = size\n\n    def __repr__(self):\n        return self.size\n\n    def __lt__(self, other):\n        return self.size < other.size\n\nprint(sorted([Coat(size) for size in rack]))',
            slip: 'asks the alphabet, and the alphabet puts large first',
          },
          {
            code: 'class Coat:\n    def __init__(self, size):\n        self.size = size\n\n    def __repr__(self):\n        return self.size\n\n    def __lt__(self, other):\n        return len(self.size) < len(other.size)\n\nprint(sorted([Coat(size) for size in rack]))',
            slip: 'counts the letters, and three of the sizes have one',
          },
          {
            code: 'class Coat:\n    def __init__(self, size):\n        self.size = size\n\n    def __repr__(self):\n        return self.size\n\n    def __lt__(self, other):\n        sizes = ["S", "M", "L", "XL"]\n        return sizes.index(self.size) > sizes.index(other.size)\n\nprint(sorted([Coat(size) for size in rack]))',
            slip: 'starts with the biggest coat',
          },
        ],
      },
      ask: 'The alphabet puts large before small. The alphabet never sold a coat.',
      job: 'The last line sorts the coats from `rack`. Teach `Coat` which of two coats comes first: `S`, then `M`, then `L`, then `XL`.',
      given: { rack: 'the size of every coat' },
      done: 'Now my uncle can stop trying on the small one.',
    },
  ],
}
