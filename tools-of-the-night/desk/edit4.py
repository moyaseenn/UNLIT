P='/Users/yaseenmo/Developer/unlit/src/content/skills/ml.ts'
t=open(P).read()
def rep(a,b):
    global t
    n=t.count(a); assert n==1,(n,a[:140]); t=t.replace(a,b)
rep("when the clue lies 2, 10 or 40 pieces back.","on made-up lines in which one earlier word, 2, 10 or 40 pieces back, decides what comes next.")
rep("each with its night, its bridge and its bank.","each with its night, its bridge and its bank, about ten in a row from every night.")
rep("rings for nothing at most once a week over all twelve bridges,","rings for nothing on at most 1 quiet night in 80, which is once a week over all twelve bridges,")
open(P,'w').write(t)
