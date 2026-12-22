import type { Broken, BuildPlan, Night, Ran, Run } from '../build'

/** One evening at the safe: the right number, the word behind the door, and the numbers she says, one after the other. */
type Talk = { secret: number; word: string; typed: number[] }

const LIGHTS = 10, TRIES = 7
/** how many lights still shine when somebody is this many steps away. A started ten puts one out like a full one */
const lit = (away: number): number => LIGHTS - Math.ceil(away / 10)

/** What a safe says that can do everything up to piece `at`, line by line. */
function answers({ secret, word, typed }: Talk, at: number): string[] {
  const out: string[] = []
  let left = TRIES, last = 0, said = 0
  for (const n of typed) {
    if (at >= 3 && n === 0) break
    said++
    if (n === secret) return [...out, at >= 4 ? `OPEN ${said}` : 'OPEN', ...(at >= 4 ? [[...word].join(' ')] : [])]
    if (at >= 3 && n === last) { out.push('SULK'); left -= 2 }
    else {
      const lie = at >= 5 && said % 3 === 0, way = n < secret !== lie ? 'HIGHER' : 'LOWER'
      out.push(at >= 2 ? `${way} ${'*'.repeat(lit(Math.abs(n - secret)))}`.trim() : way)
      left--
    }
    last = n
    if (!at) return out
    if (left <= 0) break
  }
  return [...out, 'SHUT', ...(at >= 4 ? ['3', '2', '1', `${Math.floor(secret / 10)} tens and ${secret % 10}`] : [])]
}

const evening = (v: Talk): Night => ({ values: { secret: v.secret, word: v.word }, typed: v.typed.map(String) })
const first = (line: string | undefined): string => (line ?? '').trim().split(/\s+/)[0] ?? ''
const lights = (line: string | undefined): number => (line ?? '').split('*').length - 1
const quote = (line: string | undefined): string => (line === undefined ? 'nothing' : `"${line.trim().slice(0, 16)}"`)

/** The first evening where `look` finds something wrong. */
async function hear(run: Run, list: [number, number[], string?][], look: (ran: Ran, v: Talk) => string | null | undefined | false): Promise<Broken | null> {
  for (const [secret, typed, word = 'LEMON'] of list) {
    const v = { secret, word, typed }, says = look(await run(evening(v)), v)
    if (says) return { night: evening(v), says }
  }
  return null
}

/** The first word of every answer, up to the end of the talk. What comes behind it or after it belongs to later wishes. */
const words = (at: number) => ({ lines }: Ran, v: Talk): string | false => {
  const want = answers(v, at).map(first), end = want.findIndex(w => w === 'OPEN' || w === 'SHUT')
  const k = want.slice(0, end < 0 ? want.length : end + 1).findIndex((w, i) => first(lines[i]) !== w)
  if (k < 0) return false
  if (want[k] === 'SHUT') return `The number is ${v.secret}. She said ${v.typed.slice(0, k).slice(-3).join(', ')} at the end, so it stays SHUT. ${lines[k] === undefined ? 'Nothing came.' : `It said ${quote(lines[k])}.`}`
  return `The number is ${v.secret}. She said ${v.typed[k]}${k ? `, after ${v.typed[k - 1]}` : ''}, so ${want[k]} should come. It said ${quote(lines[k])}.`
}

const hear1 = `guess = int(input())
if guess == secret:
    print("OPEN")
elif guess < secret:
    print("HIGHER")
else:
    print("LOWER")`
const hear2 = `text = input()
number = int(text)
if number < secret:
    print("HIGHER")
elif number > secret:
    print("LOWER")
else:
    print("OPEN")`

const seven1 = `left = 7
while left > 0:
    guess = int(input())
    left = left - 1
    if guess == secret:
        print("OPEN")
        break
    elif guess < secret:
        print("HIGHER")
    else:
        print("LOWER")

if guess != secret:
    print("SHUT")`
const seven2 = `def play(tries):
    for n in range(tries):
        number = int(input())
        if number == secret:
            return "OPEN"
        if number < secret:
            print("HIGHER")
        else:
            print("LOWER")
    return "SHUT"

print(play(7))`

const far = `def far(guess):
    if guess > secret:
        return guess - secret
    return secret - guess
`
const row = `def lights(away):
    dark = (away + 9) // 10
    row = ""
    for n in range(10 - dark):
        row = row + "*"
    return row
`
const answer = `def answer(guess):
    if guess < secret:
        print("HIGHER", lights(far(guess)))
    else:
        print("LOWER", lights(far(guess)))
`
const shine = `def shine(away):
    count = 10 - away // 10
    if away % 10 > 0:
        count = count - 1
    for n in range(count):
        print("*", end="")
    print()

def tell(number):
    if number < secret:
        print("HIGHER", end=" ")
        shine(secret - number)
    else:
        print("LOWER", end=" ")
        shine(number - secret)
`
const three1 = `${far}
${row}
${answer}
left = 7
while left > 0:
    guess = int(input())
    left = left - 1
    if guess == secret:
        print("OPEN")
        break
    answer(guess)

if guess != secret:
    print("SHUT")`
const three2 = `${shine}
def play(tries):
    for n in range(tries):
        number = int(input())
        if number == secret:
            return "OPEN"
        tell(number)
    return "SHUT"

print(play(7))`

const loop4 = `left = 7
last = 0
while left > 0:
    guess = int(input())
    if guess == 0 or guess == secret:
        break
    if guess == last:
        print("SULK")
        left = left - 2
    else:
        answer(guess)
        left = left - 1
    last = guess
`
const four1 = `${far}
${row}
${answer}
${loop4}
if guess == secret:
    print("OPEN")
else:
    print("SHUT")`
const play4 = `def play(tries):
    before = 0
    while tries > 0:
        number = int(input())
        if number == 0:
            return "SHUT"
        if number == secret:
            return "OPEN"
        if number == before:
            print("SULK")
            tries = tries - 2
            continue
        tell(number)
        tries = tries - 1
        before = number
    return "SHUT"
`
const four2 = `${shine}
${play4}
print(play(7))`

const ends = `def spell(word):
    for letter in word:
        print(letter, end=" ")
    print()

def goodbye(number):
    for n in range(3, 0, -1):
        print(n)
    print(number // 10, "tens and", number % 10)
`
const loop5 = `left = 7
last = 0
said = 0
while left > 0:
    guess = int(input())
    if guess == 0:
        break
    said = said + 1
    if guess == secret:
        break
    if guess == last:
        print("SULK")
        left = left - 2
    else:
        answer(guess)
        left = left - 1
    last = guess
`
const five1 = `${far}
${row}
${answer}
${ends}
${loop5}
if guess == secret:
    print("OPEN", said)
    spell(word)
else:
    print("SHUT")
    goodbye(secret)`
const play5 = (say: string): string => `def play(tries):
    before = 0
    count = 0
    while tries > 0:
        number = int(input())
        if number == 0:
            return 0
        count += 1
        if number == secret:
            return count
        if number == before:
            print("SULK")
            tries = tries - 2
            continue
        ${say}
        tries = tries - 1
        before = number
    return 0
`
const slowly = `def slowly(text):
    line = ""
    for letter in text:
        line = line + letter + " "
    return line

def countdown(n):
    while n > 0:
        print(n)
        n = n - 1
`
const end5 = `count = play(7)
if count > 0:
    print("OPEN", count)
    print(slowly(word))
else:
    print("SHUT")
    countdown(3)
    print(str(secret // 10) + " tens and " + str(secret % 10))`
const five2 = `${shine}
${slowly}
${play5('tell(number)')}
${end5}`

const lying = `def answer(guess, said):
    word = "LOWER"
    if guess < secret:
        word = "HIGHER"
    if said % 3 == 0:
        if word == "HIGHER":
            word = "LOWER"
        else:
            word = "HIGHER"
    print(word, lights(far(guess)))
`
const six1 = five1.replace(answer, lying).replace('answer(guess)\n        left', 'answer(guess, said)\n        left')
const tell2 = `def tell(number, lie):
    away = secret - number
    low = away > 0
    if low == False:
        away = number - secret
    if low == lie:
        print("LOWER", end=" ")
    else:
        print("HIGHER", end=" ")
    shine(away)
`
const six2 = `${shine.slice(0, shine.indexOf('\ndef tell'))}
${tell2}
${slowly}
${play5('tell(number, count % 3 == 0)')}
${end5}`

export const build: BuildPlan = {
  id: 'build-65-3',
  title: 'The Safe With a Temper',
  kind: 'a safe as big as a door, with a face, that has to be talked open',
  owner: { name: 'Teodora', look: { build: 'small', head: 'bun', extra: 'glasses' }, habit: 'knocks on everything that has a door before she speaks to it' },
  lines: 55,
  uses: { '65.num.left': 1, '65.num.fill': 1, '65.num.apart': 1, '65.in.number': 1, '65.out.end': 0.6, '65.range.list': 0.6, '65.range.letters': 0.6, '65.range.build': 1, '65.func.early': 0.6, '65.scope.pass': 0.6, '65.while.both': 1, '65.while.count': 1, '65.ctl.middle': 1, '65.ctl.choose': 1, '65.split.main': 1 },
  given: {
    secret: { is: 'the right number', tonight: 47, turns: [7, 12, 30, 47, 58, 63, 82, 99] },
    word: { is: 'behind the door', tonight: 'LEMON', turns: ['OWL', 'LEMON', 'PARADE'] },
  },
  arrive: 'Grandmother locked it and told nobody the number. Only the safe knows.',
  slices: [
    {
      ask: 'Ask it. I say a number and it answers back. It always answered back.',
      guess: {
        night: { secret: 47 },
        typed: ['50'],
        asks: 'The right number is 47. I say 50. What does it have to tell me, HIGHER or LOWER?',
        want: ['lower'],
        walk: '50 is more than 47. So I have to go down, and it says LOWER.',
        came: r => first(r.lines[0]),
      },
      from: { step: '65-input/floor2', idea: 'What somebody types is always writing. `int()` turns it into a number.', has: /int\(\s*\w+(?:\(\))?\s*\)/, code: 'before = int(input())\nnow = int(input())\nprint(now - before)' },
      wishes: [
        {
          name: 'It answers',
          says: 'HIGHER if it is higher, LOWER if it is lower, and OPEN if that was it.',
          job: 'Read one number. When `secret` is higher, show `HIGHER`. When it is lower, show `LOWER`. When both are the same, show `OPEN`.',
          test: (run, _code, at) =>
            hear(run, [[47, [50, 47]], [47, [12, 47]], [30, [30]], [1, [99, 1]], [99, [98, 99]]], ({ lines }, v) => {
              const want = first(answers(v, at)[0])
              if (first(lines[0]) !== want) return `The number is ${v.secret}. She said ${v.typed[0]}, so ${want} should come. It said ${quote(lines[0])}.`
              return !at && lines.length > 1 && `She said one number, ${v.typed[0]}, and it gave ${lines.length} answers.`
            }),
        },
      ],
      help: [
        'The right one is 47 and she says 50. What do you hold next to what? And how many different answers can come out?',
        'First catch what she says. An answer is always writing, so turn it into a number. Then there are three ways: the same, too low, too high.',
        'Start with `guess = int(input())` and `print(guess)`. When her number comes out, ask your questions about it.',
      ],
      answers: [hear1, hear2],
      wrong: [
        { code: hear1.replace('int(input())', 'input()'), wish: 1, slip: 'compares writing with a number, because an answer is always writing' },
        { code: hear1.replace('guess < secret', 'guess > secret'), wish: 1, slip: 'says which way she went wrong, not which way she has to go' },
        { code: hear1.replace('elif', 'if'), wish: 1, slip: 'starts over with the second `if`, so after OPEN comes LOWER as well' },
      ],
      done: 'LOWER, it says. To me. It is back, and as rude.',
      show: [{ secret: 82 }],
    },
    {
      ask: 'One number is nothing. Grandmother gave me seven, and not one more.',
      guess: {
        night: { secret: 47 },
        typed: ['50', '25', '47', '60'],
        asks: 'It is 47 again. I say 50, then 25, then 47. How many answers do I get?',
        want: ['3', 'three'],
        walk: '50 is too high, 25 is too low, 47 opens it. Three answers, and then it stops asking.',
        came: r => r.lines.length,
      },
      from: { step: '65-loopctl/floor2', idea: 'It goes round until something happens, and `break` leads out.', has: /\bwhile\b[\s\S]*\bbreak\b/, code: 'while True:\n    print(price)\n    if price <= most:\n        print("SOLD")\n        break\n    price = price - drop' },
      wishes: [
        {
          name: 'Seven tries',
          says: 'Seven tries. Open is open, then it asks no more. After the seventh it says SHUT.',
          job: 'Read a number and answer it, then the next one. After `OPEN` it stops. After seven numbers without `OPEN` one more line comes, `SHUT`, and then it stops too.',
          test: (run, _code, at) =>
            hear(run, [[47, [50, 25, 37, 44, 47, 90]], [47, [10, 20, 30, 31, 32, 33, 34, 90, 91]], [47, [60, 50, 49, 48, 51, 52, 47, 90]], [8, [8, 90]]], (ran, v) => {
              const wrong = words(at)(ran, v), stop = ran.lines.findIndex(l => first(l) === 'OPEN')
              return wrong || (at < 4 && stop >= 0 && ran.lines.length > stop + 1 && `It was open, and then it said ${quote(ran.lines[stop + 1])} as well.`)
            }),
        },
      ],
      help: [
        'She says seven numbers and none of them is right. What happens again each time? And what happens only once, at the very end?',
        'Your questions go inside something that goes round. There are two ways out of it: the tries are used up, or it is open. What gets smaller each time?',
        'Let it go round two times first, with everything you have pushed in under it. When two numbers get two answers, think about how it stops.',
      ],
      answers: [seven1, seven2],
      wrong: [
        { code: seven1.replace('        break\n', ''), wish: 2, slip: 'opens and goes on asking' },
        { code: seven1.replace('left > 0', 'left >= 0'), wish: 2, slip: 'gives her eight tries, because it goes round once more with 0 left' },
        { code: seven1.replace('\nif guess != secret:\n    print("SHUT")', '\nprint("SHUT")'), wish: 2, slip: 'says SHUT at the end every time, also when it is open' },
        { code: seven1.replace('    left = left - 1\n', '').replace('        print("LOWER")', '        print("LOWER")\n        left = left - 1'), wish: 2, turn: 11, slip: 'counts a try only after LOWER, so every HIGHER is free' },
        { code: seven1.replace('\nif guess != secret:\n    print("SHUT")', '    if guess != secret:\n        print("SHUT")'), wish: 2, turn: 12, slip: 'asks about SHUT inside the loop, so it comes after every wrong number' },
        { code: seven1.replace('    left = left - 1\n', ''), wish: 2, slip: 'never counts the tries, so she can go on for ever' },
      ],
      done: 'SHUT. That is the safe I know. Good evening to you too.',
      show: [{ secret: 12 }],
    },
    {
      ask: 'Higher, lower. But how far? It had ten lights in its mouth for that.',
      guess: {
        night: { secret: 47 },
        typed: ['20', '47'],
        asks: 'Every started ten steps puts one of ten lights out. It is 47, I say 20. How many shine?',
        want: ['7', 'seven'],
        walk: 'From 20 to 47 it is 27. That is two full tens and one started. 3 lights go out, 7 shine.',
        came: r => lights(r.lines[0]),
      },
      from: { step: '65-packing/floor2', idea: 'A box that is only part full is still a box.', has: /\/\//, code: 'good = eggs - broken\nboxes = good // size\nif good % size > 0:\n    boxes = boxes + 1\nprint(boxes)' },
      wishes: [
        {
          name: 'Ten lights',
          says: 'Ten lights when I am close. For every ten steps away, one of them goes out.',
          job: 'After `HIGHER` or `LOWER` comes a space, then a `*` for each light still on. All ten are on at first. Each ten steps between the numbers puts one out, a started ten too. A function of your own works it out.',
          test: async (run, code, at) => {
            const bad = await hear(run, [[47, [20, 50, 37, 36, 47]], [47, [57, 58, 27, 47]], [1, [99, 90, 91, 1]], [99, [1, 98, 99]]], (ran, v) => {
              const want = answers(v, at), k = want.findIndex((w, i) => /^(HIGHER|LOWER)/.test(w) && (lights(ran.lines[i]) !== lights(w) || first(ran.lines[i]) !== first(w)))
              if (k < 0) return false
              if (first(ran.lines[k]) !== first(want[k])) return words(at)(ran, v) || `Line ${k + 1} should start with ${first(want[k])}.`
              const away = Math.abs(v.typed[k]! - v.secret)
              return `From ${v.typed[k]} to ${v.secret} it is ${away}. That leaves ${lights(want[k])} of ten lights. It showed ${lights(ran.lines[k])}.`
            })
            const own = [...code.matchAll(/^def\s+(\w+)\s*\(\s*\w+/gm)].some(m => (code.match(new RegExp(`\\b${m[1]}\\s*\\(`, 'g')) ?? []).length > 1)
            return bad ?? (own ? null : { night: {}, says: 'The lights are right. But no function of yours works them out, and this program is getting long.' })
          },
        },
      ],
      help: [
        'She says 20 and it is 47. That is 27 steps. How many boxes of ten do you need for 27 eggs?',
        'Two small jobs. One finds how far apart two numbers are, and that is never below zero. The other turns that into lights. Give both a name.',
        'Write a function that takes a number and makes a row of that many `*`. Try it with 3 before you count any steps.',
      ],
      answers: [three1, three2],
      wrong: [
        { code: three1.replace('(away + 9) // 10', 'away // 10'), wish: 3, slip: 'forgets the ten that has only just started' },
        { code: three1.replace(far, 'def far(guess):\n    return guess - secret\n'), wish: 3, slip: 'gets a number below zero when she is too low, so too many lights shine' },
        { code: three1.replace('range(10 - dark)', 'range(dark)'), wish: 3, slip: 'shows the lights that are out, not the ones that are on' },
        { code: three1.replace('print("HIGHER", lights(far(guess)))', 'print("HIGHER")\n        print(lights(far(guess)))'), wish: 3, slip: 'puts the lights on a line of their own' },
      ],
      done: 'Nine lights. I was that close, and it enjoyed that.',
      show: [{ secret: 63 }],
    },
    {
      ask: 'It has a temper. I said 50 twice, and it stopped talking to me.',
      guess: {
        night: { secret: 47 },
        typed: ['50', '50', '30', '31', '32', '33', '34', '35'],
        asks: 'I say 50, 50, and then only new wrong ones. How many numbers can I say before it stays shut?',
        want: ['6', 'six'],
        walk: 'The first 50 costs one try, the second two. That leaves 4 of the 7. So 2 numbers and 4 more, 6.',
        came: r => r.lines.findIndex(l => first(l) === 'SHUT'),
      },
      from: { step: '65-while/floor2', idea: 'It goes on only as long as both questions get a yes.', has: /\bwhile\b.*\band\b/, code: 'while level < full and well >= 3:\n    level = level + 3\n    well = well - 3\nprint(level)\nprint(well)' },
      wishes: [
        {
          name: 'It sulks',
          says: 'The same number twice in a row? SULK, it says, and two tries are gone.',
          job: 'When a number is the same as the one just before it, show only `SULK`, with no lights. That costs two tries, not one. With no try left it stays `SHUT`.',
          test: (run, _code, at) => hear(run, [[47, [50, 50, 47]], [47, [50, 25, 50, 47]], [47, [50, 50, 50, 50, 90, 91, 92]], [47, [50, 25, 30, 31, 32, 33, 33, 90, 91]], [63, [40, 63]]], words(at)),
        },
        {
          name: 'I give up',
          says: 'When I say 0, I have had enough. SHUT, and no more questions.',
          job: 'A `0` is not a number to look for. It ends everything at once: the next line is `SHUT`, and nothing more gets read.',
          test: (run, _code, at) => hear(run, [[47, [50, 0, 47]], [47, [0, 47]], [12, [30, 30, 0, 12]]], words(at)),
        },
      ],
      help: [
        'She says 50 and then 50 again. What do you have to remember about the first one, so that you notice at the second?',
        'One name keeps the number before this one. Look at it first, and only after your answer put the new number in. The 0 comes before all of that.',
        'Start with the 0 alone: one question right after you read the number, and a way out. When that runs, give the last number a name.',
      ],
      answers: [four1, four2],
      wrong: [
        { code: four1.replace('    last = guess\n', ''), wish: 4, slip: 'never remembers her number, so nothing is ever the same' },
        { code: four1.replace('    if guess == last:', '    last = guess\n    if guess == last:'), wish: 4, slip: 'remembers the number before it compares, so every one is the same' },
        { code: four1.replace('left > 0', 'left != 0'), wish: 4, slip: 'waits for exactly 0 tries, and a sulk can jump right over that' },
        { code: four1.replace('left - 2', 'left - 1'), wish: 4, slip: 'sulks, but takes only one try for it' },
        { code: four1.replace('guess == 0 or guess == secret', 'guess == secret'), wish: 5, slip: 'treats 0 like any other number' },
      ],
      done: 'Look at it. It will not even look at me.',
      show: [{ secret: 7 }],
    },
    {
      ask: 'Grandmother left one word behind that door. For whoever is patient.',
      guess: {
        night: { secret: 82, word: 'OWL' },
        typed: ['50', '0'],
        asks: 'It is 82 and I give up. Then it tells me: so many tens and so many. What comes?',
        want: ['8 tens and 2', '8 tens 2', '8 and 2'],
        walk: '82 has 8 full tens, and 2 are left over. So it says 8 tens and 2.',
        came: r => r.lines.at(-1),
      },
      from: { step: '65-output/floor1', idea: 'With `end` the next word stays on the same line.', has: /\bend\s*=/, code: 'for word in words:\n    print(word, end="*")' },
      wishes: [
        {
          name: 'The word',
          says: 'OPEN, and how many numbers it took me. Then the word, letter by letter, slowly.',
          job: 'When it opens, behind `OPEN` comes a space and how many numbers she has said, the right one too. On the next line stands `word` with a space between its letters, like `L E M O N`.',
          test: (run, _code, at) =>
            hear(run, [[47, [50, 47], 'LEMON'], [47, [50, 50, 47], 'OWL'], [30, [30], 'PARADE']], (ran, v) => {
              const want = answers(v, at), k = want.findIndex(w => w.startsWith('OPEN')), got = ran.lines.slice(k)
              if (first(got[0]) !== 'OPEN') return words(at)(ran, v) || 'It should be open.'
              if (got[0]!.trim() !== want[k]) return `She said ${v.typed.length === 1 ? 'one number' : `${v.typed.length} numbers`}, ${v.typed.join(', ')}. So it should say ${want[k]}, not ${quote(got[0])}.`
              return got[1]?.trim() !== want[k + 1] && `The word is ${v.word}. Under OPEN should stand "${want[k + 1]}", not ${quote(got[1])}.`
            }),
        },
        {
          name: 'Goodbye',
          says: 'If it stays shut, it counts 3, 2, 1. Then it tells me what I missed.',
          job: 'After `SHUT` come `3`, `2` and `1`, each on its own line. The last line tells the right number in tens and ones, like `4 tens and 7`.',
          test: (run, _code, at) =>
            hear(run, [[47, [50, 0]], [82, [10, 20, 30, 31, 32, 33, 34]], [7, [0]]], (ran, v) => {
              const want = answers(v, at), k = want.indexOf('SHUT'), got = ran.lines.slice(k)
              if (first(got[0]) !== 'SHUT') return words(at)(ran, v) || 'It should stay shut.'
              const j = [1, 2, 3, 4].find(i => got[i]?.trim().replace(/\s+/g, ' ') !== want[k + i])
              return j !== undefined && (j < 4 ? `After SHUT, line ${j} should be ${want[k + j]}, not ${quote(got[j])}.` : `The number is ${v.secret}. At the end should stand "${want[k + 4]}", not ${quote(got[4])}.`)
            }),
        },
      ],
      help: [
        'Say LEMON slowly, one letter after the other. What do you do again for each letter? And when is the line over?',
        'There are two endings, so there can be two functions, one for each. Which one gets called is decided once, after her last number.',
        'Let the good ending show the whole word first. When it comes at the right moment, take it apart into letters.',
      ],
      answers: [five1, five2],
      wrong: [
        { code: five1.replace('print(letter, end=" ")', 'print(letter)'), wish: 6, slip: 'puts every letter on a line of its own' },
        { code: five1.replace('print("OPEN", said)', 'print("OPEN", 7 - left)'), wish: 6, slip: 'counts the tries, and those are not the numbers she said' },
        { code: five1.replace('range(3, 0, -1)', 'range(3)'), wish: 7, slip: 'counts 0, 1, 2 instead of 3, 2, 1' },
        { code: five1.replace('number // 10', 'number / 10'), wish: 7, slip: 'cuts with `/`, so a point comes out' },
        { code: five1.replace('range(3, 0, -1)', 'range(3, 1, -1)'), wish: 7, slip: 'stops before the 1' },
      ],
      done: 'LEMON. Forty years I waited, and it was a shopping list.',
      show: [{ secret: 30, word: 'PARADE' }],
    },
  ],
  change: {
    ask: 'I have it open every night now. It is bored. I can tell.',
    guess: {
      night: { secret: 47 },
      typed: ['50', '25', '30', '47'],
      asks: 'Its third answer is a lie now. It is 47, I say 50, 25, 30. What comes to 30?',
      want: ['lower'],
      walk: '30 is less than 47, so the truth is HIGHER. But 30 is my third number. It lies and says LOWER.',
      came: r => first(r.lines[2]),
    },
    from: { step: '65-packing/floor1', idea: 'What is left over says where in the round you are.', has: /%/, code: 'now = start + steps\nprint(now % 12)' },
    wishes: [
      {
        name: 'It lies',
        says: 'Every third answer is a lie. But its lights have never lied, they are glass.',
        job: 'Count her numbers. At the 3rd and the 6th, `HIGHER` and `LOWER` change places. The lights stay true, and so do `SULK`, `OPEN` and `SHUT`.',
        test: (run, _code, at) =>
          hear(run, [[47, [50, 25, 30, 47]], [47, [50, 60, 70, 20, 80, 10, 47]], [47, [50, 50, 30, 31, 47]], [47, [50, 25, 47]]], (ran, v) => {
            const wrong = words(at)(ran, v); if (wrong) return wrong
            const want = answers(v, at), k = want.findIndex((w, i) => /^(HIGHER|LOWER)/.test(w) && lights(ran.lines[i]) !== lights(w))
            return k >= 0 && `The lights never lie. From ${v.typed[k]} to ${v.secret} there should be ${lights(want[k])}, and it showed ${lights(ran.lines[k])}.`
          }),
      },
    ],
    help: [
      'At number 3 and at number 6 it lies. What do 3 and 6 have that 4 and 5 do not have?',
      'Only the word changes, not the lights. Find the one place where you choose between HIGHER and LOWER. What would have to be the other way round there?',
      'Let it say `LIE` at the 3rd and the 6th number instead of an answer. When that comes at the right places, let it lie properly.',
    ],
    answers: [six1, six2],
    wrong: [
      { code: six1.replace('said % 3 == 0', 'said >= 3'), wish: 8, slip: 'lies from the third number on, not only at it' },
      { code: six1.replace('said % 3 == 0', 'said == 3'), wish: 8, slip: 'lies once and then never again' },
      { code: six1.replace('print(word, lights(far(guess)))', 'if said % 3 == 0:\n        print(word, lights(100 - far(guess)))\n    else:\n        print(word, lights(far(guess)))'), wish: 8, slip: 'lets the lights lie too' },
    ],
    done: 'It lied to my face. Just like her. Never change that.',
    show: [{ secret: 58 }],
  },
  talks: {
    is: 'what Teodora says',
    /** She takes the middle of what's left, the way one looks for a page in a book. When its answers can't all be true, she is confused and starts over. */
    next(lines, said) {
      let low = 1, high = 99
      said.forEach((n, i) => {
        const w = first(lines[i])
        if (w === 'HIGHER') low = Math.max(low, Number(n) + 1)
        else if (w === 'LOWER') high = Math.min(high, Number(n) - 1)
        if (low > high) [low, high] = [1, 99]
      })
      return said.length < 12 ? String(Math.floor((low + high) / 2)) : null
    },
  },
  toy: 'The safe stands on the market and talks to whoever says a number, with your words and your temper. On the other laptop somebody hides a word behind it, and you have to talk it open.',
  sister: {
    code: `free = 6
while free > 0:
    people = int(input())
    if people == 0:
        break
    if people > free:
        print("NEXT BUS")
    else:
        free = free - people
        print("SEATS", free)`,
    says: 'I wrote this for a bus that had opinions about groups.',
  },
  lit: 'It lies to everybody now. They stand in line for it.',
}
