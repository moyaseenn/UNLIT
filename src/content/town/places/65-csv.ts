import type { Place } from '../../town'

export const place: Place = {
  id: '65-csv',
  name: 'The Spice House',
  kind: 'spice merchant\'s house',
  features: ['shelves of round jars from floor to roof', 'a chimney shaped like a pepper mill', 'strings of dried oranges across the door'],
  alive: 'the jars warm up in their colours and coloured dust drifts out of the chimney',
  gift: 'fan',
  owner: { name: 'Farida', look: { build: 'small', head: 'headscarf', extra: 'shawl' }, habit: 'describes everybody by how they smell' },
  idea: 'Read rows whose names have commas inside',
  pays: { code: 'import csv\nfor row in csv.reader([\'gold,"up, up"\']):\n    glow = row[0]\n    trail = row[1]', says: 'One row of your own. The comma stays in your trail.' },
  arrive: 'You smell of rope and roof tiles. Come in. Touch nothing.',
  lit: 'There. She smells of the sea. You, of lamp oil.',
  floors: [
    {
      task: {
        mode: 'stdout',
        frame: 'import csv\nwith open("stock.csv", newline="") as f:\n    for row in csv.«         »:\n        print(row[« »] + ":" + row[« »])',
        checks: [
          { setup: '# Memory file stock.csv\n"Pen,07\\nBag,1"', want: '07:Pen\n1:Bag' },
          { setup: '# Memory file stock.csv\n"\\"Tin, blue\\",03"', want: '03:Tin, blue' },
          { setup: '# Memory file stock.csv\n"\\"Bob\\"\\"s\\",K"', want: 'K:Bob"s' },
          { setup: '# Memory file stock.csv\n",0\\nInk,"', want: '0:\n:Ink' },
          { setup: '# Memory file stock.csv\n""', want: '' },
        ],
        answers: [
          'import csv\nwith open("stock.csv", newline="") as f:\n    for row in csv.reader(f):\n        print(row[1] + ":" + row[0])',
          'import csv\nwith open("stock.csv", newline="") as f:\n    for name, code in csv.reader(f):\n        print(code + ":" + name)',
        ],
        wrong: [
          { code: 'import csv\nwith open("stock.csv", newline="") as f:\n    for row in csv.reader(f):\n        print(row[0] + ":" + row[1])', slip: 'has the name first and the code behind it' },
          { code: 'with open("stock.csv") as f:\n    for line in f:\n        row = line.strip().split(",")\n        print(row[1] + ":" + row[0])', slip: 'cuts at every comma, the one inside the quotes too' },
          { code: 'import csv\nwith open("stock.csv", newline="") as f:\n    for row in csv.reader(f):\n        print(row[2] + ":" + row[1])', slip: 'counts from one, and walks off the end of the row' },
        ],
      },
      ask: 'The back shelf first. My sister puts commas in everything.',
      job: 'Each row of `stock.csv` is a name and a code. Show the code, a `:` and the name, one row a line, like `07:Pen`. A comma inside quotes belongs to the name.',
      opener: {
        kind: 'carry',
        code: 'import csv\nwith open("jars.csv", "w") as f:\n    f.write(\'"tea, green",4\\nsalt,9\')\nwith open("jars.csv") as f:\n    for row in csv.reader(f):\n        print(len(row), row[0])',
        stops: [
          { line: 5, pick: 'value' },
          { line: 6, pick: 'value' },
        ],
      },
      tell: ['`csv.reader` cuts every line at its commas. Not inside double quotes, though.', 'The single quotes outside are for me. The double ones go on the page.'],
      scrap: {
        code: 'import csv\nwith open("shoes.csv", "w") as f:\n    f.write(\'"Lee, Su",38\\nBo,41\')\nwith open("shoes.csv") as f:\n    for row in csv.reader(f):\n        print(row[0] + " wears " + row[1])',
        notes: ['Do not cut it yourself. `split` cannot see quotes. `csv.reader` can.', 'Give the reader the open file, not its name. Each row comes out as a list of pieces.', 'import csv\nwith open("___") as f:\n    for row in csv.reader(___):\n        print(row[___] + "___" + row[___])'],
      },
      deep: 'A csv file is rows of text with commas between the pieces. A piece with a comma of its own wears quotes. `csv.reader` takes the quotes off and gives me each row as a list. Every piece is text, so `07` keeps its zero. You may meet `newline=""` after a file\'s name. It leaves the line breaks to csv.',
      done: 'Pens. I was smelling ink and thinking cloves.',
    },
    {
      task: '65-csv/1',
      ask: 'My errand boy smells of oranges. What did his trams cost me?',
      job: 'The first row of `fares.csv` is headings. The others are blank, or a stop and a number of cents. Add up the cents where the stop is exactly `Hall`. Show the total, or `0`.',
      opener: {
        kind: 'leap',
        code: 'import csv\nwith open("pets.csv", "w") as f:\n    f.write("PET,AGE\\nRex,3\\n\\nBo,9")\nwith open("pets.csv") as f:\n    f.readline()\n    for row in csv.reader(f):\n        print(row)',
        planks: ["['PET', 'AGE']\n['Rex', '3']\n['Bo', '9']", "['Rex', '3']\n['Bo', '9']", "['Rex', '3']\n[]\n['Bo', '9']"],
        right: 2,
        why: '`readline` took the headings. A blank row is an empty list, `[]`.',
        but: ['`readline` read the headings already. The loop gets what comes after them.', 'The empty line is a row as well. Nobody told me to skip it.'],
      },
      tell: ['I read one line by itself. Then comes the loop.', 'An empty list has no first piece. Ask me for one and I stop.'],
      scrap: {
        code: 'import csv\nwith open("shoes.csv", "w") as f:\n    f.write("name,size\\nSu,38\\n\\nBo,41")\nwith open("shoes.csv") as f:\n    f.readline()\n    for row in csv.reader(f):\n        if row != []:\n            print(row[0], int(row[1]) + 1)',
        notes: ['Read the headings away before the loop, and leave them lying.', 'A blank row is an empty list. It has no `row[0]`, so ask first.', 'f.___()\nfor row in csv.reader(f):\n    if row != ___ and row[0] == "___":\n        total += ___(row[1])'],
      },
      deep: '`f.readline()` reads one line and moves on, so the reader starts at the row below the headings. A blank row comes out as an empty list, and asking for its first piece stops me. With `and`, I only ask the second question when the first one says True. The cents are text until `int` turns them into a number.',
      done: 'So little. The rest must have gone on oranges.',
    },
    {
      task: '65-csv/2',
      ask: 'My sister again. She wrote every row the wrong way round.',
      job: 'Each row of `raw.csv` has two parts. Write every row to `ready.csv` with the two swapped. `csv.writer` puts the quotes where they belong. Then open `ready.csv` again and show it.',
      opener: {
        kind: 'toy',
        code: 'import csv\nwith open("order.csv", "w", newline="") as f:\n    out = csv.writer(f)\n    out.writerow([{{"tea"|"tea","salt","oil, hot"}}, {{4|1..9}}])\nwith open("order.csv") as f:\n    print(f.read())',
        goal: '"oil, hot",7',
        ask: 'Write down seven jars of hot oil.',
      },
      tell: ['Pieces go in. The writer adds commas, and quotes only where it must.', 'It ends every line itself. `newline=""` tells `open` to keep out of it.'],
      scrap: {
        code: 'import csv\nwith open("shoes.csv", "w") as f:\n    f.write("Su,38\\nBo,41")\nwith open("shoes.csv") as f:\n    rows = list(csv.reader(f))\nprint(rows)\nwith open("count.csv", "w", newline="") as f:\n    out = csv.writer(f)\n    out.writerow(["pairs", len(rows)])',
        notes: ['Read it all into a list first. Then shut it, and start the new page.', 'One `writerow` for each row. What goes in is a list, in the order you want.', 'with open("___", "w", newline="") as f:\n    out = csv.writer(f)\n    for row in rows:\n        out.writerow([row[___], row[___]])'],
      },
      deep: '`list(csv.reader(f))` keeps every row after the file is shut. `csv.writer(f)` is the reader turned round. Hand `writerow` a list of pieces and it adds the commas, the quotes and the line break. Without `newline=""`, some machines add a second break and you get a blank row after each line. Yours may not. Write it anyway.',
      done: 'Good. I will tell her the wind turned them round.',
    },
  ],
  beacon: {
    task: '65-csv/4',
    ask: 'Her boat is in. She wants double of everything. Typical.',
    job: '`bags.csv` starts with headings, then rows of a name and a number, some blank. For each number above 0, write a row to `ship.csv`: name, then twice the number. Open it again and show it.',
    done: 'Cinnamon and commas. Go and open the door for her.',
  },
  returns: [
    {
      who: 'A forest ranger',
      task: '65-csv/b4',
      ask: 'Walkers in, walkers out. I want nobody left in the dark.',
      job: 'Each row of `trail.csv` is a trail and a number to add, some below zero. Show each trail once, in the order `sorted` gives: its name, a space and its total. Keep totals of `0`.',
      done: 'One still up at Pine. That is me.',
    },
    {
      who: 'A chess player',
      task: '65-csv/b2',
      ask: 'Somebody keeps moving the columns. I only want the names.',
      job: 'The first row of `club.csv` is headings. One of them is exactly `name`, not always in the same place. Show what is under it, one a line, exactly as `csv.reader` gives it.',
      done: 'Nia and Fox. Good. Two is all you need.',
    },
    {
      who: 'A film poster painter',
      task: '65-csv/b0',
      ask: 'Paid by the letter, commas too. What do these titles come to?',
      job: 'Each row of `films.csv` is a title and a year. Add up the length of all titles and show it, or `0`. Everything in a title counts, but not the quotes csv puts round it.',
      done: 'Only seven? Somebody tell them to use longer names.',
    },
  ],
}
