#!/usr/bin/env python3
"""
Puts our practice picture next to hers and says, in words, where they differ most.

  python3 ~/Developer/unlit-try/ruler/beside.py <ours.png> <out folder> [area ...]

ours.png is 1600 x 1280, or exactly twice that. Written into the out folder:
  side.png          hers left, ours right, whole picture
  <area>.png        the same two, close up, for every area named below (or only the ones you name)
  lines.png         every dark line: red = only hers, blue = only ours, black = both
  worst.txt         the squares that differ most, worst first, in words, and one line of totals
Nothing here may be used to paint with. It only looks.
"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from skimage import color

HERS = os.path.expanduser('~/Developer/unlit/docs/pictures/teapot-10-close-up-door-and-spout.webp')
AREAS = {
    'sign': (245, 285, 665, 545), 'roof': (200, 140, 830, 400), 'roof-top': (530, 0, 830, 260), 'roof-right': (740, 200, 1160, 400),
    'arch': (255, 520, 765, 780), 'arch-foot': (260, 770, 460, 1110), 'lattice': (320, 580, 640, 860), 'door': (330, 820, 640, 1110),
    'stones': (620, 340, 1040, 600), 'wall': (620, 500, 980, 930), 'spout': (930, 160, 1350, 560), 'body': (920, 480, 1330, 775),
    'tub': (760, 755, 1200, 1120), 'tub-right': (1100, 755, 1490, 1120), 'bench': (640, 910, 880, 1130), 'steps': (130, 1070, 690, 1270),
    'stairs': (1050, 960, 1600, 1260), 'fence-right': (1370, 640, 1600, 960), 'fence-left': (0, 640, 300, 960), 'side-roof': (0, 530, 370, 710),
    'pots': (1040, 460, 1400, 780), 'pot-left': (50, 880, 300, 1200), 'grass-left': (0, 1060, 420, 1280), 'grass-mid': (480, 1110, 1120, 1280),
}

def load(p):
    im = Image.open(p).convert('RGB')
    if im.size == (3200, 2560): im = im.resize((1600, 1280), Image.BOX)
    if im.size != (1600, 1280): sys.exit(f'{p} is {im.size}, it has to be 1600 x 1280 (or 3200 x 2560)')
    return im

def pair(h, o, box, path, wide=1540, high=1300):
    a, b = h.crop(box), o.crop(box)
    tall = a.width > a.height * 1.35
    z = min((wide if tall else (wide - 20) / 2) / a.width, ((high - 60) / 2 if tall else high) / a.height, 4)
    s = (int(a.width * z), int(a.height * z)); a, b = a.resize(s, Image.LANCZOS), b.resize(s, Image.LANCZOS)
    im = Image.new('RGB', (s[0], s[1] * 2 + 60) if tall else (s[0] * 2 + 20, s[1] + 30), 'white'); d = ImageDraw.Draw(im)
    if tall: d.text((6, 8), 'HERS', 'black'); im.paste(a, (0, 28)); d.text((6, s[1] + 38), 'OURS', 'black'); im.paste(b, (0, s[1] + 58))
    else: d.text((6, 8), 'HERS', 'black'); im.paste(a, (0, 28)); d.text((s[0] + 26, 8), 'OURS', 'black'); im.paste(b, (s[0] + 20, 28))
    im.save(path)

def dark(L):
    """the drawn lines: darker than what surrounds them, thin or thick"""
    return (nd.grey_closing(L, size=(17, 17)) - L > 22) & (L < 34)

def main():
    if len(sys.argv) < 3: sys.exit(__doc__)
    ours, out, only = sys.argv[1], sys.argv[2], sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    h, o = load(HERS), load(ours)
    side = Image.new('RGB', (1620, 640), 'white'); side.paste(h.resize((800, 640), Image.LANCZOS), (0, 0)); side.paste(o.resize((800, 640), Image.LANCZOS), (820, 0)); side.save(f'{out}/side.png')
    for k, b in AREAS.items():
        if not only or k in only: pair(h, o, b, f'{out}/{k}.png')
    A, B = (color.rgb2lab(np.asarray(x) / 255.) for x in (h, o))
    da, db = dark(A[..., 0]), dark(B[..., 0])
    im = np.full((1280, 1600, 3), 255, np.uint8); im[da & ~db] = (230, 40, 40); im[db & ~da] = (40, 90, 240); im[da & db] = (0, 0, 0); Image.fromarray(im).save(f'{out}/lines.png')
    # placement and colour of the big areas: both blurred, then CIEDE2000
    sm = [np.stack([nd.gaussian_filter(X[..., c], 7) for c in range(3)], -1) for X in (A, B)]
    de = color.deltaE_ciede2000(sm[0], sm[1])
    band = lambda L, s: nd.gaussian_filter(L, s) - nd.gaussian_filter(L, s * 2)
    FA, FB = ([band(X[..., 0], s) for s in (0.8, 1.6, 3.2, 6.4)] for X in (A, B))
    near = nd.binary_dilation(db, iterations=4), nd.binary_dilation(da, iterations=4)
    rows = []
    for y in range(0, 1280, 128):
        for x in range(0, 1600, 160):
            q = np.s_[y:y + 128, x:x + 160]; a, b = A[q].reshape(-1, 3), B[q].reshape(-1, 3)
            # colours whatever their place: sorted projections on a few directions
            dirs = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [.58, .58, .58], [.58, -.58, .58], [.58, .58, -.58]])
            pal = float(np.mean([np.abs(np.sort(a @ d) - np.sort(b @ d)).mean() for d in dirs]))
            fine = [float((FB[i][q].std() + .15) / (FA[i][q].std() + .15)) for i in range(4)]
            miss = float((da[q] & ~near[0][q]).sum() / max(60, da[q].sum())); extra = float((db[q] & ~near[1][q]).sum() / max(60, db[q].sum()))
            words = []
            dl, dA, dB = (b.mean(0) - a.mean(0))
            if abs(dl) > 4: words.append(f"ours is {'lighter' if dl > 0 else 'darker'} by {abs(dl):.0f}")
            if abs(dA) > 4: words.append('too red' if dA > 0 else 'too green')
            if abs(dB) > 4: words.append('too yellow' if dB > 0 else 'too blue')
            for i, n in enumerate(('hair-fine', 'thin-line', 'brush-stroke', 'patch')):
                if fine[i] < .72: words.append(f'{(1 - fine[i]) * 100:.0f}% less {n} detail')
                if fine[i] > 1.38: words.append(f'{(fine[i] - 1) * 100:.0f}% more {n} detail')
            if miss > .3 and da[q].sum() > 200: words.append(f'{miss * 100:.0f}% of the dark lines are missing or somewhere else')
            if extra > .3 and db[q].sum() > 200: words.append(f'{extra * 100:.0f}% of our dark lines are not in the original')
            score = float(de[q].mean()) + pal * .8 + 9 * float(np.mean([abs(np.log(f)) for f in fine])) + 7 * miss + 5 * extra
            rows.append((score, x, y, float(de[q].mean()), words))
    rows.sort(reverse=True)
    name = lambda x, y: max(AREAS, key=lambda k: max(0, min(x + 160, AREAS[k][2]) - max(x, AREAS[k][0])) * max(0, min(y + 128, AREAS[k][3]) - max(y, AREAS[k][1])) / ((AREAS[k][2] - AREAS[k][0]) * (AREAS[k][3] - AREAS[k][1])) ** .5)
    tot = f"total difference {np.mean([r[0] for r in rows]):.2f}  (0 = the same picture)   colour and place {de.mean():.2f}   lines missing {(da & ~near[0]).sum() / da.sum() * 100:.0f}%   lines too many {(db & ~near[1]).sum() / max(1, db.sum()) * 100:.0f}%"
    txt = [tot, ''] + [f"{s:5.1f}  x {x}-{x + 160}, y {y}-{y + 128}  ({name(x, y)})  {'; '.join(w) or 'close'}" for s, x, y, d, w in rows[:24]]
    open(f'{out}/worst.txt', 'w').write('\n'.join(txt) + '\n'); print('\n'.join(txt[:14]))

main()
