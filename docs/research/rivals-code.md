# The best tools for learning to code, and what UNLIT takes, beats and refuses

Researched Monday, December 21, 2026. Numbers in [brackets] are the sources at the bottom. "Our call" marks a size or limit we picked ourselves, where the sources only give the direction.

The short version. The other tools are good at teaching small pieces and bad at three things: starting from an empty file, still knowing it weeks later, and proving it. None of the ones below asks the learner to teach, as far as we found. Those four are where UNLIT can win. The current design is already strong on small pieces and almost empty on the other four.

## What UNLIT should do

- **C1 · Give every district one big build, and every island one real project.** Start from an empty file and add 4 to 6 working parts, each checked, each lighting a bigger piece of one place (sizes are our call). The parts come with less help each district, and the island's last one is only the owner's wish. Why: learners on Codecademy, freeCodeCamp and Treehouse each describe finishing the steps and then not being able to build alone (one post from each, [35, 37, 38]), and only 5 of 30 tutorials taught when and why to use a thing [16]. Rival projects are far bigger than our floors: about 30 hours in 26 steps [7], 43 projects in 144 hours [42]. **Strength: medium.**
- **C2 · Test every big build, mend job and return for things not taught yet.** Run the same check the floors have (`tools/words/known.mts`) on every accepted answer, and stop the build when it finds one. Why: three Hyperskill reviews from 2024 to 2026 say jobs needed something not taught [41], and two Boot.dev reviews complain of sudden jumps [8]. **Strength: medium.**
- **C3 · Finish a course the way Helsinki does, then go further.** Weeks later: an empty file, unseen jobs, real tests, no scraps. Helsinki's exam is programming in a four-hour sitting, three problems in the runs studied, at least half the points to pass [14, 15]. Add ours: something in the build breaks and they fix it, then they teach it. A lit beacon, a beaten moth or a finished island is never shown as "you have this". **Strength: medium** (the format is proven at scale, the extra steps are the client's).
- **C4 · Keep "seen", "built alone" and "still has it" as three different lights.** The top light needs a clean solo job at least 30 days after the last one (our call). Why: Execute Program calls a lesson Learned after one review, whether it would last a day or a month, and Andy Matuschak notes that users then feel finished [3]. **Strength: medium.**
- **C5 · Fold reviews into bigger jobs.** One return should use 2 to 4 old ideas, and every big build should count as a return for each idea it used without help. Why: 165 buildings with 3 returns each is 495 visits. At 3 a session that is 165 sessions, before the course grows. **Strength: strong on the arithmetic, medium on the learning.**
- **C6 · Don't call a typo forgetting.** The clock for an idea only gets shorter when they opened a scrap, gave up, or got the idea itself wrong. A missing quote fixed at the next try changes nothing. Why: Execute Program had to change this in 2020, because typos marked right answers as forgotten and blocked people [4]. **Strength: medium.**
- **C7 · Build the failed run first and make it the best-looking moment in the game.** On Exercism 18.2 million Python runs ended 17.6% passed, 61.0% wrong answer, 21.5% error [9]. Expect four or five failed runs for each good one. A failure should show the first wrong bulb, what was wanted, what came out, and one thing to touch, within 1.5 seconds. **Strength: strong.**
- **C8 · Treat Java's compile errors as a part of Cogwick, not a message.** Java runs on Exercism error 44.6% of the time against 21.5% for Python [9, 10]. Give the ten commonest javac errors their own moth, sentence and place on the line. Teach reading one in the first Cogwick building. **Strength: strong on the size, medium on the cure.**
- **C9 · Slow down at comparisons, loops and lists.** Boot.dev loses most Python learners in exactly those chapters, 11.5%, 10.5% and 15%, and its Loops chapter is the hardest on the whole site by its own score [5]. It spends 13, 14 and 24 lessons there [6]. Give each at least three buildings with different jobs, with one big build using all three before the next district. **Strength: strong that they are hard, medium on the number.**
- **C10 · Make the first real job tiny.** Only 41.6% of the 346,081 people who started Exercism's first Python teaching exercise finished it, while later ones run 75% to 94% [9]. One new thing, one line, a visible change. Ours (`print` five letters) is right. Hold buildings 2 and 3 to the same rule. **Strength: strong that the first step loses people.**
- **C11 · Add Mend as a regular opener and as a stage in every big build.** A program that almost works, and you fix it. Why: adults who learned by fixing programs in the game Gidget showed no measurable gap to Codecademy's scores in about half the time, 4.8 hours against 9.3 [17]. The biggest gap for people who leaned on AI was debugging [23]. **Strength: medium** (60 people, same-day test).
- **C12 · The player acts on the trace, never only watches it.** In a 12-week trial that 829 students joined, seeing the program drawn step by step gave no lasting gain in scores over plain text [28]. Carry and Pull the thread are right because a choice is made. Never count a watched replay as learning, and fade the pictures before the final build. **Strength: medium to strong.**
- **C13 · Keep Glim and the scraps free of AI, and say so with pride.** Open chatbot help raised practice 48% and cut the later exam by 17%, and the guarded version only got back to level [22]. CS50's duck gave out code in 22% of replies after being told not to, and in 48% of conversations [20]. **Strength: strong.**
- **C14 · Copy what makes good tutors work, by hand.** The AI tutor that beat a live class (0.73 to 1.3 standard deviations, 49 minutes against 60) worked through parts in order, with answers written in advance by people [24]. So write, for each floor and build part: the answer, the three likeliest wrong programs, and one question for each. **Strength: medium** (one course, tested the same day).
- **C15 · Make the help deeper where the ideas are harder.** On Boot.dev 9% of Python learners asked the tutor, but 33% to 36% did in functional programming and web servers [5]. Four rungs for a first-island floor is plenty. Later islands and big builds need a first rung that helps split the job into parts, and a smaller sister job to do first. **Strength: medium.**
- **C16 · After it's lit, show another good way.** N.'s own version next to theirs, touch the line that differs. Never before. Why: Hyperskill is criticised for having no model answer after a project stage, so people keep bad habits [41]. **Strength: weak to medium.**
- **C17 · Never name the tool, and sometimes offer the wrong one.** Two jobs that look alike and need different ideas, a night or a week apart. The owner notices when a list was used where a dictionary belonged, because it's slow in the world. Why: only 5 of 30 tutorials say when or why, and none adapts to what you already know [16]. **Strength: medium.**
- **C18 · Make teaching a real job, because no rival here does.** The pupil does exactly what it was told, runs it in front of you on a case you didn't choose, and its mistake shows the hole in the teaching. Free words, a drawn trace, or an example the player makes up. **Strength: medium that the gap is real, weak on how** (see the teaching track).
- **C19 · Keep the real Python and the real Java compiler.** Python Tutor tried home-made interpreters for finer steps and went back, because error messages stopped matching the real ones [27]. UNLIT runs Pyodide and javac, so keep it that way and show the real error text under the friendly one. **Strength: medium.**
- **C20 · Point at the quote, not the line.** In a six-week study of 39 children aged 11 to 14, the lasting trouble was remembering commands and exact syntax, and one unclear missing-quote message caused real frustration [29]. Put the moth on the quote that was opened. Keep a book of words already met that opens on any floor and big build, and stays shut at the final proof. **Strength: medium.**
- **C21 · No lives, energy, daily limits, streaks, paid hints or messages about days missed.** After billing, lives and daily limits are what reviews of Hyperskill and Mimo complain about most [41, 46], and Hyperskill's took lives away right after a mistake, when practice was needed. Practising more is always free. A scrap costs nothing except that the light it earns isn't "alone". **Strength: medium on the complaints, and the client already rules these out.**
- **C22 · Give the two of them a night they agree on, not a deadline.** Helsinki's timed Java course had 31.6% pass against 9.7% with no timetable, and Python 33% to 44% against 11.4% [14]. The game can ask "same time Thursday?" and have something ready for two. Missing it costs nothing. **Strength: weak to medium** (people chose their own version, so part of the gap is who signed up).

## Where the evidence argues against the current design

1. **"A building", "The road".** The biggest thing anyone writes is a beacon. `docs/WRITING.md` caps the answer at 9 lines of light and the program is about as short. That is Codecademy's shape, small guided pieces, and it risks the same complaint. Do C1: a big build per district and a project per island, with its own rules for size, saving, several functions and later several files. A big build doesn't need to be climbable in one go, because each part lights its own piece.
2. **"The road (order of lessons)".** `src/content/path.ts` runs booleans, conditions, sequences, loops, functions as buildings 5 to 9, one building each. That is the exact stretch where Boot.dev loses the most people [5]. The order is fine, the speed isn't. Do C9.
3. **"Coming back".** Three returns after 2, 5 and 12 days, then gold. The client's bar is weeks later, and gold after day 12 repeats Execute Program's "Learned" problem [3]. The cap of three a session also can't carry 495 returns. Do C4 and C5: a fourth visit at 30 days or more, and jobs that cover several ideas.
4. **"The Six Wicks" and "Moths".** Beating a Great Moth, or going straight to a beacon, lights all the floors. The client says that doesn't count. Keep the light and the open street, but record those ideas as "not shown yet" and bring them back in the next big build.
5. **"Anyone may sail anywhere".** Execute Program locks a lesson until everything it needs has been reviewed [2], so its lessons can lean on old ones. UNLIT won't lock, so it has to do the other half: when someone lands on an island early, the first jobs there find out what's missing and teach it in place, math included. Never a sign that says go back.
6. **"When it goes wrong".** One paragraph, for what will be about four of every five runs [9]. It needs the most drawing, sound and writing time of any screen, plus a separate plan for Java (C7, C8).
7. **"Running".** "It is always a real trace" and "everything can be replayed" are good for curiosity. They aren't evidence of learning [28]. Cut any place where the player must sit through one.
8. **"Help is a ladder".** The same four rungs everywhere. Rival data says the share asking for help goes from 9% to over 30% in harder courses [5], and none of the rungs helps with planning a job, which is where big builds are lost. Do C15. Add the second good answer after the light is on (C16).
9. **"A floor is an opener".** Fixing broken code only appears on moths. Add Mend (C11).
10. **Nothing in the design is a teach-back.** The bar demands it. Do C18.

What the evidence backs, so leave it alone: Glim never helps, no chatbot, the real engines, choices inside the trace, untimed reading and writing, owners who never name the idea, no lives or streaks, `print` first, the scraps, planting a moth for each other.

## Findings

### What to match, what to beat, what never to copy

| Tool | Match | Beat | Never copy |
|---|---|---|---|
| Execute Program | Reviews are running code, never cards. Lessons can assume old ones are remembered | "Learned" after one review, no projects | Falling back to small prompts as proof |
| Boot.dev | Story feeling, hard courses, honest data on where people quit | Sudden jumps, one task shape, cluttered screen | XP, gems, paying for a hint, a cute tutor that repeats the question |
| Codecademy | First line of code in seconds | Can't build alone after, thin "why" | Fill-in steps that carry you, billing tricks |
| Exercism | Real tests, many ways to solve one job, a look at other people's answers | 41.6% finish the first teaching exercise | Meeting a big jump with no teaching |
| Jiki (new, from Exercism) | Real little programs, stepping back through your own code | No proof weeks later that we could find | Promises about speed with nothing behind them |
| futurecoder | The best ladder of help: small hints, pieces in order, then the answer bit by bit. Best beginner errors | One long page, ends early, no look | Multiple choice as the main check |
| Brilliant | Touch it first, understand it second | Little real code written | Puzzles that feel like knowing |
| CS50 | Big, proud problem sets and an open final project | Huge jumps for a beginner | A helper that hands out code |
| Scrimba | You can stop the teacher and change the code | Watching is still the default | Video as the main road |
| Hyperskill | Projects cut into stages, map of what depends on what | Jobs that need untaught things, old projects, no model answer | Lives, messages that count the days you missed |
| freeCodeCamp | Free, real exams, over a dozen projects per certificate | Steps so small that people can't start alone | Text where doing should be |
| The Odin Project | Real tools on your own laptop, real GitHub, build it yourself | Lonely, no way to tell if you're right | "Go and search for it" as the lesson |
| Helsinki MOOC | 20 to 40 exercises a week, then a programming exam | Reads like a textbook | Deadlines as the only pull |
| Python Tutor | An honest picture of the real run | Watching alone doesn't raise scores | A debugger instead of a lesson |
| Hedy | Syntax a little at a time | Commands that change between levels, vague quote errors | A made-up language they must unlearn |
| Mimo, SoloLearn | Two minutes is a whole visit | Tapping words isn't writing | Hearts, ads, surprise renewals |
| CodeCombat | Your code moves someone in a world | Scores no better than class, and its no-starter-code challenges are optional | Code as a remote control for a hero |
| LeetCode | Unseen problems, hidden tests | Solved once, gone in weeks | Memorising answers, ranking people |
| AI tutors | There at 2 AM, answers to the exact slip | Practice up, exam down | Anything that writes the player's code |

### Completion, where anybody says

- Boot.dev, Codecademy, Scrimba, Brilliant, Hyperskill, Mimo, SoloLearn, freeCodeCamp and The Odin Project publish no completion rate that we could find. Boot.dev publishes the nearest thing, a drop-off by chapter [5]. The "72% never finished" figure for Codecademy that turns up in searches had no source we could check, so it isn't used.
- Helsinki, first programming course, passed the exam: Java with a timetable 31.6% of 3,972, without 9.7% of 7,148. Python with a timetable 33.2% of 895 and 44.3% of 945, without 11.4% of 9,998 [14]. Those who pass do well either way (average grade 4.4 to 4.7 of 5).
- Median across 221 open courses was 12.6% (search summary only, [52]).
- Gidget, a coding game with a story, lost 13.4% of players per level on average and up to 34.3%, and only a few percent finished. Levels with a new idea lost more. Levels that checked understanding lost fewer [18]. So a good story alone doesn't hold people, and showing what you know isn't what drives them off.
- Exercism Python: 867,700 joined, 346,081 began the first teaching exercise, 41.6% of them finished it [9]. Java's first teaching exercise is finished by 60.7% [10].

### Tool by tool

**Execute Program.** Every prompt is answered by running code, and each one works as recall and as use [1]. A lesson stays locked until what it needs has been learned and reviewed [2]. Its own weak spot is the goal: progress stops at Learned, so later reviews have no visible point and many probably stop [3]. That last part is Matuschak's reading, not a measurement.

**Boot.dev.** 336,271 users and 10.7 million lessons in the report. Python drop-off is worst in chapters 7, 8 and 9, comparisons, loops and lists. In Go it is structs, interfaces and slices (24%, 14%, 22%) [5], and those are close cousins of Cogwick's classes and interfaces. In 2025 it added endless generated practice, because after getting help a learner could only redo a problem they already knew the answer to. It checks each one by running it, and the author still admits some are poor [40]. We can have the good half of that offline: families of jobs with changing numbers and stories, checked before they ship. Rated 4.8 of 5 [8b]. The low reviews say it jumps suddenly, says what and not how, and the tutor repeats the task [8].

**Codecademy.** 2.6 of 5 on Trustpilot from about 1,480 reviews, mostly money and renewals [34b]. On learning: steps without reasons, bugs that block the way, thin debugging help [34]. Its review tool uses flashcards [36]. In the only controlled comparison we opened, the median went from 5 to 12 of 24, so half the test was still wrong after nine hours [17].

**Exercism.** It was rebuilt because practice problems that weren't made for teaching were being used as lessons, and tracks failed as soon as a complex one appeared [11]. A job that is good for proof is bad for a first meeting. Its new beginner course Jiki teaches through small games you build, with stepping back through your code [12]. It is the closest rival to UNLIT and worth playing before Saltwick is finished. Its claims are its own.

**futurecoder.** Hints, then a shuffled answer to put in order, then the answer revealed piece by piece. Three debuggers, and errors that mark the exact part that failed and show the values [32, 33]. Its ladder is very near ours, which is a good sign.

**Brilliant.** 4.1 of 5. Reviewers say the coding course doesn't give practical basics [44]. A competitor's review says you may follow the theory and still not be able to use it [45].

**CS50.** Ten problem sets and an open final project, at least 70% on each for the certificate [21]. The duck is loved: 47% very helpful, 26% helpful, 21% somewhat [19]. Loved isn't the same as learned, and no outcome study turned up. With a newer model it gave out code more often, 25% of messages instead of 20% [20]. In 2026 David Malan said that has improved a lot, and that they limit questions after one student asked about 200 [13].

**Scrimba.** 3.9 of 5. People like changing the teacher's code, and dislike the billing and the cancel screens [43].

**Hyperskill.** 4.2 of 5. The praise is for projects in stages. The complaints are the most useful of any tool here: untaught material inside projects, losing lives right after a mistake so you can't practise, no model answer, and a guilt message after five days [41]. Repeating old topics is a button you may press, and a topic leaves the list once its problems run out (help page, search summary only [50]). Reviews that depend on a button and run out of problems won't hold for years.

**freeCodeCamp.** The new version has six certificates, each with over a dozen projects and an exam, and one big final exam [39]. That is a move from "finished the steps" to "show me". One 16-year-old finished every exercise in a week with little help and didn't know how to start her own page [37].

**The Odin Project.** Gives no certificate and points to your own projects instead. It tells people that feeling they kept nothing when a project starts is normal [48, 49]. Kind and honest. UNLIT should say it through a person in the town, right before the first big build.

**Helsinki.** 20 to 40 exercises in each of seven parts, 25% of a part needed to open the next, at least half the exam points, and half the grade from each [14, 15]. The best proof on this list that a stranger can check.

**Python Tutor.** Over 200 million pieces of code drawn. It lasts because it does one thing: it draws what a teacher draws on the board [27]. In the 12-week trial its single view was the least engaging of the three versions, and the few exam differences leaned to plain text, all of them small [28].

**Hedy.** Children liked going step by step and choosing how hard it was [29]. A 2024 study with undergraduates found no gain over ordinary teaching (search summary only [51]).

**Mimo and SoloLearn.** 4.5 and 3.7 of 5. People like the two-minute size. They complain about daily limits, ads, wrong or unclear answers, and renewals they didn't expect [46, 47]. Neither says anything about being able to build afterwards.

**CodeCombat.** 59 students: a bit higher than ordinary teaching, not a significant difference, and lukewarm about playing on [30]. Its Combo challenges give no starter code, which is right, but nobody has to pass them [31].

**LeetCode.** People describe the same thing over and over: solved it, felt sure, couldn't do it a month later [25b, 26b]. One person's own count was 200 solved and five interviews failed. These are stories and most sell a tool, but they match everything known about forgetting.

**Spacing in a first programming course.** Students who spread out and mixed their practice scored higher on the final coding exam (a medium gap, g = 0.68), in one class of 47, and they chose to do it, so keener students may explain part of it [53].

**AI tutors.** Three results matter. Unlimited help hurts later work, a guarded tutor only breaks even [22]. In a trial of 52 working programmers learning a new library, the AI group scored 50% against 67%, with the biggest gap in debugging, while those who asked about ideas and fixed their own errors kept most of it [23]. That one comes from an AI company, and it's against its own interest. The students who struggle most are the ones who feel sure they've got it: 21 watched closely, 10 struggled, 9 of those got there with AI [26]. Against that, 69 learners aged 10 to 17 with a code generator were not worse a week later [25]. So the danger is real and depends on who does the thinking.

### What we couldn't settle

- Whether anyone outside a university has measured if people can still build a project weeks after one of these tools. We found nothing.
- Reddit and the LeetCode forum couldn't be opened, so the forum evidence is from freeCodeCamp, Treehouse, Blind and dev.to.
- Star ratings are not a fair sample. They're used only for what people complain about.

## Sources

1. Execute Program, Andy Matuschak's working notes · https://notes.andymatuschak.org/Execute_Program · 2020 onward · (T5) · opened
2. Execute Program's lessons don't unlock until prerequisites are reviewed · https://notes.andymatuschak.org/z43GdwxNzaXGvNs7Hdd57UD9KauMxRGbH45r8 · 2020 · (T5) · opened
3. Lessons on Execute Program have four states · https://notes.andymatuschak.org/zHJBriKPXFC2VtF8MVCdj7K · 2020 · (T5) · opened
4. Missed answers in Execute Program's reviews don't penalize unless they give up · https://notes.andymatuschak.org/zX7RdiHGbHYnkFznUr9VZx7 · 2020 · (T5) · opened
5. The State of Learning to Code, Boot.dev · https://www.boot.dev/blog/education/state-of-learning-to-code-2024 · 2024 data, updated 2026 · (T4) · opened
6. Learn Python for Beginners, chapter list, Boot.dev · https://www.boot.dev/courses/learn-code-python · 2026 · (T1) · opened
7. Build a Static Site Generator, Boot.dev · https://www.boot.dev/courses/build-static-site-generator-python · 2026 · (T1) · opened
8. Boot.dev low-star reviews, Trustpilot · https://www.trustpilot.com/review/www.boot.dev?stars=1&stars=2&stars=3 · 2026 · (T5) · opened
8b. Boot.dev reviews, Trustpilot Canada · https://ca.trustpilot.com/review/www.boot.dev · 2026 · (T5) · opened
9. Exercism Python track data · https://exercism.org/tracks/python/build · 2026 · (T4) · opened
10. Exercism Java track data · https://exercism.org/tracks/java/build · 2026 · (T4) · opened
11. Rationale for v3, Exercism · https://github.com/exercism/v3/blob/master/docs/rationale-for-v3.md · about 2019 · (T1) · opened
12. Jiki · https://jiki.io/ · 2026 · (T1) · opened
13. Taming the duck, for starters, Harvard Gazette · https://news.harvard.edu/gazette/story/2026/09/taming-the-duck-for-starters/ · 2026 · (T1) · opened
14. Kaila and Lemström, To Schedule or Not to Schedule: The Effects of Course Structure on programming MOOCs, Informatics in Education · https://infedu.vu.lt/journal/INFEDU/article/760/file/pdf · 2023 · (T2) · opened
15. Python Programming MOOC 2026, grading and exams, University of Helsinki · https://programming-26.mooc.fi/grading-and-exams · 2026 · (T1) · opened
16. Kim and Ko, A Pedagogical Analysis of Online Coding Tutorials, SIGCSE · https://faculty.washington.edu/ajko/papers/Kim2017CodingTutorialEvaluation.pdf · 2017 · (T2) · opened
17. Lee and Ko, Comparing the Effectiveness of Online Learning Approaches on CS1 Learning Outcomes, ICER · https://faculty.washington.edu/ajko/papers/Lee2015EvaluatingGidget.pdf · 2015 · (T2) · opened
18. Yan, Lee and Ko, Predicting Abandonment in Online Coding Tutorials, VL/HCC · https://faculty.washington.edu/ajko/papers/Yan2017GidgetAbandonment.pdf · 2017 · (T2) · opened
19. Liu and others, Teaching CS50 with AI, SIGCSE · https://cs.harvard.edu/malan/publications/V1fp0567-liu.pdf · 2024 · (T2) · opened
20. Liu and others, Improving AI in CS50, SIGCSE · https://cs.harvard.edu/malan/publications/fp0627-liu.pdf · 2025 · (T2) · opened
21. CS50x syllabus · https://cs50.harvard.edu/x/2026/syllabus/ · 2026 · (T1) · opened
22. Without Guardrails, Generative AI Can Harm Education, Wharton (summary of Bastani and others, PNAS 2025, paper itself not opened) · https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education · 2024 · (T1) · opened
23. How AI assistance impacts the formation of coding skills, Anthropic · https://www.anthropic.com/research/AI-assistance-coding-skills · 2026 · (T4) · opened
24. Kestin and others, AI tutoring outperforms in-class active learning, Scientific Reports · https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/ · 2025 · (T2) · opened
25. Kazemitabaar and others, AI code generators and novice learners, CHI (abstract) · https://arxiv.org/abs/2302.07427 · 2023 · (T2) · opened
25b. Forgetting LeetCode solutions, Blind · https://www.teamblind.com/post/forgetting-leetcode-solutions-xptbzoe4 · 2021 · (T5) · opened
26. Prather and others, The Widening Gap, ICER · https://arxiv.org/html/2405.17739v1 · 2024 · (T2) · opened
26b. I failed 5 coding interviews despite solving 200+ LeetCode problems, dev.to (sells a tool) · https://dev.to/anjandutta/i-failed-5-coding-interviews-despite-solving-200-leetcode-problems-heres-what-fixed-it-4f5c · 2025 · (T5) · opened
27. Guo, Ten Million Users and Ten Years Later: Python Tutor's Design Guidelines, UIST · https://par.nsf.gov/servlets/purl/10309256 · 2021 · (T2) · opened
28. Sibia and others, From Code to Concept: Evaluating Multiple Coordinated Views in Introductory Programming, arXiv preprint · https://arxiv.org/html/2509.26466v1 · 2025 · (T2, preprint, no peer-reviewed venue listed) · opened
29. Gilsing and Hermans, Gradual Programming in Hedy: A First User Study, VL/HCC · https://www.hedy.org/research/Gradual_Programming_in_Hedy_A_First_User_Study_2021.pdf · 2021 · (T2) · opened
30. Kroustalli and Xinogalos, CodeCombat in lower secondary school (abstract) · https://eric.ed.gov/?id=EJ1308871 · 2021 · (T2) · opened
31. CodeCombat assessments · https://blog.codecombat.com/assessments · undated · (T1) · opened
32. futurecoder README · https://raw.githubusercontent.com/alexmojaki/futurecoder/master/README.md · current · (T1) · opened
33. futurecoder · https://futurecoder.io/ · current · (T1) · opened
34. Codecademy low-star reviews, Trustpilot · https://www.trustpilot.com/review/codecademy.com?stars=1&stars=2&stars=3 · 2026 · (T5) · opened
34b. Codecademy reviews, Trustpilot Canada · https://ca.trustpilot.com/review/codecademy.com?page=2 · 2026 · (T5) · opened
35. Request for assistance, a learner finishing Codecademy's Python course, dev.to · https://dev.to/daoistrose/request-for-assistance-30e4 · undated · (T5) · opened
36. Behind the build: Smart Practice, Codecademy · https://www.codecademy.com/resources/blog/behind-the-build-smart-practice/ · 2023 · (T1) · opened
37. Beginner struggle, freeCodeCamp forum · https://forum.freecodecamp.org/t/beginner-struggle/448545 · undated · (T5) · opened
38. Learning from the tutorial but unable to write code myself, Treehouse · https://teamtreehouse.com/community/learning-from-the-tutorial-but-unable-to-write-code-myself · undated · (T5) · opened
39. Christmas gifts from the freeCodeCamp community (curriculum version 10) · https://www.freecodecamp.org/news/christmas-gifts-freecodecamp-community-2025/ · 2025 · (T1) · opened
40. Training Grounds launch, Boot.dev · https://www.boot.dev/blog/news/training-grounds-launch · 2025 · (T1) · opened
41. Hyperskill low-star reviews, Trustpilot · https://uk.trustpilot.com/review/hyperskill.org?stars=1&stars=2&stars=3 · 2024 to 2026 · (T5) · opened
42. Hyperskill projects · https://hyperskill.org/projects · 2026 · (T1) · opened
43. Scrimba reviews, Trustpilot · https://ca.trustpilot.com/review/www.scrimba.com · 2026 · (T5) · opened
44. Brilliant reviews, Trustpilot · https://ca.trustpilot.com/review/brilliant.org · 2026 · (T5) · opened
45. Brilliant review, GameDev Academy (a competitor) · https://gamedevacademy.org/brilliant-review/ · undated · (T5) · opened
46. Mimo reviews, Trustpilot · https://www.trustpilot.com/review/mimo.org?page=2 · 2026 · (T5) · opened
47. SoloLearn reviews, Trustpilot (hearts complaints seen in a search summary) · https://ca.trustpilot.com/review/www.sololearn.com · 2026 · (T5) · opened
48. How this course will work, The Odin Project · https://www.theodinproject.com/lessons/foundations-how-this-course-will-work · current · (T1) · opened
49. FAQ, The Odin Project · https://www.theodinproject.com/faq · current · (T1) · opened
50. Repeat what you've learned, Hyperskill help · https://support.hyperskill.org/hc/en-us/articles/4411355551380-Repeat-what-you-ve-learned-and-how-it-works · undated · (T1) · not opened, search summary only
51. Karnalim and others, Hedy with undergraduates · https://link.springer.com/chapter/10.1007/978-3-031-53022-7_19 · 2024 · (T2) · not opened, search summary only
52. Jordan, MOOC completion rates revisited, IRRODL · https://oro.open.ac.uk/43566 · 2015 · (T2) · not opened, search summary only
53. Moraes and others, Teach Students to Study Using Quizzes, Study Behavior Visualization, and Reflection, ICETC · https://par.nsf.gov/servlets/purl/10544324 · 2023 · (T2) · opened
