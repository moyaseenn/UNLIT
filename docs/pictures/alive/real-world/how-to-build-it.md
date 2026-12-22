# How to build the physics

Looked up December 21, 2026, about 9:40 PM. **It's a start, not the end.** Open the films and photos yourself before you build.

**In short.** Write our own small solver: points, fixed distances and springs, about 3 to 5 KB zipped (our estimate). Only hanging and trailing things use it: scarf, cloak hem, lantern, a few ropes. Flags, leaves and smoke stay formulas of time and wind. Walking stays our own body.ts. Looks may read the rules, never write them, so physics can't break a level. Rapier would add about 1,650 KB zipped for things we don't need.

## Checked a second time by somebody else

Where this part and the rest of the page disagree, this part wins.

- Right: Verlet step and distance fix: next = x + (x-old)*keep + a*h*h, each end takes half the error **Better:** The source has the same formulas, and the signs in the finding pull a stretched link together. The article's 1.99 is a loss per step, so making it depend on step length, keep = exp(-c*h), is the right change. (https://www.gamedeveloper.com/programming/advanced-character-physics)
- Right: Many small steps with one pass beat one big step with many passes **Better:** Search extracts of the paper's abstract, and a university course deck, both say so. I did not open the full paper, and I did not repeat the team's own stretch test (11.3 against 0.77 percent). (https://diglib.eg.org/handle/10.1145/3309486-3340247)
- Right: Library sizes: Rapier about 4,340 KB raw, Jolt compat about 3,236 KB raw **Better:** The package listings show 4,340,292 and 3,235,858 bytes. I did not check the zipped sizes. Rapier's listing is at https://data.jsdelivr.com/v1/packages/npm/@dimforge/rapier3d-compat@0.21.0?structure=flat (https://data.jsdelivr.com/v1/packages/npm/jolt-physics@1.1.2?structure=flat)
- Right: Lantern: stiffness 42 and friction 3.4 give a 0.97 s swing, a 0.234 m hook, damping 0.26, and 18 percent kept per swing **Better:** All four numbers match my arithmetic. At the proposed damping of 0.05 to 0.10, each full swing keeps about 73 to 53 percent. That is livelier and believable for a loose hook, but the 0.05 to 0.10 itself has no source. (https://en.wikipedia.org/wiki/Pendulum_(mechanics))

## Rules

1. CLEAR PICK (ours): own solver in one file, 150 to 250 lines, 3 to 5 KB zipped, no new package. Rapier costs about 1,650 KB zipped (4,340 KB raw), Jolt about 911 KB (3,236 KB raw), and cannon-es about 75 KB but has had no release since August 2022. We have no stacks of crates or rolling barrels, which is what those are for.
2. REAL SIMULATION: each player's scarf (10 points), cloak hem (about 8 strips of 5), lantern (1 point on a hook of fixed length), and only the ropes or washing lines somebody touches (about 12 points each). (ours)
3. FORMULA of place, time and wind: flags, awnings, plants, untouched ropes and lines, smoke, water, far birds. No memory needed, so nothing can blow up. (choice ours, method from Crysis)
4. DRAWN WITH PHYSICS ON TOP: run, jump, climb, arms, pole, townspeople, near birds. The animation sets the pinned points and physics moves only what hangs from them. (ours)
5. One clock: rules at 1/120 s as now, looks at 1/120 s with 4 sub-steps of 1/480 s and 1 pass each. At most 6 steps a frame, then drop the rest. Draw between the last two states. (4 sub-steps from Box2D, the cap is ours)
6. Budget (ours): at most 300 live points on a weak laptop and 1,000 on a good one, and at most 1 ms of the 16.7 ms frame including mesh updates.
7. Sleep (ours): if every point of a chain moves slower than 0.02 m/s for 0.5 s and the wind is steady, stop it. Wake it on touch, on a gust, or when it is within 2 m of the screen.
8. One-way street: the physics file may import types only from src/move, and src/move may import nothing from physics. If physics finds NaN or a point more than 1.5 times too far from its pin, reset that chain and play on. (ours)
9. Two laptops: send only position, facing and state as now. Wind is wind(place, shared clock, seed), so gusts match. Each laptop simulates both scarves itself, and tiny differences don't matter. (ours)
10. Rules code uses only + - * / and Math.sqrt, a seeded dice and a fixed step. Math.sin and Math.random are allowed in looks only.

## What's wrong with ours, biggest first

1. /Users/yaseenmo/Developer/unlit/src/world/figures.ts lines 198 and 220: cloak flap and scarf are sine waves of time. The scarf always streams out behind. It can't lag, whip on a turn, fall when you stop or feel wind.
2. No shared wind. In /Users/yaseenmo/Developer/unlit/src/render/shaders.ts lines 72 and 73, cloth and leaves sway on their own sines in no common direction, and the cloak uses different ones. Smoke, flags and scarves can disagree in the same picture.
3. /Users/yaseenmo/Developer/unlit/src/world/figures.ts line 170: the lantern swing isn't linked to its drawn length or to 9.81. Damping ratio 0.26 kills it after about two swings. The push comes from current speed (line 169), not from the change in speed, so steady running holds it tilted.
4. /Users/yaseenmo/Developer/unlit/src/world/world.ts lines 383 to 385: lifts and answers move once per frame with the frame's dt, and only then does the body run its fixed steps. So the same keys can end differently at 30 and 144 frames a second on a lift. Step lifts inside the fixed step.
5. /Users/yaseenmo/Developer/unlit/src/world/figures.ts lines 146 to 172 and /Users/yaseenmo/Developer/unlit/src/world/world.ts lines 329 to 334: springs and easing run on frame time. Things like min(1, dt*9) change slightly with frame rate. Use 1 - exp(-9*dt), or the fixed step.
6. /Users/yaseenmo/Developer/unlit/src/move/body.ts, put(): it moves x and y but doesn't reset wasAt. Read from the code, the picture can sit between the old and new place for up to one step after a teleport or a long fall (line 324). Set wasAt in put(). I didn't run it.
7. /Users/yaseenmo/Developer/unlit/src/world/figures.ts line 203: drape() makes a new Vector3 for every cloak point every frame, which is needless garbage on a weak laptop. Use one fixed array.
8. What is right and should stay: body.ts line 102 (fixed 1/120 s), the step loop, drawn(), and tests that already check jump height at any frame rate.
9. /Users/yaseenmo/Developer/unlit/docs/LOOK.md has only a list of things to draw. It has no numbers for how anything should move.

## The math

- **Fixed step. Real time goes into a bucket, and the simulation takes it out in equal bites.**: acc += min(frameTime, cap); while (acc >= h) { prev = cur; step(h); acc -= h }. The article caps frameTime at 0.25 s. **For us:** Already right in body.ts (h = 1/120 s, cap 0.1 s, and game.ts caps at 0.05 s first). Run the new solver on the same clock, never on the frame's dt. (https://gafferongames.com/post/fix_your_timestep/)
- **Smoothing between two steps, so a 60, 75 or 144 Hz screen looks even**: a = acc / h; draw = prev*(1-a) + cur*a. The picture is at most one step late, 8.3 ms at 120 Hz. **For us:** Body.drawn() does this. Do the same for every scarf, cloak and rope point. (https://gafferongames.com/post/fix_your_timestep/)
- **Moving a point without storing its speed (Verlet). The speed is hidden in the last two positions.**: next = x + (x - old)*keep + acceleration*h*h; old = x; x = next. The article writes a small drag as 1.99 in place of 2, which is keep = 0.99. **For us:** One Float64Array for x and one for old. No objects per point. Drag depends on step length, so use keep = exp(-c*h), with c in 1/s (ours). (https://www.gamedeveloper.com/programming/advanced-character-physics)
- **Keeping two points a fixed distance apart**: d = |b-a|; fix = (d - rest)/d; a += (b-a)*0.5*fix; b -= (b-a)*0.5*fix, using the old b-a in both. A pinned point does not move and the other takes all of it. **For us:** Rope links, scarf links and the lantern's hook. The hand, neck and wall hook are pinned points set by the drawn animation. (https://www.gamedeveloper.com/programming/advanced-character-physics)
- **Soft links with real stiffness that hardly changes with the step size (XPBD)**: alpha = compliance/(h*h); s = -(d - rest)/(wA + wB + alpha); move each end by its w*s along the link. w = 1/mass, compliance in m/N, h = sub-step in s. Müller's sample uses 10 sub-steps, one pass each. **For us:** compliance 0 for rope and scarf length, larger for cloth bending. One solver line covers both ropes and springs. (https://raw.githubusercontent.com/matthias-research/pages/master/tenMinutePhysics/10-softBodies.html)
- **Many small steps beat many repeat passes**: Paper's finding (from its abstract in search results): n small steps with 1 pass each beat 1 big step with n passes. Our own test: a 20-point rope stretched 11.3% at 1/120 s, and 0.77% at 1/480 s. **For us:** Use 4 sub-steps of 1/480 s inside each 1/120 s step, with 1 pass each. (https://diglib.eg.org/handle/10.1145/3309486-3340247 (not opened))
- **Cost per point, measured by us in Node on this Mac (Apple M6), in memory only**: About 13 ns per point per sub-step. At 4 sub-steps per 1/120 s and 60 frames/s: 300 points = 0.033 ms, 1,000 = 0.106 ms, 2,000 = 0.209 ms per frame. **For us:** Even if a weak laptop is 10 times slower (our guess), 300 points cost about 0.33 ms of the 16.7 ms frame. The solver isn't the limit. Rebuilding and uploading cloth meshes will cost more. (local test, no page (not opened))
- **Library size, zipped with gzip -9 and measured by us**: Rapier 3D compat 0.21.0: 4,340 KB raw, 1,653 KB zipped. Its deterministic build: 4,372 KB raw, 1,659 KB zipped. Jolt 1.1.2 wasm-compat: 3,236 KB raw, 911 KB zipped. cannon-es 0.20.0: 346 KB raw, 75 KB zipped (not minified). **For us:** An unzipped single HTML file carries the raw size. Our whole body.ts is 3.8 KB zipped, comments included. (https://data.jsdelivr.com/v1/packages/npm/jolt-physics@1.1.2?structure=flat)
- **How alive each library is (npm publish dates)**: Rapier 0.21.0: Sep 25, 2026. Jolt 1.1.2: Nov 21, 2026. cannon-es 0.20.0: Aug 12, 2022, more than four years without a release. **For us:** cannon-es is out. Rapier and Jolt are both alive and both have a build that fits inside one file. (https://registry.npmjs.org/@dimforge/rapier3d-compat)
- **Same result on two computers**: Rapier's docs promise the same snapshot hash on every machine, given the same version, setup and order. Since 0.15.0 its changelog points people who need this to the '-deterministic' package. The docs warn that Math.sin and Math.cos can break it. **For us:** Plain + - * / and Math.sqrt are safe in JavaScript. Rules code must not use Math.sin, cos, exp, pow or hypot. (https://rapier.rs/docs/user_guides/javascript/determinism/)
- **Proof that sin and cos really differ**: 20,000 samples in Node 20 and Chrome 149: Math.sqrt gave the same hash, Math.sin and Math.cos did not. A home-made version matched and cost 1.10 times as much. **For us:** Wind may use Math.sin because it is only looks. If wind ever pushes a player, use the triangle wave below. (https://codeberg.org/perplexdotgg/bounce/issues/8)
- **Wind as a formula**: tri(x) = |fract(x+0.5)*2 - 1|; smooth(x) = x*x*(3-2x). Add waves at frequency factors 1.975, 0.793, 0.375 and 0.193. Main bend: move the point sideways by wind*f, f from its height, then scale it back to its old distance from the root so it can't stretch. **For us:** Use for flags, awnings, plants and washing lines in the shader. No state and no memory, and it uses only simple math. (https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis)
- **Lantern as a pendulum (textbook formula, worked out by us)**: Small-swing period T = 2*pi*sqrt(L/g). Ours has stiffness 42 1/s2 and friction 3.4 1/s, so T = 0.97 s, which fits a 0.234 m hook. Damping ratio = 3.4/(2*sqrt(42)) = 0.26, so each full swing keeps only about 18% of the last one. **For us:** The timing is believable for a 23 cm drop. The swing dies too fast. Set stiffness = 9.81/L from the drawn length and test damping ratios of 0.05 to 0.10 (ours). (textbook formula, no page opened (not opened))

## How games and artists do it

- Hitman (2000): the hand-made solver that started this Cloth, plants and bodies were points and sticks. Loops ran 1 to 10 passes depending on the object. Cloth often got by with 1, and plants with 1. **For us:** The method ran in a shipped game around 26 years ago. A weak laptop today can do it for a few hundred points. (https://www.gamedeveloper.com/programming/advanced-character-physics)
- Celeste: the hair is only looks The published player code hands the hair a facing, a wind push and a step per segment (a different setting in strong wind). In an old forum answer, seen only in search results, the maker describes 5 or 6 points following each other with a largest allowed distance and no real gravity. **For us:** Our scarf gets the same place in the code: body.ts tells it speed, facing and wind, and nothing comes back. (https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs)
- Celeste: jumping is tuned, not real Gravity 900 px/s2, top fall speed 160 px/s, and 0.1 s to still jump after an edge. **For us:** Our 0.1 s COYOTE is the same number. A well loved game keeps movement as rules and leaves physics to the trimmings. (https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs)
- Journey: a small own cloth solver under drawn characters The team animated bodies in a drawing tool and wrote its own cloth code, tuned for its machine, so cloth reacts live when the wind rises. It wanted neither baked cloth nor bought software. **For us:** The closest match to red cloaks in wind. Draw the run, then let only the cloth be simulated. (https://www.cgw.com/Publications/CGW/2012/Volume-35-Issue-4-June-July-2012/Mysterious-Journey.aspx)
- Crysis: thousands of plants by formula Each plant gets one wind vector, and the graphics chip bends it with cheap waves. The cost per point stays the same however many wind sources there are. **For us:** shaders.ts line 72 already moves cloth and leaves by formula. Feed it one shared wind instead of loose sine waves. (https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis)
- Box2D: one hash proves sameness Its automatic test drops hinged boxes, counts steps until all sleep (310 in the post) and compares a hash of every position on several compilers and processors. **For us:** Copy it for body.ts: fixed keys in, a hash of x, y, vx and vy out, run in Node, Chromium, Firefox and WebKit. (https://box2d.org/posts/2024/08/determinism/)
- Box2D: sleeping and small steps Things at rest go to sleep and cost almost nothing. They wake when touched or when a joint goes. The manual suggests a fixed step of 1/60 s with 4 sub-steps. **For us:** A street rope sleeps until someone grabs it, a gust passes or it comes on screen. Our 4 sub-steps match the advice. (https://box2d.org/documentation/md_simulation.html)
- Two computers, method one: send keys only (lockstep) Both sides must match bit for bit and wait for each other's keys. The article warns that floating point sums make this hard to guarantee. **For us:** Not for us. glide.ts already sends positions and draws the friend 180 ms late. Keep that. Each laptop owns its own player. (https://gafferongames.com/post/deterministic_lockstep/)
- Rain World: a simple physics body with code-made animation on top Search results describe two balls held at a fixed distance, with the limbs moved by code. I opened only the page announcing the talk, not the talk. **For us:** Same split as ours: a simple body holds the rules and a rich picture sits on top. (https://gamedeveloper.com/art/video-animating-i-rain-world-i-and-its-many-squishy-stretchy-creatures)

## Where to leave the real numbers on purpose

- Player gravity stays unreal: 30 m/s2 going up and 44 m/s2 coming down, 3.1 and 4.5 times Earth's 9.81. A real 2.35 m rise takes 0.69 s, and ours takes 0.40 s. Real gravity would feel floaty and break every gap the world promises.
- Cloth and lantern use real 9.81 m/s2, but the pull they feel from the player's sudden moves is capped at about 1.5 g (14.7 m/s2). Without the cap a 44 m/s2 fall would whip the scarf straight up on every hop. (ours)
- The lantern swings longer than the player's stops would allow and never past about 50 degrees, so its light stays readable. (ours)
- Cloak and scarf may stretch up to 5% and are drawn wider than real cloth, because the thick ink line needs a clear shape. Ropes stay under 1%. (ours)
- Wind near players is never quite zero: at least 0.5 m/s, so the red always moves a little. The dark parts of town can stay almost still, as they do now. (ours)
- With the reduced movement setting, turn gusts and swing down to about 20%. Rules don't change, because looks can't touch them. (ours)

## How to check it

- Same keys, same result: play 60 s of fixed keys through Body and hash the raw bits of x, y, vx, vy after every step. Run it twice in Node and once each in Chromium, Firefox and WebKit. Limit: 0 different bits.
- Looks can't touch rules: play the same keys with physics on, off, and fed with NaN. The Body hash must be identical all three times.
- Import check: grep that src/move has no import from the physics, render or world folders. Limit: 0 hits.
- Frame rate check: feed the solver 30, 60, 75 and 144 frames a second for 10 s. The number of steps may differ by at most 1, and each point by at most 1 mm at the same step number.
- Stretch: over 60 s of running, jumping and gusts, rope links stay within 1% of their length and cloth within 5%.
- No blow-ups: 10 minutes of random keys, stops of 0.05 s and teleports. 0 NaN, 0 points beyond 1.5 times chain length from the pin.
- Time: median solver plus mesh update at most 0.3 ms on this Mac and 1 ms with the browser slowed 6 times. That slowdown only stands in for a real weak laptop.
- Garbage: 0 new objects per frame inside the solver and drape, seen in a 30 s memory recording.
- Lantern film: track the lantern's angle after a sudden stop. Period within 10% of 2*pi*sqrt(L/9.81), and still visibly moving after 3 swings.
- Sleep: nobody moving and steady wind for 2 s leaves 0 awake street chains.
- Size: the built file grows by at most 6 KB zipped after physics goes in.

## Films and photos to open

- https://www.youtube.com/watch?v=sVntwsrjNe4 (not opened). The Rain World makers' 2016 talk. Look for the simple body underneath and the drawn creature on top.
- https://axebps-redlib.hf.space/r/gamedev/comments/9a0cfr/how_is_the_hair_in_celeste_made (not opened). The maker's own answer on Celeste's hair. The page did not load for me, so the details come from search results.
- https://www.cgw.com/Publications/CGW/2012/Volume-35-Issue-4-June-July-2012/Mysterious-Journey.aspx. Article on Journey's scarf and robe cloth. I read the text, not the pictures.
- https://box2d.org/posts/2024/08/determinism/. The falling hinges test, the best model for our own same-result test.

## Not sure

- The 13 ns per point was measured in Node on an Apple M6, not in a browser and not on a weak laptop. The 10 times slower factor is a guess.
- The 3 to 5 KB size of our solver is an estimate. Nothing has been written yet.
- The Small Steps paper opened only as unreadable data. I know its finding from the abstract in search results, not its measured tables.
- I did not find Box2D's exact sleep speed and time in the pages I read, so our 0.02 m/s and 0.5 s are our own numbers.
- I found no published count of cloth points for Journey.
- I did not speed-test Rapier, Jolt or cannon-es, and did not check start-up time. Our reason against them is size and need, not speed.
- Rapier's documentation page calls the whole JavaScript version the same on all computers, while its npm page and changelog say to use the '-deterministic' package for that. I would trust the second.
- For Jolt, a search result says cross-platform sameness is a build setting. I did not check if the ready-made npm build has it switched on.
- Rapier 0.21.0 is already in node_modules, but the lock file marks it as a development-only extra of the three.js types. I did not build the game to confirm it stays out of the file.
- No real films were watched. The lantern damping of 0.05 to 0.10 and the 1.5 g cap need checking against a filmed lantern and scarf.
