# The best maths and memory tools, and what UNLIT should take from them

Written Monday, December 21, 2026. Numbers in square brackets are the sources at the bottom. "Our sum" and "our design" mark what we worked out or chose ourselves, so nobody mistakes it for a finding.

## What UNLIT should do

- **R1. Schedule skills, not buildings.** Each player has a memory record per skill id in `src/content/skills`, and a job updates every skill its code really used. One schedule per building can't tell a forgotten loop from a forgotten `return`. Why: this is the unit Math Academy uses, about 300 topics in a course [1][2]. Strength: medium.
- **R2. Give the map a second kind of arrow.** Keep `needs` for order and add `carries: [{ id, weight 0 to 1 }]` for "doing this really practises that". They are different graphs: a skill can be needed and hardly practised. Set weights by hand, only on close pairs, and treat the rest as 0. Why: [3]. Strength: medium (one company's system, no trial).
- **R3. Let a bigger job pay off older skills, but only on proof.** If a program passed without help and its trace shows the skill's lines ran, add `weight` of a repetition to that skill. A failure of a small skill also lowers trust in the bigger ones built on it. A skill the player finds hard takes no such credit and gets its own job. Why: 132 buildings with 3 visits each is 396 visits, or 132 evenings at three a night (our sum). Matuschak, who used it, found Math Academy too generous with this credit, so ask for the trace [3][5]. Strength: medium.
- **R4. Pick tonight's jobs by coverage.** Among the skills that are due or nearly due, choose the one job that touches the most of them, weighing the most faded higher, then the next. Prefer a new building that covers them over a repeat. Why: [2][3]. Strength: medium.
- **R5. Use FSRS-7 for the memory curve, at 90% wanted recall, with its default numbers.** `ts-fsrs` is free and runs offline. Don't tune it per player until a few hundred real returns exist. Why: over 9,999 people and 350 million reviews its default log loss is 0.362, against 0.395 for always guessing the average and 0.340 when tuned [6][7][8][9]. Strength: strong for flashcards, weak for programs, so log every return and check the guesses.
- **R6. Grade by what happened, never by asking.** Again: an answer was shown, or it was left unsolved. Hard: solved with any help. Good: solved alone. Easy: alone, first run, brisk. Only the first try of the day moves the long schedule. Why: calling a miss "Hard" makes every gap too long [8]. The mapping is our design. Strength: medium.
- **R7. Never stop checking what a final project leans on.** Returns keep coming after gold at growing gaps, until the skill has been used unaided 60 or more days after it was learned. Why: a project that needs 20 skills at 90% each has all 20 only 12% of the time, at 97% it is 54% (our sum, treating skills as separate). Strength: medium.
- **R8. Placement is real jobs, never a quiz.** Offer 6 to 10 jobs that rise and fall. Each next job is the one we are least sure about. A pass counts for that skill and everything it `needs`, a miss counts against everything built on it, a slow pass counts less. Close calls are marked provisional and drop back at the first stumble. Why: 20 to 60 questions stand in for 500 or more this way [1][2]. The 6 to 10 is our design, because one program shows more than one question. Strength: medium.
- **R9. After the second miss in the same spot, change what happens next.** Don't wait to be asked and don't open a help panel. The next thing in the world is a two-minute job on the exact earlier skill that spot leans on, then a fresh version of the first job. Tag every floor with its one or two key earlier skills. Why: students messaged Khanmigo in only 17% of sessions where they made a mistake, and opening it by default didn't change that [10]. Math Academy sends key-skill reviews after two failures [1]. Strength: strong that help must not be optional, medium for the fix.
- **R10. A miss can be left until another day.** One tap parks it, another street opens, and it returns with a new version. Why: Math Academy reports 95% pass a lesson first time and 99% within two tries [1]. Its own numbers, no control group. Strength: weak.
- **R11. Only what the player makes counts as knowing it.** A plank, a menu, a dial or shuffled pieces can open a floor, but adds nothing to the memory record or to a course being finished. Why: a maths teacher passed Math Academy lessons on multiple choice and still couldn't say what the thing was [4]. Strength: medium.
- **R12. A return changes the story, the data and at least one step of the solution, and never says which skill it wants.** New numbers in the same program don't count. Why: practice testing carries over to new problems at d = 0.40, but with none of the three helping conditions it often vanishes [11]. Problems identical to the example are the top complaint about Math Academy [4]. Strength: strong.
- **R13. Keep lookalikes apart when new, put them together later.** Two skills listed in each other's `mixes` never both start on the same day. Once each has been done alone, give jobs where picking between them is the whole point. Why: mixing helps maths at g = 0.34, and more when the kinds look alike [12]. The keeping apart is Math Academy's rule [1]. Strength: medium.
- **R14. Show what the answer means, not that it is wrong.** Keep this, it is our best idea. The wrong shape stands there beside the outline and the player reads the gap. Why: this is the feedback Desmos lessons are built on [13]. A practitioner's argument, no trial. Strength: medium.
- **R15. In Starwick you move the maths with your hands, then write it, then work it out with nothing moving.** Drag a vector, a basis, a plane, a point under a projection, and see all of it answer at once. Paper-style squares take any number, never a choice. Why: GeoGebra studies average g = 0.65 (14 studies, 1,334 people), but the gain is biggest in groups under 50 and runs under four weeks, so expect less [14]. Strength: medium.
- **R16. No scene longer than about 20 seconds before the player does something, and nothing you only watch counts as taught.** Why: across six experiments (2,225 people) watching raised confidence and not skill, and in physics active classes learned 0.46 SD more while feeling they learned less [15][16]. The 20 seconds is our design. Strength: strong for doing over watching.
- **R17. Ask for the reason, often.** Every building needs one moment where the player makes or says why it works, not only how, and it comes back like any other skill. Why: "how without why" is the main complaint of two people who used Math Academy closely [4][5], and a third critic builds on the first [17]. Strength: medium.
- **R18. Build many more steps, in smaller sizes.** Math Academy cuts calculus into about 1,000 steps and gives a course 150 to 300 lessons. Starwick has 32 buildings of 4 programs, 128 in all. Count skills taught and practised, not buildings. Why: [1][2]. A program is worth more than one of their questions, so the target isn't 1,000. Strength: medium.
- **R19. Embers pay once, for real work, and nothing is ever taken.** No streak, no league, no countdown, no message to come back. Tie rewards to the story and to the two of them working together. Why: splitting the streak from the daily goal raised streaks 10.5% while fewer people met their goal [18]. Story and mixed teamwork with rivalry are what helped behaviour most in a review of gamified learning [19]. Strength: strong for the first, medium for the second.
- **R20. Make our own proof honest.** Log unaided passes at 7, 30 and 60 days on problems never seen, and show those numbers. Never claim a multiplier. Why: Alpha's 2.6 times is its own figure, while its Texas partner school had students at grade level fall from 10% to zero [20][21]. Strength: strong.

## Where the evidence argues against the current design

1. **"Coming back": three returns after about 2, 5 and 12 days, then gold and left alone for good.** (`GAPS` in `src/play/progress.ts`.) The first three gaps are fine as a start. The problem is what follows. The last look is about 19 days after learning, and the bar is an unseen project weeks later. With FSRS-7 defaults a skill passed at 2, 5 and 12 days still sits near 90% after 90 more days (our sum), which sounds safe until a project needs twenty of them at once (R7). The same fixed gaps also go to somebody who needed a hint every time and somebody who needed none. Instead: gaps come from R5 and R6, and gold means "used alone 60 days later". The vane can stay copper, silver, gold.

2. **"At most three a session, longest wait first."** Three is a good limit, because a pile of debt is what people hate most about review apps. Longest wait first is the wrong order, and three single-building visits can't cover the city: CS 65 alone is 40 buildings, 120 visits, 40 evenings, and January 25 is 35 days away. Instead: keep three, pick them by coverage (R4), and let new buildings and builds carry the rest (R3).

3. **"Beating the moth lights every floor in the district."** Lighting them is fine as a gift. Counting them is not. In the code only a beacon starts visits, so a district lit by its moth never comes back at all. Math Academy still reviews what a student was placed past, and marks thin evidence as provisional [1]. Instead: floors lit by a moth get a different glow, their skills are marked "not shown yet", and jobs that need them come first.

4. **"I know this one": light the beacon and the floors follow.** Good, and close to how a diagnostic works. It needs R8's rule on top: the pass counts for what the program really used, the rest stays provisional, and it all still returns.

5. **"Help is a ladder, always there, never pushed."** This is the Khanmigo mistake in kinder clothes. The people who need help most don't take it, and a panel that opened by itself changed nothing either [10]. Keep the ladder for people who reach for it. After a second miss in the same place, use R9, where the help is the next job and not an offer.

6. **"Leap" and the sheer number of openers.** Three planks is a one-in-three guess. As a prediction before running it is worth having. It can't decide "Got it: straight to a bare wire" on its own. Instead: a right plank leads to one more prediction the player sets by hand (the "Set the night" opener already does this), or simply let the bare wire decide.

7. **"At most 60 words on a floor."** Right for the moment before pressing something. Risky as a cap on understanding. Math Academy's reader skipped the explanations and came out hollow [4]. Longer text would be skipped too. Instead: keep the cap and spend one played scene per building on why (R17).

8. **"Losing means the moth yawns and you ring again, with different programs."** Keep. It is the same as a retake with changed questions [1]. Add the memory side: an eye that was missed marks its skill as slipping, and a job for it turns up within two days.

9. **The road.** Buildings run in one line. If two neighbours are lookalikes (`while` and `for`, `print` and `return`, rows and columns), R13 says put something different between them. Check the `mixes` lists against the order in `path.ts` automatically.

10. **`Skill` in `src/content/skills/types.ts`** has `needs`, `mixes`, `slips` and `shows`, which is a better start than most rivals. It lacks `carries` with weights (R2), and `Lesson` lacks the key earlier skills behind each floor (R9).

**What already beats every rival, so don't lose it.** Answers you stand on (R14). Real programs instead of choices. A job that doesn't name its skill. Planting a moth for your sibling, since none of the tools here has you break code for a real person. No debt counter.

## Findings

### The table

| Tool | Best in the world at | UNLIT must match | UNLIT must beat | Never copy |
|---|---|---|---|---|
| Math Academy | knowing what comes next | the two-graph map, provisional credit, coverage picking | how without why, choices from a list, no problems that need carrying over | taking points away, "4 times faster", a queue nobody can see into |
| Brilliant | first five minutes of an idea | you touch it before it is explained | depth, and coming back weeks later | surprise yearly charges |
| Khan Academy and Khanmigo | free breadth, mastery practice | trusted practice every day | help that sits waiting to be asked | a chat box as the teacher |
| Duolingo | getting people to open it | tiny friction to start, one obvious next step | learning per minute | streak, loss, reminder guilt, energy |
| Anki with FSRS | when to come back | the memory curve | cards cut off from any use | self-grading, a red pile of due cards |
| RemNote | cards that live inside notes | the idea and its review stay joined | recall without making anything | nothing notable |
| Quantum Country, Orbit | questions woven into a story | review as part of the reading | facts kept but not used | the same card, word for word, every time |
| Synthesis | warmth for young kids | friendly, hands-on, checks all the time | proof | borrowing another product's results |
| Alpha School | time and motivation | adults who care, clear daily amount | honesty about results | pay for lessons, watching students |
| ALEKS | finding what you're ready to learn | a map of readiness | joy | replacing the teaching with practice |
| Desmos | feedback that shows your thinking | the graph answers at once | going on to written work | nothing notable |
| GeoGebra | dragging maths around | everything linked and live | a blank tool with no path | step-by-step answers from a photo |
| 3Blue1Brown | making you see why | that level of picture | watching only | long scenes with no hands on |
| Mathigon | storytelling with maths in it | history and puzzles inside the lesson | coming back later | nothing notable |

### Math Academy
What it does better than anybody is choose the next task. The book describes a map of several thousand topics, about 300 in a course. Each lesson has 3 or 4 steps, each step a worked example and 2 to 5 questions [1]. Work on a hard topic counts in part toward the easier topics inside it, and the system then picks the fewest tasks that cover everything due [2][3]. The published update rules are: repetitions = max(0, repetitions + speed × decay^failed × raw credit), and memory = max(0, memory + raw credit) × 0.5^(days ÷ gap) [3]. Speed is the learner's ability over the topic's difficulty. Below 1, partial credit is switched off and the topic must be reviewed directly. Raw credit shrinks when a review comes early. The exact functions are kept private, so we can't copy them, only the shape.

Its limits on review matter too. The team has a hard rule that new lessons stay at least about 25% of the work, because review grows the more you know [1]. Quizzes aim at 80 to 85% right [1][2]. New points are 1 per focused minute of an average serious student. A course is about 3,000 of them, so about 50 focused hours, and AP Calculus BC is about 6,000 [1]. That is a useful reality check for six courses "three times over".

Penalties for blowing off work moved many students who fought the system from passing under 50% of tasks to over 90% [1]. That is an internal observation with no numbers behind it, and its students are graded children. Two people who chose to play don't need it.

Complaints. Pershan spent a month in the statistics course, found the examples always enough to pass, skipped the explanations and finished without knowing what a geometric distribution is [4]. Matuschak says ideas arrive as facts without meaning, there are no problems that ask you to carry knowledge somewhere new, reviews are too thin for him, and the queue is a black box [5]. Meyer makes the same point about exercises standing in for maths [17]. A happy user still reported a leaderboard pull close to addiction, and no way to say "I don't know this" without losing points [22].

Evidence. The parts (practice testing, spacing, mastery) are well studied. The whole product has no outside controlled study that we found, and the book itself says its targeted repair method hasn't been studied in the literature [1].

### Anki with FSRS
FSRS is the best open answer to "when". FSRS-7 is the newest. Including same-day reviews its log loss is 0.321, against 0.384 for FSRS-6 [6]. FSRS-6 beats Anki's old method for 99.6% of users, with the warning that the old method was never built to give a probability [7]. Anki's manual says 90% is the default, work climbs very fast above that and is overwhelming above 97%, same-day steps should be few, and tuning works poorly under a few hundred reviews [8].

Limits for us. The data is flashcards graded by the person themselves. A program is many skills at once and can be worked out again from understanding, which a flashcard can't. Even good schedulers separate remembered from forgotten only fairly well (AUC about 0.72, where 0.5 is a coin) [6]. So a schedule that is roughly right is enough, and what the job asks matters more than whether it comes on day 5 or day 6.

### Quantum Country, Orbit, RemNote
Quantum Country put 112 questions inside an essay about quantum computing. After about six reviews most readers held answers about 54 days, for roughly 95 minutes of review on a 4-hour read [23]. Among readers whose traces were studied, the caution is survivorship: they were the ones who stayed [24]. The authors say themselves that recognising a card isn't the same as recalling it when needed, and that memory without caring about the subject is lame [23]. A later prototype taught them that cards feel cut off from understanding, that fill-in cards give away the answer, and that a question straight after reading is too easy [25]. Good questions are focused, precise and take effort, and yes-or-no questions build little [26]. Orbit is an experiment, and its author asks whether it is too much about memory [27]. RemNote's strength is making cards out of the structure of your notes [28]. We found no study of RemNote.

For UNLIT: a question right after the idea is only a check that it landed. The first real test is the next day.

### Khan Academy and Khanmigo
The strongest new study in this file. 18 Tennessee middle schools, two years, random assignment. The program raised maths by 0.06 to 0.08 SD a year, and 0.14 for a full year of real use. That is about what Khan practice gives without the AI. 96% tried the tutor, but the median student wrote nothing to it on two thirds of practice days, and only 14.5% of messages held a maths question or a step of reasoning [10]. Reporting on it adds that many students tried to get the answer out and left when it wouldn't give one [29]. Khan now brings the tutor in automatically after a wrong answer [29]. In Khan's own tests, knowing the student's recent work raised the next right answer by 3.4%, and naming the missing earlier skill by 2.7% [30].

For UNLIT this is good news. Having no AI service costs little, because the gain came from structured practice. What should be copied is the last pair of numbers: use what we know about the player.

A separate field experiment in high-school maths found that an open GPT-4 helper made practice better and later unaided work worse, and that hints designed by teachers mostly removed the harm [31]. That supports rung four of our ladder, where the full answer shown is always a sister problem's.

### Duolingo
It is the best at getting people to come back. Offering a seven-day bet raised day-7 retention by 14% [32]. Letting one lesson keep the streak raised streaks 10.5% and 14-day return 3.3%, while fewer learners reached their daily goal [18]. That is the whole criticism in one test: the number that grew was showing up. All of these are the company's own tests.

It does teach. In a 2026 study of beginner French, 65 app-only learners improved as much as 58 classroom learners on most tests, and people who did both gained most on polite forms of address. It was not randomised, it was funded by Duolingo, and the app group was twice as old [33]. Its memory model was the first big open one of its kind: half the error of the older box method over 12 million sessions, and practice return up 9.5% [34]. The public record also holds complaints of cheating and of people playing for points [35].

### ALEKS
Two meta-analyses agree. Over 33 studies and 9,238 students it does about as well as ordinary teaching (g = 0.05), and better when added on top of it (g = 0.43, with a wide range from 0.02 to 0.83) [36]. The other, 15 studies, also found it as good but no better, with larger effects in short uses [37]. So mapping what somebody is ready for is not enough by itself. Someone still has to teach the idea. In UNLIT that someone is the house.

### Alpha School
The claim is 2.6 times normal growth in two hours a day. The number is Alpha's own and no outsider has checked it [38][39]. A parent's long review found the mornings run about 3.5 hours, that most of the work is ordinary practice software, and that families using the same software at home without the guides and rewards grew about 1 times normal [40]. A teacher's reading agrees that the driver is motivation, not the app [39]. ProPublica checked state data: at a Texas partner school those at grade level went from 10% to zero, and an Arizona charter planned on 60% proficient in maths and got a preliminary 10% [21]. Pennsylvania, North Carolina, Arkansas and Utah turned its charter down [20].

For UNLIT: software alone, however clever, is the weak part. The other sibling is our version of the guide, so the two-player parts are teaching tools and not extras.

### Synthesis
Its page about results holds no results of its own. Every number belongs to a Navy computer course built with DARPA [41]. That course is worth learning from. After 16 weeks its students fixed 74% of the faults they tried on real, deliberately broken systems, against 52% for technicians with years of work behind them and 38% for a 35-week classroom [42]. It had daily supervision, human tutors on call and 24 expert tutors behind its design, and we read a summary, not the report. The useful part is how it was tested: broken real systems, not questions. That is our "fix it when it breaks".

### Brilliant, Mathigon
Brilliant puts a problem in your hands before the explanation, and people like it for that. Its own page offers no study [43]. Among the recent reviews we read, praise is about clear, bite-sized, fun lessons. The learning complaint is explanations of a sentence or two, and the loudest complaint is unexpected yearly charges [44]. An independent review says the click-through format can turn repetitive [45]. Mathigon tells maths as stories with history and puzzles, says openly that it is still at the beginning, and shows no results of its own [46].

### Desmos, GeoGebra, 3Blue1Brown
Desmos: when a student types (5, 4) for the point (4, 5), a red X says nothing. Showing the point travel 5 across and 4 up lets them see it themselves [13]. That is exactly our wrong shape beside the outline. Its curriculum now belongs to Amplify, and the calculator is a separate company used in the SAT [47]. We found no study to check its results.

GeoGebra: two reviews give g = 0.65 (14 studies) [14] and 0.96 (29 studies, 2,111 students) [48]. Both found bigger effects in small groups and short runs, the usual sign that some of the effect is novelty. An open linear algebra book from Georgia Tech holds over 140 such demos and is worth a look before drawing Starwick [49].

3Blue1Brown: we found no study of what people learn from it, and its own pages make no claim. The warning comes from elsewhere. People who watched a skill many times felt able to do it and couldn't, and a short try with their own hands brought the feeling back down [15]. So one try comes right after every beautiful scene.

### What nobody has
None of the tools we opened asks for an unseen project from an empty file weeks later, has the learner teach the idea in their own words, or has them repair a real broken program made by somebody they know. That is where UNLIT can win. It also means no rival has shown that it works, so R20 isn't optional.

### What this file can't tell you
The shared search limit ran out partway, so later pages were opened from known addresses. The Math Academy book was read through page summaries. Chapters 8 to 11 and the last tenth weren't opened. Several papers were read as abstracts (marked below). Synthesis, Brilliant, RemNote, Mathigon, Desmos and 3Blue1Brown have no outcome study that we could find, which is not proof that none exists.

## Sources

1. The Math Academy Way (working draft, chapters 1 to 7, 12 to 23, 29 to 32 and FAQ), Justin Skycak, https://docs.google.com/document/d/1LLZK_34Oer9LwuqAv-pqxfXlR8n7V8zJ_MO323R7egI/edit, 2026 copy, (T4), opened
2. How our AI works, and Pedagogy, Math Academy, https://mathacademy.com/how-our-ai-works and https://mathacademy.com/pedagogy, 2026, (T1), opened
3. Individualized spaced repetition in hierarchical knowledge structures, Justin Skycak, https://www.justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures/, undated, (T4), opened
4. Math Academy wants to supercharge your learning, Michael Pershan, https://pershmail.substack.com/p/math-academy-wants-to-supercharge, about 2025, (T5), opened
5. Math Academy, working note, Andy Matuschak, https://notes.andymatuschak.org/Math_Academy, undated, (T5), opened
6. srs-benchmark, Open Spaced Repetition, https://github.com/open-spaced-repetition/srs-benchmark, 2026, (T4), opened
7. Benchmark of spaced repetition algorithms, Expertium, https://expertium.github.io/Benchmark.html, about 2025, (T5), opened
8. Deck options, Anki manual, https://docs.ankiweb.net/deck-options.html, 2026, (T1), opened
9. ts-fsrs, and The Algorithm (FSRS-7 formulas and default numbers), https://github.com/open-spaced-repetition/ts-fsrs and https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm, 2026, (T1), opened
10. One Click Away: AI tutoring with Khanmigo in a two-year school experiment, Oreopoulos and Low, https://edworkingpapers.com/sites/default/files/ai26-1551.pdf, 2026, working paper from a registered trial, not yet peer reviewed, (T2), opened
11. Transfer of test-enhanced learning, Pan and Rickard, https://doi.org/10.1037/bul0000151, 2018, (T2), opened (abstract)
12. Similarity matters: interleaved learning, Brunmair and Richter, https://doi.org/10.1037/bul0000209, 2019, (T2), opened (abstract)
13. Computer feedback that helps kids learn about math and about themselves, Dan Meyer, https://blog.mrmeyer.com/2020/computer-feedback-that-helps-kids-learn-about-math-and-about-themselves/, 2020, (T5), opened
14. Dynamic visualization by GeoGebra: a meta-analysis, Zhang and others, https://doi.org/10.1080/15391523.2023.2250886, 2023, (T2), opened (abstract)
15. Easier seen than done, Kardas and O'Brien, https://doi.org/10.1177/0956797617740646, 2017, (T2), opened (abstract)
16. Measuring actual learning versus feeling of learning, Deslauriers and others, https://pmc.ncbi.nlm.nih.gov/articles/PMC6765278/, 2019, (T2), opened
17. It is fun to pretend that hard things are easy, Dan Meyer, https://danmeyer.substack.com/p/it-is-fun-to-pretend-that-hard-things, about 2025, (T5), opened
18. Improving the streak, Duolingo, https://blog.duolingo.com/improving-the-streak, undated, (T4), opened
19. The gamification of learning: a meta-analysis, Sailer and Homner, https://doi.org/10.1007/s10648-019-09498-w, 2019, (T2), opened (abstract)
20. Alpha School's Theranos problem, Fordham Institute, https://fordhaminstitute.org/national/commentary/alpha-schools-theranos-problem, 2026, (T5), opened
21. Alpha School, Texas vouchers and AI, ProPublica and The Texas Tribune, https://www.propublica.org/article/alpha-school-texas-vouchers-ai, 2026, (T5), opened
22. My first month with Math Academy, LessWrong, https://www.lesswrong.com/posts/HxtYuHpa3jzrWsrdm/my-first-month-with-math-academy-an-experience-report-from-a, 2025, (T5), opened
23. How can we develop transformative tools for thought?, Matuschak and Nielsen, https://numinous.productions/ttft/, 2019, (T4), opened
24. Quantum Country readers reliably develop detailed retention, Andy Matuschak, https://notes.andymatuschak.org/zRxhtQqHvLpatPLB4BvzMRB, 2023, (T4), opened
25. Lessons from summer 2022's mnemonic medium prototype, Andy Matuschak, https://notes.andymatuschak.org/zFcmVJAwG2YaEvJVxDM6Emc, 2022, (T5), opened
26. How to write good prompts, Andy Matuschak, https://andymatuschak.org/prompts/, 2020, (T5), opened
27. Orbit, working note, Andy Matuschak, https://notes.andymatuschak.org/Orbit, undated, (T5), opened
28. RemNote help pages on scheduling and flashcards, https://help.remnote.com/en/articles/6026154-the-fsrs-spaced-repetition-algorithm, 2026, (T1), opened
29. Khanmigo math AI tutor, The Hechinger Report, https://hechingerreport.org/proof-points-khanmigo-math-ai-tutor/, 2026, (T5), opened
30. How Khan Academy is building a better AI tutor, https://blog.khanacademy.org/?p=21314, 2026, (T4), opened
31. Generative AI without guardrails can harm learning, Bastani and others, https://doi.org/10.1073/pnas.2422633122, 2025, (T2), opened (abstract)
32. How streaks keep Duolingo learners committed, Duolingo, https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals, undated, (T4), opened
33. Duolingo, classroom and combined learning of beginner French, Cambridge University Press, https://www.cambridge.org/core/product/68C0E7E296669798089C84CDC7F3BB9E/core-reader, 2026, funded by Duolingo, (T2), opened
34. How we learn how you learn, Duolingo, https://blog.duolingo.com/how-we-learn-how-you-learn/, about 2016, (T4), opened
35. Duolingo, Wikipedia, https://en.wikipedia.org/wiki/Duolingo, 2026, (T5), opened
36. The effects of ALEKS on mathematics learning, Sun and others, https://docs.opendeved.net/lib/VRV8U8L2, 2021, (T2), opened (abstract)
37. A meta-analysis of the effectiveness of ALEKS, Fang and others, https://digitalcommons.memphis.edu/facpubs/7254, 2019, (T2), opened (abstract)
38. What public schools and parents can learn from a $40,000-a-year private school, The 74, https://www.the74million.org/?p=1026783, 2025, its author advises the company behind the test, (T5), opened
39. Alpha School's secret sauce, Dylan Kane, https://fivetwelvethirteen.substack.com/p/alpha-schools-secret-sauce, 2026, (T5), opened
40. Your review: Alpha School, Astral Codex Ten, https://www.astralcodexten.com/p/your-review-alpha-school, 2025, (T5), opened
41. Does the Synthesis Tutor get results?, Synthesis, https://www.synthesis.com/blog/does-the-synthesis-tutor-get-results, undated, (T1), opened
42. DARPA Digital Tutor: four months to total technical expertise?, LessWrong, https://www.lesswrong.com/posts/vbWBJGWyWyKyoxLBe/darpa-digital-tutor-four-months-to-total-technical-expertise, 2020, a summary of the IDA report, (T5), opened
43. Why Brilliant, https://brilliant.org/help/why-brilliant/, 2026, (T1), opened
44. Brilliant reviews, page 5, Trustpilot, https://uk.trustpilot.com/review/brilliant.org?page=5, 2026, about 20 reviews read, (T5), opened
45. Brilliant.org review, E-Student, https://e-student.org/brilliant-org-review/, undated, (T5), opened
46. About Mathigon, https://mathigon.org/about, 2026, (T1), opened
47. Desmos, Wikipedia, https://en.wikipedia.org/wiki/Desmos, 2026, (T5), opened
48. A meta-analysis of GeoGebra, Juandi and others, https://wrap.warwick.ac.uk/179035, 2021, (T2), opened (abstract)
49. Interactive Linear Algebra, Georgia Tech, https://textbooks.math.gatech.edu/ila/overview.html, undated, (T5), opened
50. Computer-assisted learning in the real world: how Khan Academy influences student math learning, Eames and others, PNAS 123(10), 2026, (T2), not opened
51. IDA report D-5358 on the DARPA Digital Tutor, https://www.ida.org/~/media/Corporate/Files/Publications/IDA_Documents/STD/D-5358.ashx, about 2014, (T1), not opened (address gone)
