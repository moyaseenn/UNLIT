# python3 -I knife.py <x0> <x1> <y0> <y1> <picture> ...   is there an upright knife line in the water? For every column: the mean step of (blue - red) from its left to its right side over all rows.
# Strokes that end here and there cancel out, a straight cut adds up. The number: the strongest column against what's usual in this water (1 = like anywhere, over 3 the eye sees a line)
import sys
from PIL import Image
import numpy as np
x0, x1, y0, y1 = map(int, sys.argv[1:5])
for p in sys.argv[5:]:
    a = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0-4:x1+4]
    s = np.sqrt(np.clip(a[..., 2] - a[..., 0], 0, 60)) # the sky's violet, strokes don't count more than a shine
    d = s[:, 5:] - s[:, :-5]; m = d.mean(0); usual = np.median(np.abs(m)) * 1.48 + 1e-6; k = int(np.argmin(m)); same = (d[:, max(0,k-1):k+2].min(1) < -1.2).mean()
    print(f"{p.split('/')[-1]:26s} strongest cut at x {x0-4+k+2}: {abs(m[k]):.2f}, {abs(m[k])/usual:.1f} times the usual, {same*100:.0f} of 100 rows step right there")
