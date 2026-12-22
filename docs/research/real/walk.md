# How real people walk and run

Measured in gait labs. Everybody walked as fast as they liked, over a floor that feels every step. The last column is what we do with it.

| Who | steps a second | one step | how fast | each foot is down | both feet are down | In our game |
|---|---|---|---|---|---|---|
| child, 5 or 6 | 2.3 | 50 cm | 1.1 m/s | 58 % of its way | 16 % | short legs that never stop, on a light foot |
| child, 9 or 10 | 2.1 | 60 cm | 1.25 m/s | 59 % | 17 % | our girl when she isn't in a hurry |
| grown-up, 22 to 30 | 1.9 | 71 cm | 1.35 m/s | 59 % | 18 % | everybody in the street |
| man, 70 to 74 | 1.7 | 69 cm | 1.2 m/s | 63 % | 26 % | still long steps, only slower |
| woman, 85 and older | 1.8 | 54 cm | 1.0 m/s | 65 % | 29 % | small flat steps and no hurry to lift the other foot |
| grown-up who runs | 2.7 | 118 cm | 3.1 m/s | 36 % | never | both feet are in the air twice in every stride |

What makes it look right, in this order:

1. While a foot is down it stands still on the ground. So under the body it goes back exactly as fast as the body goes forward. Everything else can be a little wrong, this can't.
2. With age the steps get shorter while the rhythm hardly changes (women: 61 cm at 70, 54 cm at 85, and 113 or 108 steps a minute). Both feet are down for more than a quarter of the time, and that's what looks careful.
3. The hips sink when the legs are apart and come up when one passes the other: `1 - sqrt(1 - (half a step / leg)²)`, about 4 cm for a grown-up.
4. In a long coat the steps are a fifth shorter, and only the front of the cloth gives way to the knees.
5. Who limps stays on the good leg longer, takes a shorter step with it and leans over the bad one for a moment. The cane goes down together with the bad leg, in the other hand.

## How they get up on something high

Somebody in good shape does it in one go: both palms on the edge, one knee close to the body and the other foot about 45 cm lower on the wall, the upper leg pushes while the arms pull, the chest comes over the edge, the arms press down, and the feet land between the hands. Whoever can't do that does it in turns: hands, then elbows and chest, one knee on top, and then they stand up ([how climbers teach it](https://breakingmuscle.com/get-up-that-wall-mastering-the-parkour-climb-up/)).

In the game the young ones do it in one go, 0.6 seconds for every edge. Hands and feet stay exactly where they hold on while the body goes past (`beats` in src/game/ahead.ts), and nobody hangs from straight arms with straight legs.

Old and stout people don't climb up the front of a house, so the big paper lantern comes for them, with a swing under it (src/game/carried.ts, src/world/balloon.ts). A swing comes back after a time that only depends on how long its ropes are, never on who sits on it: [3 m need about 3.5 seconds](https://physicsfundamentalsinfo.com/blog/mechanics/pendulum-period-formula/), so our 1.9 m need 2.8. When the lantern sets off to the side the seat stays behind, when it stops the seat swings on, and it gives a little when somebody sits down. They sit down backwards with both feet on the ground, and they get up with their nose over their knees first. That last part is how it looks when people do it, we didn't measure it.

Where the numbers are from: children and grown-ups [PMC7388584](https://pmc.ncbi.nlm.nih.gov/articles/PMC7388584), old people [PMC3104090](https://pmc.ncbi.nlm.nih.gov/articles/PMC3104090/), running [PMC10987304](https://pmc.ncbi.nlm.nih.gov/articles/PMC10987304). A step is half of what they call a stride. Points 1 and 3 are geometry, point 4 is what we measured on our own coats, and point 5 is how a cane is taught, not measured here.
