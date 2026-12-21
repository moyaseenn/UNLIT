# How beginners really learn to program, and how they get from ten lines to three hundred

Written December 21, 2026. Numbers in square brackets are sources at the bottom. "d" and "g" are effect sizes: 0.2 is small, 0.5 medium, 0.8 large. **Strong** means several studies or a large one agree. **Medium** means one good study, or several with a real limit. **Weak** means tiny samples, course practice or opinion. "Mine" marks a design conclusion that no study tested. The shared web search allowance ran out partway, and the gaps are named at the end of Findings.

## What UNLIT should do

- **N1 · Every district ends in a build, each bigger than the last.** For CS 65: about 20, 40, 80, 130, then 200 to 300 lines, table in Findings. A build is its own place with its own evening or evenings, not a fourth floor. · No answer in the deck today is longer than 35 lines (CS 65: median 5, longest 24), and real first courses set several staged projects, four in one course [47]. · **strong** that the gap is there, **weak** for the exact sizes (mine).
- **N2 · Two kinds of build take turns: grow one you own, then start one cold.** Grown: the same program gets a new power each district. Cold: an empty file and a job from another part of town. · A debugging course [26], a textbook [44] and a full Python course [45] all grow one program. Starting from nothing is the bar itself, so it has to be practised. · **weak** (course practice, plus mine).
- **N3 · A build is made in slices, and it runs after every slice.** The smallest thing that works comes first, one new power at a time, and the town shows each slice alive at once. Hand over the slices in build 1, half in builds 2 and 3, none after. · Used by [44][45][46]. No trial of the order itself was found. · **weak to medium**.
- **N4 · From build 2 on, plan before wire: the player names the rooms.** For each function they write its name, what goes in and what comes out, then walk one night through the plan by hand. The game then says which thing the owner asked for has no room. · 51 of 55 students left needed parts out of their plan, and 39 forgot the step that updates the state [37]. · **medium** for the gap, **weak** for the cure.
- **N5 · One room, one job, about 12 to 20 lines, and every room can be lit alone.** In a build each function gets its own small night board before the whole thing runs. · 17 of 55 plans had one function doing far too much and 32 of 55 drew the order things happen in, not who calls whom [37]. · **medium**.
- **N6 · The first time a new pattern is written, the wire comes in pieces with about a third of it blank, whatever the opener showed.** Then bare wire on the second floor. · The pattern was used later by 55% after blanked pieces, 44% after tracing, 21% after plain writing. A second run gave 43% against 34% [18]. · **medium**.
- **N7 · Never treat reading something right as proof they can write it.** A good guess may shorten the opener. It never skips the pieces. · Tracing loops goes with writing (r = .63) [10], but a 600-student repeat says this can't tell you the teaching order [11]. · **strong** that the skills are linked, **medium** that reading alone isn't enough.
- **N8 · The player fills in the lantern table by typing.** Line by line, what every lantern holds now, for the first two meetings with loops, functions and shared lists. Three planks to choose from is not tracing. · A few minutes of teaching line by line with a written table: 30.0 against 24.6 out of 36 (d = 0.72, 24 students) [8]. · **medium**.
- **N9 · Give each pattern a plain name and label its steps.** For a running total: "start empty, visit each, add, hand back." Labels sit beside the code at first and are gone by the third use. The player says which pattern a new job needs. · With labelled steps, quizzes 48% against 41% (d = 0.44) and 25% against 44% of students at risk [21]. · **medium** (265 students, not randomised).
- **N10 · Beacons hide the tool.** The beacon job needs this building's idea plus at least one older one, never says which, and has another story and another answer shape. · Knowing the parts and putting plans together are separate skills [40][41]. · **medium**.
- **N11 · Say what the program should give before writing it, on every beacon and every slice.** Keep "set night 3" and make the player invent one edge night of their own from the second district on. · Working out one expected answer first: 76% finished against 53%, in 4.5 tries instead of 7.6 (38 students, no significance claimed) [29]. · **medium**.
- **N12 · Chase named wrong beliefs, not only wrong output.** Add moths for: a lantern that updates itself, two names on one list, a loop that stops mid-body the moment its test turns false, each body line repeated by itself, "return" seen as "print", a changed parameter that changes the caller's name. Table in Findings. · 9 of 16 high-school students thought `b = 3*a` follows `a`, down to 2 of 16 after about an hour of guess, see, draw, retry a day later [1]. · **medium**.
- **N13 · Teach finding a fault as its own craft, in the first district, in under ten minutes.** What should happen, what did happen, which line, one guess, one test of the guess, put it back if it didn't help. Then use it for the rest of the game. · 10 minutes of teaching: median 4 bugs fixed against 2 out of 9 (d = 0.69, 28 pupils aged 15 and 16) [26]. · **medium**.
- **N14 · Make them point at the line, never make them write an essay.** Pointing is required, all other notes are optional, and running is never blocked. · 73% liked having to name the line, 69% found writing at every stage no help, and 73 to 78% disliked being stopped from running or editing [16]. · **medium**.
- **N15 · Every error says where, why, and what kind of fix, in words a person wrote.** Write the 15 commonest by hand first and point at the player's own names. The fix itself stays theirs. · 15 errors made up 92% of all compile errors in one Java study [6]. Hand-written messages saved 44 to 122 seconds at the median in 4 of 5 tasks and beat GPT-4's in 4 of 5 [25]. · **strong** for messages, **medium** for the list.
- **N16 · Bugs live in the player's own growing program.** One slice of each build breaks something that worked before. Planted moths come after that, not instead. · 77% of looks at strange code were made without running it, 19 seconds at the median [16]. Taught students still guess and edit first [27]. · **medium**, the slice idea is mine.
- **N17 · Two minutes of typing syntax, most evenings, for as long as the island lasts.** Doors, ropes and signs open to one short exact line (`for shirt in line:`), three to six at a time. · 20 to 60 tiny exercises a lecture lifted exam 1 to 79 against 72 (d = 0.51). Two weeks after they stopped the lead was gone, 63 against 62, and projects were never better [31]. · **medium**.
- **N18 · Offer two or three jobs at once and let people leave one when stuck.** Nothing is lost and the wire stays as it was. · Seven small programs a week instead of one big one: final coding 76 against 67 [34]. Half of the students used the freedom to switch [35]. · **medium** (other things changed too).
- **N19 · Fade help by what the last tries showed, not by district.** New idea or two misses: more help. Two clean ones: take it away, because extra help then does harm. · 60 studies, 5,924 people: beginners do better with much help (d = 0.51), those who know it do worse with it (d = −0.43) [22]. · **strong**, less clear for younger students.
- **N20 · For the ninth grader: more pieces, fewer symbols at once, somebody to talk to, and one free wish in every build.** Predict, run, look inside, change, then make. The sibling can sit in the pair seat. · PRIMM beat normal lessons with 493 pupils aged 11 to 14 [13]. Teaching the stages of solving to 48 high-schoolers gave 44% against 17% building extras of their own [30]. · **medium**.
- **N21 · Before a weeks-later build, one short warm evening with their own old program, then the empty file.** The old program is shut during the build. Typing slips don't count, wrong structure does. · 3 to 27 months on, 1 of 10 would have passed. After about an hour of refresher and notes, 7 of 10 would have [49]. · **weak** (10 people).
- **N22 · "Built alone" is a separate light from "house lit".** It needs an unseen job, an empty file, no scrap, a fault found by the player, and one change asked for afterwards. The change request is how you know they understand it. · This is the client's own bar. Projects were pasted in part by 11 to 24% of students in one course [31], so finished code alone proves little. · **medium** (mine).

## Where the evidence argues against the current design

Section names are from docs/DESIGN.md.

1. **"A building": three floors and a beacon, all tiny.** This is the biggest hole. The shape is good for one idea and can't reach the bar however many buildings there are. Nothing asks the player to choose functions, keep state across them, or live with their own early mistakes. *Instead:* keep the shape for ideas and add the five builds per island (N1 to N5). To pay for them, cut buildings whose idea is only a detail and let builds count as those buildings' returns.
2. **"The answer's shape": nine lines, short lines.** Good weaving for small jobs, a hard ceiling for big ones. *Instead:* in a build each function lights its own part of a bigger place, and the whole program running is the place working (a ferry timetable, a hotel desk), not one staircase.
3. **"The opener decides the help": guessed right means bare wire at once.** Reading and writing are linked but not the same. Blanked pieces carried a pattern into later writing better than tracing or plain writing did [18]. *Instead:* pieces with blanks on the first floor of every new pattern, for everyone who hasn't already written it alone (N6). The other half of the rule is right: a miss brings more help, and then the same job on bare wire.
4. **"The opener decides the help": shuffled lines come mostly as a rescue.** As a rescue they lift the work in hand and not the later test (20.98 against 10.83 on practice, no reliable difference after) [19]. *Instead:* use them as the first way to write something, and follow each with an unaided job.
5. **"A floor is an opener you play": Leap offers three planks and Carry's stops offer choices.** The client said never by picking from a list, and the evidence for tracing is about writing values down [8]. *Instead:* the player types the value, or sets the number of a ledge. Keep Leap for speed and fun, count it for nothing.
6. **"When it goes wrong": the moth "says only what it could not do".** Right not to give the fix, wrong to leave out why. *Instead:* where, why, what kind of fix (N15), and the taught steps for finding a fault (N13). "Pull the thread" is already the best part of this, so teach it by name.
7. **"Help is a ladder": every rung is about one small program.** Nothing helps somebody who has an empty file and doesn't know what the parts are, which is the common way to fail at a build. *Instead:* builds get their own ladder: walk one night by hand, name the rooms, see which wish has no room, get the smallest first slice, and only then a sister build to read.
8. **"I know this one" and beating a Great Moth light a whole district.** Finding a fault is a different skill from writing, and one beacon of under 35 lines can't stand for a course. *Instead:* skipping opens the road but the houses stay dim, and only the district's build lights them (N22).
9. **"Moths": the six kinds are mostly about edges and order.** Missing are the beliefs that are actually common and last longest: the self-updating lantern, two names on one list, the changed parameter, print and return, the loop watched all the time (N12). The Twin covers part of one of them.
10. **"Coming back": three returns, each a small job.** Small returns keep syntax warm. They don't practise planning. *Instead:* let one return in three be a change to an old build: "Now the hotel has two floors."
11. **"The road": functions come eighth and rooms made of several functions hardly come at all.** Early functions are right. What is missing is a building about splitting a job, straight after `65-functions`, and again before each build. Decomposition is worth teaching and checking on its own [37][38].

**What the design already gets right.** Tags on lanterns, not boxes, which is how Python works and avoids trouble with shared lists later (N12, [7]). "Set night 3" before writing [29]. Two nights as examples. The replayed run and "pull the thread". Print against the hatch, from the start. Moths beaten by a value that shows the lie, which is a known kind of exercise with real difficulty in it [50]. The same job again on bare wire after help. Owners' jobs that never name the idea on returns. Three floors that get less help each time are close to a proper fade, once the first floor is fixed.

## Findings

### Why beginners fail

It isn't mainly syntax. Four gaps show up again and again.

**They don't have the machine in their head.** In a class of about 38, average marks were 85% on putting simple lines in order, 48% on tracing loops, 40% on saying what code is for and 37% on writing [10]. Two large multinational studies, as reported in [9], found most students wrong on plain questions about what code does.

**They know the pieces but not how to put them together.** 186 of 218 students who had been taught to plan from the shape of the data got a well known hard problem mostly right, as reported in [41] from [52], a problem other courses' students had long done badly on. Teaching how to plan can change that number. But students who know several patterns also grab the wrong one and get stuck on it [41].

**They misread the job.** Asking for one worked expected answer before coding cost less than a minute each and went with more finished programs [29].

**They have no method when it breaks.** After five weeks of being taught strategies, 17 teenagers knew them and still tended to guess and edit [27]. Knowing the method is not using it, so the game has to make using it the easy road.

### Wrong beliefs, how common, and what to do in the town

| Belief | How common | In the town |
|---|---|---|
| `b = 3*a` keeps `b` in step with `a` | 9 of 16 high-school students [1]. In an older BASIC study told there, 43% of 30 thought the equation is stored | A wall clock copied from another. Turn the first, guess the second, watch it stay |
| Changing a parameter changes the caller's name | The commonest wrong idea in a group of 32, where about 30% missed each shared-object question and half missed at least one [5] | A visitor swaps the tag on their own lantern and the owner's stays lit |
| `b = a` copies the list | Same study, still wrong for some after the course [5] | Two tags on one string of beads. Add a bead, both see it |
| Lines run in order, one value at a time, and the program waits at `input` | The three commonest misunderstandings of 11 tested with 145 children aged 7 to 17 [2] | Quay and Telephone Exchange. Don't assume these are obvious |
| `while` stops the moment its test turns false | Listed in a 2026 catalogue, no count given [4] | The pump passes the mark halfway through its body and still finishes the round |
| Each body line repeats by itself, or the loop is just an `if` | Listed, no count [4] | Bells ring in the order the player expects, then in the true order |
| `else` always runs, or a false `if` ends the program | Listed, no count [3][4] | A door with two signs |
| `return` waits until the end, gives many values one by one, or prints | Listed, no count [3] | The fare machine's hatch closes after the first thing out |
| `__init__` makes and returns the object, `self` is special text | Listed, no count [3] | Deepwick and Cogwick |
| Recursion is a loop going round | Well known, but I couldn't open a count, so no number here | One room inside another, each with its own lanterns |

One hour isn't one minute. The self-updating belief fell from 56% to 12.5% per problem after about 15 minutes of guessing on paper, 30 minutes of facing it with a drawn table, and 15 more a day later [1]. Older pupils who had learned Python a year before had all slipped back on the harder version. So each belief needs three meetings: first guess, a return within days, and a hidden place in a build. In the youngest group studied, wrong-belief answers stayed at 36% across a week of lessons [51].

### Reading, blanked pieces, writing

The safest reading of a mixed literature: do all of them, close together, and end in writing.

- Tracing with a written table helps quickly [8]. A tutor that taught reading fully before any writing beat a popular site by 3.9 against 2.4 points out of 27 with 37 people, which was not statistically reliable, and some were bored [9]. So don't put a long reading course in front of writing.
- Trace, then write its syntax, then read the pattern, then write with the pattern did well in one study of nine people [12].
- Reordering lines teaches about as much as writing in less time in the studies reviewed, unless the right order isn't the way the learner would have done it [17]. So the pieces must allow every sensible order.
- Asked freely, 78% preferred the pieces to writing from scratch [18]. That's a fun argument too.
- Trying first and being taught after: d = 0.36 for understanding and transfer, no gain on plain procedure, better from secondary school up [23]. In a small Python study first tries failed 5 of 7 times and later held up as well or better, 7 of 7 against 6 of 9 [24]. Use it for ideas ("why do two tags matter?"), not for "how do I write a loop", and only when the parts are already known.

### From ten lines to three hundred

**I found no study that compares sequences of growing builds and measures who can then write 100 to 300 lines from an empty file.** What follows is put together from what strong courses do and from studies of the parts.

What strong courses share: small work every week and a big staged project every few weeks. Berkeley's first course spreads four projects over the term with checkpoints on the way [47]. Helsinki's Python course grows a phone book: the logic alone, then one command at a time, then saving to a file, testing after every step [45]. Later it builds a whole box-pushing game in stages and only then says "now make your own, about this big" [46]. Harvard's asks for a main function, at least three more, and tests for three of them, on the student's own idea [48]. The textbook behind that course solves the core first and adds one left-out detail at a time, and comes back to the same program with better tools [44].

What the evidence warns about: many small programs beat one big one a week for exams [34], so builds are added to small work, not swapped for it. Syntax drills don't make projects better by themselves [31]. A course that circled back over everything ended 9 points higher, 65.5 against 56.4 [36].

**The CS 65 ladder (mine).** Sizes are lines the player types.

| Build | Lines | What is new about the size | What is given | Example |
|---|---|---|---|---|
| End of Lamp Street | 15 to 25 | Two functions and a loop | All slices, both rooms named | A laundry ticket: count, price, print |
| End of The Market | 35 to 45 | Input, a loop that runs until done, 3 rooms | Slices named, one room missing | The fish auction's evening |
| End of Ribbon Row | 70 to 90 | State in lists and dictionaries shared by 4 to 6 rooms | First slice only | The hotel desk: check in, move, check out |
| End of Tile Steps | 110 to 150 | Grid or file, saving and loading | A wish list in the owner's words | A small box-pushing game, or the bath house plan |
| The Lighthouse | 180 to 300 | Player chooses the design, handles bad input, tests own rooms | Wish list with one wish left vague | The harbour's whole night |
| Weeks later | 150 to 300 | A stranger's job, never seen | Empty file | One of several, none like the above |

Each build ends the same way: run it for the owner, fix the fault the owner finds, make one change the owner asks for, then explain one room to somebody. Later islands start higher, since the player already has the craft: about 80 lines for CS 66's first build, and several classes in one program for CS 67.

**What a build evening feels like (mine).** Ten minutes: hear the wish, act out one night by hand, name the rooms. Forty minutes: slices, each lighting something. Something old breaks around slice three. Stop at a slice that works. Come back tomorrow to a place that's already half alive.

### Finding faults

Teach it with a growing program that belongs to the player, since looking for a fault in strange code mixes two hard things [26]. Steps tied to the code in front of you did better than general advice in one small study, 80% right against 20 to 44%, and still about 80% three weeks later against 38 to 44% [28]. So the thread should say "the lantern `total` was 0 here, what did you expect?", not "check your variables". Error messages help only when read, so keep them to two short sentences beside the line.

### Syntax

Words matter more than people who can program think. In four small groups using different languages, only 1 beginner in 48 used the equality test correctly, and languages with Java-like symbols did no better than one with random keywords [32]. So `=` against `==` needs its own moment, Java should come after Python, and `for` needs saying in a sentence: "for each shirt on the line". In a six-week study with 39 children aged 11 to 14, adding symbols gradually was liked, and remembering the commands was still the trouble [33]. That argues for N17 and for a scrap that shows shapes.

### The ninth grader and the college student

- More help early, taken away on evidence (N19). The meta-analysis is less sure about younger students, so when in doubt leave help in reach a little longer.
- Talk is part of what teachers credit in PRIMM [14][15]. In two-player nights, one reads and predicts aloud while the other holds the keyboard, then swap.
- Teenagers finished real games of 7 to 12 features in five weeks of teaching [27]. A ninth grader can reach builds of real size.
- The college student will find pieces slow. Two clean writes on a skill should remove them for good on that skill.

### What I couldn't settle

- The best order of growing builds, as said above.
- PRIMM's size of effect. I read the abstract and the authors' own later paper, not the full study.
- How common wrong beliefs about recursion and objects are. The sources I could open list them without counts.
- Most trials are small, in one school or one college course, and last weeks. Few check what is left a month later.
- Whether any of this holds inside a game. Playtests with the two of them should overrule it.

## Sources

"Opened" means I read the full text or the page itself unless it says otherwise. "Saved copy" means I read a PDF fetched this session and give the DOI or title because the address wasn't kept.

1. Kohn, Teaching Python Programming to Novices (PhD, ETH Zurich), https://www.research-collection.ethz.ch/server/api/core/bitstreams/ee1b9a6e-65ed-4f29-8278-0cad627377b8/content, 2017, T2, opened
2. Swidan, Hermans, Smit, Programming Misconceptions for School Students, https://repository.tudelft.nl/record/uuid:e94d570b-6217-49cb-96f4-1c81e9a50588, 2018, T2, opened (abstract only)
3. Progmiscon, Python misconception inventory, https://progmiscon.org/misconceptions/Python/, undated, T2, opened
4. Eckert, Kautz, misconceptions about conditionals and loops, https://arxiv.org/pdf/2605.26966, 2026, T2, opened
5. Tunnell Wilson, Krishnamurthi, Fisler, students' understanding of aliasing, https://par.nsf.gov/servlets/purl/10067510, 2017, T2, opened
6. Qian, dissertation on Java errors and misconceptions (Purdue), https://docs.lib.purdue.edu/dissertations/AAI10791835, 2018, T2, opened (abstract only)
7. Kooij-Evander, thesis on teaching variables, https://theses.liacs.nl/pdf/2021-2022-KooijEvander.pdf, 2022, T5, opened
8. Xie, Nelson, Ko, An Explicit Strategy to Scaffold Novice Program Tracing, https://faculty.washington.edu/ajko/papers/Xie2018TracingStrategies.pdf, 2018, T2, opened
9. Nelson, Xie, Ko, Comprehension First, https://doi.org/10.1145/3105726.3106178, 2017, T2, opened (saved copy)
10. Lopez, Whalley, Robbins, Lister, Relationships between reading, tracing and writing skills, https://opus.lib.uts.edu.au/bitstream/10453/10806/1/2008001530.pdf, 2008, T2, opened
11. Fowler and others, Reevaluating the relationship between explaining, tracing, and writing skills, https://par.nsf.gov/servlets/purl/10340072, 2022, T2, opened
12. Xie and others, A theory of instruction for introductory programming skills, https://faculty.washington.edu/ajko/papers/Xie2019IntroCSTheoryOfInstruction.pdf, 2019, T2, opened
13. Sentance, Waite, Kallia, Teaching computer programming with PRIMM, https://eprints.gla.ac.uk/229013, 2019, T2, opened (abstract only)
14. Raspberry Pi Foundation seminar paper, Teaching Programming with PRIMM, https://www.raspberrypi.org/app/uploads/2022/08/Teaching_Programming_with_PRIMM-1.pdf, 2022, T5, opened
15. Raspberry Pi Foundation, PRIMM and talk in programming lessons, https://www.raspberrypi.org/blog/primm-talk-in-programming-lessons-research-seminar/, undated, T5, opened
16. PRIMMDebug, a debugging tool for school pupils, https://arxiv.org/html/2508.18875v1, 2025, T2, opened
17. Ericson and others, Parsons Problems and Beyond, https://acris.aalto.fi/ws/portalfiles/portal/131069230/Parsons_Problems_and_Beyond_-_Systematic_Literature_Review_and_Empirical_Study_Designs_.pdf, 2022, T2, opened
18. Weinman, dissertation on faded Parsons problems (Berkeley), https://www2.eecs.berkeley.edu/Pubs/TechRpts/2022/EECS-2022-257.pdf, 2022, T2, opened
19. Hou, Ericson, Wang, Parsons problems as help while writing code, https://par.nsf.gov/servlets/purl/10510493, 2023, T2, opened
20. Haynes-Magyar, how learners use kinds of Parsons problems, https://arxiv.org/pdf/2512.22407, 2025, T2, opened (nine learners, supports N6 only loosely)
21. Margulieux, Morrison, Decker, subgoal labelled worked examples in a first course, https://par.nsf.gov/servlets/purl/10171482, 2020, T2, opened
22. Tetzlaff and others, A cornerstone of adaptivity: meta-analysis of the expertise reversal effect, https://doi.org/10.1016/j.learninstruc.2025.102142, 2025, T2, opened (saved copy)
23. Kapur, Roll, Productive Failure (book chapter reporting the authors' 2021 meta-analysis, 166 comparisons), no address kept, after 2021, T2, opened (saved copy)
24. Suriyaarachchi, Denny, Nanayakkara, productive failure with Python lists, https://arxiv.org/html/2411.11227v1, 2024, T2, opened
25. Santos, Becker, Not the Silver Bullet: LLM-enhanced error messages, https://arxiv.org/pdf/2409.18661, 2024, T2, opened
26. Michaeli, Romeike, Improving Debugging Skills in the Classroom, https://computingeducation.de/pub/2019_Michaeli-Romeike_WIPSCE19.pdf, 2019, T2, opened
27. Ko and others, Teaching Explicit Programming Strategies to Adolescents, https://faculty.washington.edu/ajko/papers/Ko2019TeachingExplicitStrategies.pdf, 2019, T2, opened
28. Context-specific debugging instruction, https://arxiv.org/html/2509.22420v1, 2025, T2 (preprint), opened
29. Prather and others, First Things First, https://doi.org/10.1145/3287324.3287374, 2019, T2, opened (saved copy)
30. Loksa and others, Programming, Problem Solving, and Self-Awareness, https://faculty.washington.edu/ajko/papers/Loksa2016ProgrammingProblemSolving.pdf, 2016, T2, opened
31. Edwards and others, syntax exercises in a first course, https://edwardsjohnmartin.github.io/publications/papers/edwards2020syntax.pdf, 2020, T2, opened
32. Stefik, Siebert, An Empirical Investigation into Programming Language Syntax, https://www.vidarholen.net/~vidar/An_Empirical_Investigation_into_Programming_Language_Syntax.pdf, 2013, T2, opened
33. Gilsing, Hermans, Gradual Programming in Hedy: A First User Study, no address kept, about 2021, T2, opened (saved copy)
34. Allen, Vahid and others, Weekly programs as many small programs, https://www.cs.ucr.edu/~vahid/pubs/asee2018_many_small_programs.pdf, 2018, T2, opened
35. Allen, Vahid and others, how students use many small programs, https://www.cs.ucr.edu/~vahid/pubs/sigcse19_msps.pdf, 2019, T2, opened
36. Lionelle and others, a spiral first course, https://doi.org/10.1145/3478431.3499339, 2022, T2, opened (saved copy)
37. Vadaparty and others, how first-course students decompose a program, https://arxiv.org/pdf/2606.12427, 2026, T2, opened
38. Srinath and others, teaching program decomposition, https://arxiv.org/pdf/2511.05764, 2025, T2, opened
39. Haldeman and others, a framework of decomposition exercises, https://arxiv.org/pdf/2411.09463, 2024, T2, opened
40. Fisler, Krishnamurthi, Siegmund, plan composition, https://www.se.cs.uni-saarland.de/publications/docs/FKS16.pdf, 2016, T2, opened
41. Castro, Fisler, how students plan and design programs, https://franciscastro.github.io/pdf/prepub-icer-2017.pdf, 2017, T2, opened
42. Rivera, Krishnamurthi and others, Plan Composition Using Higher-Order Functions, https://cs.brown.edu/people/sk/Publications/Papers/Published/rkg-plan-comp-use-hof/paper.pdf, 2022, T2, opened
43. PCDIT, a problem-solving framework for beginners, https://arxiv.org/pdf/2109.08896, 2021, T2, opened (opinion survey only, not relied on)
44. How to Design Programs, preface, https://htdp.org/2024-11-6/Book/part_preface.html, 2024, T5, opened
45. University of Helsinki Python MOOC, Application development, https://programming-24.mooc.fi/part-10/4-application-development, 2024, T1, opened
46. University of Helsinki Python MOOC, Robot and boxes, https://programming-24.mooc.fi/part-14/2-robot-and-boxes, and Your own game, https://programming-24.mooc.fi/part-14/4-your-own-game, 2024, T1, opened
47. UC Berkeley CS 61A, fall 2026 schedule, https://cs61a.org/fa26, 2026, T1, opened
48. Harvard CS50P, final project, https://cs50.harvard.edu/python/2022/project/, 2022, T1, opened
49. Bennedsen, Caspersen, Recalling Programming Competence (Koli Calling), no address kept, 2009, T2, opened (saved copy)
50. Kumar and others, Understanding Refute Problem Difficulty for Learners in Indian Computing Education, no address kept, 2026, T2, opened (saved copy, abstract and opening only)
51. Spek, bachelor thesis on misconceptions of primary pupils (Leiden), https://theses.liacs.nl/pdf/2019-2020-SpekS.pdf, 2020, T5, opened (19 pupils)
52. Fisler, The Recurring Rainfall Problem, https://doi.org/10.1145/2632320.2632346, 2014, T2, not opened
53. Götschi, Sanders, Galpin, Mental models of recursion, https://doi.org/10.1145/792548.612004, 2003, T2, not opened
54. Hermans and others, Thinking out of the box: metaphors for variables, https://doi.org/10.1145/3202465.3202474, 2018, T2, not opened
