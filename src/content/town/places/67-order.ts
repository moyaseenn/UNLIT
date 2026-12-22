import type { Place } from '../../town'

export const place: Place = {
  id: '67-order',
  name: 'The Timetable Hall',
  kind: 'tram station',
  features: ['a wide board of black flaps that rattles at every full hour', 'nine clocks, all of them two minutes fast', 'a long bench, worn smooth by people who came too early'],
  alive: 'the flaps rattle from the top row to the bottom, and all the trams stand there in order',
  gift: 'telescope',
  owner: { name: 'Obert', look: { build: 'old', head: 'hat', extra: 'cane' }, habit: 'is early' },
  idea: 'Say who comes first, and why',
  arrive: 'You are on time. That is late, for me.',
  lit: 'All of them in order. I could cry. Later.',
  another: {
    code: 'record Tram(String name, int time) {}\nList<Tram> board = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) {\n  if (times[i] >= now) { board.add(new Tram(names[i], times[i])); }\n}\nboard.sort(Comparator.comparing(Tram::time).thenComparing(Tram::name));\nif (board.isEmpty()) { System.out.println("GONE"); }\nfor (Tram t : board) { System.out.println(t.time() + " " + t.name()); }',
    line: 6,
    says: 'By time, then by name. Read it aloud and you have the rule. Lovely.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'class Tram implements Comparable<Tram> {\n  int time;\n  Tram(int time) { this.time = time; }\n  public int compareTo(Tram other) {\n    «                        »\n  }\n}\nList<Tram> board = new ArrayList<>();\nfor (int t : times) { board.add(new Tram(t)); }\nCollections.sort(board);\nfor (Tram t : board) { System.out.println(t.time); }',
        checks: [
          { setup: 'int[] times = {915, 640, 1230};', want: '640\n915\n1230' },
          { setup: 'int[] times = {700};', want: '700' },
          { setup: 'int[] times = {2330, 5, 1200, 600};', want: '5\n600\n1200\n2330' },
          { setup: 'int[] times = {800, 800, 745};', want: '745\n800\n800' },
        ],
        answers: ['class Tram implements Comparable<Tram> {\n  int time;\n  Tram(int time) { this.time = time; }\n  public int compareTo(Tram other) {\n    return Integer.compare(time, other.time);\n  }\n}\nList<Tram> board = new ArrayList<>();\nfor (int t : times) { board.add(new Tram(t)); }\nCollections.sort(board);\nfor (Tram t : board) { System.out.println(t.time); }'],
        wrong: [
          { code: 'class Tram implements Comparable<Tram> {\n  int time;\n  Tram(int time) { this.time = time; }\n  public int compareTo(Tram other) {\n    return time < other.time;\n  }\n}\nList<Tram> board = new ArrayList<>();\nfor (int t : times) { board.add(new Tram(t)); }\nCollections.sort(board);\nfor (Tram t : board) { System.out.println(t.time); }', slip: 'says yes or no, and the board wants a number' },
          { code: 'class Tram implements Comparable<Tram> {\n  int time;\n  Tram(int time) { this.time = time; }\n  public int compareTo(Tram other) {\n    return Integer.compare(other.time, time);\n  }\n}\nList<Tram> board = new ArrayList<>();\nfor (int t : times) { board.add(new Tram(t)); }\nCollections.sort(board);\nfor (Tram t : board) { System.out.println(t.time); }', slip: 'asks about the other one first, and the day runs backwards' },
        ],
      },
      ask: 'Which one leaves first? People ask me that. All day.',
      job: 'Every tram has a `time`, like `640` for twenty to seven. Finish `compareTo`, so that the earlier tram comes first on the board. `Integer.compare` gives the answer that the board needs.',
      given: { times: 'when they leave, not in order' },
      opener: {
        kind: 'carry',
        code: 'int a = Integer.compare(4, 9);\nint b = Integer.compare(9, 4);\nint c = Integer.compare(7, 7);\nSystem.out.println(a);\nSystem.out.println(b);\nSystem.out.println(c);',
        stops: [
          { line: 4, pick: 'value' },
          { line: 5, pick: 'value' },
          { line: 6, pick: 'value' },
        ],
      },
      tell: ['Below zero, the first goes first. Above zero, the second. Zero is a draw.', '`compareTo` says that about two trams. `Collections.sort` asks until all stand in order.'],
      scrap: {
        code: 'class Book implements Comparable<Book> {\n  int pages;\n  Book(int pages) { this.pages = pages; }\n  public int compareTo(Book other) {\n    return Integer.compare(pages, other.pages);\n  }\n}\nSystem.out.println(new Book(80).compareTo(new Book(300)));',
        notes: [
          'I wrote `time < other.time`. It wants a number, not a yes. Below zero for earlier, above zero for later.',
          'Mine goes in first, the other one second. Turned around, the whole board runs backwards.',
          'return Integer.compare(___, other.___);',
        ],
      },
      deep: 'The board does not know what a tram is. It takes two and asks which one goes first. `implements Comparable<Tram>` is the promise that a tram can answer. Some people write `time - other.time`. That works until the numbers get very big, then it flips over and says the opposite.',
      done: 'Six forty goes first. I am here since five.',
    },
    {
      task: {
        mode: 'body',
        starter: 'class Tram implements Comparable<Tram> {\n  String name; int cars;\n  Tram(String name, int cars) { this.name = name; this.cars = cars; }\n  \n}\nList<Tram> yard = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { yard.add(new Tram(names[i], cars[i])); }\nCollections.sort(yard);\nfor (Tram t : yard) { System.out.println(t.name); }',
        checks: [
          { setup: 'String[] names = {"Cob", "Ash", "Blue"};\nint[] cars = {2, 4, 2};', want: 'Ash\nBlue\nCob' },
          { setup: 'String[] names = {"Owl"};\nint[] cars = {1};', want: 'Owl' },
          { setup: 'String[] names = {"Reed", "Moss", "Fern"};\nint[] cars = {3, 3, 3};', want: 'Fern\nMoss\nReed' },
          { setup: 'String[] names = {"Ash", "Blue", "Cob"};\nint[] cars = {1, 2, 5};', want: 'Cob\nBlue\nAsh' },
        ],
        answers: [
          'class Tram implements Comparable<Tram> {\n  String name; int cars;\n  Tram(String name, int cars) { this.name = name; this.cars = cars; }\n  public int compareTo(Tram other) {\n    if (cars != other.cars) {\n      return Integer.compare(other.cars, cars);\n    }\n    return name.compareTo(other.name);\n  }\n}\nList<Tram> yard = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { yard.add(new Tram(names[i], cars[i])); }\nCollections.sort(yard);\nfor (Tram t : yard) { System.out.println(t.name); }',
          'class Tram implements Comparable<Tram> {\n  String name; int cars;\n  Tram(String name, int cars) { this.name = name; this.cars = cars; }\n  public int compareTo(Tram other) {\n    int answer = Integer.compare(other.cars, cars);\n    if (answer == 0) { answer = name.compareTo(other.name); }\n    return answer;\n  }\n}\nList<Tram> yard = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { yard.add(new Tram(names[i], cars[i])); }\nCollections.sort(yard);\nfor (Tram t : yard) { System.out.println(t.name); }',
        ],
        wrong: [
          { code: 'class Tram implements Comparable<Tram> {\n  String name; int cars;\n  Tram(String name, int cars) { this.name = name; this.cars = cars; }\n  public int compareTo(Tram other) {\n    if (cars != other.cars) {\n      return Integer.compare(cars, other.cars);\n    }\n    return name.compareTo(other.name);\n  }\n}\nList<Tram> yard = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { yard.add(new Tram(names[i], cars[i])); }\nCollections.sort(yard);\nfor (Tram t : yard) { System.out.println(t.name); }', slip: 'lets the short ones out first, and the long ones stand in the way' },
          { code: 'class Tram implements Comparable<Tram> {\n  String name; int cars;\n  Tram(String name, int cars) { this.name = name; this.cars = cars; }\n  public int compareTo(Tram other) {\n    return Integer.compare(other.cars, cars);\n  }\n}\nList<Tram> yard = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { yard.add(new Tram(names[i], cars[i])); }\nCollections.sort(yard);\nfor (Tram t : yard) { System.out.println(t.name); }', slip: 'has no rule for a draw, so two trams argue at the gate' },
          { code: 'class Tram implements Comparable<Tram> {\n  String name; int cars;\n  Tram(String name, int cars) { this.name = name; this.cars = cars; }\n  public int compareTo(Tram other) {\n    if (cars != other.cars) {\n      return Integer.compare(other.cars, cars);\n    }\n    return name - other.name;\n  }\n}\nList<Tram> yard = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { yard.add(new Tram(names[i], cars[i])); }\nCollections.sort(yard);\nfor (Tram t : yard) { System.out.println(t.name); }', slip: 'takes one name away from another, which only works with numbers' },
        ],
      },
      ask: 'The long ones out first. They need ages to get going.',
      job: 'Write `compareTo`. The tram with more `cars` comes first. If two have the same number, the one whose `name` is earlier in the alphabet goes first.',
      given: { names: 'the trams in the yard', cars: 'how many cars each one has' },
      opener: {
        kind: 'leap',
        code: 'String[] signs = {"park", "Zoo", "ant"};\nArrays.sort(signs);\nfor (String s : signs) {\n  System.out.println(s);\n}',
        planks: ['ant\npark\nZoo', 'Zoo\nant\npark', 'park\nZoo\nant'],
        right: 1,
        why: 'Every letter is a number for me, and the capitals have the small ones.',
      },
      tell: ['Words have a `compareTo` too. `"ant".compareTo("park")` is below zero.', 'So a tram can pass the question on to its name.'],
      scrap: {
        code: 'class Kite implements Comparable<Kite> {\n  String colour; int size;\n  Kite(String colour, int size) { this.colour = colour; this.size = size; }\n  public int compareTo(Kite other) {\n    if (!colour.equals(other.colour)) {\n      return colour.compareTo(other.colour);\n    }\n    return Integer.compare(size, other.size);\n  }\n}\nSystem.out.println(new Kite("red", 3).compareTo(new Kite("red", 1)));',
        notes: [
          'Two trams had the same length, and I had no answer for that. They swapped places every morning.',
          'The first rule may only decide if the two differ. For more before less, turn the two around.',
          'if (cars != other.cars) {\n  return Integer.compare(other.___, ___);\n}\nreturn name.compareTo(other.___);',
        ],
      },
      deep: 'A long tram is heavy, and the heavier it is, the longer the same motor needs to bring it up to speed. In the code, that is one rule before the other. The second is only asked when the first says zero. That is how a phone book works. Last name first, and only then the first name.',
      done: 'The long one goes first. It is still getting going.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] stops = {"Harbour", "Park", "Mill"};', want: 'Mill\nPark\nHarbour' },
          { setup: 'String[] stops = {"Bridge", "Ferry", "Zoo"};', want: 'Zoo\nFerry\nBridge' },
          { setup: 'String[] stops = {"Reed", "Pond", "Dock"};', want: 'Dock\nPond\nReed' },
          { setup: 'String[] stops = {"End"};', want: 'End' },
        ],
        answers: [
          'Arrays.sort(stops, (a, b) -> {\n  if (a.length() != b.length()) {\n    return Integer.compare(a.length(), b.length());\n  }\n  return a.compareTo(b);\n});\nfor (String s : stops) {\n  System.out.println(s);\n}',
          'Arrays.sort(stops);\nArrays.sort(stops, (a, b) -> a.length() - b.length());\nfor (String s : stops) {\n  System.out.println(s);\n}',
        ],
        wrong: [
          { code: 'Arrays.sort(stops, (a, b) -> a.length() - b.length());\nfor (String s : stops) {\n  System.out.println(s);\n}', slip: 'leaves names of the same length the way they came' },
          { code: 'Arrays.sort(stops);\nfor (String s : stops) {\n  System.out.println(s);\n}', slip: 'sorts by the alphabet and never looks at the length' },
          { code: 'Arrays.sort(stops, (a, b) -> a.length() < b.length());\nfor (String s : stops) {\n  System.out.println(s);\n}', slip: 'hands back true or false where a number has to be' },
        ],
      },
      ask: 'Short names first. The long ones rattle for so long.',
      job: 'Sort `stops`, the shortest name first. Names of the same length go by the alphabet. Then show all of them, each on its own line.',
      given: { stops: 'names for the board' },
      opener: {
        kind: 'toy',
        code: 'String[] words = {"owl", "cat", "bee"};\nint n = {{0|0..2}};\nArrays.sort(words, (a, b) -> a.charAt(n) - b.charAt(n));\nSystem.out.println(String.join(" ", words));',
        goal: 'cat bee owl',
        ask: 'In order, but not by the first letter. By which?',
      },
      tell: ['`(a, b) ->` is a tool without a name. It gets two of the words.', 'What it hands back means the same as in `compareTo`.'],
      scrap: {
        code: 'Integer[] ages = {7, 71, 34};\nArrays.sort(ages, (a, b) -> Integer.compare(b, a));\nfor (int age : ages) {\n  System.out.println(age);\n}',
        notes: [
          'I gave it one rule and forgot that two names can be equally long. Then it left them lying around.',
          'First the length decides. Only when that is a draw, the alphabet may say something.',
          'Arrays.sort(stops, (a, b) -> {\n  if (a.length() != b.length()) {\n    return ___;\n  }\n  return a.___(b);\n});',
        ],
      },
      deep: '`compareTo` in the class is the usual order of a thing. The arrow is an order for tonight, and you hand it over with the list. In Saltwick that was `key=lambda`, which looked at one thing at a time. This one sees two. And if they are even, they stay in the order they had before.',
      done: 'Mill, Park, Harbour. That rattled for only a second.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      starter: 'class Tram implements Comparable<Tram> {\n  String name; int time;\n  Tram(String name, int time) { this.name = name; this.time = time; }\n  \n}\nList<Tram> board = new ArrayList<>();\n',
      checks: [
        { setup: 'String[] names = {"Cob", "Ash", "Blue"};\nint[] times = {615, 930, 615};\nint now = 600;', want: '615 Blue\n615 Cob\n930 Ash' },
        { setup: 'String[] names = {"Ash", "Blue"};\nint[] times = {700, 640};\nint now = 640;', want: '640 Blue\n700 Ash' },
        { setup: 'String[] names = {"Ash", "Blue"};\nint[] times = {2300, 2210};\nint now = 2305;', want: 'GONE' },
        { setup: 'String[] names = {"Reed", "Moss", "Fern", "Ash"};\nint[] times = {1200, 800, 1200, 1000};\nint now = 900;', want: '1000 Ash\n1200 Fern\n1200 Reed' },
        { setup: 'String[] names = {};\nint[] times = {};\nint now = 0;', want: 'GONE' },
      ],
      answers: [
        'class Tram implements Comparable<Tram> {\n  String name; int time;\n  Tram(String name, int time) { this.name = name; this.time = time; }\n  public int compareTo(Tram o) {\n    if (time != o.time) return Integer.compare(time, o.time);\n    return name.compareTo(o.name);\n  }\n}\nList<Tram> board = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) {\n  if (times[i] >= now) board.add(new Tram(names[i], times[i]));\n}\nCollections.sort(board);\nif (board.isEmpty()) System.out.println("GONE");\nfor (Tram t : board) System.out.println(t.time + " " + t.name);',
      ],
      wrong: [
        { code: 'class Tram implements Comparable<Tram> {\n  String name; int time;\n  Tram(String name, int time) { this.name = name; this.time = time; }\n  public int compareTo(Tram o) {\n    if (time != o.time) return Integer.compare(time, o.time);\n    return name.compareTo(o.name);\n  }\n}\nList<Tram> board = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) {\n  if (times[i] > now) board.add(new Tram(names[i], times[i]));\n}\nCollections.sort(board);\nif (board.isEmpty()) System.out.println("GONE");\nfor (Tram t : board) System.out.println(t.time + " " + t.name);', slip: 'gives up on a tram that leaves this very minute' },
        { code: 'class Tram implements Comparable<Tram> {\n  String name; int time;\n  Tram(String name, int time) { this.name = name; this.time = time; }\n  public int compareTo(Tram o) {\n    return Integer.compare(time, o.time);\n  }\n}\nList<Tram> board = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) {\n  if (times[i] >= now) board.add(new Tram(names[i], times[i]));\n}\nCollections.sort(board);\nif (board.isEmpty()) System.out.println("GONE");\nfor (Tram t : board) System.out.println(t.time + " " + t.name);', slip: 'does not know what to do when two leave together' },
      ],
    },
    ask: 'People run in here. Show them what has not left yet.',
    job: 'Write `compareTo`, earlier trams first, and the alphabet decides a draw. Then make trams from `names` and `times`, and show those that leave at `now` or later, like `615 Blue`. If none does, show `GONE`.',
    given: { names: 'the trams of the day', times: 'when each of them leaves', now: 'what the hall clock says' },
    done: 'Nobody ran for nothing tonight. That is new.',
  },
  returns: [
    {
      who: 'A photographer',
      task: {
        mode: 'body',
        starter: 'class Person {\n  String name; int tall;\n  Person(String name, int tall) { this.name = name; this.tall = tall; }\n}\nList<Person> row = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { row.add(new Person(names[i], sizes[i])); }\n\nfor (Person p : row) { System.out.println(p.name); }',
        checks: [
          { setup: 'String[] names = {"Ida", "Bo", "Tess"};\nint[] sizes = {171, 140, 155};', want: 'Bo\nTess\nIda' },
          { setup: 'String[] names = {"Wim", "Ada", "Kit"};\nint[] sizes = {150, 150, 90};', want: 'Kit\nAda\nWim' },
          { setup: 'String[] names = {"Oda"};\nint[] sizes = {60};', want: 'Oda' },
        ],
        answers: [
          'class Person {\n  String name; int tall;\n  Person(String name, int tall) { this.name = name; this.tall = tall; }\n}\nList<Person> row = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { row.add(new Person(names[i], sizes[i])); }\nrow.sort((a, b) -> {\n  if (a.tall != b.tall) { return Integer.compare(a.tall, b.tall); }\n  return a.name.compareTo(b.name);\n});\nfor (Person p : row) { System.out.println(p.name); }',
          'class Person {\n  String name; int tall;\n  Person(String name, int tall) { this.name = name; this.tall = tall; }\n}\nList<Person> row = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { row.add(new Person(names[i], sizes[i])); }\nrow.sort((a, b) -> a.name.compareTo(b.name));\nrow.sort((a, b) -> a.tall - b.tall);\nfor (Person p : row) { System.out.println(p.name); }',
        ],
        wrong: [
          { code: 'class Person {\n  String name; int tall;\n  Person(String name, int tall) { this.name = name; this.tall = tall; }\n}\nList<Person> row = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { row.add(new Person(names[i], sizes[i])); }\nrow.sort((a, b) -> b.tall - a.tall);\nfor (Person p : row) { System.out.println(p.name); }', slip: 'puts the tallest in front, and now we see one back' },
          { code: 'class Person {\n  String name; int tall;\n  Person(String name, int tall) { this.name = name; this.tall = tall; }\n}\nList<Person> row = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { row.add(new Person(names[i], sizes[i])); }\nrow.sort((a, b) -> a.tall - b.tall);\nfor (Person p : row) { System.out.println(p.name); }', slip: 'lets two of the same size stand wherever they like' },
        ],
      },
      ask: 'Small ones in front. No, smaller. Who is that?',
      job: 'Sort `row`, the smallest first, and by `name` if two are equally `tall`. `row.sort(…)` takes the same kind of rule with an arrow. The last line shows the names.',
      given: { names: 'who wants to be in it', sizes: 'how tall each one is' },
      done: 'Everybody smile. Wim, that is not a smile.',
    },
    {
      who: 'A snail judge',
      task: {
        mode: 'body',
        starter: 'class Snail implements Comparable<Snail> {\n  String name; int way;\n  Snail(String name, int way) { this.name = name; this.way = way; }\n  \n}\nList<Snail> race = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { race.add(new Snail(names[i], ways[i])); }\nCollections.sort(race);\n',
        checks: [
          { setup: 'String[] names = {"Dot", "Bolt", "Mud"};\nint[] ways = {40, 95, 62};', want: '1. Bolt\n2. Mud\n3. Dot' },
          { setup: 'String[] names = {"Slim"};\nint[] ways = {3};', want: '1. Slim' },
          { setup: 'String[] names = {"Ash", "Pip"};\nint[] ways = {0, 1};', want: '1. Pip\n2. Ash' },
        ],
        answers: ['class Snail implements Comparable<Snail> {\n  String name; int way;\n  Snail(String name, int way) { this.name = name; this.way = way; }\n  public int compareTo(Snail o) { return Integer.compare(o.way, way); }\n}\nList<Snail> race = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { race.add(new Snail(names[i], ways[i])); }\nCollections.sort(race);\nfor (int i = 0; i < race.size(); i++) {\n  System.out.println((i + 1) + ". " + race.get(i).name);\n}'],
        wrong: [
          { code: 'class Snail implements Comparable<Snail> {\n  String name; int way;\n  Snail(String name, int way) { this.name = name; this.way = way; }\n  public int compareTo(Snail o) { return Integer.compare(way, o.way); }\n}\nList<Snail> race = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { race.add(new Snail(names[i], ways[i])); }\nCollections.sort(race);\nfor (int i = 0; i < race.size(); i++) {\n  System.out.println((i + 1) + ". " + race.get(i).name);\n}', slip: 'gives the medal to the snail that did not feel like it' },
          { code: 'class Snail implements Comparable<Snail> {\n  String name; int way;\n  Snail(String name, int way) { this.name = name; this.way = way; }\n  public int compareTo(Snail o) { return Integer.compare(o.way, way); }\n}\nList<Snail> race = new ArrayList<>();\nfor (int i = 0; i < names.length; i++) { race.add(new Snail(names[i], ways[i])); }\nCollections.sort(race);\nfor (int i = 0; i < race.size(); i++) {\n  System.out.println(i + ". " + race.get(i).name);\n}', slip: 'starts with place zero, and nobody has a medal for that' },
        ],
      },
      ask: 'They have stopped. Or that is them at full speed.',
      job: 'The snail that came furthest wins. Write `compareTo` for that. Then show all of them with their place in front, like `1. Bolt`.',
      given: { names: 'the snails at the start', ways: 'how far each one came' },
      done: 'First place. Somebody has to go and tell it.',
    },
    {
      who: 'A bookseller',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] titles = {"zebra", "Moon", "apple"};', want: 'apple\nMoon\nzebra' },
          { setup: 'String[] titles = {"tide", "Reef", "Tar", "rain"};', want: 'rain\nReef\nTar\ntide' },
          { setup: 'String[] titles = {"Fog"};', want: 'Fog' },
        ],
        answers: [
          'Arrays.sort(titles, (a, b) -> a.compareToIgnoreCase(b));\nfor (String t : titles) {\n  System.out.println(t);\n}',
          'Arrays.sort(titles, (a, b) -> a.toLowerCase().compareTo(b.toLowerCase()));\nfor (String t : titles) {\n  System.out.println(t);\n}',
        ],
        wrong: [
          { code: 'Arrays.sort(titles);\nfor (String t : titles) {\n  System.out.println(t);\n}', slip: 'puts everything with a small letter at the far end' },
          { code: 'Arrays.sort(titles, (a, b) -> b.compareToIgnoreCase(a));\nfor (String t : titles) {\n  System.out.println(t);\n}', slip: 'starts the shelf at the end of the alphabet' },
        ],
      },
      ask: 'Somebody was here with a small z. Everything is wrong.',
      job: 'Sort `titles` by the alphabet, and do not care about big and small letters. `a.compareToIgnoreCase(b)` compares two words like that. Then show them, each on its own line.',
      given: { titles: 'books, as they were left' },
      done: 'I can find everything now. I rather liked searching.',
    },
  ],
}
