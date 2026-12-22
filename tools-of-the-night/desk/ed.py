import re,sys
B='/Users/yaseenmo/Developer/unlit/src/content/town/places/ml-'
E={}
def e(f,a,b,n=1): E.setdefault(f,[]).append((a,b,n))
# features
e('features',"the sticks without that column","",0)
e('features',"the other sticks without that column, then the numbers taken out","the sticks you kept, without that column, then the numbers taken out")
e('features',"So it was damp. She had it on the windowsill.","So it was damp. Mrs Adeyemi dries washing over her wood.")
e('features',"People call it a leak.","The word for it is a leak.")
e('features',"looks at one day and goes home","looks at one day and is sure of itself")
e('features',"Uncle guesses the tide. Never wrong. I think he peeks somewhere.","Uncle guesses how many fish. Never wrong. I think he peeks.")
e('features',"his clues, then the real tide. Write `giveaway(rows)`. Which clues equal the tide on every single day? Return their positions, counted from 0. The tide itself is not a clue.","his clues, then the fish that came in. Write `giveaway(rows)`. Which clues equal the fish on every single day? Return their positions, counted from 0. The fish are not a clue.")
e('features',"He reads the harbour sign. Then he shuts his eyes.","He asks the boats at breakfast. Then he shuts his eyes.")
e('features',"Tomorrow, made out of two old days. Like soup.","Tomorrow, made of two old days. Like bread pudding.")
# split
e('split',"People call each turn a fold.","Each turn is called a fold.")
# scale
e('scale',"Return the name whose reading `tonight` is furthest from its old average, in wobbles, up or down. On a tie, the first. Wobble: the root of the average squared gap from that average.","Return the name whose reading `tonight` is furthest from its old average, up or down, in wobbles. A wobble: square the old gaps, average them, take the root. Tie: the first.")
# nearest
e('nearest',"cat = [1, 5]\\nfish = [4, 1]\\nacross = cat[0] - fish[0]\\nup = cat[1] - fish[1]","spider = [1, 5]\\nfly = [4, 1]\\nacross = spider[0] - fly[0]\\nup = spider[1] - fly[1]")
e('nearest',"A cat here, a fish there. Two gaps between them.","A spider here, a fly there. Two gaps between them.")
# estimate
e('estimate',"Old cakes, `[eggs, minutes]`, the closest first. Tonight\\'s has 5 eggs. I ask two.","Dogs I washed, `[kilos, minutes]`, the closest first. Tonight\\'s weighs 5. I ask two.")
e('estimate',"No cake here ever took fourteen minutes. I say it anyway.","No dog here ever took fourteen minutes. I say it anyway.")
e('estimate',"I forgot the second one for years and blamed the kettle.","The day I forgot the second one, a small kettle needed nine hours.")
# error
e('error',"`practice` is steps off on the old target, `real` on a new one. Write `checkpoint(history, wait)`. Stop after `wait` weeks in a row without a new lowest `real`. Return its week, counted from 0.","`real` is how far off she is on a new target. Write `checkpoint(history, wait)`. Stop once `wait` weeks in a row bring no new lowest `real`. Return the week of the lowest one so far, from 0.")
e('error',"one `[practice, real]` a week, never empty","`[practice, real]` for each week, never empty")
e('error',"People call it overfitting, and it looks like progress.","That is overfitting, and it looks like progress.")
e('error',"She plays our song better every week. New songs, worse.","Our song, perfect. Anything else, and the neighbours close their windows.")
# alert
e('alert',"line = 0.5\\nfor grey in [0.2, 0.5, 0.9]:\\n    if grey >= line:\\n        print(\"look\", grey)","line = 0.5\\nfor step, creak in enumerate([0.2, 0.5, 0.9]):\\n    if creak >= line:\\n        print(\"step\", step, \"woke you\")")
e('alert',"""          { line: 3, visit: 1, pick: 'road' },
          { line: 3, visit: 2, pick: 'road' },
""","""          { line: 3, visit: 2, pick: 'road' },
          { line: 4, visit: 1, pick: 'value', wrong: ['step 0.5 woke you', 'step 2 woke you'] },
""")
e('alert',"'Somebody drew a line at 0.5. I only check.', 'Exactly on the line is enough. The `=` in there says so.'","'Three stairs at night. Somebody drew a line at 0.5. I only check.', 'Exactly on the line is enough. I say which step, not how loud.'")
e('alert',"Number two is only Berta. Berta burns everything.","Number two is only Stellan and his kettles. Sorry, Stellan.")
e('alert',"One stone in the soup, and they remember it for years.","One stone, one broken tooth. They still sing about it.")
# tree
e('tree',"Finish `partition(rows, cut)`.","Write `partition(rows, cut)`.")
e('tree',"Draws go to the first.","On a tie, the first.")
e('tree',"Draws: `SNOW`.","On a tie, `SNOW`.")
e('tree',"the first one on a draw","the first one on a tie")
e('tree',"Draws: `HIDES`.","On a tie, `HIDES`.")
# forest
e('forest','`"GO"`','`GO`',3)
e('forest','`"STAY"`','`STAY`',3)
e('forest',"the page numbers each member drew","page numbers each one drew, from 0")
e('forest',"On a draw, take the one read first.","On a tie, take the one read first.")
e('forest',"settles a draw by the alphabet","settles a tie by the alphabet")
e('forest',"who: 'A girl with a parcel'","who: 'A girl with a wet box'")
# cluster
e('cluster',"In `relocate(points, centers)`, every sheep picks its nearest dog, the earlier on a draw. When all have picked, each dog moves to the average of its sheep. A dog without sheep stays. Return the new places.","Write `relocate(points, centers)`. Every sheep picks its nearest dog, the earlier on a tie. When all have picked, each dog moves to the average of its sheep. A dog without sheep stays. Return the dogs\\' new places.")
e('cluster',"On a draw, the earlier dog.","On a tie, the earlier dog.")
e('cluster',"gives a draw to the later dog","gives a tie to the later dog")
e('cluster',"On a draw, they take the earlier pot.","On a tie, they take the earlier pot.")
e('cluster',"the first one on a draw","the first one on a tie",2)
e('cluster',"I have wondered for thirty years.","My brother said six. Ha.")
# linear
e('linear',"Lantern on the tray, please. No, do not tell me. Wait.","Your lantern here, my supper there. Hm. The lantern wins.")
e('linear',"I trusted big numbers for years.","It only talks louder.")
e('linear',"A cat likes flutes and bells, not drums.","An old horse likes flutes and bells, not drums.")
e('linear',"This was the old lamplighter\\'s. I weighed it. I said nothing.","I weighed the old lamplighter\\'s lantern. It felt light. I said nothing.")
e('linear',"The last one is my mother. A long lunch, then.","The last one lives upstairs from me. A long lunch.")
# perceptron
e('perceptron',"The same soup on three nights.","The same stew on three nights.")
e('perceptron',"ONLY THE CAT","ONLY THE OWL")
e('perceptron',"That took me thirty years.","My hands never learned that.")
e('perceptron',"People call this machine a perceptron.","A machine like this is a perceptron.")
e('perceptron',"Then shut on my aunt.","Then shut on Paz.")
e('perceptron',"Five hands. Now I see nines everywhere. In soup.","I shake hands now and think, nine. Nice to meet you.")
# fit
e('fit',"Sugar for each cup. Two aunts say what they wanted in the pot.","Three sugars a cup. Two aunts: their cups, and the spoons they wanted.")
e('fit',"and people call it the learning rate.","and its name is the learning rate.")
e('fit',"turns once and goes home","turns once and never looks at the walls again")
e('fit',"who: 'A man with a receipt'","who: 'A shopper, counting again'")
e('fit',"It says what I paid. Not what a pear costs.","I had eleven in my head. She said fifteen. Which one?")
# hidden
e('hidden',"Do not tell me. Eyes shut. You are... not my brother.","Eyes shut. One warm lamp, near the door. You are... no brother.")
e('hidden',"cat = 1\\nfor smell in [6, -8]:\\n    cat += smell\\nprint(max(0, cat))","snail = 1\\nfor taste in [6, -8]:\\n    snail += taste\\nprint(max(0, snail))")
e('hidden',"A cat smells fish, then soap. Above 0 it comes this way.","A snail tastes lettuce, then soap. Above 0 it comes out.")
e('hidden',"Below 0 the cat stays home.","Below 0 the snail stays in.")
e('hidden',"People call that row a hidden layer.","That row is a hidden layer.")
e('hidden',"The miss is the door\\'s glow minus `wanted`. Write `teach(row, cares, wanted, much)`. Lower each lit lamp\\'s mood by `much` times miss times care. Return all the moods.","The miss is that sum minus `wanted`. Write `teach(row, cares, wanted, much)`. Where `glow` is above 0, lower the mood by `much` times miss times care. Return all the moods.")
e('hidden',"watches one evening and goes home","watches one evening and thinks it knows them all")
# filter
e('filter',"So she has been eating next door. I see.","So she has been eating at Auri\\'s. I see.")
e('filter',"People call this a convolution.","Sliding and adding like this is a convolution.")
e('filter',"Every bump wakes her. And then I have to sing.","Every bump wakes her. Then we start again from the harbour.")
e('filter',"Fast asleep. I sang anyway. The gulls left.","Fast asleep. So now I may never stop walking.")
e('filter',"A real song. Twenty years I thought it was mine.","A real song. I told everybody it was mine.")
# sequence
e('sequence',"I missed that for a year.","Strangers take up time too.")
e('sequence',"hears no and goes home","hears one no and never listens again")
e('sequence',"who: 'A man who whistles'","who: 'An honest man'")
e('sequence',"I whistled at a wedding. When can I show my face?","I was honest about a hat. When can I show my face?")
# attention
e('attention',"I mixed them up more than once.","A big number is no badge.")
e('attention',"gives the best one everything and sends the rest home","gives the best one the whole ear and the others none")
# final
e('final',"I did that twice.","It happens more often than people say.")
e('final',"It happens to machines. It happened to me.","It happens to machines. It happens to people too.")
e('final',"who: 'A sceptical aunt'","who: 'A woman with washing'")
e('final',"My nephew says dry, every day. He is right a lot.","My neighbour says dry, every day. He is right a lot.")
e('final',"I will tell him gently. No. I will tell him.","Nothing at all. My wet sheets had a feeling.")
e('final',"who: 'A captain with a parrot'","who: 'A captain, dripping'")
e('final',"He is right ninety days in a hundred. My ship leaks.","My lookout is right nine days in ten. My ship leaks.")
e('final',"which did the parrot never get right","which did the lookout never get right")
e('final',"what the parrot said, day by day","what the lookout said, day by day")
bad=0
out={}
for f,l in E.items():
    s=open(B+f+'.ts').read()
    for a,b,n in l:
        if n==0: continue
        c=s.count(a)
        if c!=n: print('MISS',f,c,a[:70]); bad=1; continue
        s=s.replace(a,b)
    out[f]=s
if not bad:
    for f,s in out.items(): open(B+f+'.ts','w').write(s)
    print('written')
