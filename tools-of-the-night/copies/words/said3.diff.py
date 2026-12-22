import sys
def load(p):
    out={}
    for b in open(p).read().split('\n\n'):
        ls=b.split('\n'); h=ls[0]; c='\n'.join(l for l in ls[1:] if l.startswith('      |')); s='\n'.join(l for l in ls[1:] if not l.startswith('      |')); out[(h,c)]=s
    return out
a=load('.cache/said3-one.txt'); b=load('.cache/said3.txt'); pre=sys.argv[1] if len(sys.argv)>1 else ''
n=0
for k in b:
    if a.get(k)!=b[k]:
        n+=1
        if k[0][3:].startswith(pre):
            print(k[0]); print(k[1]); print('  OLD', a.get(k,'(new)').replace('\n','\n     ')[:520]); print('  NEW', b[k].replace('\n','\n     ')[:520]); print()
print(n,'of',len(b),'changed')
