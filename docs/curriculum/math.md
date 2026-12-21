# MATH 80 · Starwick · the map

The map itself is `src/content/skills/math.ts`, and this page only says what it looks like and why. 9 streets, 57 houses (1 stays, 31 grow, 25 are new), 297 skills, 9 builds from 45 to 155 lines, 8 finals from 140 to 250 lines plus a half on the slate. Check it with `node tools/skills/check.mts math`. **New** houses are bold, + means ours has to teach more.

## The streets

| Street | Houses in order | Build at the end (lines) |
|---|---|---|
| 1 The Compass | vectors+ shape maps+ matvec+ dot+ **signs** | The Kite Post (45) |
| 2 The Lattice | rates+ rows+ systems+ reduction+ eliminate+ nullspace+ | The Slip Reader (65) |
| 3 The Glassworks | spaces+ **argue** **independent** **subspace** rank+ **abstract** | The Button Box (80) |
| 4 The Mirrors | **gallery** multiply+ **algebra** octave+ **oneone** | The Crystal (90) |
| 5 The Painters' Yard | determinant+ **cofactor** inverse+ **equivalent** **lu** **change** | The Straightener (100) |
| 6 The Weather Station | rates-of-change+ **chain** **gradient** descent+ spread+ chance+ **given** **bell** | The Learning Catapult (110) |
| 7 The Tuning Rooms | eigen+ **notes** eigenspace+ diagonal+ **herds** markov+ **spin** | The Pond That Lives On (120) |
| 8 The Plumb Line | projection+ orthogonal+ **nearest** **four** fit+ curves+ | The Tide Clock (135) |
| 9 The Orrery | **waves** fourier+ **symmetric** **svd** compress+ pca+ **shaky** | The Moth Album (155) |

Finals, weeks later, one half on the slate and one from an empty file: Nothing May Be Lost (exact mixing), The Ferry in the Current (steering), The Heights of the Six Wicks (contradicting notes), Who Started It? (chains and clues), The Voice of the Drowned Bell (waves), The Glass Theatre (space), The Burnt Curtain (layers), Which Lamp Goes Out Tonight? (slopes and chance). They use 192 of the 297 skills by name and stand on all of them.

## What is new, and why

- **A hand half for almost everything.** All 32 houses asked for Python only. Now 272 skills are worked on the slate too, and 37 are proofs or a "why is that so". The slate is described in `docs/research/maths.md`, H1 to H6.
- **Two houses for what every course takes for granted.** The Chart Engraver (`math-signs`) teaches the shorthand of maths books, x₂, Σ, R³, {x in R² : …}, T: R³ → R². The Doubter’s Bench (`math-argue`) teaches what a proof is, before the first one is asked for. Britton and Henderson, as reported by [Wawro, Sweeney and Rabin](https://www.sci.sdsu.edu/crmse/msed/papers/wawro_sweeney_rabin_2011.pdf), found that many difficulties with subspaces came from reading the symbols, and that students picked particular arrows instead of any arrow.
- **Arrows and maps before systems, the product as "first this, then that".** Drake starts with systems. Players see what a matrix does before they reduce one. I found no study that compares the two orders, so this is a choice, not a finding.
- **The big gaps closed:** independence, subspaces, strange vector spaces, one-to-one and onto, big determinants, the twelve facts, change of basis, finding eigenvalues by hand, Fibonacci's rule, nearest point in a sheet, functions as arrows (Drake's second project).
- **What Drake leaves out and top schools don't:** LU, row moves as matrices, weighing careful notes, waves that look alike, cross product, four rooms, QR, eigenvalues with an i, x' = Ax, symmetric tables, bowls and saddles, SVD, shaky systems, PageRank.
- **The Weather Station is a street of its own** for Dawnwick and Foxwick. It needs only houses of The Compass from Starwick, so nobody has to climb five streets to get to a slope.
- **Eigenvectors get a step of their own for where the I in A - kI comes from.** 13 of 42 students in [Stewart and Thomas](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2006%20Annual%20CP/RP562006%20Stewart%20Thomas.pdf) did not know, and 7 thought eigenvectors must be independent.
- **Left out on purpose**, with the reason in `topics`: the permutation formula, Hermitian matrices, Jordan form as a method, Lagrange multipliers, Axler's second-course topics.

## Tried out

- **Length.** Reference answers for five builds and one final were written in plain Python: Kite Post 50 lines, Slip Reader 59, Crystal 48, Straightener 56, Moth Album 102, Foundry 108 (without blank lines, before Crystal, Straightener and Moth Album got more to do). The first estimates were up to twice as high, so all numbers in the map were set from these. Bigger numbers would not have been bigger programs.
- **The game stops a program after 2,000,000 lines or 4 seconds** (`src/engine/python/limits.py`), and a sum over a list counts once for each number in it. Counted with the game's own meter: Moth Album 454,000, Burnt Curtain (10 by 14, up to 3 layers) 680,000. The rumour with ten people and 200 runs came to 2.47 million and the lamps with a year of notes and 300 steps to 2.27 million, so both would have been stopped. Their jobs are smaller now: eight people and a hundred runs, three hundred notes and a thousand nights. That comes to about 700,000 and 1.2 million.
- **Repaired jobs.** The ferry and the pond asked for the turning of a 4 by 4 matrix, which nobody teaches here, now each is made of blocks of 2 by 2. The rings, the shaken notes and the weights in the survey, the by-parts sum in the bell and the slope of 1 over x in the lamps were needed and taught nowhere.

## Where to find a topic

| Topic | Houses |
|---|---|
| Systems, matrices, row moves, echelon forms, pivots, how many answers | rates rows systems reduction eliminate |
| Ax = 0, parametric form, particular plus homogeneous | nullspace |
| Reading the notation, writing and judging proofs | signs argue equivalent |
| Vectors, combinations, span, Ax = b for every b | vectors matvec spaces |
| Independence, dependence at a glance | independent |
| Linear transformations, domain, image, their matrices | maps oneone |
| Geometry of 2 by 2, 3D, sliding with a row of ones | gallery |
| Injective, surjective, bijective, kernel, image | oneone |
| Products, powers, transpose, false rules, blocks | multiply algebra |
| Octave | octave |
| Inverses, Invertible Matrix Theorem | inverse equivalent |
| Determinants, cofactors, area, cross product, Cramer | determinant cofactor lu |
| Null space, column space, subspaces, four subspaces | subspace four |
| General vector spaces, polynomials, functions | abstract waves |
| Basis, dimension, rank and nullity, change of basis, similar | rank change |
| Eigenvalues, characteristic equation, multiplicities | eigen notes eigenspace |
| Diagonalization, powers, recurrences, dynamical systems | diagonal herds |
| Markov chains, PageRank, power method | markov herds |
| Complex eigenvalues, x' = Ax | spin |
| Dot product, length, angle, planes | dot systems |
| Projection, orthogonal bases, Gram-Schmidt, QR | projection orthogonal nearest |
| Least squares, several inputs, exponential trend, overfitting | fit curves |
| Inner products on functions, Fourier (project 2) | waves fourier rates-of-change chain |
| Row moves as matrices, LU, cost, conditioning, pseudoinverse | lu shaky |
| Symmetric, quadratic forms, SVD, low rank, PCA | symmetric svd compress pca |
| Calculus and chance for machine learning | rates-of-change chain gradient descent spread chance given bell |

Opened for slips and stories: [Grcar](https://arxiv.org/pdf/0907.2397) (Nine Chapters, Newton), [matrices, MacTutor](https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/), [Grassmann](https://mathshistory.st-andrews.ac.uk/Biographies/Grassmann/), [Gauss](https://mathshistory.st-andrews.ac.uk/Biographies/Gauss/), [Fourier](https://mathshistory.st-andrews.ac.uk/Biographies/Fourier/), [Bayes](https://mathshistory.st-andrews.ac.uk/Biographies/Bayes/), [eigen, the word](https://mathshistory.st-andrews.ac.uk/Miller/mathword/e/), [Cauchy 1847](https://ems.press/content/book-chapter-files/27368?nt=1), [Markov 1913](https://spectrum.ieee.org/andrey-markov-and-claude-shannon-built-the-first-language-generation-models), [Turing](https://es.mathworks.com/company/technical-articles/alan-turing-and-his-connections-to-matlab.html), [determinant errors](https://par.nsf.gov/servlets/purl/10566425), [Pearson 1901](https://zenodo.org/records/1430636/files/article.pdf) (he asks for the line closest to all points, measured square to it, and says himself that it is not the least-squares line), [Singh 1985](https://courses.cs.cornell.edu/cs2110/2017fa/L25-Fibonacci/Singh-so-called-Fibs.pdf) (Virahanka between 600 and 800, Fibonacci about 1202), [Keller 1965](https://compcalc.github.io/public/keller/keller1965inductive.pdf) (her program finds the pattern in the first few derivatives and builds later ones), [negating always and sometimes](https://math.vt.edu/proofs-project/Instructional_Modules/Module_3.html). Beltrami 1873 comes from the search text of [Stewart’s history](https://drum.lib.umd.edu/items/30400812-51b4-4c66-9e21-57713c98d76b), only its abstract was opened. Slips with no study behind them come from teaching.
