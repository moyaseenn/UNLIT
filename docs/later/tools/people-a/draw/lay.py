# lay.py <folder> <out.jpg> <cols> names… : the drawings side by side
import sys
from PIL import Image, ImageDraw
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); ims=[(n,Image.open(f'{d}/{n}.ppm').convert('RGB')) for n in sys.argv[4:]]; w,h=ims[0][1].size; r=-(-len(ims)//c); W=Image.new('RGB',(c*w,r*h))
D=ImageDraw.Draw(W)
for k,(n,i) in enumerate(ims): W.paste(i,((k%c)*w,(k//c)*h)); D.text(((k%c)*w+5,(k//c)*h+5),n,fill=(0,0,0))
W.save(o,quality=92); print(W.size)
