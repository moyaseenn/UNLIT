import type { Broken, Test } from '../../build'
import type { Place } from '../../town'

const no = (says: string, why?: string): Broken => ({ night: { setup: '' }, says, ...(why && { why }) })

/** Three lines or more, and every one longer than the one above it: something to climb. */
const stairs: Test = async run => {
  const { lines } = await run({ setup: '' })
  if (lines.length < 3) return no(lines.length === 1 ? 'One line so far. Three make stairs.' : `${lines.length || 'No'} lines so far. Three make stairs.`, 'Each `print` makes one line on the sign. So three lines need three of them, one under the other.')
  if (lines.length > 9) return no('That is more than nine lines. The wall ends there.', 'Take out a few of them. Three steps are stairs already.')
  for (const [i, line] of lines.entries()) {
    const long = line.trimEnd().length, above = i ? lines[i - 1]!.trimEnd().length : 0
    if (!long) return no(`Line ${i + 1} of the sign is empty. That is a hole, not a step.`, 'A `print` with nothing to say makes an empty line. Put words into it, or take it out.')
    if (long > 34) return no(`Line ${i + 1} of the sign has ${long} letters. The wall has room for 34.`, 'Take a few words out of that line.')
    if (i && long === above) return no(`Lines ${i} and ${i + 1} of the sign are both ${long} long. That is a floor.`, `Every step sticks out a little more than the one above it. One more letter in line ${i + 1} is enough.`)
    if (long < above) return no(`On the sign, line ${i + 1} is shorter than line ${i}. That step goes down.`, `Put more words into line ${i + 1}, or take some out of line ${i}.`)
  }
  return null
}

/** Who is calling, and under it what they said, with marks round it that you can see. */
const heard: Test = async run => {
  const { out, lines } = await run({ setup: '' })
  if (/\/n|\/"/.test(out)) return no('That slash leans the other way. So I put it up like any letter.', 'I mean the other one, `\\`. On most keyboards it sits right above Enter.')
  if (lines.length < 2) return no('One line so far. Who said it, and what did they say?', 'Two lines need two times `print`. The first one says who. The second one says what, with its quote marks.')
  if (!lines[0]!.trim()) return no('The top line is empty. So who is calling?', 'The first `print` says a name, and the second one says the words.')
  const said = lines.slice(1).join('\n').trim(), marks = said.split('"').length - 1
  // Whoever calls is somebody they made up, so it's asked by that name.
  const who = lines[0]!.trim(), name = who.length < 18 && !/[`"\\]/.test(who) ? `\`${who}\`` : 'the one who calls'
  if (!marks) return no(`No quote marks on the sign. So who says that, ${name} or you?`, 'The quotes around the words stay down here. For the sign, `\\"` goes in front of the words and behind them.')
  if (marks === 1) return no('Only one quote mark on the sign. When do they stop talking?', 'One `\\"` goes in front of the words, and one more behind them.')
  if (!said.startsWith('"') || !said.endsWith('"')) return no('On line 2 of the sign, something stands outside the quote marks.', 'The first thing on that line is `\\"`, and the last thing is `\\"`. The words go in between.')
  return /\w/.test(said) ? null : no('Two quote marks, and nothing between them. What did they say?', 'The words go between the two `\\"`.')
}

/** The call: her name, a breath, something only the two of them know, her name. */
const called: Test = async run => {
  const { lines } = await run({ setup: '' })
  if (lines[0] !== 'NURA CALLING') return no('Line 1 of the sign does not say `NURA CALLING`. So who is?', 'The first `print` says those two words, all in big letters.')
  if (lines.at(-1) !== 'NURA CALLING' || lines.length < 3) return no('The last line of the sign does not say `NURA CALLING`. Is she gone?', 'The call ends the way it began. So the last `print` says the same as the first one.')
  if (lines[1]!.trim()) return no('Under `NURA CALLING` the sign has no empty line. An empty `print()` makes one.', 'Put `print()` on a line of its own, right under the first one.')
  const secret = lines.slice(2, -1).join('\n').trim()
  if (!secret) return no('Nothing between the two calls. What is the secret?', 'Under the empty line goes one more `print`, with your secret in it.')
  if (!secret.startsWith('"') || !secret.endsWith('"') || secret.length < 2) return no('The secret has no quote mark at both ends.', '`\\"` goes right in front of the secret, and `\\"` right behind it. The outer quotes stay where they are.')
  return /\w/.test(secret) ? null : no('Two quote marks and no secret.', 'The words go between the two `\\"`.')
}

/** A question, a wait, and only then the end. */
const joke: Test = async run => {
  const { lines } = await run({ setup: '' })
  const wait = lines.findIndex(l => !l.trim())
  if (!lines.length) return no('Nothing on the sign. It is very quiet here.', 'First a `print` with the question, then an empty one, then a `print` with the end.')
  if (wait < 0) return no('No empty line on the sign. They read the end before they can think.', '`print()` with nothing in it makes an empty line. It goes between the question and the end.')
  if (!wait) return no('It starts with the wait. What are they waiting for?', 'The question comes first, and the empty `print()` under it.')
  return lines[wait - 1]!.trimEnd().endsWith('?') ? null : no('No question mark above the wait. Was that already the end?', 'The line above the empty one is the question, and it ends with `?`.')
}

export const place: Place = {
  id: '65-strings',
  shape: 'climb',
  name: 'Radio Tower',
  kind: 'radio tower',
  features: ['an old wooden radio, three floors high', "grandmother's headphones over the roof", 'a dial that points to towns nobody hears anymore'],
  alive: 'the dial swings round and the tubes on the roof glow one after another',
  gift: 'line',
  owner: { name: 'Nura', look: { build: 'old', head: 'headscarf', extra: 'glasses' }, habit: 'ends everything she says with Over, like a radio' },
  idea: 'Make a sign say your words',
  part: { code: 'print("\\"SQUAWK!\\"")', says: 'Quote marks on the sign, because somebody else is talking.' },
  arrive: 'The moths ate our words. No words, no light. Over.',
  far: 'BED',
  lit: "B. E. D. Bed, she says. That's really her.",
  floors: [
    {
      uses: { '65.print.text': 1 },
      task: { mode: 'stdout', frame: 'print("«     »")', any: true, checks: [{ want: 'HELLO' }], answers: ['print("HELLO")'], fills: [
          [['"HELLO"'], 'has quotes inside the quotes, and one pair is there already'],
          [['print("HELLO")'], 'has a whole line between the quotes, and only your word goes there'],
        ] },
      ask: 'Say something. Anything. The ships might still be listening. Over.',
      job: 'Type a word between the quotes, then press Enter.',
      opener: { kind: 'none' },
      tell: ['I am Glim. I say whatever is between the quotes.'],
      scrap: { code: 'print("READY")', notes: ['Type between the two quote marks.', 'Any word will do. Yours, if you like.', 'print("___")'] },
      deep: '`print` is an order. It means put this on the sign. The quotes show me where the words start and where they stop, so they never go up themselves. What you type between them goes up letter by letter, exactly as you typed it.',
      done: 'First word out of here since the moths. Over.',
    },
    {
      uses: { '65.print.lines': 1, '65.print.text': 0.7 },
      task: {
        mode: 'stdout',
        checks: [{ setup: '' }],
        test: stairs,
        answers: ['print("ME")\nprint("AND NURA")\nprint("AT THE RADIO TOWER")', 'print("I")\nprint("AM")\nprint("MIA")\nprint("WITH A LAMP")\nprint("AND VERY COLD FEET")'],
        wrong: [
          { code: 'print("AT THE RADIO TOWER")\nprint("AND NURA")\nprint("ME")', slip: 'starts with the longest line, so the stairs stand on their head' },
          { code: 'print("ME AND NURA AT THE TOWER")', slip: 'puts all of it into one line, and nobody climbs one step' },
          { code: 'print("ME")\nprint("AND NURA")\nprint(AT THE RADIO TOWER)', slip: 'forgets the quotes on the last line' },
          { code: 'print("ME")\nprint()\nprint("AND NURA")', slip: 'leaves the middle empty, and there you fall through' },
        ],
      },
      ask: 'Something blinked out there. It wants to know who we are. Over.',
      job: 'Say who you are, in three lines or more. One `print` for each line. Every line is longer than the one above it, like stairs.',
      opener: {
        kind: 'carry',
        code: 'print("SOUP")\nprint()\nprint("NO SPOONS")',
        stops: [
          { line: 1, pick: 'road' },
          { line: 3, pick: 'value' },
        ],
      },
      tell: ['Carry me through. I start at the top line.', 'One print, one line. An empty print leaves an empty line.'],
      scrap: {
        code: 'print("CAT")\nprint("CAT ON THE ROOF")',
        notes: ['I always start with a tiny word. It can only get longer from there.', 'Press Enter at the end of a line, then write the next print under it.', 'print("___")\nprint("___")\nprint("___")'],
      },
      deep: 'A program is a list of orders, one on each line. I start at the top and take them one after another. I never skip ahead, and I never go back by myself. So the order you write them in is the order they happen in. Every `print` starts a new line on the sign.',
      done: "They know who we are now. I'd nearly forgotten. Over.",
    },
    {
      uses: { '65.print.marks': 1, '65.print.text': 0.5, '65.print.lines': 0.4 },
      trap: '65.print.text',
      task: {
        mode: 'stdout',
        checks: [{ setup: '' }],
        test: heard,
        answers: ['print("THE ANNA")\nprint("\\"WHO TURNED YOU ON\\"")', 'print("A VERY SMALL BOAT\\n\\"WHERE IS EVERYBODY\\"")', 'print("A BATHTUB")\nprint(\'"I AM LOST AGAIN"\')', 'print("A LOST BOAT")\nprint("\\"WHERE AM I\\"")'],
        wrong: [
          { code: 'print("THE ANNA")\nprint("WHO TURNED YOU ON")', slip: 'leaves the quote marks off, so nobody knows who is talking' },
          { code: 'print("THE ANNA")\nprint(""WHO TURNED YOU ON"")', slip: 'puts marks inside marks, and the words end before they begin' },
          { code: 'print("THE ANNA/n\\"WHO TURNED YOU ON\\"")', slip: 'leans the slash the wrong way, so it goes up on the sign' },
          { code: 'print("THE ANNA")\nprint("\\"WHO TURNED YOU ON")', slip: 'opens the marks and never closes them' },
        ],
      },
      ask: 'They said something back. You have the headphones. Word for word. Over.',
      job: 'Two lines, like on this sign. Who is calling, and what do they say? Their words go up with quote marks. Only you heard them, so you decide.',
      like: 'A LOST BOAT\n"WHERE AM I"',
      opener: { kind: 'toy', code: 'print("TODAY {{-|-,\\n,\\"}}FRESH{{-|-,\\n,\\"}} FISH")', goal: 'TODAY "FRESH" FISH', ask: 'Put FRESH between two quote marks.' },
      tell: ['A backslash `\\` changes what comes after it.', '`\\"` puts a quote mark up. `\\n` starts a new line.'],
      scrap: {
        code: 'print("SHE SAYS \\"SHH\\"")\nprint("ONE\\nTWO")',
        notes: ['Glim thinks the words stop at the second quote mark. Count them.', 'I need that mark for the ends of the words. So the ones for the sign get a backslash.', 'print("___")\nprint("\\"___\\"")'],
      },
      deep: 'Quote marks tell me where the words start and stop. So a quote mark inside the words looks like the end to me. The backslash says that this one belongs to the words. The same backslash in front of an `n` starts a new line. The slash `/` is another key, and that one is a letter like any other.',
      done: 'My sister always said I make these up. Over.',
    },
  ],
  beacon: {
    uses: { '65.print.lines': 1, '65.print.marks': 0.8, '65.print.text': 0.5 },
    task: {
      mode: 'stdout',
      checks: [{ setup: '' }],
      test: called,
      answers: ['print("NURA CALLING")\nprint()\nprint("\\"YOU STILL HAVE MY COAT\\"")\nprint("NURA CALLING")', 'print("NURA CALLING\\n\\n\\"I FED YOUR GULL\\"\\nNURA CALLING")', 'print("NURA CALLING")\nprint()\nprint("\\"YOU OWE ME SOUP\\"")\nprint("NURA CALLING")'],
      wrong: [
        { code: 'print("NURA CALLING")\nprint("\\"YOU STILL HAVE MY COAT\\"")\nprint("NURA CALLING")', slip: 'leaves no empty line, so it all runs together' },
        { code: 'print("NURA CALLING")\nprint()\nprint("YOU STILL HAVE MY COAT")\nprint("NURA CALLING")', slip: 'leaves the quote marks off the secret' },
        { code: 'print("NURA CALLING")\nprint()\nprint("\\"YOU STILL HAVE MY COAT\\"")', slip: 'forgets to say who it was at the end' },
      ],
    },
    ask: 'My sister is out there somewhere. You try calling her. Over.',
    job: 'Four lines, like on this sign. The second one is empty. Between the quote marks goes a secret that only her sister knows. Make one up.',
    like: 'NURA CALLING\n\n"YOU OWE ME SOUP"\nNURA CALLING',
    done: 'Shh. One of them blinks like my sister.',
  },
  another: { code: 'print("NURA CALLING\\n")\nprint(\'"SHUT THE DOOR"\')\nprint("NURA CALLING")', line: 2, says: 'Single quotes outside, so the double ones can stay. Harder to see at night.' },
  returns: [
    {
      uses: { '65.print.lines': 1, '65.print.text': 0.5 },
      who: 'A girl with a joke',
      task: {
        mode: 'stdout',
        checks: [{ setup: '' }],
        test: joke,
        answers: ['print("WHY IS THE MOON PALE?")\nprint()\nprint("IT NEVER SLEEPS")', 'print("WHAT GROWS AT NIGHT?\\n\\nMY SHADOW")'],
        wrong: [
          { code: 'print("WHY IS THE MOON PALE?")\nprint("IT NEVER SLEEPS")', slip: 'leaves no wait, so they read the end first' },
          { code: 'print("IT NEVER SLEEPS")\nprint()\nprint("WHY IS THE MOON PALE?")', slip: 'tells the end first, exactly like she does' },
        ],
      },
      ask: 'I always tell the end first. Nobody laughs.',
      job: 'A joke of your own. First a question that ends in `?`, then an empty line for the wait, then the answer.',
      done: 'They laughed. And at the end this time.',
    },
    {
      uses: { '65.print.marks': 1, '65.print.text': 0.5, '65.print.lines': 0.3 },
      who: 'A fish seller',
      task: {
        mode: 'stdout',
        checks: [{ want: '><(((">\n<")))><' }],
        answers: ['print("><(((\\">")\nprint("<\\")))><")', "print('><(((\">')\nprint('<\")))><')"],
        wrong: [
          { code: 'print("><(((">")\nprint("<")))><")', slip: 'ends the words at the eye, and the tail is left outside' },
          { code: 'print("><(((>")\nprint("<)))><")', slip: 'leaves out the eyes, so two blind fish swim by' },
          { code: 'print("<\\")))><")\nprint("><(((\\">")', slip: 'has the two fish the wrong way round' },
        ],
      },
      ask: "My customers can't read. So the sign has to swim.",
      job: 'Two fish. On top `><(((">`, and under it the one that swims back, `<")))><`.',
      done: 'Sold out. Two people asked for the sign as well.',
    },
    {
      uses: { '65.print.marks': 1, '65.print.text': 0.4 },
      who: 'A painter',
      task: {
        mode: 'stdout',
        starter: 'print("WET/nPAINT")',
        checks: [{ want: 'WET\nPAINT' }],
        answers: ['print("WET\\nPAINT")', 'print("WET")\nprint("PAINT")'],
        wrong: [
          { code: 'print("WET PAINT")', slip: 'takes the slash out and leaves both words on one line' },
          { code: 'print("WET" \\n "PAINT")', slip: 'puts the new line outside the quotes, and there I only see a mess' },
          { code: 'print("WET /n PAINT")', slip: 'gives the slash more room, and it still goes up' },
        ],
      },
      ask: "My sign says slash n. What's a slash n?",
      job: 'Two lines: `WET`, and under it `PAINT`. The line that is there puts up something else. Mend it.',
      done: 'Three handprints today. Down from thirty.',
    },
  ],
}
