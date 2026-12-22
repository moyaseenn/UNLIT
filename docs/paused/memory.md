# Memory, paused December 21, 2026, 6:13 PM

**The job.** Mo: "The algorithm that picks what comes next has to be perfect." This is the part without pictures and without saving: what each player has down, what's slipping, what they mix up, what comes next, and the two kinds of light. It also has to be proven against simpler plans with made-up players.
**Where it stands.** The lab found a rule that wins. The real files are about two thirds written, the piece that chooses is missing, and there's no test yet. **Main doesn't type-check because of this unfinished work.**
Transcript, brief on line 4, last notes on line 189 (README.md says how to read a line):
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_d781fbe3-36e/agent-a382f2d29211bd69f.jsonl`

## Written in src/memory (between 6:08 and 6:12 PM)
- `fsrs.ts` is the only one that was checked: 4.7788 and 53.8787 days until 90 %, the published numbers are 4.7777 and 53.8694 (6:09 PM, `lab/vec.mts`).
- These type-check and never ran: `log.ts` (one entry per go, a new evening starts at 4 AM, a date more than a day ahead counts as the first evening), `town.ts` (jobs, houses, streets, finals), `evidence.ts` (who's to blame for a broken line), `skill.ts`, `past.ts`, `pairs.ts` (lookalikes side by side until it went well twice), `mind.ts` (`read(log, map, now)`), `light.ts` (beacons need 2 nights, a proof 28 quiet days).

## Broken right now
`npx tsc --noEmit -p .`: **32 errors**, 6:15, 6:21 and 6:36 PM, all in this piece.
- `src/memory/doors.ts`, 21. It was saved as a draft on purpose. Four methods it calls don't exist anywhere, not in the transcript either: `openRounds`, `openNews`, `openBuild`, `openComma`.
- `tools/memory/ours.ts` 3, `player.ts` 2, `rivals.ts` 5, `world.ts` 1. They still import lab drafts that were deleted at 6:08 PM.

## Next step
1. Write the four methods of `doors.ts`, then `next.ts`, which proposes an evening (rounds, something new, the build, one question for Comma), always leaves several doors open and gives one plain reason. The old lab version (`pick`) can be read on transcript lines 249, 253, 257, 260, 268, 276 and 280, in that order.
2. Move `tools/memory` to the new names, until tsc is green.
3. `tools/memory/sim.mts`: at least 200 players of each kind, against the 2-5-12 plan, longest wait first, and fixed 2-7-21-60. Use new seeds, because 0 to 99 were used for tuning. Six new kinds of player: a complete beginner, somebody who took CS 65 a year ago, only Saturdays, five weeks off, a guesser, always takes help.
4. `tests/memory`: more practice never lowers a skill, a clean solo go never shortens its life, the order within a day hardly matters, thousands of entries in under 50 ms, two different clocks.

## What the lab showed (simulated, 40 players, seeds it was tuned on)
The newcomer has 60 % of school maths and no code. The student knows most of CS 65 and half of CS 66, a bit faded.

| | newcomer: skills that hold / finals passed | student: the same |
|---|---|---|
| nothing comes back | 51 / 0.04 | 246 / 1.08 |
| the old 2-5-12 plan | 59 / 0.09 | 251 / 1.26 |
| fixed 2-7-21-60 | 79 / 0.43 | 258 / 1.62 |
| FSRS at 85 % | 82 / 0.45 | 275 / 2.27 |
| **ours** | **92 / 0.51** | **283 / 2.77** |

## Decided, and why
- Choose by the simplest rule: what has faded in a job's skills, per minute, and something new counts 0.3. A cleverer rule only won by 0.46 ± 0.46 and 0.84 ± 0.56, so it isn't worth it.
- Lookalike jobs matter most. Without them 8 skills fewer hold. The real maps have 280 such pairs.
- Stay in one street at a time. With all of them open, 0.27 finals instead of 0.61.
- Every go counts with its share, not only the first one of an evening (+2.3 ± 0.4). That goes against rule R6 of the research, so say it openly.
- Two grades only, and one culprit per broken line. Mended alone counts as half a review. The same job, story or data again is worth less. The chooser adds no extra time for a job that will likely be missed, because leaving that out did no harm (+0.44 ± 0.42).
- Trying another night by hand isn't help. With a scrap a go counts 0.6, with the pieces 0.3. If the answer was shown, the main idea counts as gone.
- Nothing is ever overdue, and the player never sees a grade or the reason.

## Commands
`npx tsc --noEmit -p .` and later `npx vitest run tests/memory`. The lab's scripts are in `/private/tmp/claude-501/s/257038339302/scratchpad/lab`, and **a restart deletes them**. To keep them: `cp -R /private/tmp/claude-501/s/257038339302/scratchpad/lab /Users/yaseenmo/Developer/unlit/.cache/memory-lab`. Nine rules with 100 players each take 5 to 17 minutes.

## Needs from somebody else
- From whoever writes houses and builds: for every job its skills with shares, minutes, story, data and shape, and which skill sits on which line and in which wrong program.
- From the stage: active minutes, the help taken, and which lookalike was used. The lead has to swap out the old rules in `src/play/progress.ts`.
