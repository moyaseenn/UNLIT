import json,sys,collections
sys.argv=[sys.argv[0]]+sys.argv[1:]
import importlib.util
src=open('/private/tmp/claude-501/s/257038339302/scratchpad/tx.py').read().rsplit('\nmain()',1)[0]
exec(src)
for k in F:
    es=load(k)
    c=collections.Counter()
    think=0
    for e in es:
        for kind,s in parts(e):
            c[kind]+=1
            if kind=='thinking': think+=len(s)
    print(k,len(es),dict(c),'thinking letters',think)
