import type { Place } from '../../town'

export const place: Place = {
  id: '67-arrays',
  name: 'The Bell Rack',
  kind: 'bell tower',
  features: ['bells on a rail across the whole front, big ones left, small ones right', 'a rope from every bell down to the street, each with a coloured grip', 'one empty hook at the end that nobody talks about'],
  alive: 'the bells change places in pairs while they ring, and none of them ever jumps two',
  gift: 'music',
  owner: { name: 'Soren', look: { build: 'old', head: 'cap', extra: 'cane' }, habit: 'says the last one is one less than you think' },
  idea: 'Reach every place in a fixed row',
  arrive: 'Eight bells. The last one is number seven. Think about it.',
  lit: 'They all came home. Listen. One. Two. Three.',
  another: {
    code: 'for (int c = 0; c < changes; c++) {\n  for (int i = c % 2; i < bells.length - 1; i += 2) {\n    bells[i] = bells[i] + bells[i + 1];\n    bells[i + 1] = bells[i] - bells[i + 1];\n    bells[i] = bells[i] - bells[i + 1];\n  }\n}\nfor (int b : bells) {\n  System.out.println(b);\n}',
    line: 3,
    says: 'I swapped without a third hand, by adding and taking away. Clever. Nobody could read it.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'System.out.println(«bells.length»);\nSystem.out.println(bells[«0»]);\nSystem.out.println(bells[«bells.length - 1»]);',
        checks: [
          { setup: 'int[] bells = {5, 9, 4};', want: '3\n5\n4' },
          { setup: 'int[] bells = {2, 8, 6, 1};', want: '4\n2\n1' },
          { setup: 'int[] bells = {7};', want: '1\n7\n7' },
          { setup: 'int[] bells = {0, 3, 3, 3, 9};', want: '5\n0\n9' },
        ],
        answers: ['System.out.println(bells.length);\nSystem.out.println(bells[0]);\nSystem.out.println(bells[bells.length - 1]);', 'int last = bells.length - 1;\nSystem.out.println(last + 1);\nSystem.out.println(bells[0]);\nSystem.out.println(bells[last]);'],
        wrong: [
          { code: 'System.out.println(bells.length);\nSystem.out.println(bells[0]);\nSystem.out.println(bells[bells.length]);', slip: 'reaches for the empty hook behind the last bell' },
          { code: 'System.out.println(bells.length);\nSystem.out.println(bells[0]);\nSystem.out.println(bells[-1]);', slip: 'counts from the back as in Saltwick, and there is no hook minus one' },
          { code: 'System.out.println(bells.length());\nSystem.out.println(bells[0]);\nSystem.out.println(bells[bells.length() - 1]);', slip: 'puts round brackets behind length, which only a word needs' },
        ],
      },
      ask: 'How many, then the first one, then the last one.',
      job: '`bells` is a row of numbers, the weight of every bell. Show how many there are, then the weight of the first, then the weight of the last.',
      given: { bells: 'weight of every bell' },
      opener: {
        kind: 'toy',
        code: 'int[] bells = {4, 7, 2, 9};\nSystem.out.println("o".repeat(bells[{{0|0..3}}]));\nSystem.out.println("o".repeat(bells[{{0|0..3}}]));',
        goal: 'ooooooooo\nooooooo',
        ask: 'The heaviest bell on top. The second heaviest below.',
      },
      tell: ['Each bell hangs on a numbered hook, and the numbers start at zero.', 'Four bells, and the last one hangs on hook three.'],
      scrap: {
        code: 'int[] shoes = {38, 41, 36};\nSystem.out.println(shoes[1]);\nshoes[1] = 42;\nSystem.out.println(shoes[1]);\nSystem.out.println(shoes.length);',
        notes: [
          '`int[]` is a row of whole numbers. It gets its hooks once and never grows.',
          'A row knows its `length`, without brackets behind it. The last place is one less than that.',
          'System.out.println(bells[___.length - ___]);',
        ],
      },
      deep: 'A list in Saltwick grows when you append. A row here has as many hooks as on its first day, and all of them carry the same kind of thing. There is no `[-1]` for the last one. You work it out from the `length`. Reach for a hook that is not there and I stop with an error.',
      done: 'Three, five, four. The last one is number two. See?',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'int ropes = 4;\nint[] pulls = {2, 0, 2, 1};', want: '1\n1\n2\n0' },
          { setup: 'int ropes = 3;\nint[] pulls = {0, 0, 0};', want: '3\n0\n0' },
          { setup: 'int ropes = 2;\nint[] pulls = {};', want: '0\n0' },
          { setup: 'int ropes = 5;\nint[] pulls = {4, 3, 4};', want: '0\n0\n0\n1\n2' },
        ],
        answers: [
          'int[] count = new int[ropes];\nfor (int p : pulls) {\n  count[p]++;\n}\nfor (int c : count) {\n  System.out.println(c);\n}',
          'int[] count = new int[ropes];\nfor (int i = 0; i < pulls.length; i++) {\n  count[pulls[i]] = count[pulls[i]] + 1;\n}\nfor (int i = 0; i < count.length; i++) {\n  System.out.println(count[i]);\n}',
          'for (int r = 0; r < ropes; r++) {\n  int times = 0;\n  for (int p : pulls) {\n    if (p == r) {\n      times++;\n    }\n  }\n  System.out.println(times);\n}',
        ],
        wrong: [
          { code: 'int[] count = new int[ropes];\nfor (int p : pulls) {\n  count[p] = 1;\n}\nfor (int c : count) {\n  System.out.println(c);\n}', slip: 'only remembers that somebody pulled, not how often' },
          { code: 'int[] count = new int[pulls.length];\nfor (int p : pulls) {\n  count[p]++;\n}\nfor (int c : count) {\n  System.out.println(c);\n}', slip: 'hangs up one hook for every pull instead of one for every rope' },
          { code: 'int[] count = new int[ropes];\nfor (int i = 0; i < pulls.length; i++) {\n  count[i]++;\n}\nfor (int c : count) {\n  System.out.println(c);\n}', slip: 'counts at the place in the row, not at the rope that was pulled' },
        ],
      },
      ask: 'Somebody rang at three in the night. Which rope, how often?',
      job: 'There are `ropes` ropes, numbered from `0`. `pulls` holds the number of the rope for every pull. Show for each rope how often it was pulled, one under the other, `0` as well.',
      given: { ropes: 'how many ropes there are', pulls: 'which rope, pull after pull' },
      opener: {
        kind: 'carry',
        code: 'int[] hooks = new int[3];\nhooks[1] = 5;\nhooks[1]++;\nSystem.out.println(hooks[1]);\nSystem.out.println(hooks[2]);',
        stops: [
          { line: 4, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['`new int[3]` makes three hooks. Nobody has hung anything up yet.', 'A row of numbers is never empty. It begins with zeros.'],
      scrap: {
        code: 'int[] hats = new int[2];\nint[] heads = {1, 1, 0, 1};\nfor (int h : heads) {\n  hats[h]++;\n}\nSystem.out.println(hats[1]);',
        notes: [
          'I made one box for every kind and threw nothing into them. The number itself says which box.',
          '`for (int p : pulls)` takes them one after the other, the way `in` did in Saltwick.',
          'int[] count = new int[___];\nfor (int p : ___) {\n  count[___]++;\n}',
        ],
      },
      deep: '`count[p]++` looks odd at first. `p` is a value from one row and a place in the other one. A pull on rope 2 adds one at hook 2, and nothing has to be searched. With `for (int p : pulls)` you get the values. When you need the places, you count with `i`.',
      done: 'Rope two. Twice. That was the wind, I hope.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'int[] bells = {1, 2, 3, 4};', want: '2\n1\n4\n3' },
          { setup: 'int[] bells = {1, 2, 3};', want: '2\n1\n3' },
          { setup: 'int[] bells = {5};', want: '5' },
          { setup: 'int[] bells = {3, 8, 4, 1, 5, 9};', want: '8\n3\n1\n4\n9\n5' },
          { setup: 'int[] bells = {6, 7, 1, 2, 9};', want: '7\n6\n2\n1\n9' },
        ],
        answers: [
          'for (int i = 0; i + 1 < bells.length; i += 2) {\n  int held = bells[i];\n  bells[i] = bells[i + 1];\n  bells[i + 1] = held;\n}\nfor (int b : bells) {\n  System.out.println(b);\n}',
          'for (int i = 0; i < bells.length; i += 2) {\n  if (i + 1 < bells.length) {\n    System.out.println(bells[i + 1]);\n  }\n  System.out.println(bells[i]);\n}',
        ],
        wrong: [
          { code: 'for (int i = 0; i + 1 < bells.length; i++) {\n  int held = bells[i];\n  bells[i] = bells[i + 1];\n  bells[i + 1] = held;\n}\nfor (int b : bells) {\n  System.out.println(b);\n}', slip: 'goes on by one, so the first bell walks through the whole row' },
          { code: 'for (int i = 0; i + 1 < bells.length; i += 2) {\n  bells[i] = bells[i + 1];\n  bells[i + 1] = bells[i];\n}\nfor (int b : bells) {\n  System.out.println(b);\n}', slip: 'hangs one bell over the other before it held it in its hand' },
          { code: 'for (int i = 0; i < bells.length; i += 2) {\n  int held = bells[i];\n  bells[i] = bells[i + 1];\n  bells[i + 1] = held;\n}\nfor (int b : bells) {\n  System.out.println(b);\n}', slip: 'looks for a neighbour the last bell does not have' },
          { code: 'for (int i = 0; i + 1 < bells.length; i += 2) {\n  bells[i], bells[i + 1] = bells[i + 1], bells[i];\n}\nfor (int b : bells) {\n  System.out.println(b);\n}', slip: 'swaps two at once the Saltwick way, which is no sentence here' },
        ],
      },
      ask: 'Change ringing. First with second, third with fourth. Go.',
      job: 'Swap the first bell in `bells` with the second, the third with the fourth, and so on. One left at the end stays. Then show the row, one bell on each line.',
      given: { bells: 'the bells, in ringing order' },
      opener: {
        kind: 'leap',
        code: 'int[] cups = {1, 2};\ncups[0] = cups[1];\ncups[1] = cups[0];\nSystem.out.println(cups[0] + " " + cups[1]);',
        planks: ['2 1', '2 2', '1 1'],
        right: 1,
        why: 'When line 3 came, the 1 was gone already. Nobody held it.',
      },
      tell: ['Two cups want to change places. Watch the 1.', 'Three hands. One holds, one moves, one puts down.'],
      scrap: {
        code: 'String[] seats = {"Ida", "Tom", "Una"};\nString held = seats[0];\nseats[0] = seats[2];\nseats[2] = held;\nSystem.out.println(seats[0] + " " + seats[2]);',
        notes: [
          'In Saltwick two things could swap in one line. Here one of them has to wait somewhere.',
          'Hold the first, move the second, put the first down. And go on in steps of two.',
          'int held = bells[___];\nbells[___] = bells[___ + 1];\nbells[___ + 1] = ___;',
        ],
      },
      deep: 'Real ringers do this with ropes. A bell is so heavy that it can move only one place each time, so whole rows are made of neighbours changing. The test asks for the neighbour, `i + 1 < bells.length`, and not for the bell itself. That way a single bell at the end is left in peace.',
      done: 'Two, one, four, three. The street is dancing.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      checks: [
        { setup: 'int changes = 3;\nint[] bells = {1, 2, 3, 4};', want: '4\n2\n3\n1' },
        { setup: 'int changes = 2;\nint[] bells = {1, 2, 3};', want: '2\n3\n1' },
        { setup: 'int changes = 8;\nint[] bells = {1, 2, 3, 4};', want: '1\n2\n3\n4' },
        { setup: 'int changes = 0;\nint[] bells = {3, 1, 2};', want: '3\n1\n2' },
        { setup: 'int changes = 5;\nint[] bells = {1, 2};', want: '2\n1' },
        { setup: 'int changes = 1;\nint[] bells = {1, 2, 3, 4, 5};', want: '2\n1\n4\n3\n5' },
      ],
      answers: [
        'for (int c = 0; c < changes; c++) {\n  for (int i = c % 2; i + 1 < bells.length; i += 2) {\n    int held = bells[i];\n    bells[i] = bells[i + 1];\n    bells[i + 1] = held;\n  }\n}\nfor (int b : bells) {\n  System.out.println(b);\n}',
        'int from = 0;\nfor (int c = 0; c < changes; c++) {\n  for (int i = from; i < bells.length - 1; i = i + 2) {\n    int held = bells[i];\n    bells[i] = bells[i + 1];\n    bells[i + 1] = held;\n  }\n  from = 1 - from;\n}\nfor (int b : bells) {\n  System.out.println(b);\n}',
      ],
      wrong: [
        { code: 'for (int c = 0; c < changes; c++) {\n  for (int i = 0; i + 1 < bells.length; i += 2) {\n    int held = bells[i];\n    bells[i] = bells[i + 1];\n    bells[i + 1] = held;\n  }\n}\nfor (int b : bells) {\n  System.out.println(b);\n}', slip: 'always starts at the first bell, so they swap there and back' },
        { code: 'for (int c = 0; c < changes; c++) {\n  for (int i = c; i + 1 < bells.length; i += 2) {\n    int held = bells[i];\n    bells[i] = bells[i + 1];\n    bells[i + 1] = held;\n  }\n}\nfor (int b : bells) {\n  System.out.println(b);\n}', slip: 'starts one bell later every time until nobody is left to swap' },
      ],
    },
    ask: 'The whole dance. After enough changes, everybody is home again.',
    job: 'The first change swaps pairs from the first bell on, the second change from the second bell on, the third from the first again, by turns. Show `bells` after `changes` changes, one on each line.',
    given: { changes: 'how often they change', bells: 'the bells, in ringing order' },
    done: 'Four, two, three, one. Five more and they are home.',
  },
  returns: [
    {
      who: 'A tired hiker',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int[] heights = {2, 5, 4, 9};', want: '8' },
          { setup: 'int[] heights = {9, 6, 1};', want: '0' },
          { setup: 'int[] heights = {3};', want: '0' },
          { setup: 'int[] heights = {0, 4, 4, 7, 2, 3};', want: '8' },
        ],
        answers: [
          'int climbed = 0;\nfor (int i = 1; i < heights.length; i++) {\n  if (heights[i] > heights[i - 1]) {\n    climbed += heights[i] - heights[i - 1];\n  }\n}\nSystem.out.println(climbed);',
          'int climbed = 0;\nfor (int i = 0; i + 1 < heights.length; i++) {\n  climbed += Math.max(0, heights[i + 1] - heights[i]);\n}\nSystem.out.println(climbed);',
        ],
        wrong: [
          { code: 'int climbed = 0;\nfor (int i = 0; i < heights.length; i++) {\n  if (heights[i + 1] > heights[i]) {\n    climbed += heights[i + 1] - heights[i];\n  }\n}\nSystem.out.println(climbed);', slip: 'takes one more step at the top, into the air' },
          { code: 'System.out.println(heights[heights.length - 1] - heights[0]);', slip: 'looks at the start and the end and forgets the hills between' },
        ],
      },
      ask: 'Up, down, up. My legs want to know how much up.',
      job: '`heights` is how high the path was, stop after stop. Add up every stretch that goes up from one stop to the next. Stretches that go down count nothing. Show the total.',
      given: { heights: 'metres above the sea' },
      done: 'Eight metres. My legs said eighty.',
    },
    {
      who: 'A beekeeper',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int[] hives = {3, 8, 5};', want: '1' },
          { setup: 'int[] hives = {6, 2, 6};', want: '0' },
          { setup: 'int[] hives = {1, 2, 3, 9};', want: '3' },
          { setup: 'int[] hives = {0};', want: '0' },
          { setup: 'int[] hives = {4, 7, 7, 1};', want: '1' },
        ],
        answers: [
          'int best = 0;\nfor (int i = 1; i < hives.length; i++) {\n  if (hives[i] > hives[best]) {\n    best = i;\n  }\n}\nSystem.out.println(best);',
          'int most = -1;\nint place = 0;\nfor (int i = 0; i < hives.length; i++) {\n  if (hives[i] > most) {\n    most = hives[i];\n    place = i;\n  }\n}\nSystem.out.println(place);',
        ],
        wrong: [
          { code: 'int best = 0;\nfor (int h : hives) {\n  if (h > best) {\n    best = h;\n  }\n}\nSystem.out.println(best);', slip: 'finds the honey and forgets which hive it was in' },
          { code: 'int best = 0;\nfor (int i = 1; i < hives.length; i++) {\n  if (hives[i] >= hives[best]) {\n    best = i;\n  }\n}\nSystem.out.println(best);', slip: 'walks on to the last hive when two have the same' },
        ],
      },
      ask: 'One of them is full. I only want to open that.',
      job: '`hives` holds the kilos of honey in every hive. Show the place of the fullest one, counting from `0`. If several have the same, show the first of them.',
      given: { hives: 'kilos of honey in each' },
      done: 'Number one. So, the second. Sorry, bees.',
    },
    {
      who: 'A carousel driver',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] ride = {"swan", "goat", "duck"};', want: 'goat\nduck\nswan' },
          { setup: 'String[] ride = {"fish"};', want: 'fish' },
          { setup: 'String[] ride = {"cat", "cow", "bee", "elk"};', want: 'cow\nbee\nelk\ncat' },
          { setup: 'String[] ride = {"ox", "ape"};', want: 'ape\nox' },
        ],
        answers: [
          'String first = ride[0];\nfor (int i = 0; i + 1 < ride.length; i++) {\n  ride[i] = ride[i + 1];\n}\nride[ride.length - 1] = first;\nfor (String r : ride) {\n  System.out.println(r);\n}',
          'for (int i = 0; i < ride.length; i++) {\n  System.out.println(ride[(i + 1) % ride.length]);\n}',
        ],
        wrong: [
          { code: 'for (int i = 0; i + 1 < ride.length; i++) {\n  ride[i] = ride[i + 1];\n}\nfor (String r : ride) {\n  System.out.println(r);\n}', slip: 'pushes everybody forward and loses the first animal' },
          { code: 'for (int i = 0; i < ride.length; i++) {\n  System.out.println(ride[i + 1]);\n}', slip: 'goes on past the last animal instead of round to the first' },
        ],
      },
      ask: 'One push. Everybody moves up. Who is where now?',
      job: 'Everybody in `ride` moves one place forward, and the first one goes to the very end. Show the new order, one on each line.',
      given: { ride: 'the animals, front to back' },
      done: 'Goat, duck, swan. The swan is not happy.',
    },
  ],
}
