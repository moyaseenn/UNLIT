from PIL import Image; import numpy as np
D='/Users/yaseenmo/Developer/unlit-try/shots/engine/'
a={k:np.asarray(Image.open(D+f).convert('RGB').resize((800,450),Image.BOX)).astype(float) for k,f in dict(paint='37-tower-paint-only.png',lit='30-tower-lit.png',dark='31-tower-dark.png',w0='33-tower-writing-0.png').items()}
for k in a: print(k,a[k].mean((0,1)).round(1))
# same camera? correlation of gray
g={k:v.mean(2) for k,v in a.items()}
for k in ('lit','dark','w0'): print(k,'correlation with paint',np.corrcoef(g['paint'].ravel(),g[k].ravel())[0,1].round(3))
