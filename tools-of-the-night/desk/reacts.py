# re.py : our girl flinches, jumps for joy, listens, and stands with somebody (stick over the shoulder). Close, in the street
import json
D='/private/tmp/claude-501/s/257038339302/scratchpad/m/'
shots=[{"run":1.4,"js":"0"}]
CAM="CAM(6.4,19,0.85)"
def seq(tag,js,times,after=2.6):
    last=0; shots.append({"js":js+";0"})
    for n,t in enumerate(times): shots.append({"run":round(t-last,3),"js":CAM,"out":f"{D}{tag}-{n:02d}.png"}); last=t
    shots.append({"run":after})
at="const w=window.world,p=w.kid.group.position,f=w.island.strip.frame(w.body.x);const P=(a,y,o)=>[p.x+f.tx*a-f.tz*o,p.y+y,p.z+f.tz*a+f.tx*o];"
seq("gf",at+"w.kid.reacts.startle(P(.9,1.25,.25),w.body.face>0?1:-1)",[.08,.17,.27,.38,.55,.8,1.1,1.6])
seq("gj",at+"w.kid.reacts.cheer(P(1.2,2.8,-.6))",[.2,.42,.55,.68,.78,.95,1.12,1.3,1.6,2.2])
seq("gl",at+"w.kid.aside=1;w.kid.reacts.listen(P(1.1,1.5,-.35))",[.12,.24,.36,.5,.8,1.4,2.2,3.0],.1)
seq("gz",at+"w.kid.aside=0;w.kid.reacts.listen(null)",[.15,.3,.5,1.0],.1)
json.dump({"page":"paint&lit=all&s=68","size":[460,520],"wait":1200,"shots":shots},open('/private/tmp/claude-501/s/257038339302/scratchpad/re.json','w'))
