# What's next (the one plan)

Written new on Tuesday, December 22, 2026, 12:50 PM, after Mo's messages 27 and 28. `docs/ASKS.md` has every message word for word, `docs/STATE.md` says where we are, `docs/pictures/mo/what-mo-wants.md` answers for Mo. The plan until noon, with everything smaller, is `docs/later/next-until-noon-dec-22.md`, and what each helper left open lies in `docs/later/<name>.txt`, the most important first.

- `[ ]` not there · `[~]` in the real game or built, but without a yes from somebody who didn't make it · `[x]` in the real game, and the helper who plays Mo said yes (`docs/pictures/mo/verdicts.md`).
- One piece at a time (`tools/ready.mjs`, `tools/land.mjs`), the game always opens. Everything gets looked up first (`docs/research/real/`). Nothing that's already good gets worse.
- The week's budget starts again on **Sunday, December 27, 11 AM**. Then KoaPact goes first and UNLIT second.

## P1 · Mo and their sister play, houses 1 to 10 (from Wednesday, December 23)
- [x] **1.1** Title, sheet, market, gate, lift, Radio Tower, The Crane and houses 4 to 10, each with a wrong try, the roof and the big lamp.
- [ ] **1.2 What Mo and their sister say after the first evening.** Exit: every sentence of theirs in `docs/ASKS.md` and fixed before the next evening they play.
- [~] **1.3 House 3 in one go**: `hook = lunch` goes in circles on light 3, "What is in lunch now?" next to a lantern that says -2, the sign says walk where one falls, the board hangs over the real hook (Glim's line in the first small game is right since 1:01 PM), two sentences that read like typos, and with two the friend is hidden in the finished picture and nobody says a word while the lift stays up. All in `docs/research/real/fresh-alone-1-house-3.md` and `fresh-two-1-opening.md`. Exit: a new player gets through alone and as two without one of them.
- [~] **1.4 House 2**: the five passengers take 2.8 seconds in all, Tomasz's tail runs over his coat, she can land inside him. Exit: `mo` says yes to all three lights with somebody at the keys who reads slowly.
- [~] **1.5 Smooth**: 57 to 61 pictures a second at house 1 with a four times slower processor and nothing else running (final file, December 22, 1:30 PM), so the goal of 50 is reached there. Exit: the same in all ten houses, and once on the sister's laptop. The two longest pictures: 67 ms while the street goes up as she runs, 50 ms when the owner climbs after a light.
- [~] **1.6 Nobody ever loses anything.** Falling, no Wi-Fi and a shut lid are green with two browsers. Exit: a lid shut for a minute, no Wi-Fi for a minute and a new file, each on two real laptops, and both lights are still there.
- [~] **1.7 Ledges**: she stands on everything that's drawn at houses 1 to 10 since 12:47 PM. Hotel Bougainvillea and the Weights Shop each have a shelf that doesn't hold at its first half meter. Exit: `node tools/fronts/edges.mjs saltwick` finds nothing on all forty.
- [ ] **1.9 House 1 as two, the small rest** (fresh two, 1:15 PM): on the word boards between light 2 and 3 the friend runs in the air past the edge (`q-3b-close.jpg`), while one writes at light 2 and 4 the friend stands outside the picture, and at the big lamp the tail of Nura's bubble runs over her coat. In a very low window (1093x520) Glim's tail goes behind the nights' boards at Lost Property and Customs House (`docs/later/street.txt`). Exit: `fresh two` plays house 1 once more and names none of them.
- [ ] **1.8** Alone the game never asks for a name, and there's no place to read one's old programs. Exit: both there, seen with an old save.

- [x] **1.10 Nobody loses their lights when the browser forgets them, and the game asks if you want to go on (Mo, 29).** Seen in the real Chrome on Mo's Mac with Mo's own progress (`docs/pictures/mo/asks-to-go-on.png`, only on the Mac), Chrome killed with an empty memory: all back (`.cache/release.log`, the old file lost everything in the same test).
- [ ] **1.11 The same on the iPad.** The helper keeps the iPad's lights too, but nobody has seen it on a real iPad. Exit: light one floor there, look for a file in `Play UNLIT/saves/wifi`, open the page in a new private tab, and it asks to go on.

- [ ] **1.12 Everybody knows what they're supposed to do (Mo, 30, the biggest one).** They got through with the help, but only to find out what the task was. Research first (`docs/LEARNING.md`, worked examples, examples with more and more left out), then every task shows an example, says what should happen and what to type. Exit: three fresh readers of only a picture say the right thing, for every task, and nobody opens the help just to find out what's asked.
- [ ] **1.13 The screen went black and red while Mo's brother was typing (Mo, 30).** Made to happen on December 23 in the real file: type `a"b` in house 1, press Enter, take the graphics card away (`WEBGL_lose_context`). Everything goes black, the code too, and only the red line under the wrong letter and the red moth stay, because the page draws those (`docs/pictures/mo/black-and-red.jpg`, only on the Mac). Why the card gets lost in real play isn't known. The game only loads again if the card comes back, and not twice within 30 seconds (`src/game/game.ts`, `webglcontextrestored`). Exit: it always comes back by itself, right there, with everything typed.
- [~] **1.14 The moth at the wrong line looks like a drawing from a website (Mo, 30, 33).** Since December 25, 5:39 PM a painted moth of the lamp flies there and sits at the end of its line (`src/world/life/moth/perch.ts`). Five planted mistakes sat on the right line in Chrome and WebKit. Since 7:34 PM it sits on the line that has to be changed: over all houses it was right for 2,039 of 2,345 wrong Python programs before and for 2,310 now, and for 1,038 of 1,075 on a fresh set (`src/engine/explain`). Java is at 545 of 634, mostly a missing brace that Java itself only notices at the end. Exit: Mo says it belongs there.
- [~] **1.15 Playing together leaves dark houses dark (Mo, 31).** Tried with both real towns in two browsers, Mo once with the new game and once with the old one (`~/Developer/_kept/unlit-saves-2026-12-24/dark`, only on the Mac), in `play/` since December 24, 8:53 PM. Exit: seen on Mo's Mac and the iPad.
- [~] **1.16 Nobody hangs in the air at a house the other one hasn't lit (Mo, 31: "Fix it").** They come down to what carries on this side and hop there while they climb (`src/game/below.ts`). The other laptop says what held them last, so nothing is guessed, and where both have the same lights not one picture is different. Two fresh checkers tried to break the first version and found fast jumps, bounces and a wrong count of lit houses. All three are fixed, with the fall through the floor on landing that came up on the way. Two browsers, both real towns, jump key mashed at the dark Drawbridge: 1.87 s high up in the air before, 0.44 s now, 0.00 m apart where both have lit it (`before-2.txt`, `after-2.txt`, `rhythms.log`, same folder). Nobody but the builder has looked at this last version. Exit: seen on the iPad.
- [ ] **1.17 What the two checkers left** (all small, none of it loses anything). `tests/net/two-players.mjs` still expects shared lights and wasn't run. Whoever wins a light that an older game had given them keeps its older date, so that house's first visitor can come up to a day early. When the other player stands right beside Wen, the tongue of Wen's paper runs across their face and stays there (`wen.png`, same folder). Nothing in how papers hang was changed on December 24, but now that nobody hangs in the air any more, more of them stand there. It should go round a face, as it goes round everybody else's. Exit: the script runs green, and each of the others is fixed or decided.
- [~] **1.18 The code box goes black with red letters (Mo, 33).** A number that is none got into the light and stayed. `src/render/sane.ts` looks at every number before each picture, and a body that got one heals by itself. In `play/` since December 25, 5:18 PM. Exit: Mo and Meyar play an evening without it.
- [~] **1.19 The nights beside the board stay where they are (Mo, 34).** Tried 14 seconds without a key in Chrome and WebKit, in `play/` since 6:17 PM. Exit: seen on the iPad.
- [~] **1.20 Old code can be seen again, marked as completed (Mo, 34).** Enter at a light that is on, or L while writing in the same house (`src/stage/finished.ts`). It never changes the save. In `play/` since 6:24 PM, tried there in WebKit. Exit: seen on the iPad.
- [~] **1.21 Glim moves like a real fire (Mo, 33).** Bulges run up it, the top gets a neck and tears off, and the face stays calm (`src/world/life/flame.ts`, numbers next to a filmed fire in `docs/research/real/flame.md`). It also burned three times too fast after a key that hurried the talking, which is gone. In `play/` since December 25, 7:34 PM. Exit: Mo says it moves like fire.
- [ ] **1.22 A right looking answer that isn't.** 65-conditions, the third light, takes `> 5` for "over 4", because no night has 5. Exit: a night that tells them apart, and the audit of accepted programs is run again.

## P2 · CS 65 to its end (Saltwick, houses 11 to 40), always ahead of them
- [ ] **2.1 The beginner plays 11 to 40** (goes on where `docs/research/real/beginner-65.md` ends), everything they trip over gets fixed at once. Exit: forty lines, none says stuck.
- [ ] **2.2 Moth in the Dark**, the fifth big program (designed in `docs/later/builder.txt`). Exit: the beginner writes it.
- [ ] **2.3 The Tide Bell**, the sixth, completely alone, weeks later, no hints. Exit: the beginner writes it. **Until then "can do it alone at the end" isn't true.**
- [ ] **2.4** The beginner writes the Stair Organ, the Safe and the Jukebox from an empty page. Exit: three lines in `beginner-65.md`.
- [ ] **2.5** The 32 houses of the map that aren't built (`docs/curriculum/cs65.md`, the bold ones first). Exit: each one played from the door to the lamp by the beginner.

## P3 · CS 66 (Deepwick)
- [~] **3.1 Painted moving pictures** (`live/deep-two`, twelve kinds, not in the game). They make each line wait until the picture stands still, in every house. Exit: houses 1 to 10 played with it, 66-json, 66-recursion, 66-parallel and 66-bfs looked at, the board stays bright, then in.
- [~] **3.2 Deepwick's forty fronts** (`src/world/fronts/kit/deep.ts`, drawn, used by nothing yet). Exit: used, and `mo` says yes to the first street.
- [ ] **3.3 The second beginner goes on at 66-sets.** 66-network (`.items`) and 66-parallel (`time`) ask for something nobody showed. Exit: `beginner-66.md` has forty lines, none says stuck.
- [ ] **3.4** A big program at the end of every street and one alone at the end (`docs/curriculum/cs66.md`), and the 23 new houses.

## P4 · Look, sound, moving
- [~] **4.1 Sound**: Exit: Mo listened with speakers on and says yes.
- [ ] **4.2** Moths like real ones (`live/moths`), the low quay with the steamer (`live/engine-quay`), one shader of the big moth at the gate is built too late. Exit: `mo` says yes to each.
- [ ] **4.3** A weak Windows laptop (`docs/later/engine.txt`). Exit: one real evening on it without a stutter that anybody mentions.
- [ ] **4.4** `docs/LOOK.md` from the top (59 open, 53 half). Exit: none left on Saltwick and Deepwick.

## P5 · Then the rest of the big message from Monday, 4 PM
- [ ] **5.1** CS 67 (five Java houses missing: generics, events, encoding, repository, files), AI, machine learning, linear algebra: fronts, a beginner through each, big programs from an empty page (`docs/curriculum/`).
- [ ] **5.2** What comes back and when, by what each of them has down and what's slipping (`src/memory/`, today: after 2, 5 and 12 days). Comma, who only gets it when it's taught right.
- [ ] **5.3** Git and GitHub for real, one project outside the game. The true stories, played and not read.
- Exit for each course: weeks later, an empty file, a problem never seen, as big as a real project, built, fixed and explained.

## Capped until real people act
How it sounds in a room, how it feels over weeks, whether anybody gets dizzy, and whether two real people love it. Agents can only say that nothing is broken.

## Waits for a person
1. **Playing it**: Mo and their sister, an evening each.
2. **The other laptop**: double-click on it (which browser, does Windows ask), light one floor, restart, is the light still on.
3. **Two houses, two Wi-Fis**: "Play together", then one shuts the lid for a minute.
4. **The push**: `bash ~/Developer/unlit/tools/to-github.sh`, only Mo runs it.
5. **The Mac**: Low Power Mode off while it's plugged in, one restart.

## When it stops
Done means: everything outside of "Capped" is `[x]`, and two new helpers in a row who only read Mo's page play all of it and find nothing.
