import json
D='/private/tmp/claude-501/s/257038339302/scratchpad/gull/'
shots=[{"live":1.0,"now":"({v:6.5,vy:0,air:false,dir:1})","view":{"eye":[0.2,0.85,4.2],"look":[0.2,0.7,0],"fov":19},"out":D+"r-0.png"}]
for i in range(1,8): shots.append({"live":0.067,"now":"({v:6.5,vy:0,air:false,dir:1})","out":D+f"r-{i}.png"})
json.dump({"page":"who=match&bg=8a6a50","size":[480,480],"shots":shots},open('/private/tmp/claude-501/s/257038339302/scratchpad/r1.json','w'))
