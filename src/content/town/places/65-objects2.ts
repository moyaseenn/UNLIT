import type { Place } from '../../town'

export const place: Place = {
  id: '65-objects2',
  name: 'The Greenhouse',
  kind: 'greenhouse',
  features: ['a glass roof patched with coloured panes', 'one pot on the top shelf, much bigger than the rest', 'hundreds of plant labels washed blank'],
  alive: 'the panes glow green and every leaf turns to look at you',
  gift: 'bounce',
  owner: { name: 'Leocadia', look: { build: 'old', head: 'bun', extra: 'apron' }, habit: 'asks plants questions and answers for them' },
  idea: 'Teach a thing to say what it is',
  pays: { code: 'class Me:\n    def __str__(self):\n        return "it was me "\ntrail = str(Me())', says: 'Whatever you hand back there is what drifts behind you.' },
  arrive: 'Who is at the door, fern? A visitor, she says. Come in.',
  lit: 'Good evening, said the moonflower. That was not me talking.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        pass',
        frame: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def «       »(self):\n        return self.name + " (" + «              » + " days)"',
        checks: [
          { call: 'str(Plant("Fern", 2))', want: 'Fern (2 days)' },
          { call: 'str(Plant("Moss", 0))', want: 'Moss (0 days)' },
          { call: 'str(Plant("Old Oak", 14))', want: 'Old Oak (14 days)' },
          { call: 'str(Plant("Bud", 1))', want: 'Bud (1 days)' },
        ],
        answers: [
          'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + str(self.days) + " days)"',
          'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return f"{self.name} ({self.days} days)"',
        ],
        wrong: [
          { code: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + self.days + " days)"', slip: 'joins a number onto writing, and those two do not hold' },
          { code: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        print(self.name + " (" + str(self.days) + " days)")', slip: 'shows it instead of handing it back' },
          { code: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return "Fern (2 days)"', slip: 'says the same thing for every plant' },
        ],
      },
      ask: 'The rain took their labels. Now I ask, and nobody answers.',
      job: '`__str__` returns what a plant says about itself: its `name`, then its `days` in parentheses, like `Fern (2 days)`. The word is always `days`, even for 1.',
      given: { name: 'what the plant is called', days: 'days since it had water' },
      opener: {
        kind: 'carry',
        code: 'class Cat:\n    def __init__(self, name):\n        self.name = name\n    def __str__(self):\n        return "I am " + self.name\ntom = Cat("Tom")\nprint(tom)\nprint("Bye")',
        stops: [
          { line: 7, pick: 'road' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['Somebody wants me to print a whole cat.', 'I ask the cat for words. `__str__` is where it keeps them.'],
      scrap: {
        code: 'class Boat:\n    def __init__(self, name, crates):\n        self.name = name\n        self.crates = crates\n\n    def __str__(self):\n        return self.name + " carries " + str(self.crates)\n\nprint(Boat("Otter", 6))',
        notes: ['It hands the words back. It does not print them. Ask gently. I never did.', 'Glue the pieces together with `+`. A number has to become text first.', 'return self.___ + " (" + str(self.___) + "___)"'],
      },
      deep: '`print` can only print text. When I am handed a thing you made, I look in its class for `__str__`, run it, and print what comes back. `str(fern)` does the same. The underscores mean that I call it, not you. It has to `return` text. If it prints instead, I come back with nothing and stop.',
      done: 'Two days without water? Oh, fern. You should have said.',
    },
    {
      task: '65-objects2/1',
      ask: 'Are you thirsty? Everybody says yes. I need the truth.',
      job: 'Finish `thirsty(plants, limit)`. It returns a list with the `name` of every plant whose `days` is `limit` or more, in shelf order. When nobody is thirsty the list is empty.',
      given: { plants: 'the plants on the shelf', limit: 'days without water that is too long' },
      opener: {
        kind: 'toy',
        code: 'class Pet:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\npets = [Pet("Tom", 3), Pet("Rex", 8), Pet("Bo", 5)]\nprint(pets[{{0|0..2}}].age + pets[{{0|0..2}}].age)',
        goal: '13',
        ask: 'Find the two who are 13 together.',
      },
      tell: ['This list holds pets. Not their names. The pets.', 'First I find the pet. Then the dot asks it something.'],
      scrap: {
        code: 'class Pet:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\npets = [Pet("Tom", 3), Pet("Rex", 8)]\ntotal = 0\nfor pet in pets:\n    total += pet.age\nprint(total)',
        notes: ['Walk along the shelf. What you hold at each stop is a whole plant.', 'Ask it twice with a dot. `days` for the question, `name` for the list.', 'names = []\nfor plant in ___:\n    if plant.___ >= ___:\n        names.append(plant.___)\nreturn ___'],
      },
      deep: 'A list can hold anything, also things you made yourself. The loop hands me one whole plant at a time. I ask for its number with `plant.days` and for its name with `plant.name`. The answer should be a list of names. If I append `plant`, I hand back the pot, the soil and everything.',
      done: 'Ivy and Moss, then. Fern, you swore you were fainting.',
    },
    {
      task: {
        mode: 'stdout',
        starter:
          'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + str(self.days) + " days)"\n\n',
        checks: [
          { setup: 'pairs = [["Fern", 2], ["Moss", 0]]', want: 'Fern (2 days)\nMoss (0 days)' },
          { setup: '__name__ = "plant"\npairs = [["Fern", 2], ["Moss", 0]]', want: '' },
          { setup: 'pairs = [["Old Oak", 14]]', want: 'Old Oak (14 days)' },
          { setup: '__name__ = "garden"\npairs = [["Ivy", 7]]', want: '' },
          { setup: 'pairs = [["Ivy", 7], ["Ivy", 7], ["Sage", 3]]', want: 'Ivy (7 days)\nIvy (7 days)\nSage (3 days)' },
          { setup: 'pairs = []', want: '' },
        ],
        answers: [
          'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + str(self.days) + " days)"\n\nif __name__ == "__main__":\n    for name, days in pairs:\n        print(Plant(name, days))',
          'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + str(self.days) + " days)"\n\nif __name__ == "__main__":\n    for pair in pairs:\n        plant = Plant(pair[0], pair[1])\n        print(plant)',
        ],
        wrong: [
          {
            code: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + str(self.days) + " days)"\n\nfor name, days in pairs:\n    print(Plant(name, days))',
            slip: 'talks every time, also when another file imports it',
          },
          {
            code: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + str(self.days) + " days)"\n\nif __name__ == "main":\n    for name, days in pairs:\n        print(Plant(name, days))',
            slip: 'leaves the underscores off `__main__`, so the answer is always no',
          },
          {
            code: 'class Plant:\n    def __init__(self, name, days):\n        self.name = name\n        self.days = days\n\n    def __str__(self):\n        return self.name + " (" + str(self.days) + " days)"\n\nif __name__ == "__main__":\n    for name, days in pairs:\n        print(name, days)',
            slip: 'prints the pair and never makes a plant',
          },
        ],
      },
      ask: 'My neighbour borrows this page. He does not want my plants talking.',
      job: 'Under the class, print a `Plant` for every pair in `pairs`, but only when this file is the one being run. When another file imports it, `__name__` holds another word. Then show nothing.',
      given: { pairs: 'a name and its days, each time' },
      opener: {
        kind: 'carry',
        code: 'print(__name__)\nif __name__ == "bakery":\n    print("BORROWED")\nif __name__ == "__main__":\n    print("AT HOME")\nprint("BYE")',
        stops: [
          { line: 2, pick: 'road' },
          { line: 4, pick: 'road' },
        ],
      },
      tell: ['I hang one lantern before your first line. Its name is `__name__`.', 'When somebody imports this file, the lantern holds the file\'s name instead: `bakery`.'],
      scrap: {
        code: 'def double(n):\n    return n * 2\n\nif __name__ == "__main__":\n    print(double(4))',
        notes: ['I lent a page once and it sang all night. Put the talking under a question.', 'The question is about `__name__`. Two underscores on each side, and `"__main__"` wears quotes as well.', 'if __name__ == "___":\n    for ___, ___ in ___:\n        print(___)'],
      },
      deep: 'The file you run is always called `__main__`. When another file fetches it with `import`, I still read it from top to bottom, but then `__name__` is the file\'s own name, like `plant`. That is night 2. I learn the class both times. What stands under the `if` only happens at home.',
      done: 'He says they are very polite. They are not.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Flower:\n    pass\n\nmoon = Flower("Moonflower", need)\nrose = Flower("Rose", 3)\nprint(moon)\nfor n in pours:\n    moon.water(n)\n    print(moon)\nrose.water(cup)\nprint(rose)',
      checks: [
        { setup: 'need = 5\npours = [2, 3]\ncup = 1', want: 'Moonflower: bud\nMoonflower: bud\nMoonflower: open\nRose: bud' },
        { setup: 'need = 6\npours = [2, 3]\ncup = 3', want: 'Moonflower: bud\nMoonflower: bud\nMoonflower: bud\nRose: open' },
        { setup: 'need = 4\npours = [1, 2, 3, 1]\ncup = 9', want: 'Moonflower: bud\nMoonflower: bud\nMoonflower: bud\nMoonflower: open\nMoonflower: open\nRose: open' },
        { setup: 'need = 3\npours = [9]\ncup = 0', want: 'Moonflower: bud\nMoonflower: open\nRose: bud' },
        { setup: 'need = 2\npours = []\ncup = 2', want: 'Moonflower: bud\nRose: bud' },
      ],
      answers: [
        'class Flower:\n    def __init__(self, name, need):\n        self.name = name\n        self.need = need\n        self.wet = 0\n\n    def water(self, n):\n        self.wet += n\n\n    def __str__(self):\n        if self.wet >= self.need:\n            return self.name + ": open"\n        return self.name + ": bud"\n\nmoon = Flower("Moonflower", need)\nrose = Flower("Rose", 3)\nprint(moon)\nfor n in pours:\n    moon.water(n)\n    print(moon)\nrose.water(cup)\nprint(rose)',
      ],
      wrong: [
        {
          code: 'class Flower:\n    def __init__(self, name, need):\n        self.name = name\n        self.need = need\n        self.wet = 0\n\n    def water(self, n):\n        self.wet += n\n\n    def __str__(self):\n        if self.wet == self.need:\n            return self.name + ": open"\n        return self.name + ": bud"\n\nmoon = Flower("Moonflower", need)\nrose = Flower("Rose", 3)\nprint(moon)\nfor n in pours:\n    moon.water(n)\n    print(moon)\nrose.water(cup)\nprint(rose)',
          slip: 'closes it again after one drop too many',
        },
        {
          code: 'class Flower:\n    def __init__(self, name, need):\n        self.name = name\n        self.need = need\n        self.wet = 0\n\n    def water(self, n):\n        self.wet = n\n\n    def __str__(self):\n        if self.wet >= self.need:\n            return self.name + ": open"\n        return self.name + ": bud"\n\nmoon = Flower("Moonflower", need)\nrose = Flower("Rose", 3)\nprint(moon)\nfor n in pours:\n    moon.water(n)\n    print(moon)\nrose.water(cup)\nprint(rose)',
          slip: 'forgets every drop before the last ones',
        },
        {
          code: 'class Flower:\n    def __init__(self, name, need):\n        self.name = name\n        self.need = need\n        self.wet = 0\n\n    def water(self, n):\n        self.wet += n\n\n    def __str__(self):\n        if self.wet > self.need:\n            return self.name + ": open"\n        return self.name + ": bud"\n\nmoon = Flower("Moonflower", need)\nrose = Flower("Rose", 3)\nprint(moon)\nfor n in pours:\n    moon.water(n)\n    print(moon)\nrose.water(cup)\nprint(rose)',
          slip: 'keeps it shut at exactly enough',
        },
      ],
    },
    ask: 'The old lamplighter left me this one. It has never opened.',
    job: 'Write `Flower(name, need)`. It starts dry, and `water(n)` adds `n` drops. With `need` drops or more it prints like `Rose: open`, with fewer like `Moonflower: bud`. The lines below do the watering, with `pours` and `cup`.',
    given: { need: 'drops the moonflower needs to open', pours: 'drops for the moonflower, each time', cup: 'drops for the rose' },
    done: 'Fifty years, and it opened for us. Look, fern.',
  },
  returns: [
    {
      who: 'A music teacher',
      task: '65-objects2/b1',
      ask: 'Three fiddles and a tuba. Which room will have us?',
      job: 'Every room in `rooms` has a `tag` and its `seats`. Write `first_room(rooms, need)`. It returns the `tag` of the first room with `need` seats or more. When there is none, it returns the text `none`.',
      given: { rooms: 'the rooms, in the order to try', need: 'how many people need a seat' },
      done: 'Room B it is. Somebody should warn room A.',
    },
    {
      who: 'A swimming judge',
      task: '65-objects2/b4',
      ask: 'Two swimmers, two clocks, and a very loud father on each side.',
      job: '`Race(left, right)` keeps both times as `left` and `right`. `str(race)` gives `left` when the left time is shorter, `right` when the right time is shorter, and `tie` when they are the same.',
      given: { left: 'seconds for the left swimmer', right: 'seconds for the right swimmer' },
      done: 'Left. Both fathers are shouting. One of them is happy.',
    },
    {
      who: 'A soup cook',
      task: {
        mode: 'stdout',
        starter: 'class Pot:\n    def __init__(self, bowls):\n        self.bowls = bowls\n\n    def serve(self, n):\n        self.bowls -= n\n\n    def __str__(self):\n        return "SOUP, " + str(self.bowls) + " BOWLS"\n\n',
        checks: [
          { setup: 'bowls = 20\ntables = [4, 6]', want: 'SOUP, 10 BOWLS' },
          { setup: '__name__ = "soup"\nbowls = 20\ntables = [4, 6]', want: '' },
          { setup: 'bowls = 9\ntables = [2, 3, 4]', want: 'SOUP, 0 BOWLS' },
          { setup: '__name__ = "wedding"\nbowls = 80\ntables = [12]', want: '' },
          { setup: 'bowls = 7\ntables = []', want: 'SOUP, 7 BOWLS' },
        ],
        answers: [
          'class Pot:\n    def __init__(self, bowls):\n        self.bowls = bowls\n\n    def serve(self, n):\n        self.bowls -= n\n\n    def __str__(self):\n        return "SOUP, " + str(self.bowls) + " BOWLS"\n\nif __name__ == "__main__":\n    pot = Pot(bowls)\n    for n in tables:\n        pot.serve(n)\n    print(pot)',
        ],
        wrong: [
          {
            code: 'class Pot:\n    def __init__(self, bowls):\n        self.bowls = bowls\n\n    def serve(self, n):\n        self.bowls -= n\n\n    def __str__(self):\n        return "SOUP, " + str(self.bowls) + " BOWLS"\n\npot = Pot(bowls)\nfor n in tables:\n    pot.serve(n)\nprint(pot)',
            slip: 'shouts in the other kitchen too',
          },
          {
            code: 'class Pot:\n    def __init__(self, bowls):\n        self.bowls = bowls\n\n    def serve(self, n):\n        self.bowls -= n\n\n    def __str__(self):\n        return "SOUP, " + str(self.bowls) + " BOWLS"\n\nif __name__ == "__main__":\n    pot = Pot(bowls)\n    for n in tables:\n        pot.serve(n)\nprint(pot)',
            slip: 'leaves `print` outside, so next door asks for a pot nobody made',
          },
          {
            code: 'class Pot:\n    def __init__(self, bowls):\n        self.bowls = bowls\n\n    def serve(self, n):\n        self.bowls -= n\n\n    def __str__(self):\n        return "SOUP, " + str(self.bowls) + " BOWLS"\n\nif __name__ == "__main__":\n    pot = Pot(bowls)\n    for n in tables:\n        pot.serve(n)\n        print(pot)',
            slip: 'shouts again after every table',
          },
        ],
      },
      ask: 'The next kitchen borrows my pot. They do not want my shouting.',
      job: 'When this file is the one being run, make a `Pot` with `bowls` in it, `serve` every number in `tables`, then print the pot once. When another file imports it, show nothing.',
      given: { bowls: 'bowls of soup in the pot', tables: 'bowls for each table' },
      done: 'Quiet next door. In here, SOUP.',
    },
  ],
}
