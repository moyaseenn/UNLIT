import type { Place } from '../../town'

const box = (name: string, inside: string, give = 'T'): string => `class Box${name} {
  private ${inside} thing;
  void put(${inside} thing) { this.thing = thing; }
  ${give} open() { return thing; }
}
Box<String> note = new Box<>();
note.put(word);
Box<Integer> weight = new Box<>();
weight.put(kilos);
System.out.println(note.open().length());
System.out.println("=".repeat(weight.open() / 2));`

const belt = (last: string): string => `class Belt {
${last}
}
Belt belt = new Belt();
String color = belt.last(List.of(colors));
int size = belt.last(List.of(sizes));
System.out.println(color.toUpperCase());
System.out.println("#".repeat(size));`

const sorter = (head: string, body: string): string => `class Sorter {
  ${head} {
${body}
  }
}
Sorter sorter = new Sorter();
System.out.println(sorter.biggest(List.of(weights)) + " kilos");
System.out.println(sorter.biggest(List.of(names)));`
const search = (question: string): string => `    T best = things.get(0);
    for (T thing : things)
      if (${question}) best = thing;
    return best;`

const pair = (made: string): string => `${made}
Pair<String, Integer> lamp = new Pair<>(name, meters);
Pair<Integer, Integer> size = new Pair<>(meters, meters * 3);
System.out.println("|\\n".repeat(lamp.right()) + lamp.left());
System.out.println(size.left() + " up, " + size.right() + " wide");`

export const place: Place = {
  id: '67-generics',
  name: 'The Box Maker',
  kind: 'box workshop',
  features: ['boxes in boxes in boxes, up to the roof beam', 'a label on every lid, and one label on the workshop door that says Shop', 'a swing outside with a box for a seat'],
  alive: 'all the lids lift by a finger, one after another, and close again',
  gift: 'swing',
  owner: { name: 'Tadeo', look: { build: 'tall', head: 'curls', extra: 'apron' }, habit: 'wants to know what goes in before he answers' },
  idea: 'Build it once for anything with a name',
  arrive: 'Good evening. What goes in it? Sorry. What do you want?',
  lit: 'It fits. A lamp in a lamp box. Finally.',
  another: {
    code: pair('class Pair<A, B> {\n  private final A a;\n  private final B b;\n  Pair(A a, B b) { this.a = a; this.b = b; }\n  A left() { return a; }\n  B right() { return b; }\n}'),
    line: 1,
    says: 'The long way, and it can do more later. The letters are only names, he says.',
  },
  floors: [
    {
      uses: { '67.any.class': 1, '67.any.why': 0.6, '67.class.fields': 0.3 },
      task: {
        mode: 'body',
        frame: box('«<T>»', '«T»', '«T»').replace('void put(«T» thing)', 'void put(T thing)'),
        checks: [
          { setup: 'String word = "nails";\nint kilos = 12;', want: '5\n======' },
          { setup: 'String word = "tea";\nint kilos = 6;', want: '3\n===' },
          { setup: 'String word = "owl feathers";\nint kilos = 1;', want: '12' },
          { setup: 'String word = "x";\nint kilos = 20;', want: '1\n==========' },
        ],
        answers: [box('<T>', 'T'), box('<T extends Object>', 'T')],
        wrong: [
          { code: box('', 'Object', 'Object'), slip: 'takes everything in, and gives everything back as a mere something' },
          { code: box('', 'String', 'String'), slip: 'builds a box for words, and the kilos stand outside' },
          { code: box('', 'T'), slip: 'uses the letter and never says at the top that it is one' },
        ],
      },
      ask: 'One box. A word goes in, or a weight. Not both.',
      job: 'Make `Box` a box for anything. Behind its name comes `<T>`, and `T` stands wherever the kind of thing should be. Below, one box takes a `word` and one takes `kilos`.',
      given: { word: 'what is on the note', kilos: 'what the box weighs' },
      opener: {
        kind: 'carry',
        code: 'List<String> hats = new ArrayList<>();\nhats.add("felt");\nhats.add("straw");\nString top = hats.get(1);\nSystem.out.println(top.length());\nSystem.out.println(hats.get(0).charAt(0));',
        stops: [
          { line: 5, pick: 'value' },
          { line: 6, pick: 'value' },
        ],
      },
      tell: ['`List<String>`. What is in the corners says what may go in.', 'Every hat came out as a word again. Nobody had to ask.'],
      scrap: {
        code: 'class Pocket<T> {\n  T first;\n  T second;\n}\nPocket<String> coat = new Pocket<>();\ncoat.first = "button";\nPocket<Integer> purse = new Pocket<>();\npurse.first = 5;\nSystem.out.println(coat.first + ", " + (purse.first + 1));',
        notes: [
          'I had a box for words, a box for numbers and a box for hats. All the same box.',
          '`T` is a gap. Whoever builds a box fills it in, `Box<String>`, and then it is `String` in every place.',
          'class Box<___> {\n  private ___ thing;\n  void put(___ thing) { this.thing = thing; }\n  ___ open() { return thing; }\n}',
        ],
      },
      deep: 'In Saltwick anything went into any list, and you found out later. Here the corners say what goes in. A wrong thing is turned away before the program starts, and what you take out is what you put in. Only things fit in the corners, so `Integer` and not `int`. The machine wraps the number up and unwraps it again by itself.',
      done: 'A word box, a weight box. Same wood, same saw.',
    },
    {
      uses: { '67.any.method': 1, '67.rack.make': 0.4, '67.method.write': 0.4 },
      task: {
        mode: 'body',
        starter: belt(''),
        checks: [
          { setup: 'String[] colors = {"red", "green"};\nInteger[] sizes = {4, 7};', want: 'GREEN\n#######' },
          { setup: 'String[] colors = {"blue"};\nInteger[] sizes = {9, 3, 5};', want: 'BLUE\n#####' },
          { setup: 'String[] colors = {"tin", "oak", "gray"};\nInteger[] sizes = {2};', want: 'GRAY\n##' },
          { setup: 'String[] colors = {"red", "red", "pink"};\nInteger[] sizes = {1, 12};', want: 'PINK\n############' },
        ],
        answers: [
          belt('  <T> T last(List<T> boxes) {\n    return boxes.get(boxes.size() - 1);\n  }'),
          belt('  <X> X last(List<X> boxes) {\n    X end = null;\n    for (X box : boxes) end = box;\n    return end;\n  }'),
        ],
        wrong: [
          { code: belt('  T last(List<T> boxes) {\n    return boxes.get(boxes.size() - 1);\n  }'), slip: 'uses `T` without saying first that it is a gap' },
          { code: belt('  <T> T last(List<T> boxes) {\n    return boxes.get(boxes.size());\n  }'), slip: 'reaches one past the end of the belt' },
          { code: belt('  Object last(List<?> boxes) {\n    return boxes.get(boxes.size() - 1);\n  }'), slip: 'gives back a something, and a something has no color' },
        ],
      },
      ask: 'What is last on the belt? A color? A number? Well?',
      job: 'Write `last` for the `Belt`. It gives back the last thing in a list of anything, once for `colors` and once for `sizes`. The `<T>` goes in front of what comes back.',
      given: { colors: 'boxes on the first belt', sizes: 'boxes on the second one' },
      opener: {
        kind: 'toy',
        code: 'class Hands {\n  <T> T pick(T left, T right, boolean l) { return l ? left : right; }\n}\nHands hands = new Hands();\nString s = hands.pick("tea", "ink", {{false|true,false}});\nint n = hands.pick({{3|1..6}}, {{8|7..12}}, {{true|true,false}});\nSystem.out.println(s + " " + n);',
        goal: 'tea 11',
        ask: 'Same hands, words or numbers. Give me tea and eleven.',
      },
      tell: ['Once `T` is a word, once a number. Nobody wrote two methods.', 'It looks at what you hand it and fills the gap in by itself.'],
      scrap: {
        code: 'class Twin {\n  <T> List<T> two(T thing) {\n    return List.of(thing, thing);\n  }\n}\nTwin twin = new Twin();\nSystem.out.println(twin.two("sock"));\nSystem.out.println(twin.two(7));',
        notes: [
          'The belt has no gap in its name. Only this one method has one, so it brings its own.',
          'First the gap in corners, then what comes back, then the name. It looks like it stutters.',
          '<___> ___ last(List<___> boxes) {\n  return boxes.get(___);\n}',
        ],
      },
      deep: 'A gap can belong to a whole class or to a single method. With `<T>` in front the method says that it does not mind what comes, as long as it is the same everywhere. What `T` is this time is read from what you hand over. With `Object` it would run too, but nobody knows what comes back.',
      done: 'Green. Seven. Now I know what goes in.',
    },
    {
      uses: { '67.any.bound': 1, '67.order.sign': 0.6, '67.any.method': 0.5 },
      trap: '67.type.pick',
      task: {
        mode: 'body',
        starter: sorter('<T> T biggest(List<T> things)', search('thing > best')),
        checks: [
          { setup: 'Integer[] weights = {4, 11, 7};\nString[] names = {"Bo", "Ada"};', want: '11 kilos\nBo' },
          { setup: 'Integer[] weights = {9, 3};\nString[] names = {"Kit", "Moe", "Lu"};', want: '9 kilos\nMoe' },
          { setup: 'Integer[] weights = {5};\nString[] names = {"Zoe", "Zac"};', want: '5 kilos\nZoe' },
          { setup: 'Integer[] weights = {-8, -2, -5};\nString[] names = {"Abe"};', want: '-2 kilos\nAbe' },
        ],
        answers: [
          sorter('<T extends Comparable<T>> T biggest(List<T> things)', search('thing.compareTo(best) > 0')),
          sorter('<T extends Comparable<T>> T biggest(List<T> things)', '    List<T> row = new ArrayList<>(things);\n    Collections.sort(row);\n    return row.get(row.size() - 1);'),
        ],
        wrong: [
          { code: sorter('<T> T biggest(List<T> things)', search('thing.compareTo(best) > 0')), slip: 'asks a thing to compare itself, and nobody promised that it can' },
          { code: sorter('<T extends Comparable<T>> T biggest(List<T> things)', search('thing > best')), slip: 'uses the sign that only works for numbers' },
          { code: sorter('<T extends Comparable<T>> T biggest(List<T> things)', search('thing.compareTo(best) < 0')), slip: 'finds the smallest one and is proud of it' },
        ],
      },
      ask: 'The biggest goes at the bottom. Big how? Say it first.',
      job: '`biggest` should find the biggest thing in any list, for `weights` and for `names`. Not every thing can be compared. So let `T` be only what is `Comparable`, and ask with `compareTo` instead of `>`.',
      given: { weights: 'kilos on the scale', names: 'who carries them' },
      opener: {
        kind: 'point',
        code: 'String a = "pear";\nString b = "apple";\nString first = a;\nif (b.compareTo(a) > 0) first = b;\nSystem.out.println(first + " comes first");',
        line: 4,
        want: 'apple comes first',
        ask: 'A to Z, please. Who put the pear in front?',
        why: 'More than zero means after. The one that comes before gives less than zero.',
      },
      tell: ['Words have no `>`. They have `compareTo`, and it answers with a number.', 'Below zero comes before, above zero after. The rest does not matter.'],
      scrap: {
        code: 'class Scale {\n  <T extends Comparable<T>> boolean level(T a, T b) {\n    return a.compareTo(b) == 0;\n  }\n}\nSystem.out.println(new Scale().level(5, 5));\nSystem.out.println(new Scale().level("elm", "oak"));',
        notes: [
          'Which is bigger, a hat or a Tuesday? The machine asked me that too, and it was right to.',
          '`T extends Comparable<T>` lets in only what can be compared with its own kind. Numbers and words can.',
          '<T extends ___<T>> T biggest(List<T> things) {\n  T best = things.get(0);\n  for (T thing : things)\n    if (thing.___(best) ___ 0) best = thing;\n  return best;\n}',
        ],
      },
      deep: 'A bare `T` promises nothing, so you may do almost nothing with it. Behind `extends` you say what it has to be able to do, and that you may then use inside. `extends` stands there for promises too, also where a class would say `implements`. Whoever comes with a list of things that cannot be compared is stopped at the door.',
      done: 'Eleven kilos at the bottom. Bo sits on top.',
    },
  ],
  beacon: {
    uses: { '67.any.class': 1, '67.any.lists': 0.4, '67.fixed.record': 0.5 },
    task: {
      mode: 'body',
      starter: pair(''),
      checks: [
        { setup: 'String name = "lamp";\nint meters = 2;', want: '|\n|\nlamp\n2 up, 6 wide' },
        { setup: 'String name = "star";\nint meters = 4;', want: '|\n|\n|\n|\nstar\n4 up, 12 wide' },
        { setup: 'String name = "moon";\nint meters = 1;', want: '|\nmoon\n1 up, 3 wide' },
        { setup: 'String name = "o";\nint meters = 5;', want: '|\n|\n|\n|\n|\no\n5 up, 15 wide' },
      ],
      answers: [
        pair('record Pair<A, B>(A left, B right) {}'),
        pair('class Pair<A, B> {\n  private final A left;\n  private final B right;\n  Pair(A left, B right) {\n    this.left = left;\n    this.right = right;\n  }\n  A left() { return left; }\n  B right() { return right; }\n}'),
      ],
      wrong: [
        { code: pair('record Pair<T>(T left, T right) {}'), slip: 'has one gap for two things, and they are not of one kind' },
        { code: pair('record Pair(String left, int right) {}'), slip: 'fits the lamp and nothing else in the whole shop' },
        { code: pair('record Pair<A, B>(B left, A right) {}'), slip: 'packs them crosswise' },
      ],
    },
    ask: 'Two things in one box. A name, and how far down.',
    job: 'Make a `Pair` for two things that may be of two kinds. `left()` gives back the first, `right()` the second. The `name` hangs so many `meters` below the roof, and the last lines draw it.',
    given: { name: 'what hangs there', meters: 'how far below the roof' },
    done: 'Two gaps, two things, one box. I may cry.',
  },
  returns: [
    {
      who: 'A pancake stacker',
      uses: { '67.any.class': 1, '67.rack.take': 0.4 },
      task: {
        mode: 'body',
        starter: 'class Pile<T> {\n  private List<T> things = new ArrayList<>();\n\n}\nPile<String> pile = new Pile<>();\nfor (String cake : cakes) pile.put(cake);\nwhile (!pile.empty()) System.out.println(pile.take());',
        checks: [
          { setup: 'String[] cakes = {"plain", "honey"};', want: 'honey\nplain' },
          { setup: 'String[] cakes = {"apple", "burnt", "plain"};', want: 'plain\nburnt\napple' },
          { setup: 'String[] cakes = {"burnt"};', want: 'burnt' },
          { setup: 'String[] cakes = {"egg", "egg", "jam", "egg"};', want: 'egg\njam\negg\negg' },
        ],
        answers: [
          'class Pile<T> {\n  private List<T> things = new ArrayList<>();\n  void put(T thing) { things.add(thing); }\n  T take() { return things.remove(things.size() - 1); }\n  boolean empty() { return things.isEmpty(); }\n}\nPile<String> pile = new Pile<>();\nfor (String cake : cakes) pile.put(cake);\nwhile (!pile.empty()) System.out.println(pile.take());',
          'class Pile<T> {\n  private List<T> things = new ArrayList<>();\n  void put(T thing) { things.add(0, thing); }\n  T take() { return things.remove(0); }\n  boolean empty() { return things.size() == 0; }\n}\nPile<String> pile = new Pile<>();\nfor (String cake : cakes) pile.put(cake);\nwhile (!pile.empty()) System.out.println(pile.take());',
        ],
        wrong: [
          { code: 'class Pile<T> {\n  private List<T> things = new ArrayList<>();\n  void put(T thing) { things.add(thing); }\n  T take() { return things.remove(0); }\n  boolean empty() { return things.isEmpty(); }\n}\nPile<String> pile = new Pile<>();\nfor (String cake : cakes) pile.put(cake);\nwhile (!pile.empty()) System.out.println(pile.take());', slip: 'pulls the lowest one out from under all the others' },
          { code: 'class Pile<T> {\n  private List<T> things = new ArrayList<>();\n  void put(T thing) { things.add(thing); }\n  T take() { return things.get(things.size() - 1); }\n  boolean empty() { return things.size() < 2 || things.remove(0) == null; }\n}\nPile<String> pile = new Pile<>();\nfor (String cake : cakes) pile.put(cake);\nwhile (!pile.empty()) System.out.println(pile.take());', slip: 'looks at the top one and leaves it lying there' },
          { code: 'class Pile<T> {\n  private List<T> things = new ArrayList<>();\n  void put(String thing) { things.add(thing); }\n  String take() { return things.remove(things.size() - 1); }\n  boolean empty() { return things.isEmpty(); }\n}\nPile<String> pile = new Pile<>();\nfor (String cake : cakes) pile.put(cake);\nwhile (!pile.empty()) System.out.println(pile.take());', slip: 'says `T` at the top and `String` further down' },
        ],
      },
      ask: 'New ones go on top. And people eat from the top.',
      job: 'Finish `Pile`, for anything at all. `put` lays a thing on top, `take` takes the top one off and gives it back, `empty` says whether nothing is left. Tonight it holds `cakes`.',
      given: { cakes: 'as they leave the pan' },
      done: 'Honey first. The plain one is cold by now. Life.',
    },
    {
      who: 'A zipper mender',
      uses: { '67.any.lists': 1, '67.array.walk': 0.4 },
      task: {
        mode: 'body',
        starter: 'class Zip {\n\n}\nZip zip = new Zip();\nSystem.out.println(zip.up(List.of(a), List.of(b)));',
        checks: [
          { setup: 'String[] a = {"l", "m", "n"};\nString[] b = {"1", "2", "3"};', want: '[l, 1, m, 2, n, 3]' },
          { setup: 'String[] a = {"x"};\nString[] b = {"y"};', want: '[x, y]' },
          { setup: 'String[] a = {"l", "m"};\nString[] b = {"1", "2", "3", "4"};', want: '[l, 1, m, 2]' },
          { setup: 'String[] a = {"l", "m", "n"};\nString[] b = {"1"};', want: '[l, 1]' },
        ],
        answers: [
          'class Zip {\n  <T> List<T> up(List<T> left, List<T> right) {\n    List<T> row = new ArrayList<>();\n    int teeth = Math.min(left.size(), right.size());\n    for (int i = 0; i < teeth; i++) {\n      row.add(left.get(i));\n      row.add(right.get(i));\n    }\n    return row;\n  }\n}\nZip zip = new Zip();\nSystem.out.println(zip.up(List.of(a), List.of(b)));',
          'class Zip {\n  <T> List<T> up(List<T> left, List<T> right) {\n    List<T> row = new ArrayList<>();\n    int i = 0;\n    while (i < left.size() && i < right.size()) {\n      row.add(left.get(i));\n      row.add(right.get(i++));\n    }\n    return row;\n  }\n}\nZip zip = new Zip();\nSystem.out.println(zip.up(List.of(a), List.of(b)));',
        ],
        wrong: [
          { code: 'class Zip {\n  <T> List<T> up(List<T> left, List<T> right) {\n    List<T> row = new ArrayList<>();\n    for (int i = 0; i < left.size(); i++) {\n      row.add(left.get(i));\n      row.add(right.get(i));\n    }\n    return row;\n  }\n}\nZip zip = new Zip();\nSystem.out.println(zip.up(List.of(a), List.of(b)));', slip: 'pulls on although the other side has no teeth left' },
          { code: 'class Zip {\n  <T> List<T> up(List<T> left, List<T> right) {\n    List<T> row = new ArrayList<>(left);\n    row.addAll(right);\n    return row;\n  }\n}\nZip zip = new Zip();\nSystem.out.println(zip.up(List.of(a), List.of(b)));', slip: 'lays the two sides one behind the other' },
          { code: 'class Zip {\n  <T> List<T> up(List<T> left, List<T> right) {\n    List<T> row = left;\n    for (int i = 0; i < right.size(); i++) row.add(2 * i + 1, right.get(i));\n    return row;\n  }\n}\nZip zip = new Zip();\nSystem.out.println(zip.up(List.of(a), List.of(b)));', slip: 'pushes into a list that was closed when it was made' },
        ],
      },
      ask: 'Left tooth, right tooth. Until one side runs out.',
      job: 'Write `up` for the `Zip`. It makes one list out of two, always a tooth from `a` and then one from `b`. Where one side ends, it stops. Both lists stay as they are.',
      given: { a: 'teeth on the left', b: 'teeth on the right' },
      done: 'Closed. And nobody got caught in it.',
    },
    {
      who: 'A careful grandmother',
      uses: { '67.any.bound': 1, '67.if.write': 0.4 },
      task: {
        mode: 'body',
        starter: 'class Fence<T extends Comparable<T>> {\n  private final T low, high;\n  Fence(T low, T high) { this.low = low; this.high = high; }\n\n}\nFence<Integer> garden = new Fence<>(1, 20);\nFence<String> shelf = new Fence<>("d", "p");\nSystem.out.println(garden.holds(meters) + " " + shelf.holds(book));',
        checks: [
          { setup: 'int meters = 7;\nString book = "moss";', want: 'true true' },
          { setup: 'int meters = 25;\nString book = "ants";', want: 'false false' },
          { setup: 'int meters = 20;\nString book = "zebra";', want: 'true false' },
          { setup: 'int meters = 1;\nString book = "d";', want: 'true true' },
          { setup: 'int meters = 0;\nString book = "owls";', want: 'false true' },
        ],
        answers: [
          'class Fence<T extends Comparable<T>> {\n  private final T low, high;\n  Fence(T low, T high) { this.low = low; this.high = high; }\n  boolean holds(T it) {\n    return it.compareTo(low) >= 0 && it.compareTo(high) <= 0;\n  }\n}\nFence<Integer> garden = new Fence<>(1, 20);\nFence<String> shelf = new Fence<>("d", "p");\nSystem.out.println(garden.holds(meters) + " " + shelf.holds(book));',
          'class Fence<T extends Comparable<T>> {\n  private final T low, high;\n  Fence(T low, T high) { this.low = low; this.high = high; }\n  boolean holds(T it) {\n    if (it.compareTo(low) < 0) return false;\n    return it.compareTo(high) < 1;\n  }\n}\nFence<Integer> garden = new Fence<>(1, 20);\nFence<String> shelf = new Fence<>("d", "p");\nSystem.out.println(garden.holds(meters) + " " + shelf.holds(book));',
        ],
        wrong: [
          { code: 'class Fence<T extends Comparable<T>> {\n  private final T low, high;\n  Fence(T low, T high) { this.low = low; this.high = high; }\n  boolean holds(T it) {\n    return it.compareTo(low) > 0 && it.compareTo(high) < 0;\n  }\n}\nFence<Integer> garden = new Fence<>(1, 20);\nFence<String> shelf = new Fence<>("d", "p");\nSystem.out.println(garden.holds(meters) + " " + shelf.holds(book));', slip: 'leaves whoever leans on the fence outside' },
          { code: 'class Fence<T extends Comparable<T>> {\n  private final T low, high;\n  Fence(T low, T high) { this.low = low; this.high = high; }\n  boolean holds(T it) {\n    return it.compareTo(low) >= 0 || it.compareTo(high) <= 0;\n  }\n}\nFence<Integer> garden = new Fence<>(1, 20);\nFence<String> shelf = new Fence<>("d", "p");\nSystem.out.println(garden.holds(meters) + " " + shelf.holds(book));', slip: 'is content with one side of the fence' },
          { code: 'class Fence<T extends Comparable<T>> {\n  private final T low, high;\n  Fence(T low, T high) { this.low = low; this.high = high; }\n  boolean holds(T it) { return low <= it && it <= high; }\n}\nFence<Integer> garden = new Fence<>(1, 20);\nFence<String> shelf = new Fence<>("d", "p");\nSystem.out.println(garden.holds(meters) + " " + shelf.holds(book));', slip: 'writes it as for numbers, and words do not know that sign' },
        ],
      },
      ask: 'The child plays between one and twenty meters. Not at twenty-one.',
      job: 'Write `holds` for the `Fence`. It says whether something lies between `low` and `high`, both included. It has to work for `meters` and for a `book` on the shelf from `d` to `p`.',
      given: { meters: 'how far the child has gone', book: 'what somebody puts on the shelf' },
      done: 'Seven meters. Good. And moss is a sound book.',
    },
  ],
}
