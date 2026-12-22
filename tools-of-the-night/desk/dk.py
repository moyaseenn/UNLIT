import json,sys
d=json.load(open('src/content/deck/py1.json'))
for l in d:
    for s in l['steps']+l['practice']:
        if s['id'] in sys.argv[1:]:
            print('=====',s['id'],s['mode'],'| starter',repr(s.get('starter')))
            print(s['prompt'])
            print([ (c.get('call') or c.get('setup'),c['want']) for c in s['checks']])
            print('A:',s['answers'])
            for w in s.get('wrong',[]): print('W:',w['slip'],'//',repr(w['code']))
