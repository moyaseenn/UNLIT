import type { Place } from '../../town'

export const place: Place = {
  id: '67-decisions',
  name: 'The Signal Box',
  kind: 'signal box',
  features: ['a glass room on stilts above the tram track', 'two flags in a bucket and one in her hand', 'a bell with a brass tongue that answers itself'],
  alive: 'the signal arm drops, thinks about it, and drops the rest of the way',
  gift: 'tram',
  owner: { name: 'Agnieszka', look: { build: 'small', head: 'cap', extra: 'glasses' }, habit: 'talks with flags' },
  idea: 'Take exactly one of several roads',
  arrive: 'Red flag. Means stop. You stopped. I like you.',
  lit: 'White flag, white lamp. Everything rolls again.',
  another: {
    code: 'boolean near = tram >= -30 && tram <= 10;\nif (near || flag.equals("RED")) {\n  System.out.println("DOWN");\n} else if (tram >= -60 && tram < 0) {\n  System.out.println("FALLING");\n} else {\n  System.out.println("UP");\n}',
    line: 1,
    says: 'I gave the long question a name first. Now the `if` reads like something she says.',
  },
  floors: [
    {
      task: {
        mode: 'body',
        frame: 'if («free == 0») {\n  System.out.println("STOP");\n} «else if (free == 1)» {\n  System.out.println("SLOW");\n} «else» {\n  System.out.println("GO");\n}',
        checks: [
          { setup: 'int free = 1;', want: 'SLOW' },
          { setup: 'int free = 0;', want: 'STOP' },
          { setup: 'int free = 2;', want: 'GO' },
          { setup: 'int free = 7;', want: 'GO' },
        ],
        answers: [
          'if (free == 0) {\n  System.out.println("STOP");\n} else if (free == 1) {\n  System.out.println("SLOW");\n} else {\n  System.out.println("GO");\n}',
          'if (free >= 2) {\n  System.out.println("GO");\n} else if (free > 0) {\n  System.out.println("SLOW");\n} else {\n  System.out.println("STOP");\n}',
        ],
        wrong: [
          { code: 'if (free == 0) {\n  System.out.println("STOP");\n}\nif (free == 1) {\n  System.out.println("SLOW");\n} else {\n  System.out.println("GO");\n}', slip: 'asks a second time from the start, so a stop says go as well' },
          { code: 'if (free = 0) {\n  System.out.println("STOP");\n} else if (free = 1) {\n  System.out.println("SLOW");\n} else {\n  System.out.println("GO");\n}', slip: 'fills the name with one equals sign where a question should be' },
          { code: 'if (free == 0) {\n  System.out.println("STOP");\n} elif (free == 1) {\n  System.out.println("SLOW");\n} else {\n  System.out.println("GO");\n}', slip: 'says elif like in Saltwick, and nobody in Cogwick knows that word' },
        ],
      },
      ask: 'One arm, three places. Nobody drives into anybody. Ever.',
      job: '`free` says how many stretches of track ahead are empty. Show `STOP` for none, `SLOW` for exactly one, and `GO` for two or more.',
      given: { free: 'empty stretches ahead' },
      opener: {
        kind: 'toy',
        code: 'int wind = {{2|0..9}};\nSystem.out.println("~".repeat(wind));\nif (wind > 6) {\n  System.out.println("FLAG DOWN");\n} else if (wind > 3) {\n  System.out.println("HOLD ON");\n} else {\n  System.out.println("WAVE");\n}',
        goal: '~~~~\nHOLD ON',
        ask: 'Give me the smallest wind that needs two hands.',
      },
      tell: ['I go from the top and take the first road that is open.', 'One road, and I am past them all. The braces say where each ends.'],
      scrap: {
        code: 'int steam = 80;\nif (steam > 90) {\n  System.out.println("open the valve");\n} else if (steam > 60) {\n  System.out.println("fine");\n} else {\n  System.out.println("more coal");\n}',
        notes: [
          'The question sits in round brackets, the road in braces. The spaces in front are only for my eyes.',
          'I ask the first thing, then the next one with `else if`. The last `else` takes whoever is left.',
          'if (___) {\n  ___\n} else if (___) {\n  ___\n} else {\n  ___\n}',
        ],
      },
      deep: 'In Saltwick a colon and four spaces said what belongs to an `if`. Here the braces say it, and I do not even look at the spaces. `elif` is written out as `else if`. As soon as one road was taken, the others are not asked anymore, even if they would fit too.',
      done: 'Down, half, up. The arm never argues.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'String sent = new String("GO");\nString heard = new String("GO");', want: 'CLEAR' },
          { setup: 'String sent = new String("STOP");\nString heard = new String("SLOW");', want: 'AGAIN' },
          { setup: 'String sent = new String("GO");\nString heard = new String("go");', want: 'AGAIN' },
          { setup: 'String sent = new String("WAIT");\nString heard = new String("WAIT");', want: 'CLEAR' },
          { setup: 'String sent = new String("GO");\nString heard = new String("");', want: 'AGAIN' },
        ],
        answers: [
          'if (sent.equals(heard)) {\n  System.out.println("CLEAR");\n} else {\n  System.out.println("AGAIN");\n}',
          'if (!heard.equals(sent)) {\n  System.out.println("AGAIN");\n} else {\n  System.out.println("CLEAR");\n}',
        ],
        wrong: [
          { code: 'if (sent == heard) {\n  System.out.println("CLEAR");\n} else {\n  System.out.println("AGAIN");\n}', slip: 'asks whether it is one and the same paper, not the same word' },
          { code: 'if (sent.equals(heard)) {\n  System.out.println("CLEAR");\n}\nSystem.out.println("AGAIN");', slip: 'sends it again although the answer was right' },
          { code: 'if (sent = heard) {\n  System.out.println("CLEAR");\n} else {\n  System.out.println("AGAIN");\n}', slip: 'writes one word over the other before it can compare them' },
        ],
      },
      ask: 'The next box rings back what it heard. Did it listen?',
      job: 'Two words, `sent` and `heard`, each on its own piece of paper. Show `CLEAR` if they are the same, letter by letter, and `AGAIN` if not. A small `go` is not a big `GO`.',
      given: { sent: 'the word from this box', heard: 'the word that came back' },
      opener: {
        kind: 'carry',
        code: 'String mine = new String("GO");\nString yours = new String("GO");\nSystem.out.println(mine == yours);\nSystem.out.println(mine.equals(yours));',
        stops: [
          { line: 3, pick: 'value' },
          { line: 4, pick: 'value' },
        ],
      },
      tell: ['`new String` writes a second paper. The same letters, but another paper.', '`==` asks if it is one paper. `equals` reads what is on it.'],
      scrap: {
        code: 'String door = new String("blue");\nString key = new String("blue");\nif (door.equals(key)) {\n  System.out.println("fits");\n}',
        notes: [
          'With numbers `==` is right. With words it compares the papers, not what is written on them.',
          'I ask one word whether it equals the other. The dot belongs to the first, the brackets hold the second.',
          'if (___.equals(___)) {',
        ],
      },
      deep: 'A number hangs in its lantern as it is. A word lies somewhere else, and the lantern only points at it. So `==` asks whether both point at the same paper. It even says `true` now and then, when I keep only one copy of a word, and that is the mean part. `equals` always reads.',
      done: 'Same letters, same signal. Two rings. Off it goes.',
    },
    {
      task: {
        mode: 'body',
        checks: [
          { setup: 'int tram = 6;\nint every = 3;', want: 'FLAG' },
          { setup: 'int tram = 7;\nint every = 3;', want: 'PASS' },
          { setup: 'int tram = 5;\nint every = 0;', want: 'PASS' },
          { setup: 'int tram = 4;\nint every = 4;', want: 'FLAG' },
          { setup: 'int tram = 2;\nint every = 5;', want: 'PASS' },
          { setup: 'int tram = 9;\nint every = 1;', want: 'FLAG' },
        ],
        answers: [
          'if (every > 0 && tram % every == 0) {\n  System.out.println("FLAG");\n} else {\n  System.out.println("PASS");\n}',
          'if (every == 0 || tram % every != 0) {\n  System.out.println("PASS");\n} else {\n  System.out.println("FLAG");\n}',
          'if (every == 0) {\n  System.out.println("PASS");\n} else if (tram % every == 0) {\n  System.out.println("FLAG");\n} else {\n  System.out.println("PASS");\n}',
        ],
        wrong: [
          { code: 'if (tram % every == 0) {\n  System.out.println("FLAG");\n} else {\n  System.out.println("PASS");\n}', slip: 'divides by zero on the night when nobody gets a flag' },
          { code: 'if (tram % every == 0 && every > 0) {\n  System.out.println("FLAG");\n} else {\n  System.out.println("PASS");\n}', slip: 'asks the dangerous question first, and the safe one comes too late' },
          { code: 'if (every > 0 || tram % every == 0) {\n  System.out.println("FLAG");\n} else {\n  System.out.println("PASS");\n}', slip: 'is happy with one of the two, so every tram gets a flag' },
        ],
      },
      ask: 'Every third tram gets a wave. On Sundays I count differently.',
      job: '`tram` is the number of the tram, from `1` on. Every `every`-th one gets a flag, so with `3` it is 3, 6, 9. Show `FLAG` or `PASS`. With `0` nobody gets one.',
      given: { tram: 'which tram of the night', every: 'how many until the next flag' },
      opener: {
        kind: 'leap',
        code: 'int bread = 6;\nint people = 0;\nif (people > 0 && bread / people > 1) {\n  System.out.println("eat");\n} else {\n  System.out.println("nobody here");\n}',
        planks: ['eat', 'nobody here', 'nothing, I fall over'],
        right: 1,
        why: 'The first half said no. So I never got to the zero.',
      },
      tell: ['`&&` means both. There is a zero in there somewhere.', 'After a no in front of `&&`, I do not ask the rest.'],
      scrap: {
        code: 'int apples = 9;\nint boxes = 3;\nif (boxes > 0 && apples % boxes == 0) {\n  System.out.println("comes out even");\n}',
        notes: [
          'Dividing by zero stops everything, and `%` divides too. One night it will be zero.',
          'The safe question goes first. If it says no, the other half is left alone.',
          'if (___ > 0 && ___ % ___ == 0) {',
        ],
      },
      deep: '`and`, `or`, `not` are written `&&`, `||` and `!` here. With `&&` I stop at the first no, with `||` at the first yes, because nothing after it could change my mind. That is why the order matters. Put the question that protects you in front of the one that can hurt.',
      done: 'Three, six, nine. My arm knows the way now.',
    },
  ],
  beacon: {
    task: {
      mode: 'body',
      checks: [
        { setup: 'int tram = -12;\nString flag = new String("WHITE");', want: 'DOWN' },
        { setup: 'int tram = -45;\nString flag = new String("WHITE");', want: 'FALLING' },
        { setup: 'int tram = 25;\nString flag = new String("RED");', want: 'DOWN' },
        { setup: 'int tram = 11;\nString flag = new String("WHITE");', want: 'UP' },
        { setup: 'int tram = 10;\nString flag = new String("WHITE");', want: 'DOWN' },
        { setup: 'int tram = -30;\nString flag = new String("WHITE");', want: 'DOWN' },
        { setup: 'int tram = -60;\nString flag = new String("WHITE");', want: 'FALLING' },
        { setup: 'int tram = -61;\nString flag = new String("WHITE");', want: 'UP' },
      ],
      answers: [
        'if (flag.equals("RED") || tram >= -30 && tram <= 10) {\n  System.out.println("DOWN");\n} else if (tram >= -60 && tram < -30) {\n  System.out.println("FALLING");\n} else {\n  System.out.println("UP");\n}',
        'if (flag.equals("RED")) {\n  System.out.println("DOWN");\n} else if (tram < -60 || tram > 10) {\n  System.out.println("UP");\n} else if (tram < -30) {\n  System.out.println("FALLING");\n} else {\n  System.out.println("DOWN");\n}',
      ],
      wrong: [
        { code: 'if (flag.equals("RED") || tram >= -30) {\n  System.out.println("DOWN");\n} else if (tram >= -60) {\n  System.out.println("FALLING");\n} else {\n  System.out.println("UP");\n}', slip: 'keeps the bar down long after the tram has gone home' },
        { code: 'if (flag == "RED" || tram >= -30 && tram <= 10) {\n  System.out.println("DOWN");\n} else if (tram >= -60 && tram < -30) {\n  System.out.println("FALLING");\n} else {\n  System.out.println("UP");\n}', slip: 'overlooks the red flag, because it is another piece of paper' },
        { code: 'if (flag.equals("RED") || -30 <= tram <= 10) {\n  System.out.println("DOWN");\n} else if (-60 <= tram < -30) {\n  System.out.println("FALLING");\n} else {\n  System.out.println("UP");\n}', slip: 'chains two questions the Saltwick way, which does not even start here' },
      ],
    },
    ask: 'The bar at the crossing. There are ducks. Be careful.',
    job: '`tram` is metres past the crossing, below zero while it is still coming. Show `DOWN` from `-30` to `10`, and always when `flag` is `RED`. From `-60` to `-31` show `FALLING`, otherwise `UP`.',
    given: { tram: 'metres past the crossing', flag: 'the flag in her hand' },
    done: 'Bar down, tram through, ducks alive.',
  },
  returns: [
    {
      who: 'An ice skater',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int thick = 17;\nint people = 1;', want: 'SKATE' },
          { setup: 'int thick = 17;\nint people = 12;', want: 'ONE AT A TIME' },
          { setup: 'int thick = 9;\nint people = 2;', want: 'STAY OFF' },
          { setup: 'int thick = 20;\nint people = 12;', want: 'SKATE' },
          { setup: 'int thick = 15;\nint people = 1;', want: 'SKATE' },
          { setup: 'int thick = 14;\nint people = 1;', want: 'STAY OFF' },
        ],
        answers: [
          'if (thick < 15) {\n  System.out.println("STAY OFF");\n} else if (thick < 20 && people > 1) {\n  System.out.println("ONE AT A TIME");\n} else {\n  System.out.println("SKATE");\n}',
          'if (thick >= 20 || thick >= 15 && people <= 1) {\n  System.out.println("SKATE");\n} else if (thick >= 15) {\n  System.out.println("ONE AT A TIME");\n} else {\n  System.out.println("STAY OFF");\n}',
        ],
        wrong: [
          { code: 'if (thick < 20 && people > 1) {\n  System.out.println("ONE AT A TIME");\n} else if (thick < 15) {\n  System.out.println("STAY OFF");\n} else {\n  System.out.println("SKATE");\n}', slip: 'lets two people take turns on ice that holds nobody' },
          { code: 'if (thick <= 15) {\n  System.out.println("STAY OFF");\n} else if (thick < 20 && people > 1) {\n  System.out.println("ONE AT A TIME");\n} else {\n  System.out.println("SKATE");\n}', slip: 'keeps everybody off the ice that would just hold one' },
        ],
      },
      ask: 'It creaks. Is that the good creak or the bad creak?',
      job: '`thick` is the ice in centimetres. Below `15` show `STAY OFF`. From `15` to `19` it holds one, so if `people` is more than one show `ONE AT A TIME`. Otherwise show `SKATE`.',
      given: { thick: 'centimetres of ice', people: 'who wants to go on it' },
      done: 'The good creak. I knew it. I did not.',
    },
    {
      who: 'A cellar doorkeeper',
      task: {
        mode: 'body',
        checks: [
          { setup: 'String word = new String("plum");\nString said = new String("plum");\nint knocks = 3;', want: 'COME IN' },
          { setup: 'String word = new String("plum");\nString said = new String("plum");\nint knocks = 2;', want: 'KNOCK AGAIN' },
          { setup: 'String word = new String("plum");\nString said = new String("prune");\nint knocks = 3;', want: 'GO HOME' },
          { setup: 'String word = new String("soot");\nString said = new String("Soot");\nint knocks = 1;', want: 'GO HOME' },
          { setup: 'String word = new String("soot");\nString said = new String("soot");\nint knocks = 4;', want: 'KNOCK AGAIN' },
        ],
        answers: [
          'if (!said.equals(word)) {\n  System.out.println("GO HOME");\n} else if (knocks == 3) {\n  System.out.println("COME IN");\n} else {\n  System.out.println("KNOCK AGAIN");\n}',
          'if (said.equals(word) && knocks == 3) {\n  System.out.println("COME IN");\n} else if (said.equals(word)) {\n  System.out.println("KNOCK AGAIN");\n} else {\n  System.out.println("GO HOME");\n}',
        ],
        wrong: [
          { code: 'if (said != word) {\n  System.out.println("GO HOME");\n} else if (knocks == 3) {\n  System.out.println("COME IN");\n} else {\n  System.out.println("KNOCK AGAIN");\n}', slip: 'compares two mouths instead of what came out of them' },
          { code: 'if (said.equals(word) || knocks == 3) {\n  System.out.println("COME IN");\n} else {\n  System.out.println("GO HOME");\n}', slip: 'opens for anybody who can count to three' },
        ],
      },
      ask: 'I open the door by feeling. That has gone badly twice.',
      job: 'Without the right word, show `GO HOME`. If `said` is the same as `word`, letter by letter, `3` knocks mean `COME IN`, and any other number means `KNOCK AGAIN`.',
      given: { word: 'the word of the night', said: 'what the stranger says', knocks: 'knocks on the door' },
      done: 'Fine. No more feelings.',
    },
    {
      who: 'A cook with cake',
      task: {
        mode: 'body',
        checks: [
          { setup: 'int slices = 12;\nint guests = 4;', want: 'FAIR' },
          { setup: 'int slices = 12;\nint guests = 5;', want: 'FIGHT' },
          { setup: 'int slices = 8;\nint guests = 0;', want: 'ALL MINE' },
          { setup: 'int slices = 3;\nint guests = 6;', want: 'FIGHT' },
          { setup: 'int slices = 7;\nint guests = 7;', want: 'FAIR' },
        ],
        answers: [
          'if (guests == 0) {\n  System.out.println("ALL MINE");\n} else if (slices % guests == 0) {\n  System.out.println("FAIR");\n} else {\n  System.out.println("FIGHT");\n}',
          'if (guests > 0 && slices % guests == 0) {\n  System.out.println("FAIR");\n} else if (guests > 0) {\n  System.out.println("FIGHT");\n} else {\n  System.out.println("ALL MINE");\n}',
        ],
        wrong: [
          { code: 'if (slices % guests == 0) {\n  System.out.println("FAIR");\n} else if (guests == 0) {\n  System.out.println("ALL MINE");\n} else {\n  System.out.println("FIGHT");\n}', slip: 'cuts a cake for nobody, and the knife breaks' },
          { code: 'if (guests == 0) {\n  System.out.println("ALL MINE");\n} else if (slices >= guests) {\n  System.out.println("FAIR");\n} else {\n  System.out.println("FIGHT");\n}', slip: 'calls it fair as soon as everybody has something' },
        ],
      },
      ask: 'Cake, guests, one knife. I need to know before I cut.',
      job: 'Show `FAIR` if `slices` can be shared by `guests` with nothing left over, and `FIGHT` if they cannot. With no guests at all, show `ALL MINE`.',
      given: { slices: 'slices of cake', guests: 'people at the table' },
      done: 'All mine, it says. What a good machine.',
    },
  ],
}
