# python3 .cache/dry.py <root> <patch...>: which replacements of a patch no longer find their place
import re,sys
root=sys.argv[1]
for patch in sys.argv[2:]:
    src=open(patch).read()
    texts={}
    def edit(name, subs):
        p=f'{root}/src/engine/explain/{name}'
        s=texts.get(name) or open(p).read()
        for i,(a,b) in enumerate(subs):
            n=s.count(a)
            if n!=1: print(patch.split('/')[-1], name, i, 'found', n, repr(a[:150]))
            else: s=s.replace(a,b)
        texts[name]=s
    body=src.split('\nedit(',1); 
    exec('edit('+body[1], {'edit':edit,'root':root,'sys':sys})
