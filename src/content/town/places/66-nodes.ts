import type { Place } from '../../town'

// What is on the rails before your code comes. A train that runs in a circle stops being read after nine cars.
const CARS = `class Node:
    def __init__(self, data, next):
        self.data = data
        self.next = next

def cars(head):
    out = []
    while head is not None and len(out) < 9:
        out.append(head.data)
        head = head.next
    return out`

const LINE = `${CARS}

def line(data):
    head = None
    for x in data[::-1]:
        head = Node(x, head)
    return head`

export const place: Place = {
  id: '66-nodes',
  name: 'The Little Railway',
  kind: 'miniature railway station',
  features: ['an engine no bigger than a bathtub', 'one track that spirals down the wall and never comes back', 'a station clock hung at knee height'],
  alive: 'the little train goes round the ledge and whistles at every window',
  gift: 'tram',
  owner: { name: 'Shira', look: { build: 'small', head: 'cap', extra: 'lamp' }, habit: 'makes the train noise in the middle of sentences' },
  idea: 'Couple and uncouple without losing the train',
  pays: { code: 'trail = [glow] + ["rose", "blue"]', says: 'A new car at the front, in the colour you are now.' },
  arrive: 'Stand clear, please. She is small, but she does not brake.',
  lit: 'All aboard. Small voices, please. Chh. Chh. Chh chh chh.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'def couple(head, spot, load):\n    pass',
        checks: [
          { setup: CARS, call: 'cars(couple(Node("coal", Node("hay", None)), "coal", "milk"))', want: ['coal', 'milk', 'hay'] },
          { setup: CARS, call: 'cars(couple(Node("coal", Node("hay", None)), "hay", "milk"))', want: ['coal', 'hay', 'milk'] },
          { setup: CARS, call: 'cars(couple(Node("hay", Node("coal", Node("hay", None))), "hay", "eggs"))', want: ['hay', 'eggs', 'coal', 'hay'] },
          { setup: CARS, call: 'cars(couple(Node("coal", Node("hay", None)), "salt", "milk"))', want: ['coal', 'hay'] },
          { setup: CARS, call: 'cars(couple(None, "coal", "milk"))', want: [] },
          { setup: CARS, call: 'cars(couple(Node("coal", Node("hay", Node("salt", Node("bricks", None)))), "hay", "milk"))', want: ['coal', 'hay', 'milk', 'salt', 'bricks'] },
          { setup: `${LINE}\n\ntrain = line(["coal", "hay"])`, call: 'couple(train, "coal", "milk") is train', want: true },
        ],
        answers: [
          'def couple(head, spot, load):\n    car = head\n    while car is not None:\n        if car.data == spot:\n            car.next = Node(load, car.next)\n            return head\n        car = car.next\n    return head',
          'def couple(head, spot, load):\n    car = head\n    while car is not None and car.data != spot:\n        car = car.next\n    if car is not None:\n        new = Node(load, None)\n        new.next = car.next\n        car.next = new\n    return head',
        ],
        wrong: [
          { code: 'def couple(head, spot, load):\n    car = head\n    while car is not None:\n        if car.data == spot:\n            car.next = Node(load, None)\n            return head\n        car = car.next\n    return head', slip: 'gives the new car nobody to pull, so the rest rolls away' },
          { code: 'def couple(head, spot, load):\n    car = head\n    while car is not None:\n        if car.data == spot:\n            new = Node(load, None)\n            car.next = new\n            new.next = car.next\n            return head\n        car = car.next\n    return head', slip: 'lets go too early, so the new car pulls itself round and round' },
          { code: 'def couple(head, spot, load):\n    while head is not None:\n        if head.data == spot:\n            head.next = Node(load, head.next)\n            return head\n        head = head.next\n    return head', slip: 'walks with `head`, so the cars in front are left out' },
          { code: 'def couple(head, spot, load):\n    car = head\n    while car is not None:\n        if car.data == spot:\n            car.next = Node(load, car.next)\n        car = car.next\n    return head', slip: 'does it at every match, not only the first' },
          { code: 'def couple(head, spot, load):\n    loads = cars(head)\n    if spot in loads:\n        loads.insert(loads.index(spot) + 1, load)\n    train = None\n    for x in loads[::-1]:\n        train = Node(x, train)\n    return train', slip: 'builds a whole new train, and the old one is still standing there' },
        ],
      },
      ask: 'Milk goes behind the coal. Chh. And do not lose the hay.',
      job: 'Write `couple(head, spot, load)`. Find the first car whose `data` is `spot`. Right behind it, hook in a new `Node` with `load`, and keep the rest. Return `head`. No such car: change nothing. `cars` reads the train.',
      given: { head: 'the first car, or `None`', spot: 'the load to look for', load: 'what the new car carries' },
      opener: {
        kind: 'carry',
        code: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\ncat = Node("CAT", None)\nant = Node("ANT", cat)\nant.next = Node("BEE", None)\nprint(ant.next.data)\nprint(ant.next.next)',
        stops: [
          { line: 8, pick: 'value', wrong: ['CAT', 'ANT'] },
          { line: 9, pick: 'value', wrong: ['CAT', 'BEE'] },
        ],
      },
      tell: ['Ant pulls cat. Now a bee pushes in between.', 'Nobody pulls cat now. The line said `None`, so I hooked on `None`.'],
      scrap: {
        code: 'class Node:\n    def __init__(self, data, next):\n        self.data = data\n        self.next = next\n\nlast = Node("SHOES", None)\nfirst = Node("SOCKS", last)\nnew = Node("LACES", None)\nnew.next = first.next\nfirst.next = new\nprint(first.data, first.next.data, first.next.next.data)',
        notes: ['Walk with a second name, `car`. Let `head` stand still, you have to hand it back.', 'The new car takes hold first. Then the old one lets go. With real wagons you learn this once.', 'car = head\nwhile car is not None:\n    if ___ == spot:\n        car.next = Node(___, ___)\n        return ___\n    car = ___\nreturn ___'],
      },
      deep: '`Node(load, car.next)` makes a car that already pulls everything behind `car`. Then `car.next` is tied to that new car. Two links, and no other car notices. In a list, everybody behind the gap would have to move up one place. Here nobody moves. Only the hooks change.',
      done: 'Coal, milk, hay. Chh chh. Nobody left on the platform.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def remove(head, value):\n    pass',
        checks: [
          { setup: LINE, call: 'cars(remove(line([4, 7, 9]), 7))', want: [4, 9] },
          { setup: LINE, call: 'cars(remove(line([7, 4, 9]), 7))', want: [4, 9] },
          { setup: LINE, call: 'cars(remove(line([5, 6]), 8))', want: [5, 6] },
          { setup: LINE, call: 'cars(remove(None, 3))', want: [] },
          { setup: LINE, call: 'cars(remove(line([1, 6, 6, 3]), 6))', want: [1, 6, 3] },
          { setup: LINE, call: 'cars(remove(line([3, 5, 0]), 0))', want: [3, 5] },
          { setup: LINE, call: 'cars(remove(line([9]), 9))', want: [] },
          { setup: `${LINE}\n\ntrain = line([4, 7, 9])`, call: 'remove(train, 7) is train', want: true },
        ],
        answers: [
          'def remove(head, value):\n    if head is None:\n        return None\n    if head.data == value:\n        return head.next\n    car = head\n    while car.next is not None:\n        if car.next.data == value:\n            car.next = car.next.next\n            return head\n        car = car.next\n    return head',
          'def remove(head, value):\n    before = None\n    car = head\n    while car is not None and car.data != value:\n        before = car\n        car = car.next\n    if car is None:\n        return head\n    if before is None:\n        return car.next\n    before.next = car.next\n    return head',
        ],
        wrong: [
          { code: 'def remove(head, value):\n    car = head\n    while car is not None and car.next is not None:\n        if car.next.data == value:\n            car.next = car.next.next\n            return head\n        car = car.next\n    return head', slip: 'only looks behind other cars, so a bad first car stays' },
          { code: 'def remove(head, value):\n    if head is None:\n        return None\n    if head.data == value:\n        return head.next\n    car = head\n    while car is not None:\n        if car.data == value:\n            car = car.next\n            return head\n        car = car.next\n    return head', slip: 'moves its own tag, and no hook changes' },
          { code: 'def remove(head, value):\n    if head is None:\n        return None\n    if head.data == value:\n        return head.next\n    car = head\n    while car.next is not None:\n        if car.next.data == value:\n            car.next = car.next.next\n        else:\n            car = car.next\n    return head', slip: 'takes out every car with that number, not only the first' },
          { code: 'def remove(head, value):\n    loads = cars(head)\n    if value in loads:\n        loads.remove(value)\n    train = None\n    for x in loads[::-1]:\n        train = Node(x, train)\n    return train', slip: 'builds a whole new train, and the old one is still standing there' },
        ],
      },
      ask: 'Car 7 has a square wheel. Chh, thunk. Chh, thunk. Out.',
      job: 'Write `remove(head, value)`. Take out the first car whose `data` is `value`, and return the first car that is left. No such car: change nothing. `cars` reads the train you return.',
      given: { head: 'the first car, or `None`', value: 'the number of the bad car' },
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
      done: 'Listen. Nothing. That is the best noise she makes.',
    },
    {
      task: '66-nodes/4',
      ask: 'Down is easy. Nobody ever planned how we get back up.',
      job: 'Write `insert_after(car, value)`. Right behind `car`, hook in a new `Car(value)`. Set every `next` and every `prev`, also when `car` is the last. `both_ways` picks the car, then reads the train down and back up.',
      given: { car: 'the car to couple behind', value: 'what the new car carries' },
      opener: {
        kind: 'carry',
        code: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\na, b = Car("A"), Car("B")\na.next = b\nprint(a.next.data, b.prev)\nb.prev = a\nprint(b.prev.data, b.next)',
        stops: [
          { line: 8, pick: 'value', wrong: ['B A', 'A B'] },
          { line: 10, pick: 'value', wrong: ['A A', 'None None'] },
        ],
      },
      tell: ['Two hooks on every car. `next` points down, `prev` points back up.', 'One hook never sets the other. I do only what the line says.'],
      scrap: {
        code: 'class Car:\n    def __init__(self, data):\n        self.data = data\n        self.prev = None\n        self.next = None\n\na, b, c = Car("A"), Car("B"), Car("C")\na.next, b.next = b, c\nb.prev, c.prev = a, b\nb.prev.next = b.next\nif b.next is not None:\n    b.next.prev = b.prev\nprint(a.next.data, c.prev.data)',
        notes: ['This scrap takes a car out. Four hooks meet at a new car, so draw it first. I still do.', 'Set both hooks on the new car first. Then its neighbours. Behind the last car there is no neighbour.', 'new = Car(___)\nnew.prev = ___\nnew.next = ___\nif ___ is not None:\n    ___.prev = ___\ncar.next = ___'],
      },
      deep: 'Four hooks change. The new car gets a `prev` and a `next`. The car behind the gap gets a new `prev`, if there is one. The car in front gets a new `next`, and that one comes last, because until then `car.next` is the only way I have to find the car behind.',
      done: 'The same train, backwards. Hhc hhc hhc.',
    },
  ],
  beacon: {
    task: '66-nodes/3',
    ask: 'The red light hangs on the last car. Never lose that one.',
    job: '`head` is the first car, `tail` the last, both `None` when empty. `push(value)` adds a `Node` in front, `append(value)` one at the end. `ride` makes the moves, then reads from `head` and from `tail`.',
    given: { value: 'what the new car carries' },
    done: 'Red light on. Beppe can see it from his ladder.',
  },
  returns: [
    {
      who: 'Two sisters with baskets',
      task: '66-nodes/b3',
      ask: 'My first with her first. Until one of us runs out.',
      job: 'Two chains begin at `a` and `b`. Each node has a number in `data` and a `next`. Write `combine(a, b)`. Return a list: first plus first, second plus second, until either chain ends.',
      given: { a: 'the first node of one chain', b: 'the first node of the other' },
      done: 'She ran out first. She says I did.',
    },
    {
      who: 'A signal tester',
      task: {
        mode: 'function',
        starter: 'def double(head):\n    pass',
        checks: [
          { setup: LINE, call: 'cars(double(line(["red", "blue"])))', want: ['red', 'red', 'blue', 'blue'] },
          { setup: LINE, call: 'cars(double(line(["jade"])))', want: ['jade', 'jade'] },
          { setup: LINE, call: 'cars(double(None))', want: [] },
          { setup: LINE, call: 'cars(double(line(["red", "red"])))', want: ['red', 'red', 'red', 'red'] },
          { setup: LINE, call: 'cars(double(line(["blue", "red", "jade", "red"])))', want: ['blue', 'blue', 'red', 'red', 'jade', 'jade', 'red', 'red'] },
          { setup: `${LINE}\n\nlights = line(["red", "blue"])\nlast = lights.next`, call: 'double(lights).next.next is last', want: true },
          { setup: `${LINE}\n\nlights = line(["red", "blue"])`, call: 'double(lights) is lights', want: true },
        ],
        answers: [
          'def double(head):\n    light = head\n    while light is not None:\n        light.next = Node(light.data, light.next)\n        light = light.next.next\n    return head',
          'def double(head):\n    light = head\n    while light is not None:\n        after = light.next\n        light.next = Node(light.data, after)\n        light = after\n    return head',
        ],
        wrong: [
          { code: 'def double(head):\n    light = head\n    while light is not None and len(cars(head)) < 9:\n        light.next = Node(light.data, light.next)\n        light = light.next\n    return head', slip: 'steps onto the new light and doubles that one too' },
          { code: 'def double(head):\n    while head is not None:\n        after = head.next\n        head.next = Node(head.data, after)\n        head = after\n    return head', slip: 'walks with `head`, so nobody is left to hand back' },
          { code: 'def double(head):\n    light = head\n    while light is not None:\n        after = light.next\n        light.next = Node(light.data, None)\n        light = after\n    return head', slip: 'gives the new light nothing to hold, so the rest goes out' },
        ],
      },
      ask: 'The ferrymen blink, and miss half. Show everything twice.',
      job: 'Each `Node` has a colour in `data` and a `next`. Write `double(head)`. Put one new `Node` of the same colour right behind every old one. Keep the old ones. Return `head`. `cars` reads the colours.',
      given: { head: 'the first light, or `None`' },
      done: 'They blinked back. Then they asked what it meant.',
    },
    {
      who: 'A lost walker',
      task: '66-nodes/b5',
      ask: 'This trail brought me here. Now it has to take me home.',
      job: 'Each `Node` has `data` and a `next`. Write `turn(head)`. Turn every link round, so the trail runs backwards. Use the same nodes. Return the new first one, or `None`. `cars` reads the trail.',
      given: { head: 'where the trail begins, or `None`' },
      done: 'Same stones, other way. Tell my mother I am coming.',
    },
  ],
}
