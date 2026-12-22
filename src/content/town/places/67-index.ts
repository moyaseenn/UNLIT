import type { Place } from '../../town'

const count = (each: string, make = 'new HashMap<>()'): string => `Map<String, Integer> shelf = ${make};
for (String part : parts)
${each}
for (String part : wanted)
  System.out.println(part + " " + shelf.getOrDefault(part, 0));`

const drawers = (each: string, make = 'new TreeMap<>()'): string => `Map<Integer, List<String>> drawers = ${make};
for (String key : keys) {
${each}
}
for (int size : drawers.keySet())
  System.out.println(size + " " + drawers.get(size));`

export const place: Place = {
  id: '67-index',
  name: 'The Parts Store',
  kind: 'spare parts shop',
  features: ['drawers up to the ceiling, and every one with a name in brown ink', 'a ladder on rails that rolls from A to Z', 'a jar on the counter labeled Do Not Know'],
  alive: 'the ladder rolls along the shelves and one drawer after another slides open',
  gift: 'rope',
  owner: { name: 'Winnifred', look: { build: 'old', head: 'bun', extra: 'glasses' }, habit: 'always knows the shelf and never the part' },
  idea: 'Find it by its name, count it there',
  arrive: 'Third shelf, second drawer. Whatever it is. Good evening, dear.',
  lit: 'Top shelf, all the way right. The lamp. I knew.',
  another: {
    code: 'Map<String, Integer> shelf = new TreeMap<>();\nfor (String slip : slips) {\n  String[] half = slip.split(" ");\n  int many = Integer.parseInt(half[0]);\n  shelf.merge(half[1], many, Integer::sum);\n}\nfor (var drawer : shelf.entrySet())\n  if (drawer.getValue() != 0)\n    System.out.println(drawer.getKey() + " " + drawer.getValue());',
    line: 7,
    says: 'An `entrySet` gives me name and number together. One look into the drawer less.',
  },
  floors: [
    {
      uses: { '67.map.count': 1, '67.array.each': 0.5 },
      task: {
        mode: 'body',
        starter: count(''),
        checks: [
          { setup: 'String[] parts = {"cog", "bolt", "cog"};\nString[] wanted = {"cog", "nut"};', want: 'cog 2\nnut 0' },
          { setup: 'String[] parts = {"bolt", "bolt", "bolt"};\nString[] wanted = {"bolt"};', want: 'bolt 3' },
          { setup: 'String[] parts = {"nut", "cog"};\nString[] wanted = {"cog", "nut", "wheel"};', want: 'cog 1\nnut 1\nwheel 0' },
          { setup: 'String[] parts = {"pin", "cog", "pin", "pin"};\nString[] wanted = {"pin", "cog"};', want: 'pin 3\ncog 1' },
        ],
        answers: [
          count('  shelf.put(part, shelf.getOrDefault(part, 0) + 1);'),
          count('  if (shelf.containsKey(part)) shelf.put(part, shelf.get(part) + 1);\n  else shelf.put(part, 1);'),
        ],
        wrong: [
          { code: count('  shelf.put(part, 1);'), slip: 'puts a one in every time, and the old number is gone' },
          { code: count('  shelf.put(part, shelf.get(part) + 1);'), slip: 'opens a drawer that is not there yet and adds one to nothing' },
          { code: count('  shelf.put(part, shelf.getOrDefault(part, 1) + 1);'), slip: 'starts new drawers with a part that nobody brought' },
        ],
      },
      ask: 'How many cogs? I can tell you the drawer, dear.',
      job: 'Count the `parts` on the `shelf`, every kind in its own drawer. The last two lines look up what is `wanted`. A drawer that is not there yet counts as `0`.',
      given: { parts: 'what came in today', wanted: 'what somebody asks for' },
      opener: {
        kind: 'toy',
        code: 'Map<String, Integer> jars = new HashMap<>();\njars.put("salt", 2);\njars.put("mint", 7);\njars.put({{"tea"|"tea","salt","mint"}}, {{4|1..9}});\nSystem.out.println("salt " + jars.get("salt"));\nSystem.out.println(jars.size() + " jars");',
        goal: 'salt 5\n2 jars',
        ask: 'Five in the salt, and no new jar, please.',
      },
      tell: ['A `Map` finds a thing by its name. In Saltwick it wore braces.', 'The same name twice, and still one jar. `put` threw the old number out.'],
      scrap: {
        code: 'Map<String, Integer> hats = new HashMap<>();\nhats.put("felt", 3);\nhats.put("felt", hats.get("felt") + 1);\nSystem.out.println(hats.get("felt"));\nSystem.out.println(hats.get("straw"));\nSystem.out.println(hats.getOrDefault("straw", 0));',
        notes: [
          'I kept my parts in a list and searched it from the front. Every time. For nineteen years.',
          '`get` on a name that is not there gives `null`, and you cannot add one to that.',
          'for (String part : parts)\n  shelf.put(___, shelf.getOrDefault(___, ___) + ___);',
        ],
      },
      deep: 'A `HashMap` is the `dict` from Saltwick. `Map<String, Integer>` says what the names are and what lies in the drawer. `put` and `get` instead of square brackets, and it is `Integer`, not `int`, because a drawer only takes things. Where `d["nut"]` fell over in Saltwick, `get` quietly says `null`. That is why there is `getOrDefault`.',
      done: 'Two cogs, no nut. The nut drawer is over there.',
    },
    {
      uses: { '67.map.group': 1, '67.map.order': 0.5, '67.rack.make': 0.4 },
      task: {
        mode: 'body',
        starter: drawers('  int size = key.length();\n'),
        checks: [
          { setup: 'String[] keys = {"===", "=====", "=-=", "=---="};', want: '3 [===, =-=]\n5 [=====, =---=]' },
          { setup: 'String[] keys = {"=--=", "=="};', want: '2 [==]\n4 [=--=]' },
          { setup: 'String[] keys = {"=-="};', want: '3 [=-=]' },
          { setup: 'String[] keys = {"=--==", "=", "=-===", "==", "-"};', want: '1 [=, -]\n2 [==]\n5 [=--==, =-===]' },
        ],
        answers: [
          drawers('  int size = key.length();\n  if (!drawers.containsKey(size))\n    drawers.put(size, new ArrayList<>());\n  drawers.get(size).add(key);'),
          drawers('  int size = key.length();\n  drawers.computeIfAbsent(size, s -> new ArrayList<>()).add(key);'),
        ],
        wrong: [
          { code: drawers('  int size = key.length();\n  drawers.put(size, new ArrayList<>());\n  drawers.get(size).add(key);'), slip: 'puts a fresh box in every time and throws the full one away' },
          { code: drawers('  int size = key.length();\n  drawers.get(size).add(key);'), slip: 'throws the key into a drawer that nobody has built yet' },
          { code: 'Map<Integer, List<String>> drawers = new TreeMap<>();\nList<String> box = new ArrayList<>();\nfor (String key : keys) {\n  int size = key.length();\n  box.add(key);\n  drawers.put(size, box);\n}\nfor (int size : drawers.keySet())\n  System.out.println(size + " " + drawers.get(size));', slip: 'has one single box, and every drawer thinks it is its own' },
        ],
      },
      ask: 'Keys! A whole bucket. Every length gets its own drawer.',
      job: 'Put the `keys` into `drawers` by how long they are. Every drawer holds a list, and a length that comes for the first time needs a new one. The last lines show them.',
      given: { keys: 'what was in the bucket' },
      opener: {
        kind: 'carry',
        code: 'Map<String, List<Integer>> nests = new TreeMap<>();\nnests.put("owl", new ArrayList<>());\nnests.put("hen", new ArrayList<>());\nnests.get("hen").add(3);\nnests.get("hen").add(5);\nSystem.out.println(nests.get("hen").size());\nSystem.out.println(nests);',
        stops: [
          { line: 6, pick: 'value' },
          { line: 7, pick: 'value' },
        ],
      },
      tell: ['Behind every name there is a whole list now. The owl got one too.', 'The hen comes first. A `TreeMap` keeps its names in order.'],
      scrap: {
        code: 'Map<Boolean, List<Integer>> eggs = new TreeMap<>();\nfor (int size : new int[] {4, 7, 6, 9}) {\n  boolean even = size % 2 == 0;\n  if (!eggs.containsKey(even))\n    eggs.put(even, new ArrayList<>());\n  eggs.get(even).add(size);\n}\nSystem.out.println(eggs);',
        notes: [
          'The drawer was there, the list was not. I dropped the key, and it rolled under the shelf.',
          'First ask whether there is a drawer. If not, build one. Then throw it in, in any case.',
          'if (!drawers.containsKey(___))\n  drawers.put(___, new ArrayList<>());\ndrawers.get(___).add(___);',
        ],
      },
      deep: 'What lies in a drawer may be anything, also a list. The list is only made when the first key of that length comes. `TreeMap` can do what a `HashMap` can and keeps its names sorted. A `HashMap` gives them back in an order nobody promised. In Saltwick a `dict` kept the order in which things came. That is a `LinkedHashMap` here.',
      done: 'Three, then five. My knees thank you for the order.',
    },
    {
      uses: { '67.map.set': 1, '67.if.write': 0.4 },
      trap: '67.rack.make',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] codes = {"A7", "B2", "A7", "C1"};', want: 'again A7\n3 kinds' },
          { setup: 'String[] codes = {"B2", "B2", "B2"};', want: 'again B2\nagain B2\n1 kinds' },
          { setup: 'String[] codes = {"D4", "A7"};', want: '2 kinds' },
          { setup: 'String[] codes = {"A1", "B1", "A1", "B1", "C9"};', want: 'again A1\nagain B1\n3 kinds' },
        ],
        answers: [
          'Set<String> seen = new HashSet<>();\nfor (String code : codes)\n  if (!seen.add(code)) System.out.println("again " + code);\nSystem.out.println(seen.size() + " kinds");',
          'Set<String> seen = new HashSet<>();\nfor (String code : codes) {\n  if (seen.contains(code)) System.out.println("again " + code);\n  seen.add(code);\n}\nSystem.out.println(seen.size() + " kinds");',
        ],
        wrong: [
          { code: 'List<String> seen = new ArrayList<>();\nfor (String code : codes) {\n  if (seen.contains(code)) System.out.println("again " + code);\n  seen.add(code);\n}\nSystem.out.println(seen.size() + " kinds");', slip: 'takes a list, and a list keeps the same thing as often as it comes' },
          { code: 'Set<String> seen = new HashSet<>();\nfor (String code : codes) {\n  seen.add(code);\n  if (seen.contains(code)) System.out.println("again " + code);\n}\nSystem.out.println(seen.size() + " kinds");', slip: 'puts it in first and is then surprised that it is in there' },
          { code: 'Set<String> seen = new HashSet<>();\nfor (String code : codes) seen.add(code);\nSystem.out.println("again " + (codes.length - seen.size()));\nSystem.out.println(seen.size() + " kinds");', slip: 'knows how many came again, and not which' },
        ],
      },
      ask: 'I hear a number and think, I had that one. Did I?',
      job: 'Go through the `codes`. When one has been there before, show `again` and the code. At the end show how many different ones there are, for example `3 kinds`. A `Set` keeps everything only once.',
      given: { codes: 'part numbers as they come in' },
      opener: { kind: 'set', ask: 'Two that come and come again. What do I say?' },
      tell: ['A `Set` is a pile where nothing lies twice. Saltwick had it too.', '`add` even answers. `true` when it was new, `false` when it lay there already.'],
      scrap: {
        code: 'Set<Integer> rooms = new HashSet<>();\nrooms.add(4);\nrooms.add(9);\nrooms.add(4);\nSystem.out.println(rooms.size());\nSystem.out.println(rooms.contains(9));\nSystem.out.println(rooms.contains(5));',
        notes: [
          'I do not want to know how many. I only want to know whether I have seen it.',
          'Ask first, put it in after. The other way round it has always been there already.',
          'Set<String> ___ = new HashSet<>();\nfor (String code : codes) {\n  if (seen.___(code)) ___\n  seen.___(code);\n}',
        ],
      },
      deep: 'A `Set` is a map where only the names count. Asking it takes the same little moment with ten things or a million, because it does not search. It works out the place from the thing itself. For your own things that needs `equals` and `hashCode`, or a `record`, which brings both. Otherwise two equal parts are two strangers.',
      done: 'Again. I knew it. I never forget a shelf.',
    },
  ],
  beacon: {
    uses: { '67.map.count': 1, '67.map.order': 0.7, '67.docs.parse': 0.5 },
    task: {
      mode: 'body',
      checks: [
        { setup: 'String[] slips = {"3 wick", "2 lens", "-1 wick"};', want: 'lens 2\nwick 2' },
        { setup: 'String[] slips = {"4 bolt", "-4 bolt", "1 axle"};', want: 'axle 1' },
        { setup: 'String[] slips = {"5 oil"};', want: 'oil 5' },
        { setup: 'String[] slips = {"2 wick", "7 cog", "1 axle", "5 wick", "-2 cog"};', want: 'axle 1\ncog 5\nwick 7' },
      ],
      answers: [
        'Map<String, Integer> shelf = new TreeMap<>();\nfor (String slip : slips) {\n  String[] half = slip.split(" ");\n  int many = Integer.parseInt(half[0]);\n  shelf.put(half[1], shelf.getOrDefault(half[1], 0) + many);\n}\nfor (String part : shelf.keySet())\n  if (shelf.get(part) != 0)\n    System.out.println(part + " " + shelf.get(part));',
        'Map<String, Integer> shelf = new TreeMap<>();\nfor (String slip : slips) {\n  Scanner in = new Scanner(slip);\n  int many = in.nextInt();\n  String part = in.next();\n  if (shelf.containsKey(part)) many += shelf.get(part);\n  if (many == 0) shelf.remove(part);\n  else shelf.put(part, many);\n}\nfor (String part : shelf.keySet())\n  System.out.println(part + " " + shelf.get(part));',
      ],
      wrong: [
        { code: 'Map<String, Integer> shelf = new TreeMap<>();\nfor (String slip : slips) {\n  String[] half = slip.split(" ");\n  int many = Integer.parseInt(half[0]);\n  shelf.put(half[1], shelf.getOrDefault(half[1], 0) + many);\n}\nfor (String part : shelf.keySet())\n  System.out.println(part + " " + shelf.get(part));', slip: 'shows an empty drawer as if there were something in it' },
        { code: 'Map<String, Integer> shelf = new TreeMap<>();\nfor (String slip : slips) {\n  String[] half = slip.split(" ");\n  shelf.put(half[1], Integer.parseInt(half[0]));\n}\nfor (String part : shelf.keySet())\n  if (shelf.get(part) != 0)\n    System.out.println(part + " " + shelf.get(part));', slip: 'only believes the last slip' },
        { code: 'Map<String, Integer> shelf = new TreeMap<>();\nfor (String slip : slips) {\n  String[] half = slip.split(" ");\n  shelf.put(half[1], shelf.getOrDefault(half[1], 0) + 1);\n}\nfor (String part : shelf.keySet())\n  if (shelf.get(part) != 0)\n    System.out.println(part + " " + shelf.get(part));', slip: 'counts the slips and not what is written on them' },
      ],
    },
    ask: 'The lamp needs parts. All I have is slips, dear.',
    job: 'Each of the `slips` says how many of a part came in, `-1 wick` means one went out. Show what is there now, names from A to Z. An empty drawer does not show up.',
    given: { slips: 'what came and went' },
    done: 'Lens two, wick two. Two lamps, dear! Imagine.',
  },
  returns: [
    {
      who: 'A lost and found clerk',
      uses: { '67.map.order': 1, '67.map.group': 0.5 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] found = {"glove", "umbrella", "glove", "tooth"};', want: 'glove x2\numbrella x1\ntooth x1' },
          { setup: 'String[] found = {"tooth", "tooth", "boot"};', want: 'tooth x2\nboot x1' },
          { setup: 'String[] found = {"wig"};', want: 'wig x1' },
          { setup: 'String[] found = {"zither", "boot", "apple", "zither", "boot"};', want: 'zither x2\nboot x2\napple x1' },
        ],
        answers: [
          'Map<String, Integer> box = new LinkedHashMap<>();\nfor (String thing : found)\n  box.put(thing, box.getOrDefault(thing, 0) + 1);\nfor (String thing : box.keySet())\n  System.out.println(thing + " x" + box.get(thing));',
          'Map<String, Integer> box = new LinkedHashMap<>();\nfor (String thing : found) box.merge(thing, 1, Integer::sum);\nbox.forEach((thing, n) -> System.out.println(thing + " x" + n));',
        ],
        wrong: [
          { code: 'Map<String, Integer> box = new TreeMap<>();\nfor (String thing : found)\n  box.put(thing, box.getOrDefault(thing, 0) + 1);\nfor (String thing : box.keySet())\n  System.out.println(thing + " x" + box.get(thing));', slip: 'sorts them from A to Z, and nobody asked for that' },
          { code: 'Map<String, Integer> box = new LinkedHashMap<>();\nfor (String thing : found) box.put(thing, 1);\nfor (String thing : box.keySet())\n  System.out.println(thing + " x" + box.get(thing));', slip: 'finds every glove for the first time' },
          { code: 'for (int i = 0; i < found.length; i++) {\n  int n = 0;\n  for (String other : found) if (other.equals(found[i])) n++;\n  System.out.println(found[i] + " x" + n);\n}', slip: 'counts right and then says the glove twice' },
        ],
      },
      ask: 'Written down as they came. In that order, please. Always.',
      job: 'Count what was `found`, for example `glove x2`, each thing once and in the order in which it first came. A `LinkedHashMap` remembers that order. Everything else about it you know.',
      given: { found: 'what people handed in' },
      done: 'Two gloves. Both left ones. I looked.',
    },
    {
      who: 'A map seller',
      uses: { '67.map.own': 1, '67.fixed.record': 0.6 },
      task: {
        mode: 'body',
        starter: 'class Spot {\n  int x, y;\n  Spot(int x, int y) { this.x = x; this.y = y; }\n}\nMap<Spot, String> map = new HashMap<>();\nmap.put(new Spot(2, 3), "well");\nmap.put(new Spot(0, 5), "inn");\nSystem.out.println(map.getOrDefault(new Spot(x, y), "grass"));',
        checks: [
          { setup: 'int x = 2;\nint y = 3;', want: 'well' },
          { setup: 'int x = 3;\nint y = 2;', want: 'grass' },
          { setup: 'int x = 0;\nint y = 5;', want: 'inn' },
          { setup: 'int x = 5;\nint y = 0;', want: 'grass' },
        ],
        answers: [
          'record Spot(int x, int y) {}\nMap<Spot, String> map = new HashMap<>();\nmap.put(new Spot(2, 3), "well");\nmap.put(new Spot(0, 5), "inn");\nSystem.out.println(map.getOrDefault(new Spot(x, y), "grass"));',
          'class Spot {\n  int x, y;\n  Spot(int x, int y) { this.x = x; this.y = y; }\n  public boolean equals(Object o) {\n    return o instanceof Spot s && s.x == x && s.y == y;\n  }\n  public int hashCode() { return 31 * x + y; }\n}\nMap<Spot, String> map = new HashMap<>();\nmap.put(new Spot(2, 3), "well");\nmap.put(new Spot(0, 5), "inn");\nSystem.out.println(map.getOrDefault(new Spot(x, y), "grass"));',
        ],
        wrong: [
          { code: 'class Spot {\n  int x, y;\n  Spot(int x, int y) { this.x = x; this.y = y; }\n  public boolean equals(Object o) {\n    return o instanceof Spot s && s.x == x && s.y == y;\n  }\n}\nMap<Spot, String> map = new HashMap<>();\nmap.put(new Spot(2, 3), "well");\nmap.put(new Spot(0, 5), "inn");\nSystem.out.println(map.getOrDefault(new Spot(x, y), "grass"));', slip: 'knows when two are the same, and still looks in the wrong drawer' },
          { code: 'Map<Integer, String> map = new HashMap<>();\nmap.put(2 + 3, "well");\nmap.put(0 + 5, "inn");\nSystem.out.println(map.getOrDefault(x + y, "grass"));', slip: 'adds the two numbers up, and then the well is an inn' },
          { code: 'record Spot(int x, int y) {}\nMap<Spot, String> map = new HashMap<>();\nmap.put(new Spot(2, 3), "well");\nmap.put(new Spot(0, 5), "inn");\nSystem.out.println(map.getOrDefault(new Spot(y, x), "grass"));', slip: 'swaps across and up' },
        ],
      },
      ask: 'The well is on the map. The map says grass.',
      job: 'Say what is at `x` across and `y` up, or `grass`. Right now two equal spots are strangers. A `record` with both numbers compares what is in it. Swap the class for one.',
      given: { x: 'how far across', y: 'how far up' },
      done: 'The well. I have been drinking from it all along.',
    },
    {
      who: 'A seed collector',
      uses: { '67.map.set': 1, '67.map.order': 0.4 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] mine = {"leek", "beet", "kale"};\nString[] yours = {"kale", "corn", "leek"};', want: '[kale, leek]' },
          { setup: 'String[] mine = {"pea"};\nString[] yours = {"corn"};', want: '[]' },
          { setup: 'String[] mine = {"pea", "pea", "dill"};\nString[] yours = {"dill", "pea"};', want: '[dill, pea]' },
          { setup: 'String[] mine = {"beet", "corn"};\nString[] yours = {"corn", "corn", "beet", "rye"};', want: '[beet, corn]' },
        ],
        answers: [
          'Set<String> both = new TreeSet<>();\nfor (String seed : mine) both.add(seed);\nboth.retainAll(List.of(yours));\nSystem.out.println(both);',
          'Set<String> theirs = new HashSet<>();\nfor (String seed : yours) theirs.add(seed);\nSet<String> both = new TreeSet<>();\nfor (String seed : mine)\n  if (theirs.contains(seed)) both.add(seed);\nSystem.out.println(both);',
        ],
        wrong: [
          { code: 'Set<String> both = new TreeSet<>();\nfor (String seed : mine) both.add(seed);\nfor (String seed : yours) both.add(seed);\nSystem.out.println(both);', slip: 'throws everything on one pile' },
          { code: 'List<String> both = new ArrayList<>();\nfor (String a : mine)\n  for (String b : yours)\n    if (a.equals(b)) both.add(a);\nSystem.out.println(both);', slip: 'keeps the same seed twice, and in no order' },
          { code: 'Set<String> both = new TreeSet<>();\nfor (String seed : mine) both.add(seed);\nboth.removeAll(List.of(yours));\nSystem.out.println(both);', slip: 'finds exactly those that only one of the two has' },
        ],
      },
      ask: 'What do we both have? Then we need not swap it.',
      job: 'Show the seeds that are in `mine` and in `yours`, each once and from A to Z, like `[kale, leek]`. A `TreeSet` is a set that keeps itself in order, and it prints like that.',
      given: { mine: 'seeds in my box', yours: 'seeds in the other box' },
      done: 'Kale and leek. Then we both have soup.',
    },
  ],
}
