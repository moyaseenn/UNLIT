/**
 * What the night cart carries: the school maths and the bits about laptops that
 * the six islands lean on. Nobody plays this map from front to back. The cart
 * comes to somebody when the next house needs something they have not shown yet,
 * with that and whatever it rests on, and drives on.
 *
 * Four rules hold here and nowhere else:
 * - Every lesson stands on its own in about ten minutes and brings 1 to 3 skills.
 * - Nothing here needs anything but `base.*`. So the cart can come on the very
 *   first evening, and no island can end up waiting for itself through the cart.
 * - No lesson asks for code. It is all done on the slate, on paper or on the laptop.
 *   Four of the seven builds are programs. They wait until Saltwick has taught what
 *   they use, which is why their `uses` name '65.*' skills.
 * - Builds do not have to grow, and there are no finals. The finals of the islands
 *   prove these skills, because everything there stands on them.
 *
 * At the bottom stand the things every ninth grader has: counting, the times tables,
 * reading. Their `needs` are empty. `lines` of the four programs come from answers that
 * were written out and run (32 to 34 lines), those of the builds by hand are lines on the slate.
 *
 * Where the wrong ideas (`slips`) come from: Siegler's review of fractions and decimals
 * (par.nsf.gov/servlets/purl/10173002), Steinle and Stacey 2004 on decimals, Knuth and
 * others 2006 on the equals sign, Ganesan and Dindyal 2014 on logs, a 2026 catalogue of
 * mistakes with its sources (arxiv.org/pdf/2601.03217). Those about laptops, clocks,
 * letters of the alphabet, primes, e, halves and waves come from teaching, no study
 * stands behind them. The numbers that matter are in docs/curriculum/README.md.
 */
import type { Course, Street, Topic } from './types'

/** Before the first word of code, and the first evenings outside the game. */
const suitcase: Street = {
  name: 'The Suitcase',
  about: 'Where the odd keys are, where things live on a laptop, and how to find them again.',
  lessons: [
    {
      id: 'base-keys', title: 'The Bent Keys', isNew: true,
      idea: 'Code uses signs nobody types in a message. Each has its place on the keyboard, and your fingers learn it in minutes.',
      skills: [
        { id: 'base.key.symbols', can: 'find and type the odd signs, like quotes, all three kinds of brackets, =, _, #, * and the backslash, and get a capital with Shift', needs: [], shows: ['hand', 'read'], slips: ['Two single quotes are the same as one double quote.', 'The line at the bottom and the minus are one key, so they are one sign.', 'A round bracket does for a square one.', 'The slash and the backslash are the same thing.'] },
      ],
    },
    {
      id: 'base-folder', title: 'The Drawer in the Drawer', isNew: true,
      idea: 'Every file has a name and lives in one folder, and folders live in folders. Say the way there, and anybody can find it.',
      skills: [
        { id: 'base.file.name', can: 'say what a file is called with its ending, see endings the laptop hides, and rename or copy a file', needs: [], shows: ['hand', 'say'], slips: ['If I change the ending, the file turns into the other kind.', 'The file is the program that opens it.', 'notes.txt and Notes.txt are surely the same everywhere.', 'It is called notes, because that is what I see.'] },
        { id: 'base.file.folder', can: 'say which folder a file is in, make folders in folders, and write the way there from the top or from where I am', needs: ['base.file.name'], shows: ['hand', 'say'], slips: ['Everything is in one big pile, and the search finds it.', 'It is saved in the program I made it with.', 'The way there is the same wherever I start.', 'A file I downloaded is in the browser.'] },
      ],
    },
    {
      id: 'base-install', title: 'The New Tool', isNew: true,
      idea: 'Getting a program onto your own laptop: from its real home, put where it belongs, started once, and gone again if you want.',
      skills: [
        { id: 'base.app.install', can: 'get a program from its real home page, install it, start it, find it again tomorrow, and take it off', needs: ['base.file.folder'], shows: ['hand', 'say'], slips: ['Downloaded means installed.', 'The first thing the search shows is the real page.', 'When I close the window, the program is gone.', 'A program that asks for my password has to get it.'] },
      ],
    },
    {
      id: 'base-address', title: 'The Long Address', isNew: true,
      idea: 'An address in the browser says which machine to ask and which page to ask for. Read it, and you know where you really are.',
      skills: [
        { id: 'base.web.address', can: 'type an address in the browser and say which part is the machine, which part is the page and what a question at the end asks for', needs: [], shows: ['read', 'say'], slips: ['The search field and the address are the same thing.', 'If the name I know is somewhere in the address, it is the real page.', 'The page lives on my laptop, because I can see it.', 'The browser is the internet.'] },
      ],
    },
    {
      id: 'base-account', title: 'The Key Nobody Sees', isNew: true,
      idea: 'An account is a door with your name on it, on somebody else\'s machine. Know who can look in, and how you get back in.',
      skills: [
        { id: 'base.web.account', can: 'make an account on a site by myself where I am old enough for it, keep the key safe, and say who can see what I put there', needs: ['base.web.address'], shows: ['hand', 'say'], slips: ['One password for everything is safe if it is a good one.', 'Somebody who wants to help me needs my password.', 'My name on the outside has to be my real name.', 'What I delete there was never seen by anybody.'] },
      ],
    },
  ],
  build: {
    id: 'build-base-1', title: 'The Suitcase', lines: 12,
    job: 'By hand on your own laptop, no code. Make one folder for the town. In it go three more: programs, letters and pictures. Write a small text file, put it in letters, copy it to programs under another name, and rename the copy. Now draw the whole thing as a tree on the slate, with every ending. For each file write the way there from the top, and the way there for somebody who is already standing in programs. Then take one address you typed in the browser yourself apart: the machine, the page, and what is asked for at the end, if anything. Last, two lines about a door with your name on it: who can look in, and what you do when the key is lost. The key itself is never written down here.',
    toy: 'A suitcase in the town with the same drawers in drawers. Your sister sends you the way to something in it, like letters and then the blue envelope, and you run there. If one step of it is wrong, you end up in front of the wrong drawer.',
    uses: ['base.key.symbols', 'base.file.name', 'base.file.folder', 'base.app.install', 'base.web.address', 'base.web.account'],
  },
}

const cellar: Street = {
  name: 'The Cellar Steps',
  about: 'Whole numbers: in which order, below zero, round in a circle, and what is left over.',
  lessons: [
    {
      id: 'base-sums', title: 'The Sack Scale', isNew: true,
      idea: 'A long sum is worked out in one agreed order, so everybody gets the same number.',
      skills: [
        { id: 'base.arith.four', can: 'add, take away, multiply and divide whole numbers in my head or on paper, and say roughly what must come out first', needs: [], shows: ['hand'], slips: ['It does not matter which one I take away from which.', 'Dividing always has the bigger number first.', 'What comes out of a sum on paper is right, however strange it looks.'] },
        { id: 'base.arith.order', can: 'work out a long sum in the agreed order: brackets, then times and divided by, then plus and minus, and among equals from left to right', needs: ['base.arith.four'], shows: ['hand', 'say'], slips: ['I just go from left to right.', 'Times always comes before divided by.', 'Plus always comes before minus.', 'Brackets are only there to make it look tidy.'] },
      ],
    },
    {
      id: 'base-below', title: 'The Cold Cellar', isNew: true,
      idea: 'The stairs go on below the ground floor. Numbers do too, with zero as the floor you count from.',
      skills: [
        { id: 'base.number.order', can: 'put numbers on a line and say which is bigger, also below zero and with a point in them', needs: [], shows: ['hand', 'say'], slips: ['Minus 8 is more than minus 3, because 8 is more than 3.', '0.35 is bigger than 0.4, because 35 is bigger than 4.', '0.4 is bigger than 0.45, because it is shorter.', '0.6 is less than 0.'] },
        { id: 'base.number.negative', can: 'add, take away and multiply with numbers below zero, and say with stairs or a debt why the answer is what it is', needs: ['base.arith.four', 'base.number.order'], mixes: ['base.number.absolute'], shows: ['hand', 'say'], slips: ['Two minuses always make a plus, so minus 3 plus minus 5 is 8.', '3 minus 7 does not work, so it is 4.', 'Taking away minus 2 makes it 2 less.', 'Minus 4 times minus 2 is minus 8.'] },
      ],
    },
    {
      id: 'base-apart', title: 'How Far From the Floor', isNew: true,
      idea: 'Three steps up or three steps down, it is three steps to the floor. Sometimes only the distance counts.',
      skills: [
        { id: 'base.number.absolute', can: 'say how far a number is from zero, whichever side it is on, and how far two numbers are apart', needs: ['base.number.negative'], mixes: ['base.number.negative'], shows: ['hand'], slips: ['The two bars just take the minus away, whatever stands inside.', 'How far apart they are can be less than zero.', 'The size of a sum is the sum of the sizes.'] },
      ],
    },
    {
      id: 'base-left', title: 'The Egg Boxes', isNew: true,
      idea: 'Pack things in boxes and look at what stays on the table. That small rest knows a lot.',
      skills: [
        { id: 'base.arith.remainder', can: 'say how many full boxes I get and how many are left over', needs: ['base.arith.four'], shows: ['hand'], slips: ['17 eggs in boxes of 6 is 2.83, so there is nothing left over.', 'The rest can be as big as a box.', '3 eggs in boxes of 6 leaves nothing over.'] },
        { id: 'base.number.odd', can: 'tell even from odd by the rest, and say without adding whether a sum comes out even', needs: ['base.arith.remainder'], shows: ['hand', 'say'], slips: ['Zero is neither even nor odd.', 'Odd and odd makes odd.', '30 is odd, because it has a 3 in it.'] },
        { id: 'base.time.clock', can: 'count on past the top of a clock, forwards and backwards, and say why only the rest counts', needs: ['base.arith.remainder'], shows: ['hand'], slips: ['Five hours after 22:00 it is 27:00.', 'An hour has 100 minutes, so 1:30 is 1.30 hours.', 'After 23:59 comes 24:59.'] },
      ],
    },
    {
      id: 'base-digits', title: 'The Counting Beads', isNew: true,
      idea: 'A digit says how many, its place says how many of what. The same trick works with 2 or 16 in place of 10.',
      skills: [
        { id: 'base.place.value', can: 'say what each digit of a number is worth, also behind the point, and take a number apart into its places', needs: ['base.arith.four'], shows: ['hand', 'say'], slips: ['The 4 in 407 is worth 4.', 'A zero in the middle is nothing, so I can leave it out.', 'The first place behind the point is the ones again.', 'Counting in tens is how numbers are, it cannot be done in twos.'] },
        { id: 'base.round.nearest', can: 'round to the nearest whole number, ten or second place behind the point, and say how far off that can be', needs: ['base.place.value', 'base.number.order'], shows: ['hand'], slips: ['3.49 is nearly 3.5, so it rounds to 4.', 'Rounding means cutting off the end.', '2.96 to one place is 2.10.', 'I round after every step, then it is tidier.'] },
      ],
    },
    {
      id: 'base-alphabet', title: 'The Coat Hooks', isNew: true,
      idea: 'Letters hang in a fixed order, so you can count with them like with numbers.',
      skills: [
        { id: 'base.letter.alphabet', can: 'say which place a letter has, which letter is some places further, and which of two words comes first', needs: [], shows: ['hand'], slips: ['Two places on from a is b, because a is the first.', 'A short word always comes before a long one.', 'After z there is nothing, so I have to stop.'] },
      ],
    },
    {
      id: 'base-primes', title: 'The Number Nobody Could Share', isNew: true,
      idea: 'Some numbers of cakes can only be shared by one person or by as many people as there are cakes.',
      skills: [
        { id: 'base.prime.what', can: 'find out by dividing whether a number is prime, and say when I may stop trying', needs: ['base.arith.remainder'], shows: ['hand', 'say'], slips: ['1 is prime.', 'Every odd number is prime.', '51 is prime, because it looks like it.', 'I have to try every number below it.'] },
      ],
    },
  ],
  build: {
    id: 'build-base-2', title: 'The Wheel of Signs', lines: 34,
    job: 'A program that two people send words with. The wheel has 29 signs: a to z, a space, a point and a question mark. turn(text, step) moves every sign that many places on, round the end, also when step is below zero or 200. mark(text) adds up the places of all signs, counting from 1, and gives back the last digit of the sum. send(text, step) turns the text and hangs the mark of the text before turning behind it. read(letter, step) turns it back and gives the text, or the word smudged when the mark does not fit. At the end the program looks into the wheel itself: starting at the first place and always jumping the same number of places, how many places do you visit before you are somewhere for the second time? For a wheel of 26 and one of 29 it lists every jump that misses a place. One of the two lists is empty. Say why, before you run it.',
    toy: 'A brass wheel on each laptop. You agree on a number once, out loud, and from then on the notes between you look like nonsense to everybody else. A moth that eats a letter on the way gets noticed nine times out of ten.',
    uses: ['base.letter.alphabet', 'base.time.clock', 'base.number.negative', 'base.place.value', 'base.prime.what', 'base.arith.order', 'base.number.odd', '65.range.letters', '65.num.wrap', '65.func.flow', '65.while.until', '65.list.build', '65.list.in', '65.text.cut', '65.conv.text', '65.conv.number'],
  },
}

const parts: Street = {
  name: 'The Soup Boat',
  about: 'Parts of things: halves and thirds, percent, the same in bigger, the average and the chance.',
  lessons: [
    {
      id: 'base-parts', title: 'The Cut Loaf', isNew: true,
      idea: 'A fraction is one number. It says how big a piece is when the whole counts as 1.',
      skills: [
        { id: 'base.fraction.of', can: 'take a part of something: three quarters of 20', needs: ['base.arith.four'], shows: ['hand', 'say'], slips: ['Three quarters of 20 is 20 divided by 3 and then by 4.', 'A part of something is always less than 1.', 'I can take a third only when it divides evenly.'] },
        { id: 'base.fraction.same', can: 'write the same part with other numbers, 6/8 as 3/4, and say which of two parts is bigger', needs: ['base.fraction.of'], shows: ['hand'], slips: ['1/8 is bigger than 1/6, because 8 is bigger than 6.', '6/8 is twice as much as 3/4.', '3/4 and 5/6 are the same, one is missing in both.'] },
      ],
    },
    {
      id: 'base-point', title: 'The Point in the Middle', isNew: true,
      idea: 'The places go on behind the point: tenths, hundredths, thousandths. So every part can be written like a normal number.',
      skills: [
        { id: 'base.fraction.decimal', can: 'turn a part into a number with a point and back, and add, take away, multiply and divide such numbers', needs: ['base.fraction.of', 'base.place.value'], shows: ['hand'], slips: ['1/4 is 1.4.', '6 plus 0.32 is 0.38.', '1/3 is exactly 0.33.', 'Multiplying makes it bigger, dividing makes it smaller.'] },
      ],
    },
    {
      id: 'base-cut', title: 'Half of a Third', isNew: true,
      idea: 'Times means "of", also for parts. Divided by means "how many of these fit in there".',
      skills: [
        { id: 'base.fraction.multiply', can: 'multiply two parts, say with a drawing why half of a third is a sixth, and fade something by the same part again and again', needs: ['base.fraction.same', 'base.fraction.decimal'], mixes: ['base.fraction.add'], shows: ['hand', 'say'], slips: ['3/5 times 4/5 is 12/5, the bottom stays.', 'Times makes it bigger, so 0.9 times 0.9 is more than 0.9.', 'I need the same bottom first.', 'Losing a tenth ten times leaves nothing.'] },
        { id: 'base.fraction.divide', can: 'divide by a part, and find how much goes with one', needs: ['base.fraction.multiply'], mixes: ['base.fraction.multiply'], shows: ['hand', 'say'], slips: ['6 divided by a half is 3.', 'Dividing always makes it smaller.', 'I turn the first one over, or both.', '4/5 divided by 3/5 is 1/5, the top is divided and the bottom stays.'] },
      ],
    },
    {
      id: 'base-join', title: 'Two Kinds of Tiles', isNew: true,
      idea: 'Thirds and quarters do not add up until both are cut into pieces of the same size.',
      skills: [
        { id: 'base.fraction.add', can: 'add and take away parts by cutting both into pieces of the same size first', needs: ['base.fraction.same'], shows: ['hand', 'say'], slips: ['3/5 plus 2/3 is 5/8, top with top and bottom with bottom.', '1/2 plus 1/3 is 2/6, I only change the bottom.', 'Two parts together can come out smaller than one of them.'] },
      ],
    },
    {
      id: 'base-percent', title: 'Out of a Hundred', isNew: true,
      idea: 'Percent is a part, said as if the whole were a hundred, so that you can compare it.',
      skills: [
        { id: 'base.percent.what', can: 'say a part as so many out of a hundred, and turn it into 0.2 or 1/5 and back', needs: ['base.fraction.decimal'], shows: ['hand', 'say'], slips: ['5% is 0.5.', 'Half a percent is a half.', '30 people are more than 20 people, so 30% is more people than 20%.', 'More than 100% is always nonsense.'] },
        { id: 'base.percent.of', can: 'take a percentage of an amount, find what percentage one amount is of another, and always say "of what"', needs: ['base.percent.what'], mixes: ['base.percent.what'], shows: ['hand'], slips: ['87% of 10 is more than 10.', '20% of 50 is 20.', 'First 10% up and then 10% down is where I started.', 'The percentages of two groups can just be added.'] },
      ],
    },
    {
      id: 'base-ratio', title: 'The Same, Only Bigger', isNew: true,
      idea: 'Twice the people, twice of everything. What stays the same is how the amounts stand to each other.',
      skills: [
        { id: 'base.ratio.scale', can: 'make all amounts bigger or smaller by the same number, for more people or until they add up to 1', needs: ['base.fraction.same', 'base.fraction.decimal'], shows: ['hand', 'say'], slips: ['Two more guests, so two more of everything.', '2 to 3 is the same as 4 to 5, both have one more.', 'When something doubles, everything else doubles too.'] },
        { id: 'base.speed.time', can: 'work out the way from speed and time, the time from the way, and say what the units are', needs: ['base.ratio.scale'], shows: ['hand'], slips: ['Faster means it takes more, so I multiply.', '90 minutes at 12 kilometres an hour is 12 times 90.', 'Half the time at 20 and half at 40 is 60.'] },
      ],
    },
    {
      id: 'base-average', title: 'The Level Shelf', isNew: true,
      idea: 'Push the heaps around until all are the same height. That height is the average.',
      skills: [
        { id: 'base.average.what', can: 'find the average by sharing everything out evenly, and say what it hides', needs: ['base.fraction.decimal'], shows: ['hand', 'say'], slips: ['The average is one of the numbers.', 'A zero does not count, so I leave it out.', 'Half of them are always above it.', 'The average of two averages is the average of everything.'] },
      ],
    },
    {
      id: 'base-chance', title: 'The Button Bag', isNew: true,
      idea: 'A chance is a number from 0 to 1. When everything is equally likely, you only have to count.',
      skills: [
        { id: 'base.chance.what', can: 'say how likely something is as a number from 0 to 1 by counting equally likely cases, and know that the bag remembers nothing', needs: ['base.fraction.same', 'base.fraction.decimal'], shows: ['hand', 'say'], slips: ['It happens or it does not, so it is a half.', 'After five reds a blue one has to come.', 'One in six means it comes once in every six.', 'A chance of 0.9 means it will happen.'] },
      ],
    },
  ],
  build: {
    id: 'build-base-3', title: 'The Soup Boat', lines: 34,
    job: 'A boat brings soup to whoever is hungry. Given: how many guests came on each of the last five nights, and a recipe for 4 people. Each amount in it is a pair of whole numbers, top and bottom, in litres, like 3 and 4 for three quarters. The program cooks for the average night and 10 percent more, and rounds that up to whole people, so 30 on average gives exactly 33. For every ingredient it prints the exact amount for that many, as short as it goes and with the whole litres in front, like 6 15/16, and what percentage of the pot it is, rounded. Then the whole pot, added up exactly. No library may do the fractions: shortening, scaling and adding are functions of your own. One bowl has a bean in it, so it prints everybody\'s chance of getting it, in percent with one place. The last line says how many minutes before supper the boat must leave, from the way in kilometres and the speed in kilometres an hour. Work out one ingredient by hand first.',
    toy: 'A boat with a kettle on it that ties up at the quay. You two set the recipe and the guests of the last nights, and it cooks exactly that much. When a fraction was added the wrong way, the soup runs over the edge or the last ones in the queue look into an empty pot.',
    uses: ['base.fraction.add', 'base.fraction.multiply', 'base.fraction.divide', 'base.fraction.same', 'base.percent.of', 'base.ratio.scale', 'base.speed.time', 'base.average.what', 'base.chance.what', 'base.round.nearest', 'base.arith.remainder', '65.func.flow', '65.range.build', '65.if.two', '65.loop.range', '65.range.pair', '65.list.build', '65.fmt.money', '65.lib.import', '65.num.left', '65.loop.mean'],
  },
}

const folds: Street = {
  name: 'The Folded Sheet',
  about: 'Doubling and halving, very big and very small, and asking how often.',
  lessons: [
    {
      id: 'base-squares', title: 'The Tile Floor', isNew: true,
      idea: 'A square floor with 5 tiles along the edge has 5 times 5. Going back from the 25 to the 5 is the root.',
      skills: [
        { id: 'base.power.what', can: 'write a number multiplied by itself again and again as a power, work it out, and know squares and cubes', needs: ['base.arith.four'], mixes: ['base.arith.four'], shows: ['hand', 'read'], slips: ['5² is 10.', '2 to the power of 0 is 0.', '2 to the power of 10 is about twice as much as 2 to the power of 5.', '3 times 2² is 6², so 36.'] },
        { id: 'base.root.square', can: 'find the number that gives this one when multiplied by itself, and close in on it when it is not a whole one', needs: ['base.power.what', 'base.fraction.decimal'], mixes: ['base.power.what'], shows: ['hand'], slips: ['The root of 16 is 8, half of it.', 'The root of 9 plus 16 is 3 plus 4.', 'If it is not a whole number, it has no root.', 'The root is always smaller than the number, also for 0.25.'] },
      ],
    },
    {
      id: 'base-choices', title: 'Hats, Coats and Boots', isNew: true,
      idea: 'Three hats and four coats make twelve people. Every new choice multiplies.',
      skills: [
        { id: 'base.count.choices', can: 'count all the ways to choose by multiplying, also when a choice is used up or comes back every time', needs: ['base.power.what'], shows: ['hand', 'say'], slips: ['Three hats and four coats make 7.', 'Five lamps, on or off, make 10 pictures.', 'I have to write them all down to know how many there are.', 'When one is used up, there are still just as many for the next place.'] },
      ],
    },
    {
      id: 'base-tiny', title: 'The Paper That Got Thinner', isNew: true,
      idea: 'Each step down the powers divides once more. Keep walking down past 1 and you get very small, never below zero.',
      skills: [
        { id: 'base.power.rules', can: 'multiply and divide powers of the same number by adding and taking away the small numbers', needs: ['base.power.what', 'base.fraction.same'], shows: ['hand', 'say'], slips: ['2³ times 2⁴ is 2 to the power of 12.', '2³ times 2⁴ is 4 to the power of 7.', '2³ plus 2⁴ is 2 to the power of 7.', '(3 + 4)² is 3² plus 4².'] },
        { id: 'base.power.negative', can: 'work out a power with a zero or a number below zero up there, and say why it is one over something', needs: ['base.power.rules', 'base.number.negative'], shows: ['hand', 'say'], slips: ['2 to the power of minus 3 is minus 8.', '5 to the power of 0 is 0.', '2 to the power of minus 3 is minus 6.', 'Far enough down it goes below zero.'] },
      ],
    },
    {
      id: 'base-tens', title: 'The Long Row of Zeros', isNew: true,
      idea: 'Count the zeros in place of writing them. Then the width of a hair and the way to a star fit on one line.',
      skills: [
        { id: 'base.number.scientific', can: 'read and write very big and very small numbers with a power of ten, also the way a laptop writes them, like 1e-16', needs: ['base.power.negative', 'base.place.value', 'base.number.order'], shows: ['read', 'hand'], slips: ['1e-16 is a number below zero.', '3e-9 is bigger than 2e-3, because 3 is bigger than 2.', '4e3 is 4 times 3.', 'The e in it is a mistake by the machine.'] },
      ],
    },
    {
      id: 'base-between', title: 'Half a Fold', isNew: true,
      idea: 'What is halfway between 2 and 4 when things double? Not 3. Powers go on between the whole numbers.',
      skills: [
        { id: 'base.power.decimal', can: 'say what a half or a third up there means, and guess a power like 2 to the 2.5 between two I know', needs: ['base.power.rules', 'base.root.square'], shows: ['hand', 'say'], slips: ['9 to the power of a half is 4 and a half.', '2 to the 2.5 is exactly in the middle between 4 and 8.', 'Multiplying a number by itself half a time makes no sense, so it cannot be done.'] },
      ],
    },
    {
      id: 'base-grow', title: 'The Coin That Never Rests', isNew: true,
      idea: 'A coin that doubles in a year becomes 2.718 when everything that grew starts growing too, right away. That number is called e.',
      skills: [
        { id: 'base.power.e', can: 'say where e comes from, read e to the x and e to the minus x, and say roughly how big they are', needs: ['base.power.negative', 'base.power.decimal'], shows: ['say', 'hand'], slips: ['e is a letter for a number I still have to find.', 'If it is paid out more and more often, the coin grows without end.', 'e to the minus 5 is below zero.', 'The e in 1e-16 is this e.'] },
      ],
    },
    {
      id: 'base-log', title: 'How Many Folds', isNew: true,
      idea: 'A power says where you land. A log asks how many steps it took to get there.',
      skills: [
        { id: 'base.log.what', can: 'say how often I have to double, or multiply by ten, to reach a number, read log₂, log₁₀ and ln as that same question, and know that below 1 the answer is below zero', needs: ['base.power.negative'], mixes: ['base.root.square'], shows: ['hand', 'say'], slips: ['The log of 8 is 8 divided by 2.', 'Twice the number has twice the log.', 'log is a number that is multiplied with what comes after it.', 'If the log is below zero, the number was too.', 'The log of 0 is 0.'] },
      ],
    },
    {
      id: 'base-logsum', title: 'Two Runs of Stairs', isNew: true,
      idea: 'Three doublings and then four doublings are seven. That is why logs turn times into plus.',
      skills: [
        { id: 'base.log.rules', can: 'turn the log of a product into a sum, of a fraction into a difference and of a power into a product, and undo a log again', needs: ['base.log.what', 'base.power.rules'], shows: ['hand', 'say'], slips: ['The log of 8 plus 4 is the log of 8 plus the log of 4.', 'The log of 8 over the log of 2 is the log of 4, because dividing turns into minus.', 'The log of 2 times 8 is 2 times the log of 8.', 'After adding the logs I am finished, I do not have to turn it back.'] },
      ],
    },
    {
      id: 'base-halves', title: 'Halfway to the Door', isNew: true,
      idea: 'Go half the way, then half of the rest, and so on. You can say how far you are without adding anything up.',
      skills: [
        { id: 'base.sum.halves', can: 'add up 1 + 2 + 4 + 8 and so on, or a half and a quarter and an eighth and so on, with one look at the next piece', needs: ['base.power.what', 'base.fraction.add'], shows: ['hand', 'say'], slips: ['Something is added every time, so it grows past every number.', '1 + 2 + 4 + 8 is 16, the next one.', 'After enough halves I am through the door.'] },
      ],
    },
  ],
  build: {
    id: 'build-base-4', title: 'The Folded Sheet', lines: 33,
    job: 'A sheet of paper is 0.1 millimetres thick, and every fold doubles it. The program has five small functions. thick(folds) gives the thickness, also for half a fold and for minus one, which is the sheet pulled apart into two thinner ones. count(goal) folds until the goal in millimetres is reached and says how often that was. by_log(goal) says the same without folding, with a log, and for every goal the two must agree. walked(steps) goes half of the way that is left each time and gives the way so far, and the program shows next to it what you get without adding. digits(codes) says how many digits a lock needs so that everybody in the town gets a code of their own. Print the thickness for a person, the lighthouse and a mountain once in full and once with a power of ten. At the end pay out one coin that doubles in a year: in one go, every month, a thousand times, a million times. Write beside it which number it runs towards. Before you start it, write down how many folds you believe the mountain takes.',
    toy: 'A sheet of light on the quay that folds when you jump on it and lifts you, higher each time. Your sister names a height on the skyline, you say how many folds, and then you see whether you step onto the roof or go far over it.',
    uses: ['base.power.decimal', 'base.power.negative', 'base.number.scientific', 'base.count.choices', 'base.log.what', 'base.log.rules', 'base.power.e', 'base.sum.halves', '65.func.return', '65.while.until', '65.loop.range', '65.num.power', '65.lib.import', '65.fmt.round'],
  },
}

const roofGarden: Street = {
  name: 'The Squared Paper',
  about: 'Tables, places on a map, curves, areas, corners and turns.',
  lessons: [
    {
      id: 'base-table', title: 'The Ferry Table', isNew: true,
      idea: 'One line for each thing, one column for each question. Where they cross stands the answer.',
      skills: [
        { id: 'base.table.read', can: 'find a value in a table by its row and its column, say what one row stands for, and make such a table for a small rule', needs: [], shows: ['read', 'hand'], slips: ['The names on top are the first row of the things.', 'An empty field means zero.', 'Rows go down and columns go across.'] },
      ],
    },
    {
      id: 'base-grid', title: 'Three Across, Two Up', isNew: true,
      idea: 'Two numbers are enough for any place on a sheet: first how far across, then how far up.',
      skills: [
        { id: 'base.coord.grid', can: 'find and name a place on squared paper with two numbers, in all four quarters, and say when a picture counts downwards', needs: ['base.number.negative'], shows: ['hand', 'read'], slips: ['(3, 2) and (2, 3) are the same place.', 'First up, then across.', 'I can leave the minus off, it is as far away.', 'A place is a square, not where two lines cross.'] },
      ],
    },
    {
      id: 'base-graph', title: 'The Night the Water Rose', isNew: true,
      idea: 'A curve tells a story from left to right: how much there is, and how fast that changes.',
      skills: [
        { id: 'base.graph.read', can: 'read a value off a curve or a height map, look at the axes first, and say where it rises, falls, is steepest and is flat', needs: ['base.coord.grid', 'base.table.read'], shows: ['read', 'say'], slips: ['The curve is a picture of the hill that somebody walked up.', 'Where it is highest, it rises the fastest.', 'The axis starts at 0, it always does.', 'Where two curves cross, both rise equally fast.'] },
      ],
    },
    {
      id: 'base-area', title: 'Paint for the Wall', isNew: true,
      idea: 'Area is how many squares cover something. Cut a shape apart, or fill it up to a box, and count.',
      skills: [
        { id: 'base.area.shapes', can: 'find the area of a box, a triangle and a slanted box by cutting and moving, and say what happens to it when all sides double', needs: ['base.fraction.of'], shows: ['hand', 'say'], slips: ['Twice as long on every side is twice the area.', 'For a triangle I multiply the two sides I can see.', 'The way round it and the area grow together.', 'The height of a slanted box is its slanted side.'] },
      ],
    },
    {
      id: 'base-circle', title: 'Once Round the Pond', isNew: true,
      idea: 'Every circle, big or small, is a bit more than three times as far round as it is across.',
      skills: [
        { id: 'base.circle.around', can: 'work out how far it is round a circle from how wide it is, and say what pi is', needs: ['base.fraction.decimal'], shows: ['hand', 'say'], slips: ['Pi is exactly 3.14.', 'Big circles have a bigger pi.', 'From the middle to the edge, times pi, is once round.'] },
        { id: 'base.circle.area', can: 'work out the area of a circle, and see from the square around it that the answer can be true', needs: ['base.circle.around', 'base.area.shapes', 'base.power.what'], mixes: ['base.circle.around'], shows: ['hand', 'say'], slips: ['I multiply by pi first and then square it all.', 'Twice as wide is twice the area.', 'I put in the whole width, not the half of it.'] },
      ],
    },
    {
      id: 'base-turn', title: 'The Turntable', isNew: true,
      idea: 'An angle is a turn, and once all the way round is 360. Walk round any shape, and you have turned once.',
      skills: [
        { id: 'base.angle.turn', can: 'say a turn in degrees, add turns up, and work out how far to turn at each corner of a shape', needs: ['base.arith.four'], shows: ['hand', 'say'], slips: ['Longer arms make a bigger angle.', 'At the corner of a triangle with equal sides I turn 60.', 'After 370 degrees I look somewhere I cannot get to with less.', 'A turn to the left and one to the right are the same.'] },
      ],
    },
    {
      id: 'base-corner', title: 'The Short Way Over the Roofs', isNew: true,
      idea: 'With a square corner, the squares on the two short sides together cover exactly the square on the long one.',
      skills: [
        { id: 'base.triangle.side', can: 'find the long side of a triangle with a square corner from the two others, use it for how far two places are apart, and show why it is true by moving pieces', needs: ['base.root.square', 'base.area.shapes', 'base.angle.turn'], shows: ['hand', 'say'], slips: ['3 across and 4 up is 7 away.', 'I add the squares and forget the root.', 'It works in every triangle.', 'The long side is the one at the bottom.'] },
      ],
    },
  ],
  build: {
    id: 'build-base-5', title: 'The Roof Garden', lines: 18,
    job: 'By hand on squared paper, one square a metre, the chimney at (0, 0). The roof has its corners at (-6, -4), (6, -4), (6, 4) and (-6, 4). A flower bed is a triangle with corners at (-6, -4), (0, -4) and (-6, 4). A round pond with its middle at (3, 0) reaches 2 metres out. Draw it. Then work out, with every line written down: the area of the roof, the bed and the pond, how much is left to walk on, how long a plank along the slanted side of the bed must be, how far a string goes round the pond, and how far it is from the chimney to the corner of the bed that is furthest away. On another roof there is a bed with three equal sides of 3 metres. Write orders for somebody blindfolded who walks once round it and ends up looking the way they started. Last comes the water: make a table of how deep the pond was on eight evenings, with a rainy one and a broken plug in it, draw the curve, and write one sentence each about the steepest place, a flat one and the lowest.',
    toy: 'Your drawing becomes the roof. The bed grows, the pond fills and empties along your curve, and the plank lies where you put it: too short and it drops in the flowers. Your sister gets only your walking orders, closes her eyes and presses the keys.',
    uses: ['base.table.read', 'base.coord.grid', 'base.graph.read', 'base.area.shapes', 'base.circle.area', 'base.angle.turn', 'base.triangle.side', 'base.number.absolute'],
  },
}

const mindReader: Street = {
  name: 'The Mind Reader',
  about: 'A letter for a number nobody knows yet, and what you may do to both sides.',
  lessons: [
    {
      id: 'base-letter', title: 'The Closed Box', isNew: true,
      idea: 'A letter is a closed box with one number in it. You can work with the box before anybody opens it.',
      skills: [
        { id: 'base.letter.unknown', can: 'use a letter for a number I do not know or that may be any number, and put a number in for it', needs: ['base.arith.order'], shows: ['hand', 'say'], slips: ['The letter b stands for bananas, not for how many.', '3n with n = 4 is 34.', 'A different letter must be a different number.', 'n is worth 1, because nothing is in front of it.'] },
        { id: 'base.letter.tidy', can: 'put together what belongs together: 3x + 2 + 2x is 5x + 2', needs: ['base.letter.unknown', 'base.number.negative'], shows: ['hand', 'say'], slips: ['5x + 2 is 7x.', 'x + x is x².', '5x - x is 5.', '3x and 3x² can be added.'] },
      ],
    },
    {
      id: 'base-scales', title: 'The Honest Scales', isNew: true,
      idea: 'The equals sign says that both sides weigh the same. Do the same to both, and it stays true.',
      skills: [
        { id: 'base.equation.balance', can: 'say what an equation claims, and check whether it holds for a number', needs: ['base.letter.unknown'], shows: ['hand', 'say'], slips: ['The equals sign means: now comes the answer.', '8 = 3 + 5 is the wrong way round.', 'In 8 + 4 = ? + 5 the missing number is 12.'] },
        { id: 'base.equation.solve', can: 'find the number behind the letter by doing the same to both sides, also when the letter is on both, and put it in to check', needs: ['base.equation.balance', 'base.letter.tidy', 'base.fraction.same'], shows: ['hand'], slips: ['I bring it to the other side, the sign can stay.', 'I divide only the part with the x in it.', 'From 3x = 2 follows x = 1.5, the bigger one goes on top.', 'x = x means I did something wrong, and 0 = 5 means x is 0.'] },
      ],
    },
    {
      id: 'base-brackets', title: 'The Parcel With Two Things in It', isNew: true,
      idea: 'Three parcels, each with an x and a 2 in it, are three x and three 2. Everything in the bracket gets its share.',
      skills: [
        { id: 'base.brackets.open', can: 'open brackets, also two of them multiplied and with a minus in front, and pull out what all the parts share', needs: ['base.letter.tidy', 'base.power.what'], shows: ['hand', 'say'], slips: ['3(x + 2) is 3x + 2.', '(x + 3)² is x² + 9.', '-(x - 4) is -x - 4.', '(x + 2)(x + 5) is x² + 10.'] },
      ],
    },
    {
      id: 'base-swap', title: 'The Same Coat Inside Out', isNew: true,
      idea: 'A formula can be turned round to say something else about the same thing. Nothing about it gets more or less true.',
      skills: [
        { id: 'base.equation.rearrange', can: 'turn a formula with only letters round so that the one I want stands alone, or write it in another shape that is worth the same', needs: ['base.equation.solve', 'base.brackets.open'], mixes: ['base.equation.solve'], shows: ['hand', 'say'], slips: ['Without numbers I cannot work anything out.', 'q + a(t - q) and (1 - a)q + at look different, so they are different.', 'From s = v times t follows t = v over s.'] },
      ],
    },
    {
      id: 'base-rule', title: 'The Machine With One Slot', isNew: true,
      idea: 'Something goes in, something comes out, and the same thing in always gives the same thing out.',
      skills: [
        { id: 'base.function.rule', can: 'read f(x) = 2x + 1 as a rule, work out f(3), and find the same rule in a table, a curve and a sentence', needs: ['base.letter.unknown', 'base.graph.read'], shows: ['read', 'hand', 'say'], slips: ['f(3) is f times 3.', 'f(a + b) is always f(a) + f(b).', 'The same thing in can sometimes give something else.', 'Two things in cannot give the same thing out.'] },
      ],
    },
    {
      id: 'base-line', title: 'The Straight Ferry', isNew: true,
      idea: 'A line has a start and a steepness: how far up for each one across. Two numbers, and you can draw it.',
      skills: [
        { id: 'base.line.draw', can: 'draw a line like y = 2x + 1, find how steep it is from any two of its places, and write down the rule of a line I see', needs: ['base.function.rule', 'base.number.negative', 'base.fraction.same'], shows: ['hand', 'read'], slips: ['Steep is how far across for each one up.', 'In y = 2x + 1 the line goes through (2, 1).', 'A line that goes down starts at a number below zero.', 'Further up on the sheet means steeper.'] },
      ],
    },
    {
      id: 'base-ifthen', title: 'If the Lamp Is On', isNew: true,
      idea: 'If it rains, the street is wet. A wet street does not prove rain. "If" only points one way.',
      skills: [
        { id: 'base.logic.ifthen', can: 'say what "if this, then that" promises and what it does not, and name the one case that breaks it', needs: [], shows: ['say', 'read'], slips: ['If A then B, so if B then A.', 'If it does not rain, the street is dry.', 'When it does not rain, the promise was broken.', 'Many cases that fit prove it.'] },
      ],
    },
  ],
  build: {
    id: 'build-base-6', title: 'The Mind Reader', lines: 22,
    job: 'By hand on the slate, no code. Somebody thinks of a number, doubles it, adds 10, halves that and takes away the number they started with. You say what they have without having heard a thing. Write every step with one letter and show why it always comes out the same. Then make two tricks of your own with at least five steps each. One always ends in a number somebody else picked beforehand. The other ends in a number from which you can work back to theirs, so write its rule as f(n), draw it as a line and turn it round. Both need a bracket that has to be opened. After that two boats: one costs 2 coins and 3 for each kilometre, the other 10 coins and 1 for each kilometre. Find by letters where they cost the same, draw both lines and see it there too. Write a sentence that starts with "If the way is longer than". Turn it round. Then find one that is true and becomes false when you turn it round, and give the case that breaks it.',
    toy: 'A tent on the quay in which you read minds. Your sister thinks of a number on her laptop, follows your steps and gets it told to her face. When there is a slip in your letters, the number in the smoke is the wrong one, and she laughs.',
    uses: ['base.letter.tidy', 'base.equation.solve', 'base.brackets.open', 'base.equation.rearrange', 'base.function.rule', 'base.line.draw', 'base.logic.ifthen'],
  },
}

const bigWheel: Street = {
  name: 'The Big Wheel',
  about: 'Rules that bend: arches, rules inside rules, circles and waves.',
  lessons: [
    {
      id: 'base-curve', title: 'The Thrown Lantern', isNew: true,
      idea: 'x, x squared, x cubed, each some amount of it, all added up. Such a sum bends as often as you need.',
      skills: [
        { id: 'base.polynomial.read', can: 'read a sum like 3x² - 5x + 2, say how much of each power is in it, work it out for a number, and add or multiply two of them', needs: ['base.brackets.open', 'base.function.rule'], shows: ['read', 'hand'], slips: ['3x² with x = 2 is 36.', 'In x² - 5 no x stands alone, so I can write x² - 5x.', 'x² + x³ is x to the power of 5.', 'The number in front of x² is 0 when I see none.'] },
      ],
    },
    {
      id: 'base-zeros', title: 'Where It Lands', isNew: true,
      idea: 'When two things multiplied give nothing, one of them is nothing. That finds the spots where a curve touches the ground.',
      skills: [
        { id: 'base.quadratic.solve', can: 'find both places where something like x² - 5x + 6 is 0, by taking it apart into brackets or with the formula, and say when there are two, one or none', needs: ['base.polynomial.read', 'base.root.square', 'base.equation.solve'], shows: ['hand', 'say'], slips: ['(x - 3)(x + 2) = 0 gives minus 3 and 2.', 'x² = 9 gives only 3.', 'I can divide both sides by x, then one x is gone.', 'From (x - 1)(x - 2) = 6 follows x - 1 = 6 or x - 2 = 6.'] },
      ],
    },
    {
      id: 'base-inside', title: 'The Machine in the Machine', isNew: true,
      idea: 'What comes out of one rule goes straight into the next. The inner one always works first.',
      skills: [
        { id: 'base.function.inside', can: 'put one rule into another, work it out from the inside, and see which is inner and which outer in something like (3x + 1)²', needs: ['base.function.rule', 'base.power.what'], shows: ['hand', 'say'], slips: ['f(g(x)) is f(x) times g(x).', 'It does not matter which of the two is inside.', 'I read from the left, so the outer one works first.'] },
      ],
    },
    {
      id: 'base-rim', title: 'Along the Rim', isNew: true,
      idea: 'You can say a turn in degrees, or by how far you walk along the rim of a wheel that reaches 1 out.',
      skills: [
        { id: 'base.angle.radian', can: 'say a turn as the way walked along a wheel that reaches 1 out, so that once round is 2 times pi, and change it to degrees and back', needs: ['base.angle.turn', 'base.circle.around', 'base.ratio.scale'], mixes: ['base.angle.turn'], shows: ['hand', 'say'], slips: ['Radians always have a pi in them.', 'Pi is 180, so I can put 180 for pi in every sum.', 'On a bigger wheel the same turn has more radians.'] },
      ],
    },
    {
      id: 'base-wheel', title: 'The Big Wheel', isNew: true,
      idea: 'Walk along a wheel and watch two things: how far across you are and how high. They are called cosine and sine.',
      skills: [
        { id: 'base.trig.circle', can: 'say what sine and cosine are as height and place across on a wheel, for any turn, also below zero and more than once round, and for a wheel of any size', needs: ['base.angle.radian', 'base.coord.grid', 'base.triangle.side', 'base.function.rule'], shows: ['hand', 'read', 'say'], slips: ['Twice the turn is twice the height.', 'Sine and cosine only exist in triangles.', 'They can become bigger than 1 if I turn far enough.', 'Cosine is the height.', 'After a full turn come new values.'] },
      ],
    },
    {
      id: 'base-waves', title: 'Two Wheels at Once', isNew: true,
      idea: 'Height squared and across squared always make 1. From the rule for two turns added you get what two waves multiplied become.',
      skills: [
        { id: 'base.trig.rules', can: 'use that the two squares make 1, use the rules for the sine and cosine of two turns added, and turn two waves multiplied into two waves added', needs: ['base.trig.circle', 'base.brackets.open'], shows: ['hand', 'say'], slips: ['The sine of two turns added is the two sines added.', 'sin² x means the sine of x².', 'Two waves multiplied make one wave that is twice as high.'] },
      ],
    },
  ],
  build: {
    id: 'build-base-7', title: 'The Big Wheel', lines: 32,
    job: 'A wheel turns on the quay. Its middle is 10 metres up, it reaches 8 metres out, and once round takes 60 seconds. At second 0 the cabin is level with the middle, on the right, going up. angle(second) gives the turn, height(second) and across(second) say where the cabin is. Show for a few seconds that the cabin always stays 8 metres from the middle. first_at(goal) says when the cabin is as high as goal for the first time, for goals between 10 and 18. Then somebody throws a lantern from the cabin: after t seconds it is at start + up times t - 5 times t squared. lands(a, b, c) gives back every place where a times x squared + b times x + c is 0, smallest first, only one when the curve just touches, or an empty list, and the program puts each one back in to check. It says when the lantern lands and why the other answer does not count. Last, two lamps swing at 3 and at 2 turns: show at four moments that the two sines multiplied are half the difference of two cosines, and write that rule down by hand before you test it. Do second 5 by hand too.',
    toy: 'The wheel stands at the end of the quay and turns by your rule. You drop a lantern, and your sister has to be on the right roof in time to catch it. She only knows what your program says.',
    uses: ['base.polynomial.read', 'base.quadratic.solve', 'base.function.inside', 'base.trig.circle', 'base.trig.rules', '65.func.nest', '65.func.return', '65.lib.import', '65.lib.docs', '65.num.power', '65.if.two', '65.list.build', '65.list.sort', '65.fmt.round'],
  },
}

/** Read off the school standards as New Jersey (2023) and Washington print them, and off what the islands ask for. */
const topics: Topic[] = [
  { topic: 'Keys, files, folders, installing, web addresses, accounts', from: 'top', lessons: ['base-keys', 'base-folder', 'base-install', 'base-address', 'base-account'] },
  { topic: 'Whole numbers: remainders, primes, places, rounding (grade 4)', from: 'top', lessons: ['base-sums', 'base-left', 'base-digits', 'base-primes'] },
  { topic: 'Numbers below zero and distance from zero (grades 6 and 7)', from: 'top', lessons: ['base-below', 'base-apart'] },
  { topic: 'Fractions and numbers with a point', from: 'top', lessons: ['base-parts', 'base-point', 'base-cut', 'base-join'] },
  { topic: 'Ratios, rates and percent (grades 6 and 7)', from: 'top', lessons: ['base-ratio', 'base-percent'] },
  { topic: 'Average (grade 6) and chance (grade 7)', from: 'top', lessons: ['base-average', 'base-chance', 'base-choices'] },
  { topic: 'Letters, like terms, brackets, equations with one unknown (grades 6 to 8)', from: 'top', lessons: ['base-letter', 'base-brackets', 'base-scales'] },
  { topic: 'Two equations with two unknowns (grade 8)', from: 'top', lessons: ['math-systems'] },
  { topic: 'Places on a grid (grade 6), areas (grade 6), circles (grade 7), degrees (grade 4)', from: 'top', lessons: ['base-grid', 'base-area', 'base-circle', 'base-turn'] },
  { topic: 'Pythagoras (grade 8)', from: 'top', lessons: ['base-corner'] },
  { topic: 'Powers with whole numbers and below zero, square roots, powers of ten (grade 8)', from: 'top', lessons: ['base-squares', 'base-tiny', 'base-tens'] },
  { topic: 'Rules, curves, y = mx + b (grade 8)', from: 'top', lessons: ['base-graph', 'base-rule', 'base-line'] },
  { topic: 'f(x), a rule in a rule, powers with fractions, e, logs (high school)', from: 'top', lessons: ['base-rule', 'base-inside', 'base-between', 'base-grow', 'base-log', 'base-logsum'] },
  { topic: 'Polynomials, quadratic equations, turning formulas round (high school)', from: 'top', lessons: ['base-curve', 'base-zeros', 'base-swap'] },
  { topic: 'Radians, sine and cosine on a circle, the rules for two angles (high school)', from: 'top', lessons: ['base-rim', 'base-wheel', 'base-waves'] },
  { topic: 'Sums that double or halve', from: 'top', lessons: ['base-halves', 'math-diagonal'] },
  { topic: 'If and then', from: 'top', lessons: ['base-ifthen', 'math-argue'] },
  { topic: 'How two things go together in a cloud of dots (grade 8)', from: 'top', lessons: ['math-fit'] },
  { topic: 'Tangent, and sine and cosine as sides of a triangle', from: 'top', lessons: [], why: 'No house asks for it. The wheel gives the same numbers, works for every turn and leads straight to waves.' },
  { topic: 'Volume of cones, cylinders and balls, shapes that match (grade 8)', from: 'top', lessons: [], why: 'No house on any island needs it.' },
  { topic: 'Where the formula for quadratic equations comes from (completing the square)', from: 'top', lessons: [], why: 'Starwick only needs the two numbers, and putting them back in shows that they fit. It would take a second evening.' },
  { topic: 'Long multiplication and long division on paper', from: 'top', lessons: [], why: 'The slate keeps its numbers small on purpose, and a ninth grader has done it for years.' },
]

export const course: Course = { id: 'base', name: 'The Night Cart', streets: [suitcase, cellar, parts, folds, roofGarden, mindReader, bigWheel], finals: [], topics }
