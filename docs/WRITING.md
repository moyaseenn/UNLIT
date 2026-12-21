# How words work in UNLIT

For everyone who writes a building or a moth. Read `docs/DESIGN.md` first for the world, then this, then two finished buildings: `src/content/town/places/65-names.ts` and `65-conditions.ts`. Then your part of `docs/TOWN.md`.

One building is one file, `src/content/town/places/<id>.ts`. One Great Moth is one file, `src/content/town/moths/<island>-<n>.ts`. The shapes and every hard limit are in `src/content/town.ts`.

## Who reads it
A 14-year-old who has never coded and doesn't like reading, and an 18-year-old who has a little. English is not everybody's first language. If a sentence can go, it goes. If a word needs a dictionary, it goes. If a coding word is needed, the thing is seen first and named second.

## What is on the screen, in order
1. You walk up. The owner says `arrive`.
2. At a socket the **opener** starts: a small program and a game with it. Glim says `tell[0]` before, `tell[1]` after.
3. The owner says `ask`. The order slip shows `job`, with the lanterns explained by `given`.
4. The **night board** on the wall shows night 1 and night 2 taking turns: what hangs in the lanterns, and the answer as a dark outline. The other nights are behind shutters.
5. The player writes. If they pull on a scrap they get `scrap.notes[0]`, then `[1]` with `scrap.code`, then `[2]`. If they ask for more they get `deep`.
6. It runs. All nights right: the answer turns to light, the owner says `done`, and the player climbs the answer to the next socket.
7. The third floor leads to the roof: the **beacon**, the same skill with nobody helping. Then `lit`.
8. Days later, three **returns**: somebody else at the door with a job that quietly needs this idea.

The answer is climbed. So short is good: at most 9 lines, at most 34 letters in a line, lists of at most 12.

## Who talks
- **Owners** want one thing. They talk like people in the middle of their day: a ferry clerk who has said the same words 10,000 times. Each has one habit you could imitate, from the cast list, and it colours how they talk without being in every line. They never mention code, variables, functions, lists or programs. They talk about bread, boats, tickets, bells.
- **Glim** is the flame that runs the code. Literal, quick, brave, very dry. It says what the machine does, never what the player should feel. "I read top to bottom. Always." "I don't guess." It never writes code, never hints, never knows what the owner wants. Glim never uses a contraction in the first island, and rarely later.
- **The order** (`job`) is nobody's voice. As plain as a recipe.
- **N.**, the old lamplighter, wrote the scraps years ago in pencil. Notes are private and a little grumpy, then warmer as the islands go on. "I always forgot the last one." N. talks about the wire, the lantern, the line. N. never gives the answer.

## The limits (checked by the tool)
| Field | Limit |
|---|---|
| `arrive`, `ask` | 12 words |
| `job` | 35 words, shorter is better, one action a sentence |
| `given` | 7 words each |
| `tell` | 1 or 2 lines, 14 words each |
| opener `ask` | 10 words, `why` 14 |
| `done`, `lit` | 10 words |
| `scrap.notes[0]`, `[1]` | 20 words, `[2]` is the shape with `___` holes |
| `deep` | 62 words |
| `slip` | 14 words, starts with a verb: "leaves the quotes off, so…" |
| `idea` | 8 words, starts with a verb |
| `who` | 5 words |

About 60 words on a floor before `deep` and the scraps. Backticked code counts as one word.

## Rules for the jobs
1. **Show before you ask.** The opener and the scrap together show every piece of syntax the floor needs that no earlier building has shown. Run `node tools/words/known.mts <id>` to see everything met so far. Nothing from later on the road may be needed.
2. **`job` is enough.** Someone who saw the opener and reads only the slip, the lanterns and nights 1 and 2 can write a right answer without guessing. Say what to print or return, in what order, and what happens at the edges: ties, zero, an empty list, exactly the limit. A rule that exists only behind a shutter is a bug.
3. Exact text is in `backticks` with its exact capitals. Names are in backticks, spelled exactly.
4. "Show" or "print" for the sign. "Return" for what a function gives back, from 65-functions on. In 65-functions itself, "give back" comes first.
5. For a function, the order says its name and what comes in: "Write `fare(km, rate)`. It returns…" `given` explains what comes in.
6. The ask and the order never disagree, and the order never repeats the ask.
7. Every floor is a step up from the one before, and the third floor is worth doing. Three floors that are the same trick with new nouns is a failure.

## Which problem goes where
`src/content/deck/*.json` holds 165 lessons that were tested for a year. `<id>/0`, `/1`, `/2` are the guided problems, `/3` and `/4` are for doing alone, and `<id>/b0` to `/b8` are fresh ones. Use a deck problem by its id when it is good. The words you write replace its old prompt completely. Never copy the old prompt.

- Floors: normally `/0`, `/1`, `/2`.
- Beacon: `/4` or `/3`.
- Returns: three of the `b` problems that use the idea in three different ways. Skip any that need something not met yet, even when the lesson is right.
- **Write your own `Job`** when the deck's problem is dull, needs something unmet, has names ending in `_next`, wants strange exact text, or can't be climbed (a single word three floors running). Lessons in ai, math and ml have no `b` problems at all, so their three returns are always your own jobs, in new situations, never the floor problem with new nouns.
- A job of your own has 4 to 6 nights. Night 1 is ordinary. Night 2 changes exactly the thing that shows the rule. The rest go for the edges. It has at least one answer, and two or three programs people really write by mistake, each with its slip. Every wrong program must fail and every answer must pass.

## The openers
The small game that comes before writing, played with the hands. Never the same kind twice running in one building. The code has at most 8 lines, uses a different little situation from the order, and is not the answer with new names.
- `carry`: the player carries the flame through the program and chooses at 1 to 3 stops, only where the new idea acts. Best the first time an idea appears, for roads (`if`, loops, calls) and for "what does this line make". For `value` stops write two wrong answers that a person would really believe.
- `leap`: three planks, one right. Best when there is a famous wrong belief. The two wrong planks are that belief and its cousin. `why` says the rule in one breath.
- `toy`: the program is running and its values are dials. Best for feeling how a thing moves. The goal takes two or three turns to find, not one, and turning at random should not be the quickest way.
- `set`: night 3 is empty and the player says what it should show. Best when the job itself is the hard part.

## `pays`
One or two lines of real Python the player can now use on themselves in their own lamp. Only names from `docs/LAMP.md`. It uses the building's idea. If the idea truly gives nothing to a runner, leave `pays` out, but try first: a list is a trail, a `while` is a longer glide, a dictionary is a colour for each building.

## The moths
Three to five eyes, each about a different building of the district, never a Git one, the hardest last. `read` is a program that calls `dark(n)` for the ledges that go out, 0 to 6. The player stands where it is safe, so two to six go dark and working out which takes real reading: 4 to 8 lines. `throw` shows a program and what it claims, and one or two of the three values catch it. `mend` has one wrong line. The moth has a character, from the cast list. It is never cruel, a little sad, sometimes funny.

## Sounding like people
- No exclamation marks from Glim or in orders. An owner may use one in a building at most.
- No emoji, semicolons or long dashes. No puns that need explaining. No real brands or people.
- Never praise. "Fourteen. The rope can take fourteen." is what success sounds like. What happened in the world is the reward.
- Words never shown: lesson, task, exercise, correct, incorrect, course, student, kids, display, simply, easy, oops, great job, let's, Python, Java, Relay.
- Humour comes from character and situation, never from the learner being slow.
- Nothing scary, cruel or romantic. No alcohol, gambling or weapons. Money is coins. Religion stays out. Names come from many places.
- It is always night until the very end. People have been managing by candle and by hand.
- **Vary.** The easy trap is the same little rhythm everywhere: number, full stop, dry remark. Use it once in a building at most. Some people answer with a question, some with half a sentence, some just get on with it. Somebody should make you laugh, somebody should make you feel something. Before you finish, read all your `done` lines in a row. If two have the same shape, change one.
- A building is a tiny story. What the owner wants on the ground floor is not quite what they need by the roof.

## Before you hand it over
`node tools/words/check.mts <id>` prints `0 wrong`, and you have looked at every `look at` line. Then play every step blind with `node tools/words/show.mts <id> floor0` and ask whether a stranger could do it.

## Good and bad
Bad ask: "Can you help me write a program to calculate the total weight of all cargo?"
Good ask: "Six crates on the hook and no idea what they weigh."

Bad tell: "A for loop is a control structure that iterates over a sequence."
Good tell: "I pick up one crate, do the lines below, go back for the next."

Bad job: "Write code that sums the weights."
Good job: "`crates` is a list of weights. Add them all up and show the total once, at the end. An empty hook weighs `0`."

Bad done: "Great job! You solved it!"
Good done: "Fourteen. The rope can take fourteen. Up she goes."
