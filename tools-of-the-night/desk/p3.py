B='/Users/yaseenmo/Developer/unlit/src/content/town/'
def go(f,rs):
    s=open(B+f).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
    open(B+f,'w').write(s)
go('places/ml-perceptron.ts',[
("down 1. Write `nudge(mark, height, person)`.","down 1. Otherwise it stays. Write `nudge(mark, height, person)`."),
("I never said a word about bells. It worked that out.","Never told it about bells. It worked that out."),
("or after a night with `0`.","or after one with `0`."),
("in a row, or `None` if never.","in a row, or `None`."),
("'`[clues, truth]`, where `1` is a person'","'`[clues, truth]`, truth `1` person, `-1` goat'"),
])
go('moths/dawnwick-2.ts',[("I say which of your two pushes hardest, 0 or 1.","I say which one pushes hardest, 0 or 1.")])
