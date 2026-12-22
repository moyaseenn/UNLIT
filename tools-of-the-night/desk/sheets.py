from PIL import Image
import numpy as np, sys
n=int(sys.argv[1]) if len(sys.argv)>1 else 512
d=np.fromfile('/private/tmp/claude-501/s/257038339302/scratchpad/sheets.bin',dtype=np.uint8).reshape(-1,n,n,4)
def tone(k):
    s=d[k][::-1].astype(float); ln=s[:,:,1]/255
    return (np.stack([s[:,:,0]*(1-ln*.9)]*3,-1)).clip(0,255).astype(np.uint8)
def ch(k,c):
    s=d[k][::-1]; return np.stack([s[:,:,c]]*3,-1)
rows=[(0,1,2),(3,4,5),(6,7,8),(9,10,0)]
Image.fromarray(np.concatenate([np.concatenate([tone(k) for k in r],1) for r in rows],0)).save('/private/tmp/claude-501/s/257038339302/scratchpad/sheets-tone.png')
Image.fromarray(np.concatenate([np.concatenate([ch(k,2) for k in range(0,6)],1),np.concatenate([ch(k,3) for k in range(0,6)],1)],0)).resize((1536,512)).save('/private/tmp/claude-501/s/257038339302/scratchpad/sheets-ba.png')
