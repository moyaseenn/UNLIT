/**
 * Every species of moth: one for each kind of slip that needs its own way out.
 *
 * `met: 'code'` species are let out by the player's own mistakes, and explain()
 * can name every one of them. `met: 'street'` species are wrong ideas about how
 * code runs. No program can show those, so they only sit on street puzzles, and
 * streetMoth() says which puzzle brings which one.
 *
 * The wings are drawn from `wings` alone. The seed settles everything the
 * pattern leaves open, so a species looks the same on every laptop.
 */

export type Rarity = 'common' | 'uncommon' | 'rare'
export type WingShape = 'round' | 'long' | 'hook' | 'leaf' | 'fan' | 'swallow'
export type WingPattern = 'eyes' | 'bands' | 'lace' | 'letters' | 'rings' | 'chequers'

export interface Wings {
  shape: WingShape
  /** ground, markings, and the thin bright edge that catches the light */
  colours: [string, string, string]
  pattern: WingPattern
  seed: number
}

export interface Moth {
  id: string
  name: string
  latin: string
  /** the slip in a few words */
  kind: string
  eats: string
  /** two sentences: how to spot it, how to mend it */
  note: string
  rarity: Rarity
  met: 'code' | 'street'
  wings: Wings
}

/** The columns of the list below, in order. */
type Row = [id: string, name: string, latin: string, rarity: Rarity, wings: [WingShape, WingPattern, string, string, string], kind: string, eats: string, note: string]

const CODE: Row[] = [
  // Glim could not read it, or could not go on.
  ['nearly', 'The Nearly', 'Nomen fere', 'common', ['long', 'letters', '#3b2a5c', '#f2c879', '#ffe9b8'], 'a name spelled two ways', 'one letter out of a long name',
    'A name was made with one spelling and used with another. Put the two side by side and compare them letter by letter.'],
  ['bare-word', 'The Bare Word', 'Verbum nudum', 'common', ['leaf', 'letters', '#24485a', '#f6efe0', '#8fd3e8'], 'a word that stands for nothing', 'the quotes around words',
    'A word without quotes is a name, and nothing was ever saved under this one. Put quotes around it if it is text, or give it a value on an earlier line.'],
  ['half-quote', 'The Half Quote', 'Citatio sine fine', 'common', ['hook', 'bands', '#6a2f45', '#f7b7a3', '#ffdfd2'], 'text that never closes', 'every second quote mark',
    'Text opens with a quote and closes with the same kind of quote on the same line. Count the marks, and an odd number means one is missing.'],
  ['curled-quote', 'The Curled Quote', 'Virgula vana', 'rare', ['swallow', 'rings', '#5b4a7d', '#e9d6ff', '#ffffff'], 'quotes that came from a document', 'the straight marks in pasted code',
    'Letters and web pages use quotes that curl, and code knows only the straight ones. Delete each curled mark and type it again on the keyboard.'],
  ['open-gate', 'The Open Gate', 'Porta aperta', 'common', ['round', 'bands', '#1f4d46', '#9fe3c5', '#e6fff4'], 'a bracket without its partner', 'closing brackets, the last one first',
    'Every bracket that opens needs one of the same kind that closes. Count both, and look at the line above too, because that is often where the gate was left open.'],
  ['lost-comma', 'The Lost Comma', 'Comma fugitivum', 'common', ['hook', 'chequers', '#7a4a1e', '#ffd18a', '#fff1d0'], 'a small mark missing from a line', 'marks nobody counts',
    'Things that stand in a row need a mark between each two. Read the line piece by piece, and where two pieces touch, that is the place.'],
  ['loose-end', 'The Loose End', 'Finis absens', 'common', ['long', 'bands', '#2d3f73', '#c4d4ff', '#f3f6ff'], 'a line that never says it is over', 'the last mark on a line',
    'In Python the lines with `if`, `for`, `while` and `def` end with `:`. In Java almost every other line ends with `;`, so look at the end of the line and at the end of the one above.'],
  ['lone-equals', 'The Lone Equals', 'Aequalis solus', 'common', ['round', 'chequers', '#523a1f', '#e8c39a', '#fff3df'], 'saving where asking was meant', 'one half of every `==`',
    'One `=` saves a value under a name. Two of them, `==`, ask if two values are the same, and that is what an `if` needs.'],
  ['leaning-line', 'The Leaning Line', 'Margo inclinata', 'common', ['leaf', 'bands', '#33522b', '#cfe89a', '#f4ffd8'], 'a line that starts in the wrong column', 'the spaces in front of a line',
    'The lines that belong to an `if`, a loop or a function stand 4 spaces further in, all in one column. Put this line under its neighbours and see where it sticks out.'],
  ['oil-and-water', 'Oil and Water', 'Oleum et aqua', 'common', ['round', 'rings', '#20415f', '#e2a94f', '#ffe3ab'], 'text and numbers in one sum', 'sums with quotes in them',
    'A sum needs a number on both sides, and text is no number, even when it is made of digits. Turn it into one with `int()`, in Java `Integer.parseInt()`, or turn the number into text with `str()` and join the two.'],
  ['silent-bell', 'The Silent Bell', 'Campana muta', 'uncommon', ['fan', 'rings', '#5e4a1c', '#f0d774', '#fffbe0'], 'calling something that cannot be called', 'the `*` in front of a bracket',
    'Round brackets after a name mean run it, and only a function can run. Look for a missing `*`, for a function without its `( )`, or for a name that got another value on the way.'],
  ['extra-guest', 'The Extra Guest', 'Hospes inexspectatus', 'common', ['fan', 'eyes', '#6b2b2b', '#f5a26b', '#ffe0c7'], 'the wrong number of values', 'one chair at the table',
    'A function takes one value for each name in its first line, and unpacking needs one name for each value. Count what is given, then count the places for it.'],
  ['ledge-walker', 'The Ledge Walker', 'Ultra finem', 'common', ['long', 'eyes', '#2b2f4a', '#8ea6f0', '#dfe6ff'], 'a place past the end', 'the last place in a row',
    'Places are counted from 0, so five things end at place 4. Print the length and the place on the line before the one that stopped.'],
  ['wrong-key', 'The Wrong Key', 'Clavis aliena', 'uncommon', ['hook', 'eyes', '#4b3a12', '#ffd54f', '#fff6cf'], 'a key that is not there', 'labels inside dictionaries',
    'Asking a dictionary for a key it does not have stops everything. Ask with `in` first, or say what to use instead with `.get(key, 0)`.'],
  ['empty-hand', 'The Empty Hand', 'Manus vacua', 'uncommon', ['swallow', 'lace', '#2f2f3a', '#b9b9cf', '#f5f5ff'], 'nothing, used as if it were something', 'answers that were never given back',
    'Tools like `.append()` and `.sort()`, and functions without `return`, hand back nothing at all. Find the line where the value came from, not the line that needed it.'],
  ['false-number', 'The False Number', 'Numerus falsus', 'uncommon', ['round', 'letters', '#3f1f4f', '#ff9ecb', '#ffe1f0'], 'text that cannot become a number', 'digits with a letter among them',
    '`int()` reads digits and a minus sign and nothing else. Look at the exact text it was given, with every space, point and letter.'],
  ['nobodys-share', "Nobody's Share", 'Pars neminis', 'uncommon', ['leaf', 'chequers', '#402a1a', '#d9a066', '#ffe9cc'], 'dividing by zero', 'the night when nobody came',
    'Ten apples shared by zero people has no answer, so the division stops. Ask if the number is 0 before the line that divides by it.'],
  ['wrong-handle', 'The Wrong Handle', 'Ansa falsa', 'uncommon', ['hook', 'lace', '#234b57', '#7fd1c7', '#e0fffb'], 'a tool this value does not have', 'tool names from other places',
    'Each kind of value has its own tools: lists have `.append()`, text has `.upper()`. Look at the spelling of the tool, then at what kind of value stands in front of the dot.'],
  ['tall-letter', 'The Tall Letter', 'Littera superba', 'common', ['fan', 'letters', '#5a1f3a', '#ffb3c7', '#fff0f4'], 'capitals where small letters belong', 'the difference between `a` and `A`',
    'To the machine `print` and `Print` are two names, and `yes` and `Yes` are two texts. Compare letter by letter and copy the capitals exactly.'],
  ['round-rider', 'The Round Rider', 'Semper iterum', 'common', ['round', 'eyes', '#123c4a', '#48c7e8', '#d5f7ff'], 'a loop that does not stop', 'the line that would have ended the loop',
    'A loop ends when its question turns false, so something inside must change what the question looks at. Follow that one name through a single round and see if it moves.'],
  ['endless-stair', 'The Endless Stair', 'Scala sine fundo', 'uncommon', ['swallow', 'bands', '#251c45', '#a78bfa', '#ece4ff'], 'a function that calls itself for ever', 'the step where it should stop',
    'A function that calls itself needs one case that answers without calling. Every call must also bring the value closer to that case.'],
  ['closed-box', 'The Closed Box', 'Arca clausa', 'uncommon', ['fan', 'chequers', '#1d3b2a', '#77c69b', '#dcffe9'], 'a toolbox that was never opened', '`import` lines',
    'Names like `math` and `random` are boxes of tools, and each one needs an `import` line at the top. Compare the spelling of the box with that line.'],
  ['wrong-jar', 'The Wrong Jar', 'Olla falsa', 'common', ['round', 'lace', '#4a2640', '#e6a4c8', '#ffe8f5'], 'one kind of value where another belongs', 'the labels on jars',
    'A whole number, a decimal, a text and a list are four kinds, and some places take only one. Say what kind each value is, then change the value or change the place.'],
  ['dead-end', 'The Dead End', 'Via nusquam', 'uncommon', ['long', 'lace', '#3a3320', '#cdbb7a', '#fbf4d6'], 'a road that gives nothing back', 'the last `return`',
    'Every road through a function has to reach a `return`. Walk it once with the question true and once with it false, and see where you fall off the end.'],
  ['empty-jar', 'The Empty Jar', 'Olla vacua', 'uncommon', ['leaf', 'lace', '#1f3550', '#9cc4e4', '#eaf6ff'], 'a name used before it has a value', 'first lines like `total = 0`',
    'The name exists, but no line that ran before this one gave it a value. Give it a starting value above the `if` or the loop.'],
  ['locked-drawer', 'The Locked Drawer', 'Scrinium clausum', 'rare', ['fan', 'bands', '#3d2413', '#b87b4b', '#ffd9b3'], 'something this line may not touch', 'keys',
    'A `private` part answers only inside its own class, a `final` one never changes, and `static` code has no object to look into. Ask the object through one of its public methods.'],
  ['unsaid-warning', 'The Unsaid Warning', 'Monitum tacitum', 'rare', ['swallow', 'eyes', '#5c1f1a', '#ff8f6b', '#ffe4d9'], 'a risk nobody mentioned', 'the words `throws` and `catch`',
    'Java wants some errors caught or announced before the program may run. Put the line inside a `try`, or add `throws` to the first line of the method.'],
  ['lookalike', 'The Lookalike', 'Similis non idem', 'uncommon', ['swallow', 'letters', '#2b4141', '#a9e5dd', '#f0fffd'], 'asking if two objects are one object', '`.equals()`',
    'Java\'s `==` and Python\'s `is` ask if two things are the very same one, not if they say the same. Compare Java Strings with `.equals()`, and Python values with `==`.'],
  ['hasty-packer', 'The Hasty Packer', 'Sarcina temeraria', 'uncommon', ['leaf', 'eyes', '#4f3a24', '#e0b98a', '#fff2e0'], 'saving with the wrong things packed', 'the difference between `git add .` and a name',
    'A commit saves exactly what `git add` packed, no more and no less, and in the state it had at that moment. Run `git status` before you save, and read what is packed and what still lies beside it.'],
  ['mumbled-order', 'The Mumbled Order', 'Iussum murmuratum', 'uncommon', ['long', 'letters', '#2f3d2a', '#c3d98f', '#f6ffe0'], 'a command without the right words after it', '`-u`, `--staged` and the names of files',
    'A command alone does the plainest thing it can, and the words after it steer it. Say aloud what the line should do, then look for the word with a dash, or the name, that says it.'],
  ['missing-rung', 'The Missing Rung', 'Gradus absens', 'common', ['fan', 'chequers', '#3f2f52', '#ffc98b', '#fff0dc'], 'a step left out, or one too many', 'one line out of a row',
    'Lay your lines beside the job and give each thing it asks for the line that does it. What is left over on one side is the step that is missing, or the one that has to go.'],
  ['wrong-perch', 'The Wrong Perch', 'Ramus alienus', 'uncommon', ['swallow', 'bands', '#23402f', '#e8a87c', '#ffeede'], 'standing on another branch than you think', 'the name after `On branch`',
    'A commit goes onto the branch you are on, and a merge changes that branch too. Ask `git branch --show-current` where you are, and move with `git switch` before you do anything that lasts.'],
  ['quick-nod', 'The Quick Nod', 'Nutus praeproperus', 'rare', ['round', 'letters', '#4d2a3a', '#ffcfa3', '#fff3e6'], 'a yes or a no given too fast', 'lines that nobody read',
    'Read every line that starts with `+` and work it out with real numbers. Say yes only when the code, its test and the words around them all agree with the job.'],
  ['tangled-thread', 'The Tangled Thread', 'Filum nodosum', 'uncommon', ['hook', 'rings', '#3b1f3f', '#d58ae0', '#fbe6ff'], 'two histories that do not fit together', 'the ends of threads',
    'Two sides changed the same place, or one side has commits the other has not seen, so Git stops and asks. Look at `git status`, bring the two together, then carry on.'],

  // It ran, and the sign said something else.
  ['wide-gap', 'The Wide Gap', 'Spatium vagum', 'common', ['long', 'chequers', '#1b3a4b', '#b5d8e8', '#f0faff'], 'a space too many or too few', 'spaces, one at a time',
    'A comma in `print` puts one space between two things, and `+` puts none. Point at each space in the line you need and ask which piece of code makes it.'],
  ['folded-line', 'The Folded Line', 'Linea plicata', 'common', ['fan', 'lace', '#2a4a2f', '#a8dba8', '#efffef'], 'a line too many or too few', 'line endings',
    'Every `print` ends its own line unless `end` says something else. Count your lines, count the lines of the sign, and find the `print` that makes the difference.'],
  ['shuffler', 'The Shuffler', 'Ordo vagus', 'common', ['swallow', 'chequers', '#45304f', '#f4c95d', '#fff4cf'], 'the right things in the wrong order', 'first, second and third',
    'Lines run from top to bottom, so what is printed first stands first. Put the lines, or the values in them, in the order the sign has.'],
  ['paper-echo', 'Paper Echo', 'Echo chartacea', 'common', ['round', 'bands', '#55343b', '#f0b6b6', '#fff0ee'], 'printing in every round', 'the difference between once and always',
    'A `print` inside a loop runs in every round. Move it below the loop, level with the word `for`, and it runs once, at the end.'],
  ['shouter', 'The Shouter', 'Vox sine dono', 'common', ['fan', 'eyes', '#7a2a1b', '#ffb454', '#fff0c9'], 'printing instead of giving back', 'the word `return`',
    '`print` puts a value on a sign, and `return` puts it in the hand of whoever asked. When a call has to become a value, the function needs `return`.'],
  ['early-bird', 'The Early Bird', 'Avis praecox', 'common', ['hook', 'bands', '#1e4a5f', '#ffe27a', '#fffbe3'], 'leaving before the work is done', 'every round after the first',
    '`return` and `break` end a loop at once. If only the first thing counted, the line that leaves stands one step too far in.'],
  ['miscount', 'The Miscount', 'Paene omnes', 'common', ['leaf', 'rings', '#263a66', '#ffcf6b', '#fff3d1'], 'one too many or one too few', 'either the first or the last, never the middle',
    '`range(5)` gives 0 to 4, and places start at 0. Write down the first and the last number your line really uses and compare them with the ones you need.'],
  ['paper-number', 'The Paper Number', 'Numerus papyraceus', 'common', ['long', 'letters', '#4c4433', '#f3e3b3', '#fffdf2'], 'a number that is only text', 'the sum in `3 + 5`',
    'Text that looks like a number still glues instead of adding, so `"3" + "5"` is `35`. Turn it into a number with `int()` on the line where it arrives.'],
  ['cut-coin', 'The Cut Coin', 'Nummus dimidius', 'common', ['round', 'rings', '#5a3d12', '#f7c548', '#fff2b8'], 'the part after the point, lost or kept', 'halves',
    'In Python `/` keeps the part after the point and `//` cuts it off. In Java two whole numbers always lose it, so one of them has to be a decimal first.'],
  ['forgotten-corner', 'The Forgotten Corner', 'Angulus oblitus', 'common', ['swallow', 'lace', '#1c2b3a', '#6fa8dc', '#dcefff'], 'the odd case nobody thought of', 'zero, one, ties and empty lists',
    'The usual values work and the odd ones do not. Try nothing, one thing, two equal things and a number below zero before you trust a program.'],
  ['twin', 'The Twin', 'Geminus unicus', 'uncommon', ['swallow', 'rings', '#4a1f4f', '#f59ae6', '#ffe5fb'], 'two names on one list', 'copies',
    '`b = a` does not copy a list, it ties a second name to the same one. Write `b = list(a)` before you change it.'],
  ['frozen-answer', 'The Frozen Answer', 'Responsum gelidum', 'common', ['fan', 'rings', '#16405a', '#a6ecff', '#ffffff'], 'one value typed in for every night', 'names, and it leaves the numbers',
    'The first night works because its value was typed into the program. Use the name you were given, because tomorrow it has another value.'],
  ['name-tag', 'The Name Tag', 'Nomen sine re', 'common', ['leaf', 'letters', '#5c4321', '#ffe0a3', '#fff8e6'], 'the word instead of the value', 'values, and it leaves their labels',
    'Quotes mean say exactly this. Take them off and the name gives its value instead.'],
  ['crossed-sign', 'The Crossed Sign', 'Signum transversum', 'common', ['hook', 'chequers', '#1f3d3d', '#ff9f68', '#ffe7d6'], 'a sum that works out something else', 'pluses that should have been something else',
    'The sum was worked out exactly as written, and it is the sum for another question. Do one small night by hand, write down each step and each sign, and lay them beside the line.'],
  ['mirror-wing', 'The Mirror Wing', 'Ala inversa', 'common', ['swallow', 'eyes', '#33265c', '#8fe0d4', '#e6fffb'], 'the right thing the wrong way round', 'left and right',
    'First and last, big and small, `a - b` and `b - a`: two sides have changed places. Put a real value on each side and read the line again.'],
  ['stale-loaf', 'The Stale Loaf', 'Panis hesternus', 'uncommon', ['round', 'chequers', '#4b3320', '#c79a6a', '#f7e3c8'], 'something from the wrong moment', 'whatever was fresh',
    'A line used or showed something before it was changed, or changed it too soon. Walk through line by line and write down what is different after each one.'],
  ['edge', 'The Edge', 'In ipso limine', 'common', ['long', 'rings', '#14313f', '#ff7f66', '#ffe0d8'], 'wrong exactly at the limit', 'the number the limit is made of',
    '`>` leaves the limit itself out and `>=` lets it in. Try your program with exactly the limit, because that is the only place where the two differ.'],
  ['wrong-hinge', 'The Wrong Hinge', 'Cardo falsus', 'common', ['hook', 'eyes', '#3c2a2a', '#d8b4a0', '#fff0e8'], 'a question that opens the wrong road', 'one half of a double question',
    'Put tonight\'s values into the question and answer it yourself, then see which part of it lets the wrong ones through. `and` needs both sides true, `or` needs only one, and each side has to be a whole question.'],
  ['second-question', 'The Second Question', 'Quaestio iterata', 'uncommon', ['fan', 'letters', '#223b2e', '#e4f07c', '#fdffe0'], 'asked again, or never asked', 'the `el` in `elif`',
    'A row of `if` lines asks every question, and `elif` stops at the first yes. Use `elif` when only one answer may win, and put the strictest question first.'],
  ['forgetter', 'The Forgetter', 'Memoria brevis', 'common', ['leaf', 'eyes', '#46203a', '#e58fb0', '#ffe3ee'], 'a total that starts over', 'everything you had so far',
    'A starting value inside the loop is set again in every round, and `=` in place of `+=` throws the old total away. Start it once, above the loop, then add to it.'],
  ['dropped-result', 'The Dropped Result', 'Fructus humi', 'uncommon', ['round', 'lace', '#35461f', '#d3e26a', '#fbffd9'], 'a result nobody saved', 'the left side of `=`',
    '`name.upper()` makes a new text and leaves `name` as it was. Save what comes back, `name = name.upper()`.'],
  ['blank-sign', 'The Blank Sign', 'Tabula rasa', 'common', ['long', 'bands', '#1a1f2b', '#5f6f8f', '#c9d6f2'], 'nothing came out', 'whole lines of light',
    'Everything ran and no `print` did. See that there is one, that the function around it is called, and that the `if` above it was ever true.'],
  ['wrong-hook', 'The Wrong Hook', 'Uncus alienus', 'common', ['hook', 'letters', '#26324d', '#f2a65a', '#ffe8cf'], 'the wrong name, number or item', 'the label next to the right one',
    'The line reached for something real, and it was the thing beside the one it needed. Say in words what each name is, then read the line with those words in it.'],
  ['wrong-room', 'The Wrong Room', 'Intus aut foris', 'common', ['fan', 'bands', '#2c2450', '#ffc3a0', '#fff1e6'], 'a line inside that belongs outside', 'four spaces at a time',
    'How far in a line stands decides when it runs. Ask of each line if it should run in every round, only when the question is true, or once.'],
  ['long-shadow', 'The Long Shadow', 'Umbra fidelis', 'uncommon', ['long', 'eyes', '#1c1c30', '#7c83c9', '#dfe2ff'], 'expecting an old sum to change by itself', 'the moment a value was saved',
    '`total = price * 2` is worked out once, with the price of that moment. If `price` changes later, `total` stays as it was until a line sets it again.'],
  ['side-door', 'The Side Door', 'Ostium laterale', 'rare', ['leaf', 'chequers', '#274060', '#f7e08a', '#fffbe0'], 'the right answer by another way', 'the tool you were meant to try',
    'The answer is right and the way there went around the thing this floor is about. Read the job again for the tool it names.'],
  ['plain-moth', 'The Plain Moth', 'Communis incerta', 'common', ['long', 'lace', '#3a3a3a', '#a8a090', '#efe9dc'], 'something without markings', 'whatever is left',
    'It has no markings, so it could be anything. Take the first night that failed and work it out by hand, line by line, until your value and mine part.'],
]

const STREET: Row[] = [
  ['upstream', 'The Upstream', 'Contra flumen', 'uncommon', ['swallow', 'bands', '#0f3b52', '#7ad0ff', '#e3f6ff'], 'reading from the bottom up', 'the order of lines',
    'Lines run from top to bottom, one at a time, and each one knows only what stands above it. Put a finger on line 1 and move down.'],
  ['sleepwalker', 'The Sleepwalker', 'Ambulat dormiens', 'uncommon', ['round', 'eyes', '#2a2244', '#c8b6ff', '#f4efff'], 'waiting for a function nobody called', 'calls',
    'A `def` teaches a function, and nothing inside it runs until some line calls it. Look further down for the name with round brackets after it.'],
  ['stubborn-scales', 'The Stubborn Scales', 'Libra obstinata', 'uncommon', ['fan', 'chequers', '#3e3413', '#ffe066', '#fffbd6'], 'reading `=` as a fact', 'the old value',
    '`x = x + 1` is an order, not a claim: work out the right side, then save it under the name on the left. Read `=` as becomes.'],
]

const build = (met: Moth['met'], seed: number) => ([id, name, latin, rarity, [shape, pattern, ...colours], kind, eats, note]: Row, i: number): Moth =>
  ({ id, name, latin, kind, eats, note, rarity, met, wings: { shape, colours, pattern, seed: seed + i * 7 } })

export const MOTHS: readonly Moth[] = [...CODE.map(build('code', 11)), ...STREET.map(build('street', 1009))]

const byId = new Map(MOTHS.map(m => [m.id, m]))
/** the one without markings, for everything unknown */
export const PLAIN = byId.get('plain-moth')!
export const mothOf = (id: string): Moth => byId.get(id) ?? PLAIN

/** The species behind each kind of mistake a hunt puzzle can hide (see MOTHS in src/play/puzzles.ts). */
const HUNTED: Record<string, string> = {
  quote: 'name-tag', name: 'nearly', sign: 'crossed-sign', edge: 'edge', count: 'miscount', swap: 'mirror-wing', nest: 'wrong-room', start: 'forgetter',
  lost: 'dropped-result', type: 'paper-number', space: 'wide-gap', case: 'tall-letter', early: 'early-bird', logic: 'wrong-hinge', pick: 'wrong-hook', form: 'lost-comma',
}

/**
 * Which moth sits on a street puzzle. A hunt brings the slip it hides. The other
 * puzzles ask what a program will do, so they bring the wrong idea that the
 * program is likely to catch: one of the street species, or the long shadow,
 * which code can bring as well.
 */
export function streetMoth(puzzle: { kind: string; moth?: string; code?: string }): string {
  if (puzzle.moth) return HUNTED[puzzle.moth] ?? PLAIN.id
  if (puzzle.kind === 'order') return 'upstream'
  const code = puzzle.code ?? ''
  if (/^\s*def /m.test(code)) return 'sleepwalker'
  if (/\b(\w+) = \1\b|[-+*/]=|\+\+/.test(code)) return 'stubborn-scales'
  return 'long-shadow'
}
