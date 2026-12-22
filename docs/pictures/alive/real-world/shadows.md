# Shadows, and light turning on

Looked up December 21, 2026, about 9:40 PM. **It's a start, not the end.** Open the films and photos yourself before you build.

**In short.** A lamp is close, so its shadow moves. It starts at your feet, points straight away from the lamp, grows as you walk off and swings round fast as you pass. Ours has one frozen shadow direction for the whole town, and the players and townspeople cast nothing. Fix that first with flat projected shadows. When a lamp comes on, the brightness has to climb, not only the size of the pool.

Nobody has checked these numbers a second time yet, so check the ones you build on.

## Rules

1. Every person has a contact patch at the feet, zero gap when standing, and one cast shadow from the strongest lamp there. (ours, contact is sourced)
2. Cast shadows point straight away from the lamp's foot, with length h x / (L - h). Cap the drawn length at 3 times the person's height and fade the last third. (formula sourced, cap ours)
3. Who carries the lantern: their shadow starts at the feet and runs away from the flame, so behind them when the pole points forward. Keep the shadow off the lit side in front. The flame hangs near head height, so legs and body give a shadow about 1 m long, and the head's part runs past the edge of the light. (our sum, with flame 1.4 m high, 0.77 m ahead)
4. Shadow strength = that lamp's light / all light at that spot. Draw at most 2 shadows per person, and drop any under 25%. (share is physics, cut-offs ours)
5. Shadow color = the paint without that lamp, so moonlit blue at night and the other lamp's color in between. Lowest step near a lamp 10%, middle 30%, faint 50% of the lit ground. (steps ours, from the moon and candle sum)
6. Edge width follows the lamp: flame crisp, under 3 cm. Glass lamp 0 at the feet to about 10 cm at the head. Big window: no shape, only a soft dark patch. (from the edge formula, sizes ours)
7. Bulb on: 0.12 s small, 0.25 s big. Off in about half that, ending red. Lighthouse 1.1 s on, 0.5 s off. (sourced and computed)
8. Flame on: spark in 0.1 s, small blue-based flame, half size at 0.4 s, a short flare, calm by 1.5 s. Flame off: gone in 0.15 s, wick glows red 1 to 2 s, a thin smoke thread 2 to 3 s. (all ours, no measured source found)
9. A row of lamps starts one after another, 0.12 to 0.3 s apart with small uneven gaps, outwards from the player. Shadows appear with each lamp and swing round to it. (ours)
10. Brightness climbs first and the pool's edge follows. No lamp goes from nothing to a visible pool in one frame. (ours, from the bulb curve)

## What's wrong with ours, biggest first

1. The town has one shadow direction for everything. ink.ts line 99 sets uShDir to a fixed (0.8, 1.15) and no lamp feeds into it. Shadows can't point away from a lamp, stretch or swing.
2. Street lamps are blocked by that same fixed shadow. shaders.ts line 287, `on = max(pool * sh, litF)`, multiplies the lamp pool by it, and line 289 does it to the hot middle. So a spot right under a lamp goes dark because of a slanted shadow from somewhere else.
3. People and the players cast no shadow and take none. figures.ts line 298 fills their street place with -999, shaders.ts line 345 throws those points out of the shadow picture, and line 170 skips them when reading it. In saltwick-new.png I see no shadow under the woman in purple or the man at the Fare Machine, so they float.
4. The lantern throws no shadow at all. shaders.ts lines 150 to 157 only use distance and which way a surface faces. Light goes straight through posts and people. For a game about carrying a light, this is the biggest missing beauty.
5. Lamps don't add up. shaders.ts line 161 takes the strongest lamp only. Between two lamps the ground should be brighter, and each lamp's shadow half filled by the other.
6. A lamp switches on by growing its circle, not its brightness, and it starts big. world.ts, function lights(), uses radius x min(1, 0.4 + past x 0.12), so it goes from 0 to 40% of its size in one frame. There's no warm-up curve and no color change there. It also needs a check in motion.
7. A dying light pulls back over 0.6 s by default (g.slow in world.ts, lights()). Real bulbs lose their light in about 0.03 to 0.1 s and end red. The pulling back can stay as style, but the lamp itself should die first.
8. In 30-tower-lit.png the big shapes have no clear shadow on the ground. The books and the knob only have a thin dark line, and the pale patch in front has no blocked parts. The cat on its shelf throws hardly any shadow on the boards.
9. Shadows are redrawn only when the walk passes an 8 m step (ink.ts lines 181 to 183). That's clever and cheap for houses, but nothing that moves can ever be in it. Moving things need their own flat shadows.

## The math

- **Shadow length on flat ground**: s = h x / (L - h). L = lamp height, h = person height, x = distance from the point under the lamp, all in metres. The page's example: 20 ft post, 6 ft person, so s = 3/7 of x. **For us:** Our sum for a 1.25 m child under a 3 m lamp: the shadow is 0.71 times the distance. 1 m away gives 0.7 m, 4 m away gives 2.9 m. Right under the lamp it is only a dark patch at the feet. (https://www.math.purdue.edu/~msunkula/MA161/F25/Lesson20.html)
- **How fast the shadow grows and its tip runs**: Growth = v h / (L - h). Tip speed = v L / (L - h). v is walking speed in m/s. The page's example shrinks at 15/7 ft/s for a 5 ft/s walk. The tip formula is our step from the same triangles. **For us:** At our run of 6.5 m/s beside a 3 m lamp, the tip runs at 11.1 m/s, 1.71 times the player's speed. It's steady while you walk straight away, so no easing is needed. (https://www.math.purdue.edu/~msunkula/MA161/F25/Lesson20.html)
- **How fast the shadow swings when you pass a lamp**: Direction = from the lamp's foot to the person. Swing speed = v z / (x^2 + z^2). At the closest point it is v / z radians per second, where z is the sideways gap in metres. Our own geometry, no page. **For us:** Running 6.5 m/s past a lamp 2 m away swings the shadow at up to 186 degrees a second. At 1 m it's 372. Nearly the whole swing happens in under a second. (https://www.math.purdue.edu/~msunkula/MA161/F25/Lesson20.html)
- **Shadow size on a wall**: Magnification N = b / v. The page doesn't define the letters. From its setup, b looks like lamp to wall and v lamp to object. **For us:** A thing 0.5 m from the lantern with a wall 2 m from the lantern throws a shadow 4 times its size. Halfway to the wall it is twice its size. Walking towards the lamp makes your wall shadow swell. (https://interactivetextbooks.tudelft.nl/showthephysics/demos/demo50/demo50.html)
- **Width of the soft edge**: w = (dReceiver - dBlocker) x lampWidth / dBlocker, distances measured from the lamp, all in the same unit. It assumes lamp, object and surface are parallel. **For us:** Our examples, object 0.77 m and wall 2.77 m from the lamp: a 1 cm flame gives a 2.6 cm edge, so crisp. A 20 cm glowing globe gives 52 cm. A 1 m window with the object at 1 m and the ground at 2 m gives a full 1 m, so almost no hard shape is left. (https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf)
- **Soft edge along one person's shadow**: Put into the same formula, the edge at height h is lampWidth x h / (L - h). At the feet h = 0, so the edge is 0. Our step. **For us:** 3 m lamp with 15 cm glass, 1.25 m child: 0 cm soft at the feet, about 11 cm at the head. One shape with a hard end at the feet and a softer end at the head is right. (https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf)
- **Light from a small flame at a distance**: E = I / r^2, in lux, with I in candela and r in metres. A common candle is about 1 candela, so 0.25 lux at 2 m. **For us:** Our lantern reaches 4.1 m. A one-candle flame gives 0.06 lux there, about the same as moonlight. So the reach we already have is believable for a candle-sized flame. (https://en.wikipedia.org/wiki/Candela)
- **How dark a lamp's shadow is under moonlight**: Full moon about 0.05 to 0.1 lux. Shadow brightness against the lit ground beside it = moon / (moon + lamp). The ratio is our step. **For us:** With 0.1 lux of moon and a 1 candela flame, facing surface: at 1 m the shadow has 9% of the light beside it, at 2 m 29%, at 3 m 47%. So shadows are nearly black close to the lantern and fade out near the edge of its reach. Clouded or no moon makes them darker. (https://en.wikipedia.org/wiki/Moonlight)
- **Which color the shadow takes**: Two lights of different color make two shadows, each lit only by the other light. In an old experiment with candle and daylight, the shadow blocking the candle looked blue, the one blocking daylight looked yellow. Two equal candles gave no color. **For us:** Lantern shadow = the unlit moonlit paint, blue. The moon's shadow inside a lamp pool = warm. Never plain gray or black. Two warm lamps give two warm shadows with no tint. (https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-106893/)
- **What two or three lamps do**: Every lamp makes its own shadow. Two lamps give several grays, three give full dark, gray steps and very bright parts. Light adds up. Only the overlap of all shadows is truly dark. **For us:** Between two equal lamps each shadow is only half dark. Shadow strength for one lamp = its light / all light there (our step). Walking down a row, the shadow ahead shrinks and strengthens while the one behind stretches and fades, then they swap. (https://interactivetextbooks.tudelft.nl/showthephysics/demos/demo50/demo50.html)
- **Fog**: Visual range = 3.912 / extinction coefficient. Fog is under 1 km of sight, mist 1 to 2 km. Contrast drops exponentially with distance. **For us:** With 200 m sight, the coefficient is 0.0196 per metre. A shadow 5 m from the camera keeps 91% of its contrast, at 40 m 46%. Near the players fog hardly touches a shadow. In the back row it should fade into the fog color. (https://en.wikipedia.org/wiki/Visibility)
- **Old bulb coming on, measured**: 0 to 90% light in 118 to 246 ms for nine car bulb types at 12.8 V. Small 1 A ones are about 118 to 131 ms, big 2.1 A ones 218 to 246 ms. **For us:** This confirms the 0.25 s the team only had from a search summary, for big bulbs. Our sizes: string bulb 0.12 s, sign bulb 0.25 s. (https://docs.broadcom.com/doc/5989-2903EN)
- **Old bulb on and off by size**: Gas-filled bulbs, I = rated current in amperes: heating to 90% = 0.15 x I^0.7 seconds, cooling to 10% = 0.07 x I^0.7 seconds. Listed: 40 W at 115 V heats in 65 ms and cools in 26 ms. 60 W takes 102 and 42 ms. **For us:** Bulbs die about twice as fast as they light. A giant lamp drawing 18 A works out at about 1.1 s on and 0.5 s off, so a slow, heavy lighthouse start is real physics. (https://www.phys-l.org/archives/2005/11_2005/msg00195.html)
- **Color on the way up**: Hot things glow dull red from about 500 to 525 C (about 800 K), then go through yellow towards white. Normal bulb wires run at 2,000 to 3,300 K (second number from the Wikipedia page on incandescent bulbs, also opened). **For us:** Bulb: dull red, orange, pale yellow. Dying runs backwards and ends red. A flame doesn't do this, its color comes from glowing soot, so it grows in size instead of changing from red to white. (https://en.wikipedia.org/wiki/Black-body_radiation)
- **Modern LED**: Under 100 nanoseconds. **For us:** Real modern lamps snap on in one frame. That's the boring one, and it doesn't fit our town. Keep it only for a machine that should feel cold. (https://docs.broadcom.com/doc/5989-2903EN)
- **Sodium street lamp**: Lamps of this family take 3 to 5 minutes to full light and 5 to 15 minutes to restart when hot. A low-pressure one starts dim red-pink and turns yellow, a high-pressure one goes from faint white to orange (Wikipedia page on sodium lamps, also opened). **For us:** Lovely color story, but minutes are too slow. Squeeze it into about 3 s for one or two special harbor lamps, and note it as a deliberate bend. (https://courses.ems.psu.edu/egee102/node/2366)
- **Oil lamp with a glowing mantle**: Start low, warm up about 20 minutes to roughly 90% of final heat, brightness keeps settling for up to an hour. **For us:** A glowing mantle starts dim and climbs. Turned up too early it smokes. In the game: low glow first, then a second slower swell. (https://aladdinlamps.com/performance/)
- **Eyes getting used to the dark and the light**: Dark: cones about 9 to 10 minutes, whole eye 20 to 30 minutes, rods 30 to 45 minutes or more. Light: from seconds up to about 5 minutes. The page gives both. **For us:** Going bright is quick, going dark is slow. For us: exposure dips 0.2 to 0.4 s after a big light, and drifts back over 2 to 4 s after a light dies (ours, heavily shortened). (https://en.wikipedia.org/wiki/Adaptation_(eye))

## How games and artists do it

- INSIDE faked the torch shadow and still got real motion The boy's foot shadows are flat painted patches that follow the torch, turn around the feet and scale with the torch's height. A real shadow from a point lamp was judged far too expensive. **For us:** Copy this first. It's a side view with a carried flame, exactly our case. One stretched patch per person, fed by the length and direction math. (https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html)
- INSIDE placed nearly all light by hand Bounce light, highlights, dark corners and cast shadows were hand-placed patches. No automatic bounce light, no automatic corner darkening. **For us:** Lamps that never move can have a painted shadow made once. Fade it in with the lamp. (https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html)
- Blob shadow under a jumping thing The three.js example uses a flat soft circle 4 times the ball's radius, 0.001 above the ground, that fades from full to a quarter as the ball rises. It costs no extra scene pass. **For us:** A dark contact patch under every foot. During our 2.35 m jump it fades. A real lamp shadow also slides away from the lamp as you rise, so move it too. (https://threejs.org/manual/pages/shadows.html)
- What real shadow lamps cost Each shadow lamp redraws the scene once. A lamp that shines all round redraws it 6 times. **For us:** Never use an all-round shadow map for the lantern. If props must cast from it, use one spot-shaped shadow lamp aimed at the wall, with only nearby props. (https://threejs.org/manual/pages/shadows.html)
- One row of pixels per lamp in flat worlds For each lamp one texture row stores the nearest blocker at every angle. A 1024 by 64 texture serves 64 lamps, and all rows can go out in one draw call. The writer planned for a couple of milliseconds. **For us:** Plan B for the lantern: one row on the street's flat plane lets posts, crates and people all block it. Each pixel needs one lookup. (https://gamedeveloper.com/programming/fast-2d-shadows-in-unity-using-1d-shadow-mapping)
- Touching the ground is told by the shadow Vision research calls the contact shadow a kind of glue. Without it a thing's depth is unclear. As it rises, the shadow parts from it and gets softer. Dark shadows with a soft edge that grows work better than light ones. **For us:** Close the gap at the feet to zero pixels when standing. On a jump, part them and soften the edge in 2 or 3 steps. (https://kerstenlab.psych.umn.edu/fulltext/Kersten2016.pdf)
- The gap matters more than the blur In a test with 25 people, the distance between object and shadow explained most of the depth they saw. Without blur the effect was only about 8% weaker. **For us:** Good news for ink style. Hard-edged shadows in the right place beat pretty blur in the wrong place. Spend the time on position. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8631054/)
- Hand-drawn films treat shadow as its own moving drawing The old Superman cartoons drew and animated shadows separately, about double the work. Klaus used a tool that made light and shadow follow the characters, then artists corrected by hand. Spider-Verse used hatching for shadow. **For us:** Draw the shadow as one flat shape in the dark step of the ground paint, with a few hatch strokes at its far end. No gray see-through film. (https://colorway.foundry.com/insights/film-tv/lighting-in-animation)
- Shadows in fog are costly to do for real In Unreal a shadow lamp in volume fog costs about 3 times a plain one, and the fog itself about 1 ms on a PlayStation 4. **For us:** Skip real fog shadows. If one moment needs it, paint one or two dark wedges into the lamp's halo, pointing away from the lamp. (https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-fog-in-unreal-engine)
- Flat projected shadow with a matrix Each point is pushed along the line from the lamp onto a flat plane. A one-bit mask stops overlapping parts from darkening twice, and a tiny lift stops flicker. Read in a search summary only. **For us:** Draw the person's own mesh once more, flattened onto ground or wall. One more draw call per person. The mask matters because our folk have cloak, arms and pole on top of each other. (https://my.eng.utah.edu/~cs5610/lectures/Shadows%202013%20Lecture%201.pdf (not opened))

## Where to leave the real numbers on purpose

- Minutes become seconds. Real sodium lamps need 3 to 5 minutes and an oil mantle lamp about 20. Keep the order of colors and squeeze it to 1 to 3 s.
- Slow the swing. At 1 m from a lamp the real shadow turns at 372 degrees a second when running. Cap it at about 240 so it reads as a sweep and doesn't flicker. (ours)
- Cap the length. Real lantern shadows get very long, over 6 m for the head in our sum. Three body heights is enough.
- The lantern never throws a shadow over the thing the player has to read. Real light would, a code board shouldn't.
- Two shadows at most, though a street with six lamps would really give six faint ones.
- Let the shadow edge step in 2 or 3 inked bands instead of a smooth blur. The test with people says place matters far more than blur.
- Give building lamps more power than a candle, or the town stays dark. Keep the lantern honest, about one candle and 4 m.
- Eyes take 20 minutes to adjust to the dark. We take 2 to 4 s and only for big moments.

## How to check it

- Direction: line from the lamp's foot through the feet to the shadow tip. The bend must be under 5 degrees, checked at 10 spots around a lamp. Script.
- Length: put a 1.25 m child at 1, 2 and 3 m from a 3 m lamp. Expect 0.71, 1.43 and 2.14 m, within 10%. Script.
- Tip speed: run away from the lamp at 6.5 m/s. The tip must move at 11.1 m/s, within 10%, until the cap. Script.
- Feet: standing still, the gap between shoe and shadow is 0 pixels at 1440 by 810. In a jump the gap grows on every frame going up. Film and script.
- Swing: film a run past a lamp. The shadow points back on one side and forward on the other, no jump over 15 degrees between two frames at 60 fps outside the cap. Script.
- Darkness: shadow divided by lit ground, measured before screen conversion. 0.05 to 0.15 at 1 m from the lantern, 0.4 to 0.55 at 3 m.
- Color: shadow under a warm lamp must have more blue than red. A person looks at one sample patch and says blue, not gray.
- Two lamps: stand midway between equal lamps. Two shadows, opposite ways, equal within 10%, each clearly lighter than a single lamp's shadow.
- Wrong-lamp test: switch the moon's shadow off. The ground right under a street lamp may not change by more than 5 of 100.
- Switch-on curve: save the lamp's brightness each frame. Big bulb reaches 90% at 0.20 to 0.30 s, small at 0.10 to 0.16 s, off takes 40 to 60% of that. No step over 15% of full in one frame.
- Row test: list start times. Every gap is between 0.1 and 0.35 s, and no two are equal to the millisecond.
- No more than 3 big flashes in any one second. (ours, check the official flashing rule before shipping)
- Cost: people's shadows on and off on the weak laptop. Goal under 0.5 ms and no more than one extra draw call per shadow. (ours)

## Films and photos to open

- https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html. The torch scene. Watch how the foot shadows turn around the boy and change length with the torch. I read the text, not the clips.
- https://www.youtube.com/watch?v=RdN06E6Xn9E. The talk on how INSIDE was drawn, with fog and light pieces shown in motion. Only the title loaded for me.
- https://interactivetextbooks.tudelft.nl/showthephysics/demos/demo50/demo50.html. Two and three lamps making gray steps, and red, green and blue lamps making colored shadows. I read the text only.
- https://kerstenlab.psych.umn.edu/fulltext/Kersten2016.pdf. Pictures where only the shadow moves and the thing seems to float up. I read the text only.
- https://ciechanow.ski/lights-and-shadows/. Drag the lamp's size and place and watch the edge go soft, while the edge at the foot of the wall stays sharp.
- https://docs.broadcom.com/doc/5989-2903EN. Figure 1, the measured curve of a bulb next to an LED. Trace that curve for our lamps.

## Not sure

- I found no measured time for a candle or oil flame growing to full size in normal air. A space candle study shows a flame growing for the first 75 s, but that's without gravity. All flame timings in the rules are ours.
- A search summary said a candle flame settles within 10 s. The page wouldn't open, so I only mention it here.
- I found no source for a gas street lamp's seconds to full light, only that a clockwork timer and a small pilot flame lit it. That was in a search summary.
- I found no measured film of a whole street row coming on. Lamps with their own light sensor should start at slightly different times, but that's my reading of a search summary.
- The bulb table is for car bulbs at 12.8 V. The formula for house bulbs comes from a mailing list post that quotes a book, with one part garbled. I used only the clear gas-filled part.
- How long a wick glows after blowing out: one candle shop says a good wick cools below 300 C in 2 to 3 s. That's a seller's claim.
- The moon and candle darkness numbers assume a surface facing the lamp, one candela and a clear full moon. On the ground at a slant the lamp gives less, so shadows are fainter than my table far away.
- Lantern height is a guess between 1.1 m (figures.ts lines 29 and 112, resting pose) and 1.4 m (my measurement in the picture). Street lamp height of 3 m, glass width and flame width are my guesses too.
- I read only parts of the code and still pictures, not the running game. Something outside those lines could draw a small foot shadow, but my search for one found nothing.
- All frame costs for our own renderer are guesses until measured on the weak laptop.
