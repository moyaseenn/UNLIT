import type { Place } from '../../town'

/** The parent class stands on the wall already, and so do the lines that use the child. The child goes in between. */
const twins = (head: string, body: string): string => `class Hammer {
  int hit(int iron) {
    return iron + 2;
  }
}
class Twin${head} {
  int hitTwice(int iron) {
    return ${body};
  }
}
Twin twin = new Twin();
System.out.println("=".repeat(twin.hit(iron)));
System.out.println("=".repeat(twin.hitTwice(iron)));`

const springs = (child: string): string => `class Spring {
  int stretch(int kilos) {
    return kilos;
  }
}
${child}
Spring spring = new OldSpring();
System.out.print("|\\n".repeat(spring.stretch(kilos)));
System.out.println("o");`

const hooks = (child: string): string => `class Hook {
  private final int most;
  Hook(int most) { this.most = most; }
  boolean takes(int kilos) { return kilos <= most; }
}
${child}
Hook hook = new Bent(stamp);
System.out.println(hook.takes(kilos));`

const beam = (child: string, rest: string): string => `class Load {
  private final int kilos, place;
  Load(int k, int p) { kilos = k; place = p; }
  int pull() { return kilos * place; }
}
${child}
Load[] beam = { new Load(lamp, -3), new Chained(bell, 2) };
${rest}`

const engines = (child: string): string => `class Engine {
  int speed(int coal) { return 12 * coal; }
}
${child}
Engine engine = new Careful();
System.out.println(engine.speed(coal));`

const bells = (child: string): string => `class Bell {
  void ring() { System.out.print("dong "); }
}
${child}
Counting bell = new Counting();
for (int i = 0; i < guests; i++) bell.ring();
System.out.println(bell.rings());`

const tickets = (child: string): string => `class Ticket {
  private final String to;
  Ticket(String to) { this.to = to; }
  @Override public String toString() { return "to " + to; }
}
${child}
Ticket ticket = new RoundTrip(town);
System.out.println(ticket);`

const chained = 'class Chained extends Load {\n  Chained(int kilos, int place) {\n    super(kilos + 1, place);\n  }\n}'
const tip = 'int sum = 0;\nfor (Load load : beam) sum += load.pull();\nif (sum < 0) System.out.println("left");\nelse if (sum > 0) System.out.println("right");\nelse System.out.println("level");'

export const place: Place = {
  id: '67-inheritance',
  name: 'The Family Forge',
  kind: 'forge',
  features: ['a row of iron hooks over the door, each one a little different from the one before', 'a drop hammer as tall as the door, hanging by its chain', 'a chimney with four names in the brick, the oldest at the bottom'],
  alive: 'the hammer drops, the bar on the anvil gets a little longer, and every hook over the door swings',
  gift: 'lift',
  owner: { name: 'The Brandts', look: { build: 'broad', head: 'short', extra: 'apron' }, habit: "start every sentence with my mother's" },
  idea: 'Make a new kind from an old one',
  arrive: "My mother's door. Duck. She was shorter than you.",
  lit: "My mother's lamp. Burns like it always did. No. Better.",
  another: {
    code: beam(chained, 'int sum = 0;\nfor (Load load : beam) sum += load.pull();\nString[] says = { "left", "level", "right" };\nSystem.out.println(says[Integer.signum(sum) + 1]);'),
    line: 15,
    says: 'Three words in a row, and the sum picks one. It took me a whole evening.',
  },
  floors: [
    {
      uses: { '67.child.extends': 1, '67.method.call': 0.3 },
      task: {
        mode: 'body',
        frame: twins(' «              »', '«              »'),
        checks: [
          { setup: 'int iron = 3;', want: '=====\n=======' },
          { setup: 'int iron = 8;', want: '==========\n============' },
          { setup: 'int iron = 1;', want: '===\n=====' },
          { setup: 'int iron = 20;', want: '======================\n========================' },
        ],
        answers: [twins(' extends Hammer', 'hit(hit(iron))'), twins(' extends Hammer', 'hit(iron) + 2')],
        wrong: [
          { code: twins('', 'hit(hit(iron))'), slip: 'never says whose child it is, so nobody in here can `hit`' },
          { code: twins(' extends Hammer', 'hit(iron) + hit(iron)'), slip: 'hits two short bars and lays them end to end' },
          { code: twins(' extends Hammer', 'hit(iron)'), slip: 'hits once and calls it twice' },
          { code: twins(' extends hammer', 'hit(hit(iron))'), slip: 'writes `hammer` small, and here a small letter is another word' },
        ],
      },
      ask: "My mother's hammer hits once. This one has two heads.",
      job: '`Hammer` makes the bar `iron` a little longer with every `hit`. Make `Twin` out of it, so that it can `hit` too. Its `hitTwice` hits, and then hits the longer bar again.',
      given: { iron: 'how long the bar is now' },
      opener: {
        kind: 'carry',
        code: 'class Bell {\n  String ring() { return "dong"; }\n}\nclass Doorbell extends Bell {\n  String push() { return ring() + "!"; }\n}\nDoorbell door = new Doorbell();\nSystem.out.println(door.push());',
        stops: [
          { line: 8, pick: 'road' },
          { line: 5, pick: 'road' },
        ],
      },
      tell: ['A new word, `extends`. So this one has a mother.', "It has no `ring` of its own. I took the mother's."],
      scrap: {
        code: 'class Oven {\n  int heat() { return 200; }\n}\nclass Grill extends Oven {\n  int most() { return heat() + 80; }\n}\nSystem.out.println(new Grill().heat());\nSystem.out.println(new Grill().most());',
        notes: [
          'I once wrote the old one out again, line by line. Then somebody mended only one of the two.',
          'After `extends` stands the mother. What she can do, the child can do. I write only what is new.',
          'class Twin extends ___ {\n  int hitTwice(int iron) {\n    return ___(___(iron));\n  }\n}',
        ],
      },
      deep: 'In Saltwick this was `class Twin(Hammer):`. Here the brackets are gone and `extends` says it. A `Twin` is a `Hammer` with something added. It can `hit`, although nobody wrote that down a second time. Inside the class you call `hit(iron)` straight away, without a `self` in front of it.',
      done: "My mother's hammer, twice. The cat has moved out.",
    },
    {
      uses: { '67.child.override': 1, '67.child.call': 0.8, '67.child.extends': 0.4 },
      task: {
        mode: 'body',
        starter: springs(''),
        checks: [
          { setup: 'int kilos = 1;', want: '|\n|\n|\no' },
          { setup: 'int kilos = 0;', want: '|\n|\no' },
          { setup: 'int kilos = 4;', want: '|\n|\n|\n|\n|\n|\no' },
          { setup: 'int kilos = 6;', want: '|\n|\n|\n|\n|\n|\n|\n|\no' },
        ],
        answers: [
          springs('class OldSpring extends Spring {\n  @Override\n  int stretch(int kilos) {\n    return super.stretch(kilos) + 2;\n  }\n}'),
          springs('class OldSpring extends Spring {\n  int stretch(int kilos) {\n    int hers = super.stretch(kilos);\n    return hers + 2;\n  }\n}'),
        ],
        wrong: [
          { code: springs('class OldSpring extends Spring {\n  @Override\n  int stretch(int kilos) {\n    return stretch(kilos) + 2;\n  }\n}'), slip: 'asks itself instead of its mother, and itself again, until the pile falls over' },
          { code: springs('class OldSpring extends Spring {\n  int strech(int kilos) {\n    return super.stretch(kilos) + 2;\n  }\n}'), slip: 'spells the name another way, so the mother answers as before' },
          { code: springs('class OldSpring extends Spring {\n  @Override\n  int stretch(int kilos) {\n    return 2;\n  }\n}'), slip: 'hangs every lamp at two, whatever it weighs' },
        ],
      },
      ask: "My mother's spring. It is tired. So am I.",
      job: 'An old spring hangs `2` lower than a good one, even with no weight on it. Write `OldSpring`, made out of `Spring`. Its `stretch(kilos)` is what a `Spring` says, and `2` more.',
      given: { kilos: 'what the lamp weighs' },
      opener: {
        kind: 'toy',
        code: 'class Rope {\n  int length() { return {{1|1..3}}; }\n}\nclass Long extends Rope {\n  int length() { return {{7|2..7}}; }\n}\nRope rope = new {{Rope|Rope,Long}}();\nSystem.out.print("|\\n".repeat(rope.length()));\nSystem.out.println("o");',
        goal: '|\n|\n|\n|\n|\no',
        ask: 'Hang the lamp on five pieces of rope.',
      },
      tell: ['The label says `Rope`. What hangs there may be a `Long`.', 'I ask the thing that hangs there, never the label.'],
      scrap: {
        code: 'class Soup {\n  int salt(int people) { return 2 * people; }\n}\nclass Sea extends Soup {\n  @Override\n  int salt(int people) { return super.salt(people) + 9; }\n}\nSystem.out.println(new Sea().salt(4));',
        notes: [
          'Copy her rule, and one day she changes it without telling you. Ask her every time instead.',
          "`super.` in front means the mother's way. Without it I ask myself, and I ask myself again.",
          'class OldSpring extends ___ {\n  @Override\n  int stretch(int kilos) {\n    return super.___(___) + ___;\n  }\n}',
        ],
      },
      deep: '`@Override` means that she can do this already and you do it your way. It is a note for whoever checks the program before it runs. One wrong letter in the name, and it says so. `super.stretch(kilos)` is her way. When she changes it, yours changes along. In Saltwick you wrote `super().stretch(kilos)`.',
      done: "My mother's chair does that too. Two lower, always.",
    },
    {
      uses: { '67.child.super': 1, '67.child.extends': 0.4 },
      trap: '67.child.override',
      task: {
        mode: 'body',
        starter: hooks(''),
        checks: [
          { setup: 'int stamp = 40;\nint kilos = 15;', want: 'true' },
          { setup: 'int stamp = 40;\nint kilos = 30;', want: 'false' },
          { setup: 'int stamp = 40;\nint kilos = 20;', want: 'true' },
          { setup: 'int stamp = 9;\nint kilos = 5;', want: 'false' },
          { setup: 'int stamp = 9;\nint kilos = 4;', want: 'true' },
        ],
        answers: [
          hooks('class Bent extends Hook {\n  Bent(int most) {\n    super(most / 2);\n  }\n}'),
          hooks('class Bent extends Hook {\n  Bent(int most) {\n    super(most);\n  }\n  @Override\n  boolean takes(int kilos) {\n    return super.takes(2 * kilos);\n  }\n}'),
        ],
        wrong: [
          { code: hooks('class Bent extends Hook {\n  @Override\n  boolean takes(int kilos) {\n    return super.takes(2 * kilos);\n  }\n}'), slip: 'has nowhere to take in the stamp, because a start is never handed down' },
          { code: hooks('class Bent extends Hook {\n  private final int half;\n  Bent(int most) {\n    super(most);\n    half = most / 2;\n  }\n}'), slip: 'keeps the half in a pocket of its own, where nobody looks' },
          { code: hooks('class Bent extends Hook {\n  Bent(int most) {\n    this.most = most / 2;\n  }\n}'), slip: "reaches into the mother's pocket, and that one is `private`" },
        ],
      },
      ask: "My mother's hook. Bent once. I hammered it straight.",
      job: '`stamp` is the most a good hook takes. Once bent, it takes half of that, rounded down. Write `Bent`, made out of `Hook`, so that `takes(kilos)` tells the truth.',
      given: { stamp: 'what the hook says', kilos: 'what we hang on it' },
      opener: {
        kind: 'carry',
        code: 'class Pot {\n  Pot(int cups) { System.out.println("pot " + cups); }\n}\nclass Kettle extends Pot {\n  Kettle(int cups) {\n    super(cups - 1);\n    System.out.println("spout");\n  }\n}\nnew Kettle(5);',
        stops: [
          { line: 6, pick: 'road' },
          { line: 2, pick: 'value' },
        ],
      },
      tell: ['Mother and child both have a start of their own. Who goes first?', '`super` with brackets is her start. Mine goes on after it.'],
      scrap: {
        code: 'class Loaf {\n  private final int grams;\n  Loaf(int grams) { this.grams = grams; }\n  int slices() { return grams / 50; }\n}\nclass Roll extends Loaf {\n  Roll(int grams) { super(grams + 100); }\n}\nSystem.out.println(new Roll(50).slices());',
        notes: [
          'The number sits in her pocket, and it is `private`. You hand it to her once, at the start.',
          'How a thing starts is not handed down. I write one of my own, and hers goes first, with `super(…)`.',
          'class Bent extends ___ {\n  ___(int most) {\n    super(___);\n  }\n}',
        ],
      },
      deep: 'A child gets everything its mother can do, but not the way she was made. So `Bent` needs a start of its own, and in there `super(…)` runs hers. What you hand her goes into her pocket. `takes` looks in that pocket and nowhere else, so that is where the half has to be.',
      done: "My mother's arithmetic. Half. And nobody sneezes.",
    },
  ],
  beacon: {
    uses: { '67.child.extends': 1, '67.child.super': 0.8, '67.array.each': 0.5, '67.if.write': 0.4 },
    task: {
      mode: 'body',
      starter: beam('', ''),
      checks: [
        { setup: 'int lamp = 2;\nint bell = 2;', want: 'level' },
        { setup: 'int lamp = 4;\nint bell = 4;', want: 'left' },
        { setup: 'int lamp = 2;\nint bell = 3;', want: 'right' },
        { setup: 'int lamp = 0;\nint bell = 0;', want: 'right' },
        { setup: 'int lamp = 4;\nint bell = 5;', want: 'level' },
      ],
      answers: [
        beam(chained, tip),
        beam('class Chained extends Load {\n  Chained(int kilos, int place) {\n    super(kilos + 1, place);\n  }\n}', 'int left = beam[0].pull();\nint right = beam[1].pull();\nif (left + right == 0) System.out.println("level");\nelse if (left + right > 0) System.out.println("right");\nelse System.out.println("left");'),
      ],
      wrong: [
        { code: beam('class Chained extends Load {\n  Chained(int kilos, int place) {\n    super(kilos, place);\n  }\n}', tip), slip: 'forgets that a chain weighs something too' },
        { code: beam('class Chained extends Load {\n  Chained(int kilos, int place) {\n    super(kilos, place);\n  }\n  @Override\n  int pull() {\n    return super.pull() + 1;\n  }\n}', tip), slip: 'adds one to the pull, but far out one kilo pulls twice' },
        { code: beam(chained, 'for (Load load : beam) {\n  if (load.pull() < 0) System.out.println("left");\n  else if (load.pull() > 0) System.out.println("right");\n  else System.out.println("level");\n}'), slip: 'asks every load by itself, and never the whole beam' },
      ],
    },
    ask: "My mother's beam. Level, or the soup runs down one side.",
    job: 'The `lamp` hangs on the left, the `bell` on the right, `Chained`. That is a `Load` with `1` kilo more, for the chain. Add up every `pull()` on the `beam`. Show `left`, `right` or `level`.',
    given: { lamp: 'its kilos, three steps left', bell: 'its kilos, two steps right' },
    done: "My mother's eye said level. Now the numbers say it.",
  },
  returns: [
    {
      who: 'An engine driver',
      uses: { '67.child.call': 1, '67.if.write': 0.3 },
      task: {
        mode: 'body',
        starter: engines(''),
        checks: [
          { setup: 'int coal = 2;', want: '24' },
          { setup: 'int coal = 5;', want: '40' },
          { setup: 'int coal = 3;', want: '36' },
          { setup: 'int coal = 0;', want: '0' },
          { setup: 'int coal = 4;', want: '40' },
        ],
        answers: [
          engines('class Careful extends Engine {\n  @Override\n  int speed(int coal) {\n    int hers = super.speed(coal);\n    if (hers > 40) return 40;\n    return hers;\n  }\n}'),
          engines('class Careful extends Engine {\n  @Override\n  int speed(int coal) {\n    return Math.min(super.speed(coal), 40);\n  }\n}'),
        ],
        wrong: [
          { code: engines('class Careful extends Engine {\n  @Override\n  int speed(int coal) {\n    if (coal > 40) return 40;\n    return super.speed(coal);\n  }\n}'), slip: 'looks at the coal, but forty is a speed' },
          { code: engines('class Careful extends Engine {\n  @Override\n  int speed(int coal) {\n    return Math.max(super.speed(coal), 40);\n  }\n}'), slip: 'takes the faster of the two, so she races with a cold stove' },
          { code: engines('class Careful extends Engine {\n  @Override\n  int speed(int coal) {\n    return 40;\n  }\n}'), slip: 'runs at forty with no coal at all' },
        ],
      },
      ask: 'Downhill she runs away from me. Forty is plenty.',
      job: 'An `Engine` goes faster with every shovel of `coal`. Write `Careful`, made out of it. Its `speed(coal)` is the same as before, but it never goes above `40`.',
      given: { coal: 'shovels in the fire' },
      done: 'Forty. I can hear the birds. There are birds.',
    },
    {
      who: 'A night porter',
      uses: { '67.child.call': 1, '67.class.fields': 0.5 },
      task: {
        mode: 'body',
        starter: bells(''),
        checks: [
          { setup: 'int guests = 2;', want: 'dong dong 2' },
          { setup: 'int guests = 0;', want: '0' },
          { setup: 'int guests = 5;', want: 'dong dong dong dong dong 5' },
          { setup: 'int guests = 1;', want: 'dong 1' },
        ],
        answers: [
          bells('class Counting extends Bell {\n  private int count = 0;\n  @Override\n  void ring() {\n    super.ring();\n    count++;\n  }\n  int rings() { return count; }\n}'),
          bells('class Counting extends Bell {\n  int count;\n  void ring() {\n    count = count + 1;\n    super.ring();\n  }\n  int rings() {\n    return count;\n  }\n}'),
        ],
        wrong: [
          { code: bells('class Counting extends Bell {\n  private int count = 0;\n  @Override\n  void ring() {\n    count++;\n  }\n  int rings() { return count; }\n}'), slip: 'counts every guest and never makes a sound' },
          { code: bells('class Counting extends Bell {\n  private int count = 0;\n  @Override\n  void ring() {\n    int count = 0;\n    super.ring();\n    count++;\n  }\n  int rings() { return count; }\n}'), slip: 'starts a fresh count at every guest and throws it away after' },
          { code: bells('class Counting extends Bell {\n  private int count = 0;\n  @Override\n  void ring() {\n    ring();\n    count++;\n  }\n  int rings() { return count; }\n}'), slip: 'rings itself instead of its mother, and never stops' },
        ],
      },
      ask: 'Everybody swears they rang. Prove it, I said.',
      job: 'A `Bell` goes `dong`, once for each of the `guests`. Write `Counting`, a `Bell` that sounds the same and also remembers. Its `rings()` gives back how often it was rung.',
      given: { guests: 'how many people push the button' },
      done: 'Two. So one of the three is lying.',
    },
    {
      who: 'A tired traveler',
      uses: { '67.child.super': 1, '67.class.say': 0.6 },
      task: {
        mode: 'body',
        starter: tickets(''),
        checks: [
          { setup: 'String town = "Saltwick";', want: 'to Saltwick and back' },
          { setup: 'String town = "Foxwick";', want: 'to Foxwick and back' },
          { setup: 'String town = "the pier";', want: 'to the pier and back' },
          { setup: 'String town = "Dawnwick";', want: 'to Dawnwick and back' },
        ],
        answers: [
          tickets('class RoundTrip extends Ticket {\n  RoundTrip(String to) { super(to); }\n  @Override public String toString() {\n    return super.toString() + " and back";\n  }\n}'),
          tickets('class RoundTrip extends Ticket {\n  RoundTrip(String to) {\n    super(to + " and back");\n  }\n}'),
        ],
        wrong: [
          { code: tickets('class RoundTrip extends Ticket {\n  RoundTrip(String to) { super(to); }\n  @Override public String toString() {\n    return to + " and back";\n  }\n}'), slip: "reads what is in somebody else's pocket" },
          { code: tickets('class RoundTrip extends Ticket {\n  RoundTrip(String to) { super(to); }\n  @Override String toString() {\n    return super.toString() + " and back";\n  }\n}'), slip: 'leaves out `public`, and a child may not hide what its mother shows' },
          { code: tickets('class RoundTrip extends Ticket {\n  RoundTrip(String to) { super(to); }\n  @Override public String toString() {\n    super.toString();\n    return " and back";\n  }\n}'), slip: 'asks the mother and does not listen to what she says' },
        ],
      },
      ask: 'He sold me one way. I do want to come home.',
      job: 'A `Ticket` shows itself as `to` and the name of the `town`. Write `RoundTrip`, made out of it. It shows the same words, and after them ` and back`.',
      given: { town: 'where the journey goes' },
      done: 'And back. Read that part to me again.',
    },
  ],
}
