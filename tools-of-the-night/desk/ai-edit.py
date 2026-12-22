p='/Users/yaseenmo/Developer/unlit/src/content/skills/ai.ts'
t=open(p).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a)
    t=t.replace(a,b)
r("name: 'The Tent Maze',\n      about","name: 'The Maze Walk',\n      about")
r("name: 'The Carousel',\n      about","name: 'The Painted Horses',\n      about")
r("noughts and crosses player","tic-tac-toe player")
r("and up to 34 dark-skinned women in 100.","and up to 35 dark-skinned women in 100.")
r("in a lagoon, on fire, and got more points than any human player usually does.","in a lagoon, on fire, and on average got about a fifth more points than people do.")
r("he said, because his boss's boss hated the word research.","he said, because the Secretary of Defense hated the word research.")
r("Stanislaw Ulam had the idea in 1946, ill in bed, playing one game of solitaire after another.","Stanislaw Ulam had the idea in 1946, getting over an illness and playing one game of solitaire after another.")
r("needs: ['ai.climb.walk', '65.rand.draw'], slips: ['Starting again","needs: ['ai.climb.walk', '65.loop.best'], slips: ['Starting again")
r("needs: ['ai.climb.walk', '65.rand.draw', 'base.power.negative', 'base.chance.what']","needs: ['ai.climb.walk', '65.rand.draw', 'base.power.negative', 'base.power.decimal', 'base.chance.what']")
r("needs: ['ai.next.count', 'ai.joint.scale', 'base.power.negative']","needs: ['ai.next.count', 'ai.joint.scale', 'base.power.decimal']")
# kite
r("cliffs of 10 by 10 places, five moves, a wind that pushes with unknown chances, gusty places,","cliffs of 10 by 10 places, five moves, a wind that pushes with unknown chances but never further than one place, gusty places,")
r("loaves delivered with trying switched off over 500 flights, crashes while learning, and a map","loaves delivered with trying switched off over 500 flights, crashes while learning with the guard and without, and a map")
r("the guard's rate of crashes is 0. And","with the guard nobody ever goes over the edge. And")
r("both ways agree within 0.03 with 5000 dreams","both ways agree within 0.05 with 20000 dreams")
# unused skills
r("and a hunt on a small board where one side has more pieces and the other moves further.","and a hunt on a small board where one side has more pieces and the other moves further, and both show their starting corner at the same moment, so the machine has to mix its corners in a way nobody can use against it.")
r("'ai.luck.grow', 'ai.bluff.stay',","'ai.luck.grow', 'ai.bluff.mix', 'ai.bluff.stay',")
r("every way step by step, and the finding","every way step by step with how many places the search for it had to hold at once, and the finding")
r("'ai.honest.never', 'ai.honest.why', 'ai.honest.max', 'ai.star.mix',","'ai.honest.never', 'ai.honest.step', 'ai.honest.why', 'ai.honest.max', 'ai.star.mix', 'ai.star.memory', 'ai.guess.stop',")
open(p,'w').write(t)
