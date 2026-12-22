import type { Place } from '../../town'

export const place: Place = {
  id: '67-scan',
  name: 'The Conveyor',
  kind: 'sorting hall',
  features: ['a rubber belt that comes out of the wall and goes back in', 'a scale with a red needle in the middle of the way', 'a bell rope for stopping everything'],
  alive: 'the belt runs and crates, boots and once a sleeping cat ride past the door',
  gift: 'tram',
  owner: { name: 'Lindiwe', look: { build: 'broad', head: 'scarf', extra: 'goggles' }, habit: 'never looks up from the belt' },
  idea: 'Take what comes until nothing comes',
  arrive: 'Hello. I am not looking up. Something might come.',
  lit: 'I looked up. Lights. Since when are there lights?',
  another: {
    code: 'List<Integer> boxes = new ArrayList<>();\nfor (int b = belt.nextInt(); b != 0; b = belt.nextInt()) {\n  boxes.add(b);\n}\nint total = 0;\nfor (int b : boxes) {\n  total += b;\n}\nif (boxes.isEmpty()) {\n  System.out.println("IDLE");\n} else {\n  System.out.println(boxes.size());\n  System.out.println(Collections.max(boxes));\n  System.out.println((double) total / boxes.size());\n}',
    line: 2,
    says: 'First grab, question, next grab, all in one line. I was proud of that.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'int total = 0;\nwhile («belt.hasNextInt()») {\n  total = total + «belt.nextInt()»;\n}\nSystem.out.println(«total»);',
        checks: [
          { setup: 'Scanner belt = new Scanner("5 2 10");', want: '17' },
          { setup: 'Scanner belt = new Scanner("8");', want: '8' },
          { setup: 'Scanner belt = new Scanner("");', want: '0' },
          { setup: 'Scanner belt = new Scanner("3 3 3 3");', want: '12' },
        ],
        answers: [
          'int total = 0;\nwhile (belt.hasNextInt()) {\n  total = total + belt.nextInt();\n}\nSystem.out.println(total);',
          'int total = 0;\nwhile (belt.hasNextInt()) {\n  int box = belt.nextInt();\n  total += box;\n}\nSystem.out.println(total);',
        ],
        wrong: [
          { code: 'int total = 0;\nif (belt.hasNextInt()) {\n  total = total + belt.nextInt();\n}\nSystem.out.println(total);', slip: 'takes one box and lets all the others ride past' },
          { code: 'int total = 0;\nwhile (true) {\n  total = total + belt.nextInt();\n}\nSystem.out.println(total);', slip: 'never asks whether there is more, and the last line is never reached' },
          { code: 'int total = 0;\nwhile (belt.hasNextInt()) {\n  total = belt.nextInt();\n}\nSystem.out.println(total);', slip: 'forgets the others and keeps only the last box' },
        ],
      },
      ask: 'How much came in tonight? I cannot count and watch.',
      job: 'Boxes come in on `belt`, one weight after the other. Show their total once nothing comes anymore. An empty belt shows `0`.',
      given: { belt: 'weights in kilos, as they come' },
      opener: {
        kind: 'carry',
        code: 'Scanner belt = new Scanner("6 1 4");\nint first = belt.nextInt();\nint second = belt.nextInt();\nSystem.out.println(second);\nSystem.out.println(belt.hasNextInt());',
        stops: [
          { line: 3, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['A `Scanner` reads what comes. Every `nextInt` takes one number off the belt.', 'What I took is gone from the belt. `hasNextInt` only looks.'],
      scrap: {
        code: 'Scanner post = new Scanner("7 7 2");\nint letters = 0;\nwhile (post.hasNextInt()) {\n  post.nextInt();\n  letters++;\n}\nSystem.out.println(letters);',
        notes: [
          'I never know how many will come. So I ask before every single one.',
          '`hasNextInt()` looks whether there is one. `nextInt()` takes it. Look, take, look, take.',
          'while (___.hasNextInt()) {\n  total = total + ___;\n}',
        ],
      },
      deep: 'A `Scanner` is something that reads for you, from a text, a file or a keyboard. `while` is what it was in Saltwick, with the question in round brackets and the body in braces. `nextInt()` hands over the next number and moves on. Ask for one when nothing is left, and everything stops with an error.',
      done: 'Seventeen kilos. I felt every one of them.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'int limit = 20;\nScanner belt = new Scanner("12 30 8 25");', want: '30\n25\n2' },
          { setup: 'int limit = 10;\nScanner belt = new Scanner("4 10 9");', want: '0' },
          { setup: 'int limit = 5;\nScanner belt = new Scanner("6");', want: '6\n1' },
          { setup: 'int limit = 7;\nScanner belt = new Scanner("");', want: '0' },
          { setup: 'int limit = 15;\nScanner belt = new Scanner("16 16 15 40");', want: '16\n16\n40\n3' },
        ],
        answers: [
          'int heavy = 0;\nwhile (belt.hasNextInt()) {\n  int box = belt.nextInt();\n  if (box > limit) {\n    System.out.println(box);\n    heavy++;\n  }\n}\nSystem.out.println(heavy);',
          'int heavy = 0;\nint box;\nwhile (belt.hasNextInt()) {\n  box = belt.nextInt();\n  if (box <= limit) {\n    continue;\n  }\n  heavy++;\n  System.out.println(box);\n}\nSystem.out.println(heavy);',
        ],
        wrong: [
          { code: 'int heavy = 0;\nwhile (belt.hasNextInt()) {\n  if (belt.nextInt() > limit) {\n    System.out.println(belt.nextInt());\n    heavy++;\n  }\n}\nSystem.out.println(heavy);', slip: 'weighs one box and then holds up the next' },
          { code: 'int heavy = 0;\nwhile (belt.hasNextInt()) {\n  int box = belt.nextInt();\n  if (box >= limit) {\n    System.out.println(box);\n    heavy++;\n  }\n}\nSystem.out.println(heavy);', slip: 'pulls out boxes that weigh exactly the limit' },
          { code: 'int heavy = 0;\nwhile (belt.hasNextInt()) {\n  int box = belt.nextInt();\n  if (box > limit) {\n    System.out.println(box);\n    heavy++;\n  }\n  System.out.println(heavy);\n}', slip: 'calls out the count after every box instead of once' },
        ],
      },
      ask: 'Over the limit, off my belt. Tell me which ones.',
      job: 'Show every box from `belt` that is heavier than `limit`, each on its own line. When the belt is empty, show how many there were.',
      given: { limit: 'kilos the shelf can carry', belt: 'weights in kilos, as they come' },
      opener: {
        kind: 'point',
        code: 'Scanner belt = new Scanner("3 9 4 8");\nwhile (belt.hasNextInt()) {\n  if (belt.nextInt() > 5) {\n    System.out.println(belt.nextInt());\n  }\n}',
        line: 4,
        want: '9\n8',
        ask: 'It should show 9 and 8. Which line overreaches?',
        why: 'It wanted to show this box, but it took the next one.',
      },
      tell: ['Every `nextInt` moves the belt. Count how often my hand goes out.', 'One hand, one box. I name it, and then I can look twice.'],
      scrap: {
        code: 'Scanner fish = new Scanner("9 2 7");\nwhile (fish.hasNextInt()) {\n  int size = fish.nextInt();\n  if (size < 5) {\n    System.out.println("back you go, " + size);\n  }\n}',
        notes: [
          'I had `nextInt()` twice in one round. The second one is never the box I asked about.',
          'Take it once, hang it up under a name, and use the name as often as you like.',
          'int box = ___;\nif (box > ___) {\n  ___\n  ___++;\n}',
        ],
      },
      deep: 'A question that also takes something away is a sneaky one. `nextInt()` does two things: it tells you the number, and it moves on. So write it once a round and give the number a name. A name made inside the braces is new in every round and gone after the closing brace.',
      done: 'Off you go, thirty. And you, twenty-five.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'String wanted = "bolt";\nScanner belt = new Scanner("bolt 5 nut 3 bolt 2 end bolt 9");', want: '7' },
          { setup: 'String wanted = "nut";\nScanner belt = new Scanner("bolt 5 nut 3 end");', want: '3' },
          { setup: 'String wanted = "cog";\nScanner belt = new Scanner("end cog 4");', want: '0' },
          { setup: 'String wanted = "cog";\nScanner belt = new Scanner("spring 6 cog 1 cog 1 end end");', want: '2' },
          { setup: 'String wanted = "spring";\nScanner belt = new Scanner("nut 8 end spring 8");', want: '0' },
        ],
        answers: [
          'int count = 0;\nwhile (belt.hasNext()) {\n  String what = belt.next();\n  if (what.equals("end")) {\n    break;\n  }\n  int many = belt.nextInt();\n  if (what.equals(wanted)) {\n    count += many;\n  }\n}\nSystem.out.println(count);',
          'int count = 0;\nString what = belt.next();\nwhile (!what.equals("end")) {\n  int many = belt.nextInt();\n  if (what.equals(wanted)) {\n    count = count + many;\n  }\n  what = belt.next();\n}\nSystem.out.println(count);',
        ],
        wrong: [
          { code: 'int count = 0;\nwhile (belt.hasNext()) {\n  String what = belt.next();\n  if (what.equals("end")) {\n    break;\n  }\n  int many = belt.nextInt();\n  if (what == wanted) {\n    count += many;\n  }\n}\nSystem.out.println(count);', slip: 'compares two slips of paper, so no bolt is ever the right bolt' },
          { code: 'int count = 0;\nwhile (belt.hasNext()) {\n  String what = belt.next();\n  int many = belt.nextInt();\n  if (what.equals(wanted)) {\n    count += many;\n  }\n}\nSystem.out.println(count);', slip: 'does not stop at the end and grabs a word where a number should be' },
          { code: 'int count = 0;\nwhile (belt.hasNext()) {\n  String what = belt.next();\n  if (what.equals("end")) {\n    break;\n  }\n  int many = belt.nextInt();\n  if (what.equals(wanted)) {\n    count = many;\n  }\n}\nSystem.out.println(count);', slip: 'keeps the last handful and forgets the ones before' },
        ],
      },
      ask: 'A name, a number, a name, a number. Until end.',
      job: '`belt` brings pairs, a word and how many, like `bolt 5`. The word `end` closes the shift, and what comes later belongs to the next one. Show how many of `wanted` came in this shift.',
      given: { wanted: 'the thing she is counting', belt: 'words and numbers, by turns' },
      opener: {
        kind: 'leap',
        code: 'Scanner belt = new Scanner("red blue stop green");\nwhile (belt.hasNext()) {\n  String box = belt.next();\n  if (box.equals("stop")) {\n    break;\n  }\n  System.out.println(box);\n}',
        planks: ['red\nblue', 'red\nblue\nstop', 'red\nblue\ngreen'],
        right: 0,
        why: '`break` puts me outside at once. Nobody shows `stop`, nobody reaches `green`.',
      },
      tell: ['`next` takes a word, whatever it is. One of them is special.', 'I looked at the word first and asked for the rest after.'],
      scrap: {
        code: 'Scanner shop = new Scanner("tea 2 jam 1 closed tea 4");\nwhile (shop.hasNext()) {\n  String what = shop.next();\n  if (what.equals("closed")) {\n    break;\n  }\n  System.out.println(shop.nextInt() + " x " + what);\n}',
        notes: [
          'After the last word there is no number. If I reach for one, I get the wrong thing or nothing.',
          'The word first. If it ends the night, `break`. Only then do I take the number that belongs to it.',
          'String what = ___;\nif (what.equals(___)) {\n  break;\n}\nint many = ___;',
        ],
      },
      deep: '`next()` takes the next word and `nextInt()` the next number, and both move the same belt. `break` is the word you know from Saltwick, it leaves the loop at once. Compare words with `equals`, because the one from the belt is always a new piece of paper, even when it says the same.',
      done: 'Seven bolts. The next nine are not my problem.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      checks: [
        { setup: 'Scanner belt = new Scanner("4 9 5 0 7");', want: '3\n9\n6.0' },
        { setup: 'Scanner belt = new Scanner("0 12");', want: 'IDLE' },
        { setup: 'Scanner belt = new Scanner("7 0");', want: '1\n7\n7.0' },
        { setup: 'Scanner belt = new Scanner("3 4 0");', want: '2\n4\n3.5' },
        { setup: 'Scanner belt = new Scanner("1 2 2 1 0 99 0");', want: '4\n2\n1.5' },
      ],
      answers: [
        'int count = 0;\nint most = 0;\nint total = 0;\nint box = belt.nextInt();\nwhile (box != 0) {\n  count++;\n  total += box;\n  most = Math.max(most, box);\n  box = belt.nextInt();\n}\nif (count == 0) {\n  System.out.println("IDLE");\n} else {\n  System.out.println(count);\n  System.out.println(most);\n  System.out.println((double) total / count);\n}',
        'int count = 0;\nint most = 0;\ndouble total = 0;\nwhile (belt.hasNextInt()) {\n  int box = belt.nextInt();\n  if (box == 0) {\n    break;\n  }\n  count++;\n  total += box;\n  if (box > most) {\n    most = box;\n  }\n}\nif (count == 0) {\n  System.out.println("IDLE");\n} else {\n  System.out.println(count);\n  System.out.println(most);\n  System.out.println(total / count);\n}',
      ],
      wrong: [
        { code: 'int count = 0;\nint most = 0;\nint total = 0;\nwhile (belt.hasNextInt()) {\n  int box = belt.nextInt();\n  count++;\n  total += box;\n  most = Math.max(most, box);\n}\nSystem.out.println(count);\nSystem.out.println(most);\nSystem.out.println((double) total / count);', slip: 'weighs the zero too, and everything that comes after it' },
        { code: 'int count = 0;\nint most = 0;\nint total = 0;\nint box = belt.nextInt();\nwhile (box != 0) {\n  count++;\n  total += box;\n  most = Math.max(most, box);\n  box = belt.nextInt();\n}\nif (count == 0) {\n  System.out.println("IDLE");\n} else {\n  System.out.println(count);\n  System.out.println(most);\n  System.out.println(total / count);\n}', slip: 'divides whole by whole, and the half falls off the belt' },
        { code: 'int count = 0;\nint most = 0;\nint total = 0;\nint box = belt.nextInt();\nwhile (box != 0) {\n  count++;\n  total += box;\n  most = Math.max(most, box);\n  box = belt.nextInt();\n}\nSystem.out.println(count);\nSystem.out.println(most);\nSystem.out.println((double) total / count);', slip: 'shows an average of nothing on a night without boxes' },
      ],
    },
    ask: 'The night report. A zero means I pulled the rope.',
    job: 'Weights come in on `belt` until a `0`. Show how many boxes there were, then the heaviest, then the exact average. If the `0` comes first, show only `IDLE`.',
    given: { belt: 'weights in kilos, as they come' },
    done: 'Three, nine, six. I read that later. Something is coming.',
  },
  returns: [
    {
      who: 'A gate counter',
      task: {
        mode: 'body',
        checks: [
          { setup: 'Scanner gate = new Scanner("in in out in in");', want: '3\n3' },
          { setup: 'Scanner gate = new Scanner("in in in out out out");', want: '0\n3' },
          { setup: 'Scanner gate = new Scanner("");', want: '0\n0' },
          { setup: 'Scanner gate = new Scanner("in out in in in out in out");', want: '2\n3' },
        ],
        answers: [
          'int inside = 0;\nint most = 0;\nwhile (gate.hasNext()) {\n  if (gate.next().equals("in")) {\n    inside++;\n  } else {\n    inside--;\n  }\n  most = Math.max(most, inside);\n}\nSystem.out.println(inside);\nSystem.out.println(most);',
          'int inside = 0;\nint most = 0;\nwhile (gate.hasNext()) {\n  String way = gate.next();\n  if (way.equals("in")) {\n    inside = inside + 1;\n    if (inside > most) {\n      most = inside;\n    }\n  } else {\n    inside = inside - 1;\n  }\n}\nSystem.out.println(inside);\nSystem.out.println(most);',
        ],
        wrong: [
          { code: 'int inside = 0;\nint most = 0;\nwhile (gate.hasNext()) {\n  if (gate.next().equals("in")) {\n    inside++;\n  }\n  if (gate.next().equals("out")) {\n    inside--;\n  }\n  most = Math.max(most, inside);\n}\nSystem.out.println(inside);\nSystem.out.println(most);', slip: 'takes two people off the line and looks at each only once' },
          { code: 'int inside = 0;\nint most = 0;\nwhile (gate.hasNext()) {\n  if (gate.next().equals("in")) {\n    inside++;\n    most++;\n  } else {\n    inside--;\n  }\n}\nSystem.out.println(inside);\nSystem.out.println(most);', slip: 'counts everybody who ever came, not who was there at once' },
        ],
      },
      ask: 'In, in, out. Did I lock somebody in the park?',
      job: '`gate` brings the word `in` or `out` for every person who passes. Show how many are still inside at the end, then the most who were inside at the same time.',
      given: { gate: 'who went which way' },
      done: 'Three. I had better go back and unlock.',
    },
    {
      who: 'A rain collector',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int size = 30;\nScanner rain = new Scanner("12 0 11 9 20");', want: '4' },
          { setup: 'int size = 50;\nScanner rain = new Scanner("10 10 10");', want: 'NOT YET' },
          { setup: 'int size = 5;\nScanner rain = new Scanner("5 5");', want: '1' },
          { setup: 'int size = 20;\nScanner rain = new Scanner("");', want: 'NOT YET' },
          { setup: 'int size = 9;\nScanner rain = new Scanner("4 4 4 4");', want: '3' },
        ],
        answers: [
          'int water = 0;\nint day = 0;\nwhile (water < size && rain.hasNextInt()) {\n  water += rain.nextInt();\n  day++;\n}\nif (water >= size) {\n  System.out.println(day);\n} else {\n  System.out.println("NOT YET");\n}',
          'int water = 0;\nint day = 0;\nwhile (rain.hasNextInt()) {\n  water = water + rain.nextInt();\n  day = day + 1;\n  if (water >= size) {\n    break;\n  }\n}\nif (water >= size) {\n  System.out.println(day);\n} else {\n  System.out.println("NOT YET");\n}',
        ],
        wrong: [
          { code: 'int water = 0;\nint day = 0;\nwhile (rain.hasNextInt()) {\n  water += rain.nextInt();\n  day++;\n}\nif (water >= size) {\n  System.out.println(day);\n} else {\n  System.out.println("NOT YET");\n}', slip: 'waits for the last cloud although the barrel runs over already' },
          { code: 'int water = 0;\nint day = 0;\nwhile (water <= size && rain.hasNextInt()) {\n  water += rain.nextInt();\n  day++;\n}\nif (water >= size) {\n  System.out.println(day);\n} else {\n  System.out.println("NOT YET");\n}', slip: 'keeps going when the barrel is exactly full' },
        ],
      },
      ask: 'My barrel. On which day does it run over my shoes?',
      job: '`rain` brings the litres of one day after the other. Show the number of the day on which the barrel reaches `size` litres, counting from `1`. If it never does, show `NOT YET`.',
      given: { size: 'litres in a full barrel', rain: 'litres, day by day' },
      done: 'Day four. I will wear the old shoes.',
    },
    {
      who: 'A knitter',
      task: {
        mode: 'body',
        checks: [
          { setup: 'Scanner wool = new Scanner("3 # 2 . 1 #");', want: '###..#' },
          { setup: 'Scanner wool = new Scanner("5 x");', want: 'xxxxx' },
          { setup: 'Scanner wool = new Scanner("1 o 1 x 1 o 4 x");', want: 'oxoxxxx' },
          { setup: 'Scanner wool = new Scanner("2 v 0 # 2 v");', want: 'vvvv' },
        ],
        answers: [
          'String row = "";\nwhile (wool.hasNextInt()) {\n  int many = wool.nextInt();\n  String stitch = wool.next();\n  row = row + stitch.repeat(many);\n}\nSystem.out.println(row);',
          'while (wool.hasNext()) {\n  int many = wool.nextInt();\n  String stitch = wool.next();\n  for (int i = 0; i < many; i++) {\n    System.out.print(stitch);\n  }\n}\nSystem.out.println();',
        ],
        wrong: [
          { code: 'String row = "";\nwhile (wool.hasNextInt()) {\n  row = row + wool.next().repeat(wool.nextInt());\n}\nSystem.out.println(row);', slip: 'takes the stitch first, but the number comes first' },
          { code: 'while (wool.hasNextInt()) {\n  int many = wool.nextInt();\n  String stitch = wool.next();\n  System.out.println(stitch.repeat(many));\n}', slip: 'starts a new row for every colour, and the scarf falls apart' },
        ],
      },
      ask: 'Three dark, two light, one dark. Show me the row.',
      job: '`wool` brings a number, then a sign, then the next number and sign, and so on. Show every sign as often as its number says, all in one row.',
      given: { wool: 'how many, and which stitch' },
      done: 'That is my scarf. Only nine metres to go.',
    },
  ],
}
