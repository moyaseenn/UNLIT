import type { Broken, BuildPlan, Run } from '../build'
import { each } from '../judge.ts'

/** Tonight at the organ: the numbers on its roll, how far they have to go up, and the rope no stair may pass. */
type Evening = { tune: number[]; up: number; top: number }

/** nothing is moved and everything fits, as long as nobody asks for that */
const plain = (tunes: number[][]): Evening[] => tunes.map(tune => ({ tune, up: 0, top: 12 }))
const lifted = (v: Evening): number[] => v.tune.map(n => (n ? n + v.up : 0))
const highest = (v: Evening): number => Math.max(0, ...lifted(v))
/** a rest keeps the stair before it */
const held = (v: Evening): number[] => { let last = 0; return lifted(v).map(n => (last = n || last)) }
const row = (all: (number | string)[]): string => (all.length > 4 ? `${all.slice(0, 3).join(', ')} and so on` : all.join(', '))
const number = (line: string | undefined): number => ((line ?? '').trim() === '' ? NaN : Number(line))

/** The first lines are these numbers, one on each. */
const stairs = (lines: string[], want: number[], from: string): string | false => {
  const k = want.findIndex((n, i) => number(lines[i]) !== n)
  if (k < 0) return false
  if (lines.length <= k) return `${from} That is ${want.length} notes, and ${!lines.length ? 'nothing came out' : `only ${lines.length === 1 ? '1 line' : `${lines.length} lines`} came`}.`
  return `${from} Line ${k + 1} should be ${want[k]}, not "${lines[k]!.slice(0, 11)}".`
}
const climbs = (run: Run, list: Evening[], want: (v: Evening) => number[]): Promise<Broken | null> => each(run, list, ({ lines }, v) => stairs(lines, want(v), `The tune was ${row(v.tune)}${v.up ? `, up by ${v.up}` : ''}.`))

const play = `for note in tune:
    print(note)`
const moved = `def moved(note):
    if note == 0:
        return 0
    return note + up
`
const lift = `for note in tune:
    print(moved(note))`
const best = `def highest(notes):
    best = 0
    for note in notes:
        if moved(note) > best:
            best = moved(note)
    return best
`
const count = `def sounding(notes):
    count = 0
    for note in notes:
        if note != 0:
            count += 1
    return count
`
/** what happens when the tune is played, as a word of its own */
const plays = (what: string): string => `def play(notes):\n${what.replace(/\btune\b/g, 'notes').replace(/^/gm, '    ')}\n`

const play2 = `for i in range(len(tune)):
    print(tune[i])`
const moved2 = `def higher(note):
    if note != 0:
        note = note + up
    return note
`
const lift2 = `for i in range(len(tune)):
    print(higher(tune[i]))`
const fits2 = `def fits(notes):
    for note in notes:
        if higher(note) > top:
            return False
    return True

def peak(notes):
    most = 0
    for note in notes:
        if higher(note) > most:
            most = higher(note)
    return most
`
const hold = `last = 0
for note in tune:
    if note != 0:
        last = moved(note)
    print(last)`
const hold2 = `last = 0
for i in range(len(tune)):
    if tune[i] == 0:
        print(last)
    else:
        last = higher(tune[i])
        print(last)`
const tail2 = `n = 0
for note in tune:
    if note != 0:
        n = n + 1
print(n)`
const ask = `if highest(tune) > top:
    print(highest(tune))
else:
    play(tune)`
const ask2 = `if fits(tune):
    play(tune)
else:
    print(peak(tune))`

export const build: BuildPlan = {
  id: 'build-65-2',
  title: 'The Stair Organ',
  kind: 'an organ whose pipes come up out of the ground, each one a stair as high as its number',
  owner: { name: 'Kofi', look: { build: 'tall', head: 'hat', extra: 'moustache' }, habit: 'hums one note wrong on purpose, to see who is listening' },
  lines: 28,
  uses: { '65.loop.each': 0.4, '65.list.in': 0.2, '65.loop.range': 0.4, '65.num.order': 0.3, '65.func.return': 1, '65.func.early': 0.6, '65.func.flow': 1, '65.loop.best': 1, '65.loop.count': 1, '65.keep.copy': 1, '65.prog.whole': 1, '65.prog.expect': 0.6 },
  given: {
    tune: { is: 'tonight', tonight: [3, 5, 0, 6, 7, 2], turns: [[1, 2, 3, 4, 5, 6], [3, 5, 0, 6, 7, 2], [4, 4, 0, 4, 0, 8], [6, 0, 0, 3, 5, 9]] },
    up: { is: 'how far up', tonight: 1, turns: [0, 1, 2, 3, 4] },
    top: { is: 'no stair above this', tonight: 9, turns: [6, 7, 8, 9, 10] },
  },
  arrive: 'Hear that? Nothing. It has not played since the light went.',
  slices: [
    {
      ask: 'Every note is a stair. Bring them up for me, one after the other.',
      guess: {
        night: { tune: [4, 7, 0, 2, 5, 3], up: 0 },
        asks: 'The tune is 4, 7, 0, 2, 5, 3. Every one gets a line. What stands on the third line?',
        want: ['0', 'zero'],
        walk: 'Line 1 is 4, line 2 is 7, line 3 is 0. A 0 is a rest, and a rest gets its line too.',
        came: r => r.lines[2],
      },
      from: { step: '65-loops/floor0', idea: 'The line inside gets its turn once for everything in the list.', has: /\bfor\b.*\bin\b/, code: 'for bell in bells:\n    print(bell)\nprint("QUIET")' },
      wishes: [
        {
          name: 'Stairs',
          says: 'One stair for every note, in the order they hang there. A 0 is a rest.',
          job: 'Every number in `tune` on a line of its own, from the first to the last. A 0 gets its line too, and that stair stays down.',
          test: run => climbs(run, plain([[3, 5, 0, 6, 7, 2], [1, 2, 3, 4], [4, 4, 0, 4, 0, 8], [9]]), v => v.tune),
        },
      ],
      help: [
        'Tonight the list has six numbers, tomorrow it has four. What has to happen once for every one of them?',
        'You need a line that says a note, and it has to run once for each of them.',
        'First only one stair: `print(tune[0])`. Run it. Now think how all the others get their turn.',
      ],
      answers: [play, play2],
      wrong: [
        { code: 'print(tune)', wish: 1, slip: 'prints the whole list on one line' },
        { code: 'for note in tune:\n    print(tune)', wish: 1, slip: 'goes through the notes and says the whole list each time' },
        { code: 'print(3)\nprint(5)\nprint(0)\nprint(6)\nprint(7)\nprint(2)', wish: 1, slip: "writes tonight's numbers down, so tomorrow it plays the same" },
        { code: 'for note in tune:\n    if note != 0:\n        print(note)', wish: 1, slip: 'leaves the rests out, so all the stairs after them stand in the wrong place' },
      ],
      done: 'There. You can stand on that. I would stand on that.',
      show: [{ tune: [1, 2, 3, 4, 5, 6], up: 0 }],
    },
    {
      ask: 'My aunt lives up there, behind the balcony. She says she cannot hear it.',
      guess: {
        night: { tune: [4, 0, 6], up: 2 },
        asks: 'Everything goes up by 2, but silence stays silence. What do 4, 0 and 6 become?',
        want: ['6 0 8', '6, 0, 8', '6,0,8', '6, 0 and 8', '6 0 and 8', '6 and 0 and 8'],
        walk: '4 and 2 more is 6. The 0 is silence, so it stays 0. 6 and 2 more is 8.',
        came: r => r.lines.slice(0, 3).join(' '),
      },
      from: { step: '65-functions/floor1', idea: 'It takes something, and with `return` it hands something back.', has: /\bdef\b[\s\S]*\breturn\b/, code: 'def shortage(need, have):\n    if have >= need:\n        return 0\n    return need - have' },
      wishes: [
        {
          name: 'Moved up',
          says: 'Move the whole tune up to her. But the silence stays where it is.',
          job: 'Every note goes up by the number in `up`, and a 0 stays 0. A function of your own does the moving: it takes one note and hands the new one back.',
          test: async (run, code) => {
            const bad = await climbs(run, [{ tune: [3, 5, 0, 6, 7, 2], up: 1, top: 12 }, { tune: [4, 0, 6], up: 3, top: 12 }, { tune: [2, 2, 0], up: 0, top: 12 }], lifted)
            const own = [...code.matchAll(/^def\s+(\w+)\s*\(\s*\w+/gm)].some(m => (code.match(new RegExp(`\\b${m[1]}\\s*\\(`, 'g')) ?? []).length > 1)
            return bad ?? (own ? null : { night: {}, says: 'That sounds right. But no function of yours does the moving, and later you need it twice.' })
          },
        },
      ],
      help: [
        'Everything goes up by 1. What does a 3 become? And a 0? So how many kinds of notes are there?',
        'Write the function above everything else. It gets one note. If that is silence, it hands back 0. If not, it hands back more.',
        'Start with a function that hands back exactly what it got, and print what it hands back. When that runs, let it do its job.',
      ],
      answers: [`${moved}\n${lift}`, `${moved2}\n${lift2}`],
      wrong: [
        { code: `def moved(note):\n    return note + up\n\n${lift}`, wish: 2, slip: 'moves the rests too, so silence turns into a stair' },
        { code: 'for note in tune:\n    if note == 0:\n        print(0)\n    else:\n        print(note + up)', wish: 2, slip: 'moves them right in the loop, so there is no function to use again' },
        { code: `def moved(note):\n    if note == 0:\n        return 0\n    print(note + up)\n\n${lift}`, wish: 2, slip: 'prints inside the function instead of handing the note back, so None comes out too' },
        { code: `${moved}\nfor note in tune:\n    moved(note)\n    print(note)`, wish: 2, slip: 'calls the function and throws away what it hands back' },
        { code: `def moved(note):\n    if note == 0:\n        return 0\n        return note + up\n\n${lift}`, wish: 2, turn: 4, slip: 'hands the new note back right under the 0, where nobody comes any more' },
        { code: `${moved}\n${lift.replace(/^/gm, '    ')}`, wish: 2, turn: 6, slip: 'plays the tune inside the function, under its `return`' },
      ],
      done: 'The door went open up there. That is her. She heard it.',
      show: [{ tune: [4, 4, 0, 4, 0, 8], up: 2, top: 12 }],
    },
    {
      ask: 'It once wanted a stair above the roofs. We found it in the harbour.',
      guess: {
        night: { tune: [5, 8, 0, 3], up: 2, top: 9 },
        asks: '5, 8, 0 and 3, all up by 2, and the rope hangs at 9. What is the highest stair?',
        want: ['10', 'ten'],
        walk: 'The highest note is 8. Two more is 10, and the rope hangs at 9. So it does not fit.',
        came: r => (r.lines[0]?.match(/-?\d+/)?.[0]),
      },
      from: { step: '65-history/floor2', idea: '`best` stays as it is until something higher comes along.', has: /if\s+\w+\s*>\s*(\w+)\s*:\s*\n\s+\1\s*=/, code: 'score = 0\nbest = 0\nfor points in [4, 2, -5]:\n    score = score + points\n    if score > best:\n        best = score\nprint([score, best])' },
      wishes: [
        {
          name: 'The rope',
          says: 'If it wants to go above the rope, it should rather not start at all.',
          job: 'When the highest note, moved up, is above the number in `top`, no stair comes. One line instead: that highest number. A note exactly at `top` still fits.',
          test: run =>
            each(run, [{ tune: [3, 5, 0, 6, 7, 2], up: 2, top: 9 }, { tune: [3, 5, 0, 6, 7, 2], up: 3, top: 9 }, { tune: [8, 1, 1, 1], up: 1, top: 8 }, { tune: [1, 2, 6], up: 1, top: 6 }, { tune: [6, 0, 6], up: 0, top: 6 }], ({ lines }, v) => {
              const most = highest(v)
              if (most <= v.top) return lines.length < v.tune.length && `The highest one is ${most} and the rope hangs at ${v.top}. That fits, so it should have played.`
              if (lines.length > 1) return `The highest one is ${most}, above ${v.top}. It put up stairs all the same.`
              return number(lines[0]) !== most && `The highest one, moved up, is ${most}. It said "${(lines[0] ?? 'nothing').slice(0, 18)}".`
            }),
        },
      ],
      help: [
        'The tune is 3, 5, 2, up by 1. Go along it with one finger. Which number do you keep in your head, and when does it change?',
        'The highest one has to be known before the first stair moves. A second function can find it and hand it back. The playing can have a name too. Then you ask once.',
        'Write the function that finds the highest, and only print what it hands back. When that number is right, put the question around the playing.',
      ],
      answers: [
        `${moved}\n${best}\n${plays(lift)}\n${ask}`,
        `${moved2}\n${fits2}\n${plays(lift2)}\n${ask2}`,
      ],
      wrong: [
        { code: `${moved}\n${best}\n${plays(lift)}\n${ask.replace('> top', '>= top')}`, wish: 3, slip: 'turns away a note exactly at the rope' },
        { code: `${moved}\nfor note in tune:\n    if moved(note) > top:\n        print(moved(note))\n    else:\n        print(moved(note))`, wish: 3, slip: 'asks at every note, so the first stairs are up before it finds out' },
        { code: `${moved}\n${best.replace('    return best', '        return best')}\n${plays(lift)}\n${ask}`, wish: 3, turn: 11, slip: 'hands the highest note back inside the loop, after looking at only one' },
        { code: `${moved}\n${best}\n${plays(lift).trimEnd()}\n${ask.replace(/^/gm, '    ')}`, wish: 3, turn: 16, slip: 'asks about the rope inside the playing, and nobody calls that' },
        { code: `${moved}\n${best.replace('if moved(note) > best:\n            best = moved(note)', 'if note > best:\n            best = note')}\n${plays(lift)}\n${ask}`, wish: 3, slip: 'looks for the highest note before it is moved' },
        { code: `${moved}\ndef highest(notes):\n    best = 0\n    for note in notes:\n        best = moved(note)\n    return best\n\n${plays(lift)}\n${ask}`, wish: 3, slip: 'keeps every note, so in the end it has the last one and not the highest' },
      ],
      done: 'It said no. It has never said no before. Good.',
      show: [{ tune: [6, 0, 0, 3, 5, 9], up: 3, top: 9 }],
    },
    {
      ask: 'Afterwards I want to know how many I climbed. Rests are not climbing.',
      guess: {
        night: { tune: [5, 0, 3, 3, 0], up: 1, top: 9 },
        asks: 'This tune is 5, 0, 3, 3, 0. How many notes sound in it?',
        want: ['3', 'three'],
        walk: 'The 5 sounds, and both 3s. The two 0s are rests. That makes 3.',
        came: r => r.lines.at(-1),
      },
      from: { step: '65-loops/beacon', idea: '`foggy` grows only when the answer is yes.', has: /\bfoggy\b[\s\S]*\bif\b[\s\S]*(?:\+=|\+) *1/, code: 'foggy = 0\nfor view in views:\n    if view < clear:\n        foggy += 1\nprint(foggy)' },
      wishes: [
        {
          name: 'The count',
          says: 'And some nights there is no tune at all. It has to survive that too.',
          job: 'After the last note comes one more line: how many notes sounded. A 0 does not count. When `tune` is empty, `[]`, that line is the only one.',
          test: run =>
            each(run, [{ tune: [3, 5, 0, 6, 7, 2], up: 1, top: 9 }, { tune: [], up: 1, top: 9 }, { tune: [0, 0, 4], up: 2, top: 9 }, { tune: [5, 5, 5], up: 0, top: 9 }], ({ lines }, v) => {
              const n = v.tune.filter(Boolean).length, all = v.tune.length + 1
              if (lines.length !== all) return `${v.tune.length ? `The tune has ${v.tune.length} notes` : 'The tune is empty'}. With the count that makes ${all === 1 ? '1 line' : `${all} lines`}, and ${lines.length} came.`
              return number(lines.at(-1)) !== n && `${n === 1 ? '1 note sounds' : `${n} notes sound`} in ${row(v.tune)}. The last line should say ${n}, not "${lines.at(-1)!.slice(0, 18)}".`
            }),
        },
      ],
      help: [
        'The tune is 5, 0, 3. What should the last line be? And at which notes does your count go up?',
        'It is a count that goes up only for some of the notes. A third function can do it. Its line comes after the playing, not in it.',
        'Let it count every note first and look where the number lands. Then leave out the rests.',
      ],
      answers: [
        `${moved}\n${best}\n${count}\n${plays(`${lift}\nprint(sounding(tune))`)}\n${ask}`,
        `${moved2}\n${fits2}\n${plays(`${lift2}\n${tail2}`)}\n${ask2}`,
      ],
      wrong: [
        { code: `${moved}\n${best}\n${plays(`${lift}\nprint(len(tune))`)}\n${ask}`, wish: 4, slip: 'counts the rests too' },
        { code: `${moved}\n${best.replace('best = 0', 'best = moved(notes[0])')}\n${count}\n${plays(`${lift}\nprint(sounding(tune))`)}\n${ask}`, wish: 4, slip: 'looks at the first note of a tune that has none' },
        { code: `${moved}\n${best}\n${count}\n${plays('for note in tune:\n    print(moved(note))\n    print(sounding(tune))')}\n${ask}`, wish: 4, turn: 23, slip: 'says the count after every single note' },
        { code: `${moved}\n${best}\n${count.replace('    return count', '        return count')}\n${plays(`${lift}\nprint(sounding(tune))`)}\n${ask}`, wish: 4, turn: 18, slip: 'hands the count back inside the loop, after the very first note' },
      ],
      done: 'Five. My knees say eight, but five.',
    },
  ],
  change: {
    ask: 'My aunt tried it and stepped on a rest. There is nothing under that.',
    guess: {
      night: { tune: [4, 0, 0, 2], up: 1, top: 9 },
      asks: 'Now a rest keeps the stair before it. 4, 0, 0, 2, up by 1. What comes out?',
      want: ['5 5 5 3', '5, 5, 5, 3', '5,5,5,3', '5, 5, 5 and 3', '5 5 5 and 3'],
      walk: 'The 4 becomes 5. Then two rests, so 5 and 5 again. The 2 becomes 3.',
      came: r => r.lines.slice(0, 4).join(' '),
    },
    from: { step: '65-history/floor1', idea: '`photo` remembers how the wall was, while the wall goes on changing.', has: /\bphoto\s*=/, code: 'def caught(wall, events):\n    photo = wall\n    for event in events:\n        if event == "CLICK":\n            photo = wall\n        else:\n            wall = event\n    return photo' },
    wishes: [
      {
        name: 'No holes',
        says: 'She is fine. She is also very loud. From now on nobody falls into a rest.',
        job: 'A 0 comes out as the line before it once more, also when there are two in a row. At the very start nothing came before, so there a 0 stays 0. The rest stays as it is.',
        test: run => climbs(run, [{ tune: [3, 5, 0, 6, 7, 2], up: 1, top: 9 }, { tune: [4, 0, 0, 2], up: 2, top: 9 }, { tune: [0, 3, 0], up: 1, top: 9 }], held),
      },
    ],
    drops: [1, 2],
    help: [
      'Say 5, 0, 0, 3 out loud the new way: five, five, five, three. When you come to a 0, what do you have to remember?',
      'One name keeps the last stair that was up. It changes when a note sounds, and it does not change at a rest.',
      'Start it with 0, before the loop. Then look: at which notes does it change?',
    ],
    answers: [
      `${moved}\n${best}\n${count}\n${plays(`${hold}\nprint(sounding(tune))`)}\n${ask}`,
      `${moved2}\n${fits2}\n${plays(`${hold2}\n${tail2}`)}\n${ask2}`,
    ],
    wrong: [
      { code: `${moved}\n${best}\n${count}\n${plays(`${hold.replace('last = moved(note)', 'last = note')}\nprint(sounding(tune))`)}\n${ask}`, wish: 5, slip: 'remembers the note before it was moved' },
      { code: `${moved}\n${best}\n${count}\n${plays('for i in range(len(tune)):\n    if tune[i] == 0:\n        print(moved(tune[i - 1]))\n    else:\n        print(moved(tune[i]))\nprint(sounding(tune))')}\n${ask}`, wish: 5, slip: 'looks one place back in the tune, and after two rests there is only another rest' },
      { code: `${moved}\n${best}\n${count}\n${plays('for note in tune:\n    last = 0\n    if note != 0:\n        last = moved(note)\n    print(last)\nprint(sounding(tune))')}\n${ask}`, wish: 5, slip: 'forgets again at every note, because it starts anew inside the loop' },
    ],
    done: 'She went all the way up, to her own balcony. She waved.',
    show: [{ tune: [6, 0, 0, 3, 5, 9], up: 0, top: 9 }],
  },
  toy: 'The organ stands in Lamp Street with the stairs your program puts up, and you can climb them. Turn the roll to the next tune and hear it. On your sister\'s laptop it is her program that decides who falls into a rest.',
  sister: {
    code: `def feels(day):
    if day == 0:
        return 0
    return day - wind

coldest = 99
for day in week:
    if feels(day) < coldest:
        coldest = feels(day)
print(coldest)`,
    says: 'I wrote this for a thermometer that was always too cheerful.',
  },
  lit: 'It hums when nobody is there. I checked. I was nobody.',
}
