# Smooth to play: the key, the run, the jump, the pictures

Looked up December 22, 2026, for `src/move/body.ts`, `src/game/input.ts`, `src/game/game.ts` (the loop) and `src/render/`. The camera has [its own page](camera.md).

## From the key to the picture

**How late is too late.** People who clicked, and turned a knob until click and picture felt like one thing, put up with 51 to 90 ms, the sharpest noticed 26 to 40 ([Raaen, Eg and Griwodz, NetGames 2014](https://web-backend.simula.no/sites/default/files/publications/files/paper_5.pdf)). A game needs three pictures at best, 50 ms at 60 a second, and every step in the wrong order costs one more (Mick West, Neversoft: [Programming Responsiveness](https://www.gamedeveloper.com/programming/programming-responsiveness)). Playdead's line for Inside: what I press has to show within 200 ms, the jump above all, and a press during something else waits its turn and isn't lost ([Martin Fasterholdt, Konsoll 2017](https://www.youtube.com/watch?v=3pzgnN3pK_8), from minute 35 and 42).

**What the browser does.** Keys are handed over at once, only the moving mouse waits for the next picture ([Chrome](https://developer.chrome.com/blog/aligning-input-events)). So the first picture that can show a key is the very next one.

**Ours today.** We read the keys right before every picture and draw in the same go, that's as early as it gets. But a key that goes down and up between two pictures is lost. And in the first picture after the key she has moved 4 mm, a third of a dot, in the second 2 dots. Nobody sees that.

**What we do.** Keys that came and went are kept until they've been read once, and a key pressed twice between two pictures counts twice. In the first picture she turns and is at a third of her speed at once, that's 2 to 3 dots, and full speed after 0.08 s. The body may follow (lean, first step), the way itself doesn't wait. Her steps are 1/240 s now, so what we see is 4 ms behind and not 8, and a screen with 120 pictures a second shows her move in the first one too.

**Both arrows down.** Whoever turns round fast has the new arrow down before the old one is up, and until now she stood still for that moment. The engine under TowerFall and Celeste knows three answers to it: neither, the older one, the newer one ([Monocle](https://github.com/JamesMcMahon/monocle-engine/blob/master/Monocle/Input/VirtualInput.cs)). Ours is the newer one. And an arrow that's already down while a program is still closing counts in the moment she's free.

## The run

| | Full speed | From standing to full | Bodies a second |
|---|---|---|---|
| A girl of ten or eleven | about 4.5 m/s over the first 10 m | seconds | 3.2 |
| Celeste | 90 dots/s | 0.09 s | 8.2 |
| Ours | 6.5 m/s | 0.105 s, then 0.075 | 5.2 |

The real girl: 10 m in 2.2 s (fitness tests with Austrian schoolchildren, the same study says 21 cm for the jump: [PMC7937611](https://pmc.ncbi.nlm.nih.gov/articles/PMC7937611/)). We're a good third quicker on purpose, because our streets are long. Running through the picture takes 3.6 s, in Celeste too. Stopping takes 0.09 s and a quarter of a metre, that stays.

## The jump

**The number that tells the truth** is the time in the air for the height: seconds divided by the root of the height in bodies. A light, floaty jump has a big one.

| | Height in bodies | In the air | Time for its height |
|---|---|---|---|
| A real girl of ten or eleven (21 cm) | 0.15 | 0.42 s | 1.07 |
| Limbo | 0.61 | 0.85 s | 1.09 |
| Super Meat Boy | 5.55 | 1.05 s | 0.45 |
| Super Mario Bros. 3 | 5.29 | 0.97 s | 0.42 |
| Celeste | 2.5 | 0.66 s | 0.42 |
| **Ours today** | 1.9 | 0.72 s | **0.53** |
| The guess in games.md | 2.1 | 0.78 s | 0.55, even slower |
| **Ours, new** | 2.1 | 0.68 s | **0.47** |

Measured with a machine: Fasterholdt, Pichlmair and Holmgård, [You Say Jump, I Say How High?](https://dl.digra.org/index.php/dl/article/view/771) (one unit is the height of the figure). Celeste worked out from [its own code](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs), ours with our own body. Limbo is the only one with real gravity, and it's the one people call heavy and slow. So today's jump really was low and slow for her body, and nobody had changed it yet.

**How the makers plan it.** Say how high and how long, and work out the pull and the push from that: `g = 2h / t²`, `v = 2h / t`. Pull harder on the way down, and let the height of a tap be a choice too (Kyle Pittman, Minor Key Games: [Building a Better Jump](http://www.mathforgameprogrammers.com/gdc2016/GDC2016_Pittman_Kyle_BuildingABetterJump.pdf)). Raz in Psychonauts 2 is 1.25 m tall like her: off fast, a moment of floating at the top (a quarter of the pull for up to 0.4 s), then down, and a button let go early still gives a real little jump ([Double Fine](https://www.doublefine.com/news/devin-article-raz-jump)).

**The kindnesses**, from [Celeste's maker](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) and its code: jumping still works 0.1 s after the edge (Raz 0.2), a jump pressed too early counts when she lands, half the pull at the top while the key is held, a missed edge pushes you up on to it, and a jump off something that moves takes its speed along.

**What we do**

| | Today | New |
|---|---|---|
| Height, held | 2.30 m (the sums say 2.35, the steps lose 5 cm) | 2.60 m, exactly |
| Height, tapped | 1.0 to 1.4 m | 1.7 m, and with a hand's help up to 2.3 |
| Pull going up, going down | 30, 44 m/s² | 58, 74 |
| At the top, slower than 4 m/s | the same pull | half of it while the key is held |
| Fastest fall | 19 m/s | 16.5 |
| After the edge, before landing | 0.10 s, 0.13 s | the same |
| Off a lift going up | its speed is lost | comes along |
| Up on to an edge | up to 62 cm in one step: a jump cut | the same reach, but she's pulled up in a tenth of a second |
| A kerb of 32 cm | in one step | over in 0.06 s |

The first jump of the game is 1.8 m, on to HELLO, and somebody new taps the key. That's why the tap gets 1.7 m: with the hand's help every tap gets there. The other jumps in the first ten houses ask for 0.7 to 2.2 m, and `src/move/reach.ts` measures them all with this body, so they follow by themselves.

## Pictures that never stutter

**What people notice.** NVIDIA and WPI let 31 people play SuperTux and stopped single pictures while they jumped: under 50 ms is always fine, 75 ms just about, from 150 ms they miss jumps, 225 ms nobody accepts ([FDG 2026](https://web.cs.wpi.edu/~claypool/papers/spikes-fdg-26/paper.pdf)). Small wobbles of 4 to 12 ms from picture to picture make a game feel less smooth too, if they keep coming ([the same group, 2023](https://arxiv.org/pdf/2306.01691)). **Our line: nothing over 33 ms on this Mac and nothing over 50 ms on a slow laptop, from the title to house 10.**

**One clock.** The time between two pictures has to come from the screen, not from whenever the program woke up. Unity had that wrong for years: at an even 144 pictures a second it measured 6.7 to 7.4 ms and things trembled ([Unity](https://unity.com/blog/engine-platform/fixing-time-deltatime-in-unity-2020-2-for-smoother-gameplay)). We use the time the browser hands to `requestAnimationFrame`, that's the right one. Her body goes in fixed steps of 1/240 s and is drawn between two of them, as [Glenn Fiedler](https://gafferongames.com/post/fix_your_timestep/) says. What's missing, read from the code and still to be measured: the lift moves once a picture and she only with her steps, so on a 144 Hz screen the two should tremble against each other.

**The first time something shows.** On Windows the browser hands our shaders to Direct3D, and it can only finish one when it's first used, because it needs to know what it's drawn into. The people who write that part say so themselves: some draw calls are very slow because of it ([ANGLE](https://android.googlesource.com/platform/external/angle/+/3f6c0cf900/doc/DynamicShaderCompilation.md)). So asking for shaders ahead ([compileAsync](https://threejs.org/docs/pages/WebGLRenderer.html)) isn't enough there, each has to be **drawn once**, into the real targets, while the title is up. And asking whether one is ready stops everything until it is, so ask last ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)).

**Painted sheets.** Room for a stack of sheets is made once, then one sheet at a time goes over (MDN). It isn't free: somebody who swapped sheets of a packed stack while playing measured 5 to 200 ms for each ([three.js forum](https://discourse.threejs.org/t/really-high-process-resource-utilization-on-both-gpu-and-cpu-when-modifying-layers-of-a-texture-array/63049)). Unpacking happens beside the game, and the smaller copies of a whole stack (`generateMipmaps`) aren't worked out again for one new sheet.

**Work in small bites.** Anything over 50 ms counts as long for a browser, because no key gets through meanwhile ([web.dev](https://web.dev/articles/optimize-long-tasks)). We have 16.7 ms for everything, so building a house goes in bites of at most 4 ms a picture, and never two heavy things in the same picture.

**No rubbish.** Little throw-away lists in every picture have to be swept up now and then, and nobody can say when or how long that takes ([web.dev](https://web.dev/articles/speed-static-mem-pools)). What runs in every picture makes none.

**Finer or coarser** (`src/render/pace.ts`) changes the size of the picture, and until December 22 some of its steps also built every shader again, in the middle of a run. Now they're all built while the title is up, and it never changes while she's in the air.

### What we do since December 22

**Shaders** (`src/render/warm.ts`). The town has 48 of them, in three ways to draw. The browser builds them beside the page while the title is up, and each is drawn with once, one triangle into a picture four dots wide with the same two colours and depth as the real one. A change from one way to another is 0 to 7 ms of our own work, it was 3.4 to 4.7 s on a processor four times slower. `node tools/watch/shaders.mjs dist/UNLIT.html` starts, runs through the town and draws in every way there is: not one shader is built after the title.

**How finely it draws** follows from the card, not from the clock. `EXT_disjoint_timer_query_webgl2` says how many milliseconds the card worked on a picture (one in four gets asked, the answer comes a few pictures later and nothing waits for it). Every rung of the ladder has a price per million dots, measured on this Mac, so one answer says what all the others would cost. It takes the finest one that needs less than 76 percent of a picture and goes back at 88. On a processor four times slower the card gives the same answer, so a slow processor alone doesn't make the picture coarser. Where the card says nothing it goes by the clock, more carefully. The next start begins where the last one ended. On a screen with 120 pictures a second it takes an even 60 when 120 is too much, because an uneven 80 looks worse than both.

**Sounds** are made by the helper and never on the way of a picture. What isn't there yet comes a moment later or, if it's small, not at all. Opening the sound took 0.25 s with the first key (10 s on a full Mac), now it opens while the page is still dark and only starts with the key.

**Rubbish.** Her scarf and cape alone made 3 MB of it in every picture and were the biggest single piece of work in one (4.5 ms on a processor four times slower). They're written without throw-away lists now, and move the same to within a third of a millimetre after 400 steps in a storm. Every bone of everybody comes out exactly the same in a third of the time.

**Her feet are on something** (`src/world/footing.ts`, `src/move/body.ts`). Her body lives on a flat drawing, along the street and up, and doesn't know how deep in the picture a wall lies. So the walls between two houses held her where they weren't drawn: 1.1 to 2.1 m further back. Two new players saw it at once, boots below the edge, or in the air past the end of a wall. Of 183 things that carry somebody between the quay and the tenth house 119 had such a place. Now three things are true:
- When a place is built, everything that says it holds gets looked at: at which depth is there a drawn top at that height, along most of it? That's where she walks, and the second player 30 cm behind her, or in front where a ledge is thin. What isn't drawn doesn't hold, and neither does what stands so close under another ledge that she'd have to go round it.
- A low wall between two houses is as deep as a bench and comes forward to where she runs. On the arch it's a shelf on two stone brackets, from roof to roof.
- At an edge she comes to rest with her middle no more than 12 cm beyond it, so one boot is always on it. No key pressed: she stops with her toes there, from full speed in 0.15 s. A key pressed: she runs over it as before, and the 0.1 s in which she can still jump begins at the same place. Whatever catches her by its edge pulls her on to it.

`node tools/watch/feet.mjs dist/UNLIT.html` goes over every ledge a step at a time for both players and then runs and jumps the whole way with real keys, there and back.

**Lay it on the card before you draw with it.** A picture the size of a shadow (4096 x 4096) is really made by the card the first time it's drawn into or read from. Did that happen in the middle of a jump, the picture stood for 0.2 s. So the first trial draw of a shader comes after its shadows and its papers are there. The wood of the coding sign is painted by the helper while she walks to the door (it was 0.3 s of our own work in the picture in which the screen opened), and the shapes of the lanterns are cut once and kept.

## Not found

Nintendo's own numbers for Mario's jump, only measured ones. How long Chrome really takes from a key to the screen on an HP laptop: that needs the laptop and a fast phone camera.
