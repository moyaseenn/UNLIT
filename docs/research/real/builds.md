# The big programs (builds)

Looked up Monday, December 21, 2026, 10:45 PM to midnight, by the builder. It goes on from `docs/research/novices.md` (N1 to N22), nothing in there was looked up twice. Every number was read in the paper or the article itself.

A build is a whole program on an empty page. The question was: **how do people really get from filling gaps to that page, why do they give up there, and what stops them from giving up?**

## What happens in real life

1. **The worst moment is not an error. It's the empty page.** 214 students at three universities were asked when they feel bad at programming. Not knowing how to start: **84 percent**. Not understanding the job: 79. An error message you can't read: 62. Stopping to plan: only 15 to 18. Half of them believe that real programmers never have trouble starting ([Gorson & O'Rourke 2020](https://par.nsf.gov/servlets/purl/10215920)).
2. **People quit when they have no next move left.** 20 students kept a diary through one homework. 12 of 19 put it off, waited for a helper or gave up, and 8 of the 11 who had stopped only went on once somebody sat beside them. The ones who kept going weren't cleverer. They had moves: plan, start with one small piece, find the fault step by step ([Li and others 2024](https://par.nsf.gov/servlets/purl/10549632)).
3. **Small goals with names that light up while you work.** 25 high-school students: time spent stuck went from 22.6 to **3.6 percent**, goals reached from 81 to 94.5. Afterwards, without any help, 73 percent against 48 ([Marwan and others 2020](https://isnap.csc.ncsu.edu/home/public/papers/MarwanICER2020.pdf), small group, the last two just miss being certain).
4. **Teaching the moves works in one hour.** 48 high-school students, two weeks. Half got one hour about the stages of solving something, a sheet of paper, and helpers who first ask "what's the job, what did you try, which stage are you in?". 44 percent of them built things of their own on top, against 17 ([Loksa and others 2016](https://faculty.washington.edu/ajko/papers/Loksa2016ProgrammingProblemSolving.pdf)).
5. **By hand first.** Duke teaches seven steps, and four come before any code: do one example yourself, write down exactly what you did, make it work for every example, try it by hand. People get stuck at step 2, because "I just did it" ([Hilton and others](https://adhilton.pratt.duke.edu/sites/adhilton.pratt.duke.edu/files/u37/iticse-7steps.pdf)).
6. **Puzzle pieces before the empty page.** Putting lines in order beat reading a guide by 26 percent on new jobs, in 23 percent less time ([Harms and others 2015](https://kharms.infosci.cornell.edu/downloads/harmsk-vlhcc-2015.pdf)). As help you can call while stuck they save 19 percent of the time and change nothing in the test afterwards ([Hou and others 2022](https://par.nsf.gov/servlets/purl/10432947)). So they're a crutch for the start, not proof of anything.
7. **Finished doesn't mean understood.** One student in three couldn't explain the working program they had just written ([Lehtinen and others 2021](https://arxiv.org/pdf/2104.06710)). A wish that changes afterwards shows it at once.
8. **You love what you finished building, and only then.** People paid $0.78 for the box they put together and $0.48 for the same box ready-made. Left unfinished or taken apart again, the extra was gone ([Norton and others 2012](https://dash.harvard.edu/handle/1/12136084)).
9. **Something half done pulls you back** in about 67 of 100 cases, where chance would be 50 ([Ghibellini & Meier 2025](https://www.nature.com/articles/s41599-025-05000-w)). So a build may take several evenings, as long as you can see where you stopped.

## How the best do it

- **Berkeley's first project, Hog** ([fall 2026 page](https://cs61a.org/fa26/projects/hog/)): one dice game in about eleven small problems. For each one you **first type what will come out**, only then does it test your code. First with dice that always fall the same, then with real luck.
- **Nintendo's Game Builder Garage**: seven guided builds, the smallest takes about 40 minutes, the biggest an hour and a half, with small repair puzzles between them. The game lights up the button to press the first time you do something, and later only says it in a few words ([Nintendo Life](https://nintendolife.com/reviews/nintendo-switch/game_builder_garage)). Then comes an empty screen, and after about ten hours of lessons a tester still found it hard to work out how to do certain things ([VGC](https://videogameschronicle.com/review/game-builder-garage)). *For us:* the step from guided to empty has to be small and has to come early, not at the end.
- **A Mario level** shows its idea where falling costs nothing, takes the net away, builds something bigger out of the same thing, and then mixes it with something nasty ([Kotaku](https://kotaku.com/what-made-super-mario-3d-world-so-great-1691916400), about Mark Brown's film on Koichi Hayashida). *For us:* the wishes of a build go in the same order, and the third one bites back.

## What we do with it

| | Parrot | Stair Organ | Safe | Jukebox | Moth | the last one |
|---|---|---|---|---|---|---|
| lines | about 17 | 35 | 60 | 95 | 105 | 60 and more |
| who cuts it into pieces | the owner | the owner | half, half | you | you | you |
| who names the functions | (none yet) | you | you | you | you | you |
| help on request | all of it | all of it | all of it | all but the first piece | only what broke | none |
| after it works | a wish changes | one breaks, a wish changes | the same | the same | the same | the same, and you find it alone |

1. **The page is empty from the first build on, never the player.** One wish of the owner stands next to it at a time, in one sentence, with its name (1, 3).
2. **You say first what will come out** for tonight's numbers, by typing it, before you write (N11, 5, Hog). Wrong is fine. It's kept beside what really came.
3. **It runs after every wish, and the thing in the town does what your program says, right then** (N3, 8).
4. **There's always a next move.** Stuck? gives, one after the other: what broke and on which night, what a person would do by hand on that night, which house of this street had the idea, then the smallest first line. It never gives the program (2, 4). A finished program of somebody else, for another job, comes last.
5. **A wish that breaks an old one**, from the first build on (N16), and **a wish that changes** at the end (7).
6. **You can leave in the middle.** Everything typed stays, the owner says how far you are, and the thing in the street is half alive so that you see it from outside (9).
7. **Nothing is asked that no house on the way has shown.** `tools/words/shown.mts` reads every program in the houses that are really on the road and says what a build needs that none of them had.
8. **It counts as built alone** only without the finished program at the end of the help. Everything else in the help is allowed (N22). The last build has no help at all.

## Where we leave real life on purpose

- Real projects have one big list of tests at the end. Ours answers after every run, with the first night that broke, because waiting is where beginners stop.
- Nobody in a real course sees their homework living at the end of the street. That's the whole point of ours.

## How a build is made (for whoever makes the next one)

Five places, all named after the build. `build-65-2` stands at the end of the second street of CS 65, `build-66-1` after the first of CS 66.

| what | where | the parrot as an example |
|---|---|---|
| the program: owner, wishes, hints, answers, wrong programs | `src/content/builds/<name>.ts` as `build: BuildPlan` (types in `src/content/build.ts`), one line in `builds/index.ts` | `quay.ts` |
| the thing in the street | `src/world/sites/<id>.ts`, one line in `sites/index.ts` | `build-65-1.ts` |
| its name on the map of skills | `src/content/skills/cs65.ts`, the street's `build` | |
| the owner's two calls in the street, eight words each | `src/game/calls.ts`: without this line nobody calls anybody to it | `build-65-1` |
| the page about the real thing | `docs/research/real/` | `scales.md`, `parrot.md` |

**A wish** has a `name` (12 letters at most, it's painted on a slat), what the owner `says` (16 words), the `job` for Glim to repeat, and a `test`, which runs the program on as many nights as it likes and gives back the first one that broke (`each(run, nights, (run, night) => ...)`). `guess` is asked before anything gets written, `from` names the house that had the idea, the first `help` is always a question, `bit` is a few lines nobody has shown in that shape yet, `show` are the nights the street sees when the piece is done. `change` is the owner's change of heart, `drops` the wishes it replaces. Behind the `from` stands what it is about: `has` finds the line in the player's own old program, `idea` says what it does there in one sentence, `code` is what they see when their program never had it.

More wishes than the screen has room for are no trouble: the first ones share one slat ("The first 9"), and it shows the name of the one that broke.

**A wrong program** in `wrong` says which wish it breaks (`wish`) and how (`slip`). When a line only stands in the wrong place, `turn` is the number of the line he should point at: he moves every line one step in and out by himself, tries it, and says which one never got its turn and because of what (`src/stage/turn.ts`). `builds.mts` tells you when he points at another line, or at one although nothing is misplaced.

**A program that listens** gets a visitor: `talks.next(lines, said, piece)` gives what somebody types next, for the newest piece it can do. A pair among tonight's values is written as `{ '()': ['Soup', 72] }`.

**A thing** (`Thing` in `src/world/sites/site.ts`) does what the program prints: `night(values)` hangs tonight's numbers on it, `begin` waits until everything lies still, `line(text, n)` does the n-th line and comes back when that's done, `end` closes. `o.rest(seconds)` is the only clock it may wait on, because that one goes faster when somebody is in a hurry. `lens` is the camera beside the board, `keep` what no words may cover, `low` hangs its words under its chin and says how many lines at once, `atOnce` says how many lines lie on its paper at once (five, or fewer where there's little room beside its head), `speaks` tells it that its words hang next to it. When what talks has a face, `face` says where its middle is and how big it is, then its words hang beside its mouth and never lie on it. Painted things that move are made with `piece` and `heap`.

**Before it goes in:** `tools/words/builds.mts <id> --say` (every wish holds for all answers and breaks for all wrong ones, and all sentences are short enough), `tools/words/shown.mts <id>` (no program needs something new), `npx vitest run tests/builds.test.ts` (no sentence does either). Then play it with real keys from the empty page to the change of heart, once with a typo and once with a loop that never stops.

## How a checker can tell

1. Somebody who has done only the houses before it starts typing within a minute, and never asks "what do I do now".
2. `node tools/words/shown.mts build-65-1` says that nothing is asked that no house has shown, and `node tools/words/builds.mts build-65-1` that every wish holds for both answers and breaks for every wrong one. Then write it by hand with only that.
3. Break it on purpose at five places. Every time the game names a night, and what should have come.
4. Close the page in the middle, open it again: not one letter is missing.
5. After the change of heart: did they change one line, or did they start over? Starting over means it wasn't theirs.
6. Change a number, guess what the thing will do, look. If you can't see it, it isn't finished.

What nobody has looked at yet: how long a real beginner needs for each of the six. The numbers of lines come from written-out answers, the minutes don't exist until somebody has done it.
