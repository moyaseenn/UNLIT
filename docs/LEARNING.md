# How UNLIT teaches

This is the plan for the learning half of the game. It comes from the thirteen reports in `docs/research/` (over 300 sources), and every rule names the finding it stands on (M = memory, S = scheduler, T = teaching, N = novices, H = maths, F = fun, G = games). Where it disagrees with `docs/DESIGN.md`, **this file wins**.

The bar is Mo's: weeks later, an empty file, no hints, a problem as big as a real Drake project. They build it, fix it when it breaks, and teach it to somebody who only gets it if they taught it right. Linear algebra also by hand.

## What we got wrong, and what changes

| It was | It is now | Why |
|---|---|---|
| The game remembers houses | It remembers **skills**, one memory each for each player | S1, M6 |
| Three visits per house after 2, 5, 12 days, then gold for good | The memory decides, nothing is ever finished, gaps grow to months | S2, M2: 9 finals in 100 became 70 in the simulation, same minutes |
| Beacon lit the same evening | **A new light needs nights to set.** The windows light tonight, the beacon on the roof can be lit two or more days later, alone, and nobody says which idea it needs | M5, M16, N10, S11 |
| Every job is under 35 lines | Every district ends in a **build**: about 20, 40, 80, 130, then 200 to 300 lines | N1, the biggest hole we had |
| Nobody to teach | **Comma**, a small moth who wants to read words instead of eating them | T1 to T22 |
| "I know this one" and beating a Great Moth light a district and that's that | They open the way. Every skill they skip counts as *believed*, never as *held*, and comes back soon | S16, M |
| Planks to pick from count as knowing | Picking opens a floor and counts for nothing. Values are **typed** | N8, M10 |

## One evening, about an hour (M18, S9)
1. **Over your own roofs** (15 to 20 minutes). Two or three jobs that together need 6 to 10 older skills. The person at the door says what they need, never which idea it is. Lighting a beacon that has had its nights is one of them, so coming back is how you finish things, not a chore.
2. **Something new** (25 to 30 minutes). One or two new skills, three at most.
3. **Your build grows** by one piece that needs tonight's skill and two old ones (15 minutes).
4. **Comma asks one question** about something you wrote alone on another day (2 minutes).
Natural places to stop every 10 to 15 minutes. Nothing is overdue, nothing goes dark, no counts, no streaks, no reason to stay up late (M19, S20).

## A house
- **Floor 1.** First time ever for this idea: one correct example that plays, then the code in pieces with about a third of it blank (N6, M11, M12). Only right pieces the first time.
- **Floor 2.** The same idea on a bare wire.
- **Floor 3.** An older idea could be the answer too, and nobody says which it is (M7).
- **The beacon**, two or more nights later: this idea plus at least one older one, another story, another shape of answer, no help (N10).
- Somebody who already wrote an idea alone skips the pieces. Two clean goes take help away, two misses bring it back (N19).
- **Straight to the beacon**: whoever says they know it gets the beacon's job at once. Done alone means believed.

## The memory (`src/play/`)
- One memory per skill, FSRS-7 with its published numbers, a new skill starts at 0.4 days (S2, S3). Every try is written down raw, so a better formula can be swapped in later (S21).
- A program that ran alone gives its main skill a full review and every older skill in it a share (S4). A program that broke shares the blame by evidence, mostly to the line where it broke (S5).
- What comes next is the job that adds most, per minute, to what still works in 30 days. New things are in the same list at a price (S6). Above 90% a skill is left alone (S7). Returns hide inside new things first (S8).
- Two skills somebody mixes up come back side by side, in one job that needs both (S10). A sure mistake comes back after 2 days and after about a week (M15).
- Never the same story, data or shape twice (S12, M9).
- Help counts as evidence, not as a sin, and nobody sees a grade (S13). Slow is never shown (S14).
- What's missing underneath comes first, school maths included, as the next door in the same story (S17). Three misses on one skill: down to what it rests on, or another way of explaining it (S18).

## Builds
Each district's build is its own place with its own evenings. Grown ones (the same program gets a new power) take turns with cold ones (an empty file, a job from the other end of town) (N2). It runs after every slice, and the town shows each slice alive at once (N3). From the second build on you **name the rooms** first: every function's name, what goes in, what comes out, then you walk one night through the plan (N4). Each room can be lit alone (N5). You say what should come out before you write (N11). One slice always breaks something that worked before (N16). Builds have their own help: walk a night by hand, name the rooms, see which wish has no room, get the smallest first slice, and only then a sister build to read. When it's done, the other player can play with it on their own laptop.

## Finding what's wrong
Taught as its own craft in the first district, in under ten minutes: what should happen, what did, which line, one guess, one test of the guess, put it back if it didn't help (N13). They point at the line, they never write an essay (N14). Every message says where, why and what kind of fix, in words a person wrote (N15). The moths get the beliefs beginners really have: a lantern that updates itself, two names on one list, a loop that stops the moment its test turns false, return seen as print, a changed parameter that changes the caller's (N12).

## Comma
A comma is also a real butterfly, which is where the name comes from. He's met in the first building, says "will you show me later?", and has a perch in every district. What's written on his wings is his program, and he does it to the letter, in the real engine. He starts with one wrong program and always acts on the likeliest wrong idea that's still possible.
- You type a run and what comes out: `fare(10)` gives `3`. He believes it even when it's false, and it shows. Six examples fit on his string.
- Then two short sentences, typed: what is so, and why. Examples fix this program, only words travel to the next one.
- Before the wall lights you type what he'll do, and you touch the line that goes wrong.
- He's got it only when all four hold: no wrong idea is left standing, both sentences read right, you called two of his runs beforehand, and he does two fresh jobs alone.
- Our own reader looks for the claim (who, what happens to them, which way round), not for key words, and it knows "not". No language model decides anything. A good, clumsy teacher always gets there, copied or empty words never do.
- He asks only about things you've written alone on two different days. He can fly to the other laptop and do there what he was taught here.

## The proof, once per course (M1, N21, N22, T21)
28 quiet days after the last practice of its skills, one short warm evening with an old program of your own, then an empty file, no scraps, a job nobody has seen, over several evenings. You find the fault that turns up. Then the owner asks for a change. Then Comma wants to know three things, and one of them is from the thing you just built. A second one comes 60 to 90 days later. Whatever slips is learned again, comes back after 2 and 7 days, and is asked in another project 28 days on. The story never stops for it. **A house being lit and a thing built alone are two different lights**, and only the second one finishes a course.

## Things every job keeps to
- **Nothing is ever asked that wasn't taught.** The same check the floors have (`tools/words/known.mts`) runs over every accepted answer of every house, build, return and final, and the build of the game stops when it finds one (C2).
- **The failed run is built first and looks best** (C7): four or five of them come for every good one. First wrong night, what was wanted, what came out, one thing to touch, within 1.5 seconds, with the real error text small underneath (C19). Java's ten commonest errors get their own moth and their own words (C8). The moth sits on the quote that was opened, not somewhere on the line (C20).
- After the second miss in the same spot the next thing in the world is a two-minute job on what that spot rests on, then a fresh version of the first (R9). Any job can be left for another day (R10).
- **Mend** is a regular job from the start: a program that almost works (C11).
- The player acts on the trace, never only watches. Nothing runs longer than 20 seconds before they do something (C12, R16).
- Every house has one moment where they say why it works (R17). After the light N.'s own version stands next to theirs, never before (C16).
- Comparisons, loops and lists get at least three houses each and one build that needs all three (C9).
- A typo mended at the next try is not forgetting (C6). Only the first try of a day moves the long memory (R6).
- Glim and the scraps are not an AI, and the game says so with pride (C13).
- Unaided passes after 7, 30 and 60 days on problems never seen are written down and shown as they are (R20).

## Outside the game: six crossings
Real Python, real Git, real GitHub on their own laptop, met early and small, one short crossing per stretch from Saltwick's second street on, never one chapter at the end (O1 to O22). The idea is always met in town first, the tool comes after. Setting up is never a puzzle: which laptop, one action per picture, the exact words to type, and it reads what the terminal said back to them. The game never asks for a password, a key or an email. It proves the work by a number their own program finds, by looking into the project folder they show it, or by looking at public GitHub by hand. Their name is hidden before the first commit. Private is the default and a complete ending. Things get broken on purpose, together, with a way back. The project starts from one real person with one annoyance, it's done when somebody else used it without help, and then it becomes a house in the town.

## Two kinds of light
**Borrowed light** flickers: you got past, with help or by a shortcut, and it can't be built on. **Your own light** is steady: you did it alone, days apart. Anybody can see the difference from across the water, and nothing ever goes back to dark (Fun 3, S3). A house changes with what you know about it instead of winning medals: people move in, then it lends you something you can use in your own code, then it runs without you and you hear it from the street.

## Never the same evening twice
132 houses of one shape is the biggest danger to the fun (Fun 1), and most players of games like this leave around loops and lists (G1). So:
- **A third of the houses keep the climb.** The others are a broken house you repair, a house you argue with, a chase where your running program is the vehicle, a night market where strangers use what you wrote, a two-hander for both players.
- **Every district has one machine that grows all along the street** (G3), and every house plugs a part into it. That machine becomes the district's build, so the big program is made of things you already wrote and own.
- **A new verb every district, a new shape of evening every island** (F17). The loops and lists streets get the best place, the best joke and the smallest steps.
- The first mistake is a treat: in the first three houses one wrong program has its own funny, beautiful result (G4).
- About once a district the job comes first and what you know almost does it. It fails in an interesting way, and then the new idea arrives as the answer (Fun 8). Never in the first eight houses.
- After the light, "lit another way" stands open: shorter, or fewer steps. No rank, nothing behind it (G6).
- The run is a rope you can pull back and forth, and you can mend the code at any point on it (G7).

## Rules that keep the fun honest
The code is the move: if a floor could be swapped for a quiz, it's wrong (F1). Then the story is taken away in layers: first light, then plain values, then an empty file about something else, or the idea stays stuck in the game (F2). Guess first, with your hands, then see (F5). The question comes before the idea (F6). Big effects only for what the player caused, and they show what the code did (F7, F8). While somebody reads or writes, everything behind it goes still and quiet, and nobody sings words (Fun 9, 10). No prize is promised, gifts come unannounced and are tools (F10). People notice what you did, never how clever you are (F11). When something isn't understood it's Glim that didn't understand (F12). The scrap is rolled up at the back of the room, it doesn't glow and nobody points at it, and the first help is always "try another night" (F14). Nothing to collect off the path (F9). The two players are never compared: a ghost only when both ask, and it carries no number (F18). After 40 to 60 minutes the last ferry is offered, with one good ending and tomorrow's question (F21).

## Maths by hand: the slate
A second way of writing, beside the code, for every method in Starwick and wherever maths turns up earlier (H1 to H22).
- You choose the move, you write every number, Enter once per line, and **every line is judged**, not only the last. The slate never does a sum for you that you haven't mastered.
- A wrong line stops at that line. The help fades from the marked line to silence. Every board is made backwards from its answer, so the numbers stay human.
- By hand first, code second, for products, reduction, inverse, determinant, projection and eigenvectors. Then the code replaces a chore you already understand.
- Methods with more than three steps start with a full correct example you step through, then one with lines missing, then your own.
- One square grid, both axes the same. Nothing is squeezed to fit. Some places can't be reached, and "you can't, and here's why" is a right answer.
- Every idea in four forms, picture, numbers, letters, and a sentence in the town, and the player makes the crossing.
- Order: numbers below zero, fractions, the grid and a letter for an unknown first (one short quay, skipped by doing it once). Then arrows, where a step right and a step up land, mirrors, product, area, and only then systems. Eigenvectors get five floors. Bayes starts as a thousand lit windows you count.
- CS 143 and CS 167 lean on arrows, products, slopes and chance, so that slice of Starwick is built together with them.

## The true stories are jobs, not pages
From `docs/research/stories-past.md` (40 moments), `stories-machine.md` (35) and `stories-ai.md`.
- The trouble comes first, the player solves it with their own code or feet, the light comes on, and only then "you weren't the first": 6 to 10 seconds, at most 25 words, shadow figures in the light they just made, name, place, year (P1, P4). It shows where somebody was stuck, not how clever they were (P5). "A team" when it was a team (P11).
- **If you can cut the history and the puzzle still works the same, cut the history** (P2). A moment replaces an opener or a return, it's never an extra stop, and it helps with something in the next five minutes (P7, K3). Names and dates are never asked (P8). A thing of light stays behind in town (P9).
- About one in five houses, never two in a row, the first one inside the first hour. In Saltwick first: the shell that dug a hole, the empty place, the moth in the relay, the upside-down fraction, steam and adding, the counted letters, the shelf that builds programs, the tile that finds x (P13), and from the machine: moments 1, 2, 4, 5, 10, 13, 14, 16, 21, 33 (K21).
- Glim says which kind of truth it is in a few words: real, slowed down, or acted (K6). Every number that ages lives in one file with its month, its source and a day after which the game says "back in December 2026" (K18, A8). Real people keep their own names and words, nothing is made up about them (P10).
- **The game opens a real language model.** `stories260K` (1 MB, free licence) sits in the file. The player writes one step of it, trains a tiny one from nothing, and at the end their own functions are the machine. No model ever writes, hints, praises or judges anything in this game (A1 to A5, A19).
- The end is true too. Peter Naur wrote in 1985 that a program dies when the last people who understand it are gone, and lives again when somebody learns it beside a person who does. That's N., the moths and the two of you (P15).

## What we have to say straight
In the simulation 60 evenings gave a complete beginner about 100 skills that hold. All six islands are hundreds of hours. So one island gets finished properly before the next, and somebody who already took the course flies through it by the beacons.
