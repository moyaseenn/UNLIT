# Where UNLIT is (Tuesday, December 22, 2026, 8:10 PM)

## Start the game
Double-click **`play/UNLIT.html`** (on Mo's Mac `~/Developer/unlit/play/UNLIT.html`, on GitHub the download under Releases). It's one file, it opens in Chrome or Edge, needs no internet and installs nothing. Both laptops need the same file. How two play together: [`HOW-WE-PLAY.md`](HOW-WE-PLAY.md). A new file for playing: `cd ~/Developer/unlit && unsetopt bg_nice && node tools/release.mjs` (it opens every island and every old save first, and keeps the last files in `play/older`). `dist/UNLIT.html` changes with every piece, nobody plays from there.

**On Mo's Mac the game is opened with `Play UNLIT` on the desktop** (source: `tools/play-unlit/play-unlit.applescript`). It gives the game a browser memory of its own (`~/Library/Application Support/Play UNLIT/browser`) and starts the helper `give.py`, which hands the file to the iPad (`192.168.1.184:8080/play`) and writes a second copy of every town into real files (`…/Play UNLIT/saves`). Until 7:53 PM on December 22 it opened an incognito window, and that's how Mo lost five houses. They were built again up to light 2 of Customs House with the lessons' own answers, so Mo's own words on those signs are only on the iPad, if the two had played together. `node tools/watch/forgets.mjs file://…/UNLIT.html` kills Chrome and looks if everything comes back.

**The newest file is from December 25, 7:34 PM**: the code box can't go black any more, the moth is a painted one and sits on the line that has to be changed, Glim burns like a real fire, the nights stay where they are, and old code can be seen again, marked as completed (NEXT 1.14 and 1.18 to 1.21). Meyar plays on an iPad with a keyboard, from the Mac over the Wi-Fi.

The one before was from December 24, 9:27 PM: playing together lights nothing in the other one's town any more, everybody lights their own houses, and whoever climbs one that's dark on the other side comes down there to what carries, also when they jump fast (Mo, 31). Nobody is drawn through the floor on landing any more, and only what somebody lit themselves is counted. Gates still open for both. **Before it, the file from the evening of December 22, after 8 PM**: the first picture asks if you want to go on from where you stopped, has a third paper for somebody new (every town stays), and gets the lights back from the helper when the browser forgot them. **Before it, the file from 1:26 PM:** The one from 1:06 PM was played completely new from the title to house 1's big lamp, once alone (`mo`: yes) and once as two on two empty saves (about 8 minutes, both big lamps, nothing stopped them). What they still pointed at got fixed for the 1:26 file: both stand side by side after light 2 and 4, a name typed right after "Play together" arrives, no key that does nothing while the town shows its name, no arrow right after the fall. Those four were looked at by whoever made them, with a second player set right on the same spot. In the 1:26 file all 9 old saves open and two empty browsers found each other in 1.3 seconds. Nobody has played it through again.

## What's done
| Island | Class | Lessons that run | Played by somebody who never coded | Painted fronts | Big programs from an empty page |
|---|---|---|---|---|---|
| Saltwick | CS 65, Python | 40 of 40 houses | houses 1 to 10, all alone | 39 | 4 of 6 |
| Deepwick | CS 66, data structures | 40 of 40 | up to 66-sets, on the old board | drawn, not used yet | 0 |
| Cogwick | CS 67, Java | 19 of 24 | nobody | no | 0 |
| Foxwick | CS 143, AI | 12 | nobody | no | 0 |
| Starwick | MATH 80, linear algebra | 32 | nobody | no | 0 |
| Dawnwick | CS 167, machine learning | 18 | nobody | no | 0 |

- **Houses 1 to 10** each have one big thing to remember, an owner with a real body and face, four lights, a wrong try that's explained in plain words, and a ledge under every step. The helper who plays Mo said yes to all ten and to the title, the gate and the lift (`docs/pictures/mo/verdicts.md`).
- **Big programs**: the Parrot (end of The Quay), the Stair Organ (Lamp Street), the Safe With a Temper (The Market), the Jukebox With an Undo (Ribbon Row). The beginner wrote the Parrot alone, 17 lines.
- **Two laptops** find each other by two words and a number, "Continue" does it by itself. One lift for two, both can write at once, each laptop keeps the other one's town.
- **Progress** lives through every new version (9 real old saves in `tests/play/old`, tried before each release), through closing the window in the middle of a fall, a lid shut for 80 seconds and a Wi-Fi that's gone (tried with two browsers, not with two real laptops). A postcard in Downloads brings a town back.
- **Git** houses, Python and Java run inside the page, offline.

## What isn't done, the most important first
1. **Nobody real has played it.** A real Windows laptop, two real Wi-Fis, Firefox, Safari and Edge, and the sound by ear were never tried.
2. **CS 65 isn't whole**: houses 11 to 40 were never played by a beginner on the new board, and the last two big programs are only designed. So "can do it alone at the end" isn't true yet.
3. **CS 66** has lessons, but its painted moving pictures wait on `live/deep-two`, its fronts aren't used, and it has no big programs.
4. **The other four classes** run, and that's all.
5. **House 3 can still trip a new player** in a few spots, and house 2's passengers go by fast. Both lists: `docs/research/real/fresh-alone-1-house-3.md`, `fresh-two-1-opening.md`.
6. **Smooth on a weak graphics card**: with nothing else running and a four times slower processor the final file runs at 57 to 61 pictures a second in all twelve scenes at house 1 (1:30 PM, the longest single picture 67 ms, while the street goes up). Never measured on a laptop with a small graphics card, like the sister's may be, nor at the other nine houses in quiet.
7. Smaller things: `docs/later/<name>.txt`, each the most important first.

What comes next, in order, with what "done" means: **[`NEXT.md`](NEXT.md)**. Mo's words: [`ASKS.md`](ASKS.md). What was decided and why: [`DECISIONS.md`](DECISIONS.md). Where things are in the code: the table at the end of the [front page](../README.md).

## For whoever goes on building
- Mo's page for every helper is `docs/pictures/mo/what-mo-wants.md`, and the two rules (look the real thing up first, real physics) stand on top of `docs/TEAM.md`.
- Everybody works in an own copy `~/Developer/unlit-try/live/<name>` (branch `live/<name>`). `node tools/ready.mjs <name> "what"` hands a clean commit in, `tools/land.mjs` (start it after `unsetopt bg_nice`) puts one piece in at a time, packs it, checks types, opens the game and takes the piece out again if it doesn't come up. Tags `opens-HHMM` mark every good state.
- Checks: `tools/opens.mjs`, `tools/old-saves.mjs`, `tools/fronts/edges.mjs`, `tools/watch/{climb,smooth,memory,numbers,houses,visits,feet,whole,cream}.mjs`. A page with `?film` stands still until `window.tick(1/60)`, tick in small bits.
- Red and not fixed: 32 type notes in `tools/memory/*` and `src/memory/doors.ts`, `tests/explain/asked.test.ts` 66-network and 66-parallel, `tests/java/cases.test.ts` "a list that grows".
- **Branches with something main doesn't have**: `live/deep-two` (painted moving pictures of CS 66), `live/engine-quay` (the low quay with the steamer, not finished), `live/moths` (new moths, not finished), `live/smooth` (a mended memory check), `live/java-two`, `live/deep-one` and `tower-old-642` (old).
- **GitHub**: `bash ~/Developer/unlit/tools/to-github.sh`, only Mo runs it, again after every run. Our pictures lie on the branch `pictures` (`WHAT-IS-HERE.md` says what stayed on the Mac: pictures of other artists and games, raw film frames).
- Low Power Mode is on while the Mac is plugged in, that alone halves its speed. Only Mo can turn it off.
- How the first night went: `docs/later/state-before-noon-dec-22.md` and `docs/later/state-dec-22-noon.md` (with every helper's number).
