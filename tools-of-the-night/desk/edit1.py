import re
P='/Users/yaseenmo/Developer/unlit/src/content/skills/ml.ts'
t=open(P).read()
def rep(a,b):
    global t
    n=t.count(a)
    assert n==1,(n,a[:120])
    t=t.replace(a,b)
def cut(id):                       # take a whole skill line out and hand it back
    global t
    m=re.findall(r"^            \{ id: '%s',.*\n"%re.escape(id),t,re.M); assert len(m)==1,(id,len(m))
    t=t.replace(m[0],''); return m[0]
def after(id,line):
    global t
    m=re.findall(r"^            \{ id: '%s',.*\n"%re.escape(id),t,re.M); assert len(m)==1,(id,len(m))
    if not line.startswith('            '): line='            '+line
    if not line.endswith('\n'): line+='\n'
    t=t.replace(m[0],m[0]+line)
def sub(id,a,b):                   # change something inside one skill
    global t
    m=re.findall(r"^            \{ id: '%s',.*\n"%re.escape(id),t,re.M); assert len(m)==1,(id,len(m))
    assert m[0].count(a)==1,(id,a,m[0].count(a)); t=t.replace(m[0],m[0].replace(a,b))
def need(id,*x):
    sub(id,"needs: [","needs: ["+', '.join(x)+', ')

# ---- what we lean on
rep("grid: '65.grid.scan', count:","grid: '65.grid.scan', near: '65.list.neighbour', pair: '65.range.pair', power: '65.num.power', count:")
rep("heir: '65.kin.inherit', hunt:","heir: '65.kin.inherit', still: '65.kin.change', plus: '65.cls.same', hand: '65.func.value', once: '65.word.set', file: '65.run.file', hunt:")
rep("""  length: 'math.dot.length', dot:""","""  length: 'math.dot.length', angle: 'math.dot.angle', unit: 'math.dot.unit', dot:""")
rep("""shadow: 'math.shadow.amount', together:""","""shadow: 'math.shadow.amount', rest: 'math.shadow.rest', together:""")
rep("""  slope: 'math.slope.power', partial: 'math.gradient.one', chain: 'math.chain.links', chance: 'math.chance.both', given: 'math.given.rule',""",
"""  slope: 'math.slope.power', flat: 'math.slope.flat', partial: 'math.gradient.one', chain: 'math.chain.links', back: 'math.chain.back', growth: 'math.chain.growth', log: 'math.chain.log',
  chance: 'math.chance.both', either: 'math.chance.either', never: 'math.chance.not', expect: 'math.chance.expect', given: 'math.given.rule', bell: 'math.bell.shape',""")
rep("Nothing from Deepwick or Foxwick: people sail here right after Saltwick, with a slice of Starwick.","Nothing from Deepwick or Foxwick: people sail here right after Saltwick. The first three streets need no maths island at all, The Thicket needs one house of Starwick, and from The Slope on the houses listed in docs/curriculum/ml.md have to be lit.")

# ---- 1
need('ml.near.distance',"salt.power","salt.pair")
sub('ml.near.other',"needs: ['ml.near.distance']","needs: ['ml.near.distance', 'base.power.decimal', 'base.number.absolute']")

# ---- 2
sub('ml.hold.split',"salt.dice, salt.cut","salt.dice, salt.shuffle, salt.pair, salt.cut")
after('ml.miss.explained',"""{ id: 'ml.miss.range', can: 'say a range and not only one number: line up the misses on hidden rows and take the stretch that holds 9 out of 10, further to one side when too little costs more than too much (prediction interval, quantile)', needs: ['ml.miss.plain', 'ml.hold.split', salt.sort, 'base.percent.what'], slips: ['Take the misses on the rows it learned from, they are already there.', 'Average miss up and average miss down, then nearly everything lies inside.', 'The best guess is always the middle, whatever it costs to be under or over.'], shows: ['write', 'hand', 'say'] },""")
after('ml.code.order',"""{ id: 'ml.code.make', can: 'make clues out of something raw, a stretch of noise, a row of key presses, a date: average, loudest, how often it crosses 0, which day of the week (feature engineering)', needs: ['ml.data.clue', 'ml.table.summary', salt.near], slips: ['The machine picks out what matters by itself, however raw I hand it over.', 'Every clue I can think of makes it better.', 'Hour 23 and hour 0 are far apart, one look at the numbers shows it.'], shows: ['write', 'say'] },""")

# ---- 3
rep("needs: ['ml.frame.look', 'ml.table.pick'], slips: ['and works","needs: ['ml.frame.look', 'ml.table.pick', 'ml.array.whole'], slips: ['and works")
after('ml.chart.kind',"""{ id: 'ml.chart.bell', can: 'draw for every place of the line how many fires I catch against how often I ring for nothing, and read the area under it: how often a real fire gets more points than a quiet night (ROC curve, AUC)', needs: ['ml.chart.line', 'ml.bell.line'], slips: ['A big area means that my line is in a good place.', 'When fires are very rare, a big area still means few rings for nothing.', 'A curve along the slant is half good.'], shows: ['write', 'read'] },""")
sub('ml.trial.luck',"'A small chance means the difference is big.', ","'A small chance means the difference is big.', 'The small number is the chance that they are really the same.', ")
after('ml.trial.wrong',"""{ id: 'ml.trial.book', can: 'find a table out in the world, read where it comes from and what I may do with it, and keep the whole trial in a notebook on my own laptop, words, code and charts in turn, that still runs from the top after a fresh start (Jupyter, Colab, Kaggle)', needs: ['ml.trial.fair', 'ml.chart.line', 'ml.gap.find', salt.file, 'base.app.install', 'base.web.address'], slips: ['The boxes ran from top to bottom, because that is how they stand there.', 'When I delete a box, what it made is gone too.', 'Thousands of people have downloaded this table, so it is clean.'], shows: ['write', 'say'] },""")

# ---- 4
rep("Claude Shannon found that number in 1948 while thinking about telephone lines, and Ross Quinlan used it to grow trees, starting from a riddle about chess endings.","Claude Shannon found that number in 1948 while thinking about how to send messages, and Ross Quinlan used it to grow trees, among them trees that judge the ends of chess games.")
need('ml.tree.muddle',"salt.lib")
sub('ml.tree.gain',"with big piles counting more than small ones, and choose","with big piles counting more than small ones, also when a question has three or four answers, and choose")
sub('ml.tree.many',"and why that is a trap'","why that is a trap, and what repairs it: divide by how finely the question cuts (gain ratio)'")
sub('ml.fit.taste',"and choose between tree and neighbours for a given table (inductive bias)', needs: ['ml.tree.depth', 'ml.scale.why']","choose between tree and neighbours for a given table, and explain why no learner is the best one for every problem (inductive bias, no free lunch)', needs: ['ml.tree.depth', 'ml.scale.why', 'ml.trial.fair']")
sub('ml.forest.vote',"star.chance]","star.chance, star.either]")
sub('ml.forest.left',"can: 'test each row only on the trees that never saw it, for a free honest score","can: 'work out why about a third of the rows is missing from every pile, and test each row only on the trees that never saw it, for a free honest score")
sub('ml.forest.left',"'ml.hold.why']","'ml.hold.why', star.never]")
rep("asked whether many weak guessers can make a strong one, and in 1989 Robert Schapire proved it: yes.","asked at the end of the 1980s whether many weak guessers can make a strong one, and in 1990 Robert Schapire had the proof in print: yes.")

# ---- 5
rep("In 1801 a new planet was lost behind the sun after a few weeks, and Gauss worked out where to look by making the misses as small as he could.","In 1801 a new planet was lost behind the sun after a few weeks. All Gauss had were some shaky sightings, and he worked out where to point the telescopes in December.")
sub('ml.walk.valley',"needs: ['ml.walk.rate']","needs: ['ml.walk.rate', star.flat]")
sub('ml.line.exact',"star.turn,","star.flat, star.turn,")
stuck=cut('ml.line.stuck')
after('ml.bend.count',"""{ id: 'ml.bend.yesterday', can: 'make clues out of the days before, yesterday and a week ago, and look several days ahead by feeding my own guesses back in (time series, lags)', needs: ['ml.bend.columns', 'ml.code.make', 'ml.hold.apart', salt.near], slips: ['For the day after tomorrow I just use the real number of tomorrow.', 'Nine days ahead is as easy as one, it is the same machine.', 'Shuffle the days first, like always.'], shows: ['write', 'say'] },""")
after('ml.walk.bend',"""{ id: 'ml.know.outside', can: 'notice that I am asked about something unlike anything in my table, and say so, by looking how far away the nearest old rows are (extrapolation, novelty)', needs: ['ml.bend.count', 'ml.near.distance', 'ml.scale.old', 'ml.bell.line'], slips: ['It gave an answer, so it knows something about it.', 'If every clue alone looks ordinary, the whole is ordinary.', 'The curve fitted well up to here, so it goes on fitting.'], shows: ['write', 'read', 'say'] },""")
sub('ml.walk.bend',"'ml.walk.rate', star.slope]","'ml.walk.rate', star.slope]")
after('ml.leash.square',stuck)
sub('ml.line.stuck',"can: 'say when \"in one go\" does not work: two columns that say the same, or far too many of them', needs: ['ml.line.exact']","can: 'say when \"in one go\" breaks down, two columns that say the same or more columns than rows, and show that a little leash repairs it', needs: ['ml.line.exact', 'ml.leash.square']")
sub('ml.why.sum',"needs: ['ml.why.lean', ","needs: ['ml.why.lean', star.expect, ")
sub('ml.know.enough',"star.chance, 'base.log.what']","star.chance, star.never, star.either, 'base.power.e', 'base.log.what']")
cut('ml.know.nobest')
after('ml.why.cure',"""{ id: 'ml.why.drift', can: 'keep measuring after it is in use, ring when its misses or its columns move away from the old ones, and tell a changed world from a broken gauge (drift)', needs: ['ml.why.lean', 'ml.hold.apart', 'ml.table.bins', 'ml.trial.wrong'], slips: ['It passed its test, so it stays good.', 'Worse guesses mean the machine has forgotten something.', 'The world has changed, so all the old rows go out.'], shows: ['write', 'say'] },""")

# ---- 6
sub('ml.odds.likely',"needs: ['ml.odds.glow', ","needs: ['ml.odds.glow', salt.lib, ")
sub('ml.odds.slope',"star.chain,","star.chain, star.log, star.growth,")
need('ml.odds.glow',"salt.lib")
sub('ml.soft.share',"also when a point is below 0 or enormous (softmax)', needs","also when a point is below 0 or enormous, and show that with two doors it is the glow from next door (softmax)', needs")
cut('ml.soft.two')
after('ml.soft.train',"""{ id: 'ml.soft.rare', can: 'give rare kinds more weight in the price, or draw them more often, only among the rows it learns from, and say what that does to the shares (imbalanced data, class weights, oversampling)', needs: ['ml.soft.train', 'ml.bell.trap', 'ml.hold.split'], slips: ['Copy the rare rows first and split afterwards.', 'Afterwards the shares still say how often it really happens.', 'Throw out common rows until both kinds are the same, that costs nothing.'], shows: ['write', 'say'] },""")
after('ml.soft.rare',"""{ id: 'ml.soft.honest', can: 'put all the guesses that said about 7 in 10 on one pile, count how many came true, and do that for every pile (calibration)', needs: ['ml.odds.train', 'ml.soft.share', 'ml.table.bins'], slips: ['It is right most of the time, so its odds are right too.', 'The shares make 1, so one of the doors has to be the right one.'], shows: ['write', 'read', 'say'] },""")
sub('ml.margin.trick',"can: 'compare rows as if they had many more columns without ever making them, and show it by hand for squares (kernel trick)', needs: ['ml.margin.kerb', 'ml.bend.count', star.dot]","can: 'show that the weights are only a mix of old rows, so that comparing rows two by two is all it ever needs, and then compare them as if they had many more columns without making any, by hand for squares and in code for the gatepost (kernel trick)', needs: ['ml.margin.kerb', 'ml.gate.rule', 'ml.bend.count', star.dot]")
sub('ml.fair.rules',"'ml.bell.line']","'ml.bell.line', 'ml.soft.honest']")

# ---- 7
sub('ml.hill.fit',"'ml.odds.likely', 'base.power.e']","'ml.odds.likely', star.bell, 'base.power.e']")
sub('ml.hill.class',"by comparing the hills, each as big as its kind is common (Gaussian discriminant analysis, LDA)', needs: ['ml.hill.fit', star.given]","by comparing the hills, each as big as its kind is common, one hill per column, and what goes wrong when two columns rise together (Gaussian naive Bayes, Gaussian discriminant analysis)', needs: ['ml.hill.fit', 'ml.bayes.log', star.given, star.together]")
sub('ml.hill.again',"and say why it can never get worse (Gaussian mixture, EM)","and check in every round that what I saw never gets less likely (Gaussian mixture, EM)")
after('ml.hill.again',"""{ id: 'ml.hill.odd', can: 'spot what belongs to nobody: it stands low on every hill, and how low is too low I choose from the old rows (anomaly detection)', needs: ['ml.hill.class', 'ml.know.outside', 'ml.bell.line'], slips: ['It has to belong to one of them, so take the nearest.', 'Strange means broken.', 'First I need examples of everything strange there is.'], shows: ['write', 'say'] },""")
sub('ml.axis.find',"star.shadow, star.multiply]","star.shadow, star.unit, star.multiply]")
sub('ml.axis.cast',"can: 'cast every row onto the first few directions and build it back, and measure what got lost', needs: ['ml.axis.find']","can: 'take the first direction out of the cloud and find the next one, cast every row onto the first few and build it back, and measure what got lost', needs: ['ml.axis.find', star.rest]")
sub('ml.taste.like',"by the angle between our ratings (cosine similarity, collaborative filtering)', needs: ['ml.near.weight', star.length, star.dot]","by taking away what each of us gives on average and then comparing the angle between our ratings (cosine similarity, collaborative filtering)', needs: ['ml.near.weight', 'ml.table.summary', star.angle]")

# ---- 8
sub('ml.net.bend',"star.multiply, star.slope]","star.multiply, star.slope, star.growth]")
sub('ml.net.deep',"can: 'say what \"one wide layer can do anything\" promises and what it does not, and choose wide or deep for a problem (universal approximation, depth and width)'","can: 'say what \"one wide layer can do anything\" promises and what it does not, choose wide or deep for a problem, and say what is odd about networks with more numbers than rows: past a certain size they often get better again (universal approximation, double descent)'")
sub('ml.back.chain',"star.chain, 'ml.loss.slope'","star.back, 'ml.loss.slope'")
sub('ml.engine.number',"salt.method]","salt.method, salt.plus]")
sub('ml.engine.rule',"'ml.back.chain']","'ml.back.chain', salt.hand]")
sub('ml.engine.order',"salt.inside]","salt.inside, salt.once]")
sub('ml.trick.start',"can: 'choose starting weights by chance and of the right size, and say","can: 'choose starting weights by chance and of the right size for how many lamps feed the next one, and say")
sub('ml.torch.net',"salt.heir]","salt.heir, salt.still]")
sub('ml.torch.load',"'ml.walk.round']","'ml.walk.round', salt.plus]")
sub('ml.torch.real',"can: 'run the very same file with the real PyTorch on my own laptop and compare the curves', needs: ['ml.torch.loop',","can: 'run the very same file with the real PyTorch outside the game, as a program and in a notebook, and compare the curves', needs: ['ml.torch.loop', 'ml.trial.book',")

# ---- 9
after('ml.cnn.fair',"""{ id: 'ml.cnn.why', can: 'cover up one piece of the picture after the other and see which piece changes the answer, to find out what it really looked at (occlusion map)', needs: ['ml.cnn.train', 'ml.forest.matter', 'ml.data.leak'], slips: ['It looks where I would look.', 'It named the thing correctly, so it saw the thing.'], shows: ['write', 'read', 'say'] },""")
cut('ml.self.duel')
sub('ml.self.dirt',"and walk back from pure dirt to a new drawing (diffusion)', needs: ['ml.self.keyhole', 'ml.hill.fit', salt.dice]","walk back from pure dirt to a new drawing, and say how that differs from a forger and a detective who train each other (diffusion, GAN)', needs: ['ml.self.keyhole', 'ml.hill.fit', 'ml.trick.own', 'ml.odds.miss', salt.dice]")

# ---- 10
sub('ml.recur.shape',"and write the shapes (one-to-many, many-to-one, many-to-many)', needs: ['ml.recur.step', 'ml.net.grid']","write the shapes, and build one with torch's ready layer (one-to-many, many-to-one, many-to-many)', needs: ['ml.recur.step', 'ml.net.grid', 'ml.torch.net']".replace("torch's","torch\\'s"))
need('ml.token.round',"salt.count")
small=cut('ml.chat.small'); after('ml.trans.sides',small)
after('ml.chat.thumbs',"""{ id: 'ml.chat.think', can: 'show on my own sums why writing the steps down first gets more answers right, and say how points for answers that can be checked train that (chain of thought, reasoning models)', needs: ['ml.chat.thumbs', 'ml.trial.luck'], slips: ['The steps it writes down are what really went on inside.', 'It thought for longer, so it is right.'], shows: ['write', 'say'] },""")
sub('ml.chat.choose',"and training it further, with a reason (prompting, retrieval, fine-tuning)', needs: ['ml.chat.stages', 'ml.mean.near']","and training it further, all of it or only a thin strip beside the frozen numbers, with a reason (prompting, retrieval, fine-tuning, LoRA)', needs: ['ml.chat.stages', 'ml.mean.near', 'ml.image.borrow']")
sub('ml.chat.limits',"needs: ['ml.chat.use', ","needs: ['ml.chat.use', 'ml.chat.think', ")
open(P,'w').write(t)
