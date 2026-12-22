P='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
class F:
    def __init__(s,n): s.p=P+n+'.ts'; s.t=open(s.p).read()
    def r(s,a,b):
        assert s.t.count(a)==1,(s.t.count(a),a[:90]); s.t=s.t.replace(a,b)
    def cut(s,a,b,new):
        """replace from a (included) to b (excluded)"""
        assert s.t.count(a)==1,(s.t.count(a),a[:90]); i=s.t.index(a); j=s.t.index(b,i+1); s.t=s.t[:i]+new+s.t[j:]
    def nth(s,mark,n,end,new):
        i=-1
        for _ in range(n): i=s.t.index(mark,i+1)
        j=s.t.index(end,i+1) if end else None
        s.t=s.t[:i]+new+s.t[j:]
    def w(s): open(s.p,'w').write(s.t)
