"""Puts what people type into the gaps by mistake into the first floors of my houses."""
import re, sys, json
F = {}
F['66-indices'] = [
  (['', '1'], 'takes everybody from there on, so nobody gets to rest'),
  (['', '3'], 'steps over two people each time, not one'),
  (['', '0'], 'takes steps of 0, and that goes nowhere'),
  (['0', ''], 'never looks at the shift, so the same people pull all night'),
  (['shift + 1', ''], 'starts one place too high, as if the bottom one were number 1'),
  (['', 'shift'], 'steps by the shift, and on some nights that is a step of 0'),
  (['2', 'shift'], 'has the two the wrong way round, and a step of 0 goes nowhere'),
]
F['66-cost'] = [
  (['0', '', ''], 'adds 0 for every knock, so none of them counts'),
  (['door', '', ''], 'adds whoever lives there to a number, and a name is no number'),
  (['count', '', ''], 'doubles the count, and twice nothing is still nothing'),
  (['', 'door != name', ''], 'stops at the first door that is not the right one'),
  (['', 'name in doors', ''], 'asks if the name lives here at all, so the first door is enough'),
  (['', 'name == doors', ''], 'compares one name with the whole row, and that never fits'),
  (['', 'doors == name', ''], 'compares one name with the whole row, and that never fits'),
  (['', 'count == name', ''], 'compares a number with a name, and those two are never the same'),
  (['', '', 'continue'], 'finds the door and goes on knocking'),
  (['', '', 'pass'], 'finds the door and goes on knocking'),
  (['', '', 'return door'], 'says who lives there, not how many knocks it took'),
]
F['66-sets'] = [
  (['set(heard)', 'heard'], 'takes all of them away from the different ones, and ends below 0'),
  (['', 'heard'], 'takes a number away from itself, so nothing is left'),
  (['set(heard)', ''], 'throws the doubles out on both sides, so nothing is left'),
  (['', 'set'], 'asks how big `set` itself is, and nobody has put anything in it'),
]
F['66-functional'] = [
  (['', 's >= 2'], 'lets a sack of exactly 2 in, and that one is empty'),
  (['', 's < 2'], 'keeps what is lighter than an empty sack, and nothing is'),
  (['', 's - 2 > 2'], 'wants more than 2 of sand, so a light sack is left out'),
  (['', 'sacks > 2'], 'asks about the whole row of sacks, not about one sack'),
  (['sacks - 2', ''], 'takes 2 from the whole row of sacks, not from one sack'),
  (['2', ''], 'writes down what an empty sack weighs, not the sand'),
  (['s > 2', 's - 2'], 'has the two the wrong way round, so the list only says True'),
]
F['66-json'] = [
  (['text', ''], 'leaves the label folded up, and writing has no `get`'),
  (['json.load(text)', ''], 'uses `load` without the s, and that one only unpacks files'),
  (['json.dumps(text)', ''], 'packs the label in once more, when it should be unpacked'),
  (['json(text)', ''], 'calls the whole box of tools, and the tool in it is `loads`'),
  (['', 'text.get'], 'goes back to `text`, though the unpacked one is called `label`'),
  (['', 'label'], 'calls the label like a tool, and leaves out `get`'),
  (['', 'json.get'], 'asks the box of tools, not the label'),
]
F['66-classes'] = [
  (['repr', '', ''], 'calls it `repr`, and without the underscores nobody asks for it'),
  (['__init__', '', ''], 'makes a second `__init__`, and that throws the first one away'),
  (['', 'what', ''], 'asks for `what` alone, and a ticket only knows it as `self.what`'),
  (['', '"what"', ''], 'writes the word itself, not the thing that is hanging there'),
  (['', 'self', ''], 'glues the whole ticket onto writing, not what is on it'),
  (['', '', 'hook'], 'asks for `hook` alone, and a ticket only knows it as `self.hook`'),
  (['', '', 'str(hook)'], 'asks for `hook` alone, and a ticket only knows it as `self.hook`'),
  (['', '', 'int(self.hook)'], 'makes a number of a number, and only writing can be glued on'),
]
F['66-containers'] = [
  (['len', '', ''], 'calls it `len`, and without the underscores nobody finds it'),
  (['', 'what', ''], 'adds the label itself, and a word is no number'),
  (['', 'self.jars', ''], 'adds the whole shelf, not what stands behind one label'),
  (['', 'jars[what]', ''], 'asks for `jars` alone, and the shelf only knows it as `self.jars`'),
  (['', 'len(self.jars)', ''], 'adds how many labels there are, again for every label'),
  (['', 'len(what)', ''], 'counts the letters on a label, not the jars'),
  (['', '', 'return what'], 'hands back a label, not how many jars there are'),
  (['', '', 'total'], 'says the number to itself and hands nothing back'),
]
F['66-adt'] = [
  (['push(plate)', '', ''], 'asks a list to `push`, and a list calls that `append`'),
  (['add(plate)', '', ''], 'asks a list to `add`, and only sets know that word'),
  (['insert(0, plate)', '', ''], 'pushes every new plate in at the bottom'),
  (['', '[1]', ''], 'counts up from the bottom, and the top is not always number 1'),
  (['', '[len(self.plates)]', ''], 'looks one place above the top, and there is only air'),
  (['', '', 'pop'], 'points at `pop` without round brackets, so no plate moves'),
  (['', '', 'pop(0)'], 'takes the bottom plate away, and the tower comes down'),
]
F['66-stacks'] = [
  (['found', '', ''], 'waits until something is found, so it never sets off'),
  (['place', '', ''], 'looks at `place`, not at `rooms`, and goes on when none are left'),
  (['', 'rooms[-1]', ''], 'looks at the last room and never takes it off'),
  (['', '', 'room != place'], 'stops at the first room that is not the right one'),
  (['', '', 'place in rooms'], 'asks if the place is still to come, and stops too early'),
  (['', '', 'rooms == place'], 'compares the whole list with one room, and that never fits'),
  (['', '', 'found == place'], 'compares everything it found with one room, and that never fits'),
]
F['66-queues'] = [
  (['had', '', ''], 'looks at who had water, and at the start that is nobody'),
  (['log', '', ''], 'looks at the whole log, and calls somebody when nobody is there'),
  (['word', '', ''], 'looks at the word, and calls somebody when nobody is there'),
  (['', 'waiting.pop(0)', ''], 'takes from the front the way a list does, and this is no list'),
  (['', 'waiting[0]', ''], 'gives the first one water, and nobody ever leaves the line'),
  (['', 'word', ''], 'writes down the word NEXT, not who was in front'),
  (['', 'popleft()', ''], 'calls `popleft` and does not say whose line it is'),
  (['', 'waiting.popleft', ''], 'points at `popleft` without round brackets, so nobody moves'),
  (['', '', 'appendleft(word)'], 'lets every new one push in at the front'),
  (['', '', 'append(log)'], 'puts the whole log in line, not the one who came'),
]
F['66-links'] = [
  (['head is None', '', ''], 'only walks when there is nowhere to go, so it never sets off'),
  (['links', '', ''], 'asks if there are rings at all, and walks off the end'),
  (['links[head] is not None', '', ''], 'stops when nothing comes after, so the last ring is missing'),
  (['', '', 'head + 1'], 'goes to the next ring on the wall, not along the chain'),
  (['', '', 'links[head + 1]'], 'looks up the ring next door, not this one'),
  (['', '', 'links'], 'takes all the rings at once, not the one that comes next'),
]
F['66-linked'] = [
  (['a.next', '', ''], 'gives `c` what `a` is holding, and that is nobody yet'),
  (['a.name', '', ''], 'gives it a written name to hold, not a lamp'),
  (['', 'b.next', ''], 'lets `b` hold itself, and `a` holds nobody'),
  (['', 'a', ''], 'gives lamp `b` a second name, and nobody holds anybody new'),
  (['', '', 'a'], 'goes to the same lamp every time, for ever'),
  (['', '', 'next'], 'says `next` and not whose, so I do not know where to go'),
  (['', '', 'here.name'], 'goes to the name of a lamp, not to the next lamp'),
]
F['66-nodes'] = [
  (['', 'head', ''], 'hooks the first car on at the back, so the train is a circle'),
  (['', 'car.data', ''], 'gives the new car a load to pull, not a car'),
  (['spot', '', ''], 'goes on as long as there is a `spot`, even past the last car'),
  (['head is not None', '', ''], 'asks about the first car, so it walks on past the last one'),
  (['', '', 'car'], 'stays at the same car, for ever'),
  (['', '', 'next'], 'says `next` and not whose, so I do not know which car'),
]
F['66-binary'] = [
  (['first + last // 2', '', ''], 'halves only `last`, because `//` goes before `+`'),
  (['(first + last) / 2', '', ''], 'comes out between two steps, and nobody can stand there'),
  (['size // 2', '', ''], 'calls the middle of the whole stair, every single time'),
  (['last // 2', '', ''], 'halves `last` and forgets where the rest begins'),
  (['(last - first) // 2', '', ''], 'halves what is left, and forgets to add where it begins'),
  (['', 'mid', ''], 'keeps the middle in, so I can ask about it for ever'),
  (['', '', 'mid'], 'keeps the middle in, though it was called already'),
  (['', 'mid - 1', 'mid + 1'], 'has the two the wrong way round, so nothing is ever ruled out'),
  (['', 'first + 1', ''], 'only rules out one step, not the whole half'),
  (['', '', 'last - 1'], 'only rules out one step, not the whole half'),
]
F['66-search'] = [
  (['len(labels) - 1', '', ''], 'starts `hi` on the last drawer, so past the end never comes out'),
  (['labels', '', ''], 'puts the whole wall where the number of drawers belongs'),
  (['ticket', '', ''], 'searches as far as the number on the ticket, not the whole wall'),
  (['', 'mid', ''], 'keeps a drawer that is too small, and asks about it for ever'),
  (['', 'lo + 1', ''], 'only rules out one drawer at a time, and there are a billion'),
  (['', '', 'mid - 1'], 'moves `hi` one too far, past a drawer that could be the one'),
  (['', '', 'hi - 1'], 'only rules out one drawer at a time, and there are a billion'),
  (['', '', 'lo'], 'closes the search at once, though a drawer before it may fit too'),
]
F['66-chains'] = [
  (['i', '', ''], 'hangs up the number of the hook, and tickets cannot hang on a number'),
  (['0', '', ''], 'puts a 0 on every hook, and tickets cannot hang on a number'),
  (['None', '', ''], 'puts nothing on the hook, and nothing has no `append`'),
  (['', 't // hooks', ''], 'uses how often it fits, where what is left over is wanted'),
  (['', 't', ''], 'goes to hook number `t`, and there are not that many'),
  (['', 'hooks', ''], 'goes one past the last hook, because they count from 0'),
  (['', 'hooks % t', ''], 'divides the wrong way round, the hooks by the ticket'),
  (['', '', 't % hooks'], 'hangs up the number of the hook, not the ticket'),
  (['', '', 'tickets'], 'hangs the whole pile up, once for every ticket'),
]
F['66-hashing'] = [
  (['letter', '', ''], 'goes to hole number `letter`, and there are not that many'),
  (['letter // len(holes)', '', ''], 'counts how often it fits, where what is left over is wanted'),
  (['len(holes) % letter', '', ''], 'divides the wrong way round, the holes by the letter'),
  (['0', '', ''], 'starts at hole 0 every time, whatever the letter says'),
  (['', 'spot is None', ''], 'asks about the number of the hole, not about what is in it'),
  (['', 'holes[spot] == 0', ''], 'takes letter number 0 for an empty hole'),
  (['', 'not holes[spot]', ''], 'takes letter number 0 for an empty hole'),
  (['', 'holes[spot] is not None', ''], 'puts the letter where somebody already lives'),
  (['', '', 'spot + 1'], 'walks off the end, because nothing sends it back to hole 0'),
  (['', '', 'spot + 1 % len(holes)'], 'wraps only the 1, because `%` goes before `+`'),
  (['', '', '(letter + 1) % len(holes)'], 'tries the same second hole every time, and never a third'),
  (['', '', 'spot % len(holes)'], 'stays at the same hole, because nothing adds 1'),
]
def q(s): return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
def words(s): return len(re.sub(r'`[^`]*`', 'x', s).split())
for id, fills in F.items():
  for g, s in fills:
    if words(s) > 14: print(id, words(s), s)
if '--write' in sys.argv:
  for id, fills in F.items():
    p = f'src/content/town/places/{id}.ts'
    t = open(p).read()
    if '        fills: [' in t: t = re.sub(r"\n        fills: \[\n(?:          .*\n)*        \],", '', t, count=1)
    i = t.index('frame:'); j = t.index('        wrong: [', i); k = t.index('\n        ],', j) + len('\n        ],')
    block = '\n        fills: [\n' + ''.join(f"          [[{', '.join(q(x) for x in g)}], {q(s)}],\n" for g, s in fills) + '        ],'
    t = t[:k] + block + t[k:]
    open(p, 'w').write(t)
  print('written')
