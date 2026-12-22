import sys
def load(p):
    out={}
    for b in open(p).read().split('\n\n'):
        ls=b.split('\n'); h=ls[0]; c='\n'.join(l for l in ls[1:] if l.startswith('      |')); s='\n'.join(l for l in ls[1:] if not l.startswith('      |')); out[(h,c)]=s
    return out
a=load('.cache/said3-old.txt'); b=load('.cache/said3.txt')
for k in b:
    if a.get(k)==b[k] and any(k[0].startswith('## '+p) for p in sys.argv[1:]):
        print(k[0][3:], '||', k[1].replace('      | ','').replace('\n',' ⏎ ')[:300]); print('   '+b[k].replace('\n',' ').replace('   SAY','SAY').replace('   MORE','\n   MORE')[:460])
