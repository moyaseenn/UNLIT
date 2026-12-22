import type { Place } from '../../town'

const wire = (warns: string, happens: string, net: string): string => `class Blown extends Exception {
  Blown(String name) { super(name); }
}
class Wire {
  void carry(int amps)${warns} {
    if (amps > 10) ${happens};
    System.out.println("~".repeat(amps));
  }
}
try {
  new Wire().carry(amps);
} catch (${net}) {
  System.out.println("Farewell, " + gone.getMessage());
}`

const bench = (body: string, after = 'try { new Bench().test(amps); }\ncatch (IllegalStateException no) {\n  System.out.println(no.getMessage());\n}'): string => `class Bench {
  void test(int amps) {
    System.out.println("switch on");
${body}
  }
}
${after}`
const blow = 'if (amps > 10) throw new IllegalStateException("tick");'
const flow = 'System.out.println("~".repeat(amps));'
const off = 'System.out.println("switch off");'

const nets = (rest: string): string => `class Blown extends Exception {}
class Burning extends Blown {}
class Wire {
  void carry(int amps) throws Blown {
    if (amps > 20) throw new Burning();
    if (amps > 10) throw new Blown();
    System.out.println("~".repeat(amps));
  }
}
${rest}`

const five = (blown: string, rest: string): string => `${blown}
class Wire {
  void carry(int amps) throws Blown {
    if (amps > 10) throw new Blown(amps - 10);
    System.out.println("~".repeat(amps));
  }
}
${rest}`
const over = 'class Blown extends Exception {\n  final int over;\n  Blown(int over) { this.over = over; }\n}'
const each = 'for (int load : loads) {\n  try { new Wire().carry(load); }\n  catch (Blown b) {\n    System.out.println(b.over + " too many");\n  }\n}'

const press = (body: string): string => `class Stopped extends Exception {
  final Exception why;
  Stopped(Exception why) { this.why = why; }
}
class Press {
  int pages(String said) throws Stopped {
${body}
  }
}
try { System.out.println(new Press().pages(said)); }
catch (Stopped s) {
  System.out.println("stopped. " + s.why.getMessage());
}`

const motor = (rest: string): string => `class Cold extends Exception {}
class Motor {
  private int pulls = 0;
  void pull() throws Cold {
    pulls++;
    if (pulls < needs) throw new Cold();
  }
}
Motor motor = new Motor();
${rest}`

export const place: Place = {
  id: '67-exceptions',
  name: 'The Fuse House',
  kind: 'fuse house',
  features: ['a wall of little glass tubes, and most of them have a name tag', 'burnt fuses on the windowsill, each one in an egg cup', 'one switch so big that it takes two hands'],
  alive: 'one tube glows, goes dark with a tick, and the light finds another way around',
  gift: 'rope',
  owner: { name: 'Dario', look: { build: 'small', head: 'goggles', extra: 'moustache' }, habit: 'gives his fuses names and says goodbye to them' },
  idea: 'Say what failed and pass it on',
  arrive: 'Softly, please. Gustav is having a hard night.',
  lit: 'Everybody is glowing. Even Bertha. Do not breathe.',
  another: {
    code: five('class Blown extends Exception {\n  Blown(int over) { super(over + " too many"); }\n}', 'for (int load : loads) {\n  try { new Wire().carry(load); }\n  catch (Blown b) {\n    System.out.println(b.getMessage());\n  }\n}'),
    line: 2,
    says: 'I let the fuse write its own sentence. Good for reading, bad for adding up.',
  },
  floors: [
    {
      uses: { '67.catch.own': 1, '67.catch.pass': 0.7, '67.fail.throw': 0.4 },
      task: {
        mode: 'body',
        frame: wire(' «            »', '«                         »', '«          »'),
        checks: [
          { setup: 'int amps = 4;', want: '~~~~' },
          { setup: 'int amps = 12;', want: 'Farewell, Gustav' },
          { setup: 'int amps = 10;', want: '~~~~~~~~~~' },
          { setup: 'int amps = 11;', want: 'Farewell, Gustav' },
        ],
        answers: [wire(' throws Blown', 'throw new Blown("Gustav")', 'Blown gone'), wire(' throws Exception', 'throw new Blown("Gustav")', 'Exception gone')],
        wrong: [
          { code: wire('', 'throw new Blown("Gustav")', 'Blown gone'), slip: 'warns nobody that a fuse may go, and here that has to be said' },
          { code: wire(' throws Blown', 'throw Blown("Gustav")', 'Blown gone'), slip: 'forgets `new`, and trouble has to be made before it can be thrown' },
          { code: wire(' throws Blown', 'throw new Blown("Gustav")', 'IllegalStateException gone'), slip: 'holds up a net for other trouble, and Gustav falls through' },
        ],
      },
      ask: 'That was Gustav. He burned so that we do not.',
      job: 'The wire carries `10`. With more `amps` its fuse goes, and that one is called `Gustav`. Warn in the first line of `carry` that a `Blown` may come out, throw it, and catch it below.',
      given: { amps: 'what runs through the wire' },
      opener: {
        kind: 'carry',
        code: 'class Cellar {\n  void fetch() { throw new IllegalStateException("dark"); }\n}\ntry {\n  new Cellar().fetch();\n  System.out.println("apple cake");\n} catch (IllegalStateException no) {\n  System.out.println("too " + no.getMessage());\n}',
        stops: [
          { line: 2, pick: 'road' },
          { line: 8, pick: 'value' },
        ],
      },
      tell: ['Something goes wrong one floor down. Who hears about it?', 'It flew up past the cake, into the first net with its name.'],
      scrap: {
        code: 'class Stuck extends Exception {\n  Stuck(String door) { super(door); }\n}\nclass Door {\n  void push(int snow) throws Stuck {\n    if (snow > 50) throw new Stuck("kitchen door");\n    System.out.println("open");\n  }\n}\ntry { new Door().push(80); }\ncatch (Stuck s) { System.out.println(s.getMessage()); }',
        notes: [
          'Burnt is burnt, but I want to know who it was. So my trouble gets a name of its own.',
          '`throws` in the first line warns whoever calls. `throw`, one letter less, is the moment it happens.',
          'void carry(int amps) throws ___ {\n  if (amps > 10) throw new ___("___");\n\n} catch (___ gone) {',
        ],
      },
      deep: '`extends Exception` makes a kind of trouble of your own, and it is a strict one. A line that may end in it has to say so with `throws` or help at once with `catch`. Otherwise the program does not even start. `IllegalStateException` is of the other sort, the one nobody has to announce. In Saltwick there was only that sort.',
      done: 'Farewell, Gustav. Welcome, Gustav the Second.',
    },
    {
      uses: { '67.catch.finally': 1, '67.fail.throw': 0.3 },
      task: {
        mode: 'body',
        starter: bench(`    ${blow}\n    ${flow}\n    ${off}`),
        checks: [
          { setup: 'int amps = 6;', want: 'switch on\n~~~~~~\nswitch off' },
          { setup: 'int amps = 15;', want: 'switch on\nswitch off\ntick' },
          { setup: 'int amps = 10;', want: 'switch on\n~~~~~~~~~~\nswitch off' },
          { setup: 'int amps = 11;', want: 'switch on\nswitch off\ntick' },
        ],
        answers: [
          bench(`    try {\n      ${blow}\n      ${flow}\n    } finally {\n      ${off}\n    }`),
          bench(`    if (amps > 10) {\n      ${off}\n      throw new IllegalStateException("tick");\n    }\n    ${flow}\n    ${off}`),
        ],
        wrong: [
          { code: bench(`    try {\n      ${blow}\n      ${flow}\n    } catch (IllegalStateException no) {\n    }\n    ${off}`), slip: 'swallows the trouble, and nobody outside hears a tick' },
          { code: bench(`    try {\n      ${blow}\n      ${flow}\n      ${off}\n    } finally {\n      ${off}\n    }`), slip: 'switches off twice when all goes well' },
          { code: bench(`    ${blow}\n    ${flow}`, 'try { new Bench().test(amps); }\ncatch (IllegalStateException no) {\n  System.out.println(no.getMessage());\n} finally {\n  System.out.println("switch off");\n}'), slip: 'switches off only after the bad news has gone around' },
        ],
      },
      ask: 'I ran to say goodbye. The switch? What about the switch?',
      job: 'After `switch on` there has to be a `switch off`, even when the `amps` are too many and the fuse goes. Mend `test`. The trouble still flies on to whoever called, but only after that.',
      given: { amps: 'what runs through on the bench' },
      opener: {
        kind: 'leap',
        code: 'class Cook {\n  String taste() {\n    try { return "salty"; }\n    finally { System.out.println("lid on"); }\n  }\n}\nSystem.out.println(new Cook().taste());',
        planks: ['salty', 'salty\nlid on', 'lid on\nsalty'],
        right: 2,
        why: 'The lid goes on before anybody leaves, even with the answer in hand.',
      },
      tell: ['`return` means that I leave. Then there is a `finally`.', 'I was on my way out. `finally` still had its turn first.'],
      scrap: {
        code: 'int bowls = 0;\ntry {\n  System.out.println("stove on");\n  System.out.println(12 / bowls);\n} catch (ArithmeticException no) {\n  System.out.println("nobody eats");\n} finally {\n  System.out.println("stove off");\n}',
        notes: [
          'I wrote it as the last line. But when it blew, nobody ever got to the last line.',
          '`finally` stands behind a `try`. It comes with trouble and without, and even after a `return`.',
          'try {\n  if (___) throw ___;\n  ___\n} finally {\n  ___\n}',
        ],
      },
      deep: '`finally` runs when the `try` is over, however that went. All fine, something thrown, somebody said `return` in the middle, it makes no difference. And it does not swallow the trouble. When it is done, that flies on to the next net. So it is the place for switches, doors and stoves.',
      done: 'Off. Then the tick. Then the tears. In that order.',
    },
    {
      uses: { '67.catch.order': 1, '67.child.extends': 0.4 },
      trap: '67.catch.write',
      task: {
        mode: 'body',
        starter: nets(''),
        checks: [
          { setup: 'int amps = 14;', want: 'new fuse' },
          { setup: 'int amps = 25;', want: 'sand' },
          { setup: 'int amps = 7;', want: '~~~~~~~' },
          { setup: 'int amps = 20;', want: 'new fuse' },
          { setup: 'int amps = 21;', want: 'sand' },
        ],
        answers: [
          nets('try {\n  new Wire().carry(amps);\n} catch (Burning b) {\n  System.out.println("sand");\n} catch (Blown b) {\n  System.out.println("new fuse");\n}'),
          nets('try {\n  new Wire().carry(amps);\n} catch (Blown b) {\n  if (b instanceof Burning) System.out.println("sand");\n  else System.out.println("new fuse");\n}'),
        ],
        wrong: [
          { code: nets('try {\n  new Wire().carry(amps);\n} catch (Blown b) {\n  System.out.println("new fuse");\n} catch (Burning b) {\n  System.out.println("sand");\n}'), slip: 'hangs the wide net on top, so nothing ever reaches the fine one' },
          { code: nets('try {\n  new Wire().carry(amps);\n} catch (Blown b) {\n  System.out.println("new fuse");\n}'), slip: 'brings a new fuse to a fire' },
          { code: nets('try {\n  new Wire().carry(amps);\n} catch (Burning b) {\n  System.out.println("sand");\n}'), slip: 'helps with the fire and forgets the ordinary ones' },
        ],
      },
      ask: 'Smoke in the wall. New fuse, or sand? Quick question.',
      job: 'Let a `Wire` carry the `amps`. When it was `Blown`, show `new fuse`. When it is `Burning`, which is a worse kind of `Blown`, show `sand` and nothing else.',
      given: { amps: 'what runs through the wall' },
      opener: {
        kind: 'argue',
        code: 'try {\n  if (amps > 9) throw new IllegalArgumentException();\n  System.out.println("fine");\n} catch (IllegalArgumentException no) {\n  System.out.println("fuse");\n} catch (RuntimeException no) {\n  System.out.println("anything");\n}',
        claim: 'When it blows, every net that fits gets its turn.',
        night: 'int amps = « »;',
        holds: '!got.equals("fuse")',
        proofs: ['12', '40'],
        why: 'One net, and it was over. The other one stayed empty.',
      },
      tell: ['Two nets, one below the other. Both of them would fit.', 'The first net that fits gets it. Then I am past them all.'],
      scrap: {
        code: 'class Late extends Exception {}\nclass Lost extends Late {}\ntry {\n  if (3 > 2) throw new Lost();\n  throw new Late();\n} catch (Lost l) {\n  System.out.println("go and look");\n} catch (Late l) {\n  System.out.println("wait a little");\n}',
        notes: [
          'The wide net on top catches everything. The fine one below it never gets a thing to do.',
          'Fine net first, wide one after. Swap them, and the program refuses to start. Quite right.',
          'try {\n  new Wire().carry(___);\n} catch (___ b) {\n  ___\n} catch (___ b) {\n  ___\n}',
        ],
      },
      deep: 'A `Burning` is a `Blown`, so both nets would fit. They are asked from the top, and the first one that fits gets it. So the special kind stands above the general one. Catch only what you can help with. Everything else may fly on, somebody further up may know more.',
      done: 'Sand. Never water. Ask my eyebrows.',
    },
  ],
  beacon: {
    uses: { '67.catch.own': 1, '67.array.each': 0.4, '67.make.this': 0.4 },
    task: {
      mode: 'body',
      starter: five('', ''),
      checks: [
        { setup: 'int[] loads = {5, 13, 8};', want: '~~~~~\n3 too many\n~~~~~~~~' },
        { setup: 'int[] loads = {22};', want: '12 too many' },
        { setup: 'int[] loads = {11, 10};', want: '1 too many\n~~~~~~~~~~' },
        { setup: 'int[] loads = {30, 3, 19, 6};', want: '20 too many\n~~~\n9 too many\n~~~~~~' },
      ],
      answers: [
        five(over, each),
        five('class Blown extends Exception {\n  Blown(int over) { super("" + over); }\n}', 'Wire wire = new Wire();\nfor (int load : loads) {\n  try {\n    wire.carry(load);\n  } catch (Blown b) {\n    System.out.println(b.getMessage() + " too many");\n  }\n}'),
      ],
      wrong: [
        { code: five(over, 'try {\n  for (int load : loads) new Wire().carry(load);\n} catch (Blown b) {\n  System.out.println(b.over + " too many");\n}'), slip: 'stops at the first burnt fuse and leaves the others in the dark' },
        { code: five('class Blown extends Exception {\n  int over;\n  Blown(int over) { over = over; }\n}', each), slip: 'hands the number to itself, so every fuse says zero' },
        { code: five('class Blown {\n  final int over;\n  Blown(int over) { this.over = over; }\n}', each), slip: 'makes a thing that nobody can throw' },
      ],
    },
    ask: 'All wires at once tonight. Do not stop when one goes.',
    job: 'Write `Blown`, which remembers by how much it was too much. Then send each of the `loads` down a `Wire`. Where the fuse goes, show for example `3 too many`, and go on.',
    given: { loads: 'amps for each wire' },
    done: 'Three too many. That was Bertha. She never says no.',
  },
  returns: [
    {
      who: 'A night printer',
      uses: { '67.catch.own': 1, '67.docs.parse': 0.5 },
      task: {
        mode: 'body',
        starter: press(''),
        checks: [
          { setup: 'String said = "8";', want: '8' },
          { setup: 'String said = "a few";', want: 'stopped. For input string: "a few"' },
          { setup: 'String said = "4x";', want: 'stopped. For input string: "4x"' },
          { setup: 'String said = "16";', want: '16' },
        ],
        answers: [
          press('    try {\n      return Integer.parseInt(said);\n    } catch (NumberFormatException no) {\n      throw new Stopped(no);\n    }'),
          press('    int n;\n    try { n = Integer.parseInt(said); }\n    catch (NumberFormatException why) { throw new Stopped(why); }\n    return n;'),
        ],
        wrong: [
          { code: press('    try {\n      return Integer.parseInt(said);\n    } catch (NumberFormatException no) {\n      throw new Stopped(new Exception("no idea"));\n    }'), slip: 'throws the first trouble away, and now nobody has an idea' },
          { code: press('    return Integer.parseInt(said);'), slip: 'lets the small trouble fly out under its own name' },
          { code: press('    try {\n      return Integer.parseInt(said);\n    } catch (NumberFormatException no) {\n      return 0;\n    }'), slip: 'prints a newspaper with no pages and says nothing' },
        ],
      },
      ask: 'It stopped. Fine. But why? Nobody ever writes down why.',
      job: 'Write `pages`. It makes a number out of what they `said`. When that cannot be done, throw a `Stopped` and hand it the first trouble, so that it can say `why`.',
      given: { said: 'how many pages, they say' },
      done: 'A few. He told my machine a few. I see.',
    },
    {
      who: 'An old locksmith',
      uses: { '67.catch.order': 1, '67.array.edge': 0.4 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] keys = {"barn", "boat"};\nString pick = "1";', want: 'boat' },
          { setup: 'String[] keys = {"barn", "boat"};\nString pick = "2";', want: 'no such key' },
          { setup: 'String[] keys = {"barn", "boat"};\nString pick = "red";', want: 'no such key' },
          { setup: 'String[] keys = {"attic", "gate", "safe"};\nString pick = "0";', want: 'attic' },
          { setup: 'String[] keys = {"attic"};\nString pick = "-1";', want: 'no such key' },
        ],
        answers: [
          'try {\n  int hook = Integer.parseInt(pick);\n  System.out.println(keys[hook]);\n} catch (NumberFormatException\n    | ArrayIndexOutOfBoundsException no) {\n  System.out.println("no such key");\n}',
          'try {\n  System.out.println(keys[Integer.parseInt(pick)]);\n} catch (NumberFormatException no) {\n  System.out.println("no such key");\n} catch (ArrayIndexOutOfBoundsException no) {\n  System.out.println("no such key");\n}',
        ],
        wrong: [
          { code: 'try {\n  System.out.println(keys[Integer.parseInt(pick)]);\n} catch (NumberFormatException no) {\n  System.out.println("no such key");\n}', slip: 'knows what to do with a word, and not with a hook that is not there' },
          { code: 'int hook = Integer.parseInt(pick);\ntry {\n  System.out.println(keys[hook]);\n} catch (ArrayIndexOutOfBoundsException no) {\n  System.out.println("no such key");\n}', slip: 'reads the note before the net is up' },
          { code: 'try {\n  System.out.println(keys[Integer.parseInt(pick) - 1]);\n} catch (RuntimeException no) {\n  System.out.println("no such key");\n}', slip: 'counts the hooks from one, and they start at zero' },
        ],
      },
      ask: 'They write the hook on a note. I cannot read half.',
      job: 'The `keys` hang on hooks that count from `0`, and the note `pick` names a hook. Show its key. For a hook that is not there, or no number at all, show `no such key`.',
      given: { keys: 'what hangs on each hook', pick: 'what the note says' },
      done: 'The boat. He had no boat. He has one now.',
    },
    {
      who: 'A patient fisherman',
      uses: { '67.catch.write': 1, '67.loop.for': 0.6 },
      task: {
        mode: 'body',
        starter: motor(''),
        checks: [
          { setup: 'int needs = 3;', want: 'brumm after 3' },
          { setup: 'int needs = 9;', want: 'row' },
          { setup: 'int needs = 1;', want: 'brumm after 1' },
          { setup: 'int needs = 5;', want: 'brumm after 5' },
          { setup: 'int needs = 6;', want: 'row' },
        ],
        answers: [
          motor('String end = "row";\nfor (int i = 1; i <= 5; i++) {\n  try {\n    motor.pull();\n    end = "brumm after " + i;\n    break;\n  } catch (Cold no) { }\n}\nSystem.out.println(end);'),
          motor('int tries = 0;\nboolean runs = false;\nwhile (tries < 5 && !runs) {\n  tries++;\n  try {\n    motor.pull();\n    runs = true;\n  } catch (Cold no) { }\n}\nif (runs) System.out.println("brumm after " + tries);\nelse System.out.println("row");'),
        ],
        wrong: [
          { code: motor('try {\n  for (int i = 1; i <= 5; i++) {\n    motor.pull();\n    System.out.println("brumm after " + i);\n    break;\n  }\n} catch (Cold no) {\n  System.out.println("row");\n}'), slip: 'pulls once, and rows' },
          { code: motor('String end = "row";\nfor (int i = 1; i < 5; i++) {\n  try {\n    motor.pull();\n    end = "brumm after " + i;\n    break;\n  } catch (Cold no) { }\n}\nSystem.out.println(end);'), slip: 'gives up one pull too early' },
          { code: motor('for (int i = 1; i <= 5; i++) {\n  try {\n    motor.pull();\n    System.out.println("brumm after " + i);\n  } catch (Cold no) { }\n}'), slip: 'goes on pulling at a motor that runs, and never rows' },
        ],
      },
      ask: 'Five pulls I give it. Then I row, and I complain.',
      job: '`pull` throws a `Cold` until the motor has had as many pulls as it `needs`. Pull up to `5` times. As soon as it runs, show for example `brumm after 3`. If it never does, show `row`.',
      given: { needs: 'the pull on which it starts' },
      done: 'Brumm. Three. My father always needed four.',
    },
  ],
}
