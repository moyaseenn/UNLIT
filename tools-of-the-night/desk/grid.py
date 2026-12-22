# looking only: the middle colours on a coarse grid in hers and ours: grid.py ours.png x0 y0 x1 y1 step
import sys, numpy as np
from PIL import Image
o = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); h = np.asarray(Image.open('h10.png')).astype(int); x0, y0, x1, y1, s = map(int, sys.argv[2:7])
m = lambda im, x, y: '%02x%02x%02x' % tuple(int(v) for v in np.median(im[y-4:y+5, x-4:x+5].reshape(-1, 3), 0))
print('y\\x  ' + ' '.join(f'{x:6d}' for x in range(x0, x1, s)))
for y in range(y0, y1, s): print(f'{y:4d} h ' + ' '.join(m(h, x, y) for x in range(x0, x1, s))); print('     o ' + ' '.join(m(o, x, y) for x in range(x0, x1, s)))
