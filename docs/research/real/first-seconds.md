# The first seconds: what's there before the game is

Somebody double-clicks the file, and until the town stands it takes about 11 seconds on a quiet Mac, 23 when everybody works on it, longer on a small laptop. Until now that was an empty dark blue window. For us it was a wait, for Mo's sister it's "it's broken".

## What people say who measured it

- After 0.1 s something feels immediate, after 1 s one notices the wait, and after 10 s one is somewhere else with one's thoughts. Anything longer than that has to show how far it is ([Nielsen Norman Group](https://www.nngroup.com/articles/website-response-times/)). A bar or a number that grows is nearly as good as a shorter wait ([UX Tigers on Myers, 1985](https://www.uxtigers.com/post/progress-indicators)).
- Apple: the picture at the start looks nearly like the first screen of the app, so nothing flashes when the real one comes, and it's no advertisement ([Launching](https://developer.apple.com/design/human-interface-guidelines/launching)). Anything is better than an empty screen, and when it's known how long it takes, show how far it is ([Loading](https://developer.apple.com/design/human-interface-guidelines/loading)).
- A browser is busy with 15 MB of game right then, and nothing that's written in JavaScript moves. Only `transform` and `opacity` from CSS go on, another part of the browser does those ([web.dev](https://web.dev/articles/animations-overview)).

## How it is with a real lantern

- One strikes a match, lights a wick that hardly looks out of its burner (a millimetre or two), puts the glass back, and lets it burn low until it's warm. After one to eight minutes one turns it up, and only then it's bright ([Preparedness Advice](https://preparednessadvice.beehiiv.com/p/kerosene-lanterns-and-how-to-use-them), [Sekelskifte](https://sekelskifte.freshdesk.com/en/support/solutions/articles/77000259077-how-do-i-light-my-kerosene-lamp-), [Lanternnet](https://lanternnet.com/lantern-care-terminology/)). So a flame that begins small and grows slowly is simply how it is.
- The light grows with it: first only the brass right beside it, then the wood it stands on, then the air around.
- It stands on something. On a jetty that's the rail.

## So this is ours

1. The very first thing in the file is the town asleep, painted by the game itself from the same spot as the title, every lamp out. In front of it a lantern stands on the rail of our jetty, and "Lighting the lamps" is painted on the wood. It's there before the 15 MB of game are read.
2. Glim is a small flame in it, a third of its size. With everything that's ready it grows, and its light with it: the brass, the rail, the air. It never gets smaller again.
3. When the town stands, Glim ducks (0.1 s), slips up through the chimney of the lantern, as any flame that leaves one has to, and flies over to the L of the sign on the roofs in the arc of anything thrown, smaller the farther away it is. That letter burns in every save. As Glim gets there the lamps go on in the same spot. Nothing is swapped, nothing flashes.
4. Only `transform` and `opacity` move. The flame is twelve painted pictures a second, as all our flames are.

5. The place in the file isn't enough. A browser runs a script of 15 MB before it draws anything at all, however early the picture stands (5 seconds of nothing, measured on December 22 with everybody working). So in the packed file the game is only text at first, and it's made into a script when the lantern has been drawn, or after a second and a half if nobody looks at the window (tools/pack.mjs).

How to see it: `node tools/watch/first.mjs dist/UNLIT.html .cache/first` films the first seconds, one picture for every change. The lantern has to be there within one second (it was 0.3), and between it and the lit town there's no empty picture.
