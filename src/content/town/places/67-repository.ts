import type { Place } from '../../town'

const face = `interface Shelf {
  void add(String thing);
  boolean take(String thing);
}
`
const crate = (head: string, add: string, take: string): string => `${face}class Crate ${head}{
  private final List<String> things = new ArrayList<>();
  public void add(String thing) { ${add}; }
  public boolean take(String thing) { return ${take}; }
}
Shelf shelf = new Crate();
for (String thing : swaps) shelf.add(thing);
for (int i = 0; i < 2; i++)
  System.out.println(shelf.take(wish) ? "here you go" : "gone");`

// Shelf and Crate from downstairs hang in the setup, so that the new shelf is all there is to write.
const cellar = 'interface Shelf { void add(String thing); boolean take(String thing); }\nclass Crate implements Shelf { List<String> things = new ArrayList<>(); public void add(String thing) { things.add(thing); } public boolean take(String thing) { return things.remove(thing); } }'
const drawers = (inside: string): string => `class Drawers implements Shelf {
  private Map<String, Integer> many = new TreeMap<>();
${inside}
}
Shelf shelf = crates ? new Crate() : new Drawers();
for (String thing : swaps) shelf.add(thing);
for (int i = 0; i < 3; i++)
  System.out.print(shelf.take(wish) ? "yes " : "no ");`

const spots = (find: string, show: string): string => `class Shelf {
  private final Map<Integer, String> spots = new HashMap<>();
  void put(int spot, String thing) { spots.put(spot, thing); }
  Optional<String> find(int spot) {
    return ${find};
  }
}
Shelf shelf = new Shelf();
shelf.put(1, "a boat");
shelf.put(4, "a trumpet");
Optional<String> thing = shelf.find(spot);
${show}`

const swap = (middle: string): string => `List<String> shelf = new ArrayList<>(List.of(shop));
List<String> mine = new ArrayList<>(List.of(bag));
${middle}
System.out.println(shelf);
System.out.println(mine);`

const street = (show: string): string => `Map<String, String> lives = new HashMap<>();
lives.put("Ida", "mill");
lives.put("Bo", "barge");
Map<String, String> doors = new HashMap<>();
doors.put("mill", "green door");
${show}`

export const place: Place = {
  id: '67-repository',
  name: 'The Swap Store',
  kind: 'swap shop',
  features: ['nine painted-over shop signs, one on top of the other', 'a counter on wheels, and behind it whatever shelf there is today', 'a lift for boxes that also carries the owner'],
  alive: 'the shelf behind the counter slides away and another one takes its place',
  gift: 'lift',
  owner: { name: 'Rune', look: { build: 'broad', head: 'short', extra: 'apron' }, habit: 'has moved the shop nine times and counts them' },
  idea: 'Change the shelf and leave the counter',
  arrive: 'Come in! Careful, that wall was a door in shop number six.',
  lit: 'Number nine has light. Numbers one to eight are jealous.',
  another: {
    code: swap('int here = shelf.indexOf(want);\nint there = mine.indexOf(give);\nif (here >= 0 && there >= 0) {\n  shelf.set(here, give);\n  mine.set(there, want);\n}'),
    line: 6,
    says: 'I find both places first and lay each thing where the other was. Tidier.',
  },
  floors: [
    {
      uses: { '67.store.face': 1, '67.face.write': 0.5 },
      task: {
        mode: 'body',
        frame: crate('«implements Shelf» ', '«things.add(thing)»', '«things.remove(thing)»'),
        checks: [
          { setup: 'String[] swaps = {"boot", "kite"};\nString wish = "kite";', want: 'here you go\ngone' },
          { setup: 'String[] swaps = {"boot", "lamp", "boot"};\nString wish = "boot";', want: 'here you go\nhere you go' },
          { setup: 'String[] swaps = {"kite"};\nString wish = "piano";', want: 'gone\ngone' },
          { setup: 'String[] swaps = {"sled", "sled", "sled"};\nString wish = "sled";', want: 'here you go\nhere you go' },
        ],
        answers: [
          crate('implements Shelf ', 'things.add(thing)', 'things.remove(thing)'),
          crate('implements Shelf ', 'things.add(0, thing)', 'things.remove(thing) == true'),
        ],
        wrong: [
          { code: crate('implements Shelf ', 'things.add(thing)', 'things.contains(thing)'), slip: 'says yes and never takes it off the shelf, so everybody gets the same kite' },
          { code: crate('', 'things.add(thing)', 'things.remove(thing)'), slip: 'can do it all and never says that it is a `Shelf`' },
          { code: crate('implements Shelf ', 'things.add("thing")', 'things.remove(thing)'), slip: 'puts the word thing on the shelf, over and over' },
        ],
      },
      ask: 'The counter only asks. What the shelf is made of? Your business.',
      job: 'Build a `Crate` that keeps the promise of a `Shelf`. `add` puts a thing in, `take` takes it out and says whether it was there. The `swaps` go in, the `wish` goes out twice.',
      given: { swaps: 'what people brought today', wish: 'what somebody wants' },
      opener: {
        kind: 'carry',
        code: 'List<String> bag = new ArrayList<>();\nbag.add("pin");\nbag.add("cork");\nSystem.out.println(bag.remove("cork"));\nSystem.out.println(bag.remove("cork"));\nSystem.out.println(bag.size());',
        stops: [
          { line: 4, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['`remove` with a thing in the brackets. It looks, takes it out, and answers.', 'The second time there was no cork. It says so and stays calm.'],
      scrap: {
        code: 'interface Bank { void put(int coins); int all(); }\nclass Sock implements Bank {\n  private int coins = 0;\n  public void put(int more) { coins += more; }\n  public int all() { return coins; }\n}\nBank bank = new Sock();\nbank.put(3);\nbank.put(4);\nSystem.out.println(bank.all());',
        notes: [
          'My counter used to know what the shelf was made of. Every new shelf meant a new counter.',
          'The promise only says what can be asked. The crate says how. `remove` already answers with yes or no.',
          'class Crate ___ Shelf {\n  private final List<String> things = new ArrayList<>();\n  public void add(String thing) { things.___(thing); }\n  public boolean take(String thing) { return things.___(thing); }\n}',
        ],
      },
      deep: 'The counter says `Shelf shelf` and never `Crate`, except in the one place where it is built. So it cannot start to rely on something that only a crate can do. A promise like that for keeping things is called a repository in bigger houses. Behind it there may be a list tonight, and tomorrow a whole cellar.',
      done: 'One kite, gone. That is how it is with kites.',
    },
    {
      uses: { '67.store.swap': 1, '67.map.count': 0.6 },
      task: {
        mode: 'body',
        starter: drawers(''),
        checks: [
          { setup: 'boolean crates = true;\nString[] swaps = {"boot", "boot", "kite"};\nString wish = "boot";\n' + cellar, want: 'yes yes no' },
          { setup: 'boolean crates = false;\nString[] swaps = {"boot", "boot", "kite"};\nString wish = "boot";\n' + cellar, want: 'yes yes no' },
          { setup: 'boolean crates = false;\nString[] swaps = {"lamp"};\nString wish = "sled";\n' + cellar, want: 'no no no' },
          { setup: 'boolean crates = false;\nString[] swaps = {"pan", "pan", "pan", "pan"};\nString wish = "pan";\n' + cellar, want: 'yes yes yes' },
          { setup: 'boolean crates = true;\nString[] swaps = {"lamp"};\nString wish = "lamp";\n' + cellar, want: 'yes no no' },
        ],
        answers: [
          drawers('  public void add(String thing) {\n    many.put(thing, many.getOrDefault(thing, 0) + 1);\n  }\n  public boolean take(String thing) {\n    int left = many.getOrDefault(thing, 0);\n    if (left == 0) return false;\n    many.put(thing, left - 1);\n    return true;\n  }'),
          drawers('  public void add(String thing) {\n    many.merge(thing, 1, Integer::sum);\n  }\n  public boolean take(String thing) {\n    if (!many.containsKey(thing)) return false;\n    int left = many.remove(thing) - 1;\n    if (left > 0) many.put(thing, left);\n    return true;\n  }'),
        ],
        wrong: [
          { code: drawers('  public void add(String thing) { many.put(thing, 1); }\n  public boolean take(String thing) {\n    return many.remove(thing) != null;\n  }'), slip: 'only ever has one of a kind, and the crate had two' },
          { code: drawers('  public void add(String thing) {\n    many.put(thing, many.getOrDefault(thing, 0) + 1);\n  }\n  public boolean take(String thing) {\n    return many.getOrDefault(thing, 0) > 0;\n  }'), slip: 'says yes every time and never counts down' },
          { code: drawers('  public void add(String thing) {\n    many.put(thing, many.getOrDefault(thing, 0) + 1);\n  }\n  public boolean take(String thing) {\n    many.put(thing, many.get(thing) - 1);\n    return many.get(thing) >= 0;\n  }'), slip: 'counts down in a drawer that was never there' },
        ],
      },
      ask: 'Moving day! New shelf, same counter. Nobody may notice.',
      job: '`Shelf` and `Crate` are the ones from downstairs. Build `Drawers`, a `Shelf` that only counts how many of each there are. With `crates` or without, the same `swaps` and `wish` get the same answers.',
      given: { crates: 'whether the old crates are back', swaps: 'what people brought', wish: 'what somebody asks for, three times' },
      opener: {
        kind: 'toy',
        code: 'interface Door { String knock(); }\nclass Front implements Door { public String knock() { return "come in"; } }\nclass Back implements Door { public String knock() { return "closed"; } }\nDoor door = {{false|true,false}} ? new Front() : new Back();\nSystem.out.println(door.knock());\ndoor = new {{Back|Front,Back}}();\nSystem.out.println(door.knock());',
        goal: 'come in\nclosed',
        ask: 'I knock twice on `door`. Come in, then closed.',
      },
      tell: ['The line that knocks never changes. Only what stands behind it does.', 'One place decides which one it is. Everybody else only says `Door`.'],
      scrap: {
        code: 'Map<String, Integer> jars = new TreeMap<>();\njars.put("plum", jars.getOrDefault("plum", 0) + 1);\njars.put("plum", jars.getOrDefault("plum", 0) + 1);\nint left = jars.getOrDefault("plum", 0);\nif (left > 0) jars.put("plum", left - 1);\nSystem.out.println(jars);\nSystem.out.println(jars.getOrDefault("pear", 0));',
        notes: [
          'Shop four had drawers. I found out there that two boots are not one boot.',
          '`add` counts up. `take` looks first how many are left. None means `false`, and nothing changes.',
          'int left = many.getOrDefault(___, 0);\nif (left == ___) return ___;\nmany.put(___, ___);\nreturn ___;',
        ],
      },
      deep: 'Two shelves behind one promise. For trying things out you take the light one that forgets everything at night, for the real shop the one that writes things down. The same questions have to get the same answers from both, so you try the same nights on both. That is how one notices that a shelf lies.',
      done: 'Yes, yes, no. Nobody noticed. Tenth time will be easy.',
    },
    {
      uses: { '67.store.maybe': 1, '67.map.count': 0.4 },
      trap: '67.arrow.null',
      task: {
        mode: 'body',
        starter: spots('Optional.of(spots.get(spot))', 'System.out.println(thing.get());'),
        checks: [
          { setup: 'int spot = 4;', want: 'a trumpet' },
          { setup: 'int spot = 7;', want: 'dust' },
          { setup: 'int spot = 1;', want: 'a boat' },
          { setup: 'int spot = 0;', want: 'dust' },
        ],
        answers: [
          spots('Optional.ofNullable(spots.get(spot))', 'System.out.println(thing.orElse("dust"));'),
          spots('Optional.ofNullable(spots.get(spot))', 'if (thing.isPresent()) System.out.println(thing.get());\nelse System.out.println("dust");'),
        ],
        wrong: [
          { code: spots('Optional.of(spots.get(spot))', 'System.out.println(thing.orElse("dust"));'), slip: 'packs nothing into a box that only takes something' },
          { code: spots('Optional.ofNullable(spots.get(spot))', 'System.out.println(thing.get());'), slip: 'reaches into the box without looking' },
          { code: spots('Optional.ofNullable(spots.get(spot))', 'if (thing != null) System.out.println(thing);\nelse System.out.println("dust");'), slip: 'asks whether there is a box, and there always is one' },
        ],
      },
      ask: 'Spot seven? Maybe there is something. Maybe there is dust.',
      job: '`find` gives back an `Optional`, a box that may be empty. Show what lies on the `spot`, or `dust` when nothing does. It falls over in two places, in `find` and in the last line.',
      given: { spot: 'the place somebody points at' },
      opener: {
        kind: 'argue',
        code: 'Map<Integer, String> spots = new HashMap<>();\nspots.put(1, "a boat");\nspots.put(4, "a trumpet");\nSystem.out.println(spots.get(spot).toUpperCase());',
        claim: 'Point anywhere you like. This shelf always has an answer.',
        night: 'int spot = « »;',
        holds: 'got.length() > 0',
        proofs: ['7', '0'],
        why: 'It said nothing, and I shouted at nothing. Then I fell over.',
      },
      tell: ['`get` on a map may give me `null`. Nobody warns me about that.', 'And three lines later somebody uses it. Then it is my fault.'],
      scrap: {
        code: 'Optional<String> mail = Optional.empty();\nOptional<String> post = Optional.of("a card");\nSystem.out.println(mail.isPresent());\nSystem.out.println(post.get());\nSystem.out.println(mail.orElse("no mail"));\nSystem.out.println(post.orElse("no mail"));',
        notes: [
          'It said maybe on the box, so I looked first. If it only says nothing, I forget to look.',
          '`of` wants a thing. `ofNullable` also takes `null` and makes an empty box. `orElse` opens it, whatever is in there.',
          'return Optional.___(spots.get(spot));\n\nSystem.out.println(thing.___("___"));',
        ],
      },
      deep: 'With `null` you have to know that there may be nothing. With `Optional` it says so on the door, `Optional<String> find`, and you do not get at the thing without opening the box. `get` still falls over when it is empty, so `orElse` is the better way in. And an `Optional` is never `null` itself, otherwise it would be for nothing.',
      done: 'Dust. But honest dust. It said so right away.',
    },
  ],
  beacon: {
    uses: { '67.store.whole': 1, '67.fail.early': 0.5, '67.rack.take': 0.4 },
    task: {
      mode: 'body',
      starter: swap(''),
      checks: [
        { setup: 'String[] shop = {"lamp", "kite"};\nString[] bag = {"boot"};\nString want = "lamp";\nString give = "boot";', want: '[kite, boot]\n[lamp]' },
        { setup: 'String[] shop = {"lamp", "kite"};\nString[] bag = {"boot"};\nString want = "lamp";\nString give = "crown";', want: '[lamp, kite]\n[boot]' },
        { setup: 'String[] shop = {"kite"};\nString[] bag = {"boot", "pan"};\nString want = "lamp";\nString give = "pan";', want: '[kite]\n[boot, pan]' },
        { setup: 'String[] shop = {"sled"};\nString[] bag = {"pan", "fork"};\nString want = "sled";\nString give = "pan";', want: '[pan]\n[fork, sled]' },
      ],
      answers: [
        swap('if (shelf.contains(want) && mine.contains(give)) {\n  shelf.remove(want);\n  mine.remove(give);\n  shelf.add(give);\n  mine.add(want);\n}'),
        swap('boolean ready = shelf.contains(want) && mine.contains(give);\nif (ready && shelf.remove(want) && mine.remove(give)) {\n  shelf.add(give);\n  mine.add(want);\n}'),
      ],
      wrong: [
        { code: swap('if (shelf.remove(want) && mine.remove(give)) {\n  shelf.add(give);\n  mine.add(want);\n}'), slip: 'takes the lamp off the shelf before it knows whether there is a boot' },
        { code: swap('if (shelf.contains(want)) {\n  shelf.remove(want);\n  mine.remove(give);\n  shelf.add(give);\n  mine.add(want);\n}'), slip: 'believes in a crown that nobody has' },
        { code: swap('if (shelf.contains(want) && mine.contains(give)) {\n  mine.add(want);\n  shelf.add(give);\n}'), slip: 'gives without taking, and now there are two lamps' },
      ],
    },
    ask: 'You get the lamp, I get the boot. Both, or neither.',
    job: 'Swap what I `want` from the `shop` for what I `give` out of my `bag`. New things go to the end. If one of the two is not there, nothing moves at all.',
    given: { shop: 'what lies on the shelf', bag: 'what I brought', want: 'what I would like', give: 'what I offer for it' },
    done: 'A lamp for one boot. The other one will follow.',
  },
  returns: [
    {
      who: 'A lazy librarian',
      uses: { '67.store.swap': 1, '67.map.set': 0.5 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] asked = {"atlas", "owls", "atlas"};', want: 'atlas 40\nowls 40\natlas 0' },
          { setup: 'String[] asked = {"soup", "soup", "soup"};', want: 'soup 40\nsoup 0\nsoup 0' },
          { setup: 'String[] asked = {"moss"};', want: 'moss 40' },
          { setup: 'String[] asked = {"a", "b", "b", "a", "c"};', want: 'a 40\nb 40\nb 0\na 0\nc 40' },
        ],
        answers: [
          'Set<String> desk = new HashSet<>();\nfor (String book : asked) {\n  int steps = desk.contains(book) ? 0 : 40;\n  desk.add(book);\n  System.out.println(book + " " + steps);\n}',
          'List<String> desk = new ArrayList<>();\nfor (String book : asked) {\n  if (desk.contains(book)) System.out.println(book + " 0");\n  else {\n    System.out.println(book + " 40");\n    desk.add(book);\n  }\n}',
        ],
        wrong: [
          { code: 'Set<String> desk = new HashSet<>();\nfor (String book : asked) {\n  int steps = desk.contains(book) ? 0 : 40;\n  System.out.println(book + " " + steps);\n}', slip: 'never leaves a book on the desk and climbs every time' },
          { code: 'Set<String> desk = new HashSet<>();\nfor (String book : asked) {\n  desk.add(book);\n  int steps = desk.contains(book) ? 0 : 40;\n  System.out.println(book + " " + steps);\n}', slip: 'claims it was lying there all along' },
          { code: 'String last = "";\nfor (String book : asked) {\n  int steps = book.equals(last) ? 0 : 40;\n  last = book;\n  System.out.println(book + " " + steps);\n}', slip: 'only remembers the very last book' },
        ],
      },
      ask: 'The cellar is forty steps down. I go there once per book.',
      job: 'For each book that is `asked` for, show its name and the steps. The first time that is `40`, down to the cellar. After that it stays on the desk, and that is `0`.',
      given: { asked: 'books people want, in order' },
      done: 'Atlas, zero. That is the nicest number in a library.',
    },
    {
      who: 'A new letter carrier',
      uses: { '67.store.maybe': 1, '67.map.count': 0.4 },
      task: {
        mode: 'body',
        starter: street(''),
        checks: [
          { setup: 'String name = "Ida";', want: 'green door' },
          { setup: 'String name = "Bo";', want: 'back it goes' },
          { setup: 'String name = "Mia";', want: 'back it goes' },
          { setup: 'String name = "ida";', want: 'back it goes' },
        ],
        answers: [
          street('Optional<String> door =\n  Optional.ofNullable(lives.get(name)).map(h -> doors.get(h));\nSystem.out.println(door.orElse("back it goes"));'),
          street('String house = lives.get(name);\nString door = house == null ? null : doors.get(house);\nif (door == null) door = "back it goes";\nSystem.out.println(door);'),
        ],
        wrong: [
          { code: street('System.out.println(doors.get(lives.get(name)));'), slip: 'stands in front of a door called null' },
          { code: street('if (lives.containsKey(name))\n  System.out.println(doors.get(lives.get(name)));\nelse System.out.println("back it goes");'), slip: 'finds the barge and looks for a door on it' },
          { code: street('System.out.println(doors.getOrDefault(name, "back it goes"));'), slip: 'looks for a door with that name, and doors are listed by house' },
        ],
      },
      ask: 'A name, a house, a door. Any of them may be missing.',
      job: 'Look up where the `name` lives, and then the door of that house. Show it, for example `green door`. When there is no such person or that house has no door in the list, show `back it goes`.',
      given: { name: 'who the letter is for' },
      done: 'Bo lives on a barge. A barge has no door.',
    },
    {
      who: 'A cloakroom attendant',
      uses: { '67.store.face': 1, '67.array.walk': 0.6 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String[] night = {"red", "blue", "-1", "green"};', want: 'red 1\nblue 2\ngreen 1' },
          { setup: 'String[] night = {"fur", "-1", "fur"};', want: 'fur 1\nfur 1' },
          { setup: 'String[] night = {"a", "b", "c", "-2", "-1", "d", "e"};', want: 'a 1\nb 2\nc 3\nd 1\ne 2' },
          { setup: 'String[] night = {"red"};', want: 'red 1' },
        ],
        answers: [
          'boolean[] full = new boolean[20];\nfor (String what : night) {\n  if (what.startsWith("-")) {\n    full[Integer.parseInt(what.substring(1))] = false;\n    continue;\n  }\n  int hook = 1;\n  while (full[hook]) hook++;\n  full[hook] = true;\n  System.out.println(what + " " + hook);\n}',
          'Map<Integer, String> hooks = new HashMap<>();\nfor (String what : night) {\n  if (what.startsWith("-"))\n    hooks.remove(Integer.parseInt(what.substring(1)));\n  else {\n    int hook = 1;\n    while (hooks.containsKey(hook)) hook++;\n    hooks.put(hook, what);\n    System.out.println(what + " " + hook);\n  }\n}',
        ],
        wrong: [
          { code: 'int hook = 0;\nfor (String what : night) {\n  if (what.startsWith("-")) continue;\n  hook++;\n  System.out.println(what + " " + hook);\n}', slip: 'never uses a hook twice and needs a longer wall' },
          { code: 'int hook = 0;\nfor (String what : night) {\n  if (what.startsWith("-")) {\n    hook--;\n    continue;\n  }\n  hook++;\n  System.out.println(what + " " + hook);\n}', slip: 'hangs green over blue, because one fewer means one less' },
          { code: 'List<String> hooks = new ArrayList<>();\nfor (String what : night) {\n  if (what.startsWith("-"))\n    hooks.remove(Integer.parseInt(what.substring(1)) - 1);\n  else {\n    hooks.add(what);\n    System.out.println(what + " " + hooks.size());\n  }\n}', slip: 'lets all coats move up, and nobody finds their own again' },
        ],
      },
      ask: 'Always the lowest free hook. And everybody gets their own coat back.',
      job: 'A color in the `night` is a coat. It gets the lowest free hook from `1` up, show `red 1`. With `-1` somebody fetches the coat from hook `1`, and that hook is free again.',
      given: { night: 'who comes and who goes' },
      done: 'Green on one. Blue is still on two, and dancing.',
    },
  ],
}
