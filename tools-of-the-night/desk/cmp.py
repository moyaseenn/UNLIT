"""only for looking: hers and mine side by side at the same zoom, and my black lines laid over hers"""
import sys, cv2, numpy as np
HERS='/Users/yaseenmo/Developer/unlit/.cache/teapot/'; import glob
def load(n):
    f=[p for p in glob.glob(HERS+f'teapot-{n}-*.png')][0]; im=cv2.imread(f)[:,:,:3]; return im if im.shape[1]==1600 else cv2.resize(im,(1600,1280),interpolation=cv2.INTER_AREA)
def cmp(mine,x0,y0,x1,y1,z,out,mode='side',n='10'):
    a=load(n)[y0:y1,x0:x1]; m=cv2.imread(mine)[:,:,:3]; s=m.shape[1]/1600; b=m[int(y0*s):int(y1*s),int(x0*s):int(x1*s)]
    W,H=int((x1-x0)*z),int((y1-y0)*z); A=cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC); B=cv2.resize(b,(W,H),interpolation=cv2.INTER_AREA if s>=z else cv2.INTER_CUBIC)
    if mode=='side': r=np.concatenate([A,np.full((H,6,3),255,np.uint8),B],1) if W<H*1.5 else np.concatenate([A,np.full((6,W,3),255,np.uint8),B],0)
    else:
        k=(B.max(2)<14); g=cv2.addWeighted(A,.6,np.full_like(A,255),.4,0); g[k]=(g[k]*.35+np.array([255,80,0])*.65).astype(np.uint8); r=g
        for x in range((x0//20+1)*20,x1,20): cv2.putText(r,str(x),(int((x-x0)*z),9),0,.32,(180,0,180),1); r[:,int((x-x0)*z)]=(r[:,int((x-x0)*z)]*.7+np.array([180,0,180])*.3).astype(np.uint8)
        for y in range((y0//20+1)*20,y1,20): cv2.putText(r,str(y),(0,int((y-y0)*z)),0,.32,(180,60,0),1); r[int((y-y0)*z)]=(r[int((y-y0)*z)]*.7+np.array([180,60,0])*.3).astype(np.uint8)
    cv2.imwrite(out,r)
if __name__=='__main__':
    a=sys.argv; cmp(a[1],*map(int,a[2:6]),float(a[6]),a[7],a[8] if len(a)>8 else 'side',a[9] if len(a)>9 else '10')
