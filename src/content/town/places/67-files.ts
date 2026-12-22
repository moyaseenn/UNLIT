import type { Place } from '../../town'

// The engine has no disk. So a FileReader and a FileWriter of our own stand in for the real ones, and what the player writes is the real thing.
// The reader hands out the lines that hang as a lantern. The writer keeps everything in its hand until it is closed, as a real one does, and only then shows it.
const inbox = (cards: string): string => `String[] cards = {${cards}};\nclass FileReader extends java.io.StringReader { FileReader(String name) { super(String.join("\\n", cards)); } }`
const outbox = 'class FileWriter extends java.io.StringWriter { boolean shut = false; FileWriter(String name) { this(name, false); } FileWriter(String name, boolean more) { if (more) write("monday rain\\n"); } public void close() { if (!shut) System.out.print(this + "click\\n"); shut = true; } }'

const count = (first: string, test: string, next: string): string => `import java.io.*;
BufferedReader in = new BufferedReader(
    new FileReader("night.txt"));
String line = ${first};
while (${test}) {
  System.out.println(line.length() + " holes");
  ${next}
}
in.close();`

const read = (body: string): string => `import java.io.*;
try (BufferedReader in = new BufferedReader(
    new FileReader("night.txt"))) {
${body}
}`

const both = (body: string): string => `import java.io.*;
try (BufferedReader in = new BufferedReader(
       new FileReader("old.txt"));
     PrintWriter out = new PrintWriter(
       new FileWriter("new.txt"))) {
${body}
}`

export const place: Place = {
  id: '67-files',
  name: 'The Punch Office',
  kind: 'punch card office',
  features: ['a hundred little drawers, and all of them shut', 'a machine that bites holes into cards, and bins full of confetti', 'cards with one cut corner, so that none lies upside down'],
  alive: 'a stack of cards runs through the machine and the drawers clap shut in a row',
  gift: 'telescope',
  owner: { name: 'Mortimer', look: { build: 'tall', head: 'hat', extra: 'book' }, habit: 'closes every drawer twice' },
  idea: 'Read line by line and shut the drawer',
  arrive: 'Evening. Is the door shut? Shut it again, please. Thank you.',
  lit: 'Lit, noted, filed, shut. Shut. Good night.',
  floors: [
    {
      uses: { '67.disk.read': 1, '67.loop.while': 0.5 },
      task: {
        mode: 'body',
        frame: count('«in.readLine()»', '«line != null»', '«line = in.readLine()»;'),
        checks: [
          { setup: inbox('"oats", "", "rye"'), want: '4 holes\n0 holes\n3 holes' },
          { setup: inbox('"barley"'), want: '6 holes' },
          { setup: inbox('"", "", "malt"'), want: '0 holes\n0 holes\n4 holes' },
          { setup: inbox('"a", "bb", "ccc", "", "eeeee"'), want: '1 holes\n2 holes\n3 holes\n0 holes\n5 holes' },
        ],
        answers: [count('in.readLine()', 'line != null', 'line = in.readLine();'), count('in.readLine()', '!(line == null)', 'line = in.readLine();')],
        wrong: [
          { code: count('in.readLine()', '!line.isEmpty()', 'line = in.readLine();'), slip: 'takes an empty card for the end of the stack' },
          { code: count('in.readLine()', 'in.readLine() != null', 'line = in.readLine();'), slip: 'lets a card fall on the floor at every look' },
          { code: count('""', 'line != null', 'line = in.readLine();'), slip: 'starts with a card that nobody has put there' },
        ],
      },
      ask: 'One card per line. An empty one is also a card.',
      job: 'Read `night.txt` line by line and show how many letters each has, like `4 holes`. `readLine` hands you the next of the `cards`, and `null` after the last. An empty line is not the end.',
      given: { cards: 'the lines in night.txt' },
      opener: {
        kind: 'carry',
        code: 'import java.io.*;\nvar in = new BufferedReader(new StringReader("tea\\n\\nsalt"));\nString line = in.readLine();\nSystem.out.println(line);\nline = in.readLine();\nSystem.out.println(line.length());\nline = in.readLine();\nSystem.out.println(line);\nSystem.out.println(in.readLine());',
        stops: [
          { line: 6, pick: 'value' },
          { line: 9, pick: 'value' },
        ],
      },
      tell: ['`readLine` gives me one line and moves on. I cannot go back.', 'An empty line is still a line. `null` is no line at all.'],
      scrap: {
        code: 'import java.io.*;\nvar in = new BufferedReader(new StringReader("ox\\nowl\\nant"));\nint many = 0;\nString line = in.readLine();\nwhile (line != null) {\n  if (line.startsWith("o")) many++;\n  line = in.readLine();\n}\nSystem.out.println(many);',
        notes: [
          'I asked twice per round and got every second card. The others were on the floor.',
          'Read one before the loop, and one more at its end. `null` tells you that the drawer is empty.',
          'String line = in.___();\nwhile (line ___ ___) {\n  System.out.println(line.length() + " holes");\n  line = ___;\n}',
        ],
      },
      deep: 'In Saltwick you wrote `for line in file`. Here you ask for each one yourself. The reader stands somewhere in the file, and every `readLine` moves it on, whether you use the line or not. A `FileReader` brings it from the disk letter by letter, and the `BufferedReader` around it takes a whole armful, so that it goes faster.',
      done: 'Four, none, three. The middle card was a rest.',
    },
    {
      uses: { '67.disk.close': 1, '67.disk.write': 0.8 },
      task: {
        mode: 'body',
        starter: 'import java.io.*;\nPrintWriter out = new PrintWriter(\n    new FileWriter("night.txt"));\nfor (String order : orders) out.println(order);',
        checks: [
          { setup: 'String[] orders = {"two wicks", "one lens"};\n' + outbox, want: 'two wicks\none lens\nclick' },
          { setup: 'String[] orders = {"oil"};\n' + outbox, want: 'oil\nclick' },
          { setup: 'String[] orders = {};\n' + outbox, want: 'click' },
          { setup: 'String[] orders = {"rope", "", "rope"};\n' + outbox, want: 'rope\n\nrope\nclick' },
        ],
        answers: [
          'import java.io.*;\ntry (PrintWriter out = new PrintWriter(\n    new FileWriter("night.txt"))) {\n  for (String order : orders) out.println(order);\n}',
          'import java.io.*;\nPrintWriter out = new PrintWriter(\n    new FileWriter("night.txt"));\ntry {\n  for (String order : orders) out.println(order);\n} finally {\n  out.close();\n}',
        ],
        wrong: [
          { code: 'import java.io.*;\nPrintWriter out = new PrintWriter(\n    new FileWriter("night.txt"));\nfor (String order : orders) out.println(order);\nSystem.out.println("click");', slip: 'says click and leaves the drawer open' },
          { code: 'import java.io.*;\nfor (String order : orders)\n  try (PrintWriter out = new PrintWriter(\n      new FileWriter("night.txt"))) {\n    out.println(order);\n  }', slip: 'opens the drawer anew for every line, and that empties it each time' },
          { code: 'import java.io.*;\ntry (PrintWriter out = new PrintWriter(\n    new FileWriter("night.txt"))) {\n  for (String order : orders) System.out.println(order);\n}', slip: 'reads the orders out loud and writes down nothing' },
        ],
      },
      ask: 'I wrote it all down. The file is empty. Explain that.',
      job: 'Every one of the `orders` goes into `night.txt` as a line. But nothing arrives, because nobody shuts the drawer. Open it in the brackets of a `try`, then it shuts by itself, with a click.',
      given: { orders: 'what has to be on file' },
      opener: {
        kind: 'argue',
        code: 'import java.io.*;\nStringWriter drawer = new StringWriter();\nvar out = new PrintWriter(new BufferedWriter(drawer));\nout.println(note);\nSystem.out.println("in the drawer: " + drawer);',
        claim: 'What I have written is written. I saw my hand do it.',
        night: 'String note = « »;',
        holds: 'got.length() > 16',
        proofs: ['"two wicks"', '"oil"'],
        why: 'The drawer is empty. It is all still in its arms.',
      },
      tell: ['Writing goes into my arms first. Who walks to the drawer for one word?', '`close` drops it all into the drawer. Before that there is nothing in it.'],
      scrap: {
        code: 'import java.io.*;\nStringWriter drawer = new StringWriter();\ntry (var out = new PrintWriter(new BufferedWriter(drawer))) {\n  out.println("one lens");\n}\nSystem.out.print(drawer);\nSystem.out.println("shut");',
        notes: [
          'I shut it on the last line. On the day it blew up, nobody got to the last line.',
          'What stands in the brackets behind `try` gets shut at the last brace. Also when something flies out before.',
          'try (PrintWriter out = new PrintWriter(\n    new FileWriter("___"))) {\n  for (String order : ___) out.___(order);\n}',
        ],
      },
      deep: 'In Saltwick that was `with open(...) as out`. The brackets behind `try` do the same. What is opened in there gets shut at the end, however the end comes, and you need no `finally`. Two more things. A `FileWriter` on an old file wipes it first. If you want to add at the end, say `new FileWriter("night.txt", true)`.',
      done: 'Click. Did you hear? I will check. Click.',
    },
    {
      uses: { '67.disk.bad': 1, '67.catch.write': 0.6, '67.docs.parse': 0.4 },
      trap: '67.disk.read',
      task: {
        mode: 'body',
        starter: read('  String line;\n  while ((line = in.readLine()) != null)\n    System.out.println("#".repeat(Integer.parseInt(line)));'),
        checks: [
          { setup: inbox('"4", "x", "7"'), want: '####\nline 2 is bent\n#######' },
          { setup: inbox('"3", "2"'), want: '###\n##' },
          { setup: inbox('"", "5"'), want: 'line 1 is bent\n#####' },
          { setup: inbox('"1", "2", "three", "4", "4.5"'), want: '#\n##\nline 3 is bent\n####\nline 5 is bent' },
        ],
        answers: [
          read('  String line;\n  int at = 0;\n  while ((line = in.readLine()) != null) {\n    at++;\n    try {\n      System.out.println("#".repeat(Integer.parseInt(line)));\n    } catch (NumberFormatException no) {\n      System.out.println("line " + at + " is bent");\n    }\n  }'),
          read('  String line = in.readLine();\n  for (int at = 1; line != null; at++) {\n    if (line.matches("[0-9]+"))\n      System.out.println("#".repeat(Integer.parseInt(line)));\n    else System.out.println("line " + at + " is bent");\n    line = in.readLine();\n  }'),
        ],
        wrong: [
          { code: read('  String line;\n  int at = 0;\n  while ((line = in.readLine()) != null) {\n    try {\n      System.out.println("#".repeat(Integer.parseInt(line)));\n      at++;\n    } catch (NumberFormatException no) {\n      System.out.println("line " + at + " is bent");\n    }\n  }'), slip: 'only counts the good ones, and points at the wrong line' },
          { code: read('  String line;\n  int at = 0;\n  try {\n    while ((line = in.readLine()) != null) {\n      at++;\n      System.out.println("#".repeat(Integer.parseInt(line)));\n    }\n  } catch (NumberFormatException no) {\n    System.out.println("line " + at + " is bent");\n  }'), slip: 'stops the whole machine for one bent card' },
          { code: read('  String line;\n  while ((line = in.readLine()) != null) {\n    try {\n      System.out.println("#".repeat(Integer.parseInt(line)));\n    } catch (NumberFormatException no) { }\n  }'), slip: 'throws bent cards away and tells nobody' },
        ],
      },
      ask: 'One bent card, and the whole machine stands. Every single night.',
      job: 'Every line in `night.txt` should be a whole number and becomes a bar of `#`. When one of the `cards` is not, show for example `line 2 is bent` and go on with the next.',
      given: { cards: 'the lines in night.txt' },
      opener: { kind: 'set', ask: 'Night three. You are the machine. What comes out?' },
      tell: ['Card one is bent, card two is fine. The machine should do both.', 'And it should say which one. Otherwise he looks through all of them again.'],
      scrap: {
        code: 'String[] coins = {"5", "button", "2"};\nint sum = 0;\nint odd = 0;\nfor (String coin : coins) {\n  try { sum += Integer.parseInt(coin); }\n  catch (NumberFormatException no) { odd++; }\n}\nSystem.out.println(sum + " coins, " + odd + " not");',
        notes: [
          'I threw the bent ones away. In spring there was a whole village without pay.',
          'Count the line as soon as you have it, good or bad. And the net goes inside the loop.',
          'while ((line = in.readLine()) != null) {\n  ___++;\n  try {\n    ___\n  } catch (___ no) {\n    System.out.println("line " + ___ + " is bent");\n  }\n}',
        ],
      },
      deep: 'Files come from somewhere, and somebody was tired. One bad line does not make the others bad. So you go on, but not quietly. Say how many there were and where, so that somebody can go and mend them. Reading and testing in one, `(line = in.readLine()) != null`, looks odd, but everybody here writes it like that.',
      done: 'Line two. I will press it flat under my hat.',
    },
  ],
  beacon: {
    uses: { '67.disk.round': 1, '67.disk.close': 0.6, '67.disk.write': 0.5 },
    task: {
      mode: 'body',
      starter: both(''),
      checks: [
        { setup: inbox('"wick 2", "", "  lens 1"') + '\n' + outbox, want: 'wick 2\nlens 1\nclick' },
        { setup: inbox('"oil 5"') + '\n' + outbox, want: 'oil 5\nclick' },
        { setup: inbox('"", "   ", ""') + '\n' + outbox, want: 'click' },
        { setup: inbox('" bolt 9 ", "cog 4", "", "cog 4"') + '\n' + outbox, want: 'bolt 9\ncog 4\ncog 4\nclick' },
      ],
      answers: [
        both('  String line;\n  while ((line = in.readLine()) != null) {\n    line = line.trim();\n    if (!line.isEmpty()) out.println(line);\n  }'),
        both('  String line = in.readLine();\n  while (line != null) {\n    if (line.trim().length() > 0) out.println(line.trim());\n    line = in.readLine();\n  }'),
      ],
      wrong: [
        { code: both('  String line;\n  while ((line = in.readLine()) != null) {\n    if (!line.isEmpty()) out.println(line.trim());\n  }'), slip: 'takes a card with three spaces for a full one' },
        { code: both('  String line;\n  while ((line = in.readLine()) != null) {\n    if (!line.trim().isEmpty()) out.println(line);\n  }'), slip: 'leaves the lens hanging crooked' },
        { code: both('  String line = in.readLine().trim();\n  while (!line.isEmpty()) {\n    out.println(line);\n    line = in.readLine().trim();\n  }'), slip: 'stops at the first empty line' },
      ],
    },
    ask: 'The lamp list. Copied clean. Both drawers shut. Twice.',
    job: 'Copy the `cards` from `old.txt` into `new.txt`. Cut off the spaces around each line with `trim`, and leave the empty ones out. Two drawers are open in the brackets, `in` and `out`.',
    given: { cards: 'the lines in old.txt' },
    done: 'Clean. Click. And once more by hand. Click.',
  },
  returns: [
    {
      who: 'A diary keeper',
      uses: { '67.disk.write': 1, '67.disk.close': 0.6 },
      task: {
        mode: 'body',
        starter: 'import java.io.*;\ntry (PrintWriter out = new PrintWriter(\n    new FileWriter("diary.txt"))) {\n  out.println(today);\n}',
        checks: [
          { setup: 'String today = "tuesday fog";\n' + outbox, want: 'monday rain\ntuesday fog\nclick' },
          { setup: 'String today = "tuesday, ate soup";\n' + outbox, want: 'monday rain\ntuesday, ate soup\nclick' },
          { setup: 'String today = "nothing";\n' + outbox, want: 'monday rain\nnothing\nclick' },
        ],
        answers: [
          'import java.io.*;\ntry (PrintWriter out = new PrintWriter(\n    new FileWriter("diary.txt", true))) {\n  out.println(today);\n}',
          'import java.io.*;\ntry (FileWriter diary = new FileWriter("diary.txt", true)) {\n  diary.write(today + "\\n");\n}',
        ],
        wrong: [
          { code: 'import java.io.*;\ntry (PrintWriter out = new PrintWriter(\n    new FileWriter("diary.txt", false))) {\n  out.println(today);\n}', slip: 'says out loud that it wipes, and wipes' },
          { code: 'import java.io.*;\nPrintWriter out = new PrintWriter(\n    new FileWriter("diary.txt", true));\nout.println(today);', slip: 'adds it, and leaves the book open in the rain' },
          { code: 'import java.io.*;\ntry (PrintWriter out = new PrintWriter(\n    new FileWriter("diary.txt", true))) {\n  out.println("monday rain");\n  out.println(today);\n}', slip: 'writes Monday down a second time' },
        ],
      },
      ask: 'Every evening I write a line. Every morning Monday is gone.',
      job: 'In `diary.txt` stands `monday rain`. The line for `today` should go below it. But a new `FileWriter` wipes the file first. Tell it with a `true` behind the name that it should add.',
      given: { today: 'what happened' },
      done: 'Monday is back. It rained. I had forgotten that.',
    },
    {
      who: 'A counter of sheep',
      uses: { '67.disk.read': 1, '67.docs.parse': 0.5, '67.text.cut': 0.4 },
      task: {
        mode: 'body',
        starter: read(''),
        checks: [
          { setup: inbox('"farm,sheep", "hill,12", "dale,30"'), want: '42 sheep' },
          { setup: inbox('"farm,sheep", "moor,7"'), want: '7 sheep' },
          { setup: inbox('"farm,sheep"'), want: '0 sheep' },
          { setup: inbox('"farm,sheep", "a,1", "b,2", "c,3", "d,100"'), want: '106 sheep' },
        ],
        answers: [
          read('  in.readLine();\n  int all = 0;\n  String line;\n  while ((line = in.readLine()) != null)\n    all += Integer.parseInt(line.split(",")[1]);\n  System.out.println(all + " sheep");'),
          read('  int all = 0;\n  String line = in.readLine();\n  while ((line = in.readLine()) != null) {\n    int comma = line.indexOf(",");\n    all += Integer.parseInt(line.substring(comma + 1));\n  }\n  System.out.println(all + " sheep");'),
        ],
        wrong: [
          { code: read('  int all = 0;\n  String line;\n  while ((line = in.readLine()) != null)\n    all += Integer.parseInt(line.split(",")[1]);\n  System.out.println(all + " sheep");'), slip: 'wants to add the word sheep to the sheep' },
          { code: read('  in.readLine();\n  int all = 0;\n  String line;\n  while ((line = in.readLine()) != null) all++;\n  System.out.println(all + " sheep");'), slip: 'counts farms and says sheep' },
          { code: read('  in.readLine();\n  int all = 0;\n  String line;\n  while ((line = in.readLine()) != null) {\n    all += Integer.parseInt(line.split(",")[1]);\n    in.readLine();\n  }\n  System.out.println(all + " sheep");'), slip: 'skips a line in every round and not only once' },
        ],
      },
      ask: 'All the sheep on one list. I fall asleep at line three.',
      job: 'The first of the `cards` in the file says what stands where. Every line after it is a farm, a comma and its sheep. Add them all up and show for example `42 sheep`.',
      given: { cards: 'the lines in the file' },
      done: 'Forty-two. Zzz. Sorry. Forty-two.',
    },
    {
      who: 'A lighthouse night clerk',
      uses: { '67.disk.round': 1, '67.disk.read': 0.6 },
      task: {
        mode: 'body',
        starter: read(''),
        checks: [
          { setup: 'String[] log = {"calm", "ship", "calm"};\n' + inbox('"calm", "ship", "calm"'), want: 'all there' },
          { setup: 'String[] log = {"calm", "ship"};\n' + inbox('"calm", "shop"'), want: 'line 2 differs' },
          { setup: 'String[] log = {"fog", "fog", "ship"};\n' + inbox('"fog", "fog"'), want: 'line 3 differs' },
          { setup: 'String[] log = {"storm"};\n' + inbox('"storm"'), want: 'all there' },
          { setup: 'String[] log = {"fog", "ship", "calm"};\n' + inbox('"dog", "ship", "clam"'), want: 'line 1 differs\nline 3 differs' },
        ],
        answers: [
          read('  boolean same = true;\n  for (int i = 0; i < log.length; i++)\n    if (!log[i].equals(in.readLine())) {\n      System.out.println("line " + (i + 1) + " differs");\n      same = false;\n    }\n  if (same) System.out.println("all there");'),
          read('  int bad = 0;\n  int at = 0;\n  for (String mine : log) {\n    at++;\n    String line = in.readLine();\n    if (mine.equals(line)) continue;\n    System.out.println("line " + at + " differs");\n    bad++;\n  }\n  if (bad == 0) System.out.println("all there");'),
        ],
        wrong: [
          { code: read('  boolean same = true;\n  for (int i = 0; i < log.length; i++)\n    if (!in.readLine().equals(log[i])) {\n      System.out.println("line " + (i + 1) + " differs");\n      same = false;\n    }\n  if (same) System.out.println("all there");'), slip: 'asks a line that is not there whether it is the same' },
          { code: read('  boolean same = true;\n  String line;\n  int i = 0;\n  while ((line = in.readLine()) != null)\n    if (!log[i++].equals(line)) {\n      System.out.println("line " + i + " differs");\n      same = false;\n    }\n  if (same) System.out.println("all there");'), slip: 'does not notice when the file is too short' },
          { code: read('  boolean same = true;\n  for (int i = 0; i < log.length; i++)\n    if (log[i] != in.readLine()) {\n      System.out.println("line " + (i + 1) + " differs");\n      same = false;\n    }\n  if (same) System.out.println("all there");'), slip: 'compares the paper and not what is written on it' },
        ],
      },
      ask: 'I saved it. Is it really the same? I sleep badly.',
      job: 'Compare the `log` in my head with the file, whose lines are the `cards`. For each line that is not the same, or missing, show for example `line 2 differs`. If all are the same, show `all there`.',
      given: { log: 'what I remember', cards: 'the lines in the file' },
      done: 'All there. Then I can sleep. At six.',
    },
  ],
}
