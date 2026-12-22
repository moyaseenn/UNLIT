# python3 .cache/tile.py <folder> <out.png> <first> <last> <every> <cols> <wide> [x,y,w,h]
import sys
from PIL import Image
d,out,a,b,ev,cols,wide=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:8]); crop=tuple(map(int,sys.argv[8].split(','))) if len(sys.argv)>8 else None
ims=[]
for i in range(a,b+1,ev):
    try: im=Image.open(f'{d}/{i:04d}.jpg')
    except FileNotFoundError: break
    if crop: im=im.crop((crop[0],crop[1],crop[0]+crop[2],crop[1]+crop[3]))
    ims.append(im.resize((wide,round(im.height*wide/im.width)),Image.LANCZOS))
h=ims[0].height; rows=(len(ims)+cols-1)//cols; s=Image.new('RGB',(cols*wide+(cols-1)*4,rows*(h+4)),(0,0,0))
for i,im in enumerate(ims): s.paste(im,((i%cols)*(wide+4),(i//cols)*(h+4)))
s.save(out); print(s.size,len(ims))
