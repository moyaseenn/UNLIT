import type { Place } from '../../town'

/** One plant with two hooks under it. On the first floor it stands on the wire, later it is there without being shown. */
const PLANT = `class Plant:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

`

const INSERT = `def insert(node, key):
    if node is None:
        return Plant(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    return node


`

/** Pruning as the last floor leaves it. A plant with two branches loses one, and the beacon mends that. */
const REMOVE_ONE = `def remove(node, key):
    if node is None:
        return None
    if key < node.key:
        node.left = remove(node.left, key)
    elif key > node.key:
        node.right = remove(node.right, key)
    elif node.left is None:
        return node.right
    else:
        return node.left
    return node`

// Already there before the player's lines run. They grow a wall and read it back as nested lists.
const GROW = `def grow(keys):
    top = None
    for key in keys:
        top = insert(top, key)
    return top`

const DRAW = `

def draw(node):
    if node is None:
        return []
    return [node.key, draw(node.left),
            draw(node.right)]`

/** From the second floor on: the plant and the planting are there already, so only the new word stands on the wire. */
const GROWN = `${PLANT}${INSERT}${GROW}`

const WALL = `${GROW}${DRAW}

def wall(keys):
    return draw(grow(keys))`

const PRUNE = `${GROWN}${DRAW}

def prune(keys, key):
    return draw(remove(grow(keys), key))`

/** What walks through the returns: a class of the visitor's own, built by hand. */
const thing = (name: string): string => `class ${name}:
    def __init__(self, key, left=None, right=None):
        self.key = key
        self.left = left
        self.right = right

`
const DOORS = `${thing('Door')}root = Door(8,
    Door(3, Door(1), Door(6)),
    Door(10, None, Door(14, Door(13))))`
const BILLS = `${thing('Bill')}def read(bill):
    if bill is None:
        return []
    return read(bill.left) + [bill.key] + read(bill.right)

root = Bill(5,
    Bill(2, None, Bill(4)),
    Bill(9, Bill(7), Bill(12)))`
const TIMES = `${thing('Runner')}root = Runner(31,
    Runner(24, Runner(22), Runner(27)),
    Runner(40, Runner(35)))`

export const place: Place = {
  id: '66-bst',
  name: 'The Well Garden',
  kind: 'hanging garden',
  features: ['pots on hooks, two under every one, all the way down the front', 'a tiny splint and a bow on every bent twig', 'a watering can on a very long rope'],
  alive: 'the pots open like lamps and the whole garden sways on its hooks',
  gift: 'swing',
  owner: { name: 'Kofi', look: { build: 'tall', head: 'hat', extra: 'apron' }, habit: 'apologizes to every twig' },
  idea: 'Plant and prune without breaking the order',
  part: { code: 'node.left = insert(node.left, key)', says: 'Ask the side, then tie on whatever comes back.' },
  pays: { code: 'seed = steps % 15 + 1\nhum = sorted([3, 8, 12, seed])', says: 'Every step plants a note. It goes in where it belongs.' },
  arrive: 'Sorry, leaf. Sorry, other leaf. Oh, a person. Sorry.',
  lit: 'Smell that. Eleven kinds of green. And nobody fell.',
  floors: [
    {
      uses: { '66.bst.add': 1, '66.self.trust': 0.7, '66.tree.lookup': 0.6, '66.class.which': 0.3 },
      picture: { as: 'tree', of: 'node' },
      openPicture: { as: 'nest', of: 'chain' },
      task: {
        mode: 'function',
        frame: `${PLANT}def insert(node, key):\n    if node is None:\n        return «             »\n    if key < node.key:\n        node.left = insert(«           », key)\n    elif key > node.key:\n        «            » = insert(node.right, key)\n    return «      »`,
        checks: [
          { setup: WALL, call: 'wall([5, 3, 8, 4])', want: [5, [3, [], [4, [], []]], [8, [], []]] },
          { setup: WALL, call: 'wall([5, 3, 8, 4, 8])', want: [5, [3, [], [4, [], []]], [8, [], []]] },
          { setup: WALL, call: 'wall([])', want: [] },
          { setup: WALL, call: 'wall([7])', want: [7, [], []] },
          { setup: WALL, call: 'wall([1, 2, 3])', want: [1, [], [2, [], [3, [], []]]] },
          { setup: WALL, call: 'wall([9, 5, 7, 6])', want: [9, [5, [], [7, [6, [], []], []]], []] },
          { setup: WALL, call: 'wall([4, 6, 2, 6, 4])', want: [4, [2, [], []], [6, [], []]] },
          { setup: WALL, call: 'wall([3, 1, 2, 5, 4])', want: [3, [1, [], [2, [], []]], [5, [4, [], []], []]] },
        ],
        answers: [
          `${PLANT}def insert(node, key):\n    if node is None:\n        return Plant(key)\n    if key < node.key:\n        node.left = insert(node.left, key)\n    elif key > node.key:\n        node.right = insert(node.right, key)\n    return node`,
          `${PLANT}def insert(node, key):\n    if node is None:\n        return Plant(key)\n    here = node\n    while here.key != key:\n        if key < here.key:\n            if here.left is None:\n                here.left = Plant(key)\n            here = here.left\n        else:\n            if here.right is None:\n                here.right = Plant(key)\n            here = here.right\n    return node`,
        ],
        wrong: [
          { code: `${PLANT}def insert(node, key):\n    if node is None:\n        return Plant(key)\n    if key < node.key:\n        insert(node.left, key)\n    elif key > node.key:\n        insert(node.right, key)\n    return node`, slip: 'makes the new plant and never ties it on' },
          { code: `${PLANT}def insert(node, key):\n    if node is None:\n        return Plant(key)\n    if key < node.key:\n        node.left = insert(node.left, key)\n    else:\n        node.right = insert(node.right, key)\n    return node`, slip: 'plants a repeat a second time' },
          { code: `${PLANT}def insert(node, key):\n    if node is None:\n        return Plant(key)\n    if key < node.key:\n        node.left = insert(node.left, key)\n    elif key > node.key:\n        node.right = insert(node.right, key)`, slip: 'hands nothing back when the hook was already taken' },
        ],
      },
      ask: 'Seedlings. Somewhere on this wall, each of them has a hook.',
      job: 'In `insert(node, key)` smaller keys go `left`, bigger ones `right`, until a hook is empty. A new `Plant(key)` hangs there. A repeat changes nothing. Return what hangs on this hook now. `wall` uses it.',
      given: { node: 'the plant on this hook, or `None`', key: 'the number of the seedling', wall: 'plants each key, shows `[key, left, right]`' },
      opener: {
        kind: 'carry',
        code: 'def add(chain, n):\n    if chain == []:\n        return [n, []]\n    chain[1] = add(chain[1], n)\n    return chain\nline = add([4, []], 9)\nprint(line)',
        stops: [
          { line: 2, pick: 'road' },
          { line: 2, visit: 2, pick: 'road' },
          { line: 7, pick: 'value' },
        ],
      },
      tell: ['A chain of one, and a 9 that wants to hang under it.', 'Down to the empty end. Coming back, each link tied its lower half on.'],
      scrap: {
        code: 'class Pot:\n    def __init__(self, n):\n        self.n = n\n        self.under = None\n\ndef hang(pot, n):\n    if pot is None:\n        return Pot(n)\n    pot.under = hang(pot.under, n)\n    return pot\n\nrow = None\nfor n in [4, 9]:\n    row = hang(row, n)\nprint(row.n, row.under.n)',
        notes: ['Start with the empty hook. That is the only place where anything new is made.', 'Mine has one way down. Yours has two, so ask first which way. Then tie back whatever comes up.', 'if node is None:\n    return ___\nif key < node.key:\n    node.left = insert(___, key)\nelif key > node.key:\n    ___ = insert(___, key)\nreturn ___'],
      },
      deep: 'At every hook I ask one question and send the seedling down one side. `insert` always hands back what should hang there now: the same plant, or a new one if the hook was empty. So tie what comes back onto the side you asked. Leave that out and I make the new plant, and nobody is holding it.',
      done: 'And not one of them had to move over.',
    },
    {
      uses: { '66.bst.stick': 1, '66.self.trust': 0.8, '66.tree.words': 0.5, '65.list.builtin': 0.3 },
      picture: { as: 'tree', of: 'node' },
      task: {
        mode: 'function',
        starter: `def height(node):\n    pass`,
        checks: [
          { setup: GROWN, call: 'height(grow([4, 2, 6, 1, 3, 5, 7]))', want: 2 },
          { setup: GROWN, call: 'height(grow([1, 2, 3, 4, 5, 6, 7]))', want: 6 },
          { setup: GROWN, call: 'height(None)', want: -1 },
          { setup: GROWN, call: 'height(grow([7]))', want: 0 },
          { setup: GROWN, call: 'height(grow([8, 3, 1, 2]))', want: 3 },
          { setup: GROWN, call: 'height(grow([5, 9, 7, 6, 2]))', want: 3 },
          { setup: GROWN, call: 'height(grow([5, 4, 3, 8]))', want: 2 },
        ],
        answers: [
          `def height(node):\n    if node is None:\n        return -1\n    return 1 + max(height(node.left), height(node.right))`,
          `def height(node):\n    row = []\n    if node is not None:\n        row.append(node)\n    links = -1\n    while row:\n        links += 1\n        below = []\n        for plant in row:\n            if plant.left is not None:\n                below.append(plant.left)\n            if plant.right is not None:\n                below.append(plant.right)\n        row = below\n    return links`,
        ],
        wrong: [
          { code: `def height(node):\n    if node is None:\n        return 0\n    return 1 + max(height(node.left), height(node.right))`, slip: 'counts plants, which is one more than the links' },
          { code: `def height(node):\n    if node is None:\n        return -1\n    return 1 + height(node.right)`, slip: 'goes down one side only' },
          { code: `def height(node):\n    if node is None:\n        return -1\n    return 1 + height(node.left) + height(node.right)`, slip: 'adds the two sides together' },
        ],
      },
      ask: 'The same seven seeds on two walls. How much rope for each?',
      job: 'A link joins a plant to one right under it. Write `height(node)`. Return how many links the longest way down from `node` has. One plant alone gives `0`. No plant, `None`, gives `-1`.',
      given: { node: 'a plant with `left`, `right`, or `None`', grow: 'plants each key, returns the top plant' },
      opener: {
        kind: 'toy',
        code: 'fern = {{4|0..4}}\nmoss = {{3|0..4}}\nivy = {{4|0..4}}\nleft = 1 + max(fern, moss)\nprint(1 + max(left, ivy))',
        goal: '3',
        ask: 'Turn the strands until the program prints 3.',
      },
      tell: ['Two strands on the left hook, one on the right.', 'Shorten the short one and nothing happens. The longest side decides.'],
      scrap: {
        code: 'class Pot:\n    def __init__(self, n, left, right):\n        self.n = n\n        self.left = left\n        self.right = right\n\ndef most(pot):\n    if pot is None:\n        return 0\n    return max(pot.n, most(pot.left), most(pot.right))\n\ntop = Pot(5, Pot(7, None, None), Pot(2, None, None))\nprint(most(top))',
        notes: ['Ask both sides how deep they are. Do not go and look yourself.', 'The -1 of an empty hook annoyed me for a week. Then I tried it on a single pot.', 'if node is None:\n    return ___\nreturn 1 + ___(height(___), height(___))'],
      },
      deep: 'Each side knows its own depth. Take the deeper one and add one link to reach it. A single plant is 0 and both its sides are empty, so an empty side has to be -1. Then it comes out. Plant 1 to 7 in that order and each hangs to the right of the last. One long string.',
      done: 'Two. And six. The same seeds. Sorry, seeds, my fault.',
    },
    {
      uses: { '66.bst.twig': 1, '66.bst.add': 0.6, '66.self.trust': 0.5, '66.tree.lookup': 0.4 },
      trap: '66.node.remove',
      picture: { as: 'tree', of: 'node' },
      openPicture: { as: 'nest', of: 'row' },
      task: {
        mode: 'function',
        starter: `def remove(node, key):\n    pass`,
        checks: [
          { setup: PRUNE, call: 'prune([5, 3, 8, 4], 3)', want: [5, [4, [], []], [8, [], []]] },
          { setup: PRUNE, call: 'prune([5, 3, 8, 4], 4)', want: [5, [3, [], []], [8, [], []]] },
          { setup: PRUNE, call: 'prune([], 5)', want: [] },
          { setup: PRUNE, call: 'prune([7], 7)', want: [] },
          { setup: PRUNE, call: 'prune([5, 3, 8, 9], 8)', want: [5, [3, [], []], [9, [], []]] },
          { setup: PRUNE, call: 'prune([5, 8, 3, 2], 3)', want: [5, [2, [], []], [8, [], []]] },
          { setup: PRUNE, call: 'prune([5, 3, 8], 6)', want: [5, [3, [], []], [8, [], []]] },
          { setup: PRUNE, call: 'prune([2, 6, 4, 5], 2)', want: [6, [4, [], [5, [], []]], []] },
          { setup: PRUNE, call: 'prune([9, 4, 6, 7, 5], 4)', want: [9, [6, [5, [], []], [7, [], []]], []] },
        ],
        answers: [
          `${REMOVE_ONE}`,
          `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    else:\n        return node.left or node.right\n    return node`,
        ],
        wrong: [
          { code: `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    else:\n        return None\n    return node`, slip: 'cuts the whole branch off with the brown plant' },
          { code: `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    else:\n        return node.right\n    return node`, slip: 'forgets that the branch may hang on the left' },
          { code: `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        remove(node.left, key)\n    elif key > node.key:\n        remove(node.right, key)\n    elif node.left is None:\n        return node.right\n    else:\n        return node.left\n    return node`, slip: 'hands the branch up, and nobody ties it on' },
        ],
      },
      ask: 'This one went brown. The little one under it did not.',
      job: 'Write `remove(node, key)`. The brown one never has two branches tonight. Its one branch, or nothing, takes its place. A missing key changes nothing. Return the plant on this hook now. `prune` uses it.',
      given: { node: 'the plant on this hook, or `None`', key: 'the number of the brown one', prune: 'plants, removes one, shows the rest' },
      opener: {
        kind: 'leap',
        code: 'def lift(chain):\n    return chain[1]\nrow = [4, [9, [2, []]]]\nlift(row[1])\nprint(row)',
        planks: ['[4, [2, []]]', '[4, [9, [2, []]]]', '[4, []]'],
        right: 1,
        why: '`lift` hands up the 2. Nobody ties it on without `row[1] =`.',
      },
      tell: ['The 9 went brown. One line tries to take it out.', 'I handed up the 2 and nobody took it. The 9 is still there.'],
      scrap: {
        code: 'class Pot:\n    def __init__(self, n, under):\n        self.n = n\n        self.under = under\n\ndef take(pot, n):\n    if pot is None:\n        return None\n    if pot.n == n:\n        return pot.under\n    pot.under = take(pot.under, n)\n    return pot\n\nrow = Pot(4, Pot(9, Pot(2, None)))\nrow = take(row, 9)\nprint(row.n, row.under.n)',
        notes: ['I used to cut first and look after. Then I learned to ask who was holding it.', 'Go down the way you planted, tying back what comes up. When you find it, hand up its branch.', 'if node is None:\n    return ___\nif key < node.key:\n    node.left = remove(___, key)\nelif key > node.key:\n    ...\nelif node.left is None:\n    return ___\nelse:\n    return ___\nreturn node'],
      },
      deep: 'I walk down to the brown plant the way I would look for it. Then I hand its only branch up to whoever asked, and that one ties it on. Its own branches come along. If both sides are empty, I hand up `None`. The smallest plant on any side is the one that hangs as far left as I can go.',
      done: 'It moved up a hook and never dropped a leaf.',
    },
  ],
  beacon: {
    uses: { '66.bst.fork': 1, '66.bst.twig': 0.7, '66.tree.lookup': 0.4, '65.while.until': 0.3 },
    picture: { as: 'tree', of: 'node' },
    task: {
      mode: 'function',
      starter: `${REMOVE_ONE}`,
      checks: [
        { setup: PRUNE, call: 'prune([8, 3, 10, 1, 6, 4], 3)', want: [8, [4, [1, [], []], [6, [], []]], [10, [], []]] },
        { setup: PRUNE, call: 'prune([8, 3, 10, 1, 6, 4], 8)', want: [10, [3, [1, [], []], [6, [4, [], []], []]], []] },
        { setup: PRUNE, call: 'prune([5, 3, 2], 3)', want: [5, [2, [], []], []] },
        { setup: PRUNE, call: 'prune([5, 3, 8, 4], 3)', want: [5, [4, [], []], [8, [], []]] },
        { setup: PRUNE, call: 'prune([6], 6)', want: [] },
        { setup: PRUNE, call: 'prune([], 4)', want: [] },
        { setup: PRUNE, call: 'prune([5, 2, 9, 7, 8, 12], 5)', want: [7, [2, [], []], [9, [8, [], []], [12, [], []]]] },
        { setup: PRUNE, call: 'prune([5, 3, 8], 4)', want: [5, [3, [], []], [8, [], []]] },
        { setup: PRUNE, call: 'prune([20, 10, 30, 25, 40, 35, 33], 30)', want: [20, [10, [], []], [33, [25, [], []], [40, [35, [], []], []]]] },
      ],
      answers: [
        `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    elif node.left is None:\n        return node.right\n    elif node.right is None:\n        return node.left\n    else:\n        small = node.right\n        while small.left is not None:\n            small = small.left\n        node.key = small.key\n        node.right = remove(node.right, small.key)\n    return node`,
        `def smallest(node):\n    while node.left is not None:\n        node = node.left\n    return node.key\n\n\ndef remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    elif node.left is None:\n        return node.right\n    elif node.right is None:\n        return node.left\n    else:\n        node.key = smallest(node.right)\n        node.right = remove(node.right, node.key)\n    return node`,
      ],
      wrong: [
        { code: `${REMOVE_ONE}`, slip: 'hands up the left branch and drops the right one' },
        { code: `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    elif node.left is None:\n        return node.right\n    else:\n        small = node.right\n        while small.left is not None:\n            small = small.left\n        node.key = small.key\n        node.right = remove(node.right, small.key)\n    return node`, slip: 'looks for a right side that is not there' },
        { code: `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    elif node.left is None:\n        return node.right\n    elif node.right is None:\n        return node.left\n    else:\n        small = node.right\n        while small.left is not None:\n            small = small.left\n        node.key = small.key\n    return node`, slip: 'leaves the small one hanging, so it is there twice' },
        { code: `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    elif node.left is None:\n        return node.right\n    elif node.right is None:\n        return node.left\n    else:\n        small = node.right\n        node.key = small.key\n        node.right = remove(node.right, small.key)\n    return node`, slip: 'takes the first plant on the right, not the smallest' },
        { code: `def remove(node, key):\n    if node is None:\n        return None\n    if key < node.key:\n        node.left = remove(node.left, key)\n    elif key > node.key:\n        node.right = remove(node.right, key)\n    elif node.left is None:\n        return node.right\n    elif node.right is None:\n        return node.left\n    else:\n        small = node.right\n        above = None\n        while small.left is not None:\n            above = small\n            small = small.left\n        node.key = small.key\n        if above is None:\n            node.right = small.right\n        else:\n            above.left = None\n    return node`, slip: 'drops what was hanging under the small one' },
      ],
    },
    ask: 'My father planted this one. It is holding up two others.',
    job: 'Mend `remove`: a plant with two branches loses one. Copy the smallest key from the right side onto that plant, then remove it from the right side. The rest already works. `prune` uses it.',
    given: { node: 'the plant on this hook, or `None`', key: 'the number of the old one', prune: 'plants, removes one, shows the rest' },
    done: 'Everything still hangs. Thank you, old thing. Sorry, old thing.',
  },
  returns: [
    {
      uses: { '66.tree.model': 1, '65.bool.guard': 0.6, '65.range.letters': 0.4 },
      picture: { as: 'tree', of: 'root' },
      who: 'A lost cellist',
      task: {
        mode: 'function',
        starter: 'def follow(root, turns):\n    ',
        checks: [
          { setup: DOORS, call: 'follow(root, "LR")', want: 6 },
          { setup: DOORS, call: 'follow(root, "RL")', want: null },
          { setup: DOORS, call: 'follow(root, "")', want: 8 },
          { setup: DOORS, call: 'follow(root, "RRL")', want: 13 },
          { setup: DOORS, call: 'follow(root, "LLLR")', want: null },
          { setup: DOORS, call: 'follow(None, "")', want: null },
        ],
        answers: [
          'def follow(root, turns):\n    for turn in turns:\n        if root is None:\n            return None\n        if turn == "L":\n            root = root.left\n        else:\n            root = root.right\n    if root is None:\n        return None\n    return root.key',
          'def follow(root, turns):\n    if root is None:\n        return None\n    if turns == "":\n        return root.key\n    if turns[0] == "L":\n        return follow(root.left, turns[1:])\n    return follow(root.right, turns[1:])',
        ],
        wrong: [
          { code: 'def follow(root, turns):\n    for turn in turns:\n        if turn == "L":\n            root = root.left\n        else:\n            root = root.right\n    return root.key', slip: 'walks on through a door that is not there' },
          { code: 'def follow(root, turns):\n    for turn in turns:\n        if turn == "L" and root.left:\n            root = root.left\n        elif turn == "R" and root.right:\n            root = root.right\n    if root:\n        return root.key', slip: 'stays where it is when a door is missing' },
        ],
      },
      ask: 'Left, right, they said. This case is heavy. Which door, please?',
      job: 'Every door leads to a `left` and a `right` one, or `None`. `follow(root, turns)` goes `left` for each `L` and `right` for each `R`. Return the `key` of the door you reach. No door there: `None`.',
      given: { root: 'the first door, or `None`', turns: 'a word like `LR`, or `""`' },
      done: 'I hear a flute. A bad one. That is us.',
    },
    {
      uses: { '66.bst.twig': 1, '66.self.trust': 0.7, '65.bool.range': 0.4 },
      picture: { as: 'tree', of: 'root' },
      who: 'A bookkeeper',
      task: {
        mode: 'function',
        starter: 'def keep(root, low, high):\n    ',
        checks: [
          { setup: BILLS, call: 'read(keep(root, 3, 8))', want: [4, 5, 7] },
          { setup: BILLS, call: 'read(keep(root, 6, 10))', want: [7, 9] },
          { setup: BILLS, call: 'read(keep(root, 2, 12))', want: [2, 4, 5, 7, 9, 12] },
          { setup: BILLS, call: 'read(keep(root, 10, 11))', want: [] },
          { setup: BILLS, call: 'read(keep(root, 3, 4))', want: [4] },
          { setup: BILLS, call: 'read(keep(None, 1, 9))', want: [] },
        ],
        answers: [
          'def keep(root, low, high):\n    if root is None:\n        return None\n    if root.key < low:\n        return keep(root.right, low, high)\n    if root.key > high:\n        return keep(root.left, low, high)\n    root.left = keep(root.left, low, high)\n    root.right = keep(root.right, low, high)\n    return root',
          'def keep(root, low, high):\n    if root is None:\n        return None\n    root.left = keep(root.left, low, high)\n    root.right = keep(root.right, low, high)\n    if root.key < low:\n        return root.right\n    if root.key > high:\n        return root.left\n    return root',
        ],
        wrong: [
          { code: 'def keep(root, low, high):\n    if root is None:\n        return None\n    if root.key < low:\n        return None\n    if root.key > high:\n        return None\n    root.left = keep(root.left, low, high)\n    root.right = keep(root.right, low, high)\n    return root', slip: 'throws away the good bills under a bad one' },
          { code: 'def keep(root, low, high):\n    if root is None:\n        return None\n    if root.key < low:\n        return keep(root.right, low, high)\n    if root.key > high:\n        return keep(root.left, low, high)\n    keep(root.left, low, high)\n    keep(root.right, low, high)\n    return root', slip: 'cleans both sides and never ties them back on' },
          { code: 'def keep(root, low, high):\n    if root is None:\n        return None\n    if root.key < low:\n        return root.right\n    if root.key > high:\n        return root.left\n    root.left = keep(root.left, low, high)\n    root.right = keep(root.right, low, high)\n    return root', slip: 'hands up a side without looking through it first' },
          { code: 'def keep(root, low, high):\n    if root is None:\n        return None\n    if root.key <= low:\n        return keep(root.right, low, high)\n    if root.key >= high:\n        return keep(root.left, low, high)\n    root.left = keep(root.left, low, high)\n    root.right = keep(root.right, low, high)\n    return root', slip: 'takes off the bills of exactly `low` and `high`' },
        ],
      },
      ask: 'Today I pay the middle ones. Take the others off the wall.',
      job: 'Each bill has a `key`, smaller ones `left`, bigger ones `right`. `keep(root, low, high)` takes off every bill below `low` or above `high`. Return the top bill that is left, or `None`. `read` lists them.',
      given: { root: 'the top bill, or `None`', low: 'the smallest bill to pay', high: 'the biggest bill to pay' },
      done: 'The big ones are in a drawer. I hear them.',
    },
    {
      uses: { '66.walk.sorted': 1, '66.self.trust': 0.6, '65.list.index': 0.3 },
      picture: { as: 'tree', of: 'root' },
      who: 'A race clerk',
      task: {
        mode: 'function',
        starter: 'def ranked(root, k):\n    ',
        checks: [
          { setup: TIMES, call: 'ranked(root, 2)', want: 24 },
          { setup: TIMES, call: 'ranked(root, 7)', want: null },
          { setup: TIMES, call: 'ranked(root, 1)', want: 22 },
          { setup: TIMES, call: 'ranked(root, 4)', want: 31 },
          { setup: TIMES, call: 'ranked(root, 5)', want: 35 },
          { setup: TIMES, call: 'ranked(root, 6)', want: 40 },
          { setup: TIMES, call: 'ranked(None, 1)', want: null },
        ],
        answers: [
          'def times(root):\n    if root is None:\n        return []\n    return times(root.left) + [root.key] + times(root.right)\n\ndef ranked(root, k):\n    found = times(root)\n    if k > len(found):\n        return None\n    return found[k - 1]',
          'def ranked(root, k):\n    waiting = []\n    while waiting or root:\n        while root:\n            waiting.append(root)\n            root = root.left\n        root = waiting.pop()\n        k -= 1\n        if k == 0:\n            return root.key\n        root = root.right\n    return None',
        ],
        wrong: [
          { code: 'def times(root):\n    if root is None:\n        return []\n    return times(root.left) + [root.key] + times(root.right)\n\ndef ranked(root, k):\n    return times(root)[k - 1]', slip: 'looks for a place where nobody finished' },
          { code: 'def times(root):\n    if root is None:\n        return []\n    return times(root.left) + [root.key] + times(root.right)\n\ndef ranked(root, k):\n    found = times(root)\n    if k >= len(found):\n        return None\n    return found[k]', slip: 'counts the places from 0' },
          { code: 'def times(root):\n    if root is None:\n        return []\n    return [root.key] + times(root.left) + times(root.right)\n\ndef ranked(root, k):\n    found = times(root)\n    if k > len(found):\n        return None\n    return found[k - 1]', slip: 'writes the top one down before the faster ones on its left' },
        ],
      },
      ask: 'Everybody knows who won. Who came second? Third? Nobody asks.',
      job: 'Each runner has a time in `key`, faster ones `left`, slower ones `right`, no two the same. `ranked(root, k)` returns the time in place `k`. Place 1 is fastest. Fewer than `k` runners: `None`.',
      given: { root: 'the top runner, or `None`', k: 'the place, 1 for the winner' },
      done: 'Somebody run and tell her. She has already gone home.',
    },
  ],
}
