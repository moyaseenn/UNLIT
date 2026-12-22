# Ink on a body that moves: the technical half

By people C, Monday, December 21, 2026. For whoever builds, lights or paints our people. People B's half, `characters.md`, says what it should look like and who they are. This one says how black shapes and lines get onto a body that turns while a lamp walks past. Where it disagrees with `docs/ART.md`, ART.md wins.

**How sure the numbers are.** I opened every source. The seven papers and the one piece of code I read in the original, the rest through a page reader that sums a page up. *(ours)* was measured on four plain test shapes: a ball, a bent arm, a hanging coat, a mannequin without a face. **Only I have looked at them, nobody else has judged any of this.** L is lightness, 0 black to 100 white. A dot is one pixel. Look and learn, never copy: no person, pose or stroke of theirs is in the test or goes in our game.

**See it first:** the film `~/Developer/unlit-try/shots/people-c/ink-test.mp4` (52 s) and the sheet `ink-test.png` next to it.

**What the judges picked (December 21).** Judges who hadn't made it compared the ways to ink a person. What won: one calm black shape that follows the form, plus one brushed passage of uneven strokes. What lost: strokes as even as the teeth of a comb, a brown line between light and shade, and scraps smaller than about 1 percent of the body. Our girl with the red hood and everybody in town are painted that way (`tools/paint/life/`).

## 1. The short version
1. **Hardly any maker leaves the black to the computer.** Somebody draws or paints the shape and the computer only moves it or switches it on [4, 5, 6, 11, 20, 44], or somebody bends the light by hand until the black sits right [27]. Black worked out by the plain rule is what looks like a computer.
2. **How Ultimate Spider-Man did it isn't written down on any page I could open.** Its makers say the ink inside the body mattered as much as the outer line, and a report says the first months went into that one shader [1, 41]. The rest is what we read out of the pictures.
3. **Our way: every kind of body part gets a shadow drawn once, and it's turned round the part so it always faces away from the lamp.** Underneath, the skin itself knows from where light can reach it. And some black is painted on for good.
4. **It holds still**, because the black hangs on the lamp like on a slack rope of 7 degrees. When only the hand trembles, plain computed black changes 357 dots a second, ours none.
5. **How much is one number per person.** Our two at 0.2 are 24 percent dark, shop owners at 0.4 are 16. That fits people B's "up to 25" and "12 to 18", and stays under Rhino's 29.
6. **On a dark street black eats the edge of a person**, so the outer line has to turn light there. On the two darkest walls that brings the edge you can see from 76 back to 96 percent, and from 64 to 91.
7. **At true street size, 110 dots, only the big shape is left**, and it still reads. Cool strokes have to go there, and hands never get black.
8. **It costs next to nothing.** Twenty people take 1.6 ms today and 1.7 with ink on this M6. What costs is triangles. A really weak laptop isn't tested.

## 2. The pictures, measured
Cut out by hand, so give or take 4 points. *Edge* is how far it takes from black to plain colour, in percent of the body's height: hard is under 0.35, a short brush up to 1.2, a long one above that.

| | Rhino | Spider-Man, running | Venom in the rain | The old man by the fire [46] |
|---|---|---|---|---|
| Darker than L 15, lines included | 29 % | 45 % | 71 % | 0.2 % (people B) |
| Black shapes, and lines (darker than L 9, Venom L 3) | 15 and 8 % | 27 and 11 % | 40 and 5 % | lines only |
| How many shapes, the biggest | 14, 3.7 % of the body | one of 23 %, armpit, hip, down the far leg | 19, 12.7 % | none |
| How much of the black runs into the outline | 44 % | 92 % | 19 % | |
| Where it sits | 13 to 31 % of a part's length below its middle. Knee and shin 25 % black, fist and forearm 20, the rest 12 to 14 | the side turned away. Far leg 59 %, near thigh 37, chest and arms 26, feet 7, near shin 6, head 2 | the middle of every muscle, light left on both sides. Forearm 70 %, belly 63, head 32, hand 11 | under overlaps: a second flat tone of the same shape, shifted, hard edge |
| Edge hard, short, long | 66, 18, 17 % | 21, 38, 41 % | 41, 29, 30 % | the light has the ragged edge: teeth 1 to 3 % of his height, every 2 to 7 % |
| Colour right next to the black, then plain | #2e2e30, #464a4b | #411c2b, #4b2950 | #1a1525, #392b51 | shade is 0.58 to 0.75 of the light, turned 20 to 60 degrees to violet or deep red |

- **Our notes say 21 to 24 percent for the running Spider-Man.** The number hangs on where black starts: the same picture gives 23 percent darker than L 5 and 45 darker than L 15. So compare on one scale, and trust the places more than the percent.
- **Two kinds of black.** Rhino's and Spider-Man's is a shadow, away from a light above. Venom's faces us, with light from both sides. Our lamp fits the first kind.
- **The old man's line changes along its way:** navy #11152e, violet #3c253e, maroon #471e20, rust #924027 next to the fire, bright blue where the moon hits. From nothing to 0.9 % of his height, it breaks off completely, thickest where one thing lies over another. The cool edge is one to four loose strokes just inside the line, with ragged ends.

## 3. What others found out
- **By hand first.** Hades has the baked shading only as a guide and paints every black line on top [20], whole parts of a body in solid black with one bright edge [21]. Borderlands inks before it paints, with few straight lines and another line for every material [4]. Arcane paints light and dark into the skin [47], and an artist who rebuilt one of its heroines has a second painted face that says what may go dark [48]. Comic inkers place black late and on purpose, solid where no light gets to and strokes where some bounces in [38, 39], thin lines towards the light, a gap before the lit edge [40].
- **Three ways to make computed light obey.** Add a painted number to the angle of the light, point by point [9], which Guilty Gear does in the colour of its points [6]. Take the normals of a simpler shape [6, 37]. Or cast the shadow from simple stand-ins and blockers [8, 30].
- **A drawn edge.** Keep a shadow as the distance to its edge, blur that and cut it again: the shape gets simpler and the edge stays hard [8]. For a face, nine drawn shapes over half a turn become one sheet of thresholds [11, 36].
- **Holding still.** A pattern worked out fresh for every picture jumps, tied to a body it holds [23, 24]. A marker pattern that didn't know the surface looked right in stills and swam in motion [29]. Films draw their lines again in step with the animation [12, 42]. **I found nobody who writes about holding a moving lamp with some slack**, so that part is ours.
- **Everybody has their own light.** Guilty Gear, Hellboy and Obra Dinn all bend the light so you can see who it is [6, 19, 27, 45], and in Hellboy lights never add up, a place is black or lit [27].
- **Lines are as thick as the dark rim beside them**: thick on big round masses, thin on small or far ones, and one thickness all over looks mechanical [32, 33]. Three in four lines of one artist lie within a millimetre of another's, most of them on outer edges [14]. Lines inside belong where the surface bends most [16, 17]. The outer line is a copy turned inside out and pushed out, with its own width at every point, none in wrinkles and cuffs [5, 43]. Put them on by rule alone and they look wrong on a turning face [10].
- **In the dark lines turn light** [15], and MadWorld had two paints for everybody, one for lit places and one for dark ones [26].
- **What went wrong.** Gray didn't work [25] or was too much a third of the time [27], eyes got sore and enemies got lost [25] until the patterns were calmed down [26], feet drowned in black [27], edges worked out per triangle zigzag [29].
- **Colour.** Valve's shade turns cool and has a small red band where the light ends [13].

## 4. What we tried *(ours)*
Same body, same lamp, once round in 8 seconds with a hand that swings 3 cm. **Computed** is black by the plain rule. **A, the skin knows:** every point carries from where light can reach it, and the teeth of a dry brush. **B, drawn once:** the turned drawing, with A under it. A point on a standing body should change exactly twice in a lap, so 2 is perfect. *Quick* are points that change and change back within 0.4 seconds.

| Mannequin, 460 dots tall | Black inside (least to most) | Shapes, biggest | Changes a dot | Quick, dots a picture |
|---|---|---|---|---|
| Standing: computed | 20 % (13 to 27) | 7.9, 7 % | 1.98 | 3 |
| Standing: A | 18 % (10 to 22) | 7.1, 8 % | 1.94 | 2 |
| Standing: B | 28 % (11 to 30) | 6.5, 18 % | 2.06 | 9 |
| Walking, counted on the skin: computed | 21 % (13 to 32) | 8.4, 7 % | 4.36 | 92 |
| Walking: A | 19 % (9 to 27) | 7.1, 7 % | 3.75 | 53 |
| Walking: B, dial 0 | 29 % (9 to 38) | 5.9, 18 % | 3.84 | 67 |
| Walking: B, dial 0.2 | 20 % (8 to 30) | 6.7, 10 % | 3.89 | 53 |

The coat and the arm come out the same way: B has the fewest and biggest shapes, A is calmest. The one exception is the plain ball, where B's strokes sweep across the skin (40 quick dots, computed 12, A 2).

| The lamp stands, only the hand trembles: dots that change in a second | A | B |
|---|---|---|
| Black follows at once (computed: 357) | 462 | 364 |
| 4 degrees of slack, drawn again in jumps, at most 30 a second | 79 | 71 |
| 4 degrees, it slides after the lamp | 13 | 5 |
| **7 degrees, it slides** | **0** | **0** |

| Dial, average over a lap | -0.1 | 0 | 0.1 | 0.2 | 0.3 | 0.4 |
|---|---|---|---|---|---|---|
| B, darker than L 15, outline included | 40 % | 33 | 28 | **24, our two** | 21 | **16, owners** |
| B, only the black inside | 34 % | 27 | 22 | 18 | 15 | 10 |
| A, darker than L 15, outline included | 26 % | 22 | 20 | 18 | | |

Count this on a big picture. At 110 dots the outline alone makes 14 points, so nobody gets much under 20 there.

| Street gone dark, 110 dots: how much of a person's edge you can see against a wall of | L 5 | L 13 | L 21 | L 31 |
|---|---|---|---|---|
| Steps as today, no black, dark line | 98 % | 91 | 82 | 91 |
| Black inside, dark line | 76 % | 64 | 90 | 98 |
| Black inside, line light only towards the moon | 80 % | 70 | 90 | 98 |
| **Black inside, line light all round, brightest towards the moon** | **96 %** | **91** | **90** | **98** |

Less black didn't help there, only the line did. From L 21 up, people B's edge on the moon's side alone is enough. Black inside is 5 to 7 percent in the dark by itself. Our pen draws a bone-white edge towards the moon already, so that stays, and the quiet line for the rest is new.

**My pick: B on big round parts, A for everything else.** Close up B looks inked, and small it's the only one with one clear shape. If fresh eyes find it too loud, turn the dial or take A.

## 5. The recipe, step by step
R is the radius of the part a point sits on. Every border is cut hard, one dot wide.

**Once, when a body is built**
1. **From where light can reach.** Walk a lamp round the body, 16 places 1.7 m away, at 1.35 and at 2.05 m height. The body's own round shapes block it, not its triangles. Every point keeps the middle of all directions that reach it and how wide they open. Smooth that 8 times over the neighbours, or edges follow triangles.
2. **A plain normal**, the one of the egg or tube underneath, without folds. **The place on the part:** the angle round it, how far along, and R.
3. **Black for good:** where two or fewer of the 32 lamp places reach, all insides of sleeves and hems, the hem's edge, and deep folds. That gives under the hat, chin, armpit, under the hem and between the legs by itself.
4. **Width of the line:** 0.5 to 1.25, full from R = 13 cm, down to 0 in hollows.

**Once, for everybody**

5. **The drawings.** One shadow per kind of part (ball, limb, trunk, skirt, coat, hat), three versions each. Drawn as two edges in "how far along" and "degrees away from the light": light ends at 72 to 80 degrees, black starts between 80 and 132 and swings in a big S. Six or seven thin strokes where the brush lifts, shorter at both ends of a group. Cloth with real folds gets no strokes, its folds make the points. Kept as the distance to the edge, with smaller copies, so small strokes drop out by themselves far away.

**In every picture**

6. **The black has its own light, one per person.** It's on the lamp's side, at least 0.45 sideways and a little above, never straight in front or behind, so there's always some black and nobody is all black. It changes sides only when the lamp is 9 degrees past the middle. Without a lamp it's the moon.
7. **Slack.** Every main bone keeps its own direction, in its resting pose, so black sticks to the skin. The lamp may wander 7 degrees, then the direction slides after it, 9 radians a second at most. Lamp strength has three steps, full up to 2.3 m, half up to 3.3 m, and is stepped back only 25 cm further out. A new drawing flows in over 0.25 seconds.
8. **Flat steps:** light with one small brighter spot, shade, a cooler shade towards the moon, black. Where the light ends, **a burnt band** of R / 10, 4 to 12 mm. Its colour is people B's (halfway down, 19 to 25 degrees redder). Theirs covers 6 percent of a coat, ours less, so try it twice as wide.
9. **The black that follows:** the drawing, turned away from step 6's light. The skin's own black (step 1) takes over on small parts, in closed creases, and where the light points along an arm, because then the arm has no dark side.
10. **Folds:** real normal minus plain normal, times 0.4 to 0.6, and only where they differ by more than 0.06 to 0.22. Smaller bumps make crumbs.
11. **The dry brush**, only on parts without a drawing. It moves the border by up to 0.42 R, between 1 and 6 cm, less where the border is vague, or it tears holes.
12. **Drop shadow:** three looks towards the light in the depth picture. Something 2 to 7 cm off gives shade, 0.6 to 1.8 cm gives black.
13. **Cool strokes,** just inside the line on the side away from the lamp: 7 mm of gap, up to 8.5 mm wide, broken along the part, L 54. None on thin flat things like a brim, none on people under 250 dots.
14. **The outer line:** 0.42 percent of the body's height times step 4, up to 45 percent thinner towards the lamp, at least 1.3 dots. Navy in shade and maroon at the lamp are only my stand-ins, the colours are people B's.
15. **In the dark** (lamp under half strength) the outer line turns light wherever no other part of the body is behind it: L 73 towards the moon, a quiet L 41 violet elsewhere. Lines inside stay dark, cool strokes go.
16. **The dial** takes the same amount of black off everywhere, times R. Hands are at 1, never black, the head at 0.35.

**Faces, not built yet:** people B's three painted shades (lamp in front, behind, moon) that switch. If the switch jumps, nine drawn shapes in one sheet of thresholds [11, 36].

## 6. Where it goes in our renderer
- **The black is ink, not paint.** It goes on after the light, like the outline. On the teapot house painted black ends at L 15 under the lamp (team note, art B).
- **First pass:** steps 7 to 11 and black for good. The held directions fit into the bone texture, two more texels for each of about 16 main bones. Four small numbers of 4 bytes more per point (opening, plain normal, place, R with line width and black), so 0.1 MB for a body of 7,100 points. *Packed like this it isn't built, the test uses plain numbers.*
- **The pen:** drop shadow, cool strokes and the light line, because it has the depth picture already. It needs one bit that says "this is a person, a cool stroke may go here".
- **Sheets:** drawings 256 x 256 x 18, brush 512 x 512, together about 4.5 MB on the graphics chip, painted by code in 0.9 seconds. No picture files.
- **Baking** takes 1.3 seconds for 13,336 triangles and 0.4 for 4,302, on a busy M6. That belongs in the build or spread over idle moments, not in the start.

**What it costs.** Twenty bodies at 1280 x 720, outline copy and depth picture included:

| On the M6 | Today | Computed | A | B |
|---|---|---|---|---|
| 13,336 triangles each, 215 dots tall | 1.6 ms | 1.6 | 1.6 | 1.7 |
| The same, 400 dots tall | 1.6 ms | 1.7 | 1.8 | 2.0 |
| 4,302 triangles each, 215 dots tall | 1.0 ms | 1.0 | 1.1 | 1.1 |

An empty picture is 0.4 of that. Bones and held light add 0.07 ms of processor time. **With no graphics chip at all,** my stand-in for a very weak machine, 4,302 triangles each took 79 to 96 ms in one run and 90 to 170 in another, 13,336 took 175 to 281. Other agents were using the Mac, so I can't tell the ways apart there, only that triangles decide. People at the back need a light body.

## 7. What isn't good yet, and what nobody knows
- **Flaws I can see:** small burnt crumbs in the coat's folds, a dotted edge there with A, a black patch behind a lifted knee, strokes on the ball a bit too regular. A walking person has 6 to 7 black shapes, our notes want 3 to 5. All our black runs into the outline, in Rhino it's less than half. Islands in the middle of a form only come from folds or by hand.
- **Never tried:** a face, hair, real hands, patterned cloth, a cloak that flies. Our real people and the real renderer. The painted strips. **Two lamps at once**, and our two both carry one, in a colour they can change. Somebody running past at 6.5 m/s, the film has 4.
- **Next to the teapot house** nobody has seen it. And the painter gives people by a fire almost no black, while Mo wants more of it. So the first real person should be shown with dial 0.2 and with no black at all, in the lit street, in the dark and beside the house, and fresh agents should pick.
- **On a weak laptop** nobody has measured it.
- **How Treyarch really did it,** and where Okami's line comes from [22], I couldn't find out. Pages that rebuild the game's code I left alone.

## 8. Files
All in people C's copy, `~/Developer/unlit-try/people-c`, nothing in the game uses them: `dev/ink-shapes.ts` (bodies and baking), `dev/ink-drawn.ts` (drawings and brush), `dev/ink-paint.ts` (the paint), `dev/ink.ts` (light and slack), page `http://127.0.0.1:4172/dev/ink.html`. `node tools/people/ink.mjs <folder> <plan.json>` makes pictures and films, `ink-measure.mjs` the first table, `ink-more/` the next three, `ink-cost.mjs` the last one. All raw numbers: `ink-numbers.txt` next to the film.

## 9. Sources, all opened on December 21, 2026
(T2) a study, (T4) the makers themselves, (T5) an artist, a teacher or a report by somebody else.

1. [CBR, the makers of Ultimate Spider-Man](https://www.cbr.com/ultimate-gaming-bendis-busse-on-the-ultimate-spider-man-video-game/) (T5). No cartoon look, outer lines that vary, ink inside just as important.
2. [Shacknews, Ultimate Spider-Man preview](https://www.shacknews.com/article/38501/ultimate-spider-man-preview) (T5). Careful colours plus heavy black outlines.
3. [Ian Hosfeld, concept artist on it](https://ianhosfeld.com/ultimate-spider-man) (T4). Toon shaders and exaggerated bodies.
4. [80 Level, a gun in the Borderlands style](https://80.lv/articles/making-a-compact-gun-in-the-borderlands-style) (T5). Ink before paint, black in the shine too.
5. [Arc System Works, lecture on lines](https://www.docswell.com/s/ASW_Academy/5LVY67-GG-Toonline-Eng) (T4). Width at every point, 1 to 3 mm close and 7 to 10 far.
6. [Panupat, Guilty Gear taken apart](http://panupat3d.blogspot.com/2014/07/guilty-gear-xrd-part-1-model-shading.html) (T5). What sits in point colours and sheets, no computed own shadow.
7. [Motomura's talk, 2015](https://archive.org/details/GDC2015Motomura) (T4). Only the page, I didn't watch it.
8. [DeCoro and others, Stylized Shadows](https://pixl.cs.princeton.edu/gfx/pubs/DeCoro_2007_SS/index.php), 2007 (T2). Distance, blur, cut again.
9. [Todo and others, shading you can edit](https://www-ui.is.s.u-tokyo.ac.jp/~takeo/papers/todo_siggraph2007_shading.pdf), 2007 (T2). A painted number added to the light.
10. [fxguide, lines in Spider-Verse](https://www.fxguide.com/?p=246246) (T5). Curves on the skin, nudged for every angle.
11. [ASP, face shadow map](https://erichu33.github.io/ASPDocs/en/articles/face-shadow-map-creation-and-baking-workflow.html) (T5). Nine drawn shapes, one sheet.
12. [befores & afters, the inking team](https://beforesandafters.com/2023/06/28/this-was-the-first-cg-animated-movie-ive-ever-heard-of-that-actually-had-a-dedicated-inking-team/), 2023 (T5). Lines tied to a lamp fill its shadow.
13. [Valve, Team Fortress 2](https://www.cs.princeton.edu/courses/archive/fall07/cos597B/papers/mitchell-team-fortress.pdf), 2007 (T2). Cool shade, red band, strokes on the surface.
14. [Cole and others, where people draw lines](https://pixl.cs.princeton.edu/pubs/Cole_2008_WDP/index.php), 2008 (T2). How much artists agree.
15. [DeCarlo and Rusinkiewicz, highlight lines](https://gfx.cs.princeton.edu/pubs/DeCarlo_2007_HLF/highlights_npar07.pdf), 2007 (T2). Light lines inside black.
16. [Judd and others, apparent ridges](https://people.csail.mit.edu/tjudd/apparentridges.html) (T2). A line where the surface seems to bend most.
17. [DeCarlo and others, suggestive contours](https://pixl.cs.princeton.edu/pubs/DeCarlo_2003_SCF/index.php), 2003 (T2). Lines that would soon be outlines.
18. [dev.to, dots on a sphere](https://dev.to/arkacoc13/return-of-the-obra-dinn-spherical-mapped-dithering-for-a-1bpp-first-person-game-9h8) (T5). Weak, no word from the maker.
19. [PC Gamer, Lucas Pope](https://www.pcgamer.com/lucas-pope-on-the-challenge-of-creating-obra-dinns-1-bit-aesthetic) (T5). Faces are always lit from below.
20. [Game Developer, models in Hades](https://www.gamedeveloper.com/art/learn-how-supergiant-brought-i-hades-i-hand-painted-characters-to-life) (T5). Baked shading as a guide, ink by hand.
21. [Point'n Think, the art of Hades](https://www.pointnthink.fr/en/the-art-of-hades-en/) (T5). Whole parts black, one bright edge.
22. [Shmuplations, Okami](https://shmuplations.com/okami/) (T5). Nothing on technique.
23. [PlayStation Blog, Lucas Pope](https://blog.playstation.com/archive/2019/10/17/lucas-pope-on-return-of-the-obra-dinns-art-style), 2019 (T4). Being readable comes first.
24. [Alan Zucconi, dots tied to a sphere](https://www.alanzucconi.com/?p=10365) (T5). Why patterns jump.
25. [PlatinumGames, MadWorld](https://www.platinumgames.com/official-blog/article/997) (T4). Two tones, sore eyes, lost enemies.
26. [Computer Graphics World, MadWorld](https://www.cgw.com/Publications/CGW/2009/Volume-32-Issue-6-June-2009-/Its-a-Mad-Mad-Mad-MadWorld.aspx), 2009 (T5). Two paints for everybody.
27. [ComicBook, Hellboy Web of Wyrd](https://comicbook.com/gaming/news/how-hellboy-web-of-wyrd-recreated-mike-mignolas-signature-style/) (T5). Black or lit, a light of their own, feet stay visible.
28. [Engadget, MadWorld's looks](https://www.engadget.com/2009-02-17-the-black-and-white-evolution-of-madworlds-graphics.html), 2009 (T5). Only history.
29. [A student's Mignola shader](https://userpages.cs.umbc.edu/olano/class/635-07-2/chbrown1.pdf), 2007 (T2). What fails: swimming and zigzag.
30. [Tango, Hi-Fi RUSH](https://www.docswell.com/s/EpicGamesJapan/54QENW-UE_UF23T_TangoGameworks_1) (T4). Cheap shadows from capsules, shade colour per place.
31. [80 Level, Hi-Fi RUSH](https://80.lv/articles/the-making-of-hi-fi-rush-s-3d-toon-rendering-style) (T5). Overview.
32. [Goodwin and others, line thickness](https://www.dgp.toronto.edu/~todd/isophote/npar2007.pdf), 2007 (T2). As thick as the dark rim.
33. [Aaron Hertzmann, line thickness](https://aaronhertzmann.com/2021/05/19/how-to-draw-line-thickness.html), 2021 (T5). Thicker at the bottom, running out where it ends free.
34. [Kotaku, Guilty Gear and Dragon Ball](https://kotaku.com/breaking-down-the-animation-of-guilty-gear-and-dragonba-1836849279) (T5). Nothing on technique.
35. [Course on stylized rendering](https://stylized.realtimerendering.com) (T4). The list of talks, slides not opened.
36. [Sydian Andrew Chen, face shadows](https://sydianandrewchen.github.io/projects/3-stylized-facial-shadow-workflow) (T5). A sphere's normals for the face.
37. [Barla and others, X-Toon](https://maverick.inria.fr/Publications/2006/BTM06a/), 2006 (T2). Plain and real normals, blended by one number.
38. [Tom Richmond, inking](https://www.tomrichmond.com/inking-tutorial-part-ii/22/08/2006/), 2006 (T5). Black late, on purpose, in balance.
39. [Artwod, black fills](https://artwod.com/blog/how-to-use-black-fills-in-inking-when-to-fill-and-when-to-hatch) (T5). When solid, when strokes.
40. [Clip Studio, inking heroes](https://www.clipstudio.net/how-to-draw/archives/159080) (T5). Thin towards the light, strokes run into the black.
41. [DTF, Ultimate Spider-Man](https://dtf.ru/playstation/2178685-ultimate-spider-man-kak-perenesti-komiks-v-igru) (T5). Months for the shader, no detail.
42. [VFX Voice, Spider-Verse](https://vfxvoice.com/imageworks-artists-break-the-mold-to-create-an-alternate-spider-verse/) (T5). Between strobe and mush.
43. [three.js, OutlineEffect](https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/effects/OutlineEffect.js) (code). The turned-out copy, works with bones.
44. [Game Watch, the Guilty Gear talk](https://game.watch.impress.co.jp/docs/news/20150307_691725.html), 2015 (T5). Face shade set by hand.
45. [Famitsu, the same talk](https://www.famitsu.com/news/201503/08073525.html), 2015 (T5). Drawn shadows differ from computed ones.
46. [Jourdan Tuffan, old man by a fire](https://www.artstation.com/artwork/kNEVwd) (T4). Only looked at, up to four times its size.
47. [RedShark, Arcane](https://www.redsharknews.com/why-netflixs-arcane-looks-so-good-how-fortiche-ramped-up-the-animation-pipeline) (T5). Light and dark painted into the skin.
48. [80 Level, Vi](https://80.lv/articles/creating-arcane-s-vi-based-on-2d-concept-with-zbrush-maya-substance-3d-marmoset) (T5). An artist's own version, not the studio's. A second face colour decides what goes dark.
49. [80 Level, Ekko](https://80.lv/articles/learn-how-to-recreate-arcane-s-ekko-with-substance-3d-blender) (T5). An artist's own version too. Dark first, big strokes first, one still picture.
