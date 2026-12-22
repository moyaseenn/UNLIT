import type { Test } from '../../build'
import { each, nights } from '../../judge.ts'
import type { Place } from '../../town'

/** How often these words stand in the program, in quotes. */
const typed = (code: string, words: string): number => code.split(words).length - 1

/** The name in quotes, where the lantern was meant. */
const LOOK = (name: string): string => `With quotes I say the word. Without them I say what hangs at \`${name}\`.`

/** A boat with a name of its own, hung up once and shown on every ticket. */
const christened: Test = (run, code) =>
  each(run, nights({ passenger: ['Otto', 'Grandma Bell', 'Nobody', 'Ida and Ada'] }), ({ lines, names }, v) => {
    const boat = names.boat?.at(-1)
    if (boat === undefined) return ['Nothing up there has the tag `boat`. She still has no name.', 'The top line begins with `boat =`. Behind that goes her name, in its quotes.']
    if (typeof boat !== 'string' || !boat.trim()) return ['There is nothing at `boat` that anybody could shout.', 'A name is a word, and words need their quotes. Put some letters between them.']
    if (lines[0] === 'passenger') return ['Line 1 says passenger. That is what they all are.', LOOK('passenger')]
    if (lines.length === 1 && [v.passenger, 'SAILS ON', boat].every(x => lines[0]!.includes(x))) return ['All three stand on one line. The ticket has three lines.', 'One `print` makes one line. So this ticket needs three of them.']
    if (lines[0] !== v.passenger) return [`Line 1 should be the passenger, and tonight that is ${v.passenger}.`, 'The first `print` shows what hangs at `passenger`. That name goes in there without quotes.']
    if (lines[1] !== 'SAILS ON') return ['Line 2 does not say `SAILS ON`.', 'The second `print` says those two words every night. So they stand there in quotes, all in big letters.']
    if (lines[2] === 'boat' && boat !== 'boat') return ['Line 3 says boat. That is what she is, not what she is called.', LOOK('boat')]
    if (lines[2] !== boat) return [`Line 3 does not say ${boat}, and that is her name.`, 'The last `print` shows what hangs at `boat`. That name goes in there without quotes.']
    if (lines.length > 3) return ['More than three lines. The ticket is full.', 'Three times `print` is enough. Take the rest out.']
    return typed(code, boat) > 1 && ['Her name stands there twice. Rename her, and one of them is wrong.', 'Her name in quotes stands in the line with the `=`, and nowhere else. Every `print` only says `boat`.']
  })

/** Something left behind, hung up once, under a name that is still true tomorrow. */
const labelled: Test = async (run, code) => {
  const { lines, names } = await run({ setup: '' })
  const no = (says: string, why: string) => ({ night: { setup: '' }, says, why })
  const thing = lines[1] ?? ''
  if (/^FOUND ?\S/.test(lines[0] ?? '')) return no(`Line 1 says \`${lines[0]}\`. \`FOUND\` has that line to itself.`, 'One `print` makes one line. So the thing gets a `print` of its own, right under it.')
  if (lines[0] !== 'FOUND') return no('Line 1 does not say `FOUND`.', 'The first `print` says that word, in quotes and in big letters.')
  if (!thing.trim() || thing === 'WHOSE IS') return no('Under `FOUND` there is nothing. So what did they find?', 'Think of a thing and hang it up first, in a line with `=`. The second `print` shows it.')
  if (lines[2] !== 'WHOSE IS') return no('Line 3 does not say `WHOSE IS`.', 'The third `print` says those two words, in quotes and in big letters.')
  if (!lines[3]?.trim()) return no('`WHOSE IS`, and then the sign is empty. The thing has to come once more.', 'One more `print` at the end, the same one as under `FOUND`.')
  if (names[thing]) return no(`The sign says ${thing}. That is the name, and not what hangs there.`, LOOK(thing))
  if (lines[3] !== thing) return no('The two things are not the same. Did you find two?', 'Both times the same name goes into the `print`. Then the same thing goes up twice.')
  const name = Object.keys(names).find(n => names[n]!.includes(thing))
  if (!name) return no('It is typed twice and hangs nowhere. Tomorrow you have to change both lines.', 'Hang the thing up with a name on it, above the first `print`. Then both lines only ask for that name.')
  if (typed(code, thing) > 1) return no('It stands there twice. Tomorrow one of them is wrong.', 'The thing itself stands in the line with the `=`, and nowhere else. Every `print` only says the name.')
  if (name.length < 3) return no(`The tag says \`${name}\`. Tomorrow nobody knows what that is.`, 'Take a word that people understand and that fits everything they could forget. Change it everywhere it stands.')
  const same = (a: string, b: string): boolean => a.length > 2 && b.length > 2 && (a.startsWith(b) || b.startsWith(a))
  const words = thing.toLowerCase().split(/\W+/), label = name.toLowerCase().split('_')
  return label.some(l => words.some(w => same(l, w))) ? no(`Tomorrow it is something else, and the tag still says \`${name}\`.`, 'Take a name that fits a shoe, an umbrella and a tooth. Change it everywhere it stands.') : null
}

/** One headline, hung up once and shouted three times. */
const shouted: Test = async (run, code) => {
  const { lines, names } = await run({ setup: '' })
  const no = (says: string, why: string) => ({ night: { setup: '' }, says, why })
  const news = lines[0] ?? ''
  if (!news.trim()) return no('No headline. What is he shouting?', 'Think of one and hang it up with a name on it. The first `print` shows it.')
  if (lines[1] !== 'EXTRA' || lines[3] !== 'EXTRA') return no('Between two headlines goes `EXTRA`.', 'Five times `print`: the headline, `EXTRA`, the headline, `EXTRA`, and the headline.')
  if (lines[2] !== news || lines[4] !== news) return no('He shouts the same thing three times. These are not the same.', 'Hang it up once. Then every `print` with the headline asks for the same name.')
  if (lines.length > 5) return no('He is still shouting. Three times is enough.', 'Five lines on the sign, and then it is over. Take the rest out.')
  if (!Object.values(names).some(v => v.includes(news)) || typed(code, news) > 1) return no('The headline is painted more than once. Paint costs money.', 'The headline itself stands in the line with the `=`, and nowhere else. Every `print` only says the name.')
  return null
}

/** The last call in their own words, twice the same, with marks that people see, and in between who has to hurry and where to. */
const lastCall: Test = (run, code) =>
  each(run, [{ passenger: 'Grandma Bell', stop: 'Ridge' }, { passenger: 'Otto', stop: 'The Sea Floor' }, { passenger: 'Nobody', stop: 'Nowhere' }, { passenger: 'Sir Pip', stop: 'Bed' }, { passenger: 'Tomasz', stop: 'Anywhere' }], ({ lines }, v) => {
    const call = lines[0]?.trim() ?? ''
    if (!lines.length) return ['Nothing on the sign. The boat leaves without them.', 'The first `print` is your call. What do you shout when a boat leaves?']
    if (call.length < 2 || !call.startsWith('"') || !call.endsWith('"')) return ['Line 1 of the sign has no quote mark at both ends. So who is shouting?', 'The outer quotes stay down here. For the sign, `\\"` goes in front of the words and behind them.']
    if (!/\w/.test(call)) return ['Two quote marks, and nobody shouts anything.', 'The words go between the two `\\"`.']
    if (lines[1] === 'passenger') return ['Line 2 says passenger. That is what they all are.', LOOK('passenger')]
    if (lines[1] !== v.passenger) return [`Line 2 should be the passenger, and tonight that is ${v.passenger}.`, 'The second `print` shows what hangs at `passenger`. That name goes in there without quotes.']
    if ((lines[2] === undefined || lines[2].trim()) && /\n\s*\n/.test(code.trim())) return ['An empty line down here makes nothing. The sign still has none.', 'A `print()` with nothing in it makes one. It goes between the two names.']
    if (lines[2] === undefined || lines[2].trim()) return [`Under ${v.passenger} the sign has no empty line.`, 'A `print()` with nothing in it makes one. It goes between the two names.']
    if (lines[3] === 'stop') return ['Line 4 says stop. Stop where?', LOOK('stop')]
    if (lines[3] !== v.stop) return [`Line 4 should be the stop, and tonight that is ${v.stop}.`, 'The `print` under the empty line shows what hangs at `stop`. That name goes in there without quotes.']
    if (!lines[4]?.trim()) return ['The last line is missing. Call them once more.', 'The call at the end is the same as the one at the start.']
    if (lines[4].trim() !== call) return ['The second call is not the same as the first one.', 'Hang your call up with a name on it. Then both lines ask for it, and they are always the same.']
    return lines.length > 5 && ['More than five lines. The boat has left.', 'Five times `print` is enough. Take the rest out.']
  })

export const place: Place = {
  id: '65-names',
  shape: 'market',
  name: 'Ferry Office',
  kind: 'ferry office',
  features: ['a tall chest of drawers with a name on a slip of paper on every drawer', 'the lowest drawer pulled out as a counter', 'gulls in the top drawer, which is stuck'],
  alive: 'the drawers slide out and in again, one after another',
  gift: 'bounce',
  owner: { name: 'Tomasz', look: { build: 'round', head: 'cap', extra: 'moustache' }, habit: 'says everything as if he is announcing it to a platform' },
  idea: 'Show a name that changes with everybody',
  part: { code: 'parrot = "CAPTAIN TOAST"', says: 'Its name hangs up once. Every line below can ask for it.' },
  arrive: 'Attention please. I called passenger, and forty people stood up.',
  lit: 'Attention please. The clerk is out. The clerk is sailing.',
  floors: [
    {
      uses: { '65.name.show': 1, '65.print.text': 0.5, '65.print.lines': 0.3 },
      task: {
        mode: 'stdout',
        frame: 'print(«              »)\nprint(«         »)',
        checks: [
          { setup: 'passenger = "Otto"', want: 'NOW BOARDING\nOtto' },
          { setup: 'passenger = "Ida and Ada"', want: 'NOW BOARDING\nIda and Ada' },
          { setup: 'passenger = "Sir Pip"', want: 'NOW BOARDING\nSir Pip' },
          { setup: 'passenger = "Nobody"', want: 'NOW BOARDING\nNobody' },
          { setup: 'passenger = "Splash"', want: 'NOW BOARDING\nSplash' },
        ],
        answers: ['print("NOW BOARDING")\nprint(passenger)'],
        wrong: [
          { code: 'print("NOW BOARDING")\nprint("passenger")', slip: 'puts quotes round the name, so everybody is called passenger' },
          { code: 'print("NOW BOARDING")\nprint("Otto")', slip: 'types the name from tonight, so the twins are called Otto too' },
          { code: 'print(NOW BOARDING)\nprint(passenger)', slip: 'leaves the quotes off the words that never change' },
        ],
        fills: [
          [['passenger', ''], 'puts the name on both lines, so nobody hears that they are boarding'],
          [['', '"NOW BOARDING"'], 'says NOW BOARDING twice and never who'],
          [['passenger', '"NOW BOARDING"'], 'has the two lines the wrong way round'],
          [['"Now boarding"', ''], 'has small letters, and the sign wants big ones'],
          [['', '"Ida and Ada"'], 'types one name, so everybody is called Ida and Ada'],
          [['', 'Otto'], 'looks for a tag that says Otto, and the tag says `passenger`'],
        ],
      },
      ask: 'Attention please. Everybody in this line has a name. Apparently.',
      job: 'Two lines. On top always `NOW BOARDING`. Under it the name of whoever stands there. It hangs at `passenger`, and it changes.',
      given: { passenger: 'who stands at the counter' },
      queue: { who: ['a diver, still dripping', 'twins in one coat', 'a very small knight', 'somebody under a blanket', 'a baby, born aboard'], grumble: "That's not my name. I would know." },
      opener: {
        kind: 'carry',
        code: 'cat = "Pickles"\nprint("cat")\nprint(cat)',
        stops: [
          { line: 2, pick: 'value' },
          { line: 3, pick: 'value' },
        ],
      },
      tell: ['First I hang the word up and tie a name tag to it.', 'With quotes I say the word. Without, I say its value, what hangs there.'],
      scrap: {
        code: 'soup = "Onion"\nprint("SOUP")\nprint(soup)',
        notes: ['One line never changes. The other one changes with whoever stands there.', 'Quotes round the words that stay. None round the name, so Glim goes and looks.', 'print("___")\nprint(___)'],
      },
      deep: 'A name is a tag, and its value hangs right above it. When I read a name without quotes, I go to that tag and take what hangs there tonight. With quotes I never go anywhere, I put up the letters you typed. That is why `print("passenger")` says passenger to everybody.',
      done: 'The baby waved. At me. Did you see that?',
    },
    {
      uses: { '65.name.store': 1, '65.name.show': 0.6, '65.print.lines': 0.3 },
      task: {
        mode: 'stdout',
        checks: [{ setup: 'passenger = "Otto"' }, { setup: 'passenger = "Grandma Bell"' }, { setup: 'passenger = "Nobody"' }, { setup: 'passenger = "Ida and Ada"' }],
        test: christened,
        answers: ['boat = "SOUP"\nprint(passenger)\nprint("SAILS ON")\nprint(boat)', 'boat = "THE SECOND BREAKFAST"\nway = "SAILS ON"\nprint(passenger)\nprint(way)\nprint(boat)'],
        wrong: [
          { code: 'boat = "SOUP"\nprint(passenger)\nprint("SAILS ON")\nprint("boat")', slip: 'puts quotes round boat, so that is what everybody calls her' },
          { code: 'boat = SOUP\nprint(passenger)\nprint("SAILS ON")\nprint(boat)', slip: 'leaves the quotes off her name, so I go looking for a SOUP' },
          { code: '"SOUP" = boat\nprint(passenger)\nprint("SAILS ON")\nprint(boat)', slip: 'has the name tag on the right, and I only tie it on the left' },
          { code: 'print(passenger)\nprint("SAILS ON")\nprint("SOUP")', slip: 'shouts her name and never hangs it up' },
        ],
      },
      ask: 'Attention please. We have a new boat, and nobody named her.',
      job: 'Think of a name for the boat and hang it up with the tag `boat`. Then three lines: the `passenger`, the words `SAILS ON`, and the `boat`.',
      given: { passenger: 'who is sailing tonight' },
      opener: { kind: 'toy', code: 'cat = {{"MILO"|"MILO","PEPPER","SOX"}}\nprint(cat)\nprint("SLEEPS ON")\nprint(cat)', goal: 'SOX\nSLEEPS ON\nSOX', ask: 'Let SOX sleep on SOX.' },
      tell: ['It hangs up once. Every line that says `cat` looks there.', 'The name stands left of the `=`. Its value, what hangs there, stands right.'],
      scrap: {
        code: 'dog = "BISCUIT"\nprint(dog)',
        notes: ['Hang it up before you need it. That is the top line.', 'Left of the `=` the name, right of it the word in its quotes. Never the other way round.', 'boat = "___"\nprint(___)\nprint("___")\nprint(___)'],
      },
      deep: 'The `=` does not ask anything. It tells me to hang something up. First I make what is on the right. Then I tie the name on the left to it. From the next line on, the name works everywhere. When the boat gets another name, you change one line, and every sign below knows.',
      done: "Attention please. That's really her name. It's painted on now.",
    },
    {
      uses: { '65.name.good': 1, '65.name.store': 0.7, '65.name.show': 0.4, '65.print.lines': 0.3 },
      trap: '65.print.text',
      task: {
        mode: 'stdout',
        checks: [{ setup: '' }],
        test: labelled,
        answers: ['lost = "ONE SHOE"\nprint("FOUND")\nprint(lost)\nprint("WHOSE IS")\nprint(lost)', 'left_behind = "A TOOTH"\nquestion = "WHOSE IS"\nprint("FOUND")\nprint(left_behind)\nprint(question)\nprint(left_behind)'],
        wrong: [
          { code: 'print("FOUND")\nprint("ONE SHOE")\nprint("WHOSE IS")\nprint("ONE SHOE")', slip: 'types it twice, so tomorrow you mend it twice' },
          { code: 'shoe = "ONE SHOE"\nprint("FOUND")\nprint(shoe)\nprint("WHOSE IS")\nprint(shoe)', slip: 'names it after tonight, and tomorrow it is an umbrella' },
          { code: 'x = "ONE SHOE"\nprint("FOUND")\nprint(x)\nprint("WHOSE IS")\nprint(x)', slip: 'calls it x, and by tomorrow nobody knows what x was' },
          { code: 'lost thing = "ONE SHOE"\nprint("FOUND")\nprint(lost thing)\nprint("WHOSE IS")\nprint(lost thing)', slip: 'puts a space into the name, so I read two of them' },
        ],
      },
      ask: 'Every night they forget something else on the boat.',
      job: "Think of something they forgot. Hang it up once, with a name that also fits tomorrow's thing. Then the sign looks like this, with yours on it.",
      like: 'FOUND\nONE SHOE\nWHOSE IS\nONE SHOE',
      opener: { kind: 'leap', code: 'Stop = "Ridge"\nprint(stop)', planks: ['Ridge', 'stop', 'Error'], right: 2, why: 'Big S and small s are two names. Nobody hung up a `stop`.', but: ['Ridge has the tag `Stop`, with a big S. That is another name.', 'Without quotes `stop` is a name. I look for it and find nothing.'] },
      tell: ['The next stop is Ridge, a village. Look closely. What lands on the sign?', 'Write a name the same way every time. And pick one that people understand.'],
      scrap: {
        code: 'last_boat = "RIDGE"\nprint(last_boat)',
        notes: ['`shoe` is only true tonight. A word like `thing` or `found` still fits tomorrow.', 'A name has no spaces. I tie two words together with a low line, like last_boat.', '___ = "___"\nprint("FOUND")\nprint(___)\nprint("WHOSE IS")\nprint(___)'],
      },
      deep: 'I do not care what a name means. `soup` may well hold a shoe. But people read it too, tomorrow, when you are asleep. A name has letters, numbers and the low line `_` in it, and it never starts with a number. Big and small letters count. And some words are taken, like `print`.',
      done: 'Attention please. It was mine. I would like it back.',
    },
  ],
  beacon: {
    uses: { '65.name.show': 1, '65.print.lines': 0.6, '65.print.marks': 0.6, '65.print.text': 0.3 },
    task: {
      mode: 'stdout',
      checks: [
        { setup: 'passenger = "Grandma Bell"\nstop = "Ridge"' },
        { setup: 'passenger = "Otto"\nstop = "The Sea Floor"' },
        { setup: 'passenger = "Nobody"\nstop = "Nowhere"' },
        { setup: 'passenger = "Sir Pip"\nstop = "Bed"' },
        { setup: 'passenger = "Tomasz"\nstop = "Anywhere"' },
      ],
      test: lastCall,
      answers: [
        'print("\\"LAST CALL\\"")\nprint(passenger)\nprint()\nprint(stop)\nprint("\\"LAST CALL\\"")',
        'call = "\\"LAST CALL\\""\nprint(call)\nprint(passenger)\nprint()\nprint(stop)\nprint(call)',
      ],
      wrong: [
        { code: 'print("LAST CALL")\nprint(passenger)\nprint()\nprint(stop)\nprint("LAST CALL")', slip: 'forgets the quote marks that go up on the sign' },
        { code: 'print("\\"LAST CALL\\"")\nprint(passenger)\nprint(stop)\nprint("\\"LAST CALL\\"")', slip: 'leaves no empty line between the name and the stop' },
        { code: 'print("\\"LAST CALL\\"")\nprint("passenger")\nprint()\nprint("stop")\nprint("\\"LAST CALL\\"")', slip: 'puts quotes round both names and calls nobody at all' },
      ],
    },
    ask: 'Last boat of the night. Call every one of them. By name.',
    job: 'What do you shout when the last boat leaves? Put it on top and at the bottom, with quote marks, like on this sign. `passenger` and `stop` change every night.',
    like: '"LAST CALL"\n{passenger}\n\n{stop}\n"LAST CALL"',
    given: { passenger: 'who has to hurry now', stop: 'where they want to go' },
    queue: { who: ['a grandmother, running', 'the diver, dry now', 'still under that blanket', 'a knight in slippers', 'a man in uniform'], grumble: "I'd like to hear my own name, please." },
    done: 'That last one. Say it again. Slowly.',
  },
  another: { code: 'call = "\\"LAST CALL\\""\nprint(call)\nprint(passenger)\nprint()\nprint(stop)\nprint(call)', line: 1, says: 'Hung up once. So I only have to get those marks right once.' },
  returns: [
    {
      uses: { '65.name.show': 1, '65.print.text': 0.4, '65.print.lines': 0.3 },
      who: 'A flower seller',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'you = "Rosa"\nme = "Ben"', want: 'DEAR\nRosa\nYOURS\nBen' },
          { setup: 'you = "Mr Finch"\nme = "The Cat"', want: 'DEAR\nMr Finch\nYOURS\nThe Cat' },
          { setup: 'you = "Me"\nme = "You"', want: 'DEAR\nMe\nYOURS\nYou' },
          { setup: 'you = "Aunt Lin"\nme = "All Nine Of Us"', want: 'DEAR\nAunt Lin\nYOURS\nAll Nine Of Us' },
        ],
        answers: ['print("DEAR")\nprint(you)\nprint("YOURS")\nprint(me)'],
        wrong: [
          { code: 'print("DEAR")\nprint(me)\nprint("YOURS")\nprint(you)', slip: 'has the two names the wrong way round, so they write to themselves' },
          { code: 'print("DEAR")\nprint("you")\nprint("YOURS")\nprint("me")', slip: 'puts quotes round both names, so every card says you and me' },
          { code: 'print("DEAR")\nprint(you)\nprint(YOURS)\nprint(me)', slip: 'forgets the quotes on `YOURS`, so I go looking for it' },
        ],
      },
      ask: 'The cards went out with the wrong names. There was shouting.',
      job: 'Four lines on a card: `DEAR`, then the name in `you`, then `YOURS`, then the name in `me`.',
      given: { you: 'who gets the flowers', me: 'who sends them' },
      done: 'No shouting today. One of them even cried.',
    },
    {
      uses: { '65.name.store': 1, '65.name.good': 0.4, '65.name.show': 0.6, '65.print.lines': 0.4 },
      who: 'A boy selling papers',
      task: {
        mode: 'stdout',
        checks: [{ setup: '' }],
        test: shouted,
        answers: ['news = "MOON STILL THERE"\nprint(news)\nprint("EXTRA")\nprint(news)\nprint("EXTRA")\nprint(news)', 'headline = "GULL STEALS HAT"\nshout = "EXTRA"\nprint(headline)\nprint(shout)\nprint(headline)\nprint(shout)\nprint(headline)'],
        wrong: [
          { code: 'print("MOON STILL THERE")\nprint("EXTRA")\nprint("MOON STILL THERE")\nprint("EXTRA")\nprint("MOON STILL THERE")', slip: 'paints the same headline three times' },
          { code: 'news = "MOON STILL THERE"\nprint("news")\nprint("EXTRA")\nprint("news")\nprint("EXTRA")\nprint("news")', slip: 'puts quotes round the name, so he shouts news, news, news' },
          { code: 'news = "MOON STILL THERE"\nprint(news)\nprint("EXTRA")\nprint(news)', slip: 'stops after two' },
        ],
      },
      ask: 'I shout the same thing all night. And paint costs money.',
      job: 'Think of a headline and write it down only once. Then show it three times, with `EXTRA` on a line of its own in between.',
      done: 'I sold one. To my mother. She wanted to help.',
    },
    {
      uses: { '65.name.show': 1, '65.print.text': 0.7, '65.print.lines': 0.3 },
      who: 'A cook with jars',
      task: {
        mode: 'stdout',
        checks: [
          { setup: 'salt = "sugar"\nsugar = "salt"', want: 'salt\nsugar\nsugar\nsalt' },
          { setup: 'salt = "salt"\nsugar = "sand"', want: 'salt\nsalt\nsugar\nsand' },
          { setup: 'salt = "one spoon"\nsugar = "salt"', want: 'salt\none spoon\nsugar\nsalt' },
          { setup: 'salt = "nothing"\nsugar = "ants"', want: 'salt\nnothing\nsugar\nants' },
        ],
        answers: ['print("salt")\nprint(salt)\nprint("sugar")\nprint(sugar)'],
        wrong: [
          { code: 'print("salt")\nprint("salt")\nprint("sugar")\nprint("sugar")', slip: 'reads both labels twice and never opens a jar' },
          { code: 'print("salt")\nprint("sugar")\nprint("sugar")\nprint("salt")', slip: 'types what is in there tonight, and tomorrow there are ants' },
          { code: 'print(salt)\nprint("salt")\nprint(sugar)\nprint("sugar")', slip: 'says what is inside before it reads the label' },
        ],
      },
      ask: 'Every jar has a label. Not one of them is true.',
      job: 'Four lines: the word `salt`, then what really hangs in `salt`, then the word `sugar`, then what really hangs in `sugar`.',
      given: { salt: 'what the salt jar holds', sugar: 'what the sugar jar holds' },
      done: 'That explains the cake. And the faces.',
    },
  ],
}
