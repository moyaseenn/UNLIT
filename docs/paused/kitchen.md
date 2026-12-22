# The Ferry Kitchen, paused December 21, 2026, 6:13 PM

**The job.** The fourth house of The Quay, 65-recipe, shape `cook`, and the small language it needs. A cook does every step the player writes in plain words ("crack egg into pan"), to the letter and completely happy about it. Floor 2 is a plan in words that really runs, floor 3 puts a line of Python under every step, the beacon goes from a spoken wish to steps to a program.
**Where it stands.** **Nothing is written yet.** All the reading is done and the design below is a plan, not built. Main has no 65-recipe either, only its entry in `src/content/skills/cs65.ts`.
Transcript, brief on line 1, last notes on line 167 (README.md says how to read a line):
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_e0090968-34e/agent-ad11b39a914f767f5.jsonl`

## Where it's built
In its own copy, `/Users/yaseenmo/Developer/unlit-try/cook`, with its own server on `http://127.0.0.1:4183`. The lead started that one (process 95236) and it was still running at 6:25 PM. In that copy it may change `src/stage/*`, `src/content/town.ts`, `tools/words/*`, `dev/*`, and add the house and `tests/plain.test.ts`. Main is only for reading.
The copy is main as of 5:55 PM. Since then main changed in src/comma, src/content/puzzles, src/engine/explain and 65-variables, and nowhere in the stage or the word tools.
Before any change, 6:07 PM: tsc clean, `npx vitest run tests/body.test.ts tests/shape.test.ts` 27 of 27, `node tools/words/check.mts 65-faults` 165 programs and 0 wrong.

**New since the stop:** `docs/OBJECTS.md` in main (6:30 PM) makes this house a dented stew pot on stone feet with a stove pipe.

## The design
**1. The language, `src/stage/plain.ts`.** A house says which sentences it knows and what each one is in Python: `'crack {x} into {y}': 'crack("{x}", "{y}")'`.
- One line of words becomes one line of Python with the same number, so nights, moth and errors keep working. Words can have twins (`into|in|onto|on`).
- Everything goes to small letters outside of quotes. List marks, please, then, now, first, articles and the full stop drop out, so "Crack the egg into the pan." works.
- A gap in quotes takes any text, so "piano" is answered by the kitchen itself. A bare gap is a name, a number or a text, and two words become `big_bill`.
- Floor 2: `take {x}` is `it = {x}`, `times {x}` is `it = it * {x}`, `call it {x}` is `{x} = it`, `show {x}` is `print({x})`. A lantern called `it` shows what he's holding.
- A sentence nobody taught him stops at that line, and he answers in his own way: a word he doesn't know, a thing that isn't there, or two steps in one line.
- Around the engine goes a second one with the same `Engine` interface. It translates, puts the kitchen's Python in front of every check, and turns the columns back to the words. Build it with `Object.create(host, …)`, not by spreading. The checker and the tests use the same translation.

**2. The kitchen.** An honest little simulation in Python, kept as text in a TypeScript file. Things have a place, something in them, and are hot, cooked or broken.
- The rule that makes it funny: **the pan and the cup hang on hooks, and what hangs holds nothing.** An egg cracked "into" the hanging pan slides onto the stove.
- Put, crack, pour, light, wait, flip and serve work on anything: flip the table, serve the stove, pour water into his hat. On a wet floor he slides out of the door.
- The cat never stays where you put her, and she leaves a hot stove by herself.
- The nights are how the kitchen stands that evening. On night 1 the pan is still on the stove from lunch, on night 2 it's on its hook. So a step you left out works once, by luck.
- Every step prints one line that a machine can read.

**3. What you see.** One small interface, about `{ wall(words), show(kitchen), act(step, after, ms) }`, optional on `Host`. The bench drawing is a simple SVG in `dev/flat-kitchen.ts`, because the artists draw it again later. The words he knows are painted on the wall.
**4. Floor 3 and the beacon.** The steps stand on the wire with a Python line under each. They can travel as comment lines, so the numbers stay true. The beacon has two phases, words first. That needs a new field (like `plan`) in `town.ts` and `spec.ts`, and a second writing phase in `floor.ts`.
**5. Who speaks.** Glim reads the line out, the cook does it and is delighted. Name idea: Otto, nobody has it yet. Part for the machine: the parrot's mood in steps.

## Learned
- An exception from the kitchen's Python arrives with its class name and the player's own line. That code isn't traced, and names that start with `__` don't show up as lanterns.
- The cook wants more time than the stage gives now (5,200 ms for a run). For jobs with a `test`, `traceIndex` is 0 even when only a later night stops.
- Files a house imports need `.ts` at the end, or the checker can't load them.
- The checker has to learn the words in `passes()`, `open()`, `opener()`, the scrap run, `newer()`, the lantern check and `frame()`.
- No comma in a print, no `#` and no 65.prog.expect in this house. 65-first teaches those, and it comes after. The word algorithm only once people have felt it, and al-Khwarizmi belongs to 65-arithmetic.

## Next step
Read what it hadn't read yet (`src/stage/openers/*`, `glow`, `fold`, `nights`, `dials`, `pick`), then write `src/stage/plain.ts` with `tests/plain.test.ts`, first with "Crack the egg into the pan." Read `docs/pictures/look-check/what-they-said.md` before drawing anything.

## Before it's done (in the copy)
`npx tsc --noEmit -p .`, `npx vitest run tests/body.test.ts tests/shape.test.ts tests/plain.test.ts`, `node tools/words/check.mts 65-recipe 65-faults`. Then play it on `http://127.0.0.1:4183/dev/floor.html?id=65-recipe&step=floor0` as somebody who knows nothing, wrong in many ways. If the page can't find the new house, touch `dev/floor.ts` there.
