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

## Plan after those land
1. Pick the look, fold in the critics' best points (edit DESIGN.md).
2. Vertical slice: title, cold open, first buildings, the code stage with Glim driven by real traces, save, sound. Play it. Fix it.
3. Scale out with workflows: world kit + 165 buildings, 6 islands, content for every step, 25 bosses, Mothbook, Big Sign, shop, races/co-op, map, settings.
4. Blind solver check for every task's words (a model that sees only what the player sees must solve it on the real engine).
5. Beginner playtests by fresh agents in a real browser, fix, repeat. Performance on weak GPU. Chromium, Firefox, WebKit, file://. Sizes 1093x520 to 2560x1440.
6. Pack, README, push command for Mo, pictures all along (SendUserFile).

## Design details settled in my head
### Stage (code scene)
- Sign over the door shows the needed output in dead bulbs; matching characters light. Multi-line and values too. DOM/canvas component placed at the building's projected sign spot.
- Code: CodeMirror 6, no gutter, no box, glowing type, 20px min. Cmd/Ctrl+Enter runs. Run control is a lamp pull-cord hanging near the building. Other controls are console-style key prompts, not buttons.
- Glim is drawn on a canvas over the code. TraceEvents are grouped into steps (one per 'line'), with snapshots so it can go back. Speed starts ~420 ms per step and accelerates so a whole run fits ~7 s; right arrow steps, space plays, R replays.
- Variables are paper lanterns with name tags in a row above the code; lists are strings of small lanterns; two names on one list share a cord. Given values are lit lanterns, not locked lines of code.
- 'out' flies to the sign. 'test' shows the road taken. 'call' dives to the def line and returns with the value. 'err' trips Glim and lets a moth out of that line.
- First try at readable speed, the rest faster and faster, one lamp and one rising note each.
### Building states: dark, floor 1, 2, 3 (guided steps 0,1,2), beacon (solo, index 4 in the old deck), gold (recall, index 3, from the next day on). "I know this one" = go straight to the beacon.
### Districts (last skill ends at a Great Moth gate)
Saltwick: strings variables first types arithmetic packing conversion | input output booleans conditions sequences loops functions | params while loopctl text format lists listmethods | tuples maps grids library random records files csv | history git-start git-inspect git-stage git-commit git-push git-branch git-review git-merge git-sync git-conflict | errors prompts workshop objects objects2
Deepwick: indices cost sets functional json | classes containers adt stacks queues debug workshop | links linked nodes binary search chains hashing | recursion memo sort sorts quick | trees bst heap priority | graphs network bfs dfs dijkstra parallel
Cogwick: division decisions text scan arrays types methods program | state driver equality order inheritance strategy | validation exceptions trace tests | index generics events encoding repository files
Foxwick: agent plan frontier climb minimax slots | odds bayes payoff future q audit
Starwick: rates spread chance vectors shape dot matvec multiply octave | rows systems spaces rank nullspace reduction eliminate | maps determinant inverse eigen eigenspace diagonal markov | projection orthogonal fit curves fourier compress pca rates-of-change descent
Dawnwick: features split scale nearest estimate error alert | tree forest cluster linear perceptron | fit hidden filter sequence attention final
### Content per building (to be authored by a fleet, src/content/town/): name, kind of building, owner (name, look, voice), idea in 8 words, arrive/lit/gold lines, and for each of 5 steps: ask (owner, <=20 words), job (exact, <=45 words, names in backticks), say (Glim, 2-4 bubbles <=24 words replacing `teach`), done, nudges x3 (point, idea, shape with ___ holes).
### Explainer: src/engine/explain: error or wrong output -> {species, title, say, line}. Species also for logic slips (case, space, off by one, order, extra print, printed instead of returned, text vs number).
