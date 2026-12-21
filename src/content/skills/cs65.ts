/**
 * CS 65, Introduction to Computer Science I, as Saltwick teaches it: Python
 * from the first printed word to a program of a few hundred lines. The Git
 * houses belong to this course. The four that keep your own work safe are done
 * by the end of the fifth street, so every build from there on is really kept.
 *
 * `lines` of builds 1 to 6, the Ferry and the Island come from answers that were
 * written out in full and run (lines that are not empty, the two finals with a
 * quarter to a third on top for somebody less practised). The others are estimates.
 *
 * Wrong ideas (`slips`) come mostly from the lists of Progmiscon (Python) and of
 * Eckert and Kautz (2026), and from docs/research/novices.md and outside.md. Those
 * for files, tables, pictures, windows, tests, objects that get saved, and the last
 * two houses about order and depth are teaching experience without a study behind them.
 */
import type { Course, Street, Topic } from './types'

const quay: Street = {
  name: 'The Quay',
  about: 'Say something, remember something, work something out, find a mistake, decide.',
  lessons: [
    {
      id: '65-strings', title: 'Radio Tower', isNew: 'grow',
      idea: 'Make a sign say exactly the words you want, quotes and line breaks included.',
      skills: [
        { id: '65.print.text', can: 'make the screen say the exact words I put between quotes', needs: ['base.key.symbols'], shows: ['write', 'read'], mixes: ['65.name.show'], slips: ['The quotes show up on the sign too.', 'I can leave the quotes off, it knows I mean the word.'] },
        { id: '65.print.lines', can: 'show several things under each other, in the order I wrote them, with an empty line where I want one', needs: ['65.print.text'], shows: ['write', 'read'], mixes: ['65.out.end'], slips: ['It does all the lines at the same moment, so the order does not matter.', 'The next print carries on right behind the last one, on the same line.'] },
        { id: '65.print.marks', can: 'put a quote mark, a new line or a tab inside the words', needs: ['65.print.lines'], shows: ['write', 'read'], slips: ['Backslash n shows up as a backslash and an n.', 'A quote inside the words is fine, it can tell which one is the last.'] },
      ],
    },
    {
      id: '65-names', title: 'Ferry Office', isNew: false,
      idea: 'Give a value a name, so the sign can show something that changes every night.',
      skills: [
        { id: '65.name.store', can: 'hang a name on a value with one equals sign', needs: ['65.print.text'], shows: ['write', 'say'], mixes: ['65.bool.equal'], slips: ['The equals sign says that both sides are the same.', 'I can also write it the other way round, value first.'] },
        { id: '65.name.show', can: 'show what a name stands for, not the name itself', needs: ['65.name.store'], shows: ['write', 'read'], mixes: ['65.print.text'], slips: ['With quotes round it I still get the value.', 'It shows the name, because that is what I typed.'] },
        { id: '65.name.good', can: 'pick a name that is allowed and tells the next person what is in it', needs: ['65.name.store'], shows: ['write', 'say'], mixes: ['65.prog.comment'], slips: ['Because I called it biggest, it holds the biggest one.', 'Any word will do as a name, even if or print.', 'Stop and stop are the same name.'] },
      ],
    },
    {
      id: '65-variables', title: 'The Crane', isNew: false,
      idea: 'Work with numbers, and change what a name stands for.',
      skills: [
        { id: '65.num.sum', can: 'add, take away and multiply with numbers and names, also below zero', needs: ['65.name.show', 'base.arith.four', 'base.number.negative'], shows: ['write', 'read'], slips: ['An x between two names multiplies them.', 'Two names next to each other are multiplied, like in maths.'] },
        { id: '65.name.update', can: 'change a value using the old one, like count = count + 1', needs: ['65.num.sum'], shows: ['write', 'read', 'hand'], slips: ['count = count + 1 is impossible, nothing equals itself plus one.', 'Writing count + 1 on its own line is enough to change it.'] },
        { id: '65.name.stays', can: 'tell what every name holds after a few lines, even when one was made from another', needs: ['65.name.update'], shows: ['read', 'hand', 'say'], mixes: ['65.mem.shared'], slips: ['If b = 3 * a, then b changes whenever a changes.', 'After b = a, the value has moved out of a.', 'A name remembers all the values it ever had.'] },
      ],
    },
    {
      id: '65-recipe', title: 'The Ferry Kitchen', isNew: true,
      idea: 'Tell a cook who does exactly what you say, and nothing you only meant. Steps like these are called an algorithm, after al-Khwarizmi of Baghdad.',
      skills: [
        { id: '65.plan.literal', can: 'write steps that still work when the reader takes every word literally', needs: ['65.print.lines'], shows: ['write', 'read', 'say'], slips: ['It is clear what I mean, so I can leave the small steps out.', 'The computer will notice when a step makes no sense.'] },
        { id: '65.plan.words', can: 'plan a program in plain words first: what comes in, what I do with it, what comes out', needs: ['65.plan.literal', '65.name.store'], shows: ['write', 'say'], slips: ['Planning is for big programs, small ones I just type.', 'A plan has to look like code already.'] },
        { id: '65.plan.lines', can: 'turn each step of my plan into a line that runs', needs: ['65.plan.words', '65.num.sum'], shows: ['write'], slips: ['One sentence of the plan is always one line of code.', 'I can use a value one line before I work it out.'] },
      ],
    },
    {
      id: '65-first', title: 'The Sweet Boat', isNew: 'grow',
      idea: 'Write a whole small program on an empty page, and know what it should say before it says it.',
      skills: [
        { id: '65.prog.whole', can: 'start on an empty page and write a small program that does one whole job', needs: ['65.plan.lines', '65.name.update'], shows: ['write'], slips: ['I need to see one like it first.', 'Only the last line counts, the ones above are just preparation.'] },
        { id: '65.prog.expect', can: 'work out by hand what it should say before I run it', needs: ['65.num.sum'], shows: ['hand', 'say'], slips: ['Whatever it says is right, computers do not make mistakes.', 'I can see after running whether it looks right.'] },
        { id: '65.prog.comma', can: 'show words and values together on one line', needs: ['65.name.show'], shows: ['write', 'read'], slips: ['The comma shows up on the sign.', 'I have to put the space in myself, or the words stick together.'] },
        { id: '65.prog.comment', can: 'leave notes in my code that say why, which the computer skips', needs: ['65.prog.whole'], shows: ['write', 'read'], mixes: ['65.name.good', '65.test.promise'], slips: ['Notes slow the program down.', 'A good note says what the line does, like: adds one.', 'The computer reads my note and does it.'] },
      ],
    },
    {
      id: '65-faults', title: 'The Net Mender', isNew: true,
      idea: 'Something went wrong. Read what it tells you, find the hole, mend one thing, look again.',
      skills: [
        { id: '65.bug.message', can: 'read an error message: what kind it is, and which line to look at', needs: ['65.prog.whole'], shows: ['read', 'say'], mixes: ['65.err.name'], slips: ['The mistake is always on the line it names.', 'Red text means I broke the computer.', 'The message is not for me, I just look for what is different.'] },
        { id: '65.bug.kinds', can: 'tell apart: it will not start, it stops halfway, it runs but says the wrong thing', needs: ['65.bug.message', '65.prog.expect'], shows: ['read', 'say'], slips: ['If there is no error, the program is right.', 'When it stops on line 5, lines 1 to 4 did not happen either.'] },
        { id: '65.bug.hunt', can: 'find a mistake on purpose: what should it say, what does it say, one guess, one change, look again', needs: ['65.bug.kinds'], shows: ['write', 'say'], slips: ['It is quicker to change three things at once.', 'If my change did not help, I leave it in anyway.', 'Best to delete it all and start again.'] },
      ],
    },
    {
      id: '65-booleans', title: 'Customs House', isNew: false,
      idea: 'Ask questions whose answer is only ever true or false. George Boole worked out sums for them long before there were computers.',
      skills: [
        { id: '65.bool.compare', can: 'ask whether one number is bigger, smaller, at least or at most another, and keep the answer under a name', needs: ['65.name.show', 'base.number.order'], shows: ['write', 'read'], slips: ['At least 5 is written > 5.', 'I can write => instead of >=.', 'true and True are the same.'] },
        { id: '65.bool.equal', can: 'ask whether two things are exactly the same, with ==, or not the same, with !=', needs: ['65.bool.compare'], shows: ['write', 'read'], mixes: ['65.name.store', '65.cls.same'], slips: ['One equals sign asks whether they are the same.', 'Yes and yes are the same word, so it says True.'] },
        { id: '65.bool.join', can: 'join questions with and, or, not', needs: ['65.bool.equal'], shows: ['write', 'read', 'hand'], mixes: ['65.bool.range'], slips: ['colour == "red" or "blue" asks about both colours.', 'or means one of them but not both.', 'not (a and b) is the same as not a and not b.'] },
        { id: '65.bool.range', can: 'ask whether a number lies between two edges, and get both edges right', needs: ['65.bool.join'], shows: ['write', 'read'], mixes: ['65.bool.join'], slips: ['Under 10 and over 20 is a range, so I write and.', 'It does not matter whether the edge itself counts.'] },
      ],
    },
    {
      id: '65-conditions', title: 'The Drawbridge', isNew: 'grow',
      idea: 'Let the program choose what to do. What belongs to the choice is pushed in, an idea Python took from a teaching language called ABC.',
      skills: [
        { id: '65.if.two', can: 'do something only when it is true, and something else when it is not', needs: ['65.bool.equal'], shows: ['write', 'read'], mixes: ['65.while.until', '65.err.catch'], slips: ['The else part always runs, it comes after.', 'When the answer is no, the program stops there.', 'An if needs an else, or it does not work.'] },
        { id: '65.if.indent', can: 'say which lines belong to the if and which run every time', needs: ['65.if.two'], shows: ['read', 'write'], slips: ['How far a line is pushed in is only for looks.', 'The line after the if only runs when the answer was yes, even if it is not pushed in.', 'The lines under the if repeat for as long as it stays true.'] },
        { id: '65.if.chain', can: 'choose between many things with elif, tests in the right order', needs: ['65.if.indent', '65.bool.range'], shows: ['write', 'read'], mixes: ['65.if.nest'], slips: ['All the branches that are true run, one after another.', 'It picks the best match, so the order does not matter.', 'Several ifs in a row do the same as if and elif.'] },
        { id: '65.if.nest', can: 'put a decision inside a decision', needs: ['65.if.indent', '65.bool.join'], shows: ['write', 'read'], mixes: ['65.if.chain'], slips: ['The inner question is asked even when the outer answer was no.', 'An else belongs to the first if, wherever it stands.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-1', title: 'The Parrot Who Judges You', lines: 20,
    job: 'A parrot on the quay says out loud what it thinks of your evening. Three values are set at the top: how many biscuits you ate, how many hours you slept, and whether it is raining. The program works out one mood number from them, picks one of at least four moods from it, and says three lines: a greeting with one of the numbers in it and a squawk between quote marks, a verdict, and one piece of advice that depends on two of the three values together. The edges between the moods are written down in a note, and before the first run you write on paper what it will say.',
    toy: 'A loud parrot on a post by the water. The three values are dials on its perch, and it says your lines. Your sister turns the dials and tries to get the mood she has not heard yet. The same file runs on her own laptop with the three values at the top.',
    uses: ['65.print.marks', '65.name.good', '65.name.stays', '65.prog.whole', '65.prog.expect', '65.prog.comma', '65.prog.comment', '65.bug.hunt', '65.bool.range', '65.if.chain', '65.if.nest'],
  },
}

const lampStreet: Street = {
  name: 'Lamp Street',
  about: 'Many values at once, going round and round, and words of your own that answer. At the end the same program runs on your own laptop.',
  lessons: [
    {
      id: '65-sequences', title: 'The Laundry', isNew: 'grow',
      idea: 'Keep many things in one row and take any of them, from either end.',
      skills: [
        { id: '65.list.index', can: 'make a list with square brackets, and get one thing from it by its place, counting from 0', needs: ['65.name.show'], shows: ['write', 'read'], mixes: ['65.range.index', '65.dict.look'], slips: ['The first one is number 1.', 'A list of 4 things has a number 4.'] },
        { id: '65.list.end', can: 'ask how long a list is, and take the last one', needs: ['65.list.index', '65.num.sum', 'base.number.negative'], shows: ['write', 'read'], slips: ['The last one is at len(list).', 'The -1 takes one away from the list.'] },
        { id: '65.list.slice', can: 'copy a piece of a list and say exactly what is in it, and put two pieces together with +', needs: ['65.list.end'], shows: ['write', 'read'], mixes: ['65.loop.range', '65.tuple.pair'], slips: ['The end place is included.', 'Cutting a piece out makes the old list shorter.', '[2:5] means start at 2 and take 5.'] },
        { id: '65.list.in', can: 'ask whether something is in a list', needs: ['65.list.index', '65.bool.equal'], shows: ['write', 'read'], mixes: ['65.list.where'], slips: ['It tells me where it is.', 'It has to be the whole list that matches.'] },
      ],
    },
    {
      id: '65-loops', title: 'The Bell Tower', isNew: false,
      idea: 'Go round again and keep count. Checking tables of sums made by tired people, Charles Babbage wished in 1821 that steam could do it.',
      skills: [
        { id: '65.loop.each', can: 'do the same thing for everything in a list', needs: ['65.list.index', '65.if.indent'], shows: ['write', 'read', 'hand'], mixes: ['65.dict.walk', '65.range.index'], slips: ['It does the first line for all of them, then the second line for all of them.', 'The name after for holds the whole list.', 'I have to move on to the next one myself.'] },
        { id: '65.loop.total', can: 'add up all the numbers in a list, with total = total + n or shorter: total += n', needs: ['65.loop.each', '65.name.update'], shows: ['write', 'read', 'hand'], mixes: ['65.loop.count'], slips: ['Starting at 0 inside the loop is fine too.', 'I do not need a start, it begins at nothing by itself.', 'total =+ n does the same.'] },
        { id: '65.loop.count', can: 'count only the ones I care about', needs: ['65.loop.total', '65.if.two'], shows: ['write', 'read'], mixes: ['65.loop.total'], slips: ['Counting them means adding their values.', 'The last count goes inside the loop, so I see it.'] },
        { id: '65.loop.range', can: 'go round a set number of times, with a start, a stop and a step', needs: ['65.loop.each'], shows: ['write', 'read'], mixes: ['65.list.slice'], slips: ['range(1, 5) goes up to and including 5.', 'range(5) starts at 1.'] },
      ],
    },
    {
      id: '65-arithmetic', title: 'The Tile Works', isNew: 'grow',
      idea: 'Halves, squares, and what is worked out first.',
      skills: [
        { id: '65.num.divide', can: 'divide, and know that the answer always has a point in it', needs: ['65.num.sum', 'base.fraction.decimal'], shows: ['write', 'read'], mixes: ['65.num.groups'], slips: ['6 / 2 gives a whole 3.', 'It leaves off what is behind the point.'] },
        { id: '65.num.power', can: 'write a square or any other power', needs: ['65.num.sum', 'base.power.what'], shows: ['write', 'read'], slips: ['5 ** 2 is 5 times 2.', 'I can write 5^2 like on my calculator.'] },
        { id: '65.num.order', can: 'say what is worked out first in a long sum, and use brackets to change it', needs: ['65.num.divide', '65.num.power', 'base.arith.order'], shows: ['read', 'hand', 'write'], slips: ['It works from left to right, whatever the signs are.', 'a + b / 2 is the middle of a and b.'] },
        { id: '65.num.apart', can: 'say how far apart two numbers are, whichever of them is bigger, with abs', needs: ['65.num.order', 'base.number.negative'], shows: ['write', 'read'], slips: ['a - b is how far apart they are, with or without a minus.', 'abs turns the sign round, so abs(5) is -5.'] },
      ],
    },
    {
      id: '65-functions', title: 'The Fare Machine', isNew: 'grow',
      idea: 'Teach the machine a new word that takes something in and hands something back.',
      skills: [
        { id: '65.func.define', can: 'make a word of my own with def, and know that nothing happens until I call it', needs: ['65.if.indent', '65.num.sum'], shows: ['write', 'read'], mixes: ['65.func.value'], slips: ['The lines in it run when the computer reads them the first time.', 'I can call it above the place where I define it.', 'Its name without the brackets calls it too.'] },
        { id: '65.func.params', can: 'hand values in, matched up by their places', needs: ['65.func.define'], shows: ['write', 'read', 'say'], mixes: ['65.func.keyword'], slips: ['The names I hand in have to be the same as the names inside.', 'It works out by itself which number is the price.', 'I have to give the values inside the function again.'] },
        { id: '65.func.return', can: 'hand an answer back and do something with it', needs: ['65.func.params', '65.name.store'], shows: ['write', 'read'], mixes: ['65.func.print', '65.err.raise'], slips: ['The answer appears in a name called like the function.', 'Calling it is enough, the answer is kept somewhere.', 'It hands back several values, one after another.'] },
        { id: '65.func.print', can: 'say the difference between showing a value and handing it back', needs: ['65.func.return'], shows: ['write', 'read', 'say'], mixes: ['65.func.return', '65.obj.show'], slips: ['print and return do the same, I can see the number either way.', 'None means it is broken.'] },
        { id: '65.func.early', can: 'answer early and leave when the case is already clear', needs: ['65.func.return', '65.if.two'], shows: ['write', 'read'], mixes: ['65.ctl.break'], slips: ['After return the rest of the function still runs.', 'A function can have only one return.', 'To answer yes or no I always need an if, one return True and one return False.'] },
      ],
    },
    {
      id: '65-split', title: 'The Relay Kitchen', isNew: true,
      idea: 'A wish that is too big for one cook becomes five small jobs, each with a name.',
      skills: [
        { id: '65.func.nest', can: 'use one function inside another, and work out nested calls from the inside out', needs: ['65.func.return'], shows: ['write', 'read', 'hand'], slips: ['The outer one is worked out first, because I read it first.', 'A return in the small one ends the big one too.'] },
        { id: '65.func.flow', can: 'say in which order things show up when functions call each other', needs: ['65.func.nest', '65.func.print'], shows: ['read', 'hand'], slips: ['It runs the file from top to bottom, so the function on top goes first.', 'After a call it does not come back to where it was.'] },
        { id: '65.split.jobs', can: 'cut a big wish into small jobs, one function each, and say why that is better', needs: ['65.func.nest', '65.plan.words'], shows: ['write', 'say'], slips: ['Functions are only worth it when I need the same thing twice.', 'One function can read, work out and show, that saves lines.', 'I cut it wherever it gets long.'] },
        { id: '65.split.main', can: 'write one short function that runs the others, so I can read the whole plan in it', needs: ['65.split.jobs', '65.func.flow'], shows: ['write'], slips: ['main is a special word, it starts by itself.', 'The small ones should call the next one along, like a chain.'] },
      ],
    },
    {
      id: '65-types', title: 'Lost Property', isNew: 'grow',
      idea: 'Tell a number from writing that only looks like one, and nothing at all from zero. Writing a sign for "nothing here" took people over a thousand years.',
      skills: [
        { id: '65.type.tell', can: 'say what kind of thing a value is: whole number, number with a point, text, true or false, or None', needs: ['65.bool.equal', '65.num.divide', '65.func.print'], shows: ['read', 'write'], mixes: ['65.type.clash'], slips: ['"3" is a number, I can see that it is a 3.', 'None is the same as 0 or as empty text.', '4.0 is a whole number.'] },
        { id: '65.type.join', can: 'join and repeat text with + and *', needs: ['65.type.tell'], shows: ['write', 'read'], slips: ['"3" + "4" is 7.', 'When I join two words it puts a space between them.'] },
        { id: '65.type.clash', can: 'explain and mend a line that mixes text and numbers', needs: ['65.type.join', '65.bug.message'], shows: ['read', 'write', 'say'], mixes: ['65.type.tell'], slips: ['It turns the number into text for me, it is obvious what I want.', 'print does it with a comma, so + does it too.'] },
      ],
    },
    {
      id: '65-best', title: 'The Weighing Jetty', isNew: true,
      idea: 'Walk past all of them once and know the biggest, the middle, and whether there was one at all. With a pencil first.',
      skills: [
        { id: '65.trace.table', can: 'follow a loop on paper, with one column for every name', needs: ['65.loop.total', '65.name.stays'], shows: ['hand', 'read'], slips: ['I only need to look at the last time round.', 'I can write down what I expect, that is quicker than going line by line.'] },
        { id: '65.loop.best', can: 'find the biggest or the smallest with a loop, and where it is', needs: ['65.trace.table', '65.loop.range', '65.bool.compare'], shows: ['write', 'read', 'hand'], mixes: ['65.list.builtin', '65.sort.pick'], slips: ['Starting the biggest at 0 always works.', 'Starting the smallest at 0 works too.', 'The biggest one so far is the one just before.'] },
        { id: '65.loop.mean', can: 'work out an average, and say what to do when there is nothing to average', needs: ['65.loop.count', '65.num.divide', 'base.average.what'], shows: ['write'], slips: ['The average of nothing is 0, it will work that out.', 'I divide every time round.', 'I divide by the total.'] },
        { id: '65.loop.flag', can: 'find out whether at least one of them, or every one of them, fits', needs: ['65.loop.each', '65.bool.join', '65.func.early'], shows: ['write', 'read'], slips: ['As soon as one does not fit, the answer is no.', 'If the last one fits, the answer is yes.'] },
        { id: '65.list.builtin', can: 'use sum, max, min and len, also max of just two numbers, and know which loop each one stands for', needs: ['65.loop.best', '65.loop.mean'], shows: ['write', 'say'], mixes: ['65.loop.best'], slips: ['max tells me where the biggest one is.', 'max of an empty list is 0.'] },
        { id: '65.trace.purpose', can: 'say in one plain sentence what a piece of code is for', needs: ['65.trace.table'], shows: ['say', 'read'], slips: ['What it is for means reading every line out loud.', 'The name on it tells me what it does.'] },
      ],
    },
    {
      id: '65-history', title: "Florin's Cart", isNew: false,
      idea: 'Keep an old copy safe, so you can always go back.',
      skills: [
        { id: '65.keep.copy', can: 'keep a picture of a good version, so later changes cannot spoil it', needs: ['65.loop.each', '65.func.return', '65.if.chain'], shows: ['write', 'read'], slips: ['The old picture changes along with the wall.', 'Saving again keeps both versions.'] },
        { id: '65.keep.differ', can: 'find out whether two versions differ, down to one space', needs: ['65.bool.equal', '65.func.return'], shows: ['write', 'read'], slips: ['One space more is still the same.', 'If they look the same, they are the same.'] },
      ],
    },
    {
      id: '65-shell', title: 'The House With Two Doors', isNew: true,
      idea: 'The fire in your lamp is also in your own laptop. It is called Python there too.',
      skills: [
        { id: '65.run.what', can: 'say what a program, an editor and an interpreter are, and who does what', needs: ['65.bug.kinds'], shows: ['say'], slips: ['The editor runs my program.', 'The computer understands Python by itself.', 'The program knows what I want it for.'] },
        { id: '65.run.file', can: 'write a program in a file on my own laptop, save it, and start it by typing its name in the terminal', needs: ['65.run.what', 'base.file.folder', 'base.app.install'], shows: ['write'], slips: ['What I see in the editor is what runs, saved or not.', 'I double-click it and the answer stays on the screen.', 'The terminal finds my file, wherever I saved it.'] },
        { id: '65.run.shell', can: 'try one line at a time in the shell before I put it in my program', needs: ['65.run.file', '65.func.nest'], shows: ['write', 'read'], slips: ['What I type in the shell is saved in my file.', 'In a file I can also leave out print and still see the answer.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-2', title: 'The Stair Organ', lines: 35,
    job: 'A tune is a list of numbers, one for each note, and 0 is a rest. Yesterday\'s tune and tonight\'s stand at the top. Write the organ in at least five functions and a main: one hands back a note moved up or down but leaves a rest a rest, one counts the notes that sound, one finds the highest, one says whether the tune, moved, fits under a ceiling, and one plays: it shows one number for each note, moved, and the last note twice. When tonight\'s tune does not fit, the organ keeps yesterday\'s. When the two differ, it first shows the first three notes as a try-out. It says in one line how many notes sound, and whether there is a rest at all. An empty tune plays nothing and breaks nothing. Before running it, write the table for a tune of four notes by hand.',
    toy: 'A flight of stairs in Lamp Street that is also an organ. Every number becomes a pipe that sounds and holds you, so you climb your own tune. Your sister types in another list, hears it, and finds out whether anybody can climb it. On her laptop the same file shows the numbers.',
    uses: ['65.list.in', '65.list.slice', '65.loop.count', '65.loop.range', '65.num.order', '65.func.early', '65.func.flow', '65.split.main', '65.type.clash', '65.loop.best', '65.loop.flag', '65.list.builtin', '65.trace.table', '65.trace.purpose', '65.keep.copy', '65.keep.differ', '65.run.file', '65.run.shell'],
  },
}

const market: Street = {
  name: 'The Market',
  about: 'Programs that talk with somebody, count things into boxes, and know when to stop.',
  lessons: [
    {
      id: '65-packing', title: 'The Egg House', isNew: false,
      idea: 'Full boxes, and the eggs left over.',
      skills: [
        { id: '65.num.groups', can: 'count how many full boxes I get, with //', needs: ['65.num.divide', 'base.arith.remainder'], shows: ['write', 'read', 'say'], mixes: ['65.num.divide', '65.num.left'], slips: ['7 // 2 is 3.5.', 'It rounds to the nearest, so 11 // 4 is 3.'] },
        { id: '65.num.left', can: 'say what is left over, with %, and tell even from odd', needs: ['65.num.groups', '65.bool.equal'], shows: ['write', 'read', 'say'], mixes: ['65.num.groups', '65.num.wrap'], slips: ['% has to do with percent.', '3 % 5 is 0, because 5 does not fit into 3.'] },
        { id: '65.num.wrap', can: 'make a number go round like a clock', needs: ['65.num.left', 'base.time.clock'], shows: ['write', 'read'], mixes: ['65.num.left'], slips: ['With 12 places the wheel can stop on number 12.', 'For more than one round I need a loop.'] },
        { id: '65.num.fill', can: 'count boxes when the last one may be half empty', needs: ['65.num.groups', '65.num.order'], shows: ['write', 'read'], mixes: ['65.fmt.round'], slips: ['I always add one box, just to be sure.', 'Dividing and rounding gives the right number of boxes.'] },
      ],
    },
    {
      id: '65-conversion', title: 'The Weights Shop', isNew: false,
      idea: 'Turn writing into numbers and back again.',
      skills: [
        { id: '65.conv.number', can: 'turn text into a number, with a point or without', needs: ['65.type.clash'], shows: ['write', 'read'], mixes: ['65.in.number'], slips: ['int(tag) changes tag itself.', 'int("2.7") gives 2.', 'int rounds, so int(2.7) is 3.'] },
        { id: '65.conv.text', can: 'turn a number into text so I can join it to words', needs: ['65.type.clash', '65.func.nest'], shows: ['write', 'read'], slips: ['str is only for things that are already text.', 'I can still do sums with it afterwards.'] },
        { id: '65.conv.keep', can: 'leave a code like 007 as text, because it is not an amount', needs: ['65.conv.number'], shows: ['write', 'say'], slips: ['Everything made of digits should be a number.', 'The number remembers its zeros in front.'] },
      ],
    },
    {
      id: '65-input', title: 'Telephone Exchange', isNew: false,
      idea: 'Ask somebody something, and work with what they say.',
      skills: [
        { id: '65.in.ask', can: 'ask a question, wait, and keep the answer under a name', needs: ['65.name.store', '65.func.nest'], shows: ['write', 'read'], slips: ['The program runs on while they are still typing.', 'Calling input is enough, I can use the answer later by saying input again.', 'What I want to know is written in the brackets, so it knows what to look for.'] },
        { id: '65.in.number', can: 'read a number that somebody types, and calculate with it', needs: ['65.in.ask', '65.conv.number'], shows: ['write', 'read'], mixes: ['65.conv.number'], slips: ['When they type 5, I get the number 5.', 'Adding two answers adds the numbers.'] },
      ],
    },
    {
      id: '65-output', title: 'The Print Shop', isNew: false,
      idea: 'Choose what goes between the words, and what goes at the end of the line.',
      skills: [
        { id: '65.out.sep', can: 'choose what stands between the things I show', needs: ['65.prog.comma'], shows: ['write', 'read'], mixes: ['65.out.end'], slips: ['sep also comes after the last one.', 'I can leave the word sep off, it sees that the slash goes in between.'] },
        { id: '65.out.end', can: 'stay on the same line after a print, and finish the line later', needs: ['65.out.sep', '65.loop.each'], shows: ['write', 'read'], mixes: ['65.out.sep', '65.print.lines'], slips: ['end is only for the last print of the program.', 'After end="" the next print still starts on a new line.'] },
      ],
    },
    {
      id: '65-range', title: 'The Harbour Steps', isNew: true,
      idea: 'Up, down, every second step, and always knowing whether you hold the place or the thing.',
      skills: [
        { id: '65.range.list', can: 'write down exactly which numbers a range gives, also backwards', needs: ['65.loop.range', 'base.number.negative'], shows: ['read', 'hand', 'write'], slips: ['range(5, 0) counts down by itself.', 'Counting down, the stop is included.', 'range(10, 0, -3) ends at 0.'] },
        { id: '65.range.index', can: 'choose whether my loop hands me the place or the thing itself', needs: ['65.range.list', '65.list.end'], shows: ['write', 'read'], mixes: ['65.loop.each', '65.list.index'], slips: ['With for i in shirts, i is the place.', 'With range(len(shirts)), i is the shirt.', 'Changing the thing changes it in the list too.'] },
        { id: '65.range.letters', can: 'go through a word letter by letter', needs: ['65.loop.count', '65.type.join'], shows: ['write', 'read'], slips: ['It goes through a sentence word by word.', 'Spaces are skipped.'] },
        { id: '65.range.build', can: 'build a new word letter by letter, starting from one with nothing in it, also back to front', needs: ['65.range.letters', '65.loop.total'], shows: ['write', 'read'], mixes: ['65.loop.total', '65.list.build'], slips: ['new + letter on its own line makes new longer.', 'Starting with a space or with nothing makes no difference.', 'letter + new and new + letter give the same word.'] },
        { id: '65.range.pair', can: 'walk through two lists that belong together, side by side', needs: ['65.range.index'], shows: ['write', 'read'], mixes: ['65.nest.trace'], slips: ['A loop inside a loop pairs them up.', 'If one list is longer than the other, nothing bad happens.'] },
      ],
    },
    {
      id: '65-params', title: 'The Juice Bar', isNew: false,
      idea: 'The usual, unless you say otherwise. A probe was once lost at Mars because two programs meant different units by the same number.',
      skills: [
        { id: '65.func.default', can: 'give a function a usual value, for when nobody says anything', needs: ['65.func.params'], shows: ['write', 'read'], slips: ['The usual value wins, even when I hand in another one.', 'Once I hand in another one, that is the usual one from then on.'] },
        { id: '65.func.keyword', can: 'hand values in by name, in any order', needs: ['65.func.default'], shows: ['write', 'read'], mixes: ['65.func.params'], slips: ['ice=cold makes a name called ice out here as well.', 'The name on the left is mine, the one on the right belongs to the function.'] },
      ],
    },
    {
      id: '65-scope', title: 'The Changing Rooms', isNew: true,
      idea: 'Every call gets a room of its own. What hangs in there is gone when the door closes.',
      skills: [
        { id: '65.scope.rooms', can: 'draw a room for every call and say which names hang in it', needs: ['65.func.flow', '65.trace.table'], shows: ['hand', 'read'], mixes: ['65.echo.trace'], slips: ['The second call still has the values of the first.', 'All functions share one set of names.'] },
        { id: '65.scope.local', can: 'say where a name can be seen, and mend code that uses it somewhere else', needs: ['65.scope.rooms'], shows: ['read', 'write', 'say'], mixes: ['65.scope.caller'], slips: ['After the call I can use total out here, the function made it.', 'If two names are spelled the same, they are the same one.'] },
        { id: '65.scope.caller', can: 'explain why giving a parameter a new value does not change it for whoever called', needs: ['65.scope.rooms', '65.name.stays'], shows: ['read', 'say'], mixes: ['65.scope.local', '65.mem.func'], slips: ['If the function sets price to 0, my price is 0 too.', 'It hands my value back by itself when it is done.'] },
        { id: '65.scope.pass', can: 'pass things in and hand them back instead of sharing one name for everybody', needs: ['65.scope.local', '65.scope.caller'], shows: ['write', 'say'], slips: ['One name that everybody can change is simpler.', 'global makes the program faster and safer.'] },
      ],
    },
    {
      id: '65-while', title: 'The Water Tower', isNew: false,
      idea: 'Keep going until something is true, and then really stop. In 1946 the first show program of a new computer let a shell land, and then it dug a hole.',
      skills: [
        { id: '65.while.until', can: 'repeat for as long as something is true', needs: ['65.loop.total', '65.bool.compare'], shows: ['write', 'read'], mixes: ['65.if.two', '65.echo.stop'], slips: ['It says when to stop, not when to go on.', 'It stops in the middle, the moment the test turns false.', 'It always goes round at least once.'] },
        { id: '65.while.count', can: 'count the rounds, up or down, and hit the number exactly', needs: ['65.while.until', '65.loop.range'], shows: ['write', 'read', 'hand'], slips: ['Counting before or after the print makes no difference.', 'It counts by itself, like a for loop.'] },
        { id: '65.while.ends', can: 'say why a loop ends, and mend one that never does', needs: ['65.while.until', '65.bug.hunt'], shows: ['read', 'say', 'write'], mixes: ['65.while.both'], slips: ['It will notice that nothing changes any more, and stop.', 'With != I am safe, it has to hit the number some time.'] },
        { id: '65.while.both', can: 'stop for whichever of two reasons comes first', needs: ['65.while.count', '65.bool.join', '65.num.groups'], shows: ['write', 'read'], mixes: ['65.while.ends'], slips: ['Stop when it is full or empty, so I join the two tests with or.'] },
      ],
    },
    {
      id: '65-loopctl', title: 'The Fish Auction', isNew: false,
      idea: 'Leave a loop early, skip a turn, and pick the right kind of loop.',
      skills: [
        { id: '65.ctl.break', can: 'leave a loop as soon as I have what I came for', needs: ['65.loop.each', '65.if.two'], shows: ['write', 'read'], mixes: ['65.ctl.continue', '65.func.early'], slips: ['break goes on with the next one.', 'break ends the whole program.', 'break jumps out of the if.'] },
        { id: '65.ctl.continue', can: 'skip one turn and go on with the next', needs: ['65.ctl.break', '65.conv.number'], shows: ['write', 'read'], mixes: ['65.ctl.break'], slips: ['continue means carry on with the line below.', 'continue stops the loop.'] },
        { id: '65.ctl.middle', can: 'write a loop whose way out is in the middle', needs: ['65.ctl.break', '65.while.ends'], shows: ['write', 'read'], slips: ['while True never ends, so it is always a mistake.', 'At some point True becomes False by itself.'] },
        { id: '65.ctl.choose', can: 'choose between for and while, and say why', needs: ['65.while.until', '65.range.list'], shows: ['say', 'write'], slips: ['while is for numbers and for is for lists.', 'A while loop cannot go through a list.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-3', title: 'The Safe With a Temper', lines: 60,
    job: 'A talking safe. The owner types a secret number from 1 to 99 and a word that lies behind the door. The thief at the keyboard sees one dash for every letter of the word and has 7 tries. After each try the safe says higher or lower and how hot that was: how far away counts as burning, hot, warm, cool or ice cold stands in two lists side by side. It also shows a bar of ten signs that loses one for every ten steps you are away, also when the ten are not full. The same number twice in a row makes it sulk: that costs two tries. Typing 0 gives up. When it opens, the word comes out letter by letter on one line, with the number of tries. When it stays shut, it counts down from 3 and then tells the number, like: 4 tens and 7. Six functions or so, with usual values for the tries and for the sign of the bar, and no name shared outside them.',
    toy: 'A safe as big as a door, with a face, on the market. Your sister sets the number on her laptop and hides one word in it. You have to talk it open to read the word. Then you swap.',
    uses: ['65.num.left', '65.num.fill', '65.num.apart', '65.conv.text', '65.in.number', '65.out.end', '65.range.list', '65.range.letters', '65.range.build', '65.range.pair', '65.func.default', '65.func.keyword', '65.scope.pass', '65.scope.local', '65.while.both', '65.while.count', '65.ctl.continue', '65.ctl.middle', '65.ctl.choose', '65.split.main', '65.func.early'],
  },
}

const ribbonRow: Street = {
  name: 'Ribbon Row',
  about: 'Words and lists that get cut, sorted, shared and shown neatly, and programs that do not fall over when somebody types nonsense.',
  lessons: [
    {
      id: '65-text', title: 'The Tailor', isNew: 'grow',
      idea: 'Cut words up, tidy them, and read them from both ends.',
      skills: [
        { id: '65.text.cut', can: 'take the first, the last or a middle piece out of a word', needs: ['65.list.slice', '65.type.join'], shows: ['write', 'read'], slips: ['Letters are counted from 1.', 'A piece from 2 to 5 is five letters long.'] },
        { id: '65.text.fixed', can: 'explain why a word itself never changes, I only ever get a new one', needs: ['65.text.cut', '65.name.stays'], shows: ['read', 'say', 'write'], mixes: ['65.list.out'], slips: ['name.upper() makes name big.', 'I can change one letter with name[0] = "B".'] },
        { id: '65.text.clean', can: 'compare what people type without caring about capitals and spaces at the ends', needs: ['65.text.fixed', '65.in.ask'], shows: ['write', 'read'], mixes: ['65.word.clean'], slips: ['After lower() I can compare with "Yes".', 'strip takes all the spaces out, the ones in the middle too.'] },
        { id: '65.text.find', can: 'find a piece in a text, ask how it starts, and swap a piece for another', needs: ['65.text.fixed', '65.list.in'], shows: ['write', 'read'], mixes: ['65.word.scan'], slips: ['find gives 0 when it is not there.', 'replace swaps only the first one.'] },
        { id: '65.text.ends', can: 'compare two words letter by letter, or one word from both ends, and stop at the first that does not match', needs: ['65.text.cut', '65.range.index', '65.func.early'], shows: ['write', 'read', 'hand'], slips: ['One pair that matches is enough to say yes.', 'From both ends it has to go all the way through, not just to the middle.'] },
        { id: '65.bool.guard', can: 'check that something is there before I look into it, in one test', needs: ['65.text.cut', '65.bool.join'], shows: ['write', 'read'], slips: ['With and, both sides are always worked out.', 'The order of the two tests does not matter.', 'An empty text counts as True, it exists.'] },
      ],
    },
    {
      id: '65-lists', title: 'The Bead Stringer', isNew: false,
      idea: 'Start with an empty string and thread on what you want to keep.',
      skills: [
        { id: '65.list.build', can: 'start with an empty list and add to it one by one', needs: ['65.loop.total', '65.func.return'], shows: ['write', 'read'], slips: ['I need to say how long it will be first.', 'beads = beads.append(3) adds a 3.', 'list[len(list)] = 3 adds one at the end.'] },
        { id: '65.list.keep', can: 'write a function that takes a list and hands back a new one with only the ones that fit', needs: ['65.list.build', '65.loop.count'], shows: ['write'], mixes: ['65.comp.keep'], slips: ['return goes inside the loop, right after I add one.', 'I should throw the bad ones out of the list I got.'] },
        { id: '65.list.neighbour', can: 'compare each one with the one before it without falling off the list', needs: ['65.list.keep', '65.range.index'], shows: ['write', 'read'], slips: ['The first one has nobody before it, so that place gets skipped by itself.', 'Starting at place 0 is fine, list[-1] would give an error and I would notice.'] },
      ],
    },
    {
      id: '65-listmethods', title: 'The Picture House', isNew: false,
      idea: 'Change the row itself, or leave it alone and make a new one.',
      skills: [
        { id: '65.list.where', can: 'find out where something sits, after checking that it is there at all', needs: ['65.list.in', '65.range.index', '65.func.early'], shows: ['write', 'read'], mixes: ['65.list.in'], slips: ['index gives -1 when it is not there.', 'It gives me all the places.'] },
        { id: '65.list.out', can: 'put something in or take it out at the place I want', needs: ['65.list.build', '65.list.where'], shows: ['write', 'read'], mixes: ['65.text.fixed'], slips: ['remove takes all of them out.', 'remove(2) takes out the one at place 2.', 'insert replaces the one that was there.'] },
        { id: '65.list.sort', can: 'put a list in order, smallest or biggest first, and choose whether to change it or get a new one', needs: ['65.list.out', '65.func.print'], shows: ['write', 'read'], mixes: ['65.mem.copy'], slips: ['row = row.sort() gives me the row in order.', 'sorted(row) changes row.', '"10" comes after "9" when I sort texts.', 'Big and small letters make no difference to the order.'] },
      ],
    },
    {
      id: '65-tuples', title: 'The Shoe Shop', isNew: 'grow',
      idea: 'Things that belong together stay together, and can be untied again.',
      skills: [
        { id: '65.tuple.pair', can: 'keep a few things together as one, and give each its own name again', needs: ['65.list.index'], shows: ['write', 'read'], mixes: ['65.list.slice'], slips: ['size, coins = box only takes the first one.', 'The brackets are what makes it a tuple.'] },
        { id: '65.tuple.fixed', can: 'say why a tuple cannot change, and when that is what I want', needs: ['65.tuple.pair', '65.text.fixed'], shows: ['say', 'read'], slips: ['It is a list with round brackets, so I can append.', 'If I need to change it, I have to turn all of them into lists.'] },
        { id: '65.tuple.many', can: 'go through a list of pairs and name both parts straight away', needs: ['65.tuple.pair', '65.list.keep'], shows: ['write', 'read'], slips: ['for name, size in boxes goes through two lists at once.'] },
        { id: '65.tuple.zip', can: 'let enumerate hand me the place together with the thing, and zip tie two lists together', needs: ['65.tuple.many', '65.range.pair'], shows: ['write', 'read'], mixes: ['65.range.pair', '65.range.index'], slips: ['enumerate starts counting at 1.', 'zip tells me when one of the lists is shorter.'] },
        { id: '65.tuple.answer', can: 'hand back two answers at once from a function', needs: ['65.tuple.pair', '65.func.return'], shows: ['write', 'read'], slips: ['Two returns under each other hand back both.', 'I need to call it twice to get both.'] },
      ],
    },
    {
      id: '65-shared', title: 'The Shared Balcony', isNew: true,
      idea: 'Two names on one row of flower pots. Water it from one door and the other door sees it.',
      skills: [
        { id: '65.mem.shared', can: 'say what happens when two names hang on the same list, and ask with is whether they do', needs: ['65.list.out', '65.name.stays'], shows: ['read', 'hand', 'say'], mixes: ['65.mem.copy', '65.name.stays', '65.obj.trace'], slips: ['b = a makes a second list.', 'Lists behave like numbers, so a stays as it was.', 'Any change to b, also b = [], shows up in a.', 'is and == ask the same thing.'] },
        { id: '65.mem.copy', can: 'make a real copy when I want to try something without spoiling the old one', needs: ['65.mem.shared', '65.list.slice'], shows: ['write', 'read'], mixes: ['65.list.sort', '65.mem.shared'], slips: ['A new name is a copy.', 'A copy made in the morning still changes along in the evening.'] },
        { id: '65.mem.func', can: 'say whether a function will change the list I hand in', needs: ['65.mem.shared', '65.scope.caller'], shows: ['read', 'say', 'write'], mixes: ['65.scope.caller'], slips: ['Functions work on a copy, my list is safe.', 'If it changed my list, it has to return it too.', 'A usual value of [] is a new empty list at every call.'] },
        { id: '65.mem.loop', can: 'throw things out of a list without skipping any', needs: ['65.mem.copy', '65.loop.each'], shows: ['read', 'write', 'say'], slips: ['I can remove them while I go through, it notices.', 'It skipped one because two were the same.'] },
      ],
    },
    {
      id: '65-format', title: 'The Sign Painter', isNew: 'grow',
      idea: 'Put numbers neatly inside a sentence, and line them up underneath each other.',
      skills: [
        { id: '65.fmt.fill', can: 'write a sentence with values right inside it', needs: ['65.conv.text'], shows: ['write', 'read'], slips: ['Without the f in front it still fills them in.', 'I can only put names in the braces, no sums.'] },
        { id: '65.fmt.money', can: 'show exactly two places after the point', needs: ['65.fmt.fill', 'base.round.nearest'], shows: ['write', 'read'], mixes: ['65.fmt.round'], slips: ['After showing 2.50 the number itself is shorter too.', 'round(2.5, 2) shows 2.50.'] },
        { id: '65.fmt.round', can: 'round a number, and say when only to show it rounded', needs: ['65.fmt.money', '65.num.fill'], shows: ['write', 'read', 'say'], mixes: ['65.fmt.money', '65.num.fill'], slips: ['I round after every step, then it is most exact.', 'round(2.5) is always 3.'] },
        { id: '65.fmt.pad', can: 'fill a number up with zeros in front, like 06:12', needs: ['65.fmt.fill', '65.num.left'], shows: ['write', 'read'], slips: ['The number now has the zeros in it for good.', '05d adds five zeros.'] },
        { id: '65.fmt.columns', can: 'line up a table, words on the left and numbers on the right', needs: ['65.fmt.pad', '65.tuple.many'], shows: ['write'], slips: ['A tab always lines everything up.', 'A word that is too long gets cut off.'] },
      ],
    },
    {
      id: '65-errors', title: 'Lifeboat Station', isNew: 'grow',
      idea: 'Catch a mistake and carry on. Before his flight in 1962 John Glenn asked Katherine Johnson to check the computer by hand.',
      skills: [
        { id: '65.err.name', can: 'say which kind of mistake stops a program: wrong value, wrong type, divided by zero, place that is not there', needs: ['65.bug.kinds', '65.conv.number', '65.list.index'], shows: ['read', 'say'], mixes: ['65.bug.message'], slips: ['They are all the same: it crashed.', 'A wrong type and a wrong value are the same thing.'] },
        { id: '65.err.catch', can: 'catch a mistake I expect, and do something sensible instead', needs: ['65.err.name', '65.func.early'], shows: ['write', 'read'], mixes: ['65.if.two', '65.dict.missing'], slips: ['After except it goes back and finishes the try part.', 'try runs it again until it works.', 'The except part always runs too.'] },
        { id: '65.err.small', can: 'put only the risky line into the try, the rest into else, and catch only the mistake I mean', needs: ['65.err.catch'], shows: ['write', 'say'], slips: ['One try round the whole program and nothing can go wrong.', 'except without a name is best, it catches everything.'] },
        { id: '65.err.raise', can: 'stop with a clear message of my own when somebody hands me something impossible', needs: ['65.err.small'], shows: ['write', 'read'], mixes: ['65.func.return', '65.test.assert'], slips: ['Printing a warning is just as good.', 'raise is like return, the caller gets the text.'] },
      ],
    },
    {
      id: '65-prompts', title: 'The Gatehouse', isNew: 'grow',
      idea: 'Ask again until the answer fits.',
      skills: [
        { id: '65.ask.valid', can: 'keep asking until somebody types something that can be right', needs: ['65.err.small', '65.ctl.middle', '65.in.number'], shows: ['write'], slips: ['One if is enough, the second time they will get it right.', 'I check the size first and then turn it into a number.'] },
        { id: '65.ask.menu', can: 'run a menu that does what is asked, again and again, until a stop word', needs: ['65.ask.valid', '65.text.clean', '65.if.chain'], shows: ['write', 'read'], slips: ['I ask once above the loop, that is enough.', 'The stop word is an answer too, so it counts.'] },
      ],
    },
    {
      id: 'git-start', title: "Florin's Empty Album", isNew: 'grow',
      idea: 'A new album for a new project, kept by a tool that Linus Torvalds wrote in 2005 because his old one was taken away.',
      skills: [
        { id: '65.git.what', can: 'say what Git keeps for me, and that it lives in my own folder without any internet', needs: ['65.keep.copy', '65.run.file'], shows: ['say'], slips: ['Git and GitHub are the same thing.', 'It saves by itself every time I save the file.'] },
        { id: '65.git.start', can: 'type commands in a terminal to start an album in my project folder', needs: ['65.git.what', 'base.file.folder'], shows: ['write', 'read'], slips: ['After git init all my files are saved in it.', 'I have to do git init again every evening.'] },
        { id: '65.git.name', can: 'set the name and address my pictures are signed with, without giving away who I am', needs: ['65.git.start'], shows: ['write', 'say'], mixes: ['65.git.private'], slips: ['Nobody can see the address, it is only for Git.', 'If I change it later, the old pictures change too.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-4', title: 'The Jukebox With an Undo', lines: 95,
    job: 'A jukebox that listens to words. add asks for a name and then for the length in seconds. drop and first ask for a name, and first moves that song to the front. show, sort by name, find a piece of a name, undo and stop do what they say. Small and capital letters do not matter, spaces at the ends neither, and nonsense gets a polite answer, never a crash. show lines up places, names and lengths like 3:05 in columns, puts a star at a song that comes right after itself, and says how long it all takes. When a name is there twice, drop and first ask for the place. undo takes back the last change, as many times as there were changes, so older versions of the list have to be real copies. Eight functions or more, and the list is handed in and out. The folder has its own Git album, signed with a name you chose.',
    toy: 'A jukebox on Ribbon Row that plays the order you two agree on, or do not. Both of you type into the same machine, and undo starts the arguments. On a laptop it keeps the list for the washing up.',
    uses: ['65.text.clean', '65.text.find', '65.bool.guard', '65.list.neighbour', '65.list.where', '65.list.sort', '65.tuple.fixed', '65.tuple.many', '65.tuple.zip', '65.tuple.answer', '65.mem.copy', '65.mem.func', '65.fmt.round', '65.fmt.pad', '65.fmt.columns', '65.err.small', '65.ask.menu', '65.git.start', '65.git.name', '65.split.main', '65.scope.pass'],
  },
}

const tileSteps: Street = {
  name: 'Tile Steps',
  about: 'Floors of squares, chance, and proving that a thing works. From here on every build is kept in Git, one good picture after another.',
  lessons: [
    {
      id: '65-library', title: 'The Library', isNew: 'grow',
      idea: 'Borrow a tool somebody else made, and read how to use one that nobody ever showed you.',
      skills: [
        { id: '65.lib.import', can: 'borrow a whole shelf and say its name each time, or take one tool from it by name', needs: ['65.func.nest'], shows: ['write', 'read'], slips: ['After import math I can write sqrt(9).', 'import copies the whole library into my file.'] },
        { id: '65.lib.docs', can: 'look up a tool I have never seen, try it small, then use it', needs: ['65.lib.import', '65.run.shell', '65.func.keyword'], shows: ['read', 'write'], slips: ['I have to read the whole page first.', 'If nobody showed me, I am not meant to use it.', 'I have to understand how it works inside.'] },
        { id: '65.lib.install', can: 'say what comes with Python, what has to be fetched, and how to fetch it', needs: ['65.lib.import', '65.run.file', 'base.app.install'], shows: ['say', 'write'], slips: ['Once I wrote import, it is installed.', 'If it runs on my laptop, it runs on hers.', 'Anything with a good name is safe to fetch.'] },
      ],
    },
    {
      id: '65-random', title: 'The Toy Shop', isNew: 'grow',
      idea: 'Draw by chance, draw the same again, and play a thousand times to see what usually happens. Stan Ulam got that idea in 1946 from playing solitaire while he was ill.',
      skills: [
        { id: '65.rand.draw', can: 'draw a random number or pick one thing from a list', needs: ['65.lib.import', '65.list.index'], shows: ['write', 'read'], mixes: ['65.rand.shuffle'], slips: ['randint(1, 6) never gives a 6.', 'After three low ones a high one has to come.'] },
        { id: '65.rand.seed', can: 'make chance repeat itself, so I can hunt a mistake', needs: ['65.rand.draw', '65.bug.hunt'], shows: ['write', 'say'], slips: ['A seed makes every number the same.', 'I set the seed again before every draw.'] },
        { id: '65.rand.shuffle', can: 'mix a list and deal from it without the same card twice', needs: ['65.rand.draw', '65.mem.func'], shows: ['write', 'read'], mixes: ['65.rand.draw'], slips: ['cards = shuffle(cards) gives me the mixed cards.', 'Picking five times gives five different ones.'] },
        { id: '65.rand.many', can: 'play something a thousand times to find out how often it happens, and again to see how far the answer jumps', needs: ['65.rand.seed', '65.loop.mean', 'base.chance.what'], shows: ['write', 'say'], slips: ['Ten times is enough to know.', 'If I play often enough, I get the exact number.'] },
      ],
    },
    {
      id: '65-tests', title: 'The Bridge Tester', isNew: true,
      idea: 'Say what a thing promises, then try to break it before somebody walks on it.',
      skills: [
        { id: '65.test.promise', can: 'write above the code what goes in, what comes out and what I take for granted', needs: ['65.func.return', '65.type.tell', '65.prog.comment'], shows: ['write', 'read'], mixes: ['65.prog.comment'], slips: ['It should say how the function does it, line by line.', 'Writing number: int stops anybody from handing in text.'] },
        { id: '65.test.assert', can: 'write checks that stay quiet when all is well and shout when it is not', needs: ['65.test.promise', '65.prog.expect', '65.err.name'], shows: ['write', 'read'], mixes: ['65.err.raise'], slips: ['I run it, copy what it says, and that is my test.', 'If nothing shows up, the test did not run.'] },
        { id: '65.test.edges', can: 'pick the cases where it is likely to break: nothing, one, exactly on the edge, the same twice', needs: ['65.test.assert', '65.bool.range'], shows: ['write', 'say'], slips: ['Five normal cases are better than one strange one.', 'Tests that pass prove that it is right.'] },
      ],
    },
    {
      id: '65-workshop', title: 'The Clock Mender', isNew: 'grow',
      idea: 'Follow a wrong number back to where it first went wrong. The team on a computer in 1947 once found a real moth in it.',
      skills: [
        { id: '65.bug.look', can: 'look at the values halfway, by showing them or by going step by step', needs: ['65.bug.hunt', '65.scope.rooms', '65.func.nest'], shows: ['write', 'read'], slips: ['The line that shows the wrong number is the wrong line.', 'I stare at it until I see it, that is quicker.'] },
        { id: '65.bug.halves', can: 'look in the middle, then in the middle of the bad half, until I have the line', needs: ['65.bug.look', '65.split.main'], shows: ['write', 'hand', 'say'], slips: ['I check every line from the top.', 'When I have found one mistake, there is no other.'] },
        { id: '65.bug.trail', can: 'read an error that went through several functions, from the last line up to the line that is really wrong', needs: ['65.bug.look', '65.err.name', '65.func.flow'], shows: ['read', 'say'], mixes: ['65.bug.message'], slips: ['The last function in it is always the guilty one.', 'The longer the message, the worse the mistake.'] },
      ],
    },
    {
      id: '65-nested', title: 'The Carpet Loom', isNew: true,
      idea: 'A round inside a round makes a pattern that nobody would want to knot by hand.',
      skills: [
        { id: '65.nest.trace', can: 'follow a loop inside a loop on paper', needs: ['65.trace.table', '65.range.list'], shows: ['hand', 'read'], mixes: ['65.range.pair'], slips: ['Both loops move on together, 1 with 1, 2 with 2.', 'First the outer one goes all the way round, then the inner one.', 'The inner one goes on where it stopped last time.'] },
        { id: '65.nest.shape', can: 'draw triangles, borders and crosses out of signs', needs: ['65.nest.trace', '65.out.end', '65.bool.join'], shows: ['write', 'read'], slips: ['The outer loop makes the columns.', 'The line break belongs in the inner loop.'] },
        { id: '65.nest.pairs', can: 'list every pair once, and nobody with themselves', needs: ['65.nest.trace', '65.range.index'], shows: ['write', 'read'], slips: ['Ana and Bo is another pair than Bo and Ana.', 'I need a test for every pair I had already.'] },
        { id: '65.nest.times', can: 'work out how often the innermost line runs', needs: ['65.nest.trace'], shows: ['hand', 'say'], slips: ['Ten rounds in ten rounds is twenty.', 'Twice as many things take twice as long, always.'] },
      ],
    },
    {
      id: '65-grids', title: 'The Bath House', isNew: 'grow',
      idea: 'A floor is a list of rows. In 1804 Jacquard wove cloth that way, one card with holes for each row.',
      skills: [
        { id: '65.grid.cell', can: 'read or change one square by its row and its column', needs: ['65.list.index', 'base.table.read'], shows: ['write', 'read'], mixes: ['65.draw.points'], slips: ['Across comes first, then down, like x and y.', 'grid[2, 3] and grid[2][3] are the same.'] },
        { id: '65.grid.scan', can: 'go over every square, also when the rows are not equally long', needs: ['65.grid.cell', '65.nest.trace', '65.loop.count'], shows: ['write', 'read'], slips: ['len(grid) is how many squares there are.', 'Every row is as long as the first one.'] },
        { id: '65.grid.line', can: 'go along one row or down one column', needs: ['65.grid.cell', '65.range.index'], shows: ['write', 'read'], mixes: ['65.pix.visit'], slips: ['grid[3] is column 3.', 'A column can be cut out like a row.'] },
        { id: '65.grid.near', can: 'look at the squares next to one without falling off the floor', needs: ['65.grid.scan', '65.bool.guard', '65.tuple.many'], shows: ['write'], slips: ['Off the edge I get an error, so I would notice.', 'A square is one of its own neighbours.'] },
        { id: '65.grid.make', can: 'make an empty floor whose rows really are separate, and copy one', needs: ['65.grid.cell', '65.mem.copy', '65.list.build'], shows: ['write', 'read'], slips: ['[[0] * 8] * 8 makes 64 separate squares.', 'Copying the outer list copies the rows too.'] },
      ],
    },
    {
      id: 'git-inspect', title: "Florin's Magnifier", isNew: false,
      idea: 'Before you take a picture, look at what has moved since the last one.',
      skills: [
        { id: '65.git.status', can: 'ask Git which files changed', needs: ['65.git.start'], shows: ['write', 'read'], mixes: ['65.git.diff'], slips: ['status changes something, so I am careful with it.', 'Untracked means something is broken.'] },
        { id: '65.git.diff', can: 'read line by line what I changed', needs: ['65.git.status', '65.keep.differ'], shows: ['write', 'read'], mixes: ['65.git.status'], slips: ['A line that changed is shown as changed, not as one gone and one new.', 'diff shows everything, also what is already chosen.'] },
      ],
    },
    {
      id: 'git-stage', title: "Florin's Little Stage", isNew: false,
      idea: 'Decide who is in the next picture and who waits.',
      skills: [
        { id: '65.git.stage', can: 'choose what goes into the next picture and leave the rest for later', needs: ['65.git.diff'], shows: ['write', 'read'], mixes: ['65.git.commit'], slips: ['git add makes a new file.', 'git add saves it for good.', 'What I change after git add goes in as well.'] },
        { id: '65.git.group', can: 'put things that belong together into one picture, like the code and its test', needs: ['65.git.stage', '65.test.assert'], shows: ['write', 'say'], slips: ['One picture at the end of the evening with everything in it is tidiest.'] },
      ],
    },
    {
      id: 'git-commit', title: "Florin's Shutter", isNew: 'grow',
      idea: 'Click. That version is kept for good, and you can get it back after you wreck everything.',
      skills: [
        { id: '65.git.commit', can: 'take the picture and write a line that says why', needs: ['65.git.group', '65.git.name'], shows: ['write'], mixes: ['65.git.stage', '65.git.push'], slips: ['A commit sends it to the internet.', 'The message is for the computer, so update will do.'] },
        { id: '65.git.log', can: 'read the row of old pictures and say what happened when', needs: ['65.git.commit'], shows: ['read', 'write'], slips: ['The oldest one is on top.', 'A new picture replaces the one before it.'] },
        { id: '65.git.back', can: 'get a wrecked or deleted file back from the last good picture', needs: ['65.git.log'], shows: ['write', 'say'], mixes: ['65.git.switch'], slips: ['It also brings back what I never took a picture of.', 'Going back throws away everything that came after.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-5', title: 'Moth in the Dark', lines: 105,
    job: 'A hunt on a floor of 8 by 8 squares. A moth hides on one of them. You type a square like c4, and a lantern goes up there: it shows the number of steps to the moth, up, down and sideways only, or a plus sign for ten and more. Then the moth flutters to one of the free squares next to it, or stays if there is none. It never lands on a lantern. You have nine lanterns. The floor is drawn after every turn with letters and numbers along its edges, and old numbers stay visible, so you can see where it was. Nonsense costs no turn. With a seed the same evening can be played again. Every rule has a function with checks that run before the game: distance, neighbours at the corners, reading c4. A last function plays 500 evenings by drawing squares and says how often luck alone wins. At least four commits, each one a version that runs.',
    toy: 'A dark tiled yard where the two of you hunt the same moth, each with the same seed, and compare who needed fewer lanterns. The numbers on the floor are ledges.',
    uses: ['65.rand.draw', '65.rand.seed', '65.rand.many', '65.test.edges', '65.bug.halves', '65.bug.trail', '65.nest.times', '65.nest.shape', '65.grid.scan', '65.grid.near', '65.grid.make', '65.num.apart', '65.git.back', '65.git.commit', '65.git.group', '65.ask.valid', '65.split.main', '65.text.find', '65.tuple.answer'],
  },
}

const shadowRow: Street = {
  name: 'Shadow Row',
  about: 'Pictures: drawn, moved, and taken apart down to the numbers they are made of.',
  lessons: [
    {
      id: '65-draw', title: 'The Paper Screen', isNew: true,
      idea: 'Draw with numbers. The corner is at the top left, and down is more.',
      skills: [
        { id: '65.draw.points', can: 'say where a point lands when 0, 0 is at the top left', needs: ['65.func.params', 'base.coord.grid'], shows: ['read', 'hand', 'write'], mixes: ['65.grid.cell'], slips: ['A bigger y is higher up, like in maths.', '0, 0 is in the middle.'] },
        { id: '65.draw.shapes', can: 'draw lines, boxes, circles and text from a plan on squared paper', needs: ['65.draw.points', '65.lib.docs'], shows: ['write'], slips: ['The point of a circle is its corner, like for a box.', 'Something I draw off the edge gives an error.'] },
        { id: '65.draw.colour', can: 'mix a colour from red, green and blue, each from 0 to 255', needs: ['65.draw.shapes', '65.tuple.pair', '65.rand.draw'], shows: ['write', 'read'], slips: ['Red and green make brown, like paint.', '255, 255, 255 is black, because that is the most colour.'] },
        { id: '65.draw.order', can: 'put things behind and in front by the order I draw them', needs: ['65.draw.shapes'], shows: ['write', 'read'], slips: ['The biggest one is always at the back.', 'Drawing it again moves it.'] },
        { id: '65.draw.scale', can: 'turn any number, like a temperature, into a place on the screen', needs: ['65.draw.points', '65.num.order', '65.list.builtin'], shows: ['write', 'hand'], slips: ['I add the number to the edge and that is the place.', 'The biggest value always ends up at the bottom, nothing to do about it.'] },
      ],
    },
    {
      id: '65-move', title: 'The Kite Roof', isNew: true,
      idea: 'Nothing on a screen moves. It is drawn again, a little further on, many times a second.',
      skills: [
        { id: '65.move.frame', can: 'make something move by drawing it a bit further every time', needs: ['65.draw.order', '65.name.update', '65.while.until'], shows: ['write', 'read'], mixes: ['65.win.wait'], slips: ['I tell it where to go and it glides there.', 'I set the start place inside the loop.', 'The old picture disappears by itself.'] },
        { id: '65.move.bounce', can: 'make it bounce off an edge by turning its speed round', needs: ['65.move.frame', '65.bool.range', 'base.number.negative'], shows: ['write', 'read'], mixes: ['65.pix.clamp'], slips: ['At the edge I turn the place round, x = -x.', 'Testing whether x is exactly at the edge is enough.'] },
        { id: '65.move.keys', can: 'steer with the keys while everything else goes on moving', needs: ['65.move.frame', '65.if.chain'], shows: ['write'], slips: ['The program has to wait for a key.', 'I ask with input, like always.'] },
        { id: '65.move.touch', can: 'notice when two things touch', needs: ['65.move.frame', '65.num.power', 'base.triangle.side'], shows: ['write', 'hand'], slips: ['They touch when x and y are the same.', 'If they are close sideways, they touch.'] },
      ],
    },
    {
      id: '65-bits', title: 'The Shutter Telegraph', isNew: true,
      idea: 'Everything in there is open or shut. In 1983 a stock exchange found that its index showed 524 and should have been 1098, because a little was cut off at every step.',
      skills: [
        { id: '65.bit.binary', can: 'read a row of open and shut as a number, and write a small number that way', needs: ['65.num.left', '65.num.groups', '65.while.until', 'base.place.value'], shows: ['hand', 'write', 'read'], slips: ['101 is a hundred and one, whatever it is written in.', 'Four shutters can show four numbers.'] },
        { id: '65.bit.bytes', can: 'say how letters, colours and sounds all end up as numbers, and how much fits into eight shutters', needs: ['65.bit.binary', '65.draw.colour'], shows: ['say', 'hand'], mixes: ['65.code.number'], slips: ['Pictures are kept as pictures, only sums are numbers.', 'One byte can hold any number.'] },
        { id: '65.bit.memory', can: 'say what the processor, the working memory and the disk do, and what is gone when the light goes out', needs: ['65.bit.bytes', '65.run.file', '65.scope.rooms'], shows: ['say'], slips: ['Memory and disk are the same, both keep things.', 'A value I have in a name is still there tomorrow.'] },
        { id: '65.bit.drift', can: 'explain why 0.1 + 0.2 is not quite 0.3, and compare such numbers safely', needs: ['65.bit.binary', '65.fmt.round', '65.err.name'], shows: ['say', 'write', 'read'], slips: ['It is a mistake in Python.', 'Rounding both to one place before adding fixes it.', 'With == I am always safe.'] },
      ],
    },
    {
      id: '65-pixels', title: 'The Darkroom', isNew: true,
      idea: 'A picture is a floor of squares with three numbers in each. The first one ever scanned, in 1957, was of a baby and had 176 squares on a side.',
      skills: [
        { id: '65.pix.visit', can: 'open a picture, visit every dot of it, and make and save a new picture from it', needs: ['65.grid.make', '65.grid.scan', '65.draw.colour'], shows: ['write', 'read'], mixes: ['65.grid.line'], slips: ['One loop is enough, it goes over the whole picture.', 'x is the row.'] },
        { id: '65.pix.clamp', can: 'make it brighter or warmer without going past 255 or below 0', needs: ['65.pix.visit', '65.if.two'], shows: ['write'], mixes: ['65.move.bounce'], slips: ['More than 255 is just very bright.', 'I check only the top, nothing gets below 0.'] },
        { id: '65.pix.grey', can: 'turn colours into grey, and grey into two colours of my choice', needs: ['65.pix.visit', '65.num.groups', '65.if.chain'], shows: ['write', 'read'], slips: ['Grey means I set every dot to 128.', 'I take away the colour by setting red, green and blue to 0.'] },
        { id: '65.pix.flip', can: 'mirror a picture or stand it on its head by working out where each dot goes', needs: ['65.pix.visit', '65.list.end'], shows: ['write', 'hand'], slips: ['The new place is width - x.', 'I can do it in the same picture, dot by dot, all the way across.'] },
        { id: '65.pix.hide', can: 'hide a second picture in the first one, by odd and even, and get it out again', needs: ['65.pix.clamp', '65.num.left', '65.bit.bytes'], shows: ['write', 'say'], slips: ['Everybody would see that something is different.', 'I can send it as a jpg, it is the same picture.', 'Only a dark dot can hide a dark dot.'] },
      ],
    },
    {
      id: '65-codes', title: 'The Whisper Wall', isNew: true,
      idea: 'Push every letter along the alphabet and nobody can read it. Until somebody counts the letters, as al-Kindi did in Baghdad around 850.',
      skills: [
        { id: '65.code.number', can: 'turn a letter into its number and back', needs: ['65.bit.bytes', '65.lib.docs', 'base.letter.alphabet'], shows: ['write', 'read'], mixes: ['65.bit.bytes'], slips: ['a is number 1.', 'a and A have the same number.', 'Only English letters have one.'] },
        { id: '65.code.shift', can: 'push every letter along the alphabet and round the corner, and leave the rest alone', needs: ['65.code.number', '65.num.wrap', '65.range.letters'], shows: ['write', 'read', 'hand'], slips: ['After z there is nothing, so z stays.', 'Spaces have to be pushed along too.', 'To undo it I push the same way again.'] },
        { id: '65.code.crack', can: 'read a secret message without the key, by trying all of them and picking the one that looks most like real writing', needs: ['65.code.shift', '65.loop.best', '65.list.keep'], shows: ['write', 'say'], slips: ['There are too many keys to try.', 'The most common letter is always e, even in a short message.'] },
      ],
    },
    {
      id: 'git-push', title: "Florin's Balloon", isNew: 'grow',
      idea: 'A second album in another place, so that a broken laptop is only a broken laptop.',
      skills: [
        { id: '65.git.remote', can: 'say what is on my laptop, what is on GitHub, and what is on hers', needs: ['65.git.commit', 'base.web.account'], shows: ['say', 'read'], slips: ['GitHub always has what I have, it is connected.', 'Without GitHub there is no Git.'] },
        { id: '65.git.push', can: 'send my pictures to the other place', needs: ['65.git.remote', '65.git.log'], shows: ['write', 'read'], mixes: ['65.git.commit'], slips: ['It also sends what I have not taken a picture of.', 'It sends only the last one.'] },
        { id: '65.git.private', can: 'look through a project before anybody else can see it, and keep out what is nobody else\'s business, with a list of what Git should not look at', needs: ['65.git.push'], shows: ['say', 'write'], slips: ['If I delete it in the next picture, it is gone.', 'A secret place that nobody knows is as good as private.'] },
        { id: '65.git.readme', can: 'write the one page that lets a stranger start my program without asking me', needs: ['65.git.remote', '65.run.file'], shows: ['write'], mixes: ['65.prog.comment'], slips: ['It runs for me, so everybody knows how to start it.', 'It should explain how the code works inside.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-6', title: 'Kite Night', lines: 155,
    job: 'A game in a window of 640 by 480, made in three evenings that each end with something that runs. First evening: a kite that you steer with the arrow keys. It sinks a little by itself, and every few seconds a new wind, drawn by chance and shown by a ribbon, pushes it. Second evening: twelve lanterns float up from the roofs, bounce off the sides and carry one letter each. Catching one moves the whole sky one step from night blue to a warm colour of your choice, never past 0 or 255. Touching a chimney costs a strip of the tail, but only once a second, and with no tail left the evening is over. Third evening: the last picture becomes a small ticket in two colours, with the upper half standing on its head in the water below. In the ticket you hide a message, pushed along the alphabet by a secret number, one bit in the blue of each dot. A second function reads it back, and a message that is too long is refused. Bouncing, touching, colour steps, pushing and hiding have checks that run without a window.',
    toy: 'A kite over the real roofs of the town, flown by either of you. The ticket goes to your sister as a picture file. It looks like a picture. Only her program can read what you wrote in it.',
    uses: ['65.draw.scale', '65.draw.order', '65.draw.colour', '65.move.bounce', '65.move.keys', '65.move.touch', '65.mem.loop', '65.bit.bytes', '65.pix.clamp', '65.pix.grey', '65.pix.flip', '65.pix.hide', '65.code.shift', '65.err.raise', '65.git.private', '65.git.push', '65.git.readme', '65.test.edges', '65.rand.draw', '65.git.group'],
  },
}

const countingRow: Street = {
  name: 'The Counting Houses',
  about: 'Thousands of lines of what people wrote down, and the one answer hidden in them. What you find out is still there tomorrow.',
  lessons: [
    {
      id: '65-maps', title: 'Hotel Bougainvillea', isNew: 'grow',
      idea: 'Say the name and get the room, without walking down the corridor.',
      skills: [
        { id: '65.dict.look', can: 'look something up by its name', needs: ['65.list.index', '65.name.show'], shows: ['write', 'read'], mixes: ['65.list.index'], slips: ['book[0] is the first guest.', 'I can look up a room and get the name just as easily.', 'It goes through all of them, like a list.'] },
        { id: '65.dict.missing', can: 'look for a name that may not be there without falling over', needs: ['65.dict.look', '65.list.in', '65.err.name'], shows: ['write', 'read'], mixes: ['65.err.catch'], slips: ['A name that is missing gives None by itself.', 'get also writes the name into the book.'] },
        { id: '65.dict.change', can: 'add, change and take out entries', needs: ['65.dict.missing', '65.list.out'], shows: ['write', 'read'], slips: ['The same name twice makes two entries.', 'I need append to add one.'] },
        { id: '65.dict.count', can: 'count how often each thing comes up, writing the loop from nothing', needs: ['65.dict.change', '65.loop.count'], shows: ['write', 'read'], mixes: ['65.word.set'], slips: ['counts[thing] += 1 also works the first time.', 'I need one name for every kind of thing.'] },
        { id: '65.dict.walk', can: 'go through all names and what belongs to them, to add up or pick some out', needs: ['65.dict.look', '65.tuple.many', '65.list.keep'], shows: ['write', 'read'], mixes: ['65.loop.each'], slips: ['for x in book gives me the values.', 'I may take entries out while I go through.'] },
        { id: '65.dict.turn', can: 'turn it round, so that I find the names by the room', needs: ['65.dict.count', '65.dict.walk'], shows: ['write'], slips: ['When two share a room, both stay in there by themselves.'] },
      ],
    },
    {
      id: '65-records', title: 'The Post Office', isNew: false,
      idea: 'Take a long piece of writing apart, and put it together again.',
      skills: [
        { id: '65.rec.lines', can: 'cut a text into lines and clean each one', needs: ['65.text.clean', '65.list.keep'], shows: ['write', 'read'], mixes: ['65.file.read'], slips: ['An empty line is not there, so I need no test for it.', 'A line with only spaces in it counts as empty by itself.'] },
        { id: '65.rec.fields', can: 'split a line where the commas are and turn each part into what it should be', needs: ['65.rec.lines', '65.conv.number', '65.tuple.pair'], shows: ['write', 'read'], mixes: ['65.csv.read'], slips: ['split turns the numbers into numbers.', 'The comma stays at the end of the first part.'] },
        { id: '65.rec.join', can: 'put a list of texts back together with something in between', needs: ['65.rec.fields', '65.conv.text'], shows: ['write', 'read'], slips: ['parts.join(",") is the right way round.', 'It also joins numbers.'] },
      ],
    },
    {
      id: '65-words', title: 'The Gossip Bench', isNew: true,
      idea: 'Which words does somebody use, how often, and which only they do?',
      skills: [
        { id: '65.word.clean', can: 'get plain words out of real writing, without capitals, commas and quote marks', needs: ['65.rec.lines', '65.text.find'], shows: ['write', 'read'], mixes: ['65.text.clean'], slips: ['split takes the full stops off too.', 'Taking out every sign is always right, also in don\'t.'] },
        { id: '65.word.top', can: 'find the words that come up most, by sorting pairs of count and word', needs: ['65.word.clean', '65.dict.count', '65.tuple.many', '65.list.sort'], shows: ['write'], slips: ['The most common words say most about a text.', 'max(counts) gives me the biggest count.', 'When two counts are the same, Python picks the more important word.'] },
        { id: '65.word.set', can: 'keep every word once, and find what two people both say or only one of them', needs: ['65.word.clean', '65.list.in'], shows: ['write', 'read'], mixes: ['65.dict.count'], slips: ['A set keeps them in the order they came.', '{} makes an empty set.'] },
        { id: '65.word.score', can: 'compare two texts with a number that is fair when one is longer', needs: ['65.word.top', '65.word.set', '65.loop.mean'], shows: ['write', 'say'], slips: ['Longer texts are more alike because they share more words.', 'A higher number proves that the same person wrote it.'] },
        { id: '65.word.scan', can: 'pull a piece out of a messy line with two markers, one for where it starts and one for where it ends', needs: ['65.text.cut', '65.while.both', '65.bool.guard'], shows: ['write', 'hand'], mixes: ['65.text.find'], slips: ['The second marker starts at 0 again.', 'I can look at the letter first and check afterwards whether there is one.'] },
      ],
    },
    {
      id: '65-files', title: 'The Bookbinder', isNew: 'grow',
      idea: 'What is written down on paper is still there when the lamp goes out.',
      skills: [
        { id: '65.file.read', can: 'open a file, go through it line by line and let go of it again', needs: ['65.rec.lines', '65.bit.memory', 'base.file.name'], shows: ['write', 'read'], mixes: ['65.rec.lines'], slips: ['Opening it already gives me the text.', 'The line has no line break at the end.', 'I can read it a second time without opening it again.', 'A file with an é in it looks the same on every laptop.'] },
        { id: '65.file.write', can: 'write lines into a file, knowing that this wipes what was in it', needs: ['65.file.read', '65.conv.text', '65.print.marks'], shows: ['write', 'read'], mixes: ['65.file.add', '65.save.json'], slips: ['It adds to the end of what is there.', 'write makes a new line by itself, like print.', 'write takes numbers too.'] },
        { id: '65.file.add', can: 'add to the end of a file without losing the rest', needs: ['65.file.write'], shows: ['write'], mixes: ['65.file.write'], slips: ['"a" stands for all.', 'After adding I can read it straight away with the same open file.'] },
        { id: '65.file.gone', can: 'carry on sensibly when the file is not there, or not where I think', needs: ['65.file.read', '65.err.small', 'base.file.folder'], shows: ['write', 'say'], mixes: ['65.save.check'], slips: ['Reading a missing file makes a new empty one.', 'It looks for it on the whole laptop.'] },
      ],
    },
    {
      id: '65-csv', title: 'The Spice House', isNew: false,
      idea: 'Read tables, even when a name has a comma in it.',
      skills: [
        { id: '65.csv.read', can: 'read a table row by row, with commas inside the quotes and a line of headings', needs: ['65.file.read', '65.rec.fields', '65.lib.import'], shows: ['write', 'read'], mixes: ['65.rec.fields'], slips: ['split(",") does the same.', 'The headings are left out by themselves.', 'Numbers come out as numbers.'] },
        { id: '65.csv.write', can: 'write a table that any spreadsheet can open', needs: ['65.csv.read', '65.file.write'], shows: ['write'], slips: ['I have to put the quotes in myself.'] },
      ],
    },
    {
      id: '65-census', title: 'The Census Office', isNew: true,
      idea: "Thousands of cards and a question nobody thought of before. In 1890 Herman Hollerith's machines counted a whole country by the holes in its cards.",
      skills: [
        { id: '65.data.rows', can: 'load a table of thousands of rows so that I can say row["age"] instead of row[4]', needs: ['65.csv.read', '65.dict.look'], shows: ['write', 'read'], slips: ['It is a list, so row[0] still works.', 'I should show all rows to see whether it worked.'] },
        { id: '65.data.ask', can: 'answer a question with several conditions at once', needs: ['65.data.rows', '65.bool.join', '65.loop.mean'], shows: ['write'], slips: ['All over 60 and from the harbour or the hill needs no brackets.', 'The more conditions, the more rows are left.'] },
        { id: '65.data.dirty', can: 'deal with rows that are broken, and say how many I left out', needs: ['65.data.rows', '65.err.small', '65.ctl.continue'], shows: ['write', 'say'], slips: ['An empty field is the same as 0.', 'Leaving out broken rows quietly is best, nobody wants to know.'] },
        { id: '65.data.group', can: 'work out one number for each group, and rank the groups fairly', needs: ['65.data.ask', '65.dict.count', '65.list.sort', 'base.percent.of'], shows: ['write', 'read'], mixes: ['65.data.join'], slips: ['The group with the most cases is the worst one.', 'The average of the averages is the average of all.'] },
        { id: '65.data.join', can: 'bring two tables together by something they share', needs: ['65.data.rows', '65.dict.missing'], shows: ['write'], mixes: ['65.data.group'], slips: ['Row 5 here belongs to row 5 there.', 'Everybody in one table is in the other as well.'] },
      ],
    },
    {
      id: '65-nests', title: 'The Dovecote', isNew: true,
      idea: 'Boxes in boxes in boxes, and always the way to the one egg you want.',
      skills: [
        { id: '65.deep.records', can: 'keep many things with the same labels, as a list of little dictionaries', needs: ['65.dict.change', '65.nest.pairs', '65.rand.shuffle'], shows: ['write', 'read'], mixes: ['65.deep.group'], slips: ['I can use the same little dictionary each time and change what is in it.', 'cards["suit"] gives me all the suits.'] },
        { id: '65.deep.group', can: 'sort things into groups, with a list for every name', needs: ['65.deep.records', '65.dict.turn'], shows: ['write'], mixes: ['65.deep.records'], slips: ['The list for a new name makes itself.', 'groups[name] = thing adds it to the group.'] },
        { id: '65.deep.dig', can: 'get one value out of three layers and say what every step on the way is', needs: ['65.deep.group'], shows: ['read', 'write', 'hand'], slips: ['It is read from the inside out.', 'Dots and square brackets do the same.'] },
        { id: '65.deep.shape', can: 'choose between list, tuple, set and dictionary, and defend it', needs: ['65.deep.dig', '65.word.set', '65.tuple.fixed'], shows: ['say'], slips: ['A dictionary is always better, it is faster.', 'It does not matter, they all hold things.', 'A list can be a name in a dictionary, like a tuple.'] },
      ],
    },
    {
      id: '65-save', title: 'The Sleeping Shop', isNew: true,
      idea: 'Close it in the evening, open it in the morning, and everything is where you left it.',
      skills: [
        { id: '65.save.json', can: 'write lists and dictionaries to a file and get them back', needs: ['65.deep.dig', '65.file.write', '65.lib.docs'], shows: ['write', 'read'], mixes: ['65.file.write'], slips: ['str(book) in a file is just as good.', 'What comes back is always exactly what went in, also number names and tuples.'] },
        { id: '65.save.state', can: 'pick up where I stopped, also the very first time when there is nothing yet', needs: ['65.save.json', '65.file.gone'], shows: ['write'], slips: ['Before the first start I have to make the file by hand.', 'I save only when the program ends, that is enough.'] },
        { id: '65.save.check', can: 'not lose everything when the file is damaged', needs: ['65.save.state', '65.err.small'], shows: ['write', 'say'], mixes: ['65.file.gone'], slips: ['When it cannot be read, I just start empty and write over it.'] },
      ],
    },
    {
      id: 'git-branch', title: "Florin's Forked Path", isNew: false,
      idea: 'Try something wild on a side path. The good version stays where it is.',
      skills: [
        { id: '65.git.branch', can: 'open a side path for an idea and take pictures there', needs: ['65.git.commit'], shows: ['write', 'read'], mixes: ['65.git.clone'], slips: ['A branch is a folder.', 'A branch is a copy of all my files.'] },
        { id: '65.git.switch', can: 'go back and forth between the paths without losing anything', needs: ['65.git.branch', '65.git.status'], shows: ['write', 'read', 'say'], mixes: ['65.git.back'], slips: ['What I have not committed stays behind on the other path.', 'After switching, my new files are deleted.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-7', title: 'The Sea Monster Desk', lines: 190,
    job: 'Three thousand reports of sea monsters over forty years, in a table: day, bay, witness, length in arm spans, and what they say they saw, in their own words. Some rows are broken: lengths like "huge", missing bays, the same report twice. A second table says how many boats go out from each bay. The desk loads both, says what it left out and why, and then answers from a menu: sightings for each hundred boats, ranked by bay; the usual length by bay and year; the words that people use in one bay and nowhere else; which two of the twenty busiest witnesses use words that are suspiciously alike; and every report that contains a word. You can mark a report as solved and write a note, and marks and notes are there again next time, also after a damaged file. A poster of the likeliest monster for one bay is written to a file. The whole desk is tested with a table of twelve rows that you made yourself.',
    toy: 'A desk in the harbour office with a map over it. Ask it, and the bays light up as high as the answer. Your sister gets the same reports and solves other cases, and you argue about which monster was only a log.',
    uses: ['65.dict.turn', '65.rec.join', '65.word.top', '65.word.score', '65.word.scan', '65.file.add', '65.csv.write', '65.data.ask', '65.data.dirty', '65.data.group', '65.data.join', '65.deep.shape', '65.save.check', '65.git.switch', '65.fmt.columns', '65.ask.menu', '65.test.edges', '65.split.main'],
  },
}

const puppetYard: Street = {
  name: 'Puppet Yard',
  about: 'Things that know what they are and what they can do, a yard full of them, and two people working on it at once.',
  lessons: [
    {
      id: '65-squeeze', title: 'The Juice Press', isNew: true,
      idea: 'A loop pressed into one line, and a rule you can hand over like any other thing.',
      skills: [
        { id: '65.comp.list', can: 'turn a loop that builds a list into one line, and back again', needs: ['65.list.keep'], shows: ['write', 'read'], slips: ['It changes the old list.', 'It is another thing than a loop, and much faster.'] },
        { id: '65.comp.keep', can: 'keep only some of them in that one line, and say when a loop reads better', needs: ['65.comp.list'], shows: ['write', 'read', 'say'], mixes: ['65.list.keep'], slips: ['The if comes before the for.', 'One line is always better than four.'] },
        { id: '65.comp.dict', can: 'build a dictionary in one line', needs: ['65.comp.keep', '65.dict.walk'], shows: ['write', 'read'], slips: ['Curly brackets always make a dictionary.'] },
        { id: '65.func.value', can: 'hand a function to another function without calling it', needs: ['65.func.define', '65.split.jobs'], shows: ['write', 'read'], mixes: ['65.func.define'], slips: ['I have to write the brackets too, or it is not a function.', 'Only values can be handed over, a function is not one.'] },
        { id: '65.sort.key', can: 'sort records by any rule, with a small nameless function', needs: ['65.func.value', '65.list.sort', '65.data.group'], shows: ['write', 'read'], slips: ['The key gets two things and says which one is first.', 'Sorting by minutes changes the records into minutes.'] },
        { id: '65.func.star', can: 'write a function that takes as many values as somebody hands in, and pour a list into the places of a function with one star', needs: ['65.func.keyword', '65.func.value', '65.tuple.pair', '65.loop.total'], shows: ['write', 'read'], mixes: ['65.func.params'], slips: ['print(row) and print(*row) show the same.', 'With one star in front I only get the first value.'] },
      ],
    },
    {
      id: '65-objects', title: 'The Puppet Theatre', isNew: 'grow',
      idea: 'One pattern, many puppets, and each one remembers its own things. Two people in Oslo thought of it in the 1960s, to write down streets full of cars.',
      skills: [
        { id: '65.obj.make', can: 'write a class and make several things from it, each with its own values', needs: ['65.func.default', '65.dict.look'], shows: ['write', 'read'], mixes: ['65.obj.self'], slips: ['The class is the first puppet.', '__init__ has to hand the new thing back.', 'All puppets share one name.'] },
        { id: '65.obj.self', can: 'say what self is, and when it needs to be there', needs: ['65.obj.make', '65.scope.local'], shows: ['say', 'read', 'write'], mixes: ['65.obj.make'], slips: ['self is a special word for the class.', 'I have to hand self in myself when I call it.', 'mood = 5 inside a method changes the puppet.'] },
        { id: '65.obj.method', can: 'give it something it can do that changes its own values', needs: ['65.obj.self', '65.name.update'], shows: ['write', 'read'], slips: ['Calling it on one changes them all.', 'puppet.bow without brackets makes it bow.'] },
        { id: '65.obj.trace', can: 'follow two objects through several calls on paper and say what each one holds at the end', needs: ['65.obj.method', '65.mem.shared', '65.trace.table'], shows: ['hand', 'read'], mixes: ['65.mem.shared'], slips: ['b = a makes a second puppet.', 'Two puppets with the same values are the same puppet.'] },
        { id: '65.obj.other', can: 'let two objects do something with each other', needs: ['65.obj.method', '65.func.early'], shows: ['write', 'read'], slips: ['Inside the method self is the one I hand in.', 'What one gives away turns up at the other by itself.'] },
      ],
    },
    {
      id: '65-objects2', title: 'The Greenhouse', isNew: 'grow',
      idea: 'Teach a thing to say what it is, and give it a file of its own.',
      skills: [
        { id: '65.obj.show', can: 'decide what it says when I show it', needs: ['65.obj.method', '65.fmt.fill'], shows: ['write', 'read'], mixes: ['65.func.print'], slips: ['__str__ should print it.', 'Without it I see all its values.'] },
        { id: '65.obj.list', can: 'keep many objects in a list and ask or change each of them', needs: ['65.obj.show', '65.list.keep'], shows: ['write', 'read'], slips: ['plants.water() waters them all.', 'I need a name for each of them.'] },
        { id: '65.obj.file', can: 'put a class in a file of its own and use it from another file', needs: ['65.obj.make', '65.lib.import', '65.run.file'], shows: ['write', 'read'], slips: ['I write import plant.py.', 'After import greenhouse I can write Plant() straight away.', 'Python looks for it in every folder.'] },
        { id: '65.obj.main', can: 'say why some lines run when I start the file and not when somebody borrows from it', needs: ['65.obj.file', '65.split.main'], shows: ['write', 'read', 'say'], slips: ['The line with __name__ is just how you begin a file.', 'Borrowing one class runs only that class.'] },
        { id: '65.obj.keep', can: 'turn an object into a dictionary that can be saved, and build the right kind of object from it again', needs: ['65.obj.list', '65.save.json', '65.if.chain'], shows: ['write', 'read'], mixes: ['65.save.json'], slips: ['json writes down my plants as they are.', 'When I load the file, the plants are back.'] },
      ],
    },
    {
      id: '65-private', title: 'The Doorkeeper', isNew: true,
      idea: 'Nobody reaches in. Ask at the door, and the thing makes sure that nothing impossible happens to it.',
      skills: [
        { id: '65.cls.guard', can: 'let a value change only through a method that checks it first', needs: ['65.obj.method', '65.err.raise'], shows: ['write', 'read'], slips: ['An underscore in front locks it for good.', 'It is enough when I check it once, at the start.'] },
        { id: '65.cls.ask', can: 'offer something to read that is really worked out, so it can never be out of date', needs: ['65.cls.guard', '65.lib.docs'], shows: ['write', 'read'], slips: ['It is safer to store the total as well.'] },
        { id: '65.cls.same', can: 'decide when two of them count as equal, and what adding them means', needs: ['65.obj.show', '65.obj.other'], shows: ['write', 'read'], mixes: ['65.bool.equal'], slips: ['Two with the same values are equal anyway.', 'Adding two of them should change the first one.'] },
        { id: '65.cls.design', can: 'find the classes in a story: what is there, what does it know, what does it do', needs: ['65.obj.list', '65.cls.guard', '65.split.jobs'], shows: ['write', 'say'], slips: ['Every noun is a class.', 'One big class that knows everything is simplest.'] },
      ],
    },
    {
      id: '65-family', title: 'The Mask Carver', isNew: true,
      idea: 'A new mask starts from an old one and changes only what is different. Then the whole troupe walks on.',
      skills: [
        { id: '65.kin.inherit', can: 'build a class on top of another and write only what is new', needs: ['65.obj.method', '65.obj.show'], shows: ['write', 'read'], mixes: ['65.kin.has'], slips: ['It copies the code, so later changes in the old class do not count.', 'The old class can now do the new things as well.'] },
        { id: '65.kin.change', can: 'change one thing it inherited, and still use the old way inside', needs: ['65.kin.inherit'], shows: ['write', 'read', 'hand'], slips: ['Both versions run, first the old one.', 'With an __init__ of my own, the old one still runs by itself.'] },
        { id: '65.kin.has', can: 'tell "is a" from "has a" and build the right one', needs: ['65.kin.inherit', '65.obj.list'], shows: ['say', 'write'], mixes: ['65.kin.inherit'], slips: ['A car has wheels, so Car is built on Wheel.', 'Building on top is always better, it saves lines.'] },
        { id: '65.kin.crowd', can: 'keep a crowd of different things moving, each in its own way, and add one when a key is pressed', needs: ['65.kin.change', '65.move.keys', '65.move.bounce', '65.mem.loop'], shows: ['write'], slips: ['I need an if for every kind in the loop.', 'I need a loop for each of them.'] },
      ],
    },
    {
      id: 'git-merge', title: "Florin's Bridge", isNew: 'grow',
      idea: 'The side path was a good idea. Bring it home.',
      skills: [
        { id: '65.git.merge', can: 'bring a side path back into the main one, standing on the right side when I do it', needs: ['65.git.switch'], shows: ['write', 'read'], mixes: ['65.git.pull', '65.git.settle'], slips: ['I stand on the side path and merge main away.', 'The side path is gone after that.', 'Merging picks the newer file.'] },
        { id: '65.git.history', can: 'read a history that splits and comes together', needs: ['65.git.merge', '65.git.log'], shows: ['read', 'hand'], slips: ['After a merge only one of the two rows is left.'] },
      ],
    },
    {
      id: 'git-review', title: "Florin's Easel", isNew: false,
      idea: 'Somebody else looks before it goes on the wall.',
      skills: [
        { id: '65.git.review', can: 'read what somebody else changed, check it against what was asked, and say yes or say what is wrong', needs: ['65.git.diff', '65.test.assert', '65.git.branch'], shows: ['read', 'say'], mixes: ['65.git.request'], slips: ['If it runs, I say yes.', 'If the test passes, the test is right.'] },
        { id: '65.git.request', can: 'ask somebody to take my change in, and answer their questions', needs: ['65.git.review', '65.git.push'], shows: ['write', 'say'], mixes: ['65.git.review'], slips: ['A pull request is a pull.', 'Once I have asked, I cannot add anything more.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-8', title: 'The Night Aquarium', lines: 230,
    job: 'A tank in a window. Every creature is an object with a place, a speed, a hunger that stays between 0 and 100, and its own way to swim. There are at least four kinds built on one common creature: one drifts, one follows the nearest food, one hides when the light is on, one lives with others and turns when they turn. Keys drop food, add a creature and switch the light. The tank takes in as many creatures at once as you hand it. A creature that eats gets fuller and grows a little up to a limit, a starving one slows down but does not die. The tank says who is in it, sorted by any rule you hand it, and saves everything at closing time and wakes up again the same, every creature as the kind it was. Common creature, kinds, tank and window are files of their own, and every rule has checks that run without a window. Your sister writes one new kind on a branch, without touching the other files, and you read it before you take it in.',
    toy: 'A dark tank as tall as a house in Puppet Yard, with your creatures in it. What one of you invents turns up in the other one\'s tank once it was let in.',
    uses: ['65.comp.keep', '65.comp.dict', '65.sort.key', '65.obj.trace', '65.obj.list', '65.obj.main', '65.cls.ask', '65.cls.same', '65.cls.design', '65.kin.has', '65.kin.crowd', '65.git.history', '65.git.request', '65.save.state', '65.obj.keep', '65.func.value', '65.func.star', '65.move.touch', '65.draw.scale', '65.test.edges'],
  },
}

const lighthouse: Street = {
  name: 'The Lighthouse',
  about: 'Order things yourself, let a thing call itself, wait for a click, and plan something bigger than you can hold in your head.',
  lessons: [
    {
      id: '65-order', title: 'The Signal Flags', isNew: true,
      idea: 'Put them in order with your own hands, and then find one of a thousand in ten looks.',
      skills: [
        { id: '65.sort.pick', can: 'sort by finding the smallest one that is left and swapping it to the front', needs: ['65.loop.best', '65.mem.func', '65.nest.trace', '65.tuple.pair'], shows: ['write', 'hand', 'say'], mixes: ['65.loop.best', '65.sort.insert'], slips: ['a = b, then b = a swaps them.', 'After one time through, all of them are in order.'] },
        { id: '65.sort.insert', can: 'sort like a hand of cards, sliding each new one to where it belongs', needs: ['65.sort.pick', '65.while.both', '65.bool.guard'], shows: ['write', 'hand', 'say'], mixes: ['65.sort.pick'], slips: ['It has to look for the smallest one each time.', 'I put it in its place and the others move by themselves.'] },
        { id: '65.sort.time', can: 'measure how long two ways take, and say how each one grows when there is twice as much to do', needs: ['65.sort.insert', '65.nest.times', '65.lib.docs'], shows: ['write', 'say'], mixes: ['65.nest.times'], slips: ['Measuring once is enough.', 'The one that wins with ten things wins with ten thousand.', 'A list that is twice as long takes twice as long to sort.'] },
        { id: '65.find.halve', can: 'find something in a sorted list by always looking in the middle', needs: ['65.sort.insert', '65.num.groups', '65.while.both'], shows: ['write', 'hand', 'say'], slips: ['It works for any list, sorted or not.', 'The middle can stay in the half I go on with, it does no harm.'] },
        { id: '65.find.close', can: 'home in on a number I cannot work out directly, by halving again and again', needs: ['65.find.halve', '65.bit.drift'], shows: ['write', 'say'], slips: ['I stop when it is exactly right.', 'I try 1, 2, 3 and so on, that is just as quick.'] },
      ],
    },
    {
      id: '65-echo', title: 'The Echo Well', isNew: true,
      idea: 'A house with a smaller house in it, down to the one with nothing inside. And a way to walk through all of them with only a list.',
      skills: [
        { id: '65.echo.stop', can: 'write a function that calls itself on something smaller, and stops', needs: ['65.func.early', '65.scope.rooms'], shows: ['write', 'read'], mixes: ['65.while.until'], slips: ['It is a loop, it jumps back up to the top.', 'If it never stops, it goes on for ever.', 'It can stop anywhere, as long as there is an if.'] },
        { id: '65.echo.trace', can: 'follow it down and back up on paper, one room for every call', needs: ['65.echo.stop', '65.func.flow'], shows: ['hand', 'read', 'say'], mixes: ['65.scope.rooms'], slips: ['When it reaches the bottom it is done and the answer comes straight out.', 'All the calls share the same n.'] },
        { id: '65.echo.inside', can: 'go through things that contain things like themselves, however deep', needs: ['65.echo.trace', '65.deep.dig', '65.type.tell'], shows: ['write'], slips: ['I need as many loops as there are layers.', 'I call it for the inner ones, what they hand back takes care of itself.'] },
        { id: '65.echo.read', can: 'read lines that can hold a block of lines, however deep, and hand back what I read and where I stopped', needs: ['65.echo.inside', '65.tuple.answer', '65.rec.fields'], shows: ['write', 'read'], slips: ['After the inner block the outer one goes on with the line it was on before.', 'One name that counts the open blocks is enough to know what belongs where.'] },
        { id: '65.echo.list', can: 'visit everything that hangs together with a list of what is still to do, and never go anywhere twice', needs: ['65.echo.inside', '65.list.out', '65.while.until', '65.word.set', '65.grid.near'], shows: ['write', 'hand', 'say'], mixes: ['65.echo.inside'], slips: ['It ends by itself when all of them have been visited once.', 'Only a function that calls itself can go this deep.'] },
      ],
    },
    {
      id: '65-window', title: 'The Switchboard', isNew: true,
      idea: 'Now the program waits, and the person decides what happens next.',
      skills: [
        { id: '65.win.parts', can: 'make a window with writing, a place to type and a button, in rows and columns', needs: ['65.lib.docs', '65.obj.make', '65.grid.cell'], shows: ['write'], slips: ['When I have made a button, it is in the window.', 'It opens and stays open by itself, I do not have to start it at the end.'] },
        { id: '65.win.click', can: 'tell a button which function to run when it is clicked', needs: ['65.win.parts', '65.func.value'], shows: ['write', 'read'], slips: ['I write command=save() with the brackets.', 'What the function returns turns up in the window.'] },
        { id: '65.win.wait', can: 'say who is in charge: the window waits, and my lines run only when something happens', needs: ['65.win.click', '65.while.until', '65.move.keys'], shows: ['say', 'read'], mixes: ['65.move.frame'], slips: ['My program goes from top to bottom, then the buttons work.', 'A while True that waits for the click is a good idea.'] },
        { id: '65.win.object', can: 'keep what the window knows in an object, apart from what it shows', needs: ['65.win.wait', '65.cls.design'], shows: ['write', 'say'], slips: ['The number in the label is the number, I do not need another one.', 'Each button gets its own copy of the values.'] },
      ],
    },
    {
      id: 'git-sync', title: "Florin's Two Clocks", isNew: false,
      idea: 'Somebody else went on working while you were out.',
      skills: [
        { id: '65.git.clone', can: 'get a whole project from the other place, with all its old pictures', needs: ['65.git.push', '65.git.log'], shows: ['write', 'read'], mixes: ['65.git.branch'], slips: ['It is a download, so the old pictures are not in it.', 'I have to do git init in it first.'] },
        { id: '65.git.pull', can: 'look at what is new over there, and then take it in', needs: ['65.git.clone', '65.git.merge'], shows: ['write', 'read', 'say'], mixes: ['65.git.merge'], slips: ['Up to date means I have the newest there is.', 'fetch changes my files.'] },
      ],
    },
    {
      id: 'git-conflict', title: "Florin's Two Painters", isNew: false,
      idea: 'Two people painted the same wall. Somebody has to choose.',
      skills: [
        { id: '65.git.conflict', can: 'read the marks Git leaves when two people changed the same line', needs: ['65.git.merge', '65.git.diff'], shows: ['read', 'say'], slips: ['I broke it.', 'Git should know which one is right.', 'It happens whenever two people change the same file.'] },
        { id: '65.git.settle', can: 'write the line as it should be, take the marks out, test it and finish the merge', needs: ['65.git.conflict', '65.git.commit', '65.test.assert'], shows: ['write'], mixes: ['65.git.merge'], slips: ['I always take mine.', 'When the marks are gone, it is done without a commit.', 'Quickest is to delete the folder and get it again.'] },
      ],
    },
    {
      id: '65-plan', title: 'The Drawing Table', isNew: true,
      idea: 'Something too big to hold in your head. Cut it until every piece fits in one evening.',
      skills: [
        { id: '65.big.wish', can: 'turn what somebody wishes for into a list of things it has to do, and ask about what is unclear', needs: ['65.split.jobs', '65.test.promise'], shows: ['write', 'say'], slips: ['I know what they mean, I can start.', 'More things in it makes it better.'] },
        { id: '65.big.slices', can: 'build the smallest version that works first, then add one thing at a time and keep it running', needs: ['65.big.wish', '65.test.edges', '65.git.commit', '65.deep.shape'], shows: ['write', 'say'], slips: ['I write all of it and then run it.', 'The window comes first, then I can see something.'] },
        { id: '65.big.tidy', can: 'make code that works easier to read without changing what it does', needs: ['65.big.slices', '65.trace.purpose', '65.name.good'], shows: ['write', 'read'], slips: ['It runs, so I should not touch it.', 'Shorter is always easier to read.', 'While I tidy up I can quickly add something.'] },
        { id: '65.big.everyone', can: 'make it usable for somebody who cannot tell colours apart, cannot use a mouse, or needs big letters', needs: ['65.big.wish', '65.draw.colour'], shows: ['write', 'say'], slips: ['Nobody I know needs that.', 'I can add that at the end.'] },
        { id: '65.big.explain', can: 'explain any part of my program: why it is there, and what would happen if one line were different', needs: ['65.trace.purpose', '65.big.tidy'], shows: ['say', 'read'], slips: ['Explaining means reading the lines out loud.', 'I wrote it, so I understand it.'] },
      ],
    },
  ],
  build: {
    id: 'build-65-9', title: 'The Fireworks Desk', lines: 290,
    job: 'A window in which you compose fireworks. You write a score in a small language of your own, one order a line: a time, a kind, a colour, a place and a height. A line can also say: repeat 4 every 0.5, and everything up to the line that says end is then done four times. Such a block can hold another one, as deep as you like. A button checks the score and names the first line that makes no sense and why, another plays it. Playing turns the score into one long list of shots in the order of their times, put in order by your own sort, and each shot into an object: rocket, fountain, wheel and one kind you invent, all built on one common firework, each leaving its own sparks that fall, fade and are cleared away. Before the first show the desk measures the laptop: by halving it finds the largest number of sparks for each shot that still runs smoothly. Shows are saved and opened by name, a damaged one does not take the others with it. Every colour also has a shape. The score reader, the repeats, the order and the clearing away have checks that run without a window. Plan first, slices after that, a commit for each, one part of it made on a branch by your sister.',
    toy: 'A desk at the top of the lighthouse. Press the button and your show goes up over the whole town, seen from both laptops. Shows go back and forth between you as small files, and there is one evening in the story when the whole harbour stands outside and waits for yours.',
    uses: ['65.sort.pick', '65.sort.insert', '65.sort.time', '65.find.close', '65.echo.inside', '65.echo.read', '65.win.object', '65.git.pull', '65.git.settle', '65.big.slices', '65.big.tidy', '65.big.everyone', '65.big.explain', '65.kin.crowd', '65.save.check', '65.rec.fields', '65.err.raise', '65.obj.main', '65.mem.loop'],
  },
}

/** A topic, the houses that teach it, and a reason where it is left out or only partly here. */
const row = (from: Topic['from']) => (topic: string, lessons: string, why?: string): Topic => ({ topic, from, lessons: lessons.split(' ').filter(Boolean), ...(why ? { why } : {}) })
const drake = row('drake'), top = row('top')

export const course: Course = {
  id: '65',
  name: 'Saltwick',
  streets: [quay, lampStreet, market, ribbonRow, tileSteps, shadowRow, countingRow, puppetYard, lighthouse],
  finals: [
    {
      id: 'final-65-post', title: 'The Drowned Post', lines: 225,
      story: 'Ottoline is nine. Her grandmother wrote to somebody every week until the mail boat went down. Now divers have brought up the sack, and nobody can read a word: people pushed their letters along the alphabet in those days, and the sea has eaten holes in them.',
      job: 'letters.txt holds about 300 letters, with a line of three dashes between them. Each starts with From:, To: and Day: (1 to 365), in any order and with any capitals, then an empty line, then the writing. A letter can have another one folded into it, between a line that says Enclosed and one that says End, and that one can hold a third. Each of them counts as a letter of its own. From, To, Day, Enclosed and End can be read as they are. In the writing of each letter all letters a to z were pushed along by one number from 0 to 25, each letter by its own. Capitals stay capitals, everything else stays as it is, and an eaten letter is an underscore. usual.txt is a long ordinary text from the same town. The program reads all letters and leaves out those without a sender, a receiver or a possible day, and reports how many and why. It opens each letter by trying all 26 numbers and choosing the one whose letters are spread most like the ordinary text. Apart from the empty ones, every letter is long enough for that. A gap is filled only when exactly one word from the ordinary text fits the whole word. It writes read.txt with all letters in the order of their days, letters of the same day in the order of the file. Then it answers from a prompt until stop: a name gives the people they wrote to, how often, most often first, and the five words they use most that nobody else in the sack uses. Pushing a text along and back gives the same text for all 26 numbers. An empty letter stays empty. letters.txt never changes. Every part has its own checks. It is kept in Git, a commit for each slice that runs, with a page that says how to start it.',
      uses: ['65.rec.lines', '65.rec.join', '65.word.top', '65.word.set', '65.word.score', '65.word.scan', '65.code.crack', '65.dict.turn', '65.deep.group', '65.file.write', '65.file.gone', '65.sort.key', '65.text.ends', '65.range.build', '65.echo.read', '65.ask.menu', '65.test.edges', '65.fmt.columns', '65.split.main', '65.scope.pass', '65.tuple.answer', '65.git.commit', '65.git.back', '65.git.readme'],
      breaks: 'A second sack comes up. Some of these writers were more careful: their number grows by one with every word, and after 25 it starts again at 0. Nobody knows which letters are of that kind. The old letters still have to come out the same.',
      teach: 'Ottoline herself, who wants to open the next letter alone. She thinks that after z there is nothing, so z stays z, and that the most common letter is always e, so one look at a short note is enough.',
    },
    {
      id: 'final-65-tugs', title: 'Night Pilot', lines: 300,
      story: 'Casper has brought ships into this harbour for forty years and his eyes are going. The girl who is to take over has never moved a real ship. She needs a harbour in which it costs nothing to get it wrong.',
      job: 'A window of 800 by 500 with a harbour in it. A tug is steered with four keys. It gains speed slowly, coasts when no key is down, and bounces softly off the quay walls. Ships arrive as night.csv says: second, kind, height, and the letter of their berth. A barge is slow and straight, a ferry goes to and fro on its line, a sailing boat is pushed by a wind that changes, and more kinds must be possible in a file of their own without changing the loop. When the tug touches a ship from behind, the ship takes on half of the tug\'s speed until they part. A ship lying still in the berth with its letter is home and leaves the water. Two ships touching ends the night. When all are home, the night is won, and the time goes into a list of the ten best, saved with names, also the first time and when the file is broken. Nothing depends on colour alone. Touching, pushing, wind, arrival and the best list can be checked without opening a window, a night with a seed plays the same twice, and at least 30 ships at once all move in every picture. The whole thing is a Git project with its slices as commits.',
      uses: ['65.kin.crowd', '65.kin.has', '65.kin.change', '65.obj.trace', '65.obj.main', '65.cls.guard', '65.cls.design', '65.move.touch', '65.move.bounce', '65.move.keys', '65.draw.scale', '65.draw.order', '65.save.check', '65.csv.read', '65.rand.seed', '65.big.slices', '65.big.everyone', '65.git.back', '65.git.settle', '65.git.request', '65.git.history', '65.mem.loop', '65.sort.key', '65.git.name', '65.test.edges'],
      breaks: 'On a busy night a ship now and then stands still for one picture, always just after another one came home. And your sister has added a fog ship on a branch from three days ago, changed the same line in the loop as you, and asks you to take it in.',
      teach: 'The girl at the wheel, who will build the next kinds of ships herself. She thinks the class is the ship, so that changing the speed of one ferry changes all of them, and that a new kind needs a new loop.',
    },
    {
      id: 'final-65-well', title: 'The Well Under the Street', lines: 190,
      story: 'People on the hill are falling ill. The mayor says it is the bad air by the tannery. Doctor Imani is not sure, and she has remembered what John Snow did in London in 1854: he asked everybody where they get their water.',
      job: 'homes.csv has about 2,000 homes: id (like 0042, and 42 is not a home), street, x, y, people, and the well they say they use, which is sometimes empty. sick.csv has about 900 rows: day, id of the home, age. wells.csv has name, x and y. There are ids that do not exist, rows that are there twice, ages that are not numbers, and headings that may stand in another order. The program says how many rows it kept, how many it left out, and why. A home without an answer is counted with the well with the shortest walk, sideways plus up and down, the first in the file when two are the same. For each well: homes, people, sick, sick for each hundred people with one place after the point, ranked by that last number, and "no homes" instead of a crash. The same by distance from the tannery, in four rings, so that the mayor gets a fair hearing. A map of 40 by 20 signs with the wells and the number of sick in each square, 9 for nine or more. A line for each week with a bar, and a mark where it is worse than the week before. And the list that decides it: homes near the worst well where nobody is ill, and homes far away where somebody is, each with the well they use. All sick in the tables add up to the rows that were kept. It writes report.txt, and it runs in a few seconds. It is kept in Git, a commit for each slice that runs, with a page that says how to start it.',
      uses: ['65.data.ask', '65.data.dirty', '65.data.group', '65.data.join', '65.csv.write', '65.comp.keep', '65.comp.dict', '65.sort.key', '65.deep.shape', '65.grid.scan', '65.grid.line', '65.grid.make', '65.fmt.columns', '65.fmt.round', '65.num.apart', '65.num.fill', '65.loop.flag', '65.list.builtin', '65.bug.halves', '65.bug.trail', '65.test.edges', '65.trace.purpose', '65.big.wish', '65.out.end', '65.tuple.zip', '65.conv.keep', '65.list.neighbour', '65.git.commit', '65.git.back', '65.git.readme'],
      breaks: 'A second month arrives and is simply added to the first. Some homes have moved from one well to another in between, babies have ages like "7 months", and suddenly one well has more sick people than people.',
      teach: 'The mayor, in front of everybody. He thinks the well with the most sick people is the worst one, whatever the number of people who drink from it, and that broken rows can be dropped without a word.',
    },
    {
      id: 'final-65-ferry', title: 'The Ferry That Is Always Late', lines: 160,
      story: 'Every evening the same quarrel on the jetty. Captain Brigid wants to leave when the boat is full. The people waiting want her to leave on the hour. There is money for one more boat or for nothing, and she has until spring to decide.',
      job: 'A day goes from minute 0 to minute 960, and people wait on two sides, harbour and island. hours.csv says, for each hour and each side, how likely it is that somebody turns up in any one minute. Its rows come in any order, and rows that make no sense are left out and counted. Whoever turns up is a group of 1 to 4 people, drawn by chance. The boat starts at the harbour, holds a given number of people, takes 12 minutes to the other side and lets people on in the order they came. After minute 960 it does not leave any more. When to leave is a rule that is handed in: a function that gets how many wait here, how many wait over there and how many minutes ago the boat last left, and says yes or no. Write at least four: when full, every 30 minutes, whichever comes first, and one of your own that beats them. day(...) hands back how many came, how many crossed, how many are left, the number of crossings, and the average and the longest wait of those who crossed. compare(...) plays 200 days for each rule with the same 200 seeds and shows a table: the usual wait, the wait on the worst day, how many are left behind on a usual day, the crossings. For one rule it shows a line with a bar for each hour: how long people wait who come in that hour. A last function finds, by halving, the smallest boat with which the average wait stays under a given number of minutes when she leaves every 30 minutes, and says so when no boat is big enough. Whoever came has crossed or is still there, always. The same seed gives the same day. A day without people gives no wait and no crash. The answer to the captain is written in three sentences, with the numbers. It is kept in Git, a commit for each slice that runs, with a page that says how to start it.',
      uses: ['65.rand.many', '65.rand.seed', '65.func.value', '65.func.keyword', '65.func.flow', '65.while.both', '65.while.count', '65.find.close', '65.find.halve', '65.bit.drift', '65.loop.mean', '65.loop.best', '65.scope.local', '65.scope.caller', '65.tuple.many', '65.fmt.columns', '65.fmt.money', '65.test.assert', '65.test.promise', '65.lib.docs', '65.trace.table', '65.nest.times', '65.big.explain', '65.name.good', '65.csv.read', '65.data.dirty', '65.list.out', '65.git.commit', '65.git.back', '65.git.readme'],
      breaks: 'She asks for a second boat that starts on the other side, and now the numbers no longer add up in the evening: some people vanish. And the same seed gives another day for the fourth rule than for the first, but only when all four are compared in one run.',
      teach: 'The deckhand, who has to defend the decision on the jetty. He thinks one good day proves the rule, and that after three quiet minutes somebody has to come.',
    },
    {
      id: 'final-65-ceiling', title: 'The Ceiling of the Old Baths', lines: 200,
      story: 'The ceiling came down in the storm, in square pieces. Somebody photographed them in the order they were picked up, some the wrong way round, all grey with salt. The painter left a mark in it that nobody has ever seen. Soraya wants to look up again.',
      job: 'pieces.txt holds a picture: a line with width and height, then for every row one line of numbers, red, green and blue for each dot. It is made of square pieces of a given size, in the wrong places, and some are mirrored left to right. The piece at the top left is known to be right. The program cuts the picture into pieces and puts it together row by row: for each place it takes the piece, mirrored or not, whose edge differs least from the ones already beside and above it. Every piece is used once. Then it makes the picture brighter by spreading the darkest and brightest value over 0 to 255, and tints it if asked. Then it reads the mark from the whole picture: a dot is dark in the mark when its blue number was odd in the photograph, before anything was brightened. It writes whole.txt and mark.txt, and shows before and after in a window with a button to switch and one for the mark. Mirroring twice gives the same picture. No number leaves 0 to 255. The photograph in memory is never changed. Pictures wider than they are high work too, and one that cannot be cut into whole pieces is refused with a clear message. It is kept in Git, a commit for each slice that runs, with a page that says how to start it.',
      uses: ['65.pix.visit', '65.pix.clamp', '65.pix.grey', '65.pix.flip', '65.pix.hide', '65.bit.memory', '65.grid.near', '65.grid.make', '65.mem.copy', '65.mem.func', '65.nest.pairs', '65.nest.shape', '65.draw.colour', '65.win.click', '65.win.wait', '65.file.write', '65.rec.fields', '65.split.jobs', '65.num.apart', '65.loop.best', '65.func.early', '65.test.edges', '65.err.raise', '65.big.tidy', '65.git.commit', '65.git.back', '65.git.readme'],
      breaks: 'A second photograph is much wider than it is high, and the pieces come out in stripes. In the third one some pieces stand on their heads as well, and the mark is only noise, because somebody moved one step to another place while tidying up.',
      teach: 'The plasterer who has to do the next ceiling. She thinks that new = picture keeps the old one safe, and that grid[x][y] is the dot x to the right and y down.',
    },
    {
      id: 'final-65-round', title: 'The Night Round', lines: 290,
      story: 'Nurse Adair looks after eleven people at night, with a paper list, and at four in the morning she once stood there and did not know whether she had already given it. She does not want a clever machine. She wants one that says no.',
      job: 'A window for the round. On the left the people, on the right what each of them takes: name, amount, at least how many hours apart, at most how much in 24 hours. A button gives a dose now, or at a time that is typed in, also after midnight. The program says no, in words, when it is too early or too much, and says from when it is possible. At the top it always shows who is next, sorted by when they are due, late ones first and marked with a word as well as a colour. Undo takes back the last dose, as often as needed, and leaves a line in the diary. Everything given, refused and taken back goes to diary.txt, which is only ever added to. Everything is saved at every change and is there after a crash, and a damaged file is kept aside and reported, never written over. Person, medicine and round are classes without any window in them, and nobody can change an amount except through a method that checks it. Two doses are equal when person, medicine and time are. All rules have checks: exactly on the hour, across midnight, exactly the largest amount, nobody in the list. It works with the keyboard alone and with large letters. It is a Git project with one page that says what to install and how to start it, so that a second person can get, run and change it.',
      uses: ['65.win.object', '65.cls.guard', '65.cls.ask', '65.cls.same', '65.cls.design', '65.obj.file', '65.obj.list', '65.save.check', '65.file.add', '65.ask.valid', '65.err.small', '65.fmt.pad', '65.num.wrap', '65.sort.key', '65.bool.range', '65.if.chain', '65.big.wish', '65.big.slices', '65.big.everyone', '65.big.explain', '65.git.private', '65.git.pull', '65.git.settle', '65.git.review', '65.git.switch', '65.git.readme', '65.lib.install', '65.test.edges', '65.split.main', '65.obj.keep', '65.run.shell'],
      breaks: 'The second nurse has the same program on another machine and changed the rule for the 24 hours on a branch, on the same lines as you. Her change is right about one thing and wrong about another. And shortly after midnight the program says a dose is allowed that was given an hour ago.',
      teach: 'The new night nurse, who will add a rule of her own next week. He thinks one big try round everything makes it safe, and that a button does its work when the window is built.',
    },
    {
      id: 'final-65-island', title: 'The Island Nobody Agrees On', lines: 230,
      story: 'Two sisters have inherited one small island and have not spoken since. The notary has an idea: they are to play for it, a game that neither of them knows. But first somebody has to prove that it is fair.',
      job: 'An island of 9 by 9 squares with 7 wells, placed by a seed, no two next to each other. Two players take turns and build one house on any free square that is not a well. Houses of one player that touch along a side belong to one village, however large. When the island is full, a village scores its size times the number of different wells it touches, so a village without water scores nothing. The program shows the island with letters and numbers along the edges, takes moves like c4, says why a move is not possible, takes back as many moves as wanted, and shows the villages and points after each one. A game can be saved and carried on, and a file with moves can be played back. A player is a function that gets an island and hands back a move, so people and machines are the same to the game. Write two machines: one that draws by chance and one that tries every move on a copy and takes the best. Then the proof: 200 games of the second against itself, on small islands of 6 by 6 with 3 wells, a new one each time, the same again with 200 other islands, and a sentence that says whether going first helps, or whether the two answers lie too far apart to tell. The villages add up to all houses, none is counted twice, a machine never changes the real island, and the points for a small island worked out by hand come out the same. It is kept in Git, a commit for each slice that runs, with a page that says how to start it.',
      uses: ['65.echo.trace', '65.echo.list', '65.grid.near', '65.grid.make', '65.word.set', '65.mem.copy', '65.mem.func', '65.func.value', '65.rand.shuffle', '65.rand.many', '65.save.state', '65.deep.dig', '65.deep.records', '65.ask.menu', '65.text.clean', '65.code.number', '65.loop.best', '65.tuple.answer', '65.sort.pick', '65.sort.insert', '65.nest.pairs', '65.list.slice', '65.range.letters', '65.bit.binary', '65.test.edges', '65.dict.change', '65.ctl.continue', '65.func.print', '65.while.ends', '65.if.nest', '65.git.commit', '65.git.back', '65.git.readme'],
      breaks: 'The notary sends a finished game on an island of 60 by 60 to be counted. The program stops with a message about going too deep, or takes for ever, and once that is mended one village turns up twice. Then the sisters ask for a rule that a village also dries out when it has more than twelve houses for each well.',
      teach: 'The younger sister, who does not trust the counting. She thinks a function that calls itself jumps back to its top, and that all the calls write into the same names.',
    },
  ],
  topics: [
    drake('What computer science is, algorithms', '65-recipe'),
    drake('Pseudocode and the design, write, fix, test, repeat cycle', '65-recipe 65-first 65-faults 65-plan'),
    drake('Program, syntax, reserved words, editor, interpreter', '65-names 65-faults 65-shell'),
    drake('print and strings, quotes, escape characters', '65-strings 65-first'),
    drake('Comments', '65-first'),
    drake('Variables, naming rules, assignment', '65-names 65-variables'),
    drake('Expressions, operators, order of operations, powers', '65-variables 65-arithmetic'),
    drake('input()', '65-input'),
    drake('Data types and type()', '65-types'),
    drake('Type conversion', '65-conversion 65-types'),
    drake('String operators and len()', '65-types 65-range 65-text'),
    drake('The interactive shell', '65-shell 65-library'),
    drake('CPU and memory', '65-bits'),
    drake('Three kinds of division', '65-arithmetic 65-packing'),
    drake('round()', '65-format'),
    drake('if and if-else, indentation and blocks', '65-conditions'),
    drake('Booleans, comparison operators, = versus ==', '65-booleans 65-names'),
    drake('Nested if', '65-conditions'),
    drake('if-elif-else chains', '65-conditions'),
    drake('String comparison and .lower()', '65-text 65-booleans'),
    drake('and, or, not', '65-booleans 65-text'),
    drake('while loops, infinite loops, input checking', '65-while 65-prompts'),
    drake('Counters, += and -=, count-controlled loops', '65-loops 65-while'),
    drake('Accumulators: totals, averages, counts, running largest and smallest', '65-loops 65-best'),
    drake('Hand tracing', '65-best 65-scope 65-nested 65-objects 65-echo'),
    drake('Print formatting: sep, end, f-strings, decimal places', '65-output 65-format'),
    drake("Loops driven by the user's answer", '65-prompts 65-loopctl'),
    drake('for loops over lists and strings', '65-loops 65-range 65-loopctl'),
    drake('range() with one, two or three arguments', '65-loops 65-range'),
    drake('Modules, import and random numbers', '65-library 65-random'),
    drake('Nested loops, first look', '65-nested'),
    drake('Installing a library and reading its documentation', '65-library 65-draw 65-window'),
    drake('Simple graphics: window, points, circles, rectangles, text, polygons', '65-draw'),
    drake('Colour as red, green and blue from 0 to 255', '65-draw 65-pixels'),
    drake('Animation and key presses', '65-move 65-family'),
    drake('Abstraction and why we write functions', '65-split'),
    drake('Defining and calling functions, flow of control', '65-functions 65-split'),
    drake('Parameters and arguments', '65-functions 65-params'),
    drake('Return values, early return, error codes', '65-functions 65-listmethods 65-errors'),
    drake('Midterm: terms, output, bugs and explaining on paper', '65-best 65-faults 65-workshop 65-scope'),
    drake('Return versus print', '65-functions'),
    drake('Docstrings', '65-tests'),
    drake('Local and global scope', '65-scope'),
    drake('Keyword arguments and default parameters', '65-params'),
    drake('Testing functions one at a time', '65-tests'),
    drake('Lists: create, index, negative index, change, len, append', '65-sequences 65-lists 65-shared'),
    drake('Looping over a list by index and by item', '65-range 65-lists 65-tuples'),
    drake('max, min, sum on lists, and the hand-written versions', '65-best'),
    drake('List methods and the in test', '65-listmethods 65-sequences'),
    drake('Slicing', '65-sequences 65-text 65-shared'),
    drake('Random seeds', '65-random'),
    drake('Lists into and out of functions', '65-lists 65-shared'),
    drake('Working memory versus storage', '65-bits 65-files'),
    drake('Writing files: write, append and print to a file', '65-files'),
    drake('Reading files: whole, line by line, as a list, with, stripping line ends', '65-files 65-records'),
    drake('Algorithms on strings, such as a palindrome check', '65-text'),
    drake('Nested loops for patterns and combinations', '65-nested'),
    drake('Two-dimensional lists', '65-grids'),
    drake('Tuples and immutability', '65-tuples 65-text'),
    drake('Image processing', '65-pixels'),
    drake('Hidden messages in images', '65-pixels'),
    drake('Dictionaries: create, look up, add, update, remove', '65-maps'),
    drake('Looping over a dictionary, login and stock examples', '65-maps'),
    drake('CSV data, including rows as dictionaries', '65-csv 65-census'),
    drake('split() and word counting', '65-records 65-words'),
    drake('Dictionaries inside lists: a deck of cards, shuffling', '65-nests 65-random'),
    drake('Classes, objects, attributes, methods, self', '65-objects'),
    drake('The __init__ and __str__ methods', '65-objects 65-objects2'),
    drake('Tracing object state', '65-objects'),
    drake('A class in its own file, imported by a main program', '65-objects2'),
    drake('Lists of objects in an animation', '65-family 65-objects2'),
    drake('Floating-point error', '65-bits'),
    drake('Exceptions: try and except', '65-errors'),
    drake('Windowed interfaces: label, entry box, button, callback', '65-window'),
    drake('Review and final exam', '65-best 65-workshop 65-plan', 'The nine builds and seven finals do this job.'),
    drake('Debugging', '65-faults 65-workshop'),
    drake('More string methods: upper, replace, find, strip, format()', '65-text 65-format', 'f-strings instead of the older format().'),
    drake('Character codes and shift ciphers', '65-codes'),
    drake('JSON files', '65-save'),
    drake('Searching and sorting algorithms', '65-best 65-order'),
    drake('Choosing a data structure', '65-nests 65-plan'),
    drake('Class design, private attributes, visibility', '65-private'),
    drake('Inheritance and aggregation', '65-family'),
    drake('Recursion (introduction)', '65-echo'),
    drake('Accessibility', '65-plan'),
    drake('Final project: a program of your own, planned, built and shown', '65-plan 65-shell git-push', 'Planning and showing are here. The program of their own is made outside the game, see the crossings in docs/research/outside.md.'),

    top('What a program is, running code, reading what it prints', '65-strings 65-shell'),
    top('Print, input, comments, pseudocode', '65-strings 65-input 65-first 65-recipe'),
    top('Variables, assignment, good names', '65-names 65-variables'),
    top('Types: int, float, str, bool, None, converting', '65-types 65-conversion'),
    top('Arithmetic, integer division, remainder, precedence', '65-arithmetic 65-packing'),
    top('f-strings and number formatting', '65-format'),
    top('Comparisons and Boolean expressions', '65-booleans'),
    top('if, elif, else, nested conditions, early returns', '65-conditions 65-functions'),
    top('match statement', '', 'One source of seven has it. An elif chain does the same job.'),
    top('Truthy and falsy values, short-circuit evaluation', '65-text'),
    top('while loops', '65-while'),
    top('for loops and range', '65-loops 65-range'),
    top('break, continue, loop else', '65-loopctl', 'loop else is left out, one source of seven has it.'),
    top('Nested loops', '65-nested'),
    top('Accumulator patterns: count, sum, best so far, build a string, seen flag', '65-loops 65-best 65-range'),
    top('Validating input in a loop', '65-prompts'),
    top('Strings: index, slice, length, in, find, immutability', '65-text'),
    top('String methods, split, join, characters and codes', '65-text 65-records 65-codes'),
    top('Text parsing by hand', '65-words'),
    top('Functions: def, parameters, arguments, return', '65-functions'),
    top('enumerate and zip', '65-tuples'),
    top('Default, keyword, variable-count arguments, unpacking', '65-params 65-squeeze 65-tuples'),
    top('Scope: local, global, nested', '65-scope 66-functional', 'Functions made inside functions are taught in Deepwick.'),
    top('Environment diagrams and call frames', '65-scope 65-echo'),
    top('Decomposition and a main function', '65-split 65-plan'),
    top('Specifications: docstrings, assumptions, type hints', '65-tests'),
    top('Style and readability', '65-names 65-first 65-plan'),
    top('Debugging and reading error messages', '65-faults 65-errors 65-workshop'),
    top('Lists: make, index, slice, add, remove, sort, search', '65-sequences 65-lists 65-listmethods'),
    top('Mutation, references, aliasing, copying', '65-shared 65-grids'),
    top('Lists of lists and 2D grids', '65-grids'),
    top('Tuples and unpacking', '65-tuples'),
    top('Dictionaries: look up, count, group', '65-maps 65-nests'),
    top('Nested data: dicts of lists, dicts of dicts, lists of dicts', '65-nests'),
    top('Sets', '65-words'),
    top('Choosing the right container', '65-nests'),
    top('Reading and writing text files', '65-files'),
    top('CSV and JSON', '65-csv 65-census 65-save'),
    top('Exceptions: try, except, else, raise', '65-errors 67-exceptions', 'finally is taught in Cogwick, because with closes files here.'),
    top('Assertions and unit tests', '65-tests', 'Plain assert. The pytest program itself needs a real laptop and belongs to the chapter outside the game.'),
    top('Modules, import, writing your own module', '65-library 65-objects2'),
    top('Reading documentation and using a library never taught', '65-library'),
    top('Random numbers', '65-random'),
    top('Command line and arguments', '65-shell git-start', 'The terminal is used for real. Options handed to a program on the command line are left out, three sources of seven have them.'),
    top('Installing packages, virtual environments', '65-library', 'Virtual environments belong to the chapter outside the game.'),
    top('Dates and times', '65-library', 'A good thing to look up alone, so it is a job in 65.lib.docs and not a house.'),
    top('Web requests and APIs', '', 'The game has no internet. It belongs to the chapter outside the game.'),
    top('Regular expressions', '', 'No course of the six teaches them, and three of seven sources do. Two markers and a loop do every job here and teach more. Whoever wants them has 65.lib.docs, which is about exactly that: learning a tool alone.'),
    top('Functions as values, lambda, custom sort keys', '65-squeeze'),
    top('Higher-order functions, closures, currying', '65-squeeze 66-functional', 'Handing functions in is here, functions that build functions are taught in Deepwick.'),
    top('Decorators', '', 'Used once ready-made in 65-private. Writing them is second-course work.'),
    top('List and dictionary comprehensions', '65-squeeze'),
    top('map, filter, reduce', '65-squeeze', 'As comprehensions, which do the same and read better. The old names are said once.'),
    top('Iterators and generators', '66-containers', 'Second-course work, taught in Deepwick.'),
    top('Recursion', '65-echo'),
    top('Tree recursion: counting choices', '66-memo', 'Core at Berkeley, partly at MIT, second-course work elsewhere. Taught in Deepwick, with remembering earlier answers.'),
    top('Linked lists and trees by recursion', '65-echo 66-linked 66-trees', 'Things inside things are here, linked lists and trees in Deepwick.'),
    top('Classes, objects, __init__, self, attributes, methods', '65-objects'),
    top('Printing, comparing and adding objects', '65-objects2 65-private'),
    top('Encapsulation, properties, class variables and class methods', '65-private 66-classes', 'Values shared by a whole class are taught in Deepwick, and as static in Cogwick.'),
    top('Inheritance, overriding, super', '65-family'),
    top('Objects that hold objects, separating logic, screen and storage', '65-family 65-window 65-private'),
    top('Linear and binary search, guess and check, bisection', '65-best 65-order'),
    top('Sorting algorithms', '65-order 66-sorts 66-quick', 'Selection and insertion here, merge sort and quicksort in Deepwick.'),
    top('Efficiency and big-O', '65-nested 65-order 66-cost', 'Counting steps and measuring time are here, the name and the rules in Deepwick.'),
    top('Memoization and dynamic programming', '66-memo', 'Taught in Deepwick. Of seven sources only MIT teaches it in full.'),
    top('Binary, bytes, floating-point error, how a computer runs code', '65-bits 65-shell 66-direct', 'Hashing is taught in Deepwick.'),
    top('Images as grids of pixels', '65-pixels'),
    top('Drawing, animation, keyboard events, a game loop', '65-draw 65-move'),
    top('Simulation and chance', '65-random'),
    top('Plotting, NumPy, pandas, basic statistics', '65-draw 65-census ml-arrays', 'Turning data into places and groups is here by hand. The libraries come in Dawnwick.'),
    top('Graphs, breadth- and depth-first search, shortest path', '65-echo 66-bfs 66-dfs 66-dijkstra', 'Visiting everything that hangs together, once each, is in 65-echo. The rest is second-course work in every school but one and taught in Deepwick.'),
    top('SQL, HTML, web apps, databases', '', 'Outside a first Python course. A page of your own belongs to the chapter outside the game.'),
    top('C, pointers and memory', '65-shared 65-bits', 'What a name points at and what memory is are here, the language C is not needed.'),
    top('How AI chat models work, and how to use them honestly', 'ml-tokens ml-voice', 'Dawnwick teaches how they work, by building one, so that nobody has to take it on trust here.'),
    top('Ethics: privacy, bias, misinformation', 'git-push 65-census 65-plan'),
    top('Building something bigger than one screen', '65-plan 65-split'),
    top('Explaining your own code out loud', '65-best 65-plan'),
    top('Guess and improve: halving, and Newton\'s method', '65-order', 'Halving is here. Newton needs a slope, which Starwick teaches.'),
    top('Writing for the next person: README, what not to share', 'git-push git-start'),
    top('Version control with Git and GitHub', '65-history git-start git-inspect git-stage git-commit git-push git-branch git-merge git-review git-sync git-conflict'),
  ],
}
