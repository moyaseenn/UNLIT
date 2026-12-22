import json
f='src/content/town/places/ml-final.ts'; s=open(f).read()
G='''def guess(book, fog, k):
    near = sorted(book, key=lambda row: abs(row[0] - fog))[:k]
    ones = sum([row[1] for row in near])
    return 1 if ones * 2 > k else 0

'''
B=[[1,0],[2,0],[3,1],[4,0],[7,1],[8,1],[9,1]]
L=[[3,0],[2,0],[6,1]]
N=[(B,[[3,0],[8,1]],L),(B,[[3,1],[8,1]],L),([[1,0],[2,0],[4,0],[5,1],[8,1]],[[6,0],[9,0]],[[5,1],[4,0]]),([[1,0],[2,0],[4,0],[6,0],[9,0]],[[3,1],[8,1]],[[5,1],[2,0]]),(B,[],[[3,0],[9,1]]),(B,[[5,1],[6,1]],[[3,1],[1,0]])]
A=G+'''def choose(book, middle, last):
    def misses(nights, k):
        count = 0
        for fog, lamp in nights:
            if guess(book, fog, k) != lamp:
                count += 1
        return count
    best = 1
    for k in [3, 5]:
        if misses(middle, k) < misses(middle, best):
            best = k
    return [best, misses(last, best)]'''
A2=G+'''def choose(book, middle, last):
    best = None
    least = None
    for k in [1, 3, 5]:
        wrong = sum([guess(book, fog, k) != lamp for fog, lamp in middle])
        if least is None or wrong < least:
            least = wrong
            best = k
    return [best, sum([guess(book, fog, best) != lamp for fog, lamp in last])]'''
W=[(A.replace('misses(middle, k) < misses(middle, best)','misses(last, k) < misses(last, best)'),'chooses with the last basket, so nothing is left to be honest'),
(A.replace(' < misses',' <= misses'),'takes the biggest `k` on a tie, not the smallest'),
(A.replace('misses(last, best)]','misses(middle, best)]'),'reports how it did on the nights that chose it')]
ex=lambda c,a:(lambda d:(exec(c,d),d['choose'](*a))[1])({})
for n in N: print(ex(A,n),ex(A2,n),[ex(w,n) for w,_ in W])
q=lambda t:"'"+t.replace('\\','\\\\').replace("'","\\'").replace('\n','\\n')+"'"
ck='checks: [\n'+''.join(f"          {{ call: 'choose({', '.join(map(str,n))})', want: {ex(A,n)} }},\n" for n in N)+'        ],'
an='answers: [\n'+''.join(f'          {q(a)},\n' for a in(A,A2))+'        ],'
wr='wrong: [\n'+''.join(f'          {{ code: {q(w)}, slip: {q(t)} }},\n' for w,t in W)+'        ],'
for a,b in(('checks: [],',ck),('answers: [],',an),('wrong: [],',wr)):
    assert s.count(a)==1; s=s.replace(a,b)
open(f,'w').write(s)
