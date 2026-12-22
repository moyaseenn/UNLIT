import type { Place } from '../../town'

export const place: Place = {
  id: '66-chains',
  name: 'The Cloakroom',
  kind: 'theater cloakroom',
  features: ['three iron hooks with a hill of coats on each', 'a counter with a brass bell and a tray of tickets', 'one sleeve that hangs down over the door'],
  alive: 'the coats sway on their hooks and the brass bell rings by itself',
  gift: 'bounce',
  owner: { name: 'Gus', look: { build: 'old', head: 'bald', extra: 'moustache' }, habit: 'hangs things on things that are already hanging' },
  idea: 'Share a few hooks among many things',
  pays: { code: 'glow = ["amber", "blue", "rose"][steps % 3]', says: 'Three hooks for all your steps. The remainder picks one.' },
  arrive: 'Three hooks, six hundred coats. You hang them on each other.',
  lit: 'It is mine. I have walked home cold for years.',
  floors: [
    {
      task: {
        mode: 'function',
        frame: 'def hang(tickets, hooks):\n    rows = []\n    for i in range(hooks):\n        rows.append(«  »)\n    for t in tickets:\n        rows[«         »].append(« »)\n    return rows',
        checks: [
          { call: 'hang([7, 3, 10, 5], 3)', want: [[3], [7, 10], [5]] },
          { call: 'hang([7, 3, 10, 5], 4)', want: [[], [5], [10], [7, 3]] },
          { call: 'hang([], 2)', want: [[], []] },
          { call: 'hang([4, 9, 4], 1)', want: [[4, 9, 4]] },
          { call: 'hang([12, 0, 6], 6)', want: [[12, 0, 6], [], [], [], [], []] },
        ],
        answers: [
          'def hang(tickets, hooks):\n    rows = []\n    for i in range(hooks):\n        rows.append([])\n    for t in tickets:\n        rows[t % hooks].append(t)\n    return rows',
          'def hang(tickets, hooks):\n    rows = [[] for i in range(hooks)]\n    for t in tickets:\n        spot = t % hooks\n        rows[spot].append(t)\n    return rows',
        ],
        wrong: [
          { code: 'def hang(tickets, hooks):\n    rows = [[]] * hooks\n    for t in tickets:\n        rows[t % hooks].append(t)\n    return rows', slip: 'makes one hook with many names, so every coat hangs everywhere' },
          { code: 'def hang(tickets, hooks):\n    rows = [[] for i in range(hooks)]\n    for t in tickets:\n        rows[t // hooks].append(t)\n    return rows', slip: 'uses how often it fits, where what is left over is wanted' },
          { code: 'def hang(tickets, hooks):\n    rows = [[] for i in range(hooks)]\n    for t in tickets:\n        rows[t % hooks] = [t]\n    return rows', slip: 'puts a new coat up and drops the ones already there' },
        ],
        fills: [
          [['i', '', ''], 'hangs up the number of the hook, and tickets cannot hang on a number'],
          [['0', '', ''], 'puts a 0 on every hook, and tickets cannot hang on a number'],
          [['None', '', ''], 'puts nothing on the hook, and nothing has no `append`'],
          [['', 't // hooks', ''], 'uses how often it fits, where what is left over is wanted'],
          [['', 't', ''], 'goes to hook number `t`, and there are not that many'],
          [['', 'hooks', ''], 'goes one past the last hook, because they count from 0'],
          [['', 'hooks % t', ''], 'divides the wrong way round, the hooks by the ticket'],
          [['', '', 't % hooks'], 'hangs up the number of the hook, not the ticket'],
          [['', '', 'tickets'], 'hangs the whole pile up, once for every ticket'],
        ],
        list: true,
      },
      ask: 'Ticket seven, hook one. Ticket ten, also hook one. Fine.',
      job: 'There are `hooks` hooks, counted from 0. Ticket `t` hangs on hook `t % hooks`. Return a list with one list for each hook: its tickets in the order they came. An empty hook is `[]`.',
      given: { tickets: 'the ticket numbers, as they came', hooks: 'how many hooks, at least one' },
      opener: {
        kind: 'carry',
        code: 'shelves = [[9], [4, 10], []]\nbox = 7\nshelf = box % len(shelves)\nshelves[shelf].append(box)\nprint(shelves)',
        stops: [
          { line: 3, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['The remainder picks the shelf. Even when another one is empty.', 'Taken is no trouble here. The new one goes behind the old one.'],
      scrap: {
        code: 'jars = []\nfor i in range(3):\n    jars.append([])\njars[1].append("tea")\njars[1].append("figs")\nprint(jars)',
        notes: [
          'First the bare hooks, a new `[]` for each. I once hung up the same one three times.',
          'Then one ticket at a time. The remainder says which hook, `append` puts it at the back.',
          'rows = []\nfor i in range(___):\n    rows.append(___)\nfor t in tickets:\n    rows[___].append(___)\nreturn rows',
        ],
      },
      deep: 'More coats than hooks, so they have to share. What is left when you divide by the number of hooks is always one of the hooks, and for one ticket it is always the same one. So later you go to a single hook, not through the whole room. That is the entire trick, and it is a good one.',
      picture: { as: 'hooks', of: '*' },
      openPicture: { as: 'hooks', of: 'shelves' },
      done: 'Ten goes behind seven, and seven never even noticed.',
    },
    {
      task: {
        mode: 'stdout',
        starter:
          'class Cloakroom:\n    def __init__(self, count):\n        self.hooks = [[] for i in range(count)]\n\n    def hang(self, ticket, coat):\n        \n\n    def find(self, ticket):\n        \n\nroom = Cloakroom(3)\nroom.hooks[0].append([12, "cape"])\nfor ticket, coat in coats:\n    room.hang(ticket, coat)\nfor ticket in asks:\n    print(room.find(ticket))\nprint([len(hook) for hook in room.hooks])  # how many on each hook',
        checks: [
          { setup: 'coats = [[7, "red"], [10, "tan"], [5, "blue"]]\nasks = [10, 12]', want: 'tan\ncape\n[1, 2, 1]' },
          { setup: 'coats = [[7, "red"], [10, "tan"], [7, "green"]]\nasks = [7, 4]', want: 'green\nNone\n[1, 2, 0]' },
          { setup: 'coats = [[3, "gray"], [6, "gold"], [12, "plum"]]\nasks = [12, 3]', want: 'plum\ngray\n[3, 0, 0]' },
          { setup: 'coats = []\nasks = [8, 12]', want: 'None\ncape\n[1, 0, 0]' },
          { setup: 'coats = [[2, "pink"], [5, "white"], [5, "black"], [2, "lime"]]\nasks = [2, 5, 8]', want: 'lime\nblack\nNone\n[1, 0, 2]' },
        ],
        answers: [
          'class Cloakroom:\n    def __init__(self, count):\n        self.hooks = [[] for i in range(count)]\n\n    def hang(self, ticket, coat):\n        hook = self.hooks[ticket % len(self.hooks)]\n        for pair in hook:\n            if pair[0] == ticket:\n                pair[1] = coat\n                return\n        hook.append([ticket, coat])\n\n    def find(self, ticket):\n        for pair in self.hooks[ticket % len(self.hooks)]:\n            if pair[0] == ticket:\n                return pair[1]\n        return None\n\nroom = Cloakroom(3)\nroom.hooks[0].append([12, "cape"])\nfor ticket, coat in coats:\n    room.hang(ticket, coat)\nfor ticket in asks:\n    print(room.find(ticket))\nprint([len(hook) for hook in room.hooks])',
        ],
        wrong: [
          {
            code: 'class Cloakroom:\n    def __init__(self, count):\n        self.hooks = [[] for i in range(count)]\n\n    def hang(self, ticket, coat):\n        self.hooks[ticket % len(self.hooks)].append([ticket, coat])\n\n    def find(self, ticket):\n        for pair in self.hooks[ticket % len(self.hooks)]:\n            if pair[0] == ticket:\n                return pair[1]\n        return None\n\nroom = Cloakroom(3)\nroom.hooks[0].append([12, "cape"])\nfor ticket, coat in coats:\n    room.hang(ticket, coat)\nfor ticket in asks:\n    print(room.find(ticket))\nprint([len(hook) for hook in room.hooks])',
            slip: 'never checks for the same ticket, so the old coat is found first',
          },
          {
            code: 'class Cloakroom:\n    def __init__(self, count):\n        self.hooks = [[] for i in range(count)]\n\n    def hang(self, ticket, coat):\n        hook = self.hooks[ticket % len(self.hooks)]\n        for pair in hook:\n            if pair[0] == ticket:\n                pair[1] = coat\n                return\n        hook.append([ticket, coat])\n\n    def find(self, ticket):\n        for pair in self.hooks[ticket % len(self.hooks)]:\n            if pair[0] == ticket:\n                return pair[1]\n            return None\n\nroom = Cloakroom(3)\nroom.hooks[0].append([12, "cape"])\nfor ticket, coat in coats:\n    room.hang(ticket, coat)\nfor ticket in asks:\n    print(room.find(ticket))\nprint([len(hook) for hook in room.hooks])',
            slip: 'gives up after the first coat on the hook',
          },
          {
            code: 'class Cloakroom:\n    def __init__(self, count):\n        self.hooks = [[] for i in range(count)]\n\n    def hang(self, ticket, coat):\n        hook = self.hooks[ticket % len(self.hooks)]\n        for pair in hook:\n            if pair[0] == ticket:\n                pair[1] = coat\n        hook.append([ticket, coat])\n\n    def find(self, ticket):\n        for pair in self.hooks[ticket % len(self.hooks)]:\n            if pair[0] == ticket:\n                return pair[1]\n        return None\n\nroom = Cloakroom(3)\nroom.hooks[0].append([12, "cape"])\nfor ticket, coat in coats:\n    room.hang(ticket, coat)\nfor ticket in asks:\n    print(room.find(ticket))\nprint([len(hook) for hook in room.hooks])',
            slip: 'changes the coat, then hangs it up a second time as well',
          },
          {
            code: 'class Cloakroom:\n    def __init__(self, count):\n        self.hooks = [[] for i in range(count)]\n        self.coats = {}\n\n    def hang(self, ticket, coat):\n        self.coats[ticket] = coat\n        hook = self.hooks[ticket % len(self.hooks)]\n        for pair in hook:\n            if pair[0] == ticket:\n                pair[1] = coat\n                return\n        hook.append([ticket, coat])\n\n    def find(self, ticket):\n        return self.coats.get(ticket)\n\nroom = Cloakroom(3)\nroom.hooks[0].append([12, "cape"])\nfor ticket, coat in coats:\n    room.hang(ticket, coat)\nfor ticket in asks:\n    print(room.find(ticket))\nprint([len(hook) for hook in room.hooks])',
            slip: 'keeps a book beside the hooks and never looks on them',
          },
        ],
      },
      ask: 'Ticket ten, hook one. Fine. But which of these coats?',
      job: 'A ticket belongs on hook `ticket % len(self.hooks)`. `hang` changes the coat if the ticket is there, or adds `[ticket, coat]` at the end. `find` returns the coat or `None`. The lines below use `coats` and `asks`.',
      given: { coats: 'tickets with their coats, in order', asks: 'the tickets people bring back' },
      opener: {
        kind: 'leap',
        code: 'plate = [[3, "tea"], [8, "bun"]]\nfor pair in plate:\n    if pair[0] == 8:\n        pair[1] = "jam"\nprint(plate)',
        planks: ["[[3, 'tea'], [8, 'bun'], [8, 'jam']]", "[[3, 'tea'], [8, 'bun']]", "[[3, 'tea'], [8, 'jam']]"],
        right: 2,
        why: '`pair` is not a copy. It is the very pair on the plate.',
      },
      tell: ['Two things on one plate. The number tells me which is which.', 'I compare numbers until one fits. Then I change that one.'],
      scrap: {
        code: 'def feed(bowls, name, food):\n    for bowl in bowls:\n        if bowl[0] == name:\n            bowl[1] = food\n            return\n    print("no bowl for", name)\n\nbowls = [["Rex", "old fish"], ["Bo", "milk"]]\nfeed(bowls, "Rex", "cake")\nfeed(bowls, "Tom", "cake")\nprint(bowls)',
        notes: [
          'The hook only narrows it down. After that you read every ticket on it.',
          'Only when the whole hook has been read do you know the ticket is not there.',
          'hook = self.hooks[___]\nfor pair in hook:\n    if pair[0] == ___:\n        pair[1] = ___\n        return\nhook.append(___)',
        ],
      },
      deep: 'Two steps, always. The remainder takes you to one hook. Then you go along that hook and compare tickets, because 7 and 10 both live there. A `return` inside the loop leaves at once, so the line after the loop only runs when nothing fitted. With short hooks this is fast, however big the room is.',
      picture: { as: 'hooks', of: 'room.hooks' },
      openPicture: { as: 'hooks', of: 'plate' },
      done: 'Under a cape. Everything here is under a cape.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def grow(rows):\n    ',
        checks: [
          { call: 'grow([[9, 3], [7, 4], [2]])', want: [[], [7], [2], [9, 3], [4], []] },
          { call: 'grow([[3], [4, 7], []])', want: [[3], [4, 7], []] },
          { call: 'grow([[1, 5, 8]])', want: [[8], [1, 5]] },
          { call: 'grow([[], []])', want: [[], []] },
          { call: 'grow([[12, 4, 16, 8], [], [], []])', want: [[12, 4, 16, 8], [], [], []] },
          { call: 'grow([[12, 4, 16, 8], [1], [], []])', want: [[16, 8], [1], [], [], [12, 4], [], [], []] },
        ],
        answers: [
          'def grow(rows):\n    count = 0\n    for row in rows:\n        count += len(row)\n    if count <= len(rows):\n        return rows\n    size = len(rows) * 2\n    new = [[] for i in range(size)]\n    for row in rows:\n        for t in row:\n            new[t % size].append(t)\n    return new',
          'def grow(rows):\n    tickets = [t for row in rows for t in row]\n    if len(tickets) > len(rows):\n        rows = [[] for i in range(len(rows) * 2)]\n        for t in tickets:\n            rows[t % len(rows)].append(t)\n    return rows',
        ],
        wrong: [
          { code: 'def grow(rows):\n    count = 0\n    for row in rows:\n        count += len(row)\n    if count <= len(rows):\n        return rows\n    return rows + [[] for i in range(len(rows))]', slip: 'screws in new hooks and leaves every coat where it was' },
          {
            code: 'def grow(rows):\n    count = 0\n    for row in rows:\n        count += len(row)\n    if count < len(rows):\n        return rows\n    size = len(rows) * 2\n    new = [[] for i in range(size)]\n    for row in rows:\n        for t in row:\n            new[t % size].append(t)\n    return new',
            slip: 'grows already when there is one coat for each hook',
          },
          {
            code: 'def grow(rows):\n    count = 0\n    for row in rows:\n        count += len(row)\n    if count <= len(rows):\n        return rows\n    new = [[] for i in range(len(rows) * 2)]\n    for row in rows:\n        for t in row:\n            new[t % len(rows)].append(t)\n    return new',
            slip: 'still divides by the old number of hooks',
          },
          {
            code: 'def grow(rows):\n    tickets = sorted([t for row in rows for t in row])\n    if len(tickets) <= len(rows):\n        return rows\n    size = len(rows) * 2\n    new = [[] for i in range(size)]\n    for t in tickets:\n        new[t % size].append(t)\n    return new',
            slip: 'sorts the tickets, so early coats end up at the back',
          },
        ],
        list: true,
      },
      ask: 'Hook one is coming off the wall. Too many coats.',
      job: 'When there are more tickets than hooks, make twice as many hooks. Go along each old hook, front to back, and hang every ticket by its new remainder. Otherwise change nothing. Return the hooks.',
      given: { rows: 'the tickets on each hook' },
      opener: {
        kind: 'toy',
        code: 'coats = [1, 7, 11, 31]\nhooks = {{4|2..12}}\nload = [0] * hooks\nfor coat in coats:\n    load[coat % hooks] += 1\nprint("fullest hook:", max(load))',
        goal: 'fullest hook: 1',
        ask: 'Give every coat a hook of its own.',
      },
      tell: ['Turn the number of hooks. Watch the fullest one.', 'New number, new remainders. Everybody has to be hung up again.'],
      scrap: {
        code: 'jars = [[1, 9], [5]]\nfor size in [2, 4, 5]:\n    for jar in jars:\n        for tag in jar:\n            print(tag, "goes to", tag % size, "of", size)',
        notes: [
          'Empty hooks at the end are not enough. I tried that. Nobody got their own coat back.',
          'Count the tickets first. Then new bare hooks, and each ticket gets its new remainder.',
          'if ___ <= len(rows):\n    return rows\nsize = ___\nnew = ___\nfor row in rows:\n    for t in row:\n        new[___].append(t)\nreturn new',
        ],
      },
      deep: 'You find a coat by its remainder, and the remainder depends on how many hooks there are. With three hooks ticket 4 is on hook 1. With six it belongs on hook 4. Add hooks and move nobody, and you look on an empty hook. So everybody moves once. After that the hooks are short again, and so is the looking.',
      picture: { as: 'hooks', of: ['*', 'rows'] },
      openPicture: { as: 'row', of: 'load' },
      done: 'Please do not tell my wife we have more hooks.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def hand(rows, tickets):\n    ',
      checks: [
        { setup: 'rows = [\n    [[3, "gray"]],\n    [[7, "red"], [10, "tan"]],\n    [],\n]\ntickets = [10, 3]', call: 'hand(rows, tickets)', want: ['tan', 'gray'] },
        { setup: 'rows = [\n    [[3, "gray"]],\n    [[7, "red"], [10, "tan"]],\n    [],\n]\ntickets = [7, 7, 4]', call: 'hand(rows, tickets)', want: ['red', 'GONE', 'GONE'] },
        { setup: 'rows = [\n    [[5, "plum"]],\n    [[1, "mint"]],\n]\ntickets = [5, 1]', call: 'hand(rows, tickets)', want: ['GONE', 'mint'], label: 'A coat on the wrong hook' },
        { setup: 'rows = [[[2, "blue"]]]\ntickets = []', call: 'hand(rows, tickets)', want: [] },
        { setup: 'rows = [[[1, "gold"], [2, "lime"], [3, "pink"]]]\ntickets = [2, 1, 3, 2]', call: 'hand(rows, tickets)', want: ['lime', 'gold', 'pink', 'GONE'] },
      ],
      answers: [
        'def hand(rows, tickets):\n    out = []\n    for ticket in tickets:\n        hook = rows[ticket % len(rows)]\n        coat = "GONE"\n        for i in range(len(hook)):\n            if hook[i][0] == ticket:\n                coat = hook[i][1]\n                hook.pop(i)\n                break\n        out.append(coat)\n    return out',
        'def take(hook, ticket):\n    for pair in hook:\n        if pair[0] == ticket:\n            hook.remove(pair)\n            return pair[1]\n    return "GONE"\n\ndef hand(rows, tickets):\n    return [take(rows[t % len(rows)], t) for t in tickets]',
      ],
      wrong: [
        {
          code: 'def hand(rows, tickets):\n    out = []\n    for ticket in tickets:\n        coat = "GONE"\n        for pair in rows[ticket % len(rows)]:\n            if pair[0] == ticket:\n                coat = pair[1]\n        out.append(coat)\n    return out',
          slip: 'leaves the coat hanging, so it is handed out twice',
        },
        {
          code: 'def hand(rows, tickets):\n    out = []\n    for ticket in tickets:\n        coat = "GONE"\n        for hook in rows:\n            for pair in hook:\n                if pair[0] == ticket:\n                    coat = pair[1]\n                    hook.remove(pair)\n                    break\n        out.append(coat)\n    return out',
          slip: 'goes through the whole room and not one hook',
        },
        {
          code: 'def hand(rows, tickets):\n    out = []\n    for ticket in tickets:\n        for pair in rows[ticket % len(rows)]:\n            if pair[0] == ticket:\n                out.append(pair[1])\n                rows[ticket % len(rows)].remove(pair)\n                break\n    return out',
          slip: 'says nothing at all when the coat is not there',
        },
      ],
      list: true,
    },
    ask: 'The show is over. They are all coming at once.',
    job: 'Each hook holds `[ticket, coat]` pairs. For each of `tickets`, look on hook `ticket % len(rows)` only. Take the pair off and note its coat. If the ticket is not there, note `"GONE"`. Return your notes in order.',
    given: { rows: 'the hooks, with pairs on them', tickets: 'who comes to the counter, in order' },
    picture: { as: 'hooks', of: 'rows' },
    done: 'Everybody went home warm, and one coat is still here.',
  },
  returns: [
    {
      who: 'A spice merchant',
      task: {
        mode: 'function',
        starter: 'def looks(boxes, orders):\n    ',
        checks: [
          { call: 'looks([[6, 3], [7, 4, 1]], [1, 1, 7])', want: [3, 1, 2] },
          { call: 'looks([[6, 2, 4], [5]], [4, 2, 4, 5])', want: [3, 3, 2, 1] },
          { call: 'looks([[9, 5, 2]], [2, 5, 9])', want: [3, 3, 3] },
          { call: 'looks([[8], [1]], [])', want: [] },
          { call: 'looks([[3], [1, 7], [5, 2]], [2, 2, 5, 7, 3])', want: [2, 1, 2, 2, 1] },
        ],
        answers: [
          'def looks(boxes, orders):\n    out = []\n    for jar in orders:\n        box = boxes[jar % len(boxes)]\n        spot = box.index(jar)\n        out.append(spot + 1)\n        box.pop(spot)\n        box.insert(0, jar)\n    return out',
          'def looks(boxes, orders):\n    out = []\n    for jar in orders:\n        box = boxes[jar % len(boxes)]\n        count = 0\n        for other in box:\n            count += 1\n            if other == jar:\n                break\n        out.append(count)\n        box.remove(jar)\n        box.insert(0, jar)\n    return out',
        ],
        wrong: [
          {
            code: 'def looks(boxes, orders):\n    out = []\n    for jar in orders:\n        box = boxes[jar % len(boxes)]\n        out.append(box.index(jar) + 1)\n    return out',
            slip: 'puts every jar back where it was',
          },
          {
            code: 'def looks(boxes, orders):\n    out = []\n    for jar in orders:\n        box = boxes[jar % len(boxes)]\n        out.append(box.index(jar) + 1)\n        box.remove(jar)\n        box.append(jar)\n    return out',
            slip: 'puts the jar back at the far end',
          },
          {
            code: 'def looks(boxes, orders):\n    out = []\n    for jar in orders:\n        box = boxes[jar % len(boxes)]\n        out.append(box.index(jar))\n        box.remove(jar)\n        box.insert(0, jar)\n    return out',
            slip: 'does not count the jar it was looking for',
          },
        ],
        list: true,
      },
      ask: 'It is always at the back. Then they come for it again.',
      job: 'Jar `n` stands in box `n % len(boxes)`. For each of `orders`, count the jars you look at from the front until you find it, itself included. Then put it back at the front. Return the counts.',
      given: { boxes: 'the jars in each box, front first', orders: 'jars people want, all of them there' },
      picture: { as: 'hooks', of: 'boxes' },
      done: 'Cinnamon at the front? Since when is it that easy?',
    },
    {
      who: 'A bus conductor',
      task: {
        mode: 'function',
        starter: 'def squash(riders, doors, limit):\n    ',
        checks: [
          { call: 'squash([2, 5, 6], 2, 1)', want: 2 },
          { call: 'squash([1, 1, 4, 3], 2, 1)', want: 3 },
          { call: 'squash([3, 1, 2], 3, 1)', want: -1 },
          { call: 'squash([], 5, 1)', want: -1 },
          { call: 'squash([8, 8, 12, 5, 12, 16], 4, 2)', want: 5 },
        ],
        answers: [
          'def squash(riders, doors, limit):\n    groups = [[] for i in range(doors)]\n    for i, rider in enumerate(riders):\n        group = groups[rider % doors]\n        if rider not in group:\n            group.append(rider)\n        if len(group) > limit:\n            return i\n    return -1',
          'def squash(riders, doors, limit):\n    seen = set()\n    count = [0] * doors\n    for i in range(len(riders)):\n        rider = riders[i]\n        if rider not in seen:\n            seen.add(rider)\n            count[rider % doors] += 1\n            if count[rider % doors] > limit:\n                return i\n    return -1',
        ],
        wrong: [
          {
            code: 'def squash(riders, doors, limit):\n    count = [0] * doors\n    for i, rider in enumerate(riders):\n        count[rider % doors] += 1\n        if count[rider % doors] > limit:\n            return i\n    return -1',
            slip: 'counts one rider twice when they tap in twice',
          },
          {
            code: 'def squash(riders, doors, limit):\n    groups = [[] for i in range(doors)]\n    for i, rider in enumerate(riders):\n        group = groups[rider % doors]\n        if rider not in group:\n            group.append(rider)\n        if len(group) == limit:\n            return i\n    return -1',
            slip: 'stops when the door is full, not when it is too full',
          },
          {
            code: 'def squash(riders, doors, limit):\n    groups = [[] for i in range(doors)]\n    for rider in riders:\n        group = groups[rider % doors]\n        if rider not in group:\n            group.append(rider)\n        if len(group) > limit:\n            return rider\n    return -1',
            slip: 'gives the rider, not the place in the row',
          },
        ],
      },
      ask: 'Same doors, same people, every evening. Somebody gets squashed.',
      job: 'Rider `r` uses door `r % doors`, and the same number twice is one rider. Return the position in `riders` where a door first gets more than `limit`. If no door gets too full, return `-1`.',
      given: { riders: 'rider numbers, as they arrive', doors: 'how many doors', limit: 'how many fit at one door' },
      picture: { as: 'hooks', of: '*' },
      done: 'Him. The one with the double bass.',
    },
    {
      who: 'A seed collector',
      task: {
        mode: 'function',
        starter: 'def cabinet(packets, cabinets):\n    ',
        checks: [
          { call: 'cabinet([0, 2, 4], [2, 3])', want: 3 },
          { call: 'cabinet([0, 1], [5, 2])', want: 2 },
          { call: 'cabinet([1, 5, 9], [4, 8, 3])', want: 3 },
          { call: 'cabinet([0, 6, 12], [2, 3, 4])', want: 4 },
          { call: 'cabinet([], [4, 1, 3])', want: 1 },
          { call: 'cabinet([0, 3, 1, 4, 2, 5], [4, 3])', want: 3 },
        ],
        answers: [
          'def cabinet(packets, cabinets):\n    best = None\n    fewest = None\n    for drawers in sorted(cabinets):\n        load = [0] * drawers\n        for packet in packets:\n            load[packet % drawers] += 1\n        if best is None or max(load) < fewest:\n            best = drawers\n            fewest = max(load)\n    return best',
          'def fullest(packets, drawers):\n    load = [0] * drawers\n    for packet in packets:\n        load[packet % drawers] += 1\n    return max(load)\n\ndef cabinet(packets, cabinets):\n    return min([(fullest(packets, drawers), drawers) for drawers in cabinets])[1]',
        ],
        wrong: [
          {
            code: 'def cabinet(packets, cabinets):\n    return max(cabinets)',
            slip: 'takes the biggest cabinet without trying the packets in it',
          },
          {
            code: 'def cabinet(packets, cabinets):\n    best = None\n    fewest = None\n    for drawers in cabinets:\n        load = [0] * drawers\n        for packet in packets:\n            load[packet % drawers] += 1\n        if best is None or max(load) < fewest:\n            best = drawers\n            fewest = max(load)\n    return best',
            slip: 'takes the first one on a tie, not the smaller one',
          },
        ],
      },
      ask: 'The shop has several cabinets. I hate a crowded drawer.',
      job: 'The number of a cabinet is how many drawers it has. Packet `p` goes in drawer `p % drawers`. Return the number from `cabinets` whose fullest drawer holds the fewest `packets`. On a tie, the smaller one.',
      given: { packets: 'the numbers on my seed packets', cabinets: 'drawers in each cabinet' },
      picture: { as: 'row', of: '*' },
      done: 'Three drawers is plenty, and it fits through my door.',
    },
  ],
}
