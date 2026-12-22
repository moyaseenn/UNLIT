P='/Users/yaseenmo/Developer/unlit/src/content/skills/ml.ts'
t=open(P).read()
def rep(a,b):
    global t
    n=t.count(a); assert n==1,(n,a[:140]); t=t.replace(a,b)
rep("id: 'ml-tree', title: 'The Forked Path', isNew: false","id: 'ml-tree', title: 'The Forked Path', isNew: 'grow'")
rep("id: 'ml-linear', title: 'The Light Scales', isNew: false","id: 'ml-linear', title: 'The Light Scales', isNew: 'grow'")
rep("In: the whole letters as text and the damaged ones with ▢ for each lost place.","In: the whole letters as text, the damaged ones with ▢ for each lost place, and a pile of other old letters from the town to learn the language from first.")
rep("'The shares in each column make 1.', 'Dot the question","'Each word is listened to by the same amount in total.', 'Dot the question")
rep("comes out of examples differs","comes out of examples differs")
open(P,'w').write(t)
M='/Users/yaseenmo/Developer/unlit/docs/curriculum/ml.md'
open(M,'w').write('''# CS 167 · Dawnwick · the map

The map itself is `src/content/skills/ml.ts`, this page says what it looks like and why. 10 streets, 56 houses (18 grow, 38 are new), 274 skills, 10 builds from 35 to 300 lines, 7 finals from 280 to 350 lines. Check it with `node tools/skills/check.mts ml`. **New** houses are bold, a + means an old house grew.

## The streets

| Street | Houses in order (`ml-…`) | Build at the end (lines) |
|---|---|---|
| 1 The Kindling | features+ **table** **gaps** nearest+ estimate+ | The Colour Taster (35) |
| 2 The Weigh House | split+ error+ alert+ scale+ **encode** **tuning** | The Lamp-Board Reader (60) |
| 3 The Workbench | **arrays** **frame** **chart** **library** final+ | The Truth Bench (90) |
| 4 The Thicket | tree+ **entropy** **grow** **prune** forest+ **boost** | The Guessing Fox (115) |
| 5 The Slope | linear+ fit+ **stride** **bends** **leash** **wobble** | The Lantern Catapult (135) |
| 6 The Gate Row | perceptron+ **odds** **softmax** **margin** **fair** | The Door That Knows Your Hands (160) |
| 7 The Counting House | **letters** **bells** cluster+ **axes** **taste** | The Café of All Tastes (185) |
| 8 The Great Lamp | hidden+ **layers** **blame** **engine** **training** **swing** **torch** | The Guide Light (220) |
| 9 The Shadow Windows | filter+ **window** **cnn** **borrow** **squeeze** | The Shadow Theatre (270) |
| 10 The Long Table | **pairs** sequence+ **tokens** attention+ **heads** **voice** | The Second Pen (300) |

Finals, weeks later, empty file: harbour (a messy table, trees, boosting and a notebook), well (a forecast with numpy only), bell (rare trouble and who pays for false bells), wall (texts nobody signed), glass (your own network workshop, then torch), letters (a small reader and writer), chalk (twelve sums by hand out of 22, at least one from every street, then a program that checks such sums). All seven are needed. No single one proves more than about two thirds of the island.

## Which maths has to be lit first

Counted from the `needs`. Whoever comes straight from Saltwick can do the first three streets.

| Before | Houses of Starwick |
|---|---|
| Streets 1 to 3 | none |
| 4 The Thicket | chance |
| 5 The Slope | vectors shape maps matvec dot rates rows reduction multiply rates-of-change chain gradient spread |
| 6 The Gate Row | projection |
| 7 The Counting House | given bell |
| 8 to 10 | nothing more |

That is 17 houses. The door of a street should name its houses and send people there, and never explain matrices in passing. Saltwick has to be finished up to classes and functions that call themselves.

## Why it is built this way

- **The table comes first**, with holes and columns, because Drake and real life start there.
- **By hand, then the library.** Neighbours, scaling and measures in plain Python, then numpy, pandas and scikit-learn in street 3, and both from there on.
- **Trees grow whole**, networks are taken apart (blame going backwards, a small engine, habits, tricks, then torch), and language is built and not told.
- **Who is left outside** (fair) is a house with sums in it, and its note hangs on every later build.
- **What moved.** The old last house `ml-final` is The Trial Night and closes street 3. The muddle (entropy) leaves the old tree house, because nobody there has met a log yet.

## What the second reading changed

- **Builds and finals asked for things nobody taught.** Now there are skills for saying "I have never seen that", a range and not only a number, clues out of raw noise, clues from yesterday, rare kinds, honest odds, the curve of a bell, a world that changes, covering up a picture, notebooks, and writing the steps down first.
- **The finals claimed more than they asked.** `uses` now names only what the job, the breakdown or the pupil demands, 180 skills by name and 268 with what they rest on.
- **Not in any final:** walk.valley, conv.see, self.keyhole, self.dirt, talk.net, token.odd. They are in builds.
- **Maths that was missing** in the needs: slopes of e and ln for the glow, "at least once" and "this or that" for how many rows are enough, the average of chances for lean and jump, the bell curve for hills.
- **The first build was smaller than what people write in Saltwick.** Written out, the taster has 36 lines without the cart, so the row starts at 35.
- **The Fox** would have asked questions for eleven trees at once and known each thing only once. In a trial with 20 made-up things and four games each, the new way hit as often as one tree (97 against 100 in 100, and 61 against 60 when 8 in 100 answers were wrong) with 6 to 8 questions, not 9 to 10.
- **The Shadow Theatre** lost its forger and detective. Its dreams work: 34 lines of numpy on 12 by 12 dots, 1.4 seconds of training on a Mac outside the browser, clean figures. They lie 1 to 2 dots from a drawing it has seen, so the theatre says that.
- **Merged or dropped as padding:** two doors against the glow, no best learner, the forger and the detective as skills of their own.
- **A story that was not safe:** that Gauss found the lost planet with the smallest squares. Sources say it is not clear, so the house no longer says it.

## Which libraries really run in a browser

Read from the lock file and package list of Pyodide 314.0.8 (already in our `package.json`), wheels measured on December 21, 2026.

| What | Size | Decision |
|---|---|---|
| numpy 2.4.6 | 3.0 MB | yes, from street 3 |
| pandas 3.0.2 with its helpers | 4.9 MB | yes, from street 3 |
| scikit-learn 1.8.0 with scipy 1.18.0 and helpers | 18.7 MB | yes, from street 3 |
| matplotlib 3.10.8 with helpers | about 9 MB | no, a small `plt` of ours with the same calls draws lit charts |
| PyTorch | not in Pyodide | no, see below |

The first three make 26.6 MB, about 35 MB once packed as text into one file. Load them only when somebody first needs them. Not tried yet: loading them inside the game, and how long training takes there. Do that before street 3 is written.

**PyTorch.** The player builds its heart alone in `ml-engine`. After that the game has a small `torch` of ours on top of numpy with the same names (`tensor`, `nn.Module`, `optim`, `DataLoader`), and says openly that it is ours. `ml-torch` ends with the same file running in real PyTorch outside the game. Where a laptop cannot install it, a free notebook on the web does. Ready-made eyes, readers and talkers are downloads, so they happen out there too.

## Topic → houses

The full list, 58 Drake topics and 76 more, stands in `topics` in `ml.ts`. The Drake half was read against the fall 2026 schedule and syllabus.

| Topic | Houses |
|---|---|
| Vocabulary, tables, missing data | features table gaps frame |
| Neighbours, choosing k, splitting, cross-validation | nearest estimate split tuning |
| Measures, ranges, curves, calibration, rare kinds | error alert chart softmax |
| Scaling, categories, making clues, scikit-learn, notebooks | scale encode library final |
| Trees, entropy, overfitting, forests, boosting | tree entropy grow prune forest boost |
| Linear regression, gradient descent, regularisation, bias and variance | linear fit stride bends leash wobble |
| Perceptron, logistic, softmax, support vectors, fairness | perceptron odds softmax margin fair |
| Naive Bayes, Gaussians and EM, k-means, PCA, recommenders | letters bells cluster axes taste |
| Networks, backpropagation, tricks, PyTorch | hidden layers blame engine training swing torch |
| Convolution, known networks, fine-tuning, no labels | filter window cnn borrow squeeze |
| Recurrent nets, embeddings, attention, transformers, chat models | pairs sequence tokens attention heads voice |
| Learning from rewards | Foxwick: future sweep policy q nerve beads |
| Left out, with the reason in the file | locally weighted regression, exponential family, ICA, the SVM dual, the EM proof, mixture of experts, detection and video, training at scale, hidden Markov models |
''')
