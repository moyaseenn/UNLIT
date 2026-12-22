# how different two folders of pictures are: python3 same.py a b
import sys,os; from PIL import Image; import numpy as np
a,b=sys.argv[1:3]
for f in sorted(os.listdir(a)):
    if not f.endswith('.png') or not os.path.exists(b+'/'+f): continue
    x=np.asarray(Image.open(a+'/'+f).convert('RGB')).astype(int); y=np.asarray(Image.open(b+'/'+f).convert('RGB')).astype(int)
    if x.shape!=y.shape: print(f,'other size',x.shape,y.shape); continue
    d=np.abs(x-y).max(2); print(f'{f:14s} mean {d.mean():.3f}  over 8: {100*(d>8).mean():.3f} %  most {d.max()}')
