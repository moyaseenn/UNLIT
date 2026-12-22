# MATH 80 · Starwick · the map

The map itself is `src/content/skills/math.ts`, and this page only says what it looks like and why. 9 streets, 55 houses (1 stays, 31 grow, 23 are new), 287 skills, 9 builds from 16 to 185 lines, 8 finals from 190 to 320 lines. Check it with `node tools/skills/check.mts math`. **New** houses are bold, + means ours has to teach more.

## The streets

| Street | Houses in order | Build at the end (lines) |
|---|---|---|
| 1 The Compass | vectors+ shape maps+ matvec+ dot+ | The Kite Post (16) |
| 2 The Lattice | rates+ rows+ systems+ reduction+ eliminate+ nullspace+ | The Slip Reader (45) |
| 3 The Glassworks | spaces+ **independent** **subspace** rank+ **abstract** | The Button Box (65) |
| 4 The Mirrors | **gallery** multiply+ **algebra** octave+ **oneone** | The Crystal (85) |
| 5 The Painters' Yard | determinant+ **cofactor** inverse+ **equivalent** **lu** **change** | The Straightener (100) |
| 6 The Weather Station | rates-of-change+ **chain** **gradient** descent+ spread+ chance+ **given** **bell** | The Learning Catapult (115) |
| 7 The Tuning Rooms | eigen+ **notes** eigenspace+ diagonal+ **herds** markov+ **spin** | The Pond That Lives On (130) |
| 8 The Plumb Line | projection+ orthogonal+ **nearest** **four** fit+ curves+ | The Tide Clock (150) |
| 9 The Orrery | **waves** fourier+ **symmetric** **svd** compress+ pca+ **shaky** | The Moth Album (185) |

Finals, weeks later, one half on the slate and one from an empty file: Nothing May Be Lost (exact mixing), The Ferry in the Current (steering), The Heights of the Six Wicks (contradicting notes), Who Started It? (chains and clues), The Voice of the Drowned Bell (waves), The Glass Theatre (space), The Burnt Curtain (layers), Which Lamp Goes Out Tonight? (slopes and chance). They use 194 of the 287 skills by name and stand on all of them.

## What is new, and why

- **A hand half for almost everything.** All 32 houses asked for Python only. Now 259 skills are worked on the slate too, and 44 are proofs or a "why is that so". The slate is described in `docs/research/maths.md`, H1 to H6.
- **Arrows and maps before systems, the product as "first this, then that".** Drake starts with systems. Players see what a matrix does before they reduce one. I found no study that compares the two orders, so this is a choice, not a finding.
- **The big gaps closed:** independence, subspaces, strange vector spaces, one-to-one and onto, big determinants, the twelve facts, change of basis, finding eigenvalues by hand, Fibonacci's rule, nearest point in a sheet, functions as arrows (Drake's second project).
- **What Drake leaves out and top schools don't:** LU, cross product, four rooms, QR, eigenvalues with an i, x' = Ax, symmetric tables, bowls and saddles, SVD, shaky systems, PageRank.
- **The Weather Station is a street of its own** for Dawnwick and Foxwick. It needs only the five houses of The Compass from Starwick, so nobody has to climb five streets to get to a slope.
- **Eigenvectors get a step of their own for where the I in A - kI comes from.** 13 of 42 students in [Stewart and Thomas](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2006%20Annual%20CP/RP562006%20Stewart%20Thomas.pdf) did not know, and 7 thought eigenvectors must be independent.
- **Left out on purpose**, with the reason in `topics`: the permutation formula, Hermitian matrices, Jordan form as a method, Lagrange multipliers, Axler's second-course topics.

## Where to find a topic

| Topic | Houses |
|---|---|
| Systems, matrices, row moves, echelon forms, pivots, how many answers | rates rows systems reduction eliminate |
| Ax = 0, parametric form, particular plus homogeneous | nullspace |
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
| LU, cost, conditioning, pseudoinverse | lu shaky |
| Symmetric, quadratic forms, SVD, low rank, PCA | symmetric svd compress pca |
| Calculus and chance for machine learning | rates-of-change chain gradient descent spread chance given bell |

Opened for slips and stories: [Grcar](https://arxiv.org/pdf/0907.2397) (Nine Chapters, Newton), [matrices, MacTutor](https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/), [Grassmann](https://mathshistory.st-andrews.ac.uk/Biographies/Grassmann/), [Gauss](https://mathshistory.st-andrews.ac.uk/Biographies/Gauss/), [Fourier](https://mathshistory.st-andrews.ac.uk/Biographies/Fourier/), [Bayes](https://mathshistory.st-andrews.ac.uk/Biographies/Bayes/), [eigen, the word](https://mathshistory.st-andrews.ac.uk/Miller/mathword/e/), [Cauchy 1847](https://ems.press/content/book-chapter-files/27368?nt=1), [Markov 1913](https://spectrum.ieee.org/andrey-markov-and-claude-shannon-built-the-first-language-generation-models), [Turing](https://es.mathworks.com/company/technical-articles/alan-turing-and-his-connections-to-matlab.html), [determinant errors](https://par.nsf.gov/servlets/purl/10566425). Seen only in search results: Beltrami 1873, Pearson 1901, the Sanskrit rule. Slips with no study behind them come from teaching.
