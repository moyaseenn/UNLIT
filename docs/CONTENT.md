# What the writers write (draft, Dec 21, 5:15 PM)

The contract for every house, build, final and lesson of Comma's, following `docs/LEARNING.md`. The road is no longer `src/content/path.ts` but the skill maps in `src/content/skills/` with their notes in `docs/curriculum/`. CS 65 there: 9 streets, 72 houses (22 stay, 24 grow, 26 new), 266 skills, 9 builds of 20 to 290 lines, 7 finals. The types live in `src/content/town.ts`. This page says what changes in them and why.

## Every job says what it needs
`uses: { '65.loop.total': 1, '65.if.else': 0.4 }`: the skill it's about is 1, older ones get their share of the work. The memory lives from this, and so does the check that nothing is asked before it was taught.

## A house (three floors, beacon, returns stay, their meaning changes)
- **Floor 1:** the opener shows one correct example, then `blanks`: the answer with about a third of it missing, several lines allowed, only the « » parts can be typed. Only for people who never wrote the idea alone.
- **Floor 2:** same idea, bare wire, other story.
- **Floor 3:** `trap`: an older idea could be the answer just as well, and the owner's words don't say which. Name the older skill.
- **Beacon:** two or more nights later. This idea and at least one older one, another shape of answer, no help.
- **Returns:** jobs for the evening round. Each touches 3 to 6 older skills, never the same story, data or shape as before, and never names an idea.
- **Openers:** in Carry every value is typed, nothing is picked from a list (which way the flame goes may still be chosen with the feet). Leap stays for speed and fun and counts for nothing.
- **`why`:** one short question per house that asks for the reason, with the claims a good answer makes (see Comma).
- **`another`:** N.'s own way of doing the beacon, shown only after it's lit, with the line that differs.
- **`moment`:** a true story that replaces an opener or a return, from `docs/research/stories-*.md`, with its sources.

## Six shapes of house, so no two evenings feel alike
The data stays three floors and a beacon, the world plays them differently. At most a third are climbs, and never two of one shape in a row.
1. **climb**: the answer becomes the stairs.
2. **mend**: the house already has a program of 10 to 25 lines and it's wrong in three places. Each floor lights when one is found and fixed.
3. **argue**: the owner is sure of something false. You type the one night that proves it, three times, then you write the true version.
4. **chase**: your running program is the vehicle. You write the rule, ride it, it goes wrong somewhere, you change it between two legs.
5. **market**: eight strangers use your function with their own values, one after another. You see each face and what they get.
6. **duet**: one writes the function, the other one calls it without seeing it. Alone, the owner is the other one.

## The machine of a street
Every house of a street gives one `part`: a few lines of its own code that the player keeps, in their own version. The street's build starts from an empty file, but these parts are what they've already understood. It replaces the old `pays` lines.

## A build
`wish` (the owner, in spoken lines), then `slices`. Each slice: what it must do in one plain sentence, the rooms it needs (name, takes, gives), checks for each room and for the whole, the complete program after it, what you see alive in town afterwards, which older slice it breaks if there is one, and its four helps (walk one night by hand, name the rooms, which wish has no room, the smallest first piece). Build 1 hands over its slices and rooms, builds 2 and 3 half of them, later ones none. After the last slice: `change`, something the owner asks for once it works, `toy`, what the two players do with it, and `sister`, a smaller program of the same kind to read as the very last help.

## A final
Everything a build has except help, slices and rooms: the wish, tests nobody sees until they run, at least two different complete answers that pass, `breaks` (what stops working after it stood, and why), `change`, and three ideas for Comma, one of them from this very program.

## Comma's lesson, one for every idea worth teaching
What he wants to know in one line. His job. Up to 12 wrong programs, likeliest first, each with the slip in plain words. The claims a right explanation makes: who it's about, what happens to them, which way round, and why. Two fresh jobs in other clothes. The rules of the reader are in `docs/research/teaching.md`, section 5.

## What has to be built for it
- `frame` over several lines, typed stops in Carry, `trap`, `uses`, `why`, `another` in the stage.
- A big wire: many functions, one file and later several, folding, a night board for each room, running a slice in under two seconds.
- Programs that wait, ask and draw while they run (builds 3 to 9): our own small drawing shelf with the same names on the laptop, a window shelf with tkinter's names, more room in `limits.py` for builds and finals. See "What the engine must offer" in `docs/curriculum/cs65.md`.
- Comma: his wings, his string of six examples, the reader, his two fresh jobs in the real engine.
- The memory: skills instead of houses, `nextStop` rebuilt from S1 to S21.
- Saltwick with 72 houses and 9 building sites instead of 40 houses.
