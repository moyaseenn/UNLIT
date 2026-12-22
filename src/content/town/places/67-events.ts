import type { Place } from '../../town'

const bell = `class Bell {
  private final List<Runnable> wires = new ArrayList<>();
  void wire(Runnable job) { wires.add(job); }
  void ring() { for (Runnable job : wires) job.run(); }
}
`
const door = (one: string, two: string, ring = 'door.ring();'): string => `${bell}Bell door = new Bell();
door.wire(${one});
door.wire(${two});
System.out.println("quiet");
for (int i = 0; i < times; i++) ${ring}`

const cord = (lamp: string): string => `${bell}Bell cord = new Bell();
${lamp}
for (int i = 0; i < pulls; i++) cord.ring();`

const board = (wires: string): string => `List<Runnable> board = new ArrayList<>();
${wires}
for (int pull : pulls) board.get(pull).run();`

const night = (parts: string): string => `Map<String, Runnable> wires = new HashMap<>();
${parts}
for (String event : night) wires.get(event).run();`

const safe = (inside: string): string => `class Safe {
  private String typed = "";
  void press(String key) {
${inside}
  }
}
Safe safe = new Safe();
for (String key : keys) safe.press(key);`

export const place: Place = {
  id: '67-events',
  name: 'The Bell Wires',
  kind: "bell hanger's shop",
  features: ['a board with a bell for every room, each on a curly spring', 'wires along the ceiling, through the walls and out to the street', 'a cat with cotton wool in its ears'],
  alive: 'one wire is pulled, a bell nods on its spring, and the next one answers',
  gift: 'music',
  owner: { name: 'Nilufar', look: { build: 'small', head: 'braid', extra: 'toolbelt' }, habit: 'jumps whenever anything rings' },
  idea: 'Hang up now what should happen later',
  arrive: 'Please do not touch the... ah! There. Now I jumped.',
  lit: 'Ah! It lit. I mean, good. Ah! Still lit.',
  another: {
    code: night('int[] swing = {0};\nwires.put("ring", () -> swing[0] = 3);\nwires.put("tick", () -> {\n  boolean moves = swing[0] > 0;\n  System.out.println(moves ? "~".repeat(swing[0]--) : "still");\n});'),
    line: 2,
    says: 'I kept the swing in a tiny box. No class. The box stays, so I may.',
  },
  floors: [
    {
      uses: { '67.event.handler': 1, '67.rule.lambda': 0.5 },
      task: {
        mode: 'body',
        frame: door('«() -> System.out.println("lamp on")»', '«() -> System.out.println("kettle on")»', '«door.ring()»;'),
        checks: [
          { setup: 'int times = 1;', want: 'quiet\nlamp on\nkettle on' },
          { setup: 'int times = 2;', want: 'quiet\nlamp on\nkettle on\nlamp on\nkettle on' },
          { setup: 'int times = 0;', want: 'quiet' },
          { setup: 'int times = 3;', want: 'quiet\nlamp on\nkettle on\nlamp on\nkettle on\nlamp on\nkettle on' },
        ],
        answers: [
          door('() -> System.out.println("lamp on")', '() -> System.out.println("kettle on")'),
          door('() -> { System.out.println("lamp on"); }', '() -> { System.out.println("kettle on"); }'),
        ],
        wrong: [
          { code: door('System.out.println("lamp on")', 'System.out.println("kettle on")'), slip: 'does it at once and hangs up nothing at all' },
          { code: door('() -> System.out.println("lamp on")', '() -> System.out.println("kettle on")', 'new Bell().ring();'), slip: 'rings a new bell, and no wire hangs on that one' },
          { code: door('() -> System.out.println("kettle on")', '() -> System.out.println("lamp on")'), slip: 'hangs them the other way round, and they go in the order they hang' },
        ],
      },
      ask: 'When the door rings, lamp on, kettle on. Then I sit.',
      job: 'Hang two wires on the `door` bell. The first says `lamp on`, the second `kettle on`. Until somebody rings, all is `quiet`. Then let the last line `ring` the bell as many `times` as there are guests.',
      given: { times: 'how many guests come' },
      opener: {
        kind: 'carry',
        code: 'Runnable knock = () -> System.out.println("who is it");\nSystem.out.println("rain");\nknock.run();\nSystem.out.println("nobody");\nknock.run();',
        stops: [
          { line: 3, pick: 'road' },
          { line: 1, visit: 3, pick: 'value' },
        ],
      },
      tell: ['A `Runnable` is something to do later. It sits there and waits.', 'Three times on line one. The first time I only picked it up.'],
      scrap: {
        code: 'List<Runnable> jobs = new ArrayList<>();\njobs.add(() -> System.out.println("feed the cat"));\njobs.add(() -> System.out.println("sleep"));\nSystem.out.println(jobs.size() + " jobs");\nfor (Runnable job : jobs) job.run();',
        notes: [
          'I once lit the lamp while hanging up its wire. It is not the same thing at all.',
          'In front of what should happen later goes `() ->`. Empty brackets, because a bell brings nothing along.',
          'door.wire(() -> ___);\ndoor.wire(() -> ___);\n\nfor (int i = 0; i < times; i++) door.___;',
        ],
      },
      deep: 'You do not stand at the door and ask every second whether somebody is there. You hang up a wire and go away. The bell keeps a list of what hangs on it, and when it rings, it runs them all, in order. In a program with windows the bell is a button, and `wire` is called `addActionListener`.',
      done: 'Lamp, kettle. I only jumped twice. Progress.',
    },
    {
      uses: { '67.event.state': 1, '67.class.fields': 0.5, '67.number.rest': 0.4 },
      task: {
        mode: 'body',
        starter: cord(''),
        checks: [
          { setup: 'int pulls = 2;', want: '(o)\n(O)' },
          { setup: 'int pulls = 4;', want: '(o)\n(O)\n(.)\n(o)' },
          { setup: 'int pulls = 1;', want: '(o)' },
          { setup: 'int pulls = 6;', want: '(o)\n(O)\n(.)\n(o)\n(O)\n(.)' },
          { setup: 'int pulls = 0;', want: '' },
        ],
        answers: [
          cord('class Lamp {\n  private int step = 0;\n  void pull() {\n    step = (step + 1) % 3;\n    String[] glow = {"(.)", "(o)", "(O)"};\n    System.out.println(glow[step]);\n  }\n}\nLamp lamp = new Lamp();\ncord.wire(() -> lamp.pull());'),
          cord('int[] step = {0};\ncord.wire(() -> {\n  step[0]++;\n  if (step[0] == 1) System.out.println("(o)");\n  if (step[0] == 2) System.out.println("(O)");\n  if (step[0] == 3) {\n    System.out.println("(.)");\n    step[0] = 0;\n  }\n});'),
        ],
        wrong: [
          { code: cord('cord.wire(() -> {\n  int step = 0;\n  step++;\n  if (step == 1) System.out.println("(o)");\n  if (step == 2) System.out.println("(O)");\n  if (step == 3) System.out.println("(.)");\n});'), slip: 'starts at zero on every pull and never gets past dim' },
          { code: cord('int step = 0;\ncord.wire(() -> {\n  step = (step + 1) % 3;\n  System.out.println(step);\n});'), slip: 'changes a bare name from outside, and a lambda may only look at those' },
          { code: cord('class Lamp {\n  private int step = 0;\n  void pull() {\n    step++;\n    String[] glow = {"(.)", "(o)", "(O)"};\n    System.out.println(glow[step]);\n  }\n}\nLamp lamp = new Lamp();\ncord.wire(() -> lamp.pull());'), slip: 'goes brighter and brighter, and after bright there is nothing' },
        ],
      },
      ask: 'One cord. Dim, bright, off. Dim again. It has to remember.',
      job: 'The first pull on the `cord` makes the lamp dim, `(o)`, the second bright, `(O)`, the third puts it out, `(.)`. Then it starts over. Show it after each of the `pulls`.',
      given: { pulls: 'how often somebody pulls' },
      opener: {
        kind: 'point',
        code: 'Runnable drop = () -> {\n  int drops = 0;\n  drops++;\n  System.out.println(drops + " in the bucket");\n};\ndrop.run();\ndrop.run();',
        line: 2,
        want: '1 in the bucket\n2 in the bucket',
        ask: 'Second drop, still one. Which line keeps forgetting?',
        why: 'The counter is made new on every run. It has to live outside.',
      },
      tell: ['Between two drops nothing of mine stays. Whatever I made in there is gone.', 'What should last from ring to ring goes into a thing that lasts.'],
      scrap: {
        code: 'class Door {\n  private boolean open = false;\n  void push() {\n    open = !open;\n    System.out.println(open ? "open" : "shut");\n  }\n}\nDoor door = new Door();\nRunnable push = () -> door.push();\npush.run();\npush.run();',
        notes: [
          'It was dim. I pulled, and it was dim. I pulled again. The lamp had the memory of a fly.',
          'A field in a class stays where it is between two pulls. The rest of three goes round and round.',
          'class Lamp {\n  private int step = ___;\n  void pull() {\n    step = (step + ___) % ___;\n    ___\n  }\n}',
        ],
      },
      deep: 'The same pull means something else every time, and that depends on what came before. That memory is called state. It lives in a field, not inside the handler, where everything is new at each ring. And a lambda may read the names around it, but not change them. That is why the number sits inside a thing that you can ask.',
      done: 'Dim, bright, off. I like dim. Dim does not startle.',
    },
    {
      uses: { '67.event.short': 1, '67.rack.make': 0.4, '67.array.walk': 0.4 },
      trap: '67.rule.lambda',
      task: {
        mode: 'body',
        starter: board(''),
        checks: [
          { setup: 'String[] rooms = {"attic", "bath", "cellar"};\nint[] pulls = {2, 0};', want: 'cellar ~~~\nattic ~' },
          { setup: 'String[] rooms = {"attic", "bath"};\nint[] pulls = {1, 1, 0};', want: 'bath ~~\nbath ~~\nattic ~' },
          { setup: 'String[] rooms = {"hall"};\nint[] pulls = {0};', want: 'hall ~' },
          { setup: 'String[] rooms = {"a", "b", "c", "d", "e"};\nint[] pulls = {4, 2, 3};', want: 'e ~~~~~\nc ~~~\nd ~~~~' },
        ],
        answers: [
          board('for (int i = 0; i < rooms.length; i++) {\n  String sound = rooms[i] + " " + "~".repeat(i + 1);\n  board.add(() -> System.out.println(sound));\n}'),
          board('String wave = "";\nfor (String room : rooms) {\n  wave += "~";\n  String mine = wave;\n  board.add(() -> System.out.println(room + " " + mine));\n}'),
        ],
        wrong: [
          { code: board('for (int i = 0; i < rooms.length; i++)\n  board.add(() ->\n    System.out.println(rooms[i] + " " + "~".repeat(i + 1)));'), slip: 'ties the wire to a number that keeps changing, and that is refused' },
          { code: board('for (int i = 0; i < rooms.length; i++)\n  board.add(() ->\n    System.out.println(rooms[pulls[0]] + " " + "~".repeat(pulls[0] + 1)));'), slip: 'hangs up the same wire for every room' },
          { code: board('for (String room : rooms)\n  board.add(() -> System.out.println(room + " ~"));'), slip: 'gives them all the same sound, and she runs to the wrong room' },
        ],
      },
      ask: 'Every room gets a wire. I will not hang them singly.',
      job: 'Hang a wire on the `board` for each of the `rooms`. Pulled, it says its room and hums, the first one `~`, the second `~~`, and so on. The last line does the `pulls`.',
      given: { rooms: 'a wire for each of them', pulls: 'which wires get pulled' },
      opener: {
        kind: 'toy',
        code: 'List<Runnable> board = new ArrayList<>();\nboard.add(() -> System.out.println("ding"));\nboard.add(() -> System.out.println("dong"));\nboard.get({{0|0,1}}).run();\nboard.get({{0|0,1}}).run();\nboard.get({{1|0,1}}).run();',
        goal: 'dong\nding\ndong',
        ask: 'Three pulls. I want dong, ding, dong. Set them.',
      },
      tell: ['Two wires on a board, each with a number. Pull one and see.', 'They look the same from here. What each one knows it took along.'],
      scrap: {
        code: 'List<Runnable> frogs = new ArrayList<>();\nfor (int size : new int[] {3, 1, 2}) {\n  String croak = "o".repeat(size);\n  frogs.add(() -> System.out.println("cr" + croak + "ak"));\n}\nfrogs.get(2).run();\nfrogs.get(0).run();',
        notes: [
          'Ten rooms, ten wires. I wrote ten classes. My wrist still talks to me about it.',
          'The `i` keeps changing, so a lambda may not hold it. Put what it needs into a new name.',
          'for (int i = 0; i < ___; i++) {\n  String sound = ___;\n  board.add(() -> System.out.println(___));\n}',
        ],
      },
      deep: 'A lambda takes along what it uses, and only if that never changes again. In Saltwick it looked at the name when it was run, and then all the wires said the last room. Here you are stopped before that happens. A new name inside the loop is a new one in every round, and that one it may keep.',
      done: 'Cellar! Why the cellar? Nobody is in the cellar.',
    },
  ],
  beacon: {
    uses: { '67.event.state': 1, '67.event.handler': 0.7, '67.map.own': 0.3 },
    task: {
      mode: 'body',
      starter: night(''),
      checks: [
        { setup: 'String[] night = {"ring", "tick", "tick"};', want: '~~~\n~~' },
        { setup: 'String[] night = {"tick", "ring", "tick", "tick", "tick", "tick"};', want: 'still\n~~~\n~~\n~\nstill' },
        { setup: 'String[] night = {"ring", "tick", "ring", "tick"};', want: '~~~\n~~~' },
        { setup: 'String[] night = {"ring", "ring", "tick", "tick"};', want: '~~~\n~~' },
        { setup: 'String[] night = {"tick", "tick"};', want: 'still\nstill' },
      ],
      answers: [
        night('class Pendulum {\n  private int swing = 0;\n  void ring() { swing = 3; }\n  void tick() {\n    if (swing == 0) System.out.println("still");\n    else System.out.println("~".repeat(swing--));\n  }\n}\nPendulum weight = new Pendulum();\nwires.put("ring", () -> weight.ring());\nwires.put("tick", () -> weight.tick());'),
        night('int[] swing = {0};\nwires.put("ring", () -> swing[0] = 3);\nwires.put("tick", () -> {\n  if (swing[0] == 0) System.out.println("still");\n  else {\n    System.out.println("~".repeat(swing[0]));\n    swing[0]--;\n  }\n});'),
      ],
      wrong: [
        { code: night('int[] swing = {0};\nwires.put("ring", () -> swing[0] += 3);\nwires.put("tick", () -> {\n  if (swing[0] == 0) System.out.println("still");\n  else System.out.println("~".repeat(swing[0]--));\n});'), slip: 'adds three on top, and no pendulum swings that wide' },
        { code: night('int[] swing = {0};\nwires.put("ring", () -> swing[0] = 3);\nwires.put("tick", () -> {\n  if (swing[0] == 0) System.out.println("still");\n  else System.out.println("~".repeat(--swing[0]));\n});'), slip: 'takes one away before anybody has looked' },
        { code: night('wires.put("ring", () -> System.out.println("~~~"));\nwires.put("tick", () -> System.out.println("still"));'), slip: 'shows something right away and remembers nothing' },
      ],
    },
    ask: 'It rang and I was asleep. But something is still swinging.',
    job: 'After a `ring` the pendulum swings `3` wide. A `tick` shows that, `~~~`, and then it swings one less, until a tick says `still`. Wire up both, and the last line plays the `night`.',
    given: { night: 'what happens, one after another' },
    done: 'Still swinging. So it was the lamp that rang. Ah!',
  },
  returns: [
    {
      who: 'A mountain shouter',
      uses: { '67.event.turn': 1, '67.rack.take': 0.5 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'int[] shouts = {3, 1};', want: 'ooo\no\noo\no' },
          { setup: 'int[] shouts = {2};', want: 'oo\no' },
          { setup: 'int[] shouts = {2, 3};', want: 'oo\nooo\no\noo\no' },
          { setup: 'int[] shouts = {1, 1, 1};', want: 'o\no\no' },
        ],
        answers: [
          'List<Integer> line = new ArrayList<>();\nfor (int loud : shouts) line.add(loud);\nwhile (!line.isEmpty()) {\n  int loud = line.remove(0);\n  System.out.println("o".repeat(loud));\n  if (loud > 1) line.add(loud - 1);\n}',
          'Deque<Integer> line = new ArrayDeque<>();\nfor (int loud : shouts) line.add(loud);\nwhile (line.size() > 0) {\n  int loud = line.poll();\n  System.out.println("o".repeat(loud));\n  if (loud > 1) line.addLast(loud - 1);\n}',
        ],
        wrong: [
          { code: 'for (int loud : shouts)\n  for (int echo = loud; echo > 0; echo--)\n    System.out.println("o".repeat(echo));', slip: 'lets the whole echo ring out before anybody else may shout' },
          { code: 'List<Integer> line = new ArrayList<>();\nfor (int loud : shouts) line.add(loud);\nwhile (!line.isEmpty()) {\n  int loud = line.remove(0);\n  System.out.println("o".repeat(loud));\n  if (loud > 1) line.add(0, loud - 1);\n}', slip: 'lets the echo push in at the front' },
          { code: 'List<Integer> line = new ArrayList<>();\nfor (int loud : shouts) line.add(loud);\nwhile (!line.isEmpty()) {\n  int loud = line.remove(0);\n  System.out.println("o".repeat(loud));\n  if (loud > 1) line.add(loud);\n  if (line.size() > 5) break;\n}', slip: 'sends the same shout back, and an echo gets quieter' },
        ],
      },
      ask: 'I shout, the mountain answers. But everyone has to wait their turn.',
      job: 'The `shouts` stand in a line. Take the first and show it as that many `o`. If it was louder than `1`, its echo, one quieter, goes to the end. Until nobody is left.',
      given: { shouts: 'how loud each one is' },
      done: 'The mountain had the last word. It always does.',
    },
    {
      who: 'A forgetful safe owner',
      uses: { '67.event.state': 1, '67.text.build': 0.4 },
      task: {
        mode: 'body',
        starter: safe(''),
        checks: [
          { setup: 'String code = "17";\nString[] keys = {"3", "1", "7"};', want: 'tock\ntock\nclick' },
          { setup: 'String code = "17";\nString[] keys = {"1", "1", "7", "1"};', want: 'tock\ntock\nclick\ntock' },
          { setup: 'String code = "5";\nString[] keys = {"5", "4", "5"};', want: 'click\ntock\nclick' },
          { setup: 'String code = "242";\nString[] keys = {"2", "4", "2", "4", "2"};', want: 'tock\ntock\nclick\ntock\nclick' },
        ],
        answers: [
          safe('    typed += key;\n    System.out.println(typed.endsWith(code) ? "click" : "tock");'),
          safe('    typed = typed + key;\n    int start = typed.length() - code.length();\n    if (start >= 0 && typed.substring(start).equals(code))\n      System.out.println("click");\n    else System.out.println("tock");'),
        ],
        wrong: [
          { code: safe('    typed += key;\n    System.out.println(typed.equals(code) ? "click" : "tock");'), slip: 'wants the right ones from the very first key, and never opens again' },
          { code: safe('    typed += key;\n    if (typed.equals(code)) System.out.println("click");\n    else System.out.println("tock");\n    if (!code.startsWith(typed)) typed = "";'), slip: 'throws a wrong key away and with it the start of a right one' },
          { code: safe('    System.out.println(code.contains(key) ? "click" : "tock");'), slip: 'opens for anybody who knows one number' },
        ],
      },
      ask: 'I press until it opens. The last ones were right, then.',
      job: 'After every one of the `keys` the safe says `tock`. But when the last ones pressed are exactly the `code`, it says `click`, no matter what came before. Write what happens on `press`.',
      given: { code: 'what opens it', keys: 'what gets pressed, in order' },
      done: 'Click. In there was a note with the number.',
    },
    {
      who: 'A dumbwaiter cook',
      uses: { '67.event.state': 1, '67.map.set': 0.5, '67.docs.parse': 0.4 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] presses = {"4", "2", "4", "go"};', want: '[2, 4]' },
          { setup: 'String[] presses = {"3", "go", "1", "2", "go"};', want: '[3]\n[1, 2]' },
          { setup: 'String[] presses = {"go"};', want: '[]' },
          { setup: 'String[] presses = {"5", "1", "go", "5", "go"};', want: '[1, 5]\n[5]' },
        ],
        answers: [
          'Set<Integer> floors = new TreeSet<>();\nfor (String press : presses) {\n  if (press.equals("go")) {\n    System.out.println(floors);\n    floors.clear();\n  } else floors.add(Integer.parseInt(press));\n}',
          'Set<Integer> floors = new TreeSet<>();\nfor (String press : presses) {\n  if (!press.equals("go")) {\n    floors.add(Integer.parseInt(press));\n    continue;\n  }\n  System.out.println(floors);\n  floors = new TreeSet<>();\n}',
        ],
        wrong: [
          { code: 'Set<Integer> floors = new TreeSet<>();\nfor (String press : presses) {\n  if (press.equals("go")) System.out.println(floors);\n  else floors.add(Integer.parseInt(press));\n}', slip: 'drives to yesterday again, because nobody wiped the board' },
          { code: 'List<Integer> floors = new ArrayList<>();\nfor (String press : presses) {\n  if (press.equals("go")) {\n    System.out.println(floors);\n    floors.clear();\n  } else floors.add(Integer.parseInt(press));\n}', slip: 'goes up, down and up again with the same soup' },
          { code: 'Set<String> floors = new TreeSet<>();\nfor (String press : presses) {\n  floors.add(press);\n  if (press.equals("go")) {\n    System.out.println(floors);\n    floors.clear();\n  }\n}', slip: 'thinks that go is a floor as well' },
        ],
      },
      ask: 'Four, two, four. They press like woodpeckers. One trip only.',
      job: 'A number among the `presses` asks for a floor. With `go` the lift leaves. Show its stops from low to high, each only once, like `[2, 4]`. After that nobody has pressed anything yet.',
      given: { presses: 'the buttons, one by one' },
      done: 'Two, then four. The soup arrives as soup.',
    },
  ],
}
