# How a real child walks, runs, turns, stops, jumps and lands

Looked at films of real people picture by picture on December 21 and 22, 2026, and looked up what others measured. Our girl is 1.25 m tall and carries a heavy stick with a lantern. What's marked "ours" is a choice, not a measurement.

## What the films show

| What they do | What you see | In our girl |
|---|---|---|
| Walk | One boot is always down. Each one stands for a little over 60 of 100 parts of a step cycle. The hips are highest over the leg that stands. | `gait.ts`, `planted`: 62 of 100 |
| Run | Both boots leave the ground. The hips are lowest over the leg that stands. Faster means longer steps, hardly quicker ones. | `physics/steps.ts`: 3.4 to 4.4 steps a second |
| Start | The first steps are short and quick, the whole body leans into them, and the boot under the body pushes. | `startStep`: 0.58 of a step at first, whole after 2.6 m |
| Turn in a run | The outer foot is set down out ahead, the body sinks over it and gets pushed back the other way. The turn itself takes about a fifth of a second. | `corner` in `player.ts` |
| Turn on the spot with something long | Nobody drags it across their own face. The stick goes up first, the body turns under it, and it comes down on the other side. | `under` and `aloft` in `player.ts` |
| Jump | The leg that stands pushes until it's long, over the tips of the toes, and the free knee goes up. From standing both push. In the air the knees come up, and the legs reach for the ground before it comes. | `off`, `aired` and `reaches` in `player.ts`: she pushes for 0.05 to 0.16 s, and reaches in the last 0.13 s |
| Up over an edge | One boot goes on top first, the other leg hangs and comes after it. No knee on the wall. | `rises` in `player.ts`, at most 0.34 m above the other boot (ours) |
| Landing | The knees give way in about 0.08 s and come up again in about 0.2 s. The head nods a moment later than the body. | `low` and `nod`, full at 16.5 m/s, the hardest landing after a normal jump |
| Up a stair | The leg on the upper step does the lifting: the body rises only once that leg has the weight. The other boot passes the edge and stands with the whole sole on one step. | `ground` and `stair` in `player.ts`, `stone` in `person/boots.ts` |
| Down a stair | The body sinks while the free leg reaches for the lower step. The heel passes the edge about 10 cm above it. | `bears` in `person/boots.ts` |
| Carrying something heavy | The other shoulder goes up, the body leans away from the weight, and every few seconds it gets hoisted again. | `rest`, `hoist` in `player.ts` |

## Numbers from others

- Walking, a foot stands for about 60 percent of a cycle and swings for 40. [University of Missouri, Normal Gait](https://medicine.missouri.edu/sites/default/files/pm-r/Normal_Gait.pdf)
- Boys of 9 and 10 take shorter steps than grown-ups and more of them at every speed. [Stride frequency in adults and children](https://research-portal.uws.ac.uk/en/publications/stride-frequency-and-submaximal-treadmill-running-economy-in-adul/)
- Children get their legs ready before the landing: the study looks for it in the last 0.1 s and counts it from 0.04 s before the boots touch. [Children's strategies in drop-landing](https://pmc.ncbi.nlm.nih.gov/articles/PMC9755734/)
- Whoever climbs up a wall well puts one foot on top at a time and keeps the knee off it. [Get up that wall](https://breakingmuscle.com/get-up-that-wall-mastering-the-parkour-climb-up/)
- In a soft landing the knees bend about 55 degrees further than at the first touch, in a stiff one about 37. [Soft and stiff landings](https://pubmed.ncbi.nlm.nih.gov/21602566)
- Down a stair the heel passes the edge at about 107 (surely millimeters), lands about 46 from the edge, and a sixth of the foot hangs over the step. [Foot placement and clearance during stair descent](https://strathprints.strath.ac.uk/id/eprint/39272)
- Up a stair of 20 cm the knee bends to 94 degrees, and the leg that takes the weight raises the body. [Walking up stairs, Human Kinetics](https://us.humankinetics.com/blogs/excerpt/the-musculoskeletal-system-in-everyday-life-walking-up-stairs)

## Where ours is different on purpose

- She runs 6.5 m/s. A real child of that size does about 4 to 5 (my guess, not looked up). The game would feel slow, so she takes longer steps than a real one (ours).
- A foot that stands drifts up to about 3 cm in our film, and I want it under 2.
- On a stair the game itself walks up a smooth slope, so the camera never jolts. Only her boots and hips know the steps, and running she takes two or three of them at once (ours).
- She jumps far higher than a child can, so her knees bend as deep as they do after a real jump from a wall, not deeper (ours).

## Films we looked at

On YouTube, only watched, nothing of them is in the game: Jd8Jijb7jZY (treadmill), G8Veye-N0A4 and w7N6SWx0rqY (walk, jog), kzNP0NZIiuk (turn), TMgzbgnTv-c and BBQBu-hQ5ec (jump and landing), yofj93mtdCY (heavy lift), PNAmIzyTzLA (a boy who runs in rubber boots with an umbrella).
