import type { Place } from '../../town'

export const place: Place = {
  id: '66-containers',
  name: 'The Jar Vault',
  kind: 'jar vault',
  features: ['shelves of glass jars all the way up to the ceiling', 'paper labels, some of them on nothing at all', 'chalk marks in fives on every wall, step and door'],
  alive: 'light goes along the jars shelf by shelf, plum, amber and green, and they clink',
  gift: 'bounce',
  owner: { name: 'Dimitar', look: { build: 'old', head: 'bald', extra: 'moustache' }, habit: 'knows how many of everything there are' },
  idea: 'Make your own thing answer `len` and `in`',
  pays: { code: 'class Bag:\n    def __len__(self):\n        return steps % 7\nghosts = len(Bag())', says: 'A bag that is never the same size twice. They climb out.' },
  arrive: 'Thirty-one steps down. You jumped the last two. Twenty-nine, then.',
  lit: 'Fifty years of wages in a jar. Nobody ever asked.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        pass',
        checks: [
          { call: 'len(Shelf({"plum": 2, "fig": 1}))', want: 3 },
          { call: 'len(Shelf({"plum": 2, "fig": 4}))', want: 6 },
          { call: 'len(Shelf({}))', want: 0 },
          { call: 'len(Shelf({"pear": 0, "leek": 5}))', want: 5 },
          { call: 'len(Shelf({"beet": 1, "corn": 1, "pea": 7}))', want: 9 },
        ],
        answers: ['class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        total = 0\n        for what in self.jars:\n            total += self.jars[what]\n        return total', 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return sum(self.jars.values())'],
        wrong: [
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return len(self.jars)',
            slip: 'counts the labels and not the jars behind them',
          },
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        total = 0\n        for what in self.jars:\n            total += self.jars[what]\n            return total',
            slip: 'goes home after the first label',
          },
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        total = 0\n        for what in self.jars:\n            total += self.jars[what]\n        print(total)',
            slip: 'calls the number out and hands nothing back',
          },
        ],
      },
      ask: 'I know how many. I want to hear the shelf say it.',
      job: 'Each label in `jars` has a number: how many jars stand behind it. Finish `__len__`, so that `len(shelf)` is all the jars together. An empty shelf gives `0`.',
      given: { jars: 'each label, and how many' },
      opener: {
        kind: 'carry',
        code: 'class Tray:\n    def __init__(self, cups):\n        self.cups = cups\n    def __len__(self):\n        return len(self.cups)\ntea = Tray(["red", "blue"])\nprint(len(tea))',
        stops: [
          { line: 7, pick: 'road' },
          { line: 5, pick: 'value', wrong: ['1', '[\'red\', \'blue\']'] },
        ],
      },
      tell: ['Somebody asks for the `len` of a tray. I have no idea.', 'So I ask the tray. `__len__` is its answer.'],
      scrap: {
        code: 'class Trip:\n    def __init__(self, days):\n        self.days = days\n\n    def __len__(self):\n        return sum(self.days)\n\nwalk = Trip([12, 9, 4])\nprint(len(walk))',
        notes: ['Glim will take any whole number you hand back. So first decide what you are counting.', 'Go along the labels. At each one, look up its number and add it on.', 'total = 0\nfor what in self.___:\n    total += self.___[___]\nreturn ___'],
      },
      deep: 'There are two lengths here. `len(self.jars)` asks the dictionary, and it counts labels. `len(shelf)` asks the shelf, and the shelf says whatever your `__len__` hands back. Whoever asks never sees how you worked it out. The number has to be whole, and never below 0, or I stop.',
      done: 'I knew that. It is nicer when somebody answers, though.',
    },
    {
      task: {
        mode: 'function',
        starter: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __contains__(self, what):\n        pass',
        checks: [
          { call: '"plum" in Shelf({"plum": 2, "fig": 0})', want: true },
          { call: '"fig" in Shelf({"plum": 2, "fig": 0})', want: false },
          { call: '"jam" in Shelf({"plum": 2, "fig": 0})', want: false },
          { call: '"pea" in Shelf({"pea": 1})', want: true },
          { call: '"pea" in Shelf({})', want: false },
          { call: '"corn" in Shelf({"beet": 0, "corn": 8})', want: true },
        ],
        answers: [
          'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __contains__(self, what):\n        return self.jars.get(what, 0) > 0',
          'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __contains__(self, what):\n        if what not in self.jars:\n            return False\n        return self.jars[what] > 0',
        ],
        wrong: [
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __contains__(self, what):\n        return what in self.jars',
            slip: 'reads the label and never looks behind it',
          },
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __contains__(self, what):\n        return self.jars[what] > 0',
            slip: 'stops when they ask for something with no label',
          },
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __contains__(self, what):\n        return self.jars.get(what, 0) > 1',
            slip: 'says no when there is one jar left',
          },
        ],
      },
      ask: 'They read the label and ask for fig. There is no fig.',
      job: '`what in shelf` is `True` when at least one jar of `what` is left. A label with `0` jars is `False`, and so is something with no label at all.',
      given: { jars: 'each label, and how many', what: 'what somebody asks for' },
      opener: {
        kind: 'leap',
        code: 'class Kitchen:\n    def __init__(self, soup):\n        self.soup = soup\n    def __contains__(self, what):\n        return what in self.soup\nhome = Kitchen({"pea": 2, "leek": 0})\nprint("leek" in home)\nprint(2 in home)',
        planks: ['False\nFalse', 'True\nTrue', 'True\nFalse'],
        right: 2,
        why: 'In a dictionary, `in` looks at the labels. It never reads the numbers.',
      },
      tell: ['No leek soup left. Watch what I say about it.', '`in` asks `__contains__`. You decide there what counts as being in.'],
      scrap: {
        code: 'class Club:\n    def __init__(self, youngest):\n        self.youngest = youngest\n\n    def __contains__(self, age):\n        return age >= self.youngest\n\nclub = Club(12)\nprint(9 in club)\nprint(14 in club)',
        notes: ['I once promised a whole wedding figs. Look behind the label first.', '`get` with a 0 at the end gives you 0 when there is no such label.', 'return self.___.get(___, ___) > ___'],
      },
      deep: 'In `"fig" in shelf`, the shelf becomes `self` and `"fig"` becomes `what`. I run `__contains__` and say True or False, whatever you hand back. A dictionary only answers for its labels, so a 0 still counts as being there. Your shelf may know better. That is the good thing about writing your own.',
      done: 'No fig. The label stays up. I am an optimist.',
    },
    {
      task: {
        mode: 'stdout',
        starter:
          'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        pass\n\n    def __len__(self):\n        pass\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
        checks: [
          { setup: 'room = 2\njars = ["fig", "pea", "plum"]', want: 'LUNCH [\'fig\']\n[\'pea\', \'plum\'] 2' },
          { setup: 'room = 3\njars = ["fig", "pea", "plum"]', want: 'LUNCH []\n[\'fig\', \'pea\', \'plum\'] 3' },
          { setup: 'room = 1\njars = ["leek", "bean", "beet"]', want: 'LUNCH [\'leek\', \'bean\']\n[\'beet\'] 1' },
          { setup: 'room = 0\njars = ["corn"]', want: 'LUNCH [\'corn\']\n[] 0' },
          { setup: 'room = 4\njars = ["pea", "pea"]', want: 'LUNCH []\n[\'pea\', \'pea\'] 2' },
          { setup: 'room = 2\njars = []', want: 'LUNCH []\n[] 0' },
        ],
        answers: [
          'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            return self.jars.pop(0)\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
          'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) <= self.room:\n            return None\n        oldest = self.jars[0]\n        self.jars = self.jars[1:]\n        return oldest\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
        ],
        wrong: [
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) >= self.room:\n            return self.jars.pop(0)\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
            slip: 'eats a jar as soon as the shelf is full, not over',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            return self.jars.pop()\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
            slip: 'eats the newest jar and lets the old ones get older',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            self.jars.pop(0)\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
            slip: 'takes the old jar off and never says which one',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            print("LUNCH", self.jars.pop(0))\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
            slip: 'shouts LUNCH itself and comes back with empty hands',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            return self.jars.pop(0)\n\n    def __len__(self):\n        return self.room\n\nshelf = Shelf(room)\nlunch = []\nfor jar in jars:\n    old = shelf.add(jar)\n    if old is not None:\n        lunch.append(old)\nprint("LUNCH", lunch)\nprint(shelf.jars, len(shelf))',
            slip: 'says how many would fit, not how many there are',
          },
        ],
      },
      ask: 'A new jar comes, the oldest goes. Into me, mostly.',
      job: 'The new `jars` come one by one. `add(jar)` puts one at the end. If that makes more than `room`, it takes off the oldest and returns it. `len(shelf)` is how many stand there.',
      given: { room: 'how many jars fit, maybe none', jars: 'new jars, in the order they come' },
      opener: {
        kind: 'toy',
        code: 'pegs = []\nfor hat in ["red", "blue", "tan", "gold"]:\n    pegs.append(hat)\n    if len(pegs) > {{1|0..4}}:\n        print(pegs.pop({{-1|-1,0}}), "goes")\nprint(pegs, "stay")',
        goal: 'red goes\nblue goes\n[\'tan\', \'gold\'] stay',
        ask: 'Red and blue go. The last two hats stay.',
      },
      tell: ['Four hats and never enough pegs.', '`pop(0)` takes the oldest and hands it to me.'],
      scrap: {
        code: 'class Tray:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def read(self):\n        if len(self.letters) > 0:\n            return self.letters.pop(0)\n\ntray = Tray(["rent", "aunt"])\nprint(tray.read())\nprint(tray.read())\nprint(tray.read())',
        notes: ['Put the new one on first. Worry about the room afterwards.', 'My letters go the same way. `pop(0)` puts the first one in my hand, and `return` hands it on.', 'self.jars.___(___)\nif len(self.jars) > self.___:\n    return self.jars.___(___)'],
      },
      deep: 'A function with no `return` on its road hands back `None`. So when there is room you can say nothing at all, and nobody has to eat. Outside, people only use `add` and `len`. What the shelf does behind that, and what it throws off, is its own business.',
      done: 'Fig, from before the moths. It still tasted like morning.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Row:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return len(self.jars)\n\n    def __contains__(self, what):\n        return what in self.jars\n\nclass Vault:\n    pass\n\nvault = Vault([Row(jars) for jars in rows])\nprint(len(vault))\nprint("coins" in vault)',
      checks: [
        { setup: 'rows = [["plum", "fig"], ["pea", "coins", "pea"]]', want: '5\nTrue' },
        { setup: 'rows = [["plum", "fig"], ["pea", "pea"]]', want: '4\nFalse' },
        { setup: 'rows = [["coins"], ["leek"], ["corn", "beet"]]', want: '4\nTrue' },
        { setup: 'rows = [[], [], ["fig"]]', want: '1\nFalse' },
        { setup: 'rows = []', want: '0\nFalse' },
        { setup: 'rows = [["fig"], [], ["pea", "plum", "coins"]]', want: '4\nTrue' },
      ],
      answers: [
        'class Row:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return len(self.jars)\n\n    def __contains__(self, what):\n        return what in self.jars\n\nclass Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        total = 0\n        for row in self.rows:\n            total += len(row)\n        return total\n\n    def __contains__(self, what):\n        for row in self.rows:\n            if what in row:\n                return True\n        return False\n\nvault = Vault([Row(jars) for jars in rows])\nprint(len(vault))\nprint("coins" in vault)',
      ],
      wrong: [
        {
          code: 'class Row:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return len(self.jars)\n\n    def __contains__(self, what):\n        return what in self.jars\n\nclass Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        return len(self.rows)\n\n    def __contains__(self, what):\n        for row in self.rows:\n            if what in row:\n                return True\n        return False\n\nvault = Vault([Row(jars) for jars in rows])\nprint(len(vault))\nprint("coins" in vault)',
          slip: 'counts the rows and not what stands on them',
        },
        {
          code: 'class Row:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return len(self.jars)\n\n    def __contains__(self, what):\n        return what in self.jars\n\nclass Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        total = 0\n        for row in self.rows:\n            total += len(row)\n        return total\n\n    def __contains__(self, what):\n        for row in self.rows:\n            return what in row\n        return False\n\nvault = Vault([Row(jars) for jars in rows])\nprint(len(vault))\nprint("coins" in vault)',
          slip: 'looks along the first row and gives up',
        },
        {
          code: 'class Row:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return len(self.jars)\n\n    def __contains__(self, what):\n        return what in self.jars\n\nclass Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        total = 0\n        for row in self.rows:\n            total += len(row)\n        return total\n\n    def __contains__(self, what):\n        return what in self.rows\n\nvault = Vault([Row(jars) for jars in rows])\nprint(len(vault))\nprint("coins" in vault)',
          slip: 'looks for a row called coins, and rows have no names',
        },
      ],
    },
    ask: 'Nine hundred and twelve jars. I know nine hundred and eleven.',
    job: 'Write `Vault`. It gets one `Row` for each list in `rows`. `len(vault)` is all their jars together. `what in vault` is `True` when any row has it. A `Row` can already answer both.',
    given: { rows: 'what stands on each row' },
    done: 'One more than I counted. It says: owed, the lamplighter.',
  },
  returns: [
    {
      who: 'A father of five',
      task: '66-containers/b7',
      ask: 'Five children, ten feet, and I can never find two alike.',
      job: '`len(drawer)` is how many pairs you can make. A pair is two socks of the same colour. A sock left on its own does not count. Counting must not change `colors`.',
      given: { colors: 'the colour of every sock' },
      done: 'So that is why somebody small is wearing mine.',
    },
    {
      who: 'An accordion player',
      task: {
        mode: 'function',
        starter:
          'class Quiet:\n    def __init__(self, start, end):\n        self.start = start\n        self.end = end\n\n    def __contains__(self, hour):\n        pass',
        checks: [
          { call: '23 in Quiet(22, 6)', want: true },
          { call: '6 in Quiet(22, 6)', want: false },
          { call: '14 in Quiet(13, 15)', want: true },
          { call: '15 in Quiet(13, 15)', want: false },
          { call: '22 in Quiet(22, 6)', want: true },
          { call: '0 in Quiet(22, 6)', want: true },
          { call: '3 in Quiet(13, 15)', want: false },
          { call: '13 in Quiet(13, 15)', want: true },
          { call: '12 in Quiet(22, 6)', want: false },
        ],
        answers: [
          'class Quiet:\n    def __init__(self, start, end):\n        self.start = start\n        self.end = end\n\n    def __contains__(self, hour):\n        if self.start < self.end:\n            return self.start <= hour and hour < self.end\n        return hour >= self.start or hour < self.end',
          'class Quiet:\n    def __init__(self, start, end):\n        self.start = start\n        self.end = end\n\n    def __contains__(self, hour):\n        now = self.start\n        while now != self.end:\n            if now == hour:\n                return True\n            now = (now + 1) % 24\n        return False',
        ],
        wrong: [
          {
            code: 'class Quiet:\n    def __init__(self, start, end):\n        self.start = start\n        self.end = end\n\n    def __contains__(self, hour):\n        return self.start <= hour and hour < self.end',
            slip: 'never gets past midnight',
          },
          {
            code: 'class Quiet:\n    def __init__(self, start, end):\n        self.start = start\n        self.end = end\n\n    def __contains__(self, hour):\n        return hour >= self.start or hour < self.end',
            slip: 'is right at night, and quiet all day too',
          },
          {
            code: 'class Quiet:\n    def __init__(self, start, end):\n        self.start = start\n        self.end = end\n\n    def __contains__(self, hour):\n        if self.start < self.end:\n            return self.start <= hour and hour <= self.end\n        return hour >= self.start or hour <= self.end',
            slip: 'stays quiet for one hour more than the sign says',
          },
        ],
      },
      ask: 'There are quiet hours, says my neighbour. She will not say when.',
      job: '`hour in quiet` is `True` from `start` up to `end`, but not at `end`. Hours go from 0 to 23. When `start` is bigger, the quiet runs past midnight. `start` and `end` are never the same.',
      given: { start: 'the first quiet hour', end: 'the hour the quiet is over', hour: 'when somebody wants to play' },
      done: 'Six in the morning. The whole street will be delighted.',
    },
    {
      who: 'A girl with full pockets',
      task: {
        mode: 'stdout',
        starter:
          'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, colour):\n        pass\n\npouch = Pouch()\nfor colour in won:\n    pouch.add(colour)\nprint(len(pouch), "colours")\nprint(pouch.count("red"), "red")',
        checks: [
          { setup: 'won = ["red", "blue", "red", "green"]', want: '3 colours\n2 red' },
          { setup: 'won = ["gold", "tan", "gold", "gold"]', want: '2 colours\n0 red' },
          { setup: 'won = []', want: '0 colours\n0 red' },
          { setup: 'won = ["red", "tan", "tan", "red", "red"]', want: '2 colours\n3 red' },
          { setup: 'won = ["blue", "pink", "tan", "gold", "red"]', want: '5 colours\n1 red' },
        ],
        answers: [
          'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, colour):\n        self.marbles.append(colour)\n\n    def count(self, colour):\n        return self.marbles.count(colour)\n\n    def __len__(self):\n        return len(set(self.marbles))\n\npouch = Pouch()\nfor colour in won:\n    pouch.add(colour)\nprint(len(pouch), "colours")\nprint(pouch.count("red"), "red")',
          'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, colour):\n        self.marbles.append(colour)\n\n    def count(self, colour):\n        total = 0\n        for marble in self.marbles:\n            if marble == colour:\n                total += 1\n        return total\n\n    def __len__(self):\n        seen = []\n        for marble in self.marbles:\n            if marble not in seen:\n                seen.append(marble)\n        return len(seen)\n\npouch = Pouch()\nfor colour in won:\n    pouch.add(colour)\nprint(len(pouch), "colours")\nprint(pouch.count("red"), "red")',
        ],
        wrong: [
          {
            code: 'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, colour):\n        self.marbles.append(colour)\n\n    def count(self, colour):\n        return self.marbles.count(colour)\n\n    def __len__(self):\n        return len(self.marbles)\n\npouch = Pouch()\nfor colour in won:\n    pouch.add(colour)\nprint(len(pouch), "colours")\nprint(pouch.count("red"), "red")',
            slip: 'counts the marbles, and she asked for the colours',
          },
          {
            code: 'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, colour):\n        if colour not in self.marbles:\n            self.marbles.append(colour)\n\n    def count(self, colour):\n        return self.marbles.count(colour)\n\n    def __len__(self):\n        return len(set(self.marbles))\n\npouch = Pouch()\nfor colour in won:\n    pouch.add(colour)\nprint(len(pouch), "colours")\nprint(pouch.count("red"), "red")',
            slip: 'throws the second red one away',
          },
        ],
      },
      ask: 'I won them all. Nobody plays me now. What have I got?',
      job: 'The marbles from `won` go in one by one. `add(colour)` puts one in, even when that colour is already there. `count(colour)` returns how many have that colour. `len(pouch)` is how many different colours there are.',
      given: { won: 'the colour of each marble' },
      done: 'Two reds. Would you like one? Then we can play.',
    },
  ],
}
