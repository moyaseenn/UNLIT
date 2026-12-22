# looking only: how wide the black line is where a shape stands before the blue ground. inkw.py ours.png  (horizontal or vertical runs)
import sys, numpy as np
from PIL import Image
h = np.asarray(Image.open('h10.png')).astype(int); o = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
BG = np.array([0x43, 0x5a, 0x67])
def runs(im):
    bg = np.abs(im - BG).max(2) < 14; dk = im.max(2) < 40; H = []
    for A, B in ((bg, dk), (bg.T, dk.T)):
        for y in range(0, A.shape[0], 3):
            row, d = A[y], B[y]; e = np.flatnonzero(row[:-1] & ~row[1:])
            for x in e:
                q = x + 1
                while q < len(d) and not d[q] and q < x + 4: q += 1
                s = q
                while q < len(d) and d[q]: q += 1
                if 2 <= q - s <= 30: H.append(q - s)
    return np.array(H)
for n, im in (('hers', h), ('ours', o)):
    r = runs(im); print(n, len(r), 'percentiles 10 25 50 75 90:', np.percentile(r, [10, 25, 50, 75, 90]))
def at(im, x0, x1, y):
    row = im[y, x0:x1]; return ''.join('#' if p.max() < 40 else ('.' if np.abs(p - BG).max() < 14 else 'o') for p in row)
for y in (330, 420, 440): print(y, 'hers', at(h, 1150, 1320, y)); print(y, 'ours', at(o, 1150, 1320, y))
