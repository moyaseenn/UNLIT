from lib import F
f=F('66-stacks')
fl="    {\n      task: {\n        mode: 'function',\n"
# ---- floor 0: a real walk back
f.cut(fl+"        starter: 'def back(rooms, n)", fl+"        starter: 'def tied(log)", r"""    {
      task: {
        mode: 'function',
        starter: 'def back(rooms, place):\n    found = []\n    pass',
        checks: [
          { call: 'back(["door", "stairs", "kitchen", "loft"], "kitchen")', want: ['loft', 'kitchen'] },
          { call: 'back(["door", "stairs", "yard"], "attic")', want: ['yard', 'stairs', 'door'] },
          { call: 'back(["loft", "yard", "loft"], "loft")', want: ['loft'] },
          { call: 'back(["yard", "kitchen", "stairs", "kitchen", "attic"], "kitchen")', want: ['attic', 'kitchen'] },
          { call: 'back(["door", "yard", "stairs"], "door")', want: ['stairs', 'yard', 'door'] },
          { call: 'back([], "loft")', want: [] },
        ],
        answers: [
          'def back(rooms, place):\n    found = []\n    while rooms:\n        room = rooms.pop()\n        found.append(room)\n        if room == place:\n            break\n    return found',
          'def back(rooms, place):\n    found = []\n    for room in rooms[::-1]:\n        found.append(room)\n        if room == place:\n            return found\n    return found',
        ],
        wrong: [
          { code: 'def back(rooms, place):\n    found = []\n    while rooms:\n        room = rooms.pop(0)\n        found.append(room)\n        if room == place:\n            break\n    return found', slip: 'starts at the door, where the evening began' },
          { code: 'def back(rooms, place):\n    found = []\n    while rooms[-1] != place:\n        found.append(rooms.pop())\n    found.append(place)\n    return found', slip: 'keeps walking back after the rooms have run out' },
          { code: 'def back(rooms, place):\n    found = []\n    while rooms:\n        room = rooms.pop()\n        if room == place:\n            break\n        found.append(room)\n    return found', slip: 'stops outside the last room and never goes in' },
          { code: 'def back(rooms, place):\n    found = []\n    while rooms:\n        found.append(rooms.pop())\n    return found', slip: 'walks past the place, all the way back to the start' },
        ],
      },
      ask: 'My scissors are in the kitchen. How did I get here?',
      job: 'Write `back(rooms, place)`. Go back through `rooms`, the newest first. Return the rooms on the way, and stop once `place` is on the list. If `place` never comes, return all of them.',
      given: { rooms: 'where Tam went, first to last', place: 'the room to get back to' },
      opener: {
        kind: 'carry',
        code: 'pile = ["book", "plate"]\npile.append("cup")\nwhile pile:\n    print(pile.pop())\nprint("bare table")',
        stops: [
          { line: 4, pick: 'value', wrong: ['book', 'plate'] },
          { line: 3, visit: 4, pick: 'out' },
        ],
      },
      tell: ['I put things down one by one. Then I pick them up.', '`pop` takes the newest. An empty list counts as no, so I leave.'],
      scrap: {
        code: 'bread = ["end", "slice", "slice"]\nwhile bread:\n    piece = bread.pop()\n    print(piece, "eaten,", len(bread), "left")',
        notes: [
          'I looked for my glasses from the front door on. They were in the last place I had been.',
          '`pop()` takes it off the pile for good. Tie a name to it, or you cannot look at it twice.',
          'while ___:\n    room = ___\n    found.append(___)\n    if ___ == ___:\n        break\nreturn ___',
        ],
      },
      deep: 'A pile has one open end. `append` puts a thing on it. `pop()` takes the newest one off and hands it over. So things come back in the opposite order. People call that a stack. If nothing is left, `pop()` stops the whole program, so look first. `while rooms:` means as long as there is something in there.',
      done: 'The kitchen. In the bread, in fact. Do not ask.',
    },
""")
# ---- floor 1
f.r("""planks: ["['gold', 'tan']", "['red', 'tan']", "['red', 'blue', 'tan']"]""","""planks: ["['gold', 'tan']", "['red', 'tan']", "['red', 'gold', 'tan']"]""")
f.r("job: 'Write `tied(log)`. Read `log` from the start. A knot\\'s name means it was tied. `UNDO` means the newest knot came off, if there was one. Return the knots left on the rope, oldest first.'",
    "job: 'Write `tied(log)`. In `log`, a knot\\'s name means it was tied. `UNDO` means the newest knot came off, if there was one. Return the knots still on the rope, oldest first.'")
f.r("'Keep the rope in a list. The log only says what happens to it. They owe me for both.'","'Keep the rope in a list of its own. The log only says what happens to it.'")
f.r("Every undo button you ever pressed works like this.","Everything that can be undone is kept like this.")
# ---- floor 2
f.r("""code: 'partner = {")": "(", "]": "["}\\nloops = ["[", "(", "["]\\nfor mark in [{{")"|")","]"}}, {{")"|")","]"}}, {{")"|")","]"}}]:\\n    print(loops.pop() == partner[mark])',""",
    """code: 'partner = {")": "(", "]": "["}\\nloops = ["[", "(", "["]\\nfor mark in [{{"("|"(",")","]"}}, {{")"|"(",")","]"}}, {{")"|"(",")","]"}}]:\\n    if mark in partner:\\n        print(loops.pop() == partner[mark])\\n    else:\\n        print("not a closing mark")',""")
f.r("tell: ['Three loops are open. Turn the marks that close them.', 'Opened last, closed first. It works from the inside out.']",
    "tell: ['Three loops are open. Turn the marks until each one closes.', 'Opened last, closed first. It works from the inside out.']")
f.r("Counting is not enough. `([)]` has two of each and still jams.","Counting is not enough. `([)]` has a partner for every mark and still jams.")
f.r("done: 'It holds. I checked it backwards. How else?'","done: 'I hung from it upside down. She can go.'")
# ---- beacon
f.r("job: 'Write `laid(steps)`. Each step lays rope. A step opposite to the newest rope picks that piece up instead. `N` and `S` are opposites, so are `E` and `W`. Return the rope left, oldest first.'",
    "job: 'Write `laid(steps)`. A step lays a piece of rope. If it is the opposite of the newest piece lying there, that piece is picked up instead. Opposites: `N` and `S`, `E` and `W`. Return what is left, oldest first.'")
f.r("done: 'North, and north again. Hold my bag. I am pulling.'","done: 'North, and north again. Hold my bag, I am pulling.'")
# ---- returns
i=f.t.index("  returns: [\n")
f.t=f.t[:i]+r"""  returns: [
    {
      who: 'A market porter',
      task: {
        mode: 'function',
        starter: 'def crush(weights):\n    pass',
        checks: [
          { call: 'crush([5, 2, 3, 1])', want: [5, 3, 1] },
          { call: 'crush([4, 1, 1, 9, 9])', want: [9, 9] },
          { call: 'crush([2, 2])', want: [2, 2] },
          { call: 'crush([7, 3, 5, 4, 6])', want: [7, 6] },
          { call: 'crush([1, 2, 3])', want: [3] },
          { call: 'crush([])', want: [] },
        ],
        answers: ['def crush(weights):\n    pile = []\n    for new in weights:\n        while pile and pile[-1] < new:\n            pile.pop()\n        pile.append(new)\n    return pile'],
        wrong: [
          { code: 'def crush(weights):\n    pile = []\n    for new in weights:\n        if pile and pile[-1] < new:\n            pile.pop()\n        pile.append(new)\n    return pile', slip: 'breaks one crate and stops, with another weak one right under it' },
          { code: 'def crush(weights):\n    pile = []\n    for new in weights:\n        while pile and pile[-1] <= new:\n            pile.pop()\n        pile.append(new)\n    return pile', slip: 'breaks a crate that is exactly as heavy as the new one' },
          { code: 'def crush(weights):\n    pile = []\n    for new in weights:\n        while pile[-1] < new:\n            pile.pop()\n        pile.append(new)\n    return pile', slip: 'looks for the top crate when no crate is there' },
        ],
      },
      ask: 'Heavy on light. You could hear it three streets away.',
      job: 'Write `crush(weights)`. Crates land on one pile, one by one. As long as the top crate is lighter than the new one, that top crate breaks and is gone. Return the pile, bottom first.',
      given: { weights: 'the crates, first to land comes first' },
      done: 'So the eggs go on last. Somebody write that down.',
    },
    {
      who: 'A patient aunt',
      task: {
        mode: 'function',
        starter: 'def rings(pegs, moves):\n    pass',
        checks: [
          { call: 'rings([[3, 2, 1], [], []], [[0, 2], [0, 1]])', want: [[3], [2], [1]] },
          { call: 'rings([[3], [1], []], [[0, 1], [1, 0], [2, 1]])', want: [[3, 1], [], []] },
          { call: 'rings([[], [2], []], [[0, 1], [1, 2]])', want: [[], [], [2]] },
          { call: 'rings([[2, 1], [], []], [[0, 1], [0, 2], [1, 2]])', want: [[], [], [2, 1]] },
          { call: 'rings([[3], [5, 2], []], [[0, 1]])', want: [[3], [5, 2], []] },
          { call: 'rings([[1], [], []], [])', want: [[1], [], []] },
        ],
        answers: [
          'def rings(pegs, moves):\n    for a, b in moves:\n        if pegs[a] and (not pegs[b] or pegs[a][-1] < pegs[b][-1]):\n            pegs[b].append(pegs[a].pop())\n    return pegs',
          'def rings(pegs, moves):\n    for a, b in moves:\n        if not pegs[a]:\n            continue\n        if pegs[b] and pegs[b][-1] < pegs[a][-1]:\n            continue\n        ring = pegs[a].pop()\n        pegs[b].append(ring)\n    return pegs',
        ],
        wrong: [
          { code: 'def rings(pegs, moves):\n    for a, b in moves:\n        if pegs[a]:\n            pegs[b].append(pegs[a].pop())\n    return pegs', slip: 'puts a big ring on a small one' },
          { code: 'def rings(pegs, moves):\n    for a, b in moves:\n        if not pegs[b] or pegs[a][-1] < pegs[b][-1]:\n            pegs[b].append(pegs[a].pop())\n    return pegs', slip: 'takes a ring from a peg that has none' },
          { code: 'def rings(pegs, moves):\n    for a, b in moves:\n        if pegs[a] and pegs[b] and pegs[a][-1] < pegs[b][-1]:\n            pegs[b].append(pegs[a].pop())\n    return pegs', slip: 'never lets a ring go onto an empty peg' },
        ],
      },
      ask: 'My nephew says he won. I wrote down every move.',
      job: 'Write `rings(pegs, moves)`. Each pair in `moves` takes the top ring of one peg to another. Skip it when the first peg is empty, or when a smaller ring is on top of the second. Return `pegs`.',
      given: { pegs: 'rings on pegs 0 to 2, bottom first', moves: 'pairs, from peg, to peg' },
      done: 'One ring on every peg. That is not winning, Emil.',
    },
    {
      who: 'A retired shopkeeper',
      task: {
        mode: 'function',
        starter: 'def calc(cards):\n    pass',
        checks: [
          { call: 'calc([7, 3, "+", 4, "-"])', want: 6 },
          { call: 'calc([9, 5, 2, "-"])', want: 3 },
          { call: 'calc([8, 2, 3, "+", "-"])', want: 3 },
          { call: 'calc([5])', want: 5 },
          { call: 'calc([4, 4, "-"])', want: 0 },
          { call: 'calc([1, 2, "+", 3, "+", 4, "+"])', want: 10 },
        ],
        answers: [
          'def calc(cards):\n    pile = []\n    for card in cards:\n        if card == "+":\n            top = pile.pop()\n            pile.append(pile.pop() + top)\n        elif card == "-":\n            top = pile.pop()\n            pile.append(pile.pop() - top)\n        else:\n            pile.append(card)\n    return pile[-1]',
        ],
        wrong: [
          { code: 'def calc(cards):\n    pile = []\n    for card in cards:\n        if card == "+":\n            pile.append(pile.pop() + pile.pop())\n        elif card == "-":\n            pile.append(pile.pop() - pile.pop())\n        else:\n            pile.append(card)\n    return pile[-1]', slip: 'takes the lower number away from the top one' },
          { code: 'def calc(cards):\n    pile = []\n    for card in cards:\n        if card == "+":\n            pile.append(pile[-2] + pile[-1])\n        elif card == "-":\n            pile.append(pile[-2] - pile[-1])\n        else:\n            pile.append(card)\n    return pile[-1]', slip: 'looks at the two numbers and leaves them lying there' },
          { code: 'def calc(cards):\n    pile = []\n    for card in cards:\n        if card == "+":\n            top = pile.pop()\n            pile.append(pile.pop() + top)\n        elif card == "-":\n            top = pile.pop()\n            pile.append(pile.pop() - top)\n        else:\n            pile.append(card)\n    return sum(pile)', slip: 'adds up the whole pile at the end, not the top one' },
        ],
      },
      ask: 'My adding machine has no equals key. It never needed one.',
      job: 'Write `calc(cards)`. A number goes on the pile. `"+"` takes the top two off and puts back their sum. `"-"` takes them off and puts back the lower minus the top. Return the top number at the end.',
      given: { cards: 'numbers, `"+"` and `"-"`, in order' },
      done: 'My wife said six as well, and she was faster.',
    },
  ],
}
"""
f.w()
