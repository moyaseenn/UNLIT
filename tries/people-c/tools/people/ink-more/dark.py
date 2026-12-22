# How much of a person's edge can you still see on a dark street? Takes the pictures that dark.json makes:
#   node tools/people/ink.mjs <folder> tools/people/ink-more/dark.json && python3 tools/people/ink-more/dark.py <folder>
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
S=sys.argv[1].rstrip('/')+'/'
def L(a):
    c=a/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); y=c@np.array([.2126,.7152,.0722]); return np.where(y>.008856,116*np.cbrt(y)-16,903.3*y)
walls=['05','13','21','31']; kinds=['today', 'B0-dark-line', 'B0-moon-side', 'B0', 'A0', 'B2']
print('share of the edge you can see (at least 10 steps of lightness off the wall within 3 dots)'); print('wall is this light    '+''.join(f'{int(w):>8d}' for w in walls)+'     black in the body')
for k in kinds:
    out=[]
    for w in walls:
        own=np.asarray(Image.open(S+f'{k}-{w}-1.png').convert('RGB')).astype(int); m=np.asarray(Image.open(S+f'B0-{w}-1.png').convert('RGB')).astype(int); r,g,b=m[...,0],m[...,1],m[...,2]  # one body, one pose: the same mask for every way
        red=(r>200)&(g<60)&(b<60); body=red|((b>200)&((abs(r-g)<40)))
        body=nd.binary_opening(body,iterations=1)|red; lab,n=nd.label(body); 
        if n: body=lab==(1+np.argmax(nd.sum(body,lab,range(1,n+1))))
        l=L(np.asarray(Image.open(S+f'{k}-{w}-0.png').convert('RGB')).astype(float)); out_l=np.median(l[:12])
        edge=body&~nd.binary_erosion(body); d=np.where(body,abs(l-out_l),0); near=nd.maximum_filter(d,size=5); out.append((near[edge]>=10).mean()*100); black=((own.min(-1)>200)&body).sum()/body.sum()*100
    print(f'{k:22s}'+''.join(f'{o:7.0f}%' for o in out)+(f'{black:12.0f} %' if k!='today' else ''))
