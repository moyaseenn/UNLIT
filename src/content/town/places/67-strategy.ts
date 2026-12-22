import type { Place } from '../../town'

const cones = (promise: string, line: string, value: string, made = 'Cone()'): string => `interface Cutter {
  int width(int row);
}
class Cone${promise} {
  ${line} {
    return ${value};
  }
}
Cutter cutter = new ${made};
for (int row = 0; row < rows; row++)
  System.out.println("#".repeat(cutter.width(row)));`

const lathe = `interface Cutter { int width(int row); }
class Lathe {
  private final Cutter cutter;
  Lathe(Cutter cutter) { this.cutter = cutter; }
  void turn(int rows) {
    for (int row = 0; row < rows; row++)
      System.out.println("#".repeat(cutter.width(row)));
  }
}
`

const swap = (change: string, middle: string): string => `interface Cutter { int width(int row); }
class Lathe {
  private Cutter cutter;
  private int row = 0;
  Lathe(Cutter cutter) { this.cutter = cutter; }
  void turn(int rows) {
    for (int end = row + rows; row < end; row++)
      System.out.println("#".repeat(cutter.width(row)));
  }
${change}
}
Lathe lathe = new Lathe(row -> row + 1);
lathe.turn(up);
${middle}
lathe.turn(down);`

const tray = (show: string, rest: string): string => `interface Rule { boolean fits(int part); }
class Tray {
  private final Rule rule;
  Tray(Rule rule) { this.rule = rule; }
  void show(int[] parts) {
${show}
  }
}
${rest}`
const bars = '    for (int part : parts)\n      if (rule.fits(part))\n        System.out.println("#".repeat(part));'

const line = (middle: string): string => `List<Integer> line = new ArrayList<>(List.of(heights));
${middle}
System.out.println(line);`

const clocks = (rest: string): string => `interface Swing { double seconds(double meters); }
class Clock {
  private final Swing swing;
  Clock(Swing swing) { this.swing = swing; }
  int ticks(double meters) {
    return (int) (60 / swing.seconds(meters));
  }
}
${rest}`

const steps = (middle: string): string => `interface Step { int go(int size); }
Step dip = size -> size + 3;
Step cut = size -> size / 2;
${middle}
System.out.println(both.go(candle));`

export const place: Place = {
  id: '67-strategy',
  name: 'The Lathe',
  kind: "turner's shop",
  features: ['a rack of hats by the door, one for every kind of work', 'a wooden spindle turning in the window, as long as a boat', 'curls of shavings up to the windowsill'],
  alive: 'the spindle spins, the shavings fly, and all the hats swing round in the wind of it',
  gift: 'fan',
  owner: { name: 'Calista', look: { build: 'tall', head: 'goggles', extra: 'toolbelt' }, habit: 'swaps hats to change her mind' },
  idea: 'Swap the rule and keep the machine',
  arrive: 'Straw hat, wood. Felt hat, metal. You have no hat. Interesting.',
  lit: 'My night hat. Same head, much better ideas.',
  another: {
    code: tray(bars, 'boolean straw = hat.equals("straw");\nRule rule = part -> straw ? part > 5 : part % 2 == 0;\nnew Tray(rule).show(parts);'),
    line: 12,
    says: 'One rule that looks at the hat by itself. Shorter. She said it has two heads.',
  },
  floors: [
    {
      uses: { '67.face.write': 1, '67.rule.swap': 0.5 },
      task: {
        mode: 'body',
        frame: cones(' «                 »', '«                         »', '«           »'),
        checks: [
          { setup: 'int rows = 3;', want: '#\n###\n#####' },
          { setup: 'int rows = 5;', want: '#\n###\n#####\n#######\n#########' },
          { setup: 'int rows = 1;', want: '#' },
          { setup: 'int rows = 8;', want: '#\n###\n#####\n#######\n#########\n###########\n#############\n###############' },
        ],
        answers: [
          cones(' implements Cutter', 'public int width(int row)', '2 * row + 1'),
          cones(' implements Cutter', 'public int width(int row)', 'row + row + 1'),
        ],
        wrong: [
          { code: cones(' extends Cutter', 'public int width(int row)', '2 * row + 1'), slip: 'says `extends`, but a promise is something you keep, not a mother' },
          { code: cones(' implements Cutter', 'int width(int row)', '2 * row + 1'), slip: 'leaves out `public`, and a promise is kept in front of everybody' },
          { code: cones(' implements Cutter', 'public int width(int row)', '2 * (row + 1)'), slip: 'starts two wide, so the tip is flat' },
          { code: cones('', 'public int width(int row)', '2 * row + 1'), slip: 'does the right thing and never says that it is a `Cutter`' },
        ],
      },
      ask: 'New hat, new head. The lathe stays where it is.',
      job: 'The lathe turns `rows` rows and asks its `Cutter` how wide each one gets. Finish `Cone`, which keeps that promise. Row `0` is `1` wide, and every next row is `2` wider.',
      given: { rows: 'how many rows get turned' },
      opener: {
        kind: 'toy',
        code: 'interface Cutter { int width(int row); }\nclass Flat implements Cutter {\n  public int width(int row) { return {{2|1..5}}; }\n}\nclass Bowl implements Cutter {\n  public int width(int row) { return 9 - {{1|1..3}} * row; }\n}\nCutter cutter = new {{Flat|Flat,Bowl}}();\nfor (int row = 0; row < 4; row++)\n  System.out.println("#".repeat(cutter.width(row)));',
        goal: '#########\n#######\n#####\n###',
        ask: 'Turn me a bowl, every row two narrower.',
      },
      tell: ['`interface` is a promise. Whoever makes it has a `width`.', 'The last two lines never changed. I only asked somebody else.'],
      scrap: {
        code: 'interface Greeting {\n  String at(int hour);\n}\nclass Sleepy implements Greeting {\n  public String at(int hour) { return "hm " + hour; }\n}\nGreeting hello = new Sleepy();\nSystem.out.println(hello.at(6));',
        notes: [
          'A promise says what somebody can be asked, and not a word about how they do it.',
          '`implements` and the name of the promise. After that the same line again, with `public` in front.',
          'class Cone implements ___ {\n  public int width(int row) {\n    return ___ * row + ___;\n  }\n}',
        ],
      },
      deep: 'The lathe knows one thing about its head, that it can be asked for a `width`. That is what the `interface` says, and it has no answer of its own. Every class that `implements` it has to bring one. In Saltwick you had to trust that a thing has the right words. Here it is checked before anything runs.',
      done: 'A cone. Sharp. Put the straw hat on it.',
    },
    {
      uses: { '67.rule.lambda': 1, '67.rule.give': 0.6, '67.rule.hold': 0.4 },
      task: {
        mode: 'body',
        starter: lathe,
        checks: [
          { setup: 'int top = 7;\nint rows = 4;', want: '#######\n######\n#####\n####' },
          { setup: 'int top = 9;\nint rows = 2;', want: '#########\n########' },
          { setup: 'int top = 5;\nint rows = 5;', want: '#####\n####\n###\n##\n#' },
          { setup: 'int top = 12;\nint rows = 1;', want: '############' },
        ],
        answers: [
          lathe + 'Lathe lathe = new Lathe(row -> top - row);\nlathe.turn(rows);',
          lathe + 'Cutter leg = row -> {\n  return top - row;\n};\nnew Lathe(leg).turn(rows);',
        ],
        wrong: [
          { code: lathe + 'Lathe lathe = new Lathe(top - row);\nlathe.turn(rows);', slip: 'wants to work it out right now, and there is no row yet' },
          { code: lathe + 'Lathe lathe = new Lathe(row -> { top - row; });\nlathe.turn(rows);', slip: 'opens braces, and in there nobody says `return`' },
          { code: lathe + 'Lathe lathe = new Lathe(row -> top - row);', slip: 'puts the head in and never switches the lathe on' },
          { code: lathe + 'Lathe lathe = new Lathe(row -> top - rows);\nlathe.turn(rows);', slip: 'takes the number of all rows away, not the one being cut' },
        ],
      },
      ask: 'A table leg. Too small a job for a whole hat.',
      job: 'Make a `Lathe` and give it a rule on one line, with an arrow. Row `0` is `top` wide, and every next row is `1` narrower. Then let it `turn` as many `rows` as wanted.',
      given: { top: 'how wide row 0 is', rows: 'how many rows get turned' },
      opener: {
        kind: 'carry',
        code: 'interface Bell { String ring(int times); }\nBell small = times -> "ting".repeat(times);\nSystem.out.println("nobody rang yet");\nSystem.out.println(small.ring(2) + ", tea");',
        stops: [
          { line: 4, pick: 'road' },
          { line: 2, visit: 2, pick: 'value' },
        ],
      },
      tell: ['An arrow. That is a rule, and I only write it down.', 'On line 2 nothing rang. It rang when somebody asked.'],
      scrap: {
        code: 'interface Price { int of(int plums); }\nPrice friends = plums -> 2 * plums;\nPrice strangers = plums -> 2 * plums + 5;\nSystem.out.println(friends.of(4));\nSystem.out.println(strangers.of(4));',
        notes: [
          'Six lines for one little rule. I got a cramp in my hand and looked for a shorter way.',
          'Left of the arrow stands what comes in, right of it what goes out. No kind, no `return`, no name.',
          'Lathe lathe = new Lathe(row -> ___ - ___);\nlathe.turn(___);',
        ],
      },
      deep: 'When a promise has only one thing in it, a class is a lot of paper. `row -> top - row` is the same rule on one line. It does nothing where it stands. It runs when the lathe asks for a `width`. It may use `top` from around it, as long as nobody ever changes `top`. In Saltwick this was `lambda row: top - row`.',
      done: 'One leg. Three more and it is a table.',
    },
    {
      uses: { '67.rule.swap': 1, '67.rule.lambda': 0.5, '67.class.method': 0.4 },
      trap: '67.make.many',
      task: {
        mode: 'body',
        starter: swap('', ''),
        checks: [
          { setup: 'int up = 4;\nint down = 4;', want: '#\n##\n###\n####\n####\n###\n##\n#' },
          { setup: 'int up = 2;\nint down = 3;', want: '#\n##\n######\n#####\n####' },
          { setup: 'int up = 1;\nint down = 2;', want: '#\n#######\n######' },
          { setup: 'int up = 6;\nint down = 2;', want: '#\n##\n###\n####\n#####\n######\n##\n#' },
          { setup: 'int up = 3;\nint down = 1;', want: '#\n##\n###\n#####' },
        ],
        answers: [
          swap('  void change(Cutter other) { cutter = other; }', 'lathe.change(row -> 8 - row);'),
          swap('  void change(Cutter cutter) {\n    this.cutter = cutter;\n  }', 'Cutter narrow = row -> 8 - row;\nlathe.change(narrow);'),
        ],
        wrong: [
          { code: swap('', 'lathe = new Lathe(row -> 8 - row);'), slip: 'builds a second lathe, and that one starts to count again' },
          { code: swap('  void change(Cutter cutter) { cutter = cutter; }', 'lathe.change(row -> 8 - row);'), slip: 'hands the new head to itself, and the lathe never gets it' },
          { code: swap('  void change(Cutter other) { cutter = other; }', 'lathe.change(row -> 8 + row);'), slip: 'gets wider and wider, and the wood is off the bench' },
        ],
      },
      ask: 'Now I swap hats in the middle. The wood keeps spinning.',
      job: 'Give the `Lathe` a `change`, so that it can get another head in the middle. After `up` rows, `8 - row` says how wide the next `down` rows get. The lathe keeps counting.',
      given: { up: 'rows with the first head', down: 'rows with the second one' },
      opener: { kind: 'set', ask: 'One row, then the other head for two.' },
      tell: ['Night three. One row with the first head, two with the second.', 'It was on row one when the head changed. It did not forget.'],
      scrap: {
        code: 'interface Voice { String say(); }\nclass Parrot {\n  private Voice voice = () -> "hello";\n  void learn(Voice other) { voice = other; }\n  String talk() { return voice.say(); }\n}\nParrot p = new Parrot();\np.learn(() -> "more nuts");\nSystem.out.println(p.talk());',
        notes: [
          'A new lathe is clean and knows nothing. The old one knows which row it is on.',
          'The head hangs in a field that is not `final`. One small method may hang another one there.',
          'void change(Cutter other) {\n  ___ = ___;\n}\n\nlathe.change(row -> ___ - ___);',
        ],
      },
      deep: 'The lathe does the same thing all evening. It counts rows and asks its head. Because the head is only something it holds, you can hand it another one in the middle, and what it has counted so far stays. With an `if` for every shape inside the lathe, each new hat would mean opening up the machine.',
      done: 'A spinning top. Try it. It is still warm.',
    },
  ],
  beacon: {
    uses: { '67.rule.give': 1, '67.rule.lambda': 0.8, '67.array.each': 0.5, '67.text.same': 0.4 },
    task: {
      mode: 'body',
      starter: tray('', ''),
      checks: [
        { setup: 'String hat = new String("straw");\nint[] parts = {3, 8, 7, 4};', want: '########\n#######' },
        { setup: 'String hat = new String("felt");\nint[] parts = {3, 8, 7, 4};', want: '########\n####' },
        { setup: 'String hat = new String("straw");\nint[] parts = {7, 4, 9};', want: '#######\n#########' },
        { setup: 'String hat = new String("none");\nint[] parts = {7, 4, 9, 2};', want: '####\n##' },
        { setup: 'String hat = new String("straw");\nint[] parts = {5, 6};', want: '######' },
      ],
      answers: [
        tray(bars, 'Rule rule = part -> part % 2 == 0;\nif (hat.equals("straw")) rule = part -> part > 5;\nnew Tray(rule).show(parts);'),
        tray(bars, 'if (hat.equals("straw")) {\n  new Tray(part -> part > 5).show(parts);\n} else {\n  new Tray(part -> part % 2 == 0).show(parts);\n}'),
      ],
      wrong: [
        { code: tray(bars, 'Rule rule = part -> part % 2 == 0;\nif (hat == "straw") rule = part -> part > 5;\nnew Tray(rule).show(parts);'), slip: 'asks whether it is the very same paper, not the same word' },
        { code: tray(bars, 'Rule rule = part -> part % 2 == 0;\nif (hat.equals("straw")) rule = part -> part >= 5;\nnew Tray(rule).show(parts);'), slip: 'lets the five through, and five is not above five' },
        { code: tray('    for (int part : parts)\n      if (part % 2 == 0) System.out.println("#".repeat(part));', 'Rule rule = part -> part > 5;\nnew Tray(rule).show(parts);'), slip: 'has the rule in its pocket and never asks it' },
      ],
    },
    ask: 'Which parts go up to the lamp? Depends on the hat.',
    job: 'Write `show`: a bar of `#` for each of the `parts` that `fits`, as long as the part. With the `hat` called `straw` those above `5` fit, with any other hat the even ones.',
    given: { hat: 'the hat she has on', parts: 'how long each part is' },
    done: 'Straw, then. I had a feeling. It was the hat.',
  },
  returns: [
    {
      who: 'A carousel owner',
      uses: { '67.rule.shape': 1, '67.rack.make': 0.5 },
      task: {
        mode: 'body',
        starter: line(''),
        checks: [
          { setup: 'Integer[] heights = {95, 120, 110, 104};', want: '[120, 110]' },
          { setup: 'Integer[] heights = {130, 141};', want: '[130, 141]' },
          { setup: 'Integer[] heights = {90, 98, 125};', want: '[125]' },
          { setup: 'Integer[] heights = {109, 101};', want: '[]' },
        ],
        answers: [line('line.removeIf(tall -> tall < 110);'), line('for (int i = line.size() - 1; i >= 0; i--) {\n  if (line.get(i) < 110) line.remove(i);\n}')],
        wrong: [
          { code: line('line.removeIf(tall -> tall >= 110);'), slip: 'sends the tall ones away and keeps the small ones' },
          { code: line('line.removeIf(tall -> tall <= 110);'), slip: 'sends somebody home who is exactly tall enough' },
          { code: line('for (Integer tall : line) {\n  if (tall < 110) line.remove(tall);\n}'), slip: 'pulls people out of the line while walking along it' },
        ],
      },
      ask: 'The big swan is not for the small ones. It bites.',
      job: 'Everybody under `110` leaves the `line`. `removeIf` belongs to every list. It takes a rule and throws out whoever the rule says `true` to. The `heights` stay in their order.',
      given: { heights: 'who stands in line, in centimeters' },
      done: 'Two for the swan. The others get the snail.',
    },
    {
      who: 'A clock winder',
      uses: { '67.rule.swap': 1, '67.if.write': 0.4 },
      task: {
        mode: 'body',
        starter: clocks(''),
        checks: [
          { setup: 'double rope = 1.0;\nboolean moon = false;', want: '30' },
          { setup: 'double rope = 1.0;\nboolean moon = true;', want: '12' },
          { setup: 'double rope = 4.0;\nboolean moon = false;', want: '15' },
          { setup: 'double rope = 4.0;\nboolean moon = true;', want: '6' },
          { setup: 'double rope = 0.25;\nboolean moon = false;', want: '60' },
        ],
        answers: [
          clocks('Swing swing = meters -> 2 * Math.sqrt(meters);\nif (moon) swing = meters -> 5 * Math.sqrt(meters);\nSystem.out.println(new Clock(swing).ticks(rope));'),
          clocks('int slow = moon ? 5 : 2;\nClock clock = new Clock(meters -> slow * Math.sqrt(meters));\nSystem.out.println(clock.ticks(rope));'),
        ],
        wrong: [
          { code: clocks('Swing swing = meters -> 2 * Math.sqrt(meters);\nSystem.out.println(new Clock(swing).ticks(rope));'), slip: 'ticks on the moon as if it hung in the kitchen' },
          { code: clocks('Swing swing = meters -> 2 * meters;\nif (moon) swing = meters -> 5 * meters;\nSystem.out.println(new Clock(swing).ticks(rope));'), slip: 'takes the rope itself, and four times the rope is only twice as slow' },
          { code: clocks('int slow = 2;\nif (moon) slow = 5;\nClock clock = new Clock(meters -> slow * Math.sqrt(meters));\nSystem.out.println(clock.ticks(rope));'), slip: 'changes a number that the rule is holding on to' },
        ],
      },
      ask: 'Same clock, but up there. How often does it tick?',
      job: 'On the ground one swing takes `2 * Math.sqrt(meters)` seconds, on the `moon` it takes `5 * Math.sqrt(meters)`. Give the `Clock` the right rule and show its `ticks` in a minute for this `rope`.',
      given: { rope: 'meters from hook to weight', moon: 'whether the clock hangs up there' },
      done: 'Twelve. No wonder nobody up there is ever on time.',
    },
    {
      who: 'A candle dipper',
      uses: { '67.rule.lambda': 1, '67.rule.hold': 0.4 },
      task: {
        mode: 'body',
        starter: steps(''),
        checks: [
          { setup: 'int candle = 5;', want: '4' },
          { setup: 'int candle = 4;', want: '3' },
          { setup: 'int candle = 0;', want: '1' },
          { setup: 'int candle = 9;', want: '6' },
        ],
        answers: [
          steps('Step both = size -> cut.go(dip.go(size));'),
          steps('Step both = size -> {\n  int thick = dip.go(size);\n  return cut.go(thick);\n};'),
        ],
        wrong: [
          { code: steps('Step both = size -> dip.go(cut.go(size));'), slip: 'cuts first and dips after, so the end is round and too long' },
          { code: steps('Step both = cut.go(dip.go(candle));'), slip: 'does the work right away and hands over a number, not a rule' },
          { code: steps('Step both = size -> cut.go(size) + dip.go(size);'), slip: 'dips one candle and cuts another' },
        ],
      },
      ask: 'First dip, then cut. I say it in my sleep.',
      job: 'Make one `Step` out of `dip` and `cut`, called `both`. It dips first and cuts what comes out of that. Nothing happens before the last line says `go` to the `candle`.',
      given: { candle: 'how big the candle is now' },
      done: 'There. And I never let go of the wick.',
    },
  ],
}
