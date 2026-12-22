# the ground's tones, hers against ours: share of pixels per tone family inside boxes of a full side by side
import sys, colorsys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); G=im.width-1172; bx=[tuple(map(int,a.split(','))) for a in sys.argv[2:]]
def stat(ox):
    L=[]
    for x0,y0,x1,y1 in bx:
        for y in range(y0,y1):
            for x in range(x0,x1):
                r,g,b=im.getpixel((x+ox,y))
                if b>g*.72 or g<24 or g<r*.98: continue   # sky, stone, flowers, black
                L.append((r,g,b))
    n=len(L); L.sort(key=lambda c:c[1]); q=[L[int(n*f)] for f in (.05,.25,.5,.75,.95)]
    rat=sorted(c[0]/c[1] for c in L); return n,q,[rat[int(n*f)] for f in (.05,.25,.5,.75,.95)]
for name,ox in (('hers',0),('ours',G)):
    n,q,r=stat(ox); print(name,n,' g 5/25/50/75/95:',' '.join('%02x%02x%02x'%c for c in q),'  red/green:',' '.join(f'{v:.2f}' for v in r))
