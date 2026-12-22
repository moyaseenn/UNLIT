# Paused work

Paused December 21, 2026, 6:13 PM by Mo's wish: the art style first. Everybody goes back to these once the style is down.

| Piece | File | Next step |
|---|---|---|
| Java engine | [java.md](java.md) | Cut `m14` (seed 33) and `m16` (seed 44) down, repair `finally` and `catch` in `weave.ts`, run the four seeds again. |
| Sound | [sound.md](sound.md) | Run the edit for the quiet effects that never ran, measure all effects again, then fix three hard edges on Deepwick. |
| Explain | [explain.md](explain.md) | Add one Git try each for `quick-nod` and `tangled-thread`, so the last red test turns green. |
| Puzzles | [puzzles.md](puzzles.md) | Build the whole set once more, because one fixed seed isn't in it yet, then prove it in three browsers. |
| Comma | [comma.md](comma.md) | Repair the reader with the first outside sentences, then run a whole lesson in code for the first time. |
| Memory | [memory.md](memory.md) | Write the four missing methods of `doors.ts`, then `next.ts`, until main type-checks again. |
| Radio Tower and Sweet Boat | [tower-and-boat.md](tower-and-boat.md) | Nothing written yet. Write floors 1 and 2 of 65-strings from the design and play them. |
| Ferry Office and Drawbridge | [ferry-and-bridge.md](ferry-and-bridge.md) | Nothing written yet. Write floor 1 of 65-names from the design, play it right and wrong. |
| Crane and Customs House | [crane-and-customs.md](crane-and-customs.md) | The Crane is written. Play its floor 3, beacon and returns, then write the Customs House. |
| Ferry Kitchen | [kitchen.md](kitchen.md) | Nothing written yet. Write `src/stage/plain.ts` and its test in the cook copy, first "Crack the egg into the pan." |
| The street | [street.md](street.md) | Write points 1 to 6 (tones, no light) in one go, run `gray.mjs`, fix the three weakest, repeat. |
| Nothing floats | [attached.md](attached.md) | Write `touch.ts`, run only the "floats" rule over Saltwick, look at what it says before adding rules. |
| Moths | [moths.md](moths.md) | Lengthen the wing nets, draw the eyes, look at Comma and work on him in rounds. |
| People, way B | [people-b.md](people-b.md) | Let go by Mo at 6:10 PM. Only what's worth keeping, for whoever builds people next. |
| People, way C | [people-c.md](people-c.md) | Once the style is down: black and paint for one person (Tomasz or Nura), then our two players. |
| House shapes in the street | [acts.md](acts.md) | Nothing written yet. Write `src/world/acts.ts` with Ride and Market, later Chase. |

## Before you go back to one
- Red in main at 6:36 PM: `npx tsc --noEmit -p .` shows 32 errors, all from Memory's unfinished draft (`src/memory/doors.ts`, `tools/memory`). In `npx vitest run tests/explain` one of 811 is red.
- Two folders of test tools are in the temp folder and **a restart deletes them**. Comma and Memory need them. Save them with
  `cp -R /private/tmp/claude-501/s/257038339302/scratchpad/comma /Users/yaseenmo/Developer/unlit/.cache/comma` and
  `cp -R /private/tmp/claude-501/s/257038339302/scratchpad/lab /Users/yaseenmo/Developer/unlit/.cache/memory-lab`.
- `docs/OBJECTS.md` is new since the stop and decides what every building is. The four notes about houses say what that changes for them.
- The first ten notes point at lines in transcripts. To read one line (never print a whole file, they go up to 38 MB):
  `sed -n '185p' "<transcript>" | python3 -c 'import json,sys; c=json.load(sys.stdin)["message"]["content"]; print(c if isinstance(c,str) else "\n".join(b.get("text") or (b.get("input") or {}).get("command","") for b in c))'`
