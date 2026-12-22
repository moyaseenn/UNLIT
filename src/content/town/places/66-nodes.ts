import type { Place } from '../../town'

export const place: Place = {
  id: '66-nodes',
  name: 'The Little Railway',
  kind: 'miniature railway station',
  features: ['an engine no bigger than a bathtub', 'one track that spirals down the wall and never comes back', 'a station clock hung at knee height'],
  alive: 'the little train goes round the ledge and whistles at every window',
  gift: 'tram',
  owner: { name: 'Shira', look: { build: 'small', head: 'cap', extra: 'lamp' }, habit: 'makes the train noise in the middle of sentences' },
  idea: 'Couple and uncouple without losing the train',
  pays: { code: 'trail = [glow] + ["rose", "blue"]', says: 'A new car at the front, in the color you are now.' },
  arrive: 'Stand clear, please. She is small, but she does not brake.',
  lit: 'All aboard. Small voices, please. Chh. Chh. Chh chh chh.',
  floors: [
    {
      task: {
        mode: 'stdout',
        frame: 'car = head\nwhile «                »:\n    if car.data == spot:\n        car.next = Node(load, «        »)\n        break\n    car = «        »\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("coal", Node("hay", None))\nspot = "coal"\nload = "milk"',
            want: 'coal\nmilk\nhay',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("coal", Node("hay", None))\nspot = "hay"\nload = "milk"',
            want: 'coal\nhay\nmilk',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("hay", Node("coal", Node("hay", None)))\nspot = "hay"\nload = "eggs"',
            want: 'hay\neggs\ncoal\nhay',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("coal", Node("hay", None))\nspot = "salt"\nload = "milk"',
            want: 'coal\nhay',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node("salt", Node("bricks", None))\nspot = "salt"\nload = "tea"',
            want: 'salt\ntea\nbricks',
          },
        ],
        answers: [
          'car = head\nwhile car is not None:\n    if car.data == spot:\n        car.next = Node(load, car.next)\n        break\n    car = car.next\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
          'car = head\nwhile car:\n    if car.data == spot:\n        car.next = Node(load, car.next)\n        break\n    car = car.next\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
          'car = head\nwhile car is not None and car.data != spot:\n    car = car.next\nif car is not None:\n    new = Node(load, None)\n    new.next = car.next\n    car.next = new\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
        ],
        wrong: [
          {
            code: 'car = head\nwhile car is not None:\n    if car.data == spot:\n        car.next = Node(load, None)\n        break\n    car = car.next\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
            slip: 'gives the new car nobody to pull, so the rest rolls away',
          },
          {
            code: 'car = head\nwhile car is not None:\n    if car.data == spot:\n        car.next = Node(load, car)\n        break\n    car = car.next\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
            slip: 'lets the new car pull the one in front, round and round',
          },
          {
            code: 'car = head\nwhile car.next is not None:\n    if car.data == spot:\n        car.next = Node(load, car.next)\n        break\n    car = car.next\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
            slip: 'never looks at the last car',
          },
          {
            code: 'car = head\nwhile car is not None:\n    if car.data == spot:\n        car.next = Node(load, car.next)\n    car = car.next\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
            slip: 'does it at every match, not only the first',
          },
          {
            code: 'car = head\nwhile car is not None:\n    if car.data == spot:\n        car.next = Node(load, car.next)\n        break\n    car = head.next\n\ncar = head\nwhile car is not None:\n    print(car.data)\n    car = car.next',
            slip: 'goes back to the second car again and again',
          },
        ],
        fills: [
          [['', 'head', ''], 'hooks the first car on at the back, so the train is a circle'],
          [['', 'car.data', ''], 'gives the new car a load to pull, not a car'],
          [['spot', '', ''], 'goes on as long as there is a `spot`, even past the last car'],
          [['head is not None', '', ''], 'asks about the first car, so it walks on past the last one'],
          [['', '', 'car'], 'stays at the same car, for ever'],
          [['', '', 'next'], 'says `next` and not whose, so I do not know which car'],
        ],
      },
      ask: 'Milk goes behind the coal. Chh. And do not lose the hay.',
      job: 'Start at `head`. Find the first car whose `data` is `spot`. Right behind it, hook in a new `Node` with `load` that pulls all the rest. No such car: change nothing. Then read the train.',
      given: { head: 'the first car', spot: 'the load to look for', load: 'what the new car carries' },
      opener: {
        kind: 'carry',
        code: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\ncat = Node("CAT", None)\nant = Node("ANT", cat)\nant.next = Node("BEE", None)\nprint(ant.next.data)\nprint(ant.next.next)',
        stops: [
          { line: 8, pick: 'value' },
          { line: 9, pick: 'value' },
        ],
      },
      tell: ['Ant pulls cat. Now a bee pushes in between.', 'Nobody pulls cat now. The line said `None`, so I hooked on `None`.'],
      scrap: {
        code: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\nlast = Node("SHOES", None)\nfirst = Node("SOCKS", last)\nnew = Node("LACES", None)\nnew.next = first.next\nfirst.next = new\nprint(first.data, first.next.data, first.next.next.data)',
        notes: [
          'Walk with a second name, `car`. Let `head` stand still, or you lose the front of the train.',
          'The new car takes hold first. Then the old one lets go. With real wagons you learn this once.',
          'while ___ is not None:\n    if car.data == spot:\n        car.next = Node(load, car.___)\n        break\n    car = ___.next',
        ],
      },
      deep: '`Node(load, car.next)` makes a car that already pulls everything behind `car`. Then `car.next` is tied to that new car. Two links, and no other car notices. In a list, everybody behind the gap would have to move up one place. Here nobody moves. Only the hooks change.',
      picture: { as: 'chain', of: 'head' },
      openPicture: { as: 'chain', of: 'ant' },
      done: 'Coal, milk, hay. Chh chh. Nobody left on the platform.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'def remove(head, value):\n    \n\ncar = remove(head, value)\nwhile car is not None:\n    print(car.data)\n    car = car.next\nprint("END")',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(3, Node(7, Node(5, None)))\nvalue = 7',
            want: '3\n5\nEND',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(7, Node(3, None))\nvalue = 7',
            want: '3\nEND',
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(3, Node(5, None))\nvalue = 9',
            want: '3\n5\nEND',
          },
          { setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(7, None)\nvalue = 7', want: 'END' },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(3, Node(7, Node(7, None)))\nvalue = 7',
            want: '3\n7\nEND',
          },
          { setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = None\nvalue = 7', want: 'END' },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhead = Node(3, Node(5, Node(7, None)))\nvalue = 7',
            want: '3\n5\nEND',
          },
        ],
        answers: [
          'def remove(head, value):\n    if head is None:\n        return None\n    if head.data == value:\n        return head.next\n    car = head\n    while car.next is not None:\n        if car.next.data == value:\n            car.next = car.next.next\n            return head\n        car = car.next\n    return head\n\ncar = remove(head, value)\nwhile car is not None:\n    print(car.data)\n    car = car.next\nprint("END")',
          'def remove(head, value):\n    before = None\n    car = head\n    while car is not None and car.data != value:\n        before = car\n        car = car.next\n    if car is None:\n        return head\n    if before is None:\n        return car.next\n    before.next = car.next\n    return head\n\ncar = remove(head, value)\nwhile car is not None:\n    print(car.data)\n    car = car.next\nprint("END")',
        ],
        wrong: [
          {
            code: 'def remove(head, value):\n    car = head\n    while car is not None and car.next is not None:\n        if car.next.data == value:\n            car.next = car.next.next\n            return head\n        car = car.next\n    return head\n\ncar = remove(head, value)\nwhile car is not None:\n    print(car.data)\n    car = car.next\nprint("END")',
            slip: 'only looks behind other cars, so a bad first car stays',
          },
          {
            code: 'def remove(head, value):\n    car = head\n    while car is not None:\n        if car.data == value:\n            car = car.next\n            return head\n        car = car.next\n    return head\n\ncar = remove(head, value)\nwhile car is not None:\n    print(car.data)\n    car = car.next\nprint("END")',
            slip: 'moves its own tag, and no hook changes',
          },
          {
            code: 'def remove(head, value):\n    if head is None:\n        return None\n    if head.data == value:\n        return head.next\n    car = head\n    while car.next is not None:\n        if car.next.data == value:\n            car.next = car.next.next\n        else:\n            car = car.next\n    return head\n\ncar = remove(head, value)\nwhile car is not None:\n    print(car.data)\n    car = car.next\nprint("END")',
            slip: 'takes out every car with that number, not only the first',
          },
          {
            code: 'def remove(head, value):\n    if head is None:\n        return None\n    if head.data == value:\n        return head.next\n    car = head\n    while car.next is not None:\n        if car.next.data == value:\n            car.next = None\n            return head\n        car = car.next\n    return head\n\ncar = remove(head, value)\nwhile car is not None:\n    print(car.data)\n    car = car.next\nprint("END")',
            slip: 'unhooks the bad car and everything behind it',
          },
        ],
      },
      ask: 'Car 7 has a square wheel. Chh, thunk. Chh, thunk. Out.',
      job: '`head` is the first car. Write `remove`: take out the first car whose `data` is `value`, and return the first one left. No such car changes nothing. Then the train is read, up to `END`.',
      given: { head: 'the first car, or None', value: 'the number of the bad car' },
      opener: {
        kind: 'leap',
        code: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\nhen = Node("HEN", Node("COW", Node("PIG", None)))\nhere = hen.next\nhere = here.next\nprint(here.data, hen.next.data)',
        planks: ['PIG PIG', 'PIG COW', 'COW COW'],
        right: 1,
        why: 'I walked on with `here`. The hen still holds the cow.',
      },
      tell: ['`here` walks past the cow. Does the hen let go of her?', 'I can walk all night. Only a change to `hen.next` lets a cow go.'],
      scrap: {
        code: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\nrow = Node("HEN", Node("PIG", Node("COW", None)))\nhere = row\nwhile here.next.data != "COW":\n    here = here.next\nprint(here.data, "stands in front of the cow")',
        notes: ['The bad car cannot unhook itself. The one in front of it has to do that.', 'So look one car ahead. And the first car has nobody in front, so ask about that one first.', 'if head is None:\n    return None\nif head.data == ___:\n    return head.___\ncar = head\nwhile car.next is not None:\n    if car.next.data == ___:\n        car.next = ___\n        ...'],
      },
      deep: 'Taking a car out is one line: `car.next = car.next.next`. The car in front takes hold of the one after the gap, and nobody points to the bad one any more. The first car is special. If that one goes, there is no hook to change. The train then begins at `head.next`, so that is what you return.',
      picture: { as: 'chain', of: ['head', 'car'] },
      openPicture: { as: 'chain', of: 'hen' },
      done: 'Listen. Nothing. That is the best noise she makes.',
    },
    {
      task: {
        mode: 'stdout',
        starter: 'def insert_after(car, value):\n    \n\ninsert_after(car, value)\nprint(down(head))\nprint(up(head))',
        checks: [
          {
            setup: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\n\ndef train(loads, at):\n    cars = [Car(x) for x in loads]\n    for i in range(1, len(cars)):\n        cars[i].prev = cars[i - 1]\n        cars[i - 1].next = cars[i]\n    return cars[0], cars[at]\n\ndef down(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\ndef up(car):\n    for i in range(9):\n        if car.next is not None:\n            car = car.next\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.prev\n    return out\n\nhead, car = train([1, 2, 3], 1)\nvalue = 9',
            want: '[1, 2, 9, 3]\n[3, 9, 2, 1]',
          },
          {
            setup: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\n\ndef train(loads, at):\n    cars = [Car(x) for x in loads]\n    for i in range(1, len(cars)):\n        cars[i].prev = cars[i - 1]\n        cars[i - 1].next = cars[i]\n    return cars[0], cars[at]\n\ndef down(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\ndef up(car):\n    for i in range(9):\n        if car.next is not None:\n            car = car.next\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.prev\n    return out\n\nhead, car = train([6, 7], 1)\nvalue = 8',
            want: '[6, 7, 8]\n[8, 7, 6]',
          },
          {
            setup: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\n\ndef train(loads, at):\n    cars = [Car(x) for x in loads]\n    for i in range(1, len(cars)):\n        cars[i].prev = cars[i - 1]\n        cars[i - 1].next = cars[i]\n    return cars[0], cars[at]\n\ndef down(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\ndef up(car):\n    for i in range(9):\n        if car.next is not None:\n            car = car.next\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.prev\n    return out\n\nhead, car = train([4], 0)\nvalue = 5',
            want: '[4, 5]\n[5, 4]',
          },
          {
            setup: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\n\ndef train(loads, at):\n    cars = [Car(x) for x in loads]\n    for i in range(1, len(cars)):\n        cars[i].prev = cars[i - 1]\n        cars[i - 1].next = cars[i]\n    return cars[0], cars[at]\n\ndef down(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\ndef up(car):\n    for i in range(9):\n        if car.next is not None:\n            car = car.next\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.prev\n    return out\n\nhead, car = train([5, 1, 4, 2], 2)\nvalue = 7',
            want: '[5, 1, 4, 7, 2]\n[2, 7, 4, 1, 5]',
          },
          {
            setup: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\n\ndef train(loads, at):\n    cars = [Car(x) for x in loads]\n    for i in range(1, len(cars)):\n        cars[i].prev = cars[i - 1]\n        cars[i - 1].next = cars[i]\n    return cars[0], cars[at]\n\ndef down(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\ndef up(car):\n    for i in range(9):\n        if car.next is not None:\n            car = car.next\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.prev\n    return out\n\nhead, car = train([2, 8], 0)\nvalue = 5',
            want: '[2, 5, 8]\n[8, 5, 2]',
          },
        ],
        answers: [
          'def insert_after(car, value):\n    new = Car(value)\n    new.prev = car\n    new.next = car.next\n    if car.next is not None:\n        car.next.prev = new\n    car.next = new\n\ninsert_after(car, value)\nprint(down(head))\nprint(up(head))',
          'def insert_after(car, value):\n    behind = car.next\n    new = Car(value)\n    car.next = new\n    new.prev = car\n    new.next = behind\n    if behind is not None:\n        behind.prev = new\n\ninsert_after(car, value)\nprint(down(head))\nprint(up(head))',
        ],
        wrong: [
          {
            code: 'def insert_after(car, value):\n    new = Car(value)\n    new.prev = car\n    new.next = car.next\n    car.next = new\n\ninsert_after(car, value)\nprint(down(head))\nprint(up(head))',
            slip: 'leaves the car behind hooked to the old one on the way up',
          },
          {
            code: 'def insert_after(car, value):\n    new = Car(value)\n    car.next = new\n    new.prev = car\n    new.next = car.next\n    if car.next is not None:\n        car.next.prev = new\n\ninsert_after(car, value)\nprint(down(head))\nprint(up(head))',
            slip: 'lets go of the rest first, so the new car pulls itself',
          },
          {
            code: 'def insert_after(car, value):\n    new = Car(value)\n    new.prev = car\n    new.next = car.next\n    car.next.prev = new\n    car.next = new\n\ninsert_after(car, value)\nprint(down(head))\nprint(up(head))',
            slip: 'reaches for a car behind the last one, and nobody is there',
          },
          {
            code: 'def insert_after(car, value):\n    new = Car(value)\n    new.next = car.next\n    if car.next is not None:\n        car.next.prev = new\n    car.next = new\n\ninsert_after(car, value)\nprint(down(head))\nprint(up(head))',
            slip: 'forgets to tell the new car who is in front',
          },
        ],
      },
      ask: 'Down is easy. Nobody ever planned how we get back up.',
      job: 'Right behind `car`, hook in a new `Car` with `value` in it. Set every `next` and every `prev`, also when `car` is the last. `down` and `up` read the train from `head`, both ways.',
      given: { head: 'the first car', car: 'the car to couple behind', value: 'what the new car carries' },
      opener: {
        kind: 'carry',
        code: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\na, b = Car("A"), Car("B")\na.next = b\nprint(a.next.data, b.prev)\nb.prev = a\nprint(b.prev.data, b.next)',
        stops: [
          { line: 8, pick: 'value' },
          { line: 10, pick: 'value' },
        ],
      },
      tell: ['Two hooks on every car. `next` points down, `prev` points back up.', 'One hook never sets the other. I do only what the line says.'],
      scrap: {
        code: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\n\na, b, c = Car("A"), Car("B"), Car("C")\na.next, b.next = b, c\nb.prev, c.prev = a, b\nb.prev.next = b.next\nif b.next is not None:\n    b.next.prev = b.prev\nprint(a.next.data, c.prev.data)',
        notes: ['This scrap takes a car out. Four hooks meet at a new car, so draw it first. I still do.', 'Set both hooks on the new car first. Then its neighbors. Behind the last car there is no neighbor.', 'new = Car(___)\nnew.prev = ___\nnew.next = ___\nif ___ is not None:\n    ___.prev = ___\ncar.next = ___'],
      },
      deep: 'Four hooks change. The new car gets a `prev` and a `next`. The car behind the gap gets a new `prev`, if there is one. The car in front gets a new `next`, and that one comes last, because until then `car.next` is the only way I have to find the car behind.',
      picture: { as: 'chain', of: 'head' },
      openPicture: { as: 'chain', of: ['a', 'b'] },
      done: 'The same train, backwards. Hhc hhc hhc.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      starter: 'class Train:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n    def push(self, value):\n        \n    def append(self, value):\n        \n\ntrain = Train()\nfor where, value in moves:\n    if where == "FRONT":\n        train.push(value)\n    else:\n        train.append(value)\nprint(cars(train.head), train.tail.data)',
      checks: [
        {
          setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nmoves = [["END", 4], ["END", 7], ["FRONT", 1]]',
          want: '[1, 4, 7] 7',
        },
        {
          setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nmoves = [["FRONT", 5], ["END", 8]]',
          want: '[5, 8] 8',
        },
        {
          setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nmoves = [["END", 2]]',
          want: '[2] 2',
        },
        {
          setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nmoves = [["FRONT", 3], ["FRONT", 6]]',
          want: '[6, 3] 3',
        },
        {
          setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nmoves = [["FRONT", 1], ["END", 2], ["FRONT", 0], ["END", 3]]',
          want: '[0, 1, 2, 3] 3',
        },
        {
          setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nmoves = [["END", 0], ["END", 9], ["END", 9], ["FRONT", 0]]',
          want: '[0, 0, 9, 9] 9',
        },
      ],
      answers: [
        'class Train:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n    def push(self, value):\n        self.head = Node(value, self.head)\n        if self.tail is None:\n            self.tail = self.head\n    def append(self, value):\n        node = Node(value, None)\n        if self.tail is None:\n            self.head = node\n        else:\n            self.tail.next = node\n        self.tail = node\n\ntrain = Train()\nfor where, value in moves:\n    if where == "FRONT":\n        train.push(value)\n    else:\n        train.append(value)\nprint(cars(train.head), train.tail.data)',
        'class Train:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n    def push(self, value):\n        node = Node(value, self.head)\n        self.head = node\n        if node.next is None:\n            self.tail = node\n    def append(self, value):\n        if self.head is None:\n            self.push(value)\n            return\n        self.tail.next = Node(value, None)\n        self.tail = self.tail.next\n\ntrain = Train()\nfor where, value in moves:\n    if where == "FRONT":\n        train.push(value)\n    else:\n        train.append(value)\nprint(cars(train.head), train.tail.data)',
      ],
      wrong: [
        {
          code: 'class Train:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n    def push(self, value):\n        self.head = Node(value, self.head)\n    def append(self, value):\n        node = Node(value, None)\n        if self.tail is None:\n            self.head = node\n        else:\n            self.tail.next = node\n        self.tail = node\n\ntrain = Train()\nfor where, value in moves:\n    if where == "FRONT":\n        train.push(value)\n    else:\n        train.append(value)\nprint(cars(train.head), train.tail.data)',
          slip: 'hooks on the very first car and forgets that it is also the last',
        },
        {
          code: 'class Train:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n    def push(self, value):\n        self.head = Node(value, self.head)\n        if self.tail is None:\n            self.tail = self.head\n    def append(self, value):\n        node = Node(value, None)\n        if self.tail is None:\n            self.head = node\n            self.tail = node\n        else:\n            self.tail.next = node\n\ntrain = Train()\nfor where, value in moves:\n    if where == "FRONT":\n        train.push(value)\n    else:\n        train.append(value)\nprint(cars(train.head), train.tail.data)',
          slip: 'hooks the car on and leaves the red light where it was',
        },
        {
          code: 'class Train:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n    def push(self, value):\n        self.head = Node(value, self.head)\n        if self.tail is None:\n            self.tail = self.head\n    def append(self, value):\n        node = Node(value, None)\n        if self.tail is None:\n            self.head = node\n        self.tail = node\n\ntrain = Train()\nfor where, value in moves:\n    if where == "FRONT":\n        train.push(value)\n    else:\n        train.append(value)\nprint(cars(train.head), train.tail.data)',
          slip: 'moves the red light and never hooks the car on',
        },
        {
          code: 'class Train:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n    def push(self, value):\n        self.head = Node(value, self.head)\n        if self.tail is None:\n            self.tail = self.head\n    def append(self, value):\n        self.tail.next = Node(value, None)\n        self.tail = self.tail.next\n\ntrain = Train()\nfor where, value in moves:\n    if where == "FRONT":\n        train.push(value)\n    else:\n        train.append(value)\nprint(cars(train.head), train.tail.data)',
          slip: 'hooks onto the last car when there is no car yet',
        },
      ],
    },
    ask: 'The red light hangs on the last car. Never lose that one.',
    job: '`head` is the first car, `tail` the last, both `None` without a train. `push(value)` adds a `Node` in front, `append(value)` one at the end. The `moves` come one by one. `cars` reads the train.',
    given: { moves: 'where each new car goes' },
    picture: { as: 'chain', of: ['self.head', 'train.head'] },
    done: 'Red light on. Beppe can see it from his ladder.',
  },
  returns: [
    {
      who: 'Two sisters with baskets',
      task: {
        mode: 'function',
        starter: 'def combine(a, b):\n    ',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\na = Node(1, Node(3, None))\nb = Node(4, Node(2, None))',
            call: 'combine(a, b)',
            want: [5, 5],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\na = Node(7, Node(8, None))\nb = Node(2, None)',
            call: 'combine(a, b)',
            want: [9],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\na = None\nb = Node(1, None)',
            call: 'combine(a, b)',
            want: [],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\na = Node(0, None)\nb = Node(4, Node(2, None))',
            call: 'combine(a, b)',
            want: [4],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\na = Node(-1, Node(2, None))\nb = Node(1, Node(-2, None))',
            call: 'combine(a, b)',
            want: [0, 0],
          },
          { setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\na = None\nb = None', call: 'combine(a, b)', want: [] },
        ],
        answers: [
          'def combine(a, b):\n    sums = []\n    while a and b:\n        sums.append(a.data + b.data)\n        a = a.next\n        b = b.next\n    return sums',
          'def combine(a, b):\n    left = []\n    while a:\n        left.append(a.data)\n        a = a.next\n    for i in range(len(left)):\n        if not b:\n            return left[:i]\n        left[i] += b.data\n        b = b.next\n    return left',
        ],
        wrong: [
          {
            code: 'def combine(a, b):\n    out = []\n    while a and b:\n        out.append(a.data+b.data)\n        a = a.next\n    return out',
            slip: 'repeats the first right node',
          },
          {
            code: 'def combine(a, b):\n    out = []\n    while a or b:\n        out.append((a.data if a else 0)+(b.data if b else 0))\n        a = a.next if a else None\n        b = b.next if b else None\n    return out',
            slip: 'adds leftover values too',
          },
          {
            code: 'def combine(a, b):\n    out = []\n    while a and b and a.data and b.data:\n        out.append(a.data+b.data)\n        a = a.next\n        b = b.next\n    return out',
            slip: 'stops on a zero',
          },
        ],
      },
      ask: 'My first with her first. Until one of us runs out.',
      job: 'Two chains begin at `a` and `b`. Each node has a number in `data` and a `next`. Write `combine(a, b)`. Return a list: first plus first, second plus second, until either chain ends.',
      given: { a: 'the first node of one chain', b: 'the first node of the other' },
      picture: { as: 'chain', of: ['a', 'b'] },
      done: 'She ran out first. She says I did.',
    },
    {
      who: 'A signal tester',
      task: {
        mode: 'function',
        starter: 'def double(head):\n    ',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node("red", Node("blue", None))',
            call: 'cars(double(head))',
            want: ['red', 'red', 'blue', 'blue'],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node("jade", None)',
            call: 'cars(double(head))',
            want: ['jade', 'jade'],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node("red", Node("red", None))',
            call: 'cars(double(head))',
            want: ['red', 'red', 'red', 'red'],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = None',
            call: 'cars(double(head))',
            want: [],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node("blue", Node("red", Node("jade", Node("red", None))))',
            call: 'cars(double(head))',
            want: ['blue', 'blue', 'red', 'red', 'jade', 'jade', 'red', 'red'],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node("red", Node("blue", None))\nlast = head.next',
            call: 'double(head).next.next is last',
            want: true,
          },
        ],
        answers: [
          'def double(head):\n    light = head\n    while light is not None:\n        light.next = Node(light.data, light.next)\n        light = light.next.next\n    return head',
          'def double(head):\n    light = head\n    while light is not None:\n        after = light.next\n        light.next = Node(light.data, after)\n        light = after\n    return head',
        ],
        wrong: [
          {
            code: 'def double(head):\n    light = head\n    while light is not None and len(cars(head)) < 9:\n        light.next = Node(light.data, light.next)\n        light = light.next\n    return head',
            slip: 'steps onto the new light and doubles that one too',
          },
          {
            code: 'def double(head):\n    while head is not None:\n        after = head.next\n        head.next = Node(head.data, after)\n        head = after\n    return head',
            slip: 'walks with `head`, so nobody is left to hand back',
          },
          {
            code: 'def double(head):\n    light = head\n    while light is not None:\n        after = light.next\n        light.next = Node(light.data, None)\n        light = after\n    return head',
            slip: 'gives the new light nothing to hold, so the rest goes out',
          },
        ],
      },
      ask: 'The ferrymen blink, and miss half. Show everything twice.',
      job: 'Each `Node` has a color in `data` and a `next`. Write `double(head)`. Put one new `Node` of the same color right behind every old one, and return `head`. `cars` reads the colors.',
      given: { head: 'the first light, or None' },
      picture: { as: 'chain', of: 'head' },
      done: 'They blinked back. Then they asked what it meant.',
    },
    {
      who: 'A lost walker',
      task: {
        mode: 'function',
        starter: 'def turn(head):\n    ',
        checks: [
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node(4, Node(7, Node(9, None)))',
            call: 'cars(turn(head))',
            want: [9, 7, 4],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node(1, Node(2, None))',
            call: 'cars(turn(head))',
            want: [2, 1],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node(5, None)',
            call: 'cars(turn(head))',
            want: [5],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = None',
            call: 'cars(turn(head))',
            want: [],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node(3, Node(3, Node(0, None)))',
            call: 'cars(turn(head))',
            want: [0, 3, 3],
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node(3, Node(4, Node(5, None)))\nlast = head.next.next',
            call: 'turn(head) is last',
            want: true,
          },
          {
            setup: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\ndef cars(car):\n    out = []\n    while car is not None and len(out) < 9:\n        out.append(car.data)\n        car = car.next\n    return out\n\nhead = Node(1, Node(2, Node(3, None)))',
            call: 'turn(head).next.next is head',
            want: true,
          },
        ],
        answers: [
          'def turn(head):\n    back = None\n    while head:\n        after = head.next\n        head.next = back\n        back = head\n        head = after\n    return back',
          'def turn(head):\n    trail = []\n    while head:\n        trail.append(head)\n        head = head.next\n    for node in trail:\n        node.next = head\n        head = node\n    return head',
        ],
        wrong: [
          {
            code: 'def turn(head):\n    out = None\n    while head:\n        out = Node(head.data, out)\n        head = head.next\n    return out',
            slip: 'makes copies of all nodes',
          },
          {
            code: 'def turn(head):\n    old = head\n    back = None\n    while head:\n        after = head.next\n        head.next = back\n        back = head\n        head = after\n    return old',
            slip: 'gives back the old head',
          },
          {
            code: 'def turn(head):\n    values = []\n    a = head\n    while a:\n        values.append(a.data)\n        a = a.next\n    a = head\n    while a:\n        a.data = values.pop()\n        a = a.next\n    return head',
            slip: 'rewrites the values in place',
          },
        ],
      },
      ask: 'This trail brought me here. Now it has to take me home.',
      job: 'Each `Node` has `data` and a `next`. Write `turn(head)`. Turn every link round, so the trail runs backwards. Use the same nodes. Return the new first one, or `None`. `cars` reads the trail.',
      given: { head: 'where the trail begins, or None' },
      picture: { as: 'chain', of: 'head' },
      done: 'Same stones, other way. Tell my mother I am coming.',
    },
  ],
}
