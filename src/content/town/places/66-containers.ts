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
        frame: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def «       »(self):\n        total = 0\n        for what in self.jars:\n            total += «              »\n        «            »',
        checks: [
          { call: 'len(Shelf({"plum": 2, "fig": 1}))', want: 3 },
          { call: 'len(Shelf({"plum": 2, "fig": 4}))', want: 6 },
          { call: 'len(Shelf({}))', want: 0 },
          { call: 'len(Shelf({"pear": 0, "leek": 5}))', want: 5 },
          { call: 'len(Shelf({"beet": 1, "corn": 1, "pea": 7}))', want: 9 },
        ],
        answers: [
          'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        total = 0\n        for what in self.jars:\n            total += self.jars[what]\n        return total',
          'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return sum(self.jars.values())',
        ],
        wrong: [
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        return len(self.jars)',
            slip: 'counts the labels and not the jars behind them',
          },
          {
            code: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __len__(self):\n        total = 0\n        for what in self.jars:\n            total += 1\n        return total',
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
        fills: [
          [['len', '', ''], 'calls it `len`, and without the underscores nobody finds it'],
          [['', 'what', ''], 'adds the label itself, and a word is no number'],
          [['', 'self.jars', ''], 'adds the whole shelf, not what stands behind one label'],
          [['', 'jars[what]', ''], 'asks for `jars` alone, and the shelf only knows it as `self.jars`'],
          [['', 'len(self.jars)', ''], 'adds how many labels there are, again for every label'],
          [['', 'len(what)', ''], 'counts the letters on a label, not the jars'],
          [['', '', 'return what'], 'hands back a label, not how many jars there are'],
          [['', '', 'total'], 'says the number to itself and hands nothing back'],
        ],
      },
      ask: 'I know how many. I want to hear the shelf say it.',
      job: 'Each label in `jars` has a number: how many jars stand behind it. Somebody asks for `len(shelf)`. The answer is all the jars together. An empty shelf gives `0`.',
      given: { jars: 'each label, and how many' },
      opener: {
        kind: 'carry',
        code: 'class Tray:\n    def __init__(self, cups):\n        self.cups = cups\n    def __len__(self):\n        return len(self.cups)\ntea = Tray(["red", "blue"])\nprint(len(tea))',
        stops: [
          { line: 7, pick: 'road' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['Somebody asks for the `len` of a tray. I have no idea.', 'So I ask the tray. `__len__` is its answer.'],
      scrap: {
        code: 'class Trip:\n    def __init__(self, days):\n        self.days = days\n\n    def __len__(self):\n        return sum(self.days)\n\nwalk = Trip([12, 9, 4])\nprint(len(walk))',
        notes: [
          'Three gaps. First, the name that answers `len`. The tray had it too.',
          'Go along the labels. Look up the number of each and add it on. Hand it back at the end.',
          'def __len__(self):\n    ...\n        total += self.___[___]\n    return ___',
        ],
      },
      deep: 'There are two lengths here. `len(self.jars)` asks the dictionary, and it counts labels. `len(shelf)` asks the shelf, and the shelf says whatever your `__len__` hands back. Whoever asks never sees how you worked it out. The number has to be whole, and never below 0, or I stop.',
      picture: { as: 'row', of: 'self.jars' },
      done: 'I knew that. It is nicer when somebody answers, though.',
    },
    {
      task: {
        mode: 'function',
        starter: 'class Shelf:\n    def __init__(self, jars):\n        self.jars = jars\n\n    def __contains__(self, what):\n        ',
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
      picture: { as: 'row', of: 'self.jars' },
      openPicture: { as: 'row', of: 'home.soup' },
      done: 'No fig. The label stays up. I am an optimist.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    \n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
        checks: [
          { setup: 'room = 2\njars = ["fig", "pea", "plum"]', want: 'out: None\nout: None\nout: fig\n2 [\'pea\', \'plum\']' },
          { setup: 'room = 3\njars = ["fig", "pea", "plum"]', want: 'out: None\nout: None\nout: None\n3 [\'fig\', \'pea\', \'plum\']' },
          { setup: 'room = 1\njars = ["leek", "bean", "beet"]', want: 'out: None\nout: leek\nout: bean\n1 [\'beet\']' },
          { setup: 'room = 0\njars = ["corn"]', want: 'out: corn\n0 []' },
          { setup: 'room = 4\njars = ["pea", "pea"]', want: 'out: None\nout: None\n2 [\'pea\', \'pea\']' },
          { setup: 'room = 2\njars = []', want: '0 []' },
        ],
        answers: [
          'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            return self.jars.pop(0)\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
          'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) <= self.room:\n            return None\n        oldest = self.jars[0]\n        self.jars = self.jars[1:]\n        return oldest\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
        ],
        wrong: [
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) >= self.room:\n            return self.jars.pop(0)\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
            slip: 'eats a jar as soon as the shelf is full, not over',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            return self.jars.pop()\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
            slip: 'eats the newest jar and lets the old ones get older',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            self.jars.pop(0)\n\n    def __len__(self):\n        return len(self.jars)\n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
            slip: 'takes the old jar off and never says which one',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            return self.jars.pop(0)\n\n    def __len__(self):\n        return self.room\n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
            slip: 'says how many would fit, not how many there are',
          },
          {
            code: 'class Shelf:\n    def __init__(self, room):\n        self.room = room\n        self.jars = []\n\n    def add(self, jar):\n        self.jars.append(jar)\n        if len(self.jars) > self.room:\n            return self.jars.pop(0)\n\nshelf = Shelf(room)\nfor jar in jars:\n    print("out:", shelf.add(jar))\nprint(len(shelf), shelf.jars)',
            slip: 'never tells me how to answer `len`, and I stop',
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
      picture: { as: 'row', of: ['jars', 'shelf.jars'], flat: true },
      openPicture: { as: 'row', of: 'pegs', flat: true },
      done: 'Fig, from before the moths. It still tasted like morning.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Vault:\n    \n\nvault = Vault(rows)\nprint(len(vault))\nprint("coins" in vault)',
      checks: [
        { setup: 'rows = [["plum", "fig"], ["pea", "coins", "pea"]]', want: '5\nTrue' },
        { setup: 'rows = [["plum", "fig"], ["pea", "pea"]]', want: '4\nFalse' },
        { setup: 'rows = [["coins"], ["leek"], ["corn", "beet"]]', want: '4\nTrue' },
        { setup: 'rows = [[], [], ["fig"]]', want: '1\nFalse' },
        { setup: 'rows = []', want: '0\nFalse' },
        { setup: 'rows = [["fig"], [], ["pea", "plum", "coins"]]', want: '4\nTrue' },
      ],
      answers: [
        'class Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        total = 0\n        for row in self.rows:\n            total += len(row)\n        return total\n\n    def __contains__(self, what):\n        for row in self.rows:\n            if what in row:\n                return True\n        return False\n\nvault = Vault(rows)\nprint(len(vault))\nprint("coins" in vault)',
        'class Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        total = 0\n        for row in self.rows:\n            total += len(row)\n        return total\n\n    def __contains__(self, what):\n        for row in self.rows:\n            for jar in row:\n                if jar == what:\n                    return True\n        return False\n\nvault = Vault(rows)\nprint(len(vault))\nprint("coins" in vault)',
      ],
      wrong: [
        {
          code: 'class Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        return len(self.rows)\n\n    def __contains__(self, what):\n        for row in self.rows:\n            if what in row:\n                return True\n        return False\n\nvault = Vault(rows)\nprint(len(vault))\nprint("coins" in vault)',
          slip: 'counts the rows and not what stands on them',
        },
        {
          code: 'class Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        total = 0\n        for row in self.rows:\n            total += len(row)\n        return total\n\n    def __contains__(self, what):\n        for row in self.rows:\n            return what in row\n        return False\n\nvault = Vault(rows)\nprint(len(vault))\nprint("coins" in vault)',
          slip: 'looks along the first row and gives up',
        },
        {
          code: 'class Vault:\n    def __init__(self, rows):\n        self.rows = rows\n\n    def __len__(self):\n        total = 0\n        for row in self.rows:\n            total += len(row)\n        return total\n\n    def __contains__(self, what):\n        return what in self.rows\n\nvault = Vault(rows)\nprint(len(vault))\nprint("coins" in vault)',
          slip: 'looks for a row called coins, and rows have no names',
        },
      ],
    },
    ask: 'Nine hundred and twelve jars. I know nine hundred and eleven.',
    job: 'Write `Vault`. It is made from `rows`, a list with a list of jars for each row. `len(vault)` is all the jars together. `what in vault` is `True` when any row has it.',
    given: { rows: 'the jars on each row' },
    picture: { as: 'hooks', of: 'rows' },
    done: 'One more than I counted. It says: owed, the lamplighter.',
  },
  returns: [
    {
      who: 'A father of five',
      task: '66-containers/b7',
      ask: 'Five children, ten feet, and I can never find two alike.',
      job: '`len(drawer)` is how many pairs you can make. A pair is two socks of the same color. A sock left on its own does not count. Counting must not change `colors`.',
      given: { colors: 'the color of every sock' },
      done: 'So that is why somebody small is wearing mine.',
    },
    {
      who: 'An accordion player',
      task: {
        mode: 'function',
        starter:
          'class Quiet:\n    def __init__(self, start, end):\n        self.start = start\n        self.end = end\n\n    def __contains__(self, hour):\n        ',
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
      ask: 'There are quiet hours, says my neighbor. She will not say when.',
      job: '`hour in quiet` is `True` from `start` up to `end`, but not at `end`. Hours go from 0 to 23. When `start` is bigger, the quiet runs past midnight. `start` and `end` are never the same.',
      given: { start: 'the first quiet hour', end: 'the hour the quiet is over', hour: 'when somebody wants to play' },
      done: 'Six in the morning. The whole street will be delighted.',
    },
    {
      who: 'A girl with full pockets',
      task: {
        mode: 'stdout',
        starter:
          'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, color):\n        \n\npouch = Pouch()\nfor color in won:\n    pouch.add(color)\nprint(len(pouch), "colors")\nprint(pouch.count("red"), "red")',
        checks: [
          { setup: 'won = ["red", "blue", "red", "green"]', want: '3 colors\n2 red' },
          { setup: 'won = ["gold", "tan", "gold", "gold"]', want: '2 colors\n0 red' },
          { setup: 'won = []', want: '0 colors\n0 red' },
          { setup: 'won = ["red", "tan", "tan", "red", "red"]', want: '2 colors\n3 red' },
          { setup: 'won = ["blue", "pink", "tan", "gold", "red"]', want: '5 colors\n1 red' },
        ],
        answers: [
          'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, color):\n        self.marbles.append(color)\n\n    def count(self, color):\n        return self.marbles.count(color)\n\n    def __len__(self):\n        return len(set(self.marbles))\n\npouch = Pouch()\nfor color in won:\n    pouch.add(color)\nprint(len(pouch), "colors")\nprint(pouch.count("red"), "red")',
          'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, color):\n        self.marbles.append(color)\n\n    def count(self, color):\n        total = 0\n        for marble in self.marbles:\n            if marble == color:\n                total += 1\n        return total\n\n    def __len__(self):\n        seen = []\n        for marble in self.marbles:\n            if marble not in seen:\n                seen.append(marble)\n        return len(seen)\n\npouch = Pouch()\nfor color in won:\n    pouch.add(color)\nprint(len(pouch), "colors")\nprint(pouch.count("red"), "red")',
        ],
        wrong: [
          {
            code: 'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, color):\n        self.marbles.append(color)\n\n    def count(self, color):\n        return self.marbles.count(color)\n\n    def __len__(self):\n        return len(self.marbles)\n\npouch = Pouch()\nfor color in won:\n    pouch.add(color)\nprint(len(pouch), "colors")\nprint(pouch.count("red"), "red")',
            slip: 'counts the marbles, and she asked for the colors',
          },
          {
            code: 'class Pouch:\n    def __init__(self):\n        self.marbles = []\n\n    def add(self, color):\n        if color not in self.marbles:\n            self.marbles.append(color)\n\n    def count(self, color):\n        return self.marbles.count(color)\n\n    def __len__(self):\n        return len(set(self.marbles))\n\npouch = Pouch()\nfor color in won:\n    pouch.add(color)\nprint(len(pouch), "colors")\nprint(pouch.count("red"), "red")',
            slip: 'throws the second red one away',
          },
        ],
      },
      ask: 'I won them all. Nobody plays me now. What have I got?',
      job: 'The marbles from `won` go in one by one. `add(color)` puts one in, even when that color is already there. `count(color)` returns how many have that color. `len(pouch)` is how many different colors there are.',
      given: { won: 'the color of each marble' },
      done: 'Two reds. Would you like one? Then we can play.',
    },
  ],
}
