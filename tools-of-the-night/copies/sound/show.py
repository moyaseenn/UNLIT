import json,sys
d=json.load(open(sys.argv[1])); lo=float(sys.argv[2]) if len(sys.argv)>2 else 0; hi=float(sys.argv[3]) if len(sys.argv)>3 else 1e9
words=sys.argv[4].split(',') if len(sys.argv)>4 else ['boot','down','jump']
t0=0
ev=[(c['t'],'HEARD',c.get('play'),{k:(round(v,2) if isinstance(v,float) else v) for k,v in c.get('options',{}).items() if k in('ground','force','speed','gain','pan','far','n')}) for c in d['calls'] if c.get('play')]+[(s['t'],'seen',s['what'],s['more']) for s in d['seen'] if any(w in s['what'] for w in words)]
for e in sorted(ev,key=lambda e:e[0]):
    t=(e[0]-t0)/1000
    if lo<=t<=hi: print(round(t,3),*e[1:])
