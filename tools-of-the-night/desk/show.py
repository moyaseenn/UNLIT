import json,sys
d={l['id']:l for l in json.load(open('/private/tmp/claude-501/s/257038339302/scratchpad/lessons-full.json'))}
def show(id, full=True):
    l=d[id]
    print('#'*100); print(id,'|',l['title'],'| keys',[k for k in l.keys()])
    print('TEACH:',l.get('teach')); print('EX:\n'+str(l.get('example'))); print('RES:',l.get('result'))
    for i,s in enumerate(l['stages']):
        print('-'*80); print(i,s['name'],'| mode',s['mode'],'| keys',list(s.keys()))
        print('PROMPT:',s['prompt'])
        if s.get('teach'): print('TEACH:',s['teach'])
        if s.get('example'): print('EXAMPLE:\n'+str(s['example'])); print('RESULT:',s.get('result'))
        if s.get('predict'): print('PREDICT:',json.dumps(s['predict'],ensure_ascii=False))
        print('STARTER:\n'+str(s.get('starter')))
        for c in s.get('cases',[]): print('   CASE',json.dumps(c,ensure_ascii=False)[:400])
        for k in s:
            if k not in ('name','prompt','teach','example','result','predict','starter','cases','mode','parts','notes'):
                print('   ',k,':',json.dumps(s[k],ensure_ascii=False)[:700])
for a in sys.argv[1:]: show(a)
