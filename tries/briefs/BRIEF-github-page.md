# The GitHub page of UNLIT, as beautiful as it can be (one helper, about 35 minutes)

Mo, December 22, 12:38 PM, word for word: **"make the guthub page look sooo nice as nice as possible"**. And at 12:21 PM: "Update the notes first, so it's clear what's done, what's left and how to start the game. ... no pictures from other games or artists".

UNLIT is a coding game in `/Users/yaseenmo/Developer/unlit` (branch `main`): a lamplighter in a red hood walks through a dark harbor town, and every house gets its light back when the program on its wall is right. The page is `README.md` on top of the repo, the repo is private. There's a plain first version already. You make the real one. Read first: `docs/pictures/mo/what-mo-wants.md` sections 000 and 00 (how Mo looks at pictures: no clipped word, no seam, nothing flat, no letter too small), `README.md`, `docs/STATE.md`.

## What it should feel like
Somebody opens the page and says "wow, what game is that?" before reading a word. It looks like the game: night blue, warm lantern light, painted paper, wood, our lettering. Look at three or four of the most beautiful READMEs of real games on GitHub first (two minutes, only the order of things and the proportions, nothing of theirs gets copied).

1. **On top, across the whole width: our own title picture**, taken fresh from the game in the wide format (about 2.2 : 1), sharp at 1800 dots.
2. One sentence under it, big and centered, in plain words.
3. **Three painted boards as buttons** (pictures with links): Play it, How we play, What's done. Made from our own painted wood or paper and our own letters (`src/ui/small`, `public/assets/paint`, `src/ui/fonts`), rendered in a browser page with a see-through background, so they sit well on white and on dark.
4. **A moving picture**: she runs through the dark, Glim reads a line, the house lights up. An animated `.webp` or `.gif` made from our own film (GitHub plays those by itself, an mp4 in the repo it doesn't), 900 dots wide or so, calm, 6 to 10 seconds, loops without a jump, under 8 MB.
5. Then short, each with one strong picture: how you play (the coding screen, big enough that the code is readable), playing with two, the big programs one writes from an empty page, the people of the town (the picture with all of them together comes from people-a, path below), the map with the six islands.
6. How to start, in three short steps. What's done and what's left as a small honest table per island (numbers from `docs/STATE.md`, never more than what's true). For whoever builds on it: the commands and the table of folders, folded away in `<details>`.

Headings can be painted strips too, with `alt` text. Everything readable by a screen reader, every picture with `alt`. It has to look right on GitHub in **light and dark** and on a phone (GitHub's column is about 830 dots wide, on a phone 360): use plain HTML that GitHub allows (`p align="center"`, `img width`, `table`, `picture`, `details`, `sub`), no scripts, no style attributes, no outside pictures, no badges from other servers.

## Rules
- Words: simple, warm, short, American spelling, no exclamation marks. Never "AI", never "powered by". No names of real people except "Mo", no mail addresses. Say honestly that it's a game Mo and their sister play and that it isn't finished.
- Only pictures of our own game. Nothing of other artists, not even small.
- Pictures into `docs/github/` (webp, all together under 20 MB). Work in your own copy: `git -C /Users/yaseenmo/Developer/unlit worktree add -q -b live/page /Users/yaseenmo/Developer/unlit-try/live/page main && ln -sfn /Users/yaseenmo/Developer/unlit/node_modules /Users/yaseenmo/Developer/unlit-try/live/page/node_modules`. Never edit in `/Users/yaseenmo/Developer/unlit` itself, never push, no `git add -A`. Commit with `git -c user.name=moyaseenn -c user.email=233395818+moyaseenn@users.noreply.github.com commit`, last line `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Hand in with `node tools/ready.mjs page "what"` from your copy, it puts the piece into the real game by itself.
- Pictures of the game: `dist/UNLIT.html` in a Playwright browser with `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`. Put `?film` behind the address and the clock stands still until you call `window.tick(1/60)`, in bits of 12 to 20 with a short pause. `?go&at=65-strings` starts at a house, `window.ready` says when it's there. Good examples to copy from: `/Users/yaseenmo/Developer/unlit-try/live/lead/.cache/film.mjs`, `close.mjs`, `title.mjs`, `quay.mjs`, and `/private/tmp/claude-501/s/257038339302/scratchpad/drive8/marisol.mjs`. Good pictures that exist: `/Users/yaseenmo/Developer/unlit-try/shots/for-mo/`. `cd /private/tmp/claude-501/s/257038339302/scratchpad/drive6` first (make it), then a browser starts without waiting in line. `ffmpeg` and `magick` are there.
- **Look at the finished page yourself**: a small local HTML with GitHub's column width, once white, once dark (#0d1117), once 390 wide, screenshots of all of it, and go over them like Mo would. Then make it better one more time.

## At the end
One message to the lead: the page is in, the path of one long screenshot (light) and one (dark), what you'd still make nicer.
