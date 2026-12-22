# Ferry Office and Drawbridge, paused December 21, 2026, 6:13 PM

**The job.** Two houses of The Quay again from nothing: 65-names (the Ferry Office, Tomasz, shape `market`) and 65-conditions (the Drawbridge, Wen with her cat, shape `chase`). In both, new people stand in the queue on every step, about six, and nobody twice. Guide: `docs/WRITING.md`.
**Where it stands.** **Nothing is written yet**, both files are still the old houses. All the reading is done and the design below is a direction, not tested in any way.
Transcript, brief on line 1, last notes on line 159 (README.md says how to read a line):
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_e0090968-34e/agent-addf5575cd5ee8aaf.jsonl`

**New since the stop:** `docs/OBJECTS.md` (6:30 PM) makes the Ferry Office a tall chest of drawers with names on them, and the Drawbridge a huge clothes peg lying on its side. Read it before you write `kind`, `features` and `alive`.

## 65-names, the design
This house may only use the three print skills: no comma in a print, no `+`, no `a = b`.
For thirty years Tomasz called everybody "passenger" and never sailed himself. By the roof he calls everyone by name, and the last name on the last list is his own. Arrive: "I called passenger. Forty people stood up."
- **Floor 1** (name.show, a frame with two gaps: quotes or no quotes). `NOW BOARDING`, then `passenger`. In the queue: a diver still dripping, twins in one coat, a very small knight, somebody under a blanket ("Nobody"), a baby who is really called "Passenger". Opener carry: `cat = "Pickles"`, `print("cat")`, `print(cat)`. One grumble has to fit every wrong answer: "That's not my name. I would know." Done: "She waved. At me. Did you see that?"
- **Floor 2** (name.store, a `test`). The new boat has no name. The player christens it under `boat`, hangs up the ticket (`passenger`), `SAILS ON` and the boat's name. Wrong: `print("boat")`, no quotes, the value first, nothing hung up. Opener toy.
- **Floor 3** (name.good, a `test`, trap 65.print.text). His cousin takes over at six: "She reads. She doesn't guess." The gate `SEAL ROCK` is written once, under a name that tells what it is. Wrong: typed twice, `x`, `seal_rock` (a lie tomorrow). Opener argue: "It's called `heaviest`. So it's the heaviest."
- **Beacon** (with `want`). `"LAST CALL"` in quote marks at the top and the bottom, `passenger`, an empty line, `stop`. Last in the queue is a man in uniform, "Tomasz". Lit: "Attention please. The clerk is out. The clerk is sailing."
- **Returns.** Flower cards (`you`, `me`). Something shouted several times, under a name of your own. Labels where the word and the name are the same word.

## 65-conditions, the design
Wen is the bridge while Grandpa finally sleeps. She makes the noises herself, because he wakes up when he doesn't hear the clunk. On the roof he opens one eye. The first word on the sign drives the bridge up, half or down.
- **Floor 1** (if.two, a frame with three gaps). `UP` when `mast` is more than 4, otherwise `DOWN`. A tall ship, a duck, a bathtub with oars, a floating choir that is exactly 4. Grumble: "I'm wet. Why am I wet?" Wrong: no else (UP, then DOWN), turned round, the edge at 4. Opener toy.
- **Floor 2** (if.indent and if.nest). `UP` for tall ones, `HOLD THE CAT` only if `cat` and only going up, `CLUNK` after every boat. Wrong: CLUNK pushed in, the cat line not pushed in, an `else` for CLUNK. Opener carry with roads.
- **Floor 3** (if.chain, trap 65.if.two). Over 8 `UP`, over 4 up to 8 `HALF`, else `DOWN`. Wrong: separate ifs, the wide question first. Opener argue with an old cat (`age` over 3 asked before over 10). Done: "Half. I didn't know I could do half."
- **Beacon.** A night with fog, all of it together plus one older idea. Last in the queue is Grandpa in slippers. Done: "He opened one eye. He said, good bridge."
- **Returns.** Two separate ifs that may both answer, a chain on a number that has to be worked out, a nested choice. Together they have to prepare chain and nest for the first build (the parrot).

## A true story: only one of two neighbors can have one
It was thinking about story 12 here (pushing in comes from ABC, the colon came because beginners were lost). The sources, [63] and [64] in `docs/research/stories-past.md`, aren't looked up yet, and the word Python may not appear in it. The Customs House right next door wants one too (see crane-and-customs.md). At most two in the street and never two in a row, so settle it before anybody writes one.

## What the stage can't do yet (read in the code, not tried)
- `drive` only gets passed on, nothing moves yet, and only the first line drives. So "UP, then DOWN" can't squash the ship.
- The bench has no queue: windows with tags and the grumble balloon.
- Jobs with a `test` never let the person in the queue grumble. One grumble per step has to fit every wrong answer, even a program that stopped.
- "Climb it" stands under every shape. No opener lets you push a line in and out by hand. `another` can't be checked for a beacon with a `test`.

## Next step
Write 65-names floor 1, play it right and wrong on the bench, then go up floor by floor.

## Commands (from /Users/yaseenmo/Developer/unlit)
- `node tools/words/check.mts 65-names 65-conditions` has to end with 0 wrong. `show.mts <house> <step>` shows what a player sees.
- Bench: `http://127.0.0.1:4176/dev/floor.html?id=65-names&step=floor0` (floor0 to floor2, beacon, return0 to return2).
- `node .cache/play.mjs '<url>' <picture prefix> 1366 768 'wait 2500; shot a; type hello; key Meta+Enter; wait 3000; shot b'`.

## Before it's done
Read the slip alone as a stranger, read all `done` lines in a row, make sure nobody stands in the queue twice, cut a third of the words. Somebody else has to play it.
