p='/Users/yaseenmo/Developer/unlit/src/content/skills/ai.ts'
t=open(p).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a)
    t=t.replace(a,b)
t=t.replace("'ai-parrot'","'ai-gossip'")
r("title: 'The Harbour Parrot'","title: 'The Harbour Gossip'")
r("A parrot that has heard the whole harbour says the next word that usually comes. It sounds right, and that is a different thing from being right.","Somebody who has heard the whole harbour talk always says the word that usually comes next. It sounds right, and that is a different thing from being right.")
r("sorting letters and a parrot that talks.","sorting letters and a machine that gossips.")
r("The parrot shows next word, dial and fluent nonsense for real, and Dawnwick opens the inside.","The gossip shows next word, dial and fluent nonsense for real, and Dawnwick opens the inside.")
r("lessons: [], why: 'One course and the book. It is k-means with soft guesses, so it belongs next to clustering in Dawnwick (ml-cluster).'","lessons: ['ml-bells'], why: 'One course and the book. It is clustering with soft guesses, so it lives in Dawnwick.'")
r("large models', from: 'top', lessons: [], why","large models', from: 'top', lessons: ['ml-split', 'ml-tuning', 'ml-perceptron', 'ml-linear', 'ml-fit', 'ml-odds', 'ml-softmax', 'ml-hidden', 'ml-blame', 'ml-filter', 'ml-nearest', 'ml-tree', 'ml-margin', 'ml-boost', 'ml-cluster', 'ml-tokens', 'ml-attention', 'ml-voice'], why")
r("{ topic: 'Array thinking in code', from: 'top', lessons: [], why: 'Belongs to Starwick, where the arrays are. Foxwick uses plain Python only.' }","{ topic: 'Array thinking in code', from: 'top', lessons: ['ml-arrays'], why: 'Lives in Dawnwick. Foxwick uses plain Python only.' }")
open(p,'w').write(t)
