# What programming games and the most beautiful games do, and what UNLIT is missing

Written December 21, 2026. "Strong" means large first-party data or a large experiment points this way. "Medium" means one good source or several practitioners who agree. "Weak" means my own eye, one practitioner, or a number I chose. Numbers in square brackets are sources at the end. "Ours" marks a number that is a starting value to tune, not a finding. A1 to A20 are the art director's changes in Findings 3.

## What UNLIT should do

- **G1 · Put the cliff in the plan.** Assume the player wants to leave around the middle, when loops, lists and copying data arrive. Those districts get the best place, the best joke and the smallest steps. *Why:* 66.5% of Human Resource Machine players reach milestone 2, 28.0% reach milestone 4, and 13.1% see the end. 7 Billion Humans goes 82.8%, 40.9%, 9.0%. TIS-100 is 2.9% [1–3]. **Strong** that they leave, medium on the cure.
- **G2 · The next reward is never just a harder job.** Each house hands over a place, a power or a person's changed life that is used in the next five minutes. *Why:* top critical reviews of Human Resource Machine and Baba Is You name the same thing, that solving only earned them another, harder puzzle [8, 10]. **Medium**
- **G3 · Make one thing grow all evening.** A district has one machine (the harbour, the tram net) that keeps running the player's own functions from earlier houses, and each house plugs a part into it. *Why:* The Farmer Was Replaced has one farm and no separate levels, still has 27.5% of players passing a function as an argument, and sold over 400,000 [4, 11, 12]. **Medium**
- **G4 · Make the first mistake a treat.** In the first three houses one wrong program has its own funny, beautiful result, and players are nudged into seeing it. *Why:* 83.4% of Farmer players have caused a runtime error and 92.5% of 7 Billion Humans players have lost a worker down a pit, both named as achievements [2, 4]. **Medium**
- **G5 · Teach it inside the game, in steps too narrow to fail.** Never send anyone to a page to read. *Why:* SpaceChem had 13 text screens, half of its playtesters got stuck and 2% finished. Its designer says players try things and don't read [13, 14]. Bitburner is marked down for sending beginners to an outside site [9]. **Medium**
- **G6 · Many right answers, and a second look for whoever wants one.** After the light, show "lit another way" (shorter, or fewer steps) as an open door, with no rank and no gate behind it. *Why:* SpaceChem's maker calls open-ended puzzles the best thing they did [13]. In Human Resource Machine only 4.6 to 35.8% finish any optimising path, so it stays optional [1]. **Medium**
- **G7 · Let them drag time.** The run is a rope they can pull back and forth, and they can fix the code at any point on it. *Why:* it was the change Zachtronics made in Kaizen to make machines easier to learn, though some players found going backwards confusing, so forwards stays the default [15]. **Medium**
- **G8 · The code must look as good as the street.** The Farmer, Replicube and Human Resource Machine all put code in a plain window beside the toy. UNLIT's writing hanging in the night sky already beats all three. Protect it (A7, A13). **Weak**, my eye on store pictures [24]
- **G9 · One picture, one light, one place to look.** The brightest and biggest thing on screen is what the player lit or wants to light. Today it's nearly always the moon (A1). **Medium**
- **G10 · Six streets, six kinds of night.** No two neighbouring districts share sky colour, brightness and weather (table in Findings 4). *Why:* the four GRIS pictures I measured average 80 to 221 out of 255 in brightness, with four different main colours. Saltwick's 40 houses share one sky and its dark pictures all sit between 56 and 82 [24, 26, 27]. **Strong** on the gap
- **G11 · Three sizes of the player.** About 9% of the screen's height in the street, 4% at vistas, 18% with people (ours). The camera never changes distance today (A3). **Medium**
- **G12 · Something nearly black in front, something pale far behind, in every shot** (A6). *Why:* about a dozen of the 36 store pictures I looked at are framed by a near-black shape at the edge [24]. Reviewers credit Silksong's layering for its scale and depth [28]. **Medium**
- **G13 · The air is never empty.** Leaves, spray, ash, steam or rain, one kind per street, drawn as strokes (A5). **Medium**
- **G14 · Turn the jump up, keep the forgiveness.** Coyote time (0.10 s) and early jump (0.13 s) are already right. The jump is low and slow for the body: 1.9 body heights against Celeste's 2.5, run 5.2 bodies a second against 8.2 (A4). *Why:* read from Celeste's own source [16, 17]. **Strong** on the numbers, medium that we should move towards them
- **G15 · Dust, stretch, sound and light for every landing, and a ceiling on it.** Three loudness steps: step, answer, beacon. Nothing small borrows from a bigger step. *Why:* 3,018 people played one game at four levels of juice. None and extreme both lost to medium and high on play time, enjoyment and performance [18]. **Strong**
- **G16 · Lighting a beacon is a scene with a silence in it:** hush, hit, wave, crowd, vista, about 6 seconds, skippable after the first (A7). *Why:* colour coming back is what GRIS is built on, and its makers call colour the most important thing in it [25, 26]. **Medium**
- **G17 · Lights land on the beat.** Hold a hit back up to 150 ms to meet the music, never the player's own key (A10, ours). *Why:* Journey's score follows actions and nearby things, with one instrument for the player and others joining when a companion does [30]. **Medium**
- **G18 · People fill what is lit, and nobody stands in the dark for show.** 6 to 12 cheap townspeople per lit street who look at you, wave, carry things and gather for a beacon (A14, ours). **Weak**
- **G19 · See where you're going from the first minute.** One giant landmark per island, visible from every street, growing as you climb (A12). *Why:* the shining mountain is how Journey points without words, and its only words are in the title and credits [30]. **Medium**
- **G20 · Lines hold still, and the main ones are thicker.** Any wobble sticks to the thing drawn, never the screen (A8). *Why:* Obra Dinn's maker found patterns that slide over geometry uncomfortable, and pinning them removed it [20]. **Medium**
- **G21 · Judge every new street at the size of a postage stamp, beside the best.** 320×180, next to 8 store pictures. If the eye doesn't stop, it isn't done (A20). *Why:* looks were rated within 50 ms almost as they were after 500 ms, though that was web pages [22]. **Medium**
- **G22 · Nothing may cost reading or frames.** Air, crowd, front shapes and beams together stay under 2 ms on the weak laptop (ours), halve at quality 1 and vanish at 0. No more than 3 flashes in a second, anywhere [21]. **Strong** as a rule

## Where the evidence argues against the current design

Section names are from docs/DESIGN.md unless said otherwise.

1. **"A building", plus the table in docs/FRONTS.md. Every one of about 132 houses has the same four ledges at the same spots.** Different drawings, one climb. Players will feel it by the tenth house. *Instead:* six climb plans (up the front, up one side and over the roof, down into a cellar, across a gap between two houses, round a turning thing, inside with the wall cut away), never the same twice running. Keep the four sockets, so lessons don't change. This is the biggest one here and the most work. **Medium** (G1, G2, and F17 in fun.md)
2. **"Islands: Light". One light per island is too coarse.** Saltwick is 40 houses and many evenings under one violet sky. It is the colour of the first impression and of the twentieth evening. *Instead:* the district table in Findings 4. **Strong** on the gap
3. **"Look": "night, paper, silhouette" on all six islands, dawn only at the end.** Night doesn't have to mean dark blue. Moonlit fog is pale, a fair is red, and a well is black. Keep "only programs decide what is lit" and let the unlit world differ in colour and brightness. *Watch:* on a pale street the dashed "not solid yet" ledges have to switch to dark ink. **Medium**
4. **"A building": the jump on to the next floor is the same after floor 1, floor 2 and floor 3.** Three equal rewards and one big one teaches the player to wait for the big one. *Instead:* floor 1 wakes a sound, floor 2 wakes a moving part, floor 3 wakes the person, the beacon wakes the street. **Weak**, my call
5. **"The answer's shape": answers are the plainest thing on the building.** The one thing the player made is a flat yellow keycap, less drawn than the bricks behind it. *Instead:* A13. **Weak**, my eye
6. **"Running": nothing keeps the player's programs working together.** Each program is used once, then replayed. "Which machine to leave running overnight" is the right idea and comes too late, after the session. *Instead:* G3, the district machine, from the second district on. **Medium**
7. **"The first ten minutes", 0:00: a "fully lit, loud and crowded" town.** This is the best shot in the game and nothing for it exists yet: no crowd, no weather, no wide camera. *Do:* build A3, A5, A7 and A14 for that one minute first, then spread them out. **Medium**
8. **"Great Moths": "Losing means it yawns and you ring again".** Right, keep it. The long walk back to a boss was one of the most argued-over things in Silksong [28]. Ring again within 2 seconds, from the same spot. **Medium**
9. **"Banned" says nothing about the moon, the brick marks or the dashes.** Those three are our habits now, and each is in nearly every picture. Add: no giant moon outside the Quay, no brick patches on more than a third of the walls in a shot, dashes only within reach. **Weak**, my eye

## Findings

### 1. Why people love programming games, and where they leave

Shares are of owners who have the achievement, read December 21, 2026. Games differ in audience and price, so this compares shapes, not quality.

| game | early | middle | end | reviews |
|---|---|---|---|---|
| Human Resource Machine [1, 5] | 89.0% milestone 1, 66.5% milestone 2 | 58.7%, then 28.0% at milestone 4 | 13.1% end, 8.1% all levels | 93% good |
| 7 Billion Humans [2, 5] | 96.2%, 82.8% | 40.9%, 23.4% | 9.0%, 5.1% all levels | 93% |
| TIS-100 [3, 5] | 90.6% open the manual | 19.3% make an early puzzle fast | 2.9% every first-map puzzle | 97% |
| The Farmer Was Replaced [4] | 89.8% run a program, 86.3% make an endless loop | 62.3% plant carrots, 42.4% plant trees | 27.5% pass a function to a function | 96% [11] |
| Turing Complete [6] | | | 20.3% build the whole computer | |
| Baba Is You [6] | 53.3% first world | 26.6% | 8.4% | |
| GRIS [6] | 88.8% red, 65.1% green | 52.7% blue, 45.2% yellow | 38.0% endgame | |
| Neva / Gorogoa / Obra Dinn [6] | | | 46.3% / 70.1% / 44.7% | |

- **Loved by 90% and more, finished by 3 to 20%.** High review scores come from the people who like them. UNLIT has two players and needs both at the end, so review scores of this genre are the wrong comfort.
- **Beautiful, wordless games keep 38 to 70% to the end.** They are far shorter and easier, so beauty isn't proven as the cause.
- **The biggest single fall in Human Resource Machine is after milestone 3**, 58.7% to 28.0%. Players who quit describe the same moment: more awkward steps for the same idea, not a new idea. One critical review says it went dull after about level 20 [8].
- **What people praise:** watching a thing they built run by itself, more than one right answer, being trusted, dry humour, and a job that feels like a real place [8, 9, 13, 15]. Zachtronics found that short looping clips of machines spread by themselves [15]. A finished UNLIT building should loop as a clip for the same reason.
- **What people blame:** no reason to go on, awkward tools instead of hard ideas, help that lives outside the game, and claims it doesn't keep. *while True: learn()* is criticised by its own players for promising machine learning and delivering shape sorting, including by a reviewer who says they teach software engineering [9]. Every UNLIT gift and gate has to be the real idea.
- **Children.** One parent writes that a ten-year-old outsolved them in Human Resource Machine, and a reviewer with no background got stuck in TIS-100 by the third puzzle [8]. Single reports, but they match the numbers.
- **SpaceChem, from its own maker:** 13 information screens and 12 tutorial puzzles, a first level with at least five separate tasks, 2% of players at the end, and most treated the end of the story as the end of the game [13]. So story and lessons have to end on the same evening.
- **The maker's later view:** half the testers getting stuck was a warning they ignored. Tutorials should be small experiments with a high chance of success [14].
- **Oh My Git!** gives each new command as a card, then opens a real terminal beside it, and draws the inside of the repository as it changes [19]. That's the right order for Florin's houses.
- **Epistory** is praised for its paper world unfolding and criticised for the game under it [10]. A pretty world doesn't hold up a thin verb.

### 2. What the running and jumping should feel like

From Celeste's source [16] and its designer's list of kindnesses [17], beside src/move/body.ts. The player is about 1.25 m tall, Madeline 11 pixels.

| | Celeste | UNLIT now | do |
|---|---|---|---|
| run, bodies a second | 8.2 | 5.2 | 7.4 m/s in a lit street, 6.5 in the dark (ours) |
| time to full speed | 0.09 s | 0.105 s | keep |
| jump, bodies | 2.5 | 1.9 | about 2.1 |
| rise / whole jump | 0.35 / 0.66 s | 0.39 / 0.72 s | crisper up and down, soft at the top |
| top of the jump | half gravity while slow and holding | none | half gravity below 3.5 m/s |
| late jump off an edge | 0.10 s | 0.10 s | keep |
| early jump | present | 0.13 s | keep |
| push from the take-off | +40 on a run of 90 | none | +1.2 m/s in the held direction |
| ledge's own speed kept in the jump | yes | none | needed for lifts and trams |
| stretch at take-off | 0.6 wide, 1.4 tall | small spring | 0.8 and 1.2 for 60 ms |
| dust | 4 puffs at every jump | none | A4 |

**Checked December 22, 2026, and wrong: [real/smooth-to-play.md](real/smooth-to-play.md) has the numbers to use (58, 74, 2.60 m in 0.68 s), and [real/camera.md](real/camera.md) the camera.** For its height this guess would have been even slower than what we had. `RISE 42, FALL 56, jump 2.45`, with half gravity below 3.5 m/s, gives a 2.58 m jump in 0.79 s (worked out, not played). Don't put half gravity on top of today's numbers, that comes out at 0.93 s and floats. `BODY.jump` in src/world/shape.ts can stay at 2.35, so every answer stays climbable with room to spare. The camera's lead also flips by 5.2 m the moment the player turns round. The standard survey of side-view cameras says to ignore small back-and-forth moves [23], so wait until they've gone 1.2 m the new way.

Dust, shake, squash and sound are the cheap things that make a world feel physical, and they eat time without limit, so rank them first [31, 32].

### 3. The harshest honest look at our pictures, and the 20 changes

**What's already right.** The hard-edged pool of colour with drawn black line, in a world of pale lines, is a look of its own. The lit street in proof/01-looks/street-awake.png would hold its place in a store. The code hanging in the sky with a little flame walking on it is better looking than any programming game I checked. The cloak, scarf and swinging lantern are properly animated.

**What a passer-by sees that says "nice project" and not "what is that".**
- *Every picture is the same picture.* Cream moon top left, violet sky, a row of houses face-on, the player at one size on a flat strip at the bottom third. In the climbing shots 76 to 88% of all pixels are blue to violet.
- *The moon wins.* It is the biggest, brightest, roundest thing, and it means nothing you can do.
- *Nothing is in the air and nobody is home.* The dark town is still. So is most of the lit one.
- *No depth in front.* The only near thing is a mast, and in .cache/w/c-run-02.jpg it goes straight through the player.
- *All lines shout equally.* Dashed ledges on the neighbour, lattice, bricks and railings carry the same pale weight as the ledge that matters.
- *The player gets lost on the letters.* Red cloak and dark lines over HELLO in the same run pictures.
- *Townspeople (proof/03-world, today) have great faces and costumes, and wooden bodies.* A line cuts them at waist, shoulder and hem, arms are tubes, and most of them hold the same arms-out pose.

Ordered by effect for effort. "Cost" is on the weak laptop. S is under half a day, M a day or two, L more. The sizes are guesses.

| # | change | how, in our renderer | size, cost |
|---|---|---|---|
| **A1** | **Demote the moon.** Giant moon only on the Quay. Elsewhere hidden, a thin sliver, behind cloud, or a third of the size, and never brighter than the current goal | `moon` size and position per district in src/world/world.ts, one more dim ink for it | S, none |
| **A2** | **Six nights for Saltwick**, then for every island | `uSkyInk`, `uHaze` and the moon are already uniforms. Blend two sets over 10 m of street at each district border | S, none |
| **A3** | **Three camera distances.** Street 21 m, vista about 48 m at each district's start and after each beacon, close about 11 m when someone speaks. 1.8 s, eased, control stays with the player | `rig.dist`, `rig.up`, `rig.aim` as targets with springs. Vista spots are data on the lot. Needs the far row and sea to hold up when wide | S to M, extra houses in view |
| **A4** | **The jump table above, plus dust.** 4 flat ink puffs at take-off, 6 at landing, 1 each second step, in the colour of the ground, gone in 0.3 s. Landing over 12 m/s also nudges the camera 6 cm down | constants in body.ts, one pool of 40 quads fed by the `Motion` list that already exists | S, 1 draw |
| **A5** | **Something in the air, one kind per street:** leaves, spray, drizzle strokes, embers, cloth scraps, fog bands. They lean with one shared wind that also moves scarf, washing and smoke | one instanced mesh of up to 250 strokes, moved in the vertex shader from time and a seed, wrapped round the camera. In colour inside a pool of light, pale line outside | S to M, 1 draw |
| **A6** | **A black layer in front.** One simple shape every 20 to 30 m: an arch to run through, a railing, hanging nets, a cat on a post, a leaning lamp. 10 to 25% of the picture, never over the feet | extend `near` in src/world/street.ts. Nearly one ink, no inner lines. Slide it aside or drop to outline when it would cover the player | M, 1,500 triangles |
| **A7** | **The beacon as a scene.** 0.0 the music stops and the picture holds for 80 ms. 0.3 one low note and a white-hot line up the mast. 0.6 the wave runs out over town and sea, windows ping upwards one by one. 2.0 the camera is at the vista, moths scatter off the roofs. 3.0 people shout from three directions. 6.0 the line drops to the next street | the wave exists (`beacon()`). Add the hold, the hush, per-window delays by distance, A3 and A5. One flash only | M, none |
| **A8** | **Three line weights.** Outline of the thing in play 1.6 times today's, normal, and hairline or nothing for inner marks. Dashes only on the house being worked on and within 8 m of the player. Brick patches on a third of the walls | line width by object class in the ink pass, which already gets a class per pixel | S, a little cheaper |
| **A9** | **Finish the people's bodies.** One shape from collar to hem with no waist or shoulder line, a thumb, a bend at elbow and wrist, and per person one resting pose, one working pose, one habit from docs/TOWN.md. Hold poses, then move fast | share one part id across body and sleeves (docs/FRONTS.md says how), three key poses with a spring between | M, none |
| **A10** | **Light on the beat.** Windows, letters and lifts wait for the next eighth note, at most 150 ms, and their pitch climbs with height. One line of code, one note, in the street's key | a "next eighth" call from the composer in src/audio | M, none |
| **A11** | **Hard-edged beams.** The lighthouse sweeps the whole island every 12 s and shows drawn colour as it passes, doors throw wedges, the moon throws one shaft through an arch | the halo pass for the wedge, a second moving light like `uLantern` for the sweep. **The sweep must not make ledges solid**, so it shows colour at half strength | M, 2 to 4 big see-through shapes, keep them off quality 0 |
| **A12** | **One giant thing on every horizon.** Saltwick's lighthouse, Cogwick's pendulum, the fox at the fair, the telescope, the Great Lamp. In every wide shot, a different side of it from each district | one low-detail mesh outside the strip, drawn in haze inks | M, 1 draw |
| **A13** | **Answers arrive like they weigh something.** Each letter drops 40 cm, squashes, throws dust and a note, 60 ms apart. It dips 3 cm underfoot and warms where you stand. Thick sides, bulbs or enamel by island, two inks, a little crooked, tops exactly flat | src/world/answers.ts, a spring per block | M, none |
| **A14** | **A crowd.** Flat cut-out people, 8 shapes in 4 colours, in windows, back lanes and on roofs. They turn to look when you pass, and run to a beacon. The six nearest are real people | one instanced sheet, two-frame wobble, walk paths along back streets | M, 1 to 2 draws |
| **A15** | **Turn the camera into the bends.** Up to 12° of turn at stairs, arches and corners, so the curve can be seen, and one spot per district where you run towards or away from the picture | add a turn to `street()` in world.ts, set per lot, eased over 6 m | S to M, none |
| **A16** | **A living sea and sky.** Clouds drift, a boat with one lamp crosses, each lit house lays its own colour on the water, and gulls or bats leave a roof when you land on it | `uGlint` is there for the water. Clouds and birds reuse the flock | M, 1 draw |
| **A17** | **Never lose the player.** When cloak and background are close in brightness, a 2 pixel bone rim appears round the player only. No coral or red walls behind a climb | the player has their own part ids, so the ink pass can do it | S, none |
| **A18** | **Long shadows from the lantern.** People, railings and posts throw one hard shadow away from the lamp, and it swings when the lamp swings | flat shadow shapes pushed out from the lamp on street and wall, for the 10 nearest things | M to L, 1 draw |
| **A19** | **Ways through, not cuts.** Moth wings close over the picture and open on the new island. A door opens and the wall is cut away to a warm room. Never a black fade or a bar | one full-screen shape in the ink pass, plus a cut-away flag on a wall | M to L, none |
| **A20** | **The postage-stamp gate.** A tool that shoots every district dark, half lit and lit at 320×180, prints main colour, brightness and spread, and fails neighbours closer than 40° of colour and 25 of brightness (ours), then lays them beside 8 store pictures for a blind look | extend tools/fronts/look.mjs. Run it from the first day, it is last only because it adds nothing to the screen | S, none |

If only one week goes to looks, do A1 to A8. They need no new house drawn.

### 4. A colour script for Saltwick

Measured with one script on 300×169 copies. Brightness runs 0 to 255. Store pictures are chosen to impress, so read this as direction, not proof.

| pictures | brightness | main colours |
|---|---|---|
| UNLIT, dark and climbing, 11 shots | 56 to 82 | 74 to 88% of pixels blue to violet in every one |
| UNLIT, street lit, 2 shots | 110 to 116 | blue to violet 26 to 43%, orange and red about 17 to 33% |
| GRIS, 4 shots | 80 to 221 | red, orange with green, cream, blue |
| Neva, 4 shots | 106 to 198 | yellow-green, green, gold, blue |
| Planet of Lana II, 4 shots | 27 to 106 | teal, moss, deep blue, teal |
| Silksong, 4 shots | 47 to 78 | moss, blue, grey-green, orange |

One main colour filling a picture is normal: Neva has a shot that is 94% yellow-green. The fault is that ours is the same one every time. Silksong also shows a game can stay as dark as ours and still look different in each place, with haze behind the player, black shapes in front and different weather.

The proposal (all ours):

| street | night | air | brightness | moon |
|---|---|---|---|---|
| 1 The Quay | violet dusk, as now | gulls, spray | 75 | giant, low |
| 2 Lamp Street | just after rain, green-blue, wet stones that double every lamp | drips, last drizzle | 60 | none |
| 3 The Market | smoky plum and red | embers, steam | 70 | behind smoke |
| 4 Ribbon Row | wind, dusty rose afterglow | cloth scraps, leaves, everything streaming one way | 115 | thin sliver |
| 5 Tile Steps | moonlit fog, bone and grey-green, three flat layers | fog bands | 140 | a pale spot |
| 6 The Lighthouse | storm, near black, one sweeping beam, then it clears | rain strokes | 40, then 90 | comes out at the end |

### 5. What the beautiful games say about themselves

- **GRIS and Neva.** About 80% of the studio did art and animation, the whole of GRIS was storyboarded like a film, and chapters were planned round colours. It starts without colour and gives it back [25, 26]. Even so, camera angles and levels had to change because players couldn't read the pictures [26]. The studio picked side view to control pace [27]. Critics who marked GRIS down did it for plain platforming [26], which is the risk if our running stays ordinary.
- **Silksong.** Praised for layers and background detail that give scale and depth. The arguments were about difficulty, and long walks back to a boss were near the top [28].
- **Sable.** Close to our drawing style. Its makers leave large areas empty on purpose, partly because the team is tiny, and explain little [29]. Use that between houses: 10 m of wall, sea and wind is a rest, not a hole.
- **Journey.** Two to three hours, words only in title and credits, music that follows what the player does. Three of 25 testers cried at the end [30].
- **Planet of Lana** went from flat pictures to depth behind a side view after hard feedback from publishers, and wanted colour where its rivals were gloomy [33].
- **2026.** The Game Awards gave Best Art Direction to Nintendo's Ocarina of Time remake, over Mouse: P.I. for Hire, Control Resonant, Phantom Blade Zero and GTA VI. Mina the Hollower took Best Independent Game [34]. Mouse, all black-and-white hand-drawn cartoon, is the closest thing to us among the nominees: one rule for the drawing, held everywhere. Planet of Lana II (March 2026) is the closest in shape.

### 6. Keeping it fast

MDN's advice for WebGL is to batch into few large draws, work in the vertex shader where you can, and draw smaller and scale up when a machine is slow [35]. UNLIT's quality levels already do the last one. So everything above is one draw per effect, moved in the vertex shader. Big see-through shapes are the dangerous ones (A11, fog bands), because our second pass already touches every pixel. Measure those first on the Chromebook.

### What I couldn't check

- The web search allowance ran out early, shared with other tracks. After that I opened known addresses only. No developer talks on video were watched, and the makers of Ori, Night in the Woods, Hades II and Cuphead are covered by their pictures and achievement data or an encyclopedia page, not by their own talks. Okami, Tearaway, Screeps, Hacknet, CodeCombat and Typing of the Dead got a glance at most.
- Steam's review text is the "top rated" page, so it leans towards long, loud reviews. I read the opening lines of about 60.
- I judged UNLIT from still pictures and code. Nobody on this track has played it or heard it.

## Sources

Achievement and store pages change daily. All were read December 21, 2026.

1. Human Resource Machine, global achievement shares and descriptions, https://steamcommunity.com/stats/375820/achievements/?l=english, 2026, (T4), opened
2. 7 Billion Humans, same, https://steamcommunity.com/stats/792100/achievements/?l=english, 2026, (T4), opened
3. TIS-100, same, https://steamcommunity.com/stats/370360/achievements/?l=english, 2026, (T4), opened
4. The Farmer Was Replaced, same, https://steamcommunity.com/stats/2060160/achievements/?l=english, 2026, (T4), opened
5. Steam store pages for the review shares, for example https://store.steampowered.com/app/375820/?l=english (also 792100, 370360), 2026, (T4), opened
6. Steam global achievement data for Turing Complete, Baba Is You, GRIS, Neva, Gorogoa, Return of the Obra Dinn and others, https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid=683320&format=json (also 1444480, 736260, 2420660, 557600, 653530), 2026, (T4), opened
7. Analysis of TIS-100, G. Phipps, Game Studies 24(1), https://gamestudies.org/2401/articles/phipps, 2024, (T2), opened. A close reading, not an experiment
8. Top reviews of Human Resource Machine and TIS-100, https://steamcommunity.com/app/375820/negativereviews/?browsefilter=toprated (also 370360 and positivereviews), 2015–2026, (T5), opened
9. Top reviews of Bitburner, while True: learn(), The Farmer Was Replaced and Screeps, https://steamcommunity.com/app/1812820/negativereviews/?browsefilter=toprated (also 619150, 2060160, 464350), 2017–2026, (T5), opened
10. Top reviews of Baba Is You, Epistory and 7 Billion Humans, https://steamcommunity.com/app/736260/negativereviews/?browsefilter=toprated (also 398850, 792100), 2017–2026, (T5), opened
11. The Farmer Was Replaced is out now, PCGamesN, https://www.pcgamesn.com/the-farmer-was-replaced/out-now-learn-to-code, 2025, (T5), opened
12. How a coding farming sim grew after full release, 80 Level, https://80.lv/articles/how-coding-farming-sim-reached-39-000-revenue-growth-after-full-release, 2025, (T5), opened
13. Postmortem: SpaceChem, Zachtronics, https://www.gamedeveloper.com/design/postmortem-zachtronics-industries-i-spacechem-i-, 2012, (T5) with first-party numbers, opened
14. SpaceChem's Zach Barth on educational games and tutorial design, https://www.gamedeveloper.com/design/spacechem-s-zach-barth-on-educational-games-tutorial-design, 2013, (T5), opened
15. Building games at Zachtronics, transcript, Software Engineering Daily 1884, https://softwareengineeringdaily.com/wp-content/uploads/2025/12/SED1884-Zachtronics.txt, 2025, (T5), opened, first 100,000 of 107,000 characters
16. Celeste, Player.cs, https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs, 2018, (T1) the game's own source, opened
17. Celeste & Forgiveness, M. Thorson, https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html, 2020, (T5), opened
18. The effects of juiciness in an action RPG, D. Kao, Entertainment Computing, https://doi.org/10.1016/j.entcom.2020.100359, 2020, (T2), abstract opened through https://api.openalex.org/works/doi:10.1016/j.entcom.2020.100359, paper not opened (blocked)
19. Oh My Git!, https://ohmygit.org/, 2021, (T1), opened
20. Return of the Obra Dinn development log 32, L. Pope, https://dukope.com/devlogs/obra-dinn/tig-32/, 2017, (T5), opened
21. Understanding Three Flashes or Below Threshold, WCAG 2.2, https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html, 2023, (T1), opened
22. You have 50 milliseconds to make a good first impression, Lindgaard et al., Behaviour & Information Technology, https://doi.org/10.1080/01449290500330448, 2006, (T2), abstract opened through https://api.openalex.org/works/doi:10.1080/01449290500330448
23. Scroll Back: the theory and practice of cameras in side-scrollers, I. Keren, https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers, 2015, (T5), opened
24. 36 store screenshots looked at and 24 measured, from Steam's picture server, for example https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/683320/ss_4fa618f5a2141d48a05716d43598a260235b0aaa.600x338.jpg. Looked at: GRIS, Neva, Ori and the Will of the Wisps, Silksong, Sable, Planet of Lana I and II, Hades II, Night in the Woods, Obra Dinn, Monument Valley 3, Okami HD, Sayonara Wild Hearts, Mouse: P.I. for Hire, Gorogoa, Cuphead, Chicory, Celeste, The Farmer Was Replaced, Human Resource Machine, Replicube, 2017–2026, (T1), opened
25. What does Gris mean? We talk to Nomada Studio, Gamereactor, https://www.gamereactor.eu/what-does-gris-mean-we-talk-to-nomada-studio/, 2018, (T5), opened
26. Gris, https://en.wikipedia.org/wiki/Gris, 2026, (T5), opened
27. Nomada Studio on GRIS and Neva, Vice, https://www.vice.com/en/article/nomada-studio-lets-me-in-to-learn-how-gris-and-neva-deliver-a-beautiful-and-touching-message-interview, 2024, (T5), opened
28. Hollow Knight: Silksong, https://en.wikipedia.org/wiki/Hollow_Knight:_Silksong, 2026, (T5), opened
29. How the devs behind Sable found inspiration in the enigmatic, Vice, https://www.vice.com/en/article/how-the-devs-behind-sable-found-inspiration-in-the-enigmatic/, 2019, (T5), opened
30. Journey, https://en.wikipedia.org/wiki/Journey_(2012_video_game), 2026, (T5), opened
31. Designing Game Feel: A Survey, Pichlmair and Johansen, IEEE Transactions on Games, https://arxiv.org/abs/2011.09201, 2020, (T2), abstract opened. Over 200 sources, three jobs: tuning, juicing, streamlining
32. Game feel: the secret ingredient, S. Swink, https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient, 2007, (T5), opened
33. Planet of Lana, https://en.wikipedia.org/wiki/Planet_of_Lana, 2026, (T5), opened
34. The Game Awards 2026, https://en.wikipedia.org/wiki/The_Game_Awards_2026, 2026, (T5), opened, first half of the page
35. WebGL best practices, MDN, https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices, 2026, (T1), opened
36. Juicy Game Design, Hicks et al., CHI PLAY, https://doi.org/10.1145/3311350.3347171, 2019, (T2), abstract opened through https://api.openalex.org/works/doi:10.1145/3311350.3347171. Two small studies (40 and 32 people): effects always looked better, and only sometimes made people feel more capable
37. How GRIS evolves visually, MCV, https://www.mcvuk.com/development/50-shades-of-gris-how-nomada-studio-created-a-game-that-evolves-visually-not-only-mechanically, 2019, (T5), opened
38. Designing Zachtronics' TIS-100, https://www.gamedeveloper.com/design/-things-we-create-tell-people-who-we-are-designing-zachtronics-i-tis-100-i-, 2015, (T5), opened
39. How Exapunks finds the fun in hacking, https://www.gamedeveloper.com/design/how-i-exapunks-i-dev-zachtronics-finds-the-fun-in-hacking, 2018, (T5), opened
40. Hades II, https://en.wikipedia.org/wiki/Hades_II, and Night in the Woods, https://en.wikipedia.org/wiki/Night_in_the_Woods, 2026, (T5), opened, little used
41. The Indie Informer's 10 Indies Flaunting Hand-Made Aesthetics in 2026, Giant Bomb, https://giantbomb.com/articles/the-indie-informers-10-indies-flaunting-hand-made-aesthetics-in-2026, 2026, (T5), not opened (blocked)
42. GDC and developer talk videos on Journey, Ori and Hollow Knight, no addresses gathered, not opened
