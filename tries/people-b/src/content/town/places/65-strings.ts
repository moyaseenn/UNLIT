import type { Place } from '../../town'

export const place: Place = {
  id: '65-strings',
  name: 'Radio Tower',
  kind: 'radio tower',
  features: ['a stack of old loudspeaker horns', 'a wire strung to the end of the pier', 'a chair on the roof facing the sea'],
  alive: 'rings of light climb the mast and the horns hum',
  gift: 'line',
  owner: { name: 'Nura', look: { build: 'old', head: 'headscarf', extra: 'glasses', portrait: 'nura' }, habit: 'ends everything she says with Over, like a radio' },
  idea: 'Make a sign say words',
  pays: { code: 'trail = "HELLO"', says: 'Your lamp can leave words behind you now.' },
  arrive: 'Five dead bulbs and nobody to talk to. Over.',
  lit: 'They are all answering. Every ship. Over and out.',
  floors: [
    {
      task: { mode: 'stdout', frame: 'print("«     »")', any: true, checks: [{ want: 'HELLO' }], answers: ['print("HELLO")'] },
      ask: 'Say something. Anything. The ships might still be listening. Over.',
      job: 'Type a word between the quotes, then press Enter.',
      opener: { kind: 'none' },
      tell: ['I am Glim. I say whatever is between the quotes.'],
      scrap: { code: 'print("READY")', notes: ['Type between the two quote marks.', 'Any word will do. Yours, if you like.', 'print("___")'] },
      deep: '`print` is an order. It means put this on the sign. The quotes show me where the words start and where they stop, so they never go up themselves. What you type between them goes up letter by letter, exactly as you typed it.',
      done: 'First word out of this harbour since the moths. Over.',
    },
    {
      task: {
        mode: 'stdout',
        checks: [{ want: 'SALTWICK' }],
        answers: ['print("SALTWICK")'],
        wrong: [
          { code: 'print(SALTWICK)', slip: 'leaves the quotes off, so I go looking for a name' },
          { code: 'print("Saltwick")', slip: 'uses small letters where the sign has capitals' },
          { code: '"SALTWICK"', slip: 'has the words but no order to print them' },
        ],
      },
      ask: 'A ship flashed back. It says, who are you? Over.',
      job: 'Make the sign say `SALTWICK`. The whole line is yours this time.',
      opener: { kind: 'leap', code: 'print("TEA")', planks: ['"TEA"', 'TEA', 'print'], right: 1, why: 'Quotes mark the ends of the words. They never go up.' },
      tell: ['Read the line. What lands on the sign?', 'Quotes open and close. I need both.'],
      scrap: {
        code: 'print("READY")',
        notes: ['The order comes first. The words go inside its parentheses.', 'Two quotes, two parentheses. I always forgot the last one.', 'print("___")'],
      },
      deep: 'A line has two parts here. `print` says what to do. The parentheses hold what to do it with. Text always wears quotes, so I can tell your words from my orders. Capitals matter. I copy, I never tidy up.',
      done: 'They lit a lamp. Somebody is really out there. Over.',
    },
    {
      task: {
        mode: 'stdout',
        checks: [{ want: 'ROCKS\nGO WEST' }],
        answers: ['print("ROCKS")\nprint("GO WEST")'],
        wrong: [
          { code: 'print("GO WEST")\nprint("ROCKS")', slip: 'has the two lines the wrong way round' },
          { code: 'print("ROCKS GO WEST")', slip: 'puts everything on one line' },
        ],
      },
      ask: 'They are heading for the rocks. Tell them which way. Over.',
      job: 'Two lines on the sign: `ROCKS` on top, `GO WEST` under it. One `print` for each.',
      opener: {
        kind: 'carry',
        code: 'print("SUN")\nprint("RAIN")\nprint("WIND")',
        stops: [
          { line: 1, pick: 'road' },
          { line: 2, pick: 'value', wrong: ['SUN', 'WIND'] },
        ],
      },
      tell: ['Carry me through. Top line first.', 'Every print starts a new line on the sign.'],
      scrap: {
        code: 'print("SUN")\nprint("RAIN")',
        notes: ['Press Enter at the end of a line to start another.', 'One print, one line. The top one goes up first.', 'print("___")\nprint("___")'],
      },
      deep: 'A program is a list of orders, one on each line. I start at the top and take them in turn. I never skip ahead and never look back unless a line tells me to. So the order you write them in is the order they happen.',
      done: 'They turned. You just moved a ship. Over.',
    },
  ],
  beacon: {
    task: {
      mode: 'stdout',
      checks: [{ want: 'WE\nARE\nHERE' }],
      answers: ['print("WE")\nprint("ARE")\nprint("HERE")'],
      wrong: [
        { code: 'print("WE ARE HERE")', slip: 'puts all three words on one line' },
        { code: 'print("WE")\nprint("ARE")\nprint(HERE)', slip: 'forgets the quotes on the last word' },
      ],
    },
    ask: 'Now the big one. Tell the whole sea. Over.',
    job: 'Three lines on the sign: `WE`, `ARE`, `HERE`.',
    done: 'Shh. Listen.',
  },
  returns: [
    {
      who: 'A tea seller',
      task: { mode: 'stdout', checks: [{ want: 'TEA, HOT\nNO SUGAR LEFT' }], answers: ['print("TEA, HOT")\nprint("NO SUGAR LEFT")'], wrong: [{ code: 'print("TEA", "HOT")\nprint("NO SUGAR LEFT")', slip: 'lets the comma out of the quotes, so it never goes up' }] },
      ask: 'My board should say what I say. Comma and all.',
      job: 'Two lines: `TEA, HOT` and under it `NO SUGAR LEFT`.',
      done: 'You even got the comma. Have a cup.',
    },
    {
      who: 'A man up a ladder',
      task: { mode: 'stdout', checks: [{ want: "DON'T\nTOUCH" }], answers: ['print("DON\'T")\nprint("TOUCH")'], wrong: [{ code: "print('DON'T')\nprint(\"TOUCH\")", slip: 'ends the text early at the apostrophe' }] },
      ask: 'People keep checking the wet paint with their hands.',
      job: "Two lines: `DON'T` and under it `TOUCH`. Mind the apostrophe.",
      done: 'Three handprints today. Down from thirty.',
    },
    {
      who: 'A ship captain',
      task: '65-strings/b7',
      ask: 'Every call starts and ends the same way. Harbour law.',
      job: '`call` is tonight\'s message. Put it between two lines that both say `# AIR`.',
      given: { call: "tonight's message" },
      done: 'Loud, clear and legal.',
    },
  ],
}
