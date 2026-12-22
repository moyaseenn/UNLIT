# t.py NAME : plan for the five points. turn, jump, start, landing: a picture every few steps, close and far
import json,sys
D='/private/tmp/claude-501/s/257038339302/scratchpad/m/'
import os; os.makedirs(D,exist_ok=True)
shots=[]; n=[0]
def pic(tag,cam="CAM(6.4,17,0.75)"): shots.append({"js":cam,"out":f"{D}{tag}-{n[0]:02d}.png"}); n[0]+=1
def go(keys,run): shots.append({"each":keys,"run":run})
F=1/60
shots.append({"run":1.4,"js":"0"})
# start to the right
for i in range(12): go("keys.right=true",F*2); pic('start')
go("keys.right=true",.5)
# turn to the left
n[0]=0
for i in range(18): go("keys.right=false;keys.left=true",F*2); pic('turn')
go("keys.left=true",.3); n[0]=0
for i in range(8): go("keys.left=false",F*4); pic('stop')
go("0",.8); n[0]=0
for i in range(18): go("keys.jump=i<14",F*3); pic('jump')
json.dump({"page":"paint&lit=all&s=68","size":[460,460],"wait":1200,"shots":shots},open('/private/tmp/claude-501/s/257038339302/scratchpad/t.json','w'))
