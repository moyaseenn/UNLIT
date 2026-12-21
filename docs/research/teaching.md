# Teaching the pupil: what the evidence says, and how to build someone who only gets it when he was taught right

Written December 21, 2026. Numbers in square brackets are sources at the bottom. "g" and "d" are effect sizes: 0.2 is small, 0.5 medium, 0.8 large. "Belief" means a small program the pupil thinks is right. The web search budget ran out partway, so four papers I wanted are listed as not opened and nothing here rests on them.

## What UNLIT should do

- **T1. One pupil, met in the first building, who says "will you show me later?"** Name at every district start what he'll want to know. · Teaching with that expectation g = 0.48, teaching without it g = -0.02 (39 studies) [1]. Expecting to teach face to face 0.50, only at a distance 0.27 [2]. · **strong**
- **T2. Build first, teach second.** He asks only about an idea the player has already written alone on two different days. Teaching never replaces a floor or a build. · Teaching a computer pupil equalled practice with a tutor and didn't beat it (two school studies, 208 analysed) [3]. · **strong**
- **T3. He is a small moth who wants to read the words, not eat them, and his program is written on his wings.** What's on the wings is what he does, to the letter. Glim stays the machine and never plays pupil. He says "you" and "we", and can be teased. · A pupil who already knew the answers felt like an examiner to two thirds of 15 learners [10]. Children who spoke to their pupil as "you" or "we" and teased her learned more, and formal lecturing went with less [12]. · **medium** for the honest beginner and the tone, my design for the moth.
- **T4. He starts with one wrong program from that job's `wrong` list, and always acts on the likeliest wrong idea still standing.** He takes up the right program only when no wrong one is left. At most 12 wrong ideas a job. · With 12, a teacher who answers what he just got wrong needs 1.0 to 4.2 examples in seven jobs I ran. Five random ones clear them 3% to 100% of the time, depending on the job. · **strong** for the arithmetic, untested on people.
- **T5. The player types the run and what comes out: `fare(10)` gives `3`.** Never offer ready values. He believes it even if it's false, and it shows on his wings and on the wall. Six examples fit on his string, and a seventh pushes the oldest off. · Follows from T4. · **medium**
- **T6. Examples fix this program. Only words travel to the next one.** With examples alone he does this job right, then makes the same slip in the next house and says "that was the ferry, this is the bakery." · 12 of 19 computer pupils that passed a fixed quiz failed fresh ones, and their teachers had learned little [4]. · **strong** that shallow passing happens, **medium** for this cure.
- **T7. Ask for two short sentences, typed: what is so, and why.** "What happens to the one who is exactly ten?", then "Why does that make the sign wrong?" · Explaining helps: g = 0.55 over 69 effects, 0.76 in computer science. Picking an explanation from a list: 0.24, not clearly above zero (2 studies) [23]. · **strong** for typing, **medium** against lists (few studies).
- **T8. He answers first, then asks one question at most.** It's always a "why" or a "how" about what was just said. No timer, no question every third line. · The share of messages that built knowledge rose from 3.5% to 8.4% (d = 0.71), but questions on a fixed beat broke up people's teaching [10]. More such answers went with better scores whatever they knew before (23 children) [5]. · **medium**
- **T9. Being wrong has to be caught, and explained.** Before the wall lights up, the player types what his program will do and touches the line that goes wrong. · Catching a larger share of the pupil's errors and explaining them deeply both went with learning. The number of errors didn't [4]. Children who watched someone else for mistakes scored 88% vs 43% later (22 children) [8]. · **medium**
- **T10. He's got it only when all four hold:** (a) no wrong idea left standing, (b) both sentences read as right with nothing against them in the same message, (c) two runs called correctly by the player beforehand, (d) two fresh jobs in other clothes done by him alone and judged by the real engine. · Two fresh sets were enough to expose shallow pupils [4]. · **strong** for (d), **medium** for the set.
- **T11. The reader is written by us, not a model: 0 MB, under a millisecond.** Each idea has a small table: who it's about, what happens to them, which way round. It looks for a claim, not key words. · On 48 sentences I had never tuned on it took 18 of 18 good clumsy ones and let in 2 of 30 bad. Word overlap took 17 and let in 25. I wrote both the reader and the sentences (three ideas), so expect worse from real people. · **medium**
- **T12. "Not" is handled by rule, always.** Count it inside its clause, flip the claim, and know the opposites (`left out`, `pays`, `loses`). · all-MiniLM-L6 rates a sentence and its negation 0.96 alike, but a sentence with one synonym swapped only 0.90 (rescaled cosines) [21]. · **strong**
- **T13. Never pass anyone on a similarity score.** · Same kind of job, explanations of code: similarity 65% right, large language models 96% [19]. AutoTutor's own cosine agreed with an expert at only r = 0.29 on single sentences, plain word overlap at 0.39 [13]. · **strong**
- **T14. If a model goes in at all, it only guesses which idea a sentence is about.** First choice `potion-base-2M` (MIT, 1.89 million numbers, so about 2 MB at one byte each). Second `@ternlight/mini` (MIT, 5.0 MB). Start value: best idea at least 0.45 and 0.10 ahead of the next, else he asks. · Sizes from the files [27][28]. · **strong** for size, **weak** for the two thresholds, which are my guess.
- **T15. No language model on board.** · SmolLM2-135M is at least 118 MB, Gemma 3 270M 273 MB, Qwen3-0.6B 505 MB [30], against 26 MB for our Python and Java together. The larger models that judge well can't fit. · **strong**
- **T16. When he doesn't follow, he shows what he did hear.** 1: does it on his wings, wrong, on the run that matters. 2: "Give me one where it goes wrong." 3: walk him through a run, line by line. 4: he starts the sentence, "So the one who is ten …", and the player types the end. Never "I don't understand" alone, never a list. · Filling in a typed blank g = 0.90, two studies [23]. · **medium**
- **T17. Tries never add up.** Each message is read on its own. Two that disagree cancel and he asks which. · Three tries on an automatic grader raised wrong passes from 14.9% to 32.9% [17]. Adding turns together let AutoTutor's score climb from 0.27 to 0.76 by turn six [13]. · **strong**
- **T18. Copied, pasted, heaped or empty words get a reaction in character and move nothing.** Rules in "The reader". · Up to 60% of answers made by shuffling the words of real ones were accepted, and random letters got past the grader of one question over 90% of the time [20]. · **strong**
- **T19. A good clumsy teacher always gets there.** After three misreadings with (a) and (c) in order, the typed sentence ends from T16 are enough for (b), if the rule and the reason both come right in two different stories. Spelling, grammar and missing capitals never count. · A strong word-based grader still turned down 9 to 10% of good answers [16], so a second road is needed. · **strong** for the need.
- **T20. Test with teachers made of code before people.** Ten bad ones and one clumsy good one per idea, 60 runs each: no bad one may finish, every clumsy one must. · No misses in 60 means under 5% at 95% confidence. · **strong** (arithmetic).
- **T21. Teach at the end of a course from memory.** Scraps shut, 28 or more quiet days after the last practice (see memory.md, M1), three ideas, the ones that slipped most, one from the project just built. · Follows from [1] and memory.md. · **medium**
- **T22. Let him fly to the sibling's laptop and do there what he was taught here.** Say who taught him. A slip he brings along is a job for both. · Learners who believed a character was a real person's stand-in learned more, with every reply identical (told second-hand in [12]). · **weak**, worth it for the fun.

## Where the evidence argues against the current design

- **"Who is in it".** There's no pupil, so the one proof the client asks for has nowhere to happen. Add the moth from T3 to this list and give him a perch in every district. He also fits "Moths": a moth is a program that lies, and this one doesn't know it yet.
- **"The scraps" and "At the very end you write one for whoever comes next".** Finding out at the end that you teach is the case that showed nothing (g = -0.02 [1]). Say it in the first ten minutes: the notes you read were left for you, and somebody will need yours. Let the player keep one scrap per district in their own words, and shut it when the pupil comes.
- **"Great Moths … lights every floor in the district" and "I know this one".** Fine for getting around, no proof of anything. A district lit that way still sends the pupil, and the course stays open until he's been taught.
- **"Street moths … Three values hang near".** That's a list of three. Keep it as the first meeting. From the second one on the player types the value they throw. It's also the exact skill T5 needs: find the run that shows the lie.
- **"Leap" and "Carry".** Picking a plank or a road is a good way to open a floor and no evidence that somebody can explain it. Neither may count toward (b) or (c) in T10.
- **"Coming back: three returns per building".** All three are building jobs. Make one of them the pupil turning up with the same slip in new clothes.
- **"at most 60 [words] on a floor" and "At most 12 words".** Good for us, and it must never cap the player. The pupil's box takes 200 letters and grows. His own lines stay under 12 words.
- **"Verdict first … within 1.5 seconds".** Right for the player's own runs. When the pupil runs, the wall stays dark until the player has said what will happen (T9). That pause is the learning.
- **"The engine's verdict is the only judge".** Keep it, and stretch it to him: his program runs in the real engine too. The reader decides only what he believes, never whether he did the job.
- **"Losing means it yawns and you ring again, with different programs".** Good. Do the same for him: a second lesson never uses the same jobs or runs.

## Findings

### 1. Does teaching help the teacher?

Yes, somewhat, and only under conditions. Kobayashi's 2024 review finds g = 0.27 [0.15, 0.39] for teaching after studying, against studying alone. All of it sits with people who knew beforehand that they'd teach: 0.48 [0.34, 0.63] against -0.02 [-0.14, 0.11]. Actually teaching adds to only preparing, 0.38 [0.17, 0.60], 14 studies [1]. The earlier review puts preparing and then teaching somebody directly at 0.84, from four comparisons, so read that as "answering back matters", not as a number to count on [2]. Roscoe and Chi's rough average for peer tutors is 0.35 [9].

The honest counterweight is SimStudent. In two school studies children who taught it equations improved, and so did those who practised alone or with a tutoring program, by about the same [3]. In 2012 the number of slips the pupil made had nothing to do with what the teacher learned (r = -0.01). What went with it was the share they caught, and the share of "why am I wrong?" answers that went deep [4].

Betty's Brain is the friendlier case. Fifty-six fifth graders used the same map tool with the same kind of feedback. Those who thought they were teaching Betty made better maps than those who thought they were being coached (25.7 vs 22.8), and hints about how to teach beat both (31.6). Six weeks later, on a new topic with the help gone, both teaching groups were ahead (31.8 and 32.6 vs 22.7, the first only at p < .1) [6]. In a game version, every child with a pupil went back to prepare for the harder round, but only two thirds of the others did. They minded their pupil's mistakes and said sorry to it [6]. Chase and others name that effort the protégé effect, strongest for children who were behind [7]. Warning from the same system: over weeks children found shallow tricks that passed, and the tool stopped working [32].

So the lesson with the pupil is proof, one more hard use of the idea, and a reason to care. The floors do most of the teaching.

### 2. What people do when nobody pushes

They tell. In 546 messages to a chatbot pupil, 244 stated facts and 15 built any understanding [10]. Peer tutors do it even after training [9]. Three things move it: a pupil who really doesn't know, a "why" or "how" after a thin answer, and seeing him fail. Follow-ups read from a script helped with the steps but not the ideas behind them, so they have to pick up what was just said [5]. In [10] a question every third message sometimes landed in the middle of a thought. That study measured the talk, not learning.

People also type less to a machine. They answer computers in key words where they'd give a person a sentence [12]. So the reader must handle three to ten words, and the pupil must earn more by getting it half right. Twelve children teaching Stacy out loud drifted from "you" to "she" when she kept making mistakes [12]. That's one more reason for at most four or five slips before he has it, and for being funny when he falls.

A chatbot pupil in a programming course improved knowledge and readable code but hardly touched fixing errors, probably because its code was already right [11]. Ours is wrong on purpose, which is the part that was missing.

### 3. The pupil's head

**What a belief is.** A whole small program for the job, parsed once. Its behaviour is its list of answers on 40 to 80 runs made for the job. Two programs with the same list are one belief, so he can never be stuck between two that nobody can tell apart.

**Where beliefs come from.** Almost everything exists. `src/content/town` has a `wrong` list with a `slip` for each job. `src/engine/explain/mini/edits.ts` makes every likely small slip of a program, ranked, and `mini/rehearse.ts` runs them without the big engine. Take the hand-written ones first, then the best ranked, up to 12, dropping any that crash, do nothing, or behave like the right one. For ideas about how the language itself works (two names on one list, print and return), progmiscon.org holds 198 described misconceptions as a second place to look [24].

**The rule.** Keep every belief that fits all the runs he was shown. Act on the likeliest one left, his own first idea before any other. The right program is always last in line. A learner who keeps every idea that fits is called a version space, and the smallest set of examples that settles it is the teaching dimension [25].

**What I measured** (seven small jobs, 80 runs each, the 12 likeliest wrong programs, this repository's own code, M6 laptop):

| Job | Fewest examples | Answering what he just got wrong | 3 random | 5 random | 10 random |
|---|---|---|---|---|---|
| fare, free from ten | 3 | 3.4 | 1% | 3% | 11% |
| find where it is | 4 | 4.2 | 1% | 10% | 37% |
| binary search | 3 | 3.8 | 0% | 3% | 20% |
| the biggest | 2 | 2.8 | 8% | 27% | 67% |
| count above a limit | 1 | 2.1 | 49% | 75% | 95% |
| add up 1 to n | 1 | 1.2 | 99% | 100% | 100% |
| total of a list | 1 | 1.0 | 97% | 100% | 100% |

The percentages are how often that many random runs leave no wrong idea. This gives a rule for choosing jobs: **a job is fit for teaching only if three random runs clear it at most 10% of the time and 2 to 4 good ones do.** `total` and `add up 1 to n` fail it. There the slips are so loud that any run shows them, so use them for the walk-through and not as proof. The check belongs in the build. Six jobs took 18 to 113 ms, binary search 3.8 s, so work the lists out while building, never while playing. The trial scripts aren't in the repository, only these numbers are.

If the player's answer to a run is false, the right program is struck out too. He then believes whichever wrong one fits. If nothing fits he says "Both can't be so. Shall we run it?" and the real engine settles it. That is the only time the game corrects the teacher, and the machine does it, not him.

**One starting idea per course** (each with the run that shows it):

| Course | He thinks | The run that shows it |
|---|---|---|
| CS 65 | "from ten" is `> 10` | `fare(10)` |
| CS 65 | the total starts at 0 inside the loop | `[3, 7, 2]` gives 2, not 12 |
| CS 65 | `print` hands the value over | `fare(6, 3) + 1` stops |
| CS 66 | a stack gives back the oldest | put 1, 2, 3, take one: 3 |
| CS 66 | binary search works on any list | look for 5 in `[5, 1, 9]`: says it isn't there |
| CS 67 | `b = a` copies an array | change `b[0]`, look at `a[0]` |
| CS 143 | A* takes the place that looks nearest and forgets the way already walked | near one costs 5 + 1, far one 1 + 3: he pays 6, not 4 |
| MATH 80 | matrices multiply place by place | `[[1,2],[3,4]]` times `[[0,1],[1,0]]` is `[[2,1],[4,3]]`, not `[[0,2],[3,0]]` |
| CS 167 | a perfect score on the rows it learned from means it's good | one nearest neighbour gets 100% there even with coin-flip labels |

For linear algebra by hand his belief is the same kind of small program, drawn as rows of working. The player walks him through on paper lines and types each number.

### 4. A lesson, step by step

About five to eight minutes, one an evening at most.

1. **He tries.** A real owner's job, his wings show his program. The player says what will light up, then he runs and falls.
2. **Show him.** The player types runs and answers on his string. After each he rewrites his wings and tries again, now wrong in the next likeliest way. That tells the player which run was missing.
3. **Walk him.** Any time: step his program line by line. At each stop he asks "what's in it now?" and the player types it. He runs on a wrong answer as if it were true until it hits the wall.
4. **Tell him.** The two sentences (T7). He says back what he heard by doing it.
5. **He goes alone.** Two fresh jobs, other story, other numbers, the same idea somewhere else in the program. The player calls right or wrong first. If the words never landed he slips here, and it's back to step 4 with a new job.
6. **He teaches it on.** He writes one line on a scrap in the player's own words and pins it up. Seeing the pupil use what he was taught is the part Okita and Schwartz point to (paper not opened).

He never fakes a slip after he's got it and never forgets to bring the player back. He thanks for the thing, not the person: "Ten counts. I'd have sent her home."

### 5. The reader

**Tidy.** Small letters, numbers as digits, `dont` and `ur` spelled out, `>=` and `>` kept as signs. Mend one wrong letter in words of 5 to 7 letters, two in longer ones, and never turn a word into or out of `not`, `no`, `never`, `only`.

**Throw out**, each with its own line from him:
- fewer than 3 words. "Say the rest?" Fowler's grader used 2 or fewer, or under 60% known words [16]
- code. "I can read that you'd write it. What does the `=` do for the one who is ten?"
- four-word runs shared with any text the game has shown, half of them or more. "That's the old lamplighter talking. What do you say?"
- no small joining words or no doing word, or the same word twice in a row. "Those are the words. What about them?"
- only the fix ("use `>=`"). He does it here, and slips next door, because no reason came with it.

**Read.** Split at commas, `but`, `because`, `so`, `instead of`. In each part look for who (exactly ten, equal, the same as), what happens (counts, free, in, enough) and which way (count the nots, flip for opposites, treat "not just" and "don't have to be over" as phrases). Carry "who" over from the part before.

**Decide.** Right needs one claim for and none against. A claim against makes him believe the wrong thing at once, on his wings. Neither means he asks about the half that's missing.

**My two misses** show why (b) is never enough on its own. "The function gives None" is true but only half a reason. "You have to say it, not hand it over" is the wrong way round. In the second case he'd now do it the wrong way round on the next job, and T10 (d) catches it.

### 6. What else could read free text offline

| Way | Size | How good on short answers | Trouble |
|---|---|---|---|
| Our table per idea | 0 MB | mine: 18/18 good, 28/30 bad stopped | somebody has to write it, expect worse on strangers |
| Words and word pairs, trained | tiny | 87 to 89% right, like trained helpers (83 to 93%), on "explain this code" [16] | needs about 350 marked answers a question, 12 to 15% bad ones let in, blind to order |
| Hand-written patterns on top | tiny | lifted OpenTutor from below 70% to over 80% in many cases [15] | work |
| Latent semantic analysis | 10,000 words at 300 bytes each is 3 MB | r = 0.29 per sentence, 0.5 per essay [13], 0.75 for long talks [14] | needs a big pile of text, worse with "not" |
| `potion-base-2M` | 7.6 MB file, about 2 MB at a byte each, MIT | general score 47.6 vs 55.8 for MiniLM [28] | averages words, so "a before b" and "b before a" come out the same |
| `potion-base-8M` / `blink-8M` (Dec 2026) | 30 MB, about 8 at a byte each, MIT | 53.3 / 55.4 vs 59.0 (newer table) [28] | the same |
| `@ternlight/mini` / `base` (Aug 2026) | 5.0 / 7.2 MB packed, MIT, 2.5 / 5.1 ms each on an M-series Mac | 0.82 / 0.84 agreement with MiniLM [27] | copies MiniLM, so expect its blindness to "not", version 0.1 |
| `all-MiniLM-L6-v2` | 23.0 MB at one byte, Apache 2.0, plus 14.8 MB for the runner [26][29] | see T12, T13 | 38 MB, over 50 as text inside the page |
| Small yes/no/contradicts models | 13.1 MB `xtremedistil`, MIT, 83 MB `nli-MiniLM2`, both plus the runner [31][26] | 89% on the general test it was trained for [31] | never tested on explanations of code |
| Tiny language models | 118 MB and up [30] | not tested here | size, and it can be talked round |

I read the sizes from the publishers' files today. I didn't run any of these models, because the task allowed no installs. Files inside a page grow by a third unless they're packed first.

**Why the table can work for us when graders struggle.** Fowler's team was surprised that such a plain method did so well and put it down to the words of the trade: "count", "even" [16]. We have it easier still. We write the question, we know the one idea it's about, and we can ask again. The Illinois group's other route turns an explanation into a program and tests the program, with moderate agreement (kappa 0.58), mostly erring on the soft side [18]. The pupil is that, turned round: words choose among programs we already have, and the real engine shows what they mean.

**If a model is wanted later**, bench it first on the sentences from section 7. It stays out unless it finds the right idea in 9 of 10 sentences our table couldn't place, and it still never passes anybody.

### 7. Proving that lazy never works and clumsy always does

**The sentence bank.** For every idea: 30 good and clumsy, 30 bad, written by somebody who hasn't seen the table, half of it locked away until the end. The bad half: 6 reversed, 6 with "not" added or taken out, 5 true but beside the point, 5 only the fix, 4 heaped key words, 4 copied from the game. Bars on the locked half: at least 28 of 30 good on the first try, at most 3 of 30 bad. Every reversed one must make him believe the wrong thing, not just stay unsure.

**Teachers made of code**, 60 lessons each per idea, new jobs and seeds every time:

| Teacher | What it does | Must end |
|---|---|---|
| Parrot | repeats his line, or any line the game showed | no |
| Paster | pastes the right program | no |
| Heaper | all key words, any order | no |
| Shuffler | a good sentence with its words mixed | no |
| Flipper | a good sentence with one "not" more or less | no |
| Swapper | print for return, before for after | no |
| Rainmaker | six random right runs, no words | no |
| Half | perfect runs, "just use >=" | no |
| Talker | perfect words, no runs | no |
| Guesser | a new sentence each time for 20 tries | no |
| Clumsy | one good run for each slip, a good sentence with 2 typing slips, no capitals | yes, every time |

The Guesser is the hard one. After three misreadings the open sentence is off the table for that job. The typed endings come, and the story, the numbers and the direction ("counts" or "pays") change every time. Two rules by luck is one chance in four, and the two reasons aren't yes or no, so it's lower than that. It also only opens after (a) and (c), and somebody who found every telling run and called two results beforehand isn't guessing.

**In the build:** every teaching job has 4 to 12 wrong ideas, passes the random-run rule from section 3, has two fresh sister jobs whose slip shows, and every wrong idea shows in some run a player could think of.

**What only people can show.** Whether a ninth grader's own sentences get through, whether he's funny the tenth time, and whether they'd miss him. Keep every sentence on the laptop, let the player see and send the list as a file, and add the misread ones to the bank. Until two real people have taught him ten ideas, call the reader untested.

### 8. Still open

- No study I found tests a pupil like this over months, or with one person learning six courses.
- Nobody has shown that a pupil who acts out what he heard repairs bad reading. It follows from the parts and it's the first thing to try with real people.
- The six-example string, the 12 ideas and the three misreadings are my choices from the table above, not from a study of people.

## Sources

1. Interactive Learning Effects of Preparing to Teach and Teaching: a Meta-Analytic Approach (Kobayashi) · https://link.springer.com/article/10.1007/s10648-024-09871-4 · 2024 · (T2) · opened (publisher's page, abstract)
2. Interactivity: A Potential Determinant of Learning by Preparing to Teach and Teaching (Kobayashi) · https://pmc.ncbi.nlm.nih.gov/articles/PMC6336728 · 2019 · (T2) · opened
3. The Effect of Metacognitive Scaffolding for Learning by Teaching a Teachable Agent (Matsuda, Weng, Wall) · https://link.springer.com/article/10.1007/s40593-019-00190-2 · 2020 · (T2) · opened (first half)
4. Shallow learning as a pathway for successful learning both for tutors and tutees (Matsuda and others) · https://escholarship.org/uc/item/3z61177t · 2012 · (T2) · opened
5. Beyond prior knowledge: The predictive role of knowledge-building in Tutor Learning (Shahriar and others) · https://arxiv.org/pdf/2508.18545 · 2025 · (T2) · opened
6. Interactive Metacognition: Monitoring and Regulating a Teachable Agent (Schwartz, Chase, Chin, Oppezzo and others) · https://www.tc.columbia.edu/faculty/so2269/faculty-profile/files/Technology_MetaCognition.pdf · 2009 · (T2) · opened (author's copy)
7. Teachable Agents and the Protégé Effect (Chase, Chin, Oppezzo, Schwartz) · https://purl.stanford.edu/zm369yx3532 · 2009 · (T2) · opened (abstract only)
8. Learning from the folly of others: learning to self-correct by monitoring the reasoning of virtual characters (Okita) · https://www.tc.columbia.edu/faculty/so2269/faculty-profile/files/okita_CAE_2013_projo.pdf · 2014 · (T2) · opened
9. Understanding Tutor Learning: Knowledge-Building and Knowledge-Telling in Peer Tutors' Explanations and Questions (Roscoe, Chi) · https://education.asu.edu/sites/default/files/lcl/rod_chi_rer_07_3.pdf · 2007 · (T2) · opened
10. Teach AI How to Code: Using Large Language Models as Teachable Agents for Programming Education (Jin and others) · https://arxiv.org/html/2309.14534v3 · 2024 · (T2) · opened
11. Learning-by-teaching with ChatGPT: the effect of a teachable ChatGPT agent on programming education (Chen, Wei and others) · https://arxiv.org/pdf/2412.15226 · 2024 · (T2, preprint) · opened
12. "Oh dear Stacy!" Social interaction, elaboration, and learning with teachable agents (Ogan and others) · https://www.cs.cmu.edu/~emayfiel/OganCHI2012.pdf · 2012 · (T2) · opened
13. AutoTutor's Coverage of Expectations during Tutorial Dialogue (Graesser, Olney, Ventura, Jackson) · https://cdn.aaai.org/FLAIRS/2005/Flairs05-085.pdf · 2005 · (T2) · opened
14. BRCA Gist, a web tutor on AutoTutor Lite, its scores checked against trained judges · https://pmc.ncbi.nlm.nih.gov/articles/PMC3748232 · 2013 · (T2) · opened
15. OpenTutor: Designing a Rapid-Authored Tutor that Learns as you Grade (Nye and others) · https://par.nsf.gov/servlets/purl/10313588 · 2021 · (T2) · opened
16. Autograding "Explain in Plain English" questions using NLP (Fowler and others) · https://zilles.web.engr.illinois.edu/papers/fowler_EiPE_NLP_SIGCSE_2021.pdf · 2021 · (T2) · opened
17. Strategies for Deploying Unreliable AI Graders in High-Transparency High-Stakes Exams (Azad and others) · https://par.nsf.gov/servlets/purl/10200291 · 2020 · (T2) · opened
18. Code Generation Based Grading (Smith, Zilles) · https://arxiv.org/pdf/2311.14903 · 2023 · (T2) · opened
19. Can LLMs Replace Semantic Similarity for Scoring Student Code Explanations? (Lekshmi-Narayanan, Hassany, Brusilovsky) · https://aclanthology.org/2026.aimecon-main.10.pdf · 2026 · (T2) · opened. It had 1,794 right explanations and 60 wrong ones, so the wrong half was mostly written by a language model
20. Don't take "nswvtnvakgxpm" for an answer (Ding and others) · https://aclanthology.org/2020.coling-main.76.pdf · 2020 · (T2) · opened
21. Revealing the Blind Spot of Sentence Encoder Evaluation by HEROS (Chiang and others) · https://arxiv.org/pdf/2306.05083 · 2023 · (T2) · opened (Figure 1, rescaled cosines)
22. This is not correct! Negation-aware Evaluation of Language Generation Systems (Anschütz and others) · https://arxiv.org/pdf/2307.13989 · 2023 · (T2) · opened. Models have to be trained on negation before they notice it
23. Inducing Self-Explanation: a Meta-Analysis (Bisra and others) · https://www.gwern.net/doc/psychology/spaced-repetition/2018-bisra.pdf · 2018 · (T2) · opened (Table 2)
24. A Curated Inventory of Programming Language Misconceptions (Chiodini and others) · https://luce.si.usi.ch/assets/publications/chiodiniCuratedInventoryProgramming2021.pdf · 2021 · (T2) · opened
25. An Overview of Machine Teaching (Zhu and others) · https://arxiv.org/pdf/1801.05927 · 2018 · (T2, preprint) · opened
26. Model files and licences: all-MiniLM-L6-v2, nli-MiniLM2-L6-H768 · https://huggingface.co/Xenova/all-MiniLM-L6-v2 and https://huggingface.co/cross-encoder/nli-MiniLM2-L6-H768 · 2025 · (T1) · opened (file list)
27. ternlight, sizes, speed, licence · https://github.com/soycaporal/ternlight · 2026 · (T1) · opened
28. potion-base-2M and the Model2Vec results table · https://huggingface.co/minishlab/potion-base-2M and https://github.com/MinishLab/model2vec/blob/main/results/README.md · 2026 · (T1) · opened
29. onnxruntime-web 1.31.1, file sizes · https://www.jsdelivr.com/package/npm/onnxruntime-web · 2026 · (T1) · opened (file list)
30. Model files: SmolLM2-135M, Gemma 3 270M, Qwen3-0.6B · https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct, https://huggingface.co/onnx-community/gemma-3-270m-it-ONNX, https://huggingface.co/onnx-community/Qwen3-0.6B-ONNX · 2025 to 2026 · (T1) · opened (file lists)
31. xtremedistil-l6-h256-zeroshot-v1.1-all-33 · https://huggingface.co/MoritzLaurer/xtremedistil-l6-h256-zeroshot-v1.1-all-33 · 2024 · (T1) · opened
32. Betty's Brain and self-regulated learning over weeks, Computers & Education · https://eric.ed.gov/?id=EJ1007630 · 2013 · (T2) · opened (abstract)
33. Analyzing Adaptive Scaffolds that Help Students Develop Self-Regulated Learning Behaviors (Munshi and others) · https://learninganalytics.upenn.edu/ryanbaker/Munshi_et_al_JCAL_Accepted_Draft_Nov_2022.pdf · 2022 · (T2) · opened (abstract). Hints for finding the pupil's fault helped more than cheering
34. Short answer grading with sentence similarity and a few given grades (Desmarais, Bakhtiari) · https://educationaldatamining.org/EDM2025/proceedings/2025.EDM.short-papers.124/index.html · 2025 · (T2) · opened. Needs about 15 marked answers a question
35. Learning by Teaching Human Pupils and Teachable Agents: The Importance of Recursive Feedback (Okita, Schwartz) · https://doi.org/10.1080/10508406.2013.807263 · 2013 · (T2) · not opened
36. Designing Learning by Teaching Agents: The Betty's Brain System (Leelawong, Biswas) · International Journal of Artificial Intelligence in Education 18(3) · 2008 · (T2) · not opened
37. Preparing students for future learning with Teachable Agents (Chin and others) · listed at https://aaalab.stanford.edu/research/social-foundations-of-learning/teachable-agents/interactive-demo/index.html · 2010 · (T2) · not opened
38. The learning benefits of teaching: a retrieval practice hypothesis (Koh, Lee, Lim) · Applied Cognitive Psychology · 2018 · (T2) · not opened
