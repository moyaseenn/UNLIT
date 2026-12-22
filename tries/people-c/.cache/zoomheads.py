import json,sys
moods=sys.argv[1].split(','); out=sys.argv[2]
ids=[("65-strings",1.17),("65-booleans",1.77),("65-conditions",1.0),("65-names",1.42),("65-variables",1.55),("65-first",1.22)]
json.dump([dict(name=w[3:]+(m and '_'+m),w=760,h=760,set=[dict(who=w,yaw=y,y=3-h,pose="idle",clock=1,close=True,**({'mood':m} if m else {}))],look=[0.0,3.04,10,0.0,3.6],steps=80) for m in moods for (w,h),y in zip(ids,[.45,.45,-.4,.4,-.4,.4])],open(out,'w'))
