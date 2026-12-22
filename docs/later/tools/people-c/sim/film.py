# film.py in.json out.png [each] [cols] [cell w] [cell h] [scale px per m] : her bones, picture by picture
import json,sys
from PIL import Image, ImageDraw
d=json.load(open(sys.argv[1])); each=int(sys.argv[3]) if len(sys.argv)>3 else 1; cols=int(sys.argv[4]) if len(sys.argv)>4 else 12; W=int(sys.argv[5]) if len(sys.argv)>5 else 170; H=int(sys.argv[6]) if len(sys.argv)>6 else 220; S=float(sys.argv[7]) if len(sys.argv)>7 else 105
f=d['film'][::each]; rows=-(-len(f)//cols); im=Image.new('RGB',(cols*(W+3),rows*(H+3)),'white'); dr=ImageDraw.Draw(im)
for n,q in enumerate(f):
    X0=(n%cols)*(W+3); Y0=(n//cols)*(H+3); cx=q['dx']; cy=q['dy']+0.62; cell=Image.new('RGB',(W,H),(238,236,228)); c=ImageDraw.Draw(cell)
    P=lambda p:(W/2+(p[0]-cx)*S, H/2-(p[1]-cy)*S)
    for l in d['ledges']:
        a=P([max(l['x0'],cx-3),l['y']]); b=P([min(l['x1'],cx+3),l['y']-(l.get('thick') or .5)]); 
        if b[0]>a[0]: c.rectangle([a[0],a[1],b[0],b[1]],fill=(190,178,150))
    for i in range(-2,12):
        y=P([0,i*.5])[1]; c.line([(0,y),(6,y)],fill=(120,120,120)); 
    far,near=((1,0) if True else (0,1))
    def leg(s,col):
        L=q['legs'][s]; c.line([P(L['hip']),P(L['knee']),P(L['ankle'])],fill=col,width=6); c.polygon([P(L['ankle']),P(L['heel']),P(L['ball']),P(L['toe'])],fill=col); c.line([P(L['heel']),P(L['toe'])],fill=col,width=4)
    def arm(s,col):
        A=q['arms'][s]; c.line([P(A['shoulder']),P(A['elbow']),P(A['wrist'])],fill=col,width=4); w=P(A['wrist']); c.ellipse([w[0]-4,w[1]-4,w[0]+4,w[1]+4],fill=col)
    lit=P(q['light']); w=P(q['arms'][0]['wrist']); w1=P(q['arms'][1]['wrist'])
    leg(1,(120,130,170)); arm(1,(120,130,170)); hips=[(q['legs'][0]['hip'][i]+q['legs'][1]['hip'][i])/2 for i in range(2)]; c.line([P(hips),P(q['neck'])],fill=(60,60,60),width=9)
    h=P(q['head']); r=.17*S; c.ellipse([h[0]-r,h[1]-r,h[0]+r,h[1]+r],outline=(170,40,30),width=3); c.line([h,P(q['face'])],fill=(170,40,30),width=2); c.line([h,P(q['top'])],fill=(170,40,30),width=2)
    ring=(lit[0],lit[1]-.43*S*.9); c.line([w,ring],fill=(110,70,30),width=3); c.ellipse([lit[0]-7,lit[1]-10,lit[0]+7,lit[1]+10],outline=(220,140,20),width=3)
    leg(0,(20,40,130)); arm(0,(20,40,130))
    c.text((4,2),f"{q['t']:.2f} y{q['dy']:.2f} vy{q['vy']:.0f}",fill=(0,0,0)); 
    if q['seen']: c.text((4,13),' '.join(q['seen']),fill=(200,0,0))
    if q['air']: c.rectangle([W-10,2,W-3,9],fill=(80,140,230))
    im.paste(cell,(X0,Y0))
im.save(sys.argv[2]); print(im.size,len(f))
