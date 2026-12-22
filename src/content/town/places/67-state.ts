import type { Place } from '../../town'

export const place: Place = {
  id: '67-state',
  name: 'The Safe Maker',
  kind: 'locksmith’s workshop',
  features: ['a front made of nothing but small steel doors with dials', 'one door that is open, and behind it is another door', 'a spyhole at the height of a very small man'],
  alive: 'all the dials turn at once, stop, and one door opens a finger wide',
  gift: 'rope',
  owner: { name: 'Mr Quist', look: { build: 'small', head: 'hat', extra: 'glasses' }, habit: 'tells you that he has a secret' },
  idea: 'Keep a value inside and guard it',
  arrive: 'Psst. I have a secret. That was not it.',
  lit: 'Now everybody sees my door. Not what is behind it.',
  another: {
    code: 'class Safe {\n  private int coins, most;\n  void put(int n) {\n    coins += n;\n    if (coins > most) most = coins;\n  }\n  int take(int n) {\n    int before = coins;\n    coins = Math.max(0, coins - n);\n    return before - coins;\n  }\n  int most() { return most; }\n}\nSafe safe = new Safe();\nsafe.put(first);\nSystem.out.println(safe.take(wanted));\nsafe.put(second);\nSystem.out.println(safe.most());',
    line: 2,
    says: 'Numbers in a class begin at zero by themselves. So I did not write the zeros.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'class Box {\n  private int coins = 0;\n  void add(int n) { «           » }\n  int count() { «             » }\n}\nBox red = new Box();\nBox blue = «         »;\nred.add(first);\nred.add(second);\nblue.add(1);\nSystem.out.println(red.count());\nSystem.out.println(blue.count());',
        checks: [
          { setup: 'int first = 5;\nint second = 4;', want: '9\n1' },
          { setup: 'int first = 0;\nint second = 2;', want: '2\n1' },
          { setup: 'int first = 10;\nint second = 30;', want: '40\n1' },
        ],
        answers: ['class Box {\n  private int coins = 0;\n  void add(int n) { coins += n; }\n  int count() { return coins; }\n}\nBox red = new Box();\nBox blue = new Box();\nred.add(first);\nred.add(second);\nblue.add(1);\nSystem.out.println(red.count());\nSystem.out.println(blue.count());'],
        wrong: [
          { code: 'class Box {\n  private int coins = 0;\n  void add(int n) { coins = n; }\n  int count() { return coins; }\n}\nBox red = new Box();\nBox blue = new Box();\nred.add(first);\nred.add(second);\nblue.add(1);\nSystem.out.println(red.count());\nSystem.out.println(blue.count());', slip: 'throws the old coins out when new ones come in' },
          { code: 'class Box {\n  private int coins = 0;\n  void add(int n) { coins += n; }\n  int count() { return coins; }\n}\nBox red = new Box();\nBox blue = red;\nred.add(first);\nred.add(second);\nblue.add(1);\nSystem.out.println(red.count());\nSystem.out.println(blue.count());', slip: 'paints a second name on the same box' },
          { code: 'class Box {\n  private static int coins = 0;\n  void add(int n) { coins += n; }\n  int count() { return coins; }\n}\nBox red = new Box();\nBox blue = new Box();\nred.add(first);\nred.add(second);\nblue.add(1);\nSystem.out.println(red.count());\nSystem.out.println(blue.count());', slip: 'gives all the boxes one drawer to share' },
        ],
      },
      ask: 'A red box, a blue box. Neither knows about the other.',
      job: 'Finish the class `Box`. `add` puts `n` to the `coins`, `count` hands the `coins` back. `red` gets `first` and `second`. `blue` is a second box of its own and gets one coin.',
      given: { first: 'coins for the red box', second: 'more coins for the red box' },
      opener: {
        kind: 'leap',
        code: 'class Cat {\n  int naps = 0;\n}\nCat a = new Cat();\nCat b = new Cat();\na.naps = 5;\nSystem.out.println(a.naps + " " + b.naps);',
        planks: ['5 5', '5 0', '0 5'],
        right: 1,
        why: 'Two cats, two drawers. One nap does not make the other tired.',
      },
      tell: ['`new` makes a cat after the plan. Here that happens twice.', 'The class is only the plan. Each one made after it has its own.'],
      scrap: {
        code: 'class Bottle {\n  private int sips = 3;\n  void drink() { sips--; }\n  int left() { return sips; }\n}\nBottle mine = new Bottle();\nmine.drink();\nSystem.out.println(mine.left());',
        notes: [
          'No `self` here. Inside the class I say `coins`, and it is the drawer of the one I am in.',
          '`void add` does something and gives nothing back. `int count` gives a number back.',
          'void add(int n) { ___ += ___; }\nint count() { return ___; }',
        ],
      },
      deep: 'A class is a plan, as in Saltwick. The drawers stand on top, each with its kind and what it holds at first. Methods come below them. There is no `self` in the brackets and none in front of the name. Every `new Box()` builds one more box from the plan, with drawers of its own.',
      done: 'Nine and one. And neither of them talks.',
    },
    {
      task: {
        mode: 'body',
        starter: 'class Safe {\n  private int coins = 10;\n  boolean take(int n) {\n    \n  }\n  int count() { return coins; }\n}\nSafe safe = new Safe();\nSystem.out.println(safe.take(first));\nSystem.out.println(safe.take(second));\nSystem.out.println(safe.count());',
        checks: [
          { setup: 'int first = 4;\nint second = 7;', want: 'true\nfalse\n6' },
          { setup: 'int first = 10;\nint second = 1;', want: 'true\nfalse\n0' },
          { setup: 'int first = 11;\nint second = 3;', want: 'false\ntrue\n7' },
          { setup: 'int first = -5;\nint second = 2;', want: 'false\ntrue\n8' },
          { setup: 'int first = 0;\nint second = 10;', want: 'false\ntrue\n0' },
        ],
        answers: [
          'class Safe {\n  private int coins = 10;\n  boolean take(int n) {\n    if (n <= 0 || n > coins) {\n      return false;\n    }\n    coins -= n;\n    return true;\n  }\n  int count() { return coins; }\n}\nSafe safe = new Safe();\nSystem.out.println(safe.take(first));\nSystem.out.println(safe.take(second));\nSystem.out.println(safe.count());',
          'class Safe {\n  private int coins = 10;\n  boolean take(int n) {\n    boolean fine = n > 0 && n <= coins;\n    if (fine) {\n      coins -= n;\n    }\n    return fine;\n  }\n  int count() { return coins; }\n}\nSafe safe = new Safe();\nSystem.out.println(safe.take(first));\nSystem.out.println(safe.take(second));\nSystem.out.println(safe.count());',
        ],
        wrong: [
          { code: 'class Safe {\n  private int coins = 10;\n  boolean take(int n) {\n    coins -= n;\n    return coins >= 0;\n  }\n  int count() { return coins; }\n}\nSafe safe = new Safe();\nSystem.out.println(safe.take(first));\nSystem.out.println(safe.take(second));\nSystem.out.println(safe.count());', slip: 'says no and has given the coins away already' },
          { code: 'class Safe {\n  private int coins = 10;\n  boolean take(int n) {\n    if (n <= coins) {\n      coins -= n;\n      return true;\n    }\n    return false;\n  }\n  int count() { return coins; }\n}\nSafe safe = new Safe();\nSystem.out.println(safe.take(first));\nSystem.out.println(safe.take(second));\nSystem.out.println(safe.count());', slip: 'lets somebody take minus five, and the safe gets fuller' },
          { code: 'class Safe {\n  private int coins = 10;\n  boolean take(int n) {\n    if (n > 0 && n <= coins) {\n      coins -= n;\n      return true;\n    }\n  }\n  int count() { return coins; }\n}\nSafe safe = new Safe();\nSystem.out.println(safe.take(first));\nSystem.out.println(safe.take(second));\nSystem.out.println(safe.count());', slip: 'has an answer for honest people only' },
        ],
      },
      ask: 'It must say no. Politely. And then nothing may be missing.',
      job: 'Write `take(n)`. If `n` is above zero and that many `coins` are there, take them out and hand back `true`. Otherwise hand back `false` and leave everything as it is. The rest stands there already.',
      given: { first: 'what the first one wants', second: 'what the second one wants' },
      opener: {
        kind: 'point',
        code: 'class Safe { private int coins = 10; }\npublic class Main {\n  public static void main(String[] args) {\n    Safe safe = new Safe();\n    safe.coins = 0;\n    System.out.println("robbed");\n  }\n}',
        line: 5,
        want: 'robbed',
        ask: 'Somebody wants to reach in. Which line did I refuse?',
        why: '`private` means only the safe itself may touch `coins`.',
      },
      tell: ['There is a word in line 1 that makes me strict.', 'From outside you can only ask. The safe decides what happens.'],
      scrap: {
        code: 'class Jar {\n  private int jam = 3;\n  boolean spoon() {\n    if (jam == 0) {\n      return false;\n    }\n    jam--;\n    return true;\n  }\n}\nJar jar = new Jar();\nSystem.out.println(jar.spoon());',
        notes: [
          'First look, then take. If I take first and look then, it is too late to say no.',
          'All reasons for a no go into one question, with `||` between them. What comes after is the yes.',
          'if (n <= ___ || n > ___) {\n  return ___;\n}\ncoins -= ___;\nreturn ___;',
        ],
      },
      deep: 'In Saltwick a line under the name was a polite request to stay out. `private` is a lock. Whoever is outside cannot even say the name, and I refuse before the first line runs. So all changes go through the methods, and if something is wrong with the coins, you know where to look.',
      done: 'Yes, no, six left. He even said thank you.',
    },
    {
      task: {
        mode: 'body',
        starter: 'class Lock {\n  private int code = 7;\n  private int wrong = 0;\n  boolean open(int tried) {\n    \n  }\n}\nLock lock = new Lock();\nfor (int t : tries) {\n  System.out.println(lock.open(t));\n}',
        checks: [
          { setup: 'int[] tries = {1, 2, 7};', want: 'false\nfalse\ntrue' },
          { setup: 'int[] tries = {1, 2, 3, 7};', want: 'false\nfalse\nfalse\nfalse' },
          { setup: 'int[] tries = {1, 2, 7, 3, 4, 7};', want: 'false\nfalse\ntrue\nfalse\nfalse\ntrue' },
          { setup: 'int[] tries = {7, 7};', want: 'true\ntrue' },
          { setup: 'int[] tries = {9, 9, 9, 7, 7};', want: 'false\nfalse\nfalse\nfalse\nfalse' },
        ],
        answers: [
          'class Lock {\n  private int code = 7;\n  private int wrong = 0;\n  boolean open(int tried) {\n    if (wrong < 3 && tried == code) {\n      wrong = 0;\n      return true;\n    }\n    wrong++;\n    return false;\n  }\n}\nLock lock = new Lock();\nfor (int t : tries) {\n  System.out.println(lock.open(t));\n}',
          'class Lock {\n  private int code = 7;\n  private int wrong = 0;\n  boolean open(int tried) {\n    if (wrong == 3) return false;\n    if (tried != code) {\n      wrong++;\n      return false;\n    }\n    wrong = 0;\n    return true;\n  }\n}\nLock lock = new Lock();\nfor (int t : tries) {\n  System.out.println(lock.open(t));\n}',
        ],
        wrong: [
          { code: 'class Lock {\n  private int code = 7;\n  private int wrong = 0;\n  boolean open(int tried) {\n    if (wrong < 3 && tried == code) {\n      return true;\n    }\n    wrong++;\n    return false;\n  }\n}\nLock lock = new Lock();\nfor (int t : tries) {\n  System.out.println(lock.open(t));\n}', slip: 'never forgives the old mistakes after the right number came' },
          { code: 'class Lock {\n  private int code = 7;\n  private int wrong = 0;\n  boolean open(int tried) {\n    int wrong = 0;\n    if (tried != code) {\n      wrong++;\n    }\n    return wrong == 0;\n  }\n}\nLock lock = new Lock();\nfor (int t : tries) {\n  System.out.println(lock.open(t));\n}', slip: 'counts in a new drawer each time and forgets it at the door' },
          { code: 'class Lock {\n  private int code = 7;\n  private int wrong = 0;\n  boolean open(int tried) {\n    return tried == code;\n  }\n}\nLock lock = new Lock();\nfor (int t : tries) {\n  System.out.println(lock.open(t));\n}', slip: 'lets a thief try as long as he likes' },
        ],
      },
      ask: 'Three wrong guesses and it sulks. For ever. Like my brother.',
      job: '`open(tried)` hands back `true` if `tried` is the `code`, and forgets the mistakes. Otherwise it counts one more `wrong` and hands back `false`. After three wrong ones in a row it always says `false`.',
      given: { tries: 'numbers somebody dials' },
      opener: {
        kind: 'toy',
        code: 'class Door {\n  private int knocks = 0;\n  String knock() { knocks++; return "#".repeat(knocks); }\n}\nDoor door = new Door();\nfor (int i = 0; i < {{1|1..5}}; i++) {\n  System.out.println(door.knock());\n}',
        goal: '#\n##\n###\n####',
        ask: 'The door remembers. Make the last knock four wide.',
      },
      tell: ['Nobody tells the door the number. It keeps count by itself.', 'The same question can get another answer, because something inside has changed.'],
      scrap: {
        code: 'class Dog {\n  private int bored = 0;\n  String fetch() {\n    bored++;\n    if (bored > 2) {\n      return "no";\n    }\n    return "woof";\n  }\n}',
        notes: [
          'The count has to live in the class, next to the code. In the method it is new every time.',
          'Two things decide, how often it went wrong and what was tried. A right number clears the count.',
          'if (wrong < ___ && tried == ___) {\n  wrong = ___;\n  return true;\n}\n___++;\nreturn false;',
        ],
      },
      deep: 'What a thing remembers between two calls is called its state. A name you make inside a method is gone when the method ends. A drawer in the class stays as long as the thing itself. If you write `int wrong = 0;` inside the method again, you get a second drawer that hides the first one. That happens to everybody once.',
      done: 'Wrong, wrong, open. Do not tell anyone about the seven.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      starter: 'class Safe {\n  \n}\nSafe safe = new Safe();\nsafe.put(first);\nSystem.out.println(safe.take(wanted));\nsafe.put(second);\nSystem.out.println(safe.most());',
      checks: [
        { setup: 'int first = 5;\nint wanted = 3;\nint second = 4;', want: '3\n6' },
        { setup: 'int first = 5;\nint wanted = 9;\nint second = 4;', want: '5\n5' },
        { setup: 'int first = 0;\nint wanted = 2;\nint second = 1;', want: '0\n1' },
        { setup: 'int first = 10;\nint wanted = 10;\nint second = 10;', want: '10\n10' },
        { setup: 'int first = 8;\nint wanted = 1;\nint second = 0;', want: '1\n8' },
      ],
      answers: [
        'class Safe {\n  private int coins = 0;\n  private int most = 0;\n  void put(int n) {\n    coins += n;\n    most = Math.max(most, coins);\n  }\n  int take(int n) {\n    int out = Math.min(n, coins);\n    coins -= out;\n    return out;\n  }\n  int most() { return most; }\n}\nSafe safe = new Safe();\nsafe.put(first);\nSystem.out.println(safe.take(wanted));\nsafe.put(second);\nSystem.out.println(safe.most());',
        'class Safe {\n  private int coins;\n  private int most;\n  void put(int n) {\n    coins = coins + n;\n    if (coins > most) most = coins;\n  }\n  int take(int n) {\n    if (n > coins) n = coins;\n    coins = coins - n;\n    return n;\n  }\n  int most() { return most; }\n}\nSafe safe = new Safe();\nsafe.put(first);\nSystem.out.println(safe.take(wanted));\nsafe.put(second);\nSystem.out.println(safe.most());',
      ],
      wrong: [
        { code: 'class Safe {\n  private int coins = 0;\n  private int most = 0;\n  void put(int n) {\n    coins += n;\n    most += n;\n  }\n  int take(int n) {\n    int out = Math.min(n, coins);\n    coins -= out;\n    return out;\n  }\n  int most() { return most; }\n}\nSafe safe = new Safe();\nsafe.put(first);\nSystem.out.println(safe.take(wanted));\nsafe.put(second);\nSystem.out.println(safe.most());', slip: 'adds up all that ever went in, not what lay there at once' },
        { code: 'class Safe {\n  private int coins = 0;\n  private int most = 0;\n  void put(int n) {\n    coins += n;\n    most = Math.max(most, coins);\n  }\n  int take(int n) {\n    coins -= n;\n    return n;\n  }\n  int most() { return most; }\n}\nSafe safe = new Safe();\nsafe.put(first);\nSystem.out.println(safe.take(wanted));\nsafe.put(second);\nSystem.out.println(safe.most());', slip: 'hands out coins it does not have' },
      ],
    },
    ask: 'The big one. You build it. I will turn my back.',
    job: 'Write the class `Safe`. `put(n)` puts coins in. `take(n)` takes `n` out, or all if there are fewer, and hands back how many. `most()` hands back the most it ever held at once.',
    given: { first: 'coins on Monday', wanted: 'what somebody asks for', second: 'coins on Tuesday' },
    done: 'Six. That was the secret. Now you know it.',
  },
  returns: [
    {
      who: 'Two tea drinkers',
      task: {
        mode: 'body',
        starter: 'class Cup {\n  \n}\nCup mine = new Cup();\nCup yours = new Cup();\nfor (int i = 0; i < sips; i++) {\n  mine.drink();\n}\nSystem.out.println(mine.drink());\nSystem.out.println(yours.drink());',
        checks: [
          { setup: 'int sips = 4;', want: 'true\ntrue' },
          { setup: 'int sips = 5;', want: 'false\ntrue' },
          { setup: 'int sips = 0;', want: 'true\ntrue' },
          { setup: 'int sips = 9;', want: 'false\ntrue' },
        ],
        answers: ['class Cup {\n  private int tea = 5;\n  boolean drink() {\n    if (tea == 0) {\n      return false;\n    }\n    tea--;\n    return true;\n  }\n}\nCup mine = new Cup();\nCup yours = new Cup();\nfor (int i = 0; i < sips; i++) {\n  mine.drink();\n}\nSystem.out.println(mine.drink());\nSystem.out.println(yours.drink());'],
        wrong: [
          { code: 'class Cup {\n  private static int tea = 5;\n  boolean drink() {\n    if (tea == 0) {\n      return false;\n    }\n    tea--;\n    return true;\n  }\n}\nCup mine = new Cup();\nCup yours = new Cup();\nfor (int i = 0; i < sips; i++) {\n  mine.drink();\n}\nSystem.out.println(mine.drink());\nSystem.out.println(yours.drink());', slip: 'lets everybody drink from the same cup' },
          { code: 'class Cup {\n  private int tea = 5;\n  boolean drink() {\n    tea--;\n    return tea > 0;\n  }\n}\nCup mine = new Cup();\nCup yours = new Cup();\nfor (int i = 0; i < sips; i++) {\n  mine.drink();\n}\nSystem.out.println(mine.drink());\nSystem.out.println(yours.drink());', slip: 'leaves the last sip in the cup' },
        ],
      },
      ask: 'You had some of mine. No, you had some of mine.',
      job: 'Write the class `Cup`. A new one holds `5` sips of tea. `drink()` takes one and hands back `true`. When nothing is left it hands back `false`.',
      given: { sips: 'sips from my cup so far' },
      done: 'It is empty. And yours is full. I see.',
    },
    {
      who: 'A lamp presser',
      task: {
        mode: 'body',
        starter: 'class Lamp {\n  \n}\nLamp lamp = new Lamp();\nfor (int i = 0; i < times; i++) {\n  lamp.press();\n}\nSystem.out.println(lamp.look());',
        checks: [
          { setup: 'int times = 1;', want: 'ON' },
          { setup: 'int times = 2;', want: 'OFF' },
          { setup: 'int times = 0;', want: 'OFF' },
          { setup: 'int times = 7;', want: 'ON' },
        ],
        answers: ['class Lamp {\n  private boolean on = false;\n  void press() { on = !on; }\n  String look() {\n    if (on) {\n      return "ON";\n    }\n    return "OFF";\n  }\n}\nLamp lamp = new Lamp();\nfor (int i = 0; i < times; i++) {\n  lamp.press();\n}\nSystem.out.println(lamp.look());', 'class Lamp {\n  private int count = 0;\n  void press() { count++; }\n  String look() { return count % 2 == 1 ? "ON" : "OFF"; }\n}\nLamp lamp = new Lamp();\nfor (int i = 0; i < times; i++) {\n  lamp.press();\n}\nSystem.out.println(lamp.look());'],
        wrong: [
          { code: 'class Lamp {\n  private boolean on = false;\n  void press() { on = true; }\n  String look() { return on ? "ON" : "OFF"; }\n}\nLamp lamp = new Lamp();\nfor (int i = 0; i < times; i++) {\n  lamp.press();\n}\nSystem.out.println(lamp.look());', slip: 'can switch the light on and never off again' },
          { code: 'class Lamp {\n  void press() { boolean on = true; }\n  String look() { return "OFF"; }\n}\nLamp lamp = new Lamp();\nfor (int i = 0; i < times; i++) {\n  lamp.press();\n}\nSystem.out.println(lamp.look());', slip: 'forgets the light as soon as the finger is gone' },
        ],
      },
      ask: 'I pressed it a few times. Now I am not sure.',
      job: 'Write the class `Lamp`. A new lamp is dark. `press()` turns it on if it was off, and off if it was on. `look()` hands back `ON` or `OFF`.',
      given: { times: 'how often he pressed' },
      done: 'On. I could have looked up, I suppose.',
    },
    {
      who: 'A frog keeper',
      task: {
        mode: 'body',
        starter: 'class Frog {\n  \n}\nFrog frog = new Frog();\nfor (int j : jumps) {\n  frog.jump(j);\n}\nSystem.out.println(frog.place());',
        checks: [
          { setup: 'int[] jumps = {4, 9, -3};', want: '7' },
          { setup: 'int[] jumps = {-2, 5};', want: '5' },
          { setup: 'int[] jumps = {};', want: '0' },
          { setup: 'int[] jumps = {10, 1, 1, -10};', want: '0' },
          { setup: 'int[] jumps = {3, 3, 3};', want: '9' },
        ],
        answers: ['class Frog {\n  private int at = 0;\n  void jump(int n) {\n    at = Math.max(0, Math.min(10, at + n));\n  }\n  int place() { return at; }\n}\nFrog frog = new Frog();\nfor (int j : jumps) {\n  frog.jump(j);\n}\nSystem.out.println(frog.place());', 'class Frog {\n  private int at = 0;\n  void jump(int n) {\n    at += n;\n    if (at < 0) at = 0;\n    if (at > 10) at = 10;\n  }\n  int place() { return at; }\n}\nFrog frog = new Frog();\nfor (int j : jumps) {\n  frog.jump(j);\n}\nSystem.out.println(frog.place());'],
        wrong: [
          { code: 'class Frog {\n  private int at = 0;\n  void jump(int n) { at += n; }\n  int place() { return Math.max(0, Math.min(10, at)); }\n}\nFrog frog = new Frog();\nfor (int j : jumps) {\n  frog.jump(j);\n}\nSystem.out.println(frog.place());', slip: 'lets the frog fly through the wall and only looks at the end' },
          { code: 'class Frog {\n  private int at = 0;\n  void jump(int n) {\n    if (at + n >= 0 && at + n <= 10) {\n      at += n;\n    }\n  }\n  int place() { return at; }\n}\nFrog frog = new Frog();\nfor (int j : jumps) {\n  frog.jump(j);\n}\nSystem.out.println(frog.place());', slip: 'does not let the frog jump at all when it would hit the wall' },
        ],
      },
      ask: 'He jumps against the wall. Every time. He is fine.',
      job: 'Write the class `Frog`. It starts at `0`. `jump(n)` moves it by `n`, but there are walls at `0` and `10`, and it stops there. `place()` hands back where it sits.',
      given: { jumps: 'every jump, in order' },
      done: 'Seven. He looks proud. He always looks like that.',
    },
  ],
}
