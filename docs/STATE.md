# Lead's working notes (read this first after any break)

## The ask, word for word in short (Mo, Dec 21, 2026, 1:50 PM)
Demolish the old game Relay and build what it should have been. 1,000 times better, unrecognizable. Full freedom on look, name, characters, story, screens, teaching, code, tech. Every old plan, rule and saved taste is history, my taste decides. Only the idea stays: a game that teaches Mo and his sister to code by writing real code that actually runs. Two laptops, hers isn't a Mac, must work on both. Banned look: cream page, menu bar, pill buttons, cartoon bird, lesson beside an editor. If it feels like a website or homework, start over. Don't settle for the first idea. Beautiful, fun, pushed much further than normal. Old code: github.com/moyaseenn/relay-cs branch claude/relay-preview-2. Build in a NEW folder, leave the old game and saved progress alone. Reuse the 165 lessons and the engine if they earn it. RESUME.md lists what never got finished: finish what matters, throw out the rest. Any free package is fine. Don't ask questions, don't wait, don't stop at a plan or demo. Build it, play it like someone who never coded, fix what's bad, keep going. Send Mo a picture whenever there's something new to see. Done = the whole game built, everything works, proud to put my name on it.

Hard limits that still hold: never touch ports 5173, 4177, 4178, 4202 or their data. Pushes/PRs/deploys are Mo's (prepare the command). Stage explicit paths. QA ports 4170-4176, 4179, 4180. Replies to Mo in the Mo output style, voice.py over 80 words, call wrap_up before the final message. Paid extra usage stays off.

## Decisions
- Name UNLIT (UN dark, LIT glowing). Folder ~/Developer/unlit, own git repo, branch main. Design in docs/DESIGN.md.
- Everything runs in the browser, one HTML file, file://, offline. Pyodide 314 (Python 3.14), Java in-browser (TeaVM javac preferred), Git on isomorphic-git, WebRTC room code for two laptops.
- Engine contract: src/engine/types.ts. Asset loader: src/platform/assets.ts. Packer: tools/pack.mjs -> dist/UNLIT.html.
- No hiding of checks. A failing try is shown in full: values, what it said, what the sign needed.
- Old repo clone for reading: /private/tmp/claude-501/s/257038339302/scratchpad/old/relay-cs (dump: lessons-full.json, bank-full.json one level up). Re-clone from GitHub if gone.

## Workflows
1. wf_f70eec20-c57 "unlit-engines" (task whf6h8cgx): deck, python, java, git, net builders, then one attacker each.
2. wf_af3ebdac-ae6 "unlit-look" (task wy6g8l1pf): four looks in .cache/look-a..d/ (shots/), three design critics. I pick the look by eye, then write docs/ART.md.

3. wf_37d1e47a-112 "unlit-core" (task wdlgrwiq7): src/audio, src/play save+progress+records+wardrobe, src/engine/explain + moths species, puzzles factory (tools/puzzles, src/play/puzzles.ts, src/content/puzzles), then an attacker each.
- Writing guide docs/WRITING.md, town plan shape src/content/town.ts (District, Place, StepWords, OwnerLook), run-to-moments src/stage/script.ts done and tested.
- NOT started yet: content fleet (town planners then writers, then blind solvers), world kit, stage, ui, play state machine.

## Plan after those land
1. Pick the look, fold in the critics' best points (edit DESIGN.md).
2. Vertical slice: title, cold open, first buildings, the code stage with Glim driven by real traces, save, sound. Play it. Fix it.
3. Scale out with workflows: world kit + 165 buildings, 6 islands, content for every step, 25 bosses, Mothbook, Big Sign, shop, races/co-op, map, settings.
4. Blind solver check for every task's words (a model that sees only what the player sees must solve it on the real engine).
5. Beginner playtests by fresh agents in a real browser, fix, repeat. Performance on weak GPU. Chromium, Firefox, WebKit, file://. Sizes 1093x520 to 2560x1440.
6. Pack, README, push command for Mo, pictures all along (SendUserFile).

## Design is now v2: "LIGHT IS SOLID" (docs/DESIGN.md is the truth)
The critics (wf_af3ebdac-ae6 journal) moved it from "cozy town + code scene" to one rule: lit holds you, dark is an outline you fall through, programs decide what is lit, a program's answer becomes the ledges you climb. Moths are programs that lie, beaten by throwing a value (counterexample). Boss = read it, feed it, fix it, with ledges driven by the moth's own code. The player is a program too (speed, jump, glow). The roof = courses written in code, sent to the sibling. Plant a moth. Reader and Runner. Road order in src/content/path.ts (if/lists/loops/functions early, one Git door per district).
Dropped: three shops, race on written code, records board, page-through example every time, `teach` paragraphs shown by default.

### Stage mechanics
- Code: CodeMirror 6, no gutter, no box, glowing type, 20px min. Lamp pull-cord runs it. Key prompts like a console game.
- TraceEvents -> moments (src/stage/script.ts, tested) -> Glim on a canvas over the code. Verdict first (all tries decided in 1.5 s), slow only on a new idea or a failure (rewind to just before it went wrong).
- shapeOf(value) -> ledges in front of the building; goal = same shape as dark outline; pairs flip every 3 s until you type.
- Floor = opener (toy | leap | walk) + write. 12 words before the first press, 60 per floor.
### Building states: dark, floors 0,1,2, beacon (solo, index 4 in the old deck), gold (recall, index 3).
### Text budget for authors (replaces the table in WRITING.md where they differ): ask 12 words, job 35, Glim 2 lines of 14, done 10, nudges 20 each, `deep` 60 (only when asked).
### Explainer/species by slip, see DESIGN.md "Moths".
### Fresh problems: "Encore" steps are mostly the same story with _next names, not fresh. The bank (103 lessons x 9) is fresh. 62 lessons (math, ai, ml) have none: write new ones (RESUME.md's biggest unfinished item).

### From the learning critic (in DESIGN.md): Carry (player walks the flame through the code, 3 choices, judged by the real trace), night board, set-the-night, adaptive pieces, pull the thread (backwards from the wrong bulb: out -> print line -> read -> set line), tags tied to lanterns, hatch for return, scraps signed N. for all hints (Glim is only the machine), returns after 2/5/12 days copper/silver/gold, boss health five flames.
### Engine follow-ups needed after wf 1 lands: `read` and `calc` trace events in Python (AST instrumentation, events added to types.ts), same for Java if cheap; a fast runner for toys (re-run on every dial turn < 30 ms); a runner for the player's own program (speed/jump/glow, `if in_air`, def) ticking ~10/s; roof course runner; moth programs with dark(n)/strike(n).
### First two buildings get re-authored by me: building 1 = fixed text only (its 6 fixed-text tasks), building 2 = names (65-names, split out of 65-strings). `#` comments wait.
### save/progress builder worked from design v1 (gold after a day, embers, wardrobe). Needs an update to returns 2/5/12 and floors-only gate rule.
