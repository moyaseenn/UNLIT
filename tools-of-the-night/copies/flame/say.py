# say.py <folder>  What the ruler measured, picture by picture: only where something changes or is too close.
import json,sys
log=json.load(open(sys.argv[1]+'/log.json')); last=None; worst=None; lit=0
for r in log:
    if 'error' in r: print(r['n'],r['error']); continue
    key=(r['is'],r['faces'],r['bare'],r['pane'])
    if key!=last: print(f"{r['n']:4d} {r['is']:6s} faces {r['faces']} without a face {r['bare']} glass {r['pane']} ({r['glass']}) box {r['box']}"); last=key
    g=r.get('gap')
    if g is not None and r['is']=='there':
        if worst is None or g<worst['gap']: worst=r
        if g<.5: print(f"{r['n']:4d}   too close: {g} letters, {r['by']} at {r['at']}, foot {r['flame'][:3]} letter {r['letter']} size {r['size']}")
    elif g is not None and g<0 and r['is'] in('out','home'): print(f"{r['n']:4d}   flies over {r['at']}: {g}")
    if r.get('spark') is not None and r['spark']<.05: print(f"{r['n']:4d}   the spark touches: {r['spark']}")
if worst: print('closest while it stands there:',worst['gap'],'letters',worst['by'],worst['at'],'picture',worst['n'])
print(len(log),'pictures, most faces at once:',max(r.get('faces',0) for r in log))
