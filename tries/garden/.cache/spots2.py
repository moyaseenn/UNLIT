# spots in a full side-by-side (hers left, ours right), places in her picture's dots: python3 spots2.py full.png x,y ...
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); G=im.width-1172
def med(x,y,r=2):
    l=[im.getpixel((min(im.width-1,max(0,x+i)),min(im.height-1,max(0,y+j)))) for i in range(-r,r+1) for j in range(-r,r+1)]; return [sorted(c[k] for c in l)[len(l)//2] for k in range(3)]
S=[0,0,0];n=0
for a in sys.argv[2:]:
    x,y=map(int,a.split(',')); A=med(x,y); B=med(x+G,y); d=[B[k]-A[k] for k in range(3)]; S=[S[k]+d[k] for k in range(3)]; n+=1
    print(f"{a:9s} hers #{A[0]:02x}{A[1]:02x}{A[2]:02x} ours #{B[0]:02x}{B[1]:02x}{B[2]:02x}  {d[0]:+4d}{d[1]:+4d}{d[2]:+4d}")
print('mean', [round(s/n,1) for s in S])
