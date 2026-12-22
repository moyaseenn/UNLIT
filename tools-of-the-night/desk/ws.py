from lib import F
f=F('66-queues')
f.r("[\"Mia\"], [\"Ben\"]])', want: ['Ben', 'Mia'] }","[\"Mia\"], [\"Ben\"]])', want: ['Ben'] }")
f.w()
f=F('66-debug')
f.r("add up to less than 10","add up to under 10")
f.r("{ call: 'weeded([\"weed\", \"weed\", \"weed\"])', want: [] }","{ call: 'weeded([\"weed\", \"weed\", \"weed\", \"weed\", \"weed\"])', want: [] }")
f.w()
f=F('66-workshop')
f.r("opener: { kind: 'set', ask: 'Night three. Which crates get in?' }","opener: { kind: 'set', ask: 'Limit 8. Crates 2, 7, 3 and 3. Who rides?' }")
f.r("done: 'It took it. All eight. Here, have some soup.'","done: 'It took all eight. Here, have some soup.'")
f.r("job: 'The lift goes down from `here`. `stops(calls, here)` should return the called floors deeper than `here`, the nearest first, each one once. Two things are wrong.'",
    "job: 'Deeper floors have bigger numbers. `stops(calls, here)` should return the called floors deeper than `here`, the nearest first, each one once. Two things are wrong.'")
f.r("given: { calls: 'every floor button that was pressed', here: 'floor now, deeper means a bigger number' }","given: { calls: 'every floor button that was pressed', here: 'the floor the lift is at' }")
f.r("""        code: 'calls = [9, 4, 9, 6]\\nonce = set(calls)\\nroute = sorted(once)\\nprint(len(calls), len(route))\\nprint(route[0])',
        planks: ['4 3\\n4', '4 3\\n9', '4 4\\n4'],
        right: 0,
        why: 'A set keeps each one once. `sorted` puts the smallest first.',""",
"""        code: 'calls = [9, 4, 9, 6]\\nonce = set(calls)\\nonce.add(4)\\nprint(len(calls), len(once))\\nprint(9 in once)',
        planks: ['4 2\\nFalse', '4 4\\nTrue', '4 3\\nTrue'],
        right: 2,
        why: 'A set keeps one 9, and the 4 was in there already.',""")
f.r("tell: ['Four buttons were pressed, one of them twice.', 'First I drop the double. Then I put them in order.']","tell: ['Four presses. Somebody pressed nine twice.', 'One of each. But a set promises nothing about the order.']")
f.r("print(sorted(seats, reverse=True))\\nprint(sorted(set(seats)))'","print(sorted(seats, reverse=True))\\nprint(len(seats), len(set(seats)))'")
f.r("done: 'Like stairs, then. Except that I get to sit.'","done: 'Like stairs, except that I get to sit.'")
f.r("If only one is deeper, return that one. Every part works. They are used in the wrong order.'","If only one is deeper, return that one. Every part works. The trip does not.'")
f.r("given: { calls: 'floors called, each only once', here: 'floor now, deeper means a bigger number' },\n      opener: {\n        kind: 'toy'","given: { calls: 'floors called, each only once', here: 'the floor the lift is at' },\n      opener: {\n        kind: 'toy'")
f.r("{ call: 'plan([2, 6, 1, 5], 3)', want: [5, 6, 2, 1] }","{ call: 'plan([2, 6, 1, 4], 3)', want: [4, 6, 2, 1] }")
f.r("ask: 'One whole trip. And I pressed four. That one is mine.'","ask: 'One whole trip. I pressed the button for floor four. Finally.'")
f.r("given: { calls: 'floors called, each only once', here: 'floor now, deeper means a bigger number' },\n    done","given: { calls: 'floors called, each only once', here: 'the floor the lift is at' },\n    done")
f.r("{ call: 'pages(8, 12)', want: [12, 11, 10, 9, 8] },","{ call: 'pages(8, 12)', want: [12, 11, 10, 9, 8] },\n          { call: 'pages(1, 1)', want: [1] },\n          { call: 'pages(0, 3)', want: [3, 2, 1, 0] },")
f.r("from `last` down to `first`, with both of them in it. Then the pile comes out the right way round. Two things are wrong.","from `last` down to `first`, including both. Then the pile comes out the right way round. Two things are wrong.")
i=f.t.index("    {\n      who: 'A race timekeeper'")
f.t=f.t[:i]+r"""    {
      who: 'A man with a ladder',
      task: {
        mode: 'function',
        starter: 'def turned(signs):\n    out = []\n    for sign in signs:\n        if sign == "LEFT":\n            sign = "RIGHT"\n        if sign == "RIGHT":\n            sign = "LEFT"\n        out.append(sign)\n    return out',
        checks: [
          { call: 'turned(["LEFT", "RIGHT", "LEFT"])', want: ['RIGHT', 'LEFT', 'RIGHT'] },
          { call: 'turned(["RIGHT", "STAIRS", "RIGHT"])', want: ['LEFT', 'STAIRS', 'LEFT'] },
          { call: 'turned(["LEFT", "EXIT", "RIGHT", "STAIRS"])', want: ['RIGHT', 'EXIT', 'LEFT', 'STAIRS'] },
          { call: 'turned(["LEFT"])', want: ['RIGHT'] },
          { call: 'turned([])', want: [] },
        ],
        answers: [
          'def turned(signs):\n    out = []\n    for sign in signs:\n        if sign == "LEFT":\n            sign = "RIGHT"\n        elif sign == "RIGHT":\n            sign = "LEFT"\n        out.append(sign)\n    return out',
          'def turned(signs):\n    other = {"LEFT": "RIGHT", "RIGHT": "LEFT"}\n    return [other.get(sign, sign) for sign in signs]',
        ],
        wrong: [
          { code: 'def turned(signs):\n    out = []\n    for sign in signs:\n        if sign == "RIGHT":\n            sign = "LEFT"\n        if sign == "LEFT":\n            sign = "RIGHT"\n        out.append(sign)\n    return out', slip: 'swaps the two questions, so now every arrow points right' },
          { code: 'def turned(signs):\n    out = []\n    for sign in signs:\n        if sign == "LEFT":\n            sign = "RIGHT"\n        else:\n            sign = "LEFT"\n        out.append(sign)\n    return out', slip: 'makes a left arrow out of the stairs' },
        ],
      },
      ask: 'I turned every arrow round. Now they all point left.',
      job: '`turned(signs)` should return the signs with `RIGHT` for every `LEFT`, and `LEFT` for every `RIGHT`. Any other sign stays as it is. Mend it.',
      given: { signs: 'the words on the signs, in order' },
      done: 'Left. No, right. No. Now you have me doing it.',
    },
    {
      who: 'A father with a mop',
      task: {
        mode: 'function',
        starter: 'def bath(size, turns):\n    water = 0\n    for turn in turns:\n        water += turn\n    return in_tub(water, size)\n\ndef in_tub(water, size):\n    if water > size:\n        return size\n    return water',
        checks: [
          { call: 'bath(10, [8, 5, -4])', want: 6 },
          { call: 'bath(10, [3, -5, 4])', want: 4 },
          { call: 'bath(10, [4, 3])', want: 7 },
          { call: 'bath(5, [9, -7, 2, 9, -1])', want: 4 },
          { call: 'bath(6, [6, 6, -6])', want: 0 },
          { call: 'bath(8, [])', want: 0 },
        ],
        answers: [
          'def bath(size, turns):\n    water = 0\n    for turn in turns:\n        water = in_tub(water + turn, size)\n    return water\n\ndef in_tub(water, size):\n    if water > size:\n        return size\n    if water < 0:\n        return 0\n    return water',
          'def bath(size, turns):\n    water = 0\n    for turn in turns:\n        water += turn\n        water = max(0, min(size, water))\n    return water',
        ],
        wrong: [
          { code: 'def bath(size, turns):\n    water = 0\n    for turn in turns:\n        water = in_tub(water + turn, size)\n    return water\n\ndef in_tub(water, size):\n    if water > size:\n        return size\n    return water', slip: 'mops up in time, but lets a tub hold less than nothing' },
          { code: 'def bath(size, turns):\n    water = 0\n    for turn in turns:\n        water += turn\n    return in_tub(water, size)\n\ndef in_tub(water, size):\n    if water > size:\n        return size\n    if water < 0:\n        return 0\n    return water', slip: 'only looks at the tub once, when everything has long run over' },
        ],
      },
      ask: 'It ran over. The machine thinks that water is still in there.',
      job: '`bath(size, turns)` should return the water left at the end. A number below 0 lets water out. What runs over is gone at once, and an empty tub cannot get emptier. Two things are wrong.',
      given: { size: 'what the tub can hold', turns: 'water in or out, one after another' },
      done: 'Six in the tub. The other three are in my shoes.',
    },
  ],
}
"""
f.w()
