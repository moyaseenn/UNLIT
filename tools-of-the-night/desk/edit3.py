import re
P='/Users/yaseenmo/Developer/unlit/src/content/skills/ml.ts'
t=open(P).read()
def rep(a,b):
    global t
    n=t.count(a); assert n==1,(n,a[:140]); t=t.replace(a,b)
def use(id,*x):
    global t
    i=t.index("id: '%s', title"%id); j=t.index("uses: [",i)+7; t=t[:j]+''.join("'%s', "%u for u in x)+t[j:]
# thinking first needs a ready-made reader, so it comes after it
m=re.findall(r"^            \{ id: 'ml.chat.think',.*\n",t,re.M)[0]; t=t.replace(m,'')
m=m.replace("needs: ['ml.chat.thumbs', 'ml.trial.luck']","needs: ['ml.chat.thumbs', 'ml.chat.use', 'ml.trial.luck']").replace("can: 'show on my own sums why writing the steps down first gets more answers right,","can: 'show with a ready-made talker and sums of my own that writing the steps down first gets more answers right,")
u=re.findall(r"^            \{ id: 'ml.chat.use',.*\n",t,re.M)[0]; t=t.replace(u,u+m)
rep("A small voice of our own is too small to reason. The player compares it on short sums, the story of the big ones is told.","A voice of our own is too small to reason, so this is tried with a ready-made one on the player\\'s own laptop.")
rep("report() gives the results of at least five guessers on the same hidden rounds: the average, your own neighbours with weights, your own tree, your own forest, and one from the library.","report() gives the results of at least six guessers on the same hidden rounds: the average, your own neighbours with weights, your own tree, your own forest, your own relay of small trees that each guess what is still missing, and one from the library. The neighbours try both rulers and both ways of scaling, and the report shows which pair won.")
rep("jump(X, y, leash, start) gets there","jump(X, y, leash, start) gets there")
use('ml-final-harbour','ml.near.other','ml.scale.share','ml.boost.rest')
i=t.index("id: 'ml-final-harbour'"); t=t[:i]+t[i:].replace('lines: 320','lines: 335',1)
rep("and the difference between the best two learners is tested by shuffling. At the end","the difference between the best two learners is tested by shuffling, and a drawing shows what happens to each of the three when 20 of the learning labels are swapped on purpose. At the end")
use('ml-final-bell','ml.boost.when')
rep("The muddle of a pile and the best first question, with one column among them that is different in every row.","The muddle of a pile, with logs and without, and the best first question, with one column among them that is different in every row. A small case in which the best first question leads to the worse tree.")
rep("Weights for AND, and why there are none for \"one or the other, not both\".","Weights for AND, and why there are none for \"one or the other, not both\". Three dots that a line can part in every way, and why no four can. How many rows are enough to choose between ten rules, and between a thousand.")
use('ml-final-chalk','ml.tree.gini','ml.tree.greedy','ml.know.shatter','ml.know.enough')
rep("with Adam and a stop at the best round. Then","with Adam and a stop at the best round. It starts three times from different weights and keeps the best of them. Then")
use('ml-build-guide','ml.walk.valley')
rep("It carries its own note: what it read, what it is for, what it is not for.","It carries its own note: what it read, what it is for, what it is not for, and why it cannot count the letters in a word.")
use('ml-build-voice','ml.token.odd')
rep("where_unsure(letter) marks the places where nobody can know.","where_unsure(letter) marks the places where nobody can know. The report says why a writer that only looks back has to try out whole fillings, and which kind of reader would not have to.")
use('ml-final-letters','ml.trans.sides')
open(P,'w').write(t)
