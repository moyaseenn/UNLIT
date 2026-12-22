import type { Broken, Test } from '../../build'
import { says } from '../../judge.ts'
import type { Place } from '../../town'

const no = (text: string, why: string): Broken => ({ night: { setup: '' }, says: text, why })
/** The program without its notes. */
const orders = (code: string): string => code.replace(/#.*/g, '')

/** Their own party: a note with what they expect, two names, and a sign that agrees with both. */
const party: Test = async (run, code) => {
  const { lines, names } = await run({ setup: '' })
  const note = /^\s*#.*?(-?\d+)/m.exec(code)
  if (!note) return /#/.test(code) ? no('There is a note, and no number in it. What do you expect?', 'Count it in your head first. That number goes behind the `#`.') : no('No note yet. That is a line with `#` in front, and your number.', 'It goes on top, before anything else. I skip it, and people read it.')
  const [guests, each] = [names.guests?.at(-1), names.each?.at(-1)]
  if (typeof guests !== 'number') return no('Nothing hangs in `guests`. So who is coming?', 'One line begins with `guests =`, and behind that goes a number. You choose how many.')
  if (typeof each !== 'number') return no('Nothing hangs in `each`. How many sweets does one guest get?', 'One line begins with `each =`, and behind that goes a number. You choose how many.')
  if (guests < 2 || each < 2) return no('That is a very small party. Ask two people at least, and two sweets each.', 'Make both numbers 2 or more.')
  const sum = guests * each, shown = lines.at(-1) ?? ''
  if (!shown.trim()) return no('The sign is empty. So how many sweets is it?', 'The last line is a `print` with the sum in it, `guests` times `each`.')
  if (!says(shown, sum)) return no(`${guests} guests with ${each} each. The sign says something else.`, 'Every guest gets that many. So it is one number times the other.')
  if (says(orders(code), sum)) return no('That number is typed in. Nobody worked anything out.', 'Put the two names into the `print`, with a `*` between them. Then I do the sum.')
  return Number(note[1]) === sum ? null : no(`The note says ${note[1]}. The sign says ${sum}. One of the two is wrong.`, 'Count once more in your head. When the sign is right, change the note.')
}

/** One line switched off, and still there for tomorrow. */
const hoarse: Test = async (run, code) => {
  const { lines } = await run({ setup: '' })
  if (lines.includes('TENOR')) return no('He is still on the sign. And he sounds awful.', 'I skip a line that begins with `#`. Put one in front of his `print`.')
  if (lines[0] !== 'SOPRANO' || lines[1] !== 'BASS' || lines.length > 2) return no('The sign should say `SOPRANO` and `BASS`, one under the other.', 'Only his line changes. The other two stay the way they were.')
  return /^\s*#.*TENOR/m.test(code) ? null : no('His line is gone. Tomorrow somebody has to write him again.', 'Write his line again, with a `#` in front of it. Then it is there, and I skip it.')
}

export const place: Place = {
  id: '65-first',
  shape: 'cook',
  name: 'The Sweet Boat',
  kind: 'sweet shop in a boat pulled up on land',
  features: ['a striped hull with a door cut in it', 'glass jars along the deck rail', 'a spoon for an anchor'],
  alive: 'the jars glow in different colours and the boat rocks',
  gift: 'swing',
  owner: { name: 'Auntie Bo', look: { build: 'small', head: 'bun', extra: 'apron' }, habit: 'hands you a sweet, thinks again, and takes it back' },
  idea: 'Show a word and a number together',
  part: { code: 'print("Biscuits:", biscuits)', says: 'A word and a number on one line. It counts its biscuits.' },
  arrive: 'Have a sweet. No. Give it back. I am counting.',
  lit: 'Look at my jars. Take one. Keep it, this time.',
  floors: [
    {
      uses: { '65.prog.comma': 1, '65.num.sum': 0.4, '65.name.store': 0.3 },
      task: {
        mode: 'stdout',
        frame: 'bags = «              »\nprint("bags"«      »)\nprint(«                  »)',
        checks: [
          { setup: 'guests = 5\nspare = 2', want: 'bags 7\nsweets 21' },
          { setup: 'guests = 5\nspare = 0', want: 'bags 5\nsweets 15' },
          { setup: 'guests = 1\nspare = 0', want: 'bags 1\nsweets 3' },
          { setup: 'guests = 0\nspare = 4', want: 'bags 4\nsweets 12' },
          { setup: 'guests = 12\nspare = 3', want: 'bags 15\nsweets 45' },
        ],
        answers: ['bags = guests + spare\nprint("bags", bags)\nprint("sweets", bags * 3)'],
        wrong: [
          { code: 'bags = guests + spare\nprint("bags, bags")\nprint("sweets", bags * 3)', slip: 'has the comma inside the quotes, so it goes up like a letter' },
          { code: 'bags = guests + spare\nprint("bags" bags)\nprint("sweets", bags * 3)', slip: 'leaves the comma out, and I cannot read two things in one breath' },
          { code: 'bags = guests + spare\nprint("bags ", bags)\nprint("sweets ", bags * 3)', slip: 'adds a space of its own, and the comma brings one too' },
          { code: 'bags = guests\nprint("bags", bags)\nprint("sweets", bags * 3)', slip: 'forgets the spare bags, and somebody goes home with nothing' },
        ],
        fills: [
          [['spare', '', ''], 'makes only the spare bags, and the guests get none'],
          [['guests * spare', '', ''], 'multiplies the two, and they only have to be counted together'],
          [['guests - spare', '', ''], 'takes the spare bags away, and they come on top'],
          [['guests, spare', '', ''], 'puts two numbers side by side and never adds them'],
          [['7', '', ''], "types tonight's 7, so every party gets 7 bags"],
          [['', ' + bags', ''], 'glues a number to a word, and only a comma can do that'],
          [['', ', "bags"', ''], 'shows the word twice and never the number'],
          [['', ', guests', ''], 'shows the guests, and the spare bags are missing'],
          [['', '', '"sweets", bags'], 'shows the bags again, and there are 3 sweets in each'],
          [['', '', 'bags * 3'], 'shows the number and forgets the word `sweets`'],
          [['', '', '"sweets" bags * 3'], 'leaves the comma out, and I cannot read two things in one breath'],
          [['', '', '"sweets", 3'], 'shows the sweets of one bag, not of all the bags'],
          [['', '', '"sweets", bags + 3'], 'adds 3 once, however many bags there are'],
          [['', '', '"sweets", "bags * 3"'], 'has quotes round `bags * 3`, so nobody works it out'],
          [['', '', '"sweets", guests * 3'], 'counts for the guests only, and the spare bags stay empty'],
          [['', '', 'sweets, bags * 3'], 'leaves the quotes off, so I look for a lantern called sweets'],
        ],
      },
      ask: 'A party. A bag for each guest and a few to spare.',
      job: 'One bag for each of the `guests`, and some `spare` ones. Each bag gets 3 sweets. Line 1 shows `bags` and how many. Line 2 shows `sweets` and how many.',
      given: { guests: 'people coming', spare: 'extra bags' },
      queue: { who: ['a birthday boy', 'the same boy, strict', 'one person, on time', 'nobody, four times', 'a whole brass band'], grumble: 'My bag is empty. I can count to empty.' },
      opener: {
        kind: 'carry',
        code: 'cups = 4\nprint("cups", cups)\nprint("cups", cups * 2)',
        stops: [
          { line: 2, pick: 'value' },
          { line: 3, pick: 'value' },
        ],
      },
      tell: ['A comma stands between two things. I put both on one line.', 'The space between them comes with the comma.'],
      scrap: {
        code: 'legs = 4\nprint("one table", legs)\nprint("two tables", legs * 2)',
        notes: ['The word stays the same every night. The number does not.', 'First the word in its quotes, then a comma, then the lantern without quotes.', 'bags = ___ + ___\nprint("bags", ___)\nprint("sweets", ___ * 3)'],
      },
      deep: 'Everything between the brackets of `print` goes on one line, and a comma stands between two things. Where the comma was, I put one space. A word needs its quotes. A name or a sum has none, because I have to go and look, or work it out first. The comma itself never goes up.',
      done: 'Twenty-one sweets. Twenty, now. I had one.',
    },
    {
      uses: { '65.prog.expect': 1, '65.prog.comma': 0.6, '65.num.sum': 0.4 },
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'jars = 3\neaten = 5', want: 'now 13\nsoon 9' },
          { setup: 'jars = 3\neaten = 6', want: 'now 12\nsoon 8' },
          { setup: 'jars = 2\neaten = 1', want: 'now 11\nsoon 7' },
          { setup: 'jars = 1\neaten = 2', want: 'now 4\nsoon 0' },
          { setup: 'jars = 5\neaten = 11', want: 'now 19\nsoon 15' },
        ],
        answers: ['left = jars * 6 - eaten\nprint("now", left)\nprint("soon", left - 4)', 'print("now", jars * 6 - eaten)\nprint("soon", jars * 6 - eaten - 4)'],
        wrong: [
          { code: 'print("now", 13)\nprint("soon", 9)', slip: "types tonight's numbers, so every other night is a lie" },
          { code: 'left = jars * 6\nprint("now", left)\nprint("soon", left - 4)', slip: 'forgets the ones that were eaten, and so does she' },
          { code: 'left = jars * 6 - eaten\nprint("now", left)\nprint("soon", left + 4)', slip: 'puts 4 back into the jar, and nobody ever does that' },
          { code: 'print("now", jars - eaten)\nprint("soon", jars - eaten - 4)', slip: 'counts the jars and not what is in them' },
        ],
      },
      ask: 'Six in a jar. Somebody has been eating them. Not me.',
      job: 'Each of the `jars` held 6 sweets, and `eaten` are gone. Line 1 says `now` and how many are left. Line 2 says `soon`, when 4 more are gone.',
      given: { jars: 'full jars this morning', eaten: 'sweets already gone' },
      opener: {
        kind: 'set',
        ask: 'What goes on the sign tonight? Two lines.',
        hint: ['There are 2 jars with 6 in each, and 1 sweet is gone.', 'Line 1 is right. Soon 4 more are gone, so it is 4 less.'],
        why: ['2 jars with 6 in each are 12. One is gone, so 11.', 'Now there are 11. When 4 more are gone, that makes 7.'],
      },
      tell: ['You first. Count it in your head and type both lines.', 'Now write the same steps with the names. Then they fit every night.'],
      scrap: {
        code: 'boxes = 2\nbroken = 3\nwhole = boxes * 10 - broken\nprint("whole", whole)',
        notes: ['Do it with your fingers for one night. Then look at what your fingers did.', 'First all of them, then take away the eaten ones. You need that number twice, so hang it up.', 'left = ___ * 6 - ___\nprint("now", ___)\nprint("soon", ___)'],
      },
      deep: 'Before you teach me something, do it once yourself. Three jars with six in each are eighteen, five are gone, so thirteen. Those are your steps. Now write the same steps with names where the numbers were. The names bring a new number every night, and the steps stay the same.',
      done: 'All right. It was me.',
    },
    {
      uses: { '65.prog.comment': 1, '65.prog.whole': 0.8, '65.prog.expect': 0.6, '65.name.store': 0.3 },
      trap: '65.name.store',
      task: {
        mode: 'stdout',
        checks: [{ setup: '' }],
        test: party,
        answers: ['# 21\nguests = 7\neach = 3\nprint("sweets", guests * each)', '# I say 40\nguests = 8\neach = 5\nall = guests * each\nprint(all)'],
        wrong: [
          { code: '21\nguests = 7\neach = 3\nprint("sweets", guests * each)', slip: 'forgets the `#`, so I take the note for an order' },
          { code: '# 21\nguests = 7\neach = 3\nprint("sweets", 21)', slip: 'types the answer in, and nobody has worked anything out' },
          { code: '# 10\nguests = 7\neach = 3\nprint("sweets", guests * each)', slip: 'adds in the head and multiplies on the page' },
          { code: '# 21\nprint("sweets", guests * each)', slip: 'never says who is coming, so I look for guests and find none' },
        ],
      },
      ask: 'Now a party of yours. How many sweets is that?',
      job: 'First a note for people: `#` and the number of sweets you expect. Then hang up `guests` and `each`, any numbers you like, and show how many sweets that makes.',
      opener: { kind: 'leap', code: '# cups = 9\ncups = 4\n# cups = cups + 1\nprint("cups", cups)', planks: ['cups 4', 'cups 5', 'cups 9'], right: 0, why: 'After a `#` I stop reading. That line is only for people.', but: ['The line with `+ 1` starts with `#`. So I never do it.', 'The 9 stands behind a `#`. I never read it.'] },
      tell: ['There is a new sign, `#`. I read it differently.', 'Such a line is a note for people. I skip it.'],
      scrap: {
        code: '# 30, I hope\nboats = 5\nseats = 6\nprint("seats", boats * seats)',
        notes: ['Decide who is coming before you write anything. Then count.', 'The note comes first, so you cannot peek. After it the two names, then the sum.', '# ___\nguests = ___\neach = ___\nprint("sweets", ___)'],
      },
      deep: 'Everything behind a `#` is for people, and I skip it to the end of the line. Write down what you expect before you run it. When the sign says the same, you knew what your program does. When it says something else, one of you two is wrong, and now you know about it.',
      done: 'And nobody invited me. I will bring the sweets anyway.',
    },
  ],
  beacon: {
    uses: { '65.prog.whole': 1, '65.prog.comma': 0.6, '65.num.sum': 0.6 },
    task: {
      mode: 'stdout',
      checks: [
        { setup: 'cups = 8\nprice = 3', want: 'cups 8\nprofit 14' },
        { setup: 'cups = 2\nprice = 3', want: 'cups 2\nprofit -4' },
        { setup: 'cups = 10\nprice = 1', want: 'cups 10\nprofit 0' },
        { setup: 'cups = 0\nprice = 5', want: 'cups 0\nprofit -10' },
        { setup: 'cups = 6\nprice = 4', want: 'cups 6\nprofit 14' },
      ],
      answers: ['print("cups", cups)\nprint("profit", cups * price - 10)', 'earned = cups * price\nprint("cups", cups)\nprint("profit", earned - 10)'],
      wrong: [
        { code: 'print("cups", cups)\nprint("profit", cups * price)', slip: 'forgets what the lemons cost, and they were not cheap' },
        { code: 'print("cups", cups)\nprint("profit", cups + price - 10)', slip: 'adds the price once, however many cups there were' },
        { code: 'print("cups, cups")\nprint("profit", cups * price - 10)', slip: 'has the comma inside the quotes again' },
      ],
    },
    ask: 'Lemonade. Did I earn anything, or did I just get wet?',
    job: '`cups` were sold at `price` coins each, and the lemons cost 10 in all. Line 1 says `cups` and how many. Line 2 says `profit` and what is left over.',
    given: { cups: 'cups sold', price: 'coins for one cup' },
    done: 'Fourteen coins. And only a little wet.',
  },
  another: { code: 'earned = cups * price\nprint("cups", cups)\nprint("profit", earned - 10)', line: 1, says: 'One name more, and in a year you still know what that number was.' },
  returns: [
    {
      uses: { '65.prog.comma': 1, '65.num.sum': 0.5 },
      who: 'A lift operator',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'floor = 2\nup = 6\ndown = 3', want: 'from 2 to 5' },
          { setup: 'floor = 0\nup = 4\ndown = 4', want: 'from 0 to 0' },
          { setup: 'floor = 3\nup = 0\ndown = 2', want: 'from 3 to 1' },
          { setup: 'floor = 7\nup = 1\ndown = 9', want: 'from 7 to -1' },
        ],
        answers: ['print("from", floor, "to", floor + up - down)', 'end = floor + up - down\nprint("from", floor, "to", end)'],
        wrong: [
          { code: 'print("from", floor, "to", up - down)', slip: 'forgets where the lift started' },
          { code: 'print("from", floor)\nprint("to", floor + up - down)', slip: 'takes two lines, and the sign in the lift has one' },
          { code: 'print("from floor to", floor + up - down)', slip: 'has a name inside the quotes, so I never look it up' },
        ],
      },
      ask: 'Up, down, up, down. Where am I?',
      job: 'The lift starts on `floor`, goes up `up` floors, then down `down`. Show it on one line: `from`, where it starts, `to`, where it ends.',
      given: { floor: 'where it starts', up: 'floors it climbs', down: 'floors it drops' },
      done: 'Fifth floor. That explains the view.',
    },
    {
      uses: { '65.prog.comment': 1, '65.print.lines': 0.4 },
      who: 'A choir leader',
      task: {
        mode: 'stdout',
        starter: 'print("SOPRANO")\nprint("TENOR")\nprint("BASS")',
        checks: [{ setup: '' }],
        test: hoarse,
        answers: ['print("SOPRANO")\n# print("TENOR")\nprint("BASS")', 'print("SOPRANO")\nprint("BASS")\n# back tomorrow: print("TENOR")'],
        wrong: [
          { code: 'print("SOPRANO")\nprint("BASS")', slip: 'throws him out, and tomorrow he has to be written again' },
          { code: 'print("SOPRANO")\nprint("# TENOR")\nprint("BASS")', slip: 'puts the `#` inside the quotes, where it is a letter' },
        ],
      },
      ask: 'He has a cold. He is not gone. He says.',
      job: 'The tenor cannot sing tonight. Switch his line off with a `#`, and leave it there for tomorrow. The sign shows `SOPRANO` and `BASS`.',
      done: 'He hums along behind the curtain. Nobody can stop him.',
    },
    {
      uses: { '65.prog.expect': 1, '65.prog.comma': 0.6, '65.num.sum': 0.5 },
      who: 'A pancake cook',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'plates = 4\neach = 3', want: 'bake 13\neggs 26' },
          { setup: 'plates = 0\neach = 3', want: 'bake 1\neggs 2' },
          { setup: 'plates = 2\neach = 5', want: 'bake 11\neggs 22' },
          { setup: 'plates = 7\neach = 1', want: 'bake 8\neggs 16' },
        ],
        answers: ['all = plates * each + 1\nprint("bake", all)\nprint("eggs", all * 2)', 'print("bake", plates * each + 1)\nprint("eggs", plates * each * 2 + 2)'],
        wrong: [
          { code: 'all = plates * each\nprint("bake", all)\nprint("eggs", all * 2)', slip: 'forgets the one the cook eats' },
          { code: 'all = plates * each + 1\nprint("bake", all)\nprint("eggs", plates * 2)', slip: 'counts eggs for the plates, and you cannot eat those' },
        ],
      },
      ask: 'One for every plate, twice over, and one for me.',
      job: 'Each of the `plates` gets `each` pancakes, and the cook eats 1. Line 1: `bake` and how many. Line 2: `eggs` and how many, 2 for each pancake.',
      given: { plates: 'plates to fill', each: 'pancakes on a plate' },
      done: 'The extra one is the point.',
    },
  ],
}
