# The seven maps, and how they hang together

Everything there is to know stands in `src/content/skills/`: six islands and the night cart. A skill names only what it directly needs, from any map. `node tools/skills/check.mts` reads all seven and has to end with "The map holds." Run it after every change.

| Map | File | Streets | Houses | Skills | Builds (lines) | Finals |
|---|---|---|---|---|---|---|
| Saltwick, CS 65 | `cs65.ts` | 9 | 72 | 266 | 20 to 290 | 7 |
| Deepwick, CS 66 | `cs66.ts` | 9 | 57 | 261 | 75 to 250 | 7 |
| Cogwick, CS 67 | `cs67.ts` | 12 | 60 | 280 | 25 to 500 | 7 |
| Foxwick, CS 143 | `ai.ts` | 9 | 54 | 246 | 18 to 200 | 7 |
| Starwick, MATH 80 | `math.ts` | 9 | 57 | 297 | 45 to 155 | 8 |
| Dawnwick, CS 167 | `ml.ts` | 10 | 56 | 274 | 35 to 300 | 7 |
| The night cart | `base.ts` | 7 | 49 | 64 | 12 to 34 | none |
| Together | | 65 | 405 | 1,688 | 65 | 43 |

## Where somebody can start
Everything stands on Saltwick, and Saltwick only on the cart. Nothing goes round in a circle.

| Island | What has to be there first |
|---|---|
| Saltwick | nothing. The very first house needs one stop of the cart: where the odd keys are |
| Starwick | Saltwick up to street 5 for The Compass, The Lattice and The Glassworks, later up to street 8 (one build 9) |
| Deepwick, Cogwick, Foxwick | nearly all of Saltwick, up to street 8 or 9. They need nothing from each other or from Starwick |
| Dawnwick | streets 1 to 3 like Foxwick, then 17 houses of Starwick, listed in `ml.md` |

So: Saltwick first, then Cogwick, Foxwick, Deepwick or Starwick in any order. Dawnwick can start right after Saltwick too, but from street 4 on it takes turns with Starwick. Somebody who already took a course starts anywhere and shows what they have at the beacons. What is missing comes with the cart or as a house from another island.

## The night cart
49 stops of about ten minutes, 1 to 3 skills each, none of them with code. It comes only when the next house needs something the player has not shown yet, brings what lies underneath first (seven steps deep at most), and drives on. Every stop rests only on other stops. Four of the seven builds are small programs. They wait until Saltwick's street 4 or 5 is done, the other three are by hand.

What it brings if somebody shows nothing beforehand, always after Saltwick's 21 stops:

| Island | Stops | Which, by street (`base-…`) |
|---|---|---|
| Saltwick | 21 | 1: keys sums below. 2: folder install digits parts point average squares. 3: left. 5: chance table. 6: address account alphabet grid area turn corner. 7: percent |
| Cogwick | 4 | 7: ratio. 10: join halves graph |
| Deepwick | 7 | 2: ratio tiny log graph letter. 5: primes. 7: choices |
| Foxwick | 13 | 1: choices. 3: tiny between graph. 5: cut log letter scales. 6: ratio logsum circle. 9: brackets swap |
| Starwick | 23 | 1: ratio graph circle letter brackets rule rim wheel. 2: cut join scales line. 3: ifthen curve. 4: tiny tens. 5: zeros. 6: between grow log logsum inside. 9: waves |
| Dawnwick | 18 | 1: apart cut tiny between. 4: grow log. 5: graph letter scales brackets rule line inside. 6: logsum. 7: ratio circle rim wheel |

Stops are only made once. In the order Saltwick, Cogwick, Foxwick, Dawnwick, Deepwick, Starwick it is 21, 4, 11, 7, 1 and 5. The houses of Starwick that Dawnwick asks for bring some of their own stops earlier.

**Why it asks by doing, and never by school year.** About a quarter of US eighth graders were proficient in maths in 2024, nearly 40 in 100 were below Basic ([1]). In one study 6th and 8th graders got 52% of fraction sums right and 20% of the divisions ([2]). 52% of 58 eighth graders read the equals sign as "now comes the answer", 31% as "the same as" ([3]). Among tenth graders 70% could order numbers with a point, and the authors call that too high ([4]). So nobody is taken to have it because it was on the timetable, and nobody who shows it once has to sit through it. Logs, e, f(x), quadratic equations, radians and waves are high school in the standards ([5], [6]), so a ninth grader meets them on the cart for the first time.

**Accounts.** GitHub asks for age 13, in some countries more ([7]). The game itself never asks for a name, a password or an email.

## What was changed in the island files
Four ids meant the same as another one: `power.square` is now `power.what`, `chance.fair` is `chance.what`, `triangle.pythagoras` is `triangle.side`, `division.rest` is `arith.remainder` (three places in `cs65.ts`, two in `ml.ts`). `math.det.shape` asks for the area of a squashed circle and now needs `base.circle.area`. Five base skills are asked for only by other base skills: same fractions, rules of powers, round a circle, tidying letters, radians.

Open: `67.any.lists` and `67.belt.lazy` are in no build and no final of Cogwick.

Opened December 21, 2026: [1] [National Assessment Governing Board](https://www.nagb.gov/content/dam/nagb/en/documents/newsroom/press-releases/2025/naep2024-pressrelease-final.pdf), [2] [Siegler and others](https://par.nsf.gov/servlets/purl/10173002), [3] [Knuth and others 2006](https://labweb.education.wisc.edu/knuth/taar/papers_rep_pub/JRME2006.pdf), [4] [Steinle and Stacey 2004](https://merga.net.au/wp-content/uploads/DOCS/common/Uploaded%20files/Annual%20Conference%20Proceedings/2004%20Annual%20Conference%20Proceedings/RP652004%20Steinle%20Stacey.pdf), [5] [grade 8](https://ospi.k12.wa.us/sites/default/files/2022-12/mathstandards_grade8.pdf), [6] high school, [functions](https://www.nj.gov/education/standards/math/2023/functions.shtml) and [algebra](https://www.nj.gov/education/standards/math/2023/algebra.shtml), [7] [GitHub](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service).
