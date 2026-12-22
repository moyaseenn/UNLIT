import type { Place } from '../../town'

export const place: Place = {
  id: '65-prompts',
  name: 'The Gatehouse',
  kind: 'town gate with a guardroom above it',
  features: ['six low arches side by side, each with a painted number', 'a tiny window with a shutter at moustache height', 'a soup pot as big as a cart on the wall walk'],
  alive: 'the shutter flips open and shut and the gates go up one after another',
  gift: 'lift',
  owner: { name: 'Benno', look: { build: 'round', head: 'helmet', extra: 'moustache' }, habit: 'asks everything three times' },
  idea: 'Ask again until the answer fits',
  pays: { code: 'if height > 5 and height < 9:\n    hat = "crown"', says: 'Not too low, not too high. In between, you are royal.' },
  arrive: 'Who goes there? Who goes there? And who goes there?',
  lit: 'Gate shut. Everybody in. Everybody in. Everybody in.',
  floors: [
    {
      task: {
        mode: 'stdout',
        frame: 'tries = 0\nwhile True:\n    try:\n        int(«       »)\n        «     »\n    except ValueError:\n        tries «    »\nprint(tries)',
        checks: [
          { setup: '# Scripted input\n"no"\n"3"', want: '1' },
          { setup: '# Scripted input\n"0"', want: '0' },
          { setup: '# Scripted input\n""\n"8.5"\n"-2"\n"1"', want: '2' },
          { setup: '# Scripted input\n"9x"\n"one"\n"?"\n"4"', want: '3' },
        ],
        answers: [
          'tries = 0\nwhile True:\n    try:\n        int(input())\n        break\n    except ValueError:\n        tries += 1\nprint(tries)',
          'tries = 0\nwhile True:\n    try:\n        n = int(input())\n        break\n    except ValueError:\n        tries = tries + 1\nprint(tries)',
        ],
        wrong: [
          { code: 'tries = 0\nwhile True:\n    try:\n        int(input())\n    except ValueError:\n        tries += 1\n        break\nprint(tries)', slip: 'leaves at the first bad answer, not at the first good one' },
          { code: 'tries = 0\nwhile True:\n    try:\n        tries += 1\n        int(input())\n        break\n    except ValueError:\n        tries += 0\nprint(tries)', slip: 'counts the good answer as well' },
        ],
      },
      ask: 'I ask how many they are. They tell me about lunch.',
      job: 'Keep reading answers with `input()` until one is a whole number, then stop. Show how many answers came before it.',
      opener: {
        kind: 'carry',
        code: 'replies = ["soon", "7"]\nwhile True:\n    try:\n        guests = int(replies.pop(0))\n        break\n    except ValueError:\n        print("AGAIN")\nprint(guests)',
        stops: [
          { line: 4, pick: 'road' },
          { line: 7, pick: 'out' },
          { line: 5, pick: 'out' },
        ],
      },
      tell: ['`replies.pop(0)` hands me the next answer from the pile.', 'At the gate it is `input()` that hands me the next one.'],
      scrap: {
        code: '# Replies: "a few", "7"\nwhile True:\n    try:\n        guests = int(input())\n        break\n    except ValueError:\n        print("HOW MANY?")\nprint(guests)',
        notes: ['The question has to stand inside the loop. Outside, you ask once and chew on the same answer forever.', 'You reach `except` once for every bad answer. A good place to count.', 'tries = 0\nwhile True:\n    try:\n        int(input())\n        ___\n    except ValueError:\n        ___\nprint(___)'],
      },
      deep: '`while True` has no end of its own. The only way out is `break`. It stands under the line that can fall, so I get there only when that line worked. When it did not, I land under `except`, go back to the top, and `input()` takes a new answer.',
      done: 'Is that all? It felt like more. Is that all?',
    },
    {
      task: '65-prompts/1',
      ask: 'Six lanes. Six. And everybody wants lane eight.',
      job: 'Keep reading until an answer is a whole number from 1 to 6. Show that number, a space, and how many answers you read, the good one included.',
      opener: {
        kind: 'leap',
        code: 'replies = ["14", "5", "9"]\nasked = 0\nwhile True:\n    month = int(replies.pop(0))\n    asked += 1\n    if month <= 12:\n        break\nprint(month, asked)',
        planks: ['14 1', '9 3', '5 2'],
        right: 2,
        why: 'I stop at the first one that fits. Not before, not after.',
        but: ['14 is too big for a month. So I ask again.', '5 fits already, so `break` ends it. The 9 is never asked for.'],
      },
      tell: ['All three are numbers. That does not settle it.', 'Fourteen was a number. The year stops at twelve.'],
      scrap: {
        code: '# Replies: "old", "200", "41"\nwhile True:\n    try:\n        age = int(input())\n    except ValueError:\n        continue\n    if age < 120:\n        break\nprint("AGE", age)',
        notes: ['Count first, then read. A bad answer throws you past everything below it, counting too.', 'A word goes back with `continue`. A number still has to get past the `if`.', 'while True:\n    tries += 1\n    try:\n        lane = int(___)\n    except ValueError:\n        ___\n    if lane >= ___ and lane <= ___:\n        ___'],
      },
      deep: 'An answer has two doors to get through. First, is it a number at all? If not, `except` sends me back to the top. Then, is it one we can use? An `if` decides that, and only then comes `break`. Both ends count here, so 1 fits and 6 fits.',
      done: 'Lane four, on the second try. A town record.',
    },
    {
      task: '65-prompts/2',
      ask: 'Soup! How many bowls each? Ten at most. Ten. TEN.',
      job: 'Read answers until the exact word `end`. Add up the whole numbers from 0 to 10 and leave out everything else. After `end`, show the total.',
      opener: {
        kind: 'toy',
        code: 'total = 0\nfor bag in ["5", {{"3"|"1","3","8"}}, {{"stop"|"stop","1","4","9"}}, "2", "stop"]:\n    if bag == "stop":\n        break\n    if int(bag) <= 6:\n        total += int(bag)\nprint(total)',
        goal: '7',
        ask: 'Make it say 7.',
      },
      tell: ['Five things on the list. I may not get to all of them.', '`int("stop")` would throw me. So that question comes first.'],
      scrap: {
        code: '# Replies: "Ana", "", "Bo", "stop"\nguests = 0\nwhile True:\n    name = input()\n    if name == "stop":\n        break\n    if name != "":\n        guests += 1\nprint(guests)',
        notes: ['Hang the answer in a lantern first, as it is. You need to look at it twice.', 'Three doors in a row. Is it the last word? Is it a number? Does it fit?', 'text = input()\nif ___:\n    break\ntry:\n    ___\nexcept ValueError:\n    ___\nif ___ and ___:\n    ___'],
      },
      deep: 'The last word has to be caught while it is still text. Hand it to `int` first and it lands under `except` with all the other nonsense, and the loop never ends. It has to match exactly, so `END` and `end ` with a space are more nonsense. Once you break, ask nothing more. Nobody is left to answer.',
      done: 'He asked for eleven. I told him no three times.',
    },
  ],
  beacon: {
    task: '65-prompts/b2',
    ask: 'Your number? Your number? Wait. I have heard that one before.',
    job: 'Read answers until you get a whole number that you have had before. Show that number and stop. Skip answers that are not whole numbers. `08` and `8` are the same number.',
    done: 'You again. You went back for a hat. A hat.',
  },
  returns: [
    {
      who: 'A locksmith',
      task: '65-prompts/b6',
      ask: 'Three tries, then the lock sulks until morning.',
      job: 'Read three answers at most. Show the first whole number from 10 to 99 and stop there. `10.0` will not do. When none of the three will do, show `closed`.',
      done: 'It opened. It never does that for me.',
    },
    {
      who: 'A storm spotter',
      task: '65-prompts/b3',
      ask: 'One bad reading is a gull. Two in a row is weather.',
      job: 'Read answers until two in a row are not whole numbers. A whole number in between starts that count again. Show how many whole numbers you read in all.',
      done: 'Not a gull, then. Get the shutters.',
    },
    {
      who: 'A man with rowboats',
      task: '65-prompts/3',
      ask: 'Two to a boat. I ask the weight. They ask why.',
      job: 'Read answers until two of them were whole numbers above 0. Skip all the others. Show those two added up.',
      done: 'Twelve kilos, the pair of them? Oh. They are geese.',
    },
  ],
}
