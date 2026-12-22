import type { Place } from '../../town'

export const place: Place = {
  id: '65-files',
  name: 'The Bookbinder',
  kind: 'bookbinder\'s workshop',
  features: ['a tall wooden press with a great screw', 'loose pages hung up to dry like washing', 'a roof that opens like a book lying face down'],
  alive: 'the press turns and the hanging pages stir, one after another',
  gift: 'line',
  owner: { name: 'Lorenz', look: { build: 'tall', head: 'hat', extra: 'apron' }, habit: 'smells a page before he reads it' },
  idea: 'Keep words in a file',
  arrive: 'Mm. Glue, dust, rain. Ah. The rain is you.',
  lit: 'Smell that. Warm paper. And people, reading it.',
  floors: [
    {
      task: {
        mode: 'stdout',
        frame: 'with open(«          ») as f:\n    text = f.«      »\nprint("<" + «    » + ">")',
        checks: [
          { setup: '# Memory file note.txt\n"Hi\\nJo"', want: '<Hi\nJo>' },
          { setup: '# Memory file note.txt\n""\n# Shown exactly "<>"', want: '<>' },
          { setup: '# Memory file note.txt\n"A\\n"\n# Shown exactly "<A\\n>"', want: '<A\n>' },
          { setup: '# Memory file note.txt\n" A \\n\\nB "\n# Shown exactly "< A \\n\\nB >"', want: '< A \n\nB >' },
        ],
        answers: [
          'with open("note.txt") as f:\n    text = f.read()\nprint("<" + text + ">")',
          'with open("note.txt") as f:\n    print("<" + f.read() + ">")',
        ],
        wrong: [
          { code: 'with open(note.txt) as f:\n    text = f.read()\nprint("<" + text + ">")', slip: 'leaves the quotes off the name of the file' },
          { code: 'with open("note.txt") as f:\n    text = f.readline()\nprint("<" + text + ">")', slip: 'reads one line and closes the book' },
        ],
      },
      ask: 'A note fell out of this old logbook. Give it covers.',
      job: 'Show `<`, then everything in `note.txt`, then `>`. Keep every space and every line break, and add none of your own. An empty note gives `<>`.',
      opener: {
        kind: 'carry',
        code: 'with open("day.txt", "w") as f:\n    f.write("Sun\\nRain")\nwith open("day.txt") as f:\n    text = f.read()\nprint(text + "!")',
        stops: [
          { line: 4, pick: 'value' },
          { line: 5, pick: 'value' },
        ],
      },
      tell: ['A file is paper with a name. `read` takes in the whole page.', 'Where the lines under `with` end, I close the file again.'],
      scrap: {
        code: 'with open("shop.txt", "w") as f:\n    f.write("milk\\nsalt")\nwith open("shop.txt") as f:\n    text = f.read()\nprint("BUY " + text)',
        notes: ['Your page is already written. Open it and read. No `"w"`.', 'The lines pushed right under `with` can use the file. After them it is shut.', 'with open("___") as f:\n    text = f.___()\nprint("___" + text + "___")'],
      },
      deep: '`open` finds a file by its name, and the name is text, so it wears quotes. `as f` ties a tag to the open page. `f.read()` takes all of it as one text, line breaks included. When the lines under `with` are done, I close the file. What I read stays in its lantern.',
      done: 'Front, back, and something in between. That is a book.',
    },
    {
      task: '65-files/1',
      ask: 'The old lamplighter\'s logbook. A light on every line. How many red?',
      job: 'Count the lines in `lights.txt` that say exactly `RED` once the spaces and line breaks at their ends are gone. `red` and `RED!` do not count. Show how many.',
      opener: {
        kind: 'toy',
        code: 'with open("a.txt", "w") as f:\n    f.write("CAT\\nDOG\\nCAT")\nn = 0\nwith open("a.txt") as f:\n    for line in f:\n        if {{line|line,line.strip()}} == {{"OWL"|"OWL","DOG","CAT"}}:\n            n += 1\nprint(n)',
        goal: '2',
        ask: 'Make it count both cats.',
      },
      tell: ['A file can hand me one line at a time.', 'Each line brings its line break along. Only the last may have none.'],
      scrap: {
        code: 'with open("pets.txt", "w") as f:\n    f.write(" Cat\\nOx\\n")\nwith open("pets.txt") as f:\n    for line in f:\n        print(line.strip())',
        notes: ['Fifty years of lights. Nobody ever asked to see it. Start the count before you open the book.', 'There is a line break at the end that nobody can see. `strip` takes it off.', 'count = 0\nwith open("___") as f:\n    for line in ___:\n        if line.___() == "___":\n            count += 1'],
      },
      deep: 'An open file works in a `for` loop, and each time round I get the next line. The line break at its end comes too, so `line == "RED"` says False although it looks right. `strip()` takes off the break and any spaces around the word. Show the count once, after the loop.',
      done: 'Red meant stay in. Even the ink smells cross.',
    },
    {
      task: '65-files/2',
      ask: 'The logbook is mended. I want people here to see it.',
      job: 'Each line of `guests.txt` is a guest. Trim it, and skip it if nothing is left. Save the names in order to `list.txt` with `|` between them. Then open `list.txt` again and show it.',
      opener: {
        kind: 'leap',
        code: 'with open("a.txt", "w") as f:\n    f.write("tea")\nwith open("a.txt", "w") as f:\n    f.write("bun")\nwith open("a.txt") as f:\n    print(f.read())',
        planks: ['teabun', 'tea\nbun', 'bun'],
        right: 2,
        why: 'Opening with `"w"` empties the page before I write a word.',
        but: ['`"w"` does not go on behind the old words. It starts an empty page.', 'The tea was gone before I wrote the bun.'],
      },
      tell: ['With `"w"` I open a page to write on it.', 'Whatever was on that page is gone. I do not ask first.'],
      scrap: {
        code: 'pets = ["Rex", "Bo"]\nwith open("tag.txt", "w") as f:\n    f.write(" and ".join(pets))\nwith open("tag.txt") as f:\n    print(f.read())',
        notes: ['Three times paper. Read the guests, write the list, read the list.', 'Shut one before you open the next. Ink needs a moment to dry.', 'with open("___", "w") as f:\n    f.write("___".join(names))\nwith open("___") as f:\n    print(f.___())'],
      },
      deep: '`write` puts exactly the text you give it on the page and adds nothing, not even a line break. So build the whole line first with `join` and write it once. The page is only safe when the file is closed, and that happens when the lines under `with` end. After that I can open it and read.',
      done: 'If the lamp goes out tonight, they are still invited.',
    },
  ],
  beacon: {
    task: '65-files/b5',
    ask: 'They come to see it and bring stamps. Mostly the same ones.',
    job: 'Each line of `stamp.txt` is a stamp code, or empty, or only spaces. Trim them. Save each code once to `album.txt`, in `sorted` order, one space between. Then open `album.txt` again and show it.',
    done: 'An album. It smells of forty different kitchens.',
  },
  returns: [
    {
      who: 'A van driver',
      task: '65-files/b4',
      ask: 'I add up until the note says close. Then home.',
      job: 'Add up the numbers in `van.txt`, one a line, some below zero. Stop at the first `CLOSE`, or at the end. Ignore blank lines, and spaces at the ends. Show the total, or `0`.',
      done: 'Seven. Home.',
    },
    {
      who: 'A jukebox mender',
      task: '65-files/b2',
      ask: 'Somebody pressed a button. Now it wants to know which song.',
      job: 'The first line of `mix.txt` is a number. Song 1 is on the line below it, then song 2, and so on. Show the song with that number, trimmed, or `missing` if there is none.',
      done: 'Is that the slow one? Mind my feet, then.',
    },
    {
      who: 'A poet',
      task: '65-files/b3',
      ask: 'I read it backwards by mistake. For once, people stayed.',
      job: 'Save the lines of `poem.txt` to `flip.txt`, last line first, with `/` between them. Keep blank lines, and any spaces at the ends of a line. Then open `flip.txt` again and show it.',
      done: 'Oh. Now it rhymes with nothing at all. Beautiful.',
    },
  ],
}
