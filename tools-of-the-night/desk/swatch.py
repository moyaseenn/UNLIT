# looking only: the main colours of a small area of a photo, most common first.  swatch.py file x0 y0 x1 y1 [n]
import sys, numpy as np, cv2
from PIL import Image
f, x0, y0, x1, y1 = sys.argv[1], *map(int, sys.argv[2:6]); n = int(sys.argv[6]) if len(sys.argv) > 6 else 8
im = np.asarray(Image.open(f).convert('RGB'))[y0:y1, x0:x1]; lab = cv2.cvtColor(im, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
_, l, c = cv2.kmeans(lab, n, None, (3, 40, .5), 3, cv2.KMEANS_PP_CENTERS); k = np.bincount(l[:, 0], minlength=n); rgb = cv2.cvtColor(c.reshape(1, -1, 3).clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)[0]
print(' '.join(f'#{rgb[i][0]:02x}{rgb[i][1]:02x}{rgb[i][2]:02x}:{100*k[i]//k.sum()}%' for i in np.argsort(-k)))
