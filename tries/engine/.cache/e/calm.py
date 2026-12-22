import sys, json, numpy as np
from PIL import Image
D='/Users/yaseenmo/Developer/unlit-try/engine/.cache/e/calm/'
def spline(a,s):  # shift a picture sideways by s dots (cubic)
    n=int(np.floor(s)); f=s-n; w=[-.5*f+f*f-.5*f**3, 1-2.5*f*f+1.5*f**3, .5*f+2*f*f-1.5*f**3, -.5*f*f+.5*f**3]
    return sum(w[k]*np.roll(a,-(n+k-1),1) for k in range(4))
for n in sys.argv[1:]:
    at=json.load(open(D+n+'.json')); (x0,y0),(x1,y1)=at[0]; S=[]
    for k in range(16):
        a=np.array(Image.open(D+f'{n}-{k}.png').convert('L')).astype(np.float32); S.append(spline(a, at[k][0][0]-x0)[int(y0)+6:int(y1)-8,int(x0)+4:int(x1)-4])
    S=np.stack(S); st=S.std(0); print(f'{n:14s} trembles {st.mean():.2f} of 255, worst tenth {np.quantile(st,.9):.1f}, dots over 20: {100*(st>20).mean():.1f}%  sharpness {np.abs(np.diff(S[0],axis=1)).mean():.2f}')
