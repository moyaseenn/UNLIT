# How a house is written

For everybody who writes a house, a build, a final or a moth. This is the one document for it. Read in this order: `docs/ASKS.md` (Mo's words), `docs/LEARNING.md` (how the game teaches, it decides when two notes disagree), this page, your street in `docs/curriculum/` and its skills in `src/content/skills/`, then two finished files: the house `src/content/town/places/65-faults.ts` and the build `src/content/builds/quay.ts`.

One house is one file, `src/content/town/places/<id>.ts`. One build is one file in `src/content/builds/`. The exact shapes are the types in `src/content/town.ts` and `build.ts`, with a comment on every field.

**What a house is for.** Somebody walks up knowing nothing about the idea. Twenty minutes later they've used it three times, each time in a way that surprised them, and two or more nights later they do it alone on the roof, mixed with something older, without help. It has to be so much fun that they'd tell somebody about it, and it has to be the kind of fun that *is* the idea. If you could swap a floor for a quiz question, throw the floor away.

## Who reads it
A 14-year-old who has never coded and doesn't like reading, and an 18-year-old who has a little. English is not everybody's first language. If a sentence can go, it goes. If a word needs a dictionary, it goes. If a coding word is needed, the thing is seen first and named second.

## The evening, in order
1. You walk up. The owner says `arrive`.
2. At a socket the **opener**: a small program and something to do with it, with the hands. Glim says `tell[0]` before, `tell[1]` after.
3. The owner says `ask`. The order slip shows `job`, the lanterns say what they are (`given`).
4. The **night board** shows night 1 and night 2 taking turns: what hangs in the lanterns, and the answer as a dark outline. The other nights are behind shutters.
5. The player writes. On floor 1 somebody who has never written the idea alone gets the `frame`: the answer with a third of it missing. On floors 2 and 3 the wire is empty. Pulling the scrap gives `notes[0]`, then `[1]` with its `code`, then `[2]`. Asking for more gives `deep`.
6. It runs. All nights right: the answer turns to light and does what this house does with answers (its shape), the owner says `done`. One night wrong: that night plays, slowly, so you see where it goes off, and the moth sits on the line.
7. **Two or more nights later** the roof: the `beacon`, alone, no help, this idea and at least one older one. Then `lit`, and N.'s own version next to yours (`another`).
8. On later evenings, three `returns`: somebody else, somewhere else, with a job that quietly needs this idea and three to six older ones.

What's written on the wire has at most 9 lines, 34 letters each. Lists have at most 12 things.

## The shapes: what an answer does
Never two houses of the same shape in a row, and at most a third are climbs. Put `shape` on the place. The three floors and the beacon stay in every shape, what the light does changes.

| Shape | What happens | What you write for it |
|---|---|---|
| `climb` | The answer is made of light and solid. You climb your own words. | Answers with several lines of different length, so there's something to climb. Give the player words of their own to choose where you can (`test`). |
| `mend` | The house has a program, and it's wrong in three places. | `starter` with the faults in it. Openers of the kind `point`. The first fault stops the machine, the second is one it can't even start with, the third runs and is just wrong. |
| `argue` | The owner is sure of something that isn't true. | Openers of the kind `argue`: `claim`, `night` with one gap « », `holds` (Python that is True as long as the claim holds), at least two `proofs`. Then the job is the true version. |
| `market` | Strangers queue at the counter, each with their own values, and get what your program says. | `queue: { who, grumble }` on the step. One name for every night, five or more. The nights are the people: each of them wants something you'd forget. |
| `ride` | A name's value is the height of the hook you stand on. | `ride: { hooks, ends }`: one or two names, and where they hang when the program is done, one entry for every night, from -3 (under water) to 12 (the roof). The job says which name is the hook. |
| `chase` | Your program drives something while things come at it, one after another. | `drive`: what each first word of the output makes it do (up, half, down, left, right, wait), and a `queue` of who comes. |
| `cook` | Somebody does your steps to the letter, and nothing you didn't say. | Verbs that do exactly what they say, with funny results when a step is missing. Only The Ferry Kitchen so far. |
| `duet` | One writes a function, the other one calls it without seeing it. Alone, the owner is the other one. | A function job, and a second one that only calls it. From Lamp Street on. |

## The floors
- **Floor 1** shows it once, right, and playing, and then you do it. Write a `frame`: the answer with about a third of it missing, two to six gaps, each gap one decision about the idea and never a word to copy. Only what stands in « » can be typed.
- **Floor 2** is the same idea in another little story, on an empty wire.
- **Floor 3** has a `trap`: an older idea that looks as if it would do. Name its skill. The job doesn't say which one it takes. This is where the idea turns from "today's trick" into something you choose.
- **The beacon** comes two or more nights later. This idea and at least one older one, an answer of another form than the floors had. If the shape of the floors gives it away, change it.
- **Returns** never use the story, the data or the form of anything before, and never name an idea. The three of them use the idea in three different ways.
- Every floor is a step up. Three floors with the same trick and new nouns is a failure.

## The openers
The small thing you do with your hands before you write. Never the same kind twice running in one house. At most 8 lines, a different little situation than the job's, and never the answer with other names. **Nothing that counts is ever picked from a list**: values are typed, roads are walked.
- `carry`: the player carries the flame through the program and stops one to three times, only where the new idea acts. `road`: which line is next (they walk there). `value`: what this line makes or shows (they type it). `out`: does the loop go round again. `lantern`: which name is read. Best the first time an idea appears.
- `toy`: the program is already running and its values are dials `{{6|1..9}}`. Best for feeling how a thing moves. The goal takes two or three turns to find, and turning at random isn't the fastest way.
- `argue`: type the one night that proves the owner wrong. Best when nearly everybody believes the wrong thing.
- `point`: the program goes wrong in front of you, you send the flame to the line. Best for faults.
- `set`: night 3 is empty, you say what it should show. Best when the job itself is the hard part. It's the cheapest way to make sure the order was understood.
- `leap`: three planks, one holds. Fast and funny, counts for nothing. At most one in a house.

## The job
1. **Every step says what it needs**: `uses: { '65.loop.total': 1, '65.if.else': 0.4 }`. One skill has 1, the older ones their share of the work. The memory lives from this. Be honest: what must the player really bring to this answer?
2. **Nothing may be needed that no house before has shown**, and what's new must be in the opener or the scrap of this very floor, in the same form. The checker reads every answer and says what isn't known yet.
3. **`job` is enough.** Somebody who saw the opener and reads only the slip, the lanterns and nights 1 and 2 can write a right answer without guessing. What to show, in which order, what happens at the edges: ties, zero, an empty list, exactly the limit. A rule that only exists behind a shutter is a mistake.
4. Exact text and names stand in `backticks`, letter for letter. The slip never repeats the ask and never disagrees with it.
5. Four to six nights. Night 1 is ordinary. Night 2 changes exactly the thing that shows the rule. The others go for the edges.
6. **More than one right way.** At least one answer, better two that go different ways. If the words can be the player's own, use `test` instead of a `want` on each night: a look at what the program did, on as many nights as you like. The small words for it are in `src/content/judge.ts` (`each`, `kinds`, `nights`, `says`, `both`), and it answers in at most 18 words: what went wrong on which night, said like a person. Then give two answers that differ a lot, and wrong programs that a lazy test would let through.
7. **`wrong`**: two to four programs people really write, each with its slip in plain words, starting with a verb. Take them from the skill's `slips` in the map. Each one fails on some night, and the first night where it fails should be beautiful or funny to watch. This is what most evenings consist of, so build it first.
8. "Show" for the sign. "Return" for what a function gives back, from 65-functions on. In 65-functions itself "give back" comes first.

## What a house leaves behind
- `part`: one to four lines the player understood here, for the machine of this street. The street's build is made of them.
- `another`: N.'s own way of lighting the beacon, the `line` where it differs, and why, in at most 16 words. Not better, different, and N. says what it costs.
- `gift`: what it adds to the street once lit.
- `moment`: about one house in five has a true story, from `docs/research/stories-past.md` and `stories-machine.md`. The trouble comes first and the player solves it, then the light shows who was stuck on it, where and when, in at most 25 words. If the puzzle works the same without the history, leave the history out. Two sources, both opened. Never asked about afterwards.

## The builds
See `builds/quay.ts`. The owner has **wishes, not a text to copy**, and each wish is a `test` over many nights. Each slice: one spoken `ask`, one or two `wishes`, three `help`s (one night by hand, the steps by name, the smallest piece that already does something), at least two whole answers that go different ways, and wrong programs with the wish they break. After the last slice comes `change`: the owner wants something different now that it works, and one old wish may break. `sister` is a smaller program of the same kind, the very last help. No slice may be done before it starts, and no slice takes longer than fifteen minutes.

## Who talks
- **Owners** want one thing. They talk like people in the middle of their day. Each has one habit you could imitate, and it colours how they talk without being in every line. They never mention code, variables, functions, lists or programs. They talk about bread, boats, tickets, bells. Look at who's already in town before you name somebody: `grep -rhoE "owner: \{ name: '[^']+'" src/content/town/places`.
- **Glim** is the flame that runs the code. Literal, quick, brave, very dry. It says what the machine does, never what the player should feel. "I read top to bottom. Always." "I don't guess." It never writes code, never hints, never knows what the owner wants. No contractions in Saltwick, rarely later. When something isn't understood, it's Glim that didn't understand.
- **The order** (`job`) is nobody's voice. As plain as a recipe.
- **N.**, the old lamplighter, wrote the scraps years ago in pencil. Private, a little grumpy, warmer as the islands go on. "I always forgot the last one." N. talks about the wire, the lantern, the line, and never gives the answer.

## The limits (checked)
| Field | Limit |
|---|---|
| `name` | 3 words |
| `arrive`, `ask` | 12 words |
| `job` | 35 words, shorter is better, one action a sentence |
| `given` | 6 words each |
| `tell` | 1 or 2 lines, 14 words each |
| opener `ask`, `claim` | 10 and 12 words, `why` 14 (16 for `point`) |
| `done`, `lit` | 10 words |
| `scrap.notes[0]`, `[1]` | 20 words, `[2]` is the shape with `___` holes |
| `deep` | 60 words |
| `slip` | 14 words, starts with a verb: "leaves the quotes off, so…" |
| `idea` | 8 words, starts with a verb |
| `who` in returns, in a queue | 4 words |
| `grumble` | 9 words |
| `part.says`, `another.says` | 14 and 16 words |
| `moment.told`, `thing` | 25 and 5 words |

About 60 words on a floor before `deep` and the scraps. Code in backticks counts as one word.

## Sounding like people
- No exclamation marks from Glim or in orders. An owner may use one in a house at most.
- No emoji, semicolons or long dashes. No puns that need explaining. No real brands, and real people only in a `moment`.
- **Never praise.** "Fourteen. The rope can take fourteen." is what success sounds like. What happened in the world is the reward.
- Words never shown: lesson, task, exercise, correct, incorrect, course, student, kids, display, simply, easy, oops, great job, let's, Python, Java, Relay, quiz, test, score.
- Humour comes from character and situation, never from the learner being slow.
- Nothing scary, cruel or romantic. No alcohol, gambling or weapons. Money is coins. Religion stays out. Names come from many places. American spelling.
- It is always night until the very end. People have been managing by candle and by hand.
- **Vary.** The trap is the same little rhythm everywhere: number, full stop, dry remark. Once in a house at most. Some people answer with a question, some with half a sentence, some just get on with it. Somebody should make you laugh, somebody should make you feel something. Read all your `done` lines in a row at the end. If two have the same shape, change one.
- A house is a tiny story. What the owner wants on the ground floor is not quite what they need by the roof.
- Everything the player sees has to be possible in the world: what an owner talks about is on the front of the house (`kind`, `features`, `alive`).

## The moths (Great Moths at the gates)
Three to five eyes, each about a different house of the street, never a Git one, the hardest last. `read` is a program that calls `dark(n)` for the ledges that go out, 0 to 6. The player stands where it's safe, so two to six go dark, and finding out which takes real reading: 4 to 8 lines. `throw` shows a program and what it claims, and one or two of the three values catch it. `mend` has one wrong line. The moth has a character. It's never cruel, a little sad, sometimes funny.

## Before you hand it over
1. `node tools/words/check.mts <id>` prints `0 wrong`, and you looked at every line it wants a look at. It runs every answer and every wrong program, on every night. For a build: `node tools/words/builds.mts <id>`.
2. Play every step for real on the bench, as somebody who knows nothing: `http://127.0.0.1:<port>/dev/floor.html?id=<id>&step=floor0` (floor1, floor2, beacon, return0 to return2, `&fill` puts in an answer, `&write` skips the opener). With pictures: `node .cache/play.mjs '<url>' <out> 1366 768 'wait 1500; shot a; type …; key Meta+Enter; wait 2500; shot b'`. Play it right once, and wrong in every way you wrote down. Look at the wrong ones longest.
3. Read only the slip, the lanterns and the first two nights. Could a stranger do it? What would they type first? If that's not among your answers or wrong programs, it should be.
4. Somebody who didn't write it plays it. What they stumble over is a mistake in the house, not in them.

## Good and bad
Bad ask: "Can you help me write a program to calculate the total weight of all cargo?"
Good ask: "Six crates on the hook and no idea what they weigh."

Bad tell: "A for loop is a control structure that iterates over a sequence."
Good tell: "I pick up one crate, do the lines below, go back for the next."

Bad job: "Write code that sums the weights."
Good job: "`crates` is a list of weights. Add them all up and show the total once, at the end. An empty hook weighs `0`."

Bad done: "Great job! You solved it!"
Good done: "Everybody's home? Then who is this soup for?"

Bad frame: `for « » in crates:` when any word would do. It asks for a name, not for the idea.
Good frame: `total = «total + crate»`, with the line's place under the loop already there.

Bad wrong program: one nobody would write. Good wrong program: the one you'd have written.
