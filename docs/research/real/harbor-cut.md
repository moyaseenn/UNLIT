# A cut through a harbor: hook, crates, tide board, water (Dec 22)

For the picture under the sign at The Crane (`src/world/harbor.ts`). The photos were only looked at, nothing of them is in the game.

## The hook on its rope
- A small iron hook hangs under a much bigger and heavier block with wheels in it. On the floating crane "Jochenstein" the blocks are bright yellow and what they may lift is painted on them in black, "10 t", "50 t" ([photo 1](https://commons.wikimedia.org/wiki/File:Ponton-Kran_%22Jochenstein%22_-_Kranhaken_-1.JPG), [photo 2](https://commons.wikimedia.org/wiki/File:Ponton-Kran_%22Jochenstein%22_-_Kranhaken_-2.JPG), CC BY 3.0 de). So our block has its word painted on it too: `hook`.
- The weight over the hook keeps the rope tight when nothing hangs on it ([overhaul ball](https://en.wikipedia.org/wiki/Overhaul_ball), 50 to 154 lb at [Thomasnet](https://news.thomasnet.com/fullstory/overhaul-balls-provide-ballast-on-crane-hoist-rope-20053133)). So the rope is always straight, and the whole thing swings as one: a pendulum, 2 pi times the root of length over g. It speeds up and slows down (a winch can't jump), and under water it swings less. Our picture hangs there as a model, one step of the tide board is about 30 cm. So there and back takes 2.2 seconds high up on the short rope and 4.2 at the sea floor.

## The tide board
- A narrow board on a thick post in the water or on the quay wall. Every number belongs to one mark, and on old ones the numbers stand left and right in turns, so each of them can be big ([Torgau](https://commons.wikimedia.org/wiki/File:Lattenpegel_Torgau_(df_hauptkatalog_0199089).jpg), [Vegesack](https://commons.wikimedia.org/wiki/File:Pegel_Vegesack_6462.jpg), [Keitum](https://commons.wikimedia.org/wiki/File:Pegel_Keitum_2302.jpg), CC BY-SA 4.0). One reads it in the middle between crest and trough ([NOAA](https://celebrating200years.noaa.gov/magazine/tide_observer/)).
- Stones of a quay wall lie in even courses, dark and green as high as it's always wet ([water.md](water.md)).

## The cut through the water
- A surface as a row of springs ([Tuts+](https://code.tutsplus.com/make-a-splash-with-dynamic-2d-water-effects--gamedev-236t)): a = -k x - d v with k 0.025 and d 0.025 a picture, neighbours pull with 0 to 0.5, 201 columns on 800 dots, light blue on top and dark blue below, a bright line of 20 dots at the surface that fades out below. What falls in gives its column its speed.
- Where something cuts the surface there is a pale line around it ([80.lv](https://80.lv/articles/neat-waterline-effect-made-for-a-stylized-ocean-shader)).
- Under water everything turns towards one blue and loses contrast the further back it is, and light only comes from above. The wreck a few metres away is a dark blue shape, the yellow bottle of the diver right in front is still yellow ([photos of a small cargo wreck](https://commons.wikimedia.org/wiki/File:Epave_d%27un_petit_cargo_(Ifremer_00618-73009_-_28876).jpg), Ifremer, CC BY 4.0).
- [Dave the Diver](https://store.steampowered.com/app/1868140/DAVE_THE_DIVER/) cuts its rocks into flat blocks, each with a pale upper edge, the sides fall into blue, and the water gets darker towards the bottom. That's why one can read every ledge in it.

## What we make of it
Left the tide board counts from the water, right a second one counts from the sea floor. The crates stand between them, each two courses of the wall high. So everybody sees that 10 from the floor is as high as 7 from the water, and that's the `- 3`.
