# Java, paused December 21, 2026, 6:13 PM

**The job.** Real Java for the 24 CS 67 lessons, inside the page and without internet, behind the same contract as Python (`src/engine/types.ts`). Every answer in the lessons has to pass and every planted mistake has to fail, from one packed file, in Chromium, Firefox and WebKit.
**Where it stands.** It works and the game can use it. Random programs compared with JavaScript still turn up rare wrong results, so it isn't finished.
Transcript, brief on line 1, last notes on line 2020 (README.md says how to read a line):
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_f70eec20-c57/agent-a69ef0313a42916d6.jsonl`

## How it works
- `src/engine/java/`: javac itself runs as WebAssembly (npm `@live-codes/java-wasm` 0.1.0, TeaVM). `weave.ts` then rewrites the bytecode: limits, the story of the run, repairs for TeaVM's own faults. One wasm per program, a fresh start for every check. The player's own source is never changed.
- `public/assets/java/`: built 5:51 PM, 10.38 MB, 3.03 MB gzipped. Code and assets have to match each other at all times, because the explainer's recorder runs them too.

## What works, and how we know
- `npx vitest run tests/java`: **232 of 232**, 45 s, 6:25 PM. Run for this note, on the code as it stands.
- After the very last change (5:51 PM): `stale.mjs` 15 of 15, `levels.mjs` nothing wrong, 5:57 PM. Before it (5:15 to 5:36 PM): `endless.mjs` 273 of 273, `tryloops.mjs` 22 of 22, `constf.mjs` 82 of 82, `rem.mjs` 400 pairs, `arith.mjs` 51,728 values, 0 wrong. All in `.cache/java/work`.
- `node tests/java/all.mjs chromium`: 3,422 of 3,422, no surprises, 387 s, 5:10 PM, packed file in a real browser. That was **before** the later engine changes, so it has to run again.
- `node tests/java/browsers.mjs chromium`, 5:11 PM: start 124 ms, a small task 252 ms, the same code again 1.7 ms, stop() 3 ms. Endless and greedy programs all ended. **One red**: "stopped runs end as Engine,Stopped,Stopped". Its cause is fixed since, the check wasn't run again.
- Firefox 162 and WebKit 27.2 only ever ran an earlier build. Firefox needed 3.4 s to warm up on a busy laptop.

## Red right now
Four runs with random methods finished at 6:11 PM, after the agent's last look: 28,960 calls, **178 wrong** (`.cache/java/work/out/fz-11.txt` 148, `fz-22.txt` 3, `fz-33.txt` 8, `fz-44.txt` 19). Before the fixes it was 219 of 29,220. The agent's "down to 14" was read off files that weren't finished.
1. Two times a caught exception is null in `catch (RuntimeException e)`, and the whole program breaks off. That's probably most of the 148 (seed 11), not checked.
2. 28 listed places where Java prints something else. The two shortest: `fz-33.txt` program 41 `m14(7,3)` (the exception thrown in `finally` should win, the older one comes out) and `fz-44.txt` program 53 `m16(0,0)` (a `catch` is entered though nothing threw).
3. Six times `Error: jump too far`: methods longer than 32 KB after weaving. A player would see an engine error.

## Next step
Cut `m14` and `m16` down to a few lines (`one.mjs` runs a single method, `stale.mjs` is a list of small ones) and look at how `weave.ts` treats `finally` and handlers. The last repair sits right there: `keep()`, because a `catch` or `finally` saw an old value of a variable. TeaVM has that fault by itself, at every level. Then the null exception.

## After that
- Long jumps: wide ones, or javac's own words ("code too large", kind `Compile`).
- None of the last findings is a lasting test yet. For `tests/java/cases.ts`: endless loops in methods that return something, `5 / 0` typed as numbers (caught and not), a switch with only `default` whose question does something, values read in `catch` and `finally`. For `library.txt`: `5.0 % 0.1 -> 0.09999999999999973`, `Math.log10(1000) -> 3.0`, `Math.cbrt(64) -> 4.0`, `Math.rint(2.5) -> 2.0`, `Math.ulp(1.0)`, `Integer.MIN_VALUE / -1`.
- Sorting for ever stops after 8 s without a line. Idea: `GLANCE` in `machine.ts` from 4000 down to 16 or 32 and a look at the clock on every step. Measure what it costs.
- The stop() check in `browsers.mjs` needs a program that surely still runs after 300 ms: `LongStream.range(0, 1000000000000L).sum()`.
- Then everything again with the final assets: vitest, `all.mjs` and `browsers.mjs` in all three browsers. `.cache/java` goes at the very end, the rebuild needs it until then.

## Commands (from /Users/yaseenmo/Developer/unlit)
- Rebuild: `node src/engine/java/lib/build.mjs .cache/java/npm/_live-codes_java-wasm_0.1.0/live-codes-java-wasm-0.1.0.tgz` (with no file named it asks npm).
- Fuzz: `cd .cache/java/work && node fuzz.mjs <seed> 60 30 > out/<new file>.txt`. Four at once take 6 to 10 minutes. Wait for the last line ("... surprises") before you believe a number, and never let two runs write into one file.

## Good to know
- The automatic check refused the download of a JDK, so nobody should get one another way for this. Expected values come from recorded JDK 21 results. The puzzle maker has a JDK in `.cache/puzzles/jdk`, and this agent left it alone on purpose.
- Say these gaps openly: no files, network, java.time, zip, Timer or `%t`. Threads run one after another at start(). Hex floats and the tiniest decimals are off. No `Math.fma`, no `multiplyHigh`, no ArrayStoreException. `Map.of` takes null without a word. A method reference on null can't be caught. System.err isn't shown. A hang inside the library is noticed after about 10 s.
- Port 4176 is the shared bench, so the dev check runs over a socket file (`.cache/java/dev.sock`).

## Needs from somebody else
- The explainer matches Java's messages by their words and uses `detail`. After any change there: `node tests/explain/record-java.mjs --all`.
