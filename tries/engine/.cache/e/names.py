import sys,json
from PIL import Image, ImageDraw, ImageFont
f,labels,out,ex,ey,dist,fov=sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3],*map(float,sys.argv[4:8])
import math
im=Image.open(f).convert('RGB'); W,H=im.size; t=math.tan(math.radians(fov/2)); d=ImageDraw.Draw(im); font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', int(H/46))
for n,x,y in labels:
    X=W/2+(x-ex)/(dist*t*W/H)*W/2; Y=H/2-(y-ey)/(dist*t)*H/2; b=d.textbbox((X,Y),n,font=font,anchor='mm'); d.rectangle((b[0]-7,b[1]-4,b[2]+7,b[3]+4),fill=(18,14,26)); d.text((X,Y),n,font=font,anchor='mm',fill=(250,240,214))
im.save(out)
