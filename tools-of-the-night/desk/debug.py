from lib import F
f=F('66-debug')
f.r("ask: 'There is one cat. Make it miss the cat.'","ask: 'Put one cat where it will not find it.'")
f.r("{ call: 'notebook(1, [[0, \"hiss\"]])', want: [['hiss']] },","{ call: 'notebook(1, [[0, \"hiss\"]])', want: [['hiss']] },\n          { call: 'notebook(6, [[5, \"knock\"], [3, \"drip\"]])', want: [[], [], [], ['drip'], [], ['knock']] },")
f.r("done: 'One room. One knock. So that was the neighbour. Hello.'","done: 'It was only the neighbour. She wants her ladder back.'")
f.r("ask: 'Two rules for a sick wall. Show me where they part.'","ask: 'Two rules for a sick wall. I want to hear them argue.'")
f.r("job: 'The old rule calls a wall sick when its numbers add up to under 10. The new rule, when it has a 0. Write `first_split(walls)`. Return the first wall where they disagree, or `None`.'",
    "job: 'Old rule: a wall is sick when its numbers add up to less than 10. New rule: it is sick when one number is 0. Write `first_split(walls)`. Return the first wall where they disagree, or `None`.'")
f.r("You need one where they part. That is what a good test is.","You need one where they disagree. That is what a good test is.")
f.r("done: 'That one. Thirty years I have walked past it.'","done: 'I have walked past that wall for thirty years.'")
f.r("{ call: 'high([-5000, -4000])', want: [-4000, 1] }","{ call: 'high([-600000, -500000])', want: [-500000, 1] }")
f.r("the highest level, then how many times the water stood there. Below the street, a level is less than 0. Two things are wrong. Mend both.","the highest level, then how many times the water was that high. A level below the street is less than 0. Two things are wrong.")
f.r("given: { levels: 'at least one number, in metres' }","given: { levels: 'at least one number, in centimetres' }")
i=f.t.index("    {\n      who: 'A removal man'")
f.t=f.t[:i]+r"""    {
      who: 'A furniture mover',
      task: {
        mode: 'function',
        starter: 'def labels(tags):\n    found = []\n    for tag in tags:\n        if tag != "":\n            found.append(tags.index(tag))\n    return found',
        checks: [
          { call: 'labels(["KITCHEN", "", "KITCHEN"])', want: [0, 2] },
          { call: 'labels(["BATH", "", "KITCHEN"])', want: [0, 2] },
          { call: 'labels(["ATTIC", "BATH", "ATTIC", "ATTIC", ""])', want: [0, 1, 2, 3] },
          { call: 'labels(["", "BATH", "", "BATH"])', want: [1, 3] },
          { call: 'labels(["", ""])', want: [] },
          { call: 'labels([])', want: [] },
        ],
        answers: [
          'def labels(tags):\n    found = []\n    for i, tag in enumerate(tags):\n        if tag != "":\n            found.append(i)\n    return found',
          'def labels(tags):\n    return [i for i in range(len(tags)) if tags[i] != ""]',
        ],
        wrong: [
          { code: 'def labels(tags):\n    found = []\n    for i, tag in enumerate(tags):\n        found.append(i)\n    return found', slip: 'counts the boxes nobody wrote on' },
          { code: 'def labels(tags):\n    found = []\n    for tag in tags:\n        if tag != "" and tags.index(tag) not in found:\n            found.append(tags.index(tag))\n    return found', slip: 'stops naming a box twice by leaving the second one behind' },
        ],
      },
      ask: 'Two boxes marked KITCHEN. It finds the same one twice.',
      job: '`labels(tags)` should return the position of every box that has a tag, counting from 0, in order. An empty tag is `""`, and that box is left out. Boxes may share a tag. Mend it.',
      given: { tags: 'what is written on each box' },
      done: 'Now I see why they own two kettles.',
    },
    {
      who: 'A windowsill gardener',
      task: {
        mode: 'function',
        starter: 'def weeded(row):\n    for plant in row:\n        if plant == "weed":\n            row.remove("weed")\n    return row',
        checks: [
          { call: 'weeded(["bean", "weed", "weed", "pea"])', want: ['bean', 'pea'] },
          { call: 'weeded(["weed", "bean", "weed", "pea"])', want: ['bean', 'pea'] },
          { call: 'weeded(["weed", "weed", "weed"])', want: [] },
          { call: 'weeded(["pea", "weed", "weed", "weed", "bean", "pea"])', want: ['pea', 'bean', 'pea'] },
          { call: 'weeded(["bean", "bean"])', want: ['bean', 'bean'] },
          { call: 'weeded([])', want: [] },
        ],
        answers: [
          'def weeded(row):\n    good = []\n    for plant in row:\n        if plant != "weed":\n            good.append(plant)\n    return good',
          'def weeded(row):\n    while "weed" in row:\n        row.remove("weed")\n    return row',
          'def weeded(row):\n    for plant in row.copy():\n        if plant == "weed":\n            row.remove("weed")\n    return row',
        ],
        wrong: [
          { code: 'def weeded(row):\n    for plant in row:\n        if plant == "weed":\n            row.remove("weed")\n    if "weed" in row:\n        row.remove("weed")\n    return row', slip: 'goes back for one more weed, and there may be more than one' },
          { code: 'def weeded(row):\n    for i in range(len(row)):\n        if row[i] == "weed":\n            row.pop(i)\n    return row', slip: 'counts the places first, and then there are fewer of them' },
        ],
      },
      ask: 'I pulled out every weed. Two stood together. One still does.',
      job: '`weeded(row)` should return the plants without any `weed`, the others in the same order. When two weeds stand side by side, one stays behind. Find out why, and mend it.',
      given: { row: 'what grows in the window box' },
      done: 'One bean and one pea. It was mostly weeds, then.',
    },
  ],
}
"""
f.w()
