# Where UNLIT is (the lead, Tuesday, December 22, 2026, 12:20 PM)

Read this first, then `docs/ASKS.md` (Mo's 26 messages word for word: 26 is the newest, then 25, 23, 22, 21, 20, 18, 17), then `docs/pictures/mo/what-mo-wants.md` (answers for Mo, section 00 = the five rules for every picture). How the night went until noon: `docs/later/state-before-noon-dec-22.md`.

**Mo and their sister (maybe their brother too) start playing on WEDNESDAY, December 23**, two or three houses a day, done with CS 65 and CS 66 before January 25. **Houses 1 to 10 come first**, and after that the work always stays ahead of them.

**They play from `play/UNLIT.html`.** It only changes when the lead runs `cd ~/Developer/unlit && unsetopt bg_nice && node tools/release.mjs` (opens every island and every old save first, keeps the last two files in `play/older`). `dist/UNLIT.html` is the moving one, never send anybody there. The page for the sister is `play/How we play.html` (made by `node tools/how-we-play.mjs`).

**The cap: 97 percent of Mo's week.** At 95 nobody starts anything new, at 97 everybody stops, everything's saved, the game opens. It stood at 96 at 12:13 PM on Tuesday. The week starts again on **Sunday, December 27, 11 AM**, and then **KoaPact goes first**, UNLIT second.

## What's in the game
- **CS 65 (Saltwick, 40 houses)**: every house has its lesson, one coding screen (Glim reads the line, the boards turn when the light touches them), a painted front, an owner with a body. **Four of the six big programs** from an empty page: the Parrot (end of The Quay), the Stair Organ (Lamp Street), the Safe With a Temper (The Market), the Jukebox With an Undo (Ribbon Row).
- **Houses 1 to 10** each have one big thing to remember, people with their own faces, reactions and a lantern up high when they're old.
- **CS 66 (Deepwick, 40 houses)**: lessons, painted moving pictures and fronts are there. Nobody who didn't make it has played it on the new board.
- Cogwick 19 of 24 (Java), Foxwick 12, Starwick 32, Dawnwick 18: lessons run, no new fronts, no plan checked with a beginner.
- Two laptops: a room code of two words and a number, "Continue" finds the other one, one lift for two, places for two on every floor. Saves live through every version (real old saves in `tests/play/old`), and the postcard in Downloads brings a town back.

## Who has played it, and what came out
- **mo** (a helper who judges like Mo): YES for title, sheet, market, gate, lift, Radio Tower, The Crane, and since 12:05 PM houses 4 to 10, each with a wrong try, roof and big lamp. List on top of `docs/pictures/mo/verdicts.md`.
- **The beginner** (never coded, only knows what the game showed): houses 1 to 10 lit alone in one go, stuck on 9 of 40 floors, never bored, last light of every house written alone. The Parrot written alone, 17 lines. `docs/research/real/beginner-65.md`.
- **Two new players** (one alone, one with two laptops), houses 1 to 3 in files from 6:41 to 11:20 AM: `docs/research/real/fresh-*.md`. Their lists were fixed the same morning, what's left stands under "Open".
- Nobody real has played it yet.

## Open for houses 1 to 10, the most important first
1. The tip of Glim's bubble goes behind the boards with the nights, so those boards seem to talk (street).
2. The house's name is cut off at the left while one codes at Customs House and The Fare Machine: the camera has to stand half a meter further left, then the right board is checked again (street).
3. While both write at Nura's, one doesn't see the other. At house 3 and 1 the other one's lantern hung over a face in the 11:20 file, people-a's rule against it is in since 11:58 and was only seen at houses 1 and 2.
4. Two real laptops, a real Windows laptop, Firefox, Safari and Edge: never tried. Smoothness with nothing else running: never measured. Sound: never listened to.
5. The five passengers of house 2 go by fast, patches on Tomasz's coat, she can land inside Tomasz, Marisol's lit house goes dark when one presses Enter at Tomasz, the bandstand lady has our lantern for a head when one stops there, the "What helps?" bubble covers her own body at the Fare Machine.
6. Alone the game never asks for a name, and there's no place to read one's old programs.

## Next, in this order (after Sunday, KoaPact first)
1. What Mo and their sister say after the first evening.
2. The list above, then `docs/later/{street,words,first,smooth,keeper,play,houses,tower,people-a}.txt` from their tops.
3. The last two big programs of CS 65: Moth in the Dark (Tile Steps) and The Tide Bell, the one they do completely alone. Both designed in `docs/later/builder.txt`. **Until then "can do it alone at the end" isn't true for CS 65.** The beginner writes the Organ, the Safe and the Jukebox from an empty page.
4. The beginner plays houses 11 to 40, then beginner two all of CS 66 (goes on with 66-sets), fixing right behind them. First hand in what sleeps on `live/deep-two` and `live/deep-one`.
5. Sound: sounds of the board, the one-minute film with the sound on. One picture with all the new characters together. Weak laptop (`docs/later/engine.txt`). Moths.
6. `docs/LOOK.md` from the top, five missing Java houses (`live/java-two`), the other four classes, the whole message from Monday 4 PM.

## Everybody's paused, one SendMessage wakes them (same session only), all committed on `live/<name>`
mo afd369984a893aa0b · words a492dacb8bc7e4c6f · street a0784ac20830839cd · tower a8750af5c34ec1b0b · first a0942a91a72097b9d · smooth ad05f3c2d41388f94 · keeper af6dcf1cfb24d6b3f · play a8d5201bd1f9e4e73 · houses a4b7bd02158d04e5e · people-a a420c49d81e42b452 · people-c a1132d8edc3dfd24b · engine a3aee5a13701e75df (branch `live/engine-quay` not to be handed in) · builder a4db63fb87c670729 · beginner a93b6b14ed595b6f7 · beginner two a7deff660f732ec0d · fresh alone adb8f3933bf20726e · fresh two a8fd28a04cbf6b455 · deep-one a699b0947f415df10 · deep-two af51a488572d6d1a0 · flame a64d554156b297fd5 · moths a0c649ce3a79227b0 (don't hand that branch in) · sound aa3a303e8220d7ff4.

## How the work runs
- Everybody works in an own copy `~/Developer/unlit-try/live/<name>`. `node tools/ready.mjs <name> "what"` hands a clean commit in, `tools/land.mjs` (start it after `unsetopt bg_nice`) puts one piece in at a time, packs, checks types, opens the game and takes the piece back out if it doesn't come up. Tags `opens-HHMM` mark every good state.
- Checks: `tools/opens.mjs`, `old-saves.mjs`, `tools/watch/{climb,smooth,memory,numbers,houses,visits,feet,whole,cream}.mjs`. In a film page (`?film`) tick in small bits.
- Red before and still red: 32 type notes in `tools/memory/*` and `src/memory/doors.ts`, `tests/explain/asked.test.ts` 66-network and 66-parallel, `tests/java/cases.test.ts` "a list that grows". Timeouts on the full Mac only: git/voice, python/run, play/damage, play/records, play/code.
- The line for heavy work (`tools/turnstile.mjs`) changes one line in four files of `node_modules`. `node tools/turnstile.mjs off` puts the originals back, `on` starts it again. `.cache/polite.py` gives all test programs one priority.
- `live/watcher` was moved by the lead: `git checkout live/watcher` there, then pop the stash named "WIP on live/watcher".
- Low Power Mode is on while the Mac is plugged in, that alone halves its speed. Only Mo can turn it off.
