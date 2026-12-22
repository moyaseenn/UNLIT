import type { Place } from '../../town'

export const place: Place = {
  id: '67-driver',
  name: 'The Tram Works',
  kind: 'tram depot',
  features: ['a tram without a roof on four jacks', 'a wall of number plates, every one used only once', 'a brass lever with four notches by the door'],
  alive: 'the finished tram rolls out, stops at the door and gets its number',
  gift: 'tram',
  owner: { name: 'Josefa', look: { build: 'broad', head: 'cap', extra: 'toolbelt' }, habit: 'drives everything, chairs included' },
  idea: 'Give every new thing its own start',
  arrive: 'Hop on. This is a chair. It does six metres.',
  lit: 'Look at them roll. All of them. All mine.',
  another: {
    code: 'class Tram { int at = 0; }\nclass Driver {\n  private final String name;\n  private final Tram tram;\n  Driver(String name, Tram tram) {\n    this.name = name;\n    this.tram = tram;\n  }\n  void go(int n) { tram.at += n; }\n  @Override public String toString() { return name + " at " + tram.at; }\n}\nTram tram = new Tram();\nDriver early = new Driver("Ada", tram);\nDriver late = new Driver("Bo", tram);\nearly.go(first);\nlate.go(second);\nSystem.out.println(early + "\\n" + late);',
    line: 3,
    says: '`final` means a driver never changes trams. I like it when things are settled.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'class Tram {\n  private String name;\n  private int seats;\n  «                        » {\n    «                 »\n    «                   »\n  }\n  String sign() { return name + ", " + seats + " seats"; }\n}\nTram tram = new Tram(line, chairs);\nSystem.out.println(tram.sign());',
        checks: [
          { setup: 'String line = "Blue";\nint chairs = 40;', want: 'Blue, 40 seats' },
          { setup: 'String line = "Harbour";\nint chairs = 12;', want: 'Harbour, 12 seats' },
          { setup: 'String line = "7";\nint chairs = 0;', want: '7, 0 seats' },
        ],
        answers: ['class Tram {\n  private String name;\n  private int seats;\n  Tram(String name, int seats) {\n    this.name = name;\n    this.seats = seats;\n  }\n  String sign() { return name + ", " + seats + " seats"; }\n}\nTram tram = new Tram(line, chairs);\nSystem.out.println(tram.sign());'],
        wrong: [
          { code: 'class Tram {\n  private String name;\n  private int seats;\n  Tram(String name, int seats) {\n    name = name;\n    seats = seats;\n  }\n  String sign() { return name + ", " + seats + " seats"; }\n}\nTram tram = new Tram(line, chairs);\nSystem.out.println(tram.sign());', slip: 'hands the name to itself, and the tram never hears it' },
          { code: 'class Tram {\n  private String name;\n  private int seats;\n  void Tram(String name, int seats) {\n    this.name = name;\n    this.seats = seats;\n  }\n  String sign() { return name + ", " + seats + " seats"; }\n}\nTram tram = new Tram(line, chairs);\nSystem.out.println(tram.sign());', slip: 'puts void in front, so it is no longer how a tram begins' },
          { code: 'class Tram {\n  private String name;\n  private int seats;\n  Tram(String name, int seats) {\n    self.name = name;\n    self.seats = seats;\n  }\n  String sign() { return name + ", " + seats + " seats"; }\n}\nTram tram = new Tram(line, chairs);\nSystem.out.println(tram.sign());', slip: 'says self like in Saltwick, and nobody here has that name' },
        ],
      },
      ask: 'New tram. It gets its name before it gets its wheels.',
      job: 'Write what happens when a new `Tram` is made. It is called like the class, takes a `name` and the `seats`, and puts both into the drawers of the tram.',
      given: { line: 'the name of the new tram', chairs: 'how many chairs fit in' },
      opener: {
        kind: 'leap',
        code: 'class Key {\n  String name;\n  Key(String name) { name = name; }\n}\nKey k = new Key("attic");\nSystem.out.println(k.name);',
        planks: ['attic', 'null', 'name'],
        right: 1,
        why: 'Both times I saw the `name` in the brackets. The drawer stayed empty.',
      },
      tell: ['The part called `Key(…)` runs once, when a new key is made.', '`this.name` is the drawer. `name` alone is what came through the brackets.'],
      scrap: {
        code: 'class Cat {\n  private String name;\n  Cat(String name) {\n    this.name = name;\n  }\n  String call() { return name + ", psst"; }\n}\nCat cat = new Cat("Mole");\nSystem.out.println(cat.call());',
        notes: [
          'What was `__init__` in Saltwick has the name of the class here, and no kind in front, not even `void`.',
          'Two things have the same name. `this.` in front means the one that belongs to the tram.',
          'Tram(String name, int seats) {\n  this.___ = ___;\n  ___.seats = ___;\n}',
        ],
      },
      deep: 'This part is called the constructor. `new Tram("Blue", 40)` makes a tram with empty drawers and then runs it. An empty drawer for words holds `null`, which is nothing at all, and one for numbers holds `0`. Without `this.` the nearest name wins, and that is the one in the brackets.',
      done: 'Blue, forty seats. She even smells new.',
    },
    {
      task: {
        mode: 'body',
        starter: 'class Tram {\n  private String name;\n  private int notch = 0;\n  Tram(String name) { this.name = name; }\n  void faster() { if (notch < 4) notch++; }\n  \n}\nTram tram = new Tram(line);\nfor (int i = 0; i < pushes; i++) { tram.faster(); }\nSystem.out.println(tram);',
        checks: [
          { setup: 'String line = "Blue";\nint pushes = 2;', want: 'Blue ##--' },
          { setup: 'String line = "Harbour";\nint pushes = 0;', want: 'Harbour ----' },
          { setup: 'String line = "Night";\nint pushes = 9;', want: 'Night ####' },
          { setup: 'String line = "Seven";\nint pushes = 3;', want: 'Seven ###-' },
        ],
        answers: [
          'class Tram {\n  private String name;\n  private int notch = 0;\n  Tram(String name) { this.name = name; }\n  void faster() { if (notch < 4) notch++; }\n  public String toString() {\n    return name + " " + "#".repeat(notch) + "-".repeat(4 - notch);\n  }\n}\nTram tram = new Tram(line);\nfor (int i = 0; i < pushes; i++) { tram.faster(); }\nSystem.out.println(tram);',
          'class Tram {\n  private String name;\n  private int notch = 0;\n  Tram(String name) { this.name = name; }\n  void faster() { if (notch < 4) notch++; }\n  @Override\n  public String toString() {\n    String lever = "####----".substring(4 - notch, 8 - notch);\n    return name + " " + lever;\n  }\n}\nTram tram = new Tram(line);\nfor (int i = 0; i < pushes; i++) { tram.faster(); }\nSystem.out.println(tram);',
        ],
        wrong: [
          { code: 'class Tram {\n  private String name;\n  private int notch = 0;\n  Tram(String name) { this.name = name; }\n  void faster() { if (notch < 4) notch++; }\n  String toString() {\n    return name + " " + "#".repeat(notch) + "-".repeat(4 - notch);\n  }\n}\nTram tram = new Tram(line);\nfor (int i = 0; i < pushes; i++) { tram.faster(); }\nSystem.out.println(tram);', slip: 'whispers it, although everybody is allowed to ask for this one' },
          { code: 'class Tram {\n  private String name;\n  private int notch = 0;\n  Tram(String name) { this.name = name; }\n  void faster() { if (notch < 4) notch++; }\n  public void toString() {\n    System.out.println(name + " " + "#".repeat(notch) + "-".repeat(4 - notch));\n  }\n}\nTram tram = new Tram(line);\nfor (int i = 0; i < pushes; i++) { tram.faster(); }\nSystem.out.println(tram);', slip: 'shows it on the spot instead of handing the words back' },
          { code: 'class Tram {\n  private String name;\n  private int notch = 0;\n  Tram(String name) { this.name = name; }\n  void faster() { if (notch < 4) notch++; }\n  public String toString() {\n    return name + " " + "#".repeat(notch) + "-".repeat(notch);\n  }\n}\nTram tram = new Tram(line);\nfor (int i = 0; i < pushes; i++) { tram.faster(); }\nSystem.out.println(tram);', slip: 'draws as many empty notches as full ones' },
        ],
      },
      ask: 'I want to see how fast she is. Just by looking.',
      job: 'The lever has four notches. Write `toString()`, which hands back the name, a blank, a `#` for every notch that is in and a `-` for every notch that is not. After two pushes: `Blue ##--`.',
      given: { line: 'the name of the tram', pushes: 'pushes on the lever' },
      opener: {
        kind: 'point',
        code: 'class Cat {\n  String name = "Mole";\n  public String tostring() { return name; }\n}\nCat cat = new Cat();\nSystem.out.println(cat);',
        line: 3,
        want: 'Mole',
        ask: 'It should say Mole. Which line has a small mistake?',
        why: 'I call `toString`, with a big S. This one never hears me.',
      },
      tell: ['When I show a thing, I ask it for words first.', '`toString` is that answer. Without it, I show the class and some number.'],
      scrap: {
        code: 'class Candle {\n  private int wax = 5;\n  void burn() { wax--; }\n  @Override\n  public String toString() { return "i".repeat(wax); }\n}\nCandle c = new Candle();\nc.burn();\nSystem.out.println(c);',
        notes: [
          'It showed `Tram@` and a number. That is what I say about things that have not told me anything.',
          'It has to be `public String toString()`, letter by letter, and it hands words back. The rest is only gluing.',
          'public String toString() {\n  return ___ + " " + "#".repeat(___) + "-".repeat(___ - ___);\n}',
        ],
      },
      deep: '`@Override` above a method means that it takes the place of one that was there before. If the name is off by one letter, I refuse to start and tell you, instead of keeping silent. `toString` was there before, every thing has one. It is what `__str__` was in Saltwick.',
      done: 'Two notches in. That is my Sunday speed.',
    },
    {
      task: {
        mode: 'body',
        starter: 'class Tram {\n  private static int built = 0;\n  private int number;\n  \n}\nTram first = new Tram();\nTram last = first;\nfor (int i = 0; i < more; i++) { last = new Tram(); }\nSystem.out.println(first);\nSystem.out.println(last);',
        checks: [
          { setup: 'int more = 3;', want: '1 of 4\n4 of 4' },
          { setup: 'int more = 0;', want: '1 of 1\n1 of 1' },
          { setup: 'int more = 7;', want: '1 of 8\n8 of 8' },
          { setup: 'int more = 1;', want: '1 of 2\n2 of 2' },
        ],
        answers: [
          'class Tram {\n  private static int built = 0;\n  private int number;\n  Tram() {\n    built++;\n    number = built;\n  }\n  public String toString() { return number + " of " + built; }\n}\nTram first = new Tram();\nTram last = first;\nfor (int i = 0; i < more; i++) { last = new Tram(); }\nSystem.out.println(first);\nSystem.out.println(last);',
          'class Tram {\n  private static int built = 0;\n  private int number;\n  Tram() { number = ++built; }\n  @Override\n  public String toString() {\n    return number + " of " + built;\n  }\n}\nTram first = new Tram();\nTram last = first;\nfor (int i = 0; i < more; i++) { last = new Tram(); }\nSystem.out.println(first);\nSystem.out.println(last);',
        ],
        wrong: [
          { code: 'class Tram {\n  private static int built = 0;\n  private static int number;\n  Tram() {\n    built++;\n    number = built;\n  }\n  public String toString() { return number + " of " + built; }\n}\nTram first = new Tram();\nTram last = first;\nfor (int i = 0; i < more; i++) { last = new Tram(); }\nSystem.out.println(first);\nSystem.out.println(last);', slip: 'gives all the trams one number plate to share' },
          { code: 'class Tram {\n  private int built = 0;\n  private int number;\n  Tram() {\n    built++;\n    number = built;\n  }\n  public String toString() { return number + " of " + built; }\n}\nTram first = new Tram();\nTram last = first;\nfor (int i = 0; i < more; i++) { last = new Tram(); }\nSystem.out.println(first);\nSystem.out.println(last);', slip: 'lets every tram believe that it is the only one' },
        ],
      },
      ask: 'Every plate only once. And each one knows how many we are.',
      job: 'Every new `Tram` counts one more `built` and takes that as its `number`. Shown on the sign, a tram says its number and how many there are by now, like `1 of 4`.',
      given: { more: 'trams built after the first' },
      opener: {
        kind: 'toy',
        code: 'class Duck {\n  static int all = 0;\n  int mine = 0;\n  Duck() { all++; mine++; }\n}\nDuck d = new Duck();\nfor (int i = 1; i < {{1|1..6}}; i++) { d = new Duck(); }\nSystem.out.println(d.all + " " + d.mine);',
        goal: '5 1',
        ask: 'Five ducks. Every one counts itself only once.',
      },
      tell: ['Each duck adds one twice. Once for all, once for itself.', '`static` is one drawer for the whole class. The others come once per duck.'],
      scrap: {
        code: 'class Guest {\n  static int inside = 0;\n  String name;\n  Guest(String name) {\n    this.name = name;\n    inside++;\n  }\n}\nnew Guest("Ida");\nnew Guest("Bo");\nSystem.out.println(Guest.inside);',
        notes: [
          'One drawer hangs on the wall of the works, the other in the tram. I had both in the tram.',
          'When a new one is made, the wall counts up. The tram copies that number and keeps it for good.',
          'Tram() {\n  ___++;\n  number = ___;\n}',
        ],
      },
      deep: 'A drawer with `static` belongs to the class and exists once, however many things you make. That is also why your first tools had `static` in front. There was no object yet they could belong to. `main` is static for the same reason. When I start there, nothing has been made with `new`.',
      done: 'Number four. The first one looks a little proud.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      starter: 'class Tram { int at = 0; }\nclass Driver {\n  \n}\nTram tram = new Tram();\nDriver early = new Driver("Ada", tram);\nDriver late = new Driver("Bo", tram);\nearly.go(first);\nlate.go(second);\nSystem.out.println(early + "\\n" + late);',
      checks: [
        { setup: 'int first = 12;\nint second = 5;', want: 'Ada at 17\nBo at 17' },
        { setup: 'int first = 0;\nint second = 0;', want: 'Ada at 0\nBo at 0' },
        { setup: 'int first = 7;\nint second = -7;', want: 'Ada at 0\nBo at 0' },
        { setup: 'int first = 30;\nint second = 12;', want: 'Ada at 42\nBo at 42' },
      ],
      answers: [
        'class Tram { int at = 0; }\nclass Driver {\n  private String name;\n  private Tram tram;\n  Driver(String name, Tram tram) {\n    this.name = name;\n    this.tram = tram;\n  }\n  void go(int metres) { tram.at += metres; }\n  public String toString() { return name + " at " + tram.at; }\n}\nTram tram = new Tram();\nDriver early = new Driver("Ada", tram);\nDriver late = new Driver("Bo", tram);\nearly.go(first);\nlate.go(second);\nSystem.out.println(early + "\\n" + late);',
      ],
      wrong: [
        { code: 'class Tram { int at = 0; }\nclass Driver {\n  private String name;\n  private Tram tram;\n  Driver(String name, Tram tram) {\n    this.name = name;\n    this.tram = new Tram();\n  }\n  void go(int metres) { tram.at += metres; }\n  public String toString() { return name + " at " + tram.at; }\n}\nTram tram = new Tram();\nDriver early = new Driver("Ada", tram);\nDriver late = new Driver("Bo", tram);\nearly.go(first);\nlate.go(second);\nSystem.out.println(early + "\\n" + late);', slip: 'builds a private tram for everybody who gets on' },
        { code: 'class Tram { int at = 0; }\nclass Driver {\n  private String name;\n  private int at = 0;\n  Driver(String name, Tram tram) {\n    this.name = name;\n    this.at = tram.at;\n  }\n  void go(int metres) { at += metres; }\n  public String toString() { return name + " at " + at; }\n}\nTram tram = new Tram();\nDriver early = new Driver("Ada", tram);\nDriver late = new Driver("Bo", tram);\nearly.go(first);\nlate.go(second);\nSystem.out.println(early + "\\n" + late);', slip: 'remembers where the tram was and then walks beside it' },
      ],
    },
    ask: 'Two shifts, one tram. Where one stops, the other goes on.',
    job: 'Write `Driver`. A new one gets a name and the tram to drive. `go(metres)` moves that tram by changing its `at`. Shown on the sign, a driver says for example `Ada at 17`.',
    given: { first: 'metres Ada drives', second: 'metres Bo drives' },
    done: 'Seventeen, both of them. It is one tram, after all.',
  },
  returns: [
    {
      who: 'A dinner host',
      task: {
        mode: 'body',
        starter: 'class Card {\n  \n}\nCard card = new Card(guest, chair);\nSystem.out.println(card);',
        checks: [
          { setup: 'String guest = "Ida";\nint chair = 4;', want: 'Ida, seat 4' },
          { setup: 'String guest = "Uncle Bo";\nint chair = 1;', want: 'Uncle Bo, seat 1' },
          { setup: 'String guest = "the cat";\nint chair = 9;', want: 'the cat, seat 9' },
        ],
        answers: ['class Card {\n  private String name;\n  private int seat;\n  Card(String name, int seat) {\n    this.name = name;\n    this.seat = seat;\n  }\n  public String toString() { return name + ", seat " + seat; }\n}\nCard card = new Card(guest, chair);\nSystem.out.println(card);'],
        wrong: [
          { code: 'class Card {\n  private String name;\n  private int seat;\n  Card(String name, int seat) {\n    name = name;\n    seat = seat;\n  }\n  public String toString() { return name + ", seat " + seat; }\n}\nCard card = new Card(guest, chair);\nSystem.out.println(card);', slip: 'writes the name on its own hand and not on the card' },
          { code: 'class Card {\n  private String name;\n  private int seat;\n  Card(String name, int seat) {\n    this.name = name;\n    this.seat = seat;\n  }\n}\nCard card = new Card(guest, chair);\nSystem.out.println(card);', slip: 'never tells the card how to look, so it shows a number' },
        ],
      },
      ask: 'Nobody finds their chair. Last time two sat on one.',
      job: 'Write the class `Card`. A new one gets a name and the number of a seat. Shown on the sign, it says for example `Ida, seat 4`.',
      given: { guest: 'who is coming', chair: 'where they sit' },
      done: 'The cat is seat nine. It sat on six.',
    },
    {
      who: 'A counter clerk',
      task: {
        mode: 'body',
        starter: 'class Ticket {\n  \n}\nTicket mine = new Ticket();\nfor (int i = 0; i < ahead; i++) { mine = new Ticket(); }\nSystem.out.println(mine);',
        checks: [
          { setup: 'int ahead = 0;', want: 'No. 100' },
          { setup: 'int ahead = 3;', want: 'No. 103' },
          { setup: 'int ahead = 25;', want: 'No. 125' },
        ],
        answers: ['class Ticket {\n  private static int next = 100;\n  private int number;\n  Ticket() {\n    number = next;\n    next++;\n  }\n  public String toString() { return "No. " + number; }\n}\nTicket mine = new Ticket();\nfor (int i = 0; i < ahead; i++) { mine = new Ticket(); }\nSystem.out.println(mine);'],
        wrong: [
          { code: 'class Ticket {\n  private int next = 100;\n  private int number;\n  Ticket() {\n    number = next;\n    next++;\n  }\n  public String toString() { return "No. " + number; }\n}\nTicket mine = new Ticket();\nfor (int i = 0; i < ahead; i++) { mine = new Ticket(); }\nSystem.out.println(mine);', slip: 'gives every ticket its own roll, so everybody is number one hundred' },
          { code: 'class Ticket {\n  private static int next = 100;\n  private int number;\n  Ticket() {\n    next++;\n    number = next;\n  }\n  public String toString() { return "No. " + number; }\n}\nTicket mine = new Ticket();\nfor (int i = 0; i < ahead; i++) { mine = new Ticket(); }\nSystem.out.println(mine);', slip: 'tears off the first ticket and drops it' },
        ],
      },
      ask: 'Take a number. Not that one, somebody has that one.',
      job: 'Write the class `Ticket`. The very first one is number `100`, the next `101`, and no number comes twice. Shown on the sign, a ticket says for example `No. 103`.',
      given: { ahead: 'tickets torn off after the first' },
      done: 'A hundred and three. Sit down. It takes a while.',
    },
    {
      who: 'A candle maker',
      task: {
        mode: 'body',
        starter: 'class Candle {\n  \n}\nCandle c = new Candle(length);\nfor (int h : nights) { c.burn(h); }\nSystem.out.println(c);',
        checks: [
          { setup: 'int length = 9;\nint[] nights = {2, 3};', want: 'iiii' },
          { setup: 'int length = 4;\nint[] nights = {1, 5, 1};', want: 'out' },
          { setup: 'int length = 6;\nint[] nights = {};', want: 'iiiiii' },
          { setup: 'int length = 3;\nint[] nights = {3};', want: 'out' },
        ],
        answers: ['class Candle {\n  private int wax;\n  Candle(int wax) { this.wax = wax; }\n  void burn(int hours) { wax = Math.max(0, wax - hours); }\n  public String toString() {\n    if (wax == 0) {\n      return "out";\n    }\n    return "i".repeat(wax);\n  }\n}\nCandle c = new Candle(length);\nfor (int h : nights) { c.burn(h); }\nSystem.out.println(c);'],
        wrong: [
          { code: 'class Candle {\n  private int wax;\n  Candle(int wax) { this.wax = wax; }\n  void burn(int hours) { wax -= hours; }\n  public String toString() {\n    if (wax == 0) {\n      return "out";\n    }\n    return "i".repeat(wax);\n  }\n}\nCandle c = new Candle(length);\nfor (int h : nights) { c.burn(h); }\nSystem.out.println(c);', slip: 'burns on when there is no candle left' },
          { code: 'class Candle {\n  private int wax;\n  Candle(int wax) { this.wax = wax; }\n  void burn(int hours) { wax = Math.max(0, wax - hours); }\n  public String toString() { return "i".repeat(wax); }\n}\nCandle c = new Candle(length);\nfor (int h : nights) { c.burn(h); }\nSystem.out.println(c);', slip: 'says nothing at all when the light has gone out' },
        ],
      },
      ask: 'One finger of wax an hour. Is anything left of it?',
      job: 'Write the class `Candle`. A new one gets its length. `burn(hours)` takes one off for every hour, never below zero. Shown on the sign, it is that many `i`, or `out` when nothing is left.',
      given: { length: 'how long a new candle is', nights: 'hours it burned, night after night' },
      done: 'Four fingers. That is two books, for me.',
    },
  ],
}
