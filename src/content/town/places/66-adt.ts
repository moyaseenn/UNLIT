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
  pays: { code: 'colors = ["rose", "gold", "jade"]\nfor i in range(steps % 3):\n    colors.append(colors.pop(0))\nglow = colors[0]', says: 'Every step, the color in front goes to the back.' },
  arrive: 'Take a plate. The top one. No. The top one.',
  lit: 'One bowl left. Sit. No, properly. Sit.',
  floors: [
    {
      task: {
        mode: 'stdout',
        frame: 'class Pile:\n    def __init__(self):\n        self.plates = []\n    def push(self, plate):\n        self.plates.«             »\n    def peek(self):\n        return self.plates«    »\n    def pop(self):\n        return self.plates.«     »\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop(), pile.pop())',
        checks: [
          { setup: 'washed = ["red", "blue"]', want: 'blue\nblue red' },
          { setup: 'washed = ["red", "blue", "green"]', want: 'green\ngreen blue' },
          { setup: 'washed = ["tan", "tan", "pink", "gold"]', want: 'gold\ngold pink' },
          { setup: 'washed = ["white", "white"]', want: 'white\nwhite white' },
        ],
        answers: [
          'class Pile:\n    def __init__(self):\n        self.plates = []\n    def push(self, plate):\n        self.plates.append(plate)\n    def peek(self):\n        return self.plates[-1]\n    def pop(self):\n        return self.plates.pop()\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop(), pile.pop())',
          'class Pile:\n    def __init__(self):\n        self.plates = []\n    def push(self, plate):\n        self.plates.insert(0, plate)\n    def peek(self):\n        return self.plates[0]\n    def pop(self):\n        return self.plates.pop(0)\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop(), pile.pop())',
        ],
        wrong: [
          {
            code: 'class Pile:\n    def __init__(self):\n        self.plates = []\n    def push(self, plate):\n        self.plates.append(plate)\n    def peek(self):\n        return self.plates.pop()\n    def pop(self):\n        return self.plates.pop()\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop(), pile.pop())',
            slip: 'takes the plate away when it was only asked to look',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.plates = []\n    def push(self, plate):\n        self.plates.append(plate)\n    def peek(self):\n        return self.plates[0]\n    def pop(self):\n        return self.plates.pop(0)\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop(), pile.pop())',
            slip: 'pulls plates out from the bottom, and the tower comes down',
          },
          {
            code: 'class Pile:\n    def __init__(self):\n        self.plates = []\n    def push(self, plate):\n        self.plates.append(plate)\n    def peek(self):\n        return self.plates[0]\n    def pop(self):\n        return self.plates.pop()\n\npile = Pile()\nfor plate in washed:\n    pile.push(plate)\nprint(pile.peek())\nprint(pile.pop(), pile.pop())',
            slip: 'looks at the bottom plate and takes the top one',
          },
        ],
        fills: [
          [['push(plate)', '', ''], 'asks a list to `push`, and a list calls that `append`'],
          [['add(plate)', '', ''], 'asks a list to `add`, and only sets know that word'],
          [['insert(0, plate)', '', ''], 'pushes every new plate in at the bottom'],
          [['', '[1]', ''], 'counts up from the bottom, and the top is not always number 1'],
          [['', '[len(self.plates)]', ''], 'looks one place above the top, and there is only air'],
          [['', '', 'pop'], 'points at `pop` without round brackets, so no plate moves'],
          [['', '', 'pop(0)'], 'takes the bottom plate away, and the tower comes down'],
        ],
      },
      ask: 'Wash one, on top. Need one, from the top. Never the middle.',
      job: '`push(plate)` puts one on top. `peek()` returns the top plate and leaves it there. `pop()` returns the top plate and takes it off. The `washed` plates go on in order, then two come off.',
      given: { washed: 'clean plates, first one washed first' },
      opener: {
        kind: 'carry',
        code: 'tower = []\ntower.append("maps")\ntower.append("poems")\nprint(tower[-1])\nprint(tower.pop())\nprint(tower)',
        stops: [
          { line: 5, pick: 'value' },
          { line: 6, pick: 'value' },
        ],
      },
      tell: ['A tower of books. The end of the list is the top.', '`[-1]` looks at the top. `pop()` takes it and hands it to me.'],
      scrap: {
        code: 'class Diary:\n    def __init__(self):\n        self.pages = []\n    def write(self, page):\n        self.pages.append(page)\n    def last(self):\n        return self.pages[-1]\n\ndiary = Diary()\ndiary.write("Rain.")\ndiary.write("Lit nine lamps.")\nprint(diary.last())\nprint(diary.last())',
        notes: [
          'Pick one end of the list and call it the top. Then stay there. I once used both. Crash.',
          'To look is one thing, to take is another. Look twice, and it is still there.',
          'self.plates.___(plate)\n...\nreturn self.plates[___]\n...\nreturn self.plates.___()',
        ],
      },
      deep: 'A list lets you reach in anywhere. Your pile does not. It has three doors, `push`, `peek` and `pop`, and all of them open at the top. That is a promise, and people build on promises. In books a pile like this is called a stack. The last one on is the first one off.',
      picture: { as: 'pile', of: '*' },
      openPicture: { as: 'pile', of: 'tower' },
      done: 'I think the red one was starting to sulk.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    \n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve(), line.serve(), line.serve())\nprint(line.people)',
        checks: [
          { setup: 'names = ["Ana", "Ben", "Cy", "Dia"]', want: 'Ana Ben Cy\n[\'Dia\']' },
          { setup: 'names = ["Dia", "Eve"]', want: 'Dia Eve None\n[]' },
          { setup: 'names = ["Bo", "Cy", "Ana", "Eve", "Dia"]', want: 'Bo Cy Ana\n[\'Eve\', \'Dia\']' },
          { setup: 'names = []', want: 'None None None\n[]' },
          { setup: 'names = ["Mei"]', want: 'Mei None None\n[]' },
        ],
        answers: [
          'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people.pop(0)\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve(), line.serve(), line.serve())\nprint(line.people)',
          'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if len(self.people) > 0:\n            return self.people.pop(0)\n        return None\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve(), line.serve(), line.serve())\nprint(line.people)',
        ],
        wrong: [
          {
            code: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people.pop()\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve(), line.serve(), line.serve())\nprint(line.people)',
            slip: 'serves whoever came in last, like a pile',
          },
          {
            code: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        if not self.people:\n            return None\n        return self.people[0]\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve(), line.serve(), line.serve())\nprint(line.people)',
            slip: 'serves the first one again and again',
          },
          {
            code: 'class Line:\n    def __init__(self):\n        self.people = []\n\n    def join(self, name):\n        self.people.append(name)\n\n    def serve(self):\n        return self.people.pop(0)\n\nline = Line()\nfor name in names:\n    line.join(name)\nprint(line.serve(), line.serve(), line.serve())\nprint(line.people)',
            slip: 'calls the next one when nobody is there, and I stop',
          },
        ],
      },
      ask: 'Now soup. People are not plates. We tried that once.',
      job: '`join(name)` puts somebody at the back. `serve()` takes out whoever came first and returns the name, or `None` when nobody is there. All the `names` join, then three get soup.',
      given: { names: 'people, in the order they come' },
      opener: {
        kind: 'leap',
        code: 'line = []\nline.append("Ana")\nline.append("Ben")\nline.append("Cy")\nprint(line.pop())\nprint(line.pop(0))',
        planks: ['Ana\nBen', 'Cy\nAna', 'Ana\nCy'],
        right: 1,
        why: '`pop()` takes the last one who came. `pop(0)` takes the first.',
      },
      tell: ['Three people, one list. Who goes first depends on the door.', 'In at one end, out at the other. That is a line.'],
      scrap: {
        code: 'shelf = ["tea", "salt"]\nfor hand in [1, 2, 3]:\n    if not shelf:\n        print("nothing left")\n    else:\n        print(shelf.pop(0))',
        notes: [
          'Same list as the pile. Only one of the doors has moved.',
          'New people go to the end, so place 0 came first. Ask if anybody is there before you call them.',
          'def join(self, name):\n    self.people.___(name)\n\ndef serve(self):\n    if not self.people:\n        return ___\n    return self.people.___(___)',
        ],
      },
      deep: 'In books this is called a queue. First in, first out. There is a price, though. When I take place 0 out of a list, everybody behind it moves up one, and I do that one by one. With three people nobody notices. With two hundred you can hear it.',
      picture: { as: 'queue', of: '*' },
      openPicture: { as: 'queue', of: 'line' },
      done: 'Ana gets hers first. She was here before the pot.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        \n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
        checks: [
          { setup: 'names = ["Ana", "Ben", "Cy"]', want: 'Ana\nBen Cy\n[\'Zoe\'] []' },
          { setup: 'names = ["Ana", "Ben", "Cy", "Dia"]', want: 'Ana\nBen Cy\n[\'Zoe\'] [\'Dia\']' },
          { setup: 'names = ["Mei", "Bo"]', want: 'Mei\nBo Zoe\n[] []' },
          { setup: 'names = ["Eve"]', want: 'Eve\nZoe None\n[] []' },
          { setup: 'names = []', want: 'None\nZoe None\n[] []' },
        ],
        answers: [
          'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        if not self.turn:\n            while self.came:\n                self.turn.append(self.came.pop())\n        if not self.turn:\n            return None\n        return self.turn.pop()\n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
          'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        if len(self.turn) == 0:\n            for i in range(len(self.came)):\n                self.turn.append(self.came.pop())\n        if len(self.turn) > 0:\n            return self.turn.pop()\n        return None\n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
        ],
        wrong: [
          {
            code: 'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        while self.came:\n            self.turn.append(self.came.pop())\n        if not self.turn:\n            return None\n        return self.turn.pop()\n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
            slip: 'flips the late card onto the old ones, so Zoe pushes in',
          },
          {
            code: 'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        if not self.came:\n            return None\n        return self.came.pop()\n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
            slip: 'takes the newest card and calls that a line',
          },
          {
            code: 'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        if not self.came:\n            return None\n        return self.came.pop(0)\n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
            slip: 'pulls a card out from the bottom of the pile',
          },
          {
            code: 'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        if not self.turn:\n            if self.came:\n                self.turn.append(self.came.pop())\n        if not self.turn:\n            return None\n        return self.turn.pop()\n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
            slip: 'flips one card over and leaves the rest lying there',
          },
          {
            code: 'class Line:\n    def __init__(self, names):\n        self.came = names\n        self.turn = []\n\n    def serve(self):\n        if not self.turn:\n            while self.came:\n                self.turn.append(self.came.pop())\n        return self.turn.pop()\n\nline = Line(names)\nprint(line.serve())\nline.came.append("Zoe")\nprint(line.serve(), line.serve())\nprint(line.came, line.turn)',
            slip: 'reaches for a card when nobody is waiting, and I stop',
          },
        ],
      },
      ask: 'Let them sit. I keep their names in piles. Top card only.',
      job: '`serve()` returns the top card of `turn`. If `turn` is empty, first move every card over from `came`, top one first. Nobody waiting gives `None`. The last of the `names` lies on top.',
      given: { names: 'cards, first to come at the bottom' },
      opener: {
        kind: 'toy',
        code: 'left = ["egg", "jam", "tea"]\nmiddle = []\nright = []\nwhile len(left) > {{2|0..3}}:\n    middle.append(left.pop())\nwhile len(middle) > {{2|0..3}}:\n    right.append(middle.pop())\nprint(middle, right)',
        goal: '[\'tea\'] [\'egg\', \'jam\']',
        ask: 'Egg and jam on the right, tea in the middle.',
      },
      tell: ['Three piles. I may only touch the tops.', 'Flip a pile over, and what went in first is on top.'],
      scrap: {
        code: 'cards = ["one", "two", "three"]\nflipped = []\nwhile len(cards) > 0:\n    flipped.append(cards.pop())\nprint(flipped)\nprint(flipped.pop())',
        notes: [
          'Two piles. One for cards coming in, one for cards going out. Look at the second one first.',
          'Only flip when it is empty. Flip too early and the new people land on top of the old.',
          'if not self.turn:\n    while self.___:\n        self.___.append(self.___.pop())\nif not self.turn:\n    return ___\nreturn self.turn.___()',
        ],
      },
      deep: 'From outside nothing has changed. `join` and `serve` still promise the same thing, so nobody at the counter has to know. Inside, no one moves up a place any more. Each card is flipped once and taken once. The promise is one thing. How you keep it is another, and you may change your mind.',
      picture: { as: 'pile', of: ['line.came', 'line.turn'] },
      openPicture: { as: 'pile', of: ['left', 'middle', 'right'] },
      done: 'Nobody got up. Nobody got skipped. Listen to that. Nothing.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Canteen:\n    \n\ncanteen = Canteen(plates, names)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
      checks: [
        { setup: 'plates = ["gold", "red", "blue"]\nnames = ["Ana", "Ben"]', want: 'Ana blue\nBen red\n0' },
        { setup: 'plates = ["gold", "red", "blue"]\nnames = ["Ana", "Ben", "Cy", "Dia"]', want: 'Ana blue\nBen red\nCy gold\n1' },
        { setup: 'plates = []\nnames = ["Eve", "Bo"]', want: '2' },
        { setup: 'plates = ["gold", "tan"]\nnames = []', want: '0' },
        { setup: 'plates = ["gold"]\nnames = ["Zoe", "Ali", "Mei"]', want: 'Zoe gold\n2' },
      ],
      answers: [
        'class Canteen:\n    def __init__(self, plates, names):\n        self.pile = plates\n        self.line = names\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop(0) + " " + self.pile.pop()\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen(plates, names)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
        'class Canteen:\n    def __init__(self, plates, names):\n        self.pile = plates\n        self.line = names\n\n    def ready(self):\n        if self.pile and self.line:\n            return True\n        return False\n\n    def serve(self):\n        name = self.line.pop(0)\n        return f"{name} {self.pile.pop()}"\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen(plates, names)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
      ],
      wrong: [
        {
          code: 'class Canteen:\n    def __init__(self, plates, names):\n        self.pile = plates\n        self.line = names\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop(0) + " " + self.pile.pop(0)\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen(plates, names)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'pulls the bottom plate out first, and the rest come down',
        },
        {
          code: 'class Canteen:\n    def __init__(self, plates, names):\n        self.pile = plates\n        self.line = names\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop() + " " + self.pile.pop()\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen(plates, names)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'feeds the last to arrive and lets the first go hungry',
        },
        {
          code: 'class Canteen:\n    def __init__(self, plates, names):\n        self.pile = plates\n        self.line = names\n\n    def ready(self):\n        return len(self.pile) > 0 or len(self.line) > 0\n\n    def serve(self):\n        return self.line.pop(0) + " " + self.pile.pop()\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen(plates, names)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'carries on when only people or only plates are left',
        },
        {
          code: 'class Canteen:\n    def __init__(self, plates, names):\n        self.pile = plates\n        self.line = names\n\n    def ready(self):\n        return len(self.pile) > 0 and len(self.line) > 0\n\n    def serve(self):\n        return self.line[0] + " " + self.pile[-1]\n\n    def __len__(self):\n        return len(self.line)\n\ncanteen = Canteen(plates, names)\nwhile canteen.ready():\n    print(canteen.serve())\nprint(len(canteen))',
          slip: 'looks at both and takes neither, so it never ends',
        },
      ],
    },
    ask: 'Everybody eats tonight. We may even reach the bottom plate.',
    job: 'Write `Canteen`. It gets the pile of `plates` and the line of `names`. `ready()` is `True` while both have some. `serve()` takes the first name and the top plate, returns `Ana blue`. `len(canteen)` counts who waits.',
    given: { plates: 'the pile, bottom plate first', names: 'the line, front first' },
    picture: { as: 'pile', of: 'plates' },
    done: 'That is my grandmother\'s plate. Go on. It still works.',
  },
  returns: [
    {
      who: 'A typist in trouble',
      task: {
        mode: 'stdout',
        starter:
          'class Page:\n    def __init__(self, letters):\n        self.letters = letters\n\n    def back(self):\n        \n\npage = Page(typed)\nprint(page.back())\nprint(page.letters)',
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
      picture: { as: 'pile', of: 'page.letters' },
      done: 'Dea. Good. Now one r, and gently. Gently. Oh no.',
    },
    {
      who: 'A cable car guard',
      task: {
        mode: 'stdout',
        starter:
          'class Line:\n    def __init__(self, groups):\n        self.groups = groups\n\n    def let_in(self, seats):\n        \n\nline = Line(groups)\nprint(line.let_in(seats))\nprint(line.groups)',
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
      picture: { as: 'queue', of: 'groups' },
      done: 'Five up, four waving. The four have packed a cake.',
    },
    {
      who: 'A carousel keeper',
      task: {
        mode: 'stdout',
        starter:
          'class Carousel:\n    def __init__(self, riders):\n        self.riders = riders\n\n    def ride(self, horses):\n        \n\ncarousel = Carousel(riders)\nprint(carousel.ride(horses))\nprint(carousel.ride(horses))\nprint(carousel.riders)',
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
      picture: { as: 'queue', of: ['riders', '*'] },
      done: 'Everybody wants the white horse. We only have the one.',
    },
  ],
}
