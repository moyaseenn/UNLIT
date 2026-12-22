import type { Place } from '../../town'

const boiler = (check: string, refuse: string): string => `class Boiler {
  private int bar = 1;
  int bar() { return bar; }
  void set(int wanted) {
    if (${check})
      ${refuse}
    bar = wanted;
  }
}
Boiler boiler = new Boiler();
try { boiler.set(wanted); }
catch (IllegalArgumentException no) {
  System.out.println(no.getMessage());
}
System.out.println("#".repeat(boiler.bar()));`

const tanks = (pour: string): string => `class Tanks {
  int high = 8, low = 3;
  void pour(int liters) {
${pour}
  }
}
Tanks tanks = new Tanks();
try { tanks.pour(liters); }
catch (IllegalArgumentException no) {
  System.out.println("no");
}
System.out.println("~".repeat(tanks.high));
System.out.println("~".repeat(tanks.low));`

const doors = (door: string): string => `${door}
try { new Door(bar).open(); }
catch (IllegalArgumentException no) {
  System.out.println("never");
} catch (IllegalStateException no) {
  System.out.println("not now");
}`
const door = (first: string, second: string): string => `class Door {
  private final int bar;
  Door(int bar) {
${first}
    this.bar = bar;
  }
  void open() {
${second}
    System.out.println("open");
  }
}`
const never = '    if (bar < 1) throw new IllegalArgumentException();'
const notNow = '    if (bar > 1) throw new IllegalStateException();'

const lifts = (body: string): string => `class Lift {
  private int inside = 0;
  int inside() { return inside; }
  void enter(int people) {
${body}
  }
}
Lift lift = new Lift();
try {
  for (int group : groups) lift.enter(group);
} catch (IllegalStateException no) {
  System.out.println("bing");
}
System.out.println(lift.inside());`

const spoons = (body: string): string => `class Jar {
  int take(int spoons) {
${body}
  }
}
try {
  System.out.println(new Jar().take(spoons));
} catch (IllegalArgumentException no) {
  System.out.println(no.getMessage());
}`

export const place: Place = {
  id: '67-validation',
  name: 'The Pressure Room',
  kind: 'boiler house',
  features: ['a round iron door with a wheel on it, like on a ship', 'a gauge with a red corner nobody has ever seen the needle in', 'a brass valve on the roof that lets off a little cloud'],
  alive: 'the needle climbs, stops short of the red, and the valve on the roof sighs',
  gift: 'lift',
  owner: { name: 'Petra', look: { build: 'tall', head: 'helmet', extra: 'glasses' }, habit: 'says no before she has heard the question' },
  idea: 'Refuse what is wrong before it does harm',
  arrive: 'No. Sorry. That was a warm-up. Come in. No, wipe your feet.',
  lit: 'No. No. Fine. Yes. There, I said it.',
  another: {
    code: doors(door(never, '    System.out.println(bar == 1 ? "open" : "not now");').replace('\n    System.out.println("open");', '')),
    line: 8,
    says: 'I let the door say it by itself. Shorter. But nobody outside can catch a sentence.',
  },
  floors: [
    {
      uses: { '67.fail.throw': 1, '67.if.logic': 0.4 },
      task: {
        mode: 'body',
        frame: boiler('«wanted < 0 || wanted > 12»', '«throw new IllegalArgumentException»(wanted + " bar, no");'),
        checks: [
          { setup: 'int wanted = 5;', want: '#####' },
          { setup: 'int wanted = 20;', want: '20 bar, no\n#' },
          { setup: 'int wanted = 12;', want: '############' },
          { setup: 'int wanted = -3;', want: '-3 bar, no\n#' },
          { setup: 'int wanted = 13;', want: '13 bar, no\n#' },
        ],
        answers: [
          boiler('wanted < 0 || wanted > 12', 'throw new IllegalArgumentException(wanted + " bar, no");'),
          boiler('!(wanted >= 0 && wanted <= 12)', 'throw new IllegalArgumentException(wanted + " bar, no");'),
        ],
        wrong: [
          { code: boiler('wanted < 0 && wanted > 12', 'throw new IllegalArgumentException(wanted + " bar, no");'), slip: 'waits for a number that is too low and too high at once' },
          { code: boiler('wanted < 0 || wanted > 12', 'System.out.println(wanted + " bar, no");'), slip: 'says no and does it all the same' },
          { code: boiler('wanted < 0 || wanted >= 12', 'throw new IllegalArgumentException(wanted + " bar, no");'), slip: 'refuses twelve, and twelve is what she is built for' },
          { code: boiler('wanted < 0 || wanted > 12', 'return new IllegalArgumentException(wanted + " bar, no");'), slip: 'hands the trouble back like an answer, and nobody asked for one' },
        ],
      },
      ask: 'No. Not twenty. She holds twelve. Tell people twelve.',
      job: 'The boiler takes `0` to `12` bar, both included. When `wanted` is anything else, stop at once with an `IllegalArgumentException` that says, for example, `20 bar, no`. Then nothing in there changes.',
      given: { wanted: 'bar somebody asks for' },
      opener: {
        kind: 'carry',
        code: 'try {\n  System.out.println("knock");\n  if (3 > 2) throw new IllegalArgumentException("full");\n  System.out.println("come in");\n} catch (IllegalArgumentException no) {\n  System.out.println(no.getMessage());\n}\nSystem.out.println("next, please");',
        stops: [
          { line: 3, pick: 'road' },
          { line: 6, pick: 'value' },
        ],
      },
      tell: ['`throw` drops everything. Watch which line I never get to.', 'I fell out of the `try`, past everything else, into the net.'],
      scrap: {
        code: 'int plums = -4;\ntry {\n  if (plums < 0)\n    throw new IllegalArgumentException(plums + " plums?");\n  System.out.println("jam");\n} catch (IllegalArgumentException no) {\n  System.out.println(no.getMessage());\n}',
        notes: [
          'I printed a warning once. Then the line after it did the wrong thing anyway, very politely.',
          '`throw new`, then what sort of trouble it is, then in brackets what came in and why not.',
          'if (___ < ___ || ___ > ___)\n  throw new ___(wanted + " bar, no");',
        ],
      },
      deep: 'In Saltwick this was `raise ValueError("no")`, and you caught it with `except`. Here it is `throw new`, because the trouble is a thing you make, and `catch` with its kind in brackets. After a `throw` not one more line in there is read. So everything below it can trust the number.',
      done: 'Twenty? No. See, even she says it now.',
    },
    {
      uses: { '67.fail.early': 1, '67.fail.throw': 0.5, '67.class.method': 0.3 },
      task: {
        mode: 'body',
        starter: tanks('    high -= liters;\n    low += liters;\n    if (high < 0 || low > 10)\n      throw new IllegalArgumentException();'),
        checks: [
          { setup: 'int liters = 2;', want: '~~~~~~\n~~~~~' },
          { setup: 'int liters = 9;', want: 'no\n~~~~~~~~\n~~~' },
          { setup: 'int liters = 7;', want: '~\n~~~~~~~~~~' },
          { setup: 'int liters = 8;', want: 'no\n~~~~~~~~\n~~~' },
          { setup: 'int liters = 0;', want: '~~~~~~~~\n~~~' },
        ],
        answers: [
          tanks('    if (liters > high || low + liters > 10)\n      throw new IllegalArgumentException();\n    high -= liters;\n    low += liters;'),
          tanks('    int up = high - liters;\n    int down = low + liters;\n    if (up < 0 || down > 10)\n      throw new IllegalArgumentException();\n    high = up;\n    low = down;'),
        ],
        wrong: [
          { code: tanks('    if (high < 0 || low > 10)\n      throw new IllegalArgumentException();\n    high -= liters;\n    low += liters;'), slip: 'looks at the tanks before the water moves, and never at how much will' },
          { code: tanks('    high -= liters;\n    if (high < 0)\n      throw new IllegalArgumentException();\n    if (low + liters > 10)\n      throw new IllegalArgumentException();\n    low += liters;'), slip: 'takes it out up here before it knows whether there is room down there' },
          { code: tanks('    if (liters > high)\n      throw new IllegalArgumentException();\n    high -= liters;\n    low += liters;'), slip: 'forgets that the lower tank can run over' },
        ],
      },
      ask: 'It said no in the middle. Now I am standing in it.',
      job: '`pour` lets `liters` run from the `high` tank into the `low` one, which holds `10`. It refuses when there is too little up there or no room down there. Mend it: a no changes nothing.',
      given: { liters: 'how much should run down' },
      opener: {
        kind: 'point',
        code: 'int coins = 5;\ntry {\n  coins -= 8;\n  if (coins < 0) throw new IllegalArgumentException("too dear");\n  System.out.println("one fine hat");\n} catch (IllegalArgumentException no) {\n  System.out.println(no.getMessage());\n}\nSystem.out.println(coins);',
        line: 3,
        want: 'too dear\n5',
        ask: 'No hat, no coins. Which line took them?',
        why: 'They were paid before anybody asked. A `throw` does not bring them back.',
      },
      tell: ['It refuses the hat. So there should still be five coins.', 'I do not clean up after a `throw`. What is done stays done.'],
      scrap: {
        code: 'int bread = 2;\nint guests = 3;\nif (guests > bread) {\n  System.out.println("not tonight");\n} else {\n  bread -= guests;\n  System.out.println("sit down");\n}\nSystem.out.println(bread);',
        notes: [
          'First I ask everything. Then I touch something. It took me a flooded cellar to write that down.',
          'Work out what would happen, look at it, and only then let it happen.',
          'if (___ > high || low + ___ > ___)\n  throw new IllegalArgumentException();\nhigh -= ___;\nlow += ___;',
        ],
      },
      deep: 'When something is thrown in the middle, everything above it has already happened, and nobody puts it back. So there are two halves. In the first one you only ask, and that may end in a no. In the second one you change things, and there nothing can go wrong anymore.',
      done: 'No water moved. That is the nicest no I know.',
    },
    {
      uses: { '67.catch.write': 1, '67.docs.parse': 0.5, '67.array.each': 0.4 },
      trap: '65.err.catch',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] calls = {"4", "x7", "2"};', want: 'what? x7\n######' },
          { setup: 'String[] calls = {"3", "5"};', want: '########' },
          { setup: 'String[] calls = {"up", "1", "2.5", "2"};', want: 'what? up\nwhat? 2.5\n###' },
          { setup: 'String[] calls = {"-2", "6"};', want: '####' },
          { setup: 'String[] calls = {"9", "stop"};', want: 'what? stop\n#########' },
        ],
        answers: [
          'int bar = 0;\nfor (String call : calls) {\n  try {\n    bar += Integer.parseInt(call);\n  } catch (NumberFormatException no) {\n    System.out.println("what? " + call);\n  }\n}\nSystem.out.println("#".repeat(bar));',
          'int bar = 0;\nfor (int i = 0; i < calls.length; i++) {\n  try {\n    int more = Integer.parseInt(calls[i]);\n    bar = bar + more;\n  } catch (IllegalArgumentException no) {\n    System.out.println("what? " + calls[i]);\n  }\n}\nSystem.out.println("#".repeat(bar));',
        ],
        wrong: [
          { code: 'int bar = 0;\ntry {\n  for (String call : calls) {\n    bar += Integer.parseInt(call);\n  }\n} catch (NumberFormatException no) {\n  System.out.println("what? " + no.getMessage());\n}\nSystem.out.println("#".repeat(bar));', slip: 'puts one net around everything, so the first bad word ends the evening' },
          { code: 'int bar = 0;\nfor (String call : calls) {\n  try {\n    bar += Integer.parseInt(call);\n  } catch (NumberFormatException no) {\n  }\n}\nSystem.out.println("#".repeat(bar));', slip: 'swallows the trouble, and nobody hears that something was wrong' },
          { code: 'int bar = 0;\nfor (String call : calls) {\n  try {\n    bar += Integer.parseInt(call);\n  } catch (IllegalStateException no) {\n    System.out.println("what? " + call);\n  }\n}\nSystem.out.println("#".repeat(bar));', slip: 'holds up a net for another sort of trouble' },
        ],
      },
      ask: 'People shout numbers down the pipe. Mostly numbers. Sigh.',
      job: 'Add up the `calls` that are whole numbers. For any other one show `what?` and the word, and go on. At the end show the sum as a bar of `#`.',
      given: { calls: 'what came down the pipe' },
      opener: {
        kind: 'argue',
        code: 'int number = Integer.parseInt(word);\nSystem.out.println(number + 1);',
        claim: 'Whatever comes down this pipe is a number. Always was.',
        night: 'String word = « »;',
        holds: 'got.length() > 0',
        proofs: ['"4x"', '"2.5"', '"help"'],
        why: 'No. Fine. It fell over. Somebody has to stand there with a net.',
      },
      tell: ['`Integer.parseInt` makes a number out of a word. If it can.', '`NumberFormatException`. That is its name, and by that name I can catch it.'],
      scrap: {
        code: 'String word = "seven";\ntry {\n  System.out.println(Integer.parseInt(word) + 1);\n} catch (NumberFormatException no) {\n  System.out.println("not a number: " + word);\n}\nSystem.out.println("next");',
        notes: [
          'My first net was as big as the house. One wrong word, and the whole evening was over.',
          'The net goes around what can go wrong. Inside the loop, so the next one gets its turn.',
          'for (String call : ___) {\n  try {\n    ___ += Integer.parseInt(___);\n  } catch (___ no) {\n    ___\n  }\n}',
        ],
      },
      deep: '`try` says that this may go wrong, and `catch` names what you can help with. Everything else flies on, and that is good, because a net for everything hides real trouble. After the `catch` it does not go back into the `try`. It goes on below. Inside a loop, below is the next round.',
      done: 'What? No, I heard you. I liked it.',
    },
  ],
  beacon: {
    uses: { '67.fail.kind': 1, '67.fail.throw': 0.8, '67.class.private': 0.4, '67.make.write': 0.4 },
    task: {
      mode: 'body',
      starter: doors('class Door {\n  private final int bar;\n\n}'),
      checks: [
        { setup: 'int bar = 1;', want: 'open' },
        { setup: 'int bar = 5;', want: 'not now' },
        { setup: 'int bar = 0;', want: 'never' },
        { setup: 'int bar = 2;', want: 'not now' },
        { setup: 'int bar = -4;', want: 'never' },
      ],
      answers: [
        doors(door(never, notNow)),
        doors('class Door {\n  private final int bar;\n  Door(int bar) {\n    if (bar <= 0) throw new IllegalArgumentException();\n    this.bar = bar;\n  }\n  void open() {\n    if (bar != 1) throw new IllegalStateException();\n    System.out.println("open");\n  }\n}'),
      ],
      wrong: [
        { code: doors(door(never, '    if (bar > 1) throw new IllegalArgumentException();')), slip: 'says never, when it only means not now' },
        { code: doors(door('', notNow)), slip: 'lets a room be built that cannot exist' },
        { code: doors(door(never, '    if (bar > 1) System.out.println("not now");')), slip: 'says not now, and then opens' },
      ],
    },
    ask: 'Pressure in there? Then nobody touches that door. Nobody. Not me.',
    job: 'Finish `Door`. Making one with less than `1` `bar` is nonsense, an `IllegalArgumentException`. `open()` shows `open`, but only at exactly `1`. With more in there it is the wrong moment, an `IllegalStateException`.',
    given: { bar: 'the pressure behind the door' },
    done: 'Not now. The four kindest letters I know. Six. Whatever.',
  },
  returns: [
    {
      who: 'A lift operator',
      uses: { '67.fail.early': 1, '67.array.each': 0.3 },
      task: {
        mode: 'body',
        starter: lifts(''),
        checks: [
          { setup: 'int[] groups = {3, 2, 4};', want: 'bing\n5' },
          { setup: 'int[] groups = {2, 4};', want: '6' },
          { setup: 'int[] groups = {7};', want: 'bing\n0' },
          { setup: 'int[] groups = {1, 1, 1};', want: '3' },
          { setup: 'int[] groups = {5, 2};', want: 'bing\n5' },
        ],
        answers: [
          lifts('    if (inside + people > 6)\n      throw new IllegalStateException();\n    inside += people;'),
          lifts('    int all = inside + people;\n    if (all > 6) throw new IllegalStateException();\n    inside = all;'),
        ],
        wrong: [
          { code: lifts('    inside += people;\n    if (inside > 6)\n      throw new IllegalStateException();'), slip: 'pushes everybody in first and rings the bell after' },
          { code: lifts('    if (inside > 6)\n      throw new IllegalStateException();\n    inside += people;'), slip: 'asks whether it is full already, not whether they still fit' },
          { code: lifts('    if (inside + people >= 6)\n      throw new IllegalStateException();\n    inside += people;'), slip: 'rings with one place still free' },
        ],
      },
      ask: 'It goes bing when we are too many. Who gets out?',
      job: 'The lift holds `6`. A group gets in together or not at all. Write `enter` for one of the `groups`. If it does not fit, throw an `IllegalStateException`, and whoever is in stays in.',
      given: { groups: 'how many come at once' },
      done: 'Nobody gets out, then. Four of them take the stairs.',
    },
    {
      who: 'A ship cook',
      uses: { '67.fail.throw': 1, '67.if.write': 0.3 },
      task: {
        mode: 'body',
        starter: spoons(''),
        checks: [
          { setup: 'int spoons = 3;', want: '7' },
          { setup: 'int spoons = 14;', want: '14 is too many, 10 at most' },
          { setup: 'int spoons = 10;', want: '0' },
          { setup: 'int spoons = 0;', want: 'at least 1' },
          { setup: 'int spoons = 11;', want: '11 is too many, 10 at most' },
        ],
        answers: [
          spoons('    if (spoons < 1)\n      throw new IllegalArgumentException("at least 1");\n    if (spoons > 10) throw new IllegalArgumentException(\n      spoons + " is too many, 10 at most");\n    return 10 - spoons;'),
          spoons('    String no = "";\n    if (spoons < 1) no = "at least 1";\n    if (spoons > 10) no = spoons + " is too many, 10 at most";\n    if (no.length() > 0) throw new IllegalArgumentException(no);\n    return 10 - spoons;'),
        ],
        wrong: [
          { code: spoons('    if (spoons < 1 || spoons > 10)\n      throw new IllegalArgumentException("no");\n    return 10 - spoons;'), slip: 'says no and leaves everybody guessing why' },
          { code: spoons('    if (spoons > 10) throw new IllegalArgumentException(\n      spoons + " is too many, 10 at most");\n    return 10 - spoons;'), slip: 'lets somebody take no spoon at all, and the jar is as full as before' },
          { code: spoons('    if (spoons < 1) return "at least 1";\n    if (spoons > 10) return spoons + " is too many";\n    return 10 - spoons;'), slip: 'hands back a sentence where a number was promised' },
        ],
      },
      ask: 'They dig in with a shovel. Tell them, and tell them why.',
      job: 'The jar holds `10` spoons. `take` gives back what is left in it. Below `1` it refuses with the words `at least 1`, above `10` with, for example, `14 is too many, 10 at most`.',
      given: { spoons: 'how much somebody takes' },
      done: 'He read it. He put the shovel away. He reads.',
    },
    {
      who: 'A deaf night clerk',
      uses: { '67.catch.write': 1, '67.docs.parse': 0.6 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String said = " 12 ";', want: 'room 12' },
          { setup: 'String said = "twelve";', want: 'room 1' },
          { setup: 'String said = "7";', want: 'room 7' },
          { setup: 'String said = "";', want: 'room 1' },
          { setup: 'String said = "12b";', want: 'room 1' },
        ],
        answers: [
          'int room = 1;\ntry {\n  room = Integer.parseInt(said.trim());\n} catch (NumberFormatException no) {\n}\nSystem.out.println("room " + room);',
          'int room;\ntry {\n  room = Integer.parseInt(said.trim());\n} catch (NumberFormatException no) {\n  room = 1;\n}\nSystem.out.println("room " + room);',
        ],
        wrong: [
          { code: 'int room = 1;\ntry {\n  room = Integer.parseInt(said);\n} catch (NumberFormatException no) {\n}\nSystem.out.println("room " + room);', slip: 'trips over the spaces around the twelve' },
          { code: 'try {\n  int room = Integer.parseInt(said.trim());\n} catch (NumberFormatException no) {\n  int room = 1;\n}\nSystem.out.println("room " + room);', slip: 'makes the room inside the braces, and out here nobody knows it' },
          { code: 'try {\n  int room = Integer.parseInt(said.trim());\n  System.out.println("room " + room);\n} catch (NumberFormatException no) {\n  System.out.println("room 0");\n}', slip: 'sends people to a room that is not there' },
        ],
      },
      ask: 'I hear half of it. When in doubt they get room one.',
      job: 'A guest `said` something. Cut off the spaces around it with `trim()`. If that is a whole number, show `room` and the number. If it is anything else, show `room 1`.',
      given: { said: 'what the clerk heard' },
      done: 'Room one is getting crowded. They seem happy, though.',
    },
  ],
}
