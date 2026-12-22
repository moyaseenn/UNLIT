import type { Place } from '../../town'

export const place: Place = {
  id: '67-equality',
  name: 'The Mint',
  kind: 'mint',
  features: ['a press that drops like a hammer, once a second', 'a wall of small trays, each with a number', 'one enormous coin above the door, with a bite in it'],
  alive: 'the press falls, a bright coin jumps out and rolls along the wall into its tray',
  gift: 'bounce',
  owner: { name: 'Ilse', look: { build: 'tall', head: 'bun', extra: 'glasses' }, habit: 'bites things to check them' },
  idea: 'Say when two things are the same',
  arrive: 'May I bite you? Only to check. No? Pity.',
  lit: 'Real light. I checked. My tooth hurts.',
  another: {
    code: 'class Coin {\n  private int low, high;\n  Coin(int front, int back) {\n    low = Math.min(front, back);\n    high = Math.max(front, back);\n  }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && low == c.low && high == c.high;\n  }\n  public int hashCode() { return Objects.hash(low, high); }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int[] s : sides) { trays.add(new Coin(s[0], s[1])); }\nSystem.out.println(trays.size());',
    line: 4,
    says: 'I turn every coin the same way when it comes in. The rest is plain.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'class Coin {\n  private int value;\n  Coin(int value) { this.value = value; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && «                »;\n  }\n}\nCoin a = new Coin(left);\nCoin b = new Coin(right);\nSystem.out.println(«           »);\nSystem.out.println(a.equals("coin"));',
        checks: [
          { setup: 'int left = 5;\nint right = 5;', want: 'true\nfalse' },
          { setup: 'int left = 5;\nint right = 2;', want: 'false\nfalse' },
          { setup: 'int left = 0;\nint right = 0;', want: 'true\nfalse' },
          { setup: 'int left = 1;\nint right = 10;', want: 'false\nfalse' },
        ],
        answers: ['class Coin {\n  private int value;\n  Coin(int value) { this.value = value; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value;\n  }\n}\nCoin a = new Coin(left);\nCoin b = new Coin(right);\nSystem.out.println(a.equals(b));\nSystem.out.println(a.equals("coin"));'],
        wrong: [
          { code: 'class Coin {\n  private int value;\n  Coin(int value) { this.value = value; }\n  public boolean equals(Object o) {\n    return this == o;\n  }\n}\nCoin a = new Coin(left);\nCoin b = new Coin(right);\nSystem.out.println(a.equals(b));\nSystem.out.println(a.equals("coin"));', slip: 'asks whether it is one single coin, not whether they are worth the same' },
          { code: 'class Coin {\n  private int value;\n  Coin(int value) { this.value = value; }\n  public boolean equals(Object o) {\n    return value == o.value;\n  }\n}\nCoin a = new Coin(left);\nCoin b = new Coin(right);\nSystem.out.println(a.equals(b));\nSystem.out.println(a.equals("coin"));', slip: 'asks any old thing for its value, and it could be a potato' },
          { code: 'class Coin {\n  private int value;\n  Coin(int value) { this.value = value; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value;\n  }\n}\nCoin a = new Coin(left);\nCoin b = new Coin(right);\nSystem.out.println(a == b);\nSystem.out.println(a.equals("coin"));', slip: 'teaches the coin to compare and then does not ask it' },
        ],
      },
      ask: 'Two coins, same face. Same coin? My teeth say yes.',
      job: 'Finish `equals`, so that two coins with the same `value` count as the same. Then show whether `a` is the same as `b`. The first half of the line only checks for a coin.',
      given: { left: 'what coin a is worth', right: 'what coin b is worth' },
      opener: {
        kind: 'leap',
        code: 'class Coin { int value = 5; }\nCoin a = new Coin();\nCoin b = new Coin();\nSystem.out.println(a == b);\nSystem.out.println(a.value == b.value);',
        planks: ['true\ntrue', 'false\ntrue', 'false\nfalse'],
        right: 1,
        why: 'Two coins lie there. They are worth the same, but they are two.',
      },
      tell: ['`==` between two things asks whether there is only one.', '`o instanceof Coin c` asks whether it is a coin, and names it `c`.'],
      scrap: {
        code: 'class Key {\n  private int teeth;\n  Key(int teeth) { this.teeth = teeth; }\n  public boolean equals(Object o) {\n    return o instanceof Key k && teeth == k.teeth;\n  }\n}\nSystem.out.println(new Key(4).equals(new Key(4)));',
        notes: [
          'It said false, twice. I had only asked whether it was one and the same piece of metal.',
          'First, is it a coin at all? Then, does it have the same value? Both have to be true.',
          'return o instanceof Coin c && ___ == c.___;',
        ],
      },
      deep: 'What counts as the same is for you to say, not for me. For a coin it may be the value, for a person rather not. `equals` takes any `Object`, because somebody could compare a coin with a boat. `instanceof` keeps the boat out, and if it is a coin, you can use it under the short name.',
      done: 'The same. I could have told you by the taste.',
    },
    {
      task: {
        mode: 'body',
        starter: 'class Coin {\n  private int value, year;\n  Coin(int value, int year) {\n    this.value = value;\n    this.year = year;\n  }\n  \n}\nList<Coin> box = new ArrayList<>();\nbox.add(new Coin(5, 1901));\nbox.add(new Coin(2, 1910));\nSystem.out.println(box.contains(new Coin(worth, from)));',
        checks: [
          { setup: 'int worth = 5;\nint from = 1901;', want: 'true' },
          { setup: 'int worth = 5;\nint from = 1910;', want: 'false' },
          { setup: 'int worth = 2;\nint from = 1910;', want: 'true' },
          { setup: 'int worth = 2;\nint from = 1901;', want: 'false' },
          { setup: 'int worth = 1;\nint from = 1950;', want: 'false' },
        ],
        answers: [
          'class Coin {\n  private int value, year;\n  Coin(int value, int year) {\n    this.value = value;\n    this.year = year;\n  }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value && year == c.year;\n  }\n}\nList<Coin> box = new ArrayList<>();\nbox.add(new Coin(5, 1901));\nbox.add(new Coin(2, 1910));\nSystem.out.println(box.contains(new Coin(worth, from)));',
        ],
        wrong: [
          { code: 'class Coin {\n  private int value, year;\n  Coin(int value, int year) {\n    this.value = value;\n    this.year = year;\n  }\n  public boolean equals(Coin c) {\n    return value == c.value && year == c.year;\n  }\n}\nList<Coin> box = new ArrayList<>();\nbox.add(new Coin(5, 1901));\nbox.add(new Coin(2, 1910));\nSystem.out.println(box.contains(new Coin(worth, from)));', slip: 'only listens to coins, and the box always asks about an Object' },
          { code: 'class Coin {\n  private int value, year;\n  Coin(int value, int year) {\n    this.value = value;\n    this.year = year;\n  }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value;\n  }\n}\nList<Coin> box = new ArrayList<>();\nbox.add(new Coin(5, 1901));\nbox.add(new Coin(2, 1910));\nSystem.out.println(box.contains(new Coin(worth, from)));', slip: 'does not look at the year, and Ilse pays for an old one twice' },
          { code: 'class Coin {\n  private int value, year;\n  Coin(int value, int year) {\n    this.value = value;\n    this.year = year;\n  }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && (value == c.value || year == c.year);\n  }\n}\nList<Coin> box = new ArrayList<>();\nbox.add(new Coin(5, 1901));\nbox.add(new Coin(2, 1910));\nSystem.out.println(box.contains(new Coin(worth, from)));', slip: 'is happy as soon as one of the two fits' },
        ],
      },
      ask: 'Somebody brings me a coin. Do I have it already?',
      job: 'Write `equals` into `Coin`. Two coins are the same if both the `value` and the `year` are the same. The box below then finds out by itself whether such a coin is in it.',
      given: { worth: 'value of the coin she is shown', from: 'the year on that coin' },
      opener: {
        kind: 'point',
        code: 'class Coin {\n  int value = 5;\n  public boolean equals(Coin c) { return value == c.value; }\n}\nList<Coin> box = new ArrayList<>();\nbox.add(new Coin());\nSystem.out.println(box.contains(new Coin()));',
        line: 3,
        want: 'true',
        ask: 'The box has a five. Which line hides it?',
        why: 'The box asks with an `Object`. This one only listens to a `Coin`.',
      },
      tell: ['`contains` goes through the box and asks each one with `equals`.', 'So I need no search. I only have to say what the same means.'],
      scrap: {
        code: 'class Seat {\n  private int row, place;\n  Seat(int row, int place) {\n    this.row = row;\n    this.place = place;\n  }\n  @Override\n  public boolean equals(Object o) {\n    return o instanceof Seat s && row == s.row && place == s.place;\n  }\n}',
        notes: [
          'The box did not find my own coin. There has to be an `Object` in the brackets, nothing else.',
          'First ask if it is a coin, as before. Then the value and the year, all with `&&`.',
          'public boolean equals(Object o) {\n  return o instanceof Coin c && ___ == c.___ && ___;\n}',
        ],
      },
      deep: 'If `equals` takes a `Coin`, there are suddenly two methods with that name, and the box still calls the old one, which asks for one and the same thing. Nothing breaks and nothing is reported. That is why people write `@Override` above it. Then I check that it really replaces the old one.',
      done: 'I have that one. Give it here anyway.',
    },
    {
      task: {
        mode: 'body',
        starter: 'class Coin {\n  private int value, year;\n  Coin(int value, int year) { this.value = value; this.year = year; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value && year == c.year;\n  }\n  \n}\nSet<Coin> trays = new HashSet<>();\nfor (int y : years) { trays.add(new Coin(5, y)); }\nSystem.out.println(trays.size());',
        checks: [
          { setup: 'int[] years = {1901, 1901, 1910};', want: '2' },
          { setup: 'int[] years = {1900};', want: '1' },
          { setup: 'int[] years = {1920, 1921, 1922};', want: '3' },
          { setup: 'int[] years = {1899, 1899, 1899, 1899};', want: '1' },
        ],
        answers: [
          'class Coin {\n  private int value, year;\n  Coin(int value, int year) { this.value = value; this.year = year; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value && year == c.year;\n  }\n  public int hashCode() { return Objects.hash(value, year); }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int y : years) { trays.add(new Coin(5, y)); }\nSystem.out.println(trays.size());',
          'class Coin {\n  private int value, year;\n  Coin(int value, int year) { this.value = value; this.year = year; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value && year == c.year;\n  }\n  public int hashCode() { return year % 100; }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int y : years) { trays.add(new Coin(5, y)); }\nSystem.out.println(trays.size());',
        ],
        wrong: [
          { code: 'class Coin {\n  private int value, year;\n  Coin(int value, int year) { this.value = value; this.year = year; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value && year == c.year;\n  }\n  public int hashcode() { return Objects.hash(value, year); }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int y : years) { trays.add(new Coin(5, y)); }\nSystem.out.println(trays.size());', slip: 'writes it with a small c, and nobody ever calls it' },
          { code: 'class Coin {\n  private int value, year;\n  private static int next = 0;\n  Coin(int value, int year) { this.value = value; this.year = year; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && value == c.value && year == c.year;\n  }\n  public int hashCode() { return next++; }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int y : years) { trays.add(new Coin(5, y)); }\nSystem.out.println(trays.size());', slip: 'sends every coin to a new tray, twins as well' },
        ],
      },
      ask: 'My trays. The same coin goes in the same tray. Always.',
      job: 'A `HashSet` keeps every coin once, but looks into one tray only. Write `hashCode()`, which hands back the number of that tray. Coins with the same `value` and `year` get the same number.',
      given: { years: 'years on the coins, all fives' },
      opener: {
        kind: 'carry',
        code: 'int one = Objects.hash(5, 1901);\nint twin = Objects.hash(5, 1901);\nint other = Objects.hash(5, 1910);\nSystem.out.println(one == twin);\nSystem.out.println(one == other);',
        stops: [
          { line: 4, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['`Objects.hash` makes one number out of whatever you put in.', 'The same goes in, the same comes out. So twins land in one tray.'],
      scrap: {
        code: 'class Seat {\n  private int row, place;\n  Seat(int row, int place) { this.row = row; this.place = place; }\n  @Override\n  public int hashCode() {\n    return Objects.hash(row, place);\n  }\n}\nSystem.out.println(new Seat(2, 7).hashCode() == new Seat(2, 7).hashCode());',
        notes: [
          'Twins lay in two trays, and it counted both. It had never looked into the other tray.',
          'Whatever `equals` looks at also goes into the number. Nothing more.',
          'public int hashCode() {\n  return Objects.hash(___, ___);\n}',
        ],
      },
      deep: 'A `HashSet` is quick because it does not search. It works out the tray and looks only in there. Without your `hashCode`, every coin gets a number of its own. So whoever writes `equals` writes `hashCode` too. Different coins may share a tray, that is slower but right. The same coin in two trays is wrong.',
      done: 'Two trays, two coins, no twins. I feel so tidy.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      starter: 'class Coin {\n  private int front, back;\n  Coin(int front, int back) { this.front = front; this.back = back; }\n  \n}\nSet<Coin> trays = new HashSet<>();\nfor (int[] s : sides) { trays.add(new Coin(s[0], s[1])); }\nSystem.out.println(trays.size());',
      checks: [
        { setup: 'int[][] sides = {{1, 2}, {2, 1}, {3, 3}};', want: '2' },
        { setup: 'int[][] sides = {{1, 2}, {1, 2}};', want: '1' },
        { setup: 'int[][] sides = {{1, 4}, {4, 1}, {2, 3}, {3, 2}};', want: '2' },
        { setup: 'int[][] sides = {{1, 1}, {2, 2}, {1, 2}};', want: '3' },
        { setup: 'int[][] sides = {{9, 5}, {5, 9}, {5, 9}};', want: '1' },
      ],
      answers: [
        'class Coin {\n  private int front, back;\n  Coin(int front, int back) { this.front = front; this.back = back; }\n  public boolean equals(Object o) {\n    if (!(o instanceof Coin c)) return false;\n    return front == c.front && back == c.back\n        || front == c.back && back == c.front;\n  }\n  public int hashCode() { return front + back; }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int[] s : sides) { trays.add(new Coin(s[0], s[1])); }\nSystem.out.println(trays.size());',
      ],
      wrong: [
        { code: 'class Coin {\n  private int front, back;\n  Coin(int front, int back) { this.front = front; this.back = back; }\n  public boolean equals(Object o) {\n    if (!(o instanceof Coin c)) return false;\n    return front == c.front && back == c.back\n        || front == c.back && back == c.front;\n  }\n  public int hashCode() { return Objects.hash(front, back); }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int[] s : sides) { trays.add(new Coin(s[0], s[1])); }\nSystem.out.println(trays.size());', slip: 'puts a coin into another tray as soon as it lies on its face' },
        { code: 'class Coin {\n  private int front, back;\n  Coin(int front, int back) { this.front = front; this.back = back; }\n  public boolean equals(Object o) {\n    return o instanceof Coin c && front + back == c.front + c.back;\n  }\n  public int hashCode() { return front + back; }\n}\nSet<Coin> trays = new HashSet<>();\nfor (int[] s : sides) { trays.add(new Coin(s[0], s[1])); }\nSystem.out.println(trays.size());', slip: 'takes one and four for two and three, because both make five' },
      ],
    },
    ask: 'Heads up or heads down, it is one coin. Or is it?',
    job: 'A coin has a number on its `front` and one on its `back`. Turned over, it is still the same coin. Write what `Coin` needs, so that the set keeps every coin only once.',
    given: { sides: 'front and back of every coin' },
    done: 'Two. Turned over, bitten, counted. My life’s work.',
  },
  returns: [
    {
      who: 'A stamp collector',
      task: {
        mode: 'body',
        starter: 'class Stamp {\n  private String land;\n  private int price;\n  Stamp(String land, int price) { this.land = land; this.price = price; }\n  \n}\nList<Stamp> album = new ArrayList<>();\nalbum.add(new Stamp(new String("Fogland"), 3));\nalbum.add(new Stamp(new String("Reed Isle"), 8));\nSystem.out.println(album.contains(new Stamp(land, price)));',
        checks: [
          { setup: 'String land = new String("Fogland");\nint price = 3;', want: 'true' },
          { setup: 'String land = new String("Fogland");\nint price = 8;', want: 'false' },
          { setup: 'String land = new String("Reed Isle");\nint price = 8;', want: 'true' },
          { setup: 'String land = new String("Saltwick");\nint price = 3;', want: 'false' },
        ],
        answers: ['class Stamp {\n  private String land;\n  private int price;\n  Stamp(String land, int price) { this.land = land; this.price = price; }\n  public boolean equals(Object o) {\n    return o instanceof Stamp s && land.equals(s.land) && price == s.price;\n  }\n}\nList<Stamp> album = new ArrayList<>();\nalbum.add(new Stamp(new String("Fogland"), 3));\nalbum.add(new Stamp(new String("Reed Isle"), 8));\nSystem.out.println(album.contains(new Stamp(land, price)));'],
        wrong: [
          { code: 'class Stamp {\n  private String land;\n  private int price;\n  Stamp(String land, int price) { this.land = land; this.price = price; }\n  public boolean equals(Object o) {\n    return o instanceof Stamp s && land == s.land && price == s.price;\n  }\n}\nList<Stamp> album = new ArrayList<>();\nalbum.add(new Stamp(new String("Fogland"), 3));\nalbum.add(new Stamp(new String("Reed Isle"), 8));\nSystem.out.println(album.contains(new Stamp(land, price)));', slip: 'compares the two words with ==, and they are two pieces of paper' },
          { code: 'class Stamp {\n  private String land;\n  private int price;\n  Stamp(String land, int price) { this.land = land; this.price = price; }\n  public boolean equals(Object o) {\n    return o instanceof Stamp s && land.equals(s.land);\n  }\n}\nList<Stamp> album = new ArrayList<>();\nalbum.add(new Stamp(new String("Fogland"), 3));\nalbum.add(new Stamp(new String("Reed Isle"), 8));\nSystem.out.println(album.contains(new Stamp(land, price)));', slip: 'thinks every stamp from one place is the same' },
        ],
      },
      ask: 'Do I have this one? My album has four hundred pages.',
      job: 'Write into `Stamp` what is missing. Two stamps are the same if the word in `land` is the same and the `price` is the same. The album finds the rest out alone.',
      given: { land: 'the place on the stamp', price: 'what is printed on it' },
      done: 'I have it. I am a little sad now.',
    },
    {
      who: 'A sock sorter',
      task: {
        mode: 'body',
        starter: 'class Sock {\n  private String colour;\n  Sock(String colour) { this.colour = colour; }\n  \n}\nSet<Sock> kinds = new HashSet<>();\nfor (String c : basket) { kinds.add(new Sock(c)); }\nSystem.out.println(kinds.size());',
        checks: [
          { setup: 'String[] basket = {"red", "blue", "red"};', want: '2' },
          { setup: 'String[] basket = {"grey", "grey", "grey", "grey"};', want: '1' },
          { setup: 'String[] basket = {};', want: '0' },
          { setup: 'String[] basket = {"red", "Red"};', want: '2' },
        ],
        answers: ['class Sock {\n  private String colour;\n  Sock(String colour) { this.colour = colour; }\n  public boolean equals(Object o) {\n    return o instanceof Sock s && colour.equals(s.colour);\n  }\n  public int hashCode() { return colour.hashCode(); }\n}\nSet<Sock> kinds = new HashSet<>();\nfor (String c : basket) { kinds.add(new Sock(c)); }\nSystem.out.println(kinds.size());', 'class Sock {\n  private String colour;\n  Sock(String colour) { this.colour = colour; }\n  public boolean equals(Object o) {\n    return o instanceof Sock s && colour.equals(s.colour);\n  }\n  public int hashCode() { return Objects.hash(colour); }\n}\nSet<Sock> kinds = new HashSet<>();\nfor (String c : basket) { kinds.add(new Sock(c)); }\nSystem.out.println(kinds.size());'],
        wrong: [
          { code: 'class Sock {\n  private String colour;\n  Sock(String colour) { this.colour = colour; }\n  public boolean equals(Object o) {\n    return o instanceof Sock s && colour.equals(s.colour);\n  }\n}\nSet<Sock> kinds = new HashSet<>();\nfor (String c : basket) { kinds.add(new Sock(c)); }\nSystem.out.println(kinds.size());', slip: 'knows a pair when it sees one, but never puts them in one drawer' },
          { code: 'class Sock {\n  private String colour;\n  Sock(String colour) { this.colour = colour; }\n  public int hashCode() { return Objects.hash(colour); }\n}\nSet<Sock> kinds = new HashSet<>();\nfor (String c : basket) { kinds.add(new Sock(c)); }\nSystem.out.println(kinds.size());', slip: 'finds the right drawer and then cannot tell that they match' },
        ],
      },
      ask: 'So many socks. How many kinds are there, really?',
      job: 'The set should keep every kind of sock only once. Two are the same if their `colour` is the same word. Write what `Sock` needs for that, both parts of it.',
      given: { basket: 'colours, sock after sock' },
      done: 'Two kinds. And eleven that match nothing on earth.',
    },
    {
      who: 'A lost walker',
      task: {
        mode: 'body',
        starter: 'class Spot {\n  private int x, y;\n  Spot(int x, int y) { this.x = x; this.y = y; }\n  \n}\nint x = 0;\nSet<Spot> seen = new HashSet<>();\nfor (int s : steps) {\n  x += s;\n  seen.add(new Spot(x, 0));\n}\nSystem.out.println(seen.size());',
        checks: [
          { setup: 'int[] steps = {1, 1, -1, -1};', want: '3' },
          { setup: 'int[] steps = {1, -1, 1, -1, 1};', want: '2' },
          { setup: 'int[] steps = {2, 2, 2};', want: '3' },
          { setup: 'int[] steps = {0, 0, 0, 0};', want: '1' },
        ],
        answers: ['class Spot {\n  private int x, y;\n  Spot(int x, int y) { this.x = x; this.y = y; }\n  public boolean equals(Object o) {\n    return o instanceof Spot s && x == s.x && y == s.y;\n  }\n  public int hashCode() { return Objects.hash(x, y); }\n}\nint x = 0;\nSet<Spot> seen = new HashSet<>();\nfor (int s : steps) {\n  x += s;\n  seen.add(new Spot(x, 0));\n}\nSystem.out.println(seen.size());'],
        wrong: [
          { code: 'class Spot {\n  private int x, y;\n  Spot(int x, int y) { this.x = x; this.y = y; }\n  public boolean equals(Spot s) {\n    return x == s.x && y == s.y;\n  }\n  public int hashCode() { return Objects.hash(x, y); }\n}\nint x = 0;\nSet<Spot> seen = new HashSet<>();\nfor (int s : steps) {\n  x += s;\n  seen.add(new Spot(x, 0));\n}\nSystem.out.println(seen.size());', slip: 'only listens to a Spot, and the set asks with an Object' },
          { code: 'class Spot {\n  private int x, y;\n  Spot(int x, int y) { this.x = x; this.y = y; }\n  public boolean equals(Object o) {\n    return o instanceof Spot s && x == s.x && y == s.y;\n  }\n}\nint x = 0;\nSet<Spot> seen = new HashSet<>();\nfor (int s : steps) {\n  x += s;\n  seen.add(new Spot(x, 0));\n}\nSystem.out.println(seen.size());', slip: 'forgets the tray number, so every step counts as somewhere new' },
        ],
      },
      ask: 'I have seen that lamp before. Or its twin.',
      job: 'After every step the walker stands on a `Spot`. Two spots are the same if `x` and `y` are the same. Write what `Spot` needs, so that the set counts every spot only once.',
      given: { steps: 'steps right, or left below zero' },
      done: 'Three spots. I have been walking for an hour.',
    },
  ],
}
