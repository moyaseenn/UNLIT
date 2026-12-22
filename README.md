<p align="center">
  <a href="../../releases/latest"><img src="docs/github/title.webp" width="100%" alt="UNLIT. A big wooden sign with light bulbs stands over a small harbor town at night. The moon hangs over the sea, a ferry comes in, and two papers on a rope say Play and Play together."></a>
</p>

<h2 align="center">A dark town gets its light back, one small program at a time.</h2>

<p align="center">
  You run through the night with a lantern. Every house has a few lines of code on its wall,<br>
  and when they're right, its light comes back on. The code is real, and it really runs.
</p>

<p align="center">
  <a href="../../releases/latest"><img src="docs/github/play-it.webp" width="250" alt="Play it"></a>&nbsp;
  <a href="docs/HOW-WE-PLAY.md"><img src="docs/github/how-we-play.webp" width="250" alt="How we play"></a>&nbsp;
  <a href="docs/STATE.md"><img src="docs/github/whats-done.webp" width="250" alt="What's done"></a>
</p>

<p align="center">
  <sub>Mo makes this game to play it with their sister, on two laptops. It isn't finished yet, and this page says honestly what's missing.</sub>
</p>

<br>

<h3 align="center"><img src="docs/github/start-the-game.webp" width="349" alt="Start the game"></h3>

1. **Download [`UNLIT.html`](../../releases/latest).** It's one file, and nothing gets installed.
2. **Double-click it.** It opens in Chrome or Edge, and it works without internet.
3. **Run to the first lamp.** <kbd>←</kbd> <kbd>→</kbd> run, <kbd>Space</kbd> jumps, <kbd>Enter</kbd> opens a door, <kbd>M</kbd> opens the map.

**With two:** both of you open the same file and pick **Play together**. One reads two words and a number out loud, the other one types them in. That part needs internet. Next time **Continue** finds the other one by itself.

<br>

<h3 align="center"><img src="docs/github/what-is-lit.webp" width="474" alt="What's lit, what's dark"></h3>

| Island | What one learns there | Houses with a lesson that runs | Painted houses | Big programs |
|:--|:--|:-:|:-:|:-:|
| **Saltwick** | Python, from the very first word (CS 65) | 40 of 40 | 39 | 4 of 6 |
| **Deepwick** | how programs store things (CS 66) | 40 of 40 | not yet | not yet |
| **Cogwick** | Java (CS 67) | 19 of 24 | not yet | not yet |
| **Foxwick** | how a computer plans ahead (CS 143) | 12 | not yet | not yet |
| **Starwick** | linear algebra (MATH 80) | 32 | not yet | not yet |
| **Dawnwick** | how a computer learns from examples (CS 167) | 18 | not yet | not yet |

The first ten houses of Saltwick are the most finished ones, and somebody new should start there. Nobody outside has played it yet, a real Windows laptop was never tried, and houses 11 to 40 still have to be played by a beginner. The whole list, the most important first: [docs/STATE.md](docs/STATE.md).

<br>

<details>
<summary><b>For whoever builds on it</b></summary>

<br>

| Command | What it does |
|:--|:--|
| `npm install` | gets everything once |
| `npm run dev` | the game while you work on it |
| `npm run build` | makes `dist/UNLIT.html` |
| `node tools/release.mjs` | makes a new file for playing. It opens every island and every old save first, and only then puts the new one into `play/` |

| Folder | What it is |
|:--|:--|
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
| `tools`, `tests` | builds and checks, and tests with real saves of older versions |

`main` is the game. `live/...` are the copies of the helpers, almost all of it is in `main` already. `pictures` has our own pictures, films and first tries.

</details>
