# makes a plan: python3 .cache/mk.py out.json poses steps sil|col [yaw sign]
import json,sys
out,poses,steps,mode=sys.argv[1:5]; steps=int(steps)
six=[('65-strings',-3.7,.55),('65-booleans',-2.3,.45),('65-conditions',-0.75,-.5),('65-names',0.8,.5),('65-variables',2.3,-.5),('65-first',3.75,.5)]
plan=[]
for p in poses.split(','):
    s=dict(name=p,w=2100,h=640,look=[0,1.22,10,0.35,16],steps=steps,set=[dict(who=w,x=x,yaw=y,pose=p,clock=1,**({'voice':.8} if p=='talk' else {}),**({'pace':1.3} if p=='walk' else {})) for w,x,y in six])
    if mode=='sil': s['sil']=True
    if mode=='dark': s['dark']=True
    plan.append(s)
json.dump(plan,open(out,'w'))
