import type { Place } from '../../town'

export const place: Place = {
  id: '67-text',
  name: 'The Letter Press',
  kind: 'printing house',
  features: ['wooden letters as tall as a child, all of them the wrong way round', 'drawers from floor to roof, the one with the E the biggest', 'wet pages on a line across the whole front'],
  alive: 'the press comes down with a sigh and a fresh page swings up to dry',
  gift: 'rope',
  owner: { name: 'Gutierrez', look: { build: 'tall', head: 'bald', extra: 'apron' }, habit: 'spells everything' },
  idea: 'Walk through a word letter by letter',
  arrive: 'G-U-T-I-E-R-R-E-Z. The R comes twice. Do come in.',
  lit: 'It is in print now. P-R-I-N-T.',
  another: {
    code: 'String back = new StringBuilder(word).reverse().toString();\nboolean same = word.equals(back);\nfor (char c : word.toCharArray()) {\n  same = same && glass.indexOf(c) >= 0;\n}\nSystem.out.println(same ? "BOTH SIDES" : "ONE SIDE");',
    line: 1,
    says: '`StringBuilder` can turn a word around by itself. I found that a week too late.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'for (int i = 0; «i < word.length()»; i++) {\n  System.out.println(«word.charAt(i)»);\n}',
        checks: [
          { setup: 'String word = "INK";', want: 'I\nN\nK' },
          { setup: 'String word = "BREAD";', want: 'B\nR\nE\nA\nD' },
          { setup: 'String word = "A";', want: 'A' },
          { setup: 'String word = "TO LET";', want: 'T\nO\n \nL\nE\nT' },
        ],
        answers: [
          'for (int i = 0; i < word.length(); i++) {\n  System.out.println(word.charAt(i));\n}',
          'int i = 0;\nwhile (i < word.length()) {\n  System.out.println(word.charAt(i));\n  i++;\n}',
          'for (char c : word.toCharArray()) {\n  System.out.println(c);\n}',
        ],
        wrong: [
          { code: 'for (int i = 0; i <= word.length(); i++) {\n  System.out.println(word.charAt(i));\n}', slip: 'goes one letter too far and reaches off the end of the word' },
          { code: 'for (int i = 0; i < word.length(); i++) {\n  System.out.println(word[i]);\n}', slip: 'reaches in with square brackets, which a word does not have here' },
          { code: 'for (int i = 0; i < word.length; i++) {\n  System.out.println(word.charAt(i));\n}', slip: 'leaves the round brackets off, so the word is never asked' },
        ],
      },
      ask: 'A sign for a very thin wall. Letter under letter.',
      job: 'Show `word` from top to bottom, one letter on each line, beginning with the first.',
      given: { word: 'what goes on the wall' },
      opener: {
        kind: 'toy',
        code: 'String word = "PRINTER";\nfor (int i = {{0|0..6}}; i < {{7|1..7}}; i++) {\n  System.out.print(word.charAt(i));\n}',
        goal: 'INT',
        ask: 'I need the letters INT. Only those three, please.',
      },
      tell: ['Three parts. Where I start, how long I go on, what changes.', 'I count from zero. The last place is one less than the length.'],
      scrap: {
        code: 'String bell = "DING";\nSystem.out.println(bell.length());\nSystem.out.println(bell.charAt(0));\nfor (int i = 0; i < 3; i++) {\n  System.out.println("knock " + i);\n}',
        notes: [
          'No `word[0]` in Cogwick. I ask the word for the letter at a place, with `charAt`.',
          '`i++` adds one after every round. I go on while the middle part is true. A word knows its `length()`.',
          'for (int i = 0; i < ___; i++) {\n  System.out.println(___.charAt(___));\n}',
        ],
      },
      deep: 'In Saltwick `for` took the letters out for you. Here I count the places and fetch each letter. `int i = 0` happens once. Then I ask the middle part, do what is in the braces, and only then comes `i++`. Three letters have the places 0, 1 and 2, so the test is `<`.',
      done: 'Like a lift with letters in it. L-I-F-T.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'String word = "PRESS";\nString drawer = "PIER";', want: '2' },
          { setup: 'String word = "NEWS";\nString drawer = "SNOWED";', want: '0' },
          { setup: 'String word = "HAT";\nString drawer = "";', want: '3' },
          { setup: 'String word = "TOOT";\nString drawer = "T";', want: '2' },
          { setup: 'String word = "ink";\nString drawer = "INK";', want: '3' },
        ],
        answers: [
          'int gone = 0;\nfor (int i = 0; i < word.length(); i++) {\n  if (drawer.indexOf(word.charAt(i)) < 0) {\n    gone++;\n  }\n}\nSystem.out.println(gone);',
          'int gone = 0;\nfor (int i = 0; i < word.length(); i++) {\n  if (drawer.indexOf(word.charAt(i)) == -1) {\n    gone = gone + 1;\n  }\n}\nSystem.out.println(gone);',
          'int gone = 0;\nfor (char c : word.toCharArray()) {\n  if (!drawer.contains("" + c)) {\n    gone++;\n  }\n}\nSystem.out.println(gone);',
        ],
        wrong: [
          { code: 'int gone = 0;\nfor (int i = 0; i < word.length(); i++) {\n  if (drawer.indexOf(word.charAt(i)) <= 0) {\n    gone++;\n  }\n}\nSystem.out.println(gone);', slip: 'takes place zero for nowhere, though the first letter lives there' },
          { code: 'for (int i = 0; i < word.length(); i++) {\n  int gone = 0;\n  if (drawer.indexOf(word.charAt(i)) < 0) {\n    gone++;\n  }\n}\nSystem.out.println(gone);', slip: 'makes the counter inside the braces, and outside it is gone' },
          { code: 'int gone = 0;\nfor (int i = 1; i < word.length(); i++) {\n  if (drawer.indexOf(word.charAt(i)) < 0) {\n    gone++;\n  }\n}\nSystem.out.println(gone);', slip: 'starts at one and never looks for the first letter' },
        ],
      },
      ask: 'I dropped a drawer. How much of my word is lost?',
      job: 'He wants to print `word`, and `drawer` holds the letters he still has. Show how many letters of `word` are not in the drawer. A letter that is missing twice counts twice.',
      given: { word: 'what he wants to print', drawer: 'letters he still has' },
      opener: {
        kind: 'leap',
        code: 'String drawer = "PRINT";\nSystem.out.println(drawer.indexOf(\'P\'));\nSystem.out.println(drawer.indexOf(\'X\'));',
        planks: ['1\n0', '0\n-1', '1\n-1'],
        right: 1,
        why: 'P sits at place 0. X sits nowhere, and I write that as `-1`.',
      },
      tell: ['`indexOf` looks for one letter and says at which place it is.', 'Zero is a place like any other. Below zero means nowhere.'],
      scrap: {
        code: 'String shelf = "ABCE";\nint found = 0;\nif (shelf.indexOf(\'C\') >= 0) {\n  found++;\n}\nSystem.out.println(found);',
        notes: [
          'Single quotes hold exactly one letter, double quotes hold a word. To me those are two kinds of things.',
          'I ask the drawer about every letter of the word, one after the other. Each `-1` is one letter lost.',
          'if (drawer.indexOf(___) < ___) {\n  ___++;\n}',
        ],
      },
      deep: "One letter is a kind of its own, `char`, in single quotes. Two of them are compared with `==`, like numbers, because inside they are numbers. That is why `'A' + 1` shows 66. Put an empty word in front, as in `\"\" + 'A' + 1`, and the two are written side by side.",
      done: 'Two. Both S. They are under the press again.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'String word = "ink";', want: 'KNI' },
          { setup: 'String word = "paper";', want: 'REPAP' },
          { setup: 'String word = "Moon";', want: 'NOOM' },
          { setup: 'String word = "x";', want: 'X' },
          { setup: 'String word = "sea air";', want: 'RIA AES' },
        ],
        answers: [
          'String big = word.toUpperCase();\nString line = "";\nfor (int i = big.length() - 1; i >= 0; i--) {\n  line = line + big.charAt(i);\n}\nSystem.out.println(line);',
          'String line = "";\nfor (int i = 0; i < word.length(); i++) {\n  line = word.charAt(i) + line;\n}\nSystem.out.println(line.toUpperCase());',
          'System.out.println(new StringBuilder(word).reverse().toString().toUpperCase());',
        ],
        wrong: [
          { code: 'word.toUpperCase();\nString line = "";\nfor (int i = word.length() - 1; i >= 0; i--) {\n  line = line + word.charAt(i);\n}\nSystem.out.println(line);', slip: 'makes big letters and lets them drop on the floor' },
          { code: 'String big = word.toUpperCase();\nString line = "";\nfor (int i = big.length() - 1; i > 0; i--) {\n  line = line + big.charAt(i);\n}\nSystem.out.println(line);', slip: 'stops before place zero and leaves one letter in the drawer' },
          { code: 'String big = word.toUpperCase();\nString line = "";\nfor (int i = big.length(); i >= 0; i--) {\n  line = line + big.charAt(i);\n}\nSystem.out.println(line);', slip: 'starts one place behind the last letter, where nothing is' },
        ],
      },
      ask: 'In the press it all lies backwards. In capitals, please.',
      job: 'Show `word` in capital letters and backwards, all on one line, so that it comes out of the press the right way round.',
      given: { word: 'what the paper should say' },
      opener: {
        kind: 'point',
        code: 'String sign = "open";\nsign.toUpperCase();\nsign = sign + " late";\nSystem.out.println(sign);',
        line: 2,
        want: 'OPEN late',
        ask: 'It should shout OPEN. Which line shouts into the void?',
        why: 'It makes a new word in capitals, and nobody keeps it.',
      },
      tell: ['`toUpperCase` turns small letters into capitals. So where are they?', 'A word never changes. I get a new one, and I must keep it.'],
      scrap: {
        code: 'String quiet = "hush";\nString loud = quiet.toUpperCase();\nString line = "";\nline = line + loud.charAt(3);\nline = line + loud.charAt(2);\nSystem.out.println(line);',
        notes: [
          'I give the big word a name of its own. The small one is still there, still small.',
          'A loop can walk the other way. It starts at the last place and goes down with `i--`.',
          'for (int i = ___.length() - 1; i >= ___; i--) {\n  line = line + ___;\n}',
        ],
      },
      deep: 'Whatever sounds like changing a word hands you a new one, in Saltwick and here. If nobody catches it, it is lost. `line = line + x` makes a new word every time as well. For a sign that does not matter. For a whole book it takes forever, and then a `StringBuilder` collects the letters.',
      done: 'Nonsense in the press, ink on the paper. Lovely.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      checks: [
        { setup: 'String glass = "AHIMOTUVWXY";\nString word = "OTTO";', want: 'BOTH SIDES' },
        { setup: 'String glass = "AHIMOTUVWXY";\nString word = "NOON";', want: 'ONE SIDE' },
        { setup: 'String glass = "AHIMOTUVWXY";\nString word = "MAT";', want: 'ONE SIDE' },
        { setup: 'String glass = "AHIMOTUVWXY";\nString word = "WOW";', want: 'BOTH SIDES' },
        { setup: 'String glass = "AHIMOTUVWXY";\nString word = "A";', want: 'BOTH SIDES' },
        { setup: 'String glass = "AHIMOTUVWXY";\nString word = "TOMATO";', want: 'ONE SIDE' },
        { setup: 'String glass = "AHIMOTUVWXY";\nString word = "TIMIT";', want: 'BOTH SIDES' },
      ],
      answers: [
        'boolean same = true;\nfor (int i = 0; i < word.length(); i++) {\n  char here = word.charAt(i);\n  char there = word.charAt(word.length() - 1 - i);\n  if (here != there || glass.indexOf(here) < 0) {\n    same = false;\n  }\n}\nif (same) {\n  System.out.println("BOTH SIDES");\n} else {\n  System.out.println("ONE SIDE");\n}',
        'String back = "";\nint bad = 0;\nfor (int i = 0; i < word.length(); i++) {\n  back = word.charAt(i) + back;\n  if (glass.indexOf(word.charAt(i)) < 0) {\n    bad++;\n  }\n}\nif (bad == 0 && word.equals(back)) {\n  System.out.println("BOTH SIDES");\n} else {\n  System.out.println("ONE SIDE");\n}',
      ],
      wrong: [
        { code: 'String back = "";\nint bad = 0;\nfor (int i = 0; i < word.length(); i++) {\n  back = word.charAt(i) + back;\n  if (glass.indexOf(word.charAt(i)) < 0) {\n    bad++;\n  }\n}\nif (bad == 0 && word == back) {\n  System.out.println("BOTH SIDES");\n} else {\n  System.out.println("ONE SIDE");\n}', slip: 'compares two pieces of paper, and they are never the same one' },
        { code: 'String back = "";\nfor (int i = 0; i < word.length(); i++) {\n  back = word.charAt(i) + back;\n}\nif (word.equals(back)) {\n  System.out.println("BOTH SIDES");\n} else {\n  System.out.println("ONE SIDE");\n}', slip: 'forgets that an N looks strange from behind' },
        { code: 'boolean same = true;\nfor (int i = 0; i < word.length(); i++) {\n  char there = word.charAt(word.length() - i);\n  if (word.charAt(i) != there || glass.indexOf(there) < 0) {\n    same = false;\n  }\n}\nSystem.out.println(same ? "BOTH SIDES" : "ONE SIDE");', slip: 'counts from the back and lands one place behind the word' },
      ],
    },
    ask: 'A word on a glass door, for people inside and outside.',
    job: '`glass` holds the letters that look the same in a mirror. If `word` uses only those and reads the same backwards, show `BOTH SIDES`. Otherwise show `ONE SIDE`.',
    given: { glass: 'letters a mirror does not change', word: 'what goes on the door' },
    done: 'OTTO, in and out. O-T-T-O. Twice.',
  },
  returns: [
    {
      who: 'A crossword maker',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String text = "the sea sees me";\nchar letter = \'e\';', want: '5' },
          { setup: 'String text = "a fog horn";\nchar letter = \'x\';', want: '0' },
          { setup: 'String text = "oh oh oh";\nchar letter = \'o\';', want: '3' },
          { setup: 'String text = "Tick tock";\nchar letter = \'t\';', want: '1' },
          { setup: 'String text = "";\nchar letter = \'a\';', want: '0' },
        ],
        answers: [
          'int count = 0;\nfor (int i = 0; i < text.length(); i++) {\n  if (text.charAt(i) == letter) {\n    count++;\n  }\n}\nSystem.out.println(count);',
          'int count = 0;\nfor (char c : text.toCharArray()) {\n  if (c == letter) {\n    count++;\n  }\n}\nSystem.out.println(count);',
        ],
        wrong: [
          { code: 'int count = 0;\nfor (int i = 0; i < text.length(); i++) {\n  if (text.charAt(i).equals(letter)) {\n    count++;\n  }\n}\nSystem.out.println(count);', slip: 'asks a single letter with equals, which only words can answer' },
          { code: 'int count = 0;\nif (text.indexOf(letter) >= 0) {\n  count++;\n}\nSystem.out.println(count);', slip: 'finds the first one and goes home' },
        ],
      },
      ask: 'I have run out of one letter. How many did I use?',
      job: 'Show how often `letter` appears in `text`. Capitals and small letters are different letters.',
      given: { text: 'what she has written', letter: 'the letter that ran out' },
      done: 'Five. No wonder. The next one has no E.',
    },
    {
      who: 'A cake decorator',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String name = "MIRA";', want: 'M*I*R*A' },
          { setup: 'String name = "BO";', want: 'B*O' },
          { setup: 'String name = "Q";', want: 'Q' },
          { setup: 'String name = "GRANNY";', want: 'G*R*A*N*N*Y' },
        ],
        answers: [
          'String line = "";\nfor (int i = 0; i < name.length(); i++) {\n  if (i > 0) {\n    line = line + "*";\n  }\n  line = line + name.charAt(i);\n}\nSystem.out.println(line);',
          'String line = "" + name.charAt(0);\nfor (int i = 1; i < name.length(); i++) {\n  line = line + "*" + name.charAt(i);\n}\nSystem.out.println(line);',
          'System.out.println(String.join("*", name.split("")));',
        ],
        wrong: [
          { code: 'String line = "";\nfor (int i = 0; i < name.length(); i++) {\n  line = line + name.charAt(i) + "*";\n}\nSystem.out.println(line);', slip: 'puts a cherry behind the last letter, and it rolls off the cake' },
          { code: 'String line = "";\nfor (int i = 0; i < name.length(); i++) {\n  line = name.charAt(i) + "*";\n}\nSystem.out.println(line);', slip: 'wipes the cake clean before every letter' },
        ],
      },
      ask: 'A cherry between the letters. Not in front. Not behind.',
      job: 'Show `name` on one line with a `*` between every two letters, and none at the beginning or the end.',
      given: { name: 'the name on the cake' },
      done: 'Three cherries. I bought forty. Hm.',
    },
    {
      who: 'A loud singer',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String song = "Moon on Oak";', want: '5' },
          { setup: 'String song = "hush";', want: '1' },
          { setup: 'String song = "hmm";', want: '0' },
          { setup: 'String song = "AEIOU aeiou";', want: '10' },
          { setup: 'String song = "Ink";', want: '1' },
        ],
        answers: [
          'String big = song.toUpperCase();\nint notes = 0;\nfor (int i = 0; i < big.length(); i++) {\n  if ("AEIOU".indexOf(big.charAt(i)) >= 0) {\n    notes++;\n  }\n}\nSystem.out.println(notes);',
          'int notes = 0;\nfor (int i = 0; i < song.length(); i++) {\n  if ("AEIOUaeiou".indexOf(song.charAt(i)) >= 0) {\n    notes++;\n  }\n}\nSystem.out.println(notes);',
        ],
        wrong: [
          { code: 'song.toUpperCase();\nint notes = 0;\nfor (int i = 0; i < song.length(); i++) {\n  if ("AEIOU".indexOf(song.charAt(i)) >= 0) {\n    notes++;\n  }\n}\nSystem.out.println(notes);', slip: 'makes the song loud and then sings the quiet one' },
          { code: 'String big = song.toUpperCase();\nint notes = 0;\nfor (int i = 0; i < big.length(); i++) {\n  if ("AEIOU".indexOf(big.charAt(i)) > 0) {\n    notes++;\n  }\n}\nSystem.out.println(notes);', slip: 'never counts an A, because it sits at place zero' },
        ],
      },
      ask: 'I can only hold A, E, I, O and U. How many?',
      job: 'Show how many letters of `song` are an `A`, `E`, `I`, `O` or `U`. It does not matter whether they are big or small.',
      given: { song: 'the words of the song' },
      done: 'Five long ones. Cover your ears, Cogwick.',
    },
  ],
}
