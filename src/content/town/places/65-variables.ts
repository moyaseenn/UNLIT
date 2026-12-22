import type { Test } from '../../build'
import { each } from '../../judge.ts'
import type { Place } from '../../town'

/** The crate stands 2 below the hook. Whoever goes straight up arrives at the right height with nothing on it. Any other height is said by the ride. */
const fetched: Test = run =>
  each(run, [3, 1, 5, -1].map(hook => ({ hook })), ({ names }, v) => names.hook?.at(-1) === v.hook + 5 && !names.hook.includes(v.hook - 2) && [`The hook was never at ${v.hook - 2}. The crate still stands there.`, 'First one line takes the hook down 2. The next line takes it up 7 from there.'])

/** Down to the sea floor, and lunch dry the whole time. */
const dived: Test = run =>
  each(run, [4, 9, 1, 12].map(hook => ({ hook })), ({ names }) => {
    if (!names.hook?.includes(-3)) return ['The hook was never at -3. The crate is still down there.', 'The sea floor is -3. One line hangs that number up under `hook`.']
    if (!names.lunch) return ['I looked for `lunch`, and nobody hung it up.', 'Before the dive, one line hangs the number of `hook` up under `lunch`. After the dive, that is your way back.']
    return names.lunch?.some(at => Number(at) < 0) && ['Lunch has been under water. It is soup now.', '`lunch` gets its number while `hook` is still up there. After that no line changes `lunch` again.']
  })

/** Two numbers change places. Whoever writes over the first one has the second one twice. */
const swapped: Test = run =>
  each(run, [[9, 1], [12, 0], [3, 8], [-2, 5]].map(([you, her]) => ({ you: you!, her: her! })), ({ names }, v) => {
    const you = names.you?.at(-1) ?? v.you, her = names.her?.at(-1) ?? v.her
    return you === her && [v.you, v.her].includes(Number(you)) && [`Now you both hang at ${you}. The ${you === v.you ? v.her : v.you} is gone.`, 'A name has room for one number. Before you write over it, put the old one somewhere else.']
  })

export const place: Place = {
  id: '65-variables',
  shape: 'ride',
  name: 'The Crane',
  kind: 'harbor crane',
  features: ['a long arm with two hooks on ropes, each big enough to stand on', 'crates piled up from the sea floor, so the lowest ones are under water', 'a lunch box on the small hook, and numbers chalked and rubbed out all over the wall'],
  alive: 'the two hooks go up and down past each other',
  gift: 'lift',
  owner: { name: 'Marisol', look: { build: 'broad', head: 'short', extra: 'toolbelt' }, habit: 'counts under her breath and loses her place' },
  idea: 'Change a number without losing the old one',
  part: { code: 'mood = hours * 2 - biscuits', says: 'Two numbers go in, one comes out. It may well be under water.' },
  arrive: 'Four, five, six. Oh, hello. One, two.',
  lit: "I lost count up there. First time I didn't mind.",
  floors: [
    {
      uses: { '65.num.sum': 1, '65.name.store': 0.4, '65.name.show': 0.2 },
      task: {
        mode: 'stdout',
        frame: 'pile = crates «   »\nhook = pile «   »',
        checks: [{ setup: 'crates = 5' }, { setup: 'crates = 1' }, { setup: 'crates = 4' }, { setup: 'crates = 0' }, { setup: 'crates = 3' }],
        answers: ['pile = crates * 2\nhook = pile - 3', 'pile = crates + crates\nhook = pile - 3'],
        wrong: [
          { code: 'pile = crates + 2\nhook = pile - 3', slip: 'adds 2 once, however many crates there are' },
          { code: 'pile = crates x 2\nhook = pile - 3', slip: 'writes times with an x, like in school, and I only know the star' },
          { code: 'pile = crates * 2\nhook = pile + 3', slip: 'starts above the water, so you hang in the air over the pile' },
          { code: 'pile = crates * 3\nhook = pile - 2', slip: 'has the 2 and the 3 the wrong way round' },
        ],
        fills: [
          [['', '- 2'], 'starts 2 below the water, and the sea floor is 3 below it'],
          [['', '* 3'], 'makes the pile 3 times as high, and it only starts lower'],
          [['', '- 0'], 'starts the pile at the water, and it stands on the sea floor'],
          [['* 3', ''], 'makes every crate 3 high, and they are only 2'],
          [['- 2', ''], 'takes 2 away, and every crate makes the pile higher'],
          [['** 2', ''], 'multiplies the crates by themselves. One star is enough'],
          [['* 2 - 3', ''], 'goes down to the sea floor twice'],
          [['2', ''], 'puts two things side by side and never says what to do'],
          [['', '3'], 'puts `pile` and 3 side by side and never says what to do'],
        ],
      },
      ask: 'I counted that pile twice. Two different answers. You do it.',
      job: '`crates` stand in one pile, each 2 high. The pile starts on the sea floor, 3 below the water. Hang `hook` on top. The water is 0.',
      given: { crates: 'crates in the pile' },
      ride: { hooks: ['hook'], ends: [{ hook: 7 }, { hook: -1 }, { hook: 5 }, { hook: -3 }, { hook: 3 }], cut: [5, 1, 4, 0, 3].map(crates => ({ crates, pile: crates * 2, hook: crates * 2 - 3 })) },
      opener: {
        kind: 'carry',
        code: 'hook = 3 * 2\nhook = 1 - 3',
        stops: [
          { line: 1, pick: 'value' },
          { line: 2, pick: 'value' },
        ],
      },
      tell: ['The star `*` means times. The hook hangs as high as its number.', 'The water is 0. Below 0 is wet.'],
      scrap: {
        code: 'stairs = 6\ntop = stairs * 3\nprint(top - 1)',
        notes: ['Count from the bottom, not from the water. My hat is still down there.', 'Every crate lifts you by the same bit. That is what the star is for.', 'pile = crates * ___\nhook = pile - ___'],
      },
      deep: 'The number in `hook` is a height. Every crate lifts it by 2, so I take `crates` times 2, and the star means times. But the pile starts on the sea floor, and that is 3 below the water, so 3 comes off. With one crate the answer is -1. That is a height too. It is only wet.',
      done: 'The top one. And your shoes are dry. Mostly.',
    },
    {
      uses: { '65.name.update': 1, '65.num.sum': 0.4 },
      task: {
        mode: 'stdout',
        checks: [{ setup: 'hook = 3' }, { setup: 'hook = 1' }, { setup: 'hook = 5' }, { setup: 'hook = -1' }],
        test: fetched,
        answers: ['hook = hook - 2\nhook = hook + 7', 'crate = hook - 2\nhook = crate\nhook = crate + 7'],
        wrong: [
          { code: 'hook - 2\nhook + 7', slip: 'works it out and never hangs it up, so nothing moves' },
          { code: 'hook = hook + 5', slip: 'does the sum in your head, and the crate stays where it was' },
          { code: 'hook = hook + 7\nhook = hook - 2', slip: 'goes up first, with nothing on the hook' },
          { code: 'hook = hook - 2\nhook = 7', slip: 'forgets where it was, so it stops at 7 every night' },
          { code: 'hook = hook + 7', slip: 'goes up at once, and the crate stands 2 below you' },
          { code: 'hook = hook - 2', slip: 'goes down for the crate and never comes up again' },
          { code: 'hook = -2\nhook = 7', slip: 'goes to 2 below the water, and the crate stands 2 below the hook' },
          { code: 'hook = hook - 2\nhook + 7', slip: 'works out the way up and never hangs it up' },
          { code: 'hook = hook - 2 + 7', slip: 'does both in one go, so the hook never stops at the crate' },
        ],
      },
      ask: "I've lost count again. No idea where it hangs.",
      job: 'The crate stands 2 below `hook`. Go down and get it. Then take it up 7.',
      given: { hook: 'where it hangs right now' },
      ride: { hooks: ['hook'], ends: [{ hook: 8 }, { hook: 6 }, { hook: 10 }, { hook: 4 }] },
      opener: {
        kind: 'argue',
        code: 'hook = hook * 2\nprint(hook)',
        claim: "Twice as high is higher. I've never seen it go down.",
        night: 'hook = « »',
        holds: 'not isinstance(hook, (int, float)) or float(got) > hook',
        proofs: ['-1', '0', '-2'],
        why: 'Not always up, then. Nobody hangs my lunch on that one.',
      },
      tell: ['Right side first, with the old number. Then the hook moves.', 'Where it hung before, I have already forgotten.'],
      scrap: {
        code: 'step = 6\nstep = step - 1\nstep = step + 4\nprint(step)',
        notes: ["You don't have to know where it hangs. It knows.", 'The old number goes in on the right. The new one comes out on the left.', 'hook = hook - ___\nhook = ___ + ___'],
      },
      deep: '`hook = hook - 2` looks impossible and is not. The right side goes first. I look up the old number and take 2 away. Then I hang the new number up under the same name. When a line only says `hook - 2`, I work it out and drop it again, because nobody told me where it goes.',
      done: "It came up full. I'd have sent it up empty.",
    },
    {
      uses: { '65.name.stays': 1, '65.name.store': 0.6 },
      trap: '65.name.update',
      task: {
        mode: 'stdout',
        checks: [{ setup: 'hook = 4' }, { setup: 'hook = 9' }, { setup: 'hook = 1' }, { setup: 'hook = 12' }],
        test: dived,
        answers: ['lunch = hook\nhook = -3\nhook = lunch', 'start = hook\nhook = -3\nhook = start\nlunch = start'],
        wrong: [
          { code: 'hook = -3\nlunch = hook\nhook = lunch', slip: 'hangs lunch up after the dive, so everybody stays on the sea floor' },
          { code: 'lunch = hook\nhook = -3\nlunch = hook', slip: 'has the last line the wrong way round, so lunch goes swimming' },
          { code: 'lunch = hook\nhook = hook - 7\nhook = hook + 7', slip: 'counts the way down for tonight, and tomorrow it is another way' },
          { code: 'lunch = hook', slip: 'hangs lunch up and never dives' },
          { code: 'lunch = hook\nhook = -3', slip: 'dives and never comes up again' },
          { code: 'hook = -3', slip: 'dives and forgets both, lunch and the way back' },
          { code: 'lunch = hook\nhook = -3\nhook = hook + 3', slip: 'comes up as far as the water, and that is not where it was' },
          { code: 'lunch = hook\nhook = hook - 3\nhook = hook + 3', slip: 'goes down by 3, and the sea floor is at -3' },
        ],
      },
      ask: 'I go down for one crate and come up somewhere else.',
      job: '`hook` dives to `-3`, the sea floor, and comes back to exactly where it was. `lunch` hangs up here the whole time and stays dry.',
      given: { hook: 'where you are before the dive' },
      ride: { hooks: ['hook', 'lunch'], ends: [{ hook: 4, lunch: 4 }, { hook: 9, lunch: 9 }, { hook: 1, lunch: 1 }, { hook: 12, lunch: 12 }] },
      opener: {
        kind: 'carry',
        code: 'lunch = -2\nhook = lunch\nlunch = lunch + 9\nprint(hook)',
        stops: [
          { line: 3, pick: 'value' },
          { line: 4, pick: 'value' },
        ],
      },
      tell: ['Two hooks now. You stand on `hook`.', 'I copied a number. I did not tie the ropes.'],
      scrap: {
        code: 'page = 40\nmark = page\npage = 99\nprint(page)\nprint(mark)',
        notes: ['I lose my place in every book. So I put something in it before I turn the page.', 'The second name keeps the number of that moment, whatever the first one does later.', 'lunch = ___\nhook = ___\nhook = ___'],
      },
      deep: '`lunch = hook` looks up the number in `hook`, this very moment, and hangs it up a second time. After that the two have nothing to do with each other. When `hook` moves, `lunch` stays. That sounds like a pity and is the best thing about it: while one goes away, the other still knows where you were.',
      done: "There's my lunch. Where I left it. Dry.",
    },
  ],
  beacon: {
    uses: { '65.name.stays': 1, '65.name.store': 0.6, '65.name.good': 0.3 },
    task: {
      mode: 'stdout',
      checks: [{ setup: 'you = 9\nher = 1' }, { setup: 'you = 12\nher = 0' }, { setup: 'you = 3\nher = 8' }, { setup: 'you = -2\nher = 5' }],
      test: swapped,
      answers: ['keep = you\nyou = her\nher = keep', 'you = you + her\nher = you - her\nyou = you - her'],
      wrong: [
        { code: 'you = her\nher = you', slip: 'writes over the first number, so both end up side by side' },
        { code: 'keep = you\nyou = her\nher = you', slip: 'keeps the old number and then forgets to use it' },
        { code: 'keep = you\nher = keep\nyou = her', slip: 'moves Marisol first, and her own number is gone' },
        { code: 'you = her', slip: 'moves you, and Marisol stays where she was' },
        { code: 'keep = you\nyou = her', slip: 'keeps your old number, and Marisol never gets it' },
      ],
    },
    ask: 'Thirty years down here. Swap with me. Just this once.',
    job: 'You hang at `you`. Marisol stands at `her`. Swap the two heights, whatever they are tonight.',
    given: { you: 'your hook', her: "Marisol's hook" },
    ride: { hooks: ['you', 'her'], ends: [{ you: 1, her: 9 }, { you: 0, her: 12 }, { you: 8, her: 3 }, { you: 5, her: -2 }] },
    done: "Oh. That's my kitchen. I left the light on.",
  },
  returns: [
    {
      uses: { '65.num.sum': 1, '65.name.update': 0.5, '65.name.store': 0.3, '65.name.show': 0.3, '65.print.lines': 0.3 },
      who: 'A hotel cleaner',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'people = 3\ndogs = 1', want: '10\n13' },
          { setup: 'people = 0\ndogs = 2', want: '8\n11' },
          { setup: 'people = 5\ndogs = 0', want: '10\n13' },
          { setup: 'people = 12\ndogs = 3', want: '36\n39' },
        ],
        answers: ['feet = people * 2\nfeet = feet + dogs * 4\nprint(feet)\nfeet = feet + 3\nprint(feet)', 'feet = people * 2 + dogs * 4\nprint(feet)\nprint(feet + 3)'],
        wrong: [
          { code: 'feet = people * 2 + dogs * 4\nprint(feet)\nfeet + 3\nprint(feet)', slip: 'adds the cat and tells nobody, so both numbers are the same' },
          { code: 'feet = people + dogs * 2 + 4\nprint(feet)\nprint(feet + 3)', slip: 'gives the feet to the wrong ones' },
          { code: 'print("people * 2 + dogs * 4")\nprint(3)', slip: 'puts quotes round the sum, so the sign shows the sum itself' },
        ],
      },
      ask: 'I mopped. Then they walked in. I want to know how many.',
      job: 'Show how many feet walked in: 2 for each of the `people`, 4 for each of the `dogs`. Under it the same with the cat, who has 3.',
      given: { people: 'people who walked in', dogs: 'dogs who walked in' },
      done: 'So the wet ones are the cat. I thought so.',
    },
    {
      uses: { '65.name.update': 1, '65.num.sum': 0.6, '65.name.show': 0.3, '65.print.lines': 0.3 },
      who: 'A snail trainer',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'climb = 5\nslip = 2', want: '5\n3\n8' },
          { setup: 'climb = 2\nslip = 4', want: '2\n-2\n0' },
          { setup: 'climb = 3\nslip = 0', want: '3\n3\n6' },
          { setup: 'climb = 1\nslip = 1', want: '1\n0\n1' },
        ],
        answers: ['snail = climb\nprint(snail)\nsnail = snail - slip\nprint(snail)\nsnail = snail + climb\nprint(snail)', 'print(climb)\nprint(climb - slip)\nprint(climb - slip + climb)'],
        wrong: [
          { code: 'snail = climb\nprint(snail)\nprint(snail - slip)\nprint(snail + climb)', slip: 'shows the slip and never hangs it up, so she climbs from too high' },
          { code: 'snail = climb\nprint(snail)\nsnail = slip\nprint(snail)\nsnail = climb\nprint(snail)', slip: 'puts her somewhere new each time and forgets where she was' },
        ],
      },
      ask: 'Fastest snail on the quay. She naps a lot, though.',
      job: 'The snail starts at 0. She goes up `climb`, naps and slides down `slip`, then goes up `climb` again. Show how high she is after each of the three.',
      given: { climb: 'how far she climbs', slip: 'how far she slides, asleep' },
      done: "She's never been that high. She's asleep again.",
    },
    {
      uses: { '65.name.stays': 1, '65.name.update': 0.7, '65.num.sum': 0.5, '65.print.lines': 0.3, '65.name.show': 0.3 },
      who: 'A little brother',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'age = 8\ngap = 4', want: '8\n12\n9\n13' },
          { setup: 'age = 5\ngap = 1', want: '5\n6\n6\n7' },
          { setup: 'age = 0\ngap = 9', want: '0\n9\n1\n10' },
          { setup: 'age = 14\ngap = 3', want: '14\n17\n15\n18' },
        ],
        answers: ['print(age)\nprint(age + gap)\nage = age + 1\nprint(age)\nprint(age + gap)', 'sister = age + gap\nprint(age)\nprint(sister)\nage = age + 1\nsister = sister + 1\nprint(age)\nprint(sister)'],
        wrong: [
          { code: 'sister = age + gap\nprint(age)\nprint(sister)\nage = age + 1\nprint(age)\nprint(sister)', slip: 'gives him a birthday and her none, so he catches up' },
          { code: 'print(age)\nprint(age + gap)\nprint(age + 1)\nprint(age + 1)', slip: 'makes them the same age after one year' },
        ],
      },
      ask: 'One more birthday and then I catch up with my sister.',
      job: 'He is `age`, his sister is `gap` years older. Show his age, and hers under it. Then a year goes by for both. Show the two again.',
      given: { age: 'how old he is', gap: 'years she is ahead' },
      done: "Still ahead. Fine. I'll ask again next year.",
    },
  ],
}
