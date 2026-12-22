import sys,json
d=json.load(sys.stdin); L=int(sys.argv[1]) if len(sys.argv)>1 else 500
c=[x for x in d['cells'] if x['cell_type']=='code']; n=sum(len([l for l in ''.join(x['source']).split('\n') if l.strip()]) for x in c)
print('CODE CELLS',len(c),'code lines',n)
for x in d['cells']:
    s=''.join(x['source'])
    print(('MD: ' if x['cell_type']=='markdown' else 'PY: ')+' '.join(s.split())[:L if x['cell_type']=='markdown' else 110])
