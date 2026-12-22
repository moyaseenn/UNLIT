import type { Place } from '../../town'

const out = (gap: string, first = 'name + "|"', add = 'teeth[i]'): string => `StringBuilder line = new StringBuilder(${first});
for (int i = 0; i < teeth.length; i++) {
  ${gap}
  line.append(${add});
}
System.out.println(line);`

const drum = (body: string): string => `class Drum {
  void pin(int tooth) {
    System.out.println(".".repeat(tooth) + "x" + ".".repeat(3 - tooth));
  }
}
Drum drum = new Drum();
${body}`

const safe = (write: string, read: string): string => `String line = ${write} + "|" + pins;
System.out.println(line);
String[] half = line.split("\\\\|");
System.out.println(${read});`

export const place: Place = {
  id: '67-encoding',
  name: 'The Music Box',
  kind: 'music box workshop',
  features: ['a brass drum full of pins, as big as a barrel, turning in the window', 'steel combs on the wall, long teeth for low notes', 'a dancer on the roof who stops in the middle of a turn'],
  alive: 'the drum turns, the pins pluck the comb, and the dancer finishes her turn',
  gift: 'music',
  owner: { name: 'Anselma', look: { build: 'old', head: 'headscarf', extra: 'glasses' }, habit: 'hums the answer before she says it' },
  idea: 'Pack it into one line and unpack it',
  arrive: 'Hm hm hmm. That means good evening. You are a little flat.',
  lit: 'Hm hm HMM. Sorry. That was the high one.',
  another: {
    code: drum('String[] part = line.split("\\\\|");\nint times = part.length == 3 ? Integer.parseInt(part[1]) : 1;\nString teeth = part[part.length - 1];\nwhile (times-- > 0)\n  for (String tooth : teeth.split("-"))\n    drum.pin(Integer.parseInt(tooth));'),
    line: 8,
    says: 'I count the pieces and never look at the front. Works until year three.',
  },
  floors: [
    {
      uses: { '67.code.out': 1, '67.text.build': 0.6 },
      task: {
        mode: 'body',
        frame: out('«if (i > 0)» line.append("-");', '«name + "|"»', '«teeth[i]»'),
        checks: [
          { setup: 'String name = "owl";\nint[] teeth = {0, 2, 1};', want: 'owl|0-2-1' },
          { setup: 'String name = "rain";\nint[] teeth = {3, 3};', want: 'rain|3-3' },
          { setup: 'String name = "";\nint[] teeth = {1, 0};', want: '|1-0' },
          { setup: 'String name = "one";\nint[] teeth = {2};', want: 'one|2' },
        ],
        answers: [out('if (i > 0) line.append("-");'), out('if (i != 0) line.append("-");')],
        wrong: [
          { code: out('line.append("-");'), slip: 'puts a dash in front of the very first tooth too' },
          { code: out('if (i > 0) line.append("-");', 'name'), slip: 'glues the name to the teeth, and nobody can tell where it ends' },
          { code: out('if (i > 0) line.append("-");', 'name.isEmpty() ? "" : name + "|"'), slip: 'leaves the bar out when there is no name, and the line gets a new shape' },
        ],
      },
      ask: 'The whole tune on one line. For the post. Hm hm.',
      job: 'Write the tune as one line. First its `name`, then a bar `|`, then the `teeth` with a dash between them, like `owl|0-2-1`. A tune without a name still gets its bar.',
      given: { name: 'what the tune is called', teeth: 'which tooth sounds, in order' },
      opener: {
        kind: 'toy',
        code: 'int[] tune = { {{0|0..3}}, {{0|0..3}}, {{0|0..3}} };\nfor (int tooth : tune)\n  System.out.println(".".repeat(tooth) + "x" + ".".repeat(3 - tooth));',
        goal: 'x...\n..x.\n.x..',
        ask: 'Three pins on my drum. Put them where I hum.',
      },
      tell: ['Every row is one moment, every `x` a pin. The comb has four teeth.', 'Zero, two, one. That is the whole tune. The drum is only bigger.'],
      scrap: {
        code: 'String[] days = {"wed", "thu", "fri"};\nStringBuilder line = new StringBuilder("open:");\nfor (int i = 0; i < days.length; i++) {\n  if (i > 0) line.append(",");\n  line.append(days[i]);\n}\nSystem.out.println(line);',
        notes: [
          'I wrote it so that it looked nice. Then I could not read it back myself.',
          'Between three teeth there are two dashes. So the first one comes without, every other one with.',
          'StringBuilder line = new StringBuilder(___ + "|");\nfor (int i = 0; i < teeth.length; i++) {\n  if (___) line.append("-");\n  line.append(___);\n}',
        ],
      },
      deep: 'A drum weighs four kilos and a line weighs nothing. To keep a thing or send it away, you turn it into text. It does not have to be pretty. It has to say everything, and always in the same places, so that somebody can build the thing again from it. Also when a part of it is empty.',
      done: 'Hm, hmm, hm. Yes. It is all in there.',
    },
    {
      uses: { '67.code.in': 1, '67.text.cut': 0.5, '67.docs.parse': 0.4 },
      task: {
        mode: 'body',
        starter: drum(''),
        checks: [
          { setup: 'String line = "owl|0-2-1";', want: 'owl\nx...\n..x.\n.x..' },
          { setup: 'String line = "rain|3-3";', want: 'rain\n...x\n...x' },
          { setup: 'String line = "one|2";', want: 'one\n..x.' },
          { setup: 'String line = "up|0-1-2-3-2-1";', want: 'up\nx...\n.x..\n..x.\n...x\n..x.\n.x..' },
        ],
        answers: [
          drum('String[] half = line.split("\\\\|");\nSystem.out.println(half[0]);\nfor (String tooth : half[1].split("-"))\n  drum.pin(Integer.parseInt(tooth));'),
          drum('int bar = line.indexOf("|");\nSystem.out.println(line.substring(0, bar));\nfor (char c : line.substring(bar + 1).toCharArray())\n  if (c != \'-\') drum.pin(c - \'0\');'),
        ],
        wrong: [
          { code: drum('String[] half = line.split("|");\nSystem.out.println(half[0]);\nfor (String tooth : half[1].split("-"))\n  drum.pin(Integer.parseInt(tooth));'), slip: 'cuts at a bare bar, and that one means something else in there' },
          { code: drum('String[] half = line.split("\\\\|");\nSystem.out.println(half[0]);\ndrum.pin(Integer.parseInt(half[1]));'), slip: 'takes the whole tune for a single number' },
          { code: drum('String[] half = line.split("\\\\|");\nfor (String tooth : half[1].split("-"))\n  drum.pin(Integer.parseInt(tooth));'), slip: 'forgets to say what the tune is called' },
        ],
      },
      ask: 'A line came in the post. Now make me a drum again.',
      job: 'Take the `line` apart. Show the name of the tune, and then let `drum.pin` set a pin for every tooth. The bar means something special to `split`, so write `split("\\\\|")`.',
      given: { line: 'a tune, as the post brought it' },
      opener: {
        kind: 'carry',
        code: 'String slip = "jam:3:red";\nString[] part = slip.split(":");\nSystem.out.println(part[0]);\nSystem.out.println(Integer.parseInt(part[1]) + 1);\nSystem.out.println(part.length);',
        stops: [
          { line: 4, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['`split` cuts wherever it finds the sign, and the sign falls on the floor.', 'Three pieces, all text. The three became a number when I asked.'],
      scrap: {
        code: 'String slip = "goat|4-1";\nString[] half = slip.split("\\\\|");\nSystem.out.println(half.length);\nint sum = 0;\nfor (String piece : half[1].split("-"))\n  sum += Integer.parseInt(piece);\nSystem.out.println(half[0] + " " + sum);',
        notes: [
          'I cut at the bar and got crumbs, letter by letter. The bar has a second job, nobody told me.',
          'Cut from the big to the small. First at the bar, then the second half at the dashes.',
          'String[] half = line.split("___");\nSystem.out.println(half[___]);\nfor (String tooth : half[___].split("___"))\n  drum.pin(Integer.parseInt(___));',
        ],
      },
      deep: 'What `split` gets is not a sign, it is a pattern. In patterns the bar means either this or that, the dot means any letter, and a few others have second jobs too. Two backslashes in front take that away. In Saltwick `split("|")` cut at the bar. Here it cuts everywhere, and nothing complains. That is the nasty part.',
      done: 'Hm. Hmmm. Hmm. An owl! The post office hummed too.',
    },
    {
      uses: { '67.code.escape': 1, '67.code.in': 0.5 },
      trap: '67.code.out',
      task: {
        mode: 'body',
        starter: safe('title', 'half[0]'),
        checks: [
          { setup: 'String title = "up|down";\nint pins = 4;', want: 'up%7Cdown|4\nup|down' },
          { setup: 'String title = "owl";\nint pins = 9;', want: 'owl|9\nowl' },
          { setup: 'String title = "50% rain";\nint pins = 7;', want: '50%25 rain|7\n50% rain' },
          { setup: 'String title = "a%7Cb";\nint pins = 2;', want: 'a%257Cb|2\na%7Cb' },
          { setup: 'String title = "||";\nint pins = 1;', want: '%7C%7C|1\n||' },
        ],
        answers: [
          safe('title.replace("%", "%25").replace("|", "%7C")', 'half[0].replace("%7C", "|").replace("%25", "%")'),
          'String clean = title.replace("%", "%25");\nclean = clean.replace("|", "%7C");\nString line = clean + "|" + pins;\nSystem.out.println(line);\nString[] half = line.split("\\\\|");\nString back = half[0].replace("%7C", "|");\nSystem.out.println(back.replace("%25", "%"));',
        ],
        wrong: [
          { code: safe('title.replace("|", " ")', 'half[0]'), slip: 'swaps the bar for a space, and it never comes back' },
          { code: safe('title.replace("|", "%7C").replace("%", "%25")', 'half[0].replace("%7C", "|").replace("%25", "%")'), slip: 'packs its own packing once more' },
          { code: safe('title.replace("|", "%7C")', 'half[0].replace("%7C", "|")'), slip: 'forgets that somebody may write a `%` in a title' },
        ],
      },
      ask: 'Who puts a bar in a title? A poet. Naturally.',
      job: 'In a `title` a bar would break the line. Pack it: every `%` becomes `%25`, then every `|` becomes `%7C`. When you read it, unpack in the other order. Behind the title stand its `pins`.',
      given: { title: 'what the poet wrote', pins: 'how many pins it needs' },
      opener: {
        kind: 'argue',
        code: 'String line = title + "|" + 4;\nString[] half = line.split("\\\\|");\nSystem.out.println(half[1]);',
        claim: 'The four is always in the second piece. I count from zero.',
        night: 'String title = « »;',
        holds: 'got.equals("4")',
        proofs: ['"up|down"', '"|"'],
        why: 'A bar in the title. Now everything stands one place further on.',
      },
      tell: ['I cut at every bar. Also at those that belong to the title.', 'A sign with a job may not stand anywhere else. So pack it.'],
      scrap: {
        code: 'String road = "left/right";\nString packed = road.replace("~", "~0").replace("/", "~1");\nSystem.out.println(packed);\nString back = packed.replace("~1", "/").replace("~0", "~");\nSystem.out.println(back);\nSystem.out.println(back.equals(road));',
        notes: [
          'Nobody will ever write a bar in a title, I said. On Tuesday I met the poet.',
          'The packing uses a `%`, so a real `%` gets packed first. Socks, then shoes. Off, it is shoes first.',
          'title.replace("%", "___").replace("|", "___")\n\nhalf[0].replace("___", "|").replace("___", "%")',
        ],
      },
      deep: 'Addresses on the web do it like that. A space in there is `%20`, a bar `%7C`. The number behind it says which sign was meant. The sign that packs has to be packed itself, and first, otherwise you cannot tell your own packing from what somebody wrote. Whoever leaves that out finds out years later.',
      done: 'Up, bar, down. He read it to me. Twice.',
    },
  ],
  beacon: {
    uses: { '67.code.version': 1, '67.code.in': 0.7, '67.loop.nest': 0.3 },
    task: {
      mode: 'body',
      starter: drum('for (String tooth : line.split("-"))\n  drum.pin(Integer.parseInt(tooth));'),
      checks: [
        { setup: 'String line = "0-2-1";', want: 'x...\n..x.\n.x..' },
        { setup: 'String line = "v2|3|1-3";', want: '.x..\n...x\n.x..\n...x\n.x..\n...x' },
        { setup: 'String line = "v2|1|0-0-2";', want: 'x...\nx...\n..x.' },
        { setup: 'String line = "3";', want: '...x' },
        { setup: 'String line = "v2|2|2";', want: '..x.\n..x.' },
      ],
      answers: [
        drum('int times = 1;\nif (line.startsWith("v2|")) {\n  String[] part = line.split("\\\\|");\n  times = Integer.parseInt(part[1]);\n  line = part[2];\n}\nfor (int i = 0; i < times; i++)\n  for (String tooth : line.split("-"))\n    drum.pin(Integer.parseInt(tooth));'),
        drum('String[] part = line.split("\\\\|");\nint times = part.length == 1 ? 1 : Integer.parseInt(part[1]);\nString[] teeth = part[part.length - 1].split("-");\nfor (int i = 0; i < times * teeth.length; i++)\n  drum.pin(Integer.parseInt(teeth[i % teeth.length]));'),
      ],
      wrong: [
        { code: drum('String[] part = line.split("\\\\|");\nint times = Integer.parseInt(part[1]);\nfor (int i = 0; i < times; i++)\n  for (String tooth : part[2].split("-"))\n    drum.pin(Integer.parseInt(tooth));'), slip: 'only reads the new kind, and all the old drums stay silent' },
        { code: drum('if (line.startsWith("v2|")) line = line.split("\\\\|")[2];\nfor (String tooth : line.split("-"))\n  drum.pin(Integer.parseInt(tooth));'), slip: 'reads the new kind and forgets how often it plays' },
        { code: drum('int times = 1;\nif (line.startsWith("v2|")) {\n  String[] part = line.split("\\\\|");\n  times = Integer.parseInt(part[1]);\n  line = part[2];\n}\nfor (String tooth : line.split("-"))\n  for (int i = 0; i < times; i++)\n    drum.pin(Integer.parseInt(tooth));'), slip: 'plays each note three times and not the tune' },
      ],
    },
    ask: 'New lines say how often it plays. The old ones stay good.',
    job: 'A new `line` starts with `v2|`, then comes how often the tune plays, then the teeth, `v2|3|1-3`. An old one is only the teeth and plays once. Set the pins for both kinds.',
    given: { line: 'a tune, from this year or before' },
    done: 'My first tune ever. The mice still know it.',
  },
  returns: [
    {
      who: 'A ticket inspector',
      uses: { '67.code.pattern': 1, '67.if.write': 0.3 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String ticket = "KM-407";', want: 'fine' },
          { setup: 'String ticket = "K-4077";', want: 'off you go' },
          { setup: 'String ticket = "km-407";', want: 'off you go' },
          { setup: 'String ticket = "AB-000";', want: 'fine' },
          { setup: 'String ticket = "KM-4071";', want: 'off you go' },
        ],
        answers: [
          'boolean good = ticket.matches("[A-Z]{2}-[0-9]{3}");\nSystem.out.println(good ? "fine" : "off you go");',
          'if (ticket.matches("[A-Z][A-Z]-[0-9][0-9][0-9]"))\n  System.out.println("fine");\nelse System.out.println("off you go");',
        ],
        wrong: [
          { code: 'boolean good = ticket.matches("[A-Z]+-[0-9]+");\nSystem.out.println(good ? "fine" : "off you go");', slip: 'does not count, so any long number rides along' },
          { code: 'boolean good = ticket.matches("[A-Z]-[0-9]");\nSystem.out.println(good ? "fine" : "off you go");', slip: 'takes one pair of brackets for a whole word, and it is one single sign' },
          { code: 'boolean good = ticket.length() == 6 && ticket.charAt(2) == \'-\';\nSystem.out.println(good ? "fine" : "off you go");', slip: 'only looks at the dash and lets small letters through' },
        ],
      },
      ask: 'Two big letters, a dash, three numbers. Everything else walks.',
      job: 'Show `fine` when the `ticket` fits the pattern, otherwise `off you go`. `matches` checks that. In a pattern `[A-Z]` is one big letter, `[0-9]` one digit, and `{3}` behind it means three of them.',
      given: { ticket: 'what somebody holds out' },
      done: 'He walks. It is a beautiful evening for it.',
    },
    {
      who: 'A knitting aunt',
      uses: { '67.code.in': 1, '67.text.char': 0.5 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String pattern = "k3 p2 k3";', want: 'vvv--vvv' },
          { setup: 'String pattern = "p1 k1 p1";', want: '-v-' },
          { setup: 'String pattern = "k12";', want: 'vvvvvvvvvvvv' },
          { setup: 'String pattern = "p2 k10 p2";', want: '--vvvvvvvvvv--' },
        ],
        answers: [
          'String row = "";\nfor (String bit : pattern.split(" ")) {\n  int many = Integer.parseInt(bit.substring(1));\n  String stitch = bit.charAt(0) == \'k\' ? "v" : "-";\n  row += stitch.repeat(many);\n}\nSystem.out.println(row);',
          'for (String bit : pattern.split(" ")) {\n  int many = Integer.parseInt(bit.substring(1));\n  if (bit.startsWith("k")) System.out.print("v".repeat(many));\n  else System.out.print("-".repeat(many));\n}',
        ],
        wrong: [
          { code: 'String row = "";\nfor (String bit : pattern.split(" ")) {\n  int many = bit.charAt(1);\n  String stitch = bit.charAt(0) == \'k\' ? "v" : "-";\n  row += stitch.repeat(many);\n}\nSystem.out.println(row);', slip: 'takes the sign for the number and knits fifty-one stitches' },
          { code: 'String row = "";\nfor (String bit : pattern.split(" ")) {\n  int many = Integer.parseInt(bit.substring(1, 2));\n  String stitch = bit.charAt(0) == \'k\' ? "v" : "-";\n  row += stitch.repeat(many);\n}\nSystem.out.println(row);', slip: 'reads one digit, and a twelve becomes a one' },
          { code: 'String row = "";\nfor (String bit : pattern.split(" ")) {\n  int many = Integer.parseInt(bit.substring(1));\n  String stitch = bit.charAt(0) == \'p\' ? "v" : "-";\n  row += stitch.repeat(many);\n}\nSystem.out.println(row);', slip: 'knits the scarf inside out' },
        ],
      },
      ask: 'I can read it. You cannot. Draw me the row, dear.',
      job: 'In the `pattern`, `k3` means three knit stitches, they look like `vvv`. `p2` means two purl ones, like `--`. Show the whole row in one piece.',
      given: { pattern: 'one row, as aunts write it' },
      done: 'A little bump in the middle. That is on purpose.',
    },
    {
      who: 'A luggage clerk',
      uses: { '67.code.in': 1, '67.text.char': 0.6, '67.number.rest': 0.5 },
      task: {
        mode: 'body',
        checks: [
          { setup: 'String tag = "4713-5";', want: 'ok' },
          { setup: 'String tag = "4718-5";', want: 'misread' },
          { setup: 'String tag = "20-2";', want: 'ok' },
          { setup: 'String tag = "999-7";', want: 'ok' },
          { setup: 'String tag = "31-5";', want: 'misread' },
        ],
        answers: [
          'String[] half = tag.split("-");\nint sum = 0;\nfor (char c : half[0].toCharArray()) sum += c - \'0\';\nint check = Integer.parseInt(half[1]);\nSystem.out.println(sum % 10 == check ? "ok" : "misread");',
          'int dash = tag.indexOf("-");\nint sum = 0;\nfor (int i = 0; i < dash; i++)\n  sum += Integer.parseInt(tag.substring(i, i + 1));\nif (tag.endsWith("-" + sum % 10)) System.out.println("ok");\nelse System.out.println("misread");',
        ],
        wrong: [
          { code: 'String[] half = tag.split("-");\nint sum = 0;\nfor (char c : half[0].toCharArray()) sum += c;\nint check = Integer.parseInt(half[1]);\nSystem.out.println(sum % 10 == check ? "ok" : "misread");', slip: 'adds up the signs, and the sign four is not the number four' },
          { code: 'String[] half = tag.split("-");\nint sum = 0;\nfor (char c : half[0].toCharArray()) sum += c - \'0\';\nint check = Integer.parseInt(half[1]);\nSystem.out.println(sum == check ? "ok" : "misread");', slip: 'compares the whole sum with a single digit' },
          { code: 'String[] half = tag.split("-");\nint number = Integer.parseInt(half[0]);\nint check = Integer.parseInt(half[1]);\nSystem.out.println(number % 10 == check ? "ok" : "misread");', slip: 'only looks at the last digit' },
        ],
      },
      ask: 'Is that a three or an eight? The suitcase is gone.',
      job: 'The digit behind the dash of the `tag` checks the others. Add up all digits before the dash. The last digit of that sum has to be the one behind it. Show `ok` or `misread`.',
      given: { tag: 'what I think it says' },
      done: 'A three. The suitcase is not gone. Only in Fogmoor.',
    },
  ],
}
