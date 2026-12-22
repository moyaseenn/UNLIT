# People and cats: running, jumping, landing

Looked up December 21, 2026, about 9:40 PM. **It's a start, not the end.** Open the films and photos yourself before you build.

**In short.** Drive the legs from measured running numbers, not free sine waves. At our 6.5 m/s a real adult takes about 3.6 steps a second, each about 1.8 m. Ours takes about 5.5 short ones. Lean must follow speeding up and braking, not speed. Knees must bend more after bigger falls. Keep our fast jump and quick controls, because those are game choices, and show the weight in the drawing afterwards.

## Checked a second time by somebody else

Where this part and the rest of the page disagree, this part wins.

- Could not confirm: Stop from 7.35 m/s takes 6.86 m and 1.50 s, average braking 4.4, peak 8.5 m/s2 **Better:** Not found in most of this long page (its last part was not read). The sum is only roughly consistent: the time gives 4.9 m/s2 and the distance 3.9. The page does list 4.4 to 6.8 m/s2 average in shuttle runs and peaks of 9.6 to 11 in a turn test. The 0.39 to 0.44 m foot placement is there but comes from one player. (https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351/)
- Right: Running steps per second = 1.58 + 0.31*v, with step length v / steps **Better:** Matches the page (154 trials, 3.1 to 10 m/s). At 6.5 m/s it gives 3.6 steps/s and 1.81 m, and the separate length formula gives 1.80 m. Below 3.1 m/s it is outside the data. The second running study is slower: 2.72 + 0.04*(kmh-14), or 2.88 at 5 m/s instead of 3.13. (https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692)
- Right: Foot contact = 0.97 / v seconds in a fast run, and 0.237 - 0.008*(kmh-14) at jogging speed **Better:** Both match their pages. At 6.5 m/s the foot is down 0.149 s, about 9 frames. At 5 m/s the two give 0.194 and 0.205 s, so switching there causes only a small jump; blend from 4.5 to 5.5 m/s. Work out air time as 1/stepsPerSec minus contact, not from the jogging air formula. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8131362)
- Right: Hips move up and down 9 cm at 2.8 m/s, 8.5 at 5 m/s and 6 at 6.5 m/s **Better:** These are worked out, not measured as totals. The page's measured dip while the foot is down is 6.73 - 0.20*(kmh-14) cm, or 5.9 cm at 5 m/s. Adding the 2.5 cm hop gives about 8.5 cm, which agrees. But the 5 m/s figure uses the jogging air time. With the sprint step rate it is 6.7 cm. Use one step clock and take about 9 to 10, 7 and 6 cm. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8131362)
- Right: Walk becomes run at v = sqrt(0.5*9.81*leg) **Better:** The page gives about 0.5 for the number and about 2.0 m/s for adults. Our sum is 2.12 m/s for a 0.92 m leg and 1.47 m/s for a 0.44 m leg. (https://en.wikipedia.org/wiki/Transition_from_walking_to_running)
- Right: Knee bend after landing: soft 116, natural 89, stiff 60 degrees **Better:** The three angles match. The page does not give the drop height, so tuning the curve to 89 degrees at 0.4 m is our own assumption and should be labelled that way. (https://digitalcommons.wku.edu/ijesab/vol2/iss8/5)

## Rules

1. Rhythm: stepsPerSec = 1.58 + 0.31*v for an adult leg, scaled for leg length and capped at 4.4 (cap ours). Step length = v / stepsPerSec.
2. One clock: the leg phase drives the pose, the footstep sound and the dust. A step fires every time the phase passes PI.
3. A foot on the ground does not slide: at most 2 cm of drift per contact (ours).
4. Walk below sqrt(0.5*9.81*leg), run above it. That is 2.1 m/s for a 0.92 m leg.
5. Hip bounce when running: about 9 cm at 2.8 m/s and 6 cm at 6.5 m/s for an adult, scaled by leg/0.92 (scaling ours). Lowest while the foot is down.
6. Steady running lean 5 to 9 degrees. Add up to 25 forward for about 0.25 s when starting, and up to 20 back when braking (timing and 20 ours).
7. Landing knee bend 60 to 116 degrees, set by landing speed. Down in 0.08 s, back up in 0.2 s (times ours). A new input breaks it off at once.
8. Heavy pole: top speed times 0.8, load bounces opposite to the shoulders, hip bounce 30 percent lower (ours).
9. Children: same speed, shorter and quicker steps. Never just a small adult playing at the same tempo.
10. Cat: walk to 1 m/s, then trot. Swing time stays fixed. Real gravity for its jumps.

## What's wrong with ours, biggest first

1. /Users/yaseenmo/Developer/unlit/src/world/figures.ts line 139: the legs turn at 3.2 + 2.15*v rad/s. At 6.5 m/s that is 17.2 rad/s, or 5.5 steps a second of 1.19 m each. A real adult does 3.6 of 1.80 m, and no measured age gets much past 4. It looks like scurrying.
2. /Users/yaseenmo/Developer/unlit/src/world/figures.ts line 148: lean depends only on speed. It sits at 0.21 rad (12 degrees) for the whole run, and stopping just fades it out. Real steady lean is about 7 degrees, with more when starting and a lean back when braking.
3. /Users/yaseenmo/Developer/unlit/src/world/figures.ts line 144: the landing hit is capped at 5, which is reached at 11.1 m/s. Our normal jump lands at about 14.4 m/s, so an ordinary hop and a huge fall look the same. Any fall over about 1.4 m is already at the cap.
4. /Users/yaseenmo/Developer/unlit/src/world/figures.ts lines 155 and 165: landing squashes the whole figure and the knees never bend for it. Real bodies fold 60 to 116 degrees at the knee.
5. /Users/yaseenmo/Developer/unlit/src/move/body.ts lines 106 and 260 to 263, against figures.ts line 139: footstep sounds count 1.15 m while the drawn legs use their own clock. At 6.5 m/s that is 5.65 sounds against 5.47 drawn steps a second, and at 3 m/s 2.6 against 3.1. They drift apart.
6. /Users/yaseenmo/Developer/unlit/src/world/figures.ts line 165: legs are plain sine swings with no planted foot. The sole speed only matches the street for a moment, so the feet slide during most of the contact.
7. /Users/yaseenmo/Developer/unlit/src/world/figures.ts lines 138 and 154: there is no separate walk. Everything is one run pose made smaller. The bounce is lowest when the legs pass each other, which is right for a run and upside down for a walk.
8. /Users/yaseenmo/Developer/unlit/src/world/figures.ts line 164: one fixed air pose. Take-off, top and falling look alike, and the legs never reach for the ground before landing.
9. /Users/yaseenmo/Developer/unlit/src/move/body.ts line 271: no soft top on the jump. Gravity goes straight from 30 to 44 at the peak.
10. /Users/yaseenmo/Developer/unlit/src/world/figures.ts lines 169 to 170: the lantern swing follows speed, not steps or real starts and stops. It has no bounce opposite to the shoulders, so the pole looks weightless.

## The math

- **Steps per second when running, adults, measured on 154 trials from 3.1 to 10 m/s**: stepsPerSec = 1.58 + 0.31*v (v in m/s). 3.1 m/s gives 2.5, 6.5 m/s gives 3.6, 10 m/s gives 4.7 **For us:** One full leg cycle is two steps, so phaseRate = Math.PI*(1.58+0.31*v) rad/s for an adult-size leg. That is 11.3 rad/s at 6.5 m/s. Ours is 17.2. (https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692)
- **Step length when running, same study**: stepLength = 0.72 * v^0.49 metres. 3.1 m/s gives 1.25 m, 6.5 m/s gives 1.80 m. The exponent looked garbled on the page, but step length times step rate gives back the speed within about 2 percent, so it holds. **For us:** Always compute step length as v / stepsPerSec, so the two can never disagree. (https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692)
- **How long a foot stays down in a fast run**: The body travels about 0.97 m during one contact, so contact = 0.97 / v seconds. 6.5 m/s gives 0.149 s. The leg sweeps about 1.0 radian (57 degrees) in that time. **For us:** At 6.5 m/s a step lasts 0.28 s: 0.15 s on the ground and 0.13 s in the air. That is about 9 frames down and 8 frames up at 60 fps. Hold the foot still on the street for those 9 frames. (https://pmc.ncbi.nlm.nih.gov/articles/PMC7595692)
- **Contact and air time at jogging speeds, trained runners (straight-line fit)**: contact = 0.237 - 0.008*(kmh-14) s; air = 0.132 + 0.003*(kmh-14) s. At 10 km/h (2.8 m/s): 0.269 and 0.120. At 18 km/h (5 m/s): 0.205 and 0.144. **For us:** Use this between 2.8 and 5 m/s, and 0.97/v above that. The faster they run, the shorter the foot is down. The air time hardly changes. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8131362)
- **How high the hips go up and down in a run**: peakG = (PI/2)*(1 + tAir/tContact); dip = 9.81*(peakG*tContact^2/PI^2 - tContact^2/8); hop = 9.81*tAir^2/8; total = dip + hop. Our results: 9 cm at 2.8 m/s, 8.5 cm at 5 m/s, 6 cm at 6.5 m/s. **For us:** The source gives the spring model for the dip. We added the hop from free fall. Hips are lowest in the middle of the foot contact and highest in mid-air. The bounce gets smaller at top speed, not bigger. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8131362)
- **The number that says when walking turns into running (Froude number)**: Fr = v^2 / (9.81 * legLength). People switch at about 0.5, so vSwitch = sqrt(0.5*9.81*legLength). Leg 0.92 m gives 2.1 m/s, leg 0.44 m gives 1.5 m/s. The measured adult value is about 2.0 m/s. **For us:** Below vSwitch play a walk with one foot always down. Above it play a run with both feet off the ground between steps. Go back to walking about 10 percent lower so it does not flicker (ours). (https://en.wikipedia.org/wiki/Transition_from_walking_to_running)
- **Step rate at the switch from walking to running, ages 6 to 20**: Average 154 steps a minute at 6 to 8 years, 145 at 12 to 14, 140 at 18 to 20. Adults: 140/min = 2.33 steps/s at about 2.0 to 2.2 m/s. **For us:** The walk should top out at about 2.3 steps/s for a grown-up and 2.6 for a child, then the run takes over at about the same rhythm. No jump in tempo. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8629136)
- **Child against tall grown-up**: Height 0.92 m at age 2 and 1.74 m for adults. Leg 0.44 m and 0.92 m. Easy running rhythm about 4 steps/s at age 2 and 2.5 at age 12. Top speed 9 km/h and 26 km/h. At top speed every age is near 4 steps/s. **For us:** Small people take short quick steps. Scaled rhythm for leg L (ours): s = sqrt(0.92/L); stepsPerSec = min(4.4, s*(1.58+0.31*v*s)). The cap comes from the 4 per second that no age really beats. (https://pmc.ncbi.nlm.nih.gov/articles/PMC2231007)
- **How far the whole body leans when speeding up, braking or running a curve**: lean = atan(a / 9.81), where a is the sideways or forward push in m/s2. On a curve a = v^2 / radius. 4.5 m/s2 gives 25 degrees, 8.5 m/s2 gives 41 degrees. This is plain balance of forces, worked out by us. **For us:** Lean forward while speeding up, stand nearly straight at steady speed, lean back while braking. Feed it a smoothed and capped push, since our raw 62 m/s2 would mean 81 degrees. The linked review gives the real push: 4.4 to 4.7 m/s2 in football matches. (https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351/)
- **Stopping from a sprint**: From about 7.35 m/s: 6.86 m and 1.50 s to stop. Average braking 4.4 m/s2, peak 8.5. Fast youth players peaked at 11. The braking foot lands 0.39 to 0.44 m in front of the body's middle. **For us:** Our body stops in 0.29 m. Keep that for control. Show it with one foot planted 0.4 m ahead, hips low, and the chest and cape carrying on forward for 0.2 to 0.3 s. (https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351/)
- **Turning right around**: Last foot contact: 0.20 s for a 45 degree turn, 0.30 s for 90, 0.51 s for 180. Knee bend in the step before a 180 turn: 104 to 119 degrees. **For us:** The controls turn at once. The drawing sinks the hips, plants the outer foot and swings round over 0.15 to 0.2 s (ours, about a third of real). (https://pmc.ncbi.nlm.nih.gov/articles/PMC9474351/)
- **Knee bend after a landing**: Peak bend: soft 116 degrees, natural 89, stiff 60. **For us:** kneeDeg = 35 + 85*(1 - exp(-h/0.4)), where h is the fall in real metres (ours, tuned to give 89 degrees at 0.4 m). Because our gravity is stronger, use h = landingSpeed^2/(2*9.81). (https://digitalcommons.wku.edu/ijesab/vol2/iss8/5)
- **Shape of the knee curve against fall height, drops from 0.15 to 1.05 m**: The knee bend rises fast and then flattens out as the fall gets higher. The force keeps climbing faster and faster. The page gives no constants. **For us:** Two dials: knee bend levels off, but dust, camera nudge and sound keep growing with the fall. (https://hero.epa.gov/hero/index.cfm/reference/details/reference_id/592796)
- **How much a deep knee bend softens a landing**: legShortening = legLength*(1 - cos(knee/2)); averageForce in body weights = 1 + h/legShortening. Leg 0.92 m and knee 89 degrees gives 0.26 m. A 1 m fall is then about 4.8 body weights. Our own geometry and energy sum. **For us:** Sink the hips by legShortening rather than squashing the whole figure. A person gets shorter by folding, not by flattening. (https://digitalcommons.wku.edu/ijesab/vol2/iss8/5)
- **Load on a carrying pole**: Study set-up: two 10 kg loads, walking 1.2 m/s, poles 1.0 to 1.8 m, springiness 500 to 4000 N/m. The load's own bounce rate must be lower than the step rate, and then it moves opposite to the body. **For us:** Load height: acc = -w*w*(loadY - shoulderY) - 2*0.15*w*velocity, with w = 2*PI*stepsPerSec/1.2. When the shoulders go up, the lantern goes down. The 0.15 is ours. (https://pmc.ncbi.nlm.nih.gov/articles/PMC6555522/)
- **Step rate with a springy bamboo pole**: Carriers chose about 2.0 steps/s, faster than without a load. They stepped about 20 percent above the pole's own bounce rate. Bamboo cost about 5 percent less energy than steel. **For us:** Walking with the pole: shorter, quicker steps with a lower bounce, not slow stomping. This backs the 1.2 in the spring above. (https://ro.ecu.edu.au/ecuworkspost2013/7329 (not opened))
- **Cat walk to trot**: The switch is at about 1 m/s, which is again a Froude number near 0.5. That means a leg of about 0.20 m. **For us:** Cat below 1 m/s: walk. Above: trot, with diagonal legs together. In a low sneaking walk each foot lands about a quarter cycle after the one before it (phase offsets 0, 0.25, 0.5, 0.75). (https://pmc.ncbi.nlm.nih.gov/articles/PMC2583958)
- **How a cat gets faster**: From 0.4 to 1.0 m/s the full cycle gets 41 percent shorter, the foot-down time 50 percent shorter and the stride 41 percent longer. The time a paw swings through the air does not change much. **For us:** Keep swing time fixed and shorten only the foot-down time. Do not just play the walk faster. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8863752)
- **Cat turning over in the air**: Bend in the middle. Front legs in, back legs out: the front turns up to 90 degrees while the back turns about 10 the other way. Then swap. Total spin stays zero. **For us:** Two beats: head and chest turn first, hips follow. Free fall gives 0.3 s in 0.44 m and 0.4 s in 0.78 m, so start it only on falls over about 0.8 m (ours). (https://en.wikipedia.org/wiki/Cat_righting_reflex)
- **Cat jumping up**: Launch push lasts about 0.15 s. Take-off speed for a jump of h metres is sqrt(2*9.81*h): 1 m needs 4.4 m/s, 1.5 m needs 5.4 m/s. The speeds are our free-fall sum. **For us:** Crouch and aim, then a 9 frame push where hips open first, then knee, then ankle, then real gravity for the cat. Nobody steers it, so it can obey the real math. (https://www.sciencegate.app/document/10.1242/jeb.91.1.73 (not opened))

## How games and artists do it

- Half gravity at the top of the jump Celeste's published code uses gravity 900 pixels/s2, jump speed 105, top run 90. When vertical speed is under 40 and jump is held, gravity is halved. **For us:** 40 of 105 is 38 percent of the jump speed. Ours: if |vy| < 0.35*jumpSpeed and jump is held, multiply gravity by 0.5. Then lower the jump speed a bit so the height stays 2.35 m. (https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs)
- Grace time at an edge Celeste lets you jump for 0.1 s after leaving a ledge. **For us:** Ours is also 0.1 s, which is 0.65 m of street at full run. Keep it. Hide it by keeping the back foot stretched to the edge during that time. (https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs)
- Small quiet favours to the player The maker lists early jump presses that still count, nudging around a corner when the head bumps it, popping up on to a ledge just missed, and keeping the push of a moving platform for a few frames. **For us:** We already have the early press (0.13 s) and the ledge pull-up (0.62 m). In the lines I read I saw no head nudge and no platform push carried into the jump. Check for them, then add. (https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html)
- Weight by top speed, not by slow response In Celeste, carrying something drops top run speed from 90 to 70 (78 percent). The way the run speeds up uses the same rate. Speed control in the air is 65 percent of the ground. **For us:** With the heavy pole: top speed times 0.8, same acceleration. The controls still answer at once. (https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs)
- Squash and stretch is drawing only Celeste stretches to 0.6 wide and 1.4 tall on take-off. The landing squash goes up to 1.6 wide and 0.4 tall, scaled by how fast the fall was. **For us:** Copy the scaling by fall speed, not the size. Our look is more real, so fold knees and hips and keep whole-body squash under 8 percent (ours). (https://raw.githubusercontent.com/NoelFB/Celeste/master/Source/Player/Player.cs)
- Weight is many small things at once The Dead Cells makers use a one frame freeze, a short slow-down, particles and a fitting sound together for their heavy hits. They animate in 3D so heft can be tuned without redrawing. **For us:** On a big landing: knee fold, dust, a late lantern swing, cape settling and a low sound. No freeze of the controls. (https://80.lv/articles/interview-with-the-developers-of-dead-cells)
- How a real cat changes from trot to gallop Muybridge's old photo series shows the cat trotting in the first frames and changing over to a gallop in the later ones. **For us:** Use it as the pose sheet for our cat, side view, same angle as our camera. (https://www.nga.gov/collection/art-object-page.220471.html (not opened))

## Where to leave the real numbers on purpose

- Gravity: real is 9.81 m/s2, ours is 30 up and 44 down. Keep it. With real gravity our 2.35 m jump would hang for 1.38 s. Ours takes 0.72 s, which keeps the game quick.
- Jump height: 2.35 m is about seven times the 0.34 m you get from a 2.6 m/s take-off. Keep it, since the rooftops need it. Pay for it with a visible push: a knee dip shown in the first 2 or 3 frames after the press, while the body already rises (ours).
- Starting: ours is 62 m/s2 and match football is about 4.5. Keep it, because full speed in 0.1 s is what makes it feel good. Only the lean, cape and pole should look like a real start.
- Stopping: 0.29 m against nearly 7 m in real life. Keep the short stop and show the leftover push in the chest, cape and lantern.
- Top of the jump: go to half gravity there. It is not real, but it gives more time to aim, and it also shows off the pose.
- Landing: a real deep landing takes long to recover from. Never lock the controls for it. Let the pose carry the weight.
- Turning: a real about-turn has a 0.5 s plant. Use 0.15 to 0.2 s, in the drawing only.
- Force from falls: do not hurt the player with real landing forces. Our normal jump lands at 14.4 m/s, like a real fall from 10.6 m.

## How to check it

- Step rate: count foot contacts for 5 s at 6.5 m/s. Pass: 3.4 to 4.4 a second. Today the formula gives 5.5.
- Foot slide: log the world x of the sole while it is down. Pass: under 2 cm per contact.
- Contact share: frames with a foot down divided by all frames. Pass at 6.5 m/s: 45 to 60 percent. At a walk: 100 percent.
- Hip height over one step: pass if the size matches the formula within 20 percent and the lowest point falls in the middle of the contact.
- Sound and foot: time between the step sound and the foot touching. Pass: under 1 frame, still true after 60 s of running.
- Lean: at steady speed 5 to 9 degrees. In the first 0.25 s of a start it must be bigger than at steady speed. While braking it must point the other way.
- Landing: drop from 0.5, 1, 2 and 4 m. Knee bend must grow each time and stay between 60 and 116 degrees. No two falls may give the same picture.
- Response: from key press to the first change in speed at most 2 frames, with and without the pole, also in the middle of a landing.
- Pole: compare shoulder height and load height over 10 steps. Pass: they move opposite, correlation under -0.5 (ours).
- Jump: after adding half gravity at the top, the peak must still be 2.35 m plus or minus 0.03.

## Films and photos to open

- https://en.wikipedia.org/wiki/Falling_Cat. The 1894 film by Marey of a cat dropped upside down. Watch the chest turn before the hips. I opened the page, not the film itself.
- https://www.youtube.com/watch?v=fKYmECOKd58 (not opened). The film itself, linked from that page. Step through it and copy the bend in the middle.
- https://www.nga.gov/collection/art-object-page.220471.html (not opened). Muybridge cat, trot changing to gallop, side view, frame by frame. Listed as public domain.
- https://www.nga.gov/collection/art-object-page.220472.html (not opened). Muybridge cat in full gallop. Look at how the back folds and stretches.
- https://www.nga.gov/collection/art-object-page.220470.html (not opened). Muybridge cat, walk changing to gallop. Look at which paws are down together.

## Not sure

- How big our figures really are. The hip sits at 0.44 in the code, but I only read the named lines and did not check for scaling elsewhere. If the leg truly is 0.44 m, a quick rhythm near 4.4 steps/s fits better than the adult 3.6.
- The Froude rule is very exact for the walk to run switch, but the same scaling for running rhythm with short legs is our own stretch, used far above real child speeds.
- Hip bounce when walking: I found no opened measurement. Simple geometry, leg - sqrt(leg^2 - (step/2)^2), gives 8 cm for a 0.92 m leg and a 0.75 m step. Treat that as an upper limit.
- Steady running lean of about 7.3 degrees at 3.4 m/s came from a search summary of https://pubmed.ncbi.nlm.nih.gov/25155651/, not from an opened page.
- The peak force formula was flattened on the page and could be read two ways. I used (PI/2)*(1 + air/contact), because only that one balances body weight over a whole step.
- Bamboo pole step rate, the cat's 0.15 s launch and the Muybridge plates come from search summaries. The pages were not opened or were blocked.
- Real cat take-off speed, gallop step rate and gallop contact times: I found no measured numbers I could open. The sums are free fall only.
- The page with 60, 89 and 116 degrees gives no drop height. A search summary says 0.4 m. The page also describes its soft landing as about 60 degrees, which clashes with its own result.
- How much a heavy pole lowers a person's hip bounce: no number found. The 30 percent is our guess.
- Knee bend at take-off by jump height: no opened measurement found.
- The 0.34 m jump from 2.6 m/s is our own sum. I did not confirm that 2.6 m/s is typical.
