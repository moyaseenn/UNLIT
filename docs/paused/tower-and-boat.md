# Radio Tower and Sweet Boat, paused December 21, 2026, 6:13 PM

**The job.** Two houses of The Quay again from nothing: 65-strings (the Radio Tower, Nura) and 65-first (the Sweet Boat, Auntie Bo). Both have the shape `climb`. The owner and the building stay, everything else is new. Guide: `docs/WRITING.md`.
**Where it stands.** **Nothing is written yet**, both files are still the old houses. All the reading and the design are done, and the design is below. It was rereading `cold-open.ts` so that floor 2 follows from it.
Transcript, brief on line 1, last notes on line 185 (README.md says how to read a line). Section 5 there has the full design with every line people say:
`/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/wf_e0090968-34e/agent-a2875fe07cb9fe86f.jsonl`

**New since the stop:** `docs/OBJECTS.md` (6:30 PM) makes the Radio Tower one giant old radio and the Sweet Boat a boat folded out of one sheet of paper. Read it before you write `kind`, `features` and `alive`. The beacon below needs her sister's chair on the roof, and that file doesn't have one.

## 65-strings, the design
Every night Nura calls into the dark and ends with "Over", which means "now you". Nobody has answered since the moths. The player's first word gets one blink, then a call. On the roof her sister answers and tells her to go to bed. After that she never says Over again.
- **Floor 1** stays word for word as it is. Only add `uses: { '65.print.text': 1 }` and `shape: 'climb'`. Done: "First word out of here since the moths. Over."
- **Floor 2** (65.print.lines 1, text 0.7, own words, a `test`). Opener carry: `print("SOUP")`, `print()`, `print("NO SPOONS")`, stops on line 1 (road) and 3 (value). Ask: "Something blinked out there. It wants to know who we are. Over." At least 3 lines, each longer than the one above, and that's the stair they climb. Says "Line 2 is 4 long and line 1 is 9. That stair goes down." or "Line 1 is empty. That is a hole, not a step." Best wrong answer: the longest on top, a tower standing on its head. Done: "They know who we are now. I'd nearly forgotten. Over."
- **Floor 3** (65.print.marks 1, text 0.5, lines 0.4, trap 65.print.text). Opener toy with two dials: `print("TODAY\n{{ | ,\n,\","}}FRESH{{ | ,\n,\","}} FISH")`, goal TODAY and "FRESH" FISH. Ask: "You have the headphones. What did they say? Word for word. Over." Two lines: who calls, then what they said in double quote marks. Wrong: no marks ("So who says that, the ship or you?"), `/n` so the sign shows a slash and an n, bare quotes inside. Done: "Good. My sister thinks I make these up. Over."
- **Beacon.** Ask: "That chair is my sister's. Say something only she would know. Over." First and last line the same, between them an empty line and something her sister always says, in quote marks. Done: "Go to bed, she says. That's her. That's really her." Lit: "Shh. They are all answering. Every ship." Another: single quotes outside.
- **Returns.** A girl with a joke (a question, an empty line, the answer: "I tell the end first. Every time."). A fish seller whose customers can't read: `><(((">` and one swimming back, `<")))><`. A painter with `print("WET/nPAINT")`: "My sign says `/n`. What is a `/n`?"
- Part on the machine: `print("\"SQUAWK!\"")`.

## 65-first, the design (first ideas, less settled)
Auntie Bo hands you a sweet and takes it back. She trusts no number until you've said it by hand. At the end you keep the sweet.
- **Floor 1** (65.prog.comma 1). Opener carry: `cups = 4`, `print("cups", cups)`, `print("cups", cups * 2)`. Party bags, frame `bags = «guests + spare»` / `print("bags"«, bags»)` / `print(«"sweets", bags * 3»)`. Wrong: the comma inside the quotes, `print("bags ", bags)` with two spaces, no comma. Done: "Twenty-one sweets. Twenty, now. I had one."
- **Floor 2** (65.prog.expect or whole). Opener set, night 3 by hand. The jars and the eaten ones: "All right. It was me."
- **Floor 3** (65.prog.whole 1, expect, comment, trap 65.print.text). An empty page, their own party, their own numbers, and first a note with what it will say (`# 21`). The test compares the note with the sign: "The note says 20. I said 21. One of us is wrong." The number may not stand typed anywhere else.
- **Beacon.** Lemonade, `cups`, `price`, lemons cost 10 in all, below zero on night 2.
- **Returns.** Switch a line off without throwing it away ("He has a cold. He is not gone."). The lift operator with values in the middle of a sentence. The pancake cook or the box office.
- Part: `print("Biscuits:", biscuits)`. The old file has good lines worth keeping.

## Check these first, nobody knows yet
- Can a job with a `test` and no lanterns have `checks: [{}]`, or does it need `[{ setup: '' }]`?
- Does the toy dial take `\n`, `\"` and a bare `"` at the end?
- `another` probably fails the checker when the beacon has a `test`.

## Next step
Write floors 1 and 2 of 65-strings, run the checker, then play them on the bench, right once and wrong in every written way.

## Commands (from /Users/yaseenmo/Developer/unlit)
- `node tools/words/check.mts 65-strings 65-first` has to end with 0 wrong. `show.mts <house> <step>` and `try.mts <house> <step> -` in the same folder.
- Bench: `http://127.0.0.1:4176/dev/floor.html?id=65-strings&step=floor1`, steps floor0 to floor2, beacon, return0 to return2. It counts from 0, so floor0 is floor 1.
- `node .cache/play.mjs '<url>' <picture prefix> 1366 768 'wait 2500; shot a; type hello; key Meta+Enter; wait 3000; shot b'`. It cuts its steps at every `;`, so none may stand in what you type.

## Learned
- No true story for either house. The only one that fits (Katherine Johnson checking the computer by hand, story 13) belongs to 65-errors.
- A tab is one cell on the board and looks bad, so `\t` only belongs in `deep`. The word harbor is spelled two ways in the town, so avoid it.
- Before done: read only the slip, the lanterns and two nights as a stranger, read all `done` lines in a row, then cut a third of all words. Nothing is done until somebody else has played it.
