/**
 * Words for a program whose every answer is right, when the job also asked for a
 * way of getting there: calling itself, reading only a few things, leaving the
 * given list alone, asking a question before its answer is read. The engines say
 * that something is missing, and this says what that was.
 */
import type { RunReport, Task } from '../types'
import { tick, type Finding } from './say'

type Told = [species: string, say: string, more: string, fix?: string]

const SEARCH: Told = ['side-door', 'The place is right, and I had to read nearly the whole row to find it.', 'Look at the middle one, throw away the half that cannot have it, and do the same with the rest.']
/** by the name of the way the job asks for */
const BY_METHOD: Record<string, Told> = {
  unchanged: ['twin', 'The answer is right, and the list that was handed in is not the same any more.', 'Make a copy first, `list(row)`, and change only the copy.'],
  turns: ['side-door', 'The order is right, and the turns were not taken one by one from the front.', 'Take the front one with `popleft()`, once for each turn, and stop as soon as it has enough.'],
  integer: ['cut-coin', 'The count is right, and it came back as a decimal.', 'A count that starts at `0.0` stays a decimal for ever. One that starts at `0` does not.'],
  lower: SEARCH, departure: SEARCH, bounds: SEARCH,
  insert: ['side-door', 'The order is right, and the whole row was sorted again for one new thing.', 'Walk to the place where the new one belongs, and put it in there.'],
  merge: ['side-door', 'The order is right, and it was sorted again from nothing.', 'Both rows are in order already. Compare the first one left in each and take the smaller.'],
  halves: ['side-door', 'The order is right, and it did not come from two sorted halves.', 'Cut the row in the middle, call your function on each half, then merge the two.'],
  pivot: ['side-door', 'The order is right, and a ready-made sort did the work.', 'Pick one value. Put the smaller ones on one side, the bigger ones on the other, and do the same with both.'],
  sift: ['side-door', 'The heap is right, and a ready-made tool did the work.', 'Compare one value with its parent or its children, swap if needed, and follow it one step at a time.'],
  settle: ['side-door', 'The ways are right, and the next stop did not come from the heap.', 'Take each next stop with `heapq.heappop()`, and skip the offers that are too old.'],
  heap: ['side-door', 'The answer is right, and the whole list was sorted for it.', 'A heap gives the smallest again and again with `heapq.heappop()`, without sorting the rest.'],
}

const WITH = 'with open("notes.txt", "w") as file:\n    file.write("tea")'
const HIDDEN = 'The sign does not show that.'
/** by what the engine says; `file` is the name of a file in its words */
const BY_WORDS: [RegExp, (file: string) => Told][] = [
  [/called itself while it ran/, () => ['side-door', 'Every answer is right, and no function here called itself while it ran. This job asks for that.', 'Let the function call itself on something smaller, and answer straight away when there is almost nothing left.']],

  // Python: questions, answers and files
  [/^The words are right\. Show each question/, () => ['shuffler', 'The words are right, but not their moment. Each question has to stand there, with its last space, before I read the answer.', 'What stands in the brackets of `input()` is shown first, and then I wait.', 'name = input("Who is there? ")']],
  [/^Files keep every space/, () => ['wide-gap', 'To the eye the sign is right. At the end of some line there is a space too many, or one too few.', '`.strip()` cuts off the spaces as well as the line break. `.rstrip("\\n")` cuts off only the line break.', 'line = line.rstrip("\\n")']],
  [/^Read (\S+) before you make the new file/, f => ['missing-rung', `The sign is right tonight, and no line opened ${f} to read it.`, 'What comes out has to come from that file. On another night there is something else in it.']],
  [/^Write (\S+) and close it/, f => ['missing-rung', `At the end, ${f} was not there, or it was still open for writing.`, 'What is written is safe in the file only when the file is closed. `with` closes it by itself.', WITH]],
  [/^Open (\S+) again after you save it/, f => ['missing-rung', `${f} is saved, and no line opened it again after that to read it.`, 'What the sign says has to come out of the saved file, not from what the program still remembers.']],
  [/^The screen and (\S+) must show the same/, f => ['plain-moth', `The sign says one thing, and ${f} says another.`, 'Read the file back at the very end, and print exactly what was in it.']],
  [/^The spaces at the ends of the lines in (\S+) differ/, f => ['wide-gap', `At the end of some line in ${f} there is a space too many, or one too few. ${HIDDEN}`, 'Print each line with `repr()` around it. Then every space at its end can be seen.', 'print(repr("tea "))   # \'tea \'']],
  [/^(\S+) should be empty when/, f => ['forgotten-corner', `Tonight there was nothing to save, and ${f} is not empty. ${HIDDEN}`, 'When there is nothing to save, nothing may be written, not even a line break.']],
  [/^(\S+) ends with a blank line/, f => ['folded-line', `${f} ends with an empty line that nobody asked for. ${HIDDEN}`, '`print` ends its line by itself, and `file.write()` never does. A `"\\n"` on top of that makes one line more.']],
  [/^(\S+) lacks the line break/, f => ['folded-line', `The last line in ${f} has no line break behind it. ${HIDDEN}`, '`file.write()` writes exactly what it is given. Every line needs its own `"\\n"` at the end.', 'file.write("tea\\n")']],
  [/^(\S+) ends with spaces/, f => ['wide-gap', `${f} ends with spaces that nobody asked for. ${HIDDEN}`, 'Print the last line with `repr()` around it. Then every space at its end can be seen.']],

  // Java: objects, readers and records
  [/Create an object of a second top-level class/, () => ['side-door', 'The sign is right. `main` did it all alone, without an object that keeps a `private` value of its own.', 'Write a second class with a `private` field. `main` makes an object of it, and that object does the work.', 'Lamp lamp = new Lamp(3);']],
  [/Call an instance method on the object/, () => ['side-door', 'The sign is right. There is an object with a value of its own, and `main` never asked it for anything.', 'Call one of its methods with a dot, and let that method use the value the object keeps.', 'lamp.dim(2);']],
  [/Read a line with readLine\(\)/, () => ['side-door', 'The sign is right, and no line was read with `readLine()` from a `BufferedReader`. This job asks for that.', '`readLine()` gives one whole line as a text, with all the spaces in it.', 'String line = in.readLine();']],
  [/write\(\) on a StringWriter/, () => ['side-door', 'The sign is right, and nothing was written with `write()` into a `StringWriter`. This job asks for that.', 'A `StringWriter` collects what is written into it. `toString()` gives all of it at the end.', 'out.write("tea");']],
  [/try-with-resources/, () => ['side-door', 'The sign is right. The reader and the writer are not both closed by a `try` that opened them.', 'What is opened inside the round brackets behind `try` is closed by itself when its braces end.', 'try (Box a = new Box(); Box b = new Box()) {']],
  [/Call super\.\w+ on this object/, () => ['frozen-answer', 'The answer is right with this rate. When the parent class gets another rate, it will be wrong.', '`super.` in front of a method asks the parent class, on this very object. Work on with what it gives back.', 'return super.size() + 1;']],
  [/^The text matches\. Read the record/, () => ['side-door', 'The text is right, and it did not come from asking the record with `id()` and `power()`.', 'A record has one method for each of its parts, with the same name. From outside, only those work.', 'seat.row()']],
]

export function ruleFinding(task: Task, rule: NonNullable<RunReport['rule']>): Finding {
  let told = task.method ? BY_METHOD[task.method] : undefined
  for (const [words, tell] of BY_WORDS) {
    const m = told ? null : words.exec(rule.message)
    if (m) told = tell(tick(m[1] ?? ''))
  }
  const [species, say, more, fix] = told ?? ['side-door', 'What came out is right, and the way there is not the one this job asks for.', 'Read the job once more and look for the word that says how.']
  return { species, say, more, ...(fix && { fix }), ...(rule.line && { line: rule.line }) }
}
