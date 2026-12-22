# The sign with the code, and the boards that say the answer

Looked up on December 21 and 22, 2026.

## What hangs there

- A heavy board hangs from two eyes on its upper edge, never from one, and the eyes sit a little in from the ends ([The Sign Maker](https://www.sign-maker.net/sign-brackets.html): at least 25 mm). A small board under a big one hangs from the big one ([hanging signs](https://www.sign-maker.net/hanging-sign)). So ours has two chains, and what the program says hangs under it on two ropes.
- The iron is forged, and most of it is painted black. The light catches only the edges. Photos: Gideon's Bakehouse, Fort Astoria, the Cimetière Marin de Saint-Paul and Lähden in [Hanging signs](https://commons.wikimedia.org/wiki/Category:Hanging_signs).
- Who holds up something that heavy over a street? In Amsterdam a beam sticks out of the gable and everything too big for the stairs goes up on it ([hoisting hooks](https://thedutchdaily.nl/amsterdams-hoisting-hooks-a-history-of-practical-ingenuity/), [canal houses](https://dutchholidays.nl/lifestyle/canal-house-architecture)). Ours is the arm of the quay's crane. It lets the sign down when you open a program and takes it back up when you're done.
- Letters that turn over are a train station's board ([split-flap display](https://en.wikipedia.org/wiki/Split-flap_display)): every place has its own flaps, a word changes letter by letter, and the clatter makes everybody look up. A place with nothing on it is still there, so a space is an empty board and not a gap. That also hides the rod, which looked like a dash.
- A lantern on a cord: [paper-lantern.md](paper-lantern.md).

## The numbers (worked out by us, from the weights of pine and iron)

- The board is about 6 x 3.5 m and 25 mm thick. Pine at 500 kg per cubic metre makes 260 kg, the frame and the iron another 100. A breeze of 3 m/s pushes with about 60 N per 10 square metres, and that moves 360 kg on chains by less than one dot of the page. So the big sign hangs still, and only swings when it has just come down: 1.27 s for one swing, 95 percent of it gone after 3 s.
- A letter's box is light and turns round a rod. Its swing goes with the root of its height, so the small ones under the sign are quick and the big ones on the house are slow.
- A value's lantern hangs on about 0.36 m of cord, one swing takes 1.2 s. The same wind as everywhere moves it (`src/physics/wind.ts`), and it gets a push when somebody looks at it or when something new is in it.

## Where it is

`src/world/sign.ts` the sign, the arm, the order on its clips. `src/world/values.ts` the lanterns. `src/world/rack.ts`, `lanterns.ts`, `answers.ts`, `shape.ts` the boards of an answer. `src/game/sign.ts` keeps the letters of the page exactly on all of it.
