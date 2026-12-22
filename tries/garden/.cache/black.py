# how much of the ivy is black, and how wide its black borders are:  black.py <name before> <name after> ...
# only where the picture with plants differs from the one without, and only in the ivy's box (metres would be nicer, but these are dots of each camera)
import sys; from PIL import Image; import numpy as np
d='/Users/yaseenmo/Developer/unlit-try/garden/.cache/pl/'
BOX={'far':(185,890,300,1290),'street':(445,340,560,650),'close':(770,0,1010,760)}
I=lambda n: np.asarray(Image.open(d+n+'.png').convert('RGB')).astype(int)
for cam,(x0,y0,x1,y1) in BOX.items():
    o=[]
    for v in sys.argv[1:]:
        a,z=I(v+'-'+cam)[y0:y1,x0:x1],I('b-'+cam+'0')[y0:y1,x0:x1]; on=np.abs(a-z).max(-1)>10; dark=(a.max(-1)<46)&on; green=on&(a[...,1]>a[...,0]+12)&(a[...,1]>a[...,2]+8)
        # runs of black beside green, along the rows
        runs=[]
        for r in range(dark.shape[0]):
            c=0
            for x in range(dark.shape[1]):
                if dark[r,x]: c+=1
                else:
                    if c and (green[r,x] or (x-c-1>=0 and green[r,x-c-1])): runs.append(c)
                    c=0
        o.append((v,int(on.sum()),round(100*dark.sum()/max(1,on.sum()),1),round(100*dark.sum()/max(1,green.sum()),1),round(float(np.mean(runs)),2) if runs else 0))
    print(cam,' | '.join(f'{v}: {n} dots, {p}% black, black to green {q}%, border {w} dots wide' for v,n,p,q,w in o))
