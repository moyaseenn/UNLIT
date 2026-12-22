# puts the finished side by sides together from the pictures final.sh took
from PIL import Image, ImageDraw, ImageFont
d='/Users/yaseenmo/Developer/unlit-try/garden/.cache/pl/'; o='/Users/yaseenmo/Developer/unlit-try/shots/garden/'
F=lambda s: ImageFont.truetype('/System/Library/Fonts/HelveticaNeue.ttc',s)
I=lambda n: Image.open(d+n+'.png').convert('RGB')
def row(cells, gap=12, head=48, size=28):
    w=sum(c[1].width for c in cells)+gap*(len(cells)-1); h=max(c[1].height for c in cells)+head
    W=Image.new('RGB',(w,h),'white'); g=ImageDraw.Draw(W); x=0
    for t,a in cells: g.text((x+8,8),t,fill='black',font=F(size)); W.paste(a,(x,head)); x+=a.width+gap
    return W
row([('Radio Tower, lit, without plants',I('g-l0')),('with plants',I('g-l1'))]).save(o+'plants-1-tower-lit.png')
row([('Radio Tower, asleep, without plants',I('g-d0')),('with plants',I('g-d1'))]).save(o+'plants-2-tower-asleep.png')
b=(360,0,1100,745); s1=row([('street camera, lit, without',I('h-l0').crop(b)),('with plants',I('h-l1').crop(b))]); s2=row([('asleep, without',I('h-d0').crop(b)),('with plants',I('h-d1').crop(b))])
S=Image.new('RGB',(s1.width,s1.height+s2.height+12),'white'); S.paste(s1,(0,0)); S.paste(s2,(0,s1.height+12)); S.save(o+'plants-3-street-camera.png')
l=(560,60,1120,1070); r=(530,240,1310,1070)
row([('closest camera, left post and foot',I('f-w0').crop(l)),('asleep',I('f-d0').crop(l)),('right foot and shelf',I('f-w0r').crop(r)),('asleep',I('f-d0r').crop(r))]).save(o+'plants-4-closest-camera.png')
box=(150,80,1660,660); a=I('kit-lit').crop(box); c=I('kit-dark').crop((150,80,1660,600))
K=Image.new('RGB',(a.width,60+a.height+c.height),'white'); g=ImageDraw.Draw(K); g.text((8,12),'the kit, prices in triangles, lit and asleep',fill='black',font=F(30)); K.paste(a,(0,60)); K.paste(c,(0,60+a.height)); g=ImageDraw.Draw(K)
def put(x,y,q,s): w=g.textlength(q,font=F(s)); g.text((x-w/2,y),q,fill='white',font=F(s),stroke_width=2,stroke_fill=(20,18,40))
for x,t,n in [(280,['tuft at a wall'],'133'),(487,['low tuft'],'112'),(664,['tuft in a crack'],'78'),(852,['on the ground'],'54'),(1090,['climber, 5.3 m up','and 1.3 m hanging'],'704'),(1384,['bush in a pot'],'579'),(1567,['for a shelf'],'177')]:
    y=60+a.height-100; put(x-box[0],y,n,30)
    for i,q in enumerate(t): put(x-box[0],y+36+i*22,q,19)
put(664-box[0],60+260,'moss as a mark, three kinds',19); put(664-box[0],60+282,'98, 112, 140',19)
K.save(o+'plants-5-kit.png')
