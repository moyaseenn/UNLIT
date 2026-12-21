import type { Broken, BuildPlan, Run } from '../build'
import { each, kinds, nights, says } from '../judge.ts'

/** Tonight, as the three lamps on the perch say it. */
type Evening = { biscuits: number; hours: number; rain: boolean }

const mood = (v: Evening): number => v.hours * 2 - v.biscuits
const four = (m: number): string => (m >= 12 ? '12 and up' : m >= 6 ? '6 to 11' : m >= 0 ? '0 to 5' : 'below 0')
/** After the change: 8 hours of sleep and he spares you the two worst. */
const spared = (v: Evening): string => (v.hours >= 8 && mood(v) < 6 ? '6 to 11' : four(mood(v)))
const evening = (v: Evening): string => `${v.hours} hours and ${v.biscuits} biscuits`

/** Every edge between two moods, from both sides, and a few ordinary evenings. */
const edges: Evening[] = (
  [
    [3, 8], [0, 6], [1, 6], [0, 3], [1, 3], [0, 0], [1, 0], [2, 7], [5, 8], [6, 3], [9, 4], [12, 5], [4, 5],
  ] as const
).map(([biscuits, hours]) => ({ biscuits, hours, rain: false }))

/** Four questions one after another make him say several things. He only ever says one. */
const rambles = (run: Run, list: Evening[]): Promise<Broken | null> =>
  each(run, list, ({ lines }, v) => lines.length > 3 && `${evening(v)}, and he said ${lines.length - 1} things about you at once.`)

const hello = `print("\\"SQUAWK!\\" Biscuits:", biscuits)`
const verdict = `# moods: 12 and up, 6 to 11, 0 to 5, below 0
mood = hours * 2 - biscuits
if mood >= 12:
    print("You look rested. Suspicious.")
elif mood >= 6:
    print("You will do.")
elif mood >= 0:
    print("I have seen better evenings.")
else:
    print("Look the other way, please.")`
const advice = `if rain:
    if hours < 6:
        print("Bed. Take the umbrella.")
    else:
        print("Take the umbrella.")
else:
    print("Go and look at the boats.")`

const hello2 = `print('He says "RAAK" and counts to', biscuits)`
const verdict2 = `mood = hours + hours - biscuits
# below 0 is the worst, then 0 to 5, then 6 to 11, and from 12 he is nice
if mood < 0:
    print("No.")
elif mood < 6:
    print("Hm.")
elif mood < 12:
    print("Fine.")
else:
    print("Oh, it is you!")`
const advice2 = `if rain and hours < 6:
    print("Sleep first.")
elif rain:
    print("Boots.")
else:
    print("Walk.")`

export const build: BuildPlan = {
  id: 'build-65-1',
  title: 'The Parrot Who Judges You',
  kind: 'a parrot on a perch made of an anchor, at the end of the quay',
  owner: { name: 'Lale', look: { build: 'child', head: 'cap', extra: 'bag' }, habit: 'whispers so he will not hear, and he hears everything' },
  lines: 20,
  uses: {
    '65.if.chain': 1, '65.if.nest': 1, '65.print.marks': 0.6, '65.prog.whole': 1, '65.prog.expect': 0.6, '65.prog.comma': 0.4,
    '65.prog.comment': 0.4, '65.name.good': 0.3, '65.name.stays': 0.3, '65.bool.range': 0.6, '65.bool.join': 0.6, '65.bug.hunt': 0.5,
  },
  given: {
    biscuits: { is: 'eaten this evening', turns: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20] },
    hours: { is: 'slept last night', turns: [8, 9, 10, 11, 12, 0, 1, 2, 3, 4, 5, 6, 7] },
    rain: { is: 'is it raining', turns: [false, true] },
  },
  arrive: 'That is the Admiral. He used to have opinions about everybody.',
  slices: [
    {
      ask: 'He used to shout hello at the whole ferry. Can you make him?',
      wishes: [
        {
          says: 'Hello first. With a squawk in it. And he counts your biscuits out loud.',
          job: 'Line 1 says hello, your way. In it stands a squawk between two double quote marks, and somewhere the number in `biscuits`.',
          test: run =>
            each(run, nights<Evening>({ biscuits: [3, 0, 12, 7], hours: [8], rain: [false] }), ({ lines }, v) => {
              if (!lines.length) return 'He opened his beak and nothing came out.'
              if (!/"[^"]+"/.test(lines[0]!)) return 'I hear no squawk. It needs one double quote mark before it and one after.'
              return !says(lines[0], v.biscuits) && `There were ${v.biscuits} biscuits and line 1 never says ${v.biscuits}.`
            }),
        },
      ],
      help: [
        'Three biscuits. He says "SQUAWK!" with the marks around it, then 3. Twelve biscuits, same squawk, then 12. What stays, what changes?',
        'One print. First the words with the squawk in them, then a comma, then the name that holds the number.',
        'Start without the squawk: `print("HELLO", biscuits)`. Run that. Then put the squawk into the words.',
      ],
      answers: [hello, hello2],
      wrong: [
        { code: 'print("SQUAWK!", biscuits)', wish: 1, slip: 'has quote marks for the machine, but none that go up on the sign' },
        { code: `print("\\"SQUAWK!\\" Biscuits: 3")`, wish: 1, slip: "writes tonight's number into the words, so he says it every night" },
        { code: `print("\\"SQUAWK!\\" biscuits")`, wish: 1, slip: 'leaves the name inside the quotes, so he says the word and not the number' },
      ],
      done: 'He did it. He did it! Shh. He did it.',
    },
    {
      ask: 'Then he looks at you for a while. And then he says it.',
      wishes: [
        {
          says: 'Sleep makes him kind, biscuits make him mean. He has four things he says.',
          job: 'His `mood` is `hours` twice, minus `biscuits`. Line 2 is what he thinks of you: one thing from 12 up, another from 6 to 11, another from 0 to 5, another below 0.',
          test: async run =>
            (await rambles(run, edges)) ??
            kinds(run, edges, {
              kind: v => four(mood(v)),
              part: r => r.lines[1],
              apart: (a, b) => `${evening(b)} make ${mood(b)}. That is the same sort of evening as ${mood(a)}.`,
              alike: (a, b) => `He says the same at ${mood(a)} and at ${mood(b)}. Those are two different moods.`,
              empty: 'He counted your biscuits and then he said nothing about you.',
            }),
        },
        {
          says: 'And leave my grandfather a note where one mood stops and the next begins.',
          job: 'A note in the code, for people only. It starts with `#` and names the edges: 12, 6 and 0.',
          test: async (_run, code) => {
            const notes = code.split('\n').filter(l => /#/.test(l)).map(l => l.slice(l.indexOf('#'))).join(' ')
            return [12, 6, 0].every(n => says(notes, n)) ? null : { night: {}, says: 'I skip notes, but I saw none that has 12, 6 and 0 in it.' }
          },
        },
      ],
      help: [
        'Eight hours and 3 biscuits. Twice 8 is 16, minus 3 is 13. That is 12 or more, so he is nice. Now do 3 hours and 9 biscuits.',
        'Work out one number and hang it up as `mood`. Then ask from the top down: 12 or more? If not, 6 or more? If not, 0 or more?',
        'Only two moods first, `if mood >= 12:` and `else:`. Run it, turn the lamps, watch him change his mind. Then put the others in between.',
      ],
      answers: [`${hello}\n${verdict}`, `${hello2}\n${verdict2}`],
      wrong: [
        { code: `${hello}\n${verdict.replace('>= 12', '> 12')}`, wish: 2, slip: 'leaves 12 itself out, so the edge falls to the wrong side' },
        { code: `${hello}\n${verdict.replace(/elif/g, 'if')}`, wish: 2, slip: 'asks every question again, so he says three things at once' },
        { code: `${hello}\n${verdict.replace('hours * 2 - biscuits', 'hours - biscuits * 2')}`, wish: 2, slip: 'counts the biscuits twice and the sleep once' },
        { code: `${hello}\n${verdict.replace(/# .*\n/, '')}`, wish: 3, slip: 'has no note at all' },
      ],
      done: 'He looked right at me. He knows about the tin.',
    },
    {
      ask: 'He always has advice too. But he looks at the sky first.',
      wishes: [
        {
          says: 'In the rain he worries about tired people. When it is dry he says one thing to all.',
          job: 'Line 3 is advice. When it rains: one thing for whoever slept less than 6 `hours`, another for the rest. When it is dry: the same for everybody.',
          test: run =>
            kinds(run, nights<Evening>({ rain: [true, false], hours: [5, 6, 9, 0], biscuits: [3, 14] }), {
              kind: v => (v.rain ? (v.hours < 6 ? 'wet and tired' : 'wet') : 'dry'),
              part: r => r.lines[2],
              apart: (a, b) => (b.rain ? `It rains on both evenings, and ${b.hours} hours is on the same side of 6 as ${a.hours}.` : 'On a dry evening everybody hears the same.'),
              alike: (a, b) => (a.rain === b.rain ? `He says the same after ${a.hours} hours and after ${b.hours}.` : 'He says the same whether it rains or not.'),
              empty: 'Line 3 is missing. He looked at the sky and left it at that.',
            }),
        },
        {
          says: 'And then he shuts his beak. Three lines. He is not a choir.',
          job: 'Three lines on every evening there can be. Not two, and not four.',
          test: run => each(run, nights<Evening>({ rain: [true, false], hours: [2, 7, 10], biscuits: [0, 6, 20] }), ({ lines }) => lines.length !== 3 && `That was ${lines.length}. Three, she said.`),
        },
      ],
      help: [
        'It rains and you slept 5 hours. He looks up: wet. He looks at you: tired. So he says the thing for wet and tired. Now 9 hours, still raining.',
        'First ask about the rain. Only inside that, pushed in once more, ask about the hours. The dry evening is the `else` of the first question.',
        'Leave the tired people out at first: one line for `if rain:` and one for `else:`. When that runs, open up the rainy half.',
      ],
      answers: [`${hello}\n${verdict}\n${advice}`, `${hello2}\n${verdict2}\n${advice2}`],
      wrong: [
        { code: `${hello}\n${verdict}\nif rain:\n    print("Take the umbrella.")\nif hours < 6:\n    print("Bed.")\nelse:\n    print("Go and look at the boats.")`, wish: 4, slip: 'asks both questions side by side, so the second one never hears about the rain' },
        { code: `${hello}\n${verdict}\n${advice.replace('hours < 6', 'hours <= 6')}`, wish: 4, slip: 'calls 6 hours less than 6' },
        { code: `${hello}\n${verdict}\n${advice}\nprint("SQUAWK")`, wish: 5, slip: 'lets him have the last word, and that makes four lines' },
      ],
      done: 'He told the harbour master to go to bed. He went.',
    },
  ],
  change: {
    ask: 'My grandmother walked by. He said the worst one. To my grandmother.',
    wishes: [
      {
        says: 'She sleeps eight hours, always. Nobody who does that should hear the two bad ones.',
        job: 'Whoever slept 8 `hours` or more never hears what he says at 0 to 5 or below 0. They get what he says at 6 to 11 instead. Everything else stays.',
        test: async run =>
          (await rambles(run, edges)) ??
          kinds(run, [...edges, ...nights<Evening>({ hours: [8, 9, 7], biscuits: [11, 20, 14, 10], rain: [false] })], {
            kind: spared,
            part: r => r.lines[1],
            apart: (a, b) => (b.hours >= 8 ? `${evening(b)}. She slept enough, so he has to hold back.` : `${evening(b)} make ${mood(b)}, like ${evening(a)}. Same words.`),
            alike: (a, b) => `He says the same at ${mood(a)} and at ${mood(b)}. Those are still two moods.`,
            empty: 'Now he says nothing at all about anybody.',
          }),
      },
    ],
    drops: [2],
    help: [
      'She slept 8 hours and ate 20 biscuits. That makes minus 4. Which question would she have to say yes to, so she never gets that far down?',
      'You need one more way into the second mood: 6 or more, or enough sleep. The order of the questions still matters.',
      'Only one line has to change. Find the one that asks about 6.',
    ],
    answers: [
      `${hello}\n${verdict.replace('mood >= 6:', 'mood >= 6 or hours >= 8:')}\n${advice}`,
      `${hello2}\nmood = hours * 2 - biscuits\n# 12, 6 and 0 are the edges, and with 8 hours nobody falls below 6\nif hours >= 8 and mood < 6:\n    mood = 6\n${verdict2.split('\n').slice(2).join('\n')}\n${advice2}`,
    ],
    wrong: [
      { code: `${hello}\n${verdict.replace('mood >= 6:', 'mood >= 6 or hours > 8:')}\n${advice}`, wish: 6, slip: 'leaves out 8 itself, and she sleeps exactly 8' },
      { code: `${hello}\n${verdict.replace('mood >= 12:', 'mood >= 12 or hours >= 8:')}\n${advice}`, wish: 6, slip: 'makes him sweet to her, and that is not what she asked for' },
      { code: `${hello}\n${verdict.replace('mood >= 6:', 'mood >= 6 and hours >= 8:')}\n${advice}`, wish: 6, slip: 'asks for both at once, so people who slept less lose their mood' },
    ],
    done: 'She stopped. She came back. She gave him a biscuit.',
  },
  toy: 'The Admiral sits on his post by the water. Whoever stands in front of him turns the three lamps and tries to hear the one thing they have not heard yet.',
  sister: {
    code: `# a door that has an opinion: 10 and up is mud, 4 to 9 is dust
dirt = steps - mats * 3
if dirt >= 10:
    print("Shoes off.")
elif dirt >= 4:
    print("Wipe them.")
else:
    print("Come in.")
if night:
    print("And be quiet.")`,
    says: 'I wrote this for a door once. It never liked my shoes.',
  },
  lit: 'He says you may come back. He never says that.',
}
