# Puts chosen houses of my open work into the index, and nothing else:  python3 .cache/part.py boat shirt fare umbrella drawer bridge feet
# (HEAD's file plus only the pieces that are named; the open file on the disk stays as it is)
import subprocess, sys, re
R='/Users/yaseenmo/Developer/unlit-try/live/houses/'; want=set(sys.argv[1:])
git=lambda *a, inp=None: subprocess.run(['git','-C',R,*a],check=True,capture_output=True,input=inp).stdout
head=lambda p: git('show','HEAD:'+p).decode(); disk=lambda p: open(R+p).read()
def line(s,start):
    i=s.index(start); return s[i:s.index('\n',i)+1]
def put(p,s):
    sha=git('hash-object','-w','--stdin','--path',p,inp=s.encode()).decode().strip(); git('update-index','--cacheinfo',f'100644,{sha},{p}'); print('in the index:',p,sha[:8], 'changed' if s!=head(p) else 'same as before')
# designs
p='src/world/fronts/kit/designs.ts'; h,d=head(p),disk(p)
for f,i in dict(drawer='65-names',bridge='65-conditions',shirt='65-sequences',fare='65-functions',umbrella='65-types').items():
    if f in want: h=h.replace(line(h,f"  '{i}': {{"),line(d,f"  '{i}': {{"),1)
used=sorted({m for m in re.findall(r'special: (\w+) \}',h)}); imp=line(h,'import { bells'); h=h.replace(imp,'import { '+', '.join(used)+" } from './things'\n",1); put(p,h)
# street
p='src/world/street.ts'; h,d=head(p),disk(p)
if 'boat' in want and 'paperBoat' not in h:
    h=h.replace(line(h,"import { drawBoat, type Boat } from './boats'"),'',1)
    b=line(h,"import { bandstand }"); h=h.replace(b,b+line(d,"import { House } from './fronts/kit/house'")+line(d,"import { paperBoat }"),1)
    a=line(h,"  p.ink(d.floor, PAT.cobble); p.quad([-w, 0.004, 0.6]"); h=h.replace(a,line(d,"  if (!p.paint) { p.ink(d.floor, PAT.cobble); p.quad([-w, 0.004, 0.6]"),1)
    i=h.index("    // Dinghies from the harbour"); j=h.index("\n",h.index("    k.streetLamp(3.78, 0, -0.6",i))+1
    I=d.index("    // beside the Sweet Boat's round shop"); J=d.index("\n",d.index("    k.streetLamp(4.35, 0, -0.02",I))+1; h=h[:i]+d[I:J]+h[j:]
if 'bridge' in want and 'export const SEA' not in h:
    o="export function behind(k: Kit, a: number, b: number, d: Dress, y0: number): void {\n"; assert o in h
    h=h.replace(o,line(d,"/** Where nothing stands behind the houses")+line(d,"export const SEA")+line(d,"export function behind("),1)
    q=line(d,"    if (sea && s + w > sea[0]"); k=d[d.rindex('\n',0,d.index(q)-1)+1:d.index(q)]; assert k in h,k; h=h.replace(k,k+q,1)
if 'feet' in want:
    h=h.replace("    house(k, w - 0.1, h, style, d.back, { plain: true })\n",line(d,"    house(k, w - 0.1, h, style, d.back, { plain: true"),1)
f=line(h,"export const FILLED"); ids=re.findall(r"'([\w-]+)'",f)
for a,b in (('shirt','65-loops'),('umbrella','65-types')):
    if a in want and b not in ids: ids.append(b)
order=['65-variables','65-first','65-booleans','65-conditions','65-sequences','65-loops','65-functions','65-types','65-arithmetic']; ids.sort(key=lambda i: order.index(i) if i in order else 99)
h=h.replace(f,"export const FILLED = new Set(["+', '.join("'"+i+"'" for i in ids)+"])\n",1); put(p,h)
# island
p='src/world/island.ts'; h,d=head(p),disk(p)
if 'bridge' in want and 'SEA' not in h:
    h=h.replace("import { FILLED, behind,","import { FILLED, SEA, behind,",1)
    h=h.replace("  if (n) gap(k, l, n, q.fill, d, [q.kind === 'rest', island.lots[i + 1]!.kind === 'rest'])\n",line(d,"  const open = painted ? SEA[q.id]"),1)
    h=h.replace("d, l.y)","d, l.y, open && [l.s + open[0], l.s + open[1]])",1) if "behind(k, l.s0" in h else h
if 'boat' in want and "'boats' ? 4.6" not in h:
    h=h.replace("behind(k, l.s0, n ? n.s0 : l.s1, d","behind(k, l.s0, (n ? n.s0 : l.s1) - (painted && island.lots[i + 1]?.rest === 'boats' ? 4.6 : 0), d",1)
    a=line(h,"  yield; if (q.kind !== 'rest') behind("); 
    if '// behind the paper boat' not in a: h=h.replace(a,a.rstrip('\n')+" // behind the paper boat is the sea and nothing else\n",1)
put(p,h)
