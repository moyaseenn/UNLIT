import type { Place } from '../../town'

const hammer = (loop: string, hit = 'int[] wheels, int at', crack = 'wheels[at]'): string => `class Hammer {
  String tap(${hit}) {
    return ${crack} > 3 ? "clack" : "ding";
  }
}
Hammer hammer = new Hammer();
${loop}`

const rope = (cut: string, picture = '"~".repeat(left)'): string => `class Rope {
  private int left = 10;
  void cut(int meters) {
    ${cut}
  }
  String picture() {
    return ${picture};
  }
}
Rope rope = new Rope();
for (int piece : pieces) rope.cut(piece);
System.out.println(rope.picture());`

const wheels = (before: string, inside: string, after = ''): string => `${before}for (String wheel : wheels) {
${inside}  for (char part : wheel.toCharArray())
    if (part == '/') cracks++;
  System.out.println(cracks > 1 ? "out" : "runs");
${after}}`

const chain = (weakest: string): string => `class Chain {
  private final int[] links;
  Chain(int[] links) { this.links = links; }
  int weakest() {
${weakest}
    return weak;
  }
}
Chain chain = new Chain(links);
System.out.println("#".repeat(chain.weakest()));`

export const place: Place = {
  id: '67-trace',
  shape: 'mend',
  name: 'The Crack Finder',
  kind: 'wheel testing shed',
  features: ['a row of train wheels hung up like bells, each with its own note', 'chalk circles all over the walls, the door and the cat flap', 'a long hammer on a hook, thin as a walking stick'],
  alive: 'the hammer goes along the row, every wheel rings, and the last one glows',
  gift: 'line',
  owner: { name: 'Hyacinth', look: { build: 'round', head: 'headscarf', extra: 'bag' }, habit: 'draws a chalk circle around everything suspicious' },
  idea: 'Walk back from the break to its beginning',
  arrive: 'Stand still. There. You are circled. It is nothing personal.',
  lit: 'It rings. The whole tower. I am out of chalk.',
  another: {
    code: chain('    int[] row = links.clone();\n    Arrays.sort(row);\n    int weak = row[0];'),
    line: 7,
    says: 'I sorted a copy and took the first. Nothing to count, so nothing to miscount.',
  },
  floors: [
    {
      uses: { '67.trace.read': 1, '67.array.edge': 0.5 },
      task: {
        mode: 'body',
        starter: hammer('for (int i = 0; i <= wheels.length; i++)\n  System.out.println(hammer.tap(wheels, i));'),
        checks: [
          { setup: 'int[] wheels = {0, 5, 1};', want: 'ding\nclack\nding' },
          { setup: 'int[] wheels = {4};', want: 'clack' },
          { setup: 'int[] wheels = {3, 0};', want: 'ding\nding' },
          { setup: 'int[] wheels = {2, 9, 7, 1};', want: 'ding\nclack\nclack\nding' },
        ],
        answers: [
          hammer('for (int i = 0; i < wheels.length; i++)\n  System.out.println(hammer.tap(wheels, i));'),
          hammer('for (int wheel : wheels)\n  System.out.println(hammer.tap(wheel));', 'int crack', 'crack'),
        ],
        wrong: [
          { code: hammer('for (int i = 0; i <= wheels.length; i++)\n  System.out.println(hammer.tap(wheels, i));', 'int[] wheels, int at', 'at < wheels.length && wheels[at]'), slip: 'mends it where it hurts, and now there is one ding too many' },
          { code: hammer('for (int i = 0; i < wheels.length - 1; i++)\n  System.out.println(hammer.tap(wheels, i));'), slip: 'stops one early, and the last wheel never gets a tap' },
          { code: hammer('for (int i = 1; i < wheels.length; i++)\n  System.out.println(hammer.tap(wheels, i));'), slip: 'starts at one, and the first wheel hangs at zero' },
        ],
      },
      ask: 'A healthy wheel sings. This row screams at the end.',
      job: 'Each of the `wheels` gets one tap. A crack deeper than `3` makes `clack`, anything else `ding`. It falls over in `tap`, but `tap` is fine. Read who called it, and mend it there.',
      given: { wheels: 'how deep the crack in each is' },
      opener: {
        kind: 'point',
        code: 'class Cellar {\n  int share(int jars) { return 12 / jars; }\n}\nint jars = 4;\njars -= 4;\nSystem.out.println(new Cellar().share(jars));',
        line: 5,
        want: '3',
        ask: 'It breaks on line two. Where did it begin?',
        why: 'Line two did what it was told. The zero was made on line five.',
      },
      tell: ['It breaks, and I tell you three things. What, where, and who sent me.', '`/ by zero`, on line two. And line two was sent by line six.'],
      scrap: {
        code: 'class Shelf {\n  String at(String[] jars, int i) { return jars[i]; }\n}\nString[] jars = {"plum", "pear"};\nShelf shelf = new Shelf();\nfor (int i = jars.length - 1; i >= 0; i--)\n  System.out.println(shelf.at(jars, i));',
        notes: [
          'I stared at the line that broke for an hour. It was fine. It only got a silly number.',
          'With two wheels there are places `0` and `1`. Who asks for place `2`? Not `tap` itself.',
          'for (int i = ___; i ___ wheels.length; i++)\n  System.out.println(hammer.tap(wheels, i));',
        ],
      },
      deep: 'When something breaks inside, you get a small pile. On top is the line where it happened, below it the line that called, and so on down to the start. Saltwick writes the same pile the other way round. Read it from the top and stop at the first line that got something it could not work with.',
      done: 'Ding, clack, ding. Circle around the middle one.',
    },
    {
      uses: { '67.trace.back': 1, '67.method.call': 0.4 },
      task: {
        mode: 'body',
        starter: rope('left -= meters;'),
        checks: [
          { setup: 'int[] pieces = {4, 9, 3};', want: '~~~' },
          { setup: 'int[] pieces = {2, 3};', want: '~~~~~' },
          { setup: 'int[] pieces = {11};', want: '~~~~~~~~~~' },
          { setup: 'int[] pieces = {6, 5, 1};', want: '~~~' },
          { setup: 'int[] pieces = {7, 3, 2};', want: '' },
        ],
        answers: [rope('if (meters <= left) left -= meters;'), rope('if (meters > left) return;\n    left = left - meters;')],
        wrong: [
          { code: rope('left -= meters;', '"~".repeat(Math.max(0, left))'), slip: 'mends the picture, and the rope is still less than nothing' },
          { code: rope('if (left > 0) left -= meters;'), slip: 'asks whether there is any rope, not whether there is enough' },
          { code: rope('left = Math.max(0, left - meters);'), slip: 'cuts a piece that is too short and calls it done' },
        ],
      },
      ask: 'Minus three meters of rope. Show me. I would frame it.',
      job: 'The `pieces` get cut off a rope of ten meters. A piece longer than what is left does not get cut at all. It breaks in `picture`. Find out where the minus is born.',
      given: { pieces: 'meters somebody wants, one by one' },
      opener: {
        kind: 'carry',
        code: 'class Ladder {\n  private int step = 3;\n  void down(int steps) { step -= steps; }\n  String seen() { return "H".repeat(step); }\n}\nLadder ladder = new Ladder();\nladder.down(1);\nSystem.out.println(ladder.seen());',
        stops: [
          { line: 7, pick: 'road' },
          { line: 4, pick: 'value' },
        ],
      },
      tell: ['Every line does its bit and hands it on. Also when it is nonsense.', 'Had somebody gone down four, line four would have cried. Not line seven.'],
      scrap: {
        code: 'class Purse {\n  private int coins = 5;\n  boolean pay(int price) {\n    if (price > coins) return false;\n    coins -= price;\n    return true;\n  }\n}\nPurse purse = new Purse();\nSystem.out.println(purse.pay(3));\nSystem.out.println(purse.pay(3));',
        notes: [
          'The crack was three wagons further up. The wheel that broke had only carried it along.',
          'Ask at every step back: was the number still fine here? The first no is where you mend.',
          'void cut(int meters) {\n  if (___ ___ left) ___;\n  left -= meters;\n}',
        ],
      },
      deep: 'The line that breaks is often the first one that notices. The wrong number is older. So you walk back and look at every place that changes it. If you only patch the last line, it keeps quiet from then on, and the wrong number goes on to somebody else. There are few places to look at when a field is `private`.',
      done: 'Three meters. Real ones. I measured with my arms.',
    },
    {
      uses: { '67.trace.step': 1, '67.loop.nest': 0.5, '67.if.scope': 0.4 },
      trap: '67.text.char',
      task: {
        mode: 'body',
        starter: wheels('int cracks = 0;\n', ''),
        checks: [
          { setup: 'String[] wheels = {"--/-/--", "-------"};', want: 'out\nruns' },
          { setup: 'String[] wheels = {"---/---", "/------"};', want: 'runs\nruns' },
          { setup: 'String[] wheels = {"-----/-", "//----/", "---/---"};', want: 'runs\nout\nruns' },
          { setup: 'String[] wheels = {"-------"};', want: 'runs' },
          { setup: 'String[] wheels = {"/--/--/", "--//---", "------/"};', want: 'out\nout\nruns' },
        ],
        answers: [wheels('', '  int cracks = 0;\n'), wheels('int cracks = 0;\n', '', '  cracks = 0;\n')],
        wrong: [
          { code: wheels('int cracks = 0;\n', '', '  if (cracks > 1) cracks = 0;\n'), slip: 'wipes the slate only after a bad wheel, and small cracks add up' },
          { code: "int cracks = 0;\nfor (String wheel : wheels) {\n  for (char part : wheel.toCharArray()) {\n    cracks = 0;\n    if (part == '/') cracks++;\n  }\n  System.out.println(cracks > 1 ? \"out\" : \"runs\");\n}", slip: 'wipes the slate at every step, so it never gets past one' },
          { code: 'int cracks = 0;\nfor (String wheel : wheels) {\n  for (char part : wheel.toCharArray())\n    if (part == "/") cracks++;\n  System.out.println(cracks > 1 ? "out" : "runs");\n}', slip: 'compares one letter with a word, and those are two kinds of thing' },
        ],
      },
      ask: 'This one is whole. I would swear. It says out.',
      job: 'A `/` is a crack. A wheel with more than one is `out`, any other `runs`. The first of the `wheels` is judged right, the later ones not always. Step through it and mend it.',
      given: { wheels: 'the rims, rolled out flat' },
      opener: { kind: 'set', ask: 'Three wheels. You be the hammer. What should come?' },
      tell: ['Before I walk, say what should come. Then you see where I leave.', 'After wheel one I still had its crack in my pocket. Look.'],
      scrap: {
        code: 'String[] rows = {"xx", "x"};\nfor (String row : rows) {\n  int hats = 0;\n  for (char c : row.toCharArray())\n    if (c == \'x\') hats++;\n  System.out.println(hats);\n}',
        notes: [
          'The first one was right, and from then on it got worse. That is a smell I know.',
          'Something from the last round is still lying around. Where a thing is made decides how often it starts fresh.',
          'for (String wheel : wheels) {\n  ___ cracks = ___;\n  for (char part : wheel.toCharArray())\n    if (part == \'/\') cracks++;\n  ___\n}',
        ],
      },
      deep: 'When nothing breaks and it is still wrong, take the smallest night that goes wrong and walk it yourself, one line at a time, with a pencil. Before every step you say what should be in each name. The first time you and the machine disagree, you have found the line. It is never the line you thought.',
      done: 'It runs. I take my circle back. A first.',
    },
  ],
  beacon: {
    uses: { '67.trace.back': 1, '67.trace.step': 0.7, '67.array.walk': 0.5 },
    task: {
      mode: 'body',
      starter: chain('    int weak = 0;\n    for (int i = 1; i <= links.length; i++)\n      if (links[i] < weak) weak = links[i];'),
      checks: [
        { setup: 'int[] links = {9, 4, 7};', want: '####' },
        { setup: 'int[] links = {6};', want: '######' },
        { setup: 'int[] links = {3, 8, 5, 12};', want: '###' },
        { setup: 'int[] links = {30, 25};', want: '#########################' },
        { setup: 'int[] links = {8, 8, 2};', want: '##' },
      ],
      answers: [
        chain('    int weak = links[0];\n    for (int i = 1; i < links.length; i++)\n      if (links[i] < weak) weak = links[i];'),
        chain('    int weak = links[0];\n    for (int link : links)\n      weak = Math.min(weak, link);'),
      ],
      wrong: [
        { code: chain('    int weak = 0;\n    for (int i = 1; i < links.length; i++)\n      if (links[i] < weak) weak = links[i];'), slip: 'mends the loud one, and nothing is ever weaker than zero' },
        { code: chain('    int weak = 10;\n    for (int i = 0; i < links.length; i++)\n      if (links[i] < weak) weak = links[i];'), slip: 'starts with a ten it made up, and some chains are stronger' },
        { code: chain('    int weak = links[0];\n    for (int i = 1; i < links.length - 1; i++)\n      if (links[i] < weak) weak = links[i];'), slip: 'never looks at the last link, and the lamp hangs on that one' },
      ],
    },
    ask: 'The lamp hangs on that chain. Two cracks. One is loud.',
    job: 'A chain carries as much as its weakest link. Show the smallest of the `links` as a bar of `#`. Two things are wrong in `weakest`. The second one hides behind the first.',
    given: { links: 'what each link can carry' },
    done: 'Four. It holds. I would sleep under it. Beside it.',
  },
  returns: [
    {
      who: 'A long distance walker',
      uses: { '67.trace.back': 1, '67.number.divide': 0.8 },
      task: {
        mode: 'body',
        starter: 'int percent = done / all * 100;\nSystem.out.println(percent + " of 100");',
        checks: [
          { setup: 'int done = 3;\nint all = 4;', want: '75 of 100' },
          { setup: 'int done = 10;\nint all = 10;', want: '100 of 100' },
          { setup: 'int done = 1;\nint all = 3;', want: '33 of 100' },
          { setup: 'int done = 0;\nint all = 8;', want: '0 of 100' },
          { setup: 'int done = 7;\nint all = 9;', want: '77 of 100' },
        ],
        answers: ['int percent = done * 100 / all;\nSystem.out.println(percent + " of 100");', 'int percent = (int) ((double) done / all * 100);\nSystem.out.println(percent + " of 100");'],
        wrong: [
          { code: 'int percent = 100 * (done / all);\nSystem.out.println(percent + " of 100");', slip: 'still shares first, and three out of four is zero whole ones' },
          { code: 'double percent = 100.0 * done / all;\nSystem.out.println(percent + " of 100");', slip: 'gets it right and says it with far too many dots' },
          { code: 'int percent = done / (all * 100);\nSystem.out.println(percent + " of 100");', slip: 'makes the wrong number bigger' },
        ],
      },
      ask: 'It says zero. All week. I have blisters. Not zero.',
      job: 'Out of `all` miles, so many are `done`. Show how much that is out of a hundred, for example `75 of 100`, rounded down. Right now it says zero until the very last mile.',
      given: { done: 'miles walked', all: 'miles there are' },
      done: 'Seventy-five. My feet told me seventy-five.',
    },
    {
      who: 'A forgetful baker',
      uses: { '67.trace.read': 1, '67.if.short': 0.6, '67.text.char': 0.4 },
      task: {
        mode: 'body',
        starter: "for (String bread : shelf)\n  if (bread.charAt(0) == 'w' && bread.length() > 0)\n    System.out.println(bread);",
        checks: [
          { setup: 'String[] shelf = {"wheat", "", "oat"};', want: 'wheat' },
          { setup: 'String[] shelf = {"", "walnut", "rye"};', want: 'walnut' },
          { setup: 'String[] shelf = {"white", "", "", "wild rye"};', want: 'white\nwild rye' },
          { setup: 'String[] shelf = {"barley", "spelt"};', want: '' },
        ],
        answers: ["for (String bread : shelf)\n  if (bread.length() > 0 && bread.charAt(0) == 'w')\n    System.out.println(bread);", 'for (String bread : shelf)\n  if (bread.startsWith("w"))\n    System.out.println(bread);'],
        wrong: [
          { code: "for (String bread : shelf)\n  if (bread.length() > 0 || bread.charAt(0) == 'w')\n    System.out.println(bread);", slip: 'lets one of the two be enough, and then almost everything is' },
          { code: "for (String bread : shelf) {\n  if (bread.length() == 0) break;\n  if (bread.charAt(0) == 'w') System.out.println(bread);\n}", slip: 'goes home at the first empty label' },
          { code: "for (String bread : shelf)\n  if (bread != null && bread.charAt(0) == 'w')\n    System.out.println(bread);", slip: 'takes an empty label for no label at all' },
        ],
      },
      ask: 'It reads the first letter of a label that has none.',
      job: 'Show every bread on the `shelf` that begins with a `w`. Some labels are empty, and there it breaks. Both questions are in there already. Look at which one is asked first.',
      given: { shelf: 'the labels, some are empty' },
      done: 'Wheat. And a place where I will bake something.',
    },
    {
      who: 'A tidy housekeeper',
      uses: { '67.trace.step': 1, '67.if.write': 0.6 },
      task: {
        mode: 'body',
        starter: 'int open = 6;\nint wet = 0;\nfor (String day : days)\n  if (day.equals("rain"))\n    open--;\n    wet++;\nSystem.out.println("open " + open + ", wet " + wet);',
        checks: [
          { setup: 'String[] days = {"rain", "sun", "rain"};', want: 'open 4, wet 2' },
          { setup: 'String[] days = {"sun", "wind"};', want: 'open 6, wet 0' },
          { setup: 'String[] days = {"rain", "rain", "rain", "sun"};', want: 'open 3, wet 3' },
          { setup: 'String[] days = {"sun", "rain"};', want: 'open 5, wet 1' },
        ],
        answers: [
          'int open = 6;\nint wet = 0;\nfor (String day : days)\n  if (day.equals("rain")) {\n    open--;\n    wet++;\n  }\nSystem.out.println("open " + open + ", wet " + wet);',
          'int wet = 0;\nfor (String day : days)\n  if (day.equals("rain")) wet++;\nint open = 6 - wet;\nSystem.out.println("open " + open + ", wet " + wet);',
        ],
        wrong: [
          { code: 'int open = 6;\nint wet = 0;\nfor (String day : days) {\n  if (day.equals("rain"))\n    open--;\n    wet++;\n}\nSystem.out.println("open " + open + ", wet " + wet);', slip: 'puts the braces around the wrong thing, and now the sun wets towels too' },
          { code: 'int open = 6;\nint wet = 0;\nfor (String day : days)\n  if (day.equals("rain"))\n      open--;\n      wet++;\nSystem.out.println("open " + open + ", wet " + wet);', slip: 'moves the lines further in, and here nobody looks at that' },
          { code: 'int open = 6;\nint wet = 0;\nfor (String day : days)\n  if (day.equals("rain")) {\n    open--;\n    wet = 1;\n  }\nSystem.out.println("open " + open + ", wet " + wet);', slip: 'counts to one and stops there' },
        ],
      },
      ask: 'The lines stand so neatly. Still there is always one towel.',
      job: 'There are six open windows. On each of the `days` with `rain` one gets shut, and one towel gets wet. Show both. In Saltwick it would have worked like this. Here only the braces count.',
      given: { days: 'what each day was like' },
      done: 'Two wet towels. Hung up by size. And by color.',
    },
  ],
}
