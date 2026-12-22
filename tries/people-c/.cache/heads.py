import json,sys
moods=sys.argv[1].split(','); out=sys.argv[2]; gap=float(sys.argv[3]) if len(sys.argv)>3 else .72
ids=[("65-strings",1.17),("65-booleans",1.77),("65-conditions",1.0),("65-names",1.42),("65-variables",1.55),("65-first",1.22)]
plan=[]
for mood in moods:
    plan.append(dict(name='f_'+(mood or 'own'),w=2400,h=460,look=[0,3.0,10,0.0,5.3*460/420],steps=60,set=[dict(who=w,yaw=y*.8,x=(i-2.5)*gap,y=3.0-h,pose="idle",clock=1,**({'mood':mood} if mood else {})) for i,((w,h),y) in enumerate(zip(ids,[.45,.45,-.4,.4,-.4,.4]))]))
json.dump(plan,open(out,'w'))
