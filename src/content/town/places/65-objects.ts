import type { Place } from '../../town'

export const place: Place = {
  id: '65-objects',
  name: 'The Puppet Theatre',
  kind: 'puppet theatre',
  features: ['a stage no bigger than a wardrobe', 'two puppets hanging in the window, backs turned to each other', 'a ticket booth with a curtain of its own'],
  alive: 'the little curtain opens and the puppets bow, one a bit lower than the other',
  gift: 'rope',
  owner: { name: 'Mirek', look: { build: 'small', head: 'hat', extra: 'bag' }, habit: 'lets a puppet do the talking' },
  idea: 'Make things that remember their own values',
  pays: { code: 'class Look:\n    def __init__(self, colour):\n        self.colour = colour\nglow = Look("violet").colour', says: 'One look, with its own colour. Make as many as you like.' },
  arrive: 'Mirek is shy. I am Bibi, the puppet. I do the talking.',
  lit: 'Thank you. That was me, Mirek. Not the puppet.',
  floors: [
    {
      task: {
        mode: 'function',
        frame: 'class Puppet:\n    def __init__(self, name, mood):\n        «         » = name\n        self.mood = «    »',
        starter: 'class Puppet:\n    def __init__(self, name, mood):\n        pass',
        checks: [
          { call: 'Puppet("Bibi", "cross").mood', want: 'cross' },
          { call: 'Puppet("Bibi", "cross").name', want: 'Bibi' },
          { call: 'Puppet("Zoltan", "shy").mood', want: 'shy' },
          { call: 'Puppet("Zoltan", "shy").name', want: 'Zoltan' },
          { setup: 'def both():\n    bibi = Puppet("Bibi", "proud")\n    zoltan = Puppet("Zoltan", "sleepy")\n    return [bibi.mood, zoltan.mood]', call: 'both()', want: ['proud', 'sleepy'] },
        ],
        answers: [
          'class Puppet:\n    def __init__(self, name, mood):\n        self.name = name\n        self.mood = mood',
        ],
        wrong: [
          {
            code: 'class Puppet:\n    def __init__(self, name, mood):\n        name = name\n        mood = mood',
            slip: 'leaves `self.` off, so nothing stays with the puppet',
          },
          {
            code: 'class Puppet:\n    def __init__(self, name, mood):\n        self.name = "Bibi"\n        self.mood = mood',
            slip: 'types one name into the pattern, so everybody is Bibi',
          },
          {
            code: 'class Puppet:\n    def __init__(self, name, mood):\n        self.name = mood\n        self.mood = name',
            slip: 'hangs the name where the mood belongs',
          },
        ],
      },
      ask: 'It was dark so long, we forgot which of us is cross.',
      job: '`Puppet(name, mood)` makes one puppet. Let each puppet keep its own `name` and `mood`, so anybody can ask for them later with a dot.',
      given: { name: 'what the puppet is called', mood: 'how it feels tonight' },
      opener: {
        kind: 'carry',
        code: 'class Cup:\n    def __init__(self, drink):\n        self.drink = drink\n\nmine = Cup("tea")\nyours = Cup("milk")\nprint(mine.drink)\nprint(yours.drink)',
        stops: [
          { line: 5, pick: 'road' },
          { line: 7, pick: 'value' },
        ],
      },
      tell: ['Two cups get made here. Watch where I go to make one.', 'The class is the pattern. `self` is the one I am making.'],
      scrap: {
        code: 'class Dog:\n    def __init__(self, age):\n        self.age = age\n\nrex = Dog(4)\nprint(rex.age)',
        notes: ['A new puppet comes out empty. `__init__` is where it gets its things.', 'Hang each value on `self`, with a dot. Then it stays when Glim leaves.', 'self.___ = ___\nself.___ = ___'],
      },
      deep: 'The class is a pattern, like the paper shape a tailor cuts around. `Puppet("Bibi", "cross")` cuts one. I run `__init__` right away, and `self` is the new puppet. What I hang on `self` with a dot stays on that puppet. A name without `self` goes out as soon as `__init__` is done.',
      done: 'Cross? Me? Say that again and I will be.',
    },
    {
      task: {
        mode: 'function',
        starter: 'class Puppet:\n    def __init__(self, name):\n        pass\n\n    def catch(self, n):\n        pass\n\ndef evening(hers, his):\n    bibi = Puppet("Bibi")\n    zoltan = Puppet("Zoltan")\n    for n in hers:\n        bibi.catch(n)\n    for n in his:\n        zoltan.catch(n)\n    return [bibi.flowers, zoltan.flowers]',
        checks: [
          { call: 'evening([3, 2], [4])', want: [5, 4] },
          { call: 'evening([3, 2], [])', want: [5, 0] },
          { call: 'evening([1, 1, 1], [6, 2])', want: [3, 8] },
          { call: 'Puppet("Zoltan").name', want: 'Zoltan' },
          { call: 'Puppet("Bibi").flowers', want: 0 },
          { call: 'evening([0], [7])', want: [0, 7] },
        ],
        answers: [
          'class Puppet:\n    def __init__(self, name):\n        self.name = name\n        self.flowers = 0\n\n    def catch(self, n):\n        self.flowers = self.flowers + n\n\ndef evening(hers, his):\n    bibi = Puppet("Bibi")\n    zoltan = Puppet("Zoltan")\n    for n in hers:\n        bibi.catch(n)\n    for n in his:\n        zoltan.catch(n)\n    return [bibi.flowers, zoltan.flowers]',
          'class Puppet:\n    def __init__(self, name):\n        self.name = name\n        self.flowers = 0\n\n    def catch(self, n):\n        self.flowers += n\n\ndef evening(hers, his):\n    bibi = Puppet("Bibi")\n    zoltan = Puppet("Zoltan")\n    for n in hers:\n        bibi.catch(n)\n    for n in his:\n        zoltan.catch(n)\n    return [bibi.flowers, zoltan.flowers]',
        ],
        wrong: [
          {
            code: 'class Puppet:\n    def __init__(self, name):\n        self.name = name\n        self.flowers = 0\n\n    def catch(self, n):\n        self.flowers = n\n\ndef evening(hers, his):\n    bibi = Puppet("Bibi")\n    zoltan = Puppet("Zoltan")\n    for n in hers:\n        bibi.catch(n)\n    for n in his:\n        zoltan.catch(n)\n    return [bibi.flowers, zoltan.flowers]',
            slip: 'drops the old flowers and keeps only the last throw',
          },
          {
            code: 'class Puppet:\n    def __init__(self, name):\n        self.name = name\n        self.flowers = 0\n\n    def catch(self, n):\n        flowers = self.flowers + n\n\ndef evening(hers, his):\n    bibi = Puppet("Bibi")\n    zoltan = Puppet("Zoltan")\n    for n in hers:\n        bibi.catch(n)\n    for n in his:\n        zoltan.catch(n)\n    return [bibi.flowers, zoltan.flowers]',
            slip: 'adds them up under a plain name, and that name goes out',
          },
          {
            code: 'class Puppet:\n    def __init__(self, name):\n        self.name = name\n\n    def catch(self, n):\n        self.flowers = 0\n        self.flowers += n\n\ndef evening(hers, his):\n    bibi = Puppet("Bibi")\n    zoltan = Puppet("Zoltan")\n    for n in hers:\n        bibi.catch(n)\n    for n in his:\n        zoltan.catch(n)\n    return [bibi.flowers, zoltan.flowers]',
            slip: 'starts again from 0 at every catch',
          },
        ],
      },
      ask: 'They throw flowers at us. Count mine. And his, if you must.',
      job: 'A new puppet keeps its `name` and starts with 0 `flowers`. `catch(n)` adds `n` to its own `flowers`. `evening` is already there. It throws `hers` to Bibi and `his` to Zoltan.',
      given: { hers: 'flowers thrown to Bibi, throw by throw', his: 'flowers thrown to Zoltan, throw by throw' },
      opener: {
        kind: 'leap',
        code: 'class Jar:\n    def __init__(self):\n        self.sweets = 5\n    def eat(self, n):\n        self.sweets = self.sweets - n\nmine = Jar()\nyours = Jar()\nmine.eat(2)\nprint(mine.sweets, yours.sweets)',
        planks: ['3 3', '5 5', '3 5'],
        right: 2,
        why: 'Each jar holds its own number. I only ate from mine.',
        but: ['`mine.eat(2)` only changes `mine`. The other jar stays full.', '`self` is my jar there. So the two sweets are gone for good.'],
      },
      tell: ['Two jars, one pattern. I eat from one of them.', 'The thing before the dot is the one I change.'],
      scrap: {
        code: 'class Cat:\n    def __init__(self, name):\n        self.name = name\n        self.naps = 0\n\n    def nap(self):\n        self.naps += 1\n\nmilo = Cat("Milo")\nmilo.nap()\nmilo.nap()\nprint(milo.naps)',
        notes: ['Two places to fill. One runs once per puppet, the other at every throw.', 'The count has to hang on `self` before anybody can add to it.', 'self.name = ___\nself.flowers = ___\n...\nself.flowers += ___'],
      },
      deep: 'A function inside a class belongs to everything made from it. In `bibi.catch(3)` the puppet before the dot becomes `self`, and 3 becomes `n`. So `self.flowers` means her flowers when she catches, and his when he does. I write the lines once and they work for both.',
      done: 'Five. He has four. Not that I was counting.',
    },
    {
      task: {
        mode: 'stdout',
        starter:
          'class Puppet:\n    def __init__(self, name, flowers):\n        self.name = name\n        self.flowers = flowers\n\n    def give(self, other, n):\n        pass\n\nbibi = Puppet("Bibi", hers)\nzoltan = Puppet("Zoltan", his)\nprint(bibi.give(zoltan, n))\nprint(zoltan.give(bibi, 1))\nprint(bibi.name, bibi.flowers)\nprint(zoltan.name, zoltan.flowers)',
        checks: [
          { setup: 'hers = 9\nhis = 0\nn = 4', want: 'True\nTrue\nBibi 6\nZoltan 3' },
          { setup: 'hers = 9\nhis = 0\nn = 12', want: 'False\nFalse\nBibi 9\nZoltan 0' },
          { setup: 'hers = 5\nhis = 2\nn = 5', want: 'True\nTrue\nBibi 1\nZoltan 6' },
          { setup: 'hers = 3\nhis = 1\nn = 4', want: 'False\nTrue\nBibi 4\nZoltan 0' },
          { setup: 'hers = 0\nhis = 0\nn = 0', want: 'True\nFalse\nBibi 0\nZoltan 0' },
        ],
        answers: [
          'class Puppet:\n    def __init__(self, name, flowers):\n        self.name = name\n        self.flowers = flowers\n\n    def give(self, other, n):\n        if self.flowers < n:\n            return False\n        self.flowers -= n\n        other.flowers += n\n        return True\n\nbibi = Puppet("Bibi", hers)\nzoltan = Puppet("Zoltan", his)\nprint(bibi.give(zoltan, n))\nprint(zoltan.give(bibi, 1))\nprint(bibi.name, bibi.flowers)\nprint(zoltan.name, zoltan.flowers)',
        ],
        wrong: [
          {
            code: 'class Puppet:\n    def __init__(self, name, flowers):\n        self.name = name\n        self.flowers = flowers\n\n    def give(self, other, n):\n        if self.flowers <= n:\n            return False\n        self.flowers -= n\n        other.flowers += n\n        return True\n\nbibi = Puppet("Bibi", hers)\nzoltan = Puppet("Zoltan", his)\nprint(bibi.give(zoltan, n))\nprint(zoltan.give(bibi, 1))\nprint(bibi.name, bibi.flowers)\nprint(zoltan.name, zoltan.flowers)',
            slip: 'refuses when they want to give away every last one',
          },
          {
            code: 'class Puppet:\n    def __init__(self, name, flowers):\n        self.name = name\n        self.flowers = flowers\n\n    def give(self, other, n):\n        self.flowers -= n\n        other.flowers += n\n        if self.flowers < 0:\n            return False\n        return True\n\nbibi = Puppet("Bibi", hers)\nzoltan = Puppet("Zoltan", his)\nprint(bibi.give(zoltan, n))\nprint(zoltan.give(bibi, 1))\nprint(bibi.name, bibi.flowers)\nprint(zoltan.name, zoltan.flowers)',
            slip: 'moves the flowers first and asks afterwards',
          },
          {
            code: 'class Puppet:\n    def __init__(self, name, flowers):\n        self.name = name\n        self.flowers = flowers\n\n    def give(self, other, n):\n        if self.flowers < n:\n            return False\n        self.flowers -= n\n        zoltan.flowers += n\n        return True\n\nbibi = Puppet("Bibi", hers)\nzoltan = Puppet("Zoltan", his)\nprint(bibi.give(zoltan, n))\nprint(zoltan.give(bibi, 1))\nprint(bibi.name, bibi.flowers)\nprint(zoltan.name, zoltan.flowers)',
            slip: 'gives to Zoltan every time, even when he is the giver',
          },
        ],
      },
      ask: 'Zoltan hardly caught any. Give him some, before I change my mind.',
      job: '`give(other, n)` moves `n` flowers from this puppet to `other` and returns `True`. With fewer flowers it moves nothing and returns `False`. Bibi gives `n` of `hers`. Then Zoltan tries to give back 1 of `his`.',
      given: { hers: 'the flowers Bibi has', his: 'the flowers Zoltan has', n: 'how many Bibi wants to give' },
      opener: {
        kind: 'toy',
        code: 'class Cat:\n    def __init__(self, age):\n        self.age = age\n    def is_older(self, other):\n        return self.age > other.age\nmilo = Cat({{3|1..9}})\nsox = Cat({{6|1..9}})\nprint(milo.is_older(sox), sox.is_older(milo))',
        goal: 'False False',
        ask: 'Neither cat may be older. Make it say so.',
      },
      tell: ['I hand one whole cat to the other. Nobody scratches.', '`self` stands before the dot. `other` stands in the parentheses.'],
      scrap: {
        code: 'class Cup:\n    def __init__(self, tea):\n        self.tea = tea\n\n    def pour(self, other):\n        other.tea = other.tea + self.tea\n        self.tea = 0\n        return other.tea\n\nbig = Cup(5)\nsmall = Cup(2)\nprint(big.pour(small), big.tea)',
        notes: ['Start with no. I was always good at no. Too few flowers, `return False`, finished.', 'Then two pockets change. One loses `n`, the other gains it.', 'if self.flowers < ___:\n    return ___\nself.flowers -= ___\nother.flowers += ___\nreturn ___'],
      },
      deep: '`other` is a name with a whole puppet hanging on it. So `other.flowers` is his number or hers, whoever was handed in. In the first call Bibi is `self`. In the second call she is `other`. Ask your question before anything moves. A `return False` does not bring flowers back.',
      done: 'He gave me one back. I am keeping that one.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Room:\n    pass\n\nhouse = Room(seats)\nfor k in groups:\n    print(house.admit(k))\nprint(house.free)',
      checks: [
        { setup: 'seats = 5\ngroups = [2, 4]', want: '2\n3\n0' },
        { setup: 'seats = 8\ngroups = [2, 4]', want: '2\n4\n2' },
        { setup: 'seats = 3\ngroups = [3, 2, 1]', want: '3\n0\n0\n0' },
        { setup: 'seats = 0\ngroups = [1]', want: '0\n0' },
        { setup: 'seats = 7\ngroups = [0, 2, 3]', want: '0\n2\n3\n2' },
        { setup: 'seats = 4\ngroups = []', want: '4' },
      ],
      answers: [
        'class Room:\n    def __init__(self, seats):\n        self.free = seats\n\n    def admit(self, k):\n        if k > self.free:\n            k = self.free\n        self.free -= k\n        return k\n\nhouse = Room(seats)\nfor k in groups:\n    print(house.admit(k))\nprint(house.free)',
        'class Room:\n    def __init__(self, seats):\n        self.free = seats\n\n    def admit(self, k):\n        got_in = min(k, self.free)\n        self.free = self.free - got_in\n        return got_in\n\nhouse = Room(seats)\nfor k in groups:\n    print(house.admit(k))\nprint(house.free)',
      ],
      wrong: [
        {
          code: 'class Room:\n    def __init__(self, seats):\n        self.free = seats\n\n    def admit(self, k):\n        self.free -= k\n        return k\n\nhouse = Room(seats)\nfor k in groups:\n    print(house.admit(k))\nprint(house.free)',
          slip: 'lets everybody in, until there are fewer than no seats',
        },
        {
          code: 'class Room:\n    def __init__(self, seats):\n        self.free = seats\n\n    def admit(self, k):\n        if k > self.free:\n            return 0\n        self.free -= k\n        return k\n\nhouse = Room(seats)\nfor k in groups:\n    print(house.admit(k))\nprint(house.free)',
          slip: 'sends the whole group away when some of them would fit',
        },
        {
          code: 'class Room:\n    def __init__(self, seats):\n        self.free = seats\n\n    def admit(self, k):\n        if k > self.free:\n            return self.free\n        self.free -= k\n        return k\n\nhouse = Room(seats)\nfor k in groups:\n    print(house.admit(k))\nprint(house.free)',
          slip: 'fills the last seats and still calls them free',
        },
      ],
    },
    ask: 'Open the doors. One seat each, and nobody on my lap.',
    job: 'Write `Room`. Its `free` counts the empty chairs, at first all the `seats`. `admit(k)` lets in as many of `k` people as fit and returns that number. After all the `groups`, the sign shows `free`.',
    given: { seats: 'chairs in the theatre', groups: 'how many people come in each group' },
    done: 'All full. And somebody at the keyhole. Leave him there.',
  },
  returns: [
    {
      who: 'A fairground hand',
      task: '65-objects/b0',
      ask: 'Ring the bell, win a fish. It never remembers the best swing.',
      job: 'Each `Arcade()` starts with `best` at 0. `play(points)` returns `True` when `points` is higher than `best`, and keeps it as the new `best`. If not, it returns `False`. `scores` is already there.',
      given: { points: 'how hard this swing was', games: 'every swing of the evening' },
      done: 'It remembers now. So does my thumb.',
    },
    {
      who: 'Four aunts playing dominoes',
      task: '65-objects/b1',
      ask: 'Whose turn is it? No, dear. Whose turn is it really?',
      job: '`Table(players)` starts at the first name. `turn()` returns the name whose turn it is and moves on. After the last comes the first again. Each table keeps its own place. `play` is already there.',
      given: { players: 'the names, in the order they sit', n: 'how many turns to take' },
      done: 'It was my turn the whole time and they knew.',
    },
    {
      who: 'A clerk behind glass',
      task: '65-objects/b5',
      ask: 'I shout next, and eleven people stand up.',
      job: '`Desk(letter)` hands out tickets. `take()` returns the next one: `B1`, then `B2`. `serve()` returns the oldest ticket still waiting, or `NONE`. Each desk counts on its own. `day` is already there.',
      given: { letter: 'the letter on every ticket', steps: 'takes and serves, in order' },
      done: 'I called B1. One person stood up. One.',
    },
  ],
}
