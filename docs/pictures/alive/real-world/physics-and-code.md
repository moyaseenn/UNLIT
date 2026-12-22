# Physics in the coding part

Looked up December 21, 2026, about 9:40 PM. **It's a start, not the end.** Open the films and photos yourself before you build.

**In short.** Physics helps when the number in the code is the reason the thing moves, and the player says what will happen before it moves. Watching alone taught almost nothing in a physics study: 24% fully understood it, against 22% who never saw it. Predicting first gave 30%, and discussing it too gave 32%. Fancy motion unrelated to the lesson makes people learn a bit less.

## Checked a second time by somebody else

Where this part and the rest of the page disagree, this part wins.

- Wrong: Swapping the speed line and the angle line gives a 1 m lamp about 5 times the energy after 10 s **Better:** It depends on how the pull is written. I ran both at 60 steps a second. If the pull is worked out inside the speed line, swapping the two lines stays stable (energy 0.99 times). The 5 times growth (5.09) happens only if the pull is worked out first from the old angle and the angle then moves with the old speed. For the Mend job, write three lines: pull = -(9.81/L)*sin(angle), then speed, then angle. The broken version swaps the last two. (https://www.polyu.edu.hk/aae/AAEVirtualLab/modules/numerical-ode/)
- Right: Watching a demo barely helps (22 to 24 percent), guessing first helps (30), guessing and talking helps most (32) **Better:** The slides have these numbers, and the outcome scores of 61, 70, 77 and 82 percent. The gain is real but modest: 8 to 10 points out of 100. The stronger 36, 42, 58 and 67 percent result rests on groups of only 30 to 41 students for the three demo versions. (https://materials.physics.swarthmore.edu/wp-content/uploads/2012/07/BCCEAug06final.pdf)
- Right: Swing time T = 2*pi*sqrt(L/g), and big swings are slower by T0/agm(1, cos(a/2)) **Better:** Recalculated: 1.00, 2.01, 2.84 and 4.01 s for 0.25, 1, 2 and 4 m. Large swings add 0.2, 0.8, 1.7, 4.0, 7.3 and 18 percent at 10, 20, 30, 45, 60 and 90 degrees. Staying at 20 degrees or less does keep the error under 1 percent. (https://en.wikipedia.org/wiki/Pendulum_(mechanics))
- Right: Mass on a spring: position error 0.0769 m at dt = 0.1 s and 0.00076 m at dt = 0.001 s **Better:** The page has both numbers, but they are the error after only 0.2 s of motion, for a 10 kg mass on a 40 N/m spring. They are not general error limits. The useful point is that 100 times smaller steps gave about 100 times less error. (https://www.physicsbook.gatech.edu/Iterative_Prediction_of_Spring-Mass_System)

## Rules

1. All lesson designs here are ours, built on the cited physics. 1. ROPE LENGTH (variables, Quay). rope = 1.0 becomes 4.0 and the swing goes from 2.0 s to 4.0 s. Guess first: twice as slow or four times? Then change weight and see nothing change. The slow swing gives you time to step across.
2. CHAIN (for and range, Lamp Street or Market). for i in range(n) hangs one 0.10 m link per pass, about 0.12 s each, with i painted on it. The hook is 3.0 m down, so 30 links reach and range(1, 30) stops one short. The off-by-one mistake is a gap you can see.
3. SCALE (lists and running total, Ribbon Row). total = total + mass * distance for each crate. The beam moves a little on every pass and must end level to be a bridge. Classic bug: resetting total inside the loop, so only the last crate counts.
4. FLOAT OR SINK (booleans and if, Quay). if mass / volume < 1000: send it by water. Each crate really floats or sinks. 400 kg in 0.5 m^3 floats 80% under. A crate at exactly 1000 kg/m^3 makes them think about < and <=.
5. FALLING LANTERN (functions and return, Lamp Street). def fall_time(h): return (2 * h / 9.81) ** 0.5. A net opens at that time: 0.90 s from 4 m, 1.28 s from 8 m. With print instead of return the note shows the number, but the net gets None and never opens.
6. WINCH (while, Market). while height > 0.5: height = height - step. The bucket goes down one step per pass. From 4.0 m with a 0.3 step it stops at 0.4, not 0.5, because the test is only checked at the top of the loop. Pick the step so it stops where it should.
7. WEAKEST LINK (best, min and comparisons, Lamp Street 'best'). Each link has a strength in newtons. The chain holds only if mass * 9.81 <= min(strengths). Guess which link goes. It breaks there, not at a random spot.
8. NINE LAMPS (lists built by a loop, or nested loops, Ribbon Row or Tile Steps). Fill lengths with 9.81 * (30 / (2 * 3.14159 * n)) ** 2 for n = 12 to 20. All nine meet again after 30 s. Give the formula as a ready function. The lesson is the loop. Let players skip after 10 s.
9. MAKE IT MOVE (order of statements and state, Shadow Row 'move'). speed = speed + pull * dt, then angle = angle + speed * dt. Swap the two and a 1 m lamp has about 5 times the energy after 10 s. A true bug from real simulations, and a good Mend job.
10. FOR ALL OF THEM: one guess before, one 'why' after, 1 to 3 changeable numbers, unit always shown, first movement within 0.3 s, key result within 5 s (times are ours). AVOID: movement that doesn't depend on the code, random physics that makes the same right code fail, physics facts needed but never taught, and calling a lesson learned because the machine moved.

## What's wrong with ours, biggest first

1. This is from the lines I was told to read only. I did not check the game code or the houses.
2. No rule says the player's number must cause the movement. /Users/yaseenmo/Developer/unlit/docs/LEARNING.md lines 1 to 80 talk about lights and failed runs, never about physics driven by the code. Without that rule we could build pretty motion that teaches nothing.
3. Guessing first is not part of a normal house. LEARNING.md line 27 (Floor 1) opens with an example that simply plays. Guesses appear only for builds (line 44) and for Comma (line 53). The physics study says watching alone gave nothing measurable.
4. No rule against extras during thinking. LEARNING.md line 63 wants the failed run to look best. Good, but nothing says that beauty must show the mistake and not distract from it.
5. Line 66 says players act on the trace, but not that the values (i, total, length) are shown on the object itself. That is the step the essay and the loop study point to.
6. The street map in /Users/yaseenmo/Developer/unlit/docs/curriculum/cs65.md lines 9 to 17 doesn't say which houses get a physical payoff. My fit: rope in variables, float in booleans, winch in while, scale in lists, pendulum in move.
7. LEARNING.md line 39 bans repeating a story, data or shape. Physics must follow it too: one swinging-lamp house per idea, not nine.

## The math

- **Watch only, or predict first? Real demonstrations in a university physics course, tested afterwards**: Full understanding: no demo 22%, watched 24% (p = 0.64, so no real gain), predicted 30% (p = 0.04), predicted and discussed 32% (p about 0.01 to 0.02). Remembering the right outcome: 61, 70, 77, 82% **For us:** Put one typed or pointed guess before every physics payoff. With two players, let both guess and then talk. That is the 'discuss' group. (https://materials.physics.swarthmore.edu/wp-content/uploads/2012/07/BCCEAug06final.pdf)
- **Same slides, three full guided demonstrations (small groups, 30 to 41 students each)**: Right explanation: no demo 36%, watched 42% (p = 0.26), predicted 58% (p = 0.011), predicted plus reinforced afterwards 67% (p < 0.001) **For us:** After the thing moves, ask one short 'why'. The 'say why it works' moment in LEARNING.md line 67 is the right place for it. (https://materials.physics.swarthmore.edu/wp-content/uploads/2012/07/BCCEAug06final.pdf)
- **Fun extras unrelated to the lesson, 2020 review**: 58 studies, more than 7,500 students: groups with the extras scored lower. Worse when the extra sat beside a useful picture or stayed on screen the whole time **For us:** Keep birds, fireworks and jokes away from the code and the moving machine while the player is reading or guessing. (https://www.sciencedaily.com/releases/2020/03/200319103223.htm)
- **The same question again, 2026 review**: 50 experiments, 20,883 students: a small but real negative effect (p = .018), mostly because the extras use up attention **For us:** The harm is small, so the town can still be pretty. Quiet it only during the thinking moments. (https://www.eurekalert.org/news-releases/1127304)
- **Lesson built into the game action, or beside it? Registered study with a Pac-Man style game, n = 210**: Items learned: 18.2 built in, 15.8 beside it (p < .001, Cohen's d = 0.74, a fairly large difference). Enjoyment did not differ (p = .185) **For us:** The rope length in the code must be the thing that lets you cross. Don't solve code and then get an unrelated physics show. The task was recognising pictures, so this is support for the idea, not proof for coding. (https://eprints.whiterose.ac.uk/189921/1/LearningByDoingCuttingAndIacovides090822.pdf)
- **Does live code display alone teach beginners more? A first programming course, about 237 students**: Learning gain: no significant difference (p = .36, d = 0.12). Tracing two loop tasks was faster: 2.33 against 3.65 min, and 4.19 against 5.91 min. Students found it more helpful **For us:** Instant movement saves time and feels good, but it is not the teacher. The guess and the later empty-file return do the teaching. (https://cseweb.ucsd.edu/~lerner/papers/proj-boxes-edu-sigcse2022.pdf)
- **Live feedback for working programmers writing JavaScript**: The live group found and fixed bugs they made themselves significantly faster, and switched between writing and fixing more often. I did not extract the times **For us:** Show the wrong swing or the short chain straight away. Our 1.5 second limit fits this. (https://hci.rwth-aachen.de/publications/kraemer2014.pdf)
- **Predict, Run, Investigate, Modify, Make (PRIMM) in schools**: 13 teachers, 493 students with a control group. The PRIMM classes did better on the tests. The page gives no effect size **For us:** Order for floor 1: guess, run, touch the line that did it, change one number, then write it alone. (https://www.raspberrypi.org/blog/primm-talk-in-programming-lessons-research-seminar/)
- **Physics simulations as Python homework in a large mechanics course**: 1,357 students per the abstract. 60.4% finished a new, supervised modelling task. Among failing programs, 88.8% fell into seven patterns of wrong starting values. Earlier coding experience did not help **For us:** Starting numbers are where people slip. Draw each one on the object (L = 2.0 m on the rope) and always show its unit. Never require physics that wasn't taught. (https://arxiv.org/pdf/1107.5216)
- **A course built around making real media with code**: Fail or withdraw rate went from over 50% to under 15%, and 12% over 4,280 students in 2006 to 2012. Better learning was not shown: those students scored lower on a validated test, but they also started with less background **For us:** Visible, meaningful results keep people going. Do not claim they teach more by themselves. (https://carpentries-i18n.github.io/instructor-training/files/papers/guzdial-mediacomp-retrospective-2013.pdf)
- **How long one full swing takes**: T = 2*pi*sqrt(L/g), g = 9.81 m/s^2. Our arithmetic: 0.25 m = 1.00 s, 1 m = 2.01 s, 2 m = 2.84 s, 4 m = 4.01 s. Four times the rope gives twice the time. Weight is not in it **For us:** The base for the lamp lesson. 0.25, 1 and 4 m give clean 1, 2 and 4 second swings. (https://en.wikipedia.org/wiki/Pendulum_(mechanics))
- **Big swings are slower than the simple formula says**: T = T0 / agm(1, cos(a/2)), where a is the start angle and agm is the arithmetic-geometric mean. Our arithmetic: 10 deg +0.2%, 20 deg +0.8%, 30 deg +1.7%, 45 deg +4.0%, 60 deg +7.3%, 90 deg +18% **For us:** Keep lesson lamps at 20 degrees or less, so the player's own formula agrees with the world within 1%. (https://en.wikipedia.org/wiki/Pendulum_(mechanics))
- **A stable way to move a pendulum**: w = w - h*(g/L)*sin(a); a = a + h*w. Speed first, then angle with the new speed. In the wrong order small swings gain energy by (1 + (g/L)*h*h) every step. Our arithmetic for 1 m at 60 steps a second: about 5 times the energy after 10 s **For us:** Use this in the engine. The wrong order is also a real, visible bug to mend. (https://www.polyu.edu.hk/aae/AAEVirtualLab/modules/numerical-ode/)
- **Mass on a spring, step by step**: p = p + F*dt; y = y + (p/m)*dt. Position error 0.0769 m with dt = 0.1 s, and 0.00076 m with dt = 0.001 s **For us:** Two lines of beginner Python that really move something. Run several small steps per picture. (https://www.physicsbook.gatech.edu/Iterative_Prediction_of_Spring-Mass_System)
- **When a beam balances**: F1*a = F2*b. For a list (our extension): turn = sum(m*g*d), with d negative on the left. Zero balances, and the sign says which way it tips **For us:** A loop that adds up m*d is exactly the running-total pattern. (https://en.wikipedia.org/wiki/Lever)
- **Will it float?**: Upward push = water density * volume under water * g. It floats if mass/volume is below the water's density. The part under water = mass/(volume*density) **For us:** One if-test the harbor can answer. A 0.5 m^3 crate of 400 kg has 800 kg/m^3, so it floats 80% under in fresh water (1000 kg/m^3). (https://en.wikipedia.org/wiki/Buoyancy)
- **When does a crate slide down a roof?**: It slides when tan(angle) > mu. Wood on wood: about 0.4 at rest, 0.3 moving. Our arithmetic: 0.4 gives 21.8 degrees **For us:** A comparison for the booleans house, or for sorting crates that stay from crates that slide. (https://hyperphysics.gsu.edu/hbase/frict2.html)

## How games and artists do it

- Seeing the data matters more than instant update Bret Victor's essay says live coding on its own misses the point. The bigger win is showing what each line did to the data, and letting people move back and forth through time. **For us:** While a loop runs, light the line, show i and the running total at the machine, and let the player drag back through it. Leave a faint ink trail of the swing. (https://worrydream.com/LearnableProgramming/)
- A row of lamps whose lengths come from one formula In a pendulum wave each pendulum makes one more swing than the one before, in the same total time. L = g*(t/(2*pi*n))^2. They drift into patterns and all line up again at time t. **For us:** The best payoff for a loop with a list. A pattern appears only when every number is right. For t = 30 s and n = 12 to 20, the ropes go from 1.55 m down to 0.56 m (our arithmetic). (https://en.wikipedia.org/wiki/Pendulum_wave)
- Change one thing, and measure it A high school lab with the PhET pendulum simulation has students test length, weight, angle and gravity with a timer. A second task has them find an unknown planet's gravity. Teachers grade the test design, not only the answer. **For us:** Let the player change the lamp's weight and find that the timing does not change. That surprise is worth more than an explanation. (https://serc.carleton.edu/sp/library/phet/examples/example4.html)
- Half-finished programs in a physics class Students got a partly written simulation with the objects already in place, and filled in the starting values, the force and the update step. **For us:** Our engine owns the scene and the physics. The player writes only the lines about tonight's idea. (https://arxiv.org/pdf/1107.5216)
- Seeing every loop pass as a table Projection Boxes show each variable's value for each pass of the loop beside the code. Beginners traced some loops faster with it. **For us:** Do the same in the world: every chain link carries its own i, painted small. (https://cseweb.ucsd.edu/~lerner/papers/proj-boxes-edu-sigcse2022.pdf)
- The guess must have some knowledge behind it, and the answer must come soon A review of predicting as a way to learn says surprise makes people attend to the answer, and that a guess needs some familiarity with the topic. It covers facts, not hard concepts. **For us:** Ask for a guess only after one working example has played, then show the result right after. (https://pmc.ncbi.nlm.nih.gov/articles/PMC8642250/)

## Where to leave the real numbers on purpose

- Start angle: hold lesson lamps at 20 degrees or less. Above that the taught formula is off by more than 0.8%, and at 60 degrees by 7%. Lamps outside lessons can swing further, using the full sin(angle) step.
- Air drag: almost none during a guess, so the timing matches, then bring natural damping back after the result. Tell the player the lamp is 'well oiled' (ours).
- Slow motion: play a fall at half speed only on a replay, never the first time, and slow the shown clock with it. A 0.9 s fall is too quick to read (ours).
- Chain building: links appear one at a time at about 0.12 s, although no real chain does that. After 10 links speed it up, so 30 links take about 2 s. The hanging chain then behaves for real (ours).
- Pass or fail: decide it from the exact formula or the player's own values, not from the wobbling simulation. Allow about 2% (ours). Two laptops must never disagree about right code.
- Scale beam: real balances may rock for a long time. Settle it in about 1.5 s, but keep the direction and final angle true (ours).
- Quiet the scenery by about half while the player reads or guesses, and let the pretty extras back in after the light comes on. The studies found a small harm, so silence is not needed.

## How to check it

- Swing time: record the lamp angle, find times it crosses zero going the same way, average 5 swings. It must be within 1% of 2*pi*sqrt(L/9.81) for starts of 20 degrees or less, at L = 0.25, 1 and 4 m.
- Weight test: same rope with 1 kg and 10 kg. Swing times must differ by less than 0.1%.
- Energy test: with no drag, 60 s at a fixed step. Energy must stay within 2% of the start (limit is ours). The wrong update order must fail this check.
- Same result at any frame rate: run at 30, 60 and 144 pictures a second with the same code. The verdict must be identical and the final position within 1 cm (ours).
- Cause test: for every physics lesson, change each number the player may edit by 20%. If nothing on screen changes, fail it, unless it is marked as a planned surprise such as weight.
- Wrong-answer test: run off-by-one, print instead of return, reset total, and swapped lines. Each needs its own visible outcome within 1.5 s.
- Extras test: count things moving on screen while the editor or guess box is open. At most 1 that the code does not drive, and none within 200 px of the code (both ours).
- Guess test: no physics payoff starts before a guess is saved, except in the first worked example.
- Taught test: the known-ideas check should also list every physics word and formula a job needs, and fail if it was neither shown nor given.
- Learning test: compare unaided passes after 7 and 30 days for houses with physics and houses without. That is the only check that says whether this helps.

## Films and photos to open

- https://en.wikipedia.org/wiki/Pendulum_wave. Drawn animations of a 12-pendulum wave, front and top, some at half speed. Watch the line fall apart and meet again. I read the page text, I did not watch the motion.
- https://www.polyu.edu.hk/aae/AAEVirtualLab/modules/numerical-ode/. Interactive pendulum comparing update methods. See which one gains energy and which stays steady. I read the page text only.
- https://phet.colorado.edu/en/simulations/balancing-act. A beam balance simulation. Look at how it shows weight, distance and tipping. The page opened but showed only its title, so I did not see it run.
- https://worrydream.com/LearnableProgramming/. The examples of code beside a timeline and the data. Copy the idea of showing each pass, not the look.
- https://mathworks.com/help//releases/R2021a/physmod/sm/ug/pendulum-waves.html (not opened). A simulated pendulum wave, useful to compare with our own.

## Not sure

- I found no controlled study showing that a coding game with real physics teaches coding better than one without. The advice joins separate studies on guessing, games and live feedback.
- I could not open the full 2004 demonstration paper (blocked). The numbers come from the authors' own talk slides, which give p for the discuss group as both 0.02 and 0.01.
- The exact size of the harm from fun extras: neither page gave it, and the full papers were blocked.
- The well known maths game study (Zombie Division, with 58 children in one part) showed up only in search results. I did not open it.
- A search result says 170 middle school students had better attitudes after a screen unit than a physical one, and found the physical one harder. That page was blocked, so treat it as a lead.
- The PRIMM page gives no effect size and is a write-up from a seminar, so the gain could be small.
- Fresh water as 1000 kg/m^3 is the common value, but the page I opened didn't state it. Harbor water is saltier and a little denser, so check that number before building idea 4.
- The falling-time formula t = sqrt(2h/g) is standard physics, but I did not open a page for it. It ignores air.
- The time limits, the 2% and 200 px limits and the street choices are our guesses and need play testing.
- No real film was watched. I only read pages as text.
