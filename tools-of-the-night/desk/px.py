# looking only: the middle colour of small boxes in hers (and ours).  px.py [ours.png] name x0 y0 x1 y1 ...
import sys, numpy as np
from PIL import Image
a = sys.argv[1:]; ours = None
if a[0].endswith('.png'): ours = np.asarray(Image.open(a[0]).convert('RGB')).astype(float); a = a[1:]
h = np.asarray(Image.open('/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-10-close-up-door-and-spout.webp').convert('RGB')).astype(float)
def lin(c): c = c / 255; return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def m(im, b): x0, y0, x1, y1 = b; return np.median(im[y0:y1, x0:x1].reshape(-1, 3), 0)
for i in range(0, len(a), 5):
    n, b = a[i], list(map(int, a[i + 1:i + 5])); v = m(h, b); s = '#%02x%02x%02x' % tuple(int(q) for q in v)
    l = lin(v); t = f'{n:16s} hers {s} lin {l[0]:.3f} {l[1]:.3f} {l[2]:.3f}'
    if ours is not None: w = m(ours, b); L = lin(w); t += '   ours #%02x%02x%02x' % tuple(int(q) for q in w) + f' lin {L[0]:.3f} {L[1]:.3f} {L[2]:.3f}  ratio {L[0]/max(l[0],.002):.2f} {L[1]/max(l[1],.002):.2f} {L[2]/max(l[2],.002):.2f}'
    print(t)
