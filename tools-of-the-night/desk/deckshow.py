import json, sys, glob, os
base=os.path.expanduser('~/Developer/unlit/src/content/deck/')
D={}
for f in ['py1','py2','java','git','ai','math','ml']:
    for l in json.load(open(base+f+'.json')): D[l['id']]=l
def show(id, roles=None, full=True):
    l=D[id]; print('='*100); print(id,'|',l['title'],'|',l.get('why','')[:300])
    for s in l['steps']:
        if roles and s['role'] not in roles: continue
        print('-'*70); print(s['id'],'|',s['name'],'|',s['role'],'|',s['mode'], {k:s[k] for k in ('list','recursive','method','form','memberRule','exercise') if k in s})
        print('PROMPT:',s['prompt'])
        if s.get('starter'): print('STARTER:\n'+s['starter'])
        for c in s.get('checks',[]): print('   CHECK', json.dumps(c)[:260])
        if s.get('example'): print('EXAMPLE:\n'+s['example']); print('RESULT:',s.get('result'))
        if s.get('predict') and full: print('PREDICT:',json.dumps(s['predict'])[:700])
        for a in s.get('answers',[])[:1]: print('ANSWER:\n'+a)
if __name__=='__main__':
    roles=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
    for i in sys.argv[1].split(','): show(i, roles)
