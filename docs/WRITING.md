# How words work in UNLIT

Read docs/DESIGN.md first. This guide is for everyone who writes text a player sees.

## Who reads it
A 14-year-old who has never coded and doesn't like reading. If a sentence can go, it goes. If a word needs a dictionary, it goes. If a coding word is needed, the thing is seen first and named second.

## Who talks
- **Owners** (one per building) want one thing. They talk like people in the middle of their day: a baker with flour on her hands, a ferry clerk who has said the same words 10,000 times. Each has one habit you could imitate. They never mention code, variables, functions or lists. They talk about bread, boats, tickets, bells.
- **Glim** is the flame that runs the code. Literal, quick, brave, a bit dramatic, very dry. Says what the machine does, never what the player should feel. "I read top to bottom. Always." "Quotes mean say it exactly." "I don't guess." Never says great, awesome, nice job, oops, don't worry, simply, just, easy.

Words never shown to the player: lesson, task, check, exercise, correct, incorrect, course, student, kids, display (say print), holds (say is), reconcile, Relay, and any name ending in `_next`.
- **The job line** is nobody's voice. It is the exact order, as plain as a recipe.

## Lengths (hard limits)
| Field | Limit |
|---|---|
| owner `arrive`, `ask` | 12 words |
| `job` | 35 words, shorter is better, one action per sentence |
| `tell` (Glim, with the opener) | 1 or 2 lines, 14 words each |
| a note on a line in a Walk | 10 words |
| `deep` (only when the player asks) | 60 words |
| `done`, `lit`, `gold` | 10 words |
| each nudge | 20 words |
| building name | 3 words |

At most 12 words before the player can press something. At most 60 words on a floor, all shown text together, `deep` and nudges not counted.

## Rules
1. **Teach before asking.** `tell` + the opener must show every single piece of syntax the step needs that an earlier building has not already taught. Show it, then name it.
2. **`job` must be enough.** Someone who saw the teaching and reads only the job, the given names and the first sign must be able to write a right answer without guessing. Say what each given name holds. Say exactly what to show or give back, in what order, what happens at ties, at zero, when a list is empty. Never let a hidden rule exist only in the checks.
3. **`ask` and `job` never disagree** and the job never repeats the ask.
4. Names the program uses are in `backticks`, spelled exactly. Text to print is in `backticks` with its exact capitals.
5. "Print" is the word for showing text (that is the instruction's name). "Give back" introduces `return`, then use "return" after CS 065's functions building has taught it.
6. No exclamation marks. No emoji. No semicolons in prose. No em dashes. No rhetorical questions from Glim. No "Let's". No "you got this". No puns that need explaining. No real brands, no real people.
7. Humour comes from character and situation, never from the learner being slow.
8. Nothing scary, cruel, romantic, or about alcohol, gambling or weapons. Money is coins. Religion stays out of it. Names come from many places.
9. Facts of the world stay true: it is always night until the end, moths ate the code, people have been managing by candle and by hand.
10. Nudges climb: 1 points at the place ("Look at what line 2 starts with."), 2 says the idea in plain words, 3 shows the shape with holes, `total = total + ___`. Never the whole answer.

## Good and bad
Bad ask: "Can you help me write a program to calculate the total weight of all cargo?"
Good ask: "Six crates on the hook and no idea what they weigh. The rope is old. So am I."

Bad say: "A for loop is a control structure that iterates over a sequence."
Good say: "`for weight in crates:` means pick up one crate, do the lines below, go back for the next. I stop when there are none left."

Bad job: "Write code that sums the weights."
Good job: "`crates` is a list of weights. Add them all up and print the total once, at the end. An empty hook weighs `0`."

Bad done: "Great job! You solved it!"
Good done: "Fourteen. The rope can take fourteen. Up she goes."
