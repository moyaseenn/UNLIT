# The research, all of it

Looked up on Monday December 21, 2026. Every link was opened by the agent that wrote the line, except where it says so. "For us" is our own conclusion, not the source's. Numbers from lab tests with realistic people are starting points for our drawn ones.

## Bodies: how people and animals move

1. In Overgrowth the animation is laid over a finished movement system and never delays it. The run is only 2 key poses, advanced by the distance covered on the ground (a 'surveyor wheel'), with a smaller wheel for walking and a blend between the two. All of the character's movement uses 13 key poses, and a landing is just a push into the same spring that drives crouching, so there is no landing clip.
   For us: Drive every step cycle by metres travelled, never by a clock. Today src/world/people.ts adds time to the walk phase (2.6 plus a speed term), so steps and ground can't agree. Give each body one crouch spring that landings, stops and bumps all push on.
   [Animation Bootcamp: An Indie Approach to Procedural Animation (GDC 2014, read as the auto-made transcript)](https://www.youtube.com/watch?v=LNidsMesxSE), David Rosen, Wolfire Games, 2014

2. In the same talk: straight-line blending between poses looks bad every time, so he uses cubic curves or spring-dampers. The bounce of the run gets flatter as speed rises, because half the time between steps allows only a quarter of the fall. He finds what to fix next by hunting for whatever looks worst, and that hunt turned an ugly wall slide into a favourite wall run.
   For us: Ban linear blends on anything alive. Tie run bounce to step time, not to a fixed number. Give one agent the standing job of listing the ten stupidest-looking moments in recordings, then fix from the top of that list.
   [Animation Bootcamp: An Indie Approach to Procedural Animation (GDC 2014, read as the auto-made transcript)](https://www.youtube.com/watch?v=LNidsMesxSE), David Rosen, Wolfire Games, 2014

3. Rain World runs a plain points-and-distances simulation and hangs the visible body on it one way only, so tails and dangling parts can never upset the movement. Weight is faked by counting grips: the fewer limbs touching something, the more gravity pulls, and the more limbs holding, the faster the body may travel. A foot target improves by testing one random spot per frame and keeping the better one.
   For us: Keep looks and rules apart. Anything carried by ropes, hands or feet should sag when a support lets go and only travel while something holds, which would also have caught the string of lights holding on to nothing. Off-screen creatures run only the cheap half, which helps the old laptop.
   [The Rain World Animation Process (GDC 2016, read as the auto-made transcript)](https://www.youtube.com/watch?v=sVntwsrjNe4), Joar Jakobsson and James Therrien, Videocult, 2016

4. Rain World's makers say invented creatures get the benefit of the doubt when they move oddly, because nobody has ever seen one, while a person or a horse done the same way would look wrong at once.
   For us: The gull, the cat and the people are the highest-risk movers in our game, more than the moths or machines. They need real reference timing and a check against real behaviour before anything else does.
   [The Rain World Animation Process (GDC 2016, read as the auto-made transcript)](https://www.youtube.com/watch?v=sVntwsrjNe4), Joar Jakobsson and James Therrien, Videocult, 2016

5. Guilty Gear Xrd switched off blending between keys, because in-between frames looked smoother but also more 3D. Every frame is a posed key on a rig of about 500 bones, no cloth or hair simulation is used, and the mesh is bent a little differently at each key so it never looks like a rigid model turning. The camera is the exception: they tried it at a low frame rate and it looked bad, so it stays smooth.
   For us: If our people are stepped, the camera, the scrolling world and the player's position must still run at full rate. Stepping alone isn't the look. Each held pose has to be strong, with limbs stretched or bent on purpose.
   [GuiltyGearXrd's Art Style: The X Factor Between 2D and 3D (GDC 2015, read as the auto-made transcript)](https://www.youtube.com/watch?v=yhGjCzxJV3E), Junya C. Motomura, Arc System Works, 2015

6. On Into the Spider-Verse 'on twos' was never a fixed rule. Usually it came to 12 pictures a second, but one 60-frame shot could run 16 frames on twos, a 3-frame hold, then ones. The two things they steered away from were strobing and mush. Drawn streaks and smeared shapes replaced motion blur.
   For us: Don't apply one global low frame rate. Choose holds per moment: hold strong poses, go to full rate for fast travel, and add a one-pose smear or streak where something crosses the screen quickly.
   [Imageworks Artists 'Break the Mold' to Create an Alternate Spider-Verse](https://vfxvoice.com/?p=5908138), Barbara Robertson with Danny Dimian and Joshua Beveridge, Sony Pictures Imageworks, 2018 (year not read on the page)

7. Cloth on characters animated on twos broke the simulation, so Imageworks calculated hidden in-between frames that nobody ever sees. The cloth got continuous movement to follow, and the extra frames were removed afterwards.
   For us: Cloaks, scarves, flags and the hanging lantern must be driven by the smooth hidden motion of the body, not by the stepped pose. Otherwise the cloth jerks at every pose change.
   ['If It's Not Broke, Break It': Sony Imageworks' Renegade Approach to 'Spider-Man: Into the Spider-Verse'](https://www.cartoonbrew.com/?p=167321), Cartoon Brew with Danny Dimian, Sony Pictures Imageworks, 2018 (year not read on the page)

8. Arcane mixes two rates on purpose: characters and places move at 24 pictures a second, while the hand-drawn smoke, sparks and explosions move at 12.
   For us: A safe split for us: people stay smooth or lightly held, and the drawn effects (flame, splash, smoke, dust, letter sparks) run at about 12 drawings a second. That gives the painted-comic feel without making the controls look stuttery.
   [Why Netflix's Arcane looks so good: How Fortiche ramped up the animation pipeline](https://redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline), RedShark News, not read on the page

9. People notice feet sliding on the ground at under 21 mm in most test conditions. Corrected movement was preferred every time, however large the correction, and simply lengthening the leg to reach the spot beat a more complex leg-solving and smoothing method.
   For us: Set a hard gate: a planted foot moves less than 20 mm in the world until it lifts. My own sum: if feet are held for 1/12 s while a body glides at 1.4 m/s, they slide 117 mm, and a 0.05 s hold at 6.5 m/s slides 325 mm. So the planted foot is solved on every drawn frame, even when the rest of the pose is held. Stretch the leg a little if it can't reach.
   [Perceptual evaluation of footskate cleanup (abstract page)](https://diglib.eg.org/handle/10.2312/SCA.SCA11.287-294), Martin Prazak, Ludovic Hoyet, Carol O'Sullivan, 2011

10. Half-Life: Alyx predicts where and when each foot will land, checks the ground height there with a ray, and moves the foot between the last and next footprint while the lowest part of the foot always touches a flat 'foot shadow'. Step height shrinks along with step length, stops are scaled so the feet end exactly on the path's end, and a new clip is only picked while a foot is on the ground.
   For us: Copy this for townspeople, the cat and the gull: store last footprint and next footprint per foot, on stairs and boats too. Never change direction or gait while both feet are off the ground.
   [The Right Foot in the Wrong Place: Character Locomotion in Half-Life: Alyx](https://history.siggraph.org/wp-content/uploads/2022/06/2021-Talks-Heuvel_The-Right-Foot-in-the-Wrong-Place.pdf), Joe van den Heuvel, James Cunliffe, Eddie Parker, Valve, 2021

11. Spryke's answer to wind-up versus instant control: the body leaves the ground the moment the button is pressed, while the wind-up plays inside the pose. The body recoils and the ears and crest are thrown forward for a few frames, but the eye heads for the goal immediately. Nothing in the mechanics changed, yet testers said the controls felt tighter once the animation went in.
   For us: For the two players: zero added frames before movement. Put the wind-up into cloak, lantern and hunch during the first frames of the rise, and let the face lead. Townspeople, cat and gull aren't controlled by anyone, so they get a real wind-up first.
   [5 tips to make your game animations better](https://gamedeveloper.com/design/5-tips-to-make-your-game-animations-better), Dave Bleja, creator of Spryke, not read on the page

12. Celeste lets you jump for a short time after leaving a ledge, fires a slightly early held jump on the exact frame you land, and applies half gravity at the top of a held jump, which gives more time to aim and also looks nicer.
   For us: The top of the jump is where a held pose reads best, so use the half-gravity peak to show it. Check that a buffered jump still shows one squashed landing pose, or the character looks like it bounced off nothing.
   [Celeste & Forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html), Maddy Thorson, Celeste, 2020 (year not read on the page)

13. The common 'move a fraction of the way each frame' smoothing changes speed with the frame rate. The exact version uses a half-life: the fraction is 1 minus 2 to the power of (minus frame time divided by half-life), and it gives the same motion on any machine. The article has code for exact springs too.
   For us: Our figures use lines like min(1, dt * 9), so a five-year-old laptop at 30 pictures a second gets a slightly different body than a Mac at 60 or 120. Put every follow, lean and spring through one shared, exact helper and compare recorded curves at 30, 60 and 120.
   [Spring-It-On: The Game Developer's Spring-Roll-Call](https://theorangeduck.com/page/spring-roll-call), Daniel Holden, 2021

14. The lead animator of LIMBO and INSIDE aims for ten good animations rather than one stunning one. The boy has several versions of pulling the same switch, depending on how far away he is standing, and most players will never notice most of them.
   For us: Studio feel comes from fitting the move to the situation. Every lamp, rope, door, lever and code screen needs reach poses for near, far, above and below, with the hand really on the thing, before anyone polishes a hero move.
   [LIMBO and INSIDE animation secrets: Playdead art interview (Japanese)](https://www.famitsu.com/news/201901/06170188.html), Andreas Normand Grøntved, Playdead, in Famitsu, 2019

15. An idle gives itself away when a noticeable gesture sits in the base loop, because it keeps coming back. Avalanche's animation director keeps nose scratches and looking around as rare extras over a quiet base pose, blends in layers such as out-of-breath according to how much the character has run, and warns that too little movement at a distance looks like a statue.
   For us: Base layer: breath and weight only. Everything a player could count goes in a pool of extras with random gaps and no immediate repeat. Test idles at real play size, since movement that works in close-up vanishes at distance.
   [The deceptively complex art of just standing around](https://www.gamesradar.com/deceptively-complex-art-doing-nothing-standing-around), Jon Maine, Avalanche Studios, in GamesRadar, not read on the page

16. A tested model for turning to look: the head starts anywhere from 100 ms before the eyes to 100 ms after them, depending on the target and the person. Eyes reach up to about 500 degrees a second while a 24 degree look peaks at only 50 degrees a second for the head, both ease in and out, and blinks are triggered by the look itself. A separate high-speed study of deliberate blinks found closing much faster than opening, shut for 58 ms, and 299 ms from start to 97 percent open.
   For us: People: eyes jump first, head follows, chest last if the turn is large, and big looks carry a blink. Blink curve: fast shut, about 3 or 4 frames closed at 60, slower open. The blink numbers are from https://pmc.ncbi.nlm.nih.gov/articles/PMC4043155 (Kwon and others, 2013), which I also opened.
   [A Head-Eye Coordination Model for Animating Gaze Shifts of Virtual Characters](https://pages.cs.wisc.edu/~bilge/pubs/2012/ICMI12-W-Andrist.pdf), Sean Andrist, Tomislav Pejsa, Bilge Mutlu, Michael Gleicher, 2012

17. Gulls do not hop. In a study of 317 filmed steps the Silver gull always walked one foot at a time, did not bob its head like a pigeon, and never had the ankle fully straight. Most of the 25 species filmed had the leg most bent in the middle of the step, and the gull bent it more the slower it walked.
   For us: This is very likely why the bird's jump looked weird. Remove any hop from the gull. Ground movement is an alternating walk or quick run with a steady head, a visible backward-pointing ankle and webbed feet that press down and peel off.
   [The walk of the Silver gull (Larus novaehollandiae) and of other birds (abstract only)](https://api.openalex.org/works/doi:10.1111/j.1469-7998.1977.tb04168.x), Dagg, Journal of Zoology, 1977

18. A bird leaves the ground in a fixed order: stand, crouch with the body tipping, hard push from the legs, then the toes leave. The wings go up during the push and the first downstroke starts at or just after the toes leave, and birds do not make a small preparatory hop. In pigeons (abstract only) the first flaps are the biggest and fastest and each later one is weaker, while landing tips the body up by more than 50 degrees with the wings pushing air forward to brake.
   For us: Our gull in src/world/birds.ts gets full upward speed on the frame it is scared, with no crouch, push or trailing legs, and lands by snapping to its spot. Build both sequences. Landing: body up, tail fanned, feet reaching, knees give, wings fold in steps, one or two settling steps. Pigeon sources: doi 10.1242/jeb.038109 and https://sicb.org/?p=29175.
   [A dynamics and stability framework for avian jumping take-off](https://pmc.ncbi.nlm.nih.gov/articles/PMC6227979), Ben Parslew and others, University of Manchester; pigeon numbers from Berg and Biewener, 2018

19. Most birds do not blink like people. Across 524 filmed species the everyday blink is a thin third eyelid that sweeps sideways from the inner corner to the outer, fast, and mostly while the head turns. An upper lid was seen in only 7 of 40 species in the gulls' order, and the lower lid rises slowly when drowsy or preening. In peacocks a blink lasted about 0.11 s and sat inside a head turn of about 0.29 s, or 0.24 s when alarmed.
   For us: The black-box blink should go completely. Give the gull a pale film sliding across a round eye for about 0.1 s, hidden inside head turns, and a slow rising lower lid when it dozes. The eye keeps its outline in every state. Peacock study: https://pmc.ncbi.nlm.nih.gov/articles/PMC5004160.
   [The Various Ways in Which Birds Blink](https://pmc.ncbi.nlm.nih.gov/articles/PMC10705787/), Researchers from Westmead Hospital, Sydney, in the journal Animals, 2023

20. Birds look around by turning the head in quick jumps and holding it dead still in between, not by sweeping. In lovebirds the middle-sized jump was 28 degrees at roughly 1,500 degrees a second, so tens of milliseconds, because their eyes barely turn in the head.
   For us: Gull head: 1 to 3 frames of movement, then a still hold of uneven length, sometimes one eye turned towards the player. A slow sine sweep always reads as a toy. These speeds are from a small parrot in flight, so go a little slower for a gull.
   [How Lovebirds Maneuver Rapidly Using Super-Fast Head Saccades and Image Feature Stabilization](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4481315/), Stanford University and Wageningen University researchers, PLOS ONE, 2015

21. Gulls react in steps and to each other. Herring gulls were slower to leave when a person wasn't looking at them, and rural birds were more than three times as likely as town birds to fly rather than walk off. In a separate study, sleeping gulls opened their eyes to peek more often when the neighbours beside them were alert.
   For us: Give town gulls a ladder: freeze and look, walk away, then fly if you run or keep coming. A player facing them counts more than one facing away. One bird's alarm raises its neighbours a moment later, never all on the same frame. Peeking study: https://pmc.ncbi.nlm.nih.gov/articles/PMC2657747.
   [Gulls pay attention to human eyes](https://news-archive.exeter.ac.uk/2020/september/title_813965_en.html), Madeleine Goumas and others, University of Exeter; peeking study by Guy Beauchamp, 2020

22. A cat's ears answer a sound long before the rest of it: they start turning about 24 to 35 ms after the noise, while the eyes and ears need about 235 to 243 ms to start towards something seen, and the ear response did not wear off with repetition. Healthy cats asleep breathe about 21 times a minute, and faster awake. For a jump upwards, the preparation varies from jump to jump but the launch itself takes about 150 ms every time.
   For us: Cat recipe: on any noise the near ear flicks within 2 or 3 frames, then eyes and head follow a quarter of a second later, and often nothing else happens. One breath takes just under 3 s, seen in the flank and not the whole body. Jump: a crouch of free length with small aiming shifts, then about 9 frames of launch at 60. Breath: https://pmc.ncbi.nlm.nih.gov/articles/PMC11383104. Jump (abstract): doi 10.1242/jeb.91.1.73.
   [Pinna Movements of the Cat during Sound Localization](https://pmc.ncbi.nlm.nih.gov/articles/PMC6792787), Luis Populin and Tom Yin; breathing and jump numbers from the two other studies named, 1998

23. Moths don't fly at a lamp. They keep turning their back to it, so they travel at right angles to the light and get caught circling, climb until they stall, or flip over and dive when they pass above it. Near a lamp the middle bank angle for underwing moths was 48 degrees against 14 in even light, and insects' paths near a lamp were 3.2 times the straight-line distance against 1.2 under a soft glow.
   For us: One rule gives real moths almost for free: thrust along the moth's own up and forward, and steer its back towards the nearest lamp. Mix the three behaviours. When a lamp goes out they scatter straight, and when the whole street is lit from above they calm down.
   [Why flying insects gather at artificial light](https://pmc.ncbi.nlm.nih.gov/articles/PMC10827719), Samuel Fabian, Yash Sondhi and others, Nature Communications, 2024

24. Herring gulls flap about 2.5 times a second on average, between 1.8 and 3.3, and one landing was timed at 4.0 a second. I saw these numbers only in search results; the paper itself would not open. **(not opened, only seen in search results)**
   For us: The game's current rates work out to 3.3 flaps a second when scared and 1.75 in calm flight, which is close to this range. So the wing speed isn't the problem. The missing crouch, push, feet and landing are.
   [More Data on the Wing Flapping Rates of Birds (Condor 50)](https://sora.unm.edu/sites/default/files/journals/condor/v050n04/p0148-p0151.pdf), Charles H. Blake, 1948

Not sure about:

- I read the three GDC talks as auto-made transcripts and did not watch the pictures, so anything only visible on screen is missing.
- I found no measured walking speed, steps per second or leg-push time for gulls. The no-hop finding is about the Silver gull, a close relative, and I read only the abstract. Someone should time a few seconds of real herring gull film.
- The herring gull flap rate (2.5 a second) comes from search results, not from the opened paper.
- I found no source that times a gull's reaction to a loud noise. The staged reaction is my design, based on studies of people walking towards gulls.
- The bird blink survey has gull relatives in it, but I did not find a gull itself described on the page. The film-from-the-side blink for our gull is a well-supported guess.
- The blink timings for people come from deliberate blinks. Natural ones may be shorter.
- I found nothing measured about how often a sitting cat flicks its tail. One opened study of 254 cat meetings says ears carry more meaning than the tail, and in about three quarters of meetings both tails were down.
- I found no opened source on how Hi-Fi Rush handles walks and idles. Only its rule of showing an enemy's wind-up one beat before the hit turned up, in a Japanese report.
- Holding our people's poses while the world glides at 60 may look like stutter. Studios disagree (Guilty Gear holds its characters, Arcane doesn't), and the project's own notes in docs/research/characters.md already flag it. Try both side by side in the real game before choosing.
- The slide sums (117 mm and 325 mm) are my own arithmetic. My remarks about birds.ts, people.ts and figures.ts come from reading the code in ~/Developer/unlit only; I did not run the game, and the other copy being worked on may already differ.

## Places that live on their own

25. In Ghost of Tsushima one shared wind direction and speed drives leaves, smoke, sparks, trees, grass, cloth and ropes, because the art goal from the start was that everything had to move. Gusts are two scrolling layers, one large noise pattern and one smaller texture for grass detail, and grass that was pushed aside springs back with a damped wave instead of snapping back.
   For us: Build one wind: a direction, a strength, a slow gust pattern and a fine one, all from one function. Flags, ropes, hanging lanterns, smoke, fog, water ripples, cloaks, awnings, moths and the wind SOUND all read it. I read our code without running it. Today src/render/shaders.ts (lines 68 to 74) sways cloth with fixed sine waves, pushes each point in a direction taken from its own position, and I found no wind in src/world or src/render, while src/audio/air.ts has a wind of its own. So a gust you hear doesn't move the flag you see.
   [How stunning visual effects bring Ghost of Tsushima to life](https://blog.playstation.com/?p=345372), Visual effects lead at Sucker Punch, PlayStation Blog, 2021

26. That wind is no fluid simulation. The main wind is one vector with a constant direction whose strength varies from place to place with moving Perlin noise. Local disturbances are small invisible balls of wind that get added up in a plain list, which still worked with hundreds of them, and only the effects that need them read them.
   For us: This is the cheap version we can copy. One wind vector plus noise in the vertex shader, plus a short list of local pushes: a runner, a jump landing, a passing boat, a gull taking off, a door opening, the wave of light when a house comes on. Our starting number, not theirs: at most 8 pushes alive at once on a weak laptop.
   [Using vorticles to simulate wind in Ghost of Tsushima](https://www.gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-), Report on Bill Rockenbeck's GDC 2021 talk (Sucker Punch), 2021

27. Tsushima's frogs, cranes, fish and crabs are cheap particle animals that notice people through a very weak ball of wind carried by every character. When it touches them, their motion switches and they scatter. The same trick makes arrows scare them, and crabs keep a minimum distance from the player.
   For us: One 'somebody is near' signal that every small animal, moth, puddle and hanging thing can read is enough for a whole town to react to both players. Write it once and give each creature its own distance and answer.
   [How stunning visual effects bring Ghost of Tsushima to life](https://blog.playstation.com/?p=345372), Visual effects lead at Sucker Punch, PlayStation Blog, 2021

28. The same team first placed leaf effects by hand and by growth rules, which was either full of holes or too expensive. They replaced hundreds of placed effects with a single one that follows the camera and knows what kind of place it is in. Late in the project a tester saw leaves lying unburnt beside campfires, and an updraft over each fire fixed it.
   For us: Have one drifting layer (ash, moth dust, sparks, spray, mist) that follows the camera and changes with the island, not emitters on every house. And add a logic pass to every review: does anything here do something the real thing never would, like a leaf resting in a fire or a rope tied to nothing?
   [How stunning visual effects bring Ghost of Tsushima to life](https://blog.playstation.com/?p=345372), Visual effects lead at Sucker Punch, PlayStation Blog, 2021

29. Crysis moved thousands of plants in the vertex shader with two parts: a main bend along the wind, and a detail bend made of four cheap smoothed triangle waves at frequencies 1.975, 0.793, 0.375 and 0.193. Every point carries a stiffness and its own phase, the response dies down slowly after the wind source leaves, and the author warns that too much bending ruins the illusion.
   For us: Our models already store a sway amount per point. Add a phase per object, a main bend that leans downwind, a small flutter on top, and a limit. Attached ends get sway 0, so a rope or a string of lights visibly hangs from its hook while the middle moves.
   [GPU Gems 3, Chapter 16: Vegetation Procedural Animation and Shading in Crysis](https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch16.html), Tiago Sousa, Crytek, 2007

30. Firewatch filled its forest with 23 tree models placed about 4,600 times, and gave them only three kinds of motion: vertical sway, branch flap and leaf flutter. The artist's rule was to use as few tree models as she could get away with.
   For us: Small-team recipe: a few excellent modules, copied a lot, with a few layered motions. For us that means maybe ten living props (lantern on a hook, flag, laundry line, rope, chimney smoke, shutter, sign, boat, puddle, plant) done perfectly, then placed everywhere with different phase, size and age.
   [Why less is more when it comes to Firewatch's beautiful trees](https://www.pcgamer.com/why-less-is-more-when-it-comes-to-firewatchs-beautiful-trees/), PC Gamer report on Jane Ng's GDC talk (Campo Santo), 2016

31. For Ori and the Will of the Wisps the team rigged literally hundreds of objects to react to Ori's movement, and the director credits exactly that for its world feeling much more alive than the first game's. They also tried enemies that move procedurally, and dropped it as a failure.
   For us: In a side-view game the props on the player's path matter most. Every rope, plank, sign, awning, crate and hanging lamp that a player touches should dip, swing or settle, using one shared spring. Procedural walking is a risk even for a rich studio, so keep authored poses under any procedural layer.
   [Q&A: Designing the gorgeous metroidvania Ori and the Will of the Wisps](https://www.gamedeveloper.com/design/q-a-designing-the-gorgeous-metroidvania-i-ori-and-the-will-of-the-wisps-i-), Thomas Mahler, Moon Studios, 2020

32. The four people behind Untitled Goose Game built one villager first and kept adding to him: idle loops in which people use their own things, a reaction animation for every change of state, limited vision, a remembered position, and thought bubbles. Villagers also tidy most messes up again, so the world returns to normal.
   For us: Build one townsperson completely before making the second. Minimum: a job done with a real object, notice, react, remember where it was, put it back, return to the job. No state may switch without a short reaction in between, because that jump is what looks broken.
   [Behind the HONK: An Untitled Goose Game Q&A](https://www.gamedeveloper.com/design/behind-the-honk-an-i-untitled-goose-game-i-q-a), Nico Disseldorp, House House, 2019

33. Night in the Woods aimed for a town where people walk around having lives, squirrels and birds do their own thing and cars go from somewhere to somewhere. Its writers gave characters interests that have nothing to do with the player, and added small odd things you'd only notice if they went missing.
   For us: Each street gets two or three things that happen whether or not anybody watches (a ferry crossing, a cat's round, someone winding a clock) and one odd landmark detail. Townspeople need a want of their own, not only a line for the player.
   [Road to the IGF: Infinite Fall's Night in the Woods](https://www.gamedeveloper.com/business/road-to-the-igf-infinite-fall-s-i-night-in-the-woods-i-), Scott Benson and Bethany Hockenberry, Infinite Fall, 2017

34. Rain World's creatures look for food and shelter for themselves and carry on when off screen, so a reloaded room can have them in other places. It went incoherent without help, so the team added a tool that makes certain rooms attractive to certain creatures, and pure simulation sometimes produced situations a player couldn't win.
   For us: Take the feeling, not the simulation. Each animal and townsperson gets a small timetable worked out from the game clock (where they are at minute 3, what they're doing), so they're somewhere sensible when you come back. That costs almost nothing off screen and can never block the way.
   [Crafting the complex, chaotic ecosystem of Rain World](https://www.gamedeveloper.com/design/crafting-the-complex-chaotic-ecosystem-of-i-rain-world-i-), Joar Jakobsson and James Therrien, Videocult, 2017

35. Assassin's Creed Unity used three levels of crowd. Beyond 40 m, people had 11 bones, about 2,000 polygons and under 25 microseconds of processor time. From 12 to 40 m they took under 150 microseconds. Only within 12 m were they full characters at 0.5 to 5 milliseconds, capped at 40. On average the cost fell to about one hundredth of the older system.
   For us: Three levels for us too: near (full skeleton, eyes, reactions), middle (the same skeleton with a simple loop, updated less often) and far (a flat silhouette moved in the shader). Our starting number, not theirs: no more than 3 or 4 fully awake townspeople at once on the weak laptop, then measure.
   [Assassin's Creed Unity's massive crowd is built up microsecond by microsecond (Japanese)](https://game.watch.impress.co.jp/docs/news/20150307_691715.html), GAME Watch report on François Cournoyer's GDC 2015 talk (Ubisoft Montreal), 2015

36. Breath of the Wild's sound team started from a faint base noise of air that changes with indoors or outdoors, water, plants, time and rain. Wind is three sources moving around the player, bird calls are placed by rule only near proper trees (never stumps or dead ones), the open field has no looping song, and every sound has a priority, so nature steps back during a fight.
   For us: Half of 'alive while standing still' is sound. Every sound needs a source you could point at: no gull cry without a gull, no creak without a rope. Use priorities so the town steps back when code is on screen. src/audio/air.ts already does this at a building (sea and wind to 0.4, small sounds to 0.35), and I found no matching rule for the picture.
   [Translated notes on Nintendo's CEDEC 2017 talks about Breath of the Wild](https://gist.github.com/idbrii/e39fe96279aa1670319bfa521d907399), Matt Walker's translation of Nintendo's talks, collected by idbrii, 2017

37. People see a plain moving shape as alive when it changes speed and direction by itself, and more so the bigger the change. It must also turn its body with the path: a shape that changed course without turning did not look alive to most viewers. The test clips were tiny, 375 ms before the change and 375 ms after.
   For us: A checkable rule for gulls, moths, the cat and boats: the body points where it's going, and speed changes at the same moment as direction. Sliding sideways or turning at constant speed reads as a cardboard cutout, and people can see it in under a second.
   [Perceptual causality and animacy (review, describing Tremoulet and Feldman's experiment)](https://www.gwern.net/doc/philosophy/mind/2000-scholl.pdf), Brian Scholl and Patrice Tremoulet, 2000

38. Shapes that move at random but keep facing you feel like hunters. In one game-like test, people escaped a chaser 55.3% of the time when harmless shapes around them pointed at their dot, against 75.4% when the same shapes pointed sideways. Twelve people took part.
   For us: Turning to face somebody is the strongest cheap sign of a mind, and also a pull on attention. Let a townsperson or the cat look at the player for a moment and then look away. Never have a whole street stare, and nobody faces the player while code is open. For Great Moths, use it on purpose.
   [The Wolfpack Effect: Perception of Animacy Irresistibly Influences Interactive Behavior](https://taogao.comm.ucla.edu/static/pdf/The%20wolfpack%20effect_Gao%20McCarthy%20Scholl_2010.pdf), Tao Gao, Gregory McCarthy, Brian Scholl, 2010

39. Even with the body scrambled into loose dots, people can tell which way a walker goes and rate it as more alive when it's upright, and that information sits in the feet: their vertical speeding up and slowing down under gravity. The lab also showed that viewers expect bigger animals to step more slowly, following the pendulum law.
   For us: This is why pegs without feet looked wrong at once. Feet are the first thing to check on every creature: they plant, lift, fall with gravity and never slide. A small child, a big townsperson and a gull need different step rates, not one walk scaled up or down.
   [The inversion effect in biological motion: Maybe there are two of them!](https://www.biomotionlab.ca/the-inversion-effect-in-biological-motion-maybe-there-are-two-of-them/), Nikolaus Troje's BioMotionLab, summarising its own studies, 2006 to 2013

40. In a field test, herring gulls took a median of 21 seconds longer to come to food when a person looked straight at them. Only 27 of 74 gulls started to approach at all, 19 finished both tests, and the times when watched ran from 4 seconds to the 300 second limit, so individuals differ hugely.
   For us: A real behaviour our gull can own: it creeps closer when the player faces away or reads, and freezes, tilts its head or sidles off when the player turns to it. Give each gull its own courage. Today src/world/birds.ts makes every gull flee at 3.2 units with no moment of noticing first.
   [Herring gulls respond to human gaze direction](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6731478/), Madeleine Goumas and colleagues, Biology Letters, 2019

41. In tests with crowds of copied characters, copies that look the same were far easier to spot than copies that move the same. Different colours, turning them to different directions, and motion all hid copied looks. I read the abstract only.
   For us: Never show two townspeople with the same outline and colours side by side, turn them different ways, and start every loop at a different point and speed. Because later papers disagree on which kind of copy is worse, vary both looks and motion.
   [Clone Attack! Perception of Crowd Variety (abstract page)](https://research.gold.ac.uk/id/eprint/15203/), Rachel McDonnell, Micheal Larkin, Simon Dobbyn, Steven Collins, Carol O'Sullivan, 2008

42. Two experiments on small animated displays beside a main browsing task found that a slow fade was the best all-round kind of motion. It showed no weakness on any measure, while moving tickers were noticed more slowly.
   For us: While code is open, whatever must change around it should fade slowly in place (a lantern warming, fog thinning) and nothing should travel across the screen. The authors warn that their main task was light, so demanding work like writing code deserves an even quieter setting.
   [Establishing tradeoffs that leverage attention for utility: empirically evaluating information display in notification systems](https://people.cs.vt.edu/mccricks/papers/mccs03.pdf), Scott McCrickard, Richard Catrambone, C.M. Chewar, John Stasko, 2003

43. Microsoft's game accessibility guideline 117 says that movement behind still text can distract players with attention or cognitive disabilities and can cause motion sickness. It asks for a way to pause or hide moving backgrounds on text screens, or to put an opaque backing behind the text.
   For us: The code screen needs a real quiet state and the menu needs a 'less motion' switch that also reaches the 3D town. Our style sheets already honour the browser's reduced-motion setting for page animations, but I found nothing like it for the town itself.
   [Xbox Accessibility Guideline 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117), Microsoft, undated, archived copy

44. Mozilla's WebGL guide says to merge many small draws into few large ones, to do work in the vertex shader rather than per pixel because pixels run far more often, and to draw into a smaller buffer and scale it up when a machine is slow.
   For us: Ambient life is affordable if it lives in the vertex shader of meshes we already draw: sway, flutter, bobbing boats, wing flaps, blinking windows. What kills weak laptops is full-screen see-through fog and glow, so count those layers. The page gives no numbers for old Windows laptops, so ours have to be measured on one.
   [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), MDN contributors, Mozilla, 2026 (read)

Not sure about:

- I couldn't open the full talks behind three games you named: A Short Hike, Marvel's Spider-Man and Rayman Legends. I only saw their listings, so no fact here comes from those talks.
- I found nothing useful from the makers of Hollow Knight, Gris, Neva or Cuphead about ambient life, only general interviews or team facts, so I left them out rather than guess.
- Whether motion near text hurts reading is mixed. In one eye-tracking study I opened (24 people, moving banners beside text), moving banners hurt searching for a word, but in reading for meaning the still banner did worse. I found no study on writing code with a moving world behind it, so the quiet rule rests on the accessibility guideline and good sense, and should be tested with real players.
- Copied looks versus copied motion isn't settled. The 2008 abstract says copied looks are easier to spot, while a 2024 paper cites it the other way round and also cites work where only three different motions seemed as varied as all-different ones. I read those last results only second-hand.
- No source gave real costs for a five-year-old Windows laptop with built-in graphics in a browser. The caps I suggest (8 wind pushes, 3 or 4 fully awake townspeople) are my starting guesses and are marked as ours. The one fresh three.js benchmark I opened used a top graphics card.
- Lamp flicker: one paper I opened says a single candle normally has no fixed beat, so wandering noise fits better than a sine wave, but I found no study of what looks best in a game. Keep big flashes to at most three a second, as the web accessibility rules say.
- What I say about our own code comes from reading it on December 21, 2026, without running the game, and other agents are changing those files, so check again before acting.
- The gull numbers are about wild herring gulls coming to food near a person in English coastal towns, so use them as character, not as exact timings.

## How it feels in your hands

45. Celeste's released player code lets you jump for 0.1 s after leaving a ledge, holds full rise speed for up to 0.2 s while the button is down, and halves gravity near the top (under 40 px/s, only while jump is held). My own arithmetic from its constants gives roughly 0.36 s up and 0.30 s down.
   For us: I read our body code without running it. A full jump is about 0.40 s up and 0.33 s down, with 0.10 s of ledge grace and a 0.13 s early press, so the timing is already in the same range. I saw no softer gravity at the top. Try half gravity for the last moment of the rise and the first moment of the fall while jump is held, then compare clips side by side.
   [Celeste Player.cs (released source)](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs), Noel Berry and Maddy Thorson, 2018 game (code release date not checked)

46. Celeste's landing squash scales with fall speed, up to 1.6 wide by 0.4 tall at the fastest fall. Jumps stretch the body to 0.6 by 1.4. Both ease back at 1.75 scale units a second, so by my arithmetic the biggest squash is gone in about 0.34 s. Landing dust appears only from half of normal top fall speed.
   For us: A landing must answer to how hard you fell: nothing for a kerb, a small dip for a hop, a deep bend plus dust for a real drop, all recovered in about a third of a second with control never taken away. Our cloaked people are drawn in 3D with ink lines, so do most of it with knees, hips and cloak and keep the whole-body stretch much smaller than Celeste's.
   [Celeste Player.cs (released source), landing and jump sections](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs), Noel Berry and Maddy Thorson, 2018 game (code release date not checked)

47. Celeste plays a footstep on exact animation frames (frames 0 and 6 of the run and walk loops), picks the sound from the surface under the foot, and does the same for hands on a wall while climbing.
   For us: Our code does it differently. The step sound fires every 1.15 m of travel, while the drawn legs turn at their own rate, which I work out as a footfall every 1.19 m at full run and about every 0.98 m at 3 m/s. Sound and feet therefore drift apart. Fire the sound, the dust and any light on glass from the moment the drawn foot touches, for people, cat, bird and climbing hands.
   [Celeste Player.cs (released source), sprite frame events](https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs), Noel Berry and Maddy Thorson, 2018 game (code release date not checked)

48. Celeste's designer lists ten small cheats, including late jumps, early presses, sliding around a corner your head clips, and keeping a moving platform's speed for a few frames after it stops. She says all of them widen a timing or position window in the player's favour. The code sets the head-corner nudge at 4 px in a 320x180 picture.
   For us: We already have the first two and a pull-up at ledges. I did not see a head-corner nudge or stored lift speed in the flying code, so check those. The standing light has many letter corners, which makes the corner nudge matter more here than in most games. Never let someone bonk on the edge of a letter their own program made.
   [Celeste & Forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html), Maddy Thorson, not shown on the page

49. Team Cherry gave the Knight in Hollow Knight no horizontal acceleration or deceleration at all, a strong initial lift, and a fast loss of upward speed when the jump button is let go.
   For us: Response comes from the body's speed and beauty from the drawing on top. Our run reaches full speed in about 0.10 s and stops in about 0.09 s by my arithmetic, which is fine. Keep that and let the turn, lean, cloak and lantern take longer than the body does. Never delay the jump itself for a wind-up pose.
   [The Making of Hollow Knight](https://www.gameinformer.com/2018/10/16/the-making-of-hollow-knight), Game Informer, quoting Team Cherry, 2018

50. Dead Cells' animator first gets the key poses right with as few frames as possible, then adds extra frames only before or after those poses, never between them. Effects carry the sense of movement. The pipeline let them retime an animation dozens of times in minutes.
   For us: Judge every move first as three or four still poses that read as black shapes, then retime it, then polish. Build one table of timings per move that can be changed without touching the drawing code. That suits hand-inked people better than smooth, even blending.
   [Art Design Deep Dive: Using a 3D pipeline for 2D animation in Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-), Thomas Vasseur, Motion Twin, 2018 (from the listing)

51. In side-view games the camera should move up only when the player lands on something, through a window about as tall as a jump. It should look ahead and swap sides only after the player has gone a set distance the other way. Defender's look-ahead point sits about 25% of the screen width in front.
   For us: Our camera already waits for the feet before rising. Sideways it starts shifting its look-ahead as soon as the character faces the other way. Add a threshold, so small back-and-forth steps on a letter don't swing the town, and check that no frame shows the background jumping from still to full speed.
   [Scroll Back: The Theory and Practice of Cameras in Side-Scrollers](https://docs.google.com/document/d/1iNSQIyNpVGHeak6isbP6AHdHD50gs8MNXF1GCf08efg/pub), Itay Keren, Untame, 2015

52. The same talk explains that background motion picked up at the edge of sight, with no matching signal from the inner ear, can cause discomfort and nausea, and that this happens in 2D games too. It describes camera shake as the moment the player's sense of control is broken.
   For us: Shake is the rarest tool in the game. Never use it for a jump, landing, letter, menu or wrong answer. Save it for a few big story moments, keep it to a small drift that fades fast, and never let the camera sway by itself.
   [Scroll Back, sections on vision and on camera shake](https://docs.google.com/document/d/1iNSQIyNpVGHeak6isbP6AHdHD50gs8MNXF1GCf08efg/pub), Itay Keren, Untame, 2015

53. Smash Bros. freezes both characters for the same time on a hit, longer for stronger hits and capped at a maximum. The shaking starts large and shrinks, and grows when the camera is far away. The swing never fully stops but creeps, and the change to the hurt pose is blended over four frames instead of snapping.
   For us: Even a freeze is animated. Our running figure sets its leg angles outright when it leaves the ground, so the legs jump from run pose to air pose in one frame. That is a likely cause of moves that look weird. Every pose change needs at least three or four blended frames, and any pause needs something still creeping, like cloak or flame.
   [Thinking About Hitstop, Famitsu column vol. 490-1 (fan translation)](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/), Masahiro Sakurai, translated by Source Gaming, 2015

54. A preregistered experiment with 1,699 players found that extra feedback on every action lowered the sense of competence and of causing things, while feedback that depended on success raised every motive measured. The authors suspect the extra effects hid what the action had done. It also reports an earlier study of 3,018 players in which medium and high amounts beat both low and extreme.
   For us: More sparkle is not more feel. Sort effects by meaning: walking gets almost nothing, a line that runs gets a little, a right answer gets the most. No effect may ever cover what the program printed. If a wrong run and a right run look equally exciting, that is a bug.
   [How does Juicy Game Feedback Motivate? Testing Curiosity, Competence, and Effectance](https://publikationen.bibliothek.kit.edu/1000171104/152952099), Kao, Ballou, Gerling, Breitsohl, Deterding, 2024

55. In a 2D platformer test with 31 people, single stutters of 75 ms already scored just under the comfortable level, and 150 ms and more hurt timed jumps. The authors advise keeping every spike below about 50 ms.
   For us: Pressing Enter is where we do the most work at once: run Python, build new shapes, start sounds and light the street. On the slow Windows laptop no frame around Enter, a jump or a scene change may take longer than 50 ms. Build shapes ahead or in slices, and measure the worst frame, not the average.
   [Impact of Frametime Spikes on Performance and Quality of Experience in Platformer Games](https://web.cs.wpi.edu/~claypool/papers/spikes-fdg-26/paper.pdf), Tokey, Boudaoud, Spjut, Claypool, 2026

56. In a button-press test with 41 volunteers, most of the delays people accepted as unnoticeable fell between 51 and 90 ms, and the most sensitive people noticed as little as 26 to 40 ms.
   For us: Every key press needs a visible change by the next frame or two, well inside 50 ms. For Enter, the key cap, the line of code or the flame reacts at once even if the program is still starting. The show can take its time, but the answer to the finger cannot.
   [Study of perceptual thresholds for delay between a button push and a visual event (exact title not copied)](https://web-backend.simula.no/sites/default/files/publications/files/paper_5.pdf), Kjetil Raaen, Ragnhild Eg, Carsten Griwodz, not checked

57. Broadcast tests found viewers notice sound that comes about 45 ms too early or about 125 ms too late, and object at about 90 ms early or 185 ms late. Film practice is about 22 ms either way.
   For us: A sound may never come before its picture by more than two frames. The tests used television, not footsteps, so use a tighter house rule for contacts: footstep, landing, key, latch and letter sounds start 0 to 50 ms after the frame of contact. Check it on a recording by lining up the waveform with the frame.
   [Recommendation ITU-R BT.1359-1, Relative timing of sound and vision for broadcasting](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf), International Telecommunication Union, 1998

58. For on-screen buttons, a doctoral thesis found feedback feels simultaneous and good when the picture answers within 30 to 85 ms and the sound within 20 to 70 ms.
   For us: Hover, press and release on every button, tab, map pin and code key need a look and a sound inside about 70 ms. This was measured on touchscreens, so treat it as a target for keyboard and mouse, not a proven limit. I read the abstract page, not the whole thesis.
   [Latency guidelines for touchscreen virtual button feedback (PhD thesis, abstract)](https://theses.gla.ac.uk/7075), Topi Kaaresoja, University of Glasgow, 2016

59. The browser sound system has a latency setting. 'Interactive' is the default and is meant for sounds that must match a player's action. 'Balanced' trades between delay and power use.
   For us: Our sound code uses 'balanced' on purpose, with a comment saying smaller chunks stuttered when the picture was busy. That may be right, but the real delay on a Windows laptop has to be measured with the browser's own latency readings plus a recording. If press to sound goes over about 70 ms, try 'interactive' again.
   [AudioContext() constructor](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/AudioContext), MDN Web Docs, not checked

60. Interface motion should mostly last 100 to 400 ms: about 100 ms for a switch or tick, 200 to 300 ms for a window. At 500 ms it starts to feel like a drag. Things leaving should be a little quicker than things arriving, and too long is a far more common mistake than too short.
   For us: Set one shared timing list for the whole game. Our screens already use 120 to 320 ms, but the dark veil fades over 500 ms and the camera's default move takes 950 ms. A slow camera move is fine once, but it must be skippable and never make a key press wait.
   [Executing UX Animations: Duration and Motion Characteristics](https://www.nngroup.com/articles/animation-duration/), Nielsen Norman Group, not checked

61. Google's Material motion set, as shipped in Flutter, has fixed steps: 50, 100, 150 and 200 ms (short), 250 to 400 (medium), 450 to 600 (long) and 700 to 1000 (extra long). Its arriving curve is (0.05, 0.7, 0.1, 1.0) and its leaving curve is (0.3, 0.0, 0.8, 0.15).
   For us: Borrow the idea, not the look: about six named times and three named curves in one file, used by every button, window, map, slip of paper and scene change. Nobody writes a loose number. That sameness is a large part of what reads as one studio.
   [Material motion Durations and Easing (Flutter source)](https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter/lib/src/material/motion.dart), Google, current source, opened December 2026

62. Apple's motion guide says to keep feedback short and exact, let people cancel motion, and avoid making them wait for an animation, above all one they see more than once. For headsets it warns against sustained swaying near 0.2 cycles a second, which people are very sensitive to.
   For us: Any repeated show, like a run of the code, a door or a moth meeting, needs a faster second time and a skip. The sway warning was written for headsets, but boats, water and lanterns are exactly that slow. Our code-screen lantern sways every 5.4 s, about 0.19 a second. That is fine for a small lamp and wrong for the camera, the horizon or a whole harbour moving together.
   [Human Interface Guidelines: Motion](https://developer.apple.com/design/human-interface-guidelines/motion), Apple, current page, opened December 2026

63. The web safety rule allows no more than three flashes in any one second unless they are small or faint. A flash is a pair of opposite brightness changes of 10% or more of maximum where the darker side is below 0.8. Small means under a quarter of any 10 degree view, estimated as a 341 by 256 pixel box on a 1024 by 768 screen. Saturated red has its own limit.
   For us: A dark town where big letters light up is the risky case. Letters may appear quickly one after another, but the area as a whole must only get brighter, never on-off-on. Flicker on lamps and signs stays small and faint. Test the recorded Enter moment, storms, moth fights and broken signs by measuring brightness frame by frame.
   [Understanding SC 2.3.1: Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html), W3C, current page, opened December 2026

64. Xbox guidelines say to avoid camera shake, bobbing and blur or let players turn them off, and to let players stop moving backgrounds behind text on interface screens. The photosensitivity guideline says about 1 in 4,000 people can have a seizure from flashing images, and flags flashes covering about 20% of the screen or more.
   For us: Reading code is the core of this game, so the town behind the code screen must go nearly still and quiet, with a solid backing under the letters. The menu needs its own calm switch as well as the system setting. I found reduced-motion rules in our screen styles, but nothing for the 3D world, camera or water.
   [Xbox Accessibility Guidelines 117 (motion) and 118 (photosensitivity)](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117), Microsoft, archived copy; page 118 last updated 2026

65. The makers of Cocoon let their background music take long breaks on purpose instead of playing all the time, which they say made the soundtrack feel alive. Short, grand pieces play only at big moments such as a gate opening. They also describe how hard it is to keep a sound exciting when players trigger it often and fast.
   For us: Silence is a tool. While someone thinks and types, leave wind, water and one distant thing, then let the music answer the program. Common sounds like steps, keys and letters need several versions, never the same one twice in a row, and must sit well below the one big sound.
   [Cocoon game audio interview](https://www.asoundeffect.com/cocoon-game-audio/), Jakob Schmid and Julian Lentz, Geometric Interactive, 2023 game (page date not checked)

66. The director of Persona 5 and Metaphor says every menu gets its own design and its own separate program, that this takes a lot of time, and that Persona 5's menus could not be read at first and needed many rounds of adjusting.
   For us: Great menus are made one by one, as objects from the world, on shared timing. Test reading first: every screen must be readable in a still taken 200 ms after it opens. Then make it move.
   [Persona director says the menus in Metaphor: ReFantazio were really annoying to make](https://www.gamesradar.com/games/jrpg/persona-director-and-jrpg-veteran-says-the-amazing-menus-in-metaphor-refantazio-were-really-annoying-to-make-just-as-persona-5s-were-impossible-to-read-at-first), GamesRadar+, quoting Katsura Hashino, Atlus, 2024 (year not checked on the page)

67. Small teams showing games in Latin America said stiff text makes an otherwise polished game feel cheap. One animates each letter as its own object with slightly offset timing, and found the hard part was showing clearly when the text had ended. Another found that teaching text in the middle of the screen feels like it blocks play, while text at the bottom does not.
   For us: Letters that light up should each have their own small offset instead of moving as one block, and there must be a clear sign that the answer is finished and safe to climb. Hints stay off the middle of the picture, and any typed-out text must finish instantly on a key press.
   [LATAM indie devs lay out how to improve your text animation](https://www.gamedeveloper.com/art/latam-indie-devs-lay-out-how-to-improve-your-text-animation), Bryant Francis, Game Developer, 2026

Not sure about:

- I did not run the game. Everything about our code comes from reading it on December 21, 2026, and the players were being rebuilt at that time, so the leg-pose and footstep findings may only apply to the old figure.
- I found no controlled study on how much screen shake is too much in a 2D game. The shake advice rests on Keren's talk and the Xbox guideline, not on a measured limit in pixels or degrees.
- I found no study that measured footstep sound against a side-view picture. The 0 to 50 ms rule is my own tighter target, set inside the television and button numbers.
- The three-to-four-frame blend rule is my extension of one example from Smash Bros., not a known law. Some snaps are chosen on purpose, and those should be written down as choices.
- The staging for the Enter moment (quiet, letter by letter, one finish signal) is my proposal built from several findings. No single source tested it.
- The 2020 study of 3,018 players was read only through the 2024 paper that describes it, not in the original.
- Not opened, known only from listings: Squirrel Eiserloh's talk on camera math, Jan Willem Nijman's The Art of Screenshake, the audio talk on Inside, and the Destiny interface talk. Super Meat Boy and Mario gave no jump numbers I could open, so I left them out.
- Celeste's timings suit a tiny pixel hero in a very hard game. Our bigger, softer people may need a slower and heavier feel, so the numbers are starting points for side-by-side clips, not targets to copy.
- Whether the browser's 'balanced' sound setting is too slow on the five-year-old Windows laptop is unknown until somebody measures it there.

## How studios keep mistakes out

68. People notice feet sliding on the ground at less than 21 mm in most conditions. Cleaned-up motion was always preferred to sliding motion, however big the correction, and simply lengthening the leg was preferred to a complex inverse-kinematics fix with smoothing. I read the abstract record only, not the full paper.
   For us: 21 mm is about 1.2% of a 1.75 m person (my sum), so roughly 1 pixel on a figure 100 pixels tall. Lock each planted foot in world space and measure its drift per contact in code. Pass at 1% of body height or less. If a leg can't reach, stretch the leg a little and don't let the foot slide.
   [Perceptual evaluation of footskate cleanup (abstract record)](https://api.openalex.org/works/doi:10.1145/2019406.2019444), Martin Pražák, Ludovic Hoyet, Carol O'Sullivan, 2011

69. In filmed human jumps (about 1.5 m/s sideways, 2 m/s upward), the estimated acceptable error over any 0.1 s in the air was -0.13 to +0.10 m/s sideways and -0.32 to +0.22 m/s vertically. Acceptable gravity was 9.0 to 12.7 m/s². Speeding up is seen more than slowing down, sideways errors more than vertical ones, and floaty gravity more than heavy gravity.
   For us: A weird jump is often a curve problem that can be plotted. Log every jumper's position per frame (people, gull, cat, moths where they leap). Allow no sideways speed jumps in the air unless the player steers, one gravity on the way up and one on the way down, and choose slightly heavy over floaty. The numbers are for realistic humans, so use them as a start for stylised figures.
   [Evaluating Data Driven Character Animation, chapter 4 (Perceptual Metrics)](https://www.csd.cmu.edu/sites/default/files/phd-thesis/CMU-CS-06-161.pdf), Paul S. A. Reitsma, Carnegie Mellon University, 2006

70. A change in limb length was detected at 2.7% when people watched for it. The authors say it should never exceed 20% even when nobody is watching. Growing limbs were caught much sooner than shrinking ones (6.9% against 19.7%), and slow changes are harder to see.
   For us: Small leg stretch is a safe tool for keeping feet planted. Budget 3% on anything the player looks at, never over 20%, and stretch gradually. A leg, neck or arm that pops in length in one frame fails.
   [Obscuring Length Changes During Animated Motion](https://www.cs.ubc.ca/labs/imager/tr/2004/harrison-ea-2004-obscuring/S2004-JH-RR-MvdP.pdf), Jason Harrison, Ronald Rensink, Michiel van de Panne, 2004

71. When one character pushes another, reactions mistimed by more than 150 ms were accepted less than half the time, and early was as bad as late. Reacting too strongly was accepted more than reacting too weakly. I read the abstract record only.
   For us: For every cause and effect (lever and machine, landing and dust, rope tug and bell, letter lighting up and its glow), aim for the same frame and treat 150 ms as already broken. If unsure how big a reaction should be, make it bigger.
   [Push it real: perceiving causality in virtual interactions (abstract record)](https://api.openalex.org/works/doi:10.1145/2185520.2185586), Ludovic Hoyet, Rachel McDonnell, Carol O'Sullivan, 2012

72. In television tests, viewers noticed sound about 45 ms before the picture or 125 ms after it. The limits of acceptability were about 90 ms early and 185 ms late.
   For us: Sound must never lead the picture. Every footstep, landing, letter light-up, switch and menu click should start between 0 and about 50 ms after its visible frame, measured on the slow laptop too. The 50 ms target is mine and the limits are theirs.
   [Recommendation ITU-R BT.1359-1: Relative timing of sound and vision for broadcasting](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf), International Telecommunication Union, 1998

73. Tests with an animated arguing couple found that faults in the face stand out strongly, even when there are very big faults in the body animation at the same time. I read the abstract.
   For us: This is why the gull's eye was caught. Eyes, blinks, beaks and mouths get checked first and closest, at every blink stage (open, half, closed) and every head angle. A character with a broken face doesn't go in, however good the body is.
   [The saliency of anomalies in animated human characters](https://api.crossref.org/works/10.1145%2F1823738.1823740), Jessica Hodgins, Sophie Jörg, Carol O'Sullivan, Sang Il Park, Moshe Mahler, 2010

74. Eye tracking of 19 people judging walks and jogs showed they looked mostly at the torso, then the head, and least at arms and legs. Yet the same people said hands, elbows and feet drove their judgment.
   For us: People feel bad feet and hands without looking straight at them, so not staring at something is no excuse. Hips, chest and shoulders must carry the weight first, because that's where eyes rest. Then check hands and feet separately.
   [Eye-tracktive: Measuring attention to body parts when judging human motions](https://diglib7.eg.org/bitstream/handle/10.2312/egsh.20151009.037-040/037-040.pdf?sequence=1), Cathy Ennis, Ludovic Hoyet, Carol O'Sullivan, 2015

75. In crowds, copies that look alike are noticed much more easily than copies that move alike. Different colours, random facing directions and motion help hide copied models. I read the paper's archive abstract, not the full text.
   For us: Give each townsperson a different outline and colours first, then offset their timing. Two people, flags or lanterns in one view must never start the same loop on the same frame.
   [Clone attack! Perception of crowd variety](https://history.siggraph.org/?p=112831), Rachel McDonnell, Michéal Larkin, Simon Dobbyn, Steven Collins, Carol O'Sullivan, 2008

76. The best AI model tested reached 82.8% on glitches in game pictures and 78.1% in game video. One model noticed the glitch in 72 of 100 videos but named the right frame in only 19. Models often miss odd body shapes, slightly overlapping parts and the number of visible eyes. If only 5% of frames were faulty, about four in five alarms would be false.
   For us: The team is made of AI agents, so an agent saying a clip looks fine isn't proof. Turn as much as possible into measured checks, give agents close-up crops of one part and one question at a time, use several fresh reviewers, and count their yes as a first filter only.
   [VideoGameQA-Bench: Evaluating Vision-Language Models for Video Game Quality Assurance](https://arxiv.org/html/2505.15952v2), VideoGameQA-Bench authors (arXiv 2505.15952), 2025

77. Sony researchers tested six AI vision models on parts poking through each other in single game frames. The best reached 71.6% accuracy on random frames and 60.7% on hard ones, often tight angles or partly hidden characters. They advise using the models as a first filter, backed by a human or a second check.
   For us: Parts going through each other should be found by code that tests depth or distance between parts during each move, not by asking an agent to look. Agents then judge only the frames the code flags, plus a random sample.
   [Evaluating VLMs for Autonomous Agent-Driven Geometry Clipping Detection in Video Game QA](https://www.alphaxiv.org/abs/2607.25921.md), Carlos Celemin, Benedict Wilkins, Adrián Barahona-Ríos, Saman Zadtootaghaj, Nabajeet Barman (Sony Interactive Entertainment), 2026

78. In a test browser canvas game with 24 planted visual bugs, comparing each object with its own approved picture found all 24 (100% accuracy). Comparing whole screenshots reached only 44.6%.
   For us: Keep an approved picture set for every single object (gull, cat, lamp, each letter, each button) and compare object by object after every change. A whole-screen screenshot test isn't enough. Their game was 2D, so for our 3D objects use fixed camera angles and fixed clock times.
   [Automatically Detecting Visual Bugs in HTML5 <canvas> Games](https://arxiv.org/abs/2208.02335v1), ASE 2022 paper authors (arXiv 2208.02335), 2022

79. Valve's Half-Life 2 loop was to build about 15 rough minutes, watch outsiders play with no hints while the makers sit there, pick next week's work from what went wrong, and repeat in 1 to 2 week steps. They felt done when a playtest was no longer painful to watch. At Alpha, a group with one member from each design team plus art, sound and animation judged the whole game, and they advise a last pass over all of it.
   For us: Have fresh players or fresh agents play the real build with no notes, and let what they stumble on set the next work list. Near the end, one small group from every craft plays start to finish and writes one list of highs and lows. Add nothing big after that.
   [Valve's Design Process for Creating Half-Life 2 (GDC slides)](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_HL2DesignProcess.pdf), David Speyrer and Brian Jacobson, Valve, 2006

80. Naughty Dog ran 15 formal playtests in the last ten months of Uncharted 2, against 7 over the first game's three years. Players sat apart, got no help, and were logged and filmed so the team could trace trouble spots.
   For us: Testing gets denser toward the end, not thinner. Record video and position together so that any odd moment can be traced to an exact place and frame.
   [In-Depth: How Planning Derailed, Playtesting Redeemed Uncharted 2](https://gamedeveloper.com/game-platforms/in-depth-how-planning-derailed-playtesting-redeemed-i-uncharted-2-i-), Richard Lemarchand, Naughty Dog, 2010

81. The Breath of the Wild team played the whole game for about a week every three to six months. They left signs inside the game world on things that were good or needed work, and teammates voted on them, so the director could see what needed attention first. This is a second-hand article.
   For us: Do full-game stops at each milestone. Everyone plays from start to end, notes are pinned to a place and a time in the game, several reviewers vote, and the top of the list is fixed before anything new is built.
   [Screen Rant article on how Breath of the Wild was developed](https://screenrant.com/legend-zelda-breath-wild-botw-development-nintendo-good/), Screen Rant, reporting on Hidemaro Fujibayashi's team, date not checked

82. A Pixar animator describes daily review meetings and a five-day shot: 2 days planning and rough poses, 1 day smoothing, 1.5 days polish. He saves a clip of the approved rough version so the shot doesn't drift from it, and looks again with fresh eyes the next morning.
   For us: About a third of the time on any move is polish. Show the rough poses first and get a yes, keep that clip, and compare the finished move with it. The last look comes from a fresh reviewer, not from the agent who made it.
   [Pixar Animation Workflow (notes from Royce Wesley)](https://animationapprentice.blogspot.com/2018/07/pixar-animation-workflow.html?m=0), Animation Apprentice, with Pixar animator Royce Wesley, 2018

83. Typed 1940 Disney review notes for Fantasia list very small faults per scene: jerks in a piece of seaweed, a join in a fish's swim loop, speckles on a tail, the placing of bubbles. A stenographer wrote them down, and every participant got a copy.
   For us: Background plants, loop joins and particles got the same written notes as the main character. Every review here produces a list with object, clip, frame and fault, and each line is closed with a new clip.
   [John Canemaker Unlocks The Secrets of Fantasia's Sweatbox Notes](https://cartoonbrew.com/?p=109312), John Canemaker, Cartoon Brew, notes from 1940, article year not checked

84. Game animators discussing Mass Effect: Andromeda said a move isn't finished when exported, because blending, foot placement and look-at systems change it in the game. On a project that size, animators never see most small scenes. They suggested flickering eyes may come from two look-at targets competing.
   For us: Judge moves only in the running game with every system on. Count the small scenes nobody has watched and watch them. Exactly one system may own a character's eyes, head, feet or hands at any moment.
   [Animators' Roundtable: The Mass Effect: Andromeda Pile On](https://gamedeveloper.com/design/animators-roundtable-the-i-mass-effect-andromeda-i-pile-on), AnimState panel, on Game Developer, 2017

85. Epic's Rod Fergusson put polish at the last 10 to 20 percent of effort, and an Obsidian developer said the final 10 percent of a system can take as long as the first 90. The developers agreed it needs its own time in the schedule, not leftover buffer, and Fergusson wanted a set quality bar.
   For us: Reserve at least 20 percent of each island's work for polish before starting the next one, and write down the bar that ends it. Otherwise polish gets eaten by new features.
   [The Art of Game Polish: Developers Speak](https://gamedeveloper.com/design/the-art-of-game-polish-developers-speak), J. Matthew Zoss, with BioWare, Epic, Obsidian and Robomodo, 2009

86. Valve checked the nine Team Fortress 2 classes as plain shapes with no shading inside, and each had to be recognisable that way. The paper also writes the look down as a few exact rules, such as shadows going cool and not black, and leaving out fine detail where possible.
   For us: Render every character and every key pose as a black shape at real game size. A fresh reviewer must name who it is and what they're doing. Keep the look bible to a short list of rules that can be tested, not mood words.
   [Illustrative Rendering in Team Fortress 2](https://cdn.fastly.steamstatic.com/apps/valve/2007/NPAR07_IllustrativeRenderingInTeamFortress2.pdf), Jason Mitchell, Moby Francke, Dhabih Eng, Valve, 2007

87. A game animation programmer advises scripts that check every animation against rules and flag or fix the bad ones, re-run whenever new moves arrive. He also warns that a clip ending before its blend ends reads as zero speed and causes a visible hitch, and that spreading extra motion evenly makes standing characters slide.
   For us: Write one checker that runs every move in the game: foot drift, speed jumps at blends, loop joins, length pops and bad numbers. New moves can't be added without passing it.
   [Common mistakes in game animation](https://www.gamedeveloper.com/programming/common-mistakes-in-game-animation), JC Delannoy, 2016

88. One animation testing guide plans about a day per 20 to 30 animations. It ranks default stuck poses as always blocking release, and bad foot sliding, lasting overlaps and visible pops as usually blocking. It asks for 90 and 180 degree turn tests, and separate checks of take-off, top and landing. It comes from a company that sells motion capture.
   For us: Use the ranking but make it stricter: for this owner, sliding, overlap and pops always block. Test the changes between moves (start, stop, turn, land, interrupt), not only each loop alone.
   [Game Animation QA: How to Test and Polish Your Animations Before Ship](https://mocaponline.com/blogs/mocap-news/game-animation-qa-testing-guide), MoCap Online Team, 2026

89. Flickering between two close surfaces comes from limited depth precision, and a near plane too close to the eye makes far precision worse. In NVIDIA's test (near 0.1, far 10,000, floating-point depth), the standard setup failed to separate 45 to 77 percent of depths, while reversed depth failed on none. With 24-bit whole-number depth, reversing did not help much.
   For us: Push the near plane out as far as the camera allows, pull the far one in, and never lay paint, stitches or signs exactly on another surface without an offset. Check outlines and decals from the farthest camera, on the Windows laptop as well.
   [Visualizing Depth Precision](https://developer.nvidia.com/blog/visualizing-depth-precision/), NVIDIA developer blog, year not checked

Not sure about:

- I read the foot-sliding paper and the pushing paper only as abstracts. The full texts were refused or not free, so I don't know which conditions the 21 mm figure excludes.
- The perception numbers come from realistic people in lab tests. Nobody I found tested small, cloaked, inked figures, birds or cats, so the 1% of body height and roughly 1 pixel targets are my conversion, not a published limit.
- The 50 ms sound target, the three-reviewer minimum and the rule that a fifth of the work is polish on every island are my recommendations, built on the sources, not quotes from them.
- I found no studio source that uses the term 'motion bible' or publishes one. The advice to write one is my conclusion from Valve's written look rules. Playdead is a counter-example: its director says design decisions are deliberately not written down and that they playtest daily (read on Famitsu, https://www.famitsu.com/news/201901/07170193.html).
- I couldn't open the Naughty Dog GDC coverage, the Guilty Gear Xrd handout, Catmull's full Harvard Business Review article or Jonathan Cooper's book, so nothing here rests on them. I also found no primary source on turnarounds or on asset and move lists that count every moving thing. Those are my recommendations.
- For the web pages I read an extracted summary, not every word. The PDFs from Valve, CMU, UBC, Eurographics and ITU I searched and read in part as text, not cover to cover.
- The Nintendo detail is second-hand from Screen Rant. Another article says at least 10 full-team playthroughs in four years, but I saw that only in search results.
- The benchmarks tested earlier AI models and mostly balanced sets of clips. Newer models may do better, but I found no proof that they can be trusted alone.
- I didn't check whether the game's renderer can use reversed depth in WebGL on the old Windows laptop. That needs a test on the machine itself.
- I looked at a few of the project's notes, read only, but didn't run the game or view any clips, so I can't say which of these faults exist in it today.

## What AI eyes miss, and how to catch it

90. Claude cuts a picture into 28 x 28 pixel patches. The newer models (4.7 and later) take at most 2,576 px on the long edge and 4,784 patches, older ones 1,568 px and 1,568 patches, and anything bigger is silently shrunk. My own arithmetic: a sheet of 5 x 4 tiles of 375 px (assuming 16:9) is about 1875 x 844 and fits the newer limit, but each tile is only about 100 patches, a bird one eighth of the frame wide is 47 px or under 2 patches, and its eye is about 3 px.
   For us: The loss happens when we make the tiles, before the model sees anything: a 1920 px frame made 375 px wide has lost 26 of every 27 pixels. Crop to the subject first, keep sheets under 2,576 px, and give each subject at least 400 px.
   [Vision](https://platform.claude.com/docs/en/build-with-claude/vision), Anthropic, 2026 (live page)

91. Anthropic lists its own limits: mistakes are likelier on low-quality pictures and very small ones under 200 px, counting many small objects is only approximate, heavy or repeated JPEG compression can hurt, and only the first frame of an animation is used. It advises labelling several pictures (Image 1, Image 2) and asking about differences.
   For us: An agent handed a GIF has seen one frame, so movement must arrive as separate stills. Our film tool saves JPEG and then video, two lossy passes, so stills for judging should be lossless PNG taken straight from the game.
   [Vision: image quality guidance and limitations](https://platform.claude.com/docs/en/build-with-claude/vision), Anthropic, 2026 (live page)

92. Anthropic says small things lose precision when a picture is shrunk, and tells you to crop the region of interest and send the crop. A setting (oversized_image: error) makes the API refuse a too-large picture instead of shrinking it quietly.
   For us: Cropping is the maker's own advice. The script that makes our judging pictures should print the pixel size of the subject and stop when it is too small.
   [Coordinates and bounding boxes](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates), Anthropic, 2026 (live page)

93. On 2,753 cases where zooming in rescued a wrong answer, most did not lack pixels: enlarging the very same pixels fixed 47 to 73% of them even at 17x shrinking, against 1 to 3% for enlarging a random spot. For objects the gain grew up to 6 to 12x enlargement per side, for text it stopped at 4x. New pixels were needed for 23 to 50% of the rescues at 17x.
   For us: Enlarge the eye, the feet and every joint 6 to 12 times on a picture of their own, and render them fresh from the game rather than from the film, because up to half of the misses need real new pixels.
   [What Does a Zoom Actually Add? Decomposing Fine-Grained Perception Failures in Vision-Language Models](https://arxiv.org/abs/2611.26904), Zhixuan Ge and 3 others, 2026

94. My own small blind test, answers written before opening the truth. On 20 clean drawn birds 47 px wide, asked only 'round eye or two boxes, feet or no feet', I got 20 of 20 on both. With a cluttered background, JPEG and birds of 16 to 47 px I got 10 of 20 eyes (a coin flip) and 15 of 20 feet. The same pixels, cropped and enlarged, gave 19 of 20 and 17 of 20.
   For us: Tile size alone does not explain the miss. A pointed question plus a crop brings most of it back, even without new pixels. It is one reader and 20 tiles. I had also seen the row totals before round two, and one row gave itself away: without it, eyes went from 10 of 15 to 14 of 15.
   [Own blind test, scripts and pictures in the test folder](file:///private/tmp/claude-501/s/516681833179/scratchpad/alive/agents-eyes/notes.md), agents-eyes track, 2026

95. The largest game quality test for these models has 4,786 questions. The best got 82.8% on single glitch pictures and 78.1% on glitch videos, but only 53.0% on checking a scene against a written description, 45.2% on spotting unacceptable changes between two versions, and 36% on finding the moment of a glitch within 5 seconds. It names odd body poses, slight overlaps and shaking or bouncing motion as standing weak spots, and invented overlaps as the most common false alarm.
   For us: The gull is exactly the kind of fault these models miss. Overlap, contact and movement need a script's number, and a picture verdict alone must never pass them.
   [VideoGameQA-Bench: Evaluating Vision-Language Models for Video Game Quality Assurance](https://arxiv.org/html/2505.15952v2), Taesiri, Ghildyal and others, 2025

96. In the same test, one model called nearly every picture broken (100% of glitches caught, under 2% of clean pictures passed), while two others called nearly everything clean (14% or fewer of the glitches caught).
   For us: A judge that says 'looks good' tells us nothing until we know its habit. Mix planted breaks and clean pictures into each judging round, and throw out the verdict of a judge that misses a planted break or flags the clean ones.
   [VideoGameQA-Bench, section 5.2](https://arxiv.org/html/2505.15952v2), Taesiri, Ghildyal and others, 2025

97. On 593 real game glitches the best model scored 57.2% when asked what is unusual, 29.5% when asked what is wrong, and named the glitch in 64.9% of cases when asked to describe the picture in detail. Animation and pose was the hardest category.
   For us: The question changes the result as much as the picture does. First ask for a full description, part by part (how many eyes, what shape, what does each foot stand on), and only then ask what is wrong.
   [GlitchBench: Can large multimodal models detect video game glitches?](https://arxiv.org/html/2312.05291v2), Taesiri and others, 2023, CVPR 2024

98. On fine movement in short videos GPT-4o reached 38.5% where people reached 67.9% (TemporalBench). A second test, MotionBench, found most leading models under 60%, and nearly all of them close to random at counting repetitions.
   For us: Never ask an agent 'does the jump look good'. Have a script turn the movement into plots and numbers. Counting steps, blinks, flashes or loops is always the script's job.
   [TemporalBench (second source, also opened: MotionBench, arxiv.org/html/2501.02955v1)](https://arxiv.org/html/2410.10818v2), TemporalBench and MotionBench teams, 2024 and 2025

99. The study that made the frame grid popular found a trade-off: more frames in one picture means less detail in each. In its tests, on models of that time, a grid of 6 frames worked best.
   For us: Use 6 large tiles per sheet and make more sheets. Twenty tiles are fine as a table of contents but never as proof.
   [An Image Grid Can Be Worth a Video](https://arxiv.org/html/2403.18406v1), Kim and others, 2024

100. Asking a model which of two pictures or clips is better matched people far more often than asking for a score: the same model went from 58.3% to 83.7% on picture edits and from 57.0% to 61.5% on video. On a public ranking, pairs correlated 0.86 with people and single scores 0.36.
   For us: Judge before against after, or ours against a real reference, in both orders, and drop marks out of 100. The gain on video is small, so pairs do not replace the measurements.
   [GenArena: How Can We Achieve Human-Aligned Evaluation for Visual Generation Tasks?](https://arxiv.org/html/2602.06013v1), GenArena authors, 2026

101. A panel of three smaller models from different makers agreed with people better than one large judge, at under a seventh of the cost. This was measured on text answers, not pictures.
   For us: Several judges help because they differ. Copies of one model share the same blind spots, so give each a different job (feet, faces, fastenings, ink, movement plots) and different crops. That last step is my inference, not a result of the study.
   [Replacing Judges with Juries](https://arxiv.org/html/2404.18796v2), Verga and others, Cohere, 2024

102. People notice foot sliding below 21 mm in most conditions, and always preferred the repaired animation, however large the repair was. I read the abstract only, through its library record.
   For us: 21 mm is about 1.2% of a grown person's height. Measure the total slide of each planted foot per step, for people, gull, cat and every machine with legs, and keep it at or under 1% of body height.
   [Perceptual evaluation of footskate cleanup (abstract)](https://api.openalex.org/works/doi:10.2312/SCA/SCA11/287-294), Prazak, Hoyet, O'Sullivan, 2011

103. The usual research measure counts a frame as sliding when a foot lower than 5 cm moves more than 2.5 cm. NVIDIA's version uses toe height under 5 cm and speed over 0.2 m/s. In a third paper real recorded motion slides 0.206 mm per frame between frames where the foot is within 5 mm of the ground.
   For us: The formula is ready to copy, but the 2.5 cm limit is far too loose for us because people already see less than that. In our game we also know exactly when a foot is planted, so we do not need to guess it from height.
   [Kimodo metrics (also opened: GMD, arxiv.org/html/2305.12577v3, and SimDiff, arxiv.org/html/2509.20927v1)](https://research.nvidia.com/labs/sil/projects/kimodo/docs/benchmark/metrics.html), NVIDIA, and the GMD and SimDiff authors, 2023 to 2025, NVIDIA page undated

104. For jumps by a human figure, errors stayed hard to notice when sideways speed changed by no more than -0.13 to +0.10 m/s within 0.1 s, vertical speed by -0.32 to +0.22 m/s, and effective gravity lay between 9.0 and 12.7 m/s2. Too little gravity was easier to notice than too much, and sideways errors easier than vertical ones.
   For us: Every hop of a person, gull, cat or crate can be tested: constant pull in the air, steady sideways speed, no floating. For the players, whose jump may bend physics on purpose, use the same range around the game's own gravity number, about -8% to +30%.
   [Evaluating Data Driven Character Animation, chapter 4, table 4.3](https://www.csd.cmu.edu/sites/default/files/phd-thesis/CMU-CS-06-161.pdf), Paul Reitsma, Carnegie Mellon, 2006

105. Two published numbers catch pops: Peak Jerk (the highest jerk of any joint during a change of movement) and Area Under the Jerk (how far jerk strays from normal, added up over the change). The authors show that the usual quality score misses such snaps. Their pictures mark in black every moment more than two standard deviations from the median.
   For us: Log speed, acceleration and jerk for every part, the camera and every machine, flag moments beyond two standard deviations, then look at exactly those frames. A flag means look, not fail, since a hard landing should spike.
   [Seamless Human Motion Composition with Blended Positional Encodings (FlowMDM)](https://arxiv.org/html/2402.15509v1), Barquero and others, 2024

106. Errors on a skeleton should be measured at points on the skin and in world space, because a small error in the hip grows on the way to the fingertip. A point 2 to 10 cm from the bone suits most character bones. Unreal's compression settings use 3 cm and an allowed error of 0.01 cm for film quality.
   For us: Put the measuring points where the eye looks: toe tip, beak tip, fingertips, eyelid edge, lamp hook. A joint can sit still while the toe sweeps away.
   [Animation Compression: Measuring Accuracy (also opened: Unreal's Animation Compression Library page)](https://nfrechette.github.io/2016/11/01/anim_compression_accuracy/), Nicholas Frechette, Epic Games, 2016

107. Motion research treats contact as a number: how deep a part sinks into the ground, how high a planted foot floats, and how many triangle pairs of the body pass through each other in each frame. The common allowance for sinking or floating is 5 mm.
   For us: Extend it beyond feet. Every lamp, rope, sign, flag, hand and boat names what holds it, and a script checks the gap and the overlap in every frame. That is the check that would have caught the string of lights holding on to nothing.
   [T2MBench, physical quality measures (5 mm also in SimDiff)](https://arxiv.org/html/2602.13751), T2MBench authors, 2026

108. The studio behind Guilty Gear widens its ink line with camera distance and also corrects for lens angle: a 10 mm line made for a long shot is far too thick close up, and a 2 mm close-up line vanishes far away. Hair and small detailed parts get thinner lines through a value stored at each point.
   For us: This is the gull's eye: three little pieces, each with a full-size line. Measure line width against part width on screen at the nearest and farthest camera, and thin or remove the line on small parts. The deck gives no published ratio, so ours is our own.
   [Guilty Gear Toon Line Control Techniques](https://www.docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng), Arc System Works, ASW Academy, year not checked

109. Frostbite's rendering team fails a picture test on one bad pixel, takes the worst pixel rather than the average, runs in a fully repeatable mode with events instead of waiting times, and keeps separate reference pictures for each kind of graphics hardware (32,849 in all).
   For us: Our film tool already steps the clock by hand, so we can do this too. Freeze clock and camera, and 60 pictures must be identical. Report the worst spot and never the average, because a broken eye disappears in an average. Keep separate references for the weak Windows laptop.
   [Testing Rendering Code at Frostbite](https://enginearchitecture.org/downloads/Testing_Rendering_Code_at_Frostbite-REAC.pdf), Jon Valdes, Frostbite (EA), 2024

110. In a browser canvas game with 24 planted visual bugs, comparing each object with its own reference picture reached 100% accuracy, while comparing whole screenshots reached 44.6%.
   For us: Test every object alone on a plain background (each animal, person, machine and letter, each in its extreme poses) before looking at whole scenes. Our game is 3D and theirs was flat, so expect the direction to hold, not the 100%.
   [Automatically Detecting Visual Bugs in HTML5 <canvas> Games (abstract)](https://arxiv.org/abs/2208.02335), Macklon and others, University of Alberta, 2022

111. The web standard allows at most three flashes in any second unless the flashing area is small (under a quarter of a 341 x 256 px block on a 1024 x 768 screen). A flash is a brightness swing of 10% or more and back, with the darker side below 0.80. Saturated red has its own rule.
   For us: Letters lighting up, lightning, a flickering lamp, moths and the code screen all need this count from a script. It is a safety rule against seizures, not taste. For ordinary flicker, VBench measures the average change between frames of a scene that should be still.
   [Understanding SC 2.3.1: Three Flashes or Below Threshold (also opened: VBench, arxiv.org/html/2311.17982v1)](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html), W3C, WCAG 2.2

112. A study of walking crowds concluded that as few as three different motions can be enough for a crowd to look varied. I read the abstract only. A later study kept its repeated motions out of step on purpose, because clones in step are too easy to spot.
   For us: Three or more walks and idles per kind of townsperson, moth and gull, each started at a different time and speed. A script can check that no two neighbours move in step.
   [Perceiving human motion variety (abstract; also opened: arxiv.org/html/2412.16151v1)](https://api.openalex.org/works/doi:10.1145/2077451.2077468), Prazak, O'Sullivan, 2011

113. On 333 real game-building tasks, letting the agent see screenshots or video of its own result raised GPT-5.4 from 41.1% to 52.0% solved. Success was lowest on 2D graphics tasks (33.0%).
   For us: Looking at the result helps and still leaves about half the tasks unsolved. Looking has to be a fixed step with fixed pictures, joined by measurements.
   [GameDevBench](https://arxiv.org/abs/2602.11103), GameDevBench authors, 2026

Not sure about:

- These limits are my proposals, not published ones: 1% of body height for foot slide (derived from the 21 mm result), 5% shape change in a jump, outlines at most half of a part, 20 seconds without an exact repeat, 400 px tiles. The 5% rests only on a made-up test where a sliding block gave 0.000 and a simple hop 0.095. Tune all of them on things in our game that already look right and wrong.
- The benchmarks tested models from 2023 to 2026, and I found no published score of this kind for the models our team uses today. Newer models are probably better, by how much I don't know.
- I did not check whether the agents' own file-reading tool shrinks pictures before the model sees them. My 1875 x 1360 test pictures arrived sharp enough to read; larger ones are untested.
- I worked out the contact sheet's size from the description (20 tiles, 375 px) and assumed 5 x 4 tiles at 16:9. I did not find or open the sheet itself.
- The two Prazak papers and the canvas game study I read as abstracts only. The paper titled 'Perceptual thresholds for foot slipping in animated characters' would not open, so I left it out.
- I found no published limit for camera jumps, for how soon a viewer notices a repeating idle loop, or for outline width against part width.
- I found no talk where a studio describes automatic detection of animation pops or sliding feet. Rare's Sea of Thieves testing talk came up in search only, I did not open it.
- Movement limits come from human figures. A 2008 follow-up (abstract read) says people react to such errors in a similar way across character types but are stricter with human-like ones, so gull and cat limits are a careful guess.
- None of this covers sound. No source I opened tests whether an agent can judge sound, and a model that only sees pictures cannot hear, so sound needs measurements of its own and the owner's ears.
- Good numbers do not prove charm. They catch what is broken; whether it feels alive still needs a person watching it move.
