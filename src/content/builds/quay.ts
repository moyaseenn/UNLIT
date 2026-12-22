import type { Broken, BuildPlan, Run } from '../build'
import { each, kinds, nights } from '../judge.ts'

/** Tonight, as the scales in the cage hold it: a pillow on the left for every hour of sleep, a ship's biscuit on the right for each one eaten, and the sky. A pillow weighs as much as two biscuits, so the needle stands at the mood by itself (src/world/sites/build-65-1.ts). */
type Evening = { biscuits: number; hours: number; rain: boolean }

const mood = (v: Evening): number => v.hours * 2 - v.biscuits
const four = (m: number): string => (m >= 12 ? '12 and up' : m >= 6 ? '6 to 11' : m >= 0 ? '0 to 5' : 'below 0')
/** After the change: 8 hours of sleep and he spares you the two worst. */
const spared = (v: Evening): string => (v.hours >= 8 && mood(v) < 6 ? '6 to 11' : four(mood(v)))
const evening = (v: Evening): string => `${v.hours} hour${v.hours === 1 ? '' : 's'} and ${v.biscuits} biscuit${v.biscuits === 1 ? '' : 's'}`
/** Two evenings of the same sort, and he said two things. */
const same = (a: Evening, b: Evening): string => (mood(a) === mood(b) ? `${evening(a)} make ${mood(a)}, and so do ${evening(b)}. Then he says the same.` : `${evening(b)} make ${mood(b)}. That is the same sort of evening as ${mood(a)}.`)
const number = (line: string | undefined, n: number): boolean => (line ?? '').trim() !== '' && Number(line) === n

/** Every edge between two moods, from both sides, and a few ordinary evenings. */
const edges: Evening[] = (
  [
    [3, 8], [0, 6], [1, 6], [0, 3], [1, 3], [0, 0], [1, 0], [2, 7], [5, 8], [6, 3], [9, 4], [12, 5], [4, 5],
  ] as const
).map(([biscuits, hours]) => ({ biscuits, hours, rain: false }))

/** Several questions one after another make him say several things. He only ever says one. From the third piece on his advice comes after it. */
const rambles = (run: Run, list: Evening[], at: number): Promise<Broken | null> =>
  each(run, list, ({ lines }, v) => { const n = lines.length - 2 - (at > 1 ? 1 : 0); return n > 1 && `${evening(v)}, and he had ${n} things to say about you.` })

const hello = `print("SQUAWK!")
print(biscuits)`
const verdict = `mood = hours * 2 - biscuits
if mood >= 12:
    print("You look rested. Suspicious.")
elif mood >= 6:
    print("You will do.")
elif mood >= 0:
    print("I have seen better evenings.")
else:
    print("Look the other way, please.")`
const advice = `if rain and hours < 6:
    print("Bed. Take the umbrella.")
elif rain:
    print("Take the umbrella.")
else:
    print("Go and look at the boats.")`

/** Four spaces further in: whoever presses Enter under a line that stands inside stays inside. */
const further = (code: string): string => code.replace(/^(?=.)/gm, '    ')

const hello2 = `greeting = "Ahoy, all of you"
print(greeting)
print(biscuits)`
const verdict2 = `mood = hours + hours - biscuits
if mood < 0:
    print("No.")
elif mood < 6:
    print("Hm.")
elif mood < 12:
    print("Fine.")
else:
    print("Oh, it is you!")`
const advice2 = `if not rain:
    print("Walk.")
elif hours >= 6:
    print("Boots.")
else:
    print("Sleep first.")`

export const build: BuildPlan = {
  id: 'build-65-1',
  title: 'The Parrot Who Judges You',
  kind: 'a parrot on a pair of scales, in a birdcage as tall as a house with its door open',
  owner: { name: 'Lale', look: { build: 'child', head: 'cap', extra: 'bag' }, habit: 'whispers so he will not hear, and he hears everything' },
  lines: 17,
  uses: { '65.if.chain': 1, '65.prog.whole': 1, '65.prog.expect': 0.6, '65.name.good': 0.3, '65.name.stays': 0.3, '65.bool.range': 0.6, '65.bool.join': 0.6 },
  given: {
    biscuits: { is: 'eaten this evening', tonight: 3, turns: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20] },
    hours: { is: 'slept last night', tonight: 8, turns: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
    rain: { is: 'is it raining', tonight: false, turns: [false, true] },
  },
  arrive: 'That is the Admiral. He used to have opinions about everybody.',
  slices: [
    {
      ask: 'He used to shout hello at the whole ferry. Can you make him?',
      guess: {
        night: { biscuits: 3 },
        asks: 'First he says hello, then how many biscuits you had. What is the second thing he says tonight?',
        want: ['3', 'three'],
        walk: 'Three biscuits lie in the pan on the right. So under his hello he says 3.',
        came: r => r.lines[1],
      },
      from: { step: '65-names/floor1', idea: 'Words stand in quotes and never change. A name without them says what hangs there tonight.', has: /print\(\s*["'][\s\S]*print\(\s*[a-z]\w*\s*\)/, code: 'print(passenger)\nprint("SAILS ON")\nprint(boat)' },
      wishes: [
        {
          name: 'Hello',
          says: 'Hello first, your very own. Then he says how many biscuits you had.',
          job: 'First he says hello, in your words. Then he says the number that hangs in `biscuits`, and nothing else.',
          test: run =>
            each(run, nights<Evening>({ biscuits: [3, 0, 12, 7], hours: [8], rain: [false] }), ({ lines }, v) => {
              if (!lines.length) return 'He opened his beak and nothing came out.'
              if (!Number.isNaN(Number(lines[0]))) return 'He counted before he said hello.'
              if (lines.length < 2) return 'He said hello and forgot your biscuits.'
              return !number(lines[1], v.biscuits) && `You ate ${v.biscuits}, and the second thing he said was "${lines[1]!.slice(0, 24)}".`
            }),
        },
      ],
      help: [
        'Tonight it is 3 biscuits, tomorrow maybe 12. Which of his two lines sounds different then, and which one never changes?',
        'Two prints, one under the other. The first has your words in quotes. The second has the name `biscuits`, without quotes.',
        'Only the hello first: `print("SQUAWK!")`. Run that and listen. Then give him his second line.',
      ],
      answers: [hello, hello2],
      wrong: [
        { code: 'print("SQUAWK!")\nprint(3)', wish: 1, slip: "writes tonight's number, so he says 3 every night" },
        { code: 'print("SQUAWK!")\nprint("biscuits")', wish: 1, slip: 'puts the name in quotes, so he says the word and not the number' },
        { code: 'print(biscuits)\nprint("SQUAWK!")', wish: 1, slip: 'counts before he says hello' },
      ],
      done: 'He did it. He did it! Shh. He did it.',
    },
    {
      ask: 'Then he looks at you for a while. And then he says it.',
      guess: {
        night: { biscuits: 3, hours: 8 },
        asks: 'Two times your sleep, minus your biscuits, that is his mood. Which number is it tonight?',
        want: ['13', 'thirteen'],
        walk: 'You slept 8, and two times 8 is 16. Take away 3 biscuits. His mood is 13.',
        came: r => r.names.mood?.[0],
      },
      from: { step: '65-conditions/floor2', idea: 'Three answers hang there, and every night only one of them gets its turn.', has: /\belif\b/, code: 'if mast > 8:\n    print("UP")\nelif mast > 4:\n    print("HALF")\nelse:\n    print("DOWN")' },
      wishes: [
        {
          name: 'His mood',
          says: 'Sleep makes him kind, biscuits make him mean. He has four things he says.',
          job: 'His `mood` is two times the `hours`, minus the `biscuits`. The third thing he says is what he thinks of you: one thing from 12 up, another from 6 to 11, another from 0 to 5, another below 0.',
          test: async (run, _code, at) =>
            (await rambles(run, edges, at)) ??
            kinds(run, edges, {
              kind: v => four(mood(v)),
              part: r => r.lines[2],
              apart: same,
              alike: (a, b) => `He says the same at ${mood(a)} and at ${mood(b)}. Those are two different moods.`,
              empty: 'He counted your biscuits and then he said nothing about you.',
            }),
        },
      ],
      help: [
        'You slept 3 hours and ate 9 biscuits. What is two times 3, minus 9? That is his mood. And which of his four things do you hear?',
        'Hang the number up as `mood`. Two times the hours is `hours * 2`. Then ask from the top down: 12 or more? If not, 6 or more? If not, 0 or more?',
        'Only two moods first, `if mood >= 12:` and `else:`. Run it, turn the lanterns, watch him change his mind. Then put the others in between.',
      ],
      answers: [`${hello}\n${verdict}`, `${hello2}\n${verdict2}`],
      wrong: [
        { code: `${hello}\n${verdict.replace('>= 12', '> 12')}`, wish: 2, slip: 'leaves 12 itself out, so the edge falls to the wrong side' },
        { code: `${hello}\n${verdict.replace(/elif/g, 'if')}`, wish: 2, slip: 'asks every question again, so he says three things at once' },
        { code: `${hello}\n${verdict.replace('hours * 2 - biscuits', 'hours - biscuits * 2')}`, wish: 2, slip: 'counts the biscuits twice and the sleep once' },
        { code: `${hello}\n${verdict.replace('mood >= 6', 'mood >= 0').replace(/elif mood >= 0:\n(.*)better/, 'elif mood >= 6:\n$1better')}`, wish: 2, turn: 8, slip: 'asks about 0 before it asks about 6, so 6 never gets its turn' },
      ],
      done: 'He looked right at me. He knows about the tin.',
      show: [{ biscuits: 0, hours: 9, rain: false }, { biscuits: 12, hours: 4, rain: false }],
    },
    {
      ask: 'He always has advice too. But he looks at the sky first.',
      guess: {
        night: { biscuits: 3, hours: 8, rain: false },
        asks: 'Hello, the number, what he thinks, and now his advice. How many lines is that, on any evening?',
        want: ['4', 'four'],
        walk: 'His hello is 1, the number is 2, what he thinks is 3, his advice is 4.',
        came: r => r.lines.length,
      },
      from: { step: '65-booleans/floor2', idea: 'Two questions with `and` between them. Only two times yes is a yes.', has: /\band\b/, code: 'print(hour >= 9 and hour < 12)\nprint(hour < 9 or hour >= 12)' },
      wishes: [
        {
          name: 'Advice',
          says: 'In the rain he worries about tired people. When it is dry, everybody hears the same.',
          job: 'The fourth thing he says is advice. When it rains: one thing for whoever slept less than 6 `hours`, another for the rest. When it is dry: the same for everybody.',
          test: run =>
            kinds(run, nights<Evening>({ rain: [true, false], hours: [5, 6, 9, 0], biscuits: [3, 14] }), {
              kind: v => (v.rain ? (v.hours < 6 ? 'wet and tired' : 'wet') : 'dry'),
              part: r => r.lines[3],
              apart: (a, b) => (b.rain ? `It rains on both evenings, and ${b.hours} hours is on the same side of 6 as ${a.hours}.` : 'On a dry evening everybody hears the same.'),
              alike: (a, b) => (a.rain === b.rain ? `He says the same after ${a.hours} hours and after ${b.hours}.` : 'He says the same whether it rains or not.'),
              empty: 'He looked at the sky and left it at that.',
            }),
        },
        {
          name: 'Beak shut',
          says: 'And then he shuts his beak. Four lines. He is not a choir.',
          job: 'Four lines on every evening there can be. Not three, and not five.',
          test: run => each(run, nights<Evening>({ rain: [true, false], hours: [2, 7, 10], biscuits: [0, 6, 20] }), ({ lines }) => lines.length !== 4 && `That was ${lines.length}. He gets four.`),
        },
      ],
      help: [
        'It rains, and you slept 9 hours. What do you hear? And what do you hear after 4 hours? What did he want to know first?',
        'Advice has nothing to do with his mood, so a new `if` begins at the left edge, under everything else. Raining and tired? Raining at all? Dry?',
        'Leave the tired people out at first: one line for `if rain:` and one for `else:`. When that runs, put the tired ones in front.',
      ],
      bit: 'if tide == "high":\n    print("Wait.")\nelse:\n    print("Go.")\nif wind > 5:\n    print("Hold your hat.")',
      answers: [`${hello}\n${verdict}\n${advice}`, `${hello2}\n${verdict2}\n${advice2}`],
      wrong: [
        { code: `${hello}\n${verdict}\n${further(advice)}`, wish: 3, turn: 12, slip: 'asks about the rain inside the `else`, so only a biscuit thief ever gets advice' },
        { code: `${hello}\n${verdict}\nif rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\n    print("Go and look at the boats.")`, wish: 3, turn: 16, slip: 'says the dry line right after the umbrella, so on a dry evening nothing comes' },
        { code: `${hello}\n${verdict}\nif rain:\n    print("Take the umbrella.")\nif hours < 6:\n    print("Bed.")\nelse:\n    print("Go and look at the boats.")`, wish: 3, slip: 'asks both questions side by side, so the second one never hears about the rain' },
        { code: `${hello}\n${verdict}\nif rain:\n    print("Take the umbrella.")\nelif rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelse:\n    print("Go and look at the boats.")`, wish: 3, turn: 14, slip: 'asks about the rain first, so nobody gets as far as tired' },
        { code: `${hello}\n${verdict}\n${advice.replace('hours < 6', 'hours <= 6')}`, wish: 3, slip: 'calls 6 hours less than 6' },
        { code: `${hello}\n${verdict}\n${advice}\nprint("SQUAWK")`, wish: 4, slip: 'lets him have the last word, and that makes five lines' },
      ],
      done: 'He told the harbour master to go to bed. He went.',
      show: [{ biscuits: 2, hours: 4, rain: true }],
    },
  ],
  change: {
    ask: 'My grandmother walked by. He said the worst one. To my grandmother.',
    guess: {
      night: { biscuits: 20, hours: 8, rain: false },
      asks: 'She slept 8 hours and ate 20 biscuits. She was hungry. Which number was his mood?',
      want: ['-4', '- 4', 'minus 4', 'minus four'],
      walk: 'Two times 8 is 16. Take away 20 and you are 4 below 0. That is -4.',
      came: r => r.names.mood?.[0],
    },
    from: { step: '65-booleans/floor1', idea: 'Two questions with `or` between them. One yes is enough.', has: /\bor\b/, code: 'print(flag == "red" or flag == "blue")' },
    wishes: [
      {
        name: '8 hours',
        says: 'She sleeps eight hours, always. Nobody who does that should hear the two bad ones.',
        job: 'Whoever slept 8 `hours` or more never hears what he says at 0 to 5 or below 0. They get what he says at 6 to 11 instead. Everything else stays.',
        test: async (run, _code, at) =>
          (await rambles(run, edges, at)) ??
          kinds(run, [...edges, ...nights<Evening>({ hours: [8, 9, 7], biscuits: [11, 20, 14, 10], rain: [false] })], {
            kind: spared,
            part: r => r.lines[2],
            apart: (a, b) => { const rested = [a, b].find(v => v.hours >= 8 && mood(v) < 6); return rested ? `${evening(rested)}. That is enough sleep, so he holds back and says what he says at 6 to 11.` : same(a, b) },
            alike: (a, b) => `He says the same at ${mood(a)} and at ${mood(b)}. Those are still two moods.`,
            empty: 'Now he says nothing at all about anybody.',
          }),
      },
    ],
    drops: [2],
    help: [
      'She slept 8 hours and ate 20 biscuits. That makes -4. Which question would she have to say yes to, so she never gets that far down?',
      'You need one more way into the second mood: 6 or more, or enough sleep. The order of the questions still matters.',
      'Only one line has to change. Find the one that asks about 6.',
    ],
    answers: [
      `${hello}\n${verdict.replace('mood >= 6:', 'mood >= 6 or hours >= 8:')}\n${advice}`,
      `${hello2}\nmood = hours * 2 - biscuits\nif hours >= 8 and mood < 6:\n    mood = 6\n${verdict2.split('\n').slice(1).join('\n')}\n${advice2}`,
    ],
    wrong: [
      { code: `${hello}\n${verdict.replace('if mood >= 12:', 'if hours >= 8:\n    print("You will do.")\nelif mood >= 12:')}\n${advice}`, wish: 5, turn: 6, slip: 'asks about the eight hours first, so the happiest evenings lose their own line' },
      { code: `${hello}\n${verdict.replace('mood >= 6:', 'mood >= 6 or hours > 8:')}\n${advice}`, wish: 5, slip: 'leaves out 8 itself, and she sleeps exactly 8' },
      { code: `${hello}\n${verdict.replace('mood >= 12:', 'mood >= 12 or hours >= 8:')}\n${advice}`, wish: 5, slip: 'makes him sweet to her, and that is not what she asked for' },
      { code: `${hello}\n${verdict.replace('mood >= 6:', 'mood >= 6 and hours >= 8:')}\n${advice}`, wish: 5, slip: 'asks for both at once, so people who slept less lose their mood' },
    ],
    done: 'She stopped. She came back. She gave him a biscuit.',
    show: [{ biscuits: 20, hours: 8, rain: false }],
  },
  toy: 'The Admiral sits on his scales and says your words to whoever walks by. Eat a biscuit from the tin and it lands in his pan. Your sister tries to hear the one thing she has not heard yet.',
  sister: {
    code: `dirt = steps - mats * 3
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
