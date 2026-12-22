# Trees, maps, sorts and calls: what people get wrong, and what a picture has to do

Looked up December 21, 2026, for the second half of Deepwick (The Echo, The Roots, The Tunnels) and for `src/stage/picture.ts`, by "deep-two". Read here first, don't look it up again.

## What a picture has to do
- **Watching isn't enough.** In 24 experiments it mattered more what people did with a moving picture of a program than what it showed ([Hundhausen, Douglas, Stasko 2002](https://doi.org/10.1006/jvlc.2002.0237), abstract only). People who changed the data themselves got 33.3 points afterwards, people who only stepped through it 30.5, and talked much more on the way ([Myller, Laakso, Korhonen 2009](https://www.scitepress.org/Papers/2009/18251/pdf/index.html)). So: guess first, turn a number, then see it move. Never a film.
- **Small steps.** People understand something that moves as a row of separate steps, and a film that runs through is hard to take in ([Tversky, Morrison, Betrancourt 2002](https://faculty.washington.edu/aragon/classes/hcde411/w13/readings/Tversky_AnimationFacilitate_IJHCS02.pdf)). So the picture only ever moves because a line of the player's program has just run, and it can be stepped back.
- **Real things, not circles.** For calls inside calls, pictures of things people know hold up better than abstract ones ([Alzoubi and others 2020](https://www.scitepress.org/Papers/2020/94139/94139.pdf)).
- **One value, one place.** A tree written `[6, [3, [1, [], []], []], …` on a lantern can't be read. The picture hangs up instead of that lantern, never beside it.

## Calls inside calls
- Beginners see one thing going round. People who can do it see **copies**: every call is a new one of its own that waits (Kahney 1983, in Alzoubi 2020). That picture holds up best of all (Wilcocks and Sanders 1994, same place).
- The hard part is the **way back**: what still has to happen after the smallest one has answered. Wrong ideas that were really counted ([Tunnell Wilson, Fisler, Krishnamurthi 2018](https://par.nsf.gov/servlets/purl/10067509)): it stops at the innermost call, it hands back what was put in, `h(5) + h(4)` is `h(9)`, the `+ 1` that waits outside is forgotten, in a tree only the left branch is followed. 13 of 18 followed a self-calling function right before anybody had taught it, 17 of 18 over a list, on trees 10 of 15 got the answer but only 1 the whole way.
- Good order (same paper): a call with a value, what waits after a `return`, the same name in two calls, the same function called twice, and only then a function that calls itself.
- What teachers do with their hands: a line of people, each asks the next one, the last one knows it ([Recursion role play](https://notionalmachines.github.io/notional-machines.html)); a sheet of paper for every call, laid on the pile and taken off again.
- **In the game:** every open call is a small house with its own lamp. It's lit while it waits, the next smaller one stands behind it, and the answer walks back from door to door.

## Things you save instead of working them out again
- Three things go wrong: people pick the wrong way in the first place, they can't say how a big answer is made of smaller ones, and what they write works everything out again ([Shindler and others 2022](https://doi.org/10.1080/08993408.2022.2079865), 65 students from 15 universities, abstract only).
- **In the game:** the same call twice is two lamps with the same words on them, so you can count the waste before you save it.

## Sorting
- Eight weights that look the same and one pair of scales, two at a time: children find a way by themselves, count how often they weigh, and then see that a clever way needs far fewer ([CS Unplugged](https://classic.csunplugged.org/activities/sorting-algorithms/)). So the number of looks belongs in the answer, not in a lecture.
- **In the game:** stones on a plank, each as high as its number. A swap is two stones that really change places, over each other.

## Trees and heaps
- **People draw them balanced.** 5 of 11 took a full, even shape as the normal shape of a search tree, "because it looks the nicest" ([Karpierz and Wolfman 2014](https://www.cs.ubc.ca/~wolf/work/tnp/pot-packet/resources/sigcse-2014-dsci.pdf)). So the game shows a tree growing into a stick, early.
- 18% called something a search tree that wasn't, because they only checked a jar against the two right under it. That's its own night in the house where the tree is checked.
- 60% overlooked that a heap fills up from the left without gaps. So a heap is shown twice: as a row and as a tree, with the same numbers.
- A tree that hangs is a mobile. A beam tips to the heavier side, and it tips further the closer its middle of weight is to the hook ([Museo Galileo](https://catalogue.museogalileo.it/indepth/SensitivityBalance.html)). Worked out for a light beam with arms `a`, loads `l` and `r`, its own weight `b` and `h` from hook to the middle of weight: tan(tilt) = (r − l) · a / ((l + r + b) · h). Ours uses this, held to 9 degrees so that it can still be read.

## Maps, waves and the shortest way
- Fourteen students were watched while they did the shortest way by hand: they mix up the ways that are settled, the places at the edge, and the waiting line, and they forget why the nearest one may be settled at once ([Tilanterä and others 2024](https://icer2024.acm.org/details/icer-2024-papers/6/Students-Struggle-with-Concepts-in-Dijkstra-s-Algorithm)). So the three look different: a lamp that burns, a lamp that glows, a number in the line.
- Light runs along every road at the same speed, so it needs twice as long for a road that costs twice as much, and where it arrives first is the shortest way. That isn't a trick to remember, it's what light would do.
- A map can be read when the distance on paper is the distance on the road. Every place is pushed until the lines are as long as they should be: smallest sum of (drawn − real)² / real² ([stress majorization](https://en.wikipedia.org/wiki/Stress_majorization), used for drawing maps by [Gansner, Koren, North](https://www.graphviz.org/documentation/GKN04.pdf)).

## What the picture is built like: flown scenery, racks and slings
Looked up December 22, 2026, 1:50 AM, for `src/world/shelf.ts`. I read the search results and looked at four photos, not every page to its end.
- **A flat that is flown in.** In a theatre painted walls hang on lines over the stage and are let down and hauled up as one piece ([fly system](https://en.wikipedia.org/wiki/Fly_system), [ia470](https://ia470.com/primer/flies.htm)). So the whole picture is one wooden flat that comes down behind the arm of the crane, and a new one never comes before the old one is up.
- **A paper theatre** ([photo](https://commons.wikimedia.org/wiki/File:Papertheatre.jpg)): a frame, a dark back, small bright figures in front that are pushed in on wires. Dark planks behind, bright things before them, nothing drawn on the back itself.
- **A hotel's key rack** ([1](https://commons.wikimedia.org/wiki/File:Belmont_Hotel_Wooden_Key_Rack_(28462838061).jpg), [2](https://commons.wikimedia.org/wiki/File:Key_Rack_(5588033424).jpg)): a thin grid in a thicker, darker frame, one number per place, always on the same spot. So the place numbers stand on the front of the shelf and never on the thing that stands there.
- **A peg rail:** a board about 12 cm high with pegs of 9 cm every 30 cm ([Extreme How-To](https://extremehowto.com/?p=82057)). What hangs is a third as wide as its distance to the next one.
- **Carried by hand.** A hand that moves a thing speeds up and slows down evenly, `s = 10t³ − 15t⁴ + 6t⁵` (Flash and Hogan 1985, in [arXiv 2102.07459](https://arxiv.org/pdf/2102.07459)). Lifting, carrying and setting down overlap a little, that's the bow a hand draws. So every stone is lifted first, then carried, then set down, and never slides through its neighbor.
- **Lowered on a rope.** A load on a crane is a pendulum, its beat depends on the length of the rope only ([Danfoss, anti-sway](https://www.danfoss.com/en/service-and-support/articles/dds/improve-your-productivity-by-15-with-danfoss-anti-sway/)). What comes down swings out a little and comes to rest.
- **Painted signs.** Left and right at least one letter of empty wood, above and below a tenth of the height, half of the board stays empty ([Signs of the Times](https://signsofthetimes.com/signs-with-fine-print/amp/)). That's the gap round every number here.

## Where we leave the real world on purpose
- Lamps stay upright and readable when their beam tips.
- One hand nobody sees carries the stones, a block as big as these needs about two seconds in the real world and gets half of one here.

## How somebody else can check it
1. Nobody has to read a bracket inside a bracket to know which jar hangs where.
2. Every movement belongs to the line that's lit, and stepping back undoes it.
3. The same picture hangs there before you write, so you can work out one night by hand.
4. In the toys something in the picture moves with every turn of the dial.
