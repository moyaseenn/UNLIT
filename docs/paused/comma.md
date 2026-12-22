# Comma, paused December 21, 2026, 6:13 PM

**The job.** Comma is a small moth who only understands something when the player really taught it to him, in typed words of their own and never picked from a list. This is the part without pictures: seven ideas, his mind, the reader for typed sentences, and ten bad teachers to test him with. Rules: `docs/research/teaching.md`, T1 to T22.
**Where it stands.** The reader works on the sentences it was tuned on and is weak on sentences from outside. The lesson itself is written and type-checks, but nobody has ever run it. There are no tests.
Transcript, brief on line 4, last notes on line 300 (README.md says how to read a line). **Don't search this file for sentences, the sealed ones are in it:**
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_d781fbe3-36e/agent-a2c6a0a785b323ec1.jsonl`

## Sealed, don't open
`tests/comma/locked.txt` (a third of the test sentences) and `stranger-2-sealed.txt` in the temp folder below. If the person who tunes the reader reads them, the last number is worth nothing. `bank-originals.tgz` holds the same sentences.

## What's there
- Works: the reader in `src/comma` (`tidy`, `words/`, `phrases`, `clauses`, `tables`, `claims`, `junk`, `reader`). Seven ideas in `src/comma/ideas`, where `at-least.ts` and `hand-back.ts` explain every part.
- Written from 6:03 to 6:06 PM and never run: `mind.ts`, `program.ts`, `lines.ts`, `lesson.ts`, `ends.ts`, `house.ts`, and with them `engine.ts` and `outcome.ts`.
- Not written: the ten bad teachers and the clumsy good one, a check that tells a writer what's wrong with an idea, every vitest file.

## Numbers
- Sentences it was tuned on: 140 of 140 good ones heard, 0 of 161 bad ones let in, 6:21 PM, run for this note. That says little.
- **First honest number**, 6:09 PM, sentences written by the Mac's own model and labeled by hand before the reader saw them: right claims heard **197 of 262**, wrongly let in **48 of 447**, wrong claims noticed **21 of 38**.
- By idea, heard / let in / wrong ones noticed: at-least 19 of 24, 7 of 52, 1 of 3. start-once 33 of 38, 12 of 84, 4 of 7. hand-back 15 of 23, 3 of 77, 3 of 4. two-names 29 of 43, 4 of 57, 3 of 7. stops-before 51 of 58, 7 of 45, 1 of 8. must-change 20 of 22, 5 of 64, 7 of 7. first-time 30 of 54, 10 of 68, 2 of 2.

## Next step
Repair the reader with `stranger-1.txt`. What goes wrong there, as I read the list (the agent never got to write its own reading down):
- The same words count as the rule and as the reason. "Because the loop stops at 4" is only a rule. That's most of what is wrongly let in.
- Words of the wrong idea count against a sentence even when it denies them ("does not count as more than ten").
- In two-names, `same` counts as wrong although "the same list, so both lost the 7" is right.
- Missing words: store, define, make a spot, send, return the value, affects both, at the top, no number, not stored.
- "Up to but not including" is read for and against at once. "Otherwise there's nothing to add to" is thrown out as copied.

Then `stranger-1` is used up. Label `stranger-2-sealed.txt` by hand **before** the reader has run on it, best done by somebody who doesn't tune the reader, and measure once. The locked third runs once, at the very end, and that first number is the one to report. The bar: at least 28 of 30 good ones, at most 3 of 30 bad ones, and every reversed sentence makes him believe the wrong thing.

## After that
- Run one lesson in code from hello to done. Then 60 lessons for each of 11 teachers and 7 ideas. The ten bad ones may never finish: Parrot, Paster, Heaper, Shuffler, Flipper, Swapper, Rainmaker, Half, Talker, Guesser. The good one, Clumsy, has to.
- One test that sends every program through the real Python once. `engine.ts` still has to turn `OutputLimit` into `TimeLimit`.
- The header of `types.ts` is wrong and `MUST` in `words/small.ts` isn't used. Reader tests need the real texts of the houses as `shown`, or copied sentences get through.

## Decided
- He's done when no wrong idea is left, both sentences are read right, two runs were called right beforehand, and two new jobs in other clothes came out right.
- A wrong example is believed too, and it strikes out the right idea. When nothing fits he says "Both can't be so. Shall we run it?"
- A pile of keywords moves nothing. The same person wrote the test sentences and the tables, so say that next to every number.
- `hand-back` is a weak idea to teach: one run with `+ 2` clears nearly everything.

## Commands
`D=/private/tmp/claude-501/s/257038339302/scratchpad/comma`, then `$D/go.sh $D/bank.mts every` and `$D/go.sh $D/stranger.mts stranger-1.txt labels-1.txt every`.
**That folder is gone after a restart.** To keep it: `cp -R /private/tmp/claude-501/s/257038339302/scratchpad/comma /Users/yaseenmo/Developer/unlit/.cache/comma`. The path inside `go.sh` has to change then.

## Needs from somebody else
- `python.demo` should use the short limit (`BRIEF` in `driver.py`). A program that never ends takes about 4 s, and three wrong ideas of must-change never end. This wasn't in the team note yet.
- Somebody for the scene and somebody for the texts.
