import json,glob,sys
for f in glob.glob('/Users/yaseenmo/Developer/unlit/src/content/deck/*.json'):
    if 'outline' in f: continue
    for l in json.load(open(f)):
        if not isinstance(l,dict): continue
        for s in l['steps']+l['practice']:
            if s['id'] in sys.argv[1:]:
                print('#####',s['id'],{k:v for k,v in s.items() if k in('mode','method','form','list','recursive')})
                print('starter:',s.get('starter'))
                for i,c in enumerate(s['checks']):
                    if i==0: print('SETUP',c.get('setup'))
                    print('  ',c.get('call'),'->',c['want'])
                print(s['answers'][0])
