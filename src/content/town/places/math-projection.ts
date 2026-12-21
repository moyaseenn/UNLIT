import type { Place } from '../../town'

export const place: Place = {
  id: 'math-projection',
  name: 'The Sundial Bridge',
  kind: 'glass bridge that turns on a stone gate',
  features: ['one long glass span that swings round like the hand of a clock', 'a row of empty lamp hooks along the rail', 'hour marks cut into the stone, with nothing to point at them'],
  alive: 'the bridge turns a little and one long shadow walks along it',
  gift: 'line',
  owner: { name: 'Rashid', look: { build: 'tall', head: 'turban', extra: 'cane' }, habit: "walks round other people's shadows, never over them" },
  idea: 'Find the nearest spot on a line',
  pays: { code: 'wind = [4, 3]\nspeed = speed + wind[0]', says: 'You run along the street, so only that part of the wind helps.' },
  arrive: 'Mind my shadow. Oh. I keep forgetting. I have none.',
  lit: 'There he is. My shadow. Step round him, please.',
  floors: [
    {
      task: {
        mode: 'function',
        starter: 'def strides(lamp, stride):\n    pass',
        checks: [
          { call: 'strides([4, 1], [2, 0])', want: 2 },
          { call: 'strides([3, 1], [1, 2])', want: 1 },
          { call: 'strides([4, 1], [0, 2])', want: 0.5 },
          { call: 'strides([-2, 2], [1, 0])', want: -2 },
          { call: 'strides([1, 1], [1, -1])', want: 0 },
          { call: 'strides([6, 8], [3, 4])', want: 2 },
        ],
        answers: [
          'def strides(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    bottom = sum([b * b for b in stride])\n    return top / bottom',
          'def strides(lamp, stride):\n    top = lamp[0] * stride[0] + lamp[1] * stride[1]\n    return top / (stride[0] ** 2 + stride[1] ** 2)',
        ],
        wrong: [
          { code: 'def strides(lamp, stride):\n    return sum([a * b for a, b in zip(lamp, stride)])', slip: 'never divides, so a long stride needs more strides, not fewer' },
          { code: 'def strides(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    return top / sum([b * b for b in stride]) ** 0.5', slip: 'divides by the length, which gives metres and not strides' },
          { code: 'def strides(lamp, stride):\n    return lamp[0] / stride[0]', slip: 'looks only east, and this bridge goes north as well' },
          { code: 'def strides(lamp, stride):\n    far = sum([a * a for a in lamp]) ** 0.5\n    return far / sum([b * b for b in stride]) ** 0.5', slip: 'walks as far as the lamp is, not to the nearest spot' },
        ],
      },
      ask: 'One lamp broke loose. How far out do I walk?',
      job: 'The bridge runs straight through `[0, 0]`, both ways. Write `strides(lamp, stride)`. It returns how many times `stride` you walk from `[0, 0]` to be nearest `lamp`. Parts of a stride count. Backwards is below 0.',
      given: { lamp: '`[east, north]` of the gate', stride: 'one stride, `[east, north]`, never `[0, 0]`' },
      opener: {
        kind: 'carry',
        code: 'duck = [2, 4]\nstep = [1, 1]\ntop = sum([d * s for d, s in zip(duck, step)])\nbottom = sum([s * s for s in step])\nprint(top / bottom)',
        stops: [
          { line: 3, pick: 'value', wrong: ['8', '[2, 4]'] },
          { line: 5, pick: 'value', wrong: ['2.0', '6.0'] },
        ],
      },
      tell: ['A duck, 2 east and 4 north. My step goes 1 east, 1 north.', 'Three steps, to `[3, 3]`. From `[2, 2]` or `[4, 4]` she is further off.'],
      scrap: {
        code: 'boat = [7, 1]\nriver = [2, 1]\ntop = sum([b * r for b, r in zip(boat, river)])\nbottom = sum([r * r for r in river])\nprint(top, bottom, top / bottom)',
        notes: [
          'How much does the lamp lie along the bridge? Pair by pair, then add, as at the Shadow Clock.',
          'Longer strides make that sum bigger too. Divide by the stride matched with itself. I forgot, once, in fog.',
          'top = sum([___ * ___ for a, b in zip(lamp, stride)])\nbottom = sum([___ for b in stride])\nreturn ___ / ___',
        ],
      },
      deep: 'Pair by pair and add tells how much the lamp lies along the stride. But that number grows with the lamp and with the stride, and a long stride should need fewer steps. Dividing by the stride times itself puts that right. Try it on a lamp exactly one stride away. It has to say 1, and it does.',
      done: 'Two strides. I must have walked past it for years.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def spot(lamp, stride):\n    pass',
        checks: [
          { call: 'spot([5, 5], [1, 2])', want: [3, 6] },
          { call: 'spot([5, 5], [4, 2])', want: [6, 3] },
          { call: 'spot([3, 5], [2, 2])', want: [4, 4] },
          { call: 'spot([2, 8], [0, 4])', want: [0, 8] },
          { call: 'spot([-3, 1], [2, 0])', want: [-3, 0] },
          { call: 'spot([2, 1], [1, -2])', want: [0, 0] },
        ],
        answers: [
          'def spot(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    return [k * b for b in stride]',
          'def spot(lamp, stride):\n    top = 0\n    bottom = 0\n    for a, b in zip(lamp, stride):\n        top = top + a * b\n        bottom = bottom + b * b\n    k = top / bottom\n    return [k * stride[0], k * stride[1]]',
        ],
        wrong: [
          { code: 'def spot(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    return [k, k]', slip: 'gives the count twice and never walks it along the bridge' },
          { code: 'def spot(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    return [k * a for a in lamp]', slip: 'stretches the lamp, so the spot is not on the bridge' },
          { code: 'def spot(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = int(top / sum([b * b for b in stride]))\n    return [k * b for b in stride]', slip: 'only stops after whole strides, and the nearest spot is between two' },
        ],
        list: true,
      },
      ask: 'Long Pavel does it in half my strides. So where is it?',
      job: 'The bridge runs through `[0, 0]` along `stride`, both ways. Write `spot(lamp, stride)`. It returns the place on the bridge nearest `lamp`, as `[east, north]`.',
      given: { lamp: '`[east, north]` of the gate', stride: 'one stride along, never `[0, 0]`' },
      opener: {
        kind: 'leap',
        code: 'def dot(a, b):\n    return sum([x * y for x, y in zip(a, b)])\n\nduck = [2, 9]\nfor step in [[1, 2], [2, 4]]:\n    k = dot(duck, step) / dot(step, step)\n    print(k, [k * s for s in step])',
        planks: ['4.0 [4.0, 8.0]\n4.0 [8.0, 16.0]', '4.0 [4.0, 8.0]\n8.0 [16.0, 32.0]', '4.0 [4.0, 8.0]\n2.0 [4.0, 8.0]'],
        right: 2,
        why: 'Twice the step, half as many. The spot stays where it is.',
      },
      tell: ['Small steps first. Then steps twice as long, on the same path.', 'The spot belongs to the path. Long steps or short ones, it stays.'],
      scrap: {
        code: 'k = 1.5\nriver = [2, 4]\nprint([k * r for r in river])',
        notes: [
          'First the count, the same as downstairs. Then walk it, east and north both.',
          'I gave somebody only the count once. He stood there and asked, two of what?',
          'k = ___ / ___\nreturn [k * ___ for b in ___]',
        ],
      },
      deep: 'The count alone means nothing to anybody else, because it depends on whose strides they are. Multiply it back into the stride and you get a place, and a place is the same for everyone. Double the stride and the count halves. The two changes cancel out. Hold a light straight across the bridge and the shadow falls right there.',
      done: 'Between two hooks. Pavel found it first, and never said.',
    },
    {
      task: {
        mode: 'function',
        starter: 'def pole(lamp, stride):\n    pass',
        checks: [
          { call: 'pole([4, 3], [2, 0])', want: 3 },
          { call: 'pole([4, 3], [0, 5])', want: 4 },
          { call: 'pole([5, 10], [3, 4])', want: 2 },
          { call: 'pole([2, 4], [1, 2])', want: 0 },
          { call: 'pole([-3, -4], [1, 0])', want: 4 },
          { call: 'pole([-4, 3], [6, 8])', want: 5 },
        ],
        answers: [
          'def pole(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    gap = [a - k * b for a, b in zip(lamp, stride)]\n    return sum([g * g for g in gap]) ** 0.5',
          'def pole(lamp, stride):\n    k = (lamp[0] * stride[0] + lamp[1] * stride[1]) / (stride[0] ** 2 + stride[1] ** 2)\n    east = lamp[0] - k * stride[0]\n    north = lamp[1] - k * stride[1]\n    return (east ** 2 + north ** 2) ** 0.5',
        ],
        wrong: [
          { code: 'def pole(lamp, stride):\n    return sum([a * a for a in lamp]) ** 0.5', slip: 'measures from the gate, not from the nearest spot' },
          { code: 'def pole(lamp, stride):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    gap = [a - k * b for a, b in zip(lamp, stride)]\n    return sum([g * g for g in gap])', slip: 'forgets the `** 0.5`, so the pole comes out far too long' },
          { code: 'def pole(lamp, stride):\n    gap = [a - b for a, b in zip(lamp, stride)]\n    return sum([g * g for g in gap]) ** 0.5', slip: 'takes one stride and reaches from there' },
        ],
      },
      ask: 'How far is it from there? I brought the washing pole.',
      job: 'The bridge runs through `[0, 0]` along `stride`, both ways. Write `pole(lamp, stride)`. It returns the straight distance from `lamp` to the nearest spot on the bridge. A lamp right on the bridge gives 0.',
      given: { lamp: '`[east, north]` of the gate', stride: 'one stride along, never `[0, 0]`' },
      opener: {
        kind: 'toy',
        code: 'k = {{0|0..7}}\npear = [5, 15]\nstep = [3, 4]\ngap = [p - k * s for p, s in zip(pear, step)]\nprint(round(sum([g * g for g in gap]) ** 0.5, 1))\nprint(sum([g * s for g, s in zip(gap, step)]))',
        goal: '5.0\n0',
        ask: 'Walk until the reach is as short as it goes.',
      },
      tell: ['I stand `k` steps along. On top, my reach. Below, how much it leans.', 'The shortest reach does not lean. One more step and it leans back.'],
      scrap: {
        code: 'cup = [2, 6]\nhand = [5, 2]\ngap = [c - h for c, h in zip(cup, hand)]\nprint(gap)\nprint(sum([g * g for g in gap]) ** 0.5)',
        notes: [
          'Lamp minus spot, that is the gap. Then its length, straight, not round the corner.',
          'You need somebody at the other end of a tape. I did this one alone and it shows.',
          'k = ___\ngap = [___ - k * ___ for a, b in zip(lamp, stride)]\nreturn sum([___ for g in gap]) ** ___',
        ],
      },
      deep: 'Take the spot away from the lamp and you have the gap. Its length is squares, added, then the root. If the gap leaned forward along the bridge, one more step would bring you closer, so you would not be nearest yet. At the nearest spot, gap and stride pair up and add to 0.',
      done: 'The pole is long enough. My arm, we shall see.',
    },
  ],
  beacon: {
    task: {
      mode: 'function',
      starter: 'def pull(lamp, stride, pole):\n    pass',
      checks: [
        { call: 'pull([3, 5], [1, 1], 2)', want: [1, -1] },
        { call: 'pull([3, 5], [1, 1], 1)', want: [] },
        { call: 'pull([7, 3], [0, 2], 7)', want: [-7, 0] },
        { call: 'pull([5, 0], [1, 2], 5)', want: [-4, 2] },
        { call: 'pull([2, 4], [1, 2], 1)', want: [0, 0] },
        { call: 'pull([-7, -1], [3, 4], 4)', want: [] },
      ],
      answers: [
        'def pull(lamp, stride, pole):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    move = [k * b - a for a, b in zip(lamp, stride)]\n    if sum([m * m for m in move]) ** 0.5 > pole:\n        return []\n    return move',
        'def pull(lamp, stride, pole):\n    k = (lamp[0] * stride[0] + lamp[1] * stride[1]) / (stride[0] ** 2 + stride[1] ** 2)\n    east = k * stride[0] - lamp[0]\n    north = k * stride[1] - lamp[1]\n    if (east ** 2 + north ** 2) ** 0.5 <= pole:\n        return [east, north]\n    return []',
      ],
      wrong: [
        { code: 'def pull(lamp, stride, pole):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    gap = [a - k * b for a, b in zip(lamp, stride)]\n    if sum([g * g for g in gap]) ** 0.5 > pole:\n        return []\n    return gap', slip: 'takes the spot from the lamp, and pushes it further away' },
        { code: 'def pull(lamp, stride, pole):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    move = [k * b - a for a, b in zip(lamp, stride)]\n    if sum([m * m for m in move]) > pole:\n        return []\n    return move', slip: 'forgets the `** 0.5`, and gives up on lamps the pole can reach' },
        { code: 'def pull(lamp, stride, pole):\n    top = sum([a * b for a, b in zip(lamp, stride)])\n    k = top / sum([b * b for b in stride])\n    move = [k * b - a for a, b in zip(lamp, stride)]\n    if sum([m * m for m in move]) ** 0.5 >= pole:\n        return []\n    return move', slip: 'gives up when the pole is exactly long enough' },
      ],
      list: true,
    },
    ask: 'There, another one. Which way do I pull, if I reach?',
    job: 'The bridge runs through `[0, 0]` along `stride`, both ways. Write `pull(lamp, stride, pole)`. It returns the shortest move, `[east, north]`, from `lamp` onto the bridge. If that is longer than `pole`, return `[]`.',
    given: { lamp: '`[east, north]` of the gate', stride: 'one stride along, never `[0, 0]`', pole: 'how far the pole reaches' },
    done: 'It came in like a cow at milking time.',
  },
  returns: [
    {
      who: 'A sister with scissors',
      task: {
        mode: 'function',
        starter: 'def stretch(person, pattern):\n    pass',
        checks: [
          { call: 'stretch([4, 2, 4], [2, 1, 2])', want: 2 },
          { call: 'stretch([5, 5, 6], [2, 1, 2])', want: 3 },
          { call: 'stretch([3], [2])', want: 1.5 },
          { call: 'stretch([2, 1], [4, 2])', want: 0.5 },
          { call: 'stretch([3, 4, 5], [1, 1, 2])', want: 17 / 6 },
        ],
        answers: [
          'def stretch(person, pattern):\n    top = sum([a * b for a, b in zip(person, pattern)])\n    return top / sum([b * b for b in pattern])',
        ],
        wrong: [
          { code: 'def stretch(person, pattern):\n    return sum(person) / sum(pattern)', slip: 'compares the two totals, so a wide waist looks like long arms' },
          { code: 'def stretch(person, pattern):\n    sizes = [a / b for a, b in zip(person, pattern)]\n    return sum(sizes) / len(sizes)', slip: 'lets a short cuff count as much as a long sleeve' },
          { code: 'def stretch(person, pattern):\n    return person[0] / pattern[0]', slip: 'measures one place and cuts the whole coat by it' },
        ],
      },
      ask: 'It fitted me. Now my brother wants one. How much bigger?',
      job: 'Make every number in `pattern` `n` times as big. Square each difference from `person` and add them up. Write `stretch(person, pattern)`. It returns the `n` with the smallest total, not rounded.',
      given: { person: 'his arm, his back, and so on', pattern: 'mine, in the same order' },
      done: 'Twice. I will need the other curtain too.',
    },
    {
      who: 'Somebody carrying a cake',
      task: {
        mode: 'function',
        starter: 'def leave(start, end, door):\n    pass',
        checks: [
          { call: 'leave([1, 1], [5, 1], [3, 4])', want: [3, 1] },
          { call: 'leave([1, 2], [2, 3], [5, 2])', want: [3, 4] },
          { call: 'leave([1, 1], [5, 1], [7, 4])', want: [7, 1] },
          { call: 'leave([2, 0], [2, 4], [0, 3])', want: [2, 3] },
          { call: 'leave([4, 0], [4, 2], [4, -6])', want: [4, -6] },
        ],
        answers: [
          'def leave(start, end, door):\n    way = [b - a for a, b in zip(start, end)]\n    goal = [b - a for a, b in zip(start, door)]\n    k = sum([g * w for g, w in zip(goal, way)]) / sum([w * w for w in way])\n    return [s + k * w for s, w in zip(start, way)]',
        ],
        wrong: [
          { code: 'def leave(start, end, door):\n    way = [b - a for a, b in zip(start, end)]\n    k = sum([d * w for d, w in zip(door, way)]) / sum([w * w for w in way])\n    return [k * w for w in way]', slip: 'forgets that this path does not go through `[0, 0]`' },
          { code: 'def leave(start, end, door):\n    way = [b - a for a, b in zip(start, end)]\n    goal = [b - a for a, b in zip(start, door)]\n    k = sum([g * w for g, w in zip(goal, way)]) / sum([w * w for w in way])\n    return [k * w for w in way]', slip: 'counts from `start` and never adds `start` back on' },
          { code: 'def leave(start, end, door):\n    return [door[0], start[1]]', slip: 'only works on a path that runs flat to the east' },
        ],
        list: true,
      },
      ask: 'Dry path, wet grass, one cake. Where do I step off?',
      job: 'A path runs straight through `start` and `end`, and on past both. It may miss `[0, 0]`. Write `leave(start, end, door)`. It returns the place on the path nearest `door`. Every place is `[east, north]`.',
      given: { start: 'one place on the path', end: 'another place on it, never the same', door: 'where the cake is going' },
      done: 'One wet sock. The cake is fine, thanks for asking.',
    },
    {
      who: 'A boy with a trumpet',
      task: {
        mode: 'function',
        starter: 'def nearest(roads, window):\n    pass',
        checks: [
          { call: 'nearest({"Mill": [3, 0], "Pump": [1, 1]}, [6, 2])', want: 'Mill' },
          { call: 'nearest({"Mill": [3, 0], "Pump": [1, 1]}, [6, 4])', want: 'Pump' },
          { call: 'nearest({"Mill": [9, 0], "Pump": [1, 1]}, [3, 4])', want: 'Pump' },
          { call: 'nearest({"Mill": [1, 0], "Pump": [1, 1]}, [-5, -4])', want: 'Pump' },
          { call: 'nearest({"Rope": [0, 3], "Long": [0, 1], "Mill": [1, 0]}, [1, 7])', want: 'Rope' },
        ],
        answers: [
          'def nearest(roads, window):\n    best = None\n    least = None\n    for name, way in roads.items():\n        k = sum([a * b for a, b in zip(window, way)]) / sum([b * b for b in way])\n        far = sum([(a - k * b) ** 2 for a, b in zip(window, way)])\n        if least is None or far < least:\n            best = name\n            least = far\n    return best',
        ],
        wrong: [
          { code: 'def nearest(roads, window):\n    return max(roads, key=lambda name: sum([a * b for a, b in zip(window, roads[name])]))', slip: 'picks the road with the biggest numbers, not the nearest one' },
          { code: 'def nearest(roads, window):\n    return min(roads, key=lambda name: sum([(a - b) ** 2 for a, b in zip(window, roads[name])]))', slip: 'measures to the tip of the arrow, and the road goes on' },
        ],
      },
      ask: "It is Gran's birthday. From which road will she hear me best?",
      job: 'Straight roads run through `[0, 0]`, both ways. `roads[name]` is a direction, and it can be any length. Write `nearest(roads, window)`. It returns the name of the road that passes nearest `window`, the first on a tie.',
      given: { roads: 'look up a name, get `[east, north]`', window: '`[east, north]`, where Gran sleeps' },
      done: 'She threw a slipper. She has a good arm.',
    },
  ],
}
