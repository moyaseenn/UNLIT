# Explain, paused December 21, 2026, 6:13 PM

**The job.** `explain({ task, code, report, lang, history?, files? })` turns a run that went wrong into one short sentence Glim says, a second one for "Why?", the exact place in the line, a fix and a comparison. It also gives every mistake its moth (64 kinds in `moths.ts`). The floors and the building sites use it already (`src/stage/floor.ts`, `site.ts`).
**Where it stands.** It works for Python, Java and Git. One test is red and the last round of checks is missing.
Transcript, brief on line 1, last notes on line 2636 (README.md says how to read a line):
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_37d1e47a-112/agent-a53494e3457da3a9b.jsonl`

## How it works
`src/engine/explain/`: a small interpreter of its own (`mini/`) runs the player's program again, tries single small changes, and believes one only if every night would then come out right. It answers in this order: a proven slip, the shape of the difference, following the wrong value back, a plain sentence. Git has its own files (`git-errors`, `git-goals`, `git-steps`).

## What works, and how we know
- `npx vitest run tests/explain`: **810 of 811**, 2.2 s, 6:20 PM, run for this note. Behind it are 310 Python programs in the real engine, 129 Java ones from recordings, and the wrong lines people type in Git.
- Every sentence it says about all planted wrong answers in the lessons, read by the word judge from 6:09 to 6:11 PM: Python 2,188, Java 666, Git 280, no fault.
- The comparison marks on 6,649 wrong nights: none bad, 6:08 PM. The Git sweep (121 tries, 103 cases): never at a loss for words, 6:04 PM.
- How good the answers are, measured before the last small changes: of 2,188 in Python 1,364 are proven and 161 (7.4 %) only get a plain sentence. Of 666 in Java 497 are proven and 18 (2.7 %) plain. In Git none is plain.
- Speed: 1.7 ms for a usual Python answer, 139 ms for the slowest. Java 1.8 and 86. On a very busy laptop up to 1.6 s.

## Red right now
`tests/explain/moths.test.ts`, "has a wrong program for every one that code lets out": `quick-nod` and `tangled-thread` have none.

## Next step
Add one try for each to `tests/explain/git-cases.ts`, then run the suite. `quick-nod` is a review decision made too early, too late, or yes to a wrong line (`git-goals.ts` 288 to 292). `tangled-thread` is a merge that got stuck (`git-errors.ts` 94 to 108, `git-goals.ts` 342 to 350).

## After that
1. The new Java recording finished right after the stop, and nobody has looked at it: 1,098 of 1,098, 6:13 PM, `.cache/explain/java-reports.new.json`. Keep a copy of `explained-java.txt`, put the new recording over `java-reports.json`, run explain-check for Java, compare with `changed.py`, and read every change. Then the same for Python and Git.
2. Once more `loose-check`, `java-room`, `slip-check`, `room-check`, `leak-check`.
3. Three tests aren't written. steady: never throws, whatever report comes in, with the normal stack and small random changes from a fixed seed. compare: the marks give back both texts. bank: no word fault, a ceiling for plain answers, at least 97 % of the Python runs replayed exactly.
4. More wrong Python programs: `total == 5` on a line of its own, sorting numbers that are texts, `while n > 0 do`, the same program twice, a tuple where a list was asked. Delete `tests/explain/run.py`, nobody uses it.
5. It had just started on this: a building site hands over `checks: [{}]`, so a misspelled lantern name can't be matched with the right one. The question was whether the names can be read from the trace.

## Commands (from /Users/yaseenmo/Developer/unlit)
- `.cache/explain/go.sh explain-check java-reports.json java` (also `python-reports.json python`, `git-reports.json git`). It writes `explained-java.txt` and prints the counts.
- `.cache/explain/go.sh cases-check python bad` (or `java`, or `all 60 120` for a part), `.cache/explain/go.sh said-faults .cache/explain/java-reports.json java`, `python3 .cache/explain/changed.py <old> <new>`.
- `node tests/explain/record-java.mjs` records only new Java programs. With `--all` it records all 129 again, which is needed after a change of the Java engine. Each one takes a second or more.
- Don't run `.cache/explain/edit1.py` to `edit14.py` again, they're one-time changes that are already in.

## Learned
- A module that exports something called `then` breaks `await import`. It's called `road` now.
- Give every sentence a shorter second way. Without one, anything over the word limit falls back to the plain sentence.
- "Just", "easy" and "simply" are banned in the second sentence too. Every `fix` needs a second sentence.
- Mistakes that need two changes are left out on purpose, and so are repairs that are only true by luck.
- 64 kinds of moth instead of the 40 that were asked for, because each one needs another fix. Three of them live only in the street: upstream, sleepwalker, stubborn-scales.

## Needs from somebody else
- The street has to call `streetMoth(puzzle)`. Nobody does yet, so those three never appear.
- Nobody draws `compare` yet. Glim's balloon centers its text, so a fix with several lines looks wrongly pushed in (`src/stage/paper.ts`, `stage.css`).
- Banned words in the engines' own rule texts (`python/rules.ts`, `world.py`, `java/rules.ts`, `git/goals.ts`), and Git's misleading help for `git commit "text"`.
- `@lezer/java` and `@lezer/common` come in only through other packages. The Java engine needs them as well.
