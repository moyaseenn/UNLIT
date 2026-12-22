import type { Place } from '../../town'

export const place: Place = {
  id: '67-program',
  name: 'The Steam Whistle',
  kind: 'boiler house',
  features: ['a brass whistle on the roof, as big as a bathtub', 'pipes that run over the whole front and all end at one lever', 'a round clock the whistle listens to'],
  alive: 'white steam shoots up, and half a second later you hear it',
  gift: 'fan',
  owner: { name: 'Philippa', look: { build: 'round', head: 'bun', extra: 'shawl' }, habit: 'announces that she is about to announce something' },
  idea: 'Write a whole program from nothing',
  arrive: 'Attention. In a moment I am going to greet you. Hello.',
  lit: 'Announcement. There will be no announcement. It is too beautiful.',
  another: {
    code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int n = Integer.parseInt(in.nextLine());\n    while (n != 0) {\n      String text = in.nextLine();\n      System.out.println(text.toUpperCase() + "!".repeat(n));\n      n = Integer.parseInt(in.nextLine());\n    }\n  }\n}',
    line: 5,
    says: 'I only take whole lines and make the number myself. Then nothing is left lying around.',
  },
  floors: [
    {
      task: {
        mode: 'java-file',
        frame: 'public class Main {\n  «public static void main(String[] args)» {\n    System.out.println(«"TOOT"»);\n    «System.out.println("GOOD EVENING");»\n  }\n}',
        checks: [{ want: 'TOOT\nGOOD EVENING' }],
        answers: ['public class Main {\n  public static void main(String[] args) {\n    System.out.println("TOOT");\n    System.out.println("GOOD EVENING");\n  }\n}', 'public class Main {\n  static void toot(String text) {\n    System.out.println("TOOT\\n" + text);\n  }\n  public static void main(String[] args) {\n    toot("GOOD EVENING");\n  }\n}'],
        wrong: [
          { code: 'public class Main {\n  public static void Main(String[] args) {\n    System.out.println("TOOT");\n    System.out.println("GOOD EVENING");\n  }\n}', slip: 'writes main with a big letter, and that is somebody else' },
          { code: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("TOOT");\n    System.out.println("GOOD EVENING");\n}', slip: 'opens two braces and closes only one of them' },
          { code: 'public class Main {\n  System.out.println("TOOT");\n  System.out.println("GOOD EVENING");\n}', slip: 'puts the lines into the class, where nobody ever starts' },
        ],
      },
      ask: 'I shall now say that I shall say good evening.',
      job: 'Write the line with `main` into the class `Main`, word for word as in the scrap. Inside it, show `TOOT`, and on the next line `GOOD EVENING`.',
      opener: {
        kind: 'point',
        code: 'public class Main {\n  static void whistle() {\n    System.out.println("TOOT");\n  }\n}',
        line: 2,
        want: 'TOOT',
        ask: 'All of it is there. Why does nothing whistle?',
        why: 'I look for `main` and start there. Nobody else is ever called.',
      },
      tell: ['A whole program, and nothing comes. Something has the wrong name.', '`main` is the lever. Everything else waits until `main` calls it.'],
      scrap: {
        code: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("kettle on");\n  }\n}',
        notes: [
          'Two shells, one in the other. Outside the class, inside it `main`, and only in there something happens.',
          'I copied the long line letter by letter. What its words mean comes later, one house at a time.',
          'public class Main {\n  public static void ___(String[] ___) {\n    ___\n  }\n}',
        ],
      },
      deep: 'In Saltwick the first line of a file is where it begins. Here a file is full of classes, and I have to know where to start, so I look for one method that is called `main` and looks exactly like this one. `args` would be words given along at the start. We never use them, but they have to stand there.',
      done: 'That was the announcement. I am still trembling.',
    },
    {
      task: {
        mode: 'java-file',
        starter: 'public class Main {\n  public static void main(String[] args) {\n    \n  }\n}',
        checks: [
          { setup: '3\n', want: 'TOOT\nTOOT\nTOOT' },
          { setup: '1\n', want: 'TOOT' },
          { setup: '7\n', want: 'TOOT\nTOOT\nTOOT\nTOOT\nTOOT\nTOOT\nTOOT' },
          { setup: '5\n', want: 'TOOT\nTOOT\nTOOT\nTOOT\nTOOT' },
        ],
        answers: [
          'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int hour = in.nextInt();\n    for (int i = 0; i < hour; i++) {\n      System.out.println("TOOT");\n    }\n  }\n}',
          'import java.util.*;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int hour = in.nextInt();\n    while (hour > 0) {\n      System.out.println("TOOT");\n      hour--;\n    }\n  }\n}',
        ],
        wrong: [
          { code: 'public class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int hour = in.nextInt();\n    for (int i = 0; i < hour; i++) {\n      System.out.println("TOOT");\n    }\n  }\n}', slip: 'uses a Scanner without fetching it from the shelf first' },
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int hour = in.nextInt();\n    for (int i = 0; i <= hour; i++) {\n      System.out.println("TOOT");\n    }\n  }\n}', slip: 'whistles once more than the clock says' },
          { code: 'public class Main {\n  public static void main(String[] args) {\n    for (int i = 0; i < 3; i++) {\n      System.out.println("TOOT");\n    }\n  }\n}', slip: 'never asks what time it is and always whistles three' },
        ],
      },
      ask: 'Somebody types the hour. I whistle it. I will announce that.',
      job: 'Somebody types one number, the hour. Read it from the keyboard and show `TOOT` that often, each on its own line. The `Scanner` has to be fetched with an `import` above the class.',
      opener: {
        kind: 'toy',
        code: 'Scanner in = new Scanner({{"2"|"1","2","3","4","5"}});\nint hour = in.nextInt();\nfor (int i = 0; i < hour; i++) {\n  System.out.println("TOOT");\n}',
        goal: 'TOOT\nTOOT\nTOOT\nTOOT',
        ask: 'Four o’clock. What does somebody have to type?',
      },
      tell: ['Whatever is typed is text. The `Scanner` makes a number out of it.', 'With `System.in` in the brackets, it reads what comes from the keyboard.'],
      scrap: {
        code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    String name = in.nextLine();\n    System.out.println("evening, " + name);\n  }\n}',
        notes: [
          'It does not know what a `Scanner` is. That one lives in another drawer, and I have to fetch it.',
          'One line above the class fetches it. One line in `main` makes one that listens to the keyboard.',
          'import java.util.___;\n…\nScanner in = new Scanner(System.___);\nint hour = in.___();',
        ],
      },
      deep: '`import java.util.Scanner;` stands above everything, like `import` in Saltwick. Until now I had fetched it for you in secret. `new Scanner(System.in)` makes one that waits for whoever sits at the keys. `nextInt()` reads a number, `next()` a word, and `nextLine()` all that is left of a line.',
      done: 'Three o’clock. Announced, whistled, and announced again.',
    },
    {
      task: {
        mode: 'java-file',
        checks: [
          { setup: '3\nmind the step\n', want: 'mind the step\nmind the step\nmind the step' },
          { setup: '1\nlast tram to the harbour\n', want: 'last tram to the harbour' },
          { setup: '2\nfog\n', want: 'fog\nfog' },
          { setup: '4\nno dogs on the roof\n', want: 'no dogs on the roof\nno dogs on the roof\nno dogs on the roof\nno dogs on the roof' },
        ],
        answers: [
          'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int times = in.nextInt();\n    in.nextLine();\n    String text = in.nextLine();\n    for (int i = 0; i < times; i++) {\n      System.out.println(text);\n    }\n  }\n}',
          'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int times = Integer.parseInt(in.nextLine());\n    String text = in.nextLine();\n    for (int i = 0; i < times; i++) {\n      System.out.println(text);\n    }\n  }\n}',
        ],
        wrong: [
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int times = in.nextInt();\n    String text = in.nextLine();\n    for (int i = 0; i < times; i++) {\n      System.out.println(text);\n    }\n  }\n}', slip: 'announces the empty rest of the line with the number' },
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int times = in.nextInt();\n    String text = in.next();\n    for (int i = 0; i < times; i++) {\n      System.out.println(text);\n    }\n  }\n}', slip: 'takes the first word and leaves the others on the platform' },
          { code: 'import java.util.Scanner;\npublic class main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int times = in.nextInt();\n    in.nextLine();\n    String text = in.nextLine();\n    for (int i = 0; i < times; i++) {\n      System.out.println(text);\n    }\n  }\n}', slip: 'writes the class with a small letter, and it is not found' },
        ],
      },
      ask: 'An announcement, several times. People never listen the first time.',
      job: 'Write the whole file, from the first line to the last brace. Somebody types a number, then on the next line a sentence. Show the sentence that many times, each on its own line.',
      opener: {
        kind: 'leap',
        code: 'Scanner in = new Scanner("3\\nlate again");\nint times = in.nextInt();\nString text = in.nextLine();\nSystem.out.println(times);\nSystem.out.println("[" + text + "]");',
        planks: ['3\n[late again]', '3\n[]', '3\n[late]'],
        right: 1,
        why: '`nextInt` took the 3 and no more. The rest of that line was empty.',
      },
      tell: ['A number, then a line. `\\n` is where the first line ends.', 'The end of the line stayed there. `nextLine` picks it up, so ask twice.'],
      scrap: {
        code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int age = in.nextInt();\n    in.nextLine();\n    String street = in.nextLine();\n    System.out.println(street + ", " + age);\n  }\n}',
        notes: [
          'It showed me nothing, three times. It had taken the end of the first line for the sentence.',
          'After `nextInt()` I throw one `nextLine()` away. The next one is the real line.',
          'int times = in.___();\nin.___();\nString text = in.___();',
        ],
      },
      deep: '`nextInt()` walks to the end of the number and stands still. The rest of the line, even if it is empty, is still in front of it, and `nextLine()` takes exactly that. So read the rest away first. Or take whole lines only and turn the first one into a number with `Integer.parseInt(line)`.',
      done: 'Mind the step. Mind the step. Mind the. Ow.',
    },
  ],
  beacon: {
    task: {
      mode: 'java-file',
      checks: [
        { setup: '3\nfog\n1\nall clear\n0\n', want: 'FOG!!!\nALL CLEAR!' },
        { setup: '2\nthe soup is ready\n0\n', want: 'THE SOUP IS READY!!' },
        { setup: '1\ntram\n1\ntram\n5\nduck\n0\n', want: 'TRAM!\nTRAM!\nDUCK!!!!!' },
        { setup: '4\nGoose\n0\n', want: 'GOOSE!!!!' },
      ],
      answers: [
        'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int n = in.nextInt();\n    while (n != 0) {\n      in.nextLine();\n      String text = in.nextLine();\n      System.out.println(text.toUpperCase() + "!".repeat(n));\n      n = in.nextInt();\n    }\n  }\n}',
        'import java.util.Scanner;\npublic class Main {\n  static String shout(String text, int n) {\n    return text.toUpperCase() + "!".repeat(n);\n  }\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int n = in.nextInt();\n    while (n > 0) {\n      in.nextLine();\n      System.out.println(shout(in.nextLine(), n));\n      n = in.nextInt();\n    }\n  }\n}',
      ],
      wrong: [
        { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int n = in.nextInt();\n    while (n != 0) {\n      in.nextLine();\n      String text = in.nextLine();\n      text.toUpperCase();\n      System.out.println(text + "!".repeat(n));\n      n = in.nextInt();\n    }\n  }\n}', slip: 'makes the letters big and does not keep them' },
        { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int n = in.nextInt();\n    in.nextLine();\n    String text = in.nextLine();\n    System.out.println(text.toUpperCase() + "!".repeat(n));\n  }\n}', slip: 'makes one announcement and goes to bed' },
        { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int n = in.nextInt();\n    while (n != 0) {\n      String text = in.next();\n      System.out.println(text.toUpperCase() + "!".repeat(n));\n      n = in.nextInt();\n    }\n  }\n}', slip: 'reads only one word of it and then trips over the second' },
      ],
    },
    ask: 'The evening programme. From nothing. I am so nervous.',
    job: 'Write the whole file. Somebody types a number, a sentence on the next line, then the next number, until `0` comes. Show every sentence in capitals, with that many `!` behind it.',
    done: 'The fog was wonderful. Three marks. I cried.',
  },
  returns: [
    {
      who: 'A door sign writer',
      task: {
        mode: 'java-file',
        checks: [
          { setup: 'Ida Holm\nold harbour\n', want: 'Ida Holm\nnow at the old harbour' },
          { setup: 'Bo\ntop of the stairs\n', want: 'Bo\nnow at the top of the stairs' },
          { setup: 'The Twins\nback door\n', want: 'The Twins\nnow at the back door' },
        ],
        answers: ['import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    String name = in.nextLine();\n    String place = in.nextLine();\n    System.out.println(name);\n    System.out.println("now at the " + place);\n  }\n}'],
        wrong: [
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    String name = in.next();\n    String place = in.next();\n    System.out.println(name);\n    System.out.println("now at the " + place);\n  }\n}', slip: 'reads two words and sends Ida to a place called Holm' },
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    String place = in.nextLine();\n    String name = in.nextLine();\n    System.out.println(name);\n    System.out.println("now at the " + place);\n  }\n}', slip: 'mixes up who came first, the person or the place' },
        ],
      },
      ask: 'People keep moving. I paint the same sign all day.',
      job: 'Write the whole file. Somebody types a name, then a place on the next line. Show the name, and below it `now at the`, a blank and the place.',
      done: 'Ida, by the harbour. Again. Third time this year.',
    },
    {
      who: 'An egg cook',
      task: {
        mode: 'java-file',
        checks: [
          { setup: '270 egg\n', want: 'egg: 4 min 30 s' },
          { setup: '60 tea\n', want: 'tea: 1 min 0 s' },
          { setup: '45 toast\n', want: 'toast: 0 min 45 s' },
          { setup: '605 rice\n', want: 'rice: 10 min 5 s' },
        ],
        answers: ['import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int all = in.nextInt();\n    String what = in.next();\n    String time = all / 60 + " min " + all % 60 + " s";\n    System.out.println(what + ": " + time);\n  }\n}'],
        wrong: [
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int all = in.nextInt();\n    String what = in.next();\n    String time = all % 60 + " min " + all / 60 + " s";\n    System.out.println(what + ": " + time);\n  }\n}', slip: 'swaps minutes and seconds, and the egg turns to rubber' },
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    String what = in.next();\n    int all = in.nextInt();\n    String time = all / 60 + " min " + all % 60 + " s";\n    System.out.println(what + ": " + time);\n  }\n}', slip: 'asks for the word first, but the number comes first' },
        ],
      },
      ask: 'The clock counts seconds. Who counts eggs in seconds?',
      job: 'Write the whole file. Somebody types a number of seconds and a word, like `270 egg`. Show the word with minutes and seconds, exactly like `egg: 4 min 30 s`.',
      done: 'Four minutes thirty. Soft in the middle. Quiet, please.',
    },
    {
      who: 'A tile layer',
      task: {
        mode: 'java-file',
        checks: [
          { setup: '3 4\n', want: '####\n####\n####' },
          { setup: '1 6\n', want: '######' },
          { setup: '5 1\n', want: '#\n#\n#\n#\n#' },
          { setup: '2 2\n', want: '##\n##' },
        ],
        answers: ['import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int rows = in.nextInt();\n    int wide = in.nextInt();\n    for (int r = 0; r < rows; r++) {\n      System.out.println("#".repeat(wide));\n    }\n  }\n}', 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int rows = in.nextInt();\n    int wide = in.nextInt();\n    for (int r = 0; r < rows; r++) {\n      for (int c = 0; c < wide; c++) {\n        System.out.print("#");\n      }\n      System.out.println();\n    }\n  }\n}'],
        wrong: [
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int rows = in.nextInt();\n    int wide = in.nextInt();\n    for (int r = 0; r < wide; r++) {\n      System.out.println("#".repeat(rows));\n    }\n  }\n}', slip: 'lays the floor turned round, right through the wall' },
          { code: 'import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner in = new Scanner(System.in);\n    int rows = in.nextInt();\n    int wide = in.nextInt();\n    for (int r = 0; r < rows; r++) {\n      for (int c = 0; c < wide; c++) {\n        System.out.println("#");\n      }\n    }\n  }\n}', slip: 'begins a new row after every single tile' },
        ],
      },
      ask: 'Rows and tiles. Draw it, before I glue anything.',
      job: 'Write the whole file. Somebody types two numbers, how many rows and how many tiles in a row. Show the floor, a `#` for every tile, row under row.',
      done: 'Twelve tiles. I have eleven. One will be a rug.',
    },
  ],
}
