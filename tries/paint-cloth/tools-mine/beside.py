# python3 tools-mine/beside.py <out.png> <height> file:x,y,w,h ...     crops side by side, all brought to the same height
import sys
from PIL import Image
out,H=sys.argv[1],int(sys.argv[2]); L=[]
for a in sys.argv[3:]:
    f,b=a.rsplit(':',1); x,y,w,h=[int(q) for q in b.split(',')]; I=Image.open(f).convert('RGB').crop((x,y,x+w,y+h)); L.append(I.resize((max(1,round(w*H/h)),H),Image.LANCZOS))
o=Image.new('RGB',(sum(i.width+8 for i in L),H),'white'); x=0
for i in L: o.paste(i,(x,0)); x+=i.width+8
o.save(out); print(o.size)
