# A camera that follows somebody

Looked up December 22, 2026, for `src/world/follow.ts` and `aim()` and `go()` in `src/world/world.ts`. The jump, the keys and the pictures are in [smooth-to-play.md](smooth-to-play.md). To compare games, lengths are parts of the picture's width. Our picture is 23.5 m wide and 13.2 m high (16:9, 21 m away), she is 1.25 m, and running through it takes 3.6 s, exactly as long as in Celeste.

| | Ours until December 22 | The good ones | What we do now, played |
|---|---|---|---|
| Looks ahead | 2.6 m, 11% | Celeste 0, SuperTux 10%, Cave Story 20%, Defender 25% | 2 m, 9% |
| Turning round | the moment a key is pressed. The camera's speed jumps by 8 m/s in one picture | Super Mario World: only after she's gone a good bit the other way. SuperTux 0.6: after 0.2 s | after 1.6 m the new way (1.2 was too soon, little steps to and fro still moved it), and it starts from standing still |
| Little back and forth | swings along every time | doesn't move the look ahead at all | the same |
| Starts running | the world starts as hard as she does: 2.6 widths a second, every second | Celeste 1.3 | 1.1. She goes first, the camera follows |
| How far behind at full run | 0 | Celeste 6% | 1.4 m, 6% |
| Jump on the spot | goes along by a fifth: a nod of half a metre each time | Super Mario World, Rayman, Rastan: not at all | not at all, up to 3.2 m over the last floor |
| Jump on to something | starts when she's landed | starts when she's landed | starts 0.4 s before, we know where she'll land |
| Long fall | loses her: from an 11 m roof she sinks 5.7 m below the line she stands on, the picture shows 2.1 | Celeste follows 8 times as fast, SuperTux never lets her out of the middle 40% | about a metre below the line, and back on it when she lands |
| From one view to the next | every move starts and ends standing still, even when the camera was running | ABZÛ: carries on with the speed it had | place, speed and change of speed carry on |
| 30, 60, 144 pictures | `min(1, dt * k)`: a different camera on every screen | `exp(-k * dt)` | the same steps of 1/240 s as her body, so it's the same camera on every screen |

## What the makers say

**Don't move the camera for a jump.** What goes up comes down, and she won't leave the picture. A camera nailed to her starts and stops hard with every jump, and that makes people sick. Super Mario waits until she stands higher or lower, Journey smooths it. (John Nesky, camera of Journey, mistake 45 of 50: [talk](https://www.youtube.com/watch?v=C7307qRmlMI), [written down in Russian, part 2](https://habr.com/en/articles/272825/).) Rayman 1 and Rastan have a window as high as a jump, and Super Mario World snaps to the floor she lands on. (Itay Keren, Mushroom 11: [Scroll Back](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers).)

**Let her go first, but not far.** Smoothing takes the jerks out, too much of it and a quick runner leaves the picture, so there has to be a limit. Yoshi's Island only looks ahead when somebody has run one way for a while. (Nesky, 40.) Super Mario Bros. speeds the camera up from a quarter of the way to the middle, so it never goes from nothing to full speed in one picture. Super Mario World has two lines and changes only once she's past the other one. (Scroll Back.)

**A camera that's too quick makes people sick.** Friends of Nesky couldn't play Yoshi's Island because of it. Show more, and the camera has less to do. No quick zooms, and shaking only if it can be turned off. If you take the keys away for a camera move, a fast one is worse than a cut. (Nesky, 41 to 46.)

**Carry on with the speed.** ABZÛ remembers where the camera was and how fast it was going, carries that on into the new move, eases in and out, and uses springs that don't swing over, "to avoid acute speed-hitches". (Max Kaufmann, Giant Squid: [Camera Control in ABZÛ](https://giantsquidstudios.com/Camera-Control-in-ABZU).) Gears of War 4 does the same with bodies: jump to the goal at once and let the rest run out on a curve of the fifth degree that starts with the old place and speed. (David Bollo, Microsoft: [two pages](https://history.siggraph.org/wp-content/uploads/2022/09/2017-Talks-Bollo_High-Performance-Animation-in-Gears-of-War-4.pdf).)

**Inside a fixed view, stay a little alive.** Vessel's camera still follows by a small part where it's meant to stand still, so it's already moving when she leaves. (Scroll Back.)

**Why ours jerks.** With "go a part of the way every picture" the speed is always as big as the distance, so when the goal jumps, the speed jumps. A spring keeps its speed, and two in a row even keep the change of speed. (Daniel Holden, Ubisoft: [Spring-Roll-Call](https://theorangeduck.com/page/spring-roll-call).) And it has to be `exp(-k * dt)`, or the camera is another one on every screen. (Freya Holmér: [Lerp smoothing is broken](https://www.youtube.com/watch?v=LSNQuFEDOyQ).)

## Their code

- Celeste ([Player.cs](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs), 320 dots wide, she runs 90 a second): `camera = from + (target - from) * (1 - pow(0.01 / m, dt))`, `m` is 1, in one long fall 8. So 99% of the way in a second, half of it in 0.15 s, and at full run she's 19.5 dots in front of the middle.
- Cave Story, rebuilt as open code ([map.cpp](https://raw.githubusercontent.com/nxengine/nxengine-evo/master/src/map.cpp)): the goal slides up to 64 of 320 dots ahead at one speed, then the camera goes a part of the way every picture.
- SuperTux ([camera.cpp](https://raw.githubusercontent.com/SuperTux/supertux/master/src/object/camera.cpp)): looks ahead by 0.8 of every step she takes, never more than 10% of the width, and keeps her between 30 and 70% of the height. An older one ([0.6](https://raw.githubusercontent.com/SuperTux/supertux/v0.6.0/src/object/camera.cpp)) has a time she must face the new way before the camera believes it: 0.2 s.

## What we do

One camera, one rule. Every part of it has a goal, and between goal and camera are two springs that don't swing over:

```ts
// exact for any dt: x goes to g and never past it
const j = v + (x - g) * w, e = Math.exp(-w * dt)
x = g + e * (x - g + j * dt); v = e * (v - j * w * dt)
```

**Along the street** the goal is where she is, plus 2 m the way she's going, plus a third of the way the springs lag behind (`w` 12, so 0.33 s). **Up and down** we have something the others don't: her fall is plain arithmetic, so we know where she'll be. The goal is the floor under her in 0.4 s, and the springs (`w` 10) lag behind by those same 0.4 s. In a long fall both cancel out and she stays where she was in the picture, and the camera brakes before the ground instead of on it. While she's in the air over the floor she left, the goal stands still.

**From view to view** (door, coding screen, house) the camera is at once on its new goal, plus a rest that runs out: a curve of the fifth degree that starts with the old place, speed and change of speed and ends with none of them. Somebody can turn round in the middle of it.

Measured in the game itself, with real keys and the clock pushed on picture by picture (`node tools/watch/smooth.mjs path dist/UNLIT.html`, 60 pictures a second, before and now):

| | Fastest, m/s | Hardest change of its speed, m/s² | How suddenly that changes, m/s³ |
|---|---|---|---|
| Run right, stop, run left | 13.0, 10.2 | 484, 27 | 29,000, 220 |
| Turn round ten times | 12.8, 10.1 | 492, 48 | 29,000, 400 |
| Tap, jump, two jumps while running | 14.4, 8.5 | 877, 31 | 53,000, 290 |
| Off a roof 14.3 m up | 15.3, 18.1 | 195, 81 | 23,000, 860 |
| Up with a lift | 3.6, 3.9 | 7, 4 | 120, 22 |
| Up a lit house | 14.7, 9.9 | 854, 39 | 56,000, 400 |
| To a door, into the program and out | 14.4, 17.6 | 851, 58 | 53,000, 540 |
| Along five houses and back, a jump every second, past everybody who waves | 28.3, 26.7 | 830, 153 | 47,000, 18,000 |

The last row is from December 22, 11:57 (dev server, Low Power Mode on, the clock is pushed on so a full Mac changes nothing). What jerked there: when she runs away from somebody who waves, the camera stands back and she's at the picture's edge, where a hard stop held her, and the moment they stopped waving that stop pulled the camera along from one picture to the next. Now the stop is soft: from 70 percent of the way to the edge on it gets harder and harder, and it never lets go at once.

The fall with the lift in the opening is a view of its own: from 80 m away down to her in 1.15 s, exactly as long as she falls and lands, so one sees her come down with it, and the whole name over the roofs goes dark first (Mo, played, had asked for both). A closer look at a door or at two people stays as it was while she jumps on the spot, and lets go only after a quarter of a second on the ground or 1.1 s in the air.

In that fall she was out of the picture for 24 pictures, now for none: the camera has to be as fast as she is there. The way into a program is 10 m in 1.05 s, and because it starts and ends without a jolt it's a little quicker in the middle. At 30 and at 144 pictures a second the numbers are the same (at 144 the last column is about twice as high, because three pictures share five steps). Most of the old jerk was one line, `near += (closer - near) * dt * 1.9`: next to somebody the camera set off at 13 m/s in a single picture.

## Dizzy

Looking at a swinging picture is worst when it swings once in 2.5 to 5 seconds (0.2 to 0.4 times a second), measured with 24 people who watched dots move from 0.025 to 1.6 times a second ([Diels and Howarth, Human Factors 55, 2013](https://journals.sagepub.com/doi/10.1177/0018720812469046)). That's about how often somebody turns round who's looking for something, one more reason not to swing along every time. Microsoft asks for no camera shake or bob, or a way to turn it off, and no side to side that isn't part of the game ([guideline 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)). Zooming, turning and layers moving at different speeds are what sets people off ([WebKit](https://webkit.org/blog/7551/responsive-design-for-motion/)).

**We:** no shake, no bob, no zoom while playing. If the computer asks for less motion (`prefers-reduced-motion`: Windows 11 Accessibility, Visual effects, macOS Accessibility), the look ahead stays at 0 and the way into and out of a program is a soft change from one picture to the next (0.42 s). Many Windows laptops have that switch off to be quicker, so the game has to be just as good with it.

## Two players

When two people on one screen part, it has to zoom out, and that only became possible on the Wii (Nintendo, about New Super Mario Bros. Wii: [Iwata Asks](https://iwataasks.nintendo.com/interviews/wii/mario25th/2/3/)). We don't need it, everybody has their own laptop. The other one only pulls when they call, and then through the same springs.

## Not found

The makers of Ori, Hollow Knight, Rayman Legends and Inside haven't published numbers for their cameras. Michel Ancel only says that 60 pictures a second are about comfort: camera, movement and answering at once ([interview](https://www.gamedeveloper.com/design/the-evolutionary-process-of-building-i-rayman-origins-i-)). Sonic's numbers sit on a page that doesn't let programs in.
