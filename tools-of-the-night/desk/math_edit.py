import re
P='/Users/yaseenmo/Developer/unlit/src/content/skills/math.ts'
t=open(P).read()
def rep(a,b,n=1):
    global t
    c=t.count(a)
    assert c==n,(c,a[:90])
    t=t.replace(a,b)
def line(i):
    m=re.findall(r"^ *\{ id: '"+re.escape(i)+r"',.*\n",t,re.M); assert len(m)==1,(i,len(m)); return m[0]
def sub(i,*prs):
    l=line(i); n=l
    for a,b in prs:
        assert n.count(a)==1,(i,a,n.count(a)); n=n.replace(a,b)
    rep(l,n)
def drop(i): rep(line(i),'')
I=' '*12
def sk(i,can,needs,slips,shows,mixes=()):
    q=lambda s:"'"+s.replace("'","’")+"'"
    ns=', '.join(n if n.startswith('salt.') else q(n) for n in needs)
    mx=f" mixes: [{', '.join(map(q,mixes))}]," if mixes else ''
    return f"{I}{{ id: {q(i)}, can: {q(can)}, needs: [{ns}],{mx} slips: [{', '.join(map(q,slips))}], shows: [{', '.join(map(q,shows))}] }},\n"
def after(i,s): l=line(i); rep(l,l+s)
def before(i,s): l=line(i); rep(l,s+l)
def house(i,title,idea,skills): return f"        {{\n          id: '{i}', title: '{title}', isNew: true,\n          idea: '{idea}',\n          skills: [\n{skills}          ],\n        }},\n"

# ---------- header
rep("from one arrow up to the few patterns hidden in a wall of numbers. Fifty-five\n * houses on nine streets","from one arrow up to the few patterns hidden in a wall of numbers. Fifty-seven\n * houses on nine streets")
rep("Station is the calculus and chance that Dawnwick needs. It stands on The Compass\n * alone, so somebody on the way to Dawnwick or Foxwick can go straight there.\n */",
"""Station is the calculus and chance that Dawnwick needs. It stands on The Compass
 * alone, so somebody on the way to Dawnwick or Foxwick can go straight there.
 *
 * Two houses teach what other courses take for granted: how to read a maths book
 * (`math-signs`) and what a proof is (`math-argue`). No house before The Doubter's
 * Bench asks for a proof, and every proof after it stands on that house.
 *
 * Every program here has to end within what the game allows for one check: two
 * million lines, a loop on one line counting once a round (src/engine/python/limits.py).
 * That is why the builds and finals name their sizes. Change one, count again.
 */""")
rep("dict: '65.dict.count',\n","dict: '65.dict.count',\n  power: '65.num.power', cut: '65.text.cut', close: '65.find.close', raise: '65.err.raise', art: '65.nest.shape',\n")

# ---------- 1 The Compass
sub('math.vector.add',("draw it tip to tail'","draw it tip to tail (adding vectors)'"))
sub('math.vector.mix',("also halves and below zero'","also halves and below zero (a linear combination)'"))
sub('math.vector.line',("any amount of one arrow'","any amount of one arrow (the parametric form)'"))
sub('math.map.breaks',("prove that a rule is not linear by showing one case where it fails","show that a rule is not linear with one case where it fails"))
sub('math.product.splits',("show on numbers and then for every matrix that","show on numbers, and then with letters in their place, that"),("'math.map.linear']","'math.map.linear', 'base.brackets.open']"),("'Two examples that work are a proof.'","'A(2u) is 4 times Au, the 2 counts once for each number in u.'"))
sub('math.dot.length',("'base.root.square']","'base.root.square', salt.power]"))
sub('math.dot.angle',("from the dot product and the two lengths'","from the dot product and the two lengths: first its cosine, then back from the cosine to the angle'"),("'base.trig.circle']","'base.trig.circle', salt.lib]"),("'The dot product is the angle.'","'The dot product is the angle.', 'What comes out of the division is already the angle.'"))
signs=house('math-signs','The Chart Engraver','Mathematicians write as little as they can get away with. Learn their shorthand, and every maths book on earth opens.',
 sk('math.sign.which','read the small numbers and the Greek letters, x₂, v₃, a₂₃, λ, θ, and say which number of which list or table is meant',['math.table.entry','math.vector.many','base.letter.unknown'],['x₂ is x times 2.','a₂₃ is the twenty-third number.','λ is a fixed number that I should know, like π.'],['read','hand'])
+sk('math.sign.sum','turn a big Σ into a loop, and a loop into a Σ',['math.sign.which','math.dot.product','salt.count'],['The number on top says how many I add, wherever it starts.','The Σ of products is the two Σ multiplied.'],['hand','write','read'])
+sk('math.sign.set','read R³, "x in R³" and {x in R² : x₁ + x₂ = 0}, and name one thing that is in it and one that is not',['math.sign.which'],['The two dots mean divide.','A set is a list, so somebody has to write out everything in it.','R³ is a number to the power of 3.'],['read','hand','say'])
+sk('math.sign.map','read T: R³ → R² with T(x) = Ax, and say what goes in, what comes out and how big A is',['math.sign.set','math.map.sizes','math.product.fits'],['R³ → R² means that A is 3 by 2.','T(x) is T times x.'],['read','hand'])
+sk('math.sign.book','take a sentence out of a maths book, say it in plain words, and make a small example of it before I answer anything',['math.sign.map'],['I look for the numbers in it and start calculating.','"Let A be a 3 by 5 matrix" means I ought to know which one.'],['say','hand']))
rep("          ],\n        },\n      ],\n      build: {\n        id: 'kite-post'","          ],\n        },\n"+signs+"      ],\n      build: {\n        id: 'kite-post'")
def build(i,job=None,lines=None,uses=None,toy=None):
    global t
    s=t.index(f"id: '{i}', title:"); e=t.index("      },\n",s); b=t[s:e]; n=b
    if job: n=re.sub(r"job: '[^']*'",lambda m:"job: '"+job+"'",n,1)
    if toy: n=re.sub(r"toy: '[^']*'",lambda m:"toy: '"+toy+"'",n,1)
    if lines: n=re.sub(r"lines: \d+",f"lines: {lines}",n,1)
    if uses: n=re.sub(r"uses: \[[^\]]*\]","uses: ["+', '.join(u if u.startswith('salt.') else f"'{u}'" for u in uses.split())+"]",n,1)
    t=t[:s]+n+t[e:]
build('kite-post','An empty file. The winds stand in a table, each column the arrow of one hour, and the hours are a list. Say where the kite comes down, how far that is from every ring, and whether it flew through (1 step or less away). For each miss, print the arrow that was missing and which wind points most nearly that way. Draw roofs, rings and the path on a grid of characters. Then hold the town up to a pond: a small matrix mirrors every wind and every ring, and the program shows that the same hours still fly through the same rings.',40,
 'math.vector.add math.vector.scale math.vector.between math.vector.mix math.vector.many math.table.column math.map.matrix math.product.mix math.product.splits math.dot.length math.dot.angle salt.floor salt.line')

# ---------- 2 The Lattice
sub('math.story.table',("and say which column is which letter'","and say which column is which letter (the augmented matrix)'"))
sub('math.system.crossing',("'base.line.draw']","'base.line.draw', 'base.equation.solve']"))
sub('math.echelon.spot',("the staircase form and the finished form","the staircase form (echelon) and the finished form (reduced echelon)"))
sub('math.echelon.up',("and zeros above it as well'","and zeros above it as well, and know that everybody ends at the same one, whatever moves they made'"),("'I start clearing upwards from the top.'","'I start clearing upwards from the top.', 'Her staircase has other numbers than mine, so one of us is wrong.'"))
sub('math.pivot.count',("read none, one or endlessly many answers off the pivots","read none (inconsistent), one or endlessly many answers off the pivots"))
sub('math.null.zero',("find out from the free letters whether it has more'","find out from the free letters whether it has more than all zeros (a nontrivial one)'"))
sub('math.null.arrows',("one arrow for each free letter, up to five letters'","one arrow for each free letter, up to five letters, and clear the fractions out of an arrow when only whole numbers make sense'"),("'A letter that is free gets no line in the arrow.'","'A letter that is free gets no line in the arrow.', 'I multiply only the numbers that are fractions.'"))
build('slip-reader','An empty file. The market throws you till slips as lines of text: so many of this, so many of that, and a total. Turn them into a table, reduce it with exact fractions, and answer in words: every price, or the first slip that cannot be true together with the ones before it, or which prices are still open and what one more slip would have to show.',60,
 'math.story.equation math.story.table math.story.check math.echelon.exact math.pivot.program math.pivot.free math.pivot.count math.system.broken math.vector.scale math.null.shift salt.cut')

# ---------- 3 The Glassworks
sub('math.span.shape',("say whether what you can reach is a single point, a line, a sheet or everything'","say whether what you can reach (the span) is a single point, a line, a sheet or everything, and what is lost when one arrow is taken away'"),("'The span is just the arrows themselves.'","'The span is just the arrows themselves.', 'With one arrow less I always reach less.'"))
drop('math.span.drop')
argue=house('math-argue','The Doubter’s Bench','Somebody says "always". Make a stubborn person agree with it, or catch it with a single case.',
 sk('math.argue.all','tell "always" from "there is one", and say what settles each: one case that fails ends an "always", a thousand that work do not prove it',['math.map.breaks','base.logic.ifthen'],['It worked for everything I tried, so it is always true.','The opposite of "all lamps are lit" is "no lamp is lit".'],['hand','say'])
+sk('math.argue.letters','prove something for every case at once, with letters instead of chosen numbers and with nothing but what the words mean',['math.argue.all','math.product.splits'],['I pick two arrows and show it for those.','I start with what I want to prove and work on it until 0 = 0 comes out.'],['hand','say'])
+sk('math.argue.turn','keep "if A then B" apart from "if B then A", turn it into "if not B then not A", and know that "exactly when" needs both ways',['math.argue.all','base.logic.ifthen'],['If it goes this way, it goes the other way too.','A does not hold, so B cannot hold either.'],['hand','say'])
+sk('math.argue.suppose','prove that something cannot be: suppose it is, and follow that until it breaks (a contradiction)',['math.argue.letters','math.argue.turn','math.system.broken'],['Nonsense came out, so I must have made a mistake on the way.','I may not suppose something that is false.'],['hand','say'])
+sk('math.argue.doubt','go through somebody’s argument line by line, ask "why may you do that?", and find the line that does not follow',['math.argue.letters','math.argue.turn'],['The last line is true, so the argument is right.','I cannot find the mistake, so there is none.'],['read','hand','say']))
rep("        {\n          id: 'math-independent'",argue+"        {\n          id: 'math-independent'")
sub('math.indep.meaning',("'math.span.drop'","'math.span.shape'"),("say what dependent means","say what linearly dependent means"))
drop('math.indep.three')
sub('math.indep.glance',("or one a multiple of another'","or one a multiple of another, and know three arrows where looking at pairs is not enough'"),("'The zero arrow does no harm.'","'The zero arrow does no harm.', 'No two of the three are multiples of each other, so they are independent.'"),("shows: ['read', 'say']","shows: ['read', 'hand', 'say']"))
sub('math.indep.prove',("'base.logic.ifthen'","'math.argue.letters', 'math.argue.turn'"),("'I pick two arrows as an example, that is enough.', 'I start with what I want to prove.'","'I begin with \"both amounts are 0\", because that is how it has to end.', 'u + v and u - v look different, there is nothing to show.'"))
sub('math.subspace.test',("does stretching stay in it'","does stretching stay in it (a subspace)'"),("needs: ['math.span.shape']","needs: ['math.span.shape', 'math.sign.set', 'math.argue.letters']"))
sub('math.subspace.fail',("like a line that misses zero or a quarter of the page'","like a line that misses zero, a quarter of the page, or two lines taken together'"),("needs: ['math.subspace.test']","needs: ['math.subspace.test', 'math.argue.all']"),("because adding stays in it.'","because adding stays in it.', 'Two lines through zero are fine, so both together are fine.'"))
sub('math.basis.null',("'The free columns themselves are the basis.'","'The free columns themselves are the basis.', 'I leave out the zeros, so an arrow of four numbers becomes one of two.'"))
sub('math.rank.dimension',("'A sheet in space is the same as R^2.'","'A sheet in space is the same as R², so R² is a part of R³.'"))
sub('math.abstract.rules',("check the ten rules for a strange set","check the ten rules (axioms) for a strange set"),("'math.subspace.fail']","'math.subspace.fail', 'math.argue.doubt']"))
sub('math.abstract.size',("'math.null.zero']","'math.null.zero', 'math.argue.suppose']"))
build('button-box',lines=75)

# ---------- 4 The Mirrors
sub('math.move.turn',("from where the two steps land'","from where the two steps land, also about one of the three directions in space, where that step stays put'"))
sub('math.move.slide',("a third number that is always 1'","a third number that is always 1, and in space a fourth'"))
sub('math.algebra.false',("'math.move.flat']","'math.move.flat', 'math.argue.all']"))
sub('math.algebra.prove',("'math.algebra.sum']","'math.algebra.sum', 'math.argue.letters']"))
sub('math.onto.shape',("and that both together need a square one'","that both together (bijective) need a square one, and which missing number makes a map the one or the other'"),("'math.onto.onto']","'math.onto.onto', 'math.pivot.unknown']"),("if the numbers are right.'","if the numbers are right.', 'Any number except 0 will do.'"))
drop('math.onto.entry')
sub('math.onto.kernel',("'math.null.same']","'math.null.same', 'math.argue.turn']"))
build('crystal',lines=95)
rep("'math.algebra.power', 'math.vector.between'],\n      },","'math.vector.between', 'math.vector.line', salt.floor],\n      },")

# ---------- 5 The Painters' Yard
sub('math.cofactor.three',("by hand along the slants, and know","by hand along the slants, say that it is how many times bigger every volume gets, and know"),("needs: ['math.det.two']","needs: ['math.det.area']"))
sub('math.cofactor.expand',("into smaller ones, with the right signs'","into smaller ones, with the right signs, and choose the one with the most zeros, up to 4 by 4'"),("but leave the column in.'","but leave the column in.', 'It has to be the top row, another one gives another answer.'"))
drop('math.cofactor.choose')
sub('math.cofactor.moves',("say what each row move does to it, and use that to get it from a staircase'","say what each row move does to it and why, and get it from a staircase by multiplying down the slant'"),("the sign of every number in the matrix.'","the sign of every number in the matrix.', 'I divided a row by 3 to get a 1, that does not matter here.'"))
sub('math.cofactor.whole',("and what happens when the whole matrix is'","when the whole matrix is, and when it is flipped'"),("'base.power.what']","'math.table.flip', 'base.power.what']"),("'Twice the matrix, twice the determinant.'","'Twice the matrix, twice the determinant.', 'Flipping turns the sign, like a mirror.'"))
sub('math.inverse.check',("by multiplying both ways round'","by multiplying both ways round, and know its determinant without working it out'"),("'math.times.entry']","'math.times.entry', 'math.det.product']"),("'All ones has to come out.'","'All ones has to come out.', 'Its determinant is the old one with a minus.'"))
sub('math.same.link',("'base.logic.ifthen'","'math.argue.turn'"))
sub('math.same.square',("when the matrix is not square'","when the matrix is not square, and when a tall or a wide one can still be undone from one side'"))
sub('math.same.judge',("'math.algebra.false']","'math.algebra.false', 'math.argue.doubt']"),("'It is true, I found an example.', 'If it goes this way, it goes the other way too.'","'It is true, I found an example.', 'It sounds like one of the twelve sentences, so it is true.'"))
before('math.lu.split',sk('math.lu.move','write one row move as a small matrix standing on the left, and say why gluing the identity on collects them all',['math.row.note','math.times.chain','math.inverse.glue'],['For r2 - 3 r1 the -3 goes into the first row.','It stands on the right, because I do it afterwards.'],['hand','write','say']))
sub('math.lu.split',("needs: ['math.echelon.down', ","needs: ['math.lu.move', 'math.echelon.down', "))
sub('math.coords.back',("turn her numbers back into yours'","turn her numbers back into yours, or straight into those of a third person'"))
build('crooked-picture',lines=110)

# ---------- 6 The Weather Station
rep("In 1965 Sister Mary Kenneth Keller wrote her doctor’s thesis about programs that find such rules by themselves.","In 1965 Sister Mary Kenneth Keller wrote her doctor’s thesis about a program that looks at the first few slopes of a formula and guesses the rule for all the next ones.")
sub('math.slope.here',("see what the slope settles on'","see what the slope settles on (the derivative)'"))
sub('math.slope.power',("without trying it out'","without trying it out, and show for x² why it is 2x'"))
sub('math.slope.flat',("and tell a top from a bottom from neither'","and tell a top from a bottom from neither by how the slope itself is changing there (the second derivative)'"))
sub('math.chain.product',("the slope of two things multiplied'","the slope of two things multiplied, and of 1 divided by something'"),("is the product of the slopes.'","is the product of the slopes.', 'The slope of 1 over x is 1 over the slope of x.'"))
sub('math.gradient.table',("and chain two such tables by multiplying them'","chain two such tables by multiplying them, and make one of the second slopes'"))
sub('math.bell.many',("show that averages of many tries pile up as a bell, and that 4 times as many tries only halve the wobble'","say what many tries that do not care about each other add up to: averages add, squared wobbles add, the sum piles up as a bell, and 4 times as many tries only halve the wobble of the average'"),("'math.chance.run', ","'math.chance.run', 'math.chance.both', "),("'Twice as many tries, twice as exact.'","'Twice as many tries, twice as exact.', 'The wobbles add up, 3 and 4 make 7.'"),("shows: ['write', 'say']","shows: ['write', 'hand', 'say']"))
build('catapult',lines=130)

# ---------- 7 The Tuning Rooms
sub('math.eigen.check',("(its eigenvalue)","(its eigenvalue, k here, λ in books)"))
sub('math.poly.three',("open it up, try small whole numbers, divide the rest'","open it up, try small whole numbers, and take the bracket you found out of the rest'"),("'There are always three different ones.'","'There are always three different ones.', '2 makes it 0, so the bracket is (k + 2).'"))
sub('math.poly.blocks',("'math.cofactor.choose'","'math.cofactor.expand'"))
sub('math.eigspace.apart',("'math.indep.prove']","'math.indep.prove', 'math.argue.suppose']"))
sub('math.herd.long',("and from its arrow in what ratio'","from its arrow in what ratio, and draw where different starts go'"))
build('pond','An empty file. A pond, given twice. Once as two numbers, all the fish and the herons that eat them, and once as three ages of fish, with shares for who grows up, who is born and who is taken. Build both matrices, run them year by year and draw them. Then say without running: from the first, whether fish and herons die out, grow or swing, how fast, and how many years one swing takes, from the second, in what mix of ages it ends up. Find by halving again and again how large a share of the grown fish may be caught each year so that the pond lasts. Check every forecast against 200 years of running, and print where the two part.',145,
 'math.herd.model math.herd.long math.herd.repeat math.eigen.check math.poly.two math.poly.slant math.eigspace.basis math.diag.power math.spin.find math.spin.read math.dot.unit salt.close')

# ---------- 8 The Plumb Line
sub('math.shadow.bound',("needs: ['math.shadow.why']","needs: ['math.shadow.why', 'math.argue.letters']"))
sub('math.nearest.matrix',("that does it for every place, and say","that does it for every place, from square arrows or from crooked ones, and say"))
after('math.curve.many',sk('math.curve.weigh','give careful marks more say than hasty ones by multiplying their whole rows',['math.fit.why','math.curve.many','math.row.scale'],['Multiplying a row never changes the answer, I learned that on my first day here.','I multiply the row, but not the number behind the bar.'],['hand','write','say'],['math.row.scale']))
build('tide-clock',lines=165)

# ---------- 9 The Orrery
sl=line('math.wave.slope'); rep(sl,'')
before('math.wave.weights',sk('math.wave.parts','find the area under something like x times sin x by running the product rule backwards',['math.slope.back','math.chain.product','math.chain.wave'],['The area of a product is the product of the areas.','I got an answer, and there is no way to check it.'],['hand']))
sub('math.wave.weights',("'math.square.weights']","'math.square.weights', 'math.wave.parts']"))
sub('math.wave.apart',("'base.trig.rules']","'base.trig.rules', 'math.argue.letters']"))
after('math.fourier.loudest',sk('math.fourier.false','show two different waves that leave exactly the same list of moments, and say how often you have to look to tell them apart',['math.fourier.sample'],['Every number in the list is exact, so nothing is lost.','A wave that is too fast for the list just does not show up in it.'],['hand','write','say'])
 +sl.replace("for polynomials and for waves'","for polynomials and for waves, and see that taking it twice only stretches a wave'").replace("'math.chain.wave'], slips","'math.chain.wave', 'math.eigen.check'], slips"))
why=line('math.symm.why'); rep(why,'')
after('math.symm.bowl',sk('math.symm.why','show why this split always works: the arrow where the bowl is steepest is a special one, go to everything square to it, and start again',['math.symm.form','math.four.across','math.gradient.arrow'],['It can fail when a number comes twice.','I checked three such tables, so it holds for all.'],['say','hand']))
sub('math.symm.form',("as a table, and turn it until the xy is gone'","as a table (a quadratic form), and turn it until the xy is gone'"))
sub('math.symm.bowl',("tell a bowl from a hill","tell a bowl (positive definite) from a hill"),("or the pivots'","or the pivots, also for a hill with two dials from its second slopes'"))
sub('math.compress.keep',("and how big the mistake is'","how big the mistake is, and that no other choice of as many layers makes it smaller'"),("'What I leave out is always noise.'","'What I leave out is always noise.', 'The rows with the biggest numbers would do just as well.'"))
rep("Karl Pearson looked for that direction in 1901.","Karl Pearson asked in 1901 for the line that lies closest to all the points, and it is the same one.")
build('moth-album','An empty file. Thirty moths, each half a wing of 10 by 8 numbers, the other half is its mirror. Take the average wing away, find the strongest patterns with your own power method, one after the other, and store every moth in as few numbers as you can defend. Draw the average, the patterns and any moth from its few numbers. Name the nearest moth to a new wing, or say that it is none of them. Slide slowly from one moth to another through the few numbers, and print how much was saved and what was lost.',195)

# ---------- finals
def final(i,job,lines,uses,breaks=None):
    global t
    s=t.index(f"id: '{i}', title:"); e=t.index("    },\n",s); b=t[s:e]
    assert "'" not in job, i
    n=re.sub(r"job: '[^']*'",lambda m:"job: '"+job+"'",b,1)
    n=re.sub(r"lines: \d+",f"lines: {lines}",n,1)
    n=re.sub(r"uses: \[[^\]]*\]","uses: ["+', '.join(u if u.startswith('salt.') else f"'{u}'" for u in uses.split())+"]",n,1)
    if breaks: n=re.sub(r"breaks: '[^']*'",lambda m:"breaks: '"+breaks+"'",n,1)
    t=t[:s]+n+t[e:]
final('math-final-foundry',
 'On the slate, with Marit at your shoulder: four powders and four rules of an order make a table of 4 by 5, and the same smudged number k stands in it twice. Reduce it. For which k can the glass be mixed, and for which are there endlessly many ways? Write all of them with one arrow for each free powder, and show her why any two of them differ by a mix that makes nothing. Prove that the mixes that make nothing form a place of their own, and that those that make exactly one spoon do not. Name a basis of what the powders can reach and one of what makes nothing, with rank and nullity, and say how many numbers stand in an arrow of each. She remembers a shelf of three grains and five powders on which only zero of everything made nothing: say why it never existed. Then make her three rules for one pot of which any two can be kept, but never all three. '
 'In code: read lines of text such as "A2B + C -> AC + B" (a capital letter is a kind of grain, the number after it says how many are in one lump, up to 8 lumps in a line). If there is one independent way to make a line come out even, print it in the smallest whole numbers, or say that some lump would have to be zero or less. If there are several, say how many and print a whole-number basis. If there is none, say that only zero of everything works. Then the orders: they ask for glasses, one table says what powders a glass takes in the old recipes, another what grains are in a powder, so the two have to be chained first. For each order print one way to mix its grains from the store, or "cannot be mixed", and name the powders that are spare and what they could be made of. Everything exact, no rounding anywhere, and the program checks every answer before it prints it.',
 200,'math.story.equation math.story.table math.story.check math.echelon.down math.echelon.up math.echelon.exact math.pivot.unknown math.pivot.count math.pivot.program math.null.arrows math.null.shift math.null.special math.null.same math.span.can math.subspace.why math.subspace.fail math.subspace.home math.basis.cut math.basis.null math.rank.nullity math.rank.possible math.indep.relation math.system.build math.argue.letters math.times.story salt.cut salt.dict',
 'Marit starts writing grains inside brackets, "A(BC)2", never one bracket in another. And the powder that every answer leans on runs out this morning, though the orders could still be mixed without it.')
final('math-final-ferry',
 'On the slate: a boat’s place across the harbour and its speed are two numbers, and the old captain’s log says how fast each is changing at every moment, as a 2 by 2 matrix. Find its numbers and arrows, check them against the slant and the determinant, split it, and turn the log into the matrix for one whole minute, exactly, with e. Where is the boat after 20 minutes if nobody steers, and what becomes of it in the end? Show why one push cannot always reach the pier and two can, and for which missing number in the engine’s table even two cannot. The captain’s notebook ends with four rules about matrices, among them "if A times B is 0, one of them is 0". Say of each whether it always holds, with a reason or a matrix that breaks it, and build the engine table he dreamed of, or say why there is none. '
 'In code: across and along the harbour the current does its work separately, so the log is two blocks of 2 by 2. Get the matrix for one minute by taking many tiny steps, and say of each block, from the two numbers of its minute, whether a boat left alone drifts off, settles or circles, how much a minute changes it, and how long one circle takes. Then, given B (what rudder and engine do, 4 by 2), a start, a goal and n minutes, build the big table that says how every push shows up at the end. Say whether the goal can be reached at all. If it can, find the pushes with the smallest sum of squares that land there, sail them, and print the path as a drawing, the fuel, and the miss (less than a millionth). If not, find the pushes that end nearest and print the distance. Find the smallest n from which every goal can be reached.',
 240,'math.herd.model math.poly.two math.poly.slant math.poly.blocks math.eigspace.basis math.diag.build math.diag.check math.diag.power math.herd.long math.spin.find math.spin.read math.flow.step math.flow.exact math.algebra.power math.algebra.blocks math.algebra.false math.times.fits math.span.every math.onto.onto math.onto.shape math.shaky.shortest math.shaky.tool math.fit.normal math.nearest.far math.same.judge math.same.make',
 'The engine gets a limit: no push may be bigger than 1. The best list breaks it, and just cutting the pushes off makes the ferry miss the pier, so it has to find out how many more minutes it needs. Then one engine fails half way, and the rest has to be planned again from where the boat is.')
final('math-final-survey',
 'On the slate: four roofs, five notes, every row with one 1 and one -1. Find the mixes of rows that go once round a ring, and use one of them to prove that no heights fit all the notes. Fix one roof at 0, find the least wrong heights, and show with dot products that the misses stand square to every column. One note was taken with twice the care: what does that change? For the smallest ring of three roofs, build the one matrix that turns any notes into the nearest ones that fit. And from the old office one sheet of Octave is left, with what was typed and what came out: a table was split, its rows shuffled, a system solved. Say what the sheet asked, which of its numbers are only dust, and why its answer cannot be trusted. '
 'In code: the differences come over by lamp, in groups of four lamps that count and three that keep watch, so that one wrong lamp in a group can be found and put right. Then a hundred notes for up to fifteen roofs: roof, roof, difference, how careful the person was (twice as careful means its row times two). Find which roofs hang together, and fix one roof in each group at 0, because only differences can be known. Find the best heights. Split the matrix once and use the halves for everything after. For a give or take, shake the notes a few hundred times by as much as they usually miss, solve again, and see how far each height jumps. Print heights, give or take and misses. Find the note that was most likely written down wrong, take it out, and show how much calmer it gets. For five places where a new note could be taken, say which one would help most.',
 270,'math.fit.setup math.fit.normal math.fit.why math.fit.one math.fit.predict math.four.find math.four.sizes math.four.reason math.nearest.why math.nearest.matrix math.lu.solve math.lu.swap math.lu.cost math.data.spread math.data.standard math.data.mean math.shaky.number math.shaky.guard math.octave.dust math.octave.solve math.octave.marks math.curve.many math.curve.weigh math.null.guard',
 'A storm takes out the only bridge between two groups of roofs, so the table suddenly has a column too many and the answers explode. And one of the people who took notes counts in feet.')
final('math-final-rumour',
 'On the slate: three people pass a story on with given chances. Write the table. Find all three of its numbers (one of them you know before you start), say whether it can be split at all, find the shares that never change and why you may cut that arrow until it adds up to 1, and write a formula for the chance that the story is with Elma after n tellings. How quickly is the start forgotten? Then a clue: picture 1,000 mornings like this one, and count in how many the smith began it, now that you know the maid had heard it by seven. '
 'In code: read who tells whom and how often, for up to ten people. Repair people who tell nobody. Rank everybody by how much their word travels, once by walking again and again, once by solving, and show that both agree to six places. Say whose silence would slow the story down most. Then a list of who had heard it by which hour. Play the story two hundred times from each start and count how often each person had heard it by then, and say why no share may be written down as exactly 0. Start from an equal belief, take one clue after the other, add logs, and print the three most likely starts with their chances. Last, let the program play fifty mornings where it knows who began, and print how often it would have been right. It has to cope with two groups that never talk, and with a street where the story goes back and forth for ever.',
 225,'math.markov.table math.markov.ahead math.markov.steady math.markov.why math.markov.web math.markov.rank math.herd.repeat math.herd.formula math.poly.three math.eigspace.basis math.eigspace.counts math.eigen.zero math.eigen.line math.diag.can math.chance.both math.chance.run math.given.crowd math.given.total math.given.rule math.given.update math.bell.fits math.bell.logs')
final('math-final-bell',
 'On the slate: prove that sin(mx) and sin(nx) stand square to each other from 0 to 2π for all whole m and n that differ, and say why no wave can then be mixed from the others. Find their length, work out the first four weights of a ramp, and draw the sum over it. Show that taking the slope twice only stretches each wave, and by how much. Then the polynomials up to x²: check that the area under two of them multiplied, from -1 to 1, keeps the four rules of a dot product, and straighten 1, x and x² into three that stand square. Show that those that are 0 at x = 1 form a place of their own, find a basis, and prove that every other basis of it has as many. '
 'In code: a recording is a list of up to a thousand numbers, so many a second. Say which speeds it cannot tell apart. Find the rhythms that are really there and not just noise, and say how you decided. Take out the pump, whose speed is known but not when it began. Rebuild the bell from as few waves as keep 95 percent of it, and draw before and after. Work out for each wave how fast it dies away. Then compare it with the voices of ten known bells, whatever their loudness, and name the most similar one with the angle between them, or say that it is none of them. Say why the cosine in there can never come out above 1. Test all of it on bells you made yourself, where you know the answer.',
 230,'math.wave.dot math.wave.rules math.wave.apart math.wave.unit math.wave.parts math.wave.weights math.wave.slope math.fourier.sample math.fourier.rebuild math.fourier.remove math.fourier.loudest math.fourier.false math.square.make math.square.weights math.square.free math.dot.angle math.dot.unit math.shadow.rest math.shadow.bound math.curve.logs math.data.spread math.abstract.rules math.abstract.subset math.abstract.size',
 'The next recording was made with half as many moments a second, and suddenly there are tones in it that nobody played. And the pump slowly gets faster, so taking out one speed no longer takes it out.')
final('math-final-theatre',
 'On the slate: show with a triangle why the dot product knows the angle between two arrows, the lamp will need it. Take a turn about one axis, a mirror and a slide, multiply them in the right order, and say from the determinant what becomes of left and right hands and of the size of a house, and what if everything is doubled. For which slant does the house go flat? Invert the 3 by 3 part by gluing, check it both ways, and use it to say which place on the stage a light spot came from. Once the stage is pressed onto the page, say which arrows vanish, why nothing can bring them back, and write the line of all places one spot could have come from. Find where that line meets a slanted floor, as one volume divided by another. Write the same turn as somebody would who sits in the box at the side. '
 'In code: read a small script (pieces with corners and faces, pieces hanging on other pieces, and moves over time). Build one matrix for each piece and each moment from the moves it inherits. Put the audience anywhere and turn the whole world for them. Press it flat, leave out faces that look away (by the arrow that stands on them), draw the others from far to near on a grid of characters, and shade them by the angle to the lamp. Undo it: for a spot in the picture and a known floor, say where on the stage that is. Print for each piece its volume before and after. Refuse a script that presses a piece flat and then wants to undo it.',
 320,'math.dot.why math.dot.angle math.move.turn math.move.stretch math.move.slide math.move.read math.move.flat math.times.chain math.times.order math.times.entry math.det.product math.det.cross math.det.zero math.cofactor.three math.cofactor.unknown math.cofactor.whole math.lu.cramer math.inverse.glue math.inverse.check math.inverse.solve math.inverse.reverse math.coords.find math.coords.back math.coords.map math.square.keep math.same.square math.system.plane math.vector.line math.onto.kernel salt.raise')
final('math-final-curtain',
 'On the slate: split a 3 by 2 matrix into turn, stretch, turn, and say why such a split exists even for an ugly one like this. Read its rank, its four rooms and how much it can stretch an arrow at most off it. Write it as two layers, leave the weaker one out and say how big the mistake is. Then turn 5x² + 4xy + 2y² until the xy is gone, show why the two new directions had to stand square, and say whether it is a bowl. '
 'In code: a grid of numbers with holes, about 10 by 14. Fill the holes with a first guess, find the strongest layers with your own method (no ready-made one), put their numbers into the holes, go on from there, and repeat until nothing changes. Decide how many layers to use by hiding some good numbers and seeing how well they come back. Print curtain, mended curtain, the error on the hidden ones, how many numbers the cards need compared with the whole cloth, and a list of layers with their strength. Then do the same with thirty small motifs as one cloud of points: name its two main directions and how much of the spread they keep, print the motifs on that map as letters, and find the one that belongs to another curtain.',
 260,'math.svd.picture math.svd.hand math.svd.rooms math.svd.why math.compress.layer math.compress.add math.compress.keep math.compress.power math.symm.right math.symm.split math.symm.form math.symm.bowl math.symm.why math.pca.main math.pca.centre math.pca.code math.pca.share math.pca.versus math.curve.over math.shaky.norm math.times.layers')
final('math-final-lamps',
 'On the slate: with s(z) = 1/(1 + e^(-z)), show that its slope is s times (1 - s). Take three lamps (wind, damp, out or not), write down how well the weights [0, 0] explain them, take logs, find both slopes with the chain rule by walking back through the steps, and take one step downhill. A lamp goes out 3 nights in 100: how likely is it that at least one of 40 does? And Oona’s hill is 40 - x² - 2y² high: which way is it steepest from her door, how steep is the lane that runs off slantwise, and which way stays level? '
 'In code: read a year of nights (wind, damp, age of the wick, out or not). Bring the columns to the same scale. Learn the weights by going downhill, check the slopes by nudging before you believe them, choose the push by yourself and stop when it is good enough. Keep a part of the year back, and print there how often it was right, how often "always says it stays on" would have been right, and what a warning is worth by counting it out on 1,000 lamps. For tonight, with four hundred lamps: the ten most in danger, how many are likely to go out, the chance that none does, and how much oil is enough in 95 of 100 such nights, once from the area under the bell and once by playing the night a thousand times.',
 240,'math.chain.links math.chain.growth math.chain.log math.chain.back math.chain.product math.gradient.one math.gradient.arrow math.gradient.way math.gradient.nudge math.descent.many math.descent.rate math.descent.stop math.bell.area math.bell.fits math.bell.logs math.bell.best math.bell.shape math.bell.many math.chance.not math.chance.both math.chance.expect math.chance.run math.given.crowd math.given.what math.data.standard math.slope.flat math.product.rows math.curve.over')

# ---------- topics
def topic(name,**k):
    global t
    l=[x for x in t.splitlines(True) if x.startswith("    { topic: '"+name+"'")]; assert len(l)==1,(name,len(l)); n=l[0]
    if 'lessons' in k: n=re.sub(r"lessons: \[[^\]]*\]","lessons: ["+', '.join(f"'{x}'" for x in k['lessons'].split())+"]",n)
    if 'why' in k:
        n=re.sub(r", why: '.*' \},\n$"," },\n",n); n=n.replace(" },\n",", why: '"+k['why']+"' },\n")
    rep(l[0],n)
topic('Vectors in R^n',lessons='math-vectors math-signs')
topic('Transformations as functions: domain, codomain, image',lessons='math-maps math-signs math-oneone')
topic('Final project 3: an application of your own',lessons='math-compress math-markov math-pca math-curves')
topic('Reading, judging and writing arguments',lessons='math-argue math-equivalent math-algebra math-independent')
topic('Cramer’s rule and the cofactor inverse',why='Cramer is taught as one area divided by another. The big formula for the inverse out of cofactors is left out, gluing does the same job in fewer steps at every size a player meets.')
topic('Pseudoinverse and shortest solutions',lessons='math-shaky math-equivalent')
topic('Graphs, networks and incidence matrices',lessons='math-four math-fit')
rep("    // What Dawnwick and Foxwick stand on\n","""    { topic: 'Reading the notation: R^n, sets with a rule, T: R^n to R^m, sums with a sigma', from: 'top', lessons: ['math-signs'] },
    { topic: 'What a proof is: always and sometimes, the reverse, "exactly when", contradiction', from: 'top', lessons: ['math-argue'] },
    { topic: 'Elementary matrices', from: 'top', lessons: ['math-lu'] },
    { topic: 'Left and right inverses', from: 'top', lessons: ['math-equivalent', 'math-shaky'] },
    { topic: 'Weighted least squares', from: 'top', lessons: ['math-curves'] },
    { topic: 'Sampling, and waves that look alike', from: 'top', lessons: ['math-fourier'] },
    // What Dawnwick and Foxwick stand on
""")
open(P,'w').write(t)
