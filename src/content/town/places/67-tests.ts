import type { Place } from '../../town'

// The thing under test hangs in the setup, a different one every night, some good and some broken. The player only sees its tag.
const rope = (tag: string, holds: string): string => `String tag = "${tag}";\nclass Rope { int load = 0; void hang(int kilos) { load += kilos; } boolean whole() { return ${holds}; } }`
const crane = (tag: string, refuses: string): string => `String tag = "${tag}";\nclass Crane { void lift(int tons) { if (${refuses}) throw new IllegalArgumentException(); } }`
const spring = (tag: string, length: string): string => `String tag = "${tag}";\nclass Spring { int load = 0; void hang(int kilos) { load += kilos; } int length() { return ${length}; } }`
const lamp = (oil: string, want: string, glow: string): string => `int[] oil = {${oil}};\nint[] want = {${want}};\nclass Lamp { int glow(int drops) { return ${glow}; } }`
const dice = (tag: string, roll: string): string => `String tag = "${tag}";\nclass Dice { int n = 0; int roll() { n++; return ${roll}; } }`
const scale = (tag: string, says: string): string => `String tag = "${tag}";\nclass Scale { int weigh(int plums) { return ${says}; } }`
const bell = (tag: string, asleep: string): string => `String tag = "${tag}";\nclass Bell { void ring(int hour) { if (${asleep}) throw new IllegalStateException(); } }`

const pull = (make: string, hang: string, ask: string): string => `Rope rope = ${make};
rope.${hang};
String result = ${ask} ? "passed" : "failed";
System.out.println(tag + " " + result);`

const crash = (tons: string, after = '\n  System.out.println(tag + " failed");'): string => `Crane crane = new Crane();
try {
  crane.lift(${tons});${after}
} catch (IllegalArgumentException no) {
  System.out.println(tag + " passed");
}`

const twice = (between: string, second = 'spring.length() == 15', both = 'one && two'): string => `Spring spring = new Spring();
spring.hang(30);
boolean one = spring.length() == 13;
${between}spring.hang(50);
boolean two = ${second};
System.out.println(tag + (${both} ? " passed" : " failed"));`

export const place: Place = {
  id: '67-tests',
  name: 'The Breaking Yard',
  kind: 'testing yard',
  features: ['a tall frame with a hook, and under it a very big dent', 'a wall of snapped things, each one with a date and a smile', 'a hard hat on the fence post, for the bird'],
  alive: 'the weight on the hook comes down with a thud, and the rope just hums',
  gift: 'bounce',
  owner: { name: 'Otto', look: { build: 'broad', head: 'bald', extra: 'beard' }, habit: 'is delighted when something snaps' },
  idea: 'Break it here before it breaks out there',
  arrive: 'Stand behind the wire, please. Something wonderful is about to snap!',
  lit: 'It holds! What a pity. What a beautiful lamp.',
  another: {
    code: 'String report = "";\nfor (int i = 0; i < oil.length; i++) {\n  int got = new Lamp().glow(oil[i]);\n  if (got != want[i])\n    report += "oil " + oil[i] + ": " + got + "\\n";\n}\nSystem.out.print(report.isEmpty() ? "all passed" : report);',
    line: 7,
    says: 'I collect first and talk at the end. When there is nothing to say, all passed.',
  },
  floors: [
    {
      uses: { '67.test.write': 1, '67.class.driver': 0.4 },
      task: {
        mode: 'body',
        frame: pull('«new Rope()»', '«hang(100)»', '«rope.whole()»'),
        checks: [
          { setup: rope('hemp', 'load <= 100'), want: 'hemp passed' },
          { setup: rope('paper', 'load <= 60'), want: 'paper failed' },
          { setup: rope('old', 'load < 100'), want: 'old failed' },
          { setup: rope('steel', 'load <= 400'), want: 'steel passed' },
          { setup: rope('wet', 'load != 100'), want: 'wet failed' },
        ],
        answers: [pull('new Rope()', 'hang(100)', 'rope.whole()'), pull('new Rope()', 'hang(100)', 'rope.whole() == true')],
        wrong: [
          { code: pull('new Rope()', 'hang(99)', 'rope.whole()'), slip: 'stays a little below, and the old rope gets away with it' },
          { code: pull('new Rope()', 'hang(101)', 'rope.whole()'), slip: 'asks for more than was promised, and calls a good rope bad' },
          { code: pull('new Rope()', 'hang(100)', '!rope.whole()'), slip: 'is happy about the wrong ones. Otto too, but still' },
        ],
      },
      ask: 'It says a hundred kilos. Says! Let us hang a hundred.',
      job: 'A good `Rope` holds exactly `100` kilos. Make a new one, `hang` that on it, and ask whether it is still `whole()`. Then the `tag` gets `passed` or `failed`.',
      given: { tag: 'what is written on the rope' },
      opener: {
        kind: 'carry',
        code: 'class Egg {\n  private boolean whole = true;\n  void drop(int floors) { if (floors > 0) whole = false; }\n  boolean whole() { return whole; }\n}\nEgg egg = new Egg();\negg.drop(1);\nSystem.out.println(egg.whole() ? "passed" : "failed");',
        stops: [
          { line: 7, pick: 'road' },
          { line: 4, pick: 'value' },
        ],
      },
      tell: ['Three steps. Make one, do one thing to it, say what must be true.', 'Otto cheered. The egg failed. That is what the test was for.'],
      scrap: {
        code: 'class Kettle {\n  private int degrees = 20;\n  void heat(int more) { degrees += more; }\n  boolean boils() { return degrees >= 100; }\n}\nKettle kettle = new Kettle();\nkettle.heat(80);\nSystem.out.println(kettle.boils() ? "passed" : "failed");',
        notes: [
          'I tested it once by looking at it for a long time. It looked fine. It always looks fine.',
          'Go right to the edge of what was promised. That is where most of them give up.',
          'Rope rope = new ___();\nrope.___(___);\nString result = rope.___() ? "passed" : "failed";',
        ],
      },
      deep: 'A test is a small program that uses another one and knows what should come out. Make a fresh one, do one thing, compare. You do not see how it is built inside, and you do not need to. Test at the edge, exactly at the number that was promised. In big yards a helper called JUnit runs them all every night.',
      done: 'Paper snapped! Did you hear it? Again. No? Fine.',
    },
    {
      uses: { '67.test.throws': 1, '67.catch.write': 0.5 },
      task: {
        mode: 'body',
        checks: [
          { setup: crane('red', 'tons > 10'), want: 'red passed' },
          { setup: crane('blue', 'tons > 900'), want: 'blue failed' },
          { setup: crane('rusty', 'tons > 11'), want: 'rusty failed' },
          { setup: crane('green', 'tons >= 11'), want: 'green passed' },
        ],
        answers: [
          crash('11'),
          'boolean refused = false;\ntry {\n  new Crane().lift(11);\n} catch (IllegalArgumentException no) {\n  refused = true;\n}\nSystem.out.println(tag + (refused ? " passed" : " failed"));',
        ],
        wrong: [
          { code: crash('11', ''), slip: 'says nothing at all when the crane takes it' },
          { code: crash('10'), slip: 'asks for ten, and ten is what it should lift' },
          { code: crash('50'), slip: 'goes far over, and the rusty one looks fine there' },
        ],
      },
      ask: 'It must refuse eleven! If it lifts eleven, stand back.',
      job: 'A `Crane` lifts `10` tons. With `lift(11)` a good one throws an `IllegalArgumentException`, then the `tag` gets `passed`. If nothing is thrown, it gets `failed`. For once you want it to go wrong.',
      given: { tag: 'the color of the crane' },
      opener: {
        kind: 'toy',
        code: 'class Crane {\n  void lift(int tons) {\n    if (tons {{>=|>=,>,==}} {{9|8..12}}) throw new IllegalArgumentException();\n    System.out.println(tons + " up");\n  }\n}\nfor (int tons = 9; tons < 12; tons++)\n  try { new Crane().lift(tons); }\n  catch (IllegalArgumentException no) { System.out.println(tons + " no"); }',
        goal: '9 up\n10 up\n11 no',
        ask: 'Ten goes up. Eleven does not. Set the crane.',
      },
      tell: ['A thing that should say no needs a test too. For the no.', 'Ten is fine, eleven is not. The edge runs right between them.'],
      scrap: {
        code: 'class Oven {\n  void heat(int degrees) {\n    if (degrees > 300) throw new IllegalStateException();\n  }\n}\ntry {\n  new Oven().heat(301);\n  System.out.println("nobody stopped me");\n} catch (IllegalStateException no) {\n  System.out.println("good, it said no");\n}',
        notes: [
          'My test never said failed. I had forgotten the line for when nothing happens at all.',
          'Right after the thing that should blow up comes the bad news. A good crane never lets you get there.',
          'try {\n  crane.lift(___);\n  System.out.println(tag + " ___");\n} catch (___ no) {\n  System.out.println(tag + " ___");\n}',
        ],
      },
      deep: 'Here everything is upside down. When it throws, all is well, and the line after the call is the bad one. If you forget that line, a crane that lifts everything passes without a word. JUnit has a short form for it, `assertThrows`. It wants to know which kind of trouble should come, and the line that makes it, as a lambda.',
      done: 'It refused! Good. A little sad, but good.',
    },
    {
      uses: { '67.test.wrong': 1, '67.class.new': 0.5 },
      trap: '67.test.write',
      task: {
        mode: 'body',
        starter: twice(''),
        checks: [
          { setup: spring('brass', '10 + load / 10'), want: 'brass passed' },
          { setup: spring('tired', 'Math.min(14, 10 + load / 10)'), want: 'tired failed' },
          { setup: spring('soft', '10 + load / 5'), want: 'soft failed' },
          { setup: spring('new', '(100 + load) / 10'), want: 'new passed' },
          { setup: spring('stiff', '13'), want: 'stiff failed' },
        ],
        answers: [twice('spring = new Spring();\n'), twice('', 'spring.length() == 18')],
        wrong: [
          { code: twice('', 'spring.length() == 15', 'one || two'), slip: 'is content with one of the two, and the tired one slips through' },
          { code: twice('', 'true'), slip: 'throws the second test out because it was annoying' },
          { code: twice('', 'spring.length() > 13'), slip: 'takes any stretch at all, and the tired one stretches a little' },
        ],
      },
      ask: 'It says failed. The spring is lovely. So who is wrong?',
      job: 'A `Spring` is `10` long and one longer for every ten kilos. The one with the `tag` `brass` is fine, yet it gets `failed`. The test itself is broken. Mend it, keep both halves.',
      given: { tag: 'which spring it is' },
      opener: {
        kind: 'argue',
        code: 'int got = 7 + 5;\nif (got == want) System.out.println("passed");\nelse System.out.println("failed");',
        claim: 'If it says failed, something is wrong with the adding.',
        night: 'int want = « »;',
        holds: '!got.equals("failed")',
        proofs: ['13', '0'],
        why: 'Twelve is twelve. It was the test that wanted something silly.',
      },
      tell: ['Seven and five. That part works, I promise.', 'So a test can be wrong as well. It is only a program.'],
      scrap: {
        code: 'class Jar {\n  private int jam = 4;\n  int eat() { return --jam; }\n}\nJar jar = new Jar();\nSystem.out.println(jar.eat() == 3);\nSystem.out.println(jar.eat() == 3);\njar = new Jar();\nSystem.out.println(jar.eat() == 3);',
        notes: [
          'Before I scold the machine I look at my own paper. It has happened. Often, in fact.',
          'What is hanging on it when the second half begins? Nobody took the first weight off.',
          'spring.hang(30);\nboolean one = ___;\nspring = ___;\nspring.hang(50);\nboolean two = ___;',
        ],
      },
      deep: 'When a test fails, one of two things is wrong, the program or the test. So do the sum by hand once. And give every test a fresh thing to work on. If the second one lives on what the first one left behind, they only work in one order, and nobody remembers which. JUnit makes everything new before every test.',
      done: 'The test was broken! I love it. I framed it.',
    },
  ],
  beacon: {
    uses: { '67.test.keep': 1, '67.array.walk': 0.6 },
    task: {
      mode: 'body',
      checks: [
        { setup: lamp('0, 9, 24', '0, 3, 8', 'drops / 3'), want: 'all passed' },
        { setup: lamp('0, 9, 24, 30', '0, 3, 8, 8', 'drops / 3'), want: 'oil 30: 10' },
        { setup: lamp('0, 9, 24, 30', '0, 3, 8, 8', 'Math.min(8, drops / 3)'), want: 'all passed' },
        { setup: lamp('0, 9, 24, 30, 1', '0, 3, 8, 8, 1', 'Math.min(8, drops / 3)'), want: 'oil 1: 0' },
        { setup: lamp('0, 9, 1', '0, 3, 1', 'drops / 3 + 1'), want: 'oil 0: 1\noil 9: 4' },
      ],
      answers: [
        'Lamp lamp = new Lamp();\nint bad = 0;\nfor (int i = 0; i < oil.length; i++) {\n  int got = lamp.glow(oil[i]);\n  if (got != want[i]) {\n    System.out.println("oil " + oil[i] + ": " + got);\n    bad++;\n  }\n}\nif (bad == 0) System.out.println("all passed");',
        'boolean fine = true;\nfor (int i = 0; i < oil.length; i++) {\n  int got = new Lamp().glow(oil[i]);\n  if (got == want[i]) continue;\n  System.out.println("oil " + oil[i] + ": " + got);\n  fine = false;\n}\nif (fine) System.out.println("all passed");',
      ],
      wrong: [
        { code: 'Lamp lamp = new Lamp();\nfor (int i = 0; i < oil.length; i++) {\n  int got = lamp.glow(oil[i]);\n  if (got != want[i])\n    System.out.println("oil " + oil[i] + ": " + got);\n  else System.out.println("all passed");\n}', slip: 'cheers after every single one' },
        { code: 'Lamp lamp = new Lamp();\nboolean fine = true;\nfor (int i = 0; i < 3; i++) {\n  int got = lamp.glow(oil[i]);\n  if (got != want[i]) {\n    System.out.println("oil " + oil[i] + ": " + got);\n    fine = false;\n  }\n}\nif (fine) System.out.println("all passed");', slip: 'looks at the first three, and the new rows are for nothing' },
        { code: 'Lamp lamp = new Lamp();\nboolean fine = true;\nfor (int i = 0; i < oil.length; i++) {\n  int got = lamp.glow(oil[i]);\n  fine = got == want[i];\n  if (!fine) System.out.println("oil " + oil[i] + ": " + got);\n}\nif (fine) System.out.println("all passed");', slip: 'forgets a bad one as soon as the next one is fine' },
      ],
    },
    ask: 'Whatever broke once gets a row. Then it never sneaks back!',
    job: 'For every row, `glow` of a `Lamp` with that much `oil` should be what stands in `want`. Show each one that is not, for example `oil 30: 10`. When there is none, show `all passed`.',
    given: { oil: 'drops for each row', want: 'how it should glow' },
    done: 'All passed. The thirty is staying in. It knows why.',
  },
  returns: [
    {
      who: 'A dice carver',
      uses: { '67.test.write': 1, '67.loop.for': 0.6, '67.if.logic': 0.4 },
      task: {
        mode: 'body',
        checks: [
          { setup: dice('bone', 'n % 6 + 1'), want: 'bone fair' },
          { setup: dice('chalk', 'n % 7'), want: 'chalk crooked' },
          { setup: dice('oak', 'n == 41 ? 7 : n % 6 + 1'), want: 'oak crooked' },
          { setup: dice('tin', '7 - (n % 6 + 1)'), want: 'tin fair' },
        ],
        answers: [
          'Dice dice = new Dice();\nboolean fair = true;\nfor (int i = 0; i < 60; i++) {\n  int eyes = dice.roll();\n  if (eyes < 1 || eyes > 6) fair = false;\n}\nSystem.out.println(tag + (fair ? " fair" : " crooked"));',
          'Dice dice = new Dice();\nString word = " fair";\nfor (int i = 1; i <= 60; i++) {\n  int eyes = dice.roll();\n  if (!(eyes >= 1 && eyes <= 6)) word = " crooked";\n}\nSystem.out.println(tag + word);',
        ],
        wrong: [
          { code: 'Dice dice = new Dice();\nboolean fair = true;\nfor (int i = 0; i < 6; i++) {\n  int eyes = dice.roll();\n  if (eyes < 1 || eyes > 6) fair = false;\n}\nSystem.out.println(tag + (fair ? " fair" : " crooked"));', slip: 'stops after six rolls, and the oak one waits a lot longer' },
          { code: 'Dice dice = new Dice();\nboolean fair = true;\nfor (int i = 0; i < 60; i++) {\n  if (dice.roll() < 1 || dice.roll() > 6) fair = false;\n}\nSystem.out.println(tag + (fair ? " fair" : " crooked"));', slip: 'rolls twice and looks at each one with half an eye' },
          { code: 'Dice dice = new Dice();\nboolean fair = true;\nfor (int i = 0; i < 60; i++) {\n  int eyes = dice.roll();\n  fair = eyes >= 1 && eyes <= 6;\n}\nSystem.out.println(tag + (fair ? " fair" : " crooked"));', slip: 'forgets the bad roll as soon as a good one comes' },
        ],
      },
      ask: 'I carve them at night. Sometimes there are seven dots.',
      job: 'Make a `Dice` and `roll()` it `60` times. When every roll is from `1` to `6`, the `tag` gets the word `fair`. When there was a single one that is not, it gets `crooked`.',
      given: { tag: 'what the dice is made of' },
      done: 'The oak one. I knew it. It grinned at me.',
    },
    {
      who: 'A plum seller',
      uses: { '67.test.wrong': 1, '67.test.write': 0.5 },
      task: {
        mode: 'body',
        starter: 'Scale scale = new Scale();\nint want = scale.weigh(40);\nint got = scale.weigh(40);\nSystem.out.println(tag + (got == want ? " passed" : " failed"));',
        checks: [
          { setup: scale('iron', 'plums'), want: 'iron passed' },
          { setup: scale('sly', 'plums + 3'), want: 'sly failed' },
          { setup: scale('stuck', '0'), want: 'stuck failed' },
          { setup: scale('kitchen', 'plums * 2 / 2'), want: 'kitchen passed' },
        ],
        answers: [
          'Scale scale = new Scale();\nint want = 40;\nint got = scale.weigh(40);\nSystem.out.println(tag + (got == want ? " passed" : " failed"));',
          'int got = new Scale().weigh(12);\nif (got == 12) System.out.println(tag + " passed");\nelse System.out.println(tag + " failed");',
        ],
        wrong: [
          { code: 'Scale scale = new Scale();\nint want = 0;\nint got = scale.weigh(0);\nSystem.out.println(tag + (got == want ? " passed" : " failed"));', slip: 'puts nothing on it, and the stuck one says nothing correctly' },
          { code: 'int want = new Scale().weigh(40);\nint got = new Scale().weigh(40);\nSystem.out.println(tag + (got == want ? " passed" : " failed"));', slip: 'asks two of them, and both tell the same lie' },
          { code: 'Scale scale = new Scale();\nint want = 40;\nint got = scale.weigh(40);\nSystem.out.println(tag + (got >= want ? " passed" : " failed"));', slip: 'does not mind when it says too much, and the buyers would' },
        ],
      },
      ask: 'It passes every time. Even the one that is stuck.',
      job: 'A good `Scale` says `40` when `40` plums lie on it. This test asks the scale what it should say, and believes it. Mend it, so that a wrong one gets `failed` after its `tag`.',
      given: { tag: 'which scale it is' },
      done: 'Three plums too many, for years. I will not tell.',
    },
    {
      who: 'A light sleeper',
      uses: { '67.test.throws': 1, '67.catch.write': 0.5 },
      task: {
        mode: 'body',
        checks: [
          { setup: bell('tower', 'hour < 6'), want: 'tower passed' },
          { setup: bell('harbor', 'false'), want: 'harbor failed' },
          { setup: bell('school', 'hour <= 6'), want: 'school failed' },
          { setup: bell('cow', 'hour < 6'), want: 'cow passed' },
          { setup: bell('door', 'hour < 5'), want: 'door failed' },
        ],
        answers: [
          'boolean fine = false;\ntry { new Bell().ring(5); }\ncatch (IllegalStateException no) { fine = true; }\ntry { new Bell().ring(6); }\ncatch (IllegalStateException no) { fine = false; }\nSystem.out.println(tag + (fine ? " passed" : " failed"));',
          'int refused = 0;\nfor (int hour = 5; hour <= 6; hour++) {\n  try { new Bell().ring(hour); }\n  catch (IllegalStateException no) { refused += hour; }\n}\nSystem.out.println(tag + (refused == 5 ? " passed" : " failed"));',
        ],
        wrong: [
          { code: 'boolean fine = false;\ntry { new Bell().ring(5); }\ncatch (IllegalStateException no) { fine = true; }\nSystem.out.println(tag + (fine ? " passed" : " failed"));', slip: 'only asks whether it sleeps, never whether it gets up' },
          { code: 'boolean fine = true;\ntry { new Bell().ring(6); }\ncatch (IllegalStateException no) { fine = false; }\nSystem.out.println(tag + (fine ? " passed" : " failed"));', slip: 'only asks whether it rings at six, never whether it sleeps before' },
          { code: 'boolean fine = false;\ntry {\n  new Bell().ring(5);\n  new Bell().ring(6);\n} catch (IllegalStateException no) { fine = true; }\nSystem.out.println(tag + (fine ? " passed" : " failed"));', slip: 'puts both in one `try`, and the six never gets its turn' },
        ],
      },
      ask: 'At five it woke me. At six it may. Test it.',
      job: 'At `5` a good `Bell` refuses to `ring` and throws an `IllegalStateException`. At `6` it rings. Try both. The `tag` gets `passed` only when both are right, otherwise `failed`.',
      given: { tag: 'which bell it is' },
      done: 'The harbor one. I know where it lives. Good night.',
    },
  ],
}
