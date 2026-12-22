import type { Test } from '../../build'
import { each, nights } from '../../judge.ts'
import type { Place } from '../../town'

/** How often these words stand in the program, in quotes. */
const typed = (code: string, words: string): number => code.split(words).length - 1

/** A boat with a name of its own, hung up once and shown on every ticket. */
const christened: Test = (run, code) =>
  each(run, nights({ passenger: ['Otto', 'Grandma Bell', 'Nobody', 'Ida and Ada'] }), ({ lines, names }, v) => {
    const boat = names.boat?.at(-1)
    if (boat === undefined) return 'Nothing hangs under `boat`. She still has no name.'
    if (typeof boat !== 'string' || !boat.trim()) return 'There is nothing in `boat` that anybody could shout.'
    if (lines[0] !== v.passenger) return lines[0] === 'passenger' ? 'Line 1 says passenger. That is what they all are.' : `Line 1 should be the passenger, and tonight that is ${v.passenger}.`
    if (lines[1] !== 'SAILS ON') return 'Line 2 does not say `SAILS ON`.'
    if (lines[2] === 'boat' && boat !== 'boat') return 'Line 3 says boat. That is what she is, not what she is called.'
    if (lines[2] !== boat) return `Line 3 does not say ${boat}, and that is her name.`
    if (lines.length > 3) return 'More than three lines. The ticket is full.'
    return typed(code, boat) > 1 && 'Her name stands there twice. Rename her, and one of them is wrong.'
  })

/** Something left behind, hung up once, under a name that is still true tomorrow. */
const labelled: Test = async (run, code) => {
  const { lines, names } = await run({ setup: '' })
  const no = (says: string) => ({ night: { setup: '' }, says })
  const thing = lines[1] ?? ''
  if (lines[0] !== 'FOUND') return no('Line 1 does not say `FOUND`.')
  if (!thing.trim() || thing === 'WHOSE IS') return no('Under `FOUND` there is nothing. So what did they find?')
  if (lines[2] !== 'WHOSE IS') return no('Line 3 does not say `WHOSE IS`.')
  if (lines[3] !== thing) return no('The two things are not the same. Did you find two?')
  const name = Object.keys(names).find(n => names[n]!.includes(thing))
  if (!name) return no('It is typed twice and hangs nowhere. Tomorrow you have to change both lines.')
  if (typed(code, thing) > 1) return no('It stands there twice. Tomorrow one of them is wrong.')
  if (name.length < 3) return no(`The label says \`${name}\`. Tomorrow nobody knows what that is.`)
  const same = (a: string, b: string): boolean => a.length > 2 && b.length > 2 && (a.startsWith(b) || b.startsWith(a))
  const words = thing.toLowerCase().split(/\W+/), label = name.toLowerCase().split('_')
  return label.some(l => words.some(w => same(l, w))) ? no(`Tomorrow it is something else, and the label still says \`${name}\`.`) : null
}

/** One headline, hung up once and shouted three times. */
const shouted: Test = async (run, code) => {
  const { lines, names } = await run({ setup: '' })
  const no = (says: string) => ({ night: { setup: '' }, says })
  const news = lines[0] ?? ''
  if (!news.trim()) return no('No headline. What is he shouting?')
  if (lines[1] !== 'EXTRA' || lines[3] !== 'EXTRA') return no('Between two headlines goes `EXTRA`.')
  if (lines[2] !== news || lines[4] !== news) return no('He shouts the same thing three times. These are not the same.')
  if (lines.length > 5) return no('He is still shouting. Three times is enough.')
  if (!Object.values(names).some(v => v.includes(news)) || typed(code, news) > 1) return no('The headline is painted more than once. Paint costs money.')
  return null
}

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
          { setup: 'passenger = "Passenger"', want: 'NOW BOARDING\nPassenger' },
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
          [['', 'Otto'], 'looks for a lantern called Otto, and his name hangs in `passenger`'],
        ],
      },
      ask: 'Attention please. Everybody in this line has a name. Apparently.',
      job: 'Two lines. On top always `NOW BOARDING`. Under it the name of whoever stands there. It hangs in `passenger`, and it changes.',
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
      tell: ['First I hang the word up and tie a name to it.', 'With quotes I say the word. Without, I say its value, what hangs there.'],
      scrap: {
        code: 'soup = "Onion"\nprint("SOUP")\nprint(soup)',
        notes: ['One line never changes. The other one changes with whoever stands there.', 'Quotes round the words that stay. None round the name, so Glim goes and looks.', 'print("___")\nprint(___)'],
      },
      deep: 'A name is a tag on a lantern, and the value hangs inside. When I read a name without quotes, I go to that lantern and take what is in it tonight. With quotes I never go anywhere, I put up the letters you typed. That is why `print("passenger")` says passenger to everybody.',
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
      job: 'Think of a name for the boat and hang it up under `boat`. Then three lines: the `passenger`, the words `SAILS ON`, and the `boat`.',
      given: { passenger: 'who is sailing tonight' },
      opener: { kind: 'toy', code: 'cat = {{"MILO"|"MILO","PEPPER","SOX"}}\nprint(cat)\nprint("SLEEPS ON")\nprint(cat)', goal: 'SOX\nSLEEPS ON\nSOX', ask: 'Let SOX sleep on SOX.' },
      tell: ['One lantern. Every line that says `cat` looks into it.', 'The name stands left of the `=`. Its value, what hangs there, stands right.'],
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
      job: "Choose what they forgot. Hang it up once, under a name that also fits tomorrow's thing. Then show `FOUND`, the thing, `WHOSE IS`, and the thing again.",
      opener: { kind: 'leap', code: 'Stop = "Ridge"\nprint(stop)', planks: ['Ridge', 'stop', 'Error'], right: 2, why: 'Big S and small s are two names. Nobody hung up a `stop`.' },
      tell: ['Look closely. What lands on the sign?', 'To me every name is fine. Pick one that people understand.'],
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
        { setup: 'passenger = "Grandma Bell"\nstop = "Ridge"', want: '"LAST CALL"\nGrandma Bell\n\nRidge\n"LAST CALL"' },
        { setup: 'passenger = "Otto"\nstop = "The Sea Floor"', want: '"LAST CALL"\nOtto\n\nThe Sea Floor\n"LAST CALL"' },
        { setup: 'passenger = "Nobody"\nstop = "Nowhere"', want: '"LAST CALL"\nNobody\n\nNowhere\n"LAST CALL"' },
        { setup: 'passenger = "Sir Pip"\nstop = "Bed"', want: '"LAST CALL"\nSir Pip\n\nBed\n"LAST CALL"' },
        { setup: 'passenger = "Tomasz"\nstop = "Anywhere"', want: '"LAST CALL"\nTomasz\n\nAnywhere\n"LAST CALL"' },
      ],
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
    job: 'Five lines: `"LAST CALL"` with its quote marks on the sign, then the `passenger`, then an empty line, then the `stop`, then `"LAST CALL"` again.',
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
