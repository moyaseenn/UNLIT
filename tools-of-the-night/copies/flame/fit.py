import sys
from PIL import Image
# fit.py <in.jpg> <out prefix>: cuts a long sheet into pieces that can be looked at without being made smaller than needed
src,out=sys.argv[1:3]; im=Image.open(src).convert('RGB'); w,h=im.size; n=max(1,round(h/2200+.2)); 
for i in range(n):
    p=im.crop((0,h*i//n,w,h*(i+1)//n)); p.thumbnail((1980,1980)); p.save(f'{out}{i+1}.jpg',quality=84); print(f'{out}{i+1}.jpg',p.size)
