# how wide the black lines are: runs of dots darker than 20 of 255, along rows and columns
import sys; from PIL import Image; import numpy as np
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('L')).astype(int)<20; R=[]
    for m in (a,a.T):
        for row in m:
            d=np.diff(np.concatenate([[0],row.astype(int),[0]])); s=np.where(d==1)[0]; e=np.where(d==-1)[0]; R+=list(e-s)
    R=np.array([r for r in R if r<40]); print(f.split('/')[-1], 'n',len(R),'10/25/50/75/90/97 %',[int(np.percentile(R,p)) for p in (10,25,50,75,90,97)],'mean',round(R.mean(),1))
