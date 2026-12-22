# The scales he sits on, and his cage

Looked up Tuesday, December 22, 2026, 12:05 to 12:30 AM, by the builder. For the first build of Saltwick: a parrot who judges your evening sits on top of a pair of scales, in a birdcage as tall as a house.

## Why scales

`mood = hours * 2 - biscuits` is what a pair of scales does. Sleep in one pan, biscuits in the other, and one pillow weighs as much as two biscuits. You see the sum before you can write it, and if your program says something else than the needle does, you know which one is wrong.

An animal on top of the scales that judges people is about 3,300 years old: on the papyrus of Ani a small baboon sits on the post while his heart is weighed against a feather, and a monster waits behind it ([Egypt Museum](https://egypt-museum.com/the-weighing-of-the-heart-ceremony-2/)). In Oudewater in Holland people really were weighed to prove they weren't witches, on wooden scales that have hung there since 1482, and they got a paper to take home ([Dutch News](https://www.dutchnews.nl/2020/10/halloween-hocus-pocus-find-out-if-you-are-a-witch-in-oudewaters-weigh-house)).

## How the real thing is built

- **A shop balance of 1850** ([photo](https://commons.wikimedia.org/wiki/File:Balance_%C3%A0_tabac_1850.JPG)): a brass column on a square foot, turned like a chair leg. On top a slim beam, thicker in the middle than at its ends. Its ends turn up into hooks, on them long rods, on those the pans. *Photo:* the beam is 1.3 times as long as the column is tall, the pans hang half a beam below it.
- **A weigh house** ([Alkmaar, photo](https://commons.wikimedia.org/wiki/File:Kaasdragers_bij_de_weegschaal,_Bestanddeelnr_254-4066.jpg)): flat wooden boards on four ropes or chains, a man-high pile of cheese on each, the chains as thick as a thumb.
- **The middle** is a steel edge like a knife, lying on hard stone, so that nearly nothing rubs. A long needle on the beam makes a small tilt big ([University of Malta](https://staff.um.edu.mt/rlib1/sm/balance.htm)).
- **Ship's biscuit:** flour and water baked until it's like wood, round, square or six-sided, full of little holes. An old one is about 9.5 cm across and 1 cm thick ([Royal Museums Greenwich](https://www.rmg.co.uk/collections/objects/rmgc-object-6053), and [a six-sided one from 1875](https://commons.wikimedia.org/wiki/File:Ship%27s_biscuit,_England,_1875_Wellcome_L0064860.jpg)).

## The physics

The beam's own weight sits a little **below** the edge it hangs on. That's the only thing that brings it back, and it's why it stops at an angle instead of tipping over ([Museo Galileo](https://catalogue.museogalileo.it/indepth/SensitivityBalance.html)). Where the three edges lie in one line, only the **difference** between the pans counts, not how much lies in them:

    tan(tilt) = (right - left) x arm / (beam's weight x how far its middle lies below the edge)

So the tilt IS the mood. And how long one swing takes grows with what lies in the pans, because all of it has to be moved: `swing = 2 pi x sqrt(turning weight / (9.81 x beam's weight x how far below))`.

| ours | |
|---|---|
| arm | 1.45 m, the whole beam 3.0 m |
| a biscuit / a pillow (one hour of sleep) | 0.8 kg / 1.6 kg |
| tilt for each point of mood | tan = 0.0263, so 1.5 degrees |
| tonight, 8 hours and 3 biscuits | mood 13, 19 degrees, the pans are 0.94 m apart in height |
| the end of the needle (1.5 m long) | 4 cm for each point |
| one swing | 2.3 s with empty pans, 3.3 s with full ones |
| it comes to rest | after about two swings |

- A pan hangs from its hook and swings by itself (1.2 m long: 2.2 s). It stays level however the beam tips.
- What falls into it falls with 9.81 m/s², and when it lands the pan goes down first and comes back.

## The cage

- A real one is a drum of thin bars with flat hoops, a dome where all bars meet in a ring, and one ring to hang it up ([one with a dome and a little lantern on top](https://commons.wikimedia.org/wiki/File:Birdcage_MET_DP-14129-032.jpg)). For a macaw the bars stand 2.5 to 4 cm apart and are about 5 mm thick, with a bent door.
- Walk-in cages for whole parks exist: the iron one at [Waddesdon](https://britishlistedbuildings.co.uk/101159354-the-aviary-waddesdon) from 1889, the [great one in Paris](https://www.jardindacclimatation.fr/en/attractions/la-grande-voliere) from 1888, a dome of steel lattice.
- Ours is 5.6 m wide and 9.5 m high. Its bars are 6 cm thick and 63 cm apart (26 all the way round), so you could walk out between them if you're a parrot who wants to. He doesn't want to.

## Where we leave the real one on purpose

- It comes to rest much sooner than real big scales, which swing for a minute. Nobody wants to wait that long to read a number.
- The parrot weighs 20 kg and sits exactly over the edge, so he doesn't change the result. When it tips he feels it all the same.

## How a checker can tell

1. Turn `biscuits` up by one: a biscuit lands, the pan goes down first, swings, and rests 1.5 degrees lower. Turn `hours` up by one: twice as much to the other side.
2. 6 hours and 12 biscuits: the beam is level, whatever lies in the pans. The needle points at 0.
3. The pans hang straight down at every tilt once everything is quiet.
4. More in the pans, slower swings. Count them.
5. Nothing hangs in the air: beam on the edge, edge on the column, column on the stone. Chains from hook to board.
