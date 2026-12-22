# The Crane and the Customs House, paused December 21, 2026, 6:13 PM

**The job.** Two houses of The Quay again from nothing: 65-variables (the Crane, Marisol, shape `ride`, the hook hangs as high as its number) and 65-booleans (the Customs House, Inspector Dov, shape `argue`, you prove him wrong with one night you type yourself). Guide: `docs/WRITING.md`.
**Where it stands.** The Crane is written from the first line to the last, but only floors 1 and 2 have been played, and not completely. The Customs House isn't started, its file is still the old one, but its design is done.
Transcript, brief on line 1, last notes on line 182 (README.md says how to read a line). Section 5 there has the design of both with all their lines:
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_e0090968-34e/agent-af6bd855f6c2c3978.jsonl`

**New since the stop:** `docs/OBJECTS.md` (6:30 PM) makes the Crane a giant fishing rod with a reel, and the Customs House a pair of scales. The Crane's `kind`, `features` and `alive` were written before that. It also needs two hooks (floor 3 and the beacon), and that file only has one.

## The Crane, `src/content/town/places/65-variables.ts` (not committed)
Marisol counts all day and loses her place. A second name that keeps a number is how you never lose yours. On the roof she rides up herself and doesn't mind losing count.
- `node tools/words/check.mts 65-variables`: 149 programs, **0 wrong, 0 to look at**, 6:24 PM, run for this note.
- Played on the bench (pictures `g.jpg` and `h.jpg` in `/private/tmp/claude-501/s/257038339302/scratchpad/crane`):
  - Floor 1: the opener, and the wrong answer with the 2 and the 3 mixed up ("hook hangs at 4. The load is at 7."). The right answer wasn't played in its new form with two lines.
  - Floor 2: the argument with Marisol, `hook = hook + 5` ("The hook was never at 1. The crate still stands there."), and the right answer, which lit it. `hook - 2` / `hook + 7` lost its first letter because it was typed too early, so that one hasn't really been seen.
- Never played, only checked by the program: floor 3, the beacon, all three returns. Nobody but its writer has played any of it.

## Next step
Play floor 2's first wrong program again (wait longer before typing). Then floor 3, best with `hook = -3` / `lunch = hook` / `hook = lunch`, where you and your lunch both stay in the sea. Then the beacon (swap two hooks) and the returns, each right once and wrong in every written way. Then write the Customs House.

## 65-booleans, the design
Dov enjoys saying no, and he's sure his lines say what his rules say. Night after night you show him whom he turned away and whom he let in, until on the roof he asks you. Arrive: "Papers? No. Lamp? Yes. Any questions? No." Lit: "Was I wrong about you? Yes." Part: `mood >= 6 and mood < 12`.
- **Floor 1** (bool.compare). Argue with `print(weight < 20)`: he claims 20 or less gets in, and only exactly 20 proves him wrong. Then two lines, frame `print(weight « » 20)` / `print(age « » 10)`. The man with exactly twenty has been standing there since Tuesday. Wrong: `<`, `>`, `=>`.
- **Floor 2** (bool.equal 1, join 0.6). Opener carry, not argue: `flag = "Red"`, then `== "red"`, `!= "blue"` and `== "red" or "blue"`, typed False, True, blue. Red or blue boats may land. Best wrong answer: `print(flag == "red" or "blue")`, and the sign says blue to a man who only accepts yes or no.
- **Floor 3** (bool.range 1, join 0.8, trap 65.bool.join). Argue with `print(hour > 9 or hour < 12)`, proofs 3 and 22: "At three in the morning? So that's why they knock." Line 1 is True while he's awake, from 9 and no longer at 12. Line 2 is True while he sleeps.
- **Beacon.** "You tell me. Do they come in? I'll stamp whatever you say." A range, an equal and a join, plus an older sum such as `bag + box <= 20`. Done: "Yes. I said yes. It didn't even hurt." `another` works here.
- **Returns.** A lamp on the stairs with two switches (`top != bottom`), two more to invent. No `if` anywhere, the next house teaches that.
- True story, maybe, at the lamp: George Boole 1847 and Claude Shannon ninety years later (sources [21] to [23] in `docs/research/stories-past.md`, addresses not looked up yet). **The Drawbridge next door was thinking of one too, and two in a row aren't allowed.** Only one of the two gets one.

## For the lead: two mistakes in the stage, still there
1. `src/stage/perform.ts`, `play()`: `mine` is taken before `show(from - 1)`, and `show()` stops everything. So the first stretch of every carry opener ends at once and its lanterns are missing. Take `mine` after it.
2. `src/stage/editor.ts` line 173: in a frame with a single line, Enter runs the program instead of going to the next gap. Two lines work.

## What the stage can't do yet on a ride
Turning a dial in a toy opener should move the hook. A stop on the way (the crate) isn't shown. The goal of night 1 is already drawn during the opener, and an empty board covers the front of the building. Heights beyond -3 and 12 need a limit. "The load is at 7" doesn't fit a lunch. `another` can't be checked for a ride, so the Crane has none.

## Good to know
- The Crane's `features` are new (two hooks on ropes, crates up from the sea floor, a lunch box), so whoever draws the front has to read them.
- The job said "argue on every floor", but the checker refuses the same kind of opener twice running.
- These visitors are used elsewhere, so invent others: ticket seller, candle maker, tired cook, tea seller, man up a ladder, ship captain, librarian, street singer, stage manager, lift operator, pancake cook, box-office girl, parcel carrier, tired cashier.
- Play it: `node .cache/play.mjs 'http://127.0.0.1:4176/dev/floor.html?id=65-variables&step=floor2' <picture prefix> 1366 768 'wait 4000; shot a; type hello; key Meta+Enter; wait 3000; shot b'` (floor2 is floor 3, `&write` skips the opener). At the end both houses together: `node tools/words/check.mts 65-variables 65-booleans`, then read everything a player sees in one go and cut a third.
