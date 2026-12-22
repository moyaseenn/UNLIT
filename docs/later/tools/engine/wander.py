# python3 -I wander.py <x0> <x1> <mask> ...   in a mask (white: the mirrored town, black: the sky) the place in every row where it turns, and how far that wanders band by band, in dots of 1600
import sys
from PIL import Image
import numpy as np
x0,x1=map(int,sys.argv[1:3]); al={}
for p in sys.argv[3:]:
    a=np.asarray(Image.open(p).convert('L')).astype(float)[:,x0:x1]; out=[]
    for lo,hi in ((726,760),(760,800),(800,850),(850,896)):
        e=[]
        for y in range(lo,hi):
            r=a[y]; hi_,lo_=np.percentile(r,96),np.percentile(r,4)
            if hi_-lo_<40: continue
            e.append(x0+(x1-x0)-((r-lo_)/(hi_-lo_)).clip(0,1).sum()) # as much as the row has of the town, laid to the right: where the edge would be
        e=np.array(e); al.setdefault((lo,hi),[]).append(e.std() if len(e) else np.nan); out.append(f'{lo}-{hi}: {e.mean():.0f} +- {e.std():.1f} (from {e.min():.0f} to {e.max():.0f})' if len(e) else '-')
    print(p.split('/')[-1],' | '.join(out))
print('mean of all:',' '.join(f'{np.nanmean(v):.0f}' for v in al.values()))
