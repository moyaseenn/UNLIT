/**
 * Every change to the words of the old lessons, with the reason for it.
 *
 * `rules` are general and run over all words, in order. `edits` are for one
 * place at a time and run first. extract.mjs refuses to write the deck when a
 * rule or an edit no longer matches anything, so nothing here can go stale, and
 * it refuses words that `leftovers` knows from the old game.
 *
 * Words are all that may change. Checks, starters and examples stay exactly as
 * they were, because the answers are proven against them.
 */

import { real } from './git-results.mjs'

// --- where a rule applies ------------------------------------------------------

/** What a player reads while working: not the longer explanations around it. */
const TASK_WORDS = new Set(['name', 'prompt', 'hint', 'checks', 'wrong', 'fault'])
const inTask = ({ field }) => TASK_WORDS.has(field)
const inPrompt = ({ field }) => field === 'prompt'
const inPromptOrLabel = ({ field }) => field === 'prompt' || field === 'checks' || field === 'name'
const inSlip = ({ field }) => field === 'wrong'
/** In these two, kids is the name in the code and not a word. */
const inSlipAboutPeople = ({ field, at }) => field === 'wrong' && at !== '65-variables/b0' && at !== '66-functional/b3'
const inGit = ({ track }) => track === 'git'
const inCode = ({ track }) => track !== 'git'

const GONE = 'the old game is gone, so nobody "gives" values by that name'
const PRINT = 'print is the word for showing text, as in the instruction itself'
const IS = 'a name is its value, which is how the game shows it'
const GOAL = 'players see goals and runs, never checks'
const PLAIN = 'a plainer word says the same'
const WHOLE = 'whole number is what a beginner says'
const CLASS = 'sounded like a classroom'
const READY = 'spoke of a starter or a check instead of the code and the goal'
const TYPED = 'signs in the words have to be the ones on the keyboard'

/**
 * [what to find, what to say instead, why, where].
 * Code between backticks is hidden from rules: `total` looks like `0` to them.
 */
export const rules = [
  // The old game's name.
  [/\bthe order Relay gives them\b/g, 'the order they are given', GONE],
  [/\b(list|function) Relay gives you\b/g, '$1 you are given', GONE],
  [/(^|[.?:] )Relay gives you\b/g, '$1You are given', GONE],
  [/(^|[.?:] |“)Relay[’']s\b/g, '$1The program’s', GONE, inCode],
  [/\bRelay[’']s\b/g, 'the program’s', GONE, inCode],
  [/(^|[.?:] )Relay\b/g, '$1The program', GONE, inCode],
  [/\bRelay\b/g, 'the program', GONE, inCode],
  [/\bThe (?:local )?practice origin\b/g, 'origin', GONE, inGit],
  [/\bis a local practice (?:repository|source)\b/g, 'is a repository on this computer', GONE, inGit],
  [/\bSimulated pull request from ([\w-]+) to main\b/g, '$1 is a pull request for main', PLAIN, inGit],
  [/\bSimulated pull request\./g, 'This is a pull request.', PLAIN, inGit],
  [/\b([Aa]) simulated pull request\b/g, '$1 pull request', PLAIN, inGit],
  [/\bactive branch\b/g, 'current branch', 'the lessons call it the current branch', inGit],

  // Typing.
  [/−/g, '-', TYPED],

  // Printing.
  [/\bDisplay\b/g, 'Show', PRINT, inGit],
  [/\bdisplay(s|ed)?\b/g, 'show$1', PRINT, inGit],
  [/\bDisplay(s|ed|ing)?\b/g, 'Print$1', PRINT, inCode],
  [/\bdisplay(s|ed|ing)?\b/g, 'print$1', PRINT, inCode],

  // Checks.
  [/ than the first check$/g, ' than the first time', GOAL],
  [/\bfrom the (?:first )?check\b/g, 'from the first run', GOAL, inSlip],
  [/\bThe checks? (also )?(?:shows?|reads?|reports?|looks? at)\b/g, 'The goal $1shows', GOAL, inPrompt],

  // Names and what they are.
  [/(`K\d+`) holds\b/g, '$1 has', IS, inPrompt],
  [/\b((?:[Rr]ow|[Ll]ist|[Nn]ode|[Ll]ine|[Aa]rray|[Ss]tring|[Dd]ictionary|[Tt]able|[Ff]ile|[Tt]ext|[Ss]canner|[Tt]ree|[Ss]et|[Mm]ap)\b[^.,]*?) holds\b(?! how)/g, '$1 has', IS, inPrompt],
  [/(`\d+`), which holds (?=the|a|each|one)/g, '$1, ', IS, inPrompt],
  [/(`\d+`), which can hold a value\b/g, '$1, which can be a value', IS, inPrompt],
  [/(`\d+`) can hold (?=any|a value)/g, '$1 can be ', IS, inPrompt],
  [/(`\d+`) holds (?=(?:how|a|an|one|your|its|what|their)\b|the (?:number|coins?|liters|area|floor|meters|most|fewest|tax|trays|km|width|points|minutes|blocks|amount|fuel|cents|wind|side|length|seat)\b)/g, '$1 is ', IS, inPrompt],
  [/(`\d+`) is the (coins|cents|km|liters|points|minutes|meters) in\b/g, '$1 is how many $2 are in', IS, inPrompt],
  [/(`\d+`) is the (coins|cents|km|liters|points|minutes|meters) (?=(?:you|it|the|a|an|one|each|your)\b)/g, '$1 is how many $2 ', IS, inPrompt],
  [/(`\d+`) holds (?=`\d+`)/g, '$1 is ', IS, inPrompt],
  [/(`\d+`) and (`\d+`),? hold (?=how|the|one|two|your|names\b|guest|arrival|them)/g, '$1 and $2 are ', IS, inPrompt],
  [/\b([Pp]air|[Tt]uple)( of strings)?( in `\d+`)? holds\b/g, '$1$2$3 is', IS, inPrompt],
  [/(`\d+`) holds\b/g, '$1 has', IS, inPrompt],
  [/\b(so|now|and) (\w+) holds (?=[-\d["'])/g, '$1 $2 is ', IS],
  [/^(\w+)( now)? holds (?=[-\d["'])/g, '$1$2 is ', IS],

  // Kinds of numbers.
  [/\ban integer (?=(?:bid|change|start time|price|key|row)\b)/g, 'a whole-number ', WHOLE, inTask],
  [/\binteger (?=(?:cents|counts|pair|lists|matrix|matrices|inputs|vector|candidate|eigenvalue|percentages|list|grid|value)\b)/g, 'whole-number ', WHOLE, inTask],
  [/\ban integer\b/g, 'a whole number', WHOLE, inTask],
  [/\bAn integer\b/g, 'A whole number', WHOLE, inTask],
  [/\bintegers\b/g, 'whole numbers', WHOLE, inTask],
  [/\bIntegers\b/g, 'Whole numbers', WHOLE, inPromptOrLabel],
  [/\binteger\b/g, 'whole number', WHOLE, inPrompt],
  [/\ba Boolean\b/g, 'True or False', PLAIN, ({ field, track }) => field === 'prompt' && track !== 'java'],

  // Plainer words.
  [/\bstrictly /g, '', PLAIN, inTask],
  [/\bdistinct\b/g, 'different', PLAIN, inTask],
  [/\bin ascending (order|index order|time order)\b/g, 'in rising $1', PLAIN, inTask],
  [/\bin ascending String order\b/g, 'in A to Z order, capitals first', PLAIN, inTask],
  [/\bPreserve\b/g, 'Keep', PLAIN, inTask],
  [/\bpreserving\b/g, 'keeping', PLAIN, inTask],
  [/\bpreserves\b/g, 'keeps', PLAIN, inTask],
  [/\bRetain\b/g, 'Keep', PLAIN, inTask],
  [/\bretains\b/g, 'keeps', PLAIN, inTask],
  [/\bDiscard\b/g, 'Drop', PLAIN, inTask],
  [/\bdiscard(s?)\b/g, 'drop$1', PLAIN, inTask],
  [/\bdiscarded\b/g, 'dropped', PLAIN, inTask],
  [/\bOmits\b/g, 'Leaves out', PLAIN, inTask],
  [/\bomits\b/g, 'leaves out', PLAIN, inTask],
  [/\bOmit\b(?! zeros| the second)/g, 'Leave out', PLAIN, inTask],
  [/\bthe nonempty list (`\d+`)/g, 'the list $1, which is never empty', PLAIN, inPrompt],
  [/\b(is|are) nonempty\b/g, '$1 never empty', PLAIN, inPrompt],
  [/\b(is|are) nonnegative\b/g, '$1 0 or more', PLAIN, inPrompt],
  [/\bqualifies\b/g, 'fits', PLAIN, inTask],
  [/\bqualify\b/g, 'fit', PLAIN, inTask],
  [/\bqualifying (weights|minutes)\b/g, '$1 that fit', PLAIN, inTask],
  [/\bqualifying (\w+)\b/g, '$1 that fits', PLAIN, inTask],
  [/\bincorrect\b/g, 'wrong', PLAIN, inTask],
  [/\bcorrect\b/g, 'right', PLAIN, inTask],
  [/^Correct (?=lift|format|at zero|negative|estimate)/g, 'Right ', PLAIN, inTask],
  [/\bTrim each line\b/g, 'Take the spaces off both ends of each line', PLAIN, inPrompt],
  [/\bthe supplied (?=input|stream|rate|store|`)/g, 'the ', PLAIN],
  [/\b(a|every) supplied\b/g, '$1 given', PLAIN],
  [/\bmarks this version of the task\b/g, 'marks this version', CLASS, inPrompt],
  [/\bSome tasks call\b/g, 'Some people call', CLASS],
  [/^Run the starter\./g, 'Run the given code.', READY, inPrompt],

  // Words for the player's own age.
  [/\bkid[’']s\b/g, 'child’s', 'nobody calls the player a kid', inPromptOrLabel],
  [/\bKids\b/g, 'Children', 'nobody calls the player a kid', inPromptOrLabel],
  [/\bkids\b/g, 'children', 'nobody calls the player a kid', inPromptOrLabel],
  [/\bkid\b/g, 'child', 'nobody calls the player a kid', inPromptOrLabel],
  [/\bKid\b/g, 'Child', 'nobody calls the player a kid', inPromptOrLabel],
  [/\bkid[’']s\b/g, 'child’s', 'nobody calls the player a kid', inSlipAboutPeople],
  [/\bkids\b/g, 'children', 'nobody calls the player a kid', inSlipAboutPeople],
  [/\bkid\b/g, 'child', 'nobody calls the player a kid', inSlipAboutPeople],
]

// --- CS 065 --------------------------------------------------------------------

const UI = 'the buttons of the old editor are gone'
const FILES = 'said the old game kept the files'
const TWO = 'two readings were possible and only one passed'
const FEE = 'the task never said the fee counts, but one check changes it'
const STEPPING = 'named the old debugger’s buttons'
const TRUTH = 'did not say what to print'
const COUNT = 'a name stood where a number belongs'
const HEADER = 'the header row could be taken for data'
const NOUN = 'display was a noun here, and print would not fit'

/** How a fault hunt ends, now that the stage does the stepping. */
const HUNT = 'Step through the first run, find the first wrong value and fix the line that made it.'
const RATES = '`rates.py` is right, so leave it alone and use both of its numbers.'
const ALONE = 'Each function has to work on its own too.'

const python1 = [
  ['65-strings/0', UI, { swap: [[', then choose Run code.', '.']] }],
  ['65-strings/1', 'code marks and a key press made it look as if the player should type EAST in backticks', {
    prompt: 'Print two lines with two `print` instructions. The first line says EAST and the second says WEST.',
    swap: [['starts another line in the editor.', 'starts another line of the program.']],
  }],
  ['65-strings/2', UI, { swap: [['In the editor, `# Write below` is', '`# Write below` is']] }],
  ['65-strings/7', GONE, { swap: [['Relay supplies it on each run.', 'It is already set for you and can change each run.']] }],
  ['65-first/0', GONE, {
    swap: [
      ['Work out the first check by hand with the values Relay gives you.', 'Work out the first goal by hand with the values you are given.'],
      ['In a task, Relay gives you values like this one.', 'Later, values like this one are already set for you.'],
    ],
  }],
  ['65-first/1', GONE, {
    swap: [
      ['Relay runs your program again with other values, such as 0.', 'Your program runs again with other values, such as 0.'],
      ['Work out the first check by hand before you run.', 'Work out the first goal by hand before you run.'],
    ],
  }],
  ['65-variables/3 65-variables/8', CLASS, { swap: [['Reconcile the cashbox', 'Count the cashbox']] }],
  ['65-types/0', GONE, { swap: [['each time Relay runs your code.', 'each time your code runs.']] }],
  ['65-types/b1', GONE, { swap: [['so Relay gives you `reply` as text.', 'so `reply` is text.']] }],
  ['65-input', PLAIN, { swap: [['A line supplied in advance.', 'A line picked in advance.']] }],
  ['65-input/0', GONE, { swap: [['Here Relay feeds it a scripted reply, a line picked in advance.', 'Here the reply is a line picked in advance.']] }],
  ['65-input/b3', GONE, { swap: [['Relay does not show the replies, so the two prompts stay on one line.', 'The replies do not show on the screen, so the two prompts stay on one line.']] }],
  ['65-input/1', TWO, {
    prompt: 'Read two stops, one reply each. Ask `Route? ` before the first reply and ask nothing before the second. Then finish that same line with the second stop, ` <- ` and the first stop.',
    swap: [
      ['supplies the prompt.', 'is the prompt.'],
      ['The display continues on the same line,', 'This prints on along the same line,'],
    ],
  }],
  ['65-output/4', TWO, {
    prompt: 'Print `host` and `guest` with ` vs ` between them, which has one space on each side. On the next line print `home`, a dash, `away` and an exclamation point, with no spaces. The two scores can be equal, and either can be 0.',
  }],
  ['65-output/b8', IS, { swap: [['`coins` and `points` hold one price in coins and in points.', '`coins` and `points` are the same price, once in coins and once in points.']] }],
  ['65-variables/b5', IS, { swap: [['`pens` holds how many pens, and `each` the coins one pen costs.', '`pens` is how many pens you buy, and `each` is how many coins one pen costs.']] }],
  ['65-types/2', IS, { swap: [['holds a string: True if it does, False if not.', 'is a string: True if it is, False if not.']] }],
  ['65-types/3', TRUTH, {
    swap: [
      ['Display whether `old` and `new` have exactly the same type.', 'Print True if `old` and `new` have exactly the same type, and False if not.'],
      ['A Boolean and an integer count as different types.', 'A True or False value and a whole number count as different types.'],
    ],
  }],
  ['65-types/b6', IS, { swap: [['Two tiles, `a` and `b`, hold two numbers or two strings.', 'The tiles `a` and `b` are two numbers or two strings.']] }],
  ['65-arithmetic/b3', IS, { swap: [['`km2` and `hours2` hold them for the second part.', '`km2` and `hours2` are the same for the second part.']] }],
  ['65-arithmetic/1', 'the reader had to work out that the longer side is the one to square', {
    prompt: 'A square landing pad has sides of length `side`. Each side gets longer by `extra`. Print the area of the bigger square: its new side times itself.',
  }],
  ['65-conversion/3', 'kg in code marks looked like a name', {
    prompt: '`count` and `weight` are strings of digits. Turn both into whole numbers and multiply them. Print the result with the letters kg right after it and no space between.',
  }],
  ['65-booleans/1', TRUTH, {
    prompt: 'Print True if `height` is at least `low` and also less than `high`, and False if not. A height equal to `low` is allowed. A height equal to `high` is too high.',
  }],
  ['65-booleans/2', TRUTH, {
    prompt: 'Print True if a backup rover should go, and False if not. Send one when `lost` or `stuck` is True, unless `safe` is True. A safe rover never needs backup.',
  }],
  ['65-booleans/3', TRUTH, {
    prompt: '`left` and `right` are switches, True when on and False when off. Print True if exactly one of them is on. Print False if both are on or both are off.',
  }],
  ['65-booleans/4', TRUTH, {
    prompt: 'Print True if a coupon is accepted, and False if not. It is accepted when the code in `entered` exactly matches `issued` and the cost in `total` is at least `minimum`.',
  }],
  ['65-booleans/7', TRUTH, {
    prompt: 'A hiker can be lost (`lost_next`), stuck (`stuck`) or already safe (`safe`). Print True if help should go, and False if not. Being lost or stuck calls for help, unless the hiker is safe.',
  }],
  ['65-booleans/8', TRUTH, {
    prompt: 'A car shows a turn with one indicator. `left_next` and `right` are True when lit. Print True if exactly one of them is lit. Print False if both are lit or neither is.',
  }],
  ['65-booleans/b0', TRUTH, { swap: [['Display whether it is a yes.', 'Print True if it is a yes, and False if not.']] }],
  ['65-booleans/b1', TRUTH, {
    prompt: 'A class plan passes when at least half of the class votes yes. `size` is how many children are in the class, and `votes` is how many of them vote yes. Print True if the plan passes, and False if not. Exactly half is enough. Half of 7 is 3.5.',
  }],
  ['65-booleans/b2', TRUTH, { swap: [['Display whether the alarm sounds.', 'Print True if the alarm sounds, and False if not.']] }],
  ['65-booleans/b3', TRUTH, { swap: [['Display whether the festival goes ahead.', 'Print True if the festival goes ahead, and False if it is called off.']] }],
  ['65-booleans/b4', TRUTH, { swap: [['Display whether they make a triangle.', 'Print True if they make a triangle, and False if not.']] }],
  ['65-booleans/b5', TRUTH, {
    prompt: 'You may borrow a book if you owe nothing and have fewer than 5 books out. A library helper may always borrow. `owed` is how many coins you owe, and `books` is how many books you have out. `helper` is True if you are a helper. Print True if you may borrow, and False if not.',
  }],
  ['65-booleans/b6', PLAIN, { swap: [['treats a correct dark lamp as a fault', 'treats a lamp that should be dark as a fault']] }],
  ['65-conditions/0', UI, { swap: [['The editor indents after a colon for you.', 'The space at the start of the line is what puts it inside the if.']] }],
  ['65-loops/1', GONE, { swap: [['When Relay supplies a value, use its name without setting it again.', 'When a value is already set for you, use its name without setting it again.']] }],
  ['65-sequences/b6', COUNT, {
    swap: [['Skip the first `skip` results and display the next `count` as a list. Both counts are zero or more.', '`skip` is how many results to pass over, and `count` is how many to print after those, as a list. Both are zero or more.']],
  }],
  ['65-functions/0', GONE, { swap: [['Relay calls `fare(km, rate)` for you.', '`fare(km, rate)` is called for you.']] }],
  ['65-params/0', GONE, { swap: [['Relay has two versions of `trip_cost`.', 'There are two versions of `trip_cost`.']] }],
  ['65-text/2', TRUTH, { swap: [['Return whether they match.', 'Return True if they match, and False if not.']] }],
  ['65-text/b6', PLAIN, { swap: [['A code `code` holds digits with possible whitespace at the ends.', '`code` is a string of digits, maybe with whitespace at the ends.']] }],
  ['65-format', NOUN, {
    swap: [
      ['Format a display', 'Format a line'],
      ['both are given the same display width?', 'both are given the same width?'],
    ],
  }],
  ['65-tuples/1', IS, { swap: [['`point` holds the pair `(row, column)`.', '`point` is the pair `(row, column)`.']] }],
  ['65-tuples/2', NOUN, { swap: [['but the display shows fruit.', 'but the last line prints fruit.']] }],
  ['65-tuples/1', GONE, { swap: [['Relay checks what your function gives back this way.', 'What your function gives back is compared this way.']] }],
  ['65-functions/b7', IS, { swap: [['The list `counts` holds how many people went through each gate in order.', 'The list `counts` says how many people went through each gate, in order.']] }],
  ['65-library/b1', COUNT, { swap: [['Ana has `ana` tulip bulbs and Ben has `ben`.', '`ana` is how many tulip bulbs Ana has, and `ben` is how many Ben has.']] }],
  ['65-library/b7', COUNT, { swap: [['Each of the `people` pays the same whole number of coins.', '`people` is how many people share them, and each pays the same whole number of coins.']] }],
  ['65-random/4', COUNT, { swap: [['Roll one six-sided die `count` times.', 'Roll one six-sided die as many times as `count` says.']] }],
  ['65-library/1', READY, { swap: [['When the starter has no import,', 'When the code you are given has no import,']] }],
  ['65-files', FILES, { swap: [['Relay uses temporary files in memory.', 'The files here live in memory, so nothing on your computer changes.']] }],
  ['65-files/2', FILES, {
    swap: [
      ['In Relay only the named practice output can change.', 'Here only the file named for writing can change.'],
      ['The display now shows the contents of the new file.', 'The screen now shows the contents of the new file.'],
    ],
  }],
  ['65-files/1', NOUN, { swap: [['The display adds its own line break.', 'Printing adds its own line break.']] }],
  ['65-records/4', PLAIN, { swap: [['A journal is supplied as one string `text`.', 'A journal is one string, `text`.']] }],
  ['65-csv', PLAIN, { swap: [['into one correctly quoted row at a time.', 'into one row at a time, with quotes where they are needed.']] }],
  ['65-csv/0', FILES, { swap: [['Relay offers the CSV reader and writer on memory files.', 'The files here live in memory, so nothing on your computer changes.']] }],
  ['65-csv/1', HEADER, {
    prompt: '`fares.csv` starts with the header row `stop,cents`. Skip that row and any blank rows. Print the sum of the cents, which are whole numbers, for stops named exactly `Hall`. If there are none, print 0.',
  }],
  ['65-csv/1', PLAIN, { swap: [['The reader supplies another row.', 'The reader hands over another row.']] }],
  ['65-csv/2', NOUN, { swap: [['so the display adds none.', 'so this print adds none.']] }],
  ['65-csv/4', HEADER, {
    prompt: '`bags.csv` starts with the header row `name,units`. Skip that row and any blank rows. For each row whose count is above 0, write the name and twice the count to `ship.csv`, in the same order and with no header. Use `csv.writer`, which puts quotes around a field that has a comma. Then open `ship.csv` again and print its text.',
  }],
  ['65-csv/6', HEADER, {
    prompt: '`fares.csv` starts with the header row `stop,cents`. Skip that row and any blank rows. Print the total cents for every stop except the one named exactly `Hall`. If there are none, print 0.',
  }],
  ['65-csv/9', HEADER, {
    prompt: '`bags.csv` starts with the header row `name,units`. Skip that row and any blank rows. Write `name,units` as the first row of `ship.csv`. Then, for each row whose count is above 0, write the name and twice the count, in the same order. Use `csv.writer`, which puts quotes around a field that has a comma. Then open `ship.csv` again and print its text.',
  }],
  ['65-errors/3', TWO, { swap: [['Return `None` if either is not a whole number,', 'Return `None` if `int` cannot read either one as a whole number,']] }],
  ['65-history/0', TRUTH, {
    swap: [['Return whether the two versions differ at all, even by one space or by a capital letter in place of a small one.', 'Return True if the two versions differ at all, even by one space or one capital letter, and False if they are exactly the same.']],
  }],
  ['65-prompts', CLASS, { swap: [['fits the rules for this task.', 'fits the rules.']] }],
  ['65-prompts/0', READY, {
    prompt: 'Read replies until one is a whole number, then stop. Print how many replies before it were not whole numbers. A whole number always comes in the end.',
    swap: [['Relay feeds the shown lines in order.', 'Each `input()` takes the next line, in order.']],
  }],
  ['65-prompts/3', READY, { swap: [['Every check provides both.', 'Both always come in the end.']] }],
  ['65-prompts/5', READY, { swap: [['Every check supplies a valid number eventually.', 'A number always comes in the end.']] }],
  ['65-prompts/8', READY, { swap: [['Every check provides both deposits.', 'Both deposits always come in the end.']] }],
  ['65-files/b1', PLAIN, { swap: [['counts only nonempty lines', 'counts only lines that are not empty']] }],
  ['65-files/b4', PLAIN, { swap: [['Other lines hold signed integers.', 'Every other line is a whole number, maybe with a plus or minus sign.']] }],
  ['65-files/b5', PLAIN, { swap: [['Write distinct codes to `album.txt` in sorted order with one space between them.', 'Write each code once to `album.txt`, in sorted order, with one space between them.']] }],
  ['65-files/b7', IS, { swap: [['Each holds an integer.', 'Each one is a whole number.'], ['display what it holds', 'print what is in it']] }],
  ['65-csv/b4', PLAIN, { swap: [['Display one line per distinct name in sorted order. On each line display the exact name, a space and its total change.', 'Print one line for each name, in sorted order: the exact name, a space and its total change.']] }],
  ['65-random/b7', PLAIN, { swap: [['The names in `names` are distinct.', 'No two names in `names` are the same.']] }],
  ['65-loopctl/b6', PLAIN, { swap: [['checks just the preceding name', 'checks only the name just before']] }],
  ['65-prompts/b7', PLAIN, { swap: [['skips a qualifying zero', 'skips a zero that counts']] }],
  ['65-objects/1', GONE, {
    swap: [['Relay’s `run` calls `use` once for each amount and checks every result and the final level.', 'The ready-made `run` calls `use` once for each amount. The goal shows every result and the final level.']],
  }],
  ['65-objects/2', READY, { swap: [['The check also tests a separate locker.', 'A second locker must not change.']] }],
  ['65-objects2/4', READY, { swap: [['The checks use two jars at once.', 'Two jars are used at once, and neither may change the other.']] }],

  // The debugger workshop.
  ['65-workshop/0', FEE, {
    prompt: `Each ride costs 3. Return a list with \`"ticket"\` and the total as a number, in that order. ${RATES} Step through \`trip(4)\` and compare each amount with what four rides should cost. Find the first wrong value and fix the line that made it.`,
    teach: 'A Python file is a module. `from cafe import snack_cost` brings a function in from cafe.py. Stepping through a program stops before each line runs and follows every call, even into another file. The call stack lists the calls still open. Watch the names inside one call at a time. Look for the first value that differs from your prediction. If the price is wrong before formatting, start in the calculation.',
    swap: [['Step into follows this call with 3 snacks.', 'Python goes into snack_cost with 3 snacks.']],
  }],
  ['65-workshop/1', STEPPING, {
    prompt: `Each bowl costs 4, and each order adds 1 once. Return a list with \`"meal"\` and the total as a number, in that order. ${RATES} There are two mistakes. Look at what goes into each call and what comes back. Fix one, run it again, then find the other.`,
    teach: 'Look at a call from the outside first: what went in and what came back. When what came back is wrong, go inside that call and read it line by line. Guess which line caused the first mismatch. Change one thing, then run it again.',
    swap: [
      ['Step out would return to pack at its next pause.', 'Then Python goes back to pack.'],
      ['Step into would show count as 3 inside box_tag.', 'Inside box_tag, count is 3.'],
      ['Step over would take you straight here. The tag correctly copied the wrong input.', 'The tag copied the number it was given, and that number was already wrong.'],
      ['Rerun with another count to check the rule.', 'Run it with another count to be sure.'],
      ['Step over this line to compare shipped with tag.', 'Compare shipped with the tag that comes back.'],
    ],
  }],
  ['65-workshop/2', STEPPING, {
    prompt: `Each zone costs 5. Add a fee of 2 once for the whole trip. Return a list with \`"rail"\` and the total as a number, in that order. ${RATES} Step through \`train(4)\`, find the first wrong value and fix the line that made it.`,
    teach: 'A loop runs the same line many times, so watch one name at that line on every trip. A breakpoint is a mark that stops the program at a line. A value that is wrong before the loop starts stays wrong on every trip. Test a guess by changing one line and seeing what changed.',
    swap: [['A pause here shows the total so far.', 'total is the sum so far.']],
  }],
  ...[
    ['3', 'Each lamp costs 2. Putting them up costs 6, once per job.', 'light'],
    ['4', 'Each hour costs 6. The whole booking has one fee of 3.', 'session'],
    ['5', 'Each ride costs 7.', 'return_ticket'],
    ['6', 'Each bowl costs 8. Add 3 once per order.', 'return_meal'],
    ['7', 'Each zone costs 9. Add 4 once per trip.', 'return_rail'],
    ['8', 'Each lamp costs 6. Add 8 once per job.', 'return_light'],
    ['9', 'Each hour costs 10. Add 5 once per booking.', 'return_session'],
  ].map(([n, price, label]) => [`65-workshop/${n}`, n === '5' ? FEE : STEPPING, {
    prompt: `${price} Return a list with \`"${label}"\` and the total as a number, in that order. ${RATES} ${ALONE} ${HUNT}`,
  }]),
  ...[
    ['b0', 'Trace the first test. Select the first wrong value and fix it.'],
    ['b1', 'Find the first wrong local in the debugger. Repair the helper.'],
    ['b2', 'Pause on the first wrong local. Repair the file.'],
    ['b3', 'Inspect the first bad value before you repair it.'],
    ['b4', 'Find the earliest wrong value in the trace and patch it.'],
    ['b5', 'Inspect the first wrong value and restore the two functions. An empty list is fine.', 'The list can be empty. '],
    ['b6', 'Trace the run and fix the first bad value.'],
    ['b7', 'Debug the first wrong local and repair the project.'],
    ['b8', 'Follow the trace to the first wrong count and fix it.'],
  ].map(([n, ending, before = '']) => [`65-workshop/${n}`, STEPPING, { swap: [[ending, before + HUNT]] }]),
]

// --- CS 066 --------------------------------------------------------------------

const python2 = [
  ['66-dijkstra/0', TWO, {
    prompt: '`dist` lists the lowest cost found so far for each stop, or `None` if no way there is known. A road from `u` to `v` costs `w`. If `dist[u]` is `None`, change nothing. Otherwise going through u costs `dist[u] + w`. If `dist[v]` is `None` or more than that, save the new cost in `dist[v]` and save u in `prior[v]`. Return True if you changed them, and False if not.',
  }],
  ['66-hashing/0', TWO, {
    prompt: '`size` is how many buckets there are, numbered from 0. Each whole number in `keys` goes in the bucket whose number is the remainder after dividing it by `size`. Return a list of how many keys land in each bucket, in bucket order. Repeated keys count again. There is at least one bucket.',
  }],
  ['66-sets/1', PLAIN, { swap: [['Return the distinct stop names shared by routes `a` and `b`, in alphabetical order.', 'Return the stop names that are on both routes `a` and `b`, each name once, in alphabetical order.']] }],
  ['66-sets/2', PLAIN, { swap: [['Preserve the order they arrived in: preserve means keep it as it was, even when that is not A to Z.', 'Keep the order they arrived in, even when that is not A to Z.']] }],
  ['66-json/b7', PLAIN, { swap: [['Return all distinct codes in one sorted list.', 'Return every code once, in one sorted list.']] }],
  ['66-binary/2', PLAIN, { swap: [['Distinct IDs in `board` run from high to low.', 'The IDs in `board` run from high to low, and no two are the same.']] }],
  ['66-binary/b0', PLAIN, { swap: [['The distinct numbers in `cards` rise from left to right.', 'The numbers in `cards` rise from left to right, and no two are the same.']] }],
  ['66-binary/b1', PLAIN, { swap: [['misses the inclusive endpoint', 'leaves out the last number of the range']] }],
  ['66-binary/b4', PLAIN, { swap: [['The distinct heights in `marks` rise from left to right.', 'The heights in `marks` rise from left to right, and no two are the same.']] }],
  ['66-binary/b8', TYPED, {
    swap: [[
      '+ means keep larger values and − means keep smaller ones. The minus sign is a plain hyphen.',
      '`+` means keep larger values and `-` means keep smaller ones.',
    ]],
  }],
  ['66-chains/2', PLAIN, { swap: [['The map now holds distinct keys.', 'This time every key in the map is different.']] }],
  ['66-chains/b5', PLAIN, { swap: [['How many more distinct keys fit before', 'How many more new keys fit before']] }],
  ['66-graphs/3', PLAIN, { swap: [['Return a sorted list of distinct neighbors for each station, in index order.', 'Return one list per station, in index order: its neighbors from smallest to largest, each one once.']] }],
  ['66-graphs/4', PLAIN, { swap: [['Return the distinct follower count for each channel in order. Ignore repeated IDs within one channel.', 'Return how many different followers each channel has, in order. An ID that repeats within one channel counts once.']] }],
  ['66-priority/b6', PLAIN, { swap: [['keeps only distinct scores', 'keeps each score only once']] }],
  // A name is what a value is called. It cannot stand where a number belongs.
  ...[
    ['66-indices/2', 'Move the first person to the back of the line `steps` times, and return the new line.', 'Move the first person to the back of the line as many times as `steps` says, and return the new line.'],
    ['66-indices/b1', 'then jumps ahead `k` positions at a time.', 'then jumps ahead by `k` each time.'],
    ['66-sets/b2', 'There are `kinds` different stickers to collect, and `kinds` is 1 or more.', '`kinds` is how many different stickers there are to collect, 1 or more.'],
    ['66-containers/b5', '`Lot(size)` has `size` parking spaces, numbered from 0, all empty at the start.', 'In `Lot(size)`, `size` is how many parking spaces there are, numbered from 0 and all empty at the start.'],
    ['66-containers/b6', 'The first `seen` notes have been read.', '`seen` is how many of them have been read, counting from the first.'],
    ['66-linked/b5', 'Return the sum of the final `k` prices. If fewer exist, include them all. A zero request costs 0. The request is never negative.', '`k` is how many tickets to price, counting from the end. Return the sum of their prices. If there are fewer, include them all. When `k` is 0, return 0. It is never negative.'],
    ['66-chains/b2', 'Start with `width` empty buckets. Each integer in `tags` goes to the bucket for its remainder.', '`width` is how many buckets there are, all empty at first. Each whole number in `tags` goes in the bucket for its remainder.'],
    ['66-hashing/b7', 'Start with `size` empty bins, at least one.', '`size` is how many bins there are, at least one, all empty at first.'],
    ['66-memo/b1', 'A cache holds up to `seats` keys, with at least one seat.', '`seats` is the most keys a cache can hold, at least one.'],
    ['66-sort/b6', 'Stop after `limit` swaps or at the end, whichever comes first.', '`limit` is the most swaps you may make. Stop once you have made that many, or at the end.'],
    ['66-sorts/b5', 'A merge sort starts with `n` keys.', '`n` is how many keys a merge sort starts with.'],
    ['66-priority/b0', 'A dentist has `minutes` free this afternoon.', '`minutes` is how much free time a dentist has this afternoon.'],
    ['66-search/b1', '`trays` holds the trays needed.', '`trays` is how many trays are needed.'],
    ['66-search/b1', '`ovens[i]` holds the minutes oven `i` needs for one tray.', '`ovens[i]` is how many minutes oven `i` needs for one tray.'],
    ['66-search/b2', '`blocks` holds the blocks you have.', '`blocks` is how many blocks you have.'],
  ].map(([at, was, now]) => [at, COUNT, { swap: [[was, now]] }]),
  ['66-heap/b6', IS, { swap: [['The list `row` holds a min-heap.', 'The list `row` is a min-heap.']] }],
  ['66-sets/b8', IS, { swap: [['The two teams `red` and `blue` hold names.', '`red` and `blue` are the names on two teams.']] }],
  ['66-chains/b1', PLAIN, { swap: [['Each bucket holds distinct `[number, balance]` pairs by number modulo row count.', 'A pair `[number, balance]` goes in the bucket `number % len(rows)`. No number is there twice.']] }],
  ['66-chains/b4', PLAIN, { swap: [['Each of the distinct integers in `keys` goes to the bucket for its remainder.', 'The whole numbers in `keys` are all different, and each goes in the bucket for its remainder.']] }],
  ['66-chains/b6', PLAIN, { swap: [['Its entries are distinct keys.', 'No key is there twice.']] }],
  ['66-stacks/b3', CLASS, {
    swap: [
      ['Students hand in homework on a tray,', 'Children hand in homework on a tray,'],
      ['A name means that student adds a sheet.', 'A name means that child adds a sheet.'],
    ],
  }],
  ['66-queues/1', NOUN, { swap: [['copies it for display.', 'copies it so it can be printed.']] }],
  ['66-graphs', PLAIN, { swap: [['Identify which endpoint supplies each outgoing list.', 'Say which end of a link each outgoing list belongs to.']] }],
  ['66-recursion/2', CLASS, { swap: [['Your task returns the depth instead.', 'Your own function returns the depth instead.']] }],
  ['66-priority/1', CLASS, { swap: [['Picture the tree from the last lesson written into a list.', 'Picture a tree written into a list.']] }],
  ['66-workshop', PLAIN, { swap: [['Why might a correct collection of values still give a wrong answer?', 'Why might the right values still give a wrong answer?']] }],

  // What the old checks did, said as what the program does.
  ...[
    ['66-containers/2', '`replay` checks `[items, length]` after the pushes.', '`replay` gives back `[items, length]` after the pushes.'],
    ['66-debug/0', 'Trace the starter by hand on', 'Trace the given code by hand on'],
    ['66-debug/b0', 'Trace the starter on', 'Trace the given code on'],
    ['66-debug/b4', 'The starter is right', 'The given code is right'],
    ['66-linked/0', 'The check changes the second marker after linking it, then reads both markers.', 'The program changes the second marker after linking it, then reads both.'],
    ['66-linked/2', 'The check loops twice to verify that reading leaves the chain intact.', 'The program loops twice, so reading must leave the chain as it was.'],
    ['66-nodes/4', 'reads correctly from front to back', 'reads in order from front to back'],
    ['66-search/0', 'Use the starter’s `mid`.', 'Use the `mid` in the given code.'],
    ['66-bst/b5', 'The check draws the tree.', 'The goal shows the tree.'],
    ['66-bst/b8', 'The check draws the result.', 'The goal shows the tree that is left.'],
    ['66-heap/1', 'The check builds two heaps.', 'The program builds two heaps.'],
    ['66-heap/2', 'Checks also call both helpers directly.', 'Both helpers are also called on their own.'],
    ['66-heap/3', 'The check overwrites the input to test the copy.', 'The program empties `values` afterward, so the heap needs a copy of its own.'],
    ['66-network/0', 'The check edits one weight and looks for a reverse edge.', 'The program changes one weight and looks for an edge the other way.'],
    ['66-network/2', 'The check reads all edges and checks the objects.', 'The goal shows every edge, then True when no vertex was replaced.'],
  ].map(([at, was, now]) => [at, READY, { swap: [[was, now]] }]),
  ['66-functional/1', READY, { swap: [['The checks pass in different functions.', 'It can be a different function each time.']] }],
  ['66-functional/2', GONE, {
    swap: [
      ['Relay calls `combine(value, first, second)` and passes in two functions.', '`combine(value, first, second)` is given a value and two functions.'],
      ['The checks pass in different functions.', 'They can be different functions each time.'],
    ],
  }],
  ['66-functional/3', READY, {
    swap: [
      ['`keep` is a supplied function that returns a Boolean.', '`keep` is a function you are given. It returns True or False.'],
      ['The checks supply different tests.', 'It can be a different test each time.'],
    ],
  }],
  ['66-functional/1 66-functional/6', PLAIN, { swap: [['Apply a supplied rule', 'Apply a rule you are given']] }],
  ['66-adt/0', GONE, { swap: [['Relay never pops or peeks an empty stack.', '`pop` and `peek` are never called on an empty stack.']] }],
  ['66-adt/1', GONE, { swap: [['Relay never dequeues an empty line.', '`dequeue` is never called on an empty line.']] }],
  ['66-adt/4', GONE, { swap: [['Relay never removes from an empty deque.', 'Nothing is ever removed from an empty deque.']] }],
  ['66-nodes/0', GONE, { swap: [['Each car of a train is a `Node`, which Relay gives you.', 'Each car of a train is a `Node`. That class is already written for you.']] }],
  ['66-indices/b6', 'the old game’s name, by chance', { swap: [['Score the relay', 'Score the team race']] }],
  ['66-bfs/2 66-bfs/7', 'the old game’s name, by chance', { swap: [['Relay from multiple towers', 'Signal from several towers']] }],
  ['66-sorts', 'Solo was a button of the old game', { swap: [['How does the Solo estimate the work for merge sort?', 'How would you estimate the work for merge sort?']] }],

  ['66-workshop/0', STEPPING, {
    prompt: 'The weights arrive oldest first. Return a list of the first two that are at least as big as the limit, oldest first. Keep repeats. If only one fits, return just that one. There are two mistakes. Step through the first run. After the first 6, look at the list that should have it and fix that cause. Then look at the order on its own.',
    teach: 'A predicate is a function that returns True or False. Test the boundary where the rule changes. “At least” includes equality. `from rides import tall_enough` loads a function from rides.py. Stepping through a program stops before each line and follows each call. The call stack shows which functions are still open. An empty list can be right at first and wrong later.',
  }],
  ['66-workshop/1', STEPPING, {
    prompt: 'The ages arrive oldest signup first. Return a list of the first two ages above the limit, oldest signup first. Keep repeats. If only one fits, return just that one. Compare each yes or no with what gets collected. Find the first wrong value and fix the line that made it.',
    teach: 'Separate the yes or no decision from the value kept. Look at what a call gives back before you read the lines inside it. Compare the list before and after one item. Did the item belong? Did it keep its place?',
  }],
  ['66-workshop/2', STEPPING, {
    prompt: 'The totals arrive oldest first. Return a list of up to two totals below the limit, newest first. Keep repeats. Look at which totals are kept, then at their order. Find the first wrong value and fix the line that made it.',
    teach: 'Compare values before and after each change. Test your guess with one edit. Finding the last two matches in n receipts means looking at all n in the worst case, so it is O(n). Think of a receipt that would force you to keep looking.',
  }],
  ...[
    ['3', 'The ratings arrive oldest first. Return a list of up to two ratings that are at least as high as the limit, newest first.'],
    ['4', 'The depths arrive oldest first. Return a list of the first two that are no higher than the limit, oldest first.'],
    ['5', 'The weights arrive oldest first. Return a list of the first three that are at least as big as the limit, oldest first.'],
    ['6', 'The ages arrive oldest first. Return a list of the first three that are above the limit, oldest first.'],
    ['7', 'The totals arrive oldest first. Return a list of up to three that are below the limit, newest first.'],
    ['8', 'The ratings arrive oldest first. Return a list of up to three that are at least as high as the limit, newest first.'],
    ['9', 'The depths arrive oldest first. Return a list of the first three that are no higher than the limit, oldest first.'],
  ].map(([n, rule]) => [`66-workshop/${n}`, STEPPING, {
    prompt: `${rule} Keep repeats. If fewer fit, return the ones that do. \`filter_rows\` collects everything that fits, oldest first, and \`choose\` picks from that. ${HUNT}`,
  }]),
  ...[
    ['b0', 'Select the first wrong local before fixing the file.'],
    ['b1', 'Debug the first wrong value.'],
    ['b2', 'Inspect the first bad local, then fix the cause.'],
    ['b3', 'Select the first unexpected value in the debugger and repair the helper.'],
    ['b4', 'Trace the mix-up. Pick the first wrong local and repair the program.'],
    ['b5', 'Trace the first wrong choice and fix the file. Return the second list.', 'Return the second list. '],
    ['b6', 'Debug the first wrong local.'],
    ['b7', 'Find the first wrong value in the run and fix its source.'],
    ['b8', 'Inspect the first wrong value and repair the file.'],
  ].map(([n, ending, before = '']) => [`66-workshop/${n}`, STEPPING, { swap: [[ending, before + HUNT]] }]),
  ['66-workshop/b5', PLAIN, { swap: [['Takes consecutive names', 'Takes names that stand next to each other']] }],
  ['66-workshop/b6', PLAIN, { swap: [['Uses only distinct temperatures', 'Uses each temperature only once']] }],
]

// --- CS 067 --------------------------------------------------------------------

const java = [
  ['67-division', GONE, { swap: [['The game can give that name a different value on each run.', 'That name can have a different value on each run.']] }],
  ['67-methods', GONE, { swap: [['Relay supplies this code in a method challenge.', 'Here that code is already written for you.']] }],
  ['67-methods/0', GONE, { swap: [['Relay calls your method and displays what it returns.', 'Your method is called, and what it returns is printed.']] }],
  ['67-program/0', UI, {
    swap: [
      ['Relay sends new text for each check.', 'Each run sends new text.'],
      ['Relay asks Java to compile the file.', 'Java compiles the file first.'],
      ['Choose `Run code`.', 'Then it runs.'],
    ],
  }],
  ['67-equality/0', GONE, { swap: [['Solution is Relay’s class around your code.', 'Solution is the class around your code.']] }],
  ['67-order/0', GONE, { swap: [['Relay’s setup calls the list a `List`', 'The given code calls the list a `List`']] }],
  ['67-exceptions/0', UI, { swap: [[' Try “Print a clue” below.', '']] }],
  ['67-exceptions/1', GONE, {
    swap: [['Relay can’t take import lines, so the starter makes a stand-in for Java’s own `IOException`.', 'Import lines have no place here, so the code you are given makes a stand-in for Java’s own `IOException`.']],
  }],
  ['67-exceptions/b5', GONE, { swap: [['let that failure reach Relay.', 'let that failure leave your method.']] }],
  ['67-trace/1 67-trace/6', UI, { swap: [['Open Stack trace and follow the calls back to `main`.', 'Read the stack trace and follow the calls back to `main`.']] }],
  ['67-trace/1', UI, { swap: [['Open its stack trace.', 'Read its stack trace.']] }],
  ['67-events/0 67-events/5', NOUN, { swap: [['Control the display', 'Control the panel']] }],
  ['67-trace/3', NOUN, { swap: [['A label display stopped when a position was out of range.', 'A program that shows a label stopped because a position was out of range.']] }],
  ['67-tests/1', UI, { swap: [['The panel writes a correct Label in Java:', 'The labels you get are written in short Java:']] }],
  ['67-tests/3', UI, { swap: [['In the panel, `data.clone()`', 'In the code that calls it, `data.clone()`']] }],
  ['67-repository/2', GONE, {
    swap: [
      ['Relay checks with a test double that counts every save.', 'A test double counts every save.'],
      ['Relay’s checks build a nameless one on the spot:', 'The code that tests yours builds a nameless one on the spot:'],
    ],
  }],
  // A name is what a value is called. It cannot stand where a number belongs.
  ...[
    ['67-division/1', 'A dial has `slots` positions, numbered from 0. It starts at `start` and moves forward `steps` places, wrapping back to 0 after the last position.', '`slots` is how many positions a dial has, numbered from 0. It starts at `start` and moves forward one place at a time, going back to 0 after the last position. `steps` is how many places it moves.'],
    ['67-division/2', 'A battery reading goes from `before` to `after` in `minutes` minutes.', 'A battery reading goes from `before` to `after`, and `minutes` is how many minutes that takes.'],
    ['67-division/3', 'Each has `seats` seats.', '`seats` is how many seats each van has.'],
    ['67-division/4', 'Print how many complete clips of length `clipSeconds` will fit in `available` seconds.', '`clipSeconds` is how many seconds one clip lasts, and `available` is how many seconds there are. Print how many whole clips fit.'],
    ['67-division/b0', 'A song lasts `seconds` seconds, from 0 to 900.', '`seconds` is how many seconds a song lasts, from 0 to 900.'],
    ['67-division/b1', 'You have `photos` photos, from 0 to 200.', '`photos` is how many photos you have, from 0 to 200.'],
    ['67-division/b4', 'A download has `total` files, from 1 to 1000. So far `done` files have arrived, from 0 to that total.', '`total` is how many files a download has, from 1 to 1000. `done` is how many have arrived so far, from 0 to that total.'],
    ['67-division/b5', 'A club splits `tokens` tokens evenly among `teams` teams. There are 0 to 500 tokens and 1 to 20 teams.', 'A club splits its tokens evenly among its teams. `tokens` is how many tokens there are, from 0 to 500, and `teams` is how many teams, from 1 to 20.'],
    ['67-division/b7', 'Each row has `width` seats, from 1 to 20.', '`width` is how many seats each row has, from 1 to 20.'],
    ['67-division/b8', 'A runner covers `road` miles in `out` minutes and `trail` miles in `back` minutes.', 'A runner goes out by road and comes back by trail. `road` and `trail` are the miles of each part, and `out` and `back` are the minutes each part takes.'],
    ['67-types/b5', 'The solar panels need at least `goal` minutes a day.', '`goal` is the fewest minutes a day the solar panels need.'],
    ['67-types/b8', 'A tram stops at marks spaced `gap` meters apart on both sides of zero.', 'A tram stops at marks on both sides of zero, and `gap` is how many meters apart they are.'],
    ['67-methods/1', 'The other adds `extra` minutes to that conversion.', 'The other also gets `extra`, how many more minutes to add to that.'],
    ['67-methods/b7', 'In `crates`, each crate fits up to `width` jars. Return the fewest crates needed for `jars` jars.', 'In `crates`, `width` is how many jars fit in one crate, and `jars` is how many jars there are. Return the fewest crates needed.'],
    ['67-methods/b8', 'Take up to `need` units, from left to right, leaving the rest in place.', '`need` is the most units to take. Take them from left to right and leave the rest in place.'],
    ['67-state/1', 'A `Cabin` starts with `seats` free seats.', '`seats` is how many free seats a `Cabin` starts with.'],
    ['67-state/b2', 'A `Cup` starts empty and holds up to `limit` drops.', 'A `Cup` starts empty, and `limit` is the most drops it can hold.'],
    ['67-inheritance/b7', 'Each crate can hold `size` eggs.', '`size` is how many eggs fit in one crate.'],
    ['67-strategy/b3', 'It starts with `left` free trips. Each `charge` spends one free trip if any remain and returns 0.', '`left` is how many free trips it starts with. Each call to `charge` uses one free trip if any remain and returns 0.'],
    ['67-strategy/b6', 'Apply `coat.paint` to `shade` exactly `times` times. Feed each result back into the rule.', 'Apply `coat.paint` to `shade`, then feed each result back into the rule. `times` is how many times to do it in all.'],
    ['67-strategy/b7', 'Give one item free for each full group of `size` items.', '`size` is how many items make a full group, and one item in each full group is free.'],
    ['67-validation/b0', 'split `liters` into equal whole shares for `artists` people.', 'split `liters` into equal whole shares. `artists` is how many people share it.'],
    ['67-validation/b4', 'A full crate weighs `gross` grams. Its empty box weighs `box` grams.', '`gross` is how many grams a full crate weighs, and `box` is how many its empty box weighs.'],
    ['67-generics/b8', 'Return a new list made by moving the first `n` entries of `line` to the end.', 'Return a new list with the first entries of `line` moved to the end. `n` is how many of them move.'],
    ['67-repository/2', 'Move `n` units from the id `from` to the id `to` in the store `s`.', 'Move stock from the id `from` to the id `to` in the store `s`. `n` is how many units move.'],
  ].map(([at, was, now]) => [at, COUNT, { swap: [[was, now]] }]),
  ['67-generics/b4', IS, { swap: [['Two lists, `first` and `second`, hold the same type of item.', 'The lists `first` and `second` have the same type of item.']] }],
  ['67-encoding/b1', NOUN, { swap: [['Return `time` as a clock display with two digits', 'Return `time` the way a clock shows it, with two digits']] }],
  ['67-equality/0', NOUN, { swap: [['both for display and when', 'both for printing and when']] }],
  ['67-program/2', NOUN, { swap: [['The final display cannot be negative.', 'The final number cannot be negative.']] }],
  ['67-text/b0', CLASS, { swap: [['which the task did not ask for', 'which nobody asked for']] }],
  ['67-methods/0', CLASS, { swap: [['Every method in this lesson starts with it.', 'Every method here starts with it.']] }],
  ['67-equality/b4', CLASS, { swap: [['but the task says capitals count', 'but here they count']] }],
  ['67-index/2 67-index/7', CLASS, { swap: [['Reconcile a warehouse', 'Count a warehouse']] }],
  ['67-repository', PLAIN, { swap: [['when the final saved value looks correct?', 'when the final saved value looks right?']] }],
  ['67-files/2', CLASS, { swap: [['The task tells you whether it should count.', 'Whether it counts depends on what you were asked for.']] }],
  ['67-exceptions/0', READY, { swap: [['Read the sample stack trace and run the starter.', 'Read the sample stack trace and run the given code.']] }],
  ['67-trace', PLAIN, {
    swap: [
      ['Find the call that supplied it', 'Find the call that passed it in'],
      ['be correct while the best fix', 'be right while the best fix'],
    ],
  }],
  ['67-trace/0 67-trace/5', READY, { swap: [['Run the starter in `Main.java`.', 'Run the given code in `Main.java`.']] }],
  ['67-trace/2 67-trace/7', READY, { swap: [['Run the starter with a logic error.', 'Run the given code. It has a logic error.']] }],
  ['67-tests/0', PLAIN, { swap: [['is correct at 0, 1, 5 and 6.', 'gives the right answer at 0, 1, 5 and 6.']] }],
  ['67-tests/1', PLAIN, { swap: [['A correct implementation may allocate a new String each time.', 'A label that works may make a new String each time.']] }],
  ['67-tests/4', PLAIN, { swap: [['behaves correctly at 2, 3 and 9.', 'gives the right answer at 2, 3 and 9.']] }],
  ['67-encoding/4', PLAIN, { swap: [['Keep the title exactly as supplied and add no spaces.', 'Keep the title exactly as it is and add no spaces.']] }],
  ['67-text/b5', 'the spaces in the sample line count, and plain words can lose them', { swap: [['display LIONS   : 12.5', 'print `LIONS   : 12.5`.']] }],
  ['67-text/b8', PLAIN, { swap: [['A banner holds a nonempty string of English letters called `word`.', 'A banner has a string of English letters called `word`, with at least one letter.']] }],
  ['67-decisions/3', PLAIN, { swap: [['is between 1 and `capacity` inclusive.', 'is from 1 to `capacity`, both included.']] }],
  ['67-decisions/2', PLAIN, { swap: [['It qualifies twice, so test the higher priority first.', 'It fits both rules, so test the more important one first.']] }],
  ['67-decisions/b2', PLAIN, { swap: [['forgets the pass bonus when points qualify', 'forgets the pass bonus when the points are enough']] }],
  ['67-scan/3', PLAIN, { swap: [['Once an integer qualifies, stop', 'Once a number fits, stop']] }],
  ['67-scan/3 67-scan/8', PLAIN, { swap: [['Zero qualifies', 'Zero counts']] }],
  ['67-program/b7', PLAIN, { swap: [['All values are small and nonnegative.', 'All values are small and none is below 0.']] }],
  ['67-program/b8', PLAIN, { swap: [['Each later number gives the rain for a day as a nonnegative whole number.', 'Each later number is the rain on one day, a whole number that is 0 or more.']] }],
  ['67-order/0', PLAIN, { swap: [['Take out the first occurrence of `stop` in `route`, if there is one.', 'Take the first copy of `stop` out of `route`, if there is one.']] }],
  ['67-order/b4', PLAIN, { swap: [['Mark distinct bids', 'Count the levels of bids']] }],
  ['67-inheritance/0 67-inheritance/5', GOAL, { swap: [['The parent rate can change in a separate check.', 'The parent’s rate can change later, and `Express` should follow it.']] }],
  ['67-inheritance/1 67-inheritance/6', PLAIN, { swap: [['An inclusive window with matching ends', 'A window that starts and ends at the same place']] }],
  ['67-validation/2', TYPED, { swap: [['when n ≤ 0,', 'when n is 0 or less,']] }],
  ['67-validation/4', PLAIN, { swap: [['a whole percentage from 0 through 100 inclusive.', 'a whole percentage from 0 to 100, both included.']] }],
  ['67-index/b0', PLAIN, { swap: [['Keep upper and lower case distinct. Display order for the keys is Java’s natural String order.', 'Upper and lower case count as different. The keys go in Java’s own String order: A to Z, capitals first.']] }],
  ['67-index/b8', PLAIN, { swap: [['qualifies names after only two visits', 'counts names after only two visits']] }],
  ['67-generics/b5', PLAIN, { swap: [['assumes at least one nonnegative value', 'assumes at least one value is 0 or more']] }],
  ['67-encoding/b3', PLAIN, { swap: [['Names are nonempty and have no slash.', 'Names have at least one letter and no slash.']] }],
  ['67-encoding/b5', PLAIN, { swap: [['Names are nonempty with no commas.', 'Names have at least one letter and no commas.']] }],
  ['67-encoding/b5', 'a slip of grammar', { swap: [['an small int score', 'a small int score']] }],
  ['67-encoding/b8', PLAIN, { swap: [['Each string in `segments` holds two nonempty names with one comma between them.', 'Each string in `segments` is two names with one comma between them. No name is empty.']] }],
  ['67-files/b0', PLAIN, { swap: [['Counts the nonempty lines instead', 'Counts the lines that are not empty instead']] }],
  ['67-files/b8', PLAIN, { swap: [['Join all nonempty lines with one space.', 'Join all lines that are not empty with one space.']] }],
  ['67-repository/b2', PLAIN, { swap: [['Every price is a small nonnegative int or -1 for a missing price.', 'Every price is a small int, 0 or more, or -1 for a missing price.']] }],
  ['67-repository/b4', PLAIN, { swap: [['Ask `mail.send` to send one invite per distinct name in `names`.', 'Ask `mail.send` to send each name in `names` one invite, even when a name is there twice.']] }],
  ['67-repository/b6', PLAIN, { swap: [['looks up every occurrence', 'looks up every copy']] }],
  ['67-files/0', GONE, { swap: [['Here Relay gives Java the text in memory.', 'Here Java gets the text from memory.']] }],
]

// --- Git -------------------------------------------------------------------------

/** The guided steps quoted the old game's own replies. These say what real Git says. */
const REAL = 'quoted the old game’s own replies, which real Git never gives'
/** What an option says when the command prints nothing. */
const NOTHING = 'Nothing at all.'

const git = [
  ['git-start', PLAIN, { swap: [['Here you can run only the practice commands.', 'Here it runs the Git commands you need.']] }],
  ['git-start/0', REAL, {
    prompt: 'The tower has project files but no Git history. Type the command that starts a repository in this folder.',
    result: real['git-start/0'],
    notes: ['Git makes a new, empty repository in this folder. Your files are untouched, and nothing is saved in the history yet. The reply ends with the place of the hidden folder, .git, where the history will live.'],
    predict: {
      ask: 'What happens if you ask for the status before `git init` has run?',
      code: 'git status',
      options: ['fatal: not a git repository (or any of the parent directories): .git', 'Untracked files:', 'nothing to commit, working tree clean'],
      right: 0,
      why: 'git status needs a repository. Until git init has run, there is nothing to report on, so Git stops and says so. The word fatal only means that the command stopped.',
    },
    swap: [['Every run starts with a fresh practice folder.', 'Every run starts with a fresh folder.']],
  }],
  ['git-start/1', REAL, { result: real['git-start/1'] }],
  ['git-start/2', REAL, {
    result: real['git-start/2'],
    predict: {
      ask: 'No -b this time. Which branch name will Git show?',
      code: 'git init\ngit branch --show-current',
      options: ['launch', 'No branch yet.', 'main'],
      right: 2,
      why: 'Without -b, Git takes the first name from its settings, and here that is main. Another computer can have another name there, which is one reason to name the branch yourself.',
    },
    swap: [['The name changes to main. Your files stay in place.', 'The name changes to main, and Git says nothing when that works. Your files stay in place.']],
  }],
  ['git-start/3 git-start/8', PLAIN, { swap: [['active branch name', 'current branch name']] }],
  ['git-start/7', PLAIN, { swap: [['active branch name', 'current branch name']] }],
  ['git-start/b1', PLAIN, { swap: [['Starts again instead of correcting', 'Starts again instead of renaming']] }],
  ['git-start/b4', GONE, { swap: [['with Relay’s default name, `main`', 'with the usual first name, `main`']] }],

  ['git-inspect/0', REAL, { result: real['git-inspect/0'], swap: [['Relay saved a snapshot called a commit.', 'One snapshot, called a commit, is saved already.'], ['On a real computer Git also adds', 'On your own computer Git also adds']] }],
  ['git-inspect/1', REAL, {
    result: real['git-inspect/1'],
    predict: {
      ask: 'guide.md was not edited in this folder. What will Git show for it?',
      code: 'git status --short\ngit diff -- guide.md',
      options: ['diff --git a/guide.md b/guide.md', 'A ride costs 3 coins.\nNext stop is Hill.', NOTHING],
      right: 2,
      why: 'A diff shows only the lines that changed, and guide.md has none. So it gets no patch, not even the top lines. When Git has nothing to show, it stays silent.',
    },
  }],
  ['git-inspect/2', REAL, {
    result: real['git-inspect/2'],
    predict: {
      ask: 'fare.py is staged and has no newer edit. What will this plain git diff show?',
      code: 'git diff -- fare.py',
      options: ['-    return rides * 3\n+    return rides * 4', NOTHING, 'Changes to be committed:\n\tmodified:   fare.py'],
      right: 1,
      why: 'Plain git diff compares fare.py with its staged text, and nothing changed since it was staged. Its patch shows only with --staged. Changes to be committed is what git status says.',
    },
    swap: [['Here Relay has already staged the fare.py edit.', 'Here the fare.py edit is already staged.']],
  }],

  ['git-stage/0', REAL, {
    result: real['git-stage/0'],
    predict: {
      ask: 'This run adds nothing. What will Git show for the staged patch?',
      code: 'git diff --staged',
      options: ['-A ride costs 3 coins.\n+A ride costs 4 coins.', '-    return rides * 3\n+    return rides * 4\n-A ride costs 3 coins.\n+A ride costs 4 coins.', NOTHING],
      right: 2,
      why: 'Editing a file does not stage it. Only git add does, and every run starts with a fresh folder, so the add from the example is gone. With nothing staged, Git stays silent.',
    },
    swap: [
      ['A commit does that, in the next lesson.', 'A commit does that, and it comes next.'],
      ['Git stages guide.md. Relay then reports Staged files and lists them. Git on a real computer displays nothing after git add, so check with git status or git diff --staged.', 'Git stages guide.md and says nothing. Silence means it worked. To see what is staged, ask with git status or git diff --staged.'],
    ],
  }],
  ['git-stage/1', REAL, { result: real['git-stage/1'], swap: [['That is why the task keeps it out.', 'That is why it pays to name each file with care.']] }],
  ['git-stage/2', REAL, { result: real['git-stage/2'], swap: [['Git stages guide.md. Relay lists every staged file now: guide.md and test_fare.py.', 'Git stages guide.md and says nothing.']] }],
  ['git-stage/9', PLAIN, { swap: [['Choose the corrected test', 'Choose the fixed test']] }],

  ['git-commit/0', REAL, {
    result: real['git-commit/0'],
    predict: {
      ask: 'This run adds nothing. Which plus lines will the staged patch show? A commit now would save exactly those edits.',
      code: 'git diff --staged',
      options: ['+    return rides * 4\n+A ride costs 4 coins.\n+assert fare(2) == 8', NOTHING, '+    return rides * 4\n+assert fare(2) == 8'],
      right: 2,
      why: 'fare.py and test_fare.py were staged before the run, but not guide.md, the file with the ride costs line. So a commit now saves just those two, and the guide edit waits. The example added guide.md first, so it saved three.',
    },
    swap: [
      ['Say what changed in a few words, using letters, numbers and spaces.', 'Say what changed in a few words.'],
      ['Git saves the three staged files as one commit on main. Relay words it as Saved on main. Git on a real computer shows a short code for the commit and how many files changed.', 'Git saves the three staged files as one commit on main. The reply has the branch, a short code for the commit and your message. Then it counts the files and lines that changed.'],
    ],
  }],
  ['git-commit/1', REAL, {
    result: real['git-commit/1'],
    predict: {
      ask: 'Nothing is staged yet. How will Git’s reply end when you commit?',
      code: 'git commit -m "Fix the guide"',
      options: ['1 file changed, 1 insertion(+), 1 deletion(-)', 'no changes added to commit', 'nothing to commit, working tree clean'],
      right: 1,
      why: 'git commit saves only what is staged, and nothing is. It never chooses edits for you, not even from the message. Git lists the edits that are waiting and saves nothing.',
    },
    swap: [
      ['Save a guide correction', 'Save a guide fix'],
      ['Here every run builds the folder again, so the codes change each time.', 'Your codes can differ from the ones here.'],
      ['Open station is the commit Relay made before the run. Each real line starts with a short code, left out above because it changes every run.', 'Open station is the commit that was there before the run. The code at the start of a line is the short name of that commit.'],
    ],
  }],
  ['git-commit/2', REAL, { result: real['git-commit/2'], swap: [['It holds guide.md only.', 'It holds guide.md only. Root-commit means that no commit came before it.']] }],
  ['git-commit/6', PLAIN, { swap: [['Save a corrected price', 'Save a fixed price']] }],
  ['git-commit/b3', PLAIN, { swap: [['Correct a staged price', 'Fix a staged price']] }],

  ['git-push/0', REAL, {
    result: real['git-push/0'],
    predict: {
      ask: 'Someone tries to push the edited guide file itself. How will Git reply?',
      code: 'git push origin guide.md',
      options: ['main -> main', 'error: src refspec guide.md does not match any', 'Everything up-to-date'],
      right: 1,
      why: 'A push sends the commits on a branch, so the last word must be a branch, like main. guide.md is a file, and its edit is in no commit. A refspec is Git’s word for the name you typed, and no branch has it.',
    },
    swap: [
      ['A real origin is often on GitHub, so a real push goes over the internet. Relay’s origin is a second practice folder on this computer, so nothing goes online.', 'Origin is often on GitHub, so a push usually goes over the internet. Here origin is a second folder beside yours, so nothing goes online.'],
      ['Save local update is the route commit Relay made before this run, and origin does not have it yet. Each real line starts with a short code, left out above.', 'Save local update is the route commit made before this run, and origin does not have it yet.'],
    ],
  }],
  ['git-push/1', REAL, {
    result: real['git-push/1'],
    predict: {
      ask: 'This push has -u but leaves out the branch name. What will Git reply?',
      code: 'git push -u origin',
      options: ['branch \'main\' set up to track \'origin/main\'.', 'To /home/you/station.git\n * [new branch]      main -> main', 'fatal: The current branch main has no upstream branch.'],
      right: 2,
      why: 'Git knows the remote, but main has no upstream yet to say which branch goes there. So it stops. Write both names: git push -u origin main. Once main is linked, a plain git push is enough.',
    },
    swap: [
      ['On a real computer, later pushes can then be just `git push`. Relay’s practice Git always wants the full line.', 'Later pushes can then be just `git push`.'],
      ['Relay’s real line ends with the commit’s short code, left out above because it changes on every run.', 'New branch means that origin did not have it before.'],
    ],
  }],
  ['git-push/2', REAL, {
    result: real['git-push/2'],
    predict: {
      ask: 'Only fare.py is committed this time. What will the short status show after the push?',
      code: 'git add fare.py\ngit commit -m "Four coins"\ngit push origin main\ngit status --short',
      options: [' M guide.md\n M test_fare.py', NOTHING, ' M fare.py\n M guide.md\n M test_fare.py'],
      right: 0,
      why: 'The fare.py edit went into the commit, so the push sent it and status no longer lists it. guide.md and test_fare.py were never committed, so their edits stay here. A push never empties your working folder.',
    },
    swap: [['Relay’s real line ends with the commit’s short code, left out above because it changes on every run.', 'The two codes are the last commit origin had and the last one it has now.']],
  }],
  ['git-push/6', GONE, { swap: [['the practice destination has none', 'origin has none']] }],

  ['git-branch/0', REAL, {
    result: real['git-branch/0'],
    predict: {
      ask: 'There is no reroute branch yet, and this line has no -c. What will Git reply?',
      code: 'git switch reroute',
      options: ["Switched to a new branch 'reroute'", 'fatal: invalid reference: reroute', "Switched to branch 'reroute'"],
      right: 1,
      why: 'Without -c, git switch only moves to a branch that already exists. reroute does not exist yet, so Git stops and makes nothing. Use -c to create it.',
    },
    swap: [
      [' Relay words it as New branch. Real Git says Switched to a new branch.', ''],
      [' Relay words it as Active branch.', ''],
    ],
  }],
  ['git-branch/1', REAL, {
    result: real['git-branch/1'],
    swap: [
      ['Relay reports it as Saved on guide-fix.', 'The reply starts with the name of that branch.'],
      ['Here, a new branch can only be named guide-fix. On your own computer, name it for its change, like route-fix.', 'A good branch name says what the change is for.'],
      ['Bay route on top of Open station. Each real line starts with a short code, left out above.', 'Bay route on top of Open station.'],
      ['What will the short history of main show?', 'Which commits will the short history of main show?'],
    ],
  }],
  ['git-branch/2', REAL, {
    result: real['git-branch/2'],
    predict: {
      ask: 'The commit is on fare-update, and this person switches back to main before the push. Which line will be in Git’s reply to the push?',
      code: 'git switch -c fare-update\ngit add fare.py\ngit commit -m "Four coins"\ngit switch main\ngit push origin fare-update',
      options: ['main -> main', 'error: src refspec fare-update does not match any', '* [new branch]      fare-update -> fare-update'],
      right: 2,
      why: 'A push sends the branch you name, wherever you are. fare-update has the new commit, so origin gets fare-update with it. Being on main does not change what is sent, and origin’s main stays as it was.',
    },
    swap: [['Relay’s real line ends with the commit’s short code, left out above because it changes on every run.', 'The last line of the reply says that the two are linked now.']],
  }],

  ['git-review/0', REAL, {
    predict: {
      ask: 'The two names have changed places here. What will Git show?',
      code: 'git diff new-fare...main',
      options: ['-    return rides * 4\n+    return rides * 3', '-    return rides * 3\n+    return rides * 4', NOTHING],
      right: 2,
      why: 'Three dots show what the second name changed since the two split. main has not changed since then, so there is nothing to show. Put the proposal last: main...new-fare.',
    },
    swap: [
      ['Then add one decision and run again: `review approve` if all is right, or `review changes` and the name of the wrong file. Those two work only in Relay.', 'Then add one decision under it and run again. Type `review approve` if all is right, or `review changes` and the name of the wrong file. Those two are not Git. They stand for the buttons on a site like GitHub.'],
      ['A real pull request lives on a site like GitHub, which shows the same patch with Approve and Request changes buttons. Here new-fare is a branch in your practice folder.', 'A pull request usually lives on a site like GitHub, which shows the same patch with Approve and Request changes buttons. Here new-fare is a branch in your own folder.'],
    ],
  }],
  ['git-review/1', REAL, {
    predict: {
      ask: 'This line ends with a lone -- and one file name. Which changes will Git show?',
      code: 'git diff main...ticket-check -- test_fare.py',
      options: ['-    return rides * 3\n+    return rides * 4', '-assert fare(2) == 6\n+assert fare(2) == 7', '-    return rides * 3\n+    return rides * 4\n-assert fare(2) == 6\n+assert fare(2) == 7'],
      right: 1,
      why: 'After the lone -- comes a file name, so Git shows the patch of that file only. Reading one file at a time makes a small mistake easier to spot.',
    },
  }],
  ['git-review/9', PLAIN, { swap: [['Approve if correct or request a correction to the inconsistent file.', 'Approve if both agree. Otherwise request a correction to the inconsistent file.']] }],
  ['git-review/b0 git-review/b5', PLAIN, { swap: [['Rejects a correct change', 'Rejects a change that is right']] }],
  ['git-review/b1', PLAIN, { swap: [['Approve a correct patch or request the fix by file.', 'Approve the patch if it is right, or name the file to fix.']] }],

  ['git-merge/0', REAL, {
    result: real['git-merge/0'],
    predict: {
      ask: 'After the merge, what will plain git diff show?',
      code: 'git merge detour\ngit diff',
      options: [NOTHING, '+destination = "Bay"', 'Changes not staged for commit:'],
      right: 0,
      why: 'A merge brings in commits, which are already saved. main now has the route change in its history, so no edit is waiting and Git stays silent.',
    },
    swap: [['The real Updating line names both commits by short codes, left out above.', 'The Updating line names both commits by their short codes.']],
  }],
  ['git-merge/1', REAL, {
    result: real['git-merge/1'],
    predict: {
      ask: 'You are still on guide-fix. What will Git reply?',
      code: 'git merge --ff-only guide-fix',
      options: ['Fast-forward', "Switched to branch 'main'", 'Already up to date.'],
      right: 2,
      why: 'A merge goes into the current branch, and that is still guide-fix. Merging it into itself brings nothing new, so main stays behind. Switch to main first.',
    },
    swap: [
      [' Each real line starts with a short code, left out above.', ''],
      ['The real Updating line names both commits by short codes.', 'The Updating line names both commits by their short codes.'],
    ],
  }],
  ['git-merge/2', REAL, {
    result: real['git-merge/2'],
    predict: {
      ask: 'main has its own new commit. How will Git’s reply to --ff-only end?',
      code: 'git diff main...fare-sync\ngit merge --ff-only fare-sync',
      options: ['Fast-forward', 'fatal: Not possible to fast-forward, aborting.', "Merge made by the 'ort' strategy."],
      right: 1,
      why: 'A fast-forward can only move main along the line of fare-sync, which would drop the route commit main already has. So --ff-only stops and changes nothing.',
    },
    swap: [['then Relay’s first commit. Each real line starts with a short code, left out above.', 'then the first commit.']],
  }],
  ['git-merge/3', PLAIN, { swap: [['then merge into `main` only if correct.', 'then merge into `main` only if both are right.']] }],
  ['git-merge/8', PLAIN, { swap: [['If correct, approve, merge', 'If they do, approve, merge']] }],
  ['git-merge/b7', PLAIN, { swap: [['Calls the sign incorrect', 'Calls the sign wrong']] }],
  ['git-merge/b8', PLAIN, { swap: [['If correct, approve and merge', 'If all of it is right, approve and merge']] }],

  ['git-sync/0', REAL, {
    result: real['git-sync/0'],
    predict: {
      ask: 'The made-up email is station@example.com. Which value will the second line show?',
      code: 'git clone station.git\ngit config --local user.email',
      options: ['Station Crew', 'station@example.com', 'origin'],
      right: 1,
      why: 'The last word selects the email field. The name and email here belong only to this copy.',
    },
    swap: [
      ['Relay opens that folder for you.', 'Here you are moved into that folder at once.'],
      ['Relay has set both fields to made-up values. Leave your own name and email out of this practice.', 'Here both have made-up values, so your own name and email stay out of it.'],
      ['Git copies the practice repository.', 'Git copies the repository.'],
      ['The local author name is Relay. No personal settings are read or changed.', 'The author name in this copy is Station Crew. None of your own settings are read or changed.'],
    ],
  }],
  ['git-sync/0 git-sync/5', GONE, {
    swap: [['Relay opens the new folder and gives it a made-up identity.', 'After the clone you are inside the new folder, with a made-up name and email saved for it.']],
  }],
  ['git-sync/1', REAL, { result: real['git-sync/1'] }],
  ['git-sync/2', REAL, { result: real['git-sync/2'] }],
  ['git-sync/b0', GONE, { swap: [['Relay opens the folder and supplies a fictional identity.', 'After the clone you are inside the new folder, with a made-up name and email saved for it.']] }],
  ['git-sync/b1', GONE, { swap: [['The practice copy has its own made-up author.', 'After the clone you are inside the new folder, with a made-up name and email saved for it.']] }],
  ['git-sync/b2', PLAIN, { swap: [['Moves main on an inspection task', 'Moves main when it should only look']] }],
  ['git-sync/b4', GONE, {
    swap: [['The local practice source holds the recipe history. Relay gives this copy a made-up identity.', 'bakery.git holds the recipe history. After the clone you are inside the new folder, with a made-up name and email saved for it.']],
  }],

  ['git-conflict/0', REAL, {
    teach: 'Both branches changed the same line. Git cannot choose, so it stops the merge and leaves both versions in the file. That is a conflict. The HEAD marker starts your current version. The other branch comes below the row of equals signs. Keep what you need from each side. Then write the line you want with `edit file "your line"`. That one is not Git. It stands for changing the file yourself.',
    result: real['git-conflict/0'],
    notes: ['Git stops and leaves both versions in guide.md: Fare 4. Stop Hill. from main, then Fare 3. Stop Bay. from platform. Write one line with no markers in their place. Stage the file with git add and save the merge with git commit -m and a message. Every run starts over, so keep the merge line above your new lines.'],
    predict: {
      ask: 'How will the short status mark a file that has a conflict?',
      code: 'git merge platform\ngit status --short',
      options: ['M  guide.md', 'UU guide.md', '?? guide.md'],
      right: 1,
      why: 'U stands for unmerged. There are two because both branches changed the file. The mark goes away once you stage the line you chose.',
    },
  }],
  ['git-conflict/1', REAL, {
    teach: 'What you keep from main can be different each time, so read the words on both sides. Once you edit the file, `git add guide.md` marks it resolved. Use `git diff --staged` to check the staged line against your last commit. Save the merge only when that line has both changes.',
    result: real['git-conflict/1'],
    notes: ['Git stops again, with both versions in guide.md: Fare 3. Stop Pier. from main, then Fare 6. Stop Hill. from transfer. The stops differ, and so do the fares. Take one part from each side.'],
  }],
  ['git-conflict/2', REAL, {
    result: real['git-conflict/2'],
    swap: [['Which line starts the current side of this conflict?', 'After the merge stops, which line starts your side in guide.md?']],
  }],
]

// --- AI, maths and machine learning -------------------------------------------------

const science = [
  ['ai-agent/0', GONE, { swap: [['Relay calls your function with different fuel readings.', 'Your function is called with different fuel readings.']] }],
  ['ai-agent/3', PLAIN, { swap: [['after two consecutive "clear" readings.', 'after two "clear" readings in a row.']] }],
  ['ai-agent/4', PLAIN, { swap: [['Given nonnegative counts, return', 'The counts are 0 or more. Return']] }],
  ['ai-plan/4', COUNT, { swap: [['A camera can turn left or right by exactly `turn` degrees, a positive amount.', 'A camera turns left or right by exactly `turn`, a number of degrees above 0.']] }],
  ['ai-q/0 ai-q/5', PLAIN, { swap: [['Correct a guess', 'Improve a guess']] }],
  ['ai-audit/3', COUNT, {
    swap: [['Return stop names in input order with at least `minimum` requests and a fraction missed strictly above `limit`.', 'A stop is neglected when it has `minimum` or more requests and the fraction missed is above `limit`. Return the names of those stops in input order.']],
  }],
  ['ai-audit/4', COUNT, { swap: [['The captioner also inserted `extras` words nobody said.', '`extras` is how many words the captioner added that nobody said.']] }],
  ['ai-slots/1', PLAIN, { swap: [['Return the first distinct pair `[x, y]` when trying', 'Return the first pair `[x, y]` of two different docks when trying']] }],
  ['math-rates', GONE, {
    swap: [
      ['Relay compares that value with what the task asks for.', 'That value is what gets compared with the goal.'],
      ['The game supplies values when it calls a function.', 'A value goes in when the function is called.'],
    ],
  }],
  ['math-rates/0', COUNT, { swap: [['Each kilometer costs `rate` credits. Return the price of `km` kilometers.', '`rate` is how many credits one kilometer costs, and `km` is how many kilometers there are. Return the price.']] }],
  ['math-rates/4', COUNT, { swap: [['Return the total weight of `bottles` bottles if each weighs `grams` grams.', '`bottles` is how many bottles there are, and `grams` is how many grams one weighs. Return their total weight.']] }],
  ['math-chance/0', COUNT, { swap: [['A bag holds `blue` blue tokens and `green` green ones.', '`blue` is how many blue tokens are in a bag, and `green` is how many green ones.']] }],
  ['math-chance/3', COUNT, { swap: [['A delivery takes `clear` minutes in dry weather and `rain` minutes in rain.', '`clear` is how many minutes a delivery takes in dry weather, and `rain` is how many it takes in rain.']] }],
  ['math-chance/4', COUNT, { swap: [['There are `chairs` seats in total, of which `window` are at a window.', '`chairs` is how many seats there are in total, and `window` is how many of them are at a window.']] }],
  ['math-dot/4', IS, { swap: [['The list `units` holds how many of each item you buy.', 'The list `units` says how many of each item you buy.']] }],
  ['math-diagonal/0', IS, { swap: [['The list `values` holds the main diagonal', 'The list `values` is the main diagonal']] }],
  ['math-maps/2', COUNT, { swap: [['A matrix has `rows` rows, `cols` columns and rank `rank`.', '`rows`, `cols` and `rank` are the number of rows, the number of columns and the rank of a matrix.']] }],
  ['math-shape', CLASS, { swap: [['a table of three students and two scores per student', 'a table of three runners and two times per runner']] }],
  ['math-octave/1', CLASS, { swap: [['is the matrix product from the last lesson.', 'is the matrix product you have already met.']] }],
  ['math-diagonal/1', CLASS, { swap: [['one at a time, as in the transpose lesson.', 'one at a time, as when you transpose.']] }],
  ['math-orthogonal/1', CLASS, { swap: [['That is when the task wants [].', 'That is when the answer is [].']] }],
  ['math-descent/0', CLASS, { swap: [['the derivative from the last lesson, shows', 'the derivative, shows']] }],
  ['math-descent/1', CLASS, { swap: [['the last lesson’s curve with w for x,', 'the curve a*x*x + b*x + c with w for x,']] }],
  ['math-projection/3 math-projection/8', PLAIN, { swap: [['Correct a reading', 'Find what is left over']] }],
  ['math-octave', PLAIN, { swap: [['These exercises model its operations in Python.', 'Here its operations are written in Python.']] }],
  ['math-maps/4 math-maps/9', NOUN, { swap: [['Build a display transform', 'Build a screen transform']] }],
  ['ml-perceptron/1 ml-perceptron/6', PLAIN, { swap: [['Correct one mistake', 'Learn from one mistake']] }],
  ['ml-fit/2', READY, { swap: [['The starter sets `w = b = 0`', 'The given code sets `w = b = 0`']] }],
  ['ml-attention/2', CLASS, { swap: [['In this lesson it also serves as', 'Here it also serves as']] }],
  ['ml-tree/2', GONE, { swap: [['Use the `entropy(labels)` function Relay gives you, and return', 'Use the ready-made `entropy(labels)` function and return']] }],
  ['ml-final/2', GONE, {
    swap: [
      ['Relay gives you `guess(train, x, k)` in the starter.', '`guess(train, x, k)` is already written for you.'],
      ['The `guess` that Relay gives you sorts rows', 'The ready-made `guess` sorts rows'],
    ],
  }],
  ['ml-attention/3 ml-attention/8', 'the old game’s name, by chance', { swap: [['Ignore broken relays', 'Ignore the broken radios']] }],
  ['ml-attention/3', 'the old game’s name, by chance', { swap: [['Discard broken relays before', 'Drop the broken radios before']] }],
]

export const edits = [...python1, ...python2, ...java, ...git, ...science]

// --- proof ---------------------------------------------------------------------------

/** Words and phrases that belonged to the old game and its screens. */
const OLD = [
  /\brelays?\b/i,
  /\bEncore ·/,
  /\b(?:choose|press|select) run\b/i,
  /\brun (?:code|commands)\b/i,
  /\bstart debugger\b/i,
  /\bStep (?:into|over|out)\b/,
  /\brun to cursor\b/i,
  /\bset breakpoint\b/i,
  /\btrace my changes\b/i,
  /\bprint a clue\b/i,
  /\btutor\b/i,
  /\bthe editor\b/i,
  /\bopen (?:stack trace|breakpoints)\b/i,
  /\bpractice (?:git|area)\b/i,
]

/** The part of a text that still speaks of the old game, or undefined. */
export function leftovers(text) {
  for (const pattern of OLD) {
    const hit = text.match(pattern)
    if (hit) return `"${text.slice(Math.max(0, hit.index - 40), hit.index + 40).replaceAll('\n', ' ')}"`
  }
  return undefined
}
