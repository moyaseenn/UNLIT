# Learning the maths so that it stays

Written December 21, 2026. Numbers in square brackets point to Sources. "Mine" marks a design conclusion that no study tested. The shared web search allowance ran out partway, so the gaps are named at the end of Findings.

## What UNLIT should do

- **H1 · Build a hand mode, the slate, beside the code editor.** The player picks the move, writes every number and presses Enter once per line. The game judges each line, never only the last one. Why: tutors that respond to each step averaged 0.76 SD over no tutoring (28 comparisons), those that respond only to the final answer 0.31 (165). Head to head it was 0.40, from only 2 comparisons [9]. Evidence: medium.
- **H2 · A machine never does a sum the player hasn't mastered.** The well-known row reducer lets the learner choose the move and then does the arithmetic itself [35]. The slate must not. Choosing the move and doing the arithmetic are two skills, tracked apart. Evidence: weak (mine, from the client's bar).
- **H3 · A wrong line stops at that line.** Mark the line, then the cell if they ask, then name the slip as a question. Never fill in the number. Fade the help: marked line, then "something here doesn't balance" at the end, then silence. Why: Proof Blocks also says only which line fails, so that the answer isn't given away [15]. Evidence: medium for step feedback, weak for this fade.
- **H4 · Make every hand board on purpose, never at random.** Work backwards from the answer so all steps are whole numbers. My simulation: 99.6% of random 3 by 4 boards with entries from -6 to 6 run into fractions, and boards built backwards never do, though 43% of those hold a number over 20 and should be thrown away. Fractions then get their own boards. Evidence: medium (own calculation, no learning test).
- **H5 · Full example first, then half-finished, then bare, whenever a hand method has more than about three steps.** Show one complete, correct run they step through, then one with lines missing, then their own. Why: worked examples g = 0.48 (55 studies, 181 effects), and correct ones alone beat wrong ones or a mix [10]. Evidence: strong.
- **H6 · Broken work comes second.** Once a method succeeds twice, a moth hides one wrong line in finished work, and the player finds it, fixes it and says what went wrong. Why: with 390 pupils this was no better on the first test's scores but better a week later, d = 0.33. They liked it less, d = 0.21, so the moth has to carry the fun [11]. Evidence: medium.
- **H7 · Never two jobs in a row that need the same method, once each has worked alone about twice.** The owner states a wish and the player decides whether it is a span, a solve, a projection or an eigenvector question. Why: 54 classes, 787 pupils, 61% against 38% a month after the last practice, d = 0.83 [5][6]. Students rate mixed work as harder and think they learn less from it [7]. It also took more time. Evidence: strong.
- **H8 · Ground first.** Before arrows, check by doing, and teach what's missing: numbers below zero as moves, "minus a minus", fractions, a grid with two axes, a letter for an unknown, squares and roots, reading a function. Before Dawnwick add exponents, e and log. Why: Math Academy spends 357 topics (Foundations I) and about 360 (II) before its matrix work in III [48]–[50]. Evidence: medium.
- **H9 · Arrows, reach, mirrors, product, area, and only then systems.** Teach "where do one step right and one step up land" before any row-times-column rule, and matrix product as "first this mirror, then that one". 3Blue1Brown and Brilliant both do this [38][39][43]. MIT and Math Academy start with elimination [36][46], and I found no study that compares them. Evidence: weak to medium.
- **H10 · Every idea in four forms, and the player makes the crossing.** Picture, numbers, letters, and a sentence in the town. Given one, produce another: draw the arrow from the matrix, write the matrix from the picture. Why: in 42 second-year students, 14 couldn't start a question linking a picture to eigenvectors and only 6 explained it. Of 14 right on another item, 13 used algebra alone [2]. Switching forms is a central known difficulty [1]. Evidence: medium.
- **H11 · Pictures are explicit and then outgrown.** Say "this arrow stands for [2, 1]". After the 2D picture, do the same job in 4 numbers where no picture exists. Why: geometry stops at three dimensions, and some students take the picture for the thing itself [1]. Evidence: medium.
- **H12 · Fade from town to drawing to bare symbols, and end bare every time.** Don't treat the fade as magic: results are mixed, it matched or beat others in some studies and lost in others, and one algebra gain was gone after a month [16][17]. The last returns use naked matrices with no town around them. Evidence: medium.
- **H13 · Animate only the change, then freeze.** Show the grid shearing under the player's control, stop, leave the "before" as a dashed ghost, and ask on the still picture. Why: animation beats stills by g = 0.23 overall [19], by 0.65 when a complex change is the thing to learn, by 0.04 when it isn't. For layout, one still won, d = 1.30 [20]. Evidence: strong.
- **H14 · Commit before you see.** No live preview line once the first arrow floor is done. Predict where it lands, write it, then run. Why: players of a real vector game began by mashing buttons, and its designers take the preview away at level 2 for that reason [27]. Evidence: weak (5 interviews).
- **H15 · Eigenvectors have five floors, and the identity gets its own.** Which arrows don't turn. Av = kv. Then kv = (kI)v. Then (A - kI)v = 0. Then det = 0, roots, and an arrow for each root, checked by multiplying. Why: the jump from Ax = kx to (A - kI)x = 0 is where many got lost, and they couldn't say where the I came from [2]. Evidence: medium.
- **H16 · Counting before chance.** Bayes starts as 1,000 lit windows, coloured and counted. Keep the player's own work in counts, then rewrite as fractions, then symbols. Why: 24% solve it in counts against 4% in probabilities. Yet 49% turned the counts back into probabilities, and in the problem where that was reported 9% of those were right against 61% who kept counting [24]. Evidence: strong for counts, medium for the fade.
- **H17 · A slope is how fast right now, not "add this much next step".** Drag two points closer and watch the ratio settle. Use steps of 0.1 and 0.01, never only 1. Then one slope, then two directions at once, then a list of slopes, then the step downhill [41]. Why: students who read a rate as an amount to add per whole step struggle with the instant one [26]. Evidence: medium.
- **H18 · Proof in two moves.** First order the lines of a true argument, with one false line among them, then write it on an empty slate and answer a doubter. Why: ordering lines taught induction as well as writing did (35.0 against 33.4 points gained, a week later) in 11 minutes instead of 43 [14]. Ordering is practice only, since the client bars picking for proof. Evidence: medium.
- **H19 · Teach "why is this line allowed?" once, then use it sparingly.** A 15-minute lesson in explaining each line of a proof gave d = 0.41 at once and 0.35 twenty days later [13]. But prompts bolted onto worked examples lowered their benefit [10], and long-term evidence is limited [12]. So one "why" per climb, on the line that carries the idea. Evidence: medium.
- **H20 · Typed cells, arrow keys, a drawn number pad for the mouse, no handwriting recognition.** With 55 pupils, handwriting and typing taught the same, and writing with a mouse made performance worse [21]. Real paper is welcome: they work there and type every line. Evidence: medium, small sample.
- **H21 · Bring hand skills back in short bursts, spaced.** Spacing in maths g = 0.28, and 0.24 inside real courses [8]. About 13 minutes a week of vector practice gave over 1 SD that held for 2 months [22], but algebra drills in a later study beat the control group by nothing [23]. Drill only what the player really lacks. Evidence: strong for spacing, mixed for drills.
- **H22 · The end of linear algebra is a blank slate, weeks later.** A new problem that needs three or more methods, no code, every line written, then a second one built in Python, then teaching it. The two must agree, and the player explains it when they don't. Evidence: weak (mine, from the client's bar).

## Where the evidence argues against the current design

1. **"A floor is an opener you play, then Write" (A building).** Everything ends in code. All 32 Starwick buildings ask for Python functions and none asks for a worked line, so the client's "by hand with no code" can't be reached. Add the slate as a second kind of Write, and make hand first and code second for products, reduction, inverse, determinant, projection and eigenvectors. The code then replaces a chore they already understand.
2. **"The opener decides the help" (A building).** A beginner can't predict their way into row reduction. Missing a guess and then getting pieces is fine for one-line ideas. For a method with more than about three steps, the full correct example comes first for everyone who hasn't shown it (H5). The design keeps it as rung four of the help.
3. **"The answer's shape … always scaled so the climb is possible".** Fine in Saltwick, wrong in Starwick. If a picture is squeezed to fit, an arrow that didn't turn seems to turn, right angles stop being right, and area 3 isn't area 3. In Starwick use one square grid with equal axes and a zoom that changes both together. Choose the numbers so the climb works.
4. **"New in your hands: pick an arrow, go exactly there" (the islands table).** Good, but picking from arrows allows button mashing (H14). Let the player write the amounts, commit, then fly. Some goals must be impossible, so "you can't get there, and here's why" is an answer.
5. **The road, src/content/path.ts, Starwick.** Matrix times vector and matrix times matrix sit in The Compass, and the idea that a matrix is known from where two steps land (`maps`) comes two districts later. Move `maps` right after `vectors` and before `matvec`, with `determinant` after `multiply`. `spaces` can then start as "what can these two arrows reach".
6. **Nothing stands before `rates`.** No Starwick building is about numbers below zero, fractions, the grid itself, or a letter for an unknown, and no building anywhere in the town uses a logarithm or e. Add a short quay district, skippable by doing it once (H8).
7. **The eigenvector buildings skip the method.** They test a given arrow, take a given note off the slant, and get the second note from the sum of the diagonal. The words determinant and polynomial appear in none of them, though the old deck had the characteristic polynomial. By hand, the player has to find the numbers themselves (H15).
8. **"Anyone may sail anywhere at any time" and the build order.** Dawnwick and Foxwick are being built before Starwick, but they lean on arrows, matrix products, slopes and chance. Build that slice of maths together with them. Sailing stays free, but a building that needs a missing idea sends the player to a short floor for that idea first, or it breaks "never make anyone write what the game hasn't taught".
9. **"Three returns per building, each a different job".** Good, and spacing supports it. Add two things for maths: a return can also be a hand job, and neighbours in one session never share a method (H7).
10. **Leap's three planks, and Carry's guesses.** Keep them as openers. They must never count as knowing. Only written lines and written code do.
11. **32 lessons.** MIT budgets about 150 hours for this course [36], and Math Academy splits its version into 181 topics [46]. Missing or thin against those: LU, full four subspaces, change of basis, making three or more directions square (two are covered), complex eigenvalues, symmetric matrices, SVD by hand on a 2 by 2, and any proof.

## Findings

### What is hard about linear algebra
Students describe landing on another planet: too many new definitions with no link to what they know [1]. Researchers separate three languages (abstract, algebraic, geometric) and find that teachers switch between them without saying so [1]. A 2023 review of 37 papers names abstraction and formalism as the factors cited most [4]. The older pattern is that solving systems and multiplying matrices go fine, while subspaces, span and independence don't [3]. Students can state the rank theorem and still rarely use it to notice that their own answer is impossible [1]. So teach checking as a habit: put the answer back in, count pivots plus free columns, compare with the picture.

Adding geometry isn't enough by itself. Courses that opened with it had trouble when the picture was limited to three dimensions or when lines off the origin were confused with subspaces. The review's advice is to use it with the link made explicit [1]. Rank as a central thread, with ideas revisited several times over the year, had positive internal results but no controlled comparison [1].

### What the best courses do
| Source | Order | Worth taking |
|---|---|---|
| 3Blue1Brown [38][39][40] | arrows, span, maps, product as composition, then determinant, inverse, eigen | meaning before formula, associativity proved by "same three moves in the same order" |
| Brilliant [42][43] | sums, opposites, combinations, basis steps, transformations, product, composition, determinant, inverse, systems last | very small jumps, many "which picture?" moments |
| Georgia Tech ILA [32][33][34] | systems and row reduction, then their geometry, transformations before products, determinant, eigen, orthogonality | three questions hold the whole course: Ax = b, Ax = kx, Ax nearly b. Over 140 demos |
| MIT 18.06 [36][37] | elimination and four subspaces, least squares, determinant, eigen, SVD. Strang's 2020 version puts column space before elimination | columns first, one big picture |
| Math Academy [44]–[50] | sets, vectors, determinants and elimination, spaces, maps, diagonalising, projections, SVD | three or four small stages a topic, each with an example and then problems, prerequisites by stage, mixed spaced review |

The Georgia Tech three questions fit the town well: "can we get exactly there", "what doesn't turn", "how near can we get". The Magic Carpet Ride task, two ways of travelling with a place you must reach, is a well-used classroom opening for span [27][29], but use our own story and numbers. I found no measured comparison of it with ordinary teaching.

### A tested relative, and how much to expect
From Here to There, a game where pupils move algebra symbols and an illegal move just shakes, beat online problem sets with hints by g = 0.16 after about 2 hours (475 pupils) [30], and by 0.14 with 1,119 pupils over nine half-hour sessions [31]. That's real and small. The gain comes from doing legal steps, and the choice of input won't carry the course.

### The slate, specified (mine, built on H1 to H4 and H20)
- **Line grammar.** A row move is `r2 - 3 r1`, `r2 / 4` or `r1 <> r3`. By mouse, drag one row onto another and write the amount. Then the player writes the new row. Arrow keys and Tab move between cells, `-` and `/` work inside a cell, Enter commits. Numbers are exact fractions, never decimals, so 0.3333 is refused kindly and 1/3 passes.
- **Judge.** Parse the move, check it's legal, apply it exactly, compare all cells. Any legal move is accepted, also a useless one, because it's true. Any right route ends well, so never compare with one stored route. Say nothing about efficiency until they've finished, then offer "same answer in fewer lines?" as an extra.
- **Naming the slip.** Run a small table of known slips on the same row and compare: added instead of took away, took away once and not k times, the minus the wrong way round, forgot the last column, minus a minus in one place, used the wrong row. In 20,000 random rows, each of these gave a wrong row that differs from the right one at least 91% of the time, and four of the six were never confused with another on the list. Reject the few boards where a slip would pass unseen. If no slip fits, say only "this number and this move don't agree".
- **Light as the check.** Each equation is a beam. A legal move swings a beam about the crossing point, and the crossing stays put. A slip makes the beam miss it, which the player can see. This works in two unknowns. From three on, the row alone carries it, as H11 asks.
- **Size.** A backwards-built 3 by 4 board takes about 5 row moves and 15 written numbers. That's a short climb. Don't go past 3 by 4 by hand.
- **Matrix product.** Touch a cell, write `2*3 + 1*-4`, then `2`. Slips: row and column swapped, order of the two matrices swapped, cell by cell product. After five good ones, only the result per cell.
- **Eigenvectors.** Write A - kI, the polynomial's three numbers, the two roots, then for each root the reduced row and any arrow on the line. Accept every non-zero multiple. Slips: k taken off every cell, the zero arrow, the sign of a root, arrows swapped between roots. The final check is the player's own Av. Build A from whole-number P with determinant 1, and drop boards with entries over 20 (about a third in my run).
- **Proofs.** Line order is checked by which lines depend on which, so all valid orders pass, and each false line must be false on its own [15]. Then the written version: statements in a small grammar, such as `A(u + v) = Au + Av`, each with the rule it uses in the player's words. The game can check the statement exactly. It can't fully judge free prose offline, so the doubter asks about one line, and the reply is checked by a new case the player has to work out. Start with these: solutions of Ax = 0 stay solutions when added, order matters in products (one counterexample), undoing two moves reverses the order, the miss is at right angles to the line, arrows for different numbers can't share a line.
- **Fading.** 1 watch one run. 2 write the numbers, moves given. 3 choose moves, write numbers. 4 a slip shows only at the end, and they hunt for it. 5 blank slate, in a job that never names the method. A missed line steps back one stage for that skill only.

### Probability
Whole numbers inside one crowd, pictures of every member, and practice all help [25]. The design's wall of windows is the right picture. People drift back to percentages by habit [24], so the first two Bayes jobs should ask for counts as answers. Then the same job in fractions with the windows still lit, then with the windows dark.

### Slopes and gradients
Yu's interviews show students who can estimate with a rate and still think in completed one-unit chunks [26]. The Sled Run already uses "how much it rises per metre, one metre left to one metre right", which is the chunk idea. Follow it at once with half a metre and a tenth, and let the player see what the number settles to. For many inputs, 3Blue1Brown goes from one slope to a direction to a vector [41]. Give two-dial hills a hand job: nudge one dial, write the slope, nudge the other, write the slope, write the step. That is also backpropagation's first line.

### Tension worth knowing
The worked-example review says correct examples alone do best [10]. The erroneous-example trial shows a later gain [11]. They fit if order is the key: correct first, broken second. Nobody has tested exactly that order here. A federal algebra guide rates solved problems and structure as minimal evidence, and choosing between strategies as moderate [51], which backs H7 more than H5 for algebra.

### Gaps
I found no controlled study of a browser row-reduction trainer that checks each arithmetic step, no trustworthy count of how often each elimination slip occurs, and no trial of geometry-first against elimination-first with beginners. A 30-pupil vector study found no difference between starting concrete and starting one step up [18]. A Nigerian field trial reportedly found mixing helped at first and not at year's end, but its page refused to open [53]. All of this needs watching a real beginner.

## Sources

1. Dorier, Teaching Linear Algebra at University · https://arxiv.org/pdf/math/0305018 · 2002 · (T2) · opened
2. Stewart and Thomas, Student Thinking about Eigenvalues and Eigenvectors · https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2006%20Annual%20CP/RP562006%20Stewart%20Thomas.pdf · 2006 · (T2) · opened
3. University of Maryland physics education group, Literature Review: Student Understanding in Linear Algebra · https://physics.umd.edu/perg/math/linalg.htm · undated · (T5) · opened
4. Piñón Jiménez and Córdova Esparza, Systematic Review: Learning Difficulties and Teaching Strategies in Linear Algebra · https://ceur-ws.org/Vol-3691/paper32.pdf · 2023 · (T2) · opened
5. Rohrer, Dedrick, Hartwig and Cheung, A Randomized Controlled Trial of Interleaved Mathematics Practice · https://www.gwern.net/doc/psychology/spaced-repetition/2019-rohrer.pdf · 2020 · (T2) · opened
6. What Works Clearinghouse review of [5] · https://ies.ed.gov/ncee/wwc/Study/88770 · (T1) · opened
7. Samani and Pan, Interleaved practice enhances memory and problem-solving ability in undergraduate physics · https://pmc.ncbi.nlm.nih.gov/articles/PMC8589969 · 2021 · (T2) · opened
8. Murray, Horner and Göbel, Meta-analytic Review of Spacing and Retrieval Practice for Mathematics Learning · https://link.springer.com/article/10.1007/s10648-025-10035-1 · 2025 · (T2) · opened (abstract and preview)
9. VanLehn, talk slides with the full comparison table of his 2011 review of tutoring · https://www.nectec.or.th/icce2011/speakers/ICCE2011_kurt_20111117.pdf · 2011 · (T5) · opened (slides, not the paper)
10. Barbieri and colleagues, A Meta-analysis of the Worked Examples Effect on Mathematics Performance · https://link.springer.com/article/10.1007/s10648-023-09745-1 · 2023 · (T2) · opened (abstract and preview)
11. McLaren, Adams and Mayer, Delayed Learning Effects with Erroneous Examples · http://www.cs.cmu.edu/%7Ebmclaren/pubs/McLarenAdamsMayer-DelayedLearningWithErrEx-IJAIED2015.pdf · 2015 · (T2) · opened
12. Rittle-Johnson, Loehr and Durkin, Promoting self-explanation to improve mathematics learning · https://link.springer.com/article/10.1007/s11858-017-0834-z · 2017 · (T2) · opened (abstract and preview)
13. Hodds, Alcock and Inglis, Self-Explanation Training Improves Proof Comprehension · https://mjinglis.github.io/files/JRME_SelfExpl_Paper.pdf · 2014 · (T2) · opened
14. Poulsen and colleagues, Efficiency of Learning from Proof Blocks Versus Writing Proofs · https://arxiv.org/pdf/2211.09609 · 2022 · (T2) · opened
15. Poulsen and colleagues, Proof Blocks: Autogradable Scaffolding Activities · https://arxiv.org/pdf/2106.11032 · 2022 · (T2) · opened
16. Fyfe and Nathan, Making "Concreteness Fading" More Concrete · https://scholarworks.iu.edu/iuswrrest/api/core/bitstreams/2c814639-f4c7-4091-a6eb-5e6e834bc546/content · 2018 · (T2) · opened
17. Kokkonen and Schalk, One Instructional Sequence Fits all? · https://link.springer.com/article/10.1007/s10648-020-09581-7 · 2020 · (T2) · opened (first part)
18. Volodin and colleagues, Going Down the Abstraction Stream: Vector Instruction · https://arxiv.org/pdf/2504.14562 · 2025 · (T5, preprint) · opened
19. Berney and Bétrancourt, Does animation enhance learning? A meta-analysis · https://access.archive-ouverte.unige.ch/access/metadata/75bf6876-cb91-4e2c-8ac6-9d0767449449/download · 2016 · (T2) · opened
20. When learning from animations is more successful than learning from static pictures: learning the specifics of change · https://link.springer.com/article/10.1007/s11251-021-09541-w · 2021 · (T2) · opened (first part)
21. de Morais and Jaques, Does Handwriting Impact Learning on Math Tutoring Systems? · https://infedu.vu.lt/journal/INFEDU/article/694/file/pdf · 2022 · (T2) · opened
22. Mikula and Heckler, mastery practice for vector skills, Phys. Rev. Phys. Educ. Res. 13, 010122 · https://journals.aps.org/prper/abstract/10.1103/PhysRevPhysEducRes.13.010122 · 2017 · (T2) · opened (abstract)
23. Liu, Moni Prakash and Heckler, The effectiveness of mastery practice on algebra and other physics skills · https://par.nsf.gov/biblio/10643263 · 2025 · (T2) · opened (abstract)
24. Weber, Binder and Krauss, Why Can Only 24% Solve Bayesian Reasoning Problems in Natural Frequencies · https://pmc.ncbi.nlm.nih.gov/articles/PMC6194348/ · 2018 · (T2) · opened (reports McDowell and Jacobs 2017)
25. Brase and Hill, Good fences make for good neighbors but bad science · https://pmc.ncbi.nlm.nih.gov/articles/PMC4379735 · 2015 · (T2) · opened
26. Yu, Extending the covariation framework: rate of change · https://par.nsf.gov/servlets/purl/10616864 · 2024 · (T2) · opened
27. Mauntel, Levine, Plaxco and Zandieh, Get That Basket! Student Strategies in Vector Unknown · https://par.nsf.gov//servlets/purl/10287266 · 2020 · (T2) · opened
28. Bettersworth, Smith and Zandieh, Digital Games in Inquiry-Oriented Linear Algebra · https://par.nsf.gov/servlets/purl/10346130 · about 2022 · (T2) · opened
29. Inquiry-Oriented Linear Algebra, course materials · https://iola.math.vt.edu/ · (T1) · opened
30. Chan and colleagues, From Here to There! improves understanding of equivalence · https://par.nsf.gov/servlets/purl/10443581 · about 2022 · (T2) · opened
31. Evidence for ESSA, From Here to There! · https://evidenceforessa.org/?p=2055 · (T5) · opened
32. Margalit and Rabinoff, Interactive Linear Algebra, overview · https://textbooks.math.gatech.edu/ila/overview.html · (T1) · opened
33. Same, Row Reduction · https://textbooks.math.gatech.edu/ila/row-reduction.html · (T1) · opened
34. Same, Matrix Transformations · https://textbooks.math.gatech.edu/ila/matrix-transformations.html · (T1) · opened
35. Same, interactive row reducer · https://textbooks.math.gatech.edu/ila/demos/rrinter.html · (T1) · opened
36. MIT 18.06SC syllabus · https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/pages/syllabus/ · 2011 · (T1) · opened
37. Strang, A 2020 Vision of Linear Algebra · https://ocw.mit.edu/courses/res-18-010-a-2020-vision-of-linear-algebra-spring-2020/ · 2020 · (T1) · opened
38. 3Blue1Brown, Linear transformations and matrices · https://www.3blue1brown.com/lessons/linear-transformations · 2016 · (T5) · opened
39. 3Blue1Brown, Matrix multiplication as composition · https://www.3blue1brown.com/lessons/matrix-multiplication · 2016 · (T5) · opened
40. 3Blue1Brown, Eigenvectors and eigenvalues · https://www.3blue1brown.com/lessons/eigenvalues · 2016 · (T5) · opened
41. 3Blue1Brown, Gradient descent · https://www.3blue1brown.com/lessons/gradient-descent · 2017 · (T5) · opened
42. Brilliant, Vectors · https://brilliant.org/courses/vectors/ · (T1) · opened
43. Brilliant, Matrices · https://brilliant.org/courses/matrices/ · (T1) · opened
44. Math Academy, pedagogy · https://mathacademy.com/pedagogy · (T1) · opened
45. Skycak, How Math Academy Creates its Knowledge Graph · https://justinmath.com/how-math-academy-creates-its-knowledge-graph/ · (T5) · opened
46. Math Academy, Linear Algebra outline · https://mathacademy.com/courses/linear-algebra · (T1) · opened
47. Math Academy, Mathematics for Machine Learning outline · https://mathacademy.com/courses/mathematics-for-machine-learning · (T1) · opened
48. Math Academy, Mathematical Foundations I · https://mathacademy.com/courses/mathematical-foundations-i · (T1) · opened
49. Math Academy, Mathematical Foundations II · https://mathacademy.com/courses/mathematical-foundations-ii · (T1) · opened
50. Math Academy, Mathematical Foundations III · https://mathacademy.com/courses/mathematical-foundations-iii · (T1) · opened
51. What Works Clearinghouse, Teaching Strategies for Improving Algebra Knowledge · https://ies.ed.gov/ncee/wwc/PracticeGuide/20 · 2015, revised 2019 · (T1) · opened
52. Stewart, Andrews-Larson and Zandieh, Linear algebra teaching and learning: themes from recent research · https://dx.doi.org/10.1007/s11858-019-01029-9 · 2019 · (T2) · not opened
53. Interleaved practice field experiment in Nigerian primary schools · https://nber.org/system/files/working_papers/w31853/w31853.pdf · 2023 · (T2) · not opened (refused)
54. McNeil and Fyfe, "Concreteness fading" promotes transfer of mathematical knowledge · https://doi.org/10.1016/j.learninstruc.2012.05.001 · 2012 · (T2) · not opened (read through [16])
55. McDowell and Jacobs, meta-analysis of natural frequencies · 2017 · (T2) · not opened (read through [24])
