# python3 .cache/zoom.py in.png out.png first last x y w h [cell=680] [cols=4] [perrow=4] [scale=1.55] : the same window out of several cells of a sheet
import sys
from PIL import Image
a,b,first,last,x,y,w,h=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:9])
o=dict(s.split('=') for s in sys.argv[9:]); cell=int(o.get('cell',680)); cellh=int(o.get('cellh',cell)); cols=int(o.get('cols',4)); per=int(o.get('perrow',4)); k=float(o.get('scale',1.55))
im=Image.open(a).convert('RGB'); n=last-first+1; W,H=int(w*k),int(h*k)
out=Image.new('RGB',(per*W,((n+per-1)//per)*H))
for i in range(n):
    c=first+i; X=(c%cols)*cell+x; Y=(c//cols)*cellh+y
    out.paste(im.crop((X,Y,X+w,Y+h)).resize((W,H),Image.LANCZOS),((i%per)*W,(i//per)*H))
out.save(b)
