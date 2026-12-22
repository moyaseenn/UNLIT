import type { Place } from '../../town'

export const place: Place = {
  id: '65-input',
  name: 'Telephone Exchange',
  kind: 'telephone exchange',
  features: ['hundreds of wires meeting under the roof', 'a wall of little round sockets behind glass', 'one telephone in the window, with dust on it'],
  alive: 'the sockets wink and the wires hum with voices',
  gift: 'line',
  owner: { name: 'Odile', look: { build: 'small', head: 'bun', extra: 'glasses' }, habit: 'says putting you through, even to you' },
  idea: 'Read what somebody answers',
  pays: { code: 'trail = near', says: 'Your lamp asks where you are and writes the answer.' },
  arrive: 'Putting you through. To nobody, I am afraid. Dead lines.',
  lit: 'It is ringing. For me? Hello? Putting... me through.',
  floors: [
    {
      task: {
        mode: 'stdout',
        frame: 'reply = «       »\nprint("[" + «     » + "]")',
        checks: [
          { setup: '# Scripted input\n"K7"', want: '[K7]' },
          { setup: '# Scripted input\n"007"', want: '[007]' },
          { setup: '# Scripted input\n""', want: '[]' },
          { setup: '# Scripted input\n" A B "', want: '[ A B ]' },
          { setup: '# Scripted input\n"[]"', want: '[[]]' },
        ],
        answers: [
          'reply = input()\nprint("[" + reply + "]")',
          'print("[" + input() + "]")',
        ],
        wrong: [
          { code: 'reply = input()\nprint("[" + "reply" + "]")', slip: 'has quotes round it, so the sign says reply every night' },
          { code: 'reply = input\nprint("[" + reply + "]")', slip: 'leaves the parentheses off, so nobody picks up' },
          { code: 'reply = input()\nprint("[", reply, "]")', slip: 'uses commas, and every comma brings a space' },
        ],
      },
      ask: 'I say it back exactly, so they know I heard.',
      job: 'Read one reply. Show it between `[` and `]`, exactly as it was said, spaces and all. If nothing was said, show `[]`.',
      opener: {
        kind: 'carry',
        code: 'def caller():\n    return "04"\n\ncode = caller()\nprint(code + "1")',
        stops: [
          { line: 4, pick: 'road' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['I go to the caller and come back with their answer.', 'With `code = input()` I go to a real person, and wait.'],
      scrap: {
        code: '# Reply: "08"\nseat = input()\nprint("SEAT " + seat)',
        notes: ['I used to ring here to hear a voice. Hang the reply in a lantern first.', 'What comes back is always writing, so `+` can stick things onto it.', 'said = ___\nprint("[" + ___ + "]")'],
      },
      deep: 'At `input()` I stop and wait. Somebody answers, and I carry on with their answer in my hand. The parentheses are empty because I bring nothing, but they must be there. Without them I never go. If you do not hang the answer in a lantern or use it at once, it is gone.',
      done: 'K7, I heard you, dear. Putting you through.',
    },
    {
      task: '65-input/1',
      ask: 'The way there, the way back. Nobody ever rings me.',
      job: 'Ask `Route? ` and read where the tram starts. Then read where it ends, without asking. On the same line, show the way back: the end, ` <- `, the start. Answers do not show by themselves.',
      opener: {
        kind: 'leap',
        code: 'def ask(question):\n    print(question)\n    return "Ana"\n\nname = ask("WHO?")\nprint("HELLO " + name)',
        planks: ['WHO?\nAna\nHELLO Ana', 'HELLO Ana', 'WHO?\nHELLO Ana'],
        right: 2,
        why: 'The question goes on the sign. The answer goes in the lantern.',
        but: ['`return` hands it over quietly. Only `print` puts something on the sign.', '`ask` has a `print` in it. So the question goes up first.'],
      },
      tell: ['This one asks out loud, then comes back with a name.', '`input("WHO? ")` does both, and stays on the same line.'],
      scrap: {
        code: '# Replies: "Lin", "soup"\nname = input("Who? ")\ndish = input()\nprint(name + " wants " + dish)',
        notes: ['Two callers in a row. Each `input()` takes the next one, never the same one.', 'The question goes inside the parentheses, with its space. Hang both answers up.', 'start = input("___")\nend = input()\nprint(___ + " <- " + ___)'],
      },
      deep: 'What you put inside `input( )` is shown before I wait. I do not go down to a new line after it, so the next `print` carries on right behind the question. That is why it ends in a space. The answers never show on the sign unless you print them.',
      done: 'Hill has Port on the line. They are discussing soup.',
    },
    {
      task: '65-input/2',
      ask: 'Two calls from the weather people. They never say how much warmer.',
      job: 'Read two whole numbers: how warm it was yesterday, then how warm it is now. Show how much warmer it got. If it got colder, show a number below zero.',
      opener: {
        kind: 'toy',
        code: 'def caller():\n    return "6"\n\none = {{caller()|caller(),int(caller())}}\ntwo = {{caller()|caller(),int(caller())}}\nprint(one + two)',
        goal: '12',
        ask: 'Six guests, then six more. Make it say 12.',
      },
      tell: ['Two callers. I bring back writing, even when they say 6.', '`int(input())` is the trip and the reading, all in one.'],
      scrap: {
        code: '# Replies: "03", "007"\ntray = input()\ncount = int(input())\nprint(tray)\nprint(count + 1)',
        notes: ['You cannot take writing away from writing. Turn both answers into numbers.', 'They come in order, yesterday first. Which one gets taken away?', 'before = int(___)\nnow = int(___)\nprint(___ - ___)'],
      },
      deep: 'I work from the inside out. First `input()` fetches the writing, then `int( )` around it reads the digits. Only the number gets hung up. When the caller says "05" you get 5, and a minus in front is fine too. Two numbers, two trips, so you need the whole thing twice.',
      done: 'Seven warmer. I can open a window. Oh, listen. Voices.',
    },
  ],
  beacon: {
    task: '65-input/4',
    ask: 'A driver, in a hurry, with boxes. Quick, before he hangs up.',
    job: 'Read three replies: the name on the van, how many boxes, how many things in each box. Show the name, `:` and how many things in all, with no spaces between.',
    done: 'He said thank you. They hardly ever say thank you.',
  },
  returns: [
    {
      who: 'Two gate guards',
      task: '65-input/b5',
      ask: 'I know half of the number. Pavel knows the other half.',
      job: 'Read two replies and put them side by side, the first one in front. Together they make last night\'s number. Show the next number after it, with no extra zeros in front.',
      done: 'The gate opened. Pavel still will not say his half.',
    },
    {
      who: 'A match announcer',
      task: '65-input/b3',
      ask: 'Who are they, and where from? I shout it. Somebody has to.',
      job: 'Ask `Team? ` and read a reply. Ask `Town? ` and read another. Both questions stay on one line, and the town goes right after them. Under it, show the team.',
      done: 'From Lake... Fox! The crowd is one man, but loud.',
    },
    {
      who: 'A snow shoveller',
      task: '65-input/b4',
      ask: 'Two thermometers. One says scarf, the other says no scarf.',
      job: 'Read two numbers. They may have a point in them, or be below zero. Show the number halfway between the two. It always has a point, like `7.0`.',
      done: 'Halfway, then. I will wear one end of it.',
    },
  ],
}
