import re
def pick(p, choose):
    s=open(p).read(); n=[0]
    def f(m):
        r=choose(n[0], m.group(1), m.group(2)); n[0]+=1; return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> main\n', f, s, flags=re.S)
    open(p,'w').write(s); print(p, n[0])
pick('src/stage/floor.ts', lambda i,a,b: "    stage.picture.set(spec.%s)\n" % ('openPicture' if i==0 else 'picture'))
def st(i,a,b):
    print(i, repr(a[:80]), '|', repr(b[:300])); return a
pick('src/stage/stage.ts', st)
