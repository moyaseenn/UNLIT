import sys
src=open('/private/tmp/claude-501/s/257038339302/scratchpad/tx.py').read().rsplit('\nmain()',1)[0]
exec(src)
k,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
cl=int(sys.argv[4]) if len(sys.argv)>4 else 20000
rl=int(sys.argv[5]) if len(sys.argv)>5 else 6000
es=load(k)
for i in range(a,min(b,len(es))):
    e=es[i]
    for kind,s in parts(e):
        if kind in('other:api-request','other:attachment','other:data-flow-records','other:api-request-shape'): continue
        if kind=='text:user' and s.startswith('<system-reminder'): continue
        if kind=='use:Bash':
            d=json.loads(s); print('\n#%d %s BASH%s (%s)\n%s'%(i,when(e),' [bg]' if d.get('run_in_background') else '',d.get('description',''),d.get('command','')[:cl]))
        elif kind.startswith('use:'):
            print('\n#%d %s %s\n%s'%(i,when(e),kind,s[:cl]))
        elif kind=='result':
            print('   ->#%d %s'%(i,s if len(s)<=rl else s[:rl//2]+'\n   ...[%d letters cut]...\n'%(len(s)-rl)+s[-rl//2:]))
        elif s.strip():
            print('\n#%d %s %s\n%s'%(i,when(e),kind,s[:cl]))
