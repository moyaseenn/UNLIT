import type { Place } from '../../town'

export const place: Place = {
  id: '66-adt',
  name: 'The Canteen',
  kind: 'canteen',
  features: ['a tower of plates taller than the cook, leaning a little', 'one long bench worn into dips by sitting', 'a soup pot with its own chimney'],
  alive: 'steam rolls out over the bench and the plates go down one by one, clack, clack',
  gift: 'lift',
  owner: { name: 'Ignacia', look: { build: 'broad', head: 'bun', extra: 'apron' }, habit: 'only ever takes the top plate' },
  idea: 'Build a pile and a line by hand',
  pays: { code: 'colours = ["rose", "gold", "jade"]\nfor i in range(steps % 3):\n    colours.append(colours.pop(0))\nglow = colours[0]', says: 'Every step, the colour in front goes to the back.' },
  arrive: 'Take a plate. The top one. No. The top one.',
  lit: 'One bowl left. Sit. No, properly. Sit.',
  floors: [
    {
      task: {
        mode: 'stdout',
        starter: 'class Pile:\n    def __init__(self):\n        self.plates = []\n\n    def push(self, plate):\n        pass\n\n    def peek(self):\n        pass\n\n    def pop(self):\n        pass\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop())\nprint(pile.pop())',
        checks: [
          { setup: 'washed = ["red", "blue"]', want: 'blue\nblue\nred' },
          { setup: 'washed = ["white"]', want: 'white\nwhite\nNone' },
          { setup: 'washed = ["red", "blue", "green"]', want: 'green\ngreen\nblue' },
          { setup: 'washed = []', want: 'None\nNone\nNone' },
          { setup: 'washed = ["tan", "tan", "pink", "gold"]', want: 'gold\ngold\npink' },
        ],
        answers: [
          'class Pile:\n    def __init__(self):\n        self.plates = []\n\n    def push(self, plate):\n        self.plates.append(plate)\n\n    def peek(self):\n        if not self.plates:\n            return None\n        return self.plates[-1]\n\n    def pop(self):\n        if not self.plates:\n            return None\n        return self.plates.pop()\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop())\nprint(pile.pop())',
          'class Pile:\n    def __init__(self):\n        self.plates = []\n\n    def push(self, plate):\n        self.plates.insert(0, plate)\n\n    def peek(self):\n        if len(self.plates) == 0:\n            return None\n        return self.plates[0]\n\n    def pop(self):\n        if len(self.plates) == 0:\n            return None\n        return self.plates.pop(0)\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop())\nprint(pile.pop())',
        ],
        wrong: [
          {
            code: 'class Pile:\n    def __init__(self):\n        self.plates = []\n\n    def push(self, plate):\n        self.plates.append(plate)\n\n    def peek(self):\n        if not self.plates:\n            return None\n        return self.plates.pop()\n\n    def pop(self):\n        if not self.plates:\n            return None\n        return self.plates.pop()\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop())\nprint(pile.pop())',
            slip: 'takes the plate away when it was only asked to look',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.plates = []\n\n    def push(self, plate):\n        self.plates.append(plate)\n\n    def peek(self):\n        if not self.plates:\n            return None\n        return self.plates[0]\n\n    def pop(self):\n        if not self.plates:\n            return None\n        return self.plates.pop(0)\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop())\nprint(pile.pop())',
            slip: 'pulls plates out from the bottom, and the tower comes down',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.plates = []\n\n    def push(self, plate):\n        self.plates.append(plate)\n\n    def peek(self):\n        return self.plates[-1]\n\n    def pop(self):\n        return self.plates.pop()\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop())\nprint(pile.pop())',
            slip: 'reaches for a plate when there are none, and I stop',
          },
        ],
      },
      ask: 'Wash one, on top. Need one, from the top. Never the middle.',
      job: '`push(plate)` puts one on top. `peek()` returns the top plate and leaves it there. `pop()` returns it and takes it off. With no plates, both return `None`. The `washed` plates go on in order.',
      given: { washed: 'clean plates, first one washed first' },
      opener: {
        kind: 'carry',
        code: 'tower = []\ntower.append("maps")\ntower.append("poems")\nprint(tower[-1])\nprint(tower.pop())\nprint(tower)',
        stops: [
          { line: 5, pick: 'value', wrong: ['maps', 'None'] },
          { line: 6, pick: 'value', wrong: ['[\'maps\', \'poems\']', '[\'poems\']'] },
        ],
      },
      tell: ['A tower of books. The end of the list is the top.', '`[-1]` looks at the top. `pop()` takes it and hands it to me.'],
      scrap: {
        code: 'class Diary:\n    def __init__(self):\n        self.pages = []\n\n    def write(self, page):\n        self.pages.append(page)\n\n    def last(self):\n        if not self.pages:\n            return "nothing yet"\n        return self.pages[-1]\n\ndiary = Diary()\nprint(diary.last())\ndiary.write("Rain. Lit nine lamps.")\nprint(diary.last())',
        notes: ['Pick one end of the list and call it the top. Then stay there. I once used both. Crash.', 'To look is one thing, to take is another. Both ask the same question first: is there anything there?', 'self.plates.___(plate)\n...\nif not self.plates:\n    return ___\nreturn self.plates[___]\n...\nreturn self.plates.___()'],
      },
      deep: 'A list lets you reach in anywhere. Your pile does not. It has three doors, `push`, `peek` and `pop`, and all of them open at the top. That is a promise, and people build on promises. In books a pile like this is called a stack. The last one on is the first one off.',
      done: 'I think the red one was starting to sulk.',
    },
    {
      task: {
        mode: 'stdout',
        starter:
          'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        pass\n\n    def serve(self):\n        pass\n\n    def ahead(self, name):\n        pass\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
        checks: [
          { setup: 'names = ["Ana", "Ben", "Cy"]\nwho = "Cy"', want: 'Ana\n1\nBen\nCy' },
          { setup: 'names = ["Dia", "Eve"]\nwho = "Eve"', want: 'Dia\n0\nEve\nNone' },
          { setup: 'names = ["Bo", "Cy", "Ana", "Eve", "Dia"]\nwho = "Dia"', want: 'Bo\n3\nCy\nAna' },
          { setup: 'names = ["Cy", "Ben", "Ana", "Dia"]\nwho = "Ben"', want: 'Cy\n0\nBen\nAna' },
          { setup: 'names = ["Zoe", "Ali", "Mei", "Bo"]\nwho = "Mei"', want: 'Zoe\n1\nAli\nMei' },
        ],
        answers: [
          'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people.pop(0)\n\n    def ahead(self, name):\n        return self.people.index(name)\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
          'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.insert(0, name)\n\n    def serve(self):\n        if len(self.people) == 0:\n            return None\n        return self.people.pop()\n\n    def ahead(self, name):\n        return len(self.people) - 1 - self.people.index(name)\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
          'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people.pop(0)\n\n    def ahead(self, name):\n        count = 0\n        for person in self.people:\n            if person == name:\n                return count\n            count += 1\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
        ],
        wrong: [
          {
            code: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people.pop()\n\n    def ahead(self, name):\n        return self.people.index(name)\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
            slip: 'serves whoever came in last, like a pile',
          },
          {
            code: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people[0]\n\n    def ahead(self, name):\n        return self.people.index(name)\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
            slip: 'serves the first one again and again',
          },
          {
            code: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        return self.people.pop(0)\n\n    def ahead(self, name):\n        return self.people.index(name)\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
            slip: 'calls the next one when nobody is there, and I stop',
          },
          {
            code: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people.pop(0)\n\n    def ahead(self, name):\n        return self.people.index(name) + 1\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve())\nprint(line.ahead(who))\nprint(line.serve())\nprint(line.serve())',
            slip: 'counts the one who asked as well',
          },
        ],
      },
      ask: 'Now soup. People are not plates. We tried that once.',
      job: '`join(name)` puts somebody at the back. `serve()` takes out whoever came first and returns the name, or `None` when nobody is there. `ahead(name)` is how many stand before `name`. The `names` join, `who` asks.',
      given: { names: 'people, in the order they come', who: 'somebody still in line, asking how long' },
      opener: {
        kind: 'leap',
        code: 'line = []\nline.append("Ana")\nline.append("Ben")\nline.append("Cy")\nprint(line.pop())\nprint(line.pop(0))',
        planks: ['Ana\nBen', 'Cy\nAna', 'Ana\nCy'],
        right: 1,
        why: '`pop()` takes the last one who came. `pop(0)` takes the first.',
      },
      tell: ['Three people, one list. Who goes first depends on the door.', 'In at one end, out at the other. That is a line.'],
      scrap: {
        code: 'shelf = ["tea", "salt", "rice"]\nprint(shelf.index("rice"))\nprint(shelf.pop(0))\nprint(shelf.index("rice"))',
        notes: ['Same list as the pile. Only one of the doors has moved.', 'New people go to the end, so place 0 came first. Whoever stands at place 2 has two in front.', 'self.people.___(name)\n...\nif not self.people:\n    return ___\nreturn self.people.___(___)\n...\nreturn self.people.___(name)'],
      },
      deep: 'In books this is called a queue. First in, first out. There is a price, though. When I take place 0 out of a list, everybody behind it moves up one, and I do that one by one. With three people nobody notices. With two hundred you can hear it.',
      done: 'Ana gets hers first. She was here before the pot.',
    },
    {
      task: {
        mode: 'stdout',
        starter:
          'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        pass\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
        checks: [
          { setup: 'moves = ["Ana", "Ben", "Cy", "NEXT"]', want: 'Ana\n0 2' },
          { setup: 'moves = ["Ana", "Ben", "NEXT", "Cy", "NEXT"]', want: 'Ana\nBen\n1 0' },
          { setup: 'moves = ["Ana", "NEXT", "NEXT", "Ben", "NEXT"]', want: 'Ana\nNone\nBen\n0 0' },
          { setup: 'moves = ["NEXT"]', want: 'None\n0 0' },
          { setup: 'moves = ["Eve", "Dia", "Cy", "NEXT", "Bo", "Ana", "NEXT", "NEXT", "NEXT"]', want: 'Eve\nDia\nCy\nBo\n0 1' },
        ],
        answers: [
          'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        if len(self.turn) == 0:\n            while len(self.came) > 0:\n                self.turn.push(self.came.pop())\n        if len(self.turn) == 0:\n            return None\n        return self.turn.pop()\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
          'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        if len(self.turn) == 0:\n            for i in range(len(self.came)):\n                self.turn.push(self.came.pop())\n        if len(self.turn) > 0:\n            return self.turn.pop()\n        return None\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
        ],
        wrong: [
          {
            code: 'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        while len(self.came) > 0:\n            self.turn.push(self.came.pop())\n        if len(self.turn) == 0:\n            return None\n        return self.turn.pop()\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
            slip: 'flips new cards onto the old ones, so Cy pushes in',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        if len(self.came) == 0:\n            return None\n        return self.came.pop()\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
            slip: 'takes the newest card and calls that a line',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        if len(self.came) == 0:\n            return None\n        return self.came.cards.pop(0)\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
            slip: 'pulls a card out from the bottom of the pile',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        if len(self.turn) == 0 and len(self.came) > 0:\n            self.turn.push(self.came.pop())\n        if len(self.turn) == 0:\n            return None\n        return self.turn.pop()\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
            slip: 'flips one card over and leaves the rest lying there',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.cards = []\n    def push(self, card):\n        self.cards.append(card)\n    def pop(self):\n        return self.cards.pop()\n    def __len__(self):\n        return len(self.cards)\n\nclass Line:\n    def __init__(self):\n        self.came = Pile()\n        self.turn = Pile()\n\n    def join(self, name):\n        self.came.push(name)\n\n    def serve(self):\n        if len(self.turn) == 0:\n            while len(self.came) > 0:\n                self.turn.push(self.came.pop())\n        return self.turn.pop()\n\nline = Line()\nfor move in moves:\n    if move == "NEXT":\n        print(line.serve())\n    else:\n        line.join(move)\nprint(len(line.came), len(line.turn))',
            slip: 'reaches for a card when nobody is waiting, and I stop',
          },
        ],
      },
      ask: 'Let them sit. I keep their names in piles. Top card only.',
      job: '`serve()` returns the top card of `turn`. If `turn` is empty, first move every card over from `came`, top one first. Nobody waiting gives `None`. In `moves`, `NEXT` calls `serve()`. Any name joins the line.',
      given: { moves: 'each name that comes, or `NEXT`' },
      opener: {
        kind: 'toy',
        code: 'left = ["egg", "jam", "tea"]\nmiddle = []\nright = []\nwhile len(left) > {{2|0..3}}:\n    middle.append(left.pop())\nwhile len(middle) > {{2|0..3}}:\n    right.append(middle.pop())\nprint(middle, right)',
        goal: '[\'tea\'] [\'egg\', \'jam\']',
        ask: 'Egg and jam on the right, tea in the middle.',
      },
      tell: ['Three piles. I may only touch the tops.', 'Flip a pile over, and what went in first is on top.'],
      scrap: {
        code: 'cards = ["one", "two", "three"]\nflipped = []\nwhile len(cards) > 0:\n    flipped.append(cards.pop())\nprint(flipped)\nprint(flipped.pop())',
        notes: ['Two piles. One for cards coming in, one for cards going out. Look at the second one first.', 'Only flip when it is empty. Flip too early and the new people land on top of the old.', 'if len(self.turn) == ___:\n    while len(self.___) > 0:\n        self.___.push(self.___.pop())\n...\nreturn self.turn.___()'],
      },
      deep: 'From outside nothing has changed. `join` and `serve` still promise the same thing, so nobody at the counter has to know. Inside, no one moves up a place any more. Each card is flipped once and taken once. The promise is one thing. How you keep it is another, and you may change your mind.',
      done: 'Nobody got up. Nobody got skipped. Listen to that. Nothing.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Canteen:\n    pass\n\ncanteen = Canteen()\nfor plate in plates:\n    canteen.wash(plate)\nfor name in names:\n    canteen.join(name)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
      checks: [
        { setup: 'plates = ["gold", "red", "blue"]\nnames = ["Ana", "Ben"]', want: 'Ana blue\nBen red\n0' },
        { setup: 'plates = ["gold", "red", "blue"]\nnames = ["Ana", "Ben", "Cy", "Dia"]', want: 'Ana blue\nBen red\nCy gold\n1' },
        { setup: 'plates = []\nnames = ["Eve", "Bo"]', want: '2' },
        { setup: 'plates = ["gold", "tan"]\nnames = []', want: '0' },
        { setup: 'plates = ["gold"]\nnames = ["Zoe", "Ali", "Mei"]', want: 'Zoe gold\n2' },
      ],
      answers: [
        'class Canteen:\n    def __init__(self):\n        self.pile = []\n        self.line = []\n\n    def wash(self, plate):\n        self.pile.append(plate)\n\n    def join(self, name):\n        self.line.append(name)\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop(0) + " " + self.pile.pop()\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen()\nfor plate in plates:\n    canteen.wash(plate)\nfor name in names:\n    canteen.join(name)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
        'class Canteen:\n    def __init__(self):\n        self.pile = []\n        self.line = []\n\n    def wash(self, plate):\n        self.pile.append(plate)\n\n    def join(self, name):\n        self.line.append(name)\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return f"{self.line.pop(0)} {self.pile.pop()}"\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen()\nfor plate in plates:\n    canteen.wash(plate)\nfor name in names:\n    canteen.join(name)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
      ],
      wrong: [
        {
          code: 'class Canteen:\n    def __init__(self):\n        self.pile = []\n        self.line = []\n\n    def wash(self, plate):\n        self.pile.append(plate)\n\n    def join(self, name):\n        self.line.append(name)\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop(0) + " " + self.pile.pop(0)\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen()\nfor plate in plates:\n    canteen.wash(plate)\nfor name in names:\n    canteen.join(name)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'pulls the bottom plate out first, and the rest come down',
        },
        {
          code: 'class Canteen:\n    def __init__(self):\n        self.pile = []\n        self.line = []\n\n    def wash(self, plate):\n        self.pile.append(plate)\n\n    def join(self, name):\n        self.line.append(name)\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop() + " " + self.pile.pop()\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen()\nfor plate in plates:\n    canteen.wash(plate)\nfor name in names:\n    canteen.join(name)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'feeds the last to arrive and lets the first go hungry',
        },
        {
          code: 'class Canteen:\n    def __init__(self):\n        self.pile = []\n        self.line = []\n\n    def wash(self, plate):\n        self.pile.append(plate)\n\n    def join(self, name):\n        self.line.append(name)\n\n    def ready(self):\n        return len(self.pile) > 0 or len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop(0) + " " + self.pile.pop()\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen()\nfor plate in plates:\n    canteen.wash(plate)\nfor name in names:\n    canteen.join(name)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'carries on when only people or only plates are left',
        },
        {
          code: 'class Canteen:\n    def __init__(self):\n        self.pile = []\n        self.line = []\n\n    def wash(self, plate):\n        self.pile.append(plate)\n\n    def join(self, name):\n        self.line.append(name)\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line[0] + " " + self.pile[-1]\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen()\nfor plate in plates:\n    canteen.wash(plate)\nfor name in names:\n    canteen.join(name)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'looks at both and takes neither, so it never ends',
        },
      ],
    },
    ask: 'Everybody eats tonight. We may even reach the bottom plate.',
    job: '`wash(plate)` adds to the pile, `join(name)` to the line. `ready()` is `True` while both `plates` and `names` are left. `serve()` takes the first name and the top plate, and returns `Ana blue`. `len(canteen)` counts who waits.',
    given: { plates: 'washed in this order', names: 'people, in the order they come' },
    done: 'That is my grandmother\'s plate. Go on. It still works.',
  },
  returns: [
    {
      who: 'A typist in trouble',
      task: {
        mode: 'stdout',
        starter:
          'class Page:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def back(self):\n        pass\n\npage = Page(typed)\nprint(page.back())\nprint(page.letters)',
        checks: [
          { setup: 'typed = ["d", "e", "a", "r", "r", "r"]', want: '3\n[\'d\', \'e\', \'a\']' },
          { setup: 'typed = ["n", "o", "n", "n"]', want: '2\n[\'n\', \'o\']' },
          { setup: 'typed = []', want: '0\n[]' },
          { setup: 'typed = ["a"]', want: '1\n[]' },
          { setup: 'typed = ["o", "o", "o"]', want: '3\n[]' },
          { setup: 'typed = ["s", "i", "r"]', want: '1\n[\'s\', \'i\']' },
        ],
        answers: [
          'class Page:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def back(self):\n        if not self.letters:\n            return 0\n        last = self.letters[-1]\n        count = 0\n        while self.letters and self.letters[-1] == last:\n            self.letters.pop()\n            count += 1\n        return count\n\npage = Page(typed)\nprint(page.back())\nprint(page.letters)',
          'class Page:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def back(self):\n        if len(self.letters) == 0:\n            return 0\n        last = self.letters.pop()\n        count = 1\n        while len(self.letters) > 0 and self.letters[-1] == last:\n            self.letters.pop()\n            count += 1\n        return count\n\npage = Page(typed)\nprint(page.back())\nprint(page.letters)',
        ],
        wrong: [
          {
            code: 'class Page:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def back(self):\n        if not self.letters:\n            return 0\n        last = self.letters[-1]\n        count = self.letters.count(last)\n        self.letters = [x for x in self.letters if x != last]\n        return count\n\npage = Page(typed)\nprint(page.back())\nprint(page.letters)',
            slip: 'takes that letter out of the whole page',
          },
          {
            code: 'class Page:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def back(self):\n        if not self.letters:\n            return 0\n        last = self.letters.pop()\n        if self.letters and self.letters[-1] == last:\n            self.letters.pop()\n            return 2\n        return 1\n\npage = Page(typed)\nprint(page.back())\nprint(page.letters)',
            slip: 'looks once more and then stops looking',
          },
          {
            code: 'class Page:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def back(self):\n        last = self.letters[-1]\n        count = 0\n        while self.letters[-1] == last:\n            self.letters.pop()\n            count += 1\n        return count\n\npage = Page(typed)\nprint(page.back())\nprint(page.letters)',
            slip: 'runs out of letters and keeps reaching, so I stop',
          },
        ],
      },
      ask: 'Dear sir, I began. Then the R got stuck. Now look.',
      job: '`back()` takes off the last letter of `typed`. While the new last one is the same, it takes that off too. It returns how many came off, or `0` for an empty page.',
      given: { typed: 'every letter, the newest one last' },
      done: 'Dea. Good. Now one r, and gently. Gently. Oh no.',
    },
    {
      who: 'A cable car guard',
      task: {
        mode: 'stdout',
        starter:
          'class Line:\n    def __init__(self, groups):\n        self.groups = groups\n\n    def let_in(self, seats):\n        pass\n\nline = Line(groups)\nprint(line.let_in(seats))\nprint(line.groups)',
        checks: [
          { setup: 'groups = [2, 3, 4]\nseats = 6', want: '5\n[4]' },
          { setup: 'groups = [4, 1]\nseats = 2', want: '0\n[4, 1]' },
          { setup: 'groups = [2, 2, 1]\nseats = 4', want: '4\n[1]' },
          { setup: 'groups = [2, 1]\nseats = 3', want: '3\n[]' },
          { setup: 'groups = []\nseats = 5', want: '0\n[]' },
          { setup: 'groups = [3, 5, 1, 2]\nseats = 7', want: '3\n[5, 1, 2]' },
        ],
        answers: [
          'class Line:\n    def __init__(self, groups):\n        self.groups = groups\n\n    def let_in(self, seats):\n        people = 0\n        while self.groups and people + self.groups[0] <= seats:\n            people += self.groups.pop(0)\n        return people\n\nline = Line(groups)\nprint(line.let_in(seats))\nprint(line.groups)',
          'class Line:\n    def __init__(self, groups):\n        self.groups = groups\n\n    def let_in(self, seats):\n        left = seats\n        while len(self.groups) > 0:\n            if self.groups[0] > left:\n                break\n            left -= self.groups.pop(0)\n        return seats - left\n\nline = Line(groups)\nprint(line.let_in(seats))\nprint(line.groups)',
        ],
        wrong: [
          {
            code: 'class Line:\n    def __init__(self, groups):\n        self.groups = groups\n\n    def let_in(self, seats):\n        people = 0\n        while self.groups and people + self.groups[0] < seats:\n            people += self.groups.pop(0)\n        return people\n\nline = Line(groups)\nprint(line.let_in(seats))\nprint(line.groups)',
            slip: 'leaves the last seats empty when a group fits exactly',
          },
          {
            code: 'class Line:\n    def __init__(self, groups):\n        self.groups = groups\n\n    def let_in(self, seats):\n        people = 0\n        stay = []\n        for group in self.groups:\n            if people + group <= seats:\n                people += group\n            else:\n                stay.append(group)\n        self.groups = stay\n        return people\n\nline = Line(groups)\nprint(line.let_in(seats))\nprint(line.groups)',
            slip: 'lets a small group slip past a big one',
          },
          {
            code: 'class Line:\n    def __init__(self, groups):\n        self.groups = groups\n\n    def let_in(self, seats):\n        people = 0\n        while people < seats:\n            people += self.groups.pop(0)\n        return people\n\nline = Line(groups)\nprint(line.let_in(seats))\nprint(line.groups)',
            slip: 'packs them in until somebody hangs out of the door',
          },
        ],
      },
      ask: 'Families go together. I have seen what happens otherwise.',
      job: '`let_in(seats)` takes whole `groups` from the front, until the next one does not fit in the `seats` left. Nobody behind that group gets in either. It returns how many people got in.',
      given: { groups: 'how many in each group, front first', seats: 'seats in the car' },
      done: 'Five up, four waving. The four have packed a cake.',
    },
    {
      who: 'A carousel keeper',
      task: {
        mode: 'stdout',
        starter:
          'class Carousel:\n    def __init__(self, riders):\n        self.riders = riders\n\n    def ride(self, horses):\n        pass\n\ncarousel = Carousel(riders)\nprint(carousel.ride(horses))\nprint(carousel.ride(horses))\nprint(carousel.riders)',
        checks: [
          { setup: 'riders = ["Ana", "Ben", "Cy"]\nhorses = 2', want: '[\'Ana\', \'Ben\']\n[\'Cy\', \'Ana\']\n[\'Ben\', \'Cy\', \'Ana\']' },
          { setup: 'riders = ["Dia", "Bo"]\nhorses = 3', want: '[\'Dia\', \'Bo\']\n[\'Dia\', \'Bo\']\n[\'Dia\', \'Bo\']' },
          { setup: 'riders = ["Al", "Bo", "Cy", "Di", "Eve"]\nhorses = 3', want: '[\'Al\', \'Bo\', \'Cy\']\n[\'Di\', \'Eve\', \'Al\']\n[\'Bo\', \'Cy\', \'Di\', \'Eve\', \'Al\']' },
          { setup: 'riders = []\nhorses = 2', want: '[]\n[]\n[]' },
          { setup: 'riders = ["Mei"]\nhorses = 1', want: '[\'Mei\']\n[\'Mei\']\n[\'Mei\']' },
        ],
        answers: [
          'class Carousel:\n    def __init__(self, riders):\n        self.riders = riders\n\n    def ride(self, horses):\n        up = []\n        while self.riders and len(up) < horses:\n            up.append(self.riders.pop(0))\n        for name in up:\n            self.riders.append(name)\n        return up\n\ncarousel = Carousel(riders)\nprint(carousel.ride(horses))\nprint(carousel.ride(horses))\nprint(carousel.riders)',
          'class Carousel:\n    def __init__(self, riders):\n        self.riders = riders\n\n    def ride(self, horses):\n        up = self.riders[:horses]\n        self.riders = self.riders[horses:] + up\n        return up\n\ncarousel = Carousel(riders)\nprint(carousel.ride(horses))\nprint(carousel.ride(horses))\nprint(carousel.riders)',
        ],
        wrong: [
          {
            code: 'class Carousel:\n    def __init__(self, riders):\n        self.riders = riders\n\n    def ride(self, horses):\n        up = []\n        for i in range(horses):\n            name = self.riders.pop(0)\n            up.append(name)\n            self.riders.append(name)\n        return up\n\ncarousel = Carousel(riders)\nprint(carousel.ride(horses))\nprint(carousel.ride(horses))\nprint(carousel.riders)',
            slip: 'sends each one back at once, so somebody rides twice',
          },
          {
            code: 'class Carousel:\n    def __init__(self, riders):\n        self.riders = riders\n\n    def ride(self, horses):\n        up = self.riders[:horses]\n        self.riders = self.riders[horses:]\n        return up\n\ncarousel = Carousel(riders)\nprint(carousel.ride(horses))\nprint(carousel.ride(horses))\nprint(carousel.riders)',
            slip: 'lets them ride and never puts them back in line',
          },
          {
            code: 'class Carousel:\n    def __init__(self, riders):\n        self.riders = riders\n\n    def ride(self, horses):\n        up = []\n        for i in range(horses):\n            up.append(self.riders.pop(0))\n        self.riders = self.riders + up\n        return up\n\ncarousel = Carousel(riders)\nprint(carousel.ride(horses))\nprint(carousel.ride(horses))\nprint(carousel.riders)',
            slip: 'fills every horse, even when there is nobody left',
          },
        ],
      },
      ask: 'One go each, then to the back. Crying has been tried.',
      job: '`ride(horses)` takes one name for each of the `horses` from the front of `riders`, or everybody if there are fewer. It puts them at the back in that order and returns them as a list.',
      given: { riders: 'the line, front first', horses: 'how many can ride at once' },
      done: 'Everybody wants the white horse. We only have the one.',
    },
  ],
}
