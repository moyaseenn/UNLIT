# UNLIT

A game that teaches coding by writing real code that really runs. A lamplighter walks through a dark harbor town, and every house gets its light back when the program on its wall is right. Made for two people on two laptops, and it works alone, too.

## Start the game

**To play:** double-click `UNLIT.html`. It's one file, it opens in Chrome or Edge, it needs no internet and nothing gets installed. Arrows run, Space jumps, Enter opens a door, M opens the map. It isn't on this branch, because it's 40 MB. It lies on the branch [`play`](../../tree/play), next to one short page, `How we play.html`. On Mo's Mac it's `~/Developer/unlit/play/UNLIT.html`.

**Two laptops:** both need the same file. One picks "Play together" and reads two words and a number out loud, the other one types them in. That part needs internet. Next time "Continue" finds the other one by itself.

**To build it from here:** `npm install`, then `npm run build` makes `dist/UNLIT.html`. While you work on it: `npx vite`. A new file for playing: `node tools/release.mjs`. It opens every island and every old save first and only then puts the new one into `play/`.

## What's done, what's left

[docs/STATE.md](docs/STATE.md) says it on one page, always the newest. The order of what comes next is in there, too.

## Where things are

| Folder | What it is |
|---|---|
| `src/content` | the lessons: every house, every task, what was taught where |
| `src/stage`, `src/play` | the coding screen, the big programs, the saves |
| `src/world`, `src/render`, `src/physics`, `src/move` | the town, the people, the paint, wind and water, how she runs and jumps |
| `src/engine` | Python, Java and Git, all running inside the page, and what explains a mistake |
| `src/audio` | music and sounds, all made by code |
| `src/memory` | decides what comes back, and when |
| `docs/ASKS.md` | everything Mo asked for, word for word |
| `docs/research` | what was looked up before something was made, with links |
| `docs/curriculum` | the plan for all six classes |
| `docs/later` | what every helper left open, the most important first |
| `tools` | builds, checks, and the line that puts one piece at a time into the game |
| `tests` | tests, with real saves of older versions in `tests/play/old` |

**Branches:** `main` is the game. `live/<name>` is the copy of each helper, almost all of it is in `main` already. `pictures` has our own pictures, films and first tries. `play` has the file to play. A tag `opens-1230` is a version that opened at 12:30.

**Not in here on purpose:** pictures of other artists and other games that were only looked at. They stay on the Mac.
