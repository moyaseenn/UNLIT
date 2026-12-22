import type { Place } from '../../town'

export const place: Place = {
  id: '67-methods',
  name: 'The Tool Crib',
  kind: 'tool shop',
  features: ['tools on hooks, each with its painted outline behind it', 'a hatch in the wall just big enough for one hand', 'a lamp on a long rope that swings over the counter'],
  alive: 'the lamp over the counter swings, slowly, because its rope is long',
  gift: 'swing',
  owner: { name: 'Ekow', look: { build: 'tall', head: 'short', extra: 'toolbelt' }, habit: 'hands you exactly what you said' },
  idea: 'Build your own tool and name it',
  arrive: 'Say what you need. Exactly. I had a man ask for pliars.',
  lit: 'You asked for light. Here is light. Exactly.',
  another: {
    code: 'static int fee(int days) {\n  return fee(days, 0);\n}\nstatic int fee(int days, int late) {\n  return (days - days / 7) * 5 + late * 2;\n}\nstatic void slip(int days, int late) {\n  System.out.println("to pay: " + fee(days, late));\n}',
    line: 2,
    says: 'I let the small one call the big one. Then the sum is only written once.',
  },
  floors: [
    {
      task: {
        mode: 'members',
        frame: 'static int turns(int big, int small) {\n  «                   »\n}',
        checks: [
          { call: 'System.out.println(turns(60, 20));', want: '3' },
          { call: 'System.out.println(turns(48, 12));', want: '4' },
          { call: 'System.out.println(turns(30, 30));', want: '1' },
          { call: 'System.out.println(turns(40, 10) + turns(12, 6));', want: '6' },
        ],
        answers: ['static int turns(int big, int small) {\n  return big / small;\n}', 'static int turns(int big, int small) {\n  int times = big / small;\n  return times;\n}'],
        wrong: [
          { code: 'static int turns(int big, int small) {\n  System.out.println(big / small);\n}', slip: 'shouts the answer through the hatch instead of handing it over' },
          { code: 'static turns(big, small) {\n  return big / small;\n}', slip: 'does not say what kind goes in and what kind comes out' },
          { code: 'static int turns(int big, int small) {\n  return small / big;\n}', slip: 'divides the small wheel by the big one, and nothing turns' },
        ],
      },
      ask: 'Two gears. How often does the small one go round?',
      job: 'Finish the tool `turns`. `big` and `small` are the teeth of two gears. Hand back how often the small one goes round while the big one goes round once.',
      given: { big: 'teeth of the big gear', small: 'teeth of the small gear' },
      opener: {
        kind: 'toy',
        code: 'static double swing(int rope) {\n  return 2 * Math.sqrt(rope);\n}\npublic static void main(String[] args) {\n  int rope = {{1|1..6}};\n  System.out.println("|\\n".repeat(rope) + "o");\n  System.out.println(swing(rope));\n}',
        goal: '|\n|\n|\n|\no\n4.0',
        ask: 'One metre of rope, two seconds. I want four seconds.',
      },
      tell: ['`swing` is a tool. Rope goes in, seconds for one swing come out.', 'Not two metres, four. The tool knew. I only asked it.'],
      scrap: {
        code: 'static int legs(int cats, int birds) {\n  return cats * 4 + birds * 2;\n}\npublic static void main(String[] args) {\n  System.out.println(legs(2, 1));\n}',
        notes: [
          'No `def` here. First stands what comes back, then the name, then what goes in, each with its kind.',
          'What `return` hands over takes the place of the call. So it can go into the next sum.',
          'static int turns(int big, int small) {\n  return ___ / ___;\n}',
        ],
      },
      deep: 'The line on top is a promise. `static int turns(int big, int small)` says that two whole numbers go in and one comes back. I hold you to it, so every way through has to end with a `return` of that kind. `static` stands in front for now. The Tram Works explains it.',
      done: 'Three times. One small wheel, working for three.',
    },
    {
      task: {
        mode: 'members',
        checks: [
          { call: 'lamp(3);', want: '|\n|\n|\no' },
          { call: 'lamp(1);', want: '|\no' },
          { call: 'lamp(0);', want: 'o' },
          { call: 'lamp(1);\nlamp(2);', want: '|\no\n|\n|\no' },
        ],
        answers: [
          'static void lamp(int rope) {\n  for (int i = 0; i < rope; i++) {\n    System.out.println("|");\n  }\n  System.out.println("o");\n}',
          'static void lamp(int rope) {\n  System.out.println("|\\n".repeat(rope) + "o");\n}',
        ],
        wrong: [
          { code: 'static String lamp(int rope) {\n  return "|\\n".repeat(rope) + "o";\n}', slip: 'hands the lamp over, and nobody hangs it up' },
          { code: 'static int lamp(int rope) {\n  for (int i = 0; i < rope; i++) {\n    System.out.println("|");\n  }\n  System.out.println("o");\n}', slip: 'promises a whole number and then never hands one over' },
          { code: 'static void lamp(int rope) {\n  for (int i = 0; i < rope; i++) {\n    System.out.println("|");\n    System.out.println("o");\n  }\n}', slip: 'hangs a lamp on every metre of the rope' },
        ],
      },
      ask: 'This one hands back nothing. It hangs a lamp. Done.',
      job: 'Write the tool `lamp(rope)`. It hands nothing back. It shows a `|` on a line of its own for every metre of `rope`, and below them an `o`.',
      opener: {
        kind: 'leap',
        code: 'static int twice(int n) {\n  return n * 2;\n}\npublic static void main(String[] args) {\n  twice(4);\n  System.out.println(twice(3));\n  twice(5);\n}',
        planks: ['8\n6', '6', '6\n10'],
        right: 1,
        why: '`twice(4)` handed me an 8. Nobody showed it, nobody kept it.',
      },
      tell: ['`twice` hands something back. Who puts it on the sign?', 'What nobody takes is gone. A tool made with `void` only does something.'],
      scrap: {
        code: 'static void stairs(int steps) {\n  for (int i = 1; i <= steps; i++) {\n    System.out.println("_".repeat(i));\n  }\n}\npublic static void main(String[] args) {\n  stairs(3);\n}',
        notes: [
          'I ask first whether I need an answer or a deed. For a deed, `void` stands where the kind was.',
          'The loop goes over the metres, and the lamp comes after the loop, outside its braces.',
          'static void lamp(int rope) {\n  for (int i = 0; i < ___; i++) {\n    ___\n  }\n  ___\n}',
        ],
      },
      deep: '`void` means empty. Such a tool needs no `return`, and there is nothing you could put into a sum. The other kind gives a value and shows nothing by itself. Both are good, they are only not the same. In Saltwick a tool without `return` gave back `None`. Here there is not even that.',
      done: 'Three metres and a lamp. Mind your head.',
    },
    {
      task: {
        mode: 'members',
        checks: [
          { call: 'System.out.println(swing(4));\nSystem.out.println(gap(4, 1));', want: '4.0\n2.0' },
          { call: 'System.out.println(swing(16));\nSystem.out.println(gap(1, 9));', want: '8.0\n4.0' },
          { call: 'System.out.println(gap(16, 16));', want: '0.0' },
          { call: 'System.out.println(swing(0.25));\nSystem.out.println(gap(0.25, 4));', want: '1.0\n3.0' },
        ],
        answers: [
          'static double swing(double rope) {\n  return 2 * Math.sqrt(rope);\n}\nstatic double gap(double a, double b) {\n  return Math.abs(swing(a) - swing(b));\n}',
          'static double swing(double rope) {\n  return 2 * Math.sqrt(rope);\n}\nstatic double gap(double a, double b) {\n  if (a > b) {\n    return swing(a) - swing(b);\n  }\n  return swing(b) - swing(a);\n}',
        ],
        wrong: [
          { code: 'static double swing(double rope) {\n  return 2 * Math.sqrt(rope);\n}\nstatic double gap(double a, double b) {\n  return Math.abs(swing(a - b));\n}', slip: 'ties the two ropes together before it lets them swing' },
          { code: 'static double swing(double rope) {\n  return 2 * Math.sqrt(rope);\n}\nstatic double gap(double a, double b) {\n  return swing(a) - swing(b);\n}', slip: 'goes below zero when the second rope is the longer one' },
          { code: 'static double swing(double rope) {\n  return 2 * Math.sqrt(rope);\n}\nstatic double gap(double a, double b) {\n  if (a > b) {\n    return swing(a) - swing(b);\n  }\n}', slip: 'hands back nothing when the first rope is not the longer one' },
          { code: 'static double swing(double rope) {\n  return 2 * rope;\n}\nstatic double gap(double a, double b) {\n  return Math.abs(swing(a) - swing(b));\n}', slip: 'thinks that twice the rope is twice as slow' },
        ],
      },
      ask: 'Two lamps, two ropes. They never swing together. How far off?',
      job: 'One swing takes `2 * Math.sqrt(rope)` seconds. Write `swing(rope)`, which hands that back, and `gap(a, b)`, which hands back how many seconds two ropes are apart, never below zero. All of it with a point.',
      opener: {
        kind: 'point',
        code: 'static int left(int had, int gave) {\n  return had - gave;\n}\npublic static void main(String[] args) {\n  int had = 10;\n  int gave = 3;\n  System.out.println(left(gave, had));\n}',
        line: 7,
        want: '7',
        ask: 'Ten, three given away. Where did it get crossed?',
        why: 'I go by the order in the brackets. The names stay outside.',
      },
      tell: ['I had ten and gave three. Below zero is not an answer.', 'Two tools may share one name. I look at what you hand me.'],
      scrap: {
        code: 'static double third(double n) {\n  return n / 3;\n}\nstatic double third(double a, double b) {\n  return third(a) + third(b);\n}\npublic static void main(String[] args) {\n  System.out.println(third(6));\n  System.out.println(third(6, 3));\n}',
        notes: [
          'The second tool may use the first one. I had written the same sum twice until I saw that.',
          'Let each rope swing alone, and only then compare. `Math.abs` turns a number below zero around.',
          'static double gap(double a, double b) {\n  return Math.abs(swing(___) - ___);\n}',
        ],
      },
      deep: 'A lamp on a rope does not care how heavy it is or how hard you push it. Only the length counts, and it counts slowly. For twice the time you need four times the rope. That is where the root comes from. Hang one on a string at home and count along, it is true.',
      done: 'Two seconds apart. They will meet again on Thursday.',
    },
  ],
  beacon: {
    task: {
      mode: 'members',
      checks: [
        { call: 'System.out.println(fee(8));\nslip(2, 3);', want: '35\nto pay: 16' },
        { call: 'System.out.println(fee(7, 0));\nslip(14, 1);', want: '30\nto pay: 62' },
        { call: 'System.out.println(fee(1));\nSystem.out.println(fee(1, 1));', want: '5\n7' },
        { call: 'slip(0, 0);', want: 'to pay: 0' },
        { call: 'System.out.println(fee(6) + fee(21, 2));', want: '124' },
      ],
      answers: [
        'static int fee(int days) {\n  return (days - days / 7) * 5;\n}\nstatic int fee(int days, int late) {\n  return fee(days) + late * 2;\n}\nstatic void slip(int days, int late) {\n  System.out.println("to pay: " + fee(days, late));\n}',
        'static int fee(int days) {\n  int free = days / 7;\n  return 5 * days - 5 * free;\n}\nstatic int fee(int days, int late) {\n  int sum = fee(days);\n  sum += 2 * late;\n  return sum;\n}\nstatic void slip(int days, int late) {\n  int sum = fee(days, late);\n  System.out.println("to pay: " + sum);\n}',
      ],
      wrong: [
        { code: 'static int fee(int days) {\n  return days * 5;\n}\nstatic int fee(int days, int late) {\n  return fee(days) + late * 2;\n}\nstatic void slip(int days, int late) {\n  System.out.println("to pay: " + fee(days, late));\n}', slip: 'forgets that every seventh day is free' },
        { code: 'static int fee(int days) {\n  return (days - days / 7) * 5;\n}\nstatic int fee(int days, int late) {\n  return fee(days) + late * 2;\n}\nstatic String slip(int days, int late) {\n  return "to pay: " + fee(days, late);\n}', slip: 'writes the slip and puts it in its own pocket' },
        { code: 'static int fee(int days) {\n  return (days - days / 7) * 5;\n}\nstatic int fee(int late) {\n  return late * 2;\n}\nstatic void slip(int days, int late) {\n  System.out.println("to pay: " + fee(days) + fee(late));\n}', slip: 'gives two tools the same name and the same hands' },
      ],
    },
    ask: 'People bring them back late. I need a tool for people.',
    job: '`fee(days)` hands back `5` coins a day, every seventh day is free. `fee(days, late)` adds `2` for every late day. `slip(days, late)` hands nothing back, it shows that sum as `to pay: 16`.',
    done: 'Sixteen coins, and the drill is still wet. Exactly.',
  },
  returns: [
    {
      who: 'A box maker',
      task: {
        mode: 'members',
        checks: [
          { call: 'System.out.println(card(2, 3, 4));', want: '52' },
          { call: 'System.out.println(card(1, 1, 1));', want: '6' },
          { call: 'System.out.println(card(10, 5, 0));', want: '100' },
          { call: 'System.out.println(card(1, 2, 3) + card(3, 2, 1));', want: '44' },
        ],
        answers: ['static int card(int w, int h, int d) {\n  return 2 * (w * h + h * d + w * d);\n}', 'static int card(int w, int h, int d) {\n  int front = w * h;\n  int side = h * d;\n  int top = w * d;\n  return front + front + side + side + top + top;\n}'],
        wrong: [
          { code: 'static int card(int w, int h, int d) {\n  return w * h * d;\n}', slip: 'works out what fits into the box, not what goes round it' },
          { code: 'static int card(int w, int h, int d) {\n  return w * h + h * d + w * d;\n}', slip: 'makes three sides, and the things fall out at the back' },
        ],
      },
      ask: 'Six sides, one lid. How much card do I cut?',
      job: 'Write `card(w, h, d)`. A box is `w` wide, `h` high and `d` deep, all whole numbers. Hand back how much card its six sides need together.',
      given: { w: 'how wide', h: 'how high', d: 'how deep' },
      done: 'Fifty-two. And one for the cat, who lives in them.',
    },
    {
      who: 'A night traveller',
      task: {
        mode: 'members',
        checks: [
          { call: 'System.out.println(later(22, 5));', want: '3' },
          { call: 'System.out.println(later(9, 2));', want: '11' },
          { call: 'System.out.println(later(23, 1));', want: '0' },
          { call: 'System.out.println(later(20, 52));', want: '0' },
          { call: 'System.out.println(later(later(22, 5), 24));', want: '3' },
        ],
        answers: ['static int later(int hour, int wait) {\n  return (hour + wait) % 24;\n}', 'static int later(int hour, int wait) {\n  int clock = hour + wait;\n  while (clock >= 24) {\n    clock -= 24;\n  }\n  return clock;\n}'],
        wrong: [
          { code: 'static int later(int hour, int wait) {\n  if (hour + wait > 24) {\n    return hour + wait - 24;\n  }\n  return hour + wait;\n}', slip: 'waits for a twenty-fourth hour that no clock shows' },
          { code: 'static int later(int hour, int wait) {\n  return hour + wait % 24;\n}', slip: 'winds only the waiting round the clock, not the hour' },
          { code: 'static void later(int hour, int wait) {\n  System.out.println((hour + wait) % 24);\n}', slip: 'calls the time out loud, and then nobody can go on with it' },
        ],
      },
      ask: 'It is ten at night and five hours to go. Then what?',
      job: 'Write `later(hour, wait)`. It hands back what the clock says `wait` hours after `hour`. The clock goes from `0` to `23` and then starts again at `0`.',
      given: { hour: 'what the clock says now', wait: 'hours to go' },
      done: 'Three in the morning. Who sells tea at three?',
    },
    {
      who: 'A frame maker',
      task: {
        mode: 'members',
        checks: [
          { call: 'frame("HI");', want: '+--+\n|HI|\n+--+' },
          { call: 'frame("TEA TIME");', want: '+--------+\n|TEA TIME|\n+--------+' },
          { call: 'frame("");', want: '++\n||\n++' },
          { call: 'frame("A");\nframe("ME");', want: '+-+\n|A|\n+-+\n+--+\n|ME|\n+--+' },
        ],
        answers: ['static void frame(String word) {\n  String edge = "+" + "-".repeat(word.length()) + "+";\n  System.out.println(edge);\n  System.out.println("|" + word + "|");\n  System.out.println(edge);\n}', 'static String edge(String word) {\n  String line = "+";\n  for (int i = 0; i < word.length(); i++) {\n    line = line + "-";\n  }\n  return line + "+";\n}\nstatic void frame(String word) {\n  System.out.println(edge(word));\n  System.out.println("|" + word + "|");\n  System.out.println(edge(word));\n}'],
        wrong: [
          { code: 'static void frame(String word) {\n  System.out.println("+--+");\n  System.out.println("|" + word + "|");\n  System.out.println("+--+");\n}', slip: 'has only one size, and most pictures do not fit' },
          { code: 'static String frame(String word) {\n  String edge = "+" + "-".repeat(word.length()) + "+";\n  return edge + "\\n|" + word + "|\\n" + edge;\n}', slip: 'builds the frame and never hangs it on the wall' },
        ],
      },
      ask: 'Any word, and a frame that fits. No gaps, please.',
      job: 'Write `frame(word)`. It hands nothing back. It shows `word` between two `|`, with a line of `-` above and below, as long as the word, and a `+` at every corner.',
      done: 'It fits. My father used to talk to empty frames.',
    },
  ],
}
