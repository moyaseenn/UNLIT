# CS 143 · Foxwick · the map

The map itself is `src/content/skills/ai.ts`, this page says what it looks like and why. 9 streets, 54 houses (4 stay, 8 grow, 42 are new), 246 skills, 9 builds from 18 to 200 lines, 7 finals from 270 to 340 lines. Check it with `node tools/skills/check.mts ai`. **New** houses are bold, a + means ours has to teach more.

## The streets

| Street | Houses in order | Build at the end (lines) |
|---|---|---|
| 1 The Midway | agent **curtain** **brief** **trial** **state** | The Lantern Cat (18) |
| 2 The Maze Walk | plan+ **loop** **deep** **rope** **toll** | The Maze Race (70) |
| 3 The Fog Hills | frontier+ **star** **honest** climb **queens** **cooling** **breed** | The Evening Round (100) |
| 4 The Painted Horses | **rules** slots **picky** **cross** **truth** **chain** **prove** **every** | The Whodunit Machine (130) |
| 5 The Duel Tents | minimax+ **cut** **eye** payoff **dice** **bluff** | Moths and Lamps (150) |
| 6 The Fortune Tents | odds+ **quilt** bayes+ **monte** **letters** **gossip** | The Postmistress (160) |
| 7 The Covered Stalls | **arrows** **blocked** **unseen** **hidden** **swarm** | The Thing Under the Stage (170) |
| 8 The Someday Street | **clue** **slip** future+ **sweep** **policy** | The Ice Theatre (180) |
| 9 The Tin Mouse Yard | **ledger** **nudge** q+ **nerve** **beads** audit+ **wish** | Your Own Tin Mouse (200) |

Finals, weeks later, empty file: The Boat That Did Not Come Back (belief and routes), The Box of Forgotten Games (a lock and one player for three games), One Evening for Everybody (a timetable with rules and wishes), The Delivery Kite (three learning pilots), The Tram Doctor (causes and the next best look), The Harbour's Rule Book (logic that says why, and what to do about it), The Voice on the Quay (letters, answers, and who it fails). With what they build on they reach 237 of the 246 skills. The rest is proven in the builds.

**The rule for finals:** a skill stands in `uses` only if the job, the break or the teaching can't be done without it. No job says which method to take. It says what goes in, what comes out and what has to hold, and the limits rule out the simple way. Keep it like that when the texts get rewritten.

## What is new, and why

- **A machine is judged before it is built** (brief, trial). Fair trials, a dull rival and the worst cases come in the first street and come back in most builds after it.
- **One search loop, not six programs** (loop). Rings, dives, rope, price and star differ only in what comes out of the line next. The full A*, honest guesses and the growing rope were missing altogether.
- **Hill climbing gets its queens, its heat and its children** (queens, cooling, breed).
- **Rules and logic** (street 4). Drake teaches constraints, not logic. Stanford, Harvard and the book teach both, and liars and mysteries are the best fun on the island.
- **Games grow up**: cutting, a judge, a clock, dice, bluffing, tries at random.
- **Not sure, but reckoning** (streets 6 and 7). Drake stops at naive Bayes. Why-maps, hidden bears and swarms are core at Berkeley and Harvard. The likeliest whole walk (hidden), two moves ahead on a belief (clue) and deeds that need, bring and take away (chain) are there because MIT lists all three.
- **Planning is kept apart from learning** (streets 8 and 9). In 8 the mouse knows the world and only thinks, in 9 it knows nothing and has to walk.
- **Reading the book.** Drake wants people to turn recipes from the book into programs, and its exams are written in signs. So the recipe (deep), Big O (rope), f = g + h (star), P and Σ (quilt), Bellman's line (sweep) and α (q) each get a skill, always after the player has written the program the signs stand for.
- **Choosing without being told** (ledger): which machine for which job, and which fact decides it. Boat and Feast begin with it.
- **Is it more than luck?** (monte). Averages alone don't say whether one machine really is better.
- **What it is paid for, and who pays** (audit, wish) closes the island, and the last final ends with a page for the town council.

## What moved, and what others have to know

- `ai-payoff` moves in front of the dice, `ai-frontier` behind the search by price. `ai-q` gives its first floor (move a guess part of the way) to `ai-nudge` and gets the whole learning mouse instead. Trying at random is taught in `ai-q` now, before the mouse learns by walking, because without it the mouse can't learn. The mouse that learns the way it really walks (SARSA) moved to `ai-nerve`, where the difference can be seen.
- **Foxwick needs only Saltwick and school maths.** The two lines it needs (deque, heap) are taught here as tools, how they work inside stays in Deepwick. So AI can be finished before CS 66.
- From Saltwick it leans hardest on `65-echo` (functions that call themselves), `65-shared` (copies), `65-nests`, `65-grids`, `65-random` and `65-maps`.
- **54 is more than the 40 to 50 we expected.** If it has to be 50, fold prove into truth, bluff into dice, nerve into q and ledger into nudge, in that order. But then houses carry 7 or 8 skills and the checker allows 6, so some would have to move or go. We'd rather keep 54.
- **Overlaps with Dawnwick**: `ml-letters` (naive Bayes) and `ml-pairs` (next word). `ai.monte.luck` is a small cousin of `ml.trial.luck`. Foxwick comes first, so Dawnwick should start from `ai.words.*` and `ai.next.*` and go further, not begin again.
- The scoring by hand matters: Drake's exams are about how a method runs on a new input, not about code. 116 skills are marked `hand`, those need a floor on paper.
- **Keep the toy close to the sum.** A 2026 report on teaching AI with games without computers found that students carried over what they had played when each move in the game was a step of the method, and struggled when the game only looked like it. So the bear's cloud has to be the real numbers, not a mood.
- **The numbers in the jobs were tried out** with small programs on December 21, 2026. If you change a rule or a limit, try it again.
  - Moths and Lamps: with the rule as it stands now moths won 76 of 120, 49 of 80 and 16 of 24 when both looked two, three and four moves ahead. With the older, looser rule the winner changed with the depth.
  - Boat: over 200 charts of 30 by 30 the search with an honest guess looked at 16 % of the squares a search by price looked at. The job asks for less than a third.
  - Lock: an ordinary search holds from hundreds up to 370,000 positions, the growing rope with the good guess opened all 12 locks we tried. Counting tiles that are out of place is too weak for well mixed locks, so the job compares the two only on hardly mixed ones.
  - Kite: 400 flights are enough for the pilot that counts (89 to 100 % delivered in a simpler yard) and far too few for the one that keeps scores (49 to 66 %). With 4000 it reaches nearly 100 %. That's why the numbers differ.
  - Tram: with 14 things and 20,000 dreams the weighted dreams were off by 0.018 at most in 96 questions, the other way by 0.008 in 24.
  - Beads: 5000 games against itself found every winning first move from up to 10 stones, 2000 did not.
  - Feast: with plain backtracking 40 acts usually didn't finish within a million tries, choosing well and crossing out did it in 0.1 seconds or got stuck. Many evenings made at random have no plan at all, so the ten in Valentin's drawer have to be made by hand from a finished plan.
  - Only The Maze Race was written out in full (74 lines with the maze). All other line counts are estimates.

## The real names

A player from Foxwick has to be able to talk to anybody who took the course. So each house says the real name out loud once the player can do the thing, never before, and the notebook keeps both.

| House | Real names |
|---|---|
| agent brief trial | percept, reflex and model-based agent, PEAS, performance measure, rational; fully or partly observable, deterministic, episodic, static, discrete, single or multi-agent |
| state loop deep rope toll | state space, successor function, goal test, node, frontier, explored set, breadth-first, depth-first, depth-limited, iterative deepening, uniform cost (Dijkstra); complete, optimal, branching factor b, depth d |
| frontier star honest | heuristic, greedy best-first, A*, IDA*, admissible, consistent, relaxed problem, dominates |
| climb queens cooling breed | hill climbing, local and global maximum, plateau, shoulder, random restart, min-conflicts, simulated annealing, temperature, beam search, genetic algorithm, crossover, mutation, fitness |
| rules slots picky cross | constraint satisfaction, variable, domain, constraint graph, backtracking, MRV, degree and least-constraining-value heuristic, forward checking, arc consistency (AC-3) |
| truth chain prove every | propositional logic, implication, model, entailment, satisfiable, forward and backward chaining, STRIPS action, conjunctive normal form, clause, resolution, sound, complete, first-order logic, quantifier, unification |
| minimax cut eye payoff dice bluff | game tree, ply, utility, alpha-beta pruning, evaluation function, horizon effect, expected value, expectiminimax, Monte Carlo tree search, UCB, mixed strategy, Nash equilibrium |
| odds quilt bayes monte | distribution, random variable, joint, marginal, conditional, normalising, chain rule, independent, prior, likelihood, evidence, posterior, Monte Carlo, permutation test |
| letters gossip | naive Bayes, Laplace smoothing, threshold, n-gram, temperature, hallucination, bag of words, cosine similarity, retrieval |
| arrows blocked unseen hidden swarm | Bayesian network, conditional probability table, d-separation, explaining away, enumeration, factor, variable elimination, Markov chain, PageRank, hidden Markov model, filtering, Viterbi, rejection sampling, likelihood weighting, Gibbs sampling, particle filter |
| clue slip future sweep policy | utility, risk averse, value of information, POMDP, Markov decision process, transition model, reward, policy, episode, return, discount γ, V, Q, Bellman equation, value iteration, policy evaluation and improvement |
| ledger nudge q nerve beads | model-based and model-free, temporal difference, learning rate α, TD error, Q-learning, epsilon-greedy, off-policy and on-policy, SARSA, bandit, regret, baseline, self-play, function approximation |
| audit wish | false positive and false negative rate, bias, reward hacking, reward shaping, shielding, counterfactual explanation, stakeholder |

## Crosswalk, in groups (every single topic with its houses is in `topics` in the map)

| Topic | Houses |
|---|---|
| What AI is, Turing, history, limits | curtain |
| Agents, percepts, designs, PEAS, six kinds of world, rational | agent brief trial |
| States, moves, goals, size of a puzzle | state |
| Breadth first, depth first, limits, deepening, explored set, four questions | plan loop deep rope |
| Uniform cost, greedy, A*, heuristics, admissible and consistent | toll frontier star honest |
| Hill climbing, restarts, beam, annealing, genetic, travelling salesperson | climb queens cooling breed |
| Constraints, backtracking, MRV, degree, LCV, forward checking, AC-3 | rules slots picky cross |
| Logic, model checking, resolution, chaining, planning, every and some | truth chain prove every |
| Game trees, minimax, alpha-beta, evaluation, chance, Monte Carlo, Nash | minimax cut eye payoff dice bluff |
| Distributions, joint, marginal, conditional, Bayes, Monte Carlo | odds quilt bayes monte |
| Pseudocode, Big O, choosing a method | deep star rope ledger |
| Naive Bayes, next word, temperature, retrieval | letters gossip |
| Bayes nets, d-separation, enumeration, elimination, sampling | arrows blocked unseen swarm |
| Markov chains, hidden Markov models, likeliest path, particle filters | hidden swarm |
| Utility, decisions, value of information, acting on a belief | payoff clue |
| MDPs, return, discount, Gymnasium loop, Bellman, value and policy iteration | slip future sweep policy |
| Model-based, Monte Carlo and TD, Q-learning, SARSA, exploring, features, policy | ledger nudge q nerve beads |
| Fairness, reward hacking, safety, explaining, society | audit wish |

Left out, with the reason in the map: linear programming, voting and auctions, continuous and motion planning, smoothing, full POMDP solving, Kalman filters, robotics tours, grammar as a subject, near-miss learning. Supervised learning and networks are Dawnwick's.

## Where it comes from

Courses, opened on December 21, 2026: Drake CS 143, spring 2026, [schedule](https://analytics.drake.edu/~reza/teaching/cs143_sp26/cs143_schedule.html), [syllabus](https://analytics.drake.edu/~reza/teaching/cs143_sp26/cs143_syllabus_sp26.pdf) and the lecture slides, except 17a, 17b, 26 and 27, which couldn't be loaded. [MIT 6.4110, spring 2026](https://airr.mit.edu/spring26/info). The Berkeley CS 188 calendars for fall 2025 and spring 2026, Stanford CS 221 for autumn 2025.

Opened and read: [guesses taken for real distances, score mixed up with reward](https://arxiv.org/html/2602.13242), [play close to the method](https://arxiv.org/pdf/2603.28679), [if taken for and](https://zilles.web.engr.illinois.edu/papers/misconceptions.icer08.pdf) (interviews with 7 students), [chances turned round, 4 % right with percentages, 24 % when counting people](https://pmc.ncbi.nlm.nih.gov/articles/PMC6194348/). [A mouse that runs into the pit though the best plan doesn't](https://arxiv.org/pdf/2607.10802) (10 of 10 runs of a program, measured on no students). The other slips are from teaching, not from a study. Stories: [Shakey and A*](https://web.eecs.umich.edu/~stellayu/teach/2023action/papers/2017kuipersShakey.pdf), [matchboxes](https://people.csail.mit.edu/brooks/idocs/matchbox.pdf) (287 boxes, others say 304), [checkers](https://spectrum.ieee.org/checkers-solved), [Turing's paper chess](https://en.wikipedia.org/wiki/Turochamp), [Dijkstra](https://www.cwi.nl/about/history/e-w-dijkstra-brilliant-colourful-and-opinionated), [four colours](https://mathshistory.st-andrews.ac.uk/HistTopics/The_four_colour_theorem/), [Ulam](https://www.lanl.gov/media/publications/actinide-research-quarterly/1123-hitting-the-jackpot-the-birth-of-the-monte-carlo-method), [the secretary](https://spectrum.ieee.org/why-people-demanded-privacy-to-confide-in-the-worlds-first-chatbot), [junk mail](https://cdn.aaai.org/Workshops/1998/WS-98-05/WS98-05-009.pdf), [the boat](https://openai.com/index/faulty-reward-functions/), [three face programs](https://proceedings.mlr.press/v81/buolamwini18a.html), [Watkins](https://www.repository.cam.ac.uk/handle/1810/406035), [Bellman](https://web.cs.miami.edu/home/odelia/teaching/csc317_fall19/syllabus/dy_birth.pdf), [the antenna](https://en.wikipedia.org/wiki/Evolved_antenna). For the curtain, dated: [AI in 2026](https://hai.stanford.edu/news/inside-the-ai-index-12-takeaways-from-the-2026-report) wins at olympiad maths, still reads clocks badly, and robots manage 12 % of household jobs.
