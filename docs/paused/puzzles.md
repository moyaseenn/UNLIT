# Puzzles, paused December 21, 2026, 6:13 PM

**The job.** A factory for the short puzzles that moths, Great Moths, races and reviews play with: guess (what does it say?), mend (fill a gap), order (put the lines right), hunt (find the wrong line) and step (what's in it now?). Every puzzle has to be proven by a real run, none may use something nobody has been taught yet.
**Where it stands.** 6,122 puzzles for 166 lessons are made, proven and stored. Six stored ones are known to be wrong, their seed is fixed already, and one full build brings that into the game.
Transcript, brief on line 1, last notes on line 1729 (README.md says how to read a line):
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_37d1e47a-112/agent-ae6002f2d3315e39f.jsonl`

## Where things are
- `tools/puzzles/seeds/*.txt` is what people write. The rules for a seed stand on top of `tools/puzzles/seed.ts`. `build.ts` makes the puzzles, proves them and writes `src/content/puzzles/*.json` (1.13 MB).
- `src/play/puzzles.ts` deals them and judges an answer. The one change to it that isn't committed is a comment.
- What has been taught where comes from `src/content/path.ts` and the finished houses (`readRoad` in `scope.ts`), not from the old deck.

## What works, and how we know
- Whole build, 6:08 to 6:11 PM, 3:10 minutes: guess 1,015, mend 2,259, order 792, hunt 1,664, step 392. 0 problems. Every lesson has at least 6 guess, 6 mend, 4 order and 6 hunt, which is what was asked or more.
- `npx vitest run tests/puzzles`: **81 of 81**, 0.4 s, 6:21 PM, run for this note.

## Red right now
- `node tools/puzzles/verify.mjs --town`, 6:11 PM, 25 s: **6 bad**, all from 65-booleans/4. It uses `<=`, and its house doesn't show that. The seed is fixed since 6:12 PM (`seeds/65-03.txt`, now `dice < 7`) and built alone without a problem, but the stored files still have the old ones.
- In a real browser only an older set was proven (5:26 PM, Chromium): 1 bad, `67-strategy/1h2`, because the game compiles all checks of a Java job together. `Judge.java` judges that way now (`failing()`), but nobody has proven it in a browser again. Firefox and WebKit never ran.

## Next step
From /Users/yaseenmo/Developer/unlit, one after the other, never two builds at once:
1. `node tools/puzzles/build.ts` (3 to 10 minutes, it only writes when there are 0 problems)
2. `node tools/puzzles/verify.mjs --town` (should say 0 bad)
3. `node tools/puzzles/verify.mjs --browser=chromium --tabs=4`, then the same with firefox and webkit (both are installed)

## After that
- Read about 30 of the new ones as a player: `node tools/puzzles/read.ts 65-names/6` for one, `read.ts 60 moth` for sixty mixed ones. The agent was in the middle of that (65-strings, 65-names/6 and /7, 65-booleans, 65-conditions) and wrote nothing down that bothered it.
- `.cache/puzzles/road.mjs` and `places.mjs` should list nothing. Then the last counts with `stats.mjs`, `bylang.mjs`, `throwable.mjs` in the same folder.
- One line for the comment of `Choice.text`: spaces and line breaks count.
- **The houses of The Quay are being written again** (tower-and-boat, ferry-and-bridge, crane-and-customs, kitchen). When they stand, run `verify.mjs --town` again, because what's been shown where will have changed. 65-recipe and 65-faults have no puzzles at all.

## Learned
- 65-names is on the road but not in the old deck. It was split off from 65-strings.
- The skill maps (`src/content/skills`) have 405 houses that aren't on the road yet. None of those has puzzles.
- A gap filled with something like `random.Random()` can be right by luck, so `make.ts` refuses it.
- Words now also stay away from score, test, gambling (a prize wheel became a shortcut), beer, weapons and religion.
- Limits for a seed: 12 lines, 46 columns, job 18 words, why 20, slip 18.
- `.cache/puzzles/put.mjs <file>` replaces seeds, `seedof.mjs 65-text/3` prints one. Never run `rewrite.mjs` again.
- A JDK 21 lies in `.cache/puzzles/jdk`. The build needs it for the Java puzzles.

## Say these gaps openly
- The guesses are newly written, they aren't the deck's own prediction questions.
- Git puzzles use the engine's fixed scenes, and some Git orders have only 3 lines and one extra. There are no step puzzles for Git, and only some for Java.
- Mistakes that end in an endless loop are left out. Levels and times are estimates.
- Java and Git have no finished houses, so those puzzles are only checked against the old deck.
- Some lessons have no hunt that can be thrown at a street moth: 65-strings, 65-conversion, 65-output, 65-csv, all of Git, a few in 66 and 67 (`throwable.mjs` lists them).

## Needs from somebody else
- The 16 kinds of mistake (`MOTHS` in `src/play/puzzles.ts`) have to stay the same words as `HUNTED` in `src/engine/explain/moths.ts`. Port 4184 was its port. Nothing runs there now.
