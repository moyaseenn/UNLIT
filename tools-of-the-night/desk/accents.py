# looking only: the colours of small marks (orange chips, pale streaks, darks) in an area of a photo
import sys, numpy as np, cv2
from PIL import Image
D='/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-live/srgb/'
def k(px, n=5):
    if len(px) < 30: return f'({len(px)})'
    lab = cv2.cvtColor(px.reshape(1,-1,3), cv2.COLOR_RGB2LAB).reshape(-1,3).astype(np.float32); n=min(n,len(px)//10)
    _, l, c = cv2.kmeans(lab, n, None, (3, 40, .5), 3, cv2.KMEANS_PP_CENTERS); m = np.bincount(l[:,0], minlength=n); rgb = cv2.cvtColor(c.reshape(1,-1,3).clip(0,255).astype(np.uint8), cv2.COLOR_LAB2RGB)[0]
    return ' '.join('#%02x%02x%02x:%d'%(*rgb[i], m[i]) for i in np.argsort(-m))
for f, x0, y0, x1, y1, what in [('wall',60,250,480,760,'arch'),('wall',300,770,415,937,'post'),('wall',680,700,780,937,'stave1'),('wall',990,700,1095,937,'stave2'),('wall',510,575,1172,695,'beam'),('wall',385,775,625,885,'bench'),('near',540,520,1030,590,'beam near'),('sign',0,0,1172,937,'sign')]:
    im = np.asarray(Image.open(D+f+'-paint.png').convert('RGB'))[y0:y1, x0:x1]; hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV); h, s, v = hsv[...,0].astype(int)*2, hsv[...,1], hsv[...,2]
    print(what, 'orange', k(im[(h>10)&(h<34)&(s>130)&(v>140)])); print(what, 'palest', k(im[(v>205)&(s<130)])); print(what, 'darkest', k(im[v<60]))
