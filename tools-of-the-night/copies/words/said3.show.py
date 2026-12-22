import re,sys
t=open(sys.argv[1] if len(sys.argv)>1 and sys.argv[1].endswith('.txt') else '.cache/said3.txt').read().split('\n\n')
args=[a for a in sys.argv[1:] if not a.endswith('.txt')]
for b in t:
    ls=b.split('\n'); h=ls[0][3:]; c='\n'.join(l[8:] for l in ls[1:] if l.startswith('      |')); s='\n'.join(l[3:260] for l in ls[1:] if not l.startswith('      |'))
    for a in args:
        house,pat=a.split('::',1)
        if h.startswith(house) and re.search(pat,c,re.M):
            print(h); print(c); print(s); print(); break
