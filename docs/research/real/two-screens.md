# One town on two screens

Looked up December 22, 2026, after two people had played house 1 as Mo and Mia for the first time. In the code: src/game/friend.ts (where the other one stands), src/game/together.ts (what goes over the line and when, and the paper with the news), src/game/both.ts (two words on one wall).

## What others do

| Who | What they say |
|---|---|
| [Gabriel Gambetta, others are drawn in the past](https://gabrielgambetta.com/entity-interpolation.html) | You see yourself now and the other one about a tenth of a second ago, between two places they have really been to. Nothing about them is made up |
| [Glenn Fiedler, snapshots](https://gafferongames.com/post/snapshot_interpolation/) | One snapshot holds the whole place of a thing, in all three directions. Ten a second are enough when it's drawn late enough that one or two may get lost. Guessing ahead sends things through the floor |
| [Gabriel Gambetta, who hit whom](https://gabrielgambetta.com/lag-compensation.html) | What somebody does is judged by what they saw when they did it, and the other screen follows. So the one who presses the key says when it happened |
| [Shiro Mouri about Super Mario Bros. Wonder](https://gonintendo.com/contents/26682-super-mario-bros-wonder-originally-had-co-op-collision-but-it-was-removed-to-reduce) | The players used to bump into each other. It was taken out, because playing together without that is calmer |
| [Netflix, where words go on a picture](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements) | At the top or at the bottom, and wherever they'd lie on something that has to be read, they go to the other place. At most 7 seconds |

What Hazelight does in It Takes Two, a whole game for two on two screens, isn't written down anywhere we found (three searches). Valve's page about its engine and the BBC's rules for subtitles didn't open for us.

## What was wrong

1. Along the street and up went over the line, but not how deep in the street somebody stands. The other laptop guessed that from what held them, and in the air it didn't guess at all. So whoever jumped up past a shelf went by in front of it at home and through the middle of it over there.
2. The book writes a light down in the moment the program is right, so that nobody loses it by shutting the laptop. The other laptop heard of it in the same moment, and lit the lamp while the first one was still asked to light it.
3. Two secrets of four lines each hung side by side on the roof, 31 letters wide on a wall for 18, so they were broken in the middle, and the first row slid up behind the headphones.
4. The paper with the news always hung in the middle, and the lamp on the roof is in the middle too.

## What we do

- **Her whole place goes over the line**, ten times a second: along, up and deep (0.9 m out in the street and in front of wood, 1.6 m on a shelf). It's drawn 0.18 s late, so one message may get lost. It's a new word beside the old ones, so a file from before today still understands the rest.
- **Two on one spot are still two.** Whoever is right beside us stands 0.3 m behind us, and nowhere else. Before that was so all the time, for everybody. In front of wood nobody steps back, because there the wood is.
- **What happens over there happens here first.** A light is told when it burns in the street, and the book still knows it at once.
- **Everybody has rows of their own**, one word under the other, as long as the letters stay as big as for one alone. Side by side is only for short words with many lines. On a roof nothing hangs higher than 0.72 m under the perch, because the headphones go by there.
- **The paper hangs beside the lamp and not on it**, and it comes 1.2 s after the light. Whoever reads that a lamp went on wants to see that lamp first.

## How we know

`node tests/net/two-players.mjs <file or address> roof`: two real browsers, she jumps up past the words for a few seconds while he watches, and every picture on his screen is compared with where she really was 0.18 s before. Then he writes on the roof, waits four seconds before he presses the key, and she reads the paper. The first run (December 22, 2026, the packed file, two real browsers on a very busy Mac): in 2872 pictures over 76 seconds she was off by at most 1 cm in depth and 11 cm along the street for 95 of 100, and standing still she's at the same place on both. Nura steps to 0.88 m on both. The lamp still went on too early in that run, because a bright roof counted as a burning lamp. That's fixed since.
